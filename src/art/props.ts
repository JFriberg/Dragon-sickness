// What stands in a cell and is not a cube of rock: ladders, lights, pillars, stairs, the gate's doors - and
// the bigger things the dwarfs build: the workbench, the furnace, the fence of a stockpile. Each is
// modelled once, about the middle of the floor it stands on, and turned to face each way.
import * as THREE from 'three';
import { Convex, ball, boulder, box, cone, cyl, dress, ico, jitter, merge, mirrorX, model, rnd, taper, topTint, torus, type Geo, type Skin } from './kit';
import { DRESSED, DRESSED_TONES, FINE_STONE } from './stone';
import { armsLib } from './arms';
import { made, partOf } from './models';

export const C = {
  wood: 0x7d5c3d,
  woodDark: 0x5a4029,
  woodPale: 0x9a7650,
  iron: 0x3c4048,
  ironDark: 0x25282e,
  // Dressed stone: the one colour of everything the dwarfs build of it - blocks, stairs, pillars.
  stone: DRESSED,
  stoneDark: 0x4a4948,
  stoneWarm: 0x5c5650,
  flame: 0xff7a1a,
  flameCore: 0xffd66e,
  glass: 0xffc45e,
  ember: 0xff5a14,
  rune: 0x4ff0e0,
  coal: 0x15161a,
  ore: 0x8a4a2c,
  bar: 0x6f7682,
  gold: 0xf6b21a,
};

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);
const wood = { c: C.wood, vary: 0.1 };
const woodD = { c: C.woodDark, vary: 0.1 };
const iron = { c: C.iron, metal: 0.8, rough: 0.5, vary: 0.05 };
const stone = { c: C.stone, vary: 0.05 };
const stoneD = { c: C.stoneDark, vary: 0.09 };
const rough = { c: DRESSED, vary: 0.1 };
const X90 = Math.PI / 2;
const flameSkin = { c: C.flame, glow: 2.3 };
const coreSkin = { c: C.flameCore, glow: 3.2 };

/** A model as plain numbers, ready to be copied into a chunk's picture. */
export interface PropGeo {
  n: number;
  pos: Float32Array;
  nor: Float32Array;
  /** Colour, with the square root taken, so that it packs into a byte without banding. */
  col: Float32Array;
  metal: Float32Array;
  glow: Float32Array;
}

export function flatten(g: Geo): PropGeo {
  const pos = g.getAttribute('position').array as Float32Array;
  const nor = g.getAttribute('normal').array as Float32Array;
  const colour = g.getAttribute('color').array as Float32Array;
  const surf = g.getAttribute('surf').array as Float32Array;
  const n = pos.length / 3;
  const col = new Float32Array(n * 3), metal = new Float32Array(n), glow = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) col[i * 3 + k] = Math.sqrt(Math.max(0, Math.min(1, colour[i * 3 + k])));
    metal[i] = surf[i * 3 + 1];
    glow[i] = surf[i * 3 + 2];
  }
  return { n, pos: new Float32Array(pos), nor: new Float32Array(nor), col, metal, glow };
}

/** How much lighter the stone of the furnace is than rock, colour by colour, as the light counts it. */
const PALE = ((): number[] => {
  const a = new THREE.Color(FINE_STONE), b = new THREE.Color(DRESSED);
  return [a.r / b.r, a.g / b.g, a.b / b.b];
})();

/** The same model built of the stone of the furnace: every colour of it as much lighter as that stone is than rock. */
export function pale(g: PropGeo): PropGeo {
  const col = new Float32Array(g.col.length);
  for (let i = 0; i < col.length; i++) col[i] = Math.min(1, g.col[i] * Math.sqrt(PALE[i % 3]));
  return { n: g.n, pos: g.pos, nor: g.nor, col, metal: g.metal, glow: g.glow };
}

/** And the same for a model that is drawn on its own. */
export function paleGeo(g: Geo): Geo {
  const out = g.clone();
  const c = out.getAttribute('color');
  for (let i = 0; i < c.count; i++) c.setXYZ(i, Math.min(1, c.getX(i) * PALE[0]), Math.min(1, c.getY(i) * PALE[1]), Math.min(1, c.getZ(i) * PALE[2]));
  return out;
}

/** The four ways a thing can face: as modelled, and turned by quarter turns about the upright. */
function turns(make: () => Geo): PropGeo[] {
  const out: PropGeo[] = [];
  for (let r = 0; r < 4; r++) out.push(flatten(make().rotateY((r * Math.PI) / 2)));
  return out;
}

// ---- climbing ----------------------------------------------------------------------------------------

/**
 * A part of this family as it was made in Blender (`art/blender/fittings.py`), or as it is built here. A copy of
 * it: what is done to a model after this - turning it, moving it - is done to the model itself.
 */
const fit = (name: string, g: Geo): Geo => made('fittings', name, g).clone();

/** A ladder against the wall on the -z side of its cell. */
function ladder(): Geo {
  const parts: Geo[] = [];
  for (const x of [-0.23, 0.23]) parts.push(at(box(0.07, 1.0, 0.06, wood), x, 0.5, -0.42));
  for (const y of [0.17, 0.5, 0.83]) parts.push(at(box(0.52, 0.05, 0.05, woodD), 0, y, -0.42));
  return fit('ladder', model(parts, false));
}

// ---- light -------------------------------------------------------------------------------------------

function flame(x: number, y: number, z: number, s = 1): Geo[] {
  return [at(cone(0.085 * s, 0.26 * s, 6, flameSkin), x, y + 0.13 * s, z), at(cone(0.045 * s, 0.15 * s, 5, coreSkin), x, y + 0.085 * s, z)];
}

/** A torch in a bracket on the wall at -z. */
function torchWall(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(box(0.14, 0.2, 0.04, iron), 0, 0.5, -0.48));
  parts.push(at(box(0.05, 0.05, 0.16, iron), 0, 0.5, -0.4));
  const stick = cyl(0.035, 0.03, 0.46, 6, woodD);
  stick.rotateX(0.42);
  parts.push(at(stick, 0, 0.62, -0.27));
  parts.push(at(cyl(0.055, 0.045, 0.09, 6, { c: lit ? 0x2a1c12 : 0x16110d }), 0, 0.82, -0.18));
  if (lit) parts.push(...flame(0, 0.85, -0.17));
  return fit(lit ? 'torchWall' : 'torchWallOut', model(parts, false));
}

/** A torch on a stand, where there is no wall to hang it on. */
function torchFloor(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(cyl(0.16, 0.2, 0.05, 8, iron), 0, 0.025, 0));
  parts.push(at(cyl(0.03, 0.03, 0.8, 6, iron), 0, 0.42, 0));
  parts.push(at(cyl(0.085, 0.045, 0.1, 8, iron), 0, 0.85, 0));
  parts.push(at(cyl(0.05, 0.05, 0.08, 6, { c: lit ? 0x2a1c12 : 0x16110d }), 0, 0.9, 0));
  if (lit) parts.push(...flame(0, 0.92, 0, 1.1));
  return fit(lit ? 'torchFloor' : 'torchFloorOut', model(parts, false));
}

function lanternBody(y: number, lit: boolean): Geo[] {
  const parts: Geo[] = [];
  parts.push(at(box(0.2, 0.03, 0.2, iron), 0, y, 0));
  parts.push(at(box(0.2, 0.03, 0.2, iron), 0, y + 0.27, 0));
  for (const [x, z] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) parts.push(at(box(0.025, 0.26, 0.025, iron), x, y + 0.135, z));
  parts.push(at(box(0.15, 0.22, 0.15, lit ? { c: C.glass, glow: 2.6 } : { c: 0x3a3428, rough: 0.3 }), 0, y + 0.135, 0));
  parts.push(at(cone(0.13, 0.08, 4, iron).rotateY(Math.PI / 4), 0, y + 0.325, 0));
  return parts;
}

/** A lantern on a chain from the roof. */
function lanternHang(lit: boolean): Geo {
  return fit(lit ? 'lanternHang' : 'lanternHangOut', model([at(cyl(0.012, 0.012, 0.36, 4, iron), 0, 0.82, 0), ...lanternBody(0.3, lit)], false));
}

/** A lantern on an arm from the wall at -z. */
function lanternWall(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(box(0.12, 0.22, 0.04, iron), 0, 0.78, -0.48));
  parts.push(at(box(0.035, 0.035, 0.36, iron), 0, 0.84, -0.3));
  parts.push(at(cyl(0.012, 0.012, 0.12, 4, iron), 0, 0.77, -0.14));
  for (const g of lanternBody(0.36, lit)) parts.push(g.translate(0, 0, -0.14));
  return fit(lit ? 'lanternWall' : 'lanternWallOut', model(parts, false));
}

/** A lantern on a post. */
function lanternPost(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(cyl(0.14, 0.18, 0.05, 8, iron), 0, 0.025, 0));
  parts.push(at(cyl(0.03, 0.03, 0.56, 6, iron), 0, 0.3, 0));
  parts.push(...lanternBody(0.58, lit));
  return fit(lit ? 'lanternPost' : 'lanternPostOut', model(parts, false));
}

function campFire(): Geo {
  const parts: Geo[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    parts.push(at(ico(0.12 + (i % 3) * 0.02, 0, { c: i % 2 ? 0x77736b : 0x8a857b, vary: 0.12 }), Math.cos(a) * 0.4, 0.07, Math.sin(a) * 0.4));
  }
  for (let i = 0; i < 4; i++) {
    const log = cyl(0.055, 0.06, 0.62, 6, { c: i % 2 ? 0x3d2a1b : 0x2b1d13, vary: 0.1 });
    log.rotateZ(1.1).rotateY((i / 4) * Math.PI * 2 + 0.4);
    parts.push(at(log, 0, 0.17, 0));
  }
  parts.push(at(cyl(0.3, 0.32, 0.05, 9, { c: 0xff6a18, glow: 1.6 }), 0, 0.04, 0));
  parts.push(...flame(0, 0.1, 0, 2.4), ...flame(0.12, 0.08, 0.08, 1.5), ...flame(-0.11, 0.08, -0.06, 1.7), ...flame(0.02, 0.08, -0.14, 1.3));
  return fit('fire', model(parts, false));
}

// ---- masonry -----------------------------------------------------------------------------------------

/** One level of a pillar: `foot` and `head` say whether it stands on the floor and whether it meets the roof. */
function pillar(foot: boolean, head: boolean): Geo {
  const parts: Geo[] = [];
  const y0 = foot ? 0.22 : 0, y1 = head ? 0.74 : 1;
  parts.push(at(cyl(0.3, 0.3, y1 - y0, 8, stone), 0, (y0 + y1) / 2, 0));
  if (foot) {
    parts.push(at(box(0.94, 0.12, 0.94, stone), 0, 0.06, 0));
    parts.push(at(cyl(0.34, 0.42, 0.1, 8, stone), 0, 0.17, 0));
  }
  if (head) {
    parts.push(at(cyl(0.44, 0.31, 0.14, 8, stone), 0, 0.81, 0));
    parts.push(at(box(0.96, 0.12, 0.96, stone), 0, 0.94, 0));
    // A band of old writing under the capital, that never quite goes dark.
    parts.push(at(cyl(0.308, 0.308, 0.035, 8, { c: C.rune, glow: 0.7 }, true), 0, 0.68, 0));
  } else if (!foot) {
    parts.push(at(cyl(0.315, 0.315, 0.05, 8, stone, true), 0, 0.5, 0));
  }
  return fit(`pillar${foot ? 1 : 0}${head ? 1 : 0}`, model(parts, false));
}

/**
 * A quarter of one level of a great pillar, two cells by two: the quarter whose cell lies towards -x and
 * -z of the pillar's middle, so that the middle is this cell's +x, +z corner.
 */
function pillarBig(foot: boolean, head: boolean): Geo {
  const parts: Geo[] = [];
  const arc = (r0: number, r1: number, ya: number, yb: number, skin: Skin = stone): Geo =>
    at(dress(new THREE.CylinderGeometry(r1, r0, yb - ya, 5, 1, false, Math.PI, X90), { smooth: true, ...skin }), 0.5, (ya + yb) / 2, 0.5);
  const y0 = foot ? 0.34 : 0, y1 = head ? 0.62 : 1;
  parts.push(arc(0.74, 0.74, y0, y1));
  // Flutes: shallow ribs up the shaft.
  for (let i = 0; i < 3; i++) {
    const a = Math.PI + (i + 0.5) * (X90 / 3);
    parts.push(at(box(0.09, y1 - y0, 0.09, stone).rotateY(a), 0.5 + Math.sin(a) * 0.74, (y0 + y1) / 2, 0.5 + Math.cos(a) * 0.74));
  }
  if (foot) {
    parts.push(at(box(1, 0.16, 1, stone), 0, 0.08, 0));
    parts.push(arc(0.92, 0.8, 0.16, 0.34));
  }
  if (head) {
    parts.push(arc(0.76, 0.94, 0.62, 0.82));
    parts.push(at(box(1, 0.18, 1, stone), 0, 0.91, 0));
    // A band of the old script under the capital: it glows, but only just.
    parts.push(arc(0.748, 0.748, 0.53, 0.56, { c: 0x5fb8b0, glow: 0.22 }));
  } else if (!foot) {
    parts.push(arc(0.77, 0.77, 0.47, 0.53));
  }
  return fit(`pillarBig${foot ? 1 : 0}${head ? 1 : 0}`, model(parts, false));
}

// ---- of rock as it was dug ----------------------------------------------------------------------------
// What is built of rock is built of it rough: pieces fitted together as they came out of the mountain,
// their edges knocked off and no two alike. The same pieces of stone - rock burnt pale in the furnace -
// are dressed smooth: those are the models above.

/** The greys of rock as it comes out of the mountain. */
const RAW = [0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b, 0x57595c];
export const rawSkin = (i: number): Skin => ({ c: RAW[((i % RAW.length) + RAW.length) % RAW.length], vary: 0.09 });

/** How far a solid reaches a given way. */
function reach(c: Convex, nx: number, ny: number, nz: number): number {
  let m = -Infinity;
  for (const f of c.faces) for (const q of f) m = Math.max(m, nx * q[0] + ny * q[1] + nz * q[2]);
  return m;
}

/** Take an edge or a corner off a stone: a cut made the given way, so much in from where the stone ends that way. */
function knock(c: Convex, nx: number, ny: number, nz: number, deep: number): void {
  const l = Math.hypot(nx, ny, nz) || 1;
  c.cut(nx / l, ny / l, nz / l, reach(c, nx / l, ny / l, nz / l) - deep);
}

/** One level of a pillar of rock: rough drums one on another, a broad stone under the lowest and over the highest. */
function pillarRaw(foot: boolean, head: boolean): Geo {
  const parts: Geo[] = [];
  const r = rnd(73 + (foot ? 1 : 0) + (head ? 2 : 0));
  const y0 = foot ? 0.2 : 0, y1 = head ? 0.8 : 1;
  const n = y1 - y0 > 0.7 ? 3 : 2;
  // The joints between the drums are not quite evenly spaced.
  const ys = [y0];
  for (let k = 1; k < n; k++) ys.push(y0 + ((y1 - y0) * k) / n + (r() - 0.5) * 0.05);
  ys.push(y1);
  for (let k = 0; k < n; k++) {
    const h = ys[k + 1] - ys[k];
    const rad = 0.305 + r() * 0.02;
    const c = Convex.box(0.8, h, 0.8);
    const sides = 7 + (k & 1), turn = r() * 6;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + turn;
      c.cut(Math.cos(a), 0, Math.sin(a), rad * (0.94 + r() * 0.09));
    }
    // Its edges knocked off above and below, so that every joint shows as a groove.
    for (let s = 0; s < sides; s++) {
      const a = ((s + 0.5) / sides) * Math.PI * 2 + turn;
      for (const up of [1, -1]) knock(c, Math.cos(a), up * (0.8 + r() * 0.6), Math.sin(a), 0.012 + r() * 0.022);
    }
    c.move((r() - 0.5) * 0.014, ys[k] + h / 2, (r() - 0.5) * 0.014);
    parts.push(c.geo(rawSkin(k + (foot ? 2 : 0) + (head ? 1 : 0))));
  }
  // A broad rough stone to stand on, and one to carry the roof.
  const slab = (y: number, up: number, seed: number): Geo => {
    const q = rnd(seed);
    const c = Convex.box(0.93, 0.2, 0.93);
    for (let s = 0; s < 4; s++) {
      const a = Math.PI / 4 + (s * Math.PI) / 2 + (q() - 0.5) * 0.5;
      knock(c, Math.cos(a), 0, Math.sin(a), 0.07 + q() * 0.07);
    }
    for (let s = 0; s < 6; s++) {
      const a = q() * Math.PI * 2;
      knock(c, Math.cos(a), up * (0.7 + q() * 0.5), Math.sin(a), 0.03 + q() * 0.035);
    }
    c.move(0, y, 0);
    return c.geo(rawSkin(seed));
  };
  if (foot) parts.push(slab(0.1, 1, 5));
  if (head) parts.push(slab(0.9, -1, 8));
  return fit(`pillarRaw${foot ? 1 : 0}${head ? 1 : 0}`, model(parts, { dist: 0.12, strength: 0.55, ground: foot ? 0 : null }));
}

/**
 * A quarter of one level of a great pillar of rock: three courses of rough stones round its middle, the
 * joints of one course over the middles of the stones beneath. As with the dressed one, the pillar's
 * middle is this cell's +x, +z corner.
 */
function pillarBigRaw(foot: boolean, head: boolean): Geo {
  const parts: Geo[] = [];
  const r = rnd(211 + (foot ? 1 : 0) + (head ? 2 : 0));
  // About the pillar's own middle, with x = cos and z = sin, this quarter runs from a half turn to three quarters.
  const A0 = Math.PI, A1 = Math.PI * 1.5, E = Math.PI / 8;
  /** One stone of a course. A side of it that lies on the edge of the quarter is left whole: it goes on in the next. */
  const stoneOf = (a0: number, a1: number, ya: number, yb: number, rad: number, tone: number, up: number): Geo => {
    const h = yb - ya;
    const c = Convex.box(2.4, h, 2.4);
    c.cut(Math.sin(a0), 0, -Math.cos(a0), 0);
    c.cut(-Math.sin(a1), 0, Math.cos(a1), 0);
    // Its face: flats, two to the eighth of a turn.
    const flats = Math.max(1, Math.round((a1 - a0) / E));
    for (let f = 0; f < flats; f++) {
      const a = a0 + ((f + 0.5) / flats) * (a1 - a0);
      c.cut(Math.cos(a), 0, Math.sin(a), rad * Math.cos((a1 - a0) / flats / 2));
    }
    // The edges of the face knocked off: above and below, and down its two sides where another stone lies against it.
    for (let f = 0; f < flats; f++) {
      const a = a0 + ((f + 0.5) / flats) * (a1 - a0);
      if (up >= 0) knock(c, Math.cos(a), 0.9 + r() * 0.5, Math.sin(a), 0.014 + r() * 0.024);
      if (up <= 0) knock(c, Math.cos(a), -(0.9 + r() * 0.5), Math.sin(a), 0.014 + r() * 0.024);
    }
    if (a0 > A0 + 1e-6) knock(c, Math.cos(a0 - 0.75), 0, Math.sin(a0 - 0.75), 0.012 + r() * 0.02);
    if (a1 < A1 - 1e-6) knock(c, Math.cos(a1 + 0.75), 0, Math.sin(a1 + 0.75), 0.012 + r() * 0.02);
    c.move(0.5, ya + h / 2, 0.5);
    return c.geo({ c: tone, vary: 0.09 });
  };
  /** A course: `bond` 0 has its joints on the eighths of a turn, 1 between them. */
  const course = (ya: number, yb: number, bond: number, rad: number, k: number, up = 0): void => {
    // A stone cut in two by the edge of the quarter is the same in both halves: one radius, one grey.
    const ends = RAW[(k + 2) % RAW.length];
    if (bond) {
      parts.push(stoneOf(A0, A0 + E, ya, yb, rad, ends, up));
      parts.push(stoneOf(A0 + E, A1 - E, ya, yb, rad * (0.975 + r() * 0.035), RAW[(k + 4) % RAW.length], up));
      parts.push(stoneOf(A1 - E, A1, ya, yb, rad, ends, up));
    } else {
      parts.push(stoneOf(A0, A0 + 2 * E, ya, yb, rad * (0.975 + r() * 0.035), RAW[k % RAW.length], up));
      parts.push(stoneOf(A0 + 2 * E, A1, ya, yb, rad * (0.975 + r() * 0.035), RAW[(k + 3) % RAW.length], up));
    }
  };
  // The lowest course of a pillar that stands on the floor is of bigger stones, and so is the one that carries the roof.
  if (foot) course(0, 0.32, 1, 0.9, 1, 1);
  else course(0, 0.34, 1, 0.75, 1);
  course(foot ? 0.32 : 0.34, head ? 0.7 : 0.67, 0, 0.75, 2);
  if (head) course(0.7, 1, 1, 0.92, 3, -1);
  else course(0.67, 1, 1, 0.75, 0);
  return fit(`pillarBigRaw${foot ? 1 : 0}${head ? 1 : 0}`, model(parts, { dist: 0.14, strength: 0.55, ground: foot ? 0 : null }));
}

/** A flight of rock that climbs towards +x: each step two or three rough stones, their joints not in line. */
function stairsRaw(): Geo {
  const parts: Geo[] = [];
  const r = rnd(97);
  for (let i = 0; i < 4; i++) {
    const h = (i + 1) * 0.25;
    const cuts = i % 2 ? [-0.5, -0.1 + r() * 0.12, 0.5] : [-0.5, -0.25 + r() * 0.08, 0.14 + r() * 0.12, 0.5];
    for (let s = 0; s + 1 < cuts.length; s++) {
      const len = cuts[s + 1] - cuts[s];
      const c = Convex.box(0.25, h, len);
      // No tread lies quite level, nor quite as high as the next stone's.
      c.cut((r() - 0.5) * 0.12, 1, (r() - 0.5) * 0.12, h / 2 - r() * 0.012);
      // The nose of the tread is worn and chipped, more at one end than the other; and where two stones
      // meet, the edge of each is off, on the tread and down the riser.
      knock(c, -1, 0.6 + r() * 0.8, (r() - 0.5) * 0.7, 0.02 + r() * 0.025);
      knock(c, -0.9, 0.8, r() < 0.5 ? 0.8 : -0.8, 0.03 + r() * 0.03);
      if (s > 0) {
        knock(c, -0.2, 1, -1.1, 0.012 + r() * 0.012);
        knock(c, -1, 0, -1, 0.012 + r() * 0.012);
      }
      if (s + 2 < cuts.length) {
        knock(c, -0.2, 1, 1.1, 0.012 + r() * 0.012);
        knock(c, -1, 0, 1, 0.012 + r() * 0.012);
      }
      c.move(-0.375 + i * 0.25, h / 2, (cuts[s] + cuts[s + 1]) / 2);
      parts.push(c.geo(rawSkin(i * 3 + s)));
    }
  }
  return fit('stairsRaw', model(parts, { dist: 0.2, strength: 0.6, ground: null }));
}

/** A flight that climbs towards +x. */
function stairs(): Geo {
  const parts: Geo[] = [];
  for (let i = 0; i < 4; i++) parts.push(at(box(0.25, (i + 1) * 0.25, 1, stone), -0.375 + i * 0.25, (i + 1) * 0.125, 0));
  return fit('stairs', model(parts, false));
}

/**
 * A battlement: a sill as high as a dwarf's chest over the whole of its cell, and a tooth on the middle of
 * it as high as the dwarf. A row of them is a wall with gaps in it, whichever way it runs.
 */
function crenel(): Geo {
  const parts: Geo[] = [at(box(1, 0.46, 1, stone), 0, 0.23, 0), at(box(0.62, 0.42, 0.62, stone), 0, 0.67, 0), at(box(0.68, 0.12, 0.68, stone), 0, 0.94, 0)];
  return fit('crenel', model(parts, false));
}

/** The same of rock as it was dug: rough blocks laid dry, and one great stone stood on end. */
function crenelRaw(): Geo {
  const parts: Geo[] = [];
  const r = rnd(211);
  for (const [x0, x1, z0, z1] of [[-0.5, -0.02, -0.5, 0.04], [-0.02, 0.5, -0.5, -0.06], [-0.5, 0.08, 0.04, 0.5], [0.08, 0.5, -0.06, 0.5]]) {
    const c = Convex.box(x1 - x0, 0.46, z1 - z0);
    for (const [nx, nz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) knock(c, nx, 0.4 + r() * 0.8, nz, 0.02 + r() * 0.03);
    c.move((x0 + x1) / 2, 0.23, (z0 + z1) / 2);
    parts.push(c.geo(rawSkin(parts.length)));
  }
  const tooth = Convex.box(0.64, 0.56, 0.64);
  for (let s = 0; s < 4; s++) knock(tooth, Math.cos(0.8 + s * 1.57), 0, Math.sin(0.8 + s * 1.57), 0.05 + r() * 0.04);
  for (let s = 0; s < 5; s++) knock(tooth, Math.cos(s * 1.3), 0.8 + r(), Math.sin(s * 1.3), 0.04 + r() * 0.05);
  tooth.move(0, 0.71, 0);
  parts.push(tooth.geo(rawSkin(1)));
  return fit('crenelRaw', model(parts, { dist: 0.16, strength: 0.6, ground: null }));
}

// ---- works: what the dwarfs build that is bigger than a cell -------------------------------------------
// Each stands about the middle of its floor, with its front towards +z.

/** Iron bars over an opening that looks towards +z: so wide, so high, with its middle at (x, y, z). */
export function grate(x: number, y: number, z: number, w: number, h: number, bars: number): Geo[] {
  const out: Geo[] = [];
  for (let i = 0; i < bars; i++) out.push(at(box(0.035, h, 0.035, iron), x - w / 2 + ((i + 0.5) * w) / bars, y, z));
  out.push(at(box(w + 0.06, 0.045, 0.045, iron), x, y, z));
  return out;
}

/**
 * What stands before the mouth of a furnace two cells wide: the slab its work is run out on, and a bin to
 * either side of that - coal in the left as one faces it, what it burns in the right. The bins lean
 * against whatever stands behind them at z = 0.41, to 0.94 high. (What lies in them is `forgeGoods`.)
 */
export function hearthFront(dark: Skin): Geo[] {
  const parts: Geo[] = [];
  // The slab: a block of stone before the mouth, with a plate of iron let into its top.
  parts.push(at(box(0.74, 0.25, 0.52, dark, 0.02), 0, 0.345, 0.7));
  parts.push(at(box(0.66, 0.03, 0.44, { c: C.ironDark, metal: 0.7, rough: 0.6, vary: 0.06 }), 0, 0.482, 0.7));
  for (const sx of [-1, 1]) parts.push(at(box(0.03, 0.03, 0.46, iron), sx * 0.345, 0.5, 0.7));
  // The bins: two cheeks of stone that slope down from the stack, a low kerb in front bound with iron.
  const cheek = (x: number, w: number): Geo => {
    // From 0.94 high against the stack to 0.44 at the kerb.
    const c = Convex.box(w, 0.72, 0.57);
    const l = Math.hypot(0.57, 0.5);
    c.cut(0, 0.57 / l, 0.5 / l, (0.57 * 0.36 + 0.5 * -0.285) / l);
    c.move(x, 0.58, 0.695);
    return c.geo(dark);
  };
  for (const sx of [-1, 1]) {
    parts.push(cheek(sx * 0.935, 0.07), cheek(sx * 0.43, 0.06));
    parts.push(at(box(0.5, 0.2, 0.06, dark, 0.012), sx * 0.68, 0.32, 0.95));
    parts.push(at(box(0.52, 0.03, 0.075, iron), sx * 0.68, 0.435, 0.95));
  }
  return parts;
}

/**
 * How a furnace's fire stands: cold - banked, its coals black; at work - its coals red, flames over them
 * and everything the fire heats aglow; or lit and waiting, for something to burn or for its keeper - its
 * coals red, and nothing more. (The numbers are those of the models: `forge0`, `forge1`, `forge2`.)
 */
export type Fire = 0 | 1 | 2;
export const COLD: Fire = 0, WORKING: Fire = 1, WAITING: Fire = 2;

/** The fire of a furnace, by how it stands: the bed of it, its heart, and iron that it has heated. */
export const fires = (state: Fire): { fire: Skin; core: Skin; hot: Skin } => ({
  fire: state === WORKING ? { c: C.ember, glow: 2.1 } : state === WAITING ? { c: 0xc8300c, glow: 1.2 } : { c: 0x1b1512, vary: 0.2 },
  core: state === WORKING ? { c: C.flameCore, glow: 2.9 } : state === WAITING ? { c: 0xa01c08, glow: 0.95 } : { c: 0x241a14, vary: 0.2 },
  hot: state === WORKING ? { c: 0xff8a2a, glow: 1.3 } : { c: 0x1b1512 },
});

/**
 * The furnace: two cells by two, and four high. A stack of stone that draws in as it rises, bound in
 * iron, standing back on its floor to leave room before it: the barred mouth of the fire in the middle,
 * under it the slab the bars of iron are run out on, and to either side a bin against the stack - coal
 * in the left as one faces it, ore (or rock) in the right. Vents in its sides glow when it burns.
 */
function forge(state: Fire): Geo {
  const parts: Geo[] = [];
  const dark = { c: 0x77726a, vary: 0.1 };
  const body = { c: 0x8f897e, vary: 0.11 };
  const { fire, core, hot } = fires(state);
  // The middle of the stack lies back from the middle of the floor.
  const ZC = -0.27;
  // The floor of it: one slab under everything.
  parts.push(at(box(1.98, 0.22, 1.98, dark, 0.02), 0, 0.11, 0));
  // The stack: courses of stone, each a little less than the one under it.
  const courses: [number, number, number, number][] = [[1.9, 1.36, 0.22, 0.7], [1.78, 1.28, 0.92, 0.58], [1.62, 1.18, 1.5, 0.52], [1.44, 1.08, 2.02, 0.46], [1.26, 0.98, 2.48, 0.42], [1.08, 0.88, 2.9, 0.38]];
  for (const [w, d, y, h] of courses) parts.push(at(box(w, h, d, body, 0.014), 0, y + h / 2, ZC));
  // Buttresses at the two corners behind, that lean in.
  for (const sx of [-1, 1]) parts.push(at(taper(box(0.32, 1.9, 0.32, dark), 0.55), sx * 0.82, 1.17, -0.82));
  // Iron bands.
  for (const [w, d, y] of [[1.66, 1.22, 1.5], [1.3, 1.02, 2.48]]) parts.push(at(box(w, 0.07, d, iron), 0, y, ZC));
  // The crown: a collar of stone with a band of the old writing under it, and the throat of the flue within.
  parts.push(at(box(0.98, 0.36, 0.8, body), 0, 3.44, ZC));
  parts.push(at(box(1.0, 0.035, 0.82, { c: C.rune, glow: 0.7 }), 0, 3.3, ZC));
  parts.push(at(box(1.14, 0.14, 0.96, dark), 0, 3.69, ZC));
  parts.push(at(box(0.86, 0.2, 0.7, body), 0, 3.86, ZC));
  parts.push(at(box(0.56, 0.03, 0.42, hot), 0, 3.965, ZC));

  // The mouth: a surround of darker stone, the fire behind its bars, an iron lintel over it.
  parts.push(at(box(0.8, 0.98, 0.14, dark, 0.012), 0, 0.99, 0.45));
  parts.push(at(box(0.58, 0.56, 0.05, fire), 0, 0.98, 0.535));
  parts.push(at(box(0.38, 0.28, 0.06, core), 0, 0.86, 0.54));
  parts.push(...grate(0, 0.98, 0.575, 0.58, 0.56, 5));
  parts.push(at(box(0.9, 0.09, 0.2, iron), 0, 1.5, 0.47));
  // Under it the tap, and a spout of iron that the metal runs down, on to the slab.
  parts.push(at(box(0.2, 0.1, 0.05, hot), 0, 0.6, 0.535));
  parts.push(at(box(0.14, 0.04, 0.2, iron).rotateX(0.3), 0, 0.555, 0.62));
  parts.push(at(box(0.06, 0.012, 0.2, hot).rotateX(0.3), 0, 0.582, 0.625));
  parts.push(...hearthFront(dark));

  // Vents in the sides and the back; and smaller ones higher up, on every side. Each is made looking
  // towards +z so far out, turned to its side, and slid along to the middle of the stack.
  const vent = (turn: number, far: number, slide: number, y: number, w: number, h: number, skin: Skin, bars: number): void => {
    const set = (g: Geo): Geo => g.rotateY(turn).translate(0, 0, slide);
    parts.push(set(at(box(w, h, 0.06, skin), 0, y, far - 0.015)));
    for (const g of grate(0, y, far + 0.025, w, h, bars)) parts.push(set(g));
  };
  vent(Math.PI / 2, 0.89, ZC, 1.24, 0.5, 0.36, fire, 4);
  vent(-Math.PI / 2, 0.89, ZC, 1.24, 0.5, 0.36, fire, 4);
  vent(Math.PI, 0.91, 0, 1.24, 0.5, 0.36, fire, 4);
  vent(Math.PI / 2, 0.72, ZC, 2.3, 0.3, 0.2, hot, 3);
  vent(-Math.PI / 2, 0.72, ZC, 2.3, 0.3, 0.2, hot, 3);
  vent(Math.PI, 0.81, 0, 2.3, 0.3, 0.2, hot, 3);
  vent(0, 0.27, 0, 2.3, 0.3, 0.2, hot, 3);
  return made('works', `forge${state}`, () => model(parts, { dist: 0.5, strength: 0.75, ground: 0 }));
}

/**
 * What lies in a bin of the furnace, as much as there is of it (1 a little, 3 full): a heap against the
 * stack that slopes down to the kerb. Modelled in the right-hand bin; `left` turns it over into the other.
 */
export function binFill(level: number, left: boolean, base: number, lump: (i: number) => Geo): Geo {
  const back = [0.42, 0.6, 0.8][level - 1], front = [0.29, 0.35, 0.44][level - 1];
  const x0 = 0.465, x1 = 0.895, z0 = 0.412, z1 = 0.915;
  const parts: Geo[] = [];
  // The body of the heap, so that nothing is seen through it; and lumps over its face.
  const c = Convex.box(x1 - x0, 1, z1 - z0);
  c.move((x0 + x1) / 2, 0.72, (z0 + z1) / 2);
  const dz = z1 - z0, dy = back - front, l = Math.hypot(dz, dy);
  c.cut(0, dz / l, dy / l, (dz * (back - 0.035) + dy * z0) / l);
  parts.push(c.geo({ c: base, vary: 0.12 }));
  const q = rnd(level * 13 + (left ? 5 : 0));
  const rows = 2 + level;
  let i = 0;
  for (let a = 0; a < rows; a++) {
    for (let b = 0; b < 3; b++, i++) {
      const t = (a + 0.5) / rows, u = (b + 0.5) / 3;
      const g = lump(i).rotateY(q() * 6).rotateX(q() * 3);
      parts.push(at(g, x0 + 0.07 + u * (x1 - x0 - 0.14) + (q() - 0.5) * 0.05, back + (front - back) * t - 0.02 + q() * 0.02, z0 + 0.06 + t * (dz - 0.12) + (q() - 0.5) * 0.04));
    }
  }
  const g = model(parts, { dist: 0.14, strength: 0.55, ground: null });
  return left ? mirrorX(g) : g;
}

/** What is in and on a furnace, to be drawn over it: by how much there is, least first. */
function forgeGoods(): { coal: Geo[]; ore: Geo[]; rock: Geo[]; bars: Geo[]; blocks: Geo[] } {
  const r = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;
  const coal = [1, 2, 3].map((lv) => made('works', `binCoal${lv}`, () => binFill(lv, true, 0x0e0f12, (i) => ico(0.062 + r(i, 5) * 0.03, 0, i % 5 === 0 ? { c: 0x2c2e36, metal: 0.6, rough: 0.25 } : { c: i % 2 ? 0x15161a : 0x0c0d10, vary: 0.2, rough: 0.5 }))));
  const ore = [1, 2, 3].map((lv) =>
    made('works', `binOre${lv}`, () => binFill(lv, false, 0x5e3320, (i) => {
      const g = boulder(0.15 + r(i, 5) * 0.05, 0.11 + r(i, 6) * 0.04, 0.13 + r(i, 7) * 0.05, 4, i + 3, { c: i % 3 === 0 ? 0x6a6660 : i % 3 === 1 ? 0x93502e : 0x7a4228, vary: 0.16 });
      return i % 4 === 0 ? topTint(g, 0x9aa0aa, 0.5, 2) : g;
    })),
  );
  const rock = [1, 2, 3].map((lv) => made('works', `binRock${lv}`, () => binFill(lv, false, 0x4a4948, (i) => boulder(0.16 + r(i, 5) * 0.05, 0.12 + r(i, 6) * 0.04, 0.14 + r(i, 7) * 0.05, 5, i + 31, rawSkin(i)))));
  // Bars of iron on the slab: side by side, then a second row over the gaps, then one on top.
  const barAt: [number, number][] = [[0.7, 0], [0.57, 0], [0.83, 0], [0.635, 1], [0.765, 1], [0.7, 2]];
  const barsOf = (n: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) {
      const g = taper(box(0.5, 0.07, 0.112, { c: i % 2 ? 0x7a828e : 0x6a717c, metal: 0.85, rough: 0.38 }, 0.008), 0.9, 0.72);
      parts.push(at(g.rotateY((r(i, 3) - 0.5) * 0.12), (r(i, 4) - 0.5) * 0.05, 0.535 + barAt[i][1] * 0.07, barAt[i][0]));
    }
    return model(parts, { dist: 0.12, strength: 0.5, ground: 0.497 });
  };
  // Blocks of stone, pale, set down in rows.
  const blockAt: [number, number, number][] = [[-0.2, 0, 0.6], [0.02, 0, 0.61], [0.23, 0, 0.6], [-0.19, 0, 0.82], [0.03, 0, 0.81], [0.24, 0, 0.82], [-0.09, 1, 0.61], [0.13, 1, 0.6], [-0.08, 1, 0.81]];
  const blocksOf = (n: number, k: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) {
      const g = box(0.2, 0.15, 0.2, { c: DRESSED_TONES[i % 3], vary: 0.1 }, 0.014);
      parts.push(at(g.rotateY((r(i, 3) - 0.5) * 0.2), blockAt[i][0], 0.572 + blockAt[i][1] * 0.152, blockAt[i][2]));
    }
    return paleGeo(made('works', `blocks${k}`, () => model(parts, { dist: 0.12, strength: 0.5, ground: 0.497 })));
  };
  return { coal, ore, rock, bars: [1, 2, 3, 5, 6].map((n, k) => made('works', `bars${k}`, () => barsOf(n))), blocks: [1, 2, 4, 6, 9].map((n, k) => blocksOf(n, k)) };
}

/**
 * The workbench: two cells wide, one deep, two high. An oak top on stone trestles, with what is made at
 * it lying about: a ladder half pegged together, torches, the frame of a lantern in the vice.
 */
function bench(): Geo {
  const parts: Geo[] = [];
  const oak = { c: 0x8a6642, vary: 0.1 };
  const oakD = { c: 0x5c4129, vary: 0.1 };
  const steel = { c: C.bar, metal: 0.85, rough: 0.4 };
  // Trestles of stone, the top, and a rail to rest a foot on.
  for (const x of [-0.72, 0.72]) parts.push(at(box(0.3, 0.66, 0.74, rough), x, 0.33, 0.04));
  parts.push(at(box(1.94, 0.13, 0.88, oak, 0.015), 0, 0.725, 0.02));
  parts.push(at(box(1.2, 0.08, 0.09, oakD), 0, 0.22, 0.2));
  // The rack behind: two posts, a beam, and a shelf.
  for (const x of [-0.9, 0.9]) parts.push(at(box(0.1, 1.9, 0.1, oakD), x, 0.95, -0.4));
  parts.push(at(box(1.92, 0.1, 0.12, oakD), 0, 1.86, -0.4));
  parts.push(at(box(1.72, 0.05, 0.26, oak), 0, 1.36, -0.34));
  for (const x of [-0.8, 0.8]) parts.push(at(box(0.05, 0.3, 0.05, oakD).rotateX(0.7), x, 1.24, -0.3));
  // Hung from the beam: two lanterns, finished, and a pair of tongs.
  for (const x of [-0.5, 0.12]) {
    parts.push(at(cyl(0.01, 0.01, 0.2, 4, iron), x, 1.71, -0.38));
    for (const g of lanternBody(1.28, false)) parts.push(g.translate(x, 0, -0.38));
    parts.push(at(box(0.11, 0.17, 0.11, { c: C.glass, glow: 1.1 }), x, 1.415, -0.38));
  }
  parts.push(at(box(0.02, 0.4, 0.02, iron).rotateZ(0.06), 0.56, 1.6, -0.4));
  parts.push(at(box(0.02, 0.4, 0.02, iron).rotateZ(-0.06), 0.6, 1.6, -0.4));
  // On the shelf: torch heads in a row, and a coil of wick.
  for (let i = 0; i < 4; i++) parts.push(at(cyl(0.05, 0.04, 0.1, 6, { c: 0x2a1c12, vary: 0.2 }), 0.3 + i * 0.13, 1.435, -0.33));
  parts.push(at(torus(0.07, 0.022, 8, 5, { c: 0xc8b890, vary: 0.1 }), -0.74, 1.4, -0.33));
  // On the bench: an anvil, a vice with the frame of a lantern in it, a hammer, bars of iron.
  parts.push(at(box(0.3, 0.1, 0.16, iron), -0.62, 0.84, 0.02));
  parts.push(at(box(0.16, 0.08, 0.1, iron), -0.62, 0.92, 0.02));
  parts.push(at(box(0.4, 0.07, 0.15, steel, 0.01), -0.6, 0.995, 0.02));
  parts.push(at(cone(0.06, 0.2, 6, steel).rotateZ(X90), -0.88, 0.995, 0.02));
  parts.push(at(box(0.05, 0.3, 0.05, oak).rotateZ(1.2).rotateY(0.5), -0.28, 0.815, 0.26));
  parts.push(at(box(0.13, 0.08, 0.08, iron).rotateY(0.5), -0.16, 0.84, 0.19));
  parts.push(at(box(0.22, 0.16, 0.2, iron), 0.1, 0.87, 0.3));
  parts.push(at(box(0.05, 0.05, 0.3, steel), 0.1, 0.9, 0.42));
  for (const [x, z] of [[-0.06, -0.06], [0.06, -0.06], [-0.06, 0.06], [0.06, 0.06]]) parts.push(at(box(0.02, 0.24, 0.02, iron), 0.1 + x, 1.07, 0.3 + z));
  for (let i = 0; i < 3; i++) parts.push(at(taper(box(0.26, 0.06, 0.09, steel), 0.82), 0.12 + (i % 2) * 0.04, 0.82 + i * 0.062, -0.12));
  // A ladder half made, lying along the front; and torches standing in a tub at the end.
  for (const z of [0.2, 0.42]) parts.push(at(box(0.9, 0.05, 0.05, { c: C.wood, vary: 0.1 }), 0.48, 0.82, z - 0.3 + 0.36));
  for (let i = 0; i < 3; i++) parts.push(at(box(0.045, 0.045, 0.27, { c: C.woodDark, vary: 0.1 }), 0.2 + i * 0.26, 0.82, 0.37));
  parts.push(at(cyl(0.15, 0.13, 0.26, 8, oakD, true), 0.82, 0.92, -0.14));
  parts.push(at(torus(0.152, 0.012, 8, 4, iron), 0.82, 0.98, -0.14));
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7;
    const st = cyl(0.022, 0.022, 0.5, 5, { c: C.woodDark, vary: 0.1 });
    st.rotateZ(Math.cos(a) * 0.16).rotateX(Math.sin(a) * 0.16);
    parts.push(at(st, 0.82 + Math.cos(a) * 0.05, 1.08, -0.14 + Math.sin(a) * 0.05));
    parts.push(at(cyl(0.04, 0.035, 0.09, 6, { c: 0x2a1c12, vary: 0.2 }), 0.82 + Math.cos(a) * 0.085, 1.34, -0.14 + Math.sin(a) * 0.085));
  }
  return fit('bench', model(parts, { dist: 0.3, strength: 0.7, ground: 0 }));
}

/**
 * The fence of a stockpile, four cells by four: two courses of field stone laid dry, a post at each
 * corner, and a gap in the front of it with a post either side.
 */
function yardFence(): Geo {
  const parts: Geo[] = [];
  const R = 1.86;
  let seed = 11;
  const course = (x0: number, x1: number, zc: number, turn: boolean): void => {
    for (let layer = 0; layer < 2; layer++) {
      let x = x0 + (layer ? 0.12 : 0);
      while (x < x1 - 0.12) {
        const len = Math.min(x1 - x, 0.34 + ((seed * 7) % 5) * 0.045);
        const h = 0.2 + ((seed * 3) % 4) * 0.02;
        const g = boulder(len + 0.03, h, 0.26, 4, seed++, { c: DRESSED, vary: 0.11 });
        g.translate(x + len / 2, 0.11 + layer * 0.205, zc);
        if (turn) g.rotateY(X90);
        parts.push(g);
        x += len;
      }
    }
  };
  // The back and the two sides, whole; the front in two parts.
  course(-R, R, -R, false);
  course(-R, R, -R, true);
  course(-R, R, R, true);
  course(-R, -0.62, R, false);
  course(0.62, R, R, false);
  for (const [x, z] of [[-R, -R], [R, -R], [-R, R], [R, R], [-0.62, R], [0.62, R]]) {
    parts.push(at(box(0.32, 0.72, 0.32, rough), x, 0.36, z));
    parts.push(at(taper(box(0.38, 0.1, 0.38, stone), 0.7), x, 0.77, z));
  }
  return made('valley', 'yard', () => model(parts, { dist: 0.3, strength: 0.6, ground: 0 }));
}

/**
 * A trader's stall: a table two cells wide on trestles, as high as a tall man's hip, under the frame of an
 * awning. Its front, where the custom stands, is towards +z. The trader stands behind its -x half, with the
 * scales and the coin; what it deals in is laid out on the other, before the barrow it came in - rock,
 * coal or iron that it takes, or the wood it sells (`ware` 0 to 3) - and is cut into the board that hangs
 * over it.
 */
/** What the valley folk bring is cut to their own size: a barrow is this much of the one first drawn, and a stall as much lower. */
export const FOLK_GEAR = 0.735;

/**
 * A stall brought down to those who keep it. What stands on the floor stays as it is; what lies on the
 * table comes down with the table; the trestles, the posts and the awning over them are made as much lower.
 */
function lowered(parts: Geo[]): Geo[] {
  const drop = 1.03 * (1 - FOLK_GEAR);
  for (const g of parts) {
    g.computeBoundingBox();
    const b = g.boundingBox!;
    const mid = (b.min.y + b.max.y) / 2, h = b.max.y - b.min.y;
    if (mid >= 1.9 || h > 0.8) g.scale(1, FOLK_GEAR, 1);
    else if (mid >= 0.65) g.translate(0, -drop, 0);
  }
  return parts;
}

function stallTable(ware: number): Geo {
  const parts: Geo[] = [];
  const pale = { c: C.woodPale, vary: 0.1 };
  // The boards of the top, and a batten under them at either end.
  for (let i = 0; i < 4; i++) parts.push(at(box(1.9, 0.06, 0.196, i % 2 ? pale : { c: 0x8f6c48, vary: 0.1 }), 0, 1.03, -0.3 + i * 0.2));
  for (const x of [-0.84, 0.84]) parts.push(at(box(0.07, 0.05, 0.74, woodD), x, 0.975, 0));
  // Three trestles.
  for (const x of [-0.8, 0, 0.8]) {
    for (const k of [-1, 1]) parts.push(at(box(0.07, 1.04, 0.07, woodD).rotateX(k * 0.25), x, 0.5, k * 0.15));
    parts.push(at(box(0.055, 0.06, 0.46, woodD), x, 0.36, 0));
  }
  parts.push(at(box(1.66, 0.05, 0.05, woodD), 0, 0.62, 0));
  // The frame of the awning: four posts, the two behind the taller, and a rail from post to post.
  const post = { c: 0x6a4c30, vary: 0.1 };
  for (const x of [-0.94, 0.94]) {
    parts.push(at(box(0.065, 2.86, 0.065, post), x, 1.43, -0.43));
    parts.push(at(box(0.065, 2.5, 0.065, post), x, 1.25, 0.43));
    parts.push(at(box(0.05, 0.05, 0.94, post).rotateX(0.395), x, 2.655, 0));
  }
  parts.push(at(box(1.96, 0.05, 0.05, post), 0, 2.83, -0.43));
  parts.push(at(box(1.96, 0.05, 0.05, post), 0, 2.47, 0.43));
  // A cloth over the trader's end of the table, hanging down the front, with a border to it.
  const red = { c: 0x7a2c26, vary: 0.06 };
  parts.push(at(box(0.9, 0.02, 0.83, red), -0.47, 1.07, 0));
  parts.push(at(box(0.9, 0.36, 0.02, red), -0.47, 0.9, 0.424));
  parts.push(at(box(0.9, 0.05, 0.024, { c: 0xc9a24a, vary: 0.06 }), -0.47, 0.775, 0.425));
  // On it: a chest of coin, its lid back, and a pair of scales.
  parts.push(at(box(0.3, 0.17, 0.2, wood, 0.015), -0.66, 1.165, -0.1));
  parts.push(at(box(0.31, 0.03, 0.2, iron).rotateX(-1.1), -0.66, 1.3, -0.215));
  for (let i = 0; i < 7; i++) {
    parts.push(at(cyl(0.036, 0.036, 0.014, 7, { c: C.gold, metal: 0.9, rough: 0.3, glow: 0.14 }), -0.75 + (i % 4) * 0.06, 1.256 + (i % 2) * 0.012, -0.13 + Math.floor(i / 4) * 0.07));
  }
  parts.push(at(cyl(0.05, 0.065, 0.03, 7, iron), -0.3, 1.095, 0.08));
  parts.push(at(cyl(0.013, 0.013, 0.42, 5, iron), -0.3, 1.3, 0.08));
  parts.push(at(box(0.4, 0.016, 0.016, iron), -0.3, 1.5, 0.08));
  for (const k of [-1, 1]) {
    parts.push(at(box(0.008, 0.16, 0.008, iron), -0.3 + k * 0.19, 1.42, 0.08));
    parts.push(at(cyl(0.075, 0.05, 0.025, 8, { c: C.bar, metal: 0.8, rough: 0.4 }), -0.3 + k * 0.19, 1.335, 0.08));
  }
  const rr = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;
  const coalSkin = (i: number): Skin => (i % 5 === 0 ? { c: 0x2c2e36, metal: 0.6, rough: 0.25 } : { c: i % 2 ? 0x15161a : 0x0c0d10, vary: 0.2, rough: 0.5 });
  const barSkin = (i: number): Skin => ({ c: i % 2 ? 0x7a828e : 0x6a717c, metal: 0.85, rough: 0.38 });
  // The crate under the table, and a sack beside it.
  for (const k of [-1, 1]) {
    parts.push(at(box(0.5, 0.36, 0.035, wood), 0.42, 0.19, k * 0.2));
    parts.push(at(box(0.035, 0.36, 0.38, wood), 0.42 + k * 0.235, 0.19, 0));
  }
  parts.push(at(box(0.5, 0.03, 0.42, woodD), 0.42, 0.02, 0));
  parts.push(at(ball(0.2, { c: 0x9a8a66, vary: 0.1 }, 7, 5).scale(1, 1.15, 0.9), -0.4, 0.22, -0.05));
  parts.push(at(cyl(0.05, 0.09, 0.1, 6, { c: 0x9a8a66, vary: 0.1 }), -0.4, 0.47, -0.05));
  // The board on two cords from the front rail.
  parts.push(at(box(0.36, 0.26, 0.03, pale), 0.47, 2.22, 0.43));
  for (const k of [-1, 1]) parts.push(at(box(0.012, 0.12, 0.012, { c: 0xc8b890 }), 0.47 + k * 0.14, 2.4, 0.43));
  if (ware === 3) {
    // What it sells is wood: a pile of logs, and sawn boards beside it.
    const logAt: [number, number][] = [[-0.16, 0], [0, 0], [0.16, 0], [-0.08, 1], [0.08, 1], [0, 2]];
    logAt.forEach(([z, row], i) => {
      const log = cyl(0.078, 0.078, 0.62, 7, { c: i % 2 ? 0x7a5a3a : 0x6a4c30, vary: 0.1 }).rotateZ(X90);
      parts.push(at(log, 0.58, 1.14 + row * 0.136, z - 0.02));
      for (const e of [-1, 1]) parts.push(at(cyl(0.064, 0.064, 0.006, 7, { c: 0xa5855f, vary: 0.1 }).rotateZ(X90), 0.58 + e * 0.312, 1.14 + row * 0.136, z - 0.02));
    });
    for (let i = 0; i < 6; i++) parts.push(at(box(0.15, 0.045, 0.6, { c: i % 2 ? 0xa98658 : 0x97764c, vary: 0.1 }), 0.1 + (i % 2) * 0.012, 1.083 + i * 0.046, 0.0));
    for (let i = 0; i < 3; i++) parts.push(at(cyl(0.07, 0.07, 0.44, 6, { c: 0x6a4c30, vary: 0.1 }).rotateZ(0.3 - i * 0.3), 0.32 + i * 0.1, 0.36, -0.06 + i * 0.06));
    // A tree, cut into the board.
    parts.push(at(cone(0.085, 0.15, 3, { c: 0x3e5a36, vary: 0.06 }).scale(1, 1, 0.12), 0.47, 2.25, 0.447));
    parts.push(at(box(0.03, 0.07, 0.012, woodD), 0.47, 2.15, 0.447));
  } else if (ware === 0) {
    // It takes rock: what it has had of the dwarfs today lies in a heap on the boards, and in the crate.
    const lay: [number, number, number, number][] = [[0.3, 0, -0.14, 1.0], [0.62, 0, -0.1, 1.15], [0.44, 0, 0.16, 0.95], [0.74, 0, 0.17, 0.85], [0.16, 0, 0.12, 0.7], [0.46, 0.17, 0.0, 0.9], [0.62, 0.16, 0.06, 0.7]];
    lay.forEach(([x, y, z, s], i) => parts.push(at(boulder(0.26 * s, 0.19 * s, 0.23 * s, 5, i + 31, rawSkin(i)).rotateY(i * 1.3), x, 1.06 + 0.095 * s + y, z)));
    for (let i = 0; i < 4; i++) parts.push(at(boulder(0.2, 0.15, 0.18, 5, i + 41, rawSkin(i + 2)).rotateY(i * 2.1), 0.3 + (i % 2) * 0.22, 0.36 + (i > 1 ? 0.07 : 0), -0.08 + (i > 1 ? 0.14 : 0)));
    // A block of rock, cut into the board.
    parts.push(at(boulder(0.2, 0.15, 0.03, 5, 9, { c: 0x77736b, vary: 0.1 }), 0.47, 2.215, 0.447));
  } else if (ware === 1) {
    // It takes coal: a shallow tray of it on the boards, heaped, and more in the crate.
    parts.push(at(box(0.74, 0.03, 0.56, woodD), 0.47, 1.075, 0));
    for (const k of [-1, 1]) {
      parts.push(at(box(0.74, 0.09, 0.03, wood), 0.47, 1.12, k * 0.28));
      parts.push(at(box(0.03, 0.09, 0.56, wood), 0.47 + k * 0.37, 1.12, 0));
    }
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4, d = Math.sqrt(rr(i, 3)) * 0.3;
      const x = 0.47 + Math.cos(a) * d * 1.05, z = Math.sin(a) * d * 0.8;
      parts.push(at(ico(0.062 + rr(i, 5) * 0.036, 0, coalSkin(i)), x, 1.13 + (0.3 - d) * 0.42 * (0.6 + rr(i, 7) * 0.5), z));
    }
    for (let i = 0; i < 8; i++) parts.push(at(ico(0.07 + rr(i, 9) * 0.03, 0, coalSkin(i + 3)), 0.26 + (i % 4) * 0.105, 0.37 + (i > 3 ? 0.06 : 0), -0.1 + ((i * 3) % 4) * 0.07));
    // A black lump, cut into the board.
    parts.push(at(ico(0.1, 0, { c: 0x17181c, vary: 0.1, rough: 0.5 }).scale(1, 0.9, 0.16), 0.47, 2.215, 0.447));
  } else {
    // It takes iron: the bars are stacked crosswise on the boards, and there are more in the crate.
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 3 - (row > 1 ? 1 : 0); i++) {
        const bar = taper(box(0.5, 0.07, 0.112, barSkin(i + row), 0.008), 0.9, 0.72);
        if (row % 2) bar.rotateY(X90);
        const o = (i - (row > 1 ? 0.5 : 1)) * 0.15;
        parts.push(at(bar, 0.47 + (row % 2 ? o : 0), 1.095 + row * 0.072, row % 2 ? 0 : o));
      }
    }
    for (let i = 0; i < 3; i++) parts.push(at(taper(box(0.42, 0.07, 0.11, barSkin(i), 0.008), 0.9, 0.72).rotateZ(0.5), 0.3 + i * 0.12, 0.33, -0.08 + i * 0.07));
    // A bar, cut into the board.
    parts.push(at(taper(box(0.24, 0.085, 0.03, { c: 0x6a717c, metal: 0.85, rough: 0.38 }, 0.006), 0.8, 1), 0.47, 2.21, 0.447));
  }
  return made('valley', `table${ware}`, () => model(lowered(parts), { dist: 0.3, strength: 0.6, ground: 0 }));
}

/** The cloth of the awning over a stall: striped, with a scalloped edge to the front. It takes the colour of whoever keeps the stall. */
function stallAwning(): Geo {
  const parts: Geo[] = [];
  const a = { c: 0xf4f4f4, vary: 0.04, rough: 0.95 }, b = { c: 0xa6a6a6, vary: 0.04, rough: 0.95 };
  for (let i = 0; i < 6; i++) {
    const x = -0.85 + i * 0.34;
    parts.push(at(box(0.34, 0.022, 1.2, i % 2 ? b : a).rotateX(0.359), x, 2.672, 0.06));
    // The edge of it hangs down at the front, each stripe to a point.
    const flap = cone(0.2, 0.2, 4, i % 2 ? b : a).rotateY(Math.PI / 4).rotateX(Math.PI).scale(0.85, 1, 0.07);
    parts.push(at(flap, x, 2.362, 0.622));
  }
  return made('valley', 'awning', () => model(lowered(parts), { dist: 0.3, strength: 0.45, ground: null }));
}

/** A piece laid down: rolled about z, pitched about x and turned about y, about its own middle, and set in its place. */
const lay = (g: Geo, x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0): Geo => {
  if (roll) g.rotateZ(roll);
  if (pitch) g.rotateX(pitch);
  if (yaw) g.rotateY(yaw);
  return g.translate(x, y, z);
};
// Wood where it has only just split: paler than any face of it that has seen the weather.
const splitWood = { c: 0xbf9c6c, vary: 0.07 };
/** A timber lying on the floor, `len` long, broken off at one end (`end` 1) or at both (2): the break is pale and ragged. */
function snapped(len: number, thick: number, s: Skin, end = 1): Geo {
  const parts: Geo[] = [box(len, thick, thick, s)];
  for (let e = 0; e < end; e++) {
    const k = e === 0 ? 1 : -1;
    parts.push(cone(thick * 0.62, thick * 2.2, 4, splitWood).rotateZ(-k * X90).scale(1, 0.75, 0.6).translate(k * (len / 2 + thick * 0.7), thick * 0.1, thick * 0.12));
    parts.push(cone(thick * 0.4, thick * 1.5, 3, splitWood).rotateZ(-k * X90).translate(k * (len / 2 + thick * 0.4), -thick * 0.16, -thick * 0.2));
  }
  return merge(parts);
}

/**
 * A stall after those who rob have been at it, in the frame of the stall as it stood: its top broken
 * across the middle, its trestles kicked from under it, the posts of its awning snapped off short, and
 * what it sold all over the floor. Nothing of it stands higher than a dwarf's knee, but for the stumps
 * at its corners.
 */
function stallWreck(): Geo {
  const parts: Geo[] = [];
  const pale = { c: C.woodPale, vary: 0.1 };
  const brown = { c: 0x8f6c48, vary: 0.1 };
  const post = { c: 0x6a4c30, vary: 0.1 };
  // The top, broken across the middle: each half lies down at the break, its far end up on what is left
  // of a trestle - and no longer in line with the other.
  for (const k of [-1, 1]) {
    const half: Geo[] = [];
    for (let i = 0; i < 4; i++) {
      const len = 0.7 + ((i * 3 + (k > 0 ? 1 : 2)) % 4) * 0.075;
      half.push(box(len, 0.06, 0.192, i % 2 ? pale : brown).translate(len / 2, 0, -0.3 + i * 0.2));
      // Where it broke: a long pale splinter, and a short one under it.
      half.push(cone(0.085, 0.22, 4, splitWood).rotateZ(-X90).scale(1, 0.34, 1).translate(len + 0.085, 0.004, -0.3 + i * 0.2 + 0.02));
      half.push(cone(0.05, 0.13, 3, splitWood).rotateZ(-X90).scale(1, 0.5, 1).translate(len + 0.05, -0.012, -0.3 + i * 0.2 - 0.05));
    }
    // The batten that still holds the boards of it together.
    half.push(box(0.07, 0.05, 0.74, woodD).translate(0.11, -0.055, 0));
    const g = merge(half);
    g.rotateZ(-0.36);
    g.rotateY(k > 0 ? Math.PI - 0.16 : 0.11);
    parts.push(at(g, k * 0.95, 0.375, k > 0 ? 0.06 : -0.03));
    // Under its far end: the legs of the trestle, broken and lying across each other.
    parts.push(lay(snapped(0.52, 0.07, woodD), k * 0.8, 0.045, 0.1, 1.25 * k, 0, 0));
    parts.push(lay(snapped(0.5, 0.07, woodD), k * 0.83, 0.115, -0.08, -0.7 * k, 0, 0.08));
    parts.push(lay(snapped(0.44, 0.07, woodD), k * 0.74, 0.185, 0.04, 2.2 * k, 0, -0.1));
    parts.push(lay(box(0.055, 0.06, 0.46, woodD), k * 0.9, 0.25, 0, 0.3 * k, 0, 0.2 * k));
    parts.push(lay(snapped(0.5, 0.07, woodD, 2), k * 0.62, 0.04, -0.33 * k, 0.4 + k, 0, 0));
  }
  // The trestle that stood in the middle, flat on the floor; and the rail that ran under the top, in two.
  parts.push(lay(box(1.04, 0.07, 0.07, woodD), 0.05, 0.04, -0.38, 0.5));
  parts.push(lay(snapped(0.86, 0.07, woodD), -0.12, 0.04, 0.44, -0.35));
  parts.push(lay(snapped(0.78, 0.05, woodD), 0.42, 0.035, -0.3, 0.2));
  parts.push(lay(snapped(0.7, 0.05, woodD), -0.5, 0.035, 0.33, -1.0));
  // The posts of the awning, snapped off short: four stumps, each with a ragged top...
  const stumps: [number, number, number, number][] = [[-0.94, -0.43, 0.5, 0.1], [0.94, -0.43, 0.36, -0.14], [-0.94, 0.43, 0.3, -0.1], [0.94, 0.43, 0.44, 0.12]];
  for (const [x, z, h, tilt] of stumps) {
    const st = merge([
      box(0.065, h, 0.065, post).translate(0, h / 2, 0),
      cone(0.034, 0.09, 4, splitWood).translate(0.012, h + 0.04, -0.01),
      cone(0.024, 0.06, 3, splitWood).translate(-0.018, h + 0.025, 0.018),
    ]);
    parts.push(lay(st, x, 0, z, 0, tilt, tilt * 0.8));
  }
  // ... and what was above them, down across the wreck: the long ones lie over the broken top.
  parts.push(lay(snapped(1.9, 0.065, post), -0.02, 0.3, 0.2, 0.42, 0, 0.13));
  parts.push(lay(snapped(1.5, 0.065, post), 0.3, 0.045, 0.74, -0.2));
  parts.push(lay(snapped(1.25, 0.065, post, 2), -0.52, 0.05, 0.8, 0.5));
  parts.push(lay(snapped(1.3, 0.05, post), 0.5, 0.04, -0.47, -0.06));
  // The cloth of the table, in a heap where it slid off, its border still showing.
  const red = { c: 0x7a2c26, vary: 0.06 };
  parts.push(at(ball(0.2, red, 7, 5).scale(1.5, 0.36, 1), -0.52, 0.06, 0.5));
  parts.push(at(ball(0.16, red, 7, 5).scale(1.2, 0.5, 1.1), -0.3, 0.08, 0.62));
  parts.push(lay(box(0.5, 0.02, 0.3, red), -0.66, 0.05, 0.3, 0.5, 0.15, 0.1));
  parts.push(lay(box(0.42, 0.03, 0.03, { c: 0xc9a24a, vary: 0.06 }), -0.44, 0.115, 0.7, 0.35, 0, 0.05));
  // The chest, on its side and empty, its lid torn back; one coin they did not see.
  parts.push(lay(box(0.3, 0.17, 0.2, wood, 0.015), -0.86, 0.105, 0.7, 0.6, 1.57, 0));
  parts.push(lay(box(0.31, 0.03, 0.2, iron), -0.98, 0.03, 0.95, 0.6, 0, 0));
  parts.push(at(box(0.2, 0.012, 0.11, { c: 0x241a12 }), -0.86, 0.109, 0.7).rotateY(0));
  parts.push(at(cyl(0.036, 0.036, 0.014, 7, { c: C.gold, metal: 0.9, rough: 0.3, glow: 0.16 }), -0.6, 0.012, 0.9));
  // The scales: the post bent over, the beam off it, a pan here and a pan there.
  parts.push(at(cyl(0.05, 0.065, 0.03, 7, iron), -0.22, 0.02, 0.86));
  parts.push(lay(cyl(0.013, 0.013, 0.42, 5, iron), -0.1, 0.03, 0.9, 0.3, 0, 1.45));
  parts.push(lay(box(0.4, 0.016, 0.016, iron), 0.12, 0.02, 0.98, -0.5));
  parts.push(at(cyl(0.075, 0.05, 0.025, 8, { c: C.bar, metal: 0.8, rough: 0.4 }), 0.34, 0.02, 0.84));
  parts.push(lay(cyl(0.075, 0.05, 0.025, 8, { c: C.bar, metal: 0.8, rough: 0.4 }), -0.34, 0.06, 0.94, 0, 1.2, 0));
  // What it sold: logs rolled away over the floor, and the sawn boards with them - some of them in two.
  const logs: [number, number, number][] = [[0.62, 0.3, 0.3], [0.98, 0.52, -1.1], [0.3, 0.62, 1.9], [1.1, -0.1, 0.9], [0.7, -0.22, -0.4], [0.86, 0.86, 0.15]];
  logs.forEach(([x, z, yaw], i) => {
    const log = merge([
      cyl(0.078, 0.078, 0.62, 7, { c: i % 2 ? 0x7a5a3a : 0x6a4c30, vary: 0.1 }).rotateZ(X90),
      cyl(0.064, 0.064, 0.006, 7, { c: 0xa5855f, vary: 0.1 }).rotateZ(X90).translate(-0.312, 0, 0),
      cyl(0.064, 0.064, 0.006, 7, { c: 0xa5855f, vary: 0.1 }).rotateZ(X90).translate(0.312, 0, 0),
    ]);
    parts.push(lay(log, x, 0.08 + (i === 5 ? 0.13 : 0), z, yaw, 0, 0));
  });
  const boards: [number, number, number, number][] = [[0.16, 0.03, 0.6, 0.6], [0.34, -0.04, 1.3, 0.6], [-0.02, 0.22, -0.3, 0.34], [0.5, 0.1, 2.0, 0.3], [0.2, -0.44, 0.9, 0.6], [1.08, 0.3, 0.2, 0.27]];
  boards.forEach(([x, z, yaw, len], i) => {
    const b = len < 0.5 ? snapped(len, 0.045, { c: i % 2 ? 0xa98658 : 0x97764c, vary: 0.1 }).scale(1, 1, 3.3) : box(len, 0.045, 0.15, { c: i % 2 ? 0xa98658 : 0x97764c, vary: 0.1 });
    parts.push(lay(b, x, 0.03 + (i % 3) * 0.046 + (i === 2 ? 0.14 : 0), z, yaw, 0, i === 2 ? 0.3 : 0));
  });
  // The crate, stove in: its sides flat on the floor, and what was in it among them.
  parts.push(lay(box(0.5, 0.035, 0.36, wood), 0.36, 0.02, -0.6, 0.3));
  parts.push(lay(box(0.38, 0.035, 0.36, wood), 0.72, 0.03, -0.72, -0.5, 0, 0.12));
  parts.push(lay(snapped(0.3, 0.035, wood).scale(1, 1, 8), 0.12, 0.05, -0.76, 1.1, 0, -0.1));
  for (let i = 0; i < 3; i++) parts.push(lay(cyl(0.07, 0.07, 0.44, 6, { c: 0x6a4c30, vary: 0.1 }).rotateZ(X90), 0.3 + i * 0.22, 0.09, -0.52 - i * 0.1, 0.4 + i * 0.9));
  // The sack, slit open: flat, with what was in it run out over the floor.
  parts.push(at(ball(0.2, { c: 0x9a8a66, vary: 0.1 }, 7, 5).scale(1.25, 0.3, 0.95), -0.42, 0.05, -0.36));
  parts.push(at(cyl(0.26, 0.3, 0.016, 9, { c: 0xd9c58c, vary: 0.08 }).scale(1.2, 1, 0.8), -0.2, 0.01, -0.28));
  for (let i = 0; i < 5; i++) parts.push(at(ball(0.03, { c: 0xd9c58c, vary: 0.1 }, 5, 4).scale(1, 0.5, 1), -0.02 + (i % 3) * 0.09, 0.012, -0.1 - i * 0.07));
  // Its board, down from the rail and split along the tree that was cut into it.
  parts.push(lay(box(0.17, 0.03, 0.26, pale), 0.5, 0.02, 1.02, 0.2));
  parts.push(lay(box(0.17, 0.03, 0.26, pale), 0.71, 0.02, 1.0, -0.25));
  parts.push(lay(cone(0.085, 0.15, 3, { c: 0x3e5a36, vary: 0.06 }).rotateX(-X90).scale(1, 0.12, 1), 0.52, 0.042, 1.03, 0.2));
  return made('valley', 'tableWreck', () => model(parts, { dist: 0.3, strength: 0.6, ground: 0 }));
}

/**
 * The cloth of the awning, torn down: one piece of it over the broken top, one spread on the floor before
 * the stall, and a strip still caught on a stump. It takes the colour of whoever kept the stall.
 */
function awningWreck(): Geo {
  const parts: Geo[] = [];
  const a = { c: 0xf4f4f4, vary: 0.04, rough: 0.95 }, b = { c: 0xa6a6a6, vary: 0.04, rough: 0.95 };
  // Over the half of the top that lies towards the barrow: three stripes, sagging between the timbers.
  for (let i = 0; i < 3; i++) {
    const s = i % 2 ? b : a;
    const x = 0.3 + i * 0.3;
    const y = 0.12 + i * 0.105;
    parts.push(lay(box(0.31, 0.02, 0.62, s), x, y + 0.06, 0.02, -0.16, 0.06 - i * 0.04, 0.36));
    // The end of it hangs down behind the wreck, to the floor.
    parts.push(lay(box(0.31, 0.02, 0.36, s), x + 0.05, y - 0.02, -0.42, -0.16, -0.5, 0.3));
  }
  // On the floor before the stall: three stripes more, rumpled, their points to the front.
  for (let i = 0; i < 3; i++) {
    const s = i % 2 ? a : b;
    const x = -0.92 + i * 0.33;
    parts.push(lay(box(0.33, 0.02, 0.78, s), x, 0.035 + (i % 2) * 0.03, 0.9, 0.18, (i - 1) * 0.07, (i % 2 ? 0.1 : -0.06)));
    const flap = cone(0.2, 0.2, 4, s).rotateY(Math.PI / 4).rotateX(X90).scale(0.85, 0.08, 1);
    parts.push(lay(flap, x + 0.085, 0.03, 1.36, 0.18));
  }
  // And a strip of it caught on the stump at the back, hanging to the floor.
  parts.push(lay(box(0.2, 0.02, 0.5, a), -0.94, 0.3, -0.62, 0.1, -0.95, 0));
  parts.push(lay(box(0.2, 0.02, 0.34, b), -0.92, 0.04, -0.94, 0.3, 0.05, 0.08));
  return made('valley', 'awningWreck', () => model(parts, { dist: 0.3, strength: 0.45, ground: 0 }));
}

/** A barrow that has been broken up, in the frame of the barrow as it stood: its wheel off, its tray stove in, its shafts snapped, its load all about. */
function barrowWreck(): Geo {
  const parts: Geo[] = [];
  const pale = { c: C.woodPale, vary: 0.1 };
  // The wheel, off its axle and flat on the floor; the axle beside it.
  parts.push(at(cyl(0.3, 0.3, 0.07, 10, woodD), 0.2, 0.04, 0.7));
  parts.push(at(cyl(0.31, 0.31, 0.04, 10, iron, true), 0.2, 0.04, 0.7));
  parts.push(at(cyl(0.06, 0.06, 0.1, 6, iron), 0.2, 0.06, 0.7));
  parts.push(lay(cyl(0.035, 0.035, 0.3, 6, iron).rotateZ(X90), -0.22, 0.04, 0.82, 0.7));
  // The tray: its floor broken across, its sides fallen outwards, its front flat before it.
  parts.push(lay(merge([box(0.62, 0.05, 0.42, pale), cone(0.09, 0.2, 4, splitWood).rotateX(X90).scale(2.2, 0.3, 1).translate(0.1, 0, 0.27), cone(0.06, 0.16, 3, splitWood).rotateX(X90).scale(1.6, 0.4, 1).translate(-0.17, 0, 0.25)]), 0.02, 0.1, -0.16, 0.12, -0.2, 0));
  parts.push(lay(merge([box(0.62, 0.05, 0.4, pale), cone(0.08, 0.18, 4, splitWood).rotateX(-X90).scale(2, 0.3, 1).translate(-0.12, 0, -0.26)]), -0.03, 0.09, 0.3, -0.16, 0.2, 0.05));
  for (const k of [-1, 1]) parts.push(lay(box(0.05, 0.3, 0.92, wood), k * 0.42, 0.05, 0.08 + k * 0.05, k * 0.14, 0, k * -1.42));
  parts.push(lay(box(0.7, 0.3, 0.05, wood), 0.05, 0.03, 0.56, -0.1, -1.5, 0));
  // The shafts: one whole, one in two; and the legs it stood on, kicked away.
  parts.push(lay(box(0.05, 0.05, 1.85, woodD), -0.33, 0.035, -0.5, 0.16));
  parts.push(lay(snapped(1.0, 0.05, woodD).rotateY(X90), 0.3, 0.035, -0.82, -0.3));
  parts.push(lay(snapped(0.7, 0.05, woodD).rotateY(-X90), 0.38, 0.14, -0.1, 0.5, 0.22, 0));
  parts.push(lay(snapped(0.44, 0.05, woodD), 0.0, 0.035, -1.05, 0.3));
  parts.push(lay(snapped(0.44, 0.05, woodD), -0.1, 0.04, -0.62, -1.0));
  // The load, rolled out of it; and the rope that held it.
  const logs: [number, number, number, number][] = [[-0.1, 0.12, 0.2, 0.25], [0.26, 0.3, -0.5, 0.2], [0.02, -0.42, 1.2, 0.08], [0.34, -0.5, 0.3, 0.08], [-0.3, -0.2, -0.2, 0.08], [0.1, 0.02, 1.5, 0.3]];
  logs.forEach(([x, z, yaw, y], i) => {
    parts.push(lay(cyl(0.085, 0.085, 0.8, 6, { c: i % 2 ? 0x7a5a3a : 0x6a4c30, vary: 0.1 }).rotateZ(X90), x, y + 0.01, z, yaw + X90, 0, i === 0 || i === 5 ? 0.12 : 0));
  });
  parts.push(lay(box(0.5, 0.02, 0.04, { c: 0xc8b890 }), 0.32, 0.015, 0.2, 0.9));
  parts.push(lay(box(0.34, 0.02, 0.04, { c: 0xc8b890 }), 0.12, 0.015, 0.42, -0.3));
  return made('valley', 'barrowWreck', () => model(parts, { dist: 0.3, strength: 0.6, ground: 0 }).scale(FOLK_GEAR, FOLK_GEAR, FOLK_GEAR));
}

/** What goes round the head of one who has been knocked senseless: a small star, four points to it. */
function dizzyStar(): Geo {
  const s = { c: 0xffe9a0, glow: 1.5 };
  const parts: Geo[] = [];
  for (let i = 0; i < 4; i++) parts.push(cone(0.036, 0.1, 4, s).scale(1, 1, 0.5).translate(0, 0.05, 0).rotateZ(i * X90));
  return made('valley', 'star', () => model(parts, false));
}

/** A barrow, pushed towards +z: one wheel before, two shafts behind, and a load of cut wood under a rope. */
function barrow(): Geo {
  const parts: Geo[] = [];
  const pale = { c: C.woodPale, vary: 0.1 };
  const wheel = cyl(0.3, 0.3, 0.07, 10, woodD).rotateZ(X90);
  parts.push(at(wheel, 0, 0.3, 0.72));
  parts.push(at(cyl(0.31, 0.31, 0.04, 10, iron, true).rotateZ(X90), 0, 0.3, 0.72));
  parts.push(at(cyl(0.035, 0.035, 0.3, 6, iron).rotateZ(X90), 0, 0.3, 0.72));
  // The tray, wider at the top than at the bottom.
  parts.push(at(box(0.62, 0.05, 0.9, pale), 0, 0.52, 0.1));
  for (const k of [-1, 1]) parts.push(at(box(0.05, 0.3, 0.92, wood).rotateZ(k * -0.22), k * 0.34, 0.68, 0.1));
  parts.push(at(box(0.7, 0.3, 0.05, wood).rotateX(-0.25), 0, 0.68, 0.56));
  // Shafts, from the wheel back to the hands; and the legs it rests on.
  for (const k of [-1, 1]) {
    parts.push(at(box(0.05, 0.05, 1.85, woodD).rotateX(0.2), k * 0.3, 0.6, -0.2));
    parts.push(at(box(0.05, 0.5, 0.05, woodD), k * 0.3, 0.25, -0.3));
  }
  // The load.
  for (let i = 0; i < 6; i++) {
    const log = cyl(0.085, 0.085, 0.8, 6, { c: i % 2 ? 0x7a5a3a : 0x6a4c30, vary: 0.1 }).rotateX(X90);
    parts.push(at(log, -0.17 + (i % 3) * 0.17, 0.66 + Math.floor(i / 3) * 0.15, 0.08));
  }
  parts.push(at(box(0.6, 0.02, 0.04, { c: 0xc8b890 }), 0, 0.9, 0.08));
  return made('valley', 'barrow', () => model(parts, { dist: 0.3, strength: 0.6, ground: 0 }).scale(FOLK_GEAR, FOLK_GEAR, FOLK_GEAR));
}

/**
 * One leaf of the gate: a cell and a half wide and four tall, modelled shut, about its hinge. `side` is -1
 * for the left leaf, which reaches from its hinge towards +x, and 1 for the right. Its outer face looks
 * towards +z.
 */
export function gateLeaf(side: number): Geo {
  const parts: Geo[] = [];
  const dir = -side;
  const mid = dir * 0.75;
  // Oak planks, bound in iron.
  for (let i = 0; i < 5; i++) parts.push(at(box(0.292, 3.92, 0.13, { c: i % 2 ? 0x54402c : 0x614a33, vary: 0.08 }), dir * (0.154 + i * 0.298), 1.97, 0));
  for (const y of [0.42, 1.97, 3.5]) {
    parts.push(at(box(1.5, 0.17, 0.18, iron), mid, y, 0));
    for (let i = 0; i < 5; i++) for (const z of [-0.1, 0.1]) parts.push(at(ball(0.036, { c: C.bar, metal: 0.9 }, 5, 4), dir * (0.16 + i * 0.3), y, z));
  }
  // The frame of the leaf, and the hinges it hangs by.
  parts.push(at(box(0.09, 3.96, 0.2, iron), dir * 0.045, 1.98, 0));
  parts.push(at(box(0.07, 3.96, 0.19, iron), dir * 1.465, 1.98, 0));
  for (const y of [0.42, 1.97, 3.5]) parts.push(at(cyl(0.075, 0.075, 0.34, 8, iron), 0, y, 0));
  // A ring to pull it to by, inside and out.
  for (const z of [-0.12, 0.12]) {
    const ring = torus(0.11, 0.022, 10, 5, { c: C.bar, metal: 0.9 });
    ring.rotateX(Math.PI / 2);
    parts.push(at(ring, dir * 1.18, 1.45, z));
  }
  // Runes down the meeting edge, that show in the dark.
  for (const z of [-0.07, 0.07]) {
    parts.push(at(box(0.05, 0.62, 0.02, { c: C.rune, glow: 1.2 }), dir * 1.3, 2.62, z));
    parts.push(at(box(0.2, 0.05, 0.02, { c: C.rune, glow: 1.2 }), dir * 1.24, 2.78, z));
    parts.push(at(box(0.14, 0.05, 0.02, { c: C.rune, glow: 1.2 }), dir * 1.26, 2.5, z));
  }
  return made('valley', side < 0 ? 'gate0' : 'gate1', () => model(parts, false));
}

/**
 * A leaf of the two gates past the great one, of its size and about its hinge: the iron gate - oak under
 * black plate, riveted, with two rows of spikes without - and the gate of the king, which is that gate
 * with gold let into it and the king's runes burning on it.
 */
export function gateLeafIron(side: number, king: boolean): Geo {
  const name = `${king ? 'gateKing' : 'gateIron'}${side < 0 ? 0 : 1}`;
  return made('valley', name, () => {
    const parts: Geo[] = [];
    const dir = -side;
    const gold = { c: 0xe0ae3a, metal: 0.95, rough: 0.3, glow: 0.14 };
    const rivet = king ? gold : { c: C.bar, metal: 0.9 };
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) parts.push(at(box(0.44, 0.762, 0.154, { c: (r + c) % 2 ? 0x5a616b : 0x474c55, metal: 0.88, rough: 0.5, vary: 0.07 }, 0.007), dir * (0.075 + 0.455 * (c + 0.5)), 0.04 + 0.776 * (r + 0.5), 0));
      for (let c = 0; c < 4; c++) for (const z of [-0.085, 0.085]) parts.push(at(ball(0.03, rivet, 5, 4), dir * Math.min(1.39, Math.max(0.125, 0.075 + 0.455 * c)), Math.max(0.1, 0.04 + 0.776 * r), z));
    }
    parts.push(at(box(0.1, 3.96, 0.21, iron), dir * 0.05, 1.98, 0), at(box(0.075, 3.96, 0.2, iron), dir * 1.4625, 1.98, 0));
    for (const y of [0.42, 1.97, 3.5]) parts.push(at(cyl(0.085, 0.085, 0.42, 8, iron), 0, y, 0));
    for (const y of [1.2, 2.36]) {
      parts.push(at(box(1.3, 0.09, 0.03, iron), dir * 0.76, y, 0.085));
      for (let i = 0; i < 6; i++) parts.push(at(cone(0.05, 0.17, 4, { c: C.bar, metal: 0.9 }).rotateX(Math.PI / 2), dir * (0.2 + i * 0.224), y, 0.18));
    }
    for (const z of [-0.105, 0.105]) parts.push(at(torus(0.11, 0.02, 10, 5, rivet).rotateX(Math.PI / 2), dir * 1.18, 1.62, z));
    if (king) {
      const glow = { c: 0xffc94a, glow: 1.1 };
      for (const z of [-0.083, 0.083]) {
        for (const y of [0.11, 3.85]) parts.push(at(box(1.3, 0.07, 0.016, gold), dir * 0.76, y, z));
        parts.push(at(box(0.06, 3.74, 0.016, gold), dir * 1.39, 1.98, z));
        for (const up of [-1, 1]) parts.push(at(box(Math.hypot(0.56, 0.6), 0.075, 0.018, gold).rotateZ(dir * up * Math.atan2(0.6, 0.56)), dir * 1.22, 3.02 + up * 0.3, z));
        parts.push(at(box(0.05, 0.46, 0.02, glow), dir * 1.27, 3.02, z));
      }
    }
    return model(parts, false);
  });
}

// ---- what grows ------------------------------------------------------------------------------------

const BARK = 0x5d4630;
const BARK_PALE = 0x7a6248;

/** A cone without a floor to it, its foot at the given height. */
function tier(r: number, h: number, y: number, c: readonly [number, number], seed: number): Geo {
  const g = dress(new THREE.ConeGeometry(r, h, 6, 1, false), { c, vary: 0.1 });
  g.rotateY(seed * 1.7);
  return jitter(at(g, 0, y + h / 2, 0), 0.05, seed);
}

/**
 * A pine: tiers of boughs up a straight stem. Like all that grows it was made in Blender (`art/blender/land.py`),
 * each kind and size of it twice over (`which`, 'a' or 'b'), so that a wood is not one tree many times; what is
 * built here stands in for both where the models were not read.
 */
function pine(size: number, which: string): Geo {
  return made('land', `pine${size}${which}`, () => pineBuilt(size));
}

/** The pine as it is built here: only where there is none from Blender. */
function pineBuilt(size: number): Geo {
  const h = 4.4 + size * 1.5;
  const parts: Geo[] = [];
  parts.push(at(cyl(0.07, 0.17 + size * 0.03, h * 0.5, 5, { c: BARK, vary: 0.1 }), 0, h * 0.25, 0));
  const tiers = 3 + size;
  const base = 1.0 + size * 0.18;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const r = base * (1 - t * 0.74);
    const th = (h * 0.86) / tiers + 0.55;
    parts.push(tier(r, th, h * 0.14 + t * h * 0.8, i % 2 ? [0x1f4a2c, 0x3d7240] : [0x1c4429, 0x376a3c], size * 7 + i + 1));
  }
  return model(parts, false);
}

/** A broad tree: a stem that forks, and a crown of rounded masses. `gold` is one whose leaves have turned. */
function broad(size: number, gold: boolean, which: string): Geo {
  return made('land', `${gold ? 'gold' : 'broad'}${size}${which}`, () => broadBuilt(size, gold));
}

/** The broad tree as it is built here: only where there is none from Blender. */
function broadBuilt(size: number, gold: boolean): Geo {
  const h = 3.3 + size * 0.95;
  const parts: Geo[] = [];
  const bark = { c: gold ? BARK_PALE : BARK, vary: 0.1 };
  parts.push(at(cyl(0.11, 0.2 + size * 0.03, h * 0.5, 5, bark), 0, h * 0.25, 0));
  const limb = cyl(0.05, 0.09, h * 0.3, 4, bark);
  limb.rotateZ(0.6);
  parts.push(at(limb, -0.3, h * 0.52, 0.05));
  const limb2 = cyl(0.05, 0.09, h * 0.28, 4, bark);
  limb2.rotateZ(-0.7).rotateY(0.9);
  parts.push(at(limb2, 0.28, h * 0.5, -0.1));
  const leaf: readonly (readonly [number, number])[] = gold
    ? [[0x9a5a22, 0xc4852c], [0x8c4c20, 0xb87628], [0xa8662a, 0xcc9236]]
    : [[0x2f6a30, 0x5c9a42], [0x2a6230, 0x4f8c3c], [0x377434, 0x69a648]];
  const r0 = 0.95 + size * 0.2;
  const lumps: [number, number, number, number][] = [
    [0, h * 0.74, 0, r0],
    [-0.62 - size * 0.1, h * 0.62, 0.2, r0 * 0.72],
    [0.58 + size * 0.1, h * 0.64, -0.25, r0 * 0.76],
    [0.1, h * 0.6, 0.62 + size * 0.08, r0 * 0.66],
  ];
  if (size > 0) lumps.push([-0.15, h * 0.92, -0.2, r0 * 0.6]);
  lumps.forEach(([x, y, z, r], i) => {
    const g = dress(new THREE.IcosahedronGeometry(r, 0), { c: leaf[i % 3], vary: 0.12 });
    g.scale(1, 0.82, 1).rotateY(i * 1.3 + size);
    parts.push(jitter(at(g, x, y, z), 0.09, i + size * 5 + (gold ? 40 : 0)));
  });
  return model(parts, false);
}

/** What grows low: bushes, tufts of grass, flowers, a fern, a mossed stone. */
function lowGrowth(kind: number, which: string): Geo {
  return made('land', `bush${kind}${which}`, () => lowBuilt(kind));
}

/** What grows low as it is built here: only where there is none from Blender. */
function lowBuilt(kind: number): Geo {
  const parts: Geo[] = [];
  const blade = (x: number, z: number, h: number, lean: number, c: readonly [number, number], w = 0.05): Geo => {
    const g = dress(new THREE.ConeGeometry(w, h, 3, 1, true), { c });
    g.translate(0, h / 2, 0).rotateZ(lean).rotateY(x * 9 + z * 5);
    return at(g, x, 0, z);
  };
  const tuft = (n: number, spread: number, h: number, c: readonly [number, number]): void => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, r = spread * (0.3 + 0.7 * ((i * 7) % 5) / 4);
      parts.push(blade(Math.cos(a) * r, Math.sin(a) * r, h * (0.7 + 0.3 * ((i * 3) % 4) / 3), 0.15 + 0.1 * (i % 3), c));
    }
  };
  const bloom = (x: number, z: number, h: number, c: number): void => {
    parts.push(at(box(0.016, h, 0.016, { c: 0x4c7a36 }), x, h / 2, z));
    parts.push(at(dress(new THREE.OctahedronGeometry(0.055, 0), { c, vary: 0.1 }), x, h + 0.03, z));
  };
  switch (kind) {
    case 0:
    case 1: {
      // A bush; the second kind carries berries.
      const r = 0.36 + kind * 0.07;
      const g = dress(new THREE.IcosahedronGeometry(r, 0), { c: kind ? [0x2c5c2e, 0x4f8a3c] : [0x33642f, 0x5d963f], vary: 0.14 });
      g.scale(1.15, 0.78, 1.05);
      parts.push(jitter(at(g, 0, r * 0.62, 0), 0.06, kind + 3));
      const g2 = dress(new THREE.IcosahedronGeometry(r * 0.62, 0), { c: [0x2f5f2e, 0x58903c], vary: 0.14 });
      parts.push(jitter(at(g2, r * 0.75, r * 0.42, -r * 0.3), 0.05, kind + 9));
      if (kind) for (let i = 0; i < 5; i++) parts.push(at(dress(new THREE.OctahedronGeometry(0.035, 0), { c: 0xc23a2c }), Math.cos(i * 1.9) * r * 0.8, r * (0.55 + 0.3 * (i % 2)), Math.sin(i * 1.9) * r * 0.8));
      break;
    }
    case 2:
      tuft(6, 0.26, 0.42, [0x3f7a34, 0x86b84e]);
      break;
    case 3:
      tuft(5, 0.3, 0.3, [0x4a8036, 0x9cc45a]);
      break;
    case 4:
      // White flowers.
      tuft(3, 0.2, 0.24, [0x3f7a34, 0x7fb04a]);
      for (let i = 0; i < 4; i++) bloom(Math.cos(i * 1.7) * 0.24, Math.sin(i * 1.7) * 0.24, 0.2 + 0.07 * (i % 3), 0xf4f0e2);
      break;
    case 5:
      // Yellow and violet ones.
      tuft(3, 0.2, 0.22, [0x3f7a34, 0x7fb04a]);
      for (let i = 0; i < 5; i++) bloom(Math.cos(i * 1.4 + 1) * 0.26, Math.sin(i * 1.4 + 1) * 0.26, 0.18 + 0.08 * (i % 3), i % 2 ? 0xf2c436 : 0x9a6ad8);
      break;
    case 6: {
      // A fern: fronds that arch out from the middle.
      for (let i = 0; i < 6; i++) {
        const g = dress(new THREE.ConeGeometry(0.1, 0.62, 3, 1, true), { c: [0x2f6a34, 0x64a04a] });
        g.scale(1, 1, 0.3).translate(0, 0.31, 0).rotateZ(0.95).rotateY(i * 1.05);
        parts.push(g);
      }
      break;
    }
    default: {
      // A stone the moss has taken.
      const g = boulder(0.6, 0.36, 0.5, 5, 23, { c: 0x8d8a80, vary: 0.1 });
      parts.push(topTint(at(g, 0, 0.16, 0), 0x5f8f3c, 0.75, 2));
      tuft(3, 0.36, 0.2, [0x3f7a34, 0x7fb04a]);
    }
  }
  return model(parts, false);
}

/** A thing that grows, as plain numbers: how far each place sways in the wind is put where its metal would be. */
function grown(g: Geo, sway: number): PropGeo {
  const f = flatten(g);
  let top = 0.001;
  for (let i = 0; i < f.n; i++) top = Math.max(top, f.pos[i * 3 + 1]);
  for (let i = 0; i < f.n; i++) {
    const t = Math.max(0, f.pos[i * 3 + 1]) / top;
    f.metal[i] = -Math.min(1, sway * t * t);
  }
  return f;
}

/** The two of each thing that grows. */
const TWICE = ['a', 'b'];

/**
 * What lies on the ground near to and is no part of the world (see `render/relief.ts`): each about the middle of
 * the top of its cell, and what belongs to an edge along the edge that looks towards +z.
 */
export interface Scatter {
  /** The grass that hangs over the edge of a bank; and the tuft at a corner of one, between +z and +x. */
  fringe: PropGeo[];
  fringeCorner: PropGeo;
  /** The rim of a snowfield, the same way. */
  drift: PropGeo[];
  driftCorner: PropGeo;
  /** What stands up out of a meadow: grass, and after the first three, grass with flowers in it. */
  sward: PropGeo[];
  pebble: PropGeo[];
  /** What has come down from a wall of rock that stands along +z. */
  scree: PropGeo[];
}

/** Read from the models; nothing where they were not read, for there is nothing here to build in their place. */
function landScatter(): Scatter | null {
  const one = (name: string, sway: number): PropGeo | null => {
    const g = partOf('land', name);
    return g ? (sway > 0 ? grown(g, sway) : flatten(g)) : null;
  };
  const many = (name: string, n: number, sway: number): PropGeo[] | null => {
    const out: PropGeo[] = [];
    for (let k = 0; k < n; k++) {
      const g = one(`${name}${k}`, sway);
      if (!g) return null;
      out.push(g);
    }
    return out;
  };
  const fringe = many('fringe', 3, 0.1), fringeCorner = one('fringeCorner', 0.1), drift = many('drift', 2, 0), driftCorner = one('driftCorner', 0);
  const sward = many('sward', 5, 0.16), pebble = many('pebble', 3, 0), scree = many('scree', 2, 0);
  return fringe && fringeCorner && drift && driftCorner && sward && pebble && scree ? { fringe, fringeCorner, drift, driftCorner, sward, pebble, scree } : null;
}

// ---- stores ------------------------------------------------------------------------------------------

/**
 * What lies on one place in a stockpile, at four stages of fullness, for each kind of thing, in the order
 * of the kinds (see `R_ROCK` and the rest): rock, coal, ore, iron, coin, wood, torches, lanterns, ladders,
 * stone, gold ore, nuggets. All of it keeps within its own cell.
 */
function piles(): Geo[][] {
  // (Each stage is a way of building it: it is built only where there is none from Blender.)
  const stage = (all: Geo[], counts: number[]): (() => Geo)[] => counts.map((n) => () => model(all.slice(0, n).map((g) => g.clone()), { dist: 0.16, strength: 0.6, ground: 0 }));
  const quarters = (n: number): number[] => [1, 2, 3, 4].map((k) => Math.max(1, Math.ceil((n * k) / 4)));
  const r = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;

  // Stone - rock burnt in the furnace - is dressed: blocks laid in courses that break joint. They are made in the grey of rock and turned pale.
  const stoneAll: Geo[] = [];
  for (let layer = 0; layer < 3; layer++) {
    const n = 3 - layer;
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        const i = stoneAll.length;
        const g = box(0.25, 0.19, 0.25, { c: DRESSED_TONES[i % 3], vary: 0.12 }, 0.018);
        g.rotateY((r(i, 1) - 0.5) * 0.24);
        stoneAll.push(at(g, (a - (n - 1) / 2) * 0.265, 0.096 + layer * 0.192, (b - (n - 1) / 2) * 0.265));
      }
    }
  }

  // A heap of lumps: laid in rings that draw in as it rises.
  const heap = (count: number, make: (i: number) => Geo, size = 0.105): Geo[] => {
    const out: Geo[] = [];
    // Ten at the foot, then eight, five and three: a low heap, wider than it is high.
    const caps = [10, 8, 5, 3];
    let layer = 0, inLayer = 0;
    for (let i = 0; i < count; i++) {
      const cap = caps[Math.min(layer, caps.length - 1)];
      if (inLayer >= cap) {
        layer++;
        inLayer = 0;
      }
      const n = caps[Math.min(layer, caps.length - 1)];
      const ring = Math.max(0.05, 0.33 - layer * 0.088);
      const a = (inLayer / n) * Math.PI * 2 + layer * 0.7 + r(i, 2) * 0.3;
      // Every third of the lowest ring lies further in, to fill its middle.
      const rad = ring * (layer === 0 && inLayer % 3 === 2 ? 0.4 : 1);
      const g = make(i);
      g.rotateY(r(i, 3) * 6).rotateX(r(i, 4) * 2);
      out.push(at(g, Math.cos(a) * rad, size * 0.8 + Math.min(layer, caps.length - 1) * size * 1.2, Math.sin(a) * rad));
      inLayer++;
    }
    return out;
  };
  // Rock: as it was dug, in a heap of rough pieces.
  const rockAll = heap(22, (i) => boulder(0.22 + r(i, 5) * 0.08, 0.16 + r(i, 6) * 0.06, 0.2 + r(i, 7) * 0.07, 5, i + 31, rawSkin(i)), 0.115);
  // Coal: black and faceted, with a face here and there that catches the light.
  const coalAll = heap(26, (i) => ico(0.085 + r(i, 5) * 0.045, 0, i % 5 === 0 ? { c: 0x2c2e36, metal: 0.6, rough: 0.25 } : { c: i % 2 ? 0x15161a : 0x0c0d10, vary: 0.2, rough: 0.5 }));
  // Ore: rusty rock with the grey of the metal showing through.
  const oreAll = heap(26, (i) => {
    const g = boulder(0.2 + r(i, 5) * 0.07, 0.15 + r(i, 6) * 0.05, 0.18 + r(i, 7) * 0.06, 4, i + 3, { c: i % 3 === 0 ? 0x6a6660 : i % 3 === 1 ? 0x93502e : 0x7a4228, vary: 0.16 });
    return i % 4 === 0 ? topTint(g, 0x9aa0aa, 0.5, 2) : g;
  });
  // Coin: struck gold, counted into stacks that lean on one another - a few at first, then a hoard of them, with loose coin spilt between.
  const coinAll: Geo[] = [];
  const coinSkin = (i: number): Skin => ({ c: i % 3 === 0 ? 0xffd04a : i % 3 === 1 ? 0xf6b21a : 0xe9a418, metal: 0.95, rough: 0.26, glow: 0.2 });
  {
    // Stacks stand on rings about the middle: the first few are low, the later ones taller and further in.
    const spots: [number, number][] = [[0, 0]];
    for (let k = 0; k < 6; k++) spots.push([Math.cos(k * 1.047 + 0.3) * 0.15, Math.sin(k * 1.047 + 0.3) * 0.15]);
    for (let k = 0; k < 10; k++) spots.push([Math.cos(k * 0.628 + 0.1) * 0.29, Math.sin(k * 0.628 + 0.1) * 0.29]);
    // Outermost first, so that a small hoard is a ring of low stacks and a great one is a heap that rises to its middle.
    const order = [16, 11, 8, 13, 3, 9, 5, 15, 1, 12, 7, 14, 2, 10, 4, 6, 0];
    order.forEach((si, n) => {
      const [x, z] = spots[si];
      const ring = si === 0 ? 0 : si < 7 ? 1 : 2;
      const h = [0.34, 0.25, 0.13][ring] * (0.8 + r(n, 3) * 0.4);
      const lean = (r(n, 4) - 0.5) * 0.16;
      coinAll.push(at(cyl(0.052, 0.052, h, 9, coinSkin(n)).rotateZ(lean), x, h / 2, z));
      // The milled edges of the coins in it: a dark line here and there down the stack.
      coinAll.push(at(cyl(0.0535, 0.0535, 0.006, 9, { c: 0xa87410, metal: 0.9, rough: 0.4 }).rotateZ(lean), x, h * (0.3 + r(n, 5) * 0.4), z));
      // And a coin or two lying loose by it.
      const a = r(n, 6) * 6.28, d = 0.09 + r(n, 7) * 0.04;
      coinAll.push(at(cyl(0.05, 0.05, 0.012, 9, coinSkin(n + 1)).rotateX((r(n, 8) - 0.5) * 0.5), Math.max(-0.4, Math.min(0.4, x + Math.cos(a) * d)), 0.012 + ring * 0.004, Math.max(-0.4, Math.min(0.4, z + Math.sin(a) * d))));
    });
  }
  // Gold ore: grey rock shot through with the yellow of it.
  const goldOreAll = heap(24, (i) => {
    const g = boulder(0.2 + r(i, 5) * 0.07, 0.15 + r(i, 6) * 0.05, 0.18 + r(i, 7) * 0.06, 4, i + 51, { c: i % 3 === 0 ? 0x5a5650 : i % 3 === 1 ? 0x6e6248 : 0x4e4a44, vary: 0.14 });
    return i % 2 === 0 ? topTint(g, 0xf2b62c, 0.75, 1.6) : g;
  });
  // Nuggets: gold run out of the furnace in lumps the size of a fist.
  const nuggetAll = heap(18, (i) => boulder(0.15 + r(i, 5) * 0.05, 0.1 + r(i, 6) * 0.04, 0.13 + r(i, 7) * 0.05, 5, i + 71, { c: i % 2 ? 0xf6b21a : 0xe09a12, metal: 0.92, rough: 0.3, glow: 0.16, vary: 0.1 }), 0.085);

  // Iron: bars with sloped sides, each layer laid across the one under it.
  const barAll: Geo[] = [];
  for (let layer = 0; layer < 5; layer++) {
    for (let k = 0; k < 4; k++) {
      const g = taper(box(0.6, 0.075, 0.125, { c: (layer + k) % 2 ? 0x7a828e : 0x6a717c, metal: 0.85, rough: 0.38 }, 0.008), 0.86, 0.72);
      g.translate(0, 0.04 + layer * 0.078, (k - 1.5) * 0.15);
      if (layer % 2) g.rotateY(X90);
      barAll.push(g);
    }
  }

  // Wood: logs in a stack between two stakes, their cut ends pale.
  const woodAll: Geo[] = [];
  for (const x of [-0.31, 0.31]) woodAll.push(at(box(0.05, 0.56, 0.05, woodD), x, 0.28, 0.33), at(box(0.05, 0.56, 0.05, woodD), x, 0.28, -0.33));
  for (let layer = 0; layer < 4; layer++) {
    const n = layer % 2 ? 4 : 5;
    for (let k = 0; k < n; k++) {
      const rad = 0.062 + r(layer * 5 + k, 8) * 0.012;
      const log = cyl(rad, rad, 0.74, 7, { c: (layer + k) % 2 ? 0x6e4f33 : 0x5c4129, vary: 0.1 }).rotateX(X90);
      const ex = (k - (n - 1) / 2) * 0.128, ey = 0.068 + layer * 0.118;
      woodAll.push(at(log, ex, ey, 0));
      for (const z of [-0.372, 0.372]) woodAll.push(at(cyl(rad * 0.86, rad * 0.86, 0.004, 7, { c: 0xc9a66f, vary: 0.08 }).rotateX(X90), ex, ey, z));
    }
  }

  // Torches: stood on end in a tub.
  const torchAll: Geo[] = [at(cyl(0.3, 0.26, 0.34, 10, { c: 0x5c4129, vary: 0.1 }, true), 0, 0.17, 0), at(cyl(0.262, 0.262, 0.03, 10, woodD), 0, 0.016, 0), at(torus(0.3, 0.016, 10, 4, iron), 0, 0.27, 0)];
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, rad = 0.07 + (i % 3) * 0.07;
    const st = cyl(0.024, 0.02, 0.6, 5, { c: C.woodDark, vary: 0.1 });
    st.translate(0, 0.3, 0).rotateZ(Math.cos(a) * 0.14).rotateX(-Math.sin(a) * 0.14);
    const head = cyl(0.046, 0.04, 0.11, 6, { c: i % 2 ? 0x2a1c12 : 0x3a2616, vary: 0.2 });
    head.translate(0, 0.62, 0).rotateZ(Math.cos(a) * 0.14).rotateX(-Math.sin(a) * 0.14);
    torchAll.push(at(st, Math.cos(a) * rad, 0.05, Math.sin(a) * rad), at(head, Math.cos(a) * rad, 0.05, Math.sin(a) * rad));
  }

  // Lanterns: set down in rows, dark, on a board.
  const lampAll: Geo[] = [at(box(0.8, 0.04, 0.8, { c: C.woodPale, vary: 0.1 }), 0, 0.02, 0)];
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 0.25, z = (Math.floor(i / 3) - 1) * 0.25;
    for (const g of lanternBody(0.04, false)) lampAll.push(g.translate(x, 0, z));
    lampAll.push(at(torus(0.05, 0.01, 8, 4, iron).rotateX(X90), x, 0.42, z));
  }

  // Ladders: laid flat, one on another, each a little askew.
  const ladderAll: Geo[] = [];
  for (let i = 0; i < 6; i++) {
    const turn = (r(i, 9) - 0.5) * 0.36, y = 0.035 + i * 0.075;
    for (const x of [-0.19, 0.19]) ladderAll.push(at(box(0.06, 0.055, 0.84, { c: i % 2 ? C.wood : 0x73553a, vary: 0.1 }), x, y, 0).rotateY(turn));
    for (let k = 0; k < 4; k++) ladderAll.push(at(box(0.44, 0.04, 0.045, woodD), 0, y, -0.3 + k * 0.2).rotateY(turn));
  }

  // Each stage as it was made in Blender (`art/blender/stores.py`), or as it is built here when it was not.
  // Kegs: each a belly, a hoop round it, and a seal of yellow wax on its head.
  const meadAll: Geo[] = [];
  for (const [c, row] of [[0, 0], [-1, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]]) {
    const x = c * 0.306, y = 0.19 + row * 0.26;
    meadAll.push(at(cyl(0.15, 0.15, 0.5, 9, { c: 0x7a5a36, vary: 0.08 }).rotateX(X90), x, y, 0));
    meadAll.push(at(cyl(0.155, 0.155, 0.3, 9, iron, true).rotateX(X90), x, y, 0));
    meadAll.push(at(cyl(0.05, 0.05, 0.01, 6, { c: 0xe2b23c, glow: 0.1, vary: 0 }).rotateX(X90), x, y, 0.252));
  }
  const from = (name: string, stages: (() => Geo)[]): Geo[] => stages.map((g, s) => made('stores', `${name}${s}`, g));
  return [
    from('rock', stage(rockAll, quarters(rockAll.length))),
    from('coal', stage(coalAll, quarters(coalAll.length))),
    from('ore', stage(oreAll, quarters(oreAll.length))),
    from('iron', stage(barAll, quarters(barAll.length))),
    // Three pieces to a stack: the stack, the line down it, and a loose coin.
    from('gold', stage(coinAll, [3 * 3, 3 * 7, 3 * 12, coinAll.length])),
    // Stakes, then logs with their two ends: three pieces a log.
    from('wood', stage(woodAll, [4 + 3 * 4, 4 + 3 * 9, 4 + 3 * 14, woodAll.length])),
    // The tub, then torches of two pieces each.
    from('torch', stage(torchAll, [3 + 2 * 2, 3 + 2 * 5, 3 + 2 * 8, torchAll.length])),
    // The board, then lanterns of six pieces each.
    from('lamp', stage(lampAll, [1 + 6 * 1, 1 + 6 * 3, 1 + 6 * 6, lampAll.length])),
    // Six pieces a ladder.
    from('ladder', stage(ladderAll, [6, 12, 24, ladderAll.length])),
    from('stone', stage(stoneAll, quarters(stoneAll.length))).map(paleGeo),
    from('goldore', stage(goldOreAll, quarters(goldOreAll.length))),
    from('nugget', stage(nuggetAll, quarters(nuggetAll.length))),
    // Suits of armour, shields and spears, as they lie until they are carried to a rack.
    ...armsLib().piles,
    // Mead: kegs laid three, two and one, their heads to the front.
    from('mead', stage(meadAll, [1, 3, 5, 6].map((n) => n * 3))),
  ];
}

// ---- the library -------------------------------------------------------------------------------------

export interface PropLib {
  /** By the side the wall is on: -z, +x, +z, -x. */
  ladder: PropGeo[];
  ladderFree: PropGeo;
  torchWall: PropGeo[];
  torchFloor: PropGeo;
  torchWallOut: PropGeo[];
  torchFloorOut: PropGeo;
  lanternHang: PropGeo;
  lanternWall: PropGeo[];
  lanternPost: PropGeo;
  lanternHangOut: PropGeo;
  lanternWallOut: PropGeo[];
  lanternPostOut: PropGeo;
  fire: PropGeo;
  /** Of rock, rough as it was dug: [stands on the floor][meets the roof] */
  pillar: PropGeo[][];
  /** A great pillar, by the quarter (see PILLAR_BIG): [quarter][stands on the floor][meets the roof]. */
  pillarBig: PropGeo[][][];
  /** The same three of the stone of the furnace: dressed smooth, and pale. */
  pillarFine: PropGeo[][];
  pillarBigFine: PropGeo[][][];
  stairsFine: PropGeo[];
  /** By the way it climbs: +x, -x, +z, -z. */
  stairs: PropGeo[];
  /** A battlement, of rock and of stone. */
  crenel: PropGeo;
  crenelFine: PropGeo;
  /** Trees: three pines, three broad trees, three birches whose leaves have turned gold; each small, middling and tall; and two of each of those. */
  tree: PropGeo[][];
  /** What grows low: two bushes, two tufts, two stands of flowers, a fern, a mossed stone; two of each. */
  bush: PropGeo[][];
  /** What lies on the ground near to; nothing where the models were not read. */
  scatter: Scatter | null;
  /** The gate's two leaves, left and right, each about its own hinge. */
  gate: THREE.BufferGeometry[];
  /** The leaves of the iron gate, and of the gate of the king. */
  gateIron: THREE.BufferGeometry[];
  gateKing: THREE.BufferGeometry[];
  /** [kind][stage] as geometry, for drawing many at once. */
  piles: THREE.BufferGeometry[][];
  /** The bigger things, each about the middle of its floor with its front towards +z. */
  bench: THREE.BufferGeometry;
  /** Cold, at work, and lit but waiting: by `Fire` in works.ts. */
  forge: THREE.BufferGeometry[];
  /** What shows in a furnace's bins and on its slab, by how much of it there is (see `forgeGoods`). */
  forgeGoods: { coal: THREE.BufferGeometry[]; ore: THREE.BufferGeometry[]; rock: THREE.BufferGeometry[]; bars: THREE.BufferGeometry[]; blocks: THREE.BufferGeometry[] };
  yard: THREE.BufferGeometry;
  /** A trader's table, by what it deals in: rock, coal, iron, wood. */
  tables: THREE.BufferGeometry[];
  awning: THREE.BufferGeometry;
  barrow: THREE.BufferGeometry;
  /** The same three after a robbery, in the same frames; and the star over one who was knocked down. */
  tableWreck: THREE.BufferGeometry;
  awningWreck: THREE.BufferGeometry;
  barrowWreck: THREE.BufferGeometry;
  star: THREE.BufferGeometry;
}

let lib: PropLib | null = null;

export function propLib(): PropLib {
  if (lib) return lib;
  const free = ladder();
  free.translate(0, 0, 0.42);
  // A quarter turn about the upright carries -z to -x, so the turns come out in the order -z, -x, +z, +x.
  const byWall = (t: PropGeo[]): PropGeo[] => [t[0], t[3], t[2], t[1]];
  // Turned a quarter, +x goes to -z; then -x; then +z.
  const flightsOf = (make: () => Geo): PropGeo[] => {
    const st = turns(make);
    return [st[0], st[2], st[3], st[1]];
  };
  // A quarter turn carries the corner at +x, +z to +x, -z; then to -x, -z; then to -x, +z. The quarter
  // whose corner that is: 0, 2, 3, 1.
  const bigsOf = (make: (foot: boolean, head: boolean) => Geo): PropGeo[][][] => {
    const quarter = (foot: boolean, head: boolean): PropGeo[] => {
      const t = turns(() => make(foot, head));
      return [t[0], t[3], t[1], t[2]];
    };
    const q = [[quarter(false, false), quarter(false, true)], [quarter(true, false), quarter(true, true)]];
    return [0, 1, 2, 3].map((k) => [[q[0][0][k], q[0][1][k]], [q[1][0][k], q[1][1][k]]]);
  };
  const pillarsOf = (make: (foot: boolean, head: boolean) => Geo): PropGeo[][] => [
    [flatten(make(false, false)), flatten(make(false, true))],
    [flatten(make(true, false)), flatten(make(true, true))],
  ];
  const heaps = piles();
  lib = {
    ladder: byWall(turns(ladder)),
    ladderFree: flatten(free),
    torchWall: byWall(turns(() => torchWall(true))),
    torchFloor: flatten(torchFloor(true)),
    torchWallOut: byWall(turns(() => torchWall(false))),
    torchFloorOut: flatten(torchFloor(false)),
    lanternHang: flatten(lanternHang(true)),
    lanternWall: byWall(turns(() => lanternWall(true))),
    lanternPost: flatten(lanternPost(true)),
    lanternHangOut: flatten(lanternHang(false)),
    lanternWallOut: byWall(turns(() => lanternWall(false))),
    lanternPostOut: flatten(lanternPost(false)),
    fire: flatten(campFire()),
    pillar: pillarsOf(pillarRaw),
    pillarBig: bigsOf(pillarBigRaw),
    stairs: flightsOf(stairsRaw),
    pillarFine: pillarsOf(pillar).map((row) => row.map(pale)),
    pillarBigFine: bigsOf(pillarBig).map((a) => a.map((row) => row.map(pale))),
    stairsFine: flightsOf(stairs).map(pale),
    crenel: flatten(crenelRaw()),
    crenelFine: pale(flatten(crenel())),
    tree: [0, 1, 2].map((n) => TWICE.map((w) => grown(pine(n, w), 0.55))).concat(
      [0, 1, 2].map((n) => TWICE.map((w) => grown(broad(n, false, w), 0.5))),
      [0, 1, 2].map((n) => TWICE.map((w) => grown(broad(n, true, w), 0.5))),
    ),
    bush: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => TWICE.map((w) => grown(lowGrowth(k, w), k < 2 ? 0.25 : k === 7 ? 0 : 0.9))),
    scatter: landScatter(),
    gate: [gateLeaf(-1), gateLeaf(1)],
    gateIron: [gateLeafIron(-1, false), gateLeafIron(1, false)],
    gateKing: [gateLeafIron(-1, true), gateLeafIron(1, true)],
    piles: heaps,
    bench: bench(),
    forge: [forge(COLD), forge(WORKING), forge(WAITING)],
    forgeGoods: forgeGoods(),
    yard: yardFence(),
    tables: [0, 1, 2, 3].map(stallTable),
    awning: stallAwning(),
    barrow: barrow(),
    tableWreck: stallWreck(),
    awningWreck: awningWreck(),
    barrowWreck: barrowWreck(),
    star: dizzyStar(),
  };
  return lib;
}

/** A model for drawing many of, as plain numbers: worked out once and kept. */
const flat = new Map<THREE.BufferGeometry, PropGeo>();
export function flatOf(g: THREE.BufferGeometry): PropGeo {
  let f = flat.get(g);
  if (!f) {
    f = flatten(g);
    flat.set(g, f);
  }
  return f;
}
