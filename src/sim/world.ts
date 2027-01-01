// The world as it stands: the mountain, less what has been dug out of it, plus what has been built in it.
//
// It is kept in chunks, and only the chunks something has touched exist. A chunk that nobody has dug
// towards is known only as "all rock" or "all sky" and takes no memory, no light and no mesh; with a
// thousand levels of rock under the gate, that is nearly all of them.
import { AIR, CAVERN, DARK, EMIT_COLD, EMIT_WARM, GLOW, MAGMA, OPAQUE, STONE, WORKS, WORKS_FIRE, WORKS_LIT } from './blocks';
import { CHUNKS, CS, CS3, CS_BITS, CS_MASK, CX, CY, CZ, WX, WY, WZ } from './config';
import { Gen, K_ROCK, K_SKY, LAND } from './gen';

/**
 * Light is three strengths packed in the sixteen bits of a cell: daylight (0..31), warm light from fire,
 * lamps and lava (0..63) and cold light from crystal (0..31). Each loses one for every cell it travels.
 */
export const L_SKY = 0;
export const L_WARM = 5;
export const L_COLD = 11;
/** Full daylight. */
export const SKY_MAX = 31;
/** The strength of a lantern: the brightest any lamp is. */
export const LAMP_MAX = 30;
const maskOf = (shift: number): number => (shift === L_WARM ? 63 : 31);
export const skyOf = (l: number): number => l & 31;
export const warmOf = (l: number): number => (l >> 5) & 63;
export const coldOf = (l: number): number => (l >> 11) & 31;

/** A set of cells, kept as a bit a cell in whichever chunks have any: cheap to ask of, and cheap to ask "is there one near here?". */
export class MarkSet {
  readonly bits: (Uint8Array | null)[] = new Array(CHUNKS).fill(null);
  readonly count = new Uint16Array(CHUNKS);
  total = 0;

  /** Cells that are never put in the set, if there are any: says whether one may be. */
  guard: ((x: number, y: number, z: number) => boolean) | null = null;

  constructor(private readonly changed: ((ci: number) => void) | null = null) {}

  has(x: number, y: number, z: number): boolean {
    if (x < 0 || z < 0 || y < 0 || x >= WX || z >= WZ || y >= WY) return false;
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    if (this.count[ci] === 0) return false;
    const li = ((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK);
    return ((this.bits[ci]![li >> 3] >> (li & 7)) & 1) === 1;
  }

  /** Put a cell in the set, or take it out. Says whether that changed anything. */
  set(x: number, y: number, z: number, on: boolean): boolean {
    if (x < 0 || z < 0 || y < 0 || x >= WX || z >= WZ || y >= WY) return false;
    if (on && this.guard && !this.guard(x, y, z)) return false;
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    const li = ((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK);
    let m = this.bits[ci];
    if (!m) {
      if (!on) return false;
      m = this.bits[ci] = new Uint8Array(CS3 >> 3);
    }
    const bit = 1 << (li & 7);
    if (((m[li >> 3] & bit) !== 0) === on) return false;
    if (on) {
      m[li >> 3] |= bit;
      this.count[ci]++;
      this.total++;
    } else {
      m[li >> 3] &= ~bit;
      this.count[ci]--;
      this.total--;
    }
    this.changed?.(ci);
    return true;
  }

  /** Is any cell of the set in the box from (x0, y0, z0) to (x1, y1, z1)? Quick; may say yes when the answer is no. */
  near(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    if (this.total === 0) return false;
    const ax = (x0 < 0 ? 0 : x0) >> CS_BITS, bx = (x1 >= WX ? WX - 1 : x1) >> CS_BITS;
    const ay = (y0 < 0 ? 0 : y0) >> CS_BITS, by = (y1 >= WY ? WY - 1 : y1) >> CS_BITS;
    const az = (z0 < 0 ? 0 : z0) >> CS_BITS, bz = (z1 >= WZ ? WZ - 1 : z1) >> CS_BITS;
    for (let cy = ay; cy <= by; cy++) for (let cz = az; cz <= bz; cz++) for (let cx = ax; cx <= bx; cx++) if (this.count[(cy * CZ + cz) * CX + cx]) return true;
    return false;
  }

  /** Is any cell of the set in the box from (x0, y0, z0) to (x1, y1, z1)? The true answer; for small boxes. */
  any(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    if (!this.near(x0, y0, z0, x1, y1, z1)) return false;
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (this.has(x, y, z)) return true;
    return false;
  }

  /**
   * A cell of the set near (x, y, z): the nearest one in the nearest chunk that holds any - or, with `skip`,
   * in the next nearest but `skip`. Its key (x + z * 256 + y * 65536), or -1 if the set is empty.
   * With `not`, the nearest cell of all that is not one of those: or -1.
   */
  nearest(x: number, y: number, z: number, skip = 0, not: ReadonlySet<number> | null = null): number {
    if (this.total === 0) return -1;
    if (not && not.size > 0) {
      let best = -1, bestD = Infinity;
      for (let ci = 0; ci < CHUNKS; ci++) {
        if (!this.count[ci]) continue;
        const x0 = (ci % CX) << CS_BITS, z0 = (((ci / CX) | 0) % CZ) << CS_BITS, y0 = ((ci / (CX * CZ)) | 0) << CS_BITS;
        const dx = x < x0 ? x0 - x : x > x0 + CS_MASK ? x - x0 - CS_MASK : 0;
        const dy = y < y0 ? y0 - y : y > y0 + CS_MASK ? y - y0 - CS_MASK : 0;
        const dz = z < z0 ? z0 - z : z > z0 + CS_MASK ? z - z0 - CS_MASK : 0;
        if (dx + dz + dy * 1.5 >= bestD) continue;
        const m = this.bits[ci]!;
        for (let b = 0; b < m.length; b++) {
          const v = m[b];
          if (!v) continue;
          for (let k = 0; k < 8; k++) {
            if (!((v >> k) & 1)) continue;
            const li = b * 8 + k;
            const cx = x0 + (li & CS_MASK), cy = y0 + (li >> 10), cz = z0 + ((li >> 5) & CS_MASK);
            const d = Math.abs(cx - x) + Math.abs(cz - z) + Math.abs(cy - y) * 1.5;
            if (d >= bestD) continue;
            const key = cx + (cz << 8) + cy * 65536;
            if (not.has(key)) continue;
            bestD = d;
            best = key;
          }
        }
      }
      return best;
    }
    const top = [-1, -1, -1, -1];
    const topD = [Infinity, Infinity, Infinity, Infinity];
    const want = Math.min(3, skip) + 1;
    for (let ci = 0; ci < CHUNKS; ci++) {
      if (!this.count[ci]) continue;
      const x0 = (ci % CX) << CS_BITS, z0 = (((ci / CX) | 0) % CZ) << CS_BITS, y0 = ((ci / (CX * CZ)) | 0) << CS_BITS;
      const dx = x < x0 ? x0 - x : x > x0 + CS_MASK ? x - x0 - CS_MASK : 0;
      const dy = y < y0 ? y0 - y : y > y0 + CS_MASK ? y - y0 - CS_MASK : 0;
      const dz = z < z0 ? z0 - z : z > z0 + CS_MASK ? z - z0 - CS_MASK : 0;
      const d = dx + dz + dy * 1.5;
      for (let i = 0; i < want; i++) {
        if (d < topD[i]) {
          for (let j = want - 1; j > i; j--) {
            top[j] = top[j - 1];
            topD[j] = topD[j - 1];
          }
          top[i] = ci;
          topD[i] = d;
          break;
        }
      }
    }
    let pick = want - 1;
    while (pick > 0 && top[pick] < 0) pick--;
    const ci = top[pick];
    if (ci < 0) return -1;
    const m = this.bits[ci]!;
    const x0 = (ci % CX) << CS_BITS, z0 = (((ci / CX) | 0) % CZ) << CS_BITS, y0 = ((ci / (CX * CZ)) | 0) << CS_BITS;
    let best = -1, bestD = Infinity;
    for (let b = 0; b < m.length; b++) {
      const v = m[b];
      if (!v) continue;
      for (let k = 0; k < 8; k++) {
        if (!((v >> k) & 1)) continue;
        const li = b * 8 + k;
        const cx = x0 + (li & CS_MASK), cy = y0 + (li >> 10), cz = z0 + ((li >> 5) & CS_MASK);
        const d = Math.abs(cx - x) + Math.abs(cz - z) + Math.abs(cy - y) * 1.5;
        if (d < bestD) {
          bestD = d;
          best = cx + (cz << 8) + cy * 65536;
        }
      }
    }
    return best;
  }

  /** Every cell of the set, in no particular order. */
  each(fn: (x: number, y: number, z: number) => void): void {
    for (let ci = 0; ci < CHUNKS; ci++) {
      if (!this.count[ci]) continue;
      const m = this.bits[ci]!;
      const x0 = (ci % CX) << CS_BITS, z0 = (((ci / CX) | 0) % CZ) << CS_BITS, y0 = ((ci / (CX * CZ)) | 0) << CS_BITS;
      for (let b = 0; b < m.length; b++) {
        if (!m[b]) continue;
        for (let k = 0; k < 8; k++) {
          if (!((m[b] >> k) & 1)) continue;
          const li = b * 8 + k;
          fn(x0 + (li & CS_MASK), y0 + (li >> 10), z0 + ((li >> 5) & CS_MASK));
        }
      }
    }
  }

  clear(): void {
    for (let ci = 0; ci < CHUNKS; ci++) {
      if (this.count[ci]) this.changed?.(ci);
      this.bits[ci] = null;
      this.count[ci] = 0;
    }
    this.total = 0;
  }
}

export class Chunk {
  readonly blocks = new Uint8Array(CS3);
  readonly light = new Uint16Array(CS3);
  /** Something in it differs from the mountain as it was made. */
  modified = false;
  /** Counts up whenever its picture is out of date. */
  version = 1;
  constructor(readonly index: number, readonly cx: number, readonly cy: number, readonly cz: number) {}
}

export interface Hit {
  x: number;
  y: number;
  z: number;
  /** The side that was struck: a step of one out of the cell. */
  nx: number;
  ny: number;
  nz: number;
  /** How far along the ray. */
  t: number;
  id: number;
}

export type ChangeFn = (x: number, y: number, z: number, was: number, now: number) => void;

export const chunkIndex = (cx: number, cy: number, cz: number): number => (cy * CZ + cz) * CX + cx;

export class World {
  readonly gen: Gen;
  readonly chunks: (Chunk | null)[] = new Array(CHUNKS).fill(null);
  /** What each chunk is while it does not exist: rock or sky. */
  readonly kind = new Uint8Array(CHUNKS);
  /** Chunks whose picture is out of date, for whoever draws them. */
  readonly dirty = new Set<number>();
  /** How many chunks exist. */
  live = 0;
  /** Cells marked to be dug. Marking one puts its chunk's picture out of date, since the mark shows on the rock. */
  readonly dig = new MarkSet((ci) => this.touch(ci));
  private readonly watchers: ChangeFn[] = [];
  private readonly lq: Int32Array[] = [new Int32Array(1 << 15)];
  private lqN = 0;
  private rq = new Int32Array(1 << 14);
  private rqN = 0;

  constructor(readonly seed: number, land: number = LAND, dens?: ConstructorParameters<typeof Gen>[2]) {
    this.gen = new Gen(seed, land, dens);
    for (let cy = 0; cy < CY; cy++) {
      for (let cz = 0; cz < CZ; cz++) {
        for (let cx = 0; cx < CX; cx++) {
          const k = this.gen.kindOf(cx, cy, cz);
          this.kind[chunkIndex(cx, cy, cz)] = k === K_SKY ? K_SKY : K_ROCK;
        }
      }
    }
    // The ground that shows exists from the start.
    for (let cy = 0; cy < CY; cy++) {
      for (let cz = 0; cz < CZ; cz++) {
        for (let cx = 0; cx < CX; cx++) {
          if (this.gen.kindOf(cx, cy, cz) !== K_ROCK && this.gen.kindOf(cx, cy, cz) !== K_SKY) this.materialize(chunkIndex(cx, cy, cz));
        }
      }
    }
  }

  onChange(fn: ChangeFn): void {
    this.watchers.push(fn);
  }

  inWorld(x: number, y: number, z: number): boolean {
    return x >= 0 && z >= 0 && y >= 0 && x < WX && z < WZ && y < WY;
  }

  /** Work a chunk out, if it has not been. */
  materialize(ci: number): Chunk {
    let ch = this.chunks[ci];
    if (ch) return ch;
    const cx = ci % CX, cz = ((ci / CX) | 0) % CZ, cy = (ci / (CX * CZ)) | 0;
    ch = new Chunk(ci, cx, cy, cz);
    this.gen.fill(cx, cy, cz, ch.blocks);
    // Daylight stands in every open cell over the ground; what glows, glows.
    const b = ch.blocks, l = ch.light;
    const x0 = cx * CS, y0 = cy * CS, z0 = cz * CS;
    const h = this.gen.height;
    for (let lz = 0; lz < CS; lz++) {
      for (let lx = 0; lx < CS; lx++) {
        const top = h[(z0 + lz) * WX + x0 + lx];
        for (let ly = Math.max(0, top - y0); ly < CS; ly++) l[(ly << 10) | (lz << 5) | lx] = SKY_MAX;
      }
    }
    for (let i = 0; i < CS3; i++) {
      const id = b[i];
      if (id >= STONE) {
        const w = EMIT_WARM[id], c = EMIT_COLD[id];
        if (w | c) l[i] = (w << L_WARM) | (c << L_COLD);
      }
    }
    this.chunks[ci] = ch;
    this.live++;
    this.dirty.add(ci);
    return ch;
  }

  private touch(ci: number): void {
    const ch = this.chunks[ci];
    if (!ch) return;
    ch.version++;
    this.dirty.add(ci);
  }

  chunkAt(x: number, y: number, z: number): Chunk | null {
    return this.chunks[((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS)];
  }

  get(x: number, y: number, z: number): number {
    if (y < 0) return MAGMA;
    if (y >= WY) return AIR;
    if (x < 0 || z < 0 || x >= WX || z >= WZ) return STONE;
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    const ch = this.chunks[ci];
    if (ch) return ch.blocks[((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK)];
    return this.kind[ci] === K_SKY ? AIR : STONE;
  }

  /** What a cell truly holds, working its chunk out if nobody has had cause to yet. */
  real(x: number, y: number, z: number): number {
    if (!this.inWorld(x, y, z)) return this.get(x, y, z);
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    const ch = this.chunks[ci] ?? this.materialize(ci);
    return ch.blocks[((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK)];
  }

  /** All three lights of a cell, packed. */
  lightAt(x: number, y: number, z: number): number {
    if (y >= WY) return SKY_MAX;
    if (y < 0 || x < 0 || z < 0 || x >= WX || z >= WZ) return 0;
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    const ch = this.chunks[ci];
    if (ch) return ch.light[((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK)];
    return this.kind[ci] === K_SKY ? SKY_MAX : 0;
  }

  /** Mark the picture of the chunk a cell is in as out of date, and of every chunk whose picture reads that cell. */
  private stale(x: number, y: number, z: number): void {
    const lx = x & CS_MASK, ly = y & CS_MASK, lz = z & CS_MASK;
    const cx = x >> CS_BITS, cy = y >> CS_BITS, cz = z >> CS_BITS;
    if (lx > 0 && lx < CS_MASK && ly > 0 && ly < CS_MASK && lz > 0 && lz < CS_MASK) {
      const ci = (cy * CZ + cz) * CX + cx;
      const ch = this.chunks[ci];
      if (ch) {
        ch.version++;
        this.dirty.add(ci);
      }
      return;
    }
    const ax = lx === 0 ? -1 : lx === CS_MASK ? 1 : 0;
    const ay = ly === 0 ? -1 : ly === CS_MASK ? 1 : 0;
    const az = lz === 0 ? -1 : lz === CS_MASK ? 1 : 0;
    for (let dy = 0; dy <= 1; dy++) {
      if (dy && !ay) continue;
      const yy = cy + dy * ay;
      if (yy < 0 || yy >= CY) continue;
      for (let dz = 0; dz <= 1; dz++) {
        if (dz && !az) continue;
        const zz = cz + dz * az;
        if (zz < 0 || zz >= CZ) continue;
        for (let dx = 0; dx <= 1; dx++) {
          if (dx && !ax) continue;
          const xx = cx + dx * ax;
          if (xx < 0 || xx >= CX) continue;
          this.touch((yy * CZ + zz) * CX + xx);
        }
      }
    }
  }

  /**
   * Put something in a cell for a moment, telling nobody, and say what was there: for asking "what if this
   * were gone?". Whoever calls it puts back what it is handed before anything else happens.
   */
  swap(x: number, y: number, z: number, id: number): number {
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    const ch = this.chunks[ci] ?? this.materialize(ci);
    const i = ((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK);
    const was = ch.blocks[i];
    ch.blocks[i] = id;
    return was;
  }

  /** The picture of the chunk a cell is in is out of date, though nothing in it has changed. */
  redraw(x: number, y: number, z: number): void {
    if (this.inWorld(x, y, z)) this.touch(((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS));
  }

  /** Put something in a cell. Light is put right, and everyone watching is told. */
  set(x: number, y: number, z: number, id: number): void {
    if (!this.inWorld(x, y, z)) return;
    const ci = ((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS);
    const ch = this.chunks[ci] ?? this.materialize(ci);
    const i = ((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK);
    const was = ch.blocks[i];
    if (was === id) return;
    ch.blocks[i] = id;
    ch.modified = true;
    this.stale(x, y, z);
    if (!OPAQUE[id]) {
      // A chunk that shows a face into this cell has to exist to show it.
      const lx = x & CS_MASK, ly = y & CS_MASK, lz = z & CS_MASK;
      if (lx === 0 && x > 0) this.materialize(ci - 1);
      if (lx === CS_MASK && x < WX - 1) this.materialize(ci + 1);
      if (lz === 0 && z > 0) this.materialize(ci - CX);
      if (lz === CS_MASK && z < WZ - 1) this.materialize(ci + CX);
      if (ly === 0 && y > 0) this.materialize(ci - CX * CZ);
      if (ly === CS_MASK && y < WY - 1) this.materialize(ci + CX * CZ);
    }
    if (DARK[was] !== DARK[id] || EMIT_WARM[was] !== EMIT_WARM[id] || EMIT_COLD[was] !== EMIT_COLD[id]) this.relight(x, y, z, id);
    for (const fn of this.watchers) fn(x, y, z, was, id);
  }

  // ---- light ---------------------------------------------------------------------------------------
  // Light floods out from what gives it, a step weaker for every cell, round corners and down shafts; where
  // it is cut off it is taken back the same way. Daylight falls straight down without weakening.

  private setLight(x: number, y: number, z: number, shift: number, v: number): void {
    const ch = this.chunks[((y >> CS_BITS) * CZ + (z >> CS_BITS)) * CX + (x >> CS_BITS)];
    if (!ch) return;
    const i = ((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK);
    ch.light[i] = (ch.light[i] & ~(maskOf(shift) << shift)) | (v << shift);
    this.stale(x, y, z);
  }

  private pushLight(x: number, y: number, z: number): void {
    let q = this.lq[0];
    if (this.lqN >= q.length) {
      const bigger = new Int32Array(q.length * 2);
      bigger.set(q);
      this.lq[0] = q = bigger;
    }
    q[this.lqN++] = x | (z << 8) | (y << 16);
  }

  private pushGone(x: number, y: number, z: number, v: number): void {
    if (this.rqN + 2 > this.rq.length) {
      const bigger = new Int32Array(this.rq.length * 2);
      bigger.set(this.rq);
      this.rq = bigger;
    }
    this.rq[this.rqN++] = x | (z << 8) | (y << 16);
    this.rq[this.rqN++] = v;
  }

  private flood(shift: number): void {
    const sky = shift === L_SKY;
    const mask = maskOf(shift);
    for (let head = 0; head < this.lqN; head++) {
      const p = this.lq[0][head];
      const x = p & 255, z = (p >> 8) & 255, y = p >> 16;
      const v = (this.lightAt(x, y, z) >> shift) & mask;
      if (v <= 1) continue;
      for (let d = 0; d < 6; d++) {
        const nx = x + DX[d], ny = y + DY[d], nz = z + DZ[d];
        if (ny < 0 || ny >= WY || nx < 0 || nz < 0 || nx >= WX || nz >= WZ) continue;
        if (DARK[this.get(nx, ny, nz)]) continue;
        const nv = sky && d === 3 && v === SKY_MAX ? SKY_MAX : v - 1;
        if (nv > ((this.lightAt(nx, ny, nz) >> shift) & mask)) {
          this.setLight(nx, ny, nz, shift, nv);
          this.pushLight(nx, ny, nz);
        }
      }
    }
    this.lqN = 0;
  }

  /** Take back the light a cell had, and everything that was lit through it. What is left lit floods back in. */
  private unlight(x: number, y: number, z: number, shift: number): void {
    const mask = maskOf(shift);
    const v0 = (this.lightAt(x, y, z) >> shift) & mask;
    if (v0 === 0) return;
    const sky = shift === L_SKY;
    const emit = shift === L_WARM ? EMIT_WARM : shift === L_COLD ? EMIT_COLD : null;
    this.setLight(x, y, z, shift, 0);
    this.rqN = 0;
    this.pushGone(x, y, z, v0);
    for (let head = 0; head < this.rqN; head += 2) {
      const p = this.rq[head], v = this.rq[head + 1];
      const px = p & 255, pz = (p >> 8) & 255, py = p >> 16;
      for (let d = 0; d < 6; d++) {
        const nx = px + DX[d], ny = py + DY[d], nz = pz + DZ[d];
        if (ny < 0 || ny >= WY || nx < 0 || nz < 0 || nx >= WX || nz >= WZ) continue;
        const nv = (this.lightAt(nx, ny, nz) >> shift) & mask;
        if (nv === 0) continue;
        if (nv < v || (sky && d === 3 && v === SKY_MAX && nv === SKY_MAX)) {
          if (!this.chunkAt(nx, ny, nz)) continue;
          // A cell that glows by itself keeps its glow, and lights the dark round it again.
          const own = emit ? emit[this.get(nx, ny, nz)] : 0;
          this.setLight(nx, ny, nz, shift, own);
          if (own > 0) this.pushLight(nx, ny, nz);
          this.pushGone(nx, ny, nz, nv);
        } else {
          this.pushLight(nx, ny, nz);
        }
      }
    }
    this.rqN = 0;
  }

  private relight(x: number, y: number, z: number, id: number): void {
    const open = !DARK[id];
    for (const shift of SHIFTS) {
      this.unlight(x, y, z, shift);
      const own = shift === L_WARM ? EMIT_WARM[id] : shift === L_COLD ? EMIT_COLD[id] : 0;
      if (own > 0) {
        this.setLight(x, y, z, shift, own);
        this.pushLight(x, y, z);
      }
      if (open) {
        for (let d = 0; d < 6; d++) {
          const nx = x + DX[d], ny = y + DY[d], nz = z + DZ[d];
          if ((this.lightAt(nx, ny, nz) >> shift) & maskOf(shift)) this.pushLight(nx, ny, nz);
        }
      }
      if (this.lqN > 0) this.flood(shift);
    }
  }

  /** Work the light of every chunk out afresh: after a game is read back. */
  relightAll(): void {
    for (const ch of this.chunks) {
      if (!ch) continue;
      ch.light.fill(0);
      ch.version++;
      this.dirty.add(ch.index);
    }
    // Daylight: straight down every column from the sky, until something stops it...
    const fall = (x: number, z: number, each: (x: number, y: number, z: number, ch: Chunk, i: number) => void): void => {
      let y = WY - 1;
      while (y >= 0) {
        const ci = chunkIndex(x >> CS_BITS, y >> CS_BITS, z >> CS_BITS);
        const ch = this.chunks[ci];
        if (!ch) {
          if (this.kind[ci] !== K_SKY) return;
          y = (y & ~CS_MASK) - 1;
          continue;
        }
        const i = ((y & CS_MASK) << 10) | ((z & CS_MASK) << 5) | (x & CS_MASK);
        if (DARK[ch.blocks[i]]) return;
        each(x, y, z, ch, i);
        y--;
      }
    };
    for (let z = 0; z < WZ; z++) for (let x = 0; x < WX; x++) fall(x, z, (_x, _y, _z, ch, i) => (ch.light[i] |= SKY_MAX));
    // ...and sideways from there, from every cell of it that has something darker beside it.
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        fall(x, z, (cx, cy, cz) => {
          for (let d = 0; d < 6; d++) {
            if (d === 2) continue;
            const nx = cx + DX[d], ny = cy + DY[d], nz = cz + DZ[d];
            if (skyOf(this.lightAt(nx, ny, nz)) < SKY_MAX - 1 && !DARK[this.get(nx, ny, nz)]) {
              this.pushLight(cx, cy, cz);
              return;
            }
          }
        });
      }
    }
    this.flood(L_SKY);
    for (const shift of [L_WARM, L_COLD]) {
      const emit = shift === L_WARM ? EMIT_WARM : EMIT_COLD;
      for (const ch of this.chunks) {
        if (!ch) continue;
        const x0 = ch.cx * CS, y0 = ch.cy * CS, z0 = ch.cz * CS;
        for (let i = 0; i < CS3; i++) {
          const own = emit[ch.blocks[i]];
          if (!own) continue;
          ch.light[i] |= own << shift;
          this.pushLight(x0 + (i & CS_MASK), y0 + (i >> 10), z0 + ((i >> 5) & CS_MASK));
        }
      }
      this.flood(shift);
    }
  }

  // ---- looking ---------------------------------------------------------------------------------------

  /**
   * The first cell a ray strikes. `props` also stops at what stands in a void (a torch, a ladder);
   * `ceil` leaves out everything from that level up, for a view that is cut open there.
   */
  raycast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number, props = false, ceil = Infinity): Hit | null {
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const ix = dx !== 0 ? Math.abs(1 / dx) : Infinity, iy = dy !== 0 ? Math.abs(1 / dy) : Infinity, iz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tx = dx !== 0 ? (dx > 0 ? x + 1 - ox : ox - x) * ix : Infinity;
    let ty = dy !== 0 ? (dy > 0 ? y + 1 - oy : oy - y) * iy : Infinity;
    let tz = dz !== 0 ? (dz > 0 ? z + 1 - oz : oz - z) * iz : Infinity;
    let nx = 0, ny = 0, nz = 0, t = 0;
    for (let guard = 0; guard < 4096; guard++) {
      if (tx <= ty && tx <= tz) {
        t = tx;
        tx += ix;
        x += sx;
        nx = -sx; ny = 0; nz = 0;
      } else if (ty <= tz) {
        t = ty;
        ty += iy;
        y += sy;
        nx = 0; ny = -sy; nz = 0;
      } else {
        t = tz;
        tz += iz;
        z += sz;
        nx = 0; ny = 0; nz = -sz;
      }
      if (t > far) return null;
      if (y < 0 || y >= WY) {
        if ((y < 0 && sy < 0) || (y >= WY && sy > 0)) return null;
        continue;
      }
      if (x < 0 || z < 0 || x >= WX || z >= WZ) {
        if ((x < 0 && sx < 0) || (x >= WX && sx > 0) || (z < 0 && sz < 0) || (z >= WZ && sz > 0)) return null;
        continue;
      }
      if (y >= ceil) continue;
      const id = this.get(x, y, z);
      const b = id & 0x7f;
      if (b >= 16 || b === CAVERN || b === WORKS || b === WORKS_LIT || b === WORKS_FIRE || (props && b !== AIR && b !== GLOW)) return { x, y, z, nx, ny, nz, t, id };
    }
    return null;
  }

  /** How many cells of each thing there are, for whoever wants to count. Slow. */
  census(): Map<number, number> {
    const n = new Map<number, number>();
    for (const ch of this.chunks) {
      if (!ch) continue;
      for (let i = 0; i < CS3; i++) n.set(ch.blocks[i], (n.get(ch.blocks[i]) ?? 0) + 1);
    }
    return n;
  }
}

const DX = [1, -1, 0, 0, 0, 0];
const DY = [0, 0, 1, -1, 0, 0];
const DZ = [0, 0, 0, 0, 1, -1];
const SHIFTS = [L_SKY, L_WARM, L_COLD];

export { DX as DIR_X, DY as DIR_Y, DZ as DIR_Z };
