// The great pile about the treasury chest: one heap with one surface, and not so many little ones side by side.
//
// Coin that is poured out lies in a slope: highest where it is poured, and falling away from there as steeply as
// coin will lie. So does this. The whole of its shape follows from one number - how high it stands at the chest -
// and that from how many coins there are: a coin more raises every part of it by a hair, and there is never a
// step in it, in time or in place. It lies up against rock, flows round corners and through open ways, stays
// under the roof, and runs out before what has to be kept clear: a doorway, a shaft, the front of a work.
//
// It is kept as the height of the gold at the points of a fine grid over the floor about the chest. The rules ask
// it how high it lies at a place; what draws it (`src/render/gold.ts`) lays its coins on the very same surface.

export const HEAP = {
  /** Points of the grid to a cell, each way. */
  res: 6,
  /** How steeply coin lies: so much down for each cell out. */
  slope: 0.62,
  /** The foot of it does not end in an edge, but runs out thin, over so much of its height. */
  toe: 0.13,
  /** How steeply it runs out before a place that is kept clear. */
  taper: 1.05,
  /** How far in from the edges of its two cells the sides of the chest are: what it is heaped against. */
  inset: 0.13,
  /** How far into the gold the chest sits that stands on it: until it lies so high about it, the chest stands on the floor. */
  sink: 0.24,
  /** How far the heap leans out of the round: by this part of the way from the chest, in and out, in broad folds. */
  folds: 0.2,
  /** The little humps and hollows on it. */
  bumps: 0.055,
  /** A place where it lies thinner than this, on the whole, is not counted to it. */
  least: 0.012,
};

/** In how fine steps the height of it is found: so that so much gold always stands just so high, whatever stood there before. */
const FINE = 65536;

/** A cell of floor the heap may lie on: where; how far from the chest, by way of which corner; how high it may lie there; and whether it is to be kept clear as long as there is anywhere else. */
export interface HeapCell {
  x: number;
  z: number;
  /** The corner the way to the chest goes by, and how far that is from the chest - or, in sight of the chest, nothing. */
  from: { x: number; z: number; d: number } | null;
  cap: number;
  kept: boolean;
}

const FAR = 1e6;

/** How far a point of the floor is from the sides of the chest: nothing, under it. */
function fromChest(b: { x0: number; z0: number; x1: number; z1: number }, x: number, z: number): number {
  const i = HEAP.inset;
  return Math.hypot(Math.max(0, b.x0 + i - x, x - b.x1 + i), Math.max(0, b.z0 + i - z, z - b.z1 + i));
}

function hash(x: number, z: number, k: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Broad folds, the same wherever the heap has got to: -1 to 1, smooth, about one fold to `1 / f` cells. */
function fold(x: number, z: number, f: number, k: number): number {
  const px = x * f, pz = z * f, ix = Math.floor(px), iz = Math.floor(pz);
  const u = px - ix, v = pz - iz;
  const a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10);
  const n = (hash(ix, iz, k) * (1 - a) + hash(ix + 1, iz, k) * a) * (1 - b) + (hash(ix, iz + 1, k) * (1 - a) + hash(ix + 1, iz + 1, k) * a) * b;
  return n * 2 - 1;
}

export class GoldHeap {
  /** The corner of the grid, in cells; how many cells it covers; and how many points that is. */
  readonly x0: number;
  readonly z0: number;
  readonly w: number;
  readonly h: number;
  readonly nx: number;
  readonly nz: number;
  /** How high the gold lies at each point, above the floor. */
  readonly high: Float32Array;
  /** How high it lies where the chest stands. */
  top = 0;
  /** Goes up by one whenever it lies otherwise than it did. */
  version = 0;
  /** How much gold there is in it, as cells of it. */
  volume = 0;
  /** How high it stands: on the open floor - and where that is all taken, on what was kept clear. */
  private crest = 0;
  private late = 0;
  private readonly far: Float32Array;
  private readonly cap: Float32Array;
  /** How far each point is from what is kept clear - all of it, and only that which has to be. */
  private readonly rim: Float32Array;
  private readonly hard: Float32Array;
  private readonly bump: Float32Array;
  /** How much of a cell each point stands for. */
  private readonly part: Float32Array;
  /** The points that gold can lie at, nearest the chest first. */
  private readonly list: Int32Array;
  private readonly crestMost: number;
  private readonly lateMost: number;
  private readonly capTop: number;

  /**
   * @param chest the floor the chest stands on: two cells side by side (or one, in a very old game)
   * @param cells the floor the heap may lie on, the chest's own with it
   * @param open is this cell neither floor of the heap nor rock: somewhere gold would run out into, and may not?
   */
  constructor(readonly chest: { x0: number; z0: number; x1: number; z1: number }, readonly cells: readonly HeapCell[], open: (x: number, z: number) => boolean) {
    const R = HEAP.res;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const c of cells) {
      x0 = Math.min(x0, c.x);
      z0 = Math.min(z0, c.z);
      x1 = Math.max(x1, c.x);
      z1 = Math.max(z1, c.z);
    }
    this.x0 = --x0;
    this.z0 = --z0;
    this.w = x1 + 2 - x0;
    this.h = z1 + 2 - z0;
    const w = this.w, h = this.h, nx = (this.nx = w * R + 1), nz = (this.nz = h * R + 1), n = nx * nz;
    this.high = new Float32Array(n);
    this.far = new Float32Array(n).fill(FAR);
    this.cap = new Float32Array(n);
    this.rim = new Float32Array(n).fill(FAR);
    this.hard = new Float32Array(n).fill(FAR);
    this.bump = new Float32Array(n);
    this.part = new Float32Array(n);
    const at: (HeapCell | null)[] = new Array(w * h).fill(null);
    for (const c of cells) at[(c.z - z0) * w + c.x - x0] = c;
    const cellAt = (x: number, z: number): HeapCell | null => (x < 0 || z < 0 || x >= w || z >= h ? null : at[z * w + x]);
    // What is kept clear: nothing lies in it, nor at the edge of it.
    for (let cz = 0; cz < h; cz++) for (let cx = 0; cx < w; cx++) {
      const c = at[cz * w + cx];
      const shut = !c && open(cx + x0, cz + z0);
      if (!shut && !c?.kept) continue;
      for (let j = cz * R; j <= (cz + 1) * R; j++) for (let i = cx * R; i <= (cx + 1) * R; i++) {
        this.rim[j * nx + i] = 0;
        if (shut) this.hard[j * nx + i] = 0;
      }
    }
    this.spread(this.rim);
    this.spread(this.hard);
    // How far each point is from the chest, as the gold would have to go: between the middles of four cells it is
    // what all four say of it, each as much as it is near. (So that it goes round a corner without a seam.)
    const list: number[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const px = i / R, pz = j / R, o = j * nx + i;
      const bx = Math.floor(px - 0.5), bz = Math.floor(pz - 0.5);
      let sum = 0, all = 0, cap = 0;
      for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) {
        const c = cellAt(bx + a, bz + b);
        if (!c) continue;
        const k = (1 - Math.abs(px - (bx + a + 0.5))) * (1 - Math.abs(pz - (bz + b + 0.5)));
        if (k <= 1e-6) continue;
        sum += k * this.way(c, px + x0, pz + z0);
        cap += k * c.cap;
        all += k;
      }
      if (all <= 0) continue;
      const wx = px + x0, wz = pz + z0, d = sum / all;
      // In broad folds, and not in a round: never nearer than the chest itself.
      this.far[o] = d <= 0 ? 0 : Math.max(0, d * (1 + HEAP.folds * fold(wx, wz, 0.34, 1)) + 0.16 * Math.min(1, d) * fold(wx, wz, 0.9, 2));
      this.cap[o] = cap / all;
      // (The chest stands level on it.)
      const calm = Math.min(1, this.far[o] / 0.6);
      this.bump[o] = (fold(wx, wz, 1.15, 3) * 0.6 + fold(wx, wz, 2.1, 4) * 0.4) * calm * calm * (3 - 2 * calm);
      let q = 0;
      for (let b = -1; b < 1; b++) for (let a = -1; a < 1; a++) if (cellAt(Math.floor((i + a) / R), Math.floor((j + b) / R)) && i + a >= 0 && j + b >= 0) q++;
      this.part[o] = q / (4 * R * R);
      if (this.hard[o] > 0) list.push(o);
    }
    list.sort((a, b) => this.far[a] - this.far[b]);
    this.list = Int32Array.from(list);
    let most = 0, late = 0, top = Infinity;
    for (const o of list) {
      const m = this.cap[o] + HEAP.slope * this.far[o];
      late = Math.max(late, m);
      if (this.rim[o] > 0) most = Math.max(most, m);
    }
    for (const c of cells) if (this.inChest(c.x, c.z)) top = Math.min(top, c.cap);
    this.crestMost = most;
    this.lateMost = late;
    this.capTop = Number.isFinite(top) ? top : 0;
  }

  private inChest(x: number, z: number): boolean {
    const c = this.chest;
    return x >= c.x0 && x < c.x1 && z >= c.z0 && z < c.z1;
  }

  /** How far it is from the chest to a point, by the way that leads to this cell. */
  private way(c: HeapCell, x: number, z: number): number {
    return c.from ? c.from.d + Math.hypot(x - c.from.x, z - c.from.z) : fromChest(this.chest, x, z);
  }

  /** From nought at some points, how far every other is from the nearest of them, in cells. */
  private spread(f: Float32Array): void {
    const nx = this.nx, nz = this.nz, a = 1 / HEAP.res, b = a * Math.SQRT2, c = a * Math.sqrt(5);
    const near = (o: number, i: number, j: number, di: number, dj: number, d: number): void => {
      const x = i + di, z = j + dj;
      if (x < 0 || z < 0 || x >= nx || z >= nz) return;
      const v = f[z * nx + x] + d;
      if (v < f[o]) f[o] = v;
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const o = j * nx + i;
      near(o, i, j, -1, 0, a);
      near(o, i, j, 0, -1, a);
      near(o, i, j, -1, -1, b);
      near(o, i, j, 1, -1, b);
      near(o, i, j, -2, -1, c);
      near(o, i, j, -1, -2, c);
      near(o, i, j, 1, -2, c);
      near(o, i, j, 2, -1, c);
    }
    for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) {
      const o = j * nx + i;
      near(o, i, j, 1, 0, a);
      near(o, i, j, 0, 1, a);
      near(o, i, j, 1, 1, b);
      near(o, i, j, -1, 1, b);
      near(o, i, j, 2, 1, c);
      near(o, i, j, 1, 2, c);
      near(o, i, j, -1, 2, c);
      near(o, i, j, -2, 1, c);
    }
  }

  /** The slope of it: so high at the chest, how high is it so far from there? Its foot runs out thin. */
  private static slant(crest: number, far: number): number {
    const u = crest - HEAP.slope * far, t = Math.min(HEAP.toe, crest * 0.5);
    if (u >= t) return u;
    return u <= -t || t <= 0 ? 0 : ((u + t) * (u + t)) / (4 * t);
  }

  /** How high it lies at a point of the grid, if it stands so high. */
  private lies(o: number, crest: number, late: number): number {
    const far = this.far[o];
    let y = 0;
    if (crest > 0 && this.rim[o] > 0) y = Math.min(GoldHeap.slant(crest, far), this.rim[o] * HEAP.taper);
    if (late > 0) y = Math.max(y, Math.min(GoldHeap.slant(late, far), this.hard[o] * HEAP.taper));
    if (y <= 0) return 0;
    const b = Math.min(1, y / 0.35);
    return Math.min(y + this.bump[o] * HEAP.bumps * b * b * (3 - 2 * b), this.cap[o]);
  }

  private bulk(crest: number, late: number): number {
    const out = (Math.max(crest, late) + HEAP.toe) / HEAP.slope, { list, far, part } = this;
    let v = 0;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (far[o] > out) break;
      if (part[o] <= 0) continue;
      const y = this.lies(o, crest, late);
      // (Where the chest stands there is no gold until it has been lifted: what would lie there is the chest.)
      v += (far[o] > 0 ? y : Math.max(0, y - HEAP.sink)) * part[o];
    }
    return v;
  }

  /**
   * Heap up so much gold: `volume` of it, as cells full. It stands as high as so much makes it. (More than there is
   * any room for fills all the room there is.)
   */
  fill(volume: number): void {
    if (volume === this.volume && this.version > 0) return;
    this.volume = volume;
    let crest = 0, late = 0;
    if (volume > 0) {
      const find = (most: number, was: number, of: (v: number) => number): number => {
        // The lowest step at which there is room for it all: looked for about where it stood before, which is near it.
        let lo = 0, hi = Math.ceil(most * FINE);
        const holds = (k: number): boolean => of(k / FINE) >= volume;
        let k = Math.round(was * FINE);
        for (let step = 1024; k > lo && k < hi; step *= 8) {
          if (holds(k)) {
            hi = k;
            k -= step;
            if (k > lo && !holds(k)) {
              lo = k;
              break;
            }
          } else {
            lo = k;
            k += step;
            if (k < hi && holds(k)) {
              hi = k;
              break;
            }
          }
        }
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (holds(mid)) hi = mid;
          else lo = mid;
        }
        return hi / FINE;
      };
      if (this.bulk(this.crestMost, 0) >= volume) crest = find(this.crestMost, this.crest, (v) => this.bulk(v, 0));
      else {
        // Everywhere that may be heaped is heaped to the roof: then over what was kept clear, too.
        crest = this.crestMost;
        late = find(this.lateMost, this.late, (v) => this.bulk(crest, v));
      }
    }
    this.crest = crest;
    this.late = late;
    this.high.fill(0);
    for (const o of this.list) this.high[o] = this.lies(o, crest, late);
    this.top = Math.min(GoldHeap.slant(Math.max(crest, late), 0), this.capTop);
    this.version++;
  }

  /** How high the gold lies at a point of the floor, above it. */
  at(x: number, z: number): number {
    const R = HEAP.res, px = (x - this.x0) * R, pz = (z - this.z0) * R;
    const i = Math.floor(px), j = Math.floor(pz);
    if (i < 0 || j < 0 || i >= this.nx - 1 || j >= this.nz - 1) return 0;
    const u = px - i, v = pz - j, o = j * this.nx + i, f = this.high;
    return (f[o] * (1 - u) + f[o + 1] * u) * (1 - v) + (f[o + this.nx] * (1 - u) + f[o + this.nx + 1] * u) * v;
  }

  /** How far from the chest its foot is, where nothing is in its way. */
  get foot(): number {
    const c = Math.max(this.crest, this.late);
    return c > 0 ? (c + Math.min(HEAP.toe, c * 0.5)) / HEAP.slope : 0;
  }

  /** How far inside its foot a point of the grid is, by how high it would lie there; less than nothing, and no less than -2, outside it. */
  within(o: number): number {
    if (this.hard[o] <= 0 || this.far[o] >= FAR) return -2;
    const s = Math.min(this.crest - HEAP.slope * this.far[o], this.rim[o] > 0 ? this.rim[o] * HEAP.taper : -2);
    return Math.max(-2, this.late > 0 ? Math.max(s, this.late - HEAP.slope * this.far[o]) : s);
  }

  /** How far a point of the floor is from the chest, as the gold would go; very far, where it cannot. */
  wayAt(x: number, z: number): number {
    const R = HEAP.res, i = Math.round((x - this.x0) * R), j = Math.round((z - this.z0) * R);
    return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? FAR : this.far[j * this.nx + i];
  }

  /** How high the chest stands on it: not at all, until the gold lies higher about it than it sits in it. */
  get lift(): number {
    return Math.max(0, this.top - HEAP.sink);
  }

  /** How high it lies in a cell, on the whole. */
  mean(x: number, z: number): number {
    const R = HEAP.res, i0 = (x - this.x0) * R, j0 = (z - this.z0) * R;
    if (i0 < 0 || j0 < 0 || i0 + R >= this.nx || j0 + R >= this.nz) return 0;
    let s = 0;
    for (let j = 0; j <= R; j++) for (let i = 0; i <= R; i++) {
      s += this.high[(j0 + j) * this.nx + i0 + i] * (i === 0 || i === R ? 0.5 : 1) * (j === 0 || j === R ? 0.5 : 1);
    }
    return s / (R * R);
  }
}

/**
 * The floor a heap may lie on, and how the gold would get to each place of it: straight from the chest to what can be
 * seen from there, and round the corners to the rest. `may` says of a cell whether gold may lie in it, `past` whether
 * there is a way cornerwise between two; `cap` how high, and `kept` whether it is to be left clear while it can be.
 */
export function heapFloor(
  chest: { x0: number; z0: number; x1: number; z1: number }, wide: number, may: (x: number, z: number) => boolean,
  fits: (x: number, z: number) => boolean, cap: (x: number, z: number) => number, kept: (x: number, z: number) => boolean,
): HeapCell[] {
  interface Spot {
    x: number;
    z: number;
    d: number;
    from: { x: number; z: number; d: number } | null;
    done: boolean;
  }
  const key = (x: number, z: number): number => x + z * 4096;
  const spots = new Map<number, Spot>(), can = new Map<number, boolean>();
  const ok = (x: number, z: number): boolean => {
    const k = key(x, z);
    let v = can.get(k);
    if (v === undefined) can.set(k, (v = may(x, z)));
    return v;
  };
  const inside = (x: number, z: number): boolean => x >= chest.x0 && x < chest.x1 && z >= chest.z0 && z < chest.z1;
  const clampTo = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  /** Is there nothing between two points but floor of the heap? */
  const sees = (ax: number, az: number, bx: number, bz: number): boolean => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 4);
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + ((bx - ax) * i) / Math.max(1, n)), z = Math.floor(az + ((bz - az) * i) / Math.max(1, n));
      if (!inside(x, z) && !ok(x, z)) return false;
    }
    return true;
  };
  const open: Spot[] = [];
  for (let z = chest.z0; z < chest.z1; z++) for (let x = chest.x0; x < chest.x1; x++) {
    const s: Spot = { x, z, d: 0, from: null, done: false };
    spots.set(key(x, z), s);
    open.push(s);
  }
  while (open.length > 0) {
    let b = 0;
    for (let i = 1; i < open.length; i++) if (open[i].d < open[b].d) b = i;
    const s = open[b];
    open[b] = open[open.length - 1];
    open.pop();
    if (s.done) continue;
    s.done = true;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const x = s.x + dx, z = s.z + dz;
      const had = spots.get(key(x, z));
      if (had?.done || !ok(x, z) || (dx && dz && !fits(x, s.z) && !fits(s.x, z))) continue;
      const cx = x + 0.5, cz = z + 0.5;
      let from = s.from, d: number;
      if (!from) {
        // Seen from the chest: from the nearest edge of it.
        const ex = clampTo(cx, chest.x0 + 0.05, chest.x1 - 0.05), ez = clampTo(cz, chest.z0 + 0.05, chest.z1 - 0.05);
        d = fromChest(chest, cx, cz);
        if (!sees(ex, ez, cx, cz)) from = { x: s.x + 0.5, z: s.z + 0.5, d: s.d };
      } else {
        d = from.d + Math.hypot(cx - from.x, cz - from.z);
        if (!sees(from.x, from.z, cx, cz)) from = { x: s.x + 0.5, z: s.z + 0.5, d: s.d };
      }
      if (from && from.x === s.x + 0.5 && from.z === s.z + 0.5) d = s.d + Math.hypot(dx, dz);
      if (d > wide || (had && had.d <= d + 1e-6)) continue;
      const t: Spot = { x, z, d, from, done: false };
      spots.set(key(x, z), t);
      open.push(t);
    }
  }
  const out: HeapCell[] = [];
  for (const s of [...spots.values()].sort((a, b) => a.d - b.d || a.z - b.z || a.x - b.x)) out.push({ x: s.x, z: s.z, from: s.from, cap: cap(s.x, s.z), kept: !inside(s.x, s.z) && kept(s.x, s.z) });
  return out;
}
