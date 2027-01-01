// The troll caves: five hollows in the foot of the mountain, each with a way in from outside - two cells wide and
// three high - a passage that climbs or sinks from there, and a hall at the end of it. A cave troll has each of
// them, and a pack of goblins with it.
//
// Here is only where they lie and what shape they are: worked out with the land, from its seed. Nobody knows of one
// until somebody has come up to its mouth or dug into it. Until then what lies behind the mouth is CAVERN, which is
// rock to whoever looks - in the view of the mountain cut open too. Who lives there, and what they do, is in `game.ts`.
import { AIR, CAVERN } from './blocks';
import { CS, DEN, GATE_X, GATE_Z, GROUND, ROAD_Z, WX, WZ, cellKey, keyX, keyY, keyZ } from './config';
import { fbm3, hash2, hash3 } from './rng';

/** The four ways one can go in by: east, west, south, north. */
export const IN_X = [1, -1, 0, 0];
export const IN_Z = [0, 0, 1, -1];

/**
 * Where a cave lies: the first cell of its mouth, the one of the two with the lesser x and z; the way in; and the floor
 * of its hall. `cut`: so many cells before the mouth the slope is cut away, level with it, for one to get to it.
 * `size`: how great its hall is, beside the measure of them all - less than one only where the mountain has no room for more.
 */
export interface DenSite {
  x: number;
  y: number;
  z: number;
  dir: number;
  floor: number;
  seed: number;
  cut: number;
  size: number;
}

/** What the land is like, as the one who looks for a place for a cave has to know it. */
export interface Lie {
  height: Uint16Array;
  /** 1 on the mountain. */
  mount: Uint8Array;
  flora: Uint8Array;
  road: Uint8Array;
  roadZ(x: number): number;
  falls: readonly { x: number; z: number; w: number }[];
}

/** One cave, cut to shape: what each cell in the box about it is. */
export class DenShape {
  readonly x0: number;
  readonly y0: number;
  readonly z0: number;
  readonly w: number;
  readonly h: number;
  readonly d: number;
  /** 0 rock, 1 hollow. 2 what is open to whoever looks in from outside: the first cells of the mouth. */
  readonly cells: Uint8Array;
  /** The middle of the hall, on its floor. */
  readonly mid: [number, number, number];
  /** How long the passage is. */
  readonly long: number;

  constructor(readonly site: DenSite) {
    const { x, y, z, dir, floor, seed } = site;
    const ix = IN_X[dir], iz = IN_Z[dir];
    this.long = passage(site);
    const long = this.long, LONG = DEN.long * site.size, BROAD = DEN.broad * site.size, HIGH = Math.round(DEN.high * site.size), R = LONG / 2;
    // The hall lies with its length along the way in, or a little to one side of that.
    const bend = (hash2(seed, 3, 11) - 0.5) * 8;
    const ax = x + ix * (long + R - 1) + (iz !== 0 ? bend : 0), az = z + iz * (long + R - 1) + (ix !== 0 ? bend : 0);
    this.mid = [Math.round(ax), floor, Math.round(az)];
    const pad = 4, side = Math.ceil(BROAD / 2 + Math.abs(bend)) + pad;
    const ends = [x, x + ix * (long + LONG + pad)], endz = [z, z + iz * (long + LONG + pad)];
    this.x0 = Math.max(0, Math.floor(ix !== 0 ? Math.min(...ends) : x - side) - 2);
    this.z0 = Math.max(0, Math.floor(iz !== 0 ? Math.min(...endz) : z - side) - 2);
    this.w = Math.min(WX, Math.ceil(ix !== 0 ? Math.max(...ends) : x + side + 1) + 3) - this.x0;
    this.d = Math.min(WZ, Math.ceil(iz !== 0 ? Math.max(...endz) : z + side + 1) + 3) - this.z0;
    this.y0 = Math.min(y, floor) - 1;
    this.h = Math.max(y + 4, floor + HIGH + 2) - this.y0 + 1;
    this.cells = new Uint8Array(this.w * this.h * this.d);
    const set = (px: number, py: number, pz: number, v: number): void => {
      const i = this.at(px, py, pz);
      if (i >= 0) this.cells[i] = v;
    };
    // The hall: three great hollows that run into one another, ragged at the walls, over one floor.
    const lobes: [number, number, number, number, number][] = [];
    for (let k = -1; k <= 1; k++) {
      const off = k * R * 0.56, turn = (hash2(seed, 20 + k, 7) - 0.5) * 5;
      const r = k === 0 ? 0.62 : 0.5 + hash2(seed, 30 + k, 7) * 0.08;
      lobes.push([ax + ix * off + (iz !== 0 ? turn : 0), az + iz * off + (ix !== 0 ? turn : 0), R * r, (BROAD / 2) * (k === 0 ? 1 : 0.72 + hash2(seed, 40 + k, 7) * 0.2), HIGH * (k === 0 ? 1 : 0.72 + hash2(seed, 50 + k, 7) * 0.2)]);
    }
    for (let pz = this.z0; pz < this.z0 + this.d; pz++) {
      for (let px = this.x0; px < this.x0 + this.w; px++) {
        for (let py = floor; py <= floor + HIGH; py++) {
          let q = Infinity;
          for (const [lx, lz, along, across, up] of lobes) {
            const a = (px + 0.5 - lx) * ix + (pz + 0.5 - lz) * iz, b = (px + 0.5 - lx) * iz + (pz + 0.5 - lz) * ix;
            q = Math.min(q, (a / along) ** 2 + (b / across) ** 2 + ((py - floor) / up) ** 2);
          }
          // (How ragged the wall is only matters near it.)
          if (q >= 1.38) continue;
          if (q < 0.62 || q + (fbm3(px / 5, py / 4, pz / 5, seed + 9, 2) - 0.5) * 0.75 < 1) set(px, py, pz, 1);
        }
      }
    }
    // Pillars of rock that were left standing in it: thick at the foot and at the head. Not where the way in comes out, nor in the middle.
    for (let k = 0; k < 5; k++) {
      const a = (hash2(seed, 60 + k, 7) - 0.5) * LONG * 0.8, b = (hash2(seed, 70 + k, 7) < 0.5 ? -1 : 1) * (3.5 + hash2(seed, 80 + k, 7) * (BROAD / 2 - 5));
      if (Math.abs(a) < 5 && Math.abs(b) < 5) continue;
      const cx = ax + ix * a + iz * b, cz = az + iz * a + ix * b;
      for (let py = floor; py <= floor + HIGH; py++) {
        const t = (py - floor) / HIGH, r = 0.7 + 1.1 * Math.max(0, 0.35 - t) + 1.6 * Math.max(0, t - 0.55);
        for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
          const px = Math.floor(cx) + dx, pz = Math.floor(cz) + dz;
          if (Math.hypot(px + 0.5 - cx, pz + 0.5 - cz) <= r + (hash3(px, py, pz, seed) - 0.5) * 0.5) set(px, py, pz, 0);
        }
      }
    }
    // The passage, two cells wide and three high, up or down to the floor of the hall, and on into the middle of it.
    for (let i = 0; i < long + R * 0.8; i++) {
      const fy = i < long ? this.step(i) : floor;
      const open = Math.max(fy, this.step(Math.max(0, i - 1)), this.step(Math.min(long, i + 1))) + 2;
      for (let s = 0; s < 2; s++) {
        for (let py = fy; py <= open; py++) set(x + ix * i + (iz !== 0 ? s : 0), py, z + iz * i + (ix !== 0 ? s : 0), i < DEN.porch ? 2 : 1);
      }
    }
  }

  /** The floor of the passage so many cells in. */
  step(i: number): number {
    const { y, floor } = this.site;
    if (i >= this.long) return floor;
    // (Level for the first few cells, and for the last; and in between a step at every second cell, or fewer.)
    const a = DEN.porch + 1, b = this.long - 2, t = Math.max(0, Math.min(1, (i - a) / Math.max(1, b - a)));
    return y + Math.round((floor - y) * t);
  }

  private at(x: number, y: number, z: number): number {
    const lx = x - this.x0, ly = y - this.y0, lz = z - this.z0;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= this.w || ly >= this.h || lz >= this.d) return -1;
    return (ly * this.d + lz) * this.w + lx;
  }

  /** What a cell is: 0 rock - or no part of this - 1 hollow, 2 the mouth. */
  get(x: number, y: number, z: number): number {
    const i = this.at(x, y, z);
    return i < 0 ? 0 : this.cells[i];
  }

  /** Cut it out of a chunk that has just been filled. */
  cut(x0: number, y0: number, z0: number, out: Uint8Array): void {
    if (x0 + CS <= this.x0 || y0 + CS <= this.y0 || z0 + CS <= this.z0 || x0 >= this.x0 + this.w || y0 >= this.y0 + this.h || z0 >= this.z0 + this.d) return;
    for (let y = Math.max(y0, this.y0); y < Math.min(y0 + CS, this.y0 + this.h); y++) {
      for (let z = Math.max(z0, this.z0); z < Math.min(z0 + CS, this.z0 + this.d); z++) {
        for (let x = Math.max(x0, this.x0); x < Math.min(x0 + CS, this.x0 + this.w); x++) {
          const v = this.cells[((y - this.y0) * this.d + (z - this.z0)) * this.w + (x - this.x0)];
          if (v) out[((y - y0) * CS + (z - z0)) * CS + (x - x0)] = v === 2 ? AIR : CAVERN;
        }
      }
    }
  }
}

/**
 * The way of a cave troll: two cells wide each way and three high, and not stopped by rock. Each place it can be in is given by the
 * cell of its feet with the least x and z. `cell` says of a cell whether it is open (0), rock that it can break (1), or
 * neither (2); `cost` is how far round it goes sooner than break one. Null where there is none.
 */
export function trollWay(
  cell: (x: number, y: number, z: number) => number, holds: (x: number, y: number, z: number) => boolean, sx: number, sy: number, sz: number,
  goal: (x: number, y: number, z: number) => boolean, ax: number, az: number, cost: number, most: number,
): number[] | null {
  if (goal(sx, sy, sz)) return [];
  const g = new Map<number, number>(), from = new Map<number, number>(), done = new Set<number>();
  // (A heap of those to look at next, the least first.)
  const hk: number[] = [], hf: number[] = [];
  const push = (k: number, f: number): void => {
    let i = hk.length;
    hk.push(k);
    hf.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (hf[p] <= f) break;
      hk[i] = hk[p];
      hf[i] = hf[p];
      i = p;
    }
    hk[i] = k;
    hf[i] = f;
  };
  const pop = (): number => {
    const top = hk[0], k = hk.pop()!, f = hf.pop()!, n = hk.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && hf[c + 1] < hf[c]) c++;
        if (hf[c] >= f) break;
        hk[i] = hk[c];
        hf[i] = hf[c];
        i = c;
      }
      hk[i] = k;
      hf[i] = f;
    }
    return top;
  };
  // (It looks straight for where it is going first, and not for the shortest way there is: it is a troll.)
  const far = (x: number, z: number): number => Math.max(0, Math.hypot(x + 1 - ax, z + 1 - az) - 2.5) * 2;
  const start = cellKey(sx, sy, sz);
  g.set(start, 0);
  push(start, far(sx, sz));
  for (let n = 0; n < most && hk.length > 0; ) {
    const k = pop();
    if (done.has(k)) continue;
    done.add(k);
    n++;
    const x = keyX(k), y = keyY(k), z = keyZ(k), here = g.get(k)!;
    if (goal(x, y, z)) {
      const out: number[] = [];
      for (let c = k; c !== start; c = from.get(c)!) out.push(c);
      return out.reverse();
    }
    for (let d = 0; d < 4; d++) {
      const nx = x + IN_X[d], nz = z + IN_Z[d];
      if (nx < 1 || nz < 1 || nx > WX - 3 || nz > WZ - 3) continue;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy, q = cellKey(nx, ny, nz);
        if (done.has(q)) continue;
        // Something under it: two of the four cells, at the least.
        let under = 0, rock = 0;
        for (let i = 0; i < 4; i++) if (holds(nx + (i & 1), ny - 1, nz + (i >> 1))) under++;
        if (under < 2) continue;
        for (let i = 0; i < 12 && rock >= 0; i++) {
          const c = cell(nx + (i & 1), ny + (i >> 2), nz + ((i >> 1) & 1));
          rock = c === 2 ? -1 : rock + c;
        }
        if (rock < 0) continue;
        const to = here + 1 + Math.abs(dy) * 0.4 + rock * cost;
        if (to >= (g.get(q) ?? Infinity)) continue;
        g.set(q, to);
        from.set(q, k);
        push(q, to + far(nx, nz));
      }
    }
  }
  return null;
}

/** How long the passage of a cave is: long enough to come to the level of its hall by easy steps. */
function passage(s: DenSite): number {
  return Math.max(9, DEN.porch + 4 + Math.abs(s.floor - s.y) * 2);
}

/**
 * Find places for the caves: DEN.n of them, or as many as there is room for. The mouth of each is in a wall of rock
 * that one can walk up to from the road; the rock lies thick over all of it; it is a good way from the gate, and from the others.
 * `keep` says of a column that nothing may be cut there.
 */
export function findDens(lie: Lie, seed: number, keep: (x: number, z: number) => boolean): DenSite[] {
  const H = lie.height;
  // Where one can walk to from the road: a step up or down at a time, and not through a tree.
  const walk = new Uint8Array(WX * WZ);
  const queue = new Int32Array(WX * WZ);
  let head = 0, tail = 0;
  const from = lie.roadZ(GATE_X) * WX + GATE_X;
  walk[from] = 1;
  queue[tail++] = from;
  while (head < tail) {
    const c = queue[head++], x = c % WX, z = (c - x) / WX;
    for (let d = 0; d < 4; d++) {
      const nx = x + IN_X[d], nz = z + IN_Z[d];
      if (nx < 3 || nz < 3 || nx >= WX - 3 || nz >= WZ - 3) continue;
      const n = nz * WX + nx;
      if (walk[n] || Math.abs(H[n] - H[c]) > 1 || (lie.flora[n] > 0 && lie.flora[n] < 16)) continue;
      walk[n] = 1;
      queue[tail++] = n;
    }
  }
  const spots: { s: DenSite; rank: number }[] = [];
  for (let k = 0; k < tail; k++) {
    const c = queue[k], x = c % WX, z = (c - x) / WX, y = H[c];
    if (y > GROUND + DEN.up + 2 || Math.hypot(x - GATE_X, z - GATE_Z) < DEN.far || Math.abs(z - lie.roadZ(x)) <= 4) continue;
    for (let dir = 0; dir < 4; dir++) {
      const ix = IN_X[dir], iz = IN_Z[dir];
      // (The mouth is two cells wide; its other half lies to the side with the greater x or z.)
      const sx = iz !== 0 ? 1 : 0, sz = ix !== 0 ? 1 : 0;
      const c2 = (z + sz) * WX + x + sx;
      if (!walk[c2] || H[c2] !== y) continue;
      // In a wall of rock right before one - or as soon as the slope is high enough over a level cut into it.
      let cut = 0;
      for (; cut <= DEN.cut; cut++) {
        const px = x + ix * (cut + 1), pz = z + iz * (cut + 1);
        if (px < 8 || pz < 8 || px > WX - 9 || pz > WZ - 9) {
          cut = 99;
          break;
        }
        const ha = H[pz * WX + px], hb = H[(pz + sz) * WX + px + sx];
        if (ha >= y + 4 && hb >= y + 4) {
          if (!lie.mount[pz * WX + px]) cut = 99;
          break;
        }
        // (It has to go up from the first step on: else this is not where the slope begins.)
        if (Math.min(ha, hb) < y || Math.max(ha, hb) <= y) {
          cut = 99;
          break;
        }
      }
      if (cut > DEN.cut) continue;
      spots.push({
        s: { x: x + ix * (cut + 1), y, z: z + iz * (cut + 1), dir, floor: GROUND, seed: Math.floor(hash2(x, z, seed + 910 + dir) * 1e6), cut, size: 1 },
        // (Rather on the side of the mountain the gate looks out from, and rather in a wall than in a cut.)
        rank: hash2(x, z, seed + 920 + dir) - (z >= ROAD_Z ? 0.6 : 0) + cut * 0.03,
      });
    }
  }
  spots.sort((p, q) => p.rank - q.rank);
  const out: DenSite[] = [];
  const shapes: DenShape[] = [];
  // (Those that have been looked at and will not do: what is right beside one of them will not either, as a rule. So
  // many may be cut to shape to see, and no more; where that finds too few, the halls of the rest are smaller.)
  let failed: DenSite[] = [], tries = 0, was = 1;
  for (const [apart, size, most] of [[56, 1, 90], [40, 1, 130], [30, 1, 160], [30, 0.82, 210], [24, 0.7, 300], [20, 0.55, 500]]) {
    if (size !== was) failed = [];
    was = size;
    for (const { s } of spots) {
      if (out.length >= DEN.n) return out;
      if (tries >= most) break;
      if (out.some((o) => Math.hypot(o.x - s.x, o.z - s.z) < apart)) continue;
      if (failed.some((o) => o.dir === s.dir && Math.abs(o.x - s.x) + Math.abs(o.z - s.z) <= 4)) continue;
      // (Where its hall cannot lie at the level it drew, another may do.)
      for (let t = 0; t < 6; t++) {
        const site = { ...s, size, floor: GROUND + Math.floor(hash2(s.seed, t, seed + 930) * (DEN.up + DEN.down + 1)) - DEN.down };
        if (!mayLie(site, lie)) continue;
        const shape = new DenShape(site);
        tries++;
        if (!roomFor(shape, lie, keep) || shapes.some((o) => meet(o, shape))) continue;
        out.push(site);
        shapes.push(shape);
        break;
      }
      if (out[out.length - 1]?.seed !== s.seed) failed.push(s);
    }
  }
  return out;
}

/** At a glance, before it is cut to shape: does the rock stand high enough over where the hall would lie? */
function mayLie(s: DenSite, lie: Lie): boolean {
  const ix = IN_X[s.dir], iz = IN_Z[s.dir], long = passage(s), LONG = DEN.long * s.size, BROAD = DEN.broad * s.size, HIGH = DEN.high * s.size;
  for (const [a, b, up] of GLANCE) {
    const x = Math.round(s.x + ix * (long + a * LONG) + iz * b * BROAD), z = Math.round(s.z + iz * (long + a * LONG) + ix * b * BROAD);
    if (x < 6 || z < 6 || x >= WX - 6 || z >= WZ - 6 || !lie.mount[z * WX + x] || lie.height[z * WX + x] < s.floor + up * HIGH + 4) return false;
  }
  return true;
}
/** Where it is looked at: so far along the hall, so far to the side, and how much of its height it has there. */
const GLANCE = [[0.5, 0, 1], [0.1, 0, 0.5], [0.3, 0, 0.9], [0.7, 0, 0.9], [0.95, 0, 0.3], [0.5, 0.4, 0.3], [0.5, -0.4, 0.3], [0.25, 0.25, 0.3], [0.25, -0.25, 0.3], [0.75, 0.25, 0.3], [0.75, -0.25, 0.3]];

/** Do the boxes of two of them meet? */
function meet(a: DenShape, b: DenShape): boolean {
  return a.x0 < b.x0 + b.w && b.x0 < a.x0 + a.w && a.z0 < b.z0 + b.d && b.z0 < a.z0 + a.d;
}

/** Is there rock enough over all of it, and nothing that may not be touched? */
function roomFor(s: DenShape, lie: Lie, keep: (x: number, z: number) => boolean): boolean {
  const { x, z, dir } = s.site;
  for (let i = 0; i <= s.site.cut + 2; i++) if (keep(x - IN_X[dir] * i, z - IN_Z[dir] * i)) return false;
  if (s.x0 < 6 || s.z0 < 6 || s.x0 + s.w > WX - 6 || s.z0 + s.d > WZ - 6) return false;
  for (const f of lie.falls) if (s.x0 - 4 < f.x + f.w && f.x < s.x0 + s.w + 4 && s.z0 - 4 < GATE_Z + 14 && f.z - 2 < s.z0 + s.d) return false;
  for (let pz = s.z0; pz < s.z0 + s.d; pz++) {
    for (let px = s.x0; px < s.x0 + s.w; px++) {
      let top = -1;
      for (let py = s.y0 + s.h - 1; py >= s.y0; py--) {
        if (!s.get(px, py, pz)) continue;
        top = py;
        break;
      }
      if (top < 0) continue;
      if (keep(px, pz)) return false;
      // (Nowhere under the dwarfs' own first halls.)
      if (Math.abs(px - GATE_X) < DEN.clear && pz > GATE_Z - DEN.clear * 2 && pz < GATE_Z + 4) return false;
      const deep = (px - x) * IN_X[dir] + (pz - z) * IN_Z[dir];
      if (lie.height[pz * WX + px] < top + (deep < 2 ? 2 : deep < 6 ? 3 : 5)) return false;
    }
  }
  return true;
}
