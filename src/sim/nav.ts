// How a dwarf gets from one place to another.
//
// A dwarf is two cells tall and stands in a cell: on rock, on a ladder, or - if it has to - on scaffolding
// it puts up itself as it goes. So everything that has been dug can be reached, and so can anything
// marked high on the wall of a great hall; it only takes longer.
import { AIR, BUSH, CLIMB, LADDER, PASS, SCAFFOLD, SOLID, STAIRS, STAIR_DX, STAIR_DZ } from './blocks';
import { COST, WX, WY, WZ } from './config';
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
  /** Places looked at in the last search, and in all of them. */
  lastNodes = 0;
  totalNodes = 0;
  searches = 0;

  constructor(private readonly w: World) {}

  // ---- what a place is ---------------------------------------------------------------------------------

  /** A dwarf fits here: room for feet and head. */
  fits(x: number, y: number, z: number): boolean {
    if (x < 0 || z < 0 || x >= WX || z >= WZ || y < 1 || y >= WY - 1) return false;
    const w = this.w;
    return PASS[w.get(x, y, z)] === 1 && PASS[w.get(x, y + 1, z)] === 1;
  }

  /** There is something to stand on. */
  floor(x: number, y: number, z: number): boolean {
    const b = this.w.get(x, y - 1, z);
    return SOLID[b] === 1 || (b & 0x7f) === SCAFFOLD;
  }

  /** A dwarf can stay here without putting anything up. */
  stands(x: number, y: number, z: number): boolean {
    return this.fits(x, y, z) && (this.floor(x, y, z) || CLIMB[this.w.get(x, y, z)] === 1);
  }

  /** A ladder or a scaffold could be put up here. */
  private bare(x: number, y: number, z: number): boolean {
    const b = this.w.get(x, y, z) & 0x7f;
    return b === AIR || b === BUSH;
  }

  /**
   * Every step on from a place, into nx/ny/nz with its cost in nc. With `rig`, steps that need a ladder
   * or scaffold put up are given too.
   */
  steps(x: number, y: number, z: number, rig: boolean): number {
    const w = this.w;
    let n = 0;
    const here = w.get(x, y, z);
    const onFloor = this.floor(x, y, z);
    const onClimb = CLIMB[here] === 1;
    const headroom = PASS[w.get(x, y + 2, z)] === 1;
    // A flight of stairs is walked under a roof that slopes as it does: going up it, and down it, the
    // head needs no more room than the flight was cut with.
    const below = w.get(x, y - 1, z);
    const flight = (below & 0x7c) === STAIRS && below < 128 ? below - STAIRS : -1;
    let open = 0;
    for (let d = 0; d < 4; d++) {
      const mx = x + DX[d], mz = z + DZ[d];
      if (mx < 0 || mz < 0 || mx >= WX || mz >= WZ) continue;
      const feet = w.get(mx, y, mz), head = w.get(mx, y + 1, mz);
      if (PASS[feet] && PASS[head]) {
        const under = w.get(mx, y - 1, mz);
        if (SOLID[under] || (under & 0x7f) === SCAFFOLD || CLIMB[feet]) {
          open |= 1 << d;
          this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = 1;
        } else if (PASS[under]) {
          // Nothing underfoot there. A step down, if the drop is one; else out onto scaffolding.
          const under2 = w.get(mx, y - 2, mz);
          if (SOLID[under2] || (under2 & 0x7f) === SCAFFOLD || CLIMB[under]) {
            this.nx[n] = mx; this.ny[n] = y - 1; this.nz[n] = mz;
            this.nc[n++] = (under2 & 0x7c) === STAIRS ? COST.stairs : COST.down;
          } else if (rig && onFloor && (feet & 0x7f) === AIR) {
            this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = COST.newRung;
          }
        }
      } else if (PASS[feet] && flight >= 0 && STAIR_DX[flight] === -DX[d] && STAIR_DZ[flight] === -DZ[d]) {
        // Down a flight, under its roof: the next step lies a cell lower, and the roof with it.
        const under = w.get(mx, y - 1, mz);
        if (PASS[under] && SOLID[w.get(mx, y - 2, mz)]) {
          this.nx[n] = mx; this.ny[n] = y - 1; this.nz[n] = mz; this.nc[n++] = COST.stairs;
        }
      } else if (SOLID[feet] && PASS[head] && PASS[w.get(mx, y + 2, mz)] && (onFloor || onClimb || (rig && (here & 0x7f) === AIR))) {
        // A step up onto it: with room overhead to rise into, or up a flight of stairs.
        const stair = (feet & 0x7c) === STAIRS && feet < 128;
        if (headroom || (stair && STAIR_DX[feet - STAIRS] === DX[d] && STAIR_DZ[feet - STAIRS] === DZ[d])) {
          this.nx[n] = mx; this.ny[n] = y + 1; this.nz[n] = mz;
          this.nc[n++] = stair ? COST.stairs : COST.up;
        }
      }
    }
    // Across a corner, on the level, when both ways round are open.
    if (onFloor) {
      for (let d = 0; d < 4; d++) {
        const e = (d + 1) & 3;
        if (!(open & (1 << d)) || !(open & (1 << e))) continue;
        const mx = x + DX[d] + DX[e], mz = z + DZ[d] + DZ[e];
        if (PASS[w.get(mx, y, mz)] && PASS[w.get(mx, y + 1, mz)] && SOLID[w.get(mx, y - 1, mz)]) {
          this.nx[n] = mx; this.ny[n] = y; this.nz[n] = mz; this.nc[n++] = COST.diag;
        }
      }
    }
    // Straight up.
    if (headroom && y + 2 < WY) {
      const up = w.get(x, y + 1, z);
      const canHere = onClimb || (rig && (here & 0x7f) === AIR);
      if (canHere && (CLIMB[up] || (rig && (up & 0x7f) === AIR))) {
        this.nx[n] = x; this.ny[n] = y + 1; this.nz[n] = z;
        this.nc[n++] = onClimb && CLIMB[up] ? COST.rung : COST.newRung;
      }
    }
    // Straight down.
    if (!onFloor && y > 1) {
      const dn = w.get(x, y - 1, z);
      if (PASS[dn] && (onClimb || (rig && (here & 0x7f) === AIR))) {
        const under = w.get(x, y - 2, z);
        const lands = SOLID[under] === 1 || (under & 0x7f) === SCAFFOLD;
        if (CLIMB[dn] || lands || (rig && (dn & 0x7f) === AIR)) {
          this.nx[n] = x; this.ny[n] = y - 1; this.nz[n] = z;
          this.nc[n++] = CLIMB[dn] || lands ? COST.rung : COST.newRung;
        }
      }
    }
    return n;
  }

  /** Is the step from one place to the next still there to be taken? */
  canStep(x: number, y: number, z: number, tx: number, ty: number, tz: number): boolean {
    const n = this.steps(x, y, z, true);
    for (let i = 0; i < n; i++) if (this.nx[i] === tx && this.ny[i] === ty && this.nz[i] === tz) return true;
    return false;
  }

  /** What to put up in a bare cell for a dwarf to climb: a ladder where there is a wall to lean it on, else scaffolding. */
  rigFor(x: number, y: number, z: number): number {
    const w = this.w;
    for (let d = 0; d < 4; d++) if (SOLID[w.get(x + DX[d], y, z + DZ[d])]) return LADDER;
    return SCAFFOLD;
  }

  bareAt(x: number, y: number, z: number): boolean {
    return this.bare(x, y, z);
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
    const hOf = (x: number, y: number, z: number): number => {
      if (!lean) return 0;
      const dx = Math.abs(x - tx), dz = Math.abs(z - tz), dy = Math.abs(y - ty);
      return Math.max(dx, dz) + 0.42 * Math.min(dx, dz) + dy * 1.1 - 3;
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
    while (this.heapN > 0) {
      const s = this.pop();
      if (this.closed[s]) continue;
      this.closed[s] = 1;
      const key = this.keys[s];
      const x = key & 255, z = (key >> 8) & 255, y = key >> 16;
      const token = goal(x, y, z);
      if (token !== 0) {
        const path: number[] = [];
        for (let p = s; this.parent[p] >= 0; p = this.parent[p]) path.push(this.keys[p]);
        path.reverse();
        this.lastNodes = nodes;
        this.totalNodes += nodes;
        return { path, token, cost: this.g[s] };
      }
      if (++nodes > maxNodes) break;
      const gs = this.g[s];
      const n = this.steps(x, y, z, rig);
      for (let i = 0; i < n; i++) {
        const k = this.nx[i] + (this.nz[i] << 8) + this.ny[i] * 65536;
        const ng = gs + this.nc[i];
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
    this.lastNodes = nodes;
    this.totalNodes += nodes;
    return null;
  }

  /** A way to a place from which (tx, ty, tz) is within a dwarf's reach - or to the place itself, with `reach` 0. */
  pathTo(sx: number, sy: number, sz: number, tx: number, ty: number, tz: number, reach: boolean, maxNodes = 30000): Found | null {
    const goal: GoalFn = reach
      ? (x, y, z) => (Math.abs(x - tx) <= 1 && Math.abs(z - tz) <= 1 && ty - y >= -1 && ty - y <= 3 && !(x === tx && z === tz && (ty === y || ty === y + 1)) ? 1 : 0)
      : (x, y, z) => (x === tx && y === ty && z === tz ? 1 : 0);
    return this.find(sx, sy, sz, goal, false, maxNodes, tx, ty, tz) ?? this.find(sx, sy, sz, goal, true, maxNodes, tx, ty, tz);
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
