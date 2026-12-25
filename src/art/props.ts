// What stands in a cell and is not a cube of rock: ladders, lights, pillars, stairs, the furnace, the gate's
// doors. Each is modelled once, about the middle of the floor of its cell, and turned to face each way.
import * as THREE from 'three';
import { ball, boulder, box, cone, cyl, dress, ico, jitter, model, topTint, torus, type Geo } from './kit';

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
  return model(parts, false);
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

/** A pine: tiers of boughs up a straight stem. */
function pine(size: number): Geo {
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
function broad(size: number, gold: boolean): Geo {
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
function lowGrowth(kind: number): Geo {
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
  /** Trees: three pines, three broad trees, three whose leaves have turned gold; each small, middling and tall. */
  tree: PropGeo[];
  /** What grows low: two bushes, two tufts, two stands of flowers, a fern, a mossed stone. */
  bush: PropGeo[];
  /** The gate's two leaves, left and right, each about its own hinge. */
  gate: THREE.BufferGeometry[];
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
    tree: [0, 1, 2].map((n) => grown(pine(n), 0.55)).concat([0, 1, 2].map((n) => grown(broad(n, false), 0.5)), [0, 1, 2].map((n) => grown(broad(n, true), 0.5))),
    bush: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => grown(lowGrowth(k), k < 2 ? 0.25 : k === 7 ? 0 : 0.9)),
    gate: [gateLeaf(-1), gateLeaf(1)],
    piles: piles(),
  };
  return lib;
}
