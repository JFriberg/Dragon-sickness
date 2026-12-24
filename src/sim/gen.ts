// The mountain as it was before anyone came: its shape, and what every cell under it is made of.
//
// Nothing here is stored. The shape is a height for each column, worked out once; what lies under it is
// worked out a chunk at a time, when something first needs to know (see World.materialize). Rock that
// nobody has dug towards costs nothing.
import { AIR, CAVERN, COAL, CRYSTAL, GOLD, GRASS, IRON, MAGMA, PATH, SNOW, SOIL, STONE } from './blocks';
import { CAMP_X, CAMP_Z, CS, CX, CZ, GATE_X, GATE_Z, GROUND, MAGMA_TOP, WX, WY, WZ } from './config';
import { clamp, fbm2, fbm3, hash3, smoothstep } from './rng';

/** What a chunk that has not been worked out is known to be. */
export const K_ROCK = 0;
export const K_SKY = 1;
export const K_SURFACE = 2;

/** Noise is worked out every fourth cell and drawn straight between. */
const LAT = 4;
const LN = CS / LAT + 1;

export class Gen {
  /** The first open cell of each column: the ground's top lies just under it. */
  readonly height = new Uint16Array(WX * WZ);
  /** 1 on the mountain, 0 on the plain. */
  readonly mount = new Uint8Array(WX * WZ);
  /** 1 on the road and round the camp. */
  readonly road = new Uint8Array(WX * WZ);
  /** For each column of chunks: the lowest level at which ground shows at a side, and the highest ground. */
  private readonly colLo = new Uint16Array(CX * CZ);
  private readonly colHi = new Uint16Array(CX * CZ);
  private readonly fCave = new Float32Array(LN * LN * LN);
  private readonly fCoal = new Float32Array(LN * LN * LN);
  private readonly fIron = new Float32Array(LN * LN * LN);
  private readonly fGold = new Float32Array(LN * LN * LN);
  private readonly rCave = new Float32Array(LN);
  private readonly rCoal = new Float32Array(LN);
  private readonly rIron = new Float32Array(LN);
  private readonly rGold = new Float32Array(LN);

  constructor(readonly seed: number) {
    this.shape();
  }

  private shape(): void {
    const s = this.seed;
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const c = z * WX + x;
        const dx = (x - 128) / 108, dz = (z - 80) / 66;
        let v = 1 - Math.sqrt(dx * dx + dz * dz) + (fbm2(x / 38, z / 38, s + 11, 3) - 0.5) * 0.3;
        // The face the gate stands in is straight and sheer.
        const w = smoothstep(30, 14, Math.abs(x - GATE_X)) * smoothstep(96, 118, z);
        v += ((GATE_Z - z) / 66 - v) * w;
        // And the land stops being mountain well before the edge of the world.
        const edge = Math.min(x, z, WX - 1 - x, WZ - 1 - z);
        if (edge < 10) v = Math.min(v, (edge - 10) / 40);
        let h: number;
        if (v > 0) {
          this.mount[c] = 1;
          const cliff = Math.round(8 + (fbm2(x / 9, z / 9, s + 17, 2) * 4 - 1) * (1 - w) + w);
          // Crags: the noise is folded, so that it runs in sharp ridges.
          const crag = 1 - Math.abs(fbm2(x / 44, z / 44, s + 23, 4) * 2 - 1);
          let rise = 60 * Math.pow(smoothstep(0, 0.75, v), 1.05) * (0.38 + 0.62 * crag * crag);
          rise += (fbm2(x / 8, z / 8, s + 31, 2) - 0.5) * 6 * smoothstep(0.03, 0.22, v);
          h = Math.min(WY - 6, GROUND + Math.max(6, cliff) + Math.max(0, Math.round(rise)));
        } else {
          let p = clamp(Math.floor(fbm2(x / 26, z / 26, s + 41, 3) * 4.4 - 1.1), 0, 2);
          const dc = Math.hypot(x - CAMP_X, z - CAMP_Z);
          if (dc < 24) p = 0;
          else if (dc < 32) p = Math.min(p, Math.floor((dc - 24) / 4));
          // The land runs out level at the edge of the world, to meet what is drawn beyond it.
          p = Math.min(p, Math.max(0, (edge - 2) >> 2));
          h = GROUND + p;
          // The road from the south, and the trodden ground round the fire.
          const px = GATE_X + Math.round(Math.sin(z / 17) * 3 * smoothstep(CAMP_Z + 6, CAMP_Z + 30, z));
          if ((z >= GATE_Z && Math.abs(x - px) <= 1) || dc < 4.6) this.road[c] = 1;
        }
        this.height[c] = h;
      }
    }
    // Which chunks hold ground that shows.
    for (let cz = 0; cz < CZ; cz++) {
      for (let cx = 0; cx < CX; cx++) {
        let lo = 65535, hi = 0;
        for (let z = cz * CS; z < cz * CS + CS; z++) {
          for (let x = cx * CS; x < cx * CS + CS; x++) {
            const h = this.height[z * WX + x];
            let side = h - 1;
            if (x > 0) side = Math.min(side, this.height[z * WX + x - 1]);
            if (x < WX - 1) side = Math.min(side, this.height[z * WX + x + 1]);
            if (z > 0) side = Math.min(side, this.height[(z - 1) * WX + x]);
            if (z < WZ - 1) side = Math.min(side, this.height[(z + 1) * WX + x]);
            if (side < lo) lo = side;
            if (h - 1 > hi) hi = h - 1;
          }
        }
        this.colLo[cz * CX + cx] = lo;
        this.colHi[cz * CX + cx] = hi;
      }
    }
  }

  heightAt(x: number, z: number): number {
    if (x < 0 || z < 0 || x >= WX || z >= WZ) return GROUND;
    return this.height[z * WX + x];
  }

  /** What a chunk is before it is worked out: all rock, all sky, or ground that shows. */
  kindOf(cx: number, cy: number, cz: number): number {
    const y0 = cy * CS;
    const c = cz * CX + cx;
    if (y0 > this.colHi[c]) return K_SKY;
    if (y0 + CS - 1 < this.colLo[c]) return K_ROCK;
    return K_SURFACE;
  }

  /** How readily the rock opens into a cavern at a level: great hollows lie in bands, far apart. */
  private caveLevel(y: number): number {
    const depth = GROUND - y;
    let t = 0.745;
    for (const band of CAVE_BANDS) {
      const d = Math.abs(depth - band) / 28;
      if (d < 1) t = Math.min(t, 0.745 - 0.06 * (1 - d * d));
    }
    // Near the lava the rock is rotten with them.
    if (y < 70) t = Math.min(t, 0.64 + (y - MAGMA_TOP) * 0.0014);
    return t;
  }

  /** Fill a chunk's cells with what the mountain holds there. */
  fill(cx: number, cy: number, cz: number, out: Uint8Array): void {
    const x0 = cx * CS, y0 = cy * CS, z0 = cz * CS;
    const s = this.seed;
    const top = y0 + CS - 1;
    const c = cz * CX + cx;
    if (y0 > this.colHi[c]) {
      out.fill(AIR);
      return;
    }
    const wantCave = y0 < GROUND - 40 && top >= MAGMA_TOP + 4;
    const wantGold = y0 < GROUND - 110;
    const cave = this.fCave, coal = this.fCoal, iron = this.fIron, gold = this.fGold;
    for (let lz = 0, i = 0; lz < LN; lz++) {
      const gz = z0 + lz * LAT;
      for (let ly = 0; ly < LN; ly++) {
        const gy = y0 + ly * LAT;
        for (let lx = 0; lx < LN; lx++, i++) {
          const gx = x0 + lx * LAT;
          if (wantCave) cave[i] = fbm3(gx / 34, gy / 19, gz / 34, s + 101, 2);
          coal[i] = fbm3(gx / 11, gy / 7, gz / 11, s + 201, 2);
          iron[i] = fbm3(gx / 13, gy / 9, gz / 13, s + 301, 2);
          if (wantGold) gold[i] = fbm3(gx / 10, gy / 8, gz / 10, s + 401, 2);
        }
      }
    }
    // A field along one row of cells: worked out at the nine lattice places the row passes between, and
    // drawn straight from one to the next.
    const rCave = this.rCave, rCoal = this.rCoal, rIron = this.rIron, rGold = this.rGold;
    const row = (f: Float32Array, out: Float32Array, ay: number, az: number, fy: number, fz: number): void => {
      let i = (az * LN + ay) * LN;
      for (let ax = 0; ax < LN; ax++, i++) {
        const a = f[i] + (f[i + LN] - f[i]) * fy;
        const j = i + LN * LN;
        const b = f[j] + (f[j + LN] - f[j]) * fy;
        out[ax] = a + (b - a) * fz;
      }
    };
    const height = this.height, mount = this.mount, road = this.road;
    for (let ly = 0; ly < CS; ly++) {
      const y = y0 + ly;
      const ay = ly >> 2, fy = (ly & 3) * 0.25;
      const depth = GROUND - y;
      const caveT = wantCave && y < GROUND - 40 ? this.caveLevel(y) : 2;
      const coalT = 0.72 + 0.03 * smoothstep(450, 900, depth);
      const ironT = depth < 12 ? 2 : 0.735 - 0.02 * smoothstep(100, 500, depth);
      const goldT = depth < 110 || !wantGold ? 2 : 0.775 - 0.045 * smoothstep(110, 900, depth);
      const nearGate = depth < 90;
      for (let lz = 0; lz < CS; lz++) {
        const z = z0 + lz;
        const az = lz >> 2, fz = (lz & 3) * 0.25;
        if (caveT < 2) row(cave, rCave, ay, az, fy, fz);
        row(coal, rCoal, ay, az, fy, fz);
        if (ironT < 2) row(iron, rIron, ay, az, fy, fz);
        if (goldT < 2) row(gold, rGold, ay, az, fy, fz);
        let i = (ly * CS + lz) * CS;
        for (let lx = 0; lx < CS; lx++, i++) {
          const x = x0 + lx;
          const col = z * WX + x;
          const h = height[col];
          if (y >= h) {
            out[i] = AIR;
            continue;
          }
          if (y < MAGMA_TOP) {
            out[i] = MAGMA;
            continue;
          }
          const under = h - 1 - y;
          if (!mount[col]) {
            if (under === 0) {
              out[i] = road[col] ? PATH : GRASS;
              continue;
            }
            if (under <= 3) {
              out[i] = SOIL;
              continue;
            }
          } else if (under === 0 && h > GROUND + 54) {
            out[i] = SNOW;
            continue;
          }
          const ax = lx >> 2, fx = (lx & 3) * 0.25;
          if (caveT < 2 && under > 12) {
            const n = rCave[ax] + (rCave[ax + 1] - rCave[ax]) * fx;
            // Nothing opens close under the gate: the first halls are the dwarfs' own.
            if (n > caveT - 0.03 && !(nearGate && Math.abs(x - GATE_X) < 48 && Math.abs(z - (GATE_Z - 30)) < 56)) {
              if (n > caveT) {
                out[i] = CAVERN;
                continue;
              }
              if (hash3(x, y, z, s + 77) < 0.14) {
                out[i] = CRYSTAL;
                continue;
              }
            }
          }
          let id = STONE;
          if (goldT < 2 && rGold[ax] + (rGold[ax + 1] - rGold[ax]) * fx > goldT) id = GOLD;
          else if (ironT < 2 && rIron[ax] + (rIron[ax + 1] - rIron[ax]) * fx > ironT) id = IRON;
          else if (under > 1 && rCoal[ax] + (rCoal[ax + 1] - rCoal[ax]) * fx > coalT) id = COAL;
          out[i] = id;
        }
      }
    }
    // Two seams the first tunnel is sure to find.
    if (cy === (GROUND >> 5)) {
      for (const [sx, sy, sz, id] of STARTERS) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dz = -4; dz <= 4; dz++) {
            for (let dx = -4; dx <= 4; dx++) {
              const x = sx + dx, y = sy + dy, z = sz + dz;
              if (x < x0 || y < y0 || z < z0 || x >= x0 + CS || y >= y0 + CS || z >= z0 + CS) continue;
              if (dx * dx + dy * dy * 2 + dz * dz > 10.5) continue;
              const i = ((y - y0) * CS + (z - z0)) * CS + (x - x0);
              if (out[i] === STONE) out[i] = id;
            }
          }
        }
      }
    }
  }
}

const STARTERS: readonly (readonly [number, number, number, number])[] = [
  [GATE_X - 8, GROUND + 2, GATE_Z - 16, COAL],
  [GATE_X + 9, GROUND + 1, GATE_Z - 24, IRON],
];

/** Depths, below the gate, at which the great caverns lie. */
const CAVE_BANDS = [130, 260, 420, 610, 800, 960];
