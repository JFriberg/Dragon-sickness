// A dwarf, in pieces: each piece is modelled about the joint it turns on, so that whoever draws it can
// swing the arms and legs. It faces +z and stands with its feet at the origin.
import * as THREE from 'three';
import { ball, box, cone, cyl, ico, lathe, model, taper, type Geo } from './kit';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

export interface DwarfParts {
  /** Tunic and belt: takes the dwarf's own colour. */
  body: Geo;
  /** Head, nose, iron cap and the stone set in it. */
  head: Geo;
  /** Beard and brows: takes the colour of its hair. */
  beard: Geo;
  /** An arm, hanging from the shoulder at the origin: takes the dwarf's colour. */
  arm: Geo;
  /** A leg, hanging from the hip at the origin. */
  leg: Geo;
  /** The pick, as held in a hand of the arm above. */
  pick: Geo;
  /** A hammer, held the same way: for building. */
  hammer: Geo;
  /** What it carries on its back. */
  pack: Geo;
  /** A hood, for one who has come up the road and not yet been let in. */
  hood: Geo;
}

/** Where the joints are, from the feet. */
export const JOINT = {
  shoulderX: 0.315,
  shoulderY: 0.9,
  hipX: 0.115,
  hipY: 0.42,
};

let parts: DwarfParts | null = null;

export function dwarfParts(): DwarfParts {
  if (parts) return parts;
  const cloth = { c: 0xf2f2f2, vary: 0.06, rough: 0.9 };
  const leather = { c: 0x3a2a1c, vary: 0.08 };
  const skin = { c: 0xc98f6b, vary: 0.03 };
  const iron = { c: 0x596069, metal: 0.85, rough: 0.4, vary: 0.04 };
  const hair = { c: 0xf0f0f0, vary: 0.1 };
  const wood = { c: 0x7d5c3d, vary: 0.1 };

  // The trunk: broad, a little wider at the shoulder than the hip, with a skirt to the tunic.
  const body = model(
    [
      at(taper(box(0.5, 0.48, 0.32, cloth, 0.05), 1.12, 1.06), 0, 0.68, 0),
      at(taper(box(0.54, 0.16, 0.35, cloth, 0.03), 0.92, 0.92), 0, 0.42, 0),
      at(box(0.55, 0.075, 0.36, leather, 0.015), 0, 0.515, 0),
      at(box(0.09, 0.09, 0.03, { c: 0xd8a640, metal: 0.9, rough: 0.35 }), 0, 0.515, 0.185),
      at(cyl(0.11, 0.15, 0.08, 8, cloth), 0, 0.95, 0),
    ],
    { dist: 0.5, strength: 0.75, ground: null },
  );

  const cap: [number, number][] = [
    [0.192, 0],
    [0.19, 0.05],
    [0.158, 0.125],
    [0.09, 0.172],
    [0, 0.186],
  ];
  const head = model(
    [
      at(ball(0.168, skin, 10, 8).scale(1, 0.95, 0.98), 0, 1.075, 0),
      at(ball(0.05, { c: 0xbd8160 }, 6, 5), 0, 1.05, 0.165),
      at(lathe(cap, 9, iron, 'none'), 0, 1.1, 0),
      at(cyl(0.2, 0.2, 0.035, 9, { c: 0x3d424a, metal: 0.85, rough: 0.45 }), 0, 1.105, 0),
      at(box(0.035, 0.2, 0.34, { c: 0x3d424a, metal: 0.85, rough: 0.45 }, 0.01), 0, 1.2, 0),
      // The stone in the brow of the cap: it is by this that they are seen in the dark.
      at(ico(0.036, 0, { c: 0x7ff5ea, glow: 1.5, vary: 0 }), 0, 1.165, 0.178),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );

  const beardCone = cone(0.165, 0.42, 7, hair);
  beardCone.rotateX(Math.PI).scale(1, 1, 0.62);
  const beard = model(
    [
      at(beardCone, 0, 0.83, 0.115),
      at(box(0.24, 0.07, 0.07, hair, 0.02), 0, 1.0, 0.15),
      at(box(0.3, 0.14, 0.1, hair, 0.03), 0, 0.99, 0.07),
      at(box(0.09, 0.028, 0.04, hair), -0.07, 1.115, 0.15),
      at(box(0.09, 0.028, 0.04, hair), 0.07, 1.115, 0.15),
    ],
    { dist: 0.3, strength: 0.5, ground: null },
  );

  const arm = model(
    [
      at(ball(0.095, cloth, 7, 5), 0, -0.01, 0),
      at(cyl(0.08, 0.07, 0.24, 7, cloth), 0, -0.14, 0),
      at(cyl(0.068, 0.074, 0.17, 7, leather), 0, -0.33, 0),
      at(ball(0.07, leather, 6, 5), 0, -0.43, 0),
    ],
    { dist: 0.3, strength: 0.5, ground: null },
  );

  const leg = model(
    [
      at(cyl(0.1, 0.085, 0.27, 7, { c: 0x4a3c2e, vary: 0.06 }), 0, -0.15, 0),
      at(box(0.185, 0.15, 0.27, { c: 0x2b2019, vary: 0.06 }, 0.03), 0, -0.345, 0.035),
    ],
    { dist: 0.3, strength: 0.5, ground: null },
  );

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

  const roll = cyl(0.075, 0.075, 0.36, 7, { c: 0x6a5a3c, vary: 0.08 });
  roll.rotateZ(Math.PI / 2);
  const pack = model(
    [at(box(0.36, 0.36, 0.2, { c: 0x5c4630, vary: 0.08 }, 0.04), 0, 0.72, -0.27), at(roll, 0, 0.95, -0.27), at(box(0.3, 0.1, 0.05, leather, 0.01), 0, 0.66, -0.375)],
    { dist: 0.3, strength: 0.5, ground: null },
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

  parts = { body, head, beard, arm, leg, pick, hammer, pack, hood };
  return parts;
}

/** Colours a dwarf may wear, and that its hair may be. */
export const CLOTH = [0x7a2c26, 0x2f5a3a, 0x34507a, 0x8a6a24, 0x5c3566, 0x2a6468, 0x7a4424, 0x4c5560, 0x6a2a4a, 0x3c4a2a].map((h) => new THREE.Color(h));
export const HAIR = [0x5a3a22, 0x2a2420, 0xb0601c, 0x9a9a98, 0xd8d0c0, 0x7a5230, 0x3c2c20, 0xc48a3c].map((h) => new THREE.Color(h));
