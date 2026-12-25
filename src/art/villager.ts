// One of the folk of the valley, come up to trade: twice the height of a dwarf, lean where a dwarf is broad.
// In pieces, like the dwarf, each about the joint it turns on. It faces +z and stands with its feet at the
// origin.
import * as THREE from 'three';
import { ball, box, cone, cyl, lathe, model, taper, type Geo } from './kit';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

export interface VillagerParts {
  /** Tunic and its skirt: takes the villager's own colour. */
  body: Geo;
  /** Belt, purse and neckcloth: the same on all. */
  trim: Geo;
  /** Head and face, about the neck. */
  head: Geo;
  /** What is on the head, about the neck: hair alone (takes the colour of the hair), a straw hat, a hood (takes the villager's colour). */
  tops: Geo[];
  /** A sleeve, hanging from the shoulder at the origin: takes the villager's colour. */
  arm: Geo;
  hand: Geo;
  /** A leg and its boot, hanging from the hip at the origin. */
  leg: Geo;
}

/** Where the joints are, from the feet. */
export const JOINT_V = {
  shoulderX: 0.37,
  shoulderY: 2.0,
  hipX: 0.14,
  hipY: 1.22,
  neckY: 2.12,
};

let parts: VillagerParts | null = null;

export function villagerParts(): VillagerParts {
  if (parts) return parts;
  const cloth = { c: 0xf2f2f2, vary: 0.06, rough: 0.9 };
  const clothDark = { c: 0xb8b8b8, vary: 0.07, rough: 0.9 };
  const leather = { c: 0x4a3423, vary: 0.08 };
  const skin = { c: 0xd3a17e, vary: 0.03 };
  const hair = { c: 0xf0f0f0, vary: 0.1 };
  const wool = { c: 0x4a4038, vary: 0.08 };
  const ao = { dist: 0.5, strength: 0.7, ground: null };
  const NK = JOINT_V.neckY;

  const body = model(
    [
      at(taper(box(0.56, 0.84, 0.3, cloth, 0.05), 1.2, 1.08), 0, 1.64, 0),
      at(taper(box(0.6, 0.5, 0.34, cloth, 0.03), 0.9, 0.9), 0, 1.08, 0),
      at(cyl(0.11, 0.16, 0.1, 8, cloth), 0, 2.09, 0),
      at(box(0.04, 0.5, 0.02, clothDark), 0, 1.72, 0.165),
      at(box(0.62, 0.05, 0.36, clothDark), 0, 0.86, 0),
    ],
    ao,
  );
  const trim = model(
    [
      at(box(0.6, 0.08, 0.35, leather, 0.015), 0, 1.32, 0),
      at(box(0.09, 0.1, 0.03, { c: 0xd8a640, metal: 0.9, rough: 0.35 }), 0, 1.32, 0.18),
      at(box(0.16, 0.18, 0.1, { c: 0x6a4a2c, vary: 0.08 }, 0.03), -0.26, 1.2, 0.14),
      at(cyl(0.15, 0.13, 0.07, 8, { c: 0xb8452c, vary: 0.06 }), 0, 2.1, 0.01),
    ],
    { dist: 0.3, strength: 0.5, ground: null },
  );
  const head = model(
    [
      at(ball(0.19, skin, 10, 8).scale(0.92, 1.08, 0.96), 0, 2.36 - NK, 0),
      at(ball(0.045, { c: 0xc48f6e }, 6, 5).scale(0.8, 1.1, 1.2), 0, 2.33 - NK, 0.18),
      at(box(0.036, 0.024, 0.02, { c: 0x1a1512, vary: 0 }), -0.068, 2.39 - NK, 0.168),
      at(box(0.036, 0.024, 0.02, { c: 0x1a1512, vary: 0 }), 0.068, 2.39 - NK, 0.168),
      at(box(0.1, 0.014, 0.02, { c: 0x7a4a3a, vary: 0 }), 0, 2.26 - NK, 0.17),
      at(cyl(0.08, 0.09, 0.14, 7, skin), 0, 2.16 - NK, 0),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );
  // Hair alone: cropped round the ears.
  const crop = model(
    [at(lathe([[0.2, 0], [0.205, 0.1], [0.17, 0.2], [0.08, 0.26], [0, 0.27]], 9, hair, 'none').scale(0.95, 1, 1), 0, 2.36 - NK, -0.015), at(box(0.3, 0.2, 0.1, hair), 0, 2.3 - NK, -0.14)],
    { dist: 0.3, strength: 0.5, ground: null },
  );
  // A straw hat with a wide brim, over the same hair.
  const straw = { c: 0xd9bd72, vary: 0.1 };
  const strawHat = model(
    [
      at(cyl(0.46, 0.5, 0.03, 12, straw), 0, 2.5 - NK, 0),
      at(cone(0.24, 0.24, 10, straw), 0, 2.63 - NK, 0),
      at(cyl(0.215, 0.215, 0.04, 10, { c: 0x6a3a2a, vary: 0.06 }, true), 0, 2.54 - NK, 0),
      at(box(0.3, 0.16, 0.1, { c: 0x6a5238, vary: 0.1 }), 0, 2.32 - NK, -0.14),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );
  // A hood, with a point to it that falls behind.
  const hood = model(
    [
      at(lathe([[0.24, -0.12], [0.235, 0.06], [0.2, 0.2], [0.1, 0.28], [0, 0.3]], 9, cloth, 'none'), 0, 2.36 - NK, -0.03),
      at(cone(0.09, 0.3, 6, clothDark).rotateX(-2.1), 0, 2.52 - NK, -0.24),
      at(cyl(0.2, 0.3, 0.16, 9, cloth), 0, 2.16 - NK, 0),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );
  const arm = model([at(cyl(0.095, 0.075, 0.84, 7, cloth), 0, -0.42, 0), at(cyl(0.085, 0.085, 0.05, 7, clothDark), 0, -0.82, 0)], false);
  const hand = model([at(ball(0.075, skin, 7, 5).scale(0.9, 1.15, 0.9), 0, -0.92, 0)], false);
  const leg = model(
    [
      at(cyl(0.115, 0.09, 0.96, 7, wool), 0, -0.48, 0),
      at(box(0.2, 0.26, 0.24, leather, 0.03), 0, -1.09, 0.0),
      at(box(0.19, 0.11, 0.22, leather, 0.03), 0, -1.165, 0.16),
    ],
    false,
  );

  parts = { body, trim, head, tops: [crop, strawHat, hood], arm, hand, leg };
  return parts;
}

/** Colours the valley folk wear: undyed wool and earth, where the dwarfs wear jewel colours. */
export const HOMESPUN = [0x8a7a5a, 0x5e6e4a, 0x7a5540, 0x4e6074, 0x9a8a6a, 0x74504a, 0x60685a, 0x8a6a3a].map((h) => new THREE.Color(h));
const LOCKS = [0x5a3a22, 0x2a2420, 0x8a5a2c, 0x9a9a98, 0x7a5230, 0xc49a54].map((h) => new THREE.Color(h));

export interface VillagerLook {
  cloth: THREE.Color;
  hair: THREE.Color;
  top: number;
  tall: number;
}

export function villagerLook(look: number): VillagerLook {
  return {
    cloth: HOMESPUN[look % HOMESPUN.length],
    hair: LOCKS[(look >> 8) % LOCKS.length],
    top: (look >> 12) % 3,
    tall: 0.95 + (((look >> 16) & 7) / 7) * 0.1,
  };
}
