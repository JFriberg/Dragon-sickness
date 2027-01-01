// The goblins of the woods, who come for the gold. A head and more over a dwarf, and nothing like one: gaunt
// and bent, long in the arm, clawed; ash-grey of skin, with eyes like embers. No two of a band need be alike:
// there are three bodies (starved and bare, a ridge of bone down its back; in scraps of black iron; in a ragged
// cloak), three heads (bare and crested; in an iron helm with a spike; under a horned beast's skull) and three
// things to kill with (a cleaver, a club full of nails, a hooked blade), and one of each is put together for
// every goblin. In pieces, like the dwarf, each about the joint it turns on, and at the size it is drawn.
// A figure faces +z and stands with its feet at the origin.
import * as THREE from 'three';
import { ball, box, cone, cyl, lathe, model, torus, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

/** How many there are of each: of bodies, of heads, and of what is in the fist. */
export const GOBLIN_KINDS = 3;

export interface GoblinParts {
  /** The bent trunk and what is on it: bare, in iron, or cloaked. */
  bodies: Geo[];
  /** The head, about the neck: bare, helmed, or under a skull. */
  heads: Geo[];
  /** An arm, hanging from the shoulder at the origin: long enough to reach the floor, with a clawed hand. */
  arm: Geo;
  /** A leg, hanging from the hip at the origin: bent, on a long clawed foot. */
  leg: Geo;
  /** What is in its fist, about the shoulder of the arm that holds it: cleaver, club, or hook. */
  weapons: Geo[];
  /** What it makes off with: a sack on its back, coins at the mouth of it. */
  sack: Geo;
}

/** Where the joints are, from the feet, in metres: it stands two metres and a hand when it stands up straight - which it never does. */
export const JOINT_G = {
  shoulderX: 0.37,
  shoulderY: 1.41,
  hipX: 0.17,
  hipY: 0.76,
  neckY: 1.5,
};

// Its skin is the colour of ash on a cold hearth, with a little green in it; each takes a shade of its own over that.
const skin: Skin = { c: 0x626b50, vary: 0.08 };
const skinD: Skin = { c: 0x454c3a, vary: 0.08 };
const bone: Skin = { c: 0xd2c8aa, vary: 0.05 };
const boneD: Skin = { c: 0x9a8f74, vary: 0.06 };
const hide: Skin = { c: 0x3c2b1e, vary: 0.12 };
const hideD: Skin = { c: 0x251a13, vary: 0.1 };
const cloak: Skin = { c: 0x2c241c, vary: 0.1 };
const rope: Skin = { c: 0x7c6e4c, vary: 0.1 };
const claw: Skin = { c: 0x1f1d1a, vary: 0.05 };
const tooth: Skin = { c: 0xd9d0b0, vary: 0.04 };
const iron: Skin = { c: 0x2b2e33, metal: 0.8, rough: 0.55, vary: 0.08 };
const rust: Skin = { c: 0x5a3a28, metal: 0.5, rough: 0.8, vary: 0.08 };
const wood: Skin = { c: 0x3a2a1c, vary: 0.08 };
const cloth: Skin = { c: 0x6a5f48, vary: 0.1 };
const eye: Skin = { c: 0xff6a1e, glow: 2.2, vary: 0 };
const dark: Skin = { c: 0x120d0a, vary: 0 };
const coin: Skin = { c: 0xf0c040, metal: 0.9, rough: 0.3, glow: 0.12 };

let parts: GoblinParts | null = null;

export function goblinParts(): GoblinParts {
  if (parts) return parts;
  const J = JOINT_G;
  // The trunk: narrow hips, a waist pinched in, a deep chest, and a hump of back behind the shoulders.
  const trunk = (): Geo[] => {
    const g: Geo[] = [
      lathe([[0.15, 0.66], [0.19, 0.78], [0.155, 0.95], [0.225, 1.12], [0.27, 1.28], [0.25, 1.42], [0.14, 1.52]], 9, skin, 'both').scale(1, 1, 0.8),
      at(ball(0.21, skinD, 7, 5).scale(1.35, 0.8, 0.95), 0, 1.4, -0.14),
      // Hide about its hips, and a rope to hold it.
      lathe([[0.215, 0.56], [0.218, 0.7], [0.205, 0.84], [0.182, 0.93]], 8, hide, 'none').scale(1, 1, 0.82),
      at(torus(0.2, 0.02, 8, 4, rope).scale(1, 1, 0.82), 0, 0.9, 0.014),
    ];
    for (const s of [-1, 1]) g.push(at(ball(0.095, skinD, 6, 4), s * J.shoulderX, J.shoulderY, -0.03));
    return g;
  };
  const spurs = (n: number): Geo[] => {
    const g: Geo[] = [];
    const back = [[1.5, -0.2], [1.42, -0.27], [1.32, -0.255], [1.22, -0.215], [1.12, -0.18], [1.02, -0.145]];
    for (let i = 0; i < n; i++) g.push(at(cone(0.034, 0.12, 5, boneD).rotateX(-1.05 - i * 0.07), 0, back[i][0] + 0.02, back[i][1] - 0.04));
    return g;
  };
  const bare = [...trunk(), ...spurs(6), at(ball(0.062, bone, 6, 4), 0.19, 0.76, 0.14), at(box(0.18, 0.5, 0.016, hideD), 0, 0.66, 0.185)];
  const clad = [
    ...trunk(),
    at(box(0.36, 0.3, 0.03, iron, 0.008), 0, 1.215, 0.235),
    at(box(0.24, 0.17, 0.024, rust, 0.006), 0, 0.975, 0.19),
    at(ball(0.155, iron, 7, 5).scale(1.15, 0.78, 1.12), 0.4, 1.47, -0.03),
    at(cone(0.032, 0.17, 5, iron).rotateZ(-0.75), 0.49, 1.6, -0.03),
    at(box(0.3, 0.22, 0.024, rust, 0.008).rotateX(0.28), 0, 1.33, -0.285),
  ];
  const cloaked = [
    ...trunk(),
    at(lathe([[0.3, 0.42], [0.33, 0.62], [0.35, 0.9], [0.37, 1.2], [0.37, 1.4], [0.27, 1.5]], 9, cloak, 'both').scale(1, 1, 0.5), 0, 0, -0.16),
    at(torus(0.3, 0.085, 8, 5, hideD).scale(1, 0.9, 0.7), 0, 1.47, -0.08),
  ];

  // The head, about the neck, carried low and forward: a jaw thrust out past the mouth, tusks, and eyes like embers.
  const skull = (lit: boolean): Geo[] => {
    const g: Geo[] = [
      at(cyl(0.1, 0.1, 0.22, 7, skinD).rotateX(0.5), 0, 0.03, 0.01),
      at(box(0.31, 0.11, 0.27, skinD, 0.03), 0, 0.105, 0.3),
      at(box(0.21, 0.034, 0.05, dark), 0, 0.165, 0.408),
    ];
    for (const s of [-1, 1]) {
      g.push(at(cone(0.026, 0.12, 5, tooth), s * 0.105, 0.2, 0.41));
      if (lit) g.push(at(ball(0.027, eye, 5, 4).scale(1.25, 0.55, 0.7), s * 0.1, 0.286, 0.385));
      // The ears: long, and swept back.
      const ear = cone(0.085, 0.42, 4, skin).scale(1, 1, 0.26);
      ear.rotateZ(-s * 1.1).rotateY(s * 0.75);
      g.push(at(ear, s * 0.36, 0.34, 0.0));
    }
    return g;
  };
  const face = (): Geo[] => [
    at(ball(0.2, skin, 8, 6).scale(1.12, 0.85, 1.2), 0, 0.26, 0.15),
    at(box(0.42, 0.06, 0.09, skinD, 0.015), 0, 0.335, 0.34),
    at(cone(0.04, 0.12, 5, skin).rotateX(1.9), 0, 0.25, 0.42),
  ];
  const crested = [...skull(true), ...face()];
  for (let i = 0; i < 5; i++) {
    const a = -0.45 + i * 0.5;
    crested.push(at(cone(0.032, 0.1, 5, boneD).rotateX(-a - 0.25), 0, 0.26 + 0.19 * Math.cos(a), 0.15 - 0.26 * Math.sin(a)));
  }
  const helmed = [
    ...skull(false),
    at(ball(0.17, skin, 7, 5).scale(1.2, 0.7, 1.2), 0, 0.2, 0.19),
    at(ball(0.215, iron, 8, 6).scale(1.15, 0.82, 1.2), 0, 0.3, 0.14),
    at(box(0.36, 0.04, 0.06, dark), 0, 0.292, 0.372),
    at(box(0.05, 0.2, 0.026, iron), 0, 0.27, 0.402),
    at(cone(0.04, 0.16, 6, iron).rotateX(-0.5), 0, 0.53, 0.06),
  ];
  for (const s of [-1, 1]) helmed.push(at(ball(0.026, eye, 5, 4).scale(1.3, 0.5, 0.6), s * 0.1, 0.292, 0.392));
  const horned = [
    ...skull(false),
    at(ball(0.225, hide, 8, 6).scale(1.16, 0.9, 1.2), 0, 0.27, 0.1),
    at(ball(0.17, bone, 7, 5).scale(1.08, 0.72, 1), 0, 0.315, 0.27),
    at(box(0.15, 0.1, 0.26, bone, 0.025), 0, 0.26, 0.43),
  ];
  for (const s of [-1, 1]) {
    horned.push(at(ball(0.05, dark, 5, 4).scale(1, 0.85, 0.7), s * 0.092, 0.31, 0.395));
    horned.push(at(ball(0.022, eye, 5, 4), s * 0.09, 0.305, 0.4));
    const horn = cone(0.05, 0.42, 6, boneD);
    horn.rotateX(-0.9).rotateZ(-s * 0.9);
    horned.push(at(horn, s * 0.27, 0.46, 0.06));
  }

  // An arm: sinew and bone, and long enough to trail its claws on the floor.
  const arm: Geo[] = [
    at(cyl(0.088, 0.058, 0.55, 7, skin), 0, -0.275, -0.008),
    at(ball(0.074, skinD, 5, 4), 0, -0.56, -0.012),
    at(cyl(0.07, 0.06, 0.46, 7, skin), 0, -0.79, 0.024),
    at(cyl(0.08, 0.083, 0.075, 8, iron), 0, -0.8, 0.028),
    at(ball(0.105, skinD, 6, 4).scale(1, 0.85, 1.15), 0, -1.085, 0.05),
  ];
  for (const x of [-0.07, 0, 0.07]) arm.push(at(cone(0.022, 0.2, 4, claw).rotateX(Math.PI - 0.4), x, -1.24, 0.15));

  // A leg: bent at the knee, on a long clawed foot.
  const leg: Geo[] = [
    at(cyl(0.115, 0.075, 0.42, 7, skin).rotateX(-0.34), 0, -0.175, 0.07),
    at(ball(0.084, skinD, 5, 4), 0, -0.37, 0.145),
    at(cyl(0.07, 0.055, 0.32, 7, skin).rotateX(0.26), 0, -0.52, 0.09),
    at(box(0.16, 0.09, 0.34, skinD, 0.025), 0, -0.715, 0.11),
  ];
  for (const x of [-0.05, 0, 0.05]) leg.push(at(cone(0.019, 0.085, 4, claw).rotateX(Math.PI / 2 + 0.2), x, -0.74, 0.332));

  // What is in the fist: its grip at the hand, its end carried up a little from the line of the arm.
  const HAND = -1.1;
  const held = (g: Geo[]): Geo[] => g.map((p) => p.translate(0, -HAND, -0.06).rotateX(-0.42).translate(0, HAND, 0.06));
  const grip = (): Geo => at(cyl(0.024, 0.026, 0.22, 6, hideD).rotateX(Math.PI / 2), 0, HAND, 0.06);
  const cleaver = held([grip(), at(box(0.11, 0.034, 0.03, iron), 0, HAND, 0.19), at(box(0.022, 0.15, 0.66, iron, 0.006), 0, HAND + 0.01, 0.53)]);
  const club = held([grip(), at(cyl(0.07, 0.028, 0.66, 7, wood).rotateX(Math.PI / 2), 0, HAND + 0.02, 0.48)]);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4;
    club.push(...held([at(cone(0.016, 0.1, 4, iron).translate(0, 0.1, 0).rotateZ(a), 0, HAND + 0.03, 0.56 + (i % 5) * 0.05)]));
  }
  const hook = held([
    grip(),
    at(box(0.09, 0.03, 0.03, iron), 0, HAND, 0.19),
    at(box(0.018, 0.07, 0.56, iron, 0.005), 0, HAND, 0.48),
    at(box(0.016, 0.3, 0.07, iron, 0.005).rotateX(-0.35), 0, HAND + 0.16, 0.86),
  ]);

  // The sack: full, tied at the neck, and slung high on its back; coins show at the mouth of it.
  const sack: Geo[] = [
    at(ball(0.3, cloth, 8, 6).scale(1, 1.1, 0.88), 0, 1.36, -0.46),
    at(ball(0.2, cloth, 7, 5), 0.03, 1.18, -0.48),
    at(cyl(0.075, 0.13, 0.12, 6, cloth), 0, 1.66, -0.41),
    at(torus(0.082, 0.018, 6, 4, rope), 0, 1.645, -0.41),
    // The cord over its shoulder.
    at(box(0.036, 0.03, 0.45, rope).rotateX(-0.5), 0.17, 1.58, -0.14),
  ];
  for (const [x, y, z] of [[-0.03, 1.74, -0.41], [0.045, 1.735, -0.39], [0, 1.745, -0.45]]) sack.push(at(cyl(0.034, 0.034, 0.012, 6, coin).rotateX(0.6), x, y, z));

  const ao = { dist: 0.4, strength: 0.6, ground: null };
  const aoHead = { dist: 0.3, strength: 0.55, ground: null };
  // The figure itself is made in Blender (art/blender/goblin.py); what is built above stands in for any part that has not come.
  const m = (name: string, g: Geo): Geo => made('goblin', name, g);
  parts = {
    bodies: [bare, clad, cloaked].map((g, i) => m(`body${i}`, model(g, ao))),
    heads: [crested, helmed, horned].map((g, i) => m(`head${i}`, model(g, aoHead))),
    arm: m('arm', model(arm, false)),
    leg: m('leg', model(leg, false)),
    weapons: [cleaver, club, hook].map((g, i) => m(`weapon${i}`, model(g, false))),
    sack: m('sack', model(sack, ao)),
  };
  return parts;
}

/** The shades its skin may take, over the ash grey of all of them. */
export const GOBLIN_SKIN = [0xffffff, 0xd8d0c0, 0xc6d2c0, 0xb4bcc8, 0xe6c8b4].map((h) => new THREE.Color(h));
