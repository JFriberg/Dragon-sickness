// The mountain as it was before anyone came: its shape, and what every cell under it is made of.
//
// Nothing here is stored. The shape is a height for each column, worked out once; what lies under it is
// worked out a chunk at a time, when something first needs to know (see World.materialize). Rock that
// nobody has dug towards costs nothing.
import { AIR, BUSH, CAVERN, COAL, CRYSTAL, GOLD, GRASS, IRON, MAGMA, PATH, SNOW, SOIL, STONE, TREE } from './blocks';
import { CS, CX, CZ, GATE_X, GATE_Z, GROUND, MAGMA_TOP, ROAD_Z, WX, WY, WZ } from './config';
import { DenShape, IN_X, IN_Z, findDens, type DenSite } from './dens';
import { clamp, fbm2, fbm3, hash2, hash3, smoothstep } from './rng';

/** What a chunk that has not been worked out is known to be. */
export const K_ROCK = 0;
export const K_SKY = 1;
export const K_SURFACE = 2;

/** Noise is worked out every fourth cell and drawn straight between. */
const LAT = 4;
const LN = CS / LAT + 1;

/** The peak: where it stands, and how far it rises over the plain. */
export const PEAK_X = 128;
export const PEAK_Z = 70;
export const PEAK_TOP = 226;
/** How far the foot of the mountain lies from the peak: to the sides, behind, and towards the gate. */
const RX = 104;
const RZ_BACK = 58;
const RZ_FRONT = 135;
/** The slope is hollow: steep at the top, easing out at the foot. */
const POW = 1.6;
/** The face the gate stands in: this far to either side of it, and this high, it is a sheer wall. */
export const FACE_HALF = 31;
export const FACE_HIGH = 50;
/**
 * Water comes down the mountain to either side of the gate's face, clear of the face itself: each from
 * its spring at (`x`..`x + w - 1`, `z`), straight south over whatever rock lies in its way.
 */
export const FALLS: readonly { x: number; z: number; w: number }[] = [
  { x: 163, z: 138, w: 3 },
  { x: 91, z: 139, w: 3 },
];

/** What lies on top of a column. */
/** The middle of the level ground before the gate. */
const COURT_X = GATE_X;
const COURT_Z = GATE_Z + 11;

export const C_ROCK = 0;
export const C_GRASS = 1;
export const C_SNOW = 2;
export const C_PATH = 3;

/**
 * The valley before the gate. Its floor is level: `floor` cells to either side of the line south from the
 * gate where the road passes, and wider further out. Beyond the road, to either side of that floor, the
 * ground rises over `slope` cells into a bank `high` cells high, more or less; `far` cells out from the
 * face the banks die away into the plain.
 */
export const VALLEY = { floor: 10, widens: 0.28, slope: 11, high: 5.2, rough: 3.2, far: 62 };

/**
 * Which making of the land this is. In the first the court before the cliff is level from end to end and
 * the valley is only two banks beyond the road; in the second the valley comes up to the gate itself. A
 * game that is written down keeps the land it was begun in, since what was dug in one does not fit the
 * other. (The first can go when games written down in it can no longer be read anyway.)
 */
export const LAND = 2;

/**
 * The valley before the gate, as the land is made now. A level floor runs south from the gate: `floor`
 * cells to either side of its middle at the cliff, and wider by `widens` with every cell beyond the road.
 * To either hand the ground rises over `slope` cells: to `near` cells by the cliff, where it lies against
 * the face as a green shoulder, and to `high` beyond the road, give or take `rough`. The road keeps its
 * level, and passes through the sides in a hollow. By the cliff the shoulders sink again before they
 * come to the pools the water falls into, between `poolIn` and `poolOut` cells off the gate. `far` cells
 * out from the face the sides begin to die away into the plain, and by `end` they are gone; from `bendAt`
 * on the valley bends a little, `bend` cells to either hand. The foot of each side wanders in and out by
 * up to `wander` cells, so that no two of its steps run alike.
 */
export const DALE = { floor: 9.5, widens: 0.2, slope: 13, wander: 4.5, near: 4.8, high: 6.4, rough: 1.7, poolIn: 22.5, poolOut: 29.5, far: 64, end: 96, bendAt: 36, bend: 5 };

/** The middle of the valley's floor, this far out from the cliff. */
export function daleMid(out: number): number {
  return GATE_X + DALE.bend * Math.sin((out - DALE.bendAt) / 22) * smoothstep(DALE.bendAt, DALE.bendAt + 24, out);
}

/** How far up the valley's side a place lies: 0 on the floor, 1 at the top of the side and beyond it. */
export function daleSide(x: number, z: number, seed: number): number {
  const out = z - GATE_Z;
  const half = DALE.floor + Math.max(0, out - (ROAD_Z - GATE_Z)) * DALE.widens;
  // (Least by the gate, where the floor must keep its width; and it never narrows the floor by more than three cells.)
  const n = (fbm2(x / 7, z / 7, seed + 47, 2) - 0.5) * 1.5 + (fbm2(x / 19, z / 19, seed + 49, 2) - 0.5) * 1.9;
  const wander = Math.min(3, n * DALE.wander * (0.35 + 0.65 * smoothstep(8, 22, out)));
  const t = clamp((Math.abs(x - daleMid(out)) - half + wander) / DALE.slope, 0, 1);
  // Nearly an even slope, eased a little at its foot and at its top: a steeper one would stand in even steps like a stair.
  return t + (t * t * (3 - 2 * t) - t) * 0.4;
}

/** How high the bank of the valley stands at a place, in the first land: `south` is how far beyond the road it lies. */
function valleyBank(x: number, z: number, south: number, seed: number): number {
  const out = z - GATE_Z;
  if (south <= 3 || out >= VALLEY.far + 16) return 0;
  const floor = VALLEY.floor + Math.max(0, out - 9) * VALLEY.widens;
  const side = smoothstep(floor, floor + VALLEY.slope, Math.abs(x - GATE_X));
  if (side <= 0) return 0;
  const tall = VALLEY.high + (fbm2(x / 17, z / 17, seed + 45, 2) - 0.5) * 2 * VALLEY.rough;
  return tall * side * smoothstep(3, 11, south) * (1 - smoothstep(VALLEY.far - 14, VALLEY.far + 16, out));
}

/** How far the mountain's foot reaches in a direction (0 looks from the peak at the gate), as a share of the plain measure. */
function reachAt(th: number, arms: readonly (readonly [number, number, number])[]): number {
  let r = 1;
  for (const [a, w, k] of arms) {
    let d = th - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    r += k * Math.exp(-(d * d) / (w * w));
  }
  return r;
}

/** Where the caves lie in the lands that have been made since the game was started: it takes a while to find out. */
const KNOWN = new Map<string, readonly DenSite[]>();

export class Gen {
  /** The first open cell of each column: the ground's top lies just under it. */
  readonly height = new Uint16Array(WX * WZ);
  /** 1 on the mountain, 0 on the plain. */
  readonly mount = new Uint8Array(WX * WZ);
  /** 1 on the road. */
  readonly road = new Uint8Array(WX * WZ);
  /** What lies on top of each column: rock, turf, snow or trodden earth. */
  readonly cover = new Uint8Array(WX * WZ);
  /** How far the top of each column stands over its lowest neighbour: the height of its bare side. */
  readonly drop = new Uint8Array(WX * WZ);
  /** What grows on each column: 0 nothing, 1..15 a tree (kind and size), 16.. a bush, flowers or a stone. */
  readonly flora = new Uint8Array(WX * WZ);
  /** 1 on the wooded banks of the valley before the gate. */
  readonly bank = new Uint8Array(WX * WZ);
  /** The valley, in the land as it is made now: 0 off the plain, 1 on its floor, and 2..255 up its side - 255 at the top and beyond. */
  readonly dale = new Uint8Array(WX * WZ);
  /** The lowest ground within five cells of each column: rock above that, less five, is near the open air. */
  private readonly shell = new Uint16Array(WX * WZ);
  /** For each column of chunks: the lowest level at which ground shows at a side, and the highest ground. */
  private readonly colLo = new Uint16Array(CX * CZ);
  private readonly colHi = new Uint16Array(CX * CZ);
  private readonly fCave = new Float32Array(LN * LN * LN);
  private readonly fCoal = new Float32Array(LN * LN * LN);
  private readonly fIron = new Float32Array(LN * LN * LN);
  private readonly fGold = new Float32Array(LN * LN * LN);
  private readonly fGold2 = new Float32Array(LN * LN * LN);
  /** For every cell of a chunk being filled: nothing, where it is not plain rock or a seam inside the mountain; -1 for the rock; and for a seam, how far over its measure the rock ran there. */
  private readonly ex = new Float32Array(CS * CS * CS);
  private readonly exSort = new Float32Array(BAND.size * BAND.size * BAND.size);
  private readonly rCave = new Float32Array(LN);
  private readonly rCoal = new Float32Array(LN);
  private readonly rIron = new Float32Array(LN);
  private readonly rGold = new Float32Array(LN);
  private readonly rGold2 = new Float32Array(LN);

  /** The troll caves: where they lie, and each cut to shape. */
  readonly dens: readonly DenSite[];
  readonly denShapes: readonly DenShape[];

  /**
   * `dens`: where the troll caves lie, in a game that was written down with them; or a word on where none can, for one that
   * was written down before there were any - it has them in rock that nobody had touched.
   */
  constructor(readonly seed: number, readonly land: number = LAND, dens?: readonly DenSite[] | ((x: number, z: number) => boolean)) {
    this.shape();
    const known = typeof dens === 'undefined' ? KNOWN.get(`${seed} ${land}`) : undefined;
    this.dens = Array.isArray(dens) ? dens : known ?? findDens({ height: this.height, mount: this.mount, flora: this.flora, road: this.road, roadZ: (x) => this.roadZ(x), falls: FALLS }, seed, typeof dens === 'function' ? dens : () => false);
    if (dens === undefined) KNOWN.set(`${seed} ${land}`, this.dens);
    this.denShapes = this.dens.map((s) => new DenShape(s));
    for (const s of this.dens) this.cutWay(s);
    this.survey();
  }

  /** The way cut into the slope to the mouth of a cave: trodden earth, level with the floor of it. */
  private cutWay(s: DenSite): void {
    const ix = IN_X[s.dir], iz = IN_Z[s.dir];
    for (let i = 1; i <= s.cut; i++) {
      for (let k = 0; k < 2; k++) {
        const c = (s.z - iz * i + (ix !== 0 ? k : 0)) * WX + s.x - ix * i + (iz !== 0 ? k : 0);
        this.height[c] = s.y;
        this.cover[c] = C_PATH;
        this.flora[c] = 0;
      }
    }
    // (Nothing grows right before it, either.)
    for (let i = s.cut + 1; i <= s.cut + 3; i++) for (let k = -1; k <= 2; k++) {
      this.flora[(s.z - iz * i + (ix !== 0 ? k : 0)) * WX + s.x - ix * i + (iz !== 0 ? k : 0)] = 0;
    }
    if (s.cut === 0) return;
    // The rock about it has open air beside it now: how bare each side is, and how near the air the rock lies under it.
    const H = this.height, R = 5;
    for (let z = Math.max(1, s.z - 14); z <= Math.min(WZ - 2, s.z + 14); z++) {
      for (let x = Math.max(1, s.x - 14); x <= Math.min(WX - 2, s.x + 14); x++) {
        const c = z * WX + x;
        this.drop[c] = Math.min(255, H[c] - Math.min(H[c], H[c - 1], H[c + 1], H[c - WX], H[c + WX]));
        let lo = 65535;
        for (let qz = Math.max(0, z - R); qz <= Math.min(WZ - 1, z + R); qz++) for (let qx = Math.max(0, x - R); qx <= Math.min(WX - 1, x + R); qx++) lo = Math.min(lo, H[qz * WX + qx]);
        this.shell[c] = lo;
      }
    }
  }

  /**
   * Where the road runs, for each x: it comes over the plain from one town and goes on to another, and
   * passes before the gate on its way. Straight and level in front of the gate; to either side it swings
   * away south, round the mountain's foot, and wanders a little as it goes.
   */
  roadZ(x: number): number {
    const gx = Math.abs(x - GATE_X);
    const u = Math.max(0, gx - 10) / 118;
    return Math.round(ROAD_Z + 66 * Math.pow(u, 1.3) + Math.sin(x / 13) * 2.2 * smoothstep(24, 60, gx));
  }

  /** How high the mountain stands at a place, over the plain, before the court is cut out of its foot. */
  private rise(x: number, z: number, arms: readonly (readonly [number, number, number])[]): number {
    const s = this.seed;
    const dx = x - PEAK_X, dz = z - PEAK_Z;
    const raw = Math.hypot(dx / RX, dz / (dz < 0 ? RZ_BACK : RZ_FRONT));
    const th = Math.atan2(dx, dz);
    // The foot wanders in and out; the peak stays where it is.
    const warp = (fbm2(x / 46, z / 46, s + 11, 3) - 0.5) * 0.2 * smoothstep(0.1, 0.5, raw);
    const t = raw / reachAt(th, arms) + warp;
    if (t >= 1) return 0;
    let n = PEAK_TOP * Math.pow(1 - t, POW);
    // Benches: the rock lies in beds, each a shelf and then a scarp. Smoothest near the top, which is a spire.
    const bedH = 10 + 4 * fbm2(x / 70, z / 70, s + 57, 2);
    const ph = fbm2(x / 55, z / 55, s + 53, 2) * bedH * 2;
    const f = (n + ph) / bedH;
    const fl = Math.floor(f);
    const bench = (fl + smoothstep(0.5, 1, f - fl)) * bedH - ph;
    const k = 0.8 * smoothstep(0.04, 0.2, t) * (1 - 0.7 * smoothstep(150, 205, n));
    n += (bench - n) * k;
    // Crags: the noise is folded, so that it runs in sharp ridges.
    const crag = 1 - Math.abs(fbm2(x / 30, z / 30, s + 23, 4) * 2 - 1);
    n += (crag - 0.55) * 9 * smoothstep(0.03, 0.2, t) * smoothstep(0, 0.12, 1 - t);
    n += (fbm2(x / 7, z / 7, s + 31, 2) - 0.5) * 3.5 * smoothstep(0, 0.1, 1 - t) * smoothstep(0.02, 0.1, t);
    return Math.max(0, n);
  }

  private shape(): void {
    const s = this.seed;
    const height = this.height, mount = this.mount, road = this.road, cover = this.cover;
    // Ridges that run down from the peak: two to either side of the court before the gate, and others where they fall.
    const arms: [number, number, number][] = [
      [0.55, 0.26, 0.17],
      [-0.55, 0.26, 0.17],
    ];
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1;
      arms.push([side * (1.25 + 0.55 * (i >> 1) + 0.3 * hash2(i, 3, s + 5)), 0.2 + 0.12 * hash2(i, 5, s + 5), 0.08 + 0.09 * hash2(i, 7, s + 5)]);
    }
    const roadAt = new Int16Array(WX);
    for (let x = 0; x < WX; x++) roadAt[x] = this.roadZ(x);
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const c = z * WX + x;
        const gx = x - GATE_X;
        const edge = Math.min(x, z, WX - 1 - x, WZ - 1 - z);
        // How far off the road this is.
        const rd = Math.abs(z - roadAt[x]);
        let n = this.rise(x, z, arms);
        if (z >= GATE_Z) {
          // The court before the gate is cut out of the mountain's foot, and widens as it goes south.
          const half = FACE_HALF + (z - GATE_Z) * 1.25;
          const out = Math.abs(gx) - half;
          if (out <= 0) n = 0;
          else n *= smoothstep(0, 2.5 + Math.min(12, (z - GATE_Z) * 0.22), out);
          // And the road has level ground all its way: no spur of the mountain comes down across it.
          n *= smoothstep(3.5, 9, rd);
        } else if (Math.abs(gx) <= FACE_HALF && z >= GATE_Z - 7) {
          // The face itself: sheer, and nowhere lower than its height.
          n = Math.max(n, FACE_HIGH + (GATE_Z - 1 - z) * 1.3 + Math.floor(fbm2(x / 9, z / 5, s + 13, 2) * 4));
        }
        // And the land stops being mountain well before the edge of the world.
        if (edge < 12) n = Math.min(n, Math.max(0, (edge - 5) * 3));
        let h: number;
        if (n >= 1) {
          mount[c] = 1;
          h = Math.min(WY - 8, GROUND + Math.round(n));
        } else {
          // The plain: level before the gate and along the road, rolling further off.
          const dc = Math.hypot(x - COURT_X, z - COURT_Z);
          const hill = fbm2(x / 34, z / 34, s + 41, 3);
          let p = Math.max(0, hill - 0.4) * 24 * smoothstep(168, 206, z);
          p += Math.max(0, fbm2(x / 15, z / 15, s + 43, 2) - 0.55) * 5 * smoothstep(160, 180, z);
          p *= smoothstep(3, 10, rd) * smoothstep(2, 14, edge) * smoothstep(20, 34, dc);
          if (this.land < 2) {
            // The valley before the gate: beyond the road the ground rises in a green bank to either hand,
            // and between the two a level floor runs away south from the gate, widening as it goes.
            const b = valleyBank(x, z, z - roadAt[x], s) * smoothstep(2, 14, edge);
            if (b >= 1) this.bank[c] = 1;
            p = Math.max(p, b);
          } else {
            // The valley before the gate. Its floor is level from the gate away south, through whatever
            // hills lie there; to either hand the ground rises - against the cliff itself, as a green
            // shoulder on each side of the gate, and beyond the road as a wooded bank.
            const side = daleSide(x, z, s);
            const out = z - GATE_Z;
            let up = DALE.near + (DALE.high - DALE.near) * smoothstep(5, 24, out) + (fbm2(x / 15, z / 15, s + 45, 2) - 0.5) * 2 * DALE.rough;
            up *= side * smoothstep(3.2, 8.5, rd) * (1 - smoothstep(DALE.far, DALE.end, out)) * smoothstep(2, 14, edge);
            // By the cliff the shoulders sink again towards the pools, which lie level with the gate.
            const north = z < roadAt[x];
            if (north) up *= 1 - smoothstep(DALE.poolIn, DALE.poolOut, Math.abs(gx));
            p = Math.max(p * side, up);
            this.dale[c] = side <= 0 ? 1 : 2 + Math.round(side * 253);
            if (!north && side >= 0.85 && up >= 1) this.bank[c] = 1;
          }
          h = GROUND + Math.round(p);
          if (rd <= 1) road[c] = 1;
        }
        height[c] = h;
      }
    }
    if (this.land >= 2) {
      // The plain nowhere rises by more than a step from one cell to the next: whoever walks can walk all
      // of it, up any side of the valley and over any hill.
      const N = WX * WZ;
      for (let again = true, n = 0; again && n < 64; n++) {
        again = false;
        for (let i = 0; i < N * 2; i++) {
          const c = i < N ? i : N * 2 - 1 - i;
          if (mount[c]) continue;
          const x = c % WX, z = (c - x) / WX;
          let lo = 65535;
          if (x > 0 && !mount[c - 1]) lo = Math.min(lo, height[c - 1]);
          if (x < WX - 1 && !mount[c + 1]) lo = Math.min(lo, height[c + 1]);
          if (z > 0 && !mount[c - WX]) lo = Math.min(lo, height[c - WX]);
          if (z < WZ - 1 && !mount[c + WX]) lo = Math.min(lo, height[c + WX]);
          if (height[c] > lo + 1) {
            height[c] = lo + 1;
            again = true;
          }
        }
      }
    }
    // Buttresses of rock that stand against the foot of the face, well clear of the gate: it is a wall, but
    // not a planed one. Each leans back as it rises.
    for (let x = GATE_X - FACE_HALF; x <= GATE_X + FACE_HALF; x++) {
      const gx = Math.abs(x - GATE_X);
      if (gx < 15) continue;
      const v = fbm2(x / 4.5, 0.5, s + 19, 2);
      if (v < 0.56) continue;
      const tall = Math.round((0.25 + 0.75 * hash2(Math.floor(x / 4), 1, s + 21)) * FACE_HIGH * 0.5 * smoothstep(0.56, 0.68, v));
      for (let k = 0; k < 3; k++) {
        const t = Math.round(tall * [1, 0.55, 0.22][k]);
        if (t < 1) break;
        const c = (GATE_Z + k) * WX + x;
        height[c] = Math.max(height[c], GROUND + t);
        mount[c] = 1;
      }
    }
    // How bare each column's side is, and how near the open air the rock under it lies.
    const drop = this.drop;
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const c = z * WX + x;
        const h = height[c];
        let lo = h;
        if (x > 0) lo = Math.min(lo, height[c - 1]);
        if (x < WX - 1) lo = Math.min(lo, height[c + 1]);
        if (z > 0) lo = Math.min(lo, height[c - WX]);
        if (z < WZ - 1) lo = Math.min(lo, height[c + WX]);
        drop[c] = Math.min(255, h - lo);
      }
    }
    const tmp = new Uint16Array(WX * WZ);
    const R = 5;
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        let lo = 65535;
        for (let k = Math.max(0, x - R); k <= Math.min(WX - 1, x + R); k++) lo = Math.min(lo, height[z * WX + k]);
        tmp[z * WX + x] = lo;
      }
    }
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        let lo = 65535;
        for (let k = Math.max(0, z - R); k <= Math.min(WZ - 1, z + R); k++) lo = Math.min(lo, tmp[k * WX + x]);
        this.shell[z * WX + x] = lo;
      }
    }
    // What lies on top: snow on the heights, turf on the plain and on the lower shelves, bare rock on what is steep.
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        const c = z * WX + x;
        const up = height[c] - GROUND;
        if (!mount[c]) {
          cover[c] = road[c] ? C_PATH : C_GRASS;
          continue;
        }
        // The snow comes lower in some places than in others, and lies in drifts below its line.
        const over = up - (118 + (fbm2(x / 30, z / 30, s + 61, 2) - 0.5) * 52);
        if (over > 0 && drop[c] <= 3 + over * 0.22) cover[c] = C_SNOW;
        else if (drop[c] <= 2 && up < 92 + fbm2(x / 40, z / 40, s + 63, 2) * 40 && fbm2(x / 16, z / 16, s + 67, 2) + (1 - up / 120) * 0.42 > 0.44) cover[c] = C_GRASS;
        else cover[c] = C_ROCK;
      }
    }
    this.plant();
  }

  /** Which chunks hold ground that shows. */
  private survey(): void {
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
            // What grows on the ground stands in the cell above it.
            if (h > hi) hi = h;
          }
        }
        this.colLo[cz * CX + cx] = lo;
        this.colHi[cz * CX + cx] = hi;
      }
    }
  }

  /** Trees, bushes and flowers: on the plain and on the green shelves low on the mountain, clear of the road and of the ground before the gate. */
  private plant(): void {
    const s = this.seed;
    const height = this.height, mount = this.mount, cover = this.cover, flora = this.flora;
    const free = (x: number, z: number): boolean => {
      if (x < 2 || z < 2 || x >= WX - 2 || z >= WZ - 2) return false;
      const c = z * WX + x;
      if (cover[c] !== C_GRASS) return false;
      // Where the dwarfs first stand, on the road before the gate.
      if (Math.hypot(x - GATE_X, z - ROAD_Z) < 8) return false;
      // The road and its verges, and the ground before the gate, are kept clear.
      if (Math.abs(z - this.roadZ(x)) <= 3) return false;
      if (z < GATE_Z + 16 && Math.abs(x - GATE_X) <= 7) return false;
      // And so is the way the camera first looks along, from beyond the road to the gate.
      if (z < GATE_Z + 32 && Math.abs(x - (GATE_X + 2 + (z - GATE_Z) * 0.16)) <= 4) return false;
      // Nothing grows in the pools the water falls into.
      for (const f of FALLS) if (z <= GATE_Z + 13 && Math.abs(x - (f.x + f.w / 2)) <= 7) return false;
      return true;
    };
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        if (!free(x, z)) continue;
        const c = z * WX + x;
        const up = height[c] - GROUND;
        // At most one tree to every three cells by three, so that none stands in another.
        const bx = Math.floor(x / 3), bz = Math.floor(z / 3);
        const tx = bx * 3 + Math.floor(hash2(bx, bz, s + 71) * 3), tz = bz * 3 + Math.floor(hash2(bx, bz, s + 73) * 3);
        const grove = smoothstep(0.46, 0.7, fbm2(x / 24, z / 24, s + 75, 3));
        // Thick in the groves, thin between them; thinner on the mountain's shelves, and none high up.
        let want = 0.03 + 0.8 * grove;
        if (mount[c]) want = up > 70 ? 0 : 0.34 * (1 - up / 80);
        // Round the court before the gate there are always some.
        const court = Math.hypot((x - GATE_X) / 1.6, z - (GATE_Z + 14));
        if (!mount[c] && court > 14 && court < 34) want = Math.max(want, 0.42);
        const d = this.dale[c];
        if (d === 1) {
          // The valley's floor is open meadow: no tree down its middle, and few at its edges.
          want = Math.abs(x - daleMid(z - GATE_Z)) <= 4 ? 0 : Math.min(want, 0.12);
        } else if (d > 1 && !mount[c] && (z < this.roadZ(x) || d < 218)) {
          // Its slopes, and the shoulders against the cliff, are more thinly grown, so that the lie of the land shows.
          if (up > 0) want = Math.min(want, 0.3);
        } else if (this.bank[c]) {
          // And the banks of the valley are wooded.
          want = Math.max(want, 0.62);
        }
        if (x === tx && z === tz && hash2(bx, bz, s + 77) < want) {
          // Pines towards the mountain and on it; broad trees out on the plain; here and there one turned gold.
          const pine = mount[c] || hash2(x, z, s + 79) < smoothstep(215, 150, z) * 0.8 + 0.1;
          const kind = pine ? 0 : hash2(x, z, s + 81) < 0.13 ? 2 : 1;
          const size = Math.floor(hash2(x, z, s + 83) * 3);
          flora[c] = 1 + kind * 3 + size;
          continue;
        }
        const r = hash2(x, z, s + 85);
        const thick = 0.012 + 0.05 * fbm2(x / 12, z / 12, s + 87, 2) + 0.06 * grove;
        if (r < thick) flora[c] = 16 + Math.floor(hash2(x, z, s + 89) * 8);
      }
    }
  }

  /** Is this cell out of doors: at or above where the ground first lay? */
  outdoors(x: number, y: number, z: number): boolean {
    if (x < 0 || z < 0 || x >= WX || z >= WZ) return true;
    return y >= this.height[z * WX + x];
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
    const ex = this.ex;
    ex.fill(NaN);
    const cave = this.fCave, coal = this.fCoal, iron = this.fIron, gold = this.fGold, gold2 = this.fGold2;
    const C = SEAM.coalWide, V = SEAM.ironWide, G = VEIN.wide;
    for (let lz = 0, i = 0; lz < LN; lz++) {
      const gz = z0 + lz * LAT;
      for (let ly = 0; ly < LN; ly++) {
        const gy = y0 + ly * LAT;
        for (let lx = 0; lx < LN; lx++, i++) {
          const gx = x0 + lx * LAT;
          if (wantCave) cave[i] = fbm3(gx / 34, gy / 19, gz / 34, s + 101, 2);
          // Each seam lies wider than the measure of its noise alone would make it (see SEAM) - and here
          // and there, where the lode runs rich, wider still.
          coal[i] = fbm3(gx / (11 * C), gy / (7 * C), gz / (11 * C), s + 201, 2) + SEAM.more + SEAM.rich * lode(gx, gy, gz, s + 211);
          iron[i] = fbm3(gx / (13 * V), gy / (9 * V), gz / (13 * V), s + 301, 2) + SEAM.more + SEAM.rich * lode(gx, gy, gz, s + 311);
          // (Gold is a vein: it runs where two slow fields both pass through their middle - along a line, that is.)
          gold[i] = fbm3(gx / G, gy / (G * VEIN.flat), gz / G, s + 401, 1);
          gold2[i] = fbm3(gx / G, gy / (G * VEIN.flat), gz / G, s + 421, 1);
        }
      }
    }
    // A field along one row of cells: worked out at the nine lattice places the row passes between, and
    // drawn straight from one to the next.
    const rCave = this.rCave, rCoal = this.rCoal, rIron = this.rIron, rGold = this.rGold, rGold2 = this.rGold2;
    const row = (f: Float32Array, out: Float32Array, ay: number, az: number, fy: number, fz: number): void => {
      let i = (az * LN + ay) * LN;
      for (let ax = 0; ax < LN; ax++, i++) {
        const a = f[i] + (f[i + LN] - f[i]) * fy;
        const j = i + LN * LN;
        const b = f[j] + (f[j + LN] - f[j]) * fy;
        out[ax] = a + (b - a) * fz;
      }
    };
    const height = this.height, mount = this.mount, cover = this.cover, drop = this.drop, shell = this.shell, flora = this.flora;
    for (let ly = 0; ly < CS; ly++) {
      const y = y0 + ly;
      const ay = ly >> 2, fy = (ly & 3) * 0.25;
      const depth = GROUND - y;
      const caveT = wantCave && y < GROUND - 40 ? this.caveLevel(y) : 2;
      // The further down, the richer: every seam is found oftener, and runs wider, the deeper it lies.
      // (Quickly at first - forty levels down is already better ground than the first hall - and then more slowly.)
      const rich = depth <= 0 ? 0 : 1 - Math.exp(-depth / 180);
      const coalT = COAL_T - 0.055 * rich;
      // (Iron lies in all the mountain now: over the gate too, where there was none.)
      const ironT = IRON_T - 0.06 * rich;
      // Gold runs through all the mountain in long veins, a cell or two thick - and the deeper, the thicker.
      const goldV = VEIN.gold + VEIN.goldDeep * rich;
      // And iron, besides its beds, in veins of its own.
      const ironV = VEIN.iron + VEIN.ironDeep * rich;
      const nearGate = depth < 90;
      for (let lz = 0; lz < CS; lz++) {
        const z = z0 + lz;
        const az = lz >> 2, fz = (lz & 3) * 0.25;
        if (caveT < 2) row(cave, rCave, ay, az, fy, fz);
        row(coal, rCoal, ay, az, fy, fz);
        row(iron, rIron, ay, az, fy, fz);
        row(gold, rGold, ay, az, fy, fz);
        row(gold2, rGold2, ay, az, fy, fz);
        let i = (ly * CS + lz) * CS;
        for (let lx = 0; lx < CS; lx++, i++) {
          const x = x0 + lx;
          const col = z * WX + x;
          const h = height[col];
          if (y >= h) {
            // What grows, stands in the first open cell.
            const fl = y === h ? flora[col] : 0;
            out[i] = fl === 0 ? AIR : fl < 16 ? TREE : BUSH;
            continue;
          }
          if (y < MAGMA_TOP) {
            out[i] = MAGMA;
            continue;
          }
          const under = h - 1 - y;
          const cv = cover[col];
          if (cv === C_SNOW) {
            // Snow lies down the bare side of a column too, or the heights would show grey from below.
            if (under < Math.max(1, Math.min(6, drop[col]))) {
              out[i] = SNOW;
              continue;
            }
          } else if (cv !== C_ROCK) {
            if (under === 0) {
              out[i] = cv === C_PATH ? PATH : GRASS;
              continue;
            }
            if (under <= (mount[col] ? 1 : 3)) {
              out[i] = SOIL;
              continue;
            }
          }
          // Near the open air the mountain is plain rock: no seam shows on the outside of it, and no hollow opens there.
          if (under <= 5 || y >= shell[col] - 5) {
            out[i] = STONE;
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
          let id = STONE, over = -1;
          const g1 = rGold[ax] + (rGold[ax + 1] - rGold[ax]) * fx - 0.5, g2 = rGold2[ax] + (rGold2[ax + 1] - rGold2[ax]) * fx - 0.5;
          const vg = goldV - Math.sqrt(g1 * g1 + g2 * g2);
          if (vg > 0) {
            id = GOLD;
            over = vg;
          } else {
            const ni = rIron[ax] + (rIron[ax + 1] - rIron[ax]) * fx, nc = rCoal[ax] + (rCoal[ax + 1] - rCoal[ax]) * fx;
            // (The veins of iron run along where the measure of its beds and that of the coal are both at their middle.)
            const a = ni - 0.5, b = nc - 0.5;
            const vi = Math.max(ni - ironT, ironV - Math.sqrt(a * a + b * b));
            if (vi > 0) {
              id = IRON;
              over = vi;
            } else {
              const vc = nc - coalT;
              if (vc > 0) {
                id = COAL;
                over = vc;
              }
            }
          }
          out[i] = id;
          ex[i] = over;
        }
      }
    }
    this.band(x0, y0, z0, out);
    // Three seams the first tunnels are sure to find - coal, iron, and a small vein of gold - and, under the first halls, more of the gold.
    for (const [sx, sy, sz, id, size] of STARTERS) {
      if (id === GOLD) {
        if (sy + 12 < y0 || sy - 12 >= y0 + CS) continue;
        strand(sx, sy, sz, sx * 1.7 + sz, 0.22, size, s * 0 + sx + sz, (x, y, z) => {
          if (x < x0 || y < y0 || z < z0 || x >= x0 + CS || y >= y0 + CS || z >= z0 + CS) return;
          const i = ((y - y0) * CS + (z - z0)) * CS + (x - x0);
          if (out[i] === STONE || out[i] === COAL || out[i] === IRON) out[i] = GOLD;
        });
        continue;
      }
      if (sy + 4 < y0 || sy - 4 >= y0 + CS) continue;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -5; dz <= 5; dz++) {
          for (let dx = -5; dx <= 5; dx++) {
            const x = sx + dx, y = sy + dy, z = sz + dz;
            if (x < x0 || y < y0 || z < z0 || x >= x0 + CS || y >= y0 + CS || z >= z0 + CS) continue;
            if (dx * dx + dy * dy * 2 + dz * dz > size) continue;
            const i = ((y - y0) * CS + (z - z0)) * CS + (x - x0);
            // (Whatever else runs through there: what the first tunnels are sure to find is all of it there.)
            if (out[i] === STONE || out[i] === COAL || out[i] === IRON || out[i] === GOLD) out[i] = id;
          }
        }
      }
    }
    for (const d of this.denShapes) d.cut(x0, y0, z0, out);
  }

  /** Keep what lies in each block of a chunk that has just been filled within bounds: see BAND. */
  private band(x0: number, y0: number, z0: number, out: Uint8Array): void {
    const ex = this.ex, vals = this.exSort, s = this.seed, B = BAND.size;
    const c = [0, 0, 0];
    for (let by = 0; by < CS; by += B) for (let bz = 0; bz < CS; bz += B) for (let bx = 0; bx < CS; bx += B) {
      let n = 0;
      c[0] = c[1] = c[2] = 0;
      for (let ly = by; ly < by + B; ly++) for (let lz = bz; lz < bz + B; lz++) {
        let i = (ly * CS + lz) * CS + bx;
        for (let lx = 0; lx < B; lx++, i++) {
          const e = ex[i];
          if (e !== e) continue;
          n++;
          if (e >= 0) c[out[i] === COAL ? 0 : out[i] === IRON ? 1 : 2]++;
        }
      }
      if (n < BAND.least) continue;
      for (let k = 0; k < 3; k++) {
        const id = BAND_IDS[k];
        const hi = Math.ceil(n * BAND.hi[k]);
        if (c[k] > hi) {
          // Too rich: the seam is narrowed, from its edges in, until no more of it is left than may be.
          let m = 0;
          for (let ly = by; ly < by + B; ly++) for (let lz = bz; lz < bz + B; lz++) {
            let i = (ly * CS + lz) * CS + bx;
            for (let lx = 0; lx < B; lx++, i++) if (out[i] === id && ex[i] >= 0) vals[m++] = ex[i];
          }
          const cut = vals.subarray(0, m).sort()[m - hi];
          for (let ly = by; ly < by + B; ly++) for (let lz = bz; lz < bz + B; lz++) {
            let i = (ly * CS + lz) * CS + bx;
            for (let lx = 0; lx < B; lx++, i++) {
              if (out[i] !== id || !(ex[i] >= 0) || ex[i] >= cut) continue;
              out[i] = STONE;
              ex[i] = -1;
            }
          }
          continue;
        }
        const lo = Math.floor(n * BAND.lo[k]);
        if (c[k] >= lo) continue;
        // Too poor: a pocket of it, somewhere in the block where the rock is plain - an egg that lies flat,
        // ragged at the rim, and never less than half of what a block is to hold. (Of gold, a strand of a vein.)
        const want = Math.max(lo - c[k], lo >> 1);
        if (k === 2) {
          const q = s + 560;
          const h = (n: number): number => hash3(x0 + bx, y0 + by, z0 + bz, q + n);
          strand(bx + 5 + h(0) * 6, by + 5 + h(1) * 6, bz + 5 + h(2) * 6, h(3) * 6.283, (h(4) - 0.5) * 1.1, want / 4, s + x0 + y0 * 7 + z0 * 13 + bx + by + bz, (lx, ly, lz) => {
            if (lx < 0 || ly < 0 || lz < 0 || lx >= CS || ly >= CS || lz >= CS) return;
            const i = (ly * CS + lz) * CS + lx;
            if (ex[i] !== -1) return;
            out[i] = id;
            ex[i] = 0;
          });
          continue;
        }
        const r = Math.cbrt(want / 2.96), rr = Math.ceil(r + 0.6);
        for (let t = 0; t < 6; t++) {
          const q = s + 520 + k * 32 + t * 3;
          const px = bx + 4 + Math.floor(hash3(x0 + bx, y0 + by, z0 + bz, q) * 8);
          const py = by + 3 + Math.floor(hash3(x0 + bx, y0 + by, z0 + bz, q + 1) * 10);
          const pz = bz + 4 + Math.floor(hash3(x0 + bx, y0 + by, z0 + bz, q + 2) * 8);
          if (ex[(py * CS + pz) * CS + px] !== -1) continue;
          for (let dy = -rr; dy <= rr; dy++) for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) {
            const lx = px + dx, ly = py + dy, lz = pz + dz;
            if (lx < 0 || ly < 0 || lz < 0 || lx >= CS || ly >= CS || lz >= CS) continue;
            if (dx * dx + dy * dy * 2 + dz * dz > r * r * (0.8 + 0.5 * hash3(x0 + lx, y0 + ly, z0 + lz, s + 590 + k))) continue;
            const i = (ly * CS + lz) * CS + lx;
            if (ex[i] !== -1) continue;
            out[i] = id;
            ex[i] = 0;
          }
          break;
        }
      }
    }
  }
}

/**
 * What lies in the rock is kept within bounds, block by block - a block is `size` cells each way - so that
 * no great dig comes on next to nothing, nor on a hall of solid ore. Of the rock of a block that lies inside
 * the mountain, `lo` is the least part that is coal, iron and gold: where the seams leave a block short of
 * one, a pocket of it is put there. And `hi` is the most: a lode that runs richer is narrowed to that, from
 * its edges in. A block with fewer than `least` such cells - one that is mostly open air - is left alone.
 */
export const BAND = { size: 16, least: 800, lo: [0.04, 0.045, 0.02], hi: [0.3, 0.38, 0.24] };
const BAND_IDS = [COAL, IRON, GOLD];

/** How rich the rock has to run for there to be coal in it, and iron, at the level of the gate and over it. */
const COAL_T = 0.68;
const IRON_T = 0.696;
/** So many levels below the gate, and a little more, three veins of gold lie sure (see STARTERS). */
export const GOLD_FROM = 40;

/**
 * How big the seams lie: the noise each is the measure of is drawn out `coalWide` or `ironWide` times each
 * way - which makes every seam the same shape and so much greater - and `more` is added to it. Here and there,
 * in a tenth of the rock or so, the lode runs rich: there `rich` is added besides, and a seam is four
 * times the find, or more.
 */
export const SEAM = { coalWide: 1.05, ironWide: 1.8, more: 0.006, rich: 0.05, lodeAt: 0.72 };

/**
 * The veins: gold is found in nothing else, and iron in these besides its beds. A vein runs along the line where
 * two slow fields of noise, `wide` cells from swell to swell, both are at their middle; how far off that it
 * reaches is its thickness - `gold` at the level of the gate, and up to `goldDeep` more far below; and the same for iron.
 */
export const VEIN = { wide: 11, flat: 0.8, gold: 0.066, goldDeep: 0.045, iron: 0.048, ironDeep: 0.02 };

/** How rich the lode runs at a place, 0..1: nought nearly everywhere, and one in a tenth of the rock or so. */
export function lode(x: number, y: number, z: number, seed: number): number {
  return smoothstep(SEAM.lodeAt, SEAM.lodeAt + 0.03, fbm3(x / 52, y / 36, z / 52, seed, 1));
}

/**
 * A strand of a vein: a crooked line `long` cells from end to end, with its middle at (x, y, z), that sets out
 * one way round (`turn`) and somewhat up or down (`rise`), and is two cells thick by two: `set` is called for each.
 */
function strand(x: number, y: number, z: number, turn: number, rise: number, long: number, seed: number, set: (x: number, y: number, z: number) => void): void {
  const n = Math.max(3, Math.round(long));
  for (const way of [1, -1]) {
    let px = x, py = y, pz = z, a = turn, b = rise * way;
    for (let i = 0; i < (n >> 1); i++) {
      const X = Math.floor(px), Y = Math.floor(py), Z = Math.floor(pz);
      for (let q = 0; q < 8; q++) {
        // (Two by two across the way it runs, and not all of it everywhere.)
        if (q >= 4 && Math.abs(b) < 0.5) continue;
        const dx = q & 1, dy = (q >> 1) & 1, dz = (q >> 2) & 1 ? 1 : Math.abs(Math.cos(a)) > 0.7 ? dx : 0;
        if (i > 0 && q > 0 && hash3(X + dx, Y + dy, Z + dz, seed) < 0.12) continue;
        set(X + (Math.abs(Math.cos(a)) > 0.7 ? 0 : dx), Y + dy, Z + dz);
      }
      px += Math.cos(a) * Math.cos(b) * way;
      pz += Math.sin(a) * Math.cos(b) * way;
      py += Math.sin(b);
      a += (hash3(i, way, 3, seed + 5) - 0.5) * 0.7;
      b = Math.max(-0.7, Math.min(0.7, b + (hash3(i, way, 9, seed + 6) - 0.5) * 0.5));
    }
  }
}

/** Seams that are sure to be there: where the middle of each is, what it is of, and how big it is - a vein of gold, how long. */
export const STARTERS: readonly (readonly [number, number, number, number, number])[] = [
  [GATE_X - 8, GROUND + 2, GATE_Z - 16, COAL, 16.7],
  [GATE_X + 9, GROUND + 1, GATE_Z - 24, IRON, 16.7],
  [GATE_X - 3, GROUND + 1, GATE_Z - 36, GOLD, 24],
  [GATE_X + 5, GROUND - GOLD_FROM - 5, GATE_Z - 30, GOLD, 34],
  [GATE_X - 11, GROUND - GOLD_FROM - 9, GATE_Z - 44, GOLD, 34],
  [GATE_X + 18, GROUND - GOLD_FROM - 14, GATE_Z - 22, GOLD, 40],
];

/** Depths, below the gate, at which the great caverns lie. */
const CAVE_BANDS = [130, 260, 420, 610, 800, 960];
