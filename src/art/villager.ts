// The folk of the valley, come up to trade - and those of them who come by night to rob. Twice the height
// of a dwarf, lean where a dwarf is broad. In pieces, like the dwarf, each about the joint it turns on. A
// figure faces +z and stands with its feet at the origin.
import * as THREE from 'three';
import { ball, box, cone, cyl, dress, jitter, lathe, model, taper, torus, tube, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

export interface VillagerParts {
  /** Tunic, its skirt and the yoke over the shoulders: takes the villager's own colour. */
  body: Geo;
  /** Belt, purse, knife and neckcloth: the same on all. */
  trim: Geo;
  /** What may be worn over the tunic: an apron, a jerkin of hide, a satchel on a strap. */
  overs: Geo[];
  /** Head and face, about the neck. */
  head: Geo;
  /** Hair, about the neck, in the colour of the hair: cropped, tied back, thin on top, in a bun, in a braid. */
  hairs: Geo[];
  /** Brows, and what grows below them, about the neck, in the colour of the hair: nothing, a moustache, a beard. */
  faces: Geo[];
  /** What is on the head, about the neck: a straw hat, a felt cap with a feather, a kerchief. */
  hats: Geo[];
  /** A sleeve to the elbow, hanging from the shoulder at the origin: takes the villager's colour. */
  arm: Geo;
  /** The forearm and the hand. */
  hand: Geo;
  /** A leg, hanging from the hip at the origin: takes the colour of the breeches. */
  leg: Geo;
  /** The boot on it. */
  boot: Geo;
  /** One who comes to rob: a cloak down the back and a mantle over the shoulders. */
  cloak: Geo;
  /** Its hood, up, about the neck. */
  cowl: Geo;
  /** The cloth over its face, about the neck. */
  mask: Geo;
  /** The cudgel in its fist, about the shoulder of the arm that holds it. */
  cudgel: Geo;
  /** What it makes off with: a sack on its back, full. */
  sack: Geo;
}

/** Where the joints are, from the feet. */
export const JOINT_V = {
  shoulderX: 0.37,
  shoulderY: 2.0,
  hipX: 0.14,
  hipY: 1.22,
  neckY: 2.12,
};

/** Part of a shape turned round the Y axis: from `from` round by `span`, where 0 is the front (+z) and a quarter turn is +x. */
function arc(profile: readonly (readonly [number, number])[], seg: number, from: number, span: number, s: Skin): Geo {
  return dress(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg, from, span), { smooth: true, ...s });
}

let parts: VillagerParts | null = null;

export function villagerParts(): VillagerParts {
  if (parts) return parts;
  const cloth = { c: 0xf2f2f2, vary: 0.06, rough: 0.9 };
  const clothDark = { c: 0xb2b2b2, vary: 0.07, rough: 0.9 };
  const leather = { c: 0x4a3423, vary: 0.08 };
  const leatherDark = { c: 0x2e2118, vary: 0.08 };
  const leatherPale = { c: 0x7a5636, vary: 0.08 };
  const skin = { c: 0xd3a17e, vary: 0.03 };
  const skinDark = { c: 0xc18c6b, vary: 0.03 };
  const hair = { c: 0xf0f0f0, vary: 0.1 };
  const hairDark = { c: 0xb4b4b4, vary: 0.08 };
  const brass = { c: 0xd8a640, metal: 0.9, rough: 0.35 };
  const linen = { c: 0xd9cfb0, vary: 0.06 };
  const linenDark = { c: 0xb5a885, vary: 0.07 };
  const ao = { dist: 0.5, strength: 0.7, ground: null };
  const soft = { dist: 0.3, strength: 0.5, ground: null };
  const Z = 0.68;

  // ---- the trunk: wider at the shoulder than at the waist, with a yoke over the shoulders and a skirt to
  // the tunic that hangs to the knee.
  const skirt = lathe([[0.37, 0], [0.348, 0.2], [0.3, 0.42], [0.262, 0.5]], 10, cloth, 'bottom');
  skirt.scale(1, 1, Z);
  const body = model(
    [
      at(taper(box(0.5, 0.72, 0.3, cloth, 0.06), 1.26, 1.06), 0, 1.66, 0),
      at(cyl(0.16, 0.4, 0.17, 10, { c: 0xd2d2d2, vary: 0.06, rough: 0.9 }).scale(1, 1, 0.56), 0, 1.985, 0),
      at(cyl(0.115, 0.16, 0.08, 8, cloth), 0, 2.09, 0),
      at(skirt, 0, 0.84, 0),
      at(cyl(0.377, 0.381, 0.05, 10, clothDark, true).scale(1, 1, Z), 0, 0.866, 0),
      // The slit at the throat, and its lace.
      at(box(0.04, 0.2, 0.02, clothDark), 0, 1.79, 0.158),
      at(box(0.09, 0.016, 0.02, clothDark), 0, 1.83, 0.16),
      at(box(0.09, 0.016, 0.02, clothDark), 0, 1.76, 0.16),
    ],
    ao,
  );
  const knot = cone(0.062, 0.14, 4, { c: 0xb8452c, vary: 0.06 });
  knot.rotateX(Math.PI);
  const trim = model(
    [
      at(box(0.545, 0.085, 0.36, leather, 0.015), 0, 1.32, 0),
      at(box(0.085, 0.1, 0.03, brass), 0, 1.32, 0.182),
      // A purse at one hip, and a knife in its sheath at the other.
      at(box(0.15, 0.17, 0.1, leatherPale, 0.03), -0.24, 1.2, 0.15),
      at(box(0.16, 0.06, 0.105, leather, 0.02), -0.24, 1.265, 0.152),
      at(box(0.05, 0.2, 0.035, leatherDark, 0.01).rotateZ(0.14), 0.23, 1.2, 0.17),
      at(box(0.035, 0.08, 0.03, { c: 0x8a6844, vary: 0.08 }).rotateZ(0.14), 0.212, 1.33, 0.172),
      // The neckcloth: the one bright thing about it.
      at(cyl(0.15, 0.128, 0.07, 8, { c: 0xb8452c, vary: 0.06 }), 0, 2.1, 0.01),
      at(knot, 0, 2.03, 0.152),
    ],
    soft,
  );

  // ---- over the tunic ------------------------------------------------------------------------------------
  // An apron of linen: a bib, and a panel down to the knee, on a tape round the neck and one round the waist.
  const apron = model(
    [
      at(box(0.3, 0.38, 0.02, linen), 0, 1.6, 0.17),
      at(box(0.36, 0.52, 0.02, linen).rotateX(-0.147), 0, 1.075, 0.234),
      at(box(0.56, 0.035, 0.372, linenDark), 0, 1.385, 0),
      at(box(0.028, 0.36, 0.02, linenDark).rotateZ(-0.27), 0.092, 1.93, 0.166),
      at(box(0.028, 0.36, 0.02, linenDark).rotateZ(0.27), -0.092, 1.93, 0.166),
      at(box(0.15, 0.12, 0.014, linenDark).rotateX(-0.147), 0.07, 1.1, 0.243),
    ],
    soft,
  );
  // A jerkin of hide, laced down the front, the fleece of it showing at the edges.
  const hide = { c: 0x6b4a30, vary: 0.08 };
  const fleece = { c: 0xd8ccb0, vary: 0.08 };
  const jerkin = model(
    [
      at(taper(box(0.548, 0.5, 0.345, hide, 0.05), 1.18, 1.05), 0, 1.63, 0),
      at(box(0.56, 0.05, 0.358, fleece, 0.02), 0, 1.4, 0),
      at(box(0.03, 0.46, 0.012, leatherDark), 0, 1.63, 0.181),
      ...[1.5, 1.63, 1.76].map((y) => at(box(0.085, 0.024, 0.02, { c: 0xd9c9a0 }), 0, y, 0.186)),
      // Fleece where the arms come through.
      at(box(0.05, 0.16, 0.26, fleece, 0.02), -0.318, 1.8, 0),
      at(box(0.05, 0.16, 0.26, fleece, 0.02), 0.318, 1.8, 0),
    ],
    soft,
  );
  // A satchel on a strap across the chest, the bag of it behind one hip.
  const satchel = model(
    [
      at(box(0.06, 0.94, 0.02, leather).rotateZ(0.62), 0, 1.66, 0.17),
      at(box(0.06, 0.94, 0.02, leather).rotateZ(0.62), 0, 1.66, -0.17),
      at(box(0.29, 0.26, 0.13, leatherPale, 0.03), 0.25, 1.2, -0.22),
      at(box(0.3, 0.13, 0.14, leather, 0.02), 0.25, 1.28, -0.222),
      at(box(0.04, 0.05, 0.02, brass), 0.25, 1.22, -0.295),
    ],
    soft,
  );

  // ---- the head, about the neck --------------------------------------------------------------------------
  const dark = { c: 0x1c1613, vary: 0 };
  const head = model(
    [
      at(cyl(0.085, 0.1, 0.17, 7, skin), 0, 0.03, 0),
      at(ball(0.215, skin, 10, 8).scale(0.93, 1.05, 0.97), 0, 0.27, 0),
      // A jaw and a chin, so that the face is not a ball.
      at(box(0.21, 0.11, 0.17, skin, 0.04), 0, 0.105, 0.07),
      at(ball(0.05, skinDark, 6, 5).scale(0.8, 1.25, 1.15), 0, 0.235, 0.203),
      at(ball(0.05, skinDark, 5, 4).scale(0.45, 1, 0.75), -0.198, 0.26, -0.01),
      at(ball(0.05, skinDark, 5, 4).scale(0.45, 1, 0.75), 0.198, 0.26, -0.01),
      at(box(0.05, 0.04, 0.02, dark), -0.078, 0.3, 0.188),
      at(box(0.05, 0.04, 0.02, dark), 0.078, 0.3, 0.188),
      at(box(0.09, 0.017, 0.02, { c: 0x8a5446, vary: 0 }), 0, 0.152, 0.18),
    ],
    { dist: 0.4, strength: 0.6, ground: null },
  );

  // Hair. The cap of it sits back on the head, so that the brow shows.
  const cap = (): Geo => {
    const g = lathe([[0.213, 0], [0.223, 0.1], [0.19, 0.2], [0.1, 0.258], [0, 0.27]], 10, hair, 'none');
    g.scale(0.95, 1, 1).rotateX(-0.36);
    return at(g, 0, 0.292, -0.012);
  };
  const nape = (): Geo => at(box(0.3, 0.17, 0.11, hair, 0.03), 0, 0.2, -0.15);
  const cropped = model([cap(), nape()], soft);
  // Tied back: a tail of it down between the shoulders, with a cord round it.
  const tail = tube([[0, 0.3, -0.2], [0, 0.16, -0.26], [0, 0, -0.245], [0, -0.14, -0.215]], (t) => 0.062 - t * 0.034, 6, hair);
  const tied = model([cap(), nape(), tail, at(cyl(0.05, 0.05, 0.035, 6, { c: 0x7a3a2a }), 0, 0.165, -0.258)], soft);
  // Thin on top: what is left of it, round the back and over the ears.
  const thin = model(
    [at(box(0.34, 0.18, 0.12, hair, 0.03), 0, 0.25, -0.14), at(box(0.05, 0.15, 0.2, hair, 0.02), -0.188, 0.275, -0.05), at(box(0.05, 0.15, 0.2, hair, 0.02), 0.188, 0.275, -0.05)],
    soft,
  );
  // Put up in a bun.
  const bun = model([cap(), nape(), at(ball(0.088, hair, 6, 5), 0, 0.4, -0.2), at(torus(0.06, 0.016, 7, 4, hairDark).rotateX(Math.PI / 2), 0, 0.4, -0.15)], soft);
  // A braid, down the back to the waist.
  const braidParts: Geo[] = [cap(), nape()];
  for (let i = 0; i < 6; i++) braidParts.push(at(ball(0.062 - i * 0.005, i % 2 ? hairDark : hair, 5, 4).scale(1, 1.15, 0.9), 0, 0.2 - i * 0.092, -0.235 + i * 0.006));
  braidParts.push(at(cyl(0.035, 0.035, 0.04, 5, { c: 0xb8452c }), 0, -0.35, -0.2));
  const braid = model(braidParts, soft);

  // Brows; and below them nothing, a moustache, or a beard round the jaw.
  const brows = (): Geo[] => [at(box(0.088, 0.028, 0.03, hair).rotateZ(-0.12), -0.08, 0.345, 0.184), at(box(0.088, 0.028, 0.03, hair).rotateZ(0.12), 0.08, 0.345, 0.184)];
  const tache = (): Geo[] => [
    at(box(0.14, 0.036, 0.03, hair, 0.01), 0, 0.183, 0.198),
    at(box(0.04, 0.06, 0.03, hair, 0.01).rotateZ(0.3), -0.078, 0.158, 0.19),
    at(box(0.04, 0.06, 0.03, hair, 0.01).rotateZ(-0.3), 0.078, 0.158, 0.19),
  ];
  const faceBare = model(brows(), false);
  const faceTache = model([...brows(), ...tache()], false);
  const faceBeard = model(
    [
      ...brows(),
      ...tache(),
      at(ball(0.135, hair, 7, 5).scale(1.0, 0.82, 0.8), 0, 0.1, 0.085),
      at(box(0.05, 0.16, 0.14, hair, 0.02), -0.178, 0.19, 0.03),
      at(box(0.05, 0.16, 0.14, hair, 0.02), 0.178, 0.19, 0.03),
    ],
    soft,
  );

  // A straw hat with a wide brim: worn back on the head, its brim a little out of true.
  const straw = { c: 0xd9bd72, vary: 0.1 };
  const brim = jitter(cyl(0.47, 0.5, 0.032, 12, straw), 0.012, 5);
  const strawParts = [
    at(brim, 0, 0.405, 0),
    at(lathe([[0.222, 0], [0.208, 0.1], [0.13, 0.172], [0, 0.19]], 10, straw, 'none'), 0, 0.41, 0),
    at(cyl(0.224, 0.228, 0.045, 10, { c: 0x6a3a2a, vary: 0.06 }, true), 0, 0.44, 0),
  ];
  for (const g of strawParts) g.translate(0, -0.4, 0).rotateX(-0.14).translate(0, 0.4, -0.01);
  const strawHat = model(strawParts, { dist: 0.4, strength: 0.6, ground: null });
  // A cap of felt, soft, with a rolled edge and a cock's feather in it.
  const felt = { c: 0x5a6248, vary: 0.08 };
  const feather = box(0.018, 0.24, 0.06, { c: 0xb5552e, vary: 0.06 });
  feather.rotateZ(-0.45).rotateX(-0.3);
  const feltParts = [
    at(lathe([[0.224, 0], [0.238, 0.05], [0.214, 0.13], [0.11, 0.186], [0, 0.192]], 10, felt, 'none'), 0, 0.37, 0),
    at(torus(0.226, 0.026, 10, 5, { c: 0x485038, vary: 0.08 }), 0, 0.376, 0),
    at(feather, 0.19, 0.5, -0.06),
  ];
  for (const g of feltParts) g.translate(0, -0.37, 0).rotateX(-0.2).translate(0, 0.375, -0.012);
  const feltCap = model(feltParts, { dist: 0.4, strength: 0.6, ground: null });
  // A kerchief of linen over the hair, knotted at the nape.
  const kerchiefParts = [
    at(lathe([[0.226, 0], [0.236, 0.07], [0.205, 0.17], [0.1, 0.235], [0, 0.245]], 10, linen, 'none').scale(0.96, 1, 1), 0, 0.3, 0),
    // Down over the ears and the back of the head, open about the face.
    arc([[0.212, 0.14], [0.226, 0.3]], 8, 1.15, Math.PI * 2 - 2.3, linen).scale(0.96, 1, 1),
    at(ball(0.05, linenDark, 5, 4), 0, 0.17, -0.21),
    at(box(0.05, 0.15, 0.02, linenDark).rotateZ(0.35), -0.04, 0.09, -0.215),
    at(box(0.05, 0.15, 0.02, linenDark).rotateZ(-0.35), 0.04, 0.09, -0.215),
  ];
  kerchiefParts[0].translate(0, -0.3, 0).rotateX(-0.3).translate(0, 0.3, -0.012);
  const kerchief = model(kerchiefParts, { dist: 0.4, strength: 0.6, ground: null });

  // ---- limbs ----------------------------------------------------------------------------------------------
  // The sleeve is rolled to the elbow; the forearm below it is bare, and bent a little forward.
  const arm = model(
    [at(ball(0.105, cloth, 7, 5), 0, -0.01, 0), at(cyl(0.1, 0.086, 0.44, 7, cloth), 0, -0.23, 0), at(cyl(0.098, 0.098, 0.065, 7, clothDark), 0, -0.46, 0)],
    soft,
  );
  const hand = model(
    [
      at(cyl(0.072, 0.058, 0.38, 7, skin).rotateX(-0.13), 0, -0.66, 0.024),
      at(ball(0.08, skin, 7, 5).scale(0.85, 1.2, 1.0), 0, -0.915, 0.055),
      at(box(0.04, 0.075, 0.045, skinDark, 0.012), 0, -0.905, 0.118),
    ],
    false,
  );
  const wool = { c: 0xf0f0f0, vary: 0.06, rough: 0.95 };
  const leg = model(
    [at(cyl(0.128, 0.108, 0.5, 7, wool), 0, -0.25, 0), at(cyl(0.108, 0.088, 0.44, 7, wool), 0, -0.7, 0), at(box(0.14, 0.11, 0.02, { c: 0xb8b8b8, vary: 0.06 }), 0, -0.53, 0.103)],
    false,
  );
  const boot = model(
    [
      at(cyl(0.104, 0.098, 0.26, 7, leather), 0, -0.99, 0),
      at(cyl(0.118, 0.11, 0.065, 7, leatherPale), 0, -0.87, 0),
      at(box(0.2, 0.13, 0.36, leather, 0.04), 0, -1.15, 0.07),
      at(box(0.212, 0.036, 0.378, leatherDark), 0, -1.2, 0.07),
    ],
    soft,
  );

  // ---- those who come to rob -------------------------------------------------------------------------------
  // A cloak, dark, down the back to the knee, its hem in rags; and a mantle of the same over both shoulders.
  const night = { c: 0x2c2c33, vary: 0.08, rough: 0.95 };
  const nightDark = { c: 0x1f1f25, vary: 0.08, rough: 0.95 };
  const fall = jitter(arc([[0.45, 0.76], [0.42, 1.2], [0.39, 1.7], [0.365, 2.02]], 8, Math.PI - 0.86, 1.72, night), 0.014, 9);
  fall.scale(1, 1, 0.64);
  const cloak = model(
    [
      fall,
      at(cyl(0.19, 0.47, 0.27, 10, night).scale(1, 1, 0.6), 0, 1.955, 0),
      // The clasp at the throat.
      at(box(0.07, 0.07, 0.03, { c: 0x8a8f98, metal: 0.8, rough: 0.4 }), 0, 2.03, 0.13),
    ],
    ao,
  );
  // The hood, up: deep, with a point that falls behind, and open only about the eyes.
  const peak = cone(0.105, 0.4, 6, nightDark);
  peak.rotateX(-2.55);
  const cowl = model(
    [
      at(lathe([[0.252, 0], [0.24, 0.1], [0.17, 0.185], [0, 0.215]], 10, night, 'none'), 0, 0.37, -0.02),
      at(arc([[0.235, -0.07], [0.262, 0.1], [0.262, 0.3], [0.252, 0.372]], 8, 0.82, Math.PI * 2 - 1.64, night), 0, 0, -0.02),
      // The edge of it, over the brow.
      at(arc([[0.262, 0.345], [0.268, 0.395]], 5, -0.82, 1.64, nightDark), 0, 0, -0.02),
      at(peak, 0, 0.36, -0.3),
    ],
    { dist: 0.4, strength: 0.65, ground: null },
  );
  // The cloth over nose and mouth: the one thing about it that has a colour.
  const red = { c: 0x8e2f24, vary: 0.07 };
  const mask = model(
    [at(lathe([[0.2, 0.05], [0.226, 0.15], [0.222, 0.272]], 10, red, 'none').scale(0.95, 1, 0.99), 0, 0, 0), at(ball(0.06, red, 6, 5).scale(0.85, 1.2, 1.1), 0, 0.225, 0.2)],
    false,
  );
  // A cudgel: a length of ash, thick at the end, with iron driven into it.
  const club = lathe([[0.028, 0], [0.033, 0.3], [0.06, 0.56], [0.086, 0.76], [0.078, 0.87], [0.03, 0.91]], 7, { c: 0x8a6a46, vary: 0.1 });
  const studs: Geo[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, y = 0.68 + (i % 2) * 0.13;
    studs.push(at(box(0.03, 0.03, 0.03, { c: 0x6a707a, metal: 0.85, rough: 0.4 }), Math.cos(a) * 0.08, y, Math.sin(a) * 0.08));
  }
  const cudgelParts = [club, ...studs];
  for (const g of cudgelParts) g.rotateX(1.3).translate(0, -0.915 - 0.027, 0.055 - 0.096);
  const cudgel = model(cudgelParts, false);
  // The sack: on its back, on a cord across the chest, and so full that what is in it shows at the neck of it.
  const sackcloth = { c: 0x7c6e56, vary: 0.12 };
  const gold = { c: 0xf2b21a, metal: 0.9, rough: 0.3, glow: 0.18 };
  const sack = model(
    [
      at(ball(0.3, sackcloth, 8, 6).scale(1, 1.2, 0.8), 0, 1.62, -0.4),
      // A patch on it, and the cord it is tied with.
      at(box(0.2, 0.18, 0.02, { c: 0x5f5444, vary: 0.08 }).rotateZ(0.2), 0.06, 1.56, -0.645),
      at(cyl(0.09, 0.15, 0.14, 7, sackcloth), 0, 2.0, -0.4),
      at(torus(0.09, 0.018, 7, 4, { c: 0x5a4a34 }), 0, 1.96, -0.4),
      at(box(0.08, 0.05, 0.08, gold), -0.03, 2.08, -0.4),
      at(box(0.07, 0.06, 0.05, gold).rotateZ(0.5), 0.05, 2.07, -0.38),
      at(box(0.05, 0.96, 0.02, { c: 0x5a4a34 }).rotateZ(-0.6), 0, 1.68, 0.172),
    ],
    { dist: 0.4, strength: 0.55, ground: null },
  );

  // The figure itself is made in Blender (art/blender/villager.py); what is built above stands in for any part that has not come.
  const m = (name: string, g: Geo): Geo => made('villager', name, g);
  const ms = (name: string, gs: Geo[]): Geo[] => gs.map((g, i) => m(name + i, g));
  parts = {
    body: m('body', body), trim: m('trim', trim), overs: ms('over', [apron, jerkin, satchel]), head: m('head', head),
    hairs: ms('hair', [cropped, tied, thin, bun, braid]), faces: ms('face', [faceBare, faceTache, faceBeard]), hats: ms('hat', [strawHat, feltCap, kerchief]),
    arm: m('arm', arm), hand: m('hand', hand), leg: m('leg', leg), boot: m('boot', boot),
    cloak: m('cloak', cloak), cowl: m('cowl', cowl), mask: m('mask', mask), cudgel: m('cudgel', cudgel), sack: m('sack', sack),
  };
  return parts;
}

/** Colours the valley folk wear: undyed wool and earth, where the dwarfs wear jewel colours. */
export const HOMESPUN = [0x8a7a5a, 0x5e6e4a, 0x7a5540, 0x4e6074, 0x9a8a6a, 0x74504a, 0x60685a, 0x8a6a3a].map((h) => new THREE.Color(h));
const LOCKS = [0x5a3a22, 0x2a2420, 0x8a5a2c, 0x9a9a98, 0x7a5230, 0xc49a54].map((h) => new THREE.Color(h));
const BREECHES = [0x4a4038, 0x5a4a3a, 0x3e4440, 0x54463c].map((h) => new THREE.Color(h));
/** What those who rob wear under the cloak: the colours of the dark. */
const DARK = [0x3b3836, 0x40352c, 0x2f3a3a, 0x443a3e].map((h) => new THREE.Color(h));
const DARK_LEGS = new THREE.Color(0x2a2826);

export interface VillagerLook {
  cloth: THREE.Color;
  hair: THREE.Color;
  legs: THREE.Color;
  /** Which hair: cropped, tied back, thin on top, a bun, a braid. */
  locks: number;
  /** Which of `faces`. */
  face: number;
  /** What is on the head: -1 for nothing, else which of `hats`. */
  hat: number;
  /** What is over the tunic: -1 for nothing, else which of `overs`. */
  over: number;
  tall: number;
  broad: number;
}

/**
 * How large one of the folk of the valley is drawn. The figure is modelled the height of two dwarfs of
 * old; they stand a metre and eighty, a head and more over a dwarf.
 */
export const FOLK_SIZE = { tall: 0.735, broad: 0.75 };

/** What one of them looks like, read out of the number it was given when it set out. */
export function villagerLook(look: number, raid = false): VillagerLook {
  const woman = ((look >> 24) & 1) === 1;
  const hatPick = (look >> 12) & 3;
  // Bare-headed, a straw hat, and for a man a felt cap, for a woman a kerchief.
  const hat = hatPick === 0 ? -1 : hatPick === 1 ? 0 : woman ? 2 : 1;
  let locks = woman ? 3 + ((look >> 14) & 1) : ((look >> 14) & 3) % 3;
  // A bun will not go under a hat: under one, the hair is braided.
  if (locks === 3 && hat >= 0) locks = 4;
  const tall = 0.95 + (((look >> 16) & 7) / 7) * 0.1;
  return {
    cloth: raid ? DARK[look % DARK.length] : HOMESPUN[look % HOMESPUN.length],
    hair: LOCKS[(look >> 8) % LOCKS.length],
    legs: raid ? DARK_LEGS : BREECHES[(look >> 26) % BREECHES.length],
    locks,
    face: woman ? 0 : [0, 1, 2, 0][(look >> 20) & 3],
    hat,
    over: ((look >> 22) & 3) - 1,
    tall: FOLK_SIZE.tall * (woman ? tall - 0.035 : tall),
    broad: FOLK_SIZE.broad * (woman ? 0.9 + (((look >> 28) & 3) / 3) * 0.06 : 0.98 + (((look >> 28) & 3) / 3) * 0.09),
  };
}
