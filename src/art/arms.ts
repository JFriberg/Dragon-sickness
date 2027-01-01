// Arms: the heavy armour a dwarf goes in, its great shield and its spear; the weapon rack of stone they
// are kept on, and the armourer's bench they are made at. The pieces of armour are modelled as the dwarf
// is (see dwarf.ts) - each about the joint it turns on - to be drawn in place of, or over, the dwarf's own.
import { ball, boulder, box, cone, cyl, ico, lathe, mirrorX, model, prism, skew, taper, torus, type Geo, type Skin } from './kit';
import { JOINT } from './dwarf';
import { DRESSED } from './stone';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);
const X90 = Math.PI / 2;
const rr = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;

// The arms of the hold are all of one metal: dark iron, from the helm to the foot of the shield - black from the
// forge and oiled, not polished: grim to look at. Plate is hammered, not turned: its curves are left in facets,
// so that each catches the light its own way. A shade lighter and a shade darker of the same iron tell one plate
// from the next; rivets, edges and what is worn are rubbed to a duller grey.
const plate: Skin = { c: 0x596069, metal: 0.88, rough: 0.46, vary: 0.08, smooth: false };
const plateL: Skin = { c: 0x6b727c, metal: 0.88, rough: 0.42, vary: 0.07, smooth: false };
const plateD: Skin = { c: 0x383d45, metal: 0.88, rough: 0.54, vary: 0.07, smooth: false };
const steel: Skin = { c: 0x868d96, metal: 0.9, rough: 0.38 };
const trim: Skin = { c: 0x989fa7, metal: 0.9, rough: 0.35 };
// Gold is for the king's helm, and for nothing else.
const gold: Skin = { c: 0xe0ae3a, metal: 0.95, rough: 0.3, vary: 0.05, smooth: false };
const goldD: Skin = { c: 0xb07f22, metal: 0.95, rough: 0.36, vary: 0.05, smooth: false };
const leather: Skin = { c: 0x2e2118, vary: 0.08 };
const strap: Skin = { c: 0x4a3423, vary: 0.08 };
const shaft: Skin = { c: 0x5a4029, vary: 0.1 };
const oak: Skin = { c: 0x8a6642, vary: 0.1 };
const oakD: Skin = { c: 0x5c4129, vary: 0.1 };
// The stone of the rack is the dark, dressed stone of the other works, a shade cooler: it has to stand out
// from the rock of the wall it is set against.
const stone: Skin = { c: 0x7b7c7e, vary: 0.1 };
const stoneD: Skin = { c: 0x5e6064, vary: 0.1 };
const rough: Skin = { c: DRESSED, vary: 0.1 };
// What is cut in relief on the king's rack: the same stone, a shade paler, so that it shows in lantern light.
const DRESS_L: Skin = { c: 0x9a9b9c, vary: 0.06 };
const noAO = { dist: 0.3, strength: 0.5, ground: null };

// ---- the armour -------------------------------------------------------------------------------------------

/** How high the rim of the helm sits on the head, from the feet. */
const HELM_RIM = 1.138;

/**
 * The helm, about the neck: a skull of plates drawn up to a blunt point, with a comb over it from brow to
 * nape; a band about the brow, and the stone the dwarfs are seen by in the dark; a bar down over the
 * nose, a plate over each cheek, and three lames over the nape. The face and the beard stay bare.
 */
function helmParts(): Geo[] {
  const NK = JOINT.neckY;
  // Its rim sits over the brows, which show under it.
  const B = HELM_RIM - NK;
  const out: Geo[] = [
    at(lathe([[0.2, 0], [0.204, 0.055], [0.186, 0.125], [0.13, 0.185], [0.055, 0.22], [0, 0.228]], 8, plate, 'none'), 0, B, 0),
    at(cyl(0.209, 0.209, 0.046, 8, plateL), 0, B + 0.02, 0),
    // The comb: highest at the crown, and running down to the brow and the nape.
    at(box(0.046, 0.05, 0.2, plateD, 0.012), 0, B + 0.238, -0.01),
    at(box(0.046, 0.05, 0.13, plateD, 0.012).rotateX(0.62), 0, B + 0.187, 0.135),
    at(box(0.046, 0.05, 0.13, plateD, 0.012).rotateX(-0.62), 0, B + 0.187, -0.155),
    // Over the nose: a bar from the brow band, standing clear of the nose itself.
    at(box(0.05, 0.04, 0.06, plateD, 0.008), 0, B + 0.012, 0.218),
    at(box(0.036, 0.135, 0.026, plateD, 0.008), 0, B - 0.05, 0.24),
    at(ico(0.03, 0, { c: 0x7ff5ea, glow: 1.3, vary: 0 }), 0, B + 0.07, 0.196),
  ];
  for (const s of [-1, 1]) {
    // The cheek plates hang from the band, and draw in a little towards the jaw.
    out.push(at(box(0.034, 0.2, 0.2, plate, 0.012).rotateZ(s * 0.1), s * 0.193, B - 0.085, 0.025));
    out.push(at(ball(0.017, trim, 5, 4), s * 0.213, B - 0.03, 0.075));
    // The nape: one lame square behind, and one to either side of it, each standing out a little at its foot.
    out.push(at(box(0.17, 0.14, 0.032, plateD, 0.01).rotateX(0.22).rotateY(s * 0.95), s * 0.135, B - 0.08, -0.125));
  }
  out.push(at(box(0.25, 0.14, 0.032, plate, 0.01).rotateX(0.22), 0, B - 0.08, -0.196));
  return out;
}

/**
 * The king's helm, about the neck: the only one of its kind, and known across a field. The skull of
 * steel is the dwarfs' own, a little higher; but its brow band is a crown of gold - a broad band with
 * eight square merlons standing up from it, the two at the brow taller - and over the skull, from brow
 * to nape, stands a crest of five steel blades edged in gold, tall in the middle and stepping down to
 * either end: the ridge of the mountain. The bar over the nose and the edges of the cheek plates are gold;
 * the stone at the brow is larger, and burns warm.
 */
function kingHelmParts(): Geo[] {
  const NK = JOINT.neckY;
  const B = HELM_RIM - NK;
  const out: Geo[] = [
    at(lathe([[0.2, 0], [0.206, 0.06], [0.19, 0.135], [0.136, 0.2], [0.06, 0.24], [0, 0.25]], 8, plateL, 'none'), 0, B, 0),
    // The crown: a broad band, a narrow rim over and under it.
    at(cyl(0.213, 0.213, 0.066, 8, gold), 0, B + 0.03, 0),
    at(cyl(0.219, 0.219, 0.014, 8, goldD), 0, B + 0.004, 0),
    at(cyl(0.217, 0.217, 0.012, 8, goldD), 0, B + 0.062, 0),
    // Over the nose: a bar of gold from the crown, standing clear of the nose itself.
    at(box(0.056, 0.05, 0.06, gold, 0.008), 0, B + 0.012, 0.218),
    at(box(0.04, 0.15, 0.028, gold, 0.008), 0, B - 0.056, 0.242),
    at(ico(0.04, 0, { c: 0xffb347, glow: 1.5, vary: 0 }), 0, B + 0.082, 0.2),
  ];
  // The merlons: one over each face of the band; those to either side of the brow stand taller.
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * (Math.PI / 4);
    const front = i === 0 || i === 7;
    const h = front ? 0.085 : 0.055;
    const g = box(0.07, h, 0.026, gold, 0.006).rotateY(a);
    out.push(at(g, Math.sin(a) * 0.203, B + 0.066 + h / 2, Math.cos(a) * 0.203));
  }
  // The crest: five blades along the comb, each a steel plate with a spine of gold along its top.
  const blades: [number, number, number][] = [[0.15, 0.1, 0.1], [0.075, 0.105, 0.17], [-0.01, 0.11, 0.23], [-0.095, 0.105, 0.17], [-0.17, 0.1, 0.1]];
  for (const [z, len, h] of blades) {
    // (Each sits on the skull where the skull is: lower towards the brow and the nape.)
    const base = B + 0.235 - Math.abs(z + 0.01) * 0.42;
    out.push(at(taper(box(0.03, h, len, plate, 0.004), 1, 0.62), 0, base + h / 2, z));
    out.push(at(box(0.04, 0.022, len * 0.66, gold, 0.004), 0, base + h + 0.004, z));
  }
  // The comb they stand on.
  out.push(at(box(0.05, 0.04, 0.2, plateD, 0.012), 0, B + 0.232, -0.01));
  out.push(at(box(0.05, 0.04, 0.13, plateD, 0.012).rotateX(0.62), 0, B + 0.19, 0.135));
  out.push(at(box(0.05, 0.04, 0.13, plateD, 0.012).rotateX(-0.62), 0, B + 0.19, -0.155));
  for (const s of [-1, 1]) {
    // The cheek plates: steel, edged in gold down the front and along the foot.
    out.push(at(box(0.034, 0.21, 0.2, plateL, 0.012).rotateZ(s * 0.1), s * 0.193, B - 0.09, 0.025));
    out.push(at(box(0.04, 0.21, 0.03, gold, 0.006).rotateZ(s * 0.1), s * 0.196, B - 0.09, 0.122));
    out.push(at(box(0.04, 0.03, 0.2, gold, 0.006).rotateZ(s * 0.1), s * 0.184, B - 0.19, 0.025));
    out.push(at(ball(0.02, gold, 5, 4), s * 0.215, B - 0.03, 0.06));
    out.push(at(box(0.17, 0.15, 0.032, plateD, 0.01).rotateX(0.22).rotateY(s * 0.95), s * 0.135, B - 0.085, -0.125));
  }
  out.push(at(box(0.25, 0.15, 0.032, plate, 0.01).rotateX(0.22), 0, B - 0.085, -0.196));
  out.push(at(box(0.26, 0.028, 0.036, gold, 0.006).rotateX(0.22), 0, B - 0.158, -0.212));
  return out;
}

/**
 * The cuirass, from the feet: breast and back in one barrel of plate, eight-sided, deep in the chest and
 * drawn in at the waist - one of its edges runs down the middle of the breast, as a keel. A band of darker
 * plate is riveted across the chest; a gorget rises to the chin; the belt goes over all, with the ring
 * the lantern hangs by; and under the belt hangs a skirt of two lames. It is drawn in place of the tunic.
 */
function cuirassParts(skirt = true): Geo[] {
  // Every ring of it is turned on the same eight sides, and pressed to the same oval: broad, and no
  // deeper than the dwarf's own chest - its beard still lies over it.
  const ring = (profile: [number, number][], skin: Skin, caps: 'both' | 'none' = 'none'): Geo => lathe(profile, 8, skin, caps).scale(0.9, 1, 0.565);
  const out: Geo[] = [
    ring([[0.238, 0.45], [0.268, 0.56], [0.312, 0.74], [0.328, 0.85], [0.296, 0.925]], plate, 'both'),
    ring([[0.322, 0.77], [0.337, 0.84]], plateD),
    ring([[0.3, 0.9], [0.215, 0.972], [0.165, 0.985]], plateD),
    at(torus(0.165, 0.012, 8, 4, trim).scale(0.9, 1, 0.8), 0, 0.985, 0),
    ring([[0.252, 0.468], [0.258, 0.535]], leather),
    at(box(0.11, 0.1, 0.03, plateL, 0.008), 0, 0.5, 0.157),
  ];
  // Rivets in the band: one in each of the two faces of the breast, and one at either side.
  for (const s of [-1, 1]) {
    out.push(at(ball(0.019, trim, 5, 4), s * 0.108, 0.805, 0.166));
    out.push(at(ball(0.019, trim, 5, 4), s * 0.262, 0.805, 0.074));
  }
  if (skirt) {
    out.push(ring([[0.262, 0.47], [0.305, 0.385]], plate));
    out.push(ring([[0.29, 0.405], [0.332, 0.315]], plateD));
  }
  return out;
}

/**
 * The plates of an arm, hanging from the shoulder: a pauldron of three lames, broad enough to be seen
 * from across a hall; a cop at the elbow; a vambrace, and a gauntlet over the fist. The sleeve shows
 * between the pauldron and the elbow.
 */
function armParts(): Geo[] {
  return [
    at(ball(0.146, plate, 8, 5).scale(1, 0.72, 1.12), 0, 0.022, 0),
    at(cyl(0.132, 0.152, 0.062, 8, plateD), 0, -0.044, 0),
    at(cyl(0.116, 0.136, 0.062, 8, plate), 0, -0.1, 0),
    at(ball(0.017, trim, 5, 4), 0, -0.04, 0.147),
    at(ball(0.017, trim, 5, 4), 0, -0.04, -0.147),
    at(ball(0.088, plateD, 7, 5).scale(1, 0.82, 1), 0, -0.258, -0.012),
    at(cyl(0.091, 0.08, 0.135, 8, plate), 0, -0.347, 0),
    at(box(0.152, 0.125, 0.165, plateD, 0.04), 0, -0.452, 0.012),
  ];
}

/**
 * The plates of a leg, in three as the leg is (see `JOINT.knee` and `JOINT.ankle`): a cuisse over the thigh,
 * hanging from the hip; about the knee, the cop - a round boss, so that it sits right however the knee is bent -
 * and the greave under it; and about the ankle, a sabaton over the boot.
 */
function cuisseParts(): Geo[] {
  return [at(cyl(0.122, 0.116, 0.122, 8, plate), 0, -0.111, 0), at(cyl(0.118, 0.11, 0.05, 8, plateD), 0, -JOINT.knee + 0.035, 0)];
}
function greaveParts(): Geo[] {
  const shin = JOINT.ankle - JOINT.knee;
  return [at(ball(0.118, plateD, 7, 5), 0, 0, 0.006), at(ball(0.022, trim, 5, 4), 0, 0, 0.128), at(cyl(0.106, 0.114, shin - 0.045, 8, plate), 0, -shin / 2 - 0.012, 0)];
}
function sabatonParts(): Geo[] {
  const A = JOINT.ankle;
  return [at(ball(0.112, plateD, 7, 5), 0, 0, 0), at(box(0.2, 0.094, 0.245, plateD, 0.03), 0, A - 0.366, 0.068), at(box(0.16, 0.03, 0.09, plate, 0.012), 0, A - 0.325, 0.14)];
}

// ---- the shield and the spear -------------------------------------------------------------------------------

/**
 * The shield: how tall and how wide it is - as wide as a dwarf's place in the line, to the hair, so that side
 * by side they close edge to edge; how far its edges lie behind the ridge down its middle; how high the point
 * of its foot is cut; how deep the cut for a spear in the middle of its top is, half how wide at its mouth and
 * at its sill; how much is cut off its upper corners; where its band runs, and its boss stands. And where its
 * grip is, from its middle: a bar that stands upright behind the panel at the bearer's left, from `gripLo` to
 * `gripHi`.
 *
 * In the wall a second course stands on the first, each shield over the joint between two, and lapped over
 * them by its pointed foot - all of it but `lap`: so that over the cut in the top of each lower shield there
 * is left a port, and nowhere else. It stands `off` proud of the lower course, so that neither is in the
 * other. The two courses together are `2 * h - foot + lap` long: 1.835, which is what the king stands in his
 * armour, to the tip of his crest.
 */
export const SHIELD = {
  h: 1.0, w: 0.82, keel: 0.035, foot: 0.21, lap: 0.045, off: 0.06, notch: 0.15, notchW: 0.075, sillW: 0.03, corner: 0.07, band: 0.19, bandH: 0.06, boss: -0.07,
  gripX: 0.26, gripZ: -0.11, gripLo: -0.22, gripHi: 0.19,
};

/**
 * The shield, about its middle, its face to +z: all of dark iron. Two flat panels that meet in a low ridge
 * down its middle, their edges swept back from it. Its foot is cut to a point, and its upper corners at the
 * slope of the foot; the middle of its top is cut out, for its bearer's spear. A shoe of black plate runs up
 * both edges of the foot, and a band across the shoulder from edge to edge - in a wall it runs on from one
 * shield to the next. A boss stands on the ridge. Behind, an upright grip.
 */
function shieldParts(boss = true): Geo[] {
  const S = SHIELD, hw = S.w / 2, y0 = -S.h / 2, y1 = S.h / 2, nw = S.notchW, sw = S.sillW, ny = y1 - S.notch;
  const rise = S.foot / hw;
  const sweep = Math.asin(S.keel / hw);
  // How far out from the ridge a piece whose face stands at `z` may run, to end at the shield's edge when the panel is swept back.
  const outTo = (z: number): number => (hw - z * Math.sin(sweep)) / Math.cos(sweep);
  const edge = outTo(0.03), run = outTo(0.054), up = (S.foot * run) / edge;
  const outline: [number, number][] = [[0, y0], [edge, y0 + S.foot], [edge, y1 - S.corner * rise], [edge - S.corner, y1], [nw, y1], [sw, ny], [0, ny]];
  const face: [number, number][] = [[0, y0 + 0.036], [edge - 0.036, y0 + S.foot + 0.016], [edge - 0.036, y1 - S.corner * rise - 0.02], [edge - S.corner - 0.02, y1 - 0.036], [nw + 0.03, y1 - 0.036], [sw + 0.036, ny - 0.02], [0, ny - 0.02]];
  const out: Geo[] = [];
  for (const side of [1, -1]) {
    // (The two panels are a shade apart: the ridge shows in any light.)
    const panel: Geo[] = [
      prism(outline, 0.03, plateD),
      at(prism(face, 0.012, side > 0 ? plate : plateL), 0, 0, 0.03),
      at(prism([[0, y0], [run, y0 + up], [run, y0 + up + 0.085], [0, y0 + 0.085]], 0.02, plateD), 0, 0, 0.034),
      at(box(run, S.bandH, 0.02, plateD), run / 2, S.band, 0.038),
      at(prism([[sw, ny], [sw + 0.026, ny], [nw + 0.026, y1], [nw, y1]], 0.009, trim), 0, 0, 0.03),
    ];
    for (const y of [-0.2, -0.07, 0.06, 0.29]) panel.push(at(ball(0.011, trim, 5, 4), hw - 0.02, y, 0.034));
    for (const g of panel) {
      g.rotateY(sweep);
      out.push(side > 0 ? g : mirrorX(g));
    }
  }
  // The sill of the cut, and the ridge itself: a bar set edge-on, from the point of the foot to the sill.
  out.push(at(box(sw * 2 + 0.05, 0.026, 0.034, trim), 0, ny - 0.011, 0.027));
  const lo = y0 + 0.034, hi = ny - 0.024;
  out.push(at(box(0.034, hi - lo, 0.034, plateL).rotateY(Math.PI / 4), 0, (lo + hi) / 2, 0.026));
  if (boss) {
    // The boss: four faces drawn up to a point, over the ridge.
    out.push(at(cone(0.1, 0.088, 4, steel).rotateX(X90), 0, S.boss, 0.092));
    out.push(at(ball(0.018, trim, 5, 4), 0, S.boss, 0.136));
  }
  // Behind: the grip - an upright bar bound in leather, on two studs.
  const gx = S.gripX * Math.cos(sweep), back = -S.gripX * Math.sin(sweep) - 0.004;
  out.push(at(box(0.036, S.gripHi - S.gripLo + 0.07, 0.036, strap), gx, (S.gripHi + S.gripLo) / 2, S.gripZ));
  for (const y of [S.gripLo - 0.015, S.gripHi + 0.015]) out.push(at(box(0.03, 0.03, back - S.gripZ, plateD), gx, y, (back + S.gripZ) / 2));
  return out;
}

/** How long a spear is, butt to point: more than twice the height of the dwarf that bears it. */
export const SPEAR = 3.24;

/** The head of a spear, from the foot of its socket up: the socket and its ring, two lugs, and a long leaf of bright steel. */
const SPEAR_HEAD = 0.46;
function spearHead(): Geo[] {
  return [
    at(cyl(0.026, 0.031, 0.11, 6, plateD), 0, 0.055, 0),
    at(torus(0.03, 0.009, 6, 4, trim), 0, 0.022, 0),
    at(box(0.16, 0.028, 0.024, plateD, 0.006), 0, 0.1, 0),
    at(lathe([[0.024, 0.1], [0.064, 0.19], [0.038, 0.36], [0, SPEAR_HEAD]], 4, steel, 'none').scale(1, 1, 0.3), 0, 0, 0),
  ];
}

/**
 * A spear, standing on its butt at the origin: an oak shaft shod with an iron spike, bound with
 * leather where the hands go, and its head. (The first three pieces are the shoe and the shaft.)
 */
/** Where the shaft is bound with leather, from its butt: as in arms.py. */
const SPEAR_BOUND = [0.4, 1.2];

function spearParts(): Geo[] {
  const top = SPEAR - SPEAR_HEAD;
  return [
    at(cone(0.027, 0.12, 5, plateD).rotateX(Math.PI), 0, 0.06, 0),
    at(cyl(0.021, 0.025, top - 0.11, 6, shaft), 0, 0.11 + (top - 0.11) / 2, 0),
    // The binding - all the length a hand has it by (see `SPEAR_BOUND` in arms.py) - and a whipping at each end of it.
    at(cyl(0.028, 0.028, SPEAR_BOUND[1] - SPEAR_BOUND[0], 6, leather), 0, (SPEAR_BOUND[0] + SPEAR_BOUND[1]) / 2, 0),
    at(cyl(0.033, 0.033, 0.035, 6, leather), 0, SPEAR_BOUND[0], 0),
    at(cyl(0.033, 0.033, 0.035, 6, leather), 0, SPEAR_BOUND[1], 0),
    ...spearHead().map((g) => g.translate(0, top, 0)),
  ];
}

// ---- what the watch has: a guard a halberd for both hands; a crossbow dwarf its crossbow, and bolts for it ----------
// (Made in Blender - `halberd_pieces` and what follows it in art/blender/arms.py; these stand in for them.)

/** The halberd, from butt to point; and where on its shaft the two hands have it. */
export const HALBERD = 1.8;
export const HALBERD_GRIP = [0.5, 1.05] as const;
/** The crossbow: the length of its tiller, and how much of that is before the hand; and the length of a bolt. */
export const CROSSBOW = 0.62;
export const CROSSBOW_FORE = 0.56;
export const BOLT = 0.36;
/** The guard stand: where the halberd stands on it. */
export const GUARD_STAND = { plinth: 0.14, suitZ: 0.2, postZ: -0.36, halX: 0.25, halZ: -0.3 };
/**
 * The crossbow stand: a bench of stone before, with a back to it - how high its seat is, and how far before the
 * middle of the cell - and behind that a post with a bar for the coat of mail and a knob for the hat.
 */
export const BOW_STAND = { seatY: 0.175, seatZ: 0.28, backZ: 0.025, backY: 0.52, postZ: -0.3, barY: 1.18, topY: 1.4 };

/** Standing on its butt at the origin, its blade towards +x. */
function halberdParts(): Geo[] {
  const sock = HALBERD - 0.5, y0 = sock + 0.02;
  return [
    at(cone(0.028, 0.11, 5, plateD).rotateX(Math.PI), 0, 0.055, 0),
    at(cyl(0.023, 0.026, sock - 0.1, 6, shaft), 0, 0.1 + (sock - 0.1) / 2, 0),
    at(cyl(0.029, 0.029, HALBERD_GRIP[1] - HALBERD_GRIP[0], 6, leather), 0, (HALBERD_GRIP[0] + HALBERD_GRIP[1]) / 2, 0),
    at(cyl(0.032, 0.036, 0.3, 6, plateD), 0, sock + 0.13, 0),
    // The blade, its edge ground bright; the fluke behind it; and the spike over both.
    at(box(0.24, 0.42, 0.022, plateD), 0.14, y0 + 0.14, 0),
    at(box(0.04, 0.5, 0.008, steel), 0.28, y0 + 0.14, 0),
    at(box(0.17, 0.12, 0.018, plateD), -0.1, y0 + 0.09, 0),
    at(cone(0.03, 0.24, 4, steel), 0, HALBERD - 0.12, 0),
  ];
}

/** A bolt along z about its middle, its head towards +z. */
function boltParts(): Geo[] {
  return [
    at(cyl(0.009, 0.009, BOLT - 0.07, 5, oak).rotateX(Math.PI / 2), 0, 0, 0),
    at(cone(0.016, 0.075, 4, steel).rotateX(Math.PI / 2), 0, 0, BOLT / 2 - 0.037),
    at(box(0.036, 0.002, 0.09, { c: 0x8a7350, vary: 0.05 }), 0, 0, -BOLT / 2 + 0.06),
  ];
}

/** As it is held to shoot: its tiller along z about the hand, its bow across at the fore end. */
function crossbowParts(spanned: boolean): Geo[] {
  const z0 = -CROSSBOW * (1 - CROSSBOW_FORE), z1 = CROSSBOW * CROSSBOW_FORE, bz = z1 - 0.07;
  const sweep = spanned ? 0.14 : 0.1;
  const parts: Geo[] = [
    at(box(0.05, 0.056, CROSSBOW, oak, 0.01), 0, 0, (z0 + z1) / 2),
    at(box(0.054, 0.1, 0.13, oak, 0.012), 0, -0.018, z0 + 0.065),
    at(box(0.07, 0.074, 0.06, leather, 0.008), 0, 0, bz),
    at(torus(0.045, 0.008, 8, 4, plateD).rotateY(Math.PI / 2), 0, 0, z1 + 0.04),
  ];
  for (const s of [-1, 1]) {
    // An arm of the bow, swept back; and half of the string.
    const arm = box(0.32, 0.03, 0.022, steel);
    arm.rotateY(s * Math.atan2(sweep, 0.31));
    parts.push(at(arm, s * 0.155, 0, bz - sweep / 2));
    const pull = spanned ? 0.2 : 0;
    const cord = box(Math.hypot(0.3, pull), 0.008, 0.008, { c: 0xd6caa8, vary: 0 });
    cord.rotateY(-s * Math.atan2(pull, 0.3));
    parts.push(at(cord, s * 0.15, 0.02, bz - sweep - pull / 2));
  }
  if (spanned) parts.push(...boltParts().map((g) => g.translate(0, 0.042, bz - 0.3 + BOLT / 2 + 0.02)));
  return parts;
}

/** A cell of floor: a stump for the suit, a post behind it, a cup and a fork for the halberd. */
function guardStand(): Geo {
  const G = GUARD_STAND;
  const parts: Geo[] = [at(box(0.94, G.plinth, 0.94, stoneD, 0.02), 0, G.plinth / 2, 0)];
  parts.push(at(cyl(0.085, 0.1, 0.5, 8, rough), 0, G.plinth + 0.25, G.suitZ), at(box(0.4, 0.1, 0.16, rough, 0.02), 0, G.plinth + 0.52, G.suitZ), at(ball(0.1, rough, 6, 5), 0, G.plinth + 0.75, G.suitZ));
  parts.push(at(box(0.1, 1.42 - G.plinth, 0.1, oakD, 0.012), 0, (1.42 + G.plinth) / 2, G.postZ));
  parts.push(at(cyl(0.05, 0.055, 0.04, 8, plateD), G.halX, G.plinth + 0.02, G.halZ), at(box(G.halX + 0.02, 0.03, 0.03, plateD), G.halX / 2, 1.22, G.postZ + 0.02));
  for (const s of [-1, 1]) parts.push(at(box(0.016, 0.05, 0.1, plateD), G.halX + s * 0.04, 1.22, G.halZ + 0.01));
  return model(parts, { dist: 0.3, strength: 0.7, ground: 0 });
}

/** What stands on it besides the suit: the halberd in its fork. */
function guardGear(): Geo {
  const G = GUARD_STAND;
  const hal = model(halberdParts(), false);
  hal.rotateY(0.6).translate(G.halX, G.plinth + 0.03, G.halZ);
  return model([hal], false);
}

// ---- the crossbow dwarf: a coat of ring mail, a hat of iron, a quiver; and its stand, with a bench of stone -------------
// (Made in Blender - `mail_pieces` and what follows it in art/blender/arms.py; these stand in for them.)

const mail: Skin = { c: 0x6b7179, metal: 0.8, rough: 0.55, vary: 0.3, smooth: false };
const mailD: Skin = { c: 0x5a6068, metal: 0.8, rough: 0.6, vary: 0.3, smooth: false };
const hide: Skin = { c: 0x5a4029, vary: 0.08 };

/** A quiver on its foot, with the vanes of its bolts in its mouth. */
function quiverParts(): Geo[] {
  return [at(cyl(0.058, 0.046, 0.3, 8, hide), 0, 0.15, 0), at(cyl(0.062, 0.062, 0.03, 8, plateD), 0, 0.287, 0), at(cyl(0.03, 0.03, 0.08, 6, { c: 0xb8a070, vary: 0.1 }), 0, 0.34, 0)];
}

/** The coat and the mantle of mail, from the feet: over the dwarf's own tunic, whose hem shows under it. */
function coatParts(): Geo[] {
  const coat = lathe([[0.322, 0.372], [0.3, 0.45], [0.282, 0.53], [0.3, 0.6], [0.308, 0.72], [0.3, 0.8]], 12, mail, 'none');
  coat.scale(1, 1, 0.71).translate(0, 0, 0.004);
  const mantle = lathe([[0.408, 0.752], [0.398, 0.82], [0.314, 0.9], [0.204, 0.95], [0.15, 0.975]], 12, mailD, 'none');
  mantle.scale(1, 1, 0.65).translate(0, 0, -0.006);
  return [coat, mantle];
}

function mailParts(): Geo[] {
  const belt = cyl(0.296, 0.296, 0.066, 12, leather);
  belt.scale(1, 1, 0.71);
  const parts = [...coatParts(), at(belt, 0, 0.502, 0.004), at(cyl(0.15, 0.155, 0.035, 10, hide), 0, 0.972, 0)];
  const q = model(quiverParts(), false);
  q.rotateX(-0.3).rotateZ(-0.16).translate(-0.35, 0.27, -0.03);
  parts.push(q);
  return parts;
}

/** Hanging from the shoulder, over the sleeve: a short sleeve of mail, and a bracer of hide. */
function mailSleeveParts(): Geo[] {
  return [lathe([[0.106, -0.2], [0.11, -0.12], [0.113, -0.05], [0.111, 0.01], [0.098, 0.05], [0.056, 0.082], [0, 0.094]], 10, mail, 'none'), at(cyl(0.106, 0.095, 0.075, 10, hide), 0, -0.225, 0)];
}

/** About the neck: a hat of iron with a broad brim, the stone in its brow, and a hood of mail under it. */
function mailHatParts(): Geo[] {
  const B = HELM_RIM - JOINT.neckY;
  const hood = lathe([[0.25, -0.2], [0.19, 0.02]], 12, mailD, 'none');
  return [
    at(lathe([[0.2, 0.012], [0.197, 0.07], [0.166, 0.135], [0.1, 0.178], [0, 0.194]], 10, plate, 'none'), 0, B, 0),
    at(lathe([[0.32, -0.03], [0.205, 0.016], [0.198, 0.03]], 10, plateD, 'none'), 0, B, 0),
    at(lathe([[0.19, 0.012], [0.32, -0.03]], 10, { c: 0x24272c, vary: 0 }, 'none'), 0, B, 0),
    at(ico(0.028, 1, { c: 0x7ff5ea, glow: 1.3, vary: 0 }), 0, B + 0.085, 0.19),
    at(hood, 0, B, -0.03),
  ];
}

/** A cell of floor: the bench before, with its back; behind, a post with a bar and a knob. */
function bowStand(): Geo {
  const W = BOW_STAND;
  const parts: Geo[] = [at(box(0.92, 0.085, 0.36, stone, 0.02), 0, W.seatY - 0.0425, W.seatZ)];
  for (const s of [-1, 1]) parts.push(at(box(0.15, W.seatY - 0.085, 0.3, stoneD, 0.016), s * 0.3, (W.seatY - 0.085) / 2, W.seatZ));
  parts.push(at(box(0.94, W.backY, 0.11, stoneD, 0.02), 0, W.backY / 2, W.backZ), at(box(0.94, 0.14, 0.4, stoneD, 0.02), 0, 0.07, W.postZ + 0.03));
  parts.push(at(box(0.09, W.topY - 0.14, 0.09, oakD, 0.012), 0, (W.topY + 0.14) / 2, W.postZ), at(box(0.56, 0.06, 0.06, oakD, 0.01), 0, W.barY, W.postZ), at(ball(0.07, oak, 6, 5), 0, W.topY + 0.03, W.postZ));
  return model(parts, { dist: 0.3, strength: 0.7, ground: 0 });
}

/** What is on it off duty: the coat on its bar and the hat on the knob; the crossbow stood on the bench, and the quiver by it. */
function bowGear(): Geo {
  const W = BOW_STAND;
  const coat = model(coatParts(), false);
  coat.scale(0.94, 1, 0.5).translate(0, W.barY + 0.03 - 0.9, W.postZ + 0.01);
  const hat = model(mailHatParts(), false);
  hat.translate(0, W.topY + 0.06 - (HELM_RIM - JOINT.neckY + 0.15), W.postZ);
  const lean = 0.2;
  const bow = model(crossbowParts(false), false);
  bow.rotateX(-X90 - lean).translate(-0.17, W.seatY + CROSSBOW * 0.44 * Math.cos(lean) + 0.02, W.seatZ + 0.08 - CROSSBOW * 0.44 * Math.sin(lean));
  const q = model(quiverParts(), false);
  q.rotateX(-0.22).translate(0.3, W.seatY, W.seatZ - 0.02);
  return model([coat, hat, bow, q], false);
}

// ---- what a dwarf carries of them, and how they lie in the stores ------------------------------------------------

/**
 * A suit as it is carried, stored or stood on a rack: the cuirass standing on its own foot, with the helm
 * set on its collar. (The plates of the arms and legs are packed inside it.) `skirt` leaves the lames on.
 */
function suitParts(skirt = false, king = false): Geo[] {
  const foot = skirt ? 0.315 : 0.45;
  const out = cuirassParts(skirt).map((g) => g.translate(0, -foot, 0));
  for (const g of king ? kingHelmParts() : helmParts()) out.push(g.translate(0, 0.985 - (HELM_RIM - JOINT.neckY) - foot, 0));
  return out;
}

/**
 * How each is carried (see `Carry` in dwarf.ts, which these follow on from): a suit of armour hugged
 * upright before the dwarf; a shield held up before it; spears on the shoulder.
 */
export const ARMS_CARRY = [
  { y: 0.28, z: 0.34, hold: -0.78, roll: 0.3, shoulder: false },
  { y: 0.1, z: 0.36, hold: -0.9, roll: 0.34, shoulder: false },
  { y: 1.005, z: 0, hold: -2.3, roll: 0, shoulder: true },
  { y: 1.005, z: 0, hold: -2.3, roll: 0, shoulder: true },
];

/** The loads: a suit, a shield, two spears and four. */
function armsLoads(): Geo[] {
  const suit = model(suitParts(), noAO);
  suit.translate(0, ARMS_CARRY[0].y, ARMS_CARRY[0].z);
  const shield = model(shieldParts(), noAO);
  shield.translate(0, ARMS_CARRY[1].y + SHIELD.h / 2, ARMS_CARRY[1].z + 0.05);
  // On the right shoulder, sloped: the butts forward and down, the points up behind the head, out of harm's way.
  const bundle = (n: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) {
      for (const g of spearParts()) {
        g.rotateY(rr(i, 2) * 3).translate(0, -1.3, 0).rotateX(-(X90 - 0.34 - rr(i, 3) * 0.04)).rotateY((rr(i, 4) - 0.5) * 0.08);
        parts.push(g.translate(JOINT.shoulderX - 0.02 + ((i % 2) - 0.5) * 0.045, ARMS_CARRY[2].y + 0.03 + (i >> 1) * 0.04, 0));
      }
    }
    return model(parts, false);
  };
  return [suit, shield, bundle(2), bundle(4)];
}

/** In the stockpile, or on the floor: suits standing together, shields in a pile, spears in a heap. Four of each, by how many there are. */
function armsPiles(): Geo[][] {
  const ao = { dist: 0.16, strength: 0.6, ground: 0 };
  const suits = (spots: [number, number, number][], scale: number): Geo => {
    const parts: Geo[] = [];
    for (const [x, z, turn] of spots) for (const g of suitParts()) parts.push(g.scale(scale, scale, scale).rotateY(turn).translate(x, 0, z));
    return model(parts, ao);
  };
  const shields = (n: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) {
      for (const g of shieldParts()) {
        g.scale(0.84, 0.84, 0.84).rotateX(-X90).rotateY((rr(i, 5) - 0.5) * 0.5 + (i % 2) * 0.16);
        parts.push(g.translate((rr(i, 6) - 0.5) * 0.05, 0.09 + i * 0.07, (rr(i, 7) - 0.5) * 0.05));
      }
    }
    return model(parts, ao);
  };
  const spears = (n: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) {
      const layer = i >> 2;
      for (const g of spearParts()) {
        // (A spear is longer than a place in the stores is wide: they are laid across it corner to corner, and drawn in a little.)
        g.scale(0.8, 0.41, 0.8).translate(0, -0.66, 0).rotateX(X90).rotateY(0.785 + (rr(i, 8) - 0.5) * 0.2 + layer * 1.571);
        parts.push(g.translate(((i % 4) - 1.5) * 0.065, 0.02 + layer * 0.04, ((i % 4) - 1.5) * -0.065 + (rr(i, 9) - 0.5) * 0.04));
      }
    }
    return model(parts, ao);
  };
  return [
    [suits([[0, 0, 0.2]], 0.8), suits([[-0.23, 0.02, 0.35], [0.23, -0.02, -0.3]], 0.68), suits([[-0.23, -0.2, 0.3], [0.23, -0.2, -0.3], [0, 0.22, 0.05]], 0.66), suits([[-0.23, -0.22, 0.3], [0.23, -0.22, -0.3], [-0.23, 0.22, -0.1], [0.23, 0.22, 0.15]], 0.64)],
    [shields(1), shields(2), shields(4), shields(6)],
    [spears(1), spears(2), spears(4), spears(8)],
  ];
}

// ---- the weapon rack ------------------------------------------------------------------------------------------

/**
 * Where the things on a rack are, from the middle of its floor, its front to +z: four columns, in each
 * a suit on a stump of stone, and behind it a shield on the wall, each lapped over the edge of the
 * next; and four spears on hooks under the coping, longer than the rack is wide - laid head to butt,
 * turn about, and each a little on the slope, so that those of two racks side by side pass each other.
 */
export const RACK = {
  cols: [-1.05, -0.35, 0.35, 1.05],
  plinth: 0.14,
  suitZ: 0.2,
  shieldY: 1.0,
  shieldZ: -0.115,
  lap: 0.06,
  spearY: 1.655,
  spearStep: 0.075,
  spearZ: -0.23,
  spearLap: 0.05,
  spearRise: 0.04,
};

/** One suit as it stands on a rack, about the foot of its column: the cuirass with its skirt, and the helm on its collar. */
function rackSuit(king = false): Geo {
  const R = king ? KING_RACK : RACK;
  return model(suitParts(true, king).map((g) => g.translate(0, R.plinth, R.suitZ)), { dist: 0.2, strength: 0.6, ground: null });
}

/** A stump of stone for a suit to stand over: its shoulders, and a knob for the helm. */
function stump(parts: Geo[], x: number, y: number, z: number): void {
  parts.push(at(taper(box(0.24, 0.5, 0.2, rough, 0.02), 0.85), x, y + 0.25, z));
  parts.push(at(box(0.4, 0.1, 0.16, rough, 0.02), x, y + 0.52, z));
  parts.push(at(ball(0.095, rough, 7, 5), x, y + 0.75, z));
  parts.push(at(cyl(0.035, 0.045, 0.1, 6, rough), x, y + 0.62, z));
}

/** A wall of great blocks that break joint, from `y` up: its face is at `z + 0.1`. */
function blockWall(parts: Geo[], half: number, y: number, z: number, courses: readonly number[], seed: number): void {
  for (let c = 0; c < courses.length; c++) {
    const h = courses[c];
    const inner = c % 2 === 0 ? [-0.49, 0.01, 0.52] : [-0.73, -0.2, 0.29, 0.75];
    const joints = [-half, ...inner.map((j) => j * half), half];
    for (let i = 0; i + 1 < joints.length; i++) {
      const w = joints[i + 1] - joints[i];
      const g = box(w - 0.012, h - 0.012, 0.2 + rr(seed, 1) * 0.03, seed % 3 === 0 ? stoneD : stone, 0.016);
      parts.push(at(g, (joints[i] + joints[i + 1]) / 2, y + h / 2, z));
      seed++;
    }
    y += h;
  }
}

/**
 * The weapon rack: three cells wide, one deep, two high. A plinth, and behind it a wall of dressed stone
 * with a coping. Before the wall, four stumps of stone, each with a knob for a head: a cuirass stands
 * over each, and its helm on the knob. In the wall, a peg of iron behind each stump for a shield; and
 * under the coping, hooks of iron for the spears to lie on.
 */
function rack(): Geo {
  const parts: Geo[] = [];
  parts.push(at(box(2.96, RACK.plinth, 0.94, stoneD, 0.02), 0, RACK.plinth / 2, 0));
  blockWall(parts, 1.46, RACK.plinth, -0.385, [0.6, 0.6, 0.58], 3);
  // A coping over it, standing out over the arms: the frame they are seen in.
  parts.push(at(box(2.98, 0.1, 0.36, stoneD, 0.02), 0, 1.95, -0.31));
  for (const x of RACK.cols) {
    stump(parts, x, RACK.plinth, RACK.suitZ);
    parts.push(at(cyl(0.02, 0.02, 0.1, 5, plateD).rotateX(X90), x, RACK.shieldY + 0.3, -0.25));
  }
  // The hooks: a pair to each spear, one above the other like the rungs of a ladder.
  for (let i = 0; i < 4; i++) {
    const z = RACK.spearZ + (i % 2) * RACK.spearLap;
    for (const x of [-0.95, 0.95]) {
      const y = RACK.spearY + i * RACK.spearStep - 0.034;
      parts.push(at(box(0.03, 0.016, z + 0.3, plateD), x, y, (z - 0.27) / 2 + 0.015));
      parts.push(at(box(0.03, 0.04, 0.014, plateD), x, y + 0.012, z + 0.036));
    }
  }
  return model(parts, { dist: 0.3, strength: 0.7, ground: 0 });
}

// ---- the king's rack ------------------------------------------------------------------------------------------

/**
 * Where the king's own arms are on his rack, from the middle of its floor: his suit on its stump, his
 * shield on the slab over it, and his spear leaning from corner to corner behind them both - it is
 * longer than the rack is high.
 */
export const KING_RACK = {
  plinth: 0.2,
  suitZ: 0.2,
  shieldY: 1.72,
  shieldZ: -0.085,
  spearX: -0.92,
  spearY: 0.215,
  spearZ: -0.262,
  spearLean: Math.asin(1.84 / SPEAR),
};

/**
 * The king's rack: two cells wide, one deep, three high. A slab of dressed stone as tall as the hall,
 * on a broad plinth, with a crown cut in it under its head: the one sign that it is his, for there is
 * no gold on it but what is on his helm. A stump before it for his suit, between two low cheeks; pegs
 * in the slab for his shield; a cup in the plinth and a fork at the slab's shoulder for his spear.
 */
function kingRack(): Geo {
  const K = KING_RACK;
  const parts: Geo[] = [];
  parts.push(at(box(1.96, K.plinth - 0.06, 0.94, stoneD, 0.02), 0, (K.plinth - 0.06) / 2, 0));
  parts.push(at(box(1.84, 0.06, 0.86, stone, 0.015), 0, K.plinth - 0.03, 0));
  // The slab: five courses, and a head course that stands a finger proud.
  blockWall(parts, 0.97, K.plinth, -0.39, [0.56, 0.52, 0.52, 0.5, 0.42], 11);
  parts.push(at(box(1.96, 0.22, 0.24, stoneD, 0.02), 0, 2.83, -0.375));
  // The crown, cut in relief: a band and three points, the middle one tallest.
  parts.push(at(box(0.56, 0.07, 0.05, DRESS_L, 0.01), 0, 2.44, -0.27));
  for (const [x, w, h] of [[0, 0.16, 0.2], [-0.2, 0.13, 0.14], [0.2, 0.13, 0.14]] as const) {
    parts.push(at(prism([[-w / 2, 0], [w / 2, 0], [0, h]], 0.045, DRESS_L), x, 2.475, -0.293));
    parts.push(at(ball(0.026, DRESS_L, 5, 4), x, 2.48 + h, -0.268));
  }
  // The cheeks: two low walls that stand out to either side of the suit, their heads sloped to the front.
  for (const sx of [-1, 1]) {
    parts.push(at(box(0.16, 0.5, 0.52, stoneD, 0.02), sx * 0.88, K.plinth + 0.25, 0.1));
    parts.push(at(skew(box(0.16, 0.2, 0.52, stone, 0.02), 0, -0.3), sx * 0.88, K.plinth + 0.6, 0.1));
  }
  stump(parts, 0, K.plinth, K.suitZ);
  // Two pegs for the shield; the cup and the fork for the spear.
  for (const sx of [-1, 1]) parts.push(at(cyl(0.02, 0.02, 0.12, 5, plateD).rotateX(X90), sx * 0.2, K.shieldY + 0.3, -0.24));
  parts.push(at(cyl(0.05, 0.05, 0.03, 6, plateD), K.spearX, K.plinth + 0.015, K.spearZ));
  const fy = 2.52, fx = K.spearX + (fy - K.spearY) * Math.tan(K.spearLean);
  for (const s of [-1, 1]) parts.push(at(box(0.016, 0.05, 0.09, plateD), fx + s * 0.04, fy, K.spearZ + 0.01));
  return model(parts, { dist: 0.3, strength: 0.7, ground: 0 });
}

// ---- the armourer's bench -------------------------------------------------------------------------------------

/**
 * The armourer's bench: three cells wide, one deep, two high. To the left, an anvil on a block of
 * stone - the shape it is known by - and a tub to quench in; then an oak bench on stone trestles, with
 * a breastplate half beaten out over a stake, a helm in the making, and sheets of plate; and behind
 * it all a frame, with a shield hung on it that wants only its boss, tongs and hammers, and shafts for
 * spears standing ready at the end.
 */
function smithy(): Geo {
  const parts: Geo[] = [];
  // The frame behind: three posts and a beam.
  for (const x of [-1.42, 0.1, 1.42]) parts.push(at(box(0.1, 1.9, 0.1, oakD), x, 0.95, -0.42));
  parts.push(at(box(2.94, 0.1, 0.12, oakD), 0, 1.86, -0.42));
  parts.push(at(box(1.3, 0.06, 0.08, oakD), 0.76, 1.2, -0.42));
  // The anvil, on its block: a waist, a broad face, a horn to the left and a heel to the right.
  const AX = -0.92;
  parts.push(at(boulder(0.62, 0.46, 0.6, 5, 41, { c: 0x4e4c49, vary: 0.1 }), AX, 0.23, 0.02));
  parts.push(at(box(0.36, 0.08, 0.3, plateD, 0.012), AX, 0.5, 0.02));
  parts.push(at(taper(box(0.2, 0.16, 0.2, plateD, 0.012), 1.5, 1.2), AX, 0.62, 0.02));
  parts.push(at(box(0.44, 0.1, 0.24, plate, 0.014), AX + 0.04, 0.75, 0.02));
  parts.push(at(cone(0.085, 0.3, 6, plate).rotateZ(X90).scale(1, 1, 1.15), AX - 0.33, 0.755, 0.02));
  parts.push(at(box(0.44, 0.012, 0.24, steel), AX + 0.04, 0.806, 0.02));
  // A hammer left lying on it.
  parts.push(at(box(0.045, 0.045, 0.36, oak).rotateY(0.5), AX + 0.06, 0.835, 0.03));
  parts.push(at(box(0.16, 0.085, 0.085, plateD, 0.01).rotateY(0.5), AX + 0.15, 0.855, -0.115));
  // The tub: staves bound in iron, and dark water in it.
  parts.push(at(cyl(0.2, 0.17, 0.4, 9, oakD, true), -0.38, 0.2, 0.26));
  parts.push(at(torus(0.196, 0.012, 9, 4, plateD), -0.38, 0.33, 0.26));
  parts.push(at(torus(0.18, 0.012, 9, 4, plateD), -0.38, 0.1, 0.26));
  parts.push(at(cyl(0.185, 0.185, 0.01, 9, { c: 0x1a2a33, metal: 0.6, rough: 0.2 }), -0.38, 0.35, 0.26));
  // The bench: stone trestles, an oak top, a rail.
  const BX = 0.78;
  for (const x of [BX - 0.52, BX + 0.52]) parts.push(at(box(0.28, 0.66, 0.74, rough), x, 0.33, 0.04));
  parts.push(at(box(1.42, 0.13, 0.88, oak, 0.015), BX, 0.725, 0.02));
  parts.push(at(box(0.8, 0.08, 0.09, oakD), BX, 0.22, 0.2));
  // On it: a stake with a breastplate over it, bright where it has been beaten and dull where it has not.
  parts.push(at(cyl(0.05, 0.07, 0.2, 6, plateD), BX - 0.34, 0.89, 0.02));
  for (const g of cuirassParts(false).slice(0, 3)) parts.push(g.translate(0, -0.45, 0).rotateY(0.3).translate(BX - 0.34, 0.93, 0.03));
  // The skull of a helm, upside down, with its band lying by it; sheets of plate; rivets in a bowl.
  parts.push(at(lathe([[0.19, 0.2], [0.186, 0.14], [0.13, 0.05], [0.05, 0.008], [0, 0]], 8, plate, 'none'), BX + 0.2, 0.795, 0.2));
  parts.push(at(torus(0.19, 0.016, 8, 4, plateL), BX + 0.2, 0.805, -0.2));
  for (let i = 0; i < 3; i++) parts.push(at(box(0.34, 0.016, 0.26, i === 1 ? plateD : plate).rotateY((rr(i, 1) - 0.5) * 0.3), BX + 0.5, 0.8 + i * 0.018, -0.18));
  parts.push(at(cyl(0.07, 0.05, 0.05, 7, oakD), BX + 0.56, 0.815, 0.26));
  for (let i = 0; i < 5; i++) parts.push(at(ball(0.016, trim, 4, 3), BX + 0.56 + Math.cos(i * 1.3) * 0.03, 0.845, 0.26 + Math.sin(i * 1.3) * 0.03));
  // A vice at the front edge.
  parts.push(at(box(0.16, 0.14, 0.14, plateD, 0.01), BX - 0.02, 0.86, 0.36));
  parts.push(at(box(0.04, 0.04, 0.3, steel), BX - 0.02, 0.88, 0.47));
  // Hung on the frame behind the anvil: a shield that wants only its boss. Beside it, tongs and two hammers.
  for (const g of shieldParts(false)) parts.push(g.translate(-0.98, 1.2, -0.27));
  for (const sx of [-1, 1]) parts.push(at(box(0.02, 0.1, 0.02, plateD), -0.98 + sx * 0.2, 1.84, -0.3));
  for (const s of [-1, 1]) parts.push(at(box(0.02, 0.42, 0.02, plateD).rotateZ(s * 0.07), -0.2 + s * 0.02, 1.6, -0.4));
  for (const x of [-0.5, -0.36]) {
    parts.push(at(box(0.035, 0.36, 0.035, oak), x, 1.62, -0.4));
    parts.push(at(box(0.12, 0.07, 0.07, plateD, 0.008), x, 1.43, -0.4));
  }
  // Spearheads, hung by their sockets from the rail over the bench; and the shafts they are for, as long
  // as the bench is wide, lying along the top of the frame.
  for (const x of [0.46, 0.76, 1.06]) {
    for (const g of spearHead()) parts.push(g.rotateZ(Math.PI).translate(x, 1.17, -0.37));
    parts.push(at(box(0.012, 0.05, 0.012, plateD), x, 1.185, -0.37));
  }
  for (let i = 0; i < 3; i++) parts.push(at(cyl(0.021, 0.024, SPEAR - SPEAR_HEAD, 6, shaft).rotateZ(X90), (i - 1) * 0.02, 1.932, -0.455 + i * 0.044));
  return model(parts, { dist: 0.3, strength: 0.7, ground: 0 });
}

// ---- all of it ------------------------------------------------------------------------------------------------

export interface ArmsLib {
  /**
   * Worn: the helm about the neck, the cuirass from the feet, the plates of an arm from the shoulder; and of a
   * leg, the cuisse from the hip, the greave about the knee and the sabaton about the ankle.
   */
  helm: Geo;
  /** The king's own helm, worn as the other is. */
  kingHelm: Geo;
  cuirass: Geo;
  arm: Geo;
  cuisse: Geo;
  greave: Geo;
  sabaton: Geo;
  /** The shield about its middle, its face to +z; the spear on its butt. */
  shield: Geo;
  spear: Geo;
  /** Carried: a suit, a shield, two spears and four. */
  loads: Geo[];
  /** Stored: suits, shields and spears, four heaps of each by how many there are. */
  piles: Geo[][];
  rack: Geo;
  rackSuit: Geo;
  /** The king's rack, and his suit as it stands on it. */
  kingRack: Geo;
  kingRackSuit: Geo;
  smithy: Geo;
  /** A guard's: the halberd on its butt, its blade to +x; the crossbow about the hand, unspanned and spanned with a bolt on it; a bolt about its middle, along z. */
  halberd: Geo;
  crossbow: Geo;
  crossbowSpanned: Geo;
  bolt: Geo;
  /** The guard stand, bare; and the halberd as it stands on it. (Its suit is a rack's.) */
  guardStand: Geo;
  guardGear: Geo;
  /** A crossbow dwarf's: the coat of mail from the feet, a sleeve of it from the shoulder, the hat about the neck. */
  mail: Geo;
  mailSleeve: Geo;
  mailHat: Geo;
  /** The crossbow stand, bare; and what is on it while its dwarf is off duty. */
  bowStand: Geo;
  bowGear: Geo;
}

let lib: ArmsLib | null = null;

export function armsLib(): ArmsLib {
  if (lib) return lib;
  // Made in Blender (art/blender/arms.py); what is built here stands in for any part that has not come.
  // (Each is given as a way of building it, and is built only where there is none from Blender: the loads
  // and the heaps, which are built all together, once for whichever of them is wanted first.)
  const m = (name: string, g: () => Geo): Geo => made('arms', name, g);
  let loads: Geo[] | null = null, piles: Geo[][] | null = null;
  lib = {
    helm: m('helm', () => model(helmParts(), { dist: 0.4, strength: 0.6, ground: null })),
    kingHelm: m('kingHelm', () => model(kingHelmParts(), { dist: 0.4, strength: 0.5, ground: null })),
    cuirass: m('cuirass', () => model(cuirassParts(), { dist: 0.5, strength: 0.7, ground: null })),
    arm: m('arm', () => model(armParts(), noAO)),
    cuisse: m('cuisse', () => model(cuisseParts(), noAO)),
    greave: m('greave', () => model(greaveParts(), noAO)),
    sabaton: m('sabaton', () => model(sabatonParts(), noAO)),
    shield: m('shield', () => model(shieldParts(), { dist: 0.12, strength: 0.6, ground: null })),
    spear: m('spear', () => model(spearParts(), false)),
    loads: [0, 1, 2, 3].map((i) => m(`load${i}`, () => (loads ??= armsLoads())[i])),
    piles: [0, 1, 2].map((k) => [0, 1, 2, 3].map((i) => m(`pile${k}${i}`, () => (piles ??= armsPiles())[k][i]))),
    rack: m('rack', () => rack()),
    rackSuit: m('rackSuit', () => rackSuit()),
    kingRack: m('kingRack', () => kingRack()),
    kingRackSuit: m('kingRackSuit', () => rackSuit(true)),
    smithy: m('smithy', () => smithy()),
    halberd: m('halberd', () => model(halberdParts(), false)),
    crossbow: m('crossbow', () => model(crossbowParts(false), false)),
    crossbowSpanned: m('crossbowSpanned', () => model(crossbowParts(true), false)),
    bolt: m('bolt', () => model(boltParts(), false)),
    guardStand: m('guardStand', () => guardStand()),
    guardGear: m('guardGear', () => guardGear()),
    mail: m('mail', () => model(mailParts(), { dist: 0.3, strength: 0.55, ground: null })),
    mailSleeve: m('mailSleeve', () => model(mailSleeveParts(), noAO)),
    mailHat: m('mailHat', () => model(mailHatParts(), { dist: 0.3, strength: 0.6, ground: null })),
    bowStand: m('bowStand', () => bowStand()),
    bowGear: m('bowGear', () => bowGear()),
  };
  return lib;
}
