// The faces of the cells, near to: not flat, but laid with tiles that were modelled in Blender
// (`art/blender/land.py`), their edges pulled in where a cell has an edge of its own - so that rock in the
// weather has cracks between its blocks and corners that have broken away, cut rock shows the pick, and a
// bank of turf is round at its shoulder. With them goes what lies on the ground near to and is no part of
// the world: the fringe of a bank, the sward of a meadow, pebbles on the road, scree under a cliff, the rim
// of a snowfield.
//
// A tile is a panel a metre square, a few triangles. Its edge is always the same eight points: the four
// corners of the face and the middle of each side. Where those eight points go is worked out from the
// cells that meet at each of them, and from nothing else - so every face that shares a point puts it in
// the same place, and there is never a gap between two faces, whichever tiles they are laid with and
// whichever chunks they are in. The rest of a tile follows its edge, the more the nearer it lies to it.
//
// Nothing here stands out of its cell: a tile lies in the face of the cell or behind it. What is set
// against a wall or on a floor is never in the rock.
import * as THREE from 'three';
import { AIR, CAVERN, COAL, CRYSTAL, GOLD, GRASS, IRON, OPAQUE, PATH, RUBBLE, SNOW, SOIL, STONE } from '../sim/blocks';
import { CS } from '../sim/config';
import { hash2, hash3 } from '../sim/rng';
import { partOf } from '../art/models';
import type { PropGeo, Scatter } from '../art/props';
import { KIND, NX, NY, NZ, PAD, UX, UY, UZ, VX, VY, VZ, bedOf, colourOf, eachFace, type Face } from './mesher';

const P2 = PAD * PAD;

// ---- tiles -------------------------------------------------------------------------------------------

/** A tile as it lies one way round: its points (across, up, how far behind the face), their shade, and its triangles. */
export interface Tile {
  n: number;
  a: Float32Array;
  b: Float32Array;
  lift: Float32Array;
  tone: Float32Array;
  /** For each point, how much of the way each of the eight points of the edge goes, it goes with it: near the edge only. */
  w: Float32Array;
  /** The same for what moves a whole face: all of the tile goes with its edge, as a sheet stretched between its sides. */
  ws: Float32Array;
  idx: Uint8Array;
}

/** The tiles there are, by what they are laid on: [which of them][which way round, 0..7]. */
export interface Tiles {
  crag: Tile[][];
  /** Rock in the weather with a bed lying on a bed: the line runs on from one face into the next. */
  ledge: Tile[][];
  cragTop: Tile[][];
  rock: Tile[][];
  floor: Tile[][];
  soil: Tile[][];
  turf: Tile[][];
  path: Tile[][];
  snow: Tile[][];
  calm: Tile[];
}

const lin = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** The grey a tile is painted with where it is neither lightened nor shaded (`TILE_GREY` in land.py). */
const TILE_LIN = lin(0xcc / 255);
/** How far in from an edge a tile still goes with it: half way across. */
const BAND = 0.5;
const phi = (s: number): number => {
  const t = 1 - s / BAND;
  return t > 0 ? t * t : 0;
};

/** How far each of the eight points of the edge takes a point at (a, b) with it. */
function weights(a: number, b: number, out: Float32Array, o: number): void {
  for (let k = 0; k < 8; k++) out[o + k] = 0;
  const h0 = Math.max(0, 1 - 2 * a), h1 = 1 - Math.abs(2 * a - 1), h2 = Math.max(0, 2 * a - 1);
  const k0 = Math.max(0, 1 - 2 * b), k1 = 1 - Math.abs(2 * b - 1), k2 = Math.max(0, 2 * b - 1);
  const pa = phi(a), pa1 = phi(1 - a), pb = phi(b), pb1 = phi(1 - b);
  // The four sides: bottom (points 0, 1, 2), top (6, 5, 4), left (0, 7, 6), right (2, 3, 4) ...
  out[o] += pb * h0; out[o + 1] += pb * h1; out[o + 2] += pb * h2;
  out[o + 6] += pb1 * h0; out[o + 5] += pb1 * h1; out[o + 4] += pb1 * h2;
  out[o] += pa * k0; out[o + 7] += pa * k1; out[o + 6] += pa * k2;
  out[o + 2] += pa1 * k0; out[o + 3] += pa1 * k1; out[o + 4] += pa1 * k2;
  // ... less what the corners would otherwise give twice.
  out[o] -= pa * pb; out[o + 2] -= pa1 * pb; out[o + 6] -= pa * pb1; out[o + 4] -= pa1 * pb1;
}

/** And how far each of them takes it where the whole face goes with its edge. */
function sheet(a: number, b: number, out: Float32Array, o: number): void {
  const h0 = Math.max(0, 1 - 2 * a), h1 = 1 - Math.abs(2 * a - 1), h2 = Math.max(0, 2 * a - 1);
  const k0 = Math.max(0, 1 - 2 * b), k1 = 1 - Math.abs(2 * b - 1), k2 = Math.max(0, 2 * b - 1);
  out[o] = (1 - b) * h0 + (1 - a) * k0 - (1 - a) * (1 - b);
  out[o + 1] = (1 - b) * h1;
  out[o + 2] = (1 - b) * h2 + a * k0 - a * (1 - b);
  out[o + 3] = a * k1;
  out[o + 4] = b * h2 + a * k2 - a * b;
  out[o + 5] = b * h1;
  out[o + 6] = b * h0 + (1 - a) * k2 - (1 - a) * b;
  out[o + 7] = (1 - a) * k1;
}

/** A tile as it was modelled, laid the eight ways it can lie: turned by quarters, and those mirrored. */
function bake(g: THREE.BufferGeometry): Tile[] {
  const pos = g.getAttribute('position').array as Float32Array;
  const col = g.getAttribute('color').array as Float32Array;
  const seen = new Map<string, number>();
  const pa: number[] = [], pb: number[] = [], pl: number[] = [], pt: number[] = [], idx: number[] = [];
  const snap = (v: number): number => (Math.abs(v) < 2e-3 ? 0 : Math.abs(v - 0.5) < 2e-3 ? 0.5 : Math.abs(v - 1) < 2e-3 ? 1 : v);
  for (let i = 0; i < pos.length / 3; i++) {
    let a = snap(pos[i * 3] + 0.5), b = snap(pos[i * 3 + 1] + 0.5);
    a = Math.min(1, Math.max(0, a));
    b = Math.min(1, Math.max(0, b));
    const edge = a === 0 || a === 1 || b === 0 || b === 1;
    const key = `${Math.round(a * 4000)},${Math.round(b * 4000)}`;
    let k = seen.get(key);
    if (k === undefined) {
      k = pa.length;
      seen.set(key, k);
      pa.push(a);
      pb.push(b);
      pl.push(edge ? 0 : Math.min(0, pos[i * 3 + 2]));
      pt.push(col[i * 3] / TILE_LIN);
    }
    idx.push(k);
  }
  const n = pa.length;
  const out: Tile[] = [];
  for (let t = 0; t < 8; t++) {
    const turns = t & 3, mirror = t >= 4;
    const a = new Float32Array(n), b = new Float32Array(n), w = new Float32Array(n * 8), ws = new Float32Array(n * 8);
    for (let i = 0; i < n; i++) {
      let x = mirror ? 1 - pa[i] : pa[i], y = pb[i];
      for (let r = 0; r < turns; r++) [x, y] = [1 - y, x];
      a[i] = x;
      b[i] = y;
      weights(x, y, w, i * 8);
      sheet(x, y, ws, i * 8);
    }
    const ix = new Uint8Array(idx.length);
    for (let k = 0; k < idx.length; k += 3) {
      ix[k] = idx[k];
      ix[k + 1] = idx[mirror ? k + 2 : k + 1];
      ix[k + 2] = idx[mirror ? k + 1 : k + 2];
    }
    out.push({ n, a, b, lift: new Float32Array(pl), tone: new Float32Array(pt), w, ws, idx: ix });
  }
  return out;
}

let tiles: Tiles | null | undefined;

/** The tiles, read once; nothing, where the models were not read (and every face is then drawn flat, as it always was). */
export function tilesLib(): Tiles | null {
  if (tiles !== undefined) return tiles;
  const one = (name: string): Tile[] | null => {
    const g = partOf('land', `tile.${name}`);
    return g ? bake(g) : null;
  };
  const many = (name: string, which: number[]): Tile[][] | null => {
    const out: Tile[][] = [];
    for (const k of which) {
      const t = one(`${name}${k}`);
      if (!t) return null;
      out.push(t);
    }
    return out;
  };
  const calm = one('calm0');
  // Of the rock in the weather, the whole block comes first: it is laid the oftenest, and the split and the shattered are the few.
  const crag = many('crag', [0, 3, 2]), ledge = many('crag', [1, 4]), cragTop = many('cragTop', [0, 1, 2]), rock = many('rock', [0, 1, 2]);
  const floor = many('floor', [0, 1]), soil = many('soil', [0, 1, 2]), turf = many('turf', [0, 1]), path = many('path', [0, 1]), snow = many('snow', [0, 1]);
  tiles = calm && crag && ledge && cragTop && rock && floor && soil && turf && path && snow ? { crag, ledge, cragTop, rock, floor, soil, turf, path, snow, calm } : null;
  return tiles;
}

// ---- how a face lies -----------------------------------------------------------------------------------
// For each side: the corner of the cell a tile is laid from, the way its width runs and the way its height
// runs (width x height points out of the cell; on the four sides of a cell, height is up).

const OX = [1, 0, 0, 0, 0, 1], OY = [0, 0, 1, 0, 0, 0], OZ = [1, 0, 0, 0, 1, 0];
const AX = [0, 0, 0, 1, 1, -1], AY = [0, 0, 0, 0, 0, 0], AZ = [-1, 1, 1, 0, 0, 0];
const BX = [0, 0, 1, 0, 0, 0], BY = [1, 1, 0, 0, 1, 1], BZ = [0, 0, 0, 1, 0, 0];
/** The same place on a face as the mesher counts it (along its own two ways): u = U0 + UA a + UB b, and v likewise. */
const U0: number[] = [], UA: number[] = [], UB: number[] = [], V0: number[] = [], VA: number[] = [], VB: number[] = [];
for (let d = 0; d < 6; d++) {
  const bx = NX[d] > 0 ? 1 : 0, by = NY[d] > 0 ? 1 : 0, bz = NZ[d] > 0 ? 1 : 0;
  const rx = OX[d] - bx, ry = OY[d] - by, rz = OZ[d] - bz;
  U0.push(rx * UX[d] + ry * UY[d] + rz * UZ[d]);
  UA.push(AX[d] * UX[d] + AY[d] * UY[d] + AZ[d] * UZ[d]);
  UB.push(BX[d] * UX[d] + BY[d] * UY[d] + BZ[d] * UZ[d]);
  V0.push(rx * VX[d] + ry * VY[d] + rz * VZ[d]);
  VA.push(AX[d] * VX[d] + AY[d] * VY[d] + AZ[d] * VZ[d]);
  VB.push(BX[d] * VX[d] + BY[d] * VY[d] + BZ[d] * VZ[d]);
}

// ---- where the points of an edge go ----------------------------------------------------------------------

/** What a cell is to the shaping of an edge: open, rock, earth, snow, or something that is left exactly as it is. */
const CLS = new Uint8Array(256);
for (let id = 0; id < 256; id++) if (OPAQUE[id]) CLS[id] = 4;
for (const id of [STONE, COAL, IRON, GOLD, CRYSTAL, RUBBLE, CAVERN]) CLS[id] = 1;
for (const id of [SOIL, GRASS, PATH]) CLS[id] = 2;
CLS[SNOW] = 3;

const L = CS + 1;
const L3 = L * L * L;
// For every corner of a cell in the chunk, and for the middle of every edge of one (along x, y and z): how
// far it is moved, and how dark it is drawn. Worked out when first asked for, and kept while the chunk is done.
const latD = new Float32Array(L3 * 4), latS = new Uint32Array(L3);
const edgD = new Float32Array(L3 * 12), edgS = new Uint32Array(L3 * 3);
// And how far the whole face of a cliff stands back there, along x and along z (see `setback`); and how dark the line
// of a joint is drawn there (0..1), for a joint that runs along x, along y and along z.
const latM = new Float32Array(L3 * 5), edgM = new Float32Array(L3 * 15);
let gen = 0;
let gx0 = 0, gy0 = 0, gz0 = 0;
let gpb: Uint8Array = new Uint8Array(0);

/**
 * How deep the crack is that a point of rock in the weather lies in; nought, where it lies in none. Such rock is
 * not cut into cells: it parts where one bed lies on the next, all along it, and here and there from the top of
 * a bed to its foot. Between those lines it is whole. (sx, sy, sz) is which ways the faces at the point look: a
 * crack shows only where it runs across a face, not where it would lie in it.
 */
function crack(px: number, py: number, pz: number, sx: number, sy: number, sz: number, out: number[]): number {
  const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
  const bed = bedOf(cx, cy, cz);
  let g = 0;
  // Where bed lies on bed: a line along the cliff, whichever way the cliff runs.
  if (sy === 0 && py === cy && bedOf(cx, cy - 1, cz) !== bed) {
    g = 0.04 + 0.04 * hash2(bed, (cx + cz) >> 3, 63);
    out[2] = out[4] = 1;
  }
  // Down through a bed, across x or across z: a line up a cliff, and on across what lies level.
  if (sx === 0 && px === cx && hash2(cx, bed * 37 + Math.floor(pz / 6), 61) < 0.2) {
    g = Math.max(g, 0.03 + 0.045 * hash2(cx, bed, 65));
    out[3] = out[4] = 1;
  }
  if (sz === 0 && pz === cz && hash2(cz, bed * 37 + Math.floor(px / 6), 67) < 0.2) {
    g = Math.max(g, 0.03 + 0.045 * hash2(cz, bed, 69));
    out[2] = out[3] = 1;
  }
  return g;
}

/**
 * For a point at (px, py, pz), by what the cells round it are: how deep the joint is there, how far a corner or
 * edge there has broken away, and how dark the line of a joint is drawn that runs along x, along y, along z.
 */
function amounts(earth: number, snow: number, dug: number, px: number, py: number, pz: number, sx: number, sy: number, sz: number, h1: number, h2: number, out: number[]): void {
  out[2] = out[3] = out[4] = 0;
  if (earth) {
    out[0] = 0;
    out[1] = 0.03 + 0.03 * h2;
  } else if (snow) {
    out[0] = 0;
    out[1] = 0.07 + 0.05 * h2;
  } else if (dug) {
    // Cut rock: the joints of it even, its edges nearly sharp.
    out[0] = 0.02 + 0.012 * h1;
    out[1] = 0.016 + 0.02 * h2;
    out[2] = out[3] = out[4] = 0.36;
  } else {
    // Rock in the weather: whole but for its cracks; its edges gone by a little or by a lot.
    out[0] = crack(px, py, pz, sx, sy, sz, out);
    out[1] = 0.03 + 0.11 * h2 * h2;
  }
}
const am = [0, 0, 0, 0, 0];

/** The most a point is ever moved, each way: what its place is kept in has room for a little more. */
const REACH = 0.3;

/**
 * How far the face of a cliff stands back at a place. Rock in the weather lies in beds, and no bed has worn as
 * its neighbours have: each stands back by its own amount, which changes slowly along it, and within a bed
 * every level a little by its own. So a cliff is ledges and shoulders, and its beds are told apart by their
 * standing as well as by their tone. Only sideways: what is stood on stays where it is.
 */
function setback(px: number, py: number, pz: number): number {
  const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
  const bed = bedOf(cx, cy, cz);
  const s = (px + pz * 0.6) / 6, i = Math.floor(s), f = s - i, a = hash2(i, bed, 83);
  const n = a + (hash2(i + 1, bed, 83) - a) * f * f * (3 - 2 * f);
  const s2 = (px * 0.7 + pz) / 9, i2 = Math.floor(s2), f2 = s2 - i2, a2 = hash2(i2, cy, 87);
  const n2 = a2 + (hash2(i2 + 1, cy, 87) - a2) * f2 * f2 * (3 - 2 * f2);
  return 0.16 * n * n + 0.045 * n2 * n2;
}

function store(arr: Float32Array, back: Float32Array, o: number, amp: number, sx: number, sy: number, sz: number, conv: number): void {
  arr[o] = -amp * sx;
  arr[o + 1] = -amp * sy;
  arr[o + 2] = -amp * sz;
  // An edge that stands out catches the light; a joint is dark along its very line, the darker the deeper.
  arr[o + 3] = 1 + 0.1 * conv;
  const p = (o >> 2) * 5, k = conv > 0 ? 0.35 : 1;
  back[p + 2] = am[2] * k;
  back[p + 3] = am[3] * k;
  back[p + 4] = am[4] * k;
}

/** The corner of cells at (lx, ly, lz), in cells from the chunk's corner: where it goes. Gives its place in `latD`. */
function lattice(lx: number, ly: number, lz: number): number {
  const k = lx + L * (lz + L * ly);
  const o = k * 4;
  if (latS[k] === gen) return o;
  latS[k] = gen;
  const pb = gpb;
  const p = lx + lz * PAD + ly * P2;
  let n = 0, sol = 0, flat = 0, earth = 0, snow = 0, dug = 0;
  for (let j = 0; j < 8; j++) {
    const id = pb[p + (j & 1) + ((j >> 1) & 1) * PAD + (j >> 2) * P2];
    const c = CLS[id];
    if (c) {
      n++;
      sol |= 1 << j;
      if (c === 4) flat = 1;
      else if (c === 2) earth = 1;
      else if (c === 3) snow = 1;
    } else if (id >= 0x80) dug = 1;
  }
  latD[o] = latD[o + 1] = latD[o + 2] = 0;
  latD[o + 3] = 1;
  latM.fill(0, k * 5, k * 5 + 5);
  if (flat || n === 0 || n === 8) return o;
  // Which ways the faces that meet here look: a face looks along +x where a solid cell has an open one beyond it in x.
  let px = 0, mx = 0, py = 0, my = 0, pz = 0, mz = 0;
  for (let j = 0; j < 8; j++) {
    const s = (sol >> j) & 1;
    if (!(j & 1)) {
      const t = (sol >> (j | 1)) & 1;
      if (s && !t) px = 1;
      else if (!s && t) mx = 1;
    }
    if (!(j & 2)) {
      const t = (sol >> (j | 2)) & 1;
      if (s && !t) pz = 1;
      else if (!s && t) mz = 1;
    }
    if (!(j & 4)) {
      const t = (sol >> (j | 4)) & 1;
      if (s && !t) py = 1;
      else if (!s && t) my = 1;
    }
  }
  const sx = px - mx, sy = py - my, sz = pz - mz;
  if (!sx && !sy && !sz) return o;
  const wx = gx0 + lx, wy = gy0 + ly, wz = gz0 + lz;
  amounts(earth, snow, dug, wx, wy, wz, sx, sy, sz, hash3(wx, wy, wz, 51), hash3(wx, wy, wz, 57), am);
  let back = 0;
  if (!earth && !snow && !dug && (sx || sz)) {
    back = setback(wx, wy, wz);
    latM[k * 5] = -back * sx;
    latM[k * 5 + 1] = -back * sz;
  }
  // The fewer of the eight cells are solid, the more this is a corner that stands out.
  const conv = n < 4 ? (4 - n) / 3 : 0;
  store(latD, latM, o, Math.min(am[0] + am[1] * conv, REACH - back), sx, sy, sz, conv);
  return o;
}

/** The middle of the edge that runs from the corner at (lx, ly, lz) one cell along `ax` (0 x, 1 y, 2 z). Gives its place in `edgD`. */
function edge(ax: number, lx: number, ly: number, lz: number): number {
  const k = ax * L3 + lx + L * (lz + L * ly);
  const o = k * 4;
  if (edgS[k] === gen) return o;
  edgS[k] = gen;
  const pb = gpb;
  // The four cells round it: one step on along the edge, and to either side of it the two other ways.
  const s1 = ax === 0 ? PAD : 1, s2 = ax === 1 ? PAD : P2;
  const p = lx + lz * PAD + ly * P2 + (ax === 0 ? 1 : ax === 1 ? P2 : PAD);
  let n = 0, sol = 0, flat = 0, earth = 0, snow = 0, dug = 0;
  for (let j = 0; j < 4; j++) {
    const id = pb[p + (j & 1) * s1 + (j >> 1) * s2];
    const c = CLS[id];
    if (c) {
      n++;
      sol |= 1 << j;
      if (c === 4) flat = 1;
      else if (c === 2) earth = 1;
      else if (c === 3) snow = 1;
    } else if (id >= 0x80) dug = 1;
  }
  edgD[o] = edgD[o + 1] = edgD[o + 2] = 0;
  edgD[o + 3] = 1;
  edgM.fill(0, k * 5, k * 5 + 5);
  if (flat || n === 0 || n === 4) return o;
  let p1 = 0, m1 = 0, p2 = 0, m2 = 0;
  for (let j = 0; j < 4; j++) {
    const s = (sol >> j) & 1;
    if (!(j & 1)) {
      const t = (sol >> (j | 1)) & 1;
      if (s && !t) p1 = 1;
      else if (!s && t) m1 = 1;
    }
    if (!(j & 2)) {
      const t = (sol >> (j | 2)) & 1;
      if (s && !t) p2 = 1;
      else if (!s && t) m2 = 1;
    }
  }
  const a1 = p1 - m1, a2 = p2 - m2;
  if (!a1 && !a2) return o;
  // The first of the two other ways is z for an edge along x, and x otherwise; the second is z for one along y, and y otherwise.
  const sx = ax === 0 ? 0 : a1, sz = ax === 0 ? a1 : ax === 1 ? a2 : 0, sy = ax === 1 ? 0 : a2;
  const wx = 2 * (gx0 + lx) + (ax === 0 ? 1 : 0), wy = 2 * (gy0 + ly) + (ax === 1 ? 1 : 0), wz = 2 * (gz0 + lz) + (ax === 2 ? 1 : 0);
  amounts(earth, snow, dug, wx / 2, wy / 2, wz / 2, sx, sy, sz, hash3(wx, wy, wz, 53), hash3(wx, wy, wz, 59), am);
  let back = 0;
  if (!earth && !snow && !dug && (sx || sz)) {
    back = setback(wx / 2, wy / 2, wz / 2);
    edgM[k * 5] = -back * sx;
    edgM[k * 5 + 1] = -back * sz;
  }
  const conv = n === 1 ? 2 / 3 : 0;
  store(edgD, edgM, o, Math.min(am[0] + am[1] * conv, REACH - back), sx, sy, sz, conv);
  return o;
}

// ---- what comes of a chunk -------------------------------------------------------------------------------

/** A point's place on the flat face is kept in this many parts of a cell; how far it is moved from there, in this many. */
export const REF_SCALE = 512, OFF_SCALE = 400, TONE_SCALE = 64;

export interface Relief {
  /** Per point: its place on the flat face of its cell, from the chunk's corner; and its shade, with how open its joint is. */
  pos: Int16Array;
  /** Per point: how far it is moved from that place, and which side the face is. */
  off: Int8Array;
  /** Per point: colour, and what the face is made of; daylight, warm light, cold light, how open the place is. */
  col: Uint8Array;
  lit: Uint8Array;
  index: Uint16Array | Uint32Array;
  verts: number;
  tris: number;
  /** What lies on the ground, as a chunk's models are kept (see `TerrainView.meshModels`); nothing where there is none. */
  sPos: Float32Array | null;
  sNor: Int8Array | null;
  sCol: Uint8Array | null;
  sLit: Uint8Array | null;
}

let rPos = new Int16Array(1 << 16), rOff = new Int8Array(1 << 16), rCol = new Uint8Array(1 << 16), rLit = new Uint8Array(1 << 16);
let rIdx = new Uint32Array(1 << 16);
let nv = 0, ni = 0;
function growV(need: number): void {
  if (need * 4 <= rPos.length) return;
  let n = rPos.length;
  while (n < need * 4) n *= 2;
  const a = new Int16Array(n), b = new Int8Array(n), c = new Uint8Array(n), d = new Uint8Array(n);
  a.set(rPos); b.set(rOff); c.set(rCol); d.set(rLit);
  rPos = a; rOff = b; rCol = c; rLit = d;
}
function growI(need: number): void {
  if (need <= rIdx.length) return;
  let n = rIdx.length;
  while (n < need) n *= 2;
  const a = new Uint32Array(n);
  a.set(rIdx);
  rIdx = a;
}

let mPos = new Float32Array(1 << 14), mNor = new Int8Array(1 << 14), mCol = new Uint8Array(1 << 14), mLit = new Uint8Array(1 << 14);
let nm = 0;
function growM(verts: number): void {
  if (verts * 4 <= mNor.length) return;
  let n = mNor.length;
  while (n < verts * 4) n *= 2;
  const a = new Float32Array((n / 4) * 3), b = new Int8Array(n), c = new Uint8Array(n), d = new Uint8Array(n);
  a.set(mPos); b.set(mNor); c.set(mCol); d.set(mLit);
  mPos = a; mNor = b; mCol = c; mLit = d;
}

/** The colours what lies on the ground is modelled in (`TURF` and `GREY` in land.py), as a model keeps a colour. */
const REF_TURF = [0x4a, 0x7c, 0x38].map((c) => Math.sqrt(lin(c / 255)));
const REF_GREY = [0x8a, 0x88, 0x84].map((c) => Math.sqrt(lin(c / 255)));
const tint = [1, 1, 1];
const tmp = [0, 0, 0];
/** The four ways round a cell on the level, as a model modelled towards +z is turned to face them: +z, +x, -z, -x. */
const DIR_O = [PAD, 1, -PAD, -1];
const DIR_C = [1, 0, -1, 0], DIR_S = [0, 1, 0, -1];
const DIR_X = [0, 1, 0, -1], DIR_Z = [1, 0, -1, 0];
/** The side of a cell that looks each of those ways. */
const DIR_SIDE = [4, 0, 5, 1];

/**
 * One model laid down: about (ox, oy, oz), turned (c, s), of size k, in the colour `tint` gives it, in the light
 * given. `up` is how far its faces are lit as the ground under them is (grass is lit as the meadow, not blade by blade).
 */
function lay(g: PropGeo, ox: number, oy: number, oz: number, c: number, s: number, k: number, sky: number, warm: number, cold: number, up = 0): void {
  growM(nm + g.n);
  const tr = tint[0], tg = tint[1], tb = tint[2];
  let n = nm;
  for (let v = 0; v < g.n; v++, n++) {
    const px = g.pos[v * 3], pz = g.pos[v * 3 + 2];
    const nx = g.nor[v * 3], nz = g.nor[v * 3 + 2];
    mPos[n * 3] = (px * c + pz * s) * k + ox;
    mPos[n * 3 + 1] = g.pos[v * 3 + 1] * k + oy;
    mPos[n * 3 + 2] = (pz * c - px * s) * k + oz;
    mNor[n * 4] = (nx * c + nz * s) * (1 - up) * 127;
    mNor[n * 4 + 1] = (g.nor[v * 3 + 1] * (1 - up) + up) * 127;
    mNor[n * 4 + 2] = (nz * c - nx * s) * (1 - up) * 127;
    mNor[n * 4 + 3] = g.metal[v] * 127;
    mCol[n * 4] = Math.min(255, g.col[v * 3] * tr * 255);
    mCol[n * 4 + 1] = Math.min(255, g.col[v * 3 + 1] * tg * 255);
    mCol[n * 4 + 2] = Math.min(255, g.col[v * 3 + 2] * tb * 255);
    mCol[n * 4 + 3] = Math.min(255, g.glow[v] * 63.75);
    mLit[n * 4] = sky;
    mLit[n * 4 + 1] = warm;
    mLit[n * 4 + 2] = cold;
    mLit[n * 4 + 3] = 255;
  }
  nm = n;
}

const BD = new Float32Array(32), BM = new Float32Array(16), BJ = new Float32Array(24);
/** Which way the picture painted on a face runs across it and up it (x 0, y 1, z 2), by the side the face is. */
const PAINT_U = [2, 2, 0, 0, 0, 0], PAINT_V = [1, 1, 2, 2, 1, 1];
let gTiles: Tiles;
let gScatter: Scatter | null = null;
let gpl: Uint16Array = new Uint16Array(0);

/** Take up what was worked out for one point of the edge. Tells whether it is moved at all (1), and whether with its whole face (2). */
function copy(src: Float32Array, back: Float32Array, o: number, k: number): number {
  BD[k * 4] = src[o];
  BD[k * 4 + 1] = src[o + 1];
  BD[k * 4 + 2] = src[o + 2];
  BD[k * 4 + 3] = src[o + 3];
  const p = (o >> 2) * 5;
  const mx = back[p], mz = back[p + 1];
  BM[k * 2] = mx;
  BM[k * 2 + 1] = mz;
  BJ[k * 3] = back[p + 2];
  BJ[k * 3 + 1] = back[p + 3];
  BJ[k * 3 + 2] = back[p + 4];
  return (src[o] !== 0 || src[o + 1] !== 0 || src[o + 2] !== 0 ? 1 : 0) | (mx !== 0 || mz !== 0 ? 3 : 0);
}

const axisOf = (x: number, y: number): number => (x !== 0 ? 0 : y !== 0 ? 1 : 2);

function face(f: Face): void {
  const d = f.d, t = gTiles;
  const ax = AX[d], ay = AY[d], az = AZ[d], bx = BX[d], by = BY[d], bz = BZ[d];
  const ox = f.x + OX[d], oy = f.y + OY[d], oz = f.z + OZ[d];
  const wx = gx0 + f.x, wy = gy0 + f.y, wz = gz0 + f.z;
  // Where the eight points of its edge go: the four corners, and the middle of each side.
  let moved = copy(latD, latM, lattice(ox, oy, oz), 0);
  moved |= copy(latD, latM, lattice(ox + ax, oy + ay, oz + az), 2);
  moved |= copy(latD, latM, lattice(ox + ax + bx, oy + ay + by, oz + az + bz), 4);
  moved |= copy(latD, latM, lattice(ox + bx, oy + by, oz + bz), 6);
  const aa = axisOf(ax, ay), ab = axisOf(bx, by);
  const lax = Math.min(0, ax), lay_ = Math.min(0, ay), laz = Math.min(0, az);
  const lbx = Math.min(0, bx), lby = Math.min(0, by), lbz = Math.min(0, bz);
  moved |= copy(edgD, edgM, edge(aa, ox + lax, oy + lay_, oz + laz), 1);
  moved |= copy(edgD, edgM, edge(aa, ox + bx + lax, oy + by + lay_, oz + bz + laz), 5);
  moved |= copy(edgD, edgM, edge(ab, ox + lbx, oy + lby, oz + lbz), 7);
  moved |= copy(edgD, edgM, edge(ab, ox + ax + lbx, oy + ay + lby, oz + az + lbz), 3);
  const slow = (moved & 2) !== 0;

  // Which tile, and which way round.
  const k = f.kind;
  const h = hash3(wx, wy, wz, 71 + d);
  const pick = (h * 4096) | 0;
  const upright = d !== 2 && d !== 3;
  let tile: Tile;
  if (k === KIND.rock || k === KIND.crag || k === KIND.coal || k === KIND.iron || k === KIND.gold || k === KIND.crystal || k === KIND.rubble) {
    // Cut by the dwarfs where the open cell before it was dug; otherwise as the mountain made it.
    const dug = gpb[f.ni] >= 0x80;
    if (upright) {
      if (dug) tile = t.rock[pick % t.rock.length][(pick >> 4) & 4];
      // Here and there a level is a bedding plane, a long way along the cliff: every face of that level carries the line.
      else if (hash2(wy, (wx + wz) >> 5, 77) < 0.12) tile = t.ledge[pick % t.ledge.length][(pick >> 4) & 4];
      // Most of a cliff is whole blocks, and calm; one face in five is shattered, or split, and those lie any way round.
      else tile = t.crag[h < 0.8 ? 0 : h < 0.92 ? 1 : 2][(pick >> 4) & 7];
    } else tile = dug ? t.floor[pick % t.floor.length][(pick >> 4) & 7] : t.cragTop[pick % t.cragTop.length][(pick >> 4) & 7];
  } else if (k === KIND.soil) tile = t.soil[pick % t.soil.length][upright ? (pick >> 4) & 4 : (pick >> 4) & 7];
  else if (k === KIND.grass) tile = moved ? t.turf[pick % t.turf.length][(pick >> 4) & 7] : t.calm[0];
  // The ruts of the road run the way the road does: a tile of it is turned about or mirrored, never set across.
  else if (k === KIND.path) tile = t.path[pick % t.path.length][(pick >> 4) & 6];
  else if (k === KIND.snow) tile = moved || upright ? t.snow[pick % t.snow.length][(pick >> 4) & 7] : t.calm[0];
  else tile = t.calm[0];

  const n = tile.n;
  growV(nv + n);
  growI(ni + tile.idx.length);
  const nx = NX[d], ny = NY[d], nz = NZ[d];
  const u0 = U0[d], ua = UA[d], ub = UB[d], v0 = V0[d], va = VA[d], vb = VB[d];
  const sky = f.sky, warm = f.warm, cold = f.cold, ao = f.ao;
  const kind = f.marked ? k + 64 : k;
  const edged = f.tr >= 0 && upright;
  const tw = tile.w, tws = tile.ws;
  const pu = PAINT_U[d], pv = PAINT_V[d];
  for (let i = 0; i < n; i++) {
    const a = tile.a[i], b = tile.b[i], lift = tile.lift[i];
    // Its place on the flat face; then where the tile and the edge put it.
    const fx = ox + a * ax + b * bx, fy = oy + a * ay + b * by, fz = oz + a * az + b * bz;
    let dx = lift * nx, dy = lift * ny, dz = lift * nz, tone = tile.tone[i], sum = 0, shade = 0, j1 = 0, j2 = 0;
    const wo = i * 8;
    if (slow) {
      for (let j = 0; j < 8; j++) {
        const w = tws[wo + j];
        dx += w * BM[j * 2];
        dz += w * BM[j * 2 + 1];
      }
    }
    for (let j = 0; j < 8; j++) {
      const w = tw[wo + j];
      if (w === 0) continue;
      dx += w * BD[j * 4];
      dy += w * BD[j * 4 + 1];
      dz += w * BD[j * 4 + 2];
      shade += w * BD[j * 4 + 3];
      j1 += w * BJ[j * 3 + pu];
      j2 += w * BJ[j * 3 + pv];
      sum += w;
    }
    tone = tone * (1 - sum) + shade;
    const o = (nv + i) * 4;
    rPos[o] = Math.round(fx * REF_SCALE);
    rPos[o + 1] = Math.round(fy * REF_SCALE);
    rPos[o + 2] = Math.round(fz * REF_SCALE);
    // Its shade, and above that how dark the lines of the joints it lies in are drawn, those that run across the face
    // and those that run up it: three numbers in one.
    rPos[o + 3] = Math.round(Math.min(1.98, Math.max(0, tone)) * TONE_SCALE) + 128 * (Math.round(Math.min(1, Math.max(0, j1)) * 15) + 16 * Math.round(Math.min(1, Math.max(0, j2)) * 15));
    rOff[o] = Math.max(-127, Math.min(127, Math.round(dx * OFF_SCALE)));
    rOff[o + 1] = Math.max(-127, Math.min(127, Math.round(dy * OFF_SCALE)));
    rOff[o + 2] = Math.max(-127, Math.min(127, Math.round(dz * OFF_SCALE)));
    rOff[o + 3] = d;
    if (edged) {
      // The side of a bank of turf, or of snow: its own colour at its foot, the colour of what lies on it at its head.
      rCol[o] = f.r + (f.tr - f.r) * b;
      rCol[o + 1] = f.g + (f.tg - f.g) * b;
      rCol[o + 2] = f.b + (f.tb - f.b) * b;
    } else {
      rCol[o] = f.r;
      rCol[o + 1] = f.g;
      rCol[o + 2] = f.b;
    }
    rCol[o + 3] = kind;
    // Light and shade as the four corners of the face have them, each point by where it lies between them.
    const u = u0 + ua * a + ub * b, v = v0 + va * a + vb * b;
    const w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = u * v, w3 = (1 - u) * v;
    rLit[o] = sky[0] * w0 + sky[1] * w1 + sky[2] * w2 + sky[3] * w3;
    rLit[o + 1] = warm[0] * w0 + warm[1] * w1 + warm[2] * w2 + warm[3] * w3;
    rLit[o + 2] = cold[0] * w0 + cold[1] * w1 + cold[2] * w2 + cold[3] * w3;
    rLit[o + 3] = (ao[0] * w0 + ao[1] * w1 + ao[2] * w2 + ao[3] * w3) * 85;
  }
  const ix = tile.idx;
  for (let i = 0; i < ix.length; i++) rIdx[ni + i] = nv + ix[i];
  nv += n;
  ni += ix.length;

  if (d === 2 && gScatter) strew(f, wx, wy, wz);
}

/** What lies on the top of a cell, and hangs over its edges. */
function strew(f: Face, wx: number, wy: number, wz: number): void {
  const sc = gScatter!, pb = gpb;
  const id = f.id;
  const l = gpl[f.ni];
  const sky = (l & 31) * (255 / 31), warm = Math.min(255, ((l >> 5) & 63) * (255 / 30)), cold = Math.min(255, (l >> 11) * (255 / 30));
  const cx = f.x + 0.5, cy = f.y + 1, cz = f.z + 0.5;
  const turf = id === GRASS, snow = id === SNOW && f.kind === KIND.snow;
  if (turf || snow) {
    // Its edge: wherever the ground beside it lies lower, the turf hangs over, or the snow.
    const ref = turf ? REF_TURF : null;
    tint[0] = ref ? Math.min(1.6, f.r / 255 / ref[0]) : 1;
    tint[1] = ref ? Math.min(1.6, f.g / 255 / ref[1]) : 1;
    tint[2] = ref ? Math.min(1.6, f.b / 255 / ref[2]) : 1;
    let open = 0;
    for (let s = 0; s < 4; s++) if (!OPAQUE[pb[f.i + DIR_O[s]]]) open |= 1 << s;
    if (open) {
      const strips = turf ? sc.fringe : sc.drift, corner = turf ? sc.fringeCorner : sc.driftCorner;
      for (let s = 0; s < 4; s++) {
        if (!((open >> s) & 1)) continue;
        lay(strips[((hash3(wx, wy, wz, 81 + s) * 64) | 0) % strips.length], cx, cy, cz, DIR_C[s], DIR_S[s], 1, sky, warm, cold, 0.7);
        if ((open >> ((s + 1) & 3)) & 1) lay(corner, cx, cy, cz, DIR_C[s], DIR_S[s], 1, sky, warm, cold, 0.7);
      }
    }
  }
  if (pb[f.ni] !== AIR) return;
  const h = hash3(wx, wy, wz, 61);
  if (turf) {
    // The sward: on one cell in three something of the meadow stands up out of it.
    if (h < 0.34) {
      const a = hash3(wx, wy, wz, 63) * Math.PI * 2;
      const g = sc.sward[((hash3(wx, wy, wz, 65) * 97) | 0) % (h < 0.03 ? sc.sward.length : Math.min(3, sc.sward.length))];
      lay(g, cx + (hash3(wx, wy, wz, 67) - 0.5) * 0.5, cy, cz + (hash3(wx, wy, wz, 69) - 0.5) * 0.5, Math.cos(a), Math.sin(a), 0.8 + 0.6 * hash3(wx, wy, wz, 73), sky, warm, cold, 0.7);
    }
  } else if (id === PATH || f.kind === KIND.crag) {
    // Loose stones on the road and on rock in the weather, in the grey of the rock of the place.
    if (h < (id === PATH ? 0.16 : 0.07)) {
      colourOf(STONE, wx, wy, wz, 2, tmp);
      for (let c = 0; c < 3; c++) tint[c] = Math.min(1.6, tmp[c] / 255 / REF_GREY[c]);
      const a = hash3(wx, wy, wz, 63) * Math.PI * 2;
      lay(sc.pebble[((hash3(wx, wy, wz, 65) * 97) | 0) % sc.pebble.length], cx + (hash3(wx, wy, wz, 67) - 0.5) * 0.4, cy, cz + (hash3(wx, wy, wz, 69) - 0.5) * 0.4, Math.cos(a), Math.sin(a), 0.8 + 0.5 * hash3(wx, wy, wz, 73), sky, warm, cold);
    }
  }
  // Under a wall of rock: what has come down from it, lying against its foot.
  if ((turf || id === SOIL || f.kind === KIND.crag) && h > 0.72) {
    const s0 = (hash3(wx, wy, wz, 75) * 4) | 0;
    for (let q = 0; q < 4; q++) {
      const s = (s0 + q) & 3;
      const wall = pb[f.ni + DIR_O[s]];
      if (CLS[wall] !== 1 || wall === CAVERN) continue;
      colourOf(wall, wx + DIR_X[s], wy + 1, wz + DIR_Z[s], DIR_SIDE[(s + 2) & 3], tmp);
      for (let c = 0; c < 3; c++) tint[c] = Math.min(1.6, tmp[c] / 255 / REF_GREY[c]);
      lay(sc.scree[((hash3(wx, wy, wz, 77) * 64) | 0) % sc.scree.length], cx, cy, cz, DIR_C[s], DIR_S[s], 0.8 + 0.4 * hash3(wx, wy, wz, 79), sky, warm, cold);
      break;
    }
  }
}

/**
 * The faces of one chunk, laid with tiles, and what lies on its ground. `pb`, `pl`, the place and `marks`
 * are as for `meshChunk`.
 */
export function meshRelief(pb: Uint8Array, pl: Uint16Array, x0: number, y0: number, z0: number, marks: Uint8Array | null, lib: Tiles, scatter: Scatter | null): Relief {
  gen++;
  if (gen >= 0xfffffff0) {
    latS.fill(0);
    edgS.fill(0);
    gen = 1;
  }
  gpb = pb;
  gpl = pl;
  gx0 = x0;
  gy0 = y0;
  gz0 = z0;
  gTiles = lib;
  gScatter = scatter;
  nv = ni = nm = 0;
  eachFace(pb, pl, x0, y0, z0, marks, face);
  return {
    pos: rPos.slice(0, nv * 4),
    off: rOff.slice(0, nv * 4),
    col: rCol.slice(0, nv * 4),
    lit: rLit.slice(0, nv * 4),
    index: nv > 65535 ? rIdx.slice(0, ni) : Uint16Array.from(rIdx.subarray(0, ni)),
    verts: nv,
    tris: ni / 3,
    sPos: nm ? mPos.slice(0, nm * 3) : null,
    sNor: nm ? mNor.slice(0, nm * 4) : null,
    sCol: nm ? mCol.slice(0, nm * 4) : null,
    sLit: nm ? mLit.slice(0, nm * 4) : null,
  };
}
