// A dwarf, in pieces: each piece is modelled about the joint it turns on, so that whoever draws it can
// swing the arms and legs and turn the head. It faces +z and stands with its feet at the origin.
import * as THREE from 'three';
import { ball, boulder, box, cone, cyl, ico, lathe, model, taper, topTint, torus, type Geo } from './kit';
import { made } from './models';
import { DRESSED, FINE_STONE } from './stone';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

export interface DwarfParts {
  /** Tunic and mantle: takes the dwarf's own colour. */
  body: Geo;
  /** Belt, buckle, pouch and the strap of the pack: leather and brass, the same on all. */
  gear: Geo;
  /** Head, nose, ears and eyes, about the neck. */
  head: Geo;
  /** What is worn on the head, about the neck: an iron cap with a stone in its brow, a hood (takes the dwarf's colour), a leather cap. */
  hats: Geo[];
  /** Beard, moustache and brows, about the neck: takes the colour of its hair. Long, forked, or broad. */
  beards: Geo[];
  /** A sleeve, hanging from the shoulder at the origin: takes the dwarf's colour. */
  arm: Geo;
  /** The bracer and the hand at the end of it. */
  hand: Geo;
  /** A leg, in three: the thigh hanging from the hip, the shin from the knee, the boot from the ankle - each about its own joint. */
  thigh: Geo;
  shin: Geo;
  boot: Geo;
  /** The pick, as held in a hand of the arm above. */
  pick: Geo;
  /** A hammer, held the same way: for building. */
  hammer: Geo;
  /** And an axe: for felling. */
  axe: Geo;
  /** The bag on its back: for its tools, and for what it has made at the bench. */
  pack: Geo;
  /** The pick when it is not in hand: strapped across the bag, its head over the right shoulder. */
  pickBack: Geo;
  /** A ladder strapped upright behind the bag. */
  ladderBack: Geo;
  /** What it carries in its arms, by `LOAD`: baskets of coal, ore and gold ore, an ingot of iron, rock, stone, logs, a nugget of gold, a coffer of coin. */
  loads: Geo[];
  /** The lantern at its belt, about the ring it hangs by. */
  lantern: Geo;
  /** A hood, for one who has come up the road and not yet been let in. */
  hood: Geo;
}

/** Where the joints are, from the feet. */
export const JOINT = {
  shoulderX: 0.315,
  shoulderY: 0.9,
  hipX: 0.115,
  hipY: 0.42,
  /** How far below the hip the knee is, and the ankle: a leg bends at both, to squat with its feet flat. */
  knee: 0.2,
  ankle: 0.345,
  neckY: 0.95,
  /** Where the lantern hangs: at the left hip, a little forward. */
  lampX: -0.33,
  lampY: 0.56,
  lampZ: 0.07,
};

/** What a dwarf can have in its arms: the place of each in `DwarfParts.loads`. A basket is a little full, or heaped. */
export const LOAD = { coal: 0, coalFull: 1, ore: 2, oreFull: 3, gold: 4, goldFull: 5, iron: 6, rock: 7, stone: 8, wood: 9, nugget: 10, coins: 11, mead: 12 } as const;

/**
 * How each of them is carried: how high its underside is and how far before the dwarf its middle, as it
 * is modelled; how far forward the arms are swung to hold it, and how far in; and whether it goes on the
 * shoulder and not before the body.
 */
export interface Carry {
  y: number;
  z: number;
  hold: number;
  roll: number;
  shoulder: boolean;
}
const BASKET: Carry = { y: 0.47, z: 0.37, hold: -0.96, roll: 0, shoulder: false };
export const CARRY: readonly Carry[] = [
  BASKET, BASKET, BASKET, BASKET, BASKET, BASKET,
  { y: 0.535, z: 0.34, hold: -1.02, roll: 0.2, shoulder: false },
  { y: 0.47, z: 0.33, hold: -0.98, roll: 0.14, shoulder: false },
  { y: 0.49, z: 0.33, hold: -0.98, roll: 0.16, shoulder: false },
  { y: 1.005, z: 0, hold: -2.3, roll: 0, shoulder: true },
  { y: 0.535, z: 0.34, hold: -1.02, roll: 0.2, shoulder: false },
  { y: 0.5, z: 0.33, hold: -0.98, roll: 0.16, shoulder: false },
  { y: 1.0, z: 0, hold: -2.3, roll: 0, shoulder: true },
];

let parts: DwarfParts | null = null;

export function dwarfParts(): DwarfParts {
  if (parts) return parts;
  const cloth = { c: 0xf2f2f2, vary: 0.06, rough: 0.9 };
  const clothDark = { c: 0xb4b4b4, vary: 0.07, rough: 0.9 };
  const leather = { c: 0x4a3423, vary: 0.08 };
  const leatherDark = { c: 0x2e2118, vary: 0.08 };
  const skin = { c: 0xc98f6b, vary: 0.03 };
  const iron = { c: 0x596069, metal: 0.85, rough: 0.4, vary: 0.04 };
  const ironDark = { c: 0x3d424a, metal: 0.85, rough: 0.45 };
  const brass = { c: 0xd8a640, metal: 0.9, rough: 0.35 };
  const hair = { c: 0xf0f0f0, vary: 0.1 };
  const hairDark = { c: 0xa8a8a8, vary: 0.08 };
  const wood = { c: 0x7d5c3d, vary: 0.1 };
  const noAO = { dist: 0.3, strength: 0.5, ground: null };

  // The trunk: broad, wider at the shoulder than the hip, with a skirt to the tunic and a short mantle
  // over the shoulders.
  const mantle = cyl(0.25, 0.385, 0.19, 10, clothDark);
  mantle.scale(1, 1, 0.74);
  const body = model(
    [
      at(taper(box(0.5, 0.48, 0.32, cloth, 0.05), 1.12, 1.06), 0, 0.68, 0),
      at(taper(box(0.55, 0.19, 0.36, cloth, 0.03), 0.9, 0.9), 0, 0.41, 0),
      at(mantle, 0, 0.865, 0),
      at(cyl(0.11, 0.15, 0.08, 8, cloth), 0, 0.95, 0),
      // A line of stitching down the front.
      at(box(0.035, 0.3, 0.02, clothDark), 0, 0.68, 0.168),
    ],
    { dist: 0.5, strength: 0.75, ground: null },
  );

  const strap = box(0.07, 0.62, 0.03, leather, 0.01);
  strap.rotateZ(0.62);
  const gear = model(
    [
      at(box(0.56, 0.08, 0.37, leatherDark, 0.015), 0, 0.515, 0),
      at(box(0.1, 0.1, 0.03, brass), 0, 0.515, 0.19),
      at(box(0.13, 0.13, 0.09, leather, 0.025), 0.25, 0.45, 0.12),
      at(box(0.03, 0.03, 0.02, brass), 0.25, 0.47, 0.17),
      at(strap, 0, 0.74, 0.172),
      // The ring the lantern hangs by.
      at(torus(0.03, 0.009, 8, 4, ironDark), JOINT.lampX + 0.03, JOINT.lampY + 0.02, JOINT.lampZ),
    ],
    noAO,
  );

  // The head, about the neck.
  const NK = JOINT.neckY;
  const head = model(
    [
      at(ball(0.168, skin, 10, 8).scale(1, 0.95, 0.98), 0, 1.075 - NK, 0),
      at(ball(0.058, { c: 0xbd8160 }, 7, 5).scale(1, 0.9, 1.1), 0, 1.045 - NK, 0.168),
      at(ball(0.045, { c: 0xc0876a }, 5, 4).scale(0.5, 1, 0.8), -0.165, 1.07 - NK, 0.0),
      at(ball(0.045, { c: 0xc0876a }, 5, 4).scale(0.5, 1, 0.8), 0.165, 1.07 - NK, 0.0),
      // Eyes, deep under the brows: dark, with a point of light in each.
      at(box(0.04, 0.026, 0.02, { c: 0x1a1512, vary: 0 }), -0.064, 1.092 - NK, 0.153),
      at(box(0.04, 0.026, 0.02, { c: 0x1a1512, vary: 0 }), 0.064, 1.092 - NK, 0.153),
      at(box(0.012, 0.012, 0.01, { c: 0xfff4d8, glow: 0.5, vary: 0 }), -0.058, 1.097 - NK, 0.164),
      at(box(0.012, 0.012, 0.01, { c: 0xfff4d8, glow: 0.5, vary: 0 }), 0.07, 1.097 - NK, 0.164),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );

  const cap: [number, number][] = [
    [0.192, 0],
    [0.19, 0.05],
    [0.158, 0.125],
    [0.09, 0.172],
    [0, 0.186],
  ];
  const ironCap = model(
    [
      at(lathe(cap, 9, iron, 'none'), 0, 1.1 - NK, 0),
      at(cyl(0.2, 0.2, 0.035, 9, ironDark), 0, 1.105 - NK, 0),
      at(box(0.035, 0.2, 0.34, ironDark, 0.01), 0, 1.2 - NK, 0),
      // The stone in the brow of the cap: it is by this that they are seen in the dark.
      at(ico(0.036, 0, { c: 0x7ff5ea, glow: 1.3, vary: 0 }), 0, 1.165 - NK, 0.178),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );
  // A hood of the dwarf's own cloth, with a point that hangs back.
  const point = cone(0.1, 0.3, 7, cloth);
  point.rotateX(-1.0);
  const clothHood = model(
    [
      at(lathe([[0.2, 0], [0.205, 0.07], [0.175, 0.15], [0.1, 0.2], [0, 0.215]], 9, cloth, 'none'), 0, 1.085 - NK, -0.012),
      at(point, 0, 1.24 - NK, -0.15),
      at(cyl(0.215, 0.2, 0.05, 9, clothDark), 0, 1.09 - NK, -0.005),
      at(cyl(0.2, 0.26, 0.1, 9, cloth), 0, 0.99 - NK, -0.03),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );
  // A leather cap with a rim of fur and flaps over the ears.
  const fur = { c: 0x9c8a70, vary: 0.14 };
  const leatherCap = model(
    [
      at(lathe([[0.19, 0], [0.18, 0.08], [0.13, 0.15], [0, 0.18]], 9, leather, 'none'), 0, 1.11 - NK, 0),
      at(cyl(0.205, 0.205, 0.07, 9, fur), 0, 1.115 - NK, 0),
      at(box(0.05, 0.13, 0.13, leather, 0.02), -0.185, 1.04 - NK, -0.01),
      at(box(0.05, 0.13, 0.13, leather, 0.02), 0.185, 1.04 - NK, -0.01),
      at(ball(0.035, fur, 5, 4), 0, 1.3 - NK, 0),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );

  const brows = (): Geo[] => [at(box(0.1, 0.034, 0.045, hair), -0.07, 1.122 - NK, 0.15), at(box(0.1, 0.034, 0.045, hair), 0.07, 1.122 - NK, 0.15)];
  const whisker = (side: number): Geo => {
    const c = cone(0.05, 0.2, 5, hair);
    c.rotateZ(side * 1.9);
    return at(c, side * 0.1, 1.0 - NK, 0.16);
  };
  // Long, and bound with a band near its end.
  const longCone = cone(0.168, 0.46, 7, hair);
  longCone.rotateX(Math.PI).scale(1, 1, 0.62);
  const beardLong = model(
    [
      at(longCone, 0, 0.81 - NK, 0.115),
      at(box(0.3, 0.15, 0.1, hair, 0.03), 0, 0.985 - NK, 0.07),
      at(cyl(0.062, 0.052, 0.045, 6, hairDark), 0, 0.66 - NK, 0.115),
      whisker(-1),
      whisker(1),
      ...brows(),
    ],
    noAO,
  );
  // Forked: two braids, each with its band.
  const braid = (side: number): Geo[] => {
    const c = cone(0.095, 0.4, 6, hair);
    c.rotateX(Math.PI).scale(1, 1, 0.7);
    c.rotateZ(side * 0.2);
    return [at(c, side * 0.095, 0.82 - NK, 0.12), at(cyl(0.045, 0.04, 0.04, 6, hairDark), side * 0.125, 0.7 - NK, 0.12)];
  };
  const beardForked = model([...braid(-1), ...braid(1), at(box(0.3, 0.15, 0.1, hair, 0.03), 0, 0.985 - NK, 0.07), whisker(-1), whisker(1), ...brows()], noAO);
  // Broad and bushy, over the whole chest.
  const bib = lathe([[0.02, 0], [0.17, 0.08], [0.2, 0.2], [0.17, 0.3], [0.1, 0.34]], 8, hair, 'bottom');
  bib.scale(1, 1, 0.6);
  const beardBroad = model(
    [at(bib, 0, 0.7 - NK, 0.1), at(box(0.32, 0.16, 0.11, hair, 0.03), 0, 0.985 - NK, 0.07), at(ball(0.07, hair, 6, 5).scale(1.5, 0.7, 0.7), 0, 1.005 - NK, 0.17), ...brows()],
    noAO,
  );

  const arm = model([at(ball(0.098, cloth, 7, 5), 0, -0.01, 0), at(cyl(0.082, 0.072, 0.25, 7, cloth), 0, -0.14, 0), at(cyl(0.08, 0.08, 0.035, 7, clothDark), 0, -0.262, 0)], noAO);
  const hand = model(
    [
      at(cyl(0.066, 0.074, 0.15, 7, leather), 0, -0.34, 0),
      at(cyl(0.078, 0.078, 0.025, 7, leatherDark), 0, -0.28, 0),
      at(ball(0.07, skin, 6, 5).scale(1, 0.9, 1.05), 0, -0.445, 0.005),
      at(box(0.04, 0.05, 0.05, skin, 0.015), 0.0, -0.455, 0.06),
    ],
    noAO,
  );

  // A leg, in three: each piece is round where it meets the next, so that the leg is whole however it is bent.
  const KN = JOINT.knee, AN = JOINT.ankle;
  const hose = { c: 0x4a3c2e, vary: 0.06 }, hide = { c: 0x2b2019, vary: 0.06 };
  const thigh = (): Geo => model([at(cyl(0.1, 0.096, KN + 0.02, 7, hose), 0, -KN / 2 + 0.01, 0), at(ball(0.098, hose, 7, 5), 0, -KN, 0)], noAO);
  const shin = (): Geo =>
    model([at(cyl(0.1, 0.094, AN - KN, 7, hide), 0, -(AN - KN) / 2, 0), at(cyl(0.108, 0.104, 0.05, 7, { c: 0x3a2b20, vary: 0.06 }), 0, -0.03, 0), at(ball(0.094, hide, 7, 5), 0, -(AN - KN), 0)], noAO);
  const boot = (): Geo => model([at(box(0.185, 0.11, 0.27, hide, 0.03), 0, AN - 0.365, 0.035), at(box(0.17, 0.05, 0.08, { c: 0x4d4f55, metal: 0.7, rough: 0.5 }, 0.015), 0, AN - 0.395, 0.14)], noAO);

  // Held in the fist, the haft running forward and up.
  const haft = cyl(0.02, 0.022, 0.66, 5, wood);
  haft.rotateX(Math.PI / 2);
  const tine = (up: number): Geo => {
    const c = cone(0.038, 0.2, 5, iron);
    if (up < 0) c.rotateX(Math.PI);
    return at(c, 0, -0.43 + up * 0.11, 0.5);
  };
  const pick = model([at(haft, 0, -0.43, 0.2), tine(1), tine(-1), at(box(0.06, 0.07, 0.07, iron, 0.01), 0, -0.43, 0.5)], false);

  const haft2 = cyl(0.02, 0.022, 0.42, 5, wood);
  haft2.rotateX(Math.PI / 2);
  const hammer = model([at(haft2, 0, -0.43, 0.12), at(box(0.09, 0.16, 0.09, iron, 0.015), 0, -0.43, 0.33)], false);

  // The axe: a broad bit on one side of the haft's end, its edge ground bright.
  const haft3 = cyl(0.02, 0.022, 0.6, 5, wood);
  haft3.rotateX(Math.PI / 2);
  const axe = model(
    [
      at(haft3, 0, -0.43, 0.18),
      at(box(0.04, 0.16, 0.15, iron, 0.012), 0, -0.49, 0.42),
      at(box(0.022, 0.035, 0.17, { c: 0xc2c8cf, metal: 0.9, rough: 0.28 }, 0.006), 0, -0.585, 0.42),
    ],
    false,
  );

  const roll = cyl(0.075, 0.075, 0.36, 7, { c: 0x6a5a3c, vary: 0.08 });
  roll.rotateZ(Math.PI / 2);
  const pack = model(
    [at(box(0.36, 0.36, 0.2, { c: 0x5c4630, vary: 0.08 }, 0.04), 0, 0.72, -0.27), at(roll, 0, 0.95, -0.27), at(box(0.3, 0.1, 0.05, leather, 0.01), 0, 0.66, -0.375)],
    noAO,
  );

  // The pick, put away: its haft slants across the bag, and its head stands over the right shoulder.
  const stow = (g: Geo): Geo => at(g.rotateZ(-0.5), 0, 0.72, -0.395);
  const tineB = (side: number): Geo => at(cone(0.036, 0.19, 5, iron).rotateZ(-side * (Math.PI / 2)), side * 0.115, 0.32, 0);
  const pickBack = model([stow(cyl(0.02, 0.022, 0.66, 5, wood)), stow(tineB(1)), stow(tineB(-1)), stow(at(box(0.07, 0.065, 0.065, iron, 0.01), 0, 0.32, 0))], false);

  // A ladder on its back: as long as the dwarf is tall, so that it stands over its head.
  const rail = { c: 0x7d5c3d, vary: 0.1 }, rung = { c: 0x5a4029, vary: 0.1 };
  const ladderParts: Geo[] = [at(box(0.045, 1.0, 0.05, rail), -0.17, 0.8, -0.44), at(box(0.045, 1.0, 0.05, rail), 0.17, 0.8, -0.44)];
  for (let k = 0; k < 4; k++) ladderParts.push(at(box(0.34, 0.035, 0.035, rung), 0, 0.43 + k * 0.25, -0.44));
  const ladderBack = model(ladderParts, false);

  // ---- what it carries in its arms ---------------------------------------------------------------------
  // A basket, wide and woven, held before it by a loop at either side: for coal, for ore, for gold.
  const wicker = { c: 0xb08a4e, vary: 0.1 }, wickerD = { c: 0x8a6838, vary: 0.1 };
  const rr = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;
  const basket = (): Geo[] => {
    const out: Geo[] = [
      lathe([[0.15, 0], [0.19, 0.09], [0.213, 0.18], [0.225, 0.26]], 10, wicker, 'bottom'),
      // The weave: a band of darker withies round its middle and its foot, and a thick rim.
      at(cyl(0.197, 0.178, 0.04, 10, wickerD, true), 0, 0.07, 0),
      at(cyl(0.218, 0.207, 0.04, 10, wickerD, true), 0, 0.17, 0),
      at(torus(0.226, 0.022, 10, 5, wickerD), 0, 0.262, 0),
      // What is in it lies on a dark floor, so that the inside is never seen through.
      at(cyl(0.2, 0.2, 0.012, 10, { c: 0x2a2018 }), 0, 0.17, 0),
    ];
    for (const sx of [-1, 1]) out.push(at(torus(0.05, 0.014, 8, 4, wickerD).rotateX(Math.PI / 2).rotateY(Math.PI / 2), sx * 0.25, 0.27, 0));
    return out;
  };
  /** A basket with something in it: a few lumps in its bottom, or heaped over the rim. */
  const basketOf = (full: boolean, lump: (i: number) => Geo): Geo => {
    const g: Geo[] = basket();
    const n = full ? 12 : 6;
    for (let i = 0; i < n; i++) {
      // A ring of six low down; then, heaped, a ring of four over them and two on top.
      const ring = i < 6 ? 0 : i < 10 ? 1 : 2;
      const count = [6, 4, 2][ring], k = i - [0, 6, 10][ring];
      const a = (k / count) * Math.PI * 2 + ring * 0.6, rad = [0.115, 0.085, 0.035][ring];
      const y = (full ? 0.255 : 0.2) + ring * 0.062;
      g.push(at(lump(i).rotateY(rr(i, 3) * 6).rotateX(rr(i, 4) * 3), Math.cos(a) * rad, y, Math.sin(a) * rad));
    }
    if (full) g.push(at(lump(13), 0, 0.26, 0));
    const m = model(g, { dist: 0.14, strength: 0.5, ground: null });
    m.scale(1, 1, 0.84).translate(0, BASKET.y, BASKET.z);
    return m;
  };
  const coalLump = (i: number): Geo => ico(0.062 + rr(i, 5) * 0.022, 0, i % 4 === 0 ? { c: 0x2c2e36, metal: 0.6, rough: 0.25 } : { c: i % 2 ? 0x15161a : 0x0c0d10, vary: 0.2, rough: 0.5 });
  const oreLump = (i: number): Geo => {
    const g = boulder(0.14 + rr(i, 5) * 0.04, 0.11 + rr(i, 6) * 0.03, 0.12 + rr(i, 7) * 0.04, 4, i + 3, { c: i % 3 === 0 ? 0x6a6660 : i % 3 === 1 ? 0x93502e : 0x7a4228, vary: 0.16 });
    return i % 3 === 0 ? topTint(g, 0x9aa0aa, 0.5, 2) : g;
  };
  // Gold ore: grey rock, the yellow of the gold showing in it.
  const goldLump = (i: number): Geo => {
    const g = boulder(0.14 + rr(i, 5) * 0.04, 0.11 + rr(i, 6) * 0.03, 0.12 + rr(i, 7) * 0.04, 4, i + 51, { c: i % 3 === 0 ? 0x5a5650 : i % 3 === 1 ? 0x6e6248 : 0x4e4a44, vary: 0.14 });
    return i % 2 === 0 ? topTint(g, 0xf2b62c, 0.75, 1.6) : g;
  };
  // Iron: one great ingot, laid across both forearms.
  // (Dark, blue-grey and heavy: cast in a mould, narrower at the top, with the mark of the mould along it.)
  const ingot = model(
    [
      at(taper(box(0.44, 0.15, 0.2, { c: 0x4d5663, metal: 0.9, rough: 0.34, vary: 0.06 }, 0.016), 0.8, 0.62), 0, 0.61, 0.34),
      at(box(0.24, 0.012, 0.05, { c: 0x2f353e, metal: 0.9, rough: 0.5 }), 0, 0.688, 0.34),
    ],
    false,
  );
  // Rock: a rough piece of it, as much as the arms will go round.
  const rockLoad = model([at(boulder(0.42, 0.31, 0.33, 7, 77, { c: DRESSED, vary: 0.13 }), 0, 0.625, 0.33), at(boulder(0.2, 0.15, 0.2, 5, 12, { c: 0x6a6865, vary: 0.12 }), 0.07, 0.82, 0.3)], false);
  // Stone: a dressed block, pale.
  const stoneLoad = model([at(box(0.36, 0.25, 0.27, { c: FINE_STONE, vary: 0.07 }, 0.02), 0, 0.615, 0.33)], false);
  // Wood: three logs on the right shoulder, bound with a cord, their cut ends pale.
  const logParts: Geo[] = [];
  const logAt: [number, number, number][] = [[0.245, 1.07, 0.064], [0.375, 1.068, 0.062], [0.31, 1.176, 0.058]];
  logAt.forEach(([x, y, rad], i) => {
    logParts.push(at(cyl(rad, rad, 0.86, 7, { c: i % 2 ? 0x6e4f33 : 0x5c4129, vary: 0.1 }).rotateX(Math.PI / 2), x, y, -0.03 + i * 0.03));
    for (const e of [-1, 1]) logParts.push(at(cyl(rad * 0.84, rad * 0.84, 0.006, 7, { c: 0xc9a66f, vary: 0.08 }).rotateX(Math.PI / 2), x, y, -0.03 + i * 0.03 + e * 0.432));
  });
  for (const z of [-0.2, 0.22]) logParts.push(at(torus(0.135, 0.012, 9, 4, { c: 0x8a7a54 }).rotateX(Math.PI / 2), 0.31, 1.1, z));
  const logs = model(logParts, { dist: 0.12, strength: 0.45, ground: null });
  // A nugget of gold: as much as both hands will hold, with a smaller one on it.
  const au = (i: number) => ({ c: i % 2 ? 0xf6b21a : 0xe09a12, metal: 0.92, rough: 0.3, glow: 0.2, vary: 0.1 });
  const nuggetLoad = model([at(boulder(0.25, 0.16, 0.19, 7, 73, au(0)), -0.02, 0.61, 0.34), at(boulder(0.15, 0.1, 0.13, 6, 75, au(1)), 0.07, 0.715, 0.335)], { dist: 0.1, strength: 0.5, ground: null });
  // Coin: a coffer of oak bound with iron, open, heaped with it.
  const coffer: Geo[] = [at(box(0.4, 0.2, 0.27, { c: 0x6e4f33, vary: 0.1 }, 0.012), 0, 0.6, 0.33)];
  for (const x of [-0.12, 0.12]) coffer.push(at(box(0.05, 0.21, 0.28, ironDark), x, 0.6, 0.33));
  coffer.push(at(box(0.36, 0.035, 0.23, { c: 0xdd9a10, metal: 0.9, rough: 0.33, glow: 0.18 }), 0, 0.71, 0.33));
  for (let i = 0; i < 14; i++) {
    const c = cyl(0.034, 0.034, 0.01, 7, { c: i % 3 === 0 ? 0xffd04a : i % 3 === 1 ? 0xf6b21a : 0xe9a418, metal: 0.95, rough: 0.26, glow: 0.24 });
    c.rotateX((rr(i, 2) - 0.5) * 0.9).rotateZ((rr(i, 3) - 0.5) * 0.9);
    const dx = (rr(i, 4) - 0.5) * 0.3, dz = (rr(i, 5) - 0.5) * 0.17;
    coffer.push(at(c, dx, 0.735 + 0.03 * Math.max(0, 1 - Math.hypot(dx / 0.15, dz / 0.09)), 0.33 + dz));
  }
  // (That was a coffer. Coin goes in a small bag now, as a merchant counts it out: the bag is made in Blender, and
  // what stands in for it here is the heap of the coffer in a sack.)
  const bag = [at(cyl(0.09, 0.15, 0.24, 9, { c: 0x8f6d45, vary: 0.06 }), 0, 0.62, 0.33), at(cyl(0.085, 0.05, 0.06, 9, { c: 0x8f6d45, vary: 0.06 }), 0, 0.77, 0.33), ...coffer.slice(-6).map((g) => g.translate(0, 0.07, 0))];
  const coinLoad = model(bag, { dist: 0.12, strength: 0.45, ground: null });
  // Mead: a keg on the shoulder, hooped - as great as the cask on the trestle, which it is to be.
  const kegLoad = model(
    [
      at(cyl(0.212, 0.265, 0.32, 12, { c: 0x7a5a36, vary: 0.08 }).rotateX(Math.PI / 2), 0.45, 1.24, -0.16),
      at(cyl(0.265, 0.212, 0.32, 12, { c: 0x7a5a36, vary: 0.08 }).rotateX(Math.PI / 2), 0.45, 1.24, 0.16),
      ...[-0.19, 0.19].map((z) => at(cyl(0.268, 0.268, 0.04, 12, ironDark).rotateX(Math.PI / 2), 0.45, 1.24, z)),
      at(cyl(0.03, 0.036, 0.03, 6, { c: 0xe2b23c, glow: 0.1, vary: 0 }), 0.45, 1.51, 0),
    ],
    { dist: 0.12, strength: 0.45, ground: null },
  );
  const loads = [
    basketOf(false, coalLump), basketOf(true, coalLump), basketOf(false, oreLump), basketOf(true, oreLump), basketOf(false, goldLump), basketOf(true, goldLump),
    ingot, rockLoad, stoneLoad, logs, nuggetLoad, coinLoad, kegLoad,
  ];

  // The lantern: an iron frame with horn panes, and a flame in it. It hangs from the origin.
  const glass = { c: 0xffc45e, glow: 1.25, vary: 0 };
  const post = (x: number, z: number): Geo => at(box(0.014, 0.13, 0.014, ironDark), x, -0.115, z);
  const roof = cone(0.07, 0.05, 4, ironDark);
  roof.rotateY(Math.PI / 4);
  const lantern = model(
    [
      at(cyl(0.008, 0.008, 0.045, 4, ironDark), 0, -0.022, 0),
      at(roof, 0, -0.058, 0),
      at(box(0.105, 0.016, 0.105, ironDark), 0, -0.185, 0),
      post(-0.043, -0.043),
      post(0.043, -0.043),
      post(-0.043, 0.043),
      post(0.043, 0.043),
      at(box(0.078, 0.1, 0.078, glass), 0, -0.127, 0),
      at(cone(0.022, 0.06, 5, { c: 0xfff0b0, glow: 2.6, vary: 0 }), 0, -0.13, 0),
    ],
    false,
  );

  const hoodShape: [number, number][] = [
    [0.215, 0],
    [0.225, 0.08],
    [0.19, 0.2],
    [0.1, 0.3],
    [0, 0.36],
  ];
  const hood = model([at(lathe(hoodShape, 9, { c: 0x4b4458, vary: 0.06 }, 'none'), 0, 1.02, -0.02), at(cyl(0.3, 0.36, 0.34, 9, { c: 0x4b4458, vary: 0.06 }), 0, 0.82, 0)], {
    dist: 0.4,
    strength: 0.6,
    ground: null,
  });

  // The figure itself is made in Blender (art/blender/dwarf.py), about the same joints; what is built above
  // stands in for any part of it that has not come.
  const m = (name: string, g: Geo | (() => Geo)): Geo => made('dwarf', name, g);
  parts = {
    body: m('body', body), gear: m('gear', gear), head: m('head', head),
    hats: [ironCap, clothHood, leatherCap].map((g, i) => m(`hat${i}`, g)),
    beards: [beardLong, beardForked, beardBroad].map((g, i) => m(`beard${i}`, g)),
    arm: m('arm', arm), hand: m('hand', hand), thigh: m('thigh', thigh), shin: m('shin', shin), boot: m('boot', boot),
    pick: m('pick', pick), hammer: m('hammer', hammer), axe: m('axe', axe), pack: m('pack', pack), pickBack: m('pickBack', pickBack),
    ladderBack: m('ladderBack', ladderBack), loads: loads.map((g, i) => made('carry', `load${i}`, g)), lantern: m('lantern', lantern), hood: m('hood', hood),
  };
  return parts;
}

/** Colours a dwarf may wear, and that its hair may be. */
export const CLOTH = [0x7a2c26, 0x2f5a3a, 0x34507a, 0x8a6a24, 0x5c3566, 0x2a6468, 0x7a4424, 0x4c5560, 0x6a2a4a, 0x3c4a2a].map((h) => new THREE.Color(h));
export const HAIR = [0x5a3a22, 0x2a2420, 0xb0601c, 0x9a9a98, 0xd8d0c0, 0x7a5230, 0x3c2c20, 0xc48a3c].map((h) => new THREE.Color(h));

export interface DwarfLook {
  cloth: THREE.Color;
  hair: THREE.Color;
  hat: number;
  beard: number;
  tall: number;
  broad: number;
}

/**
 * How large a dwarf is drawn: the figure is modelled a little under a metre and a quarter to the crown of
 * its bare head, and a dwarf stands a metre and forty - give or take a few fingers - and is broad with it.
 */
export const DWARF_SIZE = { tall: 1.134, broad: 1.03 };

/** What makes one dwarf look unlike another, read out of the number it was given when it came. */
export function dwarfLook(look: number): DwarfLook {
  return {
    cloth: CLOTH[look % CLOTH.length],
    hair: HAIR[(look >> 8) % HAIR.length],
    hat: (look >> 12) % 3,
    beard: (look >> 15) % 3,
    tall: DWARF_SIZE.tall * (0.97 + (((look >> 18) & 7) / 7) * 0.06),
    broad: DWARF_SIZE.broad * (0.95 + (((look >> 21) & 7) / 7) * 0.11),
  };
}
