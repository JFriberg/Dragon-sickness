// The cave troll, who sits in a hollow of the mountain with a pack of goblins about it: two cells broad and three
// high. Of the same brood as they are - the jaw thrust out, the tusks, the eyes like embers - and grown past all
// measure: the mountain has grown into it, and lies over its back and its arms in slabs. In its fist it has half a tree with
// a boulder bound into the roots. In pieces, each about the joint it turns on, and at the size it is drawn.
// The figure itself is made in Blender (`art/blender/troll.py`); what is built here stands in for any part that has not come.
// It faces +z and stands with its feet at the origin. And what stands before the mouth of its cave (`art/blender/den.py`).
import { ball, box, cone, cyl, lathe, model, torus, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

export interface TrollParts {
  /** The trunk, standing, its feet's floor at the origin. */
  body: Geo;
  /** The head about the neck, and the jaw about its hinge. */
  head: Geo;
  jaw: Geo;
  /** The upper arm about the shoulder; and the fore-arm with its hand about the elbow: the one at +x, which has the club, and the other. */
  arm: Geo;
  foreR: Geo;
  foreL: Geo;
  /** The thigh about the hip, and the shin with its foot about the knee. */
  thigh: Geo;
  shin: Geo;
  /** The club about the hand that holds it, its head away along +z. */
  club: Geo;
}

/** Where the joints are, in metres: from the feet - and the elbow from the shoulder, the hand from the elbow, the knee from the hip, the jaw from the neck. */
export const JOINT_T = {
  shoulderX: 0.7,
  shoulderY: 2.12,
  shoulderZ: -0.06,
  hipX: 0.34,
  hipY: 1.08,
  neckY: 2.12,
  neckZ: 0.34,
  jawY: -0.034,
  jawZ: 0.112,
  elbow: -0.66,
  knee: -0.5,
  hand: -0.74,
};

const skin: Skin = { c: 0x5d655f, vary: 0.05 };
const skinD: Skin = { c: 0x3f4643, vary: 0.05 };
const pale: Skin = { c: 0x8f8a72, vary: 0.05 };
const crust: Skin = { c: 0x4a4d50, vary: 0.12 };
const hide: Skin = { c: 0x3a291c, vary: 0.1 };
const tooth: Skin = { c: 0xcfc295, vary: 0.04 };
const iron: Skin = { c: 0x2e3136, metal: 0.8, rough: 0.55, vary: 0.08 };
const wood: Skin = { c: 0x40301f, vary: 0.1 };
const bone: Skin = { c: 0xcfc5a8, vary: 0.05 };
const rag: Skin = { c: 0x5e1f19, vary: 0.08 };
const eye: Skin = { c: 0xff6a1e, glow: 2.4, vary: 0 };
const dark: Skin = { c: 0x120d0a, vary: 0 };

let parts: TrollParts | null = null;

export function trollParts(): TrollParts {
  if (parts) return parts;
  const ao = { dist: 0.6, strength: 0.6, ground: null };
  const m = (name: string, g: Geo[], shade: boolean): Geo => made('troll', name, model(g, shade ? ao : false));
  const body = [
    lathe([[0.4, 0.7], [0.52, 1.0], [0.62, 1.35], [0.7, 1.75], [0.66, 2.1], [0.4, 2.4]], 11, skin, 'both').scale(1.1, 1, 0.85),
    at(ball(0.5, pale, 9, 6).scale(1, 0.95, 0.5), 0, 1.45, 0.38),
    lathe([[0.56, 0.5], [0.55, 0.8], [0.52, 1.06]], 10, hide, 'none').scale(1, 1, 0.9),
  ];
  for (const [x, y, z, s] of [[0, 2.35, -0.3, 0.42], [-0.45, 2.3, -0.2, 0.32], [0.45, 2.3, -0.2, 0.32], [0, 1.9, -0.52, 0.36], [-0.4, 1.8, -0.48, 0.28], [0.4, 1.8, -0.48, 0.28]]) body.push(at(box(s, s * 0.8, s, crust, 0.05).rotateY(x + y), x, y, z));
  const head = [at(ball(0.3, skin, 9, 6).scale(1.1, 0.9, 1.05), 0, 0.1, 0.1), at(box(0.55, 0.1, 0.16, skinD, 0.03), 0, 0.2, 0.34), at(ball(0.09, skinD, 6, 4), 0, 0.08, 0.42)];
  for (const s of [-1, 1]) head.push(at(ball(0.035, eye, 5, 4), s * 0.15, 0.13, 0.38));
  const jaw = [at(box(0.44, 0.16, 0.36, skinD, 0.05), 0, -0.08, 0.12)];
  for (const s of [-1, 1]) jaw.push(at(cone(0.045, 0.2, 5, tooth), s * 0.17, 0.06, 0.26));
  const arm = [at(cyl(0.2, 0.17, 0.7, 8, skin), 0, -0.32, 0), at(ball(0.24, crust, 6, 4), 0, 0.02, 0)];
  const fore = [at(cyl(0.17, 0.2, 0.62, 8, skin), 0, -0.34, 0), at(box(0.28, 0.26, 0.3, skinD, 0.06), 0, -0.78, 0.03)];
  const thigh = [at(cyl(0.24, 0.2, 0.56, 8, skin), 0, -0.24, 0)];
  const shin = [at(cyl(0.2, 0.18, 0.44, 8, skin), 0, -0.24, 0), at(box(0.34, 0.16, 0.46, skinD, 0.05), 0, -0.5, 0.08)];
  const club = [at(cyl(0.1, 0.06, 1.3, 8, wood).rotateX(Math.PI / 2), 0, 0, 0.3), at(ball(0.34, crust, 7, 5), 0, 0, 1.3), at(torus(0.33, 0.03, 10, 4, iron), 0, 0, 1.2)];
  for (let i = 0; i < 6; i++) club.push(at(cone(0.04, 0.2, 5, iron).translate(0, 0.38, 0).rotateZ((i * Math.PI) / 3), 0, 0, 1.3));
  parts = {
    body: m('body', body, true), head: m('head', head, true), jaw: m('jaw', jaw, false), arm: m('arm', arm, false),
    foreR: m('foreR', fore.map((g) => g.clone() as Geo), false), foreL: m('foreL', fore, false), thigh: m('thigh', thigh, false), shin: m('shin', shin, false), club: m('club', club, false),
  };
  return parts;
}

export interface DenParts {
  /** What stands to the left of the mouth of a troll's cave, and to the right of it, as one looks in; and the midden before it. */
  stakes: Geo[];
  bones: Geo;
  /** The black of a mouth that nobody has looked into: a cell wide and a cell high, and over into the rock about it. */
  black: Geo;
}

let den: DenParts | null = null;

export function denParts(): DenParts {
  if (den) return den;
  const stake = (): Geo[] => [at(cyl(0.05, 0.08, 2.8, 7, wood), 0, 1.2, 0), at(ball(0.16, bone, 7, 5), 0, 2.2, 0.08), at(box(0.3, 0.6, 0.02, rag), 0.2, 1.6, 0.08), at(ball(0.3, crust, 6, 4).scale(1, 0.5, 1), 0, 0.05, 0)];
  const heap = [at(ball(0.9, hide, 8, 4).scale(1, 0.1, 0.7), 0, 0, 0)];
  for (let i = 0; i < 9; i++) heap.push(at(cyl(0.025, 0.025, 0.4, 5, bone).rotateX(Math.PI / 2).rotateY(i * 1.3), Math.cos(i * 2.1) * 0.5, 0.1, Math.sin(i * 2.1) * 0.35));
  den = {
    stakes: [0, 1].map((i) => made('den', `stake${i}`, model(stake(), false))),
    bones: made('den', 'bones', model(heap, false)),
    black: model([at(box(1.5, 1.3, 0.02, { ...dark, c: 0x000000, rough: 1 }), 0, 0.5, 0)], false),
  };
  return den;
}
