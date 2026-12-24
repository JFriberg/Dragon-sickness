// What stands in a cell and is not a cube of rock: ladders, lights, pillars, stairs, the furnace, the gate's
// doors. Each is modelled once, about the middle of the floor of its cell, and turned to face each way.
import * as THREE from 'three';
import { ball, box, cone, cyl, ico, model, type Geo } from './kit';

export const C = {
  wood: 0x7d5c3d,
  woodDark: 0x5a4029,
  woodPale: 0x9a7650,
  iron: 0x3c4048,
  ironDark: 0x25282e,
  stone: 0xb2ac9e,
  stoneDark: 0x8c877c,
  stoneWarm: 0x9c8f7c,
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
const stone = { c: C.stone, vary: 0.09 };
const stoneD = { c: C.stoneDark, vary: 0.09 };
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

/** The four ways a thing can face: as modelled, and turned by quarter turns about the upright. */
function turns(make: () => Geo): PropGeo[] {
  const out: PropGeo[] = [];
  for (let r = 0; r < 4; r++) out.push(flatten(make().rotateY((r * Math.PI) / 2)));
  return out;
}

// ---- climbing ----------------------------------------------------------------------------------------

/** A ladder against the wall on the -z side of its cell. */
function ladder(): Geo {
  const parts: Geo[] = [];
  for (const x of [-0.23, 0.23]) parts.push(at(box(0.07, 1.0, 0.06, wood), x, 0.5, -0.42));
  for (const y of [0.17, 0.5, 0.83]) parts.push(at(box(0.52, 0.05, 0.05, woodD), 0, y, -0.42));
  return model(parts, false);
}

function scaffold(): Geo {
  const parts: Geo[] = [];
  for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) parts.push(at(box(0.07, 1.0, 0.07, wood), x, 0.5, z));
  for (const z of [-0.42, 0.42]) parts.push(at(box(0.84, 0.05, 0.05, woodD), 0, 0.92, z));
  for (const x of [-0.42, 0.42]) parts.push(at(box(0.05, 0.05, 0.84, woodD), x, 0.92, 0));
  // Rungs up one side, and a brace across another.
  for (const y of [0.2, 0.56]) parts.push(at(box(0.84, 0.045, 0.045, woodD), 0, y, -0.42));
  parts.push(at(box(0.04, 0.045, 1.1, { c: C.woodPale, vary: 0.1 }).rotateX(0.72), 0.42, 0.5, 0));
  return model(parts, false);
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
  return model(parts, false);
}

/** A torch on a stand, where there is no wall to hang it on. */
function torchFloor(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(cyl(0.16, 0.2, 0.05, 8, iron), 0, 0.025, 0));
  parts.push(at(cyl(0.03, 0.03, 0.8, 6, iron), 0, 0.42, 0));
  parts.push(at(cyl(0.085, 0.045, 0.1, 8, iron), 0, 0.85, 0));
  parts.push(at(cyl(0.05, 0.05, 0.08, 6, { c: lit ? 0x2a1c12 : 0x16110d }), 0, 0.9, 0));
  if (lit) parts.push(...flame(0, 0.92, 0, 1.1));
  return model(parts, false);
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
  return model([at(cyl(0.012, 0.012, 0.36, 4, iron), 0, 0.82, 0), ...lanternBody(0.3, lit)], false);
}

/** A lantern on an arm from the wall at -z. */
function lanternWall(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(box(0.12, 0.22, 0.04, iron), 0, 0.78, -0.48));
  parts.push(at(box(0.035, 0.035, 0.36, iron), 0, 0.84, -0.3));
  parts.push(at(cyl(0.012, 0.012, 0.12, 4, iron), 0, 0.77, -0.14));
  for (const g of lanternBody(0.36, lit)) parts.push(g.translate(0, 0, -0.14));
  return model(parts, false);
}

/** A lantern on a post. */
function lanternPost(lit: boolean): Geo {
  const parts: Geo[] = [];
  parts.push(at(cyl(0.14, 0.18, 0.05, 8, iron), 0, 0.025, 0));
  parts.push(at(cyl(0.03, 0.03, 0.56, 6, iron), 0, 0.3, 0));
  parts.push(...lanternBody(0.58, lit));
  return model(parts, false);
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
  return model(parts, false);
}

// ---- masonry -----------------------------------------------------------------------------------------

/** One level of a pillar: `foot` and `head` say whether it stands on the floor and whether it meets the roof. */
function pillar(foot: boolean, head: boolean): Geo {
  const parts: Geo[] = [];
  const y0 = foot ? 0.22 : 0, y1 = head ? 0.74 : 1;
  parts.push(at(cyl(0.3, 0.3, y1 - y0, 8, stone), 0, (y0 + y1) / 2, 0));
  if (foot) {
    parts.push(at(box(0.94, 0.12, 0.94, stoneD), 0, 0.06, 0));
    parts.push(at(cyl(0.34, 0.42, 0.1, 8, stone), 0, 0.17, 0));
  }
  if (head) {
    parts.push(at(cyl(0.44, 0.31, 0.14, 8, stone), 0, 0.81, 0));
    parts.push(at(box(0.96, 0.12, 0.96, stoneD), 0, 0.94, 0));
    // A band of old writing under the capital, that never quite goes dark.
    parts.push(at(cyl(0.308, 0.308, 0.035, 8, { c: C.rune, glow: 0.7 }, true), 0, 0.68, 0));
  } else if (!foot) {
    parts.push(at(cyl(0.315, 0.315, 0.05, 8, stoneD, true), 0, 0.5, 0));
  }
  return model(parts, false);
}

/** A flight that climbs towards +x. */
function stairs(): Geo {
  const parts: Geo[] = [];
  for (let i = 0; i < 4; i++) parts.push(at(box(0.25, (i + 1) * 0.25, 1, { c: i % 2 ? C.stone : 0xa9a395, vary: 0.07 }), -0.375 + i * 0.25, (i + 1) * 0.125, 0));
  return model(parts, false);
}

/** The furnace, its mouth towards +z. */
function furnace(): Geo {
  const parts: Geo[] = [];
  const brick = { c: 0x8a8378, vary: 0.12 };
  parts.push(at(box(0.98, 0.3, 0.98, { c: 0x7b756b, vary: 0.1 }), 0, 0.15, 0));
  parts.push(at(box(0.9, 0.42, 0.9, brick), 0, 0.51, 0));
  parts.push(at(cyl(0.3, 0.44, 0.2, 8, brick), 0, 0.82, 0));
  parts.push(at(cyl(0.2, 0.24, 0.1, 8, { c: 0x4a4640, vary: 0.1 }), 0, 0.95, 0));
  // The mouth, and the fire in it.
  parts.push(at(box(0.44, 0.3, 0.05, { c: C.ember, glow: 1.9 }), 0, 0.47, 0.44));
  parts.push(at(box(0.3, 0.16, 0.06, { c: C.flameCore, glow: 2.8 }), 0, 0.42, 0.445));
  parts.push(at(box(0.56, 0.07, 0.1, iron), 0, 0.66, 0.44));
  parts.push(at(box(0.07, 0.36, 0.1, iron), -0.27, 0.47, 0.44));
  parts.push(at(box(0.07, 0.36, 0.1, iron), 0.27, 0.47, 0.44));
  // The plate the bars are set down on.
  parts.push(at(box(0.5, 0.05, 0.22, iron), 0, 0.325, 0.6));
  return model(parts, false);
}

/** One leaf of the gate, four cells tall, standing open. `side` is -1 for the left leaf and 1 for the right. */
function door(side: number): Geo {
  const parts: Geo[] = [];
  const x = -side * 0.36;
  for (let i = 0; i < 5; i++) parts.push(at(box(0.13, 3.9, 0.285, { c: i % 2 ? 0x4c3a28 : 0x574330, vary: 0.08 }), x, 1.95, -0.42 + i * 0.29));
  for (const y of [0.5, 1.95, 3.4]) parts.push(at(box(0.17, 0.16, 1.5, iron), x, y, 0.16));
  for (const y of [0.5, 1.95, 3.4]) for (let i = 0; i < 4; i++) parts.push(at(ball(0.035, { c: C.bar, metal: 0.9 }, 5, 4), x - side * 0.09, y, -0.36 + i * 0.36));
  const ring = cyl(0.1, 0.1, 0.03, 10, { c: C.bar, metal: 0.9 }, true);
  ring.rotateZ(Math.PI / 2);
  parts.push(at(ring, x - side * 0.1, 1.5, 0.72));
  // A rune on the inner face.
  parts.push(at(box(0.02, 0.5, 0.06, { c: C.rune, glow: 1.2 }), x - side * 0.075, 2.5, 0.16));
  parts.push(at(box(0.02, 0.06, 0.34, { c: C.rune, glow: 1.2 }), x - side * 0.075, 2.62, 0.16));
  return model(parts, false);
}

// ---- stores ------------------------------------------------------------------------------------------

/** What lies on a stockpile cell, at four stages of fullness, for each kind of thing. */
function piles(): Geo[][] {
  const stageOf = (items: Geo[][]): Geo[] => items.map((list) => model(list.map((g) => g.clone()), false));
  // Thirty-odd things to a full cell, laid three by three and heaped in layers that draw in as they rise.
  const grid = (count: number, make: (i: number, x: number, y: number, z: number) => Geo): Geo[][] => {
    const all: Geo[] = [];
    for (let i = 0; i < count; i++) {
      const layer = Math.floor(i / 9), k = i % 9;
      const sx = (k % 3) - 1, sz = Math.floor(k / 3) - 1;
      const shrink = 1 - layer * 0.22;
      all.push(make(i, sx * 0.28 * shrink, layer, sz * 0.28 * shrink));
    }
    return [1, 2, 3, 4].map((s) => all.slice(0, Math.ceil((count * s) / 4)));
  };
  const lump = (c1: number, c2: number, extra: object = {}) => (i: number, x: number, layer: number, z: number): Geo => {
    const r = 0.13 + ((i * 7) % 5) * 0.012;
    return at(ico(r, 0, { c: i % 2 ? c1 : c2, vary: 0.16, ...extra }), x + (((i * 13) % 7) - 3) * 0.012, 0.11 + layer * 0.19, z + (((i * 5) % 7) - 3) * 0.012);
  };
  const stoneP = grid(18, (i, x, layer, z) => at(box(0.25, 0.19, 0.25, { c: i % 3 === 0 ? 0x8b877f : i % 3 === 1 ? 0x9a958b : 0x7e7a73, vary: 0.1 }).rotateY(((i * 37) % 10) * 0.05), x, 0.1 + layer * 0.2, z));
  const coalP = grid(24, lump(0x17181c, 0x0e0f12, { rough: 0.35 }));
  const oreP = grid(24, lump(0x8a4a2c, 0x5f5a58));
  const barP = grid(18, (i, x, layer, z) => {
    const cross = layer % 2 === 1;
    const g = box(0.24, 0.07, 0.085, { c: i % 2 ? 0x767d89 : 0x666c77, metal: 0.85, rough: 0.4 });
    if (cross) g.rotateY(Math.PI / 2);
    const k = i % 9;
    return at(g, ((k % 3) - 1) * 0.27, 0.04 + layer * 0.075, (Math.floor(k / 3) - 1) * 0.27);
  });
  const goldP = grid(27, lump(0xf6b21a, 0xffcf3a, { metal: 0.9, rough: 0.3, glow: 0.16 }));
  return [stageOf(stoneP), stageOf(coalP), stageOf(oreP), stageOf(barP), stageOf(goldP)];
}
// ---- the library -------------------------------------------------------------------------------------

export interface PropLib {
  /** By the side the wall is on: -z, +x, +z, -x. */
  ladder: PropGeo[];
  ladderFree: PropGeo;
  scaffold: PropGeo;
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
  /** [stands on the floor][meets the roof] */
  pillar: PropGeo[][];
  /** By the way it climbs: +x, -x, +z, -z. */
  stairs: PropGeo[];
  /** By the side its mouth is on: +z, +x, -z, -x. */
  furnace: PropGeo[];
  doorL: PropGeo;
  doorR: PropGeo;
  /** [kind][stage] as geometry, for drawing many at once. */
  piles: THREE.BufferGeometry[][];
}

let lib: PropLib | null = null;

export function propLib(): PropLib {
  if (lib) return lib;
  const free = ladder();
  free.translate(0, 0, 0.42);
  // A quarter turn about the upright carries -z to -x, so the turns come out in the order -z, -x, +z, +x.
  const byWall = (t: PropGeo[]): PropGeo[] => [t[0], t[3], t[2], t[1]];
  const st = turns(stairs);
  const fu = turns(furnace);
  lib = {
    ladder: byWall(turns(ladder)),
    ladderFree: flatten(free),
    scaffold: flatten(scaffold()),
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
    pillar: [
      [flatten(pillar(false, false)), flatten(pillar(false, true))],
      [flatten(pillar(true, false)), flatten(pillar(true, true))],
    ],
    // Turned a quarter, +x goes to -z; then -x; then +z.
    stairs: [st[0], st[2], st[3], st[1]],
    // Turned a quarter, +z goes to +x; then -z; then -x.
    furnace: [fu[0], fu[1], fu[2], fu[3]],
    doorL: flatten(door(-1)),
    doorR: flatten(door(1)),
    piles: piles(),
  };
  return lib;
}
