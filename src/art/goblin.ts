// The small folk of the woods, who come for the gold. Smaller than a dwarf, and nothing like one: bent
// over, long in the arm, with a great flat head and ears that stand out to either side of it - the
// outline they are known by, far off and in the dark - and eyes that shine. In pieces, like the dwarf,
// each about the joint it turns on. A figure faces +z and stands with its feet at the origin.
import * as THREE from 'three';
import { ball, box, cone, cyl, lathe, model, torus, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

export interface GoblinParts {
  /** The bent trunk, its belly and the hide about its middle. */
  body: Geo;
  /** The head, about the neck: skull, jaw, nose, ears and eyes. */
  head: Geo;
  /** An arm, hanging from the shoulder at the origin: long enough to reach the floor, with a clawed hand. */
  arm: Geo;
  /** A leg, hanging from the hip at the origin: short and bent, on a flat foot. */
  leg: Geo;
  /** The crooked knife in its fist, about the shoulder of the arm that holds it. */
  knife: Geo;
  /** What it makes off with: a sack on its back, coins at the mouth of it. */
  sack: Geo;
}

/** Where the joints are, from the feet. */
/** How large a goblin is drawn: the figure is modelled knee-high to a man; it stands a metre and forty, lank and narrow. */
export const GOBLIN_SIZE = { tall: 1.68, broad: 1.38 };

export const JOINT_G = {
  shoulderX: 0.21,
  shoulderY: 0.56,
  hipX: 0.1,
  hipY: 0.3,
  neckY: 0.6,
};

// Its skin is the colour of lichen on a stone; each takes a shade of its own over that.
const skin: Skin = { c: 0x7f8c58, vary: 0.08 };
const skinD: Skin = { c: 0x5f6b43, vary: 0.08 };
const hide: Skin = { c: 0x4a3524, vary: 0.12 };
const hideD: Skin = { c: 0x33241a, vary: 0.1 };
const rope: Skin = { c: 0x9a8a5e, vary: 0.1 };
const claw: Skin = { c: 0x2c2a26, vary: 0.05 };
const tooth: Skin = { c: 0xe6dfc4, vary: 0.04 };
const iron: Skin = { c: 0x3c4046, metal: 0.8, rough: 0.5, vary: 0.06 };
const cloth: Skin = { c: 0x8f8160, vary: 0.1 };
const eye: Skin = { c: 0xffd95a, glow: 1.6, vary: 0 };
const coin: Skin = { c: 0xf0c040, metal: 0.9, rough: 0.3, glow: 0.12 };

let parts: GoblinParts | null = null;

export function goblinParts(): GoblinParts {
  if (parts) return parts;
  const J = JOINT_G;
  // The trunk: bent forward from the hips, a hump of back behind the shoulders and a round belly before.
  const body: Geo[] = [
    at(ball(0.2, skin, 8, 6).scale(1, 1.1, 0.88), 0, 0.46, -0.01),
    at(ball(0.155, skinD, 7, 5).scale(1.25, 0.9, 1), 0, 0.57, -0.07),
    at(ball(0.15, skin, 7, 5).scale(1, 0.95, 0.9), 0, 0.4, 0.075),
    // Hide about its middle, ragged at the foot; a rope to hold it.
    at(lathe([[0.2, 0.2], [0.195, 0.3], [0.175, 0.4]], 7, hide, 'none'), 0, 0, 0),
    at(torus(0.178, 0.016, 7, 4, rope), 0, 0.4, 0).rotateX(0),
    at(box(0.03, 0.09, 0.03, rope), 0.11, 0.345, 0.13),
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const h = 0.05 + ((i * 7) % 3) * 0.022;
    body.push(at(box(0.085, h, 0.02, i % 2 ? hide : hideD).rotateY(a), Math.sin(a) * 0.195, 0.2 - h / 2 + 0.01, Math.cos(a) * 0.195));
  }
  // The shoulders: knobs for the arms to hang from.
  for (const s of [-1, 1]) body.push(at(ball(0.07, skinD, 6, 4), s * J.shoulderX, J.shoulderY, -0.02));

  // The head, about the neck, carried low and forward: broad and flat, with a long jaw.
  const head: Geo[] = [
    at(ball(0.165, skin, 8, 6).scale(1.18, 0.82, 1.02), 0, 0.1, 0.09),
    at(box(0.2, 0.07, 0.17, skinD, 0.02), 0, 0.01, 0.15),
    // The brow: a heavy ridge over the eyes.
    at(box(0.26, 0.035, 0.07, skinD, 0.012), 0, 0.165, 0.2),
    // The nose: long, and hooked down.
    at(cone(0.036, 0.17, 5, skin).rotateX(1.95), 0, 0.085, 0.3),
    // A mouth like a cut, and two teeth that stand up out of it.
    at(box(0.15, 0.014, 0.02, hideD), 0, 0.035, 0.236),
  ];
  for (const s of [-1, 1]) {
    head.push(at(ball(0.026, eye, 5, 4), s * 0.07, 0.128, 0.226));
    head.push(at(cone(0.012, 0.04, 4, tooth), s * 0.05, 0.057, 0.236));
    // The ears: long blades, out to the side and a little up and back. Nothing else has them.
    const ear = cone(0.075, 0.34, 4, skin).scale(1, 1, 0.26);
    ear.rotateZ(-s * 1.2).rotateY(s * 0.25);
    head.push(at(ear, s * 0.3, 0.17, 0.03));
    head.push(at(ball(0.045, skinD, 5, 4), s * 0.185, 0.115, 0.04));
  }

  // An arm: thin, and long enough to trail its knuckles on the floor.
  const arm: Geo[] = [
    at(cyl(0.046, 0.04, 0.25, 6, skin), 0, -0.125, 0),
    at(ball(0.047, skinD, 5, 4), 0, -0.255, 0),
    at(cyl(0.038, 0.046, 0.23, 6, skin), 0, -0.37, 0.01),
    at(ball(0.062, skinD, 6, 4).scale(1, 0.9, 1.15), 0, -0.5, 0.02),
  ];
  for (const x of [-0.035, 0, 0.035]) arm.push(at(cone(0.014, 0.07, 4, claw).rotateX(Math.PI - 0.5), x, -0.555, 0.055));

  // A leg: short, bent at the knee, on a long flat foot.
  const leg: Geo[] = [
    at(cyl(0.065, 0.052, 0.15, 6, skin).rotateX(-0.35), 0, -0.07, 0.025),
    at(ball(0.052, skinD, 5, 4), 0, -0.145, 0.05),
    at(cyl(0.045, 0.04, 0.13, 6, skin).rotateX(0.3), 0, -0.21, 0.035),
    at(box(0.1, 0.045, 0.2, skinD, 0.015), 0, -0.278, 0.06),
  ];
  for (const x of [-0.03, 0, 0.03]) leg.push(at(cone(0.012, 0.05, 4, claw).rotateX(Math.PI / 2), x, -0.285, 0.18));

  // The knife: a crooked blade of black iron, hilt in the fist.
  const knife: Geo[] = [
    at(box(0.03, 0.08, 0.03, hideD), 0, -0.5, 0.06),
    at(box(0.07, 0.016, 0.03, iron), 0, -0.5, 0.1),
    at(box(0.014, 0.05, 0.2, iron, 0.004).rotateX(0.18), 0, -0.5, 0.2),
    at(cone(0.026, 0.07, 4, iron).scale(0.3, 1, 1).rotateX(Math.PI / 2 + 0.5), 0, -0.474, 0.32),
  ];

  // The sack: full, tied at the neck, and slung high on its back; coins show at the mouth of it.
  const sack: Geo[] = [
    at(ball(0.2, cloth, 8, 6).scale(1, 1.08, 0.86), 0, 0.56, -0.27),
    at(ball(0.13, cloth, 7, 5), 0.02, 0.44, -0.28),
    at(cyl(0.05, 0.08, 0.08, 6, cloth), 0, 0.77, -0.24),
    at(torus(0.055, 0.012, 6, 4, rope), 0, 0.75, -0.24),
    // The cord over its shoulder.
    at(box(0.025, 0.02, 0.3, rope).rotateX(-0.5), 0.1, 0.66, -0.08),
  ];
  for (const [x, y, z] of [[-0.02, 0.82, -0.24], [0.03, 0.81, -0.22], [0, 0.83, -0.27]]) sack.push(at(cyl(0.022, 0.022, 0.008, 6, coin).rotateX(0.6), x, y, z));

  const ao = { dist: 0.3, strength: 0.6, ground: null };
  // The figure itself is made in Blender (art/blender/goblin.py); what is built above stands in for any part that has not come.
  const m = (name: string, g: Geo): Geo => made('goblin', name, g);
  parts = {
    body: m('body', model(body, ao)),
    head: m('head', model(head, { dist: 0.25, strength: 0.55, ground: null })),
    arm: m('arm', model(arm, false)),
    leg: m('leg', model(leg, false)),
    knife: m('knife', model(knife, false)),
    sack: m('sack', model(sack, ao)),
  };
  return parts;
}

/** The shades its skin may take, over the lichen green of all of them. */
export const GOBLIN_SKIN = [0xffffff, 0xd9f0c8, 0xf2e2c2, 0xc9d8d2, 0xe8f2b8].map((h) => new THREE.Color(h));
