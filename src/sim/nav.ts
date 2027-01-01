// How a dwarf gets from one place to another.
//
// A dwarf is two cells tall and stands in a cell: on rock, or on a ladder made fast to the wall beside it.
// It walks, steps up or down one cell at a time - jumping up onto a block needs no more room than the block
// has over it - and climbs ladders. Where there is no way it can put up ladders of its own, if it carries
// any: so a search can be asked for ways that need ladders as well as ways that do not.
import { AIR, BUSH, CLIMB, GATE_SHUT, HOIST, PASS, SOLID, STAIR_DX, STAIR_DZ, isStairs, stairDir } from './blocks';
import { COST, WX, WY, WZ, cellKey } from './config';
import type { World } from './world';

const CAP = 1 << 17;
const MASK = CAP - 1;
const HEAP = CAP * 3;

/** Says whether a place will do, and what for: 0 for no, anything else is handed back to the asker. */
export type GoalFn = (x: number, y: number, z: number) => number;

export interface Found {
  /** The places to go through, as cell keys, the first being the next after the start. Empty if already there. */
  path: number[];
  /** What the goal function said of the last place. */
  token: number;
  cost: number;
}

export class Nav {
  private readonly keys = new Int32Array(CAP);
  private readonly stamp = new Uint32Array(CAP);
  private readonly g = new Float32Array(CAP);
  private readonly parent = new Int32Array(CAP);
  private readonly closed = new Uint8Array(CAP);
  private gen = 0;
  private readonly heap = new Int32Array(HEAP);
  private readonly heapF = new Float32Array(HEAP);
  private heapN = 0;
  /** The steps on from a place, as worked out by `steps`. */
  readonly nx = new Int32Array(24);
  readonly ny = new Int32Array(24);
  readonly nz = new Int32Array(24);
  readonly nc = new Float32Array(24);
  /**
   * Where somebody stands still: a way through such a place costs more, so that a way round is taken if
   * there is one that is not much longer. The game keeps it up to date.
   */
  readonly busy = new Set<number>();
  /** The places the gold of the treasury lies on, and its chest stands on: gone round, if there is any way round. The game keeps it. */
  readonly gold = new Set<number>();
  /**
   * How many cells high whoever is walking is, with its headroom: two for a dwarf. Set to three, ways
   * are found for the tall folk of the valley, who climb no ladders and push a barrow.
   */
  head = 2;
  /**
   * Places the tall folk do not stand in: the top of a wall that is there to be walked round. The game
   * keeps it.
   */
  readonly noTall = new Set<number>();
  /** Places looked at in the last search, and in all of them. */
  lastNodes = 0;
  totalNodes = 0;
  searches = 0;

  constructor(private readonly w: World) {}

  // ---- what a place is ---------------------------------------------------------------------------------

  /**
   * May the way go through a door that is shut? A dwarf of the hold opens it as it goes; one who has no
   * business under the mountain cannot. (Set for one search, and set back.)
   */
  doors = true;

  /**
   * Set for one search, and set back: cells no step is taken into - the doors that nobody beats down, for
   * one who would go through the others by beating on them.
   */
  barred: Set<number> | null = null;

  /**
   * Set for one search, and set back: the way is to be one that is still there when everything that is
   * marked to be dug has gone. It treads on no rock that is to go, and makes no ladder fast to it.
   */
  shun = false;

  /**
   * Set for one search, and set back: new ladders are made fast to nothing that is to be dug, and stood on
   * nothing that is - they would come down with it. (So it is too with `shun`.)
   */
  fast = false;
  /**
   * How hard a search leans towards what it is given to lean towards: at 1 it finds the cheapest way, and
   * looks at a great deal to be sure of it; above that it makes for the place, and takes a way that will do.
   * Set for one search, and set back.
   */
  greed = 1;

  /** Set for one search, and set back: where new ladders are wanted. Anywhere else they cost dear. */
  plan: Set<number> | null = null;

  /**
   * May the way go by a lift? For the dwarfs of the hold it may. Those who have no business under the
   * mountain do not work one: set to false while they look for their ways, and set back.
   */
  rides = true;

  /**
   * May the way go up and down the shaft of a lift, cage or no cage? For the goblins it may: they go hand
   * over hand by its rope. Set to true while one of them looks for its way, and set back.
   */
  ropes = false;

  /**
   * The ways on and off the lifts. Beside a shaft there are places one gets on from and no others get off to
   * (`liftIn`), and places one gets off to and nobody gets on from (`liftOut`): so those who come and those
   * who go do not stand in each other's way. `apart`: all of these, and the floor under the cage - where
   * nobody stops who can stop anywhere else.
   */
  readonly liftIn = new Set<number>();
  readonly liftOut = new Set<number>();
  readonly apart = new Set<number>();
  /** Whoever asks may keep by what it found at a place that will do only if there is no other - and have that back when it comes to it. */
  note: { keep(): void; back(): void } | null = null;
  /** Set to false for one search, and set back: on and off a lift by any side of it. */
  oneWay = true;

  /** In the shaft of a lift, with nothing underfoot but the cage: a place to pass through, and never one to stop in. */
  afloat(x: number, y: number, z: number): boolean {
    const w = this.w;
    return (w.get(x, y, z) & 0x7f) === HOIST && SOLID[w.get(x, y - 1, z)] !== 1;
  }

  /** A dwarf fits here: room for feet and head. */
  fits(x: number, y: number, z: number): boolean {
    if (x < 0 || z < 0 || x >= WX || z >= WZ || y < 1 || y >= WY - 1) return false;
    const w = this.w;
    const a = w.get(x, y, z), b = w.get(x, y + 1, z);
    if (PASS[a] !== 1 || PASS[b] !== 1) return false;
    return this.doors || ((a & 0x7f) !== GATE_SHUT && (b & 0x7f) !== GATE_SHUT);
  }

  /** There is something to stand on: rock, or the top of a ladder. */
  floor(x: number, y: number, z: number): boolean {
    const b = this.w.get(x, y - 1, z);
    return SOLID[b] === 1 || CLIMB[b] === 1;
  }

  /** A dwarf can stay here without putting anything up. */
  stands(x: number, y: number, z: number): boolean {
    return this.fits(x, y, z) && (this.floor(x, y, z) || CLIMB[this.w.get(x, y, z)] === 1);
  }

  /**
   * A place that will not be there when everything that is marked has gone: what it is stood on is to be
   * dug. On a ladder that is made fast to rock that stays it does not matter what is under it.
   */
  gone(x: number, y: number, z: number): boolean {
    const w = this.w;
    if (!w.dig.has(x, y - 1, z)) return false;
    if (CLIMB[w.get(x, y, z)] !== 1) return true;
    return !this.wallStays(x, y, z);
  }

  /** Is there a wall beside the cell that is to stay: rock, or something built, that is not marked to be dug? */
  wallStays(x: number, y: number, z: number): boolean {
    const w = this.w, dig = w.dig;
    return (
      (SOLID[w.get(x + 1, y, z)] === 1 && !dig.has(x + 1, y, z)) ||
      (SOLID[w.get(x - 1, y, z)] === 1 && !dig.has(x - 1, y, z)) ||
      (SOLID[w.get(x, y, z + 1)] === 1 && !dig.has(x, y, z + 1)) ||
      (SOLID[w.get(x, y, z - 1)] === 1 && !dig.has(x, y, z - 1))
    );
  }

  /** A ladder could be made fast here: the cell is empty, and there is a wall beside it. */
  canRig(x: number, y: number, z: number): boolean {
    const w = this.w;
    const b = w.get(x, y, z);
    if (!PASS[b] || ((b & 0x7f) !== AIR && (b & 0x7f) !== BUSH)) return false;
    if (this.shun || this.fast) return this.wallStays(x, y, z);
    return SOLID[w.get(x + 1, y, z)] === 1 || SOLID[w.get(x - 1, y, z)] === 1 || SOLID[w.get(x, y, z + 1)] === 1 || SOLID[w.get(x, y, z - 1)] === 1;
  }

  /** What a new ladder in a cell costs a way: more, where ladders are wanted somewhere else. */
  private rungCost(x: number, y: number, z: number): number {
    if (this.plan && !this.plan.has(x + (z << 8) + y * 65536)) return COST.newRung + 40;
    // One more rung on a ladder that is there is less trouble than a new ladder somewhere else: and one
    // long ladder is of more use afterwards than many short ones.
    const by = CLIMB[this.w.get(x, y + 1, z)] === 1 || CLIMB[this.w.get(x, y - 1, z)] === 1 ? COST.newRung - 2 : COST.newRung;
    // And one that leans on a wall - or on the pillar it is put up for - is better than one that stands free.
    return this.canRig(x, y, z) ? by : by + COST.freeRung;
  }

  /** Is the cell empty, so that a ladder could be put in it? */
  bare(x: number, y: number, z: number): boolean {
    const b = this.w.get(x, y, z);
    return PASS[b] === 1 && ((b & 0x7f) === AIR || (b & 0x7f) === BUSH);
  }

  /**
   * A ladder could be set up here to go straight up by: made fast to a wall beside it - or, where there is
   * none, stood on the floor, or on the ladder under it.
   */
  canStandRung(x: number, y: number, z: number): boolean {
    if (!this.bare(x, y, z)) return false;
    const u = this.w.get(x, y - 1, z);
    return SOLID[u] === 1 || CLIMB[u] === 1 || this.canRig(x, y, z);
  }

  /**
   * Every step on from a place, into nx/ny/nz with its cost in nc. With `rig`, steps that need a new
   * ladder put up are given too.
   */
  steps(x: number, y: number, z: number, rig: boolean): number {
    const w = this.w;
    let n = 0;
    const here = w.get(x, y, z);
    const below = w.get(x, y - 1, z);
    const onFloor = SOLID[below] === 1 || CLIMB[below] === 1;
    const onClimb = CLIMB[here] === 1;
    // In the cage of a lift - or where it stands, at the foot of its shaft.
    const rides = this.rides || this.ropes;
    const onRide = rides && (here & 0x7f) === HOIST;
    // A flight of stairs is walked under a roof that slopes as it does: going down it, the head needs no
    // more room than the flight was cut with.
    const flight = isStairs(below) ? stairDir(below) : -1;
    let open = 0;
    for (let d = 0; d < 4; d++) {
      const mx = x + DX[d], mz = z + DZ[d];
      if (mx < 0 || mz < 0 || mx >= WX || mz >= WZ) continue;
      const feet = w.get(mx, y, mz), head = w.get(mx, y + 1, mz);
      if (PASS[feet]) {
        const under = w.get(mx, y - 1, mz);
        if (PASS[head] && (SOLID[under] || CLIMB[under] || CLIMB[feet])) {
          open |= 1 << d;
          // (Into the foot of a lift's shaft from beside it, the cage is waited for as it is higher up.)
          this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = rides && !onRide && (feet & 0x7f) === HOIST ? 1 + COST.board : 1;
        } else if (rides && PASS[head] && (feet & 0x7f) === HOIST && (onFloor || onRide)) {
          // Onto the cage of a lift, from the floor beside its shaft - or across its deck.
          this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = onRide ? 1 : 1 + COST.board;
        } else if (PASS[under] && onFloor) {
          // Nothing underfoot there. A step down, if the drop is one - into a place that need be no higher
          // than the dwarf is, just as it can jump up out of one; else out onto a ladder made fast below.
          const under2 = w.get(mx, y - 2, mz);
          if (SOLID[under2] || CLIMB[under2] || CLIMB[under]) {
            const stairs = isStairs(under2) || (flight >= 0 && STAIR_DX[flight] === -DX[d] && STAIR_DZ[flight] === -DZ[d]);
            this.nx[n] = mx; this.ny[n] = y - 1; this.nz[n] = mz;
            this.nc[n++] = stairs ? COST.stairs : COST.down;
          } else if (rig && PASS[head] && this.canRig(mx, y - 1, mz)) {
            this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = this.rungCost(mx, y - 1, mz);
          }
        }
      } else if (SOLID[feet] && PASS[head] && PASS[w.get(mx, y + 2, mz)] && (onFloor || onClimb)) {
        // A step up onto it - a jump, where it is a block and not a stair.
        const stair = isStairs(feet);
        this.nx[n] = mx; this.ny[n] = y + 1; this.nz[n] = mz;
        this.nc[n++] = stair ? COST.stairs : COST.up;
      }
    }
    // Across a corner, on the level, when both ways round are open.
    if (onFloor) {
      for (let d = 0; d < 4; d++) {
        const e = (d + 1) & 3;
        if (!(open & (1 << d)) || !(open & (1 << e))) continue;
        const mx = x + DX[d] + DX[e], mz = z + DZ[d] + DZ[e];
        const under = w.get(mx, y - 1, mz), there = w.get(mx, y, mz);
        // (Onto the cage of a lift, and off it, one steps straight.)
        if (((there & 0x7f) === HOIST) !== ((here & 0x7f) === HOIST)) continue;
        if (PASS[there] && PASS[w.get(mx, y + 1, mz)] && (SOLID[under] || CLIMB[under])) {
          this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = COST.diag;
        }
      }
    }
    // Straight up: by a ladder in this cell, onto the top of it - or up onto the foot of one that hangs
    // just overhead, which is the way back from having dropped off it.
    if (y + 2 < WY && PASS[w.get(x, y + 2, z)]) {
      if (onClimb || CLIMB[w.get(x, y + 1, z)]) {
        this.nx[n] = x; this.ny[n] = y + 1; this.nz[n] = z; this.nc[n++] = COST.rung;
      } else if (onRide && (w.get(x, y + 1, z) & 0x7f) === HOIST && (!this.ropes || (w.get(x, y, z + 1) & 0x7f) === HOIST)) {
        // Up with the cage. (Those who go by its rope keep to one side of the shaft going up, and to the
        // other going down: no two of them meet on it face to face, with no way past.)
        this.nx[n] = x; this.ny[n] = y + 1; this.nz[n] = z; this.nc[n++] = COST.ride;
      } else if (rig && this.bare(x, y, z) && (!(this.shun || this.fast) || SOLID[below] !== 1 || !w.dig.has(x, y - 1, z) || this.canRig(x, y, z))) {
        // A new ladder in the cell it is in: against a wall, or stood on what it stands on itself - the
        // floor, or the rung it came up by. (Whoever is here came by floor or by rungs.) Not on rock
        // that is to go, where the way is to outlast that.
        this.nx[n] = x; this.ny[n] = y + 1; this.nz[n] = z; this.nc[n++] = this.rungCost(x, y, z);
      }
    }
    // Straight down: onto the ladder it stands on, or off the foot of the one it hangs on.
    if (y > 1) {
      if (CLIMB[below]) {
        this.nx[n] = x; this.ny[n] = y - 1; this.nz[n] = z; this.nc[n++] = COST.rung;
      } else if (onClimb && PASS[below]) {
        const under = w.get(x, y - 2, z);
        if (SOLID[under] || CLIMB[under]) {
          this.nx[n] = x; this.ny[n] = y - 1; this.nz[n] = z; this.nc[n++] = COST.rung;
        } else if (rig && this.canRig(x, y - 1, z)) {
          this.nx[n] = x; this.ny[n] = y - 1; this.nz[n] = z; this.nc[n++] = this.rungCost(x, y - 1, z);
        }
      } else if (onRide && (below & 0x7f) === HOIST && (!this.ropes || (w.get(x, y, z - 1) & 0x7f) === HOIST)) {
        // Down with the cage.
        this.nx[n] = x; this.ny[n] = y - 1; this.nz[n] = z; this.nc[n++] = COST.ride;
      } else if (rig && !onClimb && PASS[below] && this.canRig(x, y - 1, z)) {
        // Nothing here to stand on or to hold to: a search with ladders got here on new rungs, and goes
        // on down by them - as far as there is a wall to make them fast to.
        this.nx[n] = x; this.ny[n] = y - 1; this.nz[n] = z; this.nc[n++] = this.rungCost(x, y - 1, z);
      }
    }
    if (this.oneWay && !this.ropes && this.liftIn.size > 0) n = this.byGates(x, y, z, n);
    if (!this.doors) n = this.shutOut(n);
    else if (this.barred) n = this.barOut(n, this.barred);
    return this.head > 2 ? this.tallOnly(x, y, z, n) : n;
  }

  /** Of the steps just worked out, those that go onto a lift where one gets on, and off it where one gets off. */
  private byGates(x: number, y: number, z: number, n: number): number {
    const w = this.w, in_ = (w.get(x, y, z) & 0x7f) === HOIST;
    if (!in_ && !this.liftOut.has(x + (z << 8) + y * 65536)) return n;
    let m = 0;
    for (let i = 0; i < n; i++) {
      const mx = this.nx[i], my = this.ny[i], mz = this.nz[i];
      if (in_ ? this.liftIn.has(mx + (mz << 8) + my * 65536) : (w.get(mx, my, mz) & 0x7f) === HOIST) continue;
      this.nx[m] = mx;
      this.ny[m] = my;
      this.nz[m] = mz;
      this.nc[m++] = this.nc[i];
    }
    return m;
  }

  /** Of the steps just worked out, those that go into no cell that is barred - with the feet, or with the head. */
  private barOut(n: number, barred: Set<number>): number {
    let m = 0;
    for (let i = 0; i < n; i++) {
      const mx = this.nx[i], my = this.ny[i], mz = this.nz[i];
      if (barred.has(cellKey(mx, my, mz)) || barred.has(cellKey(mx, my + 1, mz))) continue;
      this.nx[m] = mx; this.ny[m] = my; this.nz[m] = mz; this.nc[m++] = this.nc[i];
    }
    return m;
  }

  /** Of the steps just worked out, those that do not go through a door that is shut. */
  private shutOut(n: number): number {
    const w = this.w;
    let m = 0;
    for (let i = 0; i < n; i++) {
      const mx = this.nx[i], my = this.ny[i], mz = this.nz[i];
      if ((w.get(mx, my, mz) & 0x7f) === GATE_SHUT || (w.get(mx, my + 1, mz) & 0x7f) === GATE_SHUT) continue;
      this.nx[m] = mx; this.ny[m] = my; this.nz[m] = mz; this.nc[m++] = this.nc[i];
    }
    return m;
  }

  /** Of the steps just worked out, those that one who is three cells high and climbs nothing can take. */
  private tallOnly(x: number, y: number, z: number, n: number): number {
    const w = this.w;
    let m = 0;
    for (let i = 0; i < n; i++) {
      const mx = this.nx[i], my = this.ny[i], mz = this.nz[i];
      // No ladders, and nothing but rock underfoot.
      if (mx === x && mz === z) continue;
      if (this.noTall.size > 0 && this.noTall.has(mx + (mz << 8) + my * 65536)) continue;
      if (!SOLID[w.get(mx, my - 1, mz)]) continue;
      if (!PASS[w.get(mx, my + 2, mz)]) continue;
      // Up a step, the head goes up before the feet go over; down one, after.
      if (my > y && !PASS[w.get(x, y + 3, z)]) continue;
      if (my < y && !PASS[w.get(mx, y + 2, mz)]) continue;
      // Across a corner, there is room over both ways round.
      if (mx !== x && mz !== z && (!PASS[w.get(mx, y + 2, z)] || !PASS[w.get(x, y + 2, mz)])) continue;
      this.nx[m] = mx; this.ny[m] = my; this.nz[m] = mz; this.nc[m++] = this.nc[i];
    }
    return m;
  }

  /** The step from a place into the cell beside it, or across the corner from it: the level it comes out at, or -1 if there is none. */
  stepTo(x: number, y: number, z: number, tx: number, tz: number): number {
    const n = this.steps(x, y, z, false);
    for (let i = 0; i < n; i++) if (this.nx[i] === tx && this.nz[i] === tz) return this.ny[i];
    return -1;
  }

  /** Is the step from one place to the next still there to be taken - with a new ladder, if need be? */
  canStep(x: number, y: number, z: number, tx: number, ty: number, tz: number): boolean {
    const n = this.steps(x, y, z, true);
    for (let i = 0; i < n; i++) if (this.nx[i] === tx && this.ny[i] === ty && this.nz[i] === tz) return true;
    return false;
  }

  /**
   * The cell a new ladder has to be made fast in before the step from one place to the next can be taken,
   * as a cell key - or -1 if the step can be taken as things are.
   */
  rungFor(x: number, y: number, z: number, tx: number, ty: number, tz: number): number {
    const w = this.w;
    // (Up and down the shaft of a lift, and onto its cage, no ladder is wanted.)
    const to = w.get(tx, ty, tz);
    if ((to & 0x7f) === HOIST && (tx !== x || tz !== z || (w.get(x, y, z) & 0x7f) === HOIST)) return -1;
    if (tx === x && tz === z) {
      if (ty > y) return CLIMB[w.get(x, y, z)] || CLIMB[w.get(x, y + 1, z)] ? -1 : x + (z << 8) + y * 65536;
      const dn = to;
      if (CLIMB[dn]) return -1;
      const under = w.get(tx, ty - 1, tz);
      return SOLID[under] || CLIMB[under] ? -1 : tx + (tz << 8) + ty * 65536;
    }
    const under = w.get(tx, ty - 1, tz);
    if (SOLID[under] || CLIMB[under] || CLIMB[w.get(tx, ty, tz)]) return -1;
    return tx + (tz << 8) + (ty - 1) * 65536;
  }

  // ---- searching ---------------------------------------------------------------------------------------

  private slot(key: number): number {
    let s = (Math.imul(key, 0x9e3779b1) >>> 15) & MASK;
    const gen = this.gen;
    while (this.stamp[s] === gen && this.keys[s] !== key) s = (s + 1) & MASK;
    return s;
  }

  private push(f: number, s: number): boolean {
    if (this.heapN >= HEAP) return false;
    let i = this.heapN++;
    const hf = this.heapF, h = this.heap;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (hf[p] <= f) break;
      hf[i] = hf[p];
      h[i] = h[p];
      i = p;
    }
    hf[i] = f;
    h[i] = s;
    return true;
  }

  private pop(): number {
    const hf = this.heapF, h = this.heap;
    const top = h[0];
    const n = --this.heapN;
    if (n > 0) {
      const f = hf[n], s = h[n];
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && hf[c + 1] < hf[c]) c++;
        if (hf[c] >= f) break;
        hf[i] = hf[c];
        h[i] = h[c];
        i = c;
      }
      hf[i] = f;
      h[i] = s;
    }
    return top;
  }

  /**
   * The nearest place, going from (sx, sy, sz), that the goal function accepts. With a target, the search
   * leans towards it (and should only be given a goal that lies there); `tight` keeps it from straying far
   * from the straight way, which makes looking in vain cheap. Null if there is none within reach of
   * `maxNodes` places looked at.
   */
  find(sx: number, sy: number, sz: number, goal: GoalFn, rig: boolean, maxNodes: number, tx = -1, ty = 0, tz = 0, tight = false): Found | null {
    this.gen++;
    if (this.gen > 0xfffffff0) {
      this.stamp.fill(0);
      this.gen = 1;
    }
    this.heapN = 0;
    this.searches++;
    const gen = this.gen;
    const lean = tx >= 0;
    const greed = this.greed;
    const hOf = (x: number, y: number, z: number): number => {
      if (!lean) return 0;
      const dx = Math.abs(x - tx), dz = Math.abs(z - tz), dy = Math.abs(y - ty);
      return (Math.max(dx, dz) + 0.42 * Math.min(dx, dz) + dy * 1.1 - 3) * greed;
    };
    const s0 = this.slot(sx + (sz << 8) + sy * 65536);
    this.stamp[s0] = gen;
    this.keys[s0] = sx + (sz << 8) + sy * 65536;
    this.g[s0] = 0;
    this.parent[s0] = -1;
    this.closed[s0] = 0;
    const h0 = hOf(sx, sy, sz);
    // Tight: nothing is looked at that lies far off the straight way there.
    const maxF = lean && tight ? Math.max(0, h0) * 1.5 + 30 : Infinity;
    this.push(h0, s0);
    let nodes = 0, used = 1;
    const busy = this.busy, crowd = busy.size > 0;
    const gold = this.gold, rich = gold.size > 0;
    const apart = this.apart, lifts = apart.size > 0 && !this.ropes;
    // A place that will do, but where nobody stops who can stop elsewhere: taken when there is none other within so many steps.
    let spare = -1, spareF = Infinity, spareTok = 0;
    const found = (s: number, token: number): Found => {
      const path: number[] = [];
      for (let p = s; this.parent[p] >= 0; p = this.parent[p]) path.push(this.keys[p]);
      path.reverse();
      this.lastNodes = nodes;
      this.totalNodes += nodes;
      return { path, token, cost: this.g[s] };
    };
    const settle = (): Found => {
      const key = this.keys[spare];
      // (Asked again, so that whoever asks has it from the place that is taken.)
      goal(key & 255, key >> 16, (key >> 8) & 255);
      if (this.note) this.note.back();
      return found(spare, spareTok);
    };
    while (this.heapN > 0) {
      const s = this.pop();
      if (this.closed[s]) continue;
      this.closed[s] = 1;
      const key = this.keys[s];
      const x = key & 255, z = (key >> 8) & 255, y = key >> 16;
      if (spare >= 0 && this.g[s] + hOf(x, y, z) > spareF) return settle();
      // (Nobody's way ends in the shaft of a lift, with nothing underfoot but the cage.)
      const token = this.afloat(x, y, z) ? 0 : goal(x, y, z);
      if (token !== 0) {
        if (!lifts || !apart.has(key)) return found(s, token);
        if (spare < 0) {
          spare = s;
          spareTok = token;
          if (this.note) this.note.keep();
          spareF = this.g[s] + hOf(x, y, z) + COST.apart;
        }
      }
      if (++nodes > maxNodes) break;
      const gs = this.g[s];
      const n = this.steps(x, y, z, rig);
      for (let i = 0; i < n; i++) {
        if (this.shun && this.gone(this.nx[i], this.ny[i], this.nz[i])) continue;
        const k = this.nx[i] + (this.nz[i] << 8) + this.ny[i] * 65536;
        const ng = gs + this.nc[i] + (crowd && busy.has(k) ? COST.crowd : 0) + (rich && gold.has(k) ? COST.wade : 0) + (lifts && apart.has(k) ? COST.by : 0);
        const f = ng + hOf(this.nx[i], this.ny[i], this.nz[i]);
        if (f > maxF) continue;
        const t = this.slot(k);
        if (this.stamp[t] === gen) {
          if (this.closed[t] || this.g[t] <= ng) continue;
        } else {
          if (++used > CAP * 0.7) continue;
          this.stamp[t] = gen;
          this.keys[t] = k;
          this.closed[t] = 0;
        }
        this.g[t] = ng;
        this.parent[t] = s;
        if (!this.push(f, t)) break;
      }
    }
    if (spare >= 0) return settle();
    this.lastNodes = nodes;
    this.totalNodes += nodes;
    return null;
  }

  /**
   * A way to a place from which (tx, ty, tz) is within a dwarf's reach - or to the place itself, without
   * `reach`. With `rig`, a way that needs new ladders will do if there is no other.
   */
  pathTo(sx: number, sy: number, sz: number, tx: number, ty: number, tz: number, reach: boolean, maxNodes = 30000, rig = false): Found | null {
    const goal: GoalFn = reach
      ? (x, y, z) => (Math.abs(x - tx) <= 1 && Math.abs(z - tz) <= 1 && ty - y >= -1 && ty - y <= 2 && !(x === tx && z === tz && (ty === y || ty === y + 1)) ? 1 : 0)
      : (x, y, z) => (x === tx && y === ty && z === tz ? 1 : 0);
    return this.find(sx, sy, sz, goal, false, maxNodes, tx, ty, tz) ?? (rig ? this.find(sx, sy, sz, goal, true, maxNodes, tx, ty, tz) : null);
  }

  /** The nearest place to (x, y, z) where a dwarf can stand, looking a little way round and up and down. */
  nearestStand(x: number, y: number, z: number, r = 6): [number, number, number] | null {
    for (let d = 0; d <= r; d++) {
      for (let dy = 0; dy <= d; dy++) {
        for (const sy of dy === 0 ? [0] : [dy, -dy]) {
          for (let dz = -d; dz <= d; dz++) {
            for (let dx = -d; dx <= d; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dz), dy) !== d) continue;
              if (this.stands(x + dx, y + sy, z + dz)) return [x + dx, y + sy, z + dz];
            }
          }
        }
      }
    }
    return null;
  }
}

const DX = [1, 0, -1, 0];
const DZ = [0, 1, 0, -1];
