// Turns one chunk of cells into the faces that show.
//
// Only a face between a solid cell and an open one is drawn, so rock that nobody has dug into is no
// triangles at all, and a hall is its walls and nothing more. Light is not worked out when a picture is
// drawn: it is read here, from the light the world keeps in every cell, and baked into the corners of
// each face together with the shade a corner gets from the rock beside it. A lit hall then costs the
// same to draw as a dark one.
//
// The work is done on a copy of the chunk with one cell of its neighbours all round it (34 cubed), so
// that nothing outside this file is touched while it runs: it could as well run on another thread.
import { BLOCK, COAL, CRYSTAL, CUBE, FINE, GATEWORK, GOLD, GRASS, IRON, MAGMA, OPAQUE, PATH, RUBBLE, RUNE, SNOW, SOIL, STONE } from '../sim/blocks';
import { DRESSED, FINE_STONE } from '../art/stone';
import { CS, GROUND, MAGMA_TOP } from '../sim/config';
import { hash2, hash3 } from '../sim/rng';

export const PAD = CS + 2;
const P2 = PAD * PAD;
export const PAD3 = PAD * PAD * PAD;

/** What the shader is told a face is made of. */
/** What the brickwork drawn on a block leaves of its colour, taken over a whole face: its joints are darker. */
const MASONRY_MEAN = 0.97;
/** And what the joints between the rough pieces of a block of rock leave of its. */
const RUBBLE_MEAN = 0.9;

export const KIND = { rock: 0, soil: 1, grass: 2, coal: 3, iron: 4, gold: 5, crystal: 6, magma: 7, masonry: 8, rubble: 9, gate: 10, snow: 11, path: 12, cap: 13, rune: 14, crag: 15, rough: 16 } as const;

// For each side: the step to the cell beyond it, and the two ways its face runs (u, then v; u x v points out).
export const NX = [1, -1, 0, 0, 0, 0], NY = [0, 0, 1, -1, 0, 0], NZ = [0, 0, 0, 0, 1, -1];
export const UX = [0, 0, 0, 1, 1, 0], UY = [1, 0, 0, 0, 0, 1], UZ = [0, 1, 1, 0, 0, 0];
export const VX = [0, 0, 1, 0, 0, 1], VY = [0, 1, 0, 0, 1, 0], VZ = [1, 0, 0, 1, 0, 0];
const off = (x: number, y: number, z: number): number => x + z * PAD + y * P2;
const NO = NX.map((_, d) => off(NX[d], NY[d], NZ[d]));
const UO = NX.map((_, d) => off(UX[d], UY[d], UZ[d]));
const VO = NX.map((_, d) => off(VX[d], VY[d], VZ[d]));
/** Corner k of a face, in steps of u and v. */
const KU = [0, 1, 1, 0], KV = [0, 0, 1, 1];

export interface Faces {
  /** Per corner: x, y, z in cells from the chunk's own corner, and which side the face is. */
  pos: Uint8Array;
  /** Per corner: colour, and what the face is made of. */
  col: Uint8Array;
  /** Per corner: daylight, warm light, cold light, and how open the corner is. */
  lit: Uint8Array;
  quads: number;
}

let sPos = new Uint8Array(1 << 16);
let sCol = new Uint8Array(1 << 16);
let sLit = new Uint8Array(1 << 16);

function grow(need: number): void {
  if (need <= sPos.length) return;
  let n = sPos.length;
  while (n < need) n *= 2;
  const a = new Uint8Array(n), b = new Uint8Array(n), c = new Uint8Array(n);
  a.set(sPos);
  b.set(sCol);
  c.set(sLit);
  sPos = a;
  sCol = b;
  sLit = c;
}

// ---- colour ----------------------------------------------------------------------------------------

// The rock changes as it goes down: cold grey under the snow of the peak, warm and brown on the
// mountain's shoulders, grey under the gate, then blue slate, violet basalt, and at the bottom black
// rock with the heat of the lava in it.
const STRATA: readonly (readonly [number, number, number, number])[] = [
  [-232, 0x5c, 0x60, 0x6a],
  [-160, 0x64, 0x62, 0x64],
  [-90, 0x70, 0x64, 0x58],
  [-30, 0x76, 0x6a, 0x5a],
  [0, 0x68, 0x65, 0x60],
  [70, 0x62, 0x60, 0x5e],
  [220, 0x5c, 0x62, 0x6e],
  [420, 0x48, 0x50, 0x66],
  [640, 0x42, 0x3a, 0x5a],
  [840, 0x36, 0x2c, 0x40],
  [960, 0x42, 0x2a, 0x2c],
  [1032, 0x66, 0x32, 0x24],
];

let cr = 0, cg = 0, cb = 0, ck = 0;
/** For a side face whose upper edge takes another colour (turf, snow): that colour, or -1. */
let tr = -1, tg = 0, tb = 0;

/**
 * One face that shows, as `eachFace` hands it over: the cell it is a side of (in cells from the chunk's own
 * corner), which side, what the cell is, where it and the open cell before it lie in the gathered block, what it
 * is drawn as, its colour (and that of its upper edge, or -1), and for each of its four corners daylight, warm
 * light, cold light (each 0..255) and how open the corner is (0..3).
 */
export interface Face {
  x: number; y: number; z: number; d: number; id: number; i: number; ni: number;
  kind: number; marked: boolean;
  r: number; g: number; b: number; tr: number; tg: number; tb: number;
  sky: number[]; warm: number[]; cold: number[]; ao: number[];
}

/**
 * Which bed of the rock a cell lies in, out in the weather: the beds are four levels thick there, and lie a
 * little aslant. Every bed has its own tone, and near to its own standing in the face of a cliff (`relief.ts`).
 */
export function bedOf(wx: number, wy: number, wz: number): number {
  const wob = hash2(wx >> 4, wz >> 4, 5) * 5 + hash2(wx >> 3, wz >> 3, 9) * 2;
  return ((wy + ((wx * 0.06 + wz * 0.03 + wob * 1.5) | 0)) / 4) | 0;
}

function rock(wx: number, wy: number, wz: number): void {
  // The beds are not level: they rise and dip a few cells over a long way.
  const wob = hash2(wx >> 4, wz >> 4, 5) * 5 + hash2(wx >> 3, wz >> 3, 9) * 2;
  const d = GROUND - wy + wob;
  let i = 0;
  while (i < STRATA.length - 2 && d > STRATA[i + 1][0]) i++;
  const a = STRATA[i], b = STRATA[i + 1];
  const t = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0])));
  // Under the ground a bed is a level thick, each its own tone, as cut stone shows it. Out in the weather
  // the beds are several levels thick and lie a little aslant, and the rain has run down them in streaks.
  let bed: number;
  if (d < 0) {
    const tilt = (wx * 0.06 + wz * 0.03 + wob * 1.5) | 0;
    bed = (0.86 + 0.24 * hash2(((wy + tilt) / 4) | 0, 0, 31)) * (0.93 + 0.14 * hash2(wx >> 1, wz >> 1, 41));
  } else bed = 0.9 + 0.2 * hash2((wy + wob) | 0, 0, 31);
  const k = bed * (0.94 + 0.12 * hash3(wx, wy, wz, 3));
  cr = (a[1] + (b[1] - a[1]) * t) * k;
  cg = (a[2] + (b[2] - a[2]) * t) * k;
  cb = (a[3] + (b[3] - a[3]) * t) * k;
}

function colour(id: number, wx: number, wy: number, wz: number, side: number): void {
  tr = -1;
  const v = 0.93 + 0.14 * hash3(wx, wy, wz, 3);
  switch (id) {
    case GRASS:
    case PATH:
    case SOIL: {
      const top = id !== SOIL && side === 2;
      if (top && id === GRASS) {
        // Meadow: lush, with lighter and yellower patches where the sun has had it, and darker ones in the damp.
        const g = 0.88 + 0.24 * hash2(wx >> 2, wz >> 2, 13);
        const dry = hash2(wx >> 4, wz >> 4, 17);
        cr = (0x40 + 0x16 * dry) * v * g; cg = (0x76 + 0x06 * dry) * v * g; cb = 0x34 * v;
        ck = KIND.grass;
      } else if (top) {
        cr = 0x7c * v; cg = 0x66 * v; cb = 0x4c * v;
        ck = KIND.path;
      } else if (id === GRASS && side !== 3) {
        // The side of a bank of turf: grass hangs over it, and it is green to its foot.
        cr = 0x50 * v; cg = 0x62 * v; cb = 0x34 * v;
        ck = KIND.soil;
        tr = 0x4c * v; tg = 0x80 * v; tb = 0x36 * v;
      } else {
        cr = 0x6c * v; cg = 0x52 * v; cb = 0x3a * v;
        ck = KIND.soil;
      }
      return;
    }
    case SNOW:
      rock(wx, wy, wz);
      ck = KIND.rock;
      if (side === 2) {
        cr = 0xea * v; cg = 0xee * v; cb = 0xf4 * v;
        ck = KIND.snow;
      } else if (side !== 3) {
        // Snow lies on the side of it too, in the blue of its own shade; here and there the rock looks through.
        if (hash3(wx, wy, wz, 7) < 0.86) {
          cr = 0xc6 * v; cg = 0xd2 * v; cb = 0xe6 * v;
          ck = KIND.snow;
        }
        tr = 0xe2; tg = 0xe8; tb = 0xf0;
      }
      return;
    case COAL:
      rock(wx, wy, wz);
      cr *= 0.8; cg *= 0.8; cb *= 0.82;
      ck = KIND.coal;
      return;
    case IRON:
      rock(wx, wy, wz);
      ck = KIND.iron;
      return;
    case GOLD:
      rock(wx, wy, wz);
      ck = KIND.gold;
      return;
    case CRYSTAL:
      rock(wx, wy, wz);
      cr *= 0.7; cg *= 0.82; cb *= 0.9;
      ck = KIND.crystal;
      return;
    case RUBBLE:
      rock(wx, wy, wz);
      cr *= 0.86; cg *= 0.84; cb *= 0.82;
      ck = KIND.rubble;
      return;
    case MAGMA:
      cr = 255; cg = 0x86 * v; cb = 0x2c;
      ck = KIND.magma;
      return;
    case BLOCK:
      // Rock as it was dug, laid up in rough pieces that run on from one block into the next: one grey for
      // all of it, made up for what the joints take, and the shader gives every piece its own.
      cr = Math.min(255, (DRESSED >> 16) / RUBBLE_MEAN); cg = Math.min(255, ((DRESSED >> 8) & 255) / RUBBLE_MEAN); cb = Math.min(255, (DRESSED & 255) / RUBBLE_MEAN);
      ck = KIND.rough;
      return;
    case BLOCK | FINE: {
      // The pale stone of the furnace, dressed and laid in courses: its colour, made up for what the joints between them take from it.
      const k = (0.96 + 0.08 * hash3(wx, wy, wz, 3)) / MASONRY_MEAN;
      cr = Math.min(255, (FINE_STONE >> 16) * k); cg = Math.min(255, ((FINE_STONE >> 8) & 255) * k); cb = Math.min(255, (FINE_STONE & 255) * k);
      ck = KIND.masonry;
      return;
    }
    case GATEWORK:
    case RUNE:
      cr = 0x8e * v; cg = 0x8a * v; cb = 0x84 * v;
      ck = id === RUNE ? KIND.rune : KIND.gate;
      return;
    case STONE:
    default:
      rock(wx, wy, wz);
      ck = KIND.rock;
      // Just over the lava the rock glows a little of itself.
      if (wy < MAGMA_TOP + 3) cr = Math.min(255, cr * 1.5);
  }
}

// ---- faces -----------------------------------------------------------------------------------------

/** What one step of daylight, and of lamplight, comes to in a byte. */
export const SKY_BYTE = 255 / 31;
export const LAMP_BYTE = 255 / 30;

const op = new Uint8Array(9);
const lt = new Uint16Array(9);
const vSky = [0, 0, 0, 0], vWarm = [0, 0, 0, 0], vCold = [0, 0, 0, 0], vAo = [0, 0, 0, 0];

/** The light at the four corners of the face that looks into the open cell `ni` on side `d`, and how open each corner is. */
function corners(pb: Uint8Array, pl: Uint16Array, ni: number, d: number): void {
  const uo = UO[d], vo = VO[d];
  // The nine cells that lie against this face and round it.
  for (let b = -1, q = 0; b <= 1; b++) {
    for (let a = -1; a <= 1; a++, q++) {
      const j = ni + a * uo + b * vo;
      op[q] = OPAQUE[pb[j]];
      lt[q] = pl[j];
    }
  }
  for (let k = 0; k < 4; k++) {
    const a = KU[k] * 2 - 1, b = KV[k] * 2 - 1;
    const q1 = 4 + a, q2 = 4 + b * 3, q3 = 4 + a + b * 3;
    const s1 = op[q1], s2 = op[q2];
    let l = lt[4];
    let sky = l & 31, warm = (l >> 5) & 63, cold = l >> 11, cnt = 1;
    if (!s1) {
      l = lt[q1];
      sky += l & 31; warm += (l >> 5) & 63; cold += l >> 11; cnt++;
    }
    if (!s2) {
      l = lt[q2];
      sky += l & 31; warm += (l >> 5) & 63; cold += l >> 11; cnt++;
    }
    let ao: number;
    if (s1 && s2) ao = 0;
    else {
      const s3 = op[q3];
      ao = 3 - s1 - s2 - s3;
      if (!s3) {
        l = lt[q3];
        sky += l & 31; warm += (l >> 5) & 63; cold += l >> 11; cnt++;
      }
    }
    // Full daylight is 31; a lantern, the brightest of the lamps, is 30.
    vSky[k] = (sky * SKY_BYTE) / cnt;
    vWarm[k] = Math.min(255, (warm * LAMP_BYTE) / cnt);
    vCold[k] = Math.min(255, (cold * LAMP_BYTE) / cnt);
    vAo[k] = ao;
  }
}

const FACE: Face = { x: 0, y: 0, z: 0, d: 0, id: 0, i: 0, ni: 0, kind: 0, marked: false, r: 0, g: 0, b: 0, tr: -1, tg: 0, tb: 0, sky: vSky, warm: vWarm, cold: vCold, ao: vAo };

/**
 * Every face of a chunk that shows, one after another, for whoever draws them otherwise than flat (see
 * `relief.ts`). The same faces, colours and light as `meshChunk` makes of the same cells; the face handed over
 * is one and the same thing each time, and is good only until the next.
 */
export function eachFace(pb: Uint8Array, pl: Uint16Array, x0: number, y0: number, z0: number, marks: Uint8Array | null, visit: (f: Face) => void): void {
  const f = FACE;
  for (let y = 0; y < CS; y++) {
    for (let z = 0; z < CS; z++) {
      let i = off(1, y + 1, z + 1);
      let li = (y << 10) | (z << 5);
      for (let x = 0; x < CS; x++, i++, li++) {
        const id = pb[i];
        if (!CUBE[id]) continue;
        const marked = marks !== null && ((marks[li >> 3] >> (li & 7)) & 1) === 1;
        for (let d = 0; d < 6; d++) {
          const ni = i + NO[d];
          if (OPAQUE[pb[ni]]) continue;
          corners(pb, pl, ni, d);
          colour(id, x0 + x, y0 + y, z0 + z, d);
          if (ck === KIND.rock && (lt[4] & 31) >= 28) ck = KIND.crag;
          f.x = x; f.y = y; f.z = z; f.d = d; f.id = id; f.i = i; f.ni = ni;
          f.kind = ck; f.marked = marked;
          f.r = cr > 255 ? 255 : cr; f.g = cg > 255 ? 255 : cg; f.b = cb > 255 ? 255 : cb;
          f.tr = tr; f.tg = tg; f.tb = tb;
          visit(f);
        }
      }
    }
  }
}

/** The colour of one side of a cell, as a face of it would be painted: red, green, blue (0..255) into `out`. */
export function colourOf(id: number, wx: number, wy: number, wz: number, side: number, out: number[]): void {
  colour(id, wx, wy, wz, side);
  out[0] = cr > 255 ? 255 : cr;
  out[1] = cg > 255 ? 255 : cg;
  out[2] = cb > 255 ? 255 : cb;
}

/**
 * The faces of one chunk. `pb` and `pl` are its cells and their light with a rim of one cell all round
 * (PAD cubed, x fastest, then z, then y); (x0, y0, z0) is where the chunk lies in the world.
 * `marks`, if given, has a bit for each cell of the chunk that is marked to be dug.
 */
export function meshChunk(pb: Uint8Array, pl: Uint16Array, x0: number, y0: number, z0: number, marks: Uint8Array | null = null): Faces {
  let n = 0;
  for (let y = 0; y < CS; y++) {
    for (let z = 0; z < CS; z++) {
      let i = off(1, y + 1, z + 1);
      let li = (y << 10) | (z << 5);
      for (let x = 0; x < CS; x++, i++, li++) {
        const id = pb[i];
        if (!CUBE[id]) continue;
        const marked = marks !== null && ((marks[li >> 3] >> (li & 7)) & 1) === 1;
        for (let d = 0; d < 6; d++) {
          const ni = i + NO[d];
          if (OPAQUE[pb[ni]]) continue;
          if ((n + 1) * 16 > sPos.length) grow((n + 1) * 16 * 2);
          corners(pb, pl, ni, d);
          colour(id, x0 + x, y0 + y, z0 + z, d);
          // Rock that stands in the open daylight is weathered: it is drawn without the joints of cut stone.
          if (ck === KIND.rock && (lt[4] & 31) >= 28) ck = KIND.crag;
          // Split the face along the diagonal that keeps a dark corner to itself.
          const b0 = vAo[0] * 60 + vSky[0] + vWarm[0] + vCold[0], b1 = vAo[1] * 60 + vSky[1] + vWarm[1] + vCold[1];
          const b2 = vAo[2] * 60 + vSky[2] + vWarm[2] + vCold[2], b3 = vAo[3] * 60 + vSky[3] + vWarm[3] + vCold[3];
          const turn = b1 + b3 > b0 + b2 ? 1 : 0;
          const bx = x + (NX[d] > 0 ? 1 : 0), by = y + (NY[d] > 0 ? 1 : 0), bz = z + (NZ[d] > 0 ? 1 : 0);
          for (let c = 0; c < 4; c++) {
            const k = (c + turn) & 3;
            const o = (n * 4 + c) * 4;
            const ku = KU[k], kv = KV[k];
            const py = by + ku * UY[d] + kv * VY[d];
            sPos[o] = bx + ku * UX[d] + kv * VX[d];
            sPos[o + 1] = py;
            sPos[o + 2] = bz + ku * UZ[d] + kv * VZ[d];
            sPos[o + 3] = d;
            if (tr >= 0 && py > y) {
              sCol[o] = tr; sCol[o + 1] = tg; sCol[o + 2] = tb;
            } else {
              sCol[o] = cr > 255 ? 255 : cr; sCol[o + 1] = cg > 255 ? 255 : cg; sCol[o + 2] = cb > 255 ? 255 : cb;
            }
            sCol[o + 3] = marked ? ck + 64 : ck;
            sLit[o] = vSky[k];
            sLit[o + 1] = vWarm[k];
            sLit[o + 2] = vCold[k];
            sLit[o + 3] = vAo[k] * 85;
          }
          n++;
        }
      }
    }
  }
  return { pos: sPos.slice(0, n * 16), col: sCol.slice(0, n * 16), lit: sLit.slice(0, n * 16), quads: n };
}
