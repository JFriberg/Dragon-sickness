// What holds the mountain up, and what happens when it is not held.
//
// The rule is one a player can learn by eye: rock holds as far as four cells out, on its own level, from
// rock that stands on something. A hall wider than eight has to have something in the middle of it; a
// built pillar carries the roof six cells out, and a great pillar - two cells by two - eight. Rock that
// has always hung over a natural hollow is left alone - a cavern does not fall in on the day it is found.
//
// Nothing is checked until something is taken away, and then only the two levels and the few cells round
// it that could be affected. What comes loose falls as plain blocks under gravity - no rigid bodies - and
// lies where it lands as rubble.
import { AIR, COAL, CRYSTAL, DUG, GOLD, IRON, NATURAL, NATURAL_VOID, PILLAR, PILLAR_BIG, RUBBLE, SOLID, WORKS, WORKS_FIRE, WORKS_LIT, isBigPillar, isDug, isVoid, plain } from './blocks';
import { SUPPORT, WX, WY, WZ, cellKey, keyX, keyY, keyZ } from './config';
import type { World } from './world';

/** How far round a change is looked at: twice the furthest anything can be held from. */
const REACH = SUPPORT.span + Math.max(SUPPORT.pillar, SUPPORT.bigPillar);
const R = REACH * 2;
const W = R * 2 + 1;

export interface Falling {
  x: number;
  z: number;
  /** Height of the bottom of the block, and where it was a tick ago (for drawing between ticks). */
  y: number;
  oy: number;
  vy: number;
  id: number;
}

export interface SupportHost {
  /** Rock has come down at a place: `first` when it is the start of a fall and not more of the same. */
  onFall(x: number, y: number, z: number, first: boolean): void;
  /** A block has landed in a cell. `wasDug` says the cell was dug space. */
  onLand(x: number, y: number, z: number, id: number, wasDug: boolean): void;
  random(): number;
}

export class Support {
  /** Places where something was taken away and what is round it has yet to be looked at. */
  private readonly pending = new Set<number>();
  /** Cells that have lost their hold, and when they come down. */
  private readonly loose = new Map<number, number>();
  readonly falling: Falling[] = [];
  private readonly reach = new Int8Array(W * W);
  /** The roof over the great posts of a market hall, which are no rock: cells that are held up by one, and how far out from there it holds. */
  readonly posts = new Map<number, number>();
  private lastFall = -100;
  /** Cells that have fallen, ever. */
  fallen = 0;

  constructor(private readonly world: World, private readonly host: SupportHost) {}

  get busy(): boolean {
    return this.pending.size > 0 || this.loose.size > 0 || this.falling.length > 0;
  }

  /** Something solid was taken from, or put in, a cell. */
  disturb(x: number, y: number, z: number): void {
    this.pending.add(cellKey(x, y, z));
  }

  /**
   * Work out which cells of one level, near (cx, cz), have nothing holding them. `out` is given each.
   * The middle of the window is what is judged; the rest of it is only there to find what holds.
   */
  private judge(cx: number, L: number, cz: number, out: (x: number, z: number) => void): void {
    if (L < 1 || L >= WY) return;
    const w = this.world, reach = this.reach;
    let hanging = false;
    for (let j = 0; j < W; j++) {
      const z = cz - R + j;
      for (let i = 0; i < W; i++) {
        const x = cx - R + i;
        const o = j * W + i;
        if (x < 0 || z < 0 || x >= WX || z >= WZ) {
          // The world's edge holds.
          reach[o] = SUPPORT.span;
          continue;
        }
        const id = w.get(x, L, z);
        if (!SOLID[id]) {
          reach[o] = -2;
          continue;
        }
        const below = w.get(x, L - 1, z);
        if (SOLID[below]) reach[o] = plain(below) === PILLAR ? SUPPORT.span + SUPPORT.pillar : isBigPillar(below) && this.wholePillar(x, L - 1, z, below) ? SUPPORT.span + SUPPORT.bigPillar : SUPPORT.span;
        else if (this.posts.size > 0 && this.posts.has(cellKey(x, L, z))) reach[o] = SUPPORT.span + this.posts.get(cellKey(x, L, z))!;
        else if (NATURAL[id] && NATURAL_VOID[below]) reach[o] = SUPPORT.span;
        else {
          reach[o] = -1;
          hanging = true;
        }
      }
    }
    if (!hanging) return;
    // Hold spreads out from what stands, a cell less at each step.
    for (let r = REACH; r >= 1; r--) {
      for (let j = 0; j < W; j++) {
        for (let i = 0; i < W; i++) {
          if (reach[j * W + i] !== r) continue;
          for (let dj = -1; dj <= 1; dj++) {
            const jj = j + dj;
            if (jj < 0 || jj >= W) continue;
            for (let di = -1; di <= 1; di++) {
              const ii = i + di;
              if (ii < 0 || ii >= W) continue;
              const o = jj * W + ii;
              if (reach[o] > -2 && reach[o] < r - 1) reach[o] = r - 1;
            }
          }
        }
      }
    }
    for (let j = R - REACH; j <= R + REACH; j++) {
      for (let i = R - REACH; i <= R + REACH; i++) {
        if (reach[j * W + i] === -1) out(cx - R + i, cz - R + j);
      }
    }
  }

  /** Are all four quarters of a great pillar there, on this level? */
  private wholePillar(x: number, y: number, z: number, id: number): boolean {
    const q = id & 3;
    const x0 = x - (q & 1), z0 = z - (q >> 1);
    const w = this.world;
    // (Of rock or of stone, or some of each: it is whole if its four quarters are there.)
    return plain(w.get(x0, y, z0)) === PILLAR_BIG && plain(w.get(x0 + 1, y, z0)) === PILLAR_BIG + 1 && plain(w.get(x0, y, z0 + 1)) === PILLAR_BIG + 2 && plain(w.get(x0 + 1, y, z0 + 1)) === PILLAR_BIG + 3;
  }

  /** Every cell of a level, near a place, that nothing holds as things stand. */
  unheld(x: number, y: number, z: number, out: (x: number, z: number) => void): void {
    this.judge(x, y, z, out);
  }

  /** Would this cell stay up, as things stand? */
  holds(x: number, y: number, z: number): boolean {
    let ok = true;
    this.judge(x, y, z, (ux, uz) => {
      if (ux === x && uz === z) ok = false;
    });
    return ok;
  }

  private land(x: number, y: number, z: number, id: number): void {
    const w = this.world;
    // Up to the first cell that is not full.
    for (;;) {
      const at = w.get(x, y, z), what = at & 0x7f;
      if (y >= WY - 1 || !(SOLID[at] || (isVoid(at) && (what === WORKS || what === WORKS_LIT || what === WORKS_FIRE)))) break;
      y++;
    }
    const was = w.get(x, y, z);
    const put = id === COAL || id === IRON || id === GOLD || id === CRYSTAL ? id : RUBBLE;
    w.set(x, y, z, put);
    this.host.onLand(x, y, z, put, isDug(was));
  }

  tick(time: number, dt: number): void {
    const w = this.world;
    // Look round what was disturbed.
    if (this.pending.size > 0) {
      let budget = 48;
      for (const k of this.pending) {
        this.pending.delete(k);
        const x = keyX(k), y = keyY(k), z = keyZ(k);
        for (let L = y; L <= y + 1; L++) {
          this.judge(x, L, z, (ux, uz) => {
            const key = cellKey(ux, L, uz);
            if (!this.loose.has(key)) {
              // What is furthest from any hold goes first; the rest follows as the fall spreads.
              const d = Math.max(Math.abs(ux - x), Math.abs(uz - z));
              this.loose.set(key, time + SUPPORT.delay + this.host.random() * SUPPORT.jitter + d * 0.05);
            }
          });
        }
        if (--budget <= 0) break;
      }
    }
    // Bring down what is due.
    if (this.loose.size > 0) {
      for (const [key, when] of this.loose) {
        if (when > time) continue;
        this.loose.delete(key);
        const x = keyX(key), y = keyY(key), z = keyZ(key);
        const id = w.get(x, y, z);
        if (!SOLID[id] || this.holds(x, y, z)) continue;
        const first = time - this.lastFall > 2.5;
        this.lastFall = time;
        this.fallen++;
        w.set(x, y, z, AIR | DUG);
        this.host.onFall(x, y, z, first);
        if (this.falling.length >= SUPPORT.maxFalling) {
          let ly = y - 1;
          while (ly > 0 && !SOLID[w.get(x, ly - 1, z)]) ly--;
          this.land(x, ly, z, id);
        } else {
          this.falling.push({ x, z, y, oy: y, vy: 0, id });
        }
      }
    }
    // And let it fall.
    const f = this.falling;
    for (let i = f.length - 1; i >= 0; i--) {
      const b = f[i];
      b.oy = b.y;
      b.vy += SUPPORT.gravity * dt;
      let ny = b.y - b.vy * dt;
      let landed = -1;
      // Cell by cell, so that a fast block cannot pass through a floor.
      for (let cy = Math.ceil(b.y) - 1; cy >= Math.floor(ny); cy--) {
        const at = w.get(b.x, cy, b.z), what = at & 0x7f;
        // It comes to rest on rock, and on whatever the dwarfs have built that fills a cell.
        if (cy < 0 || !isVoid(at) || SOLID[at] || what === WORKS || what === WORKS_LIT || what === WORKS_FIRE) {
          landed = cy + 1;
          break;
        }
      }
      if (landed >= 0) {
        ny = landed;
        f[i] = f[f.length - 1];
        f.pop();
        this.land(b.x, landed, b.z, b.id);
      } else {
        b.y = ny;
      }
    }
  }

  /** For reading a game back: nothing is in the air and nothing is waiting. */
  reset(): void {
    this.pending.clear();
    this.loose.clear();
    this.falling.length = 0;
  }
}
