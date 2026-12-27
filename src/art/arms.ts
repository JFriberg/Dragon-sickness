// Arms: the heavy armour a dwarf goes in, its great shield and its spear; the weapon rack of stone they
// are kept on, and the armourer's bench they are made at. The pieces of armour are modelled as the dwarf
// is (see dwarf.ts) - each about the joint it turns on - to be drawn in place of, or over, the dwarf's own.
import { ball, boulder, box, cone, cyl, ico, lathe, model, taper, torus, type Geo, type Skin } from './kit';
import { JOINT } from './dwarf';
import { DRESSED } from './stone';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);
const X90 = Math.PI / 2;
const rr = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;

// The arms of the hold are all of one metal: bright steel, from the helm to the foot of the shield. Plate is
// hammered, not turned: its curves are left in facets, so that each catches the light its own way. A shade
// lighter and a shade darker of the same steel tell one plate from the next; rivets and edges are brighter still.
const plate: Skin = { c: 0x98a1ab, metal: 0.9, rough: 0.34, vary: 0.07, smooth: false };
const plateL: Skin = { c: 0xb3bbc4, metal: 0.9, rough: 0.3, vary: 0.06, smooth: false };
const plateD: Skin = { c: 0x69717b, metal: 0.9, rough: 0.42, vary: 0.06, smooth: false };
const steel: Skin = { c: 0xc8ced5, metal: 0.9, rough: 0.28 };
const trim: Skin = { c: 0xdce1e6, metal: 0.9, rough: 0.25 };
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
function cuirassParts(skirt = true, worn = true): Geo[] {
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
  if (worn) {
    // The ring the lantern hangs by, on a strap from the belt.
    out.push(at(torus(0.03, 0.009, 8, 4, plateD), JOINT.lampX + 0.03, JOINT.lampY + 0.02, JOINT.lampZ));
    out.push(at(box(0.09, 0.03, 0.04, leather), JOINT.lampX + 0.075, JOINT.lampY + 0.025, JOINT.lampZ));
  }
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

/** The plates of a leg, hanging from the hip: a cuisse, a cop at the knee with a boss on it, a greave, and a sabaton over the boot. */
function legParts(): Geo[] {
  return [
    at(cyl(0.113, 0.105, 0.13, 8, plate), 0, -0.115, 0),
    at(ball(0.086, plateD, 7, 5).scale(1.05, 0.85, 1), 0, -0.215, 0.045),
    at(ball(0.02, trim, 5, 4), 0, -0.215, 0.128),
    at(cyl(0.106, 0.113, 0.1, 8, plate), 0, -0.285, 0),
    at(box(0.2, 0.1, 0.245, plateD, 0.03), 0, -0.366, 0.068),
  ];
}

// ---- the shield and the spear -------------------------------------------------------------------------------

/** How tall and how wide the great shield is. */
export const SHIELD = { h: 0.96, w: 0.7 };

/**
 * The great shield, about its middle, its face to +z: all of steel, and nearly as tall as the dwarf
 * behind it. Five plates set on a curve, the outer ones shorter, so that its corners are cut - an outline
 * nothing else under the mountain has. A rim of darker steel runs round it, riveted; a ridge runs down
 * its middle from rim to rim, to turn a point aside; a band crosses it, with the boss on the band, and
 * over the boss the sign of the mountain stands raised in the steel. Side by side they make a wall.
 */
function shieldParts(boss = true): Geo[] {
  const out: Geo[] = [];
  const R = 0.66, step = 0.212;
  const tall = [0.8, 0.9, SHIELD.h, 0.9, 0.8];
  /** A piece set on the curve: `i` plates from the middle, `y` up, `off` out from the face. */
  const on = (g: Geo, i: number, y: number, off: number): Geo => {
    const a = i * step;
    g.rotateY(a);
    return at(g, Math.sin(a) * (R + off), y, Math.cos(a) * (R + off) - R);
  };
  for (let i = -2; i <= 2; i++) {
    const h = tall[i + 2];
    out.push(on(box(0.145, h, 0.03, i % 2 === 0 ? plate : plateL, 0.006), i, 0, 0));
    // The rim over the head and the foot of each plate, and a rivet in it.
    for (const s of [-1, 1]) {
      out.push(on(box(0.149, 0.05, 0.044, plateD, 0.006), i, s * (h / 2 - 0.02), 0));
      out.push(on(ball(0.014, trim, 5, 4), i, s * (h / 2 - 0.022), 0.026));
    }
    // The band across its middle.
    out.push(on(box(0.147, 0.066, 0.012, plateD, 0.004), i, 0, 0.018));
  }
  // The rim down either edge, and three rivets in it.
  for (const s of [-1, 1]) {
    out.push(on(box(0.034, tall[0], 0.044, plateD, 0.006), s * 2.4, 0, 0));
    for (const y of [-0.24, 0, 0.24]) out.push(on(ball(0.014, trim, 5, 4), s * 2.4, y, 0.026));
  }
  // The ridge: a bar set edge-on down the middle plate, in two lengths, over and under the band.
  for (const s of [-1, 1]) out.push(at(box(0.03, SHIELD.h / 2 - 0.1, 0.03, plateL).rotateY(Math.PI / 4), 0, s * (SHIELD.h / 4 + 0.012), 0.014));
  if (boss) {
    out.push(at(lathe([[0.108, 0], [0.094, 0.034], [0.058, 0.066], [0.024, 0.082]], 8, plateL, 'none').rotateX(X90), 0, 0, 0.022));
    out.push(at(cone(0.026, 0.06, 6, trim).rotateX(X90), 0, 0, 0.128));
  }
  // The mountain: two strokes that meet in a peak over the boss, raised in the steel.
  for (const s of [-1, 1]) out.push(at(box(0.2, 0.038, 0.014, plateD, 0.004).rotateZ(-s * 0.82), s * 0.072, 0.27, 0.028));
  // Behind: the grip, and the strap for the forearm.
  out.push(at(box(0.036, 0.3, 0.03, strap), 0, 0, -0.036));
  out.push(at(box(0.24, 0.05, 0.016, strap), 0, 0.14, -0.03));
  return out;
}

/** How long a spear is, butt to point. */
export const SPEAR = 1.62;

/** A spear, standing on its butt at the origin: an oak shaft shod with iron, a bound socket, two lugs, and a leaf of bright steel. */
function spearParts(): Geo[] {
  return [
    at(cone(0.022, 0.08, 5, plateD).rotateX(Math.PI), 0, 0.04, 0),
    at(cyl(0.017, 0.019, 1.26, 5, shaft), 0, 0.7, 0),
    at(cyl(0.026, 0.022, 0.07, 6, plateD), 0, 1.33, 0),
    at(torus(0.024, 0.008, 6, 4, trim), 0, 1.3, 0),
    at(box(0.12, 0.024, 0.02, plateD, 0.005), 0, 1.358, 0),
    at(lathe([[0.02, 1.36], [0.05, 1.43], [0.03, 1.54], [0, SPEAR]], 4, steel, 'none').scale(1, 1, 0.28), 0, 0, 0),
  ];
}

// ---- what a dwarf carries of them, and how they lie in the stores ------------------------------------------------

/**
 * A suit as it is carried, stored or stood on a rack: the cuirass standing on its own foot, with the helm
 * set on its collar. (The plates of the arms and legs are packed inside it.) `skirt` leaves the lames on.
 */
function suitParts(skirt = false): Geo[] {
  const foot = skirt ? 0.315 : 0.45;
  const out = cuirassParts(skirt, false).map((g) => g.translate(0, -foot, 0));
  for (const g of helmParts()) out.push(g.translate(0, 0.985 - (HELM_RIM - JOINT.neckY) - foot, 0));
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
        g.rotateY(rr(i, 2) * 3).translate(0, -0.66, 0).rotateX(-(X90 - 0.36 - rr(i, 3) * 0.06)).rotateY((rr(i, 4) - 0.5) * 0.1);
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
        g.scale(0.92, 0.92, 0.92).rotateX(-X90).rotateY((rr(i, 5) - 0.5) * 0.7 + (i % 2) * 0.2);
        parts.push(g.translate((rr(i, 6) - 0.5) * 0.06, 0.07 + i * 0.075, (rr(i, 7) - 0.5) * 0.06));
      }
    }
    return model(parts, ao);
  };
  const spears = (n: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) {
      const layer = i >> 2;
      for (const g of spearParts()) {
        g.scale(0.58, 0.58, 0.58).translate(0, -0.47, 0).rotateX(X90).rotateY(0.6 + (rr(i, 8) - 0.5) * 0.5 + layer * 1.3);
        parts.push(g.translate(((i % 4) - 1.5) * 0.07, 0.02 + layer * 0.035, (rr(i, 9) - 0.5) * 0.1));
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
 * Where the things on a rack stand, from the middle of its floor, its front to +z: four columns, in each
 * a suit on a stump of stone before the wall and a shield on the wall over it; and four spears, upright
 * against the wall between the columns and at the ends.
 */
export const RACK = {
  cols: [-1.05, -0.35, 0.35, 1.05],
  spears: [-0.7, 0.7, -1.41, 1.41],
  plinth: 0.14,
  suitZ: 0.1,
  shieldY: 1.41,
  shieldZ: -0.2,
  spearZ: -0.24,
};

/** One suit as it stands on a rack, about the foot of its column: the cuirass with its skirt, and the helm on its collar. */
function rackSuit(): Geo {
  return model(suitParts(true).map((g) => g.translate(0, RACK.plinth, RACK.suitZ)), { dist: 0.2, strength: 0.6, ground: null });
}

/**
 * The weapon rack: three cells wide, one deep, two high. A plinth, and behind it a wall of dressed stone
 * with a coping. Before the wall, four stumps of stone, each with a knob for a head: a cuirass stands
 * over each, and its helm on the knob. In the wall, a peg of iron over each stump for a shield; and
 * between them forks of iron, and cups in the plinth, for the spears.
 */
function rack(): Geo {
  const parts: Geo[] = [];
  parts.push(at(box(2.96, RACK.plinth, 0.94, stoneD, 0.02), 0, RACK.plinth / 2, 0));
  // The wall: three courses of great blocks that break joint.
  const courses = [0.6, 0.6, 0.58];
  let y = RACK.plinth, seed = 3;
  for (let c = 0; c < courses.length; c++) {
    const h = courses[c];
    const joints = c % 2 === 0 ? [-1.46, -0.72, 0.02, 0.76, 1.46] : [-1.46, -1.06, -0.3, 0.42, 1.1, 1.46];
    for (let i = 0; i + 1 < joints.length; i++) {
      const w = joints[i + 1] - joints[i];
      const g = box(w - 0.012, h - 0.012, 0.2 + rr(seed, 1) * 0.03, seed % 3 === 0 ? stoneD : stone, 0.016);
      parts.push(at(g, (joints[i] + joints[i + 1]) / 2, y + h / 2, -0.385));
      seed++;
    }
    y += h;
  }
  // A coping over it, standing out over the arms: the frame they are seen in.
  parts.push(at(box(2.98, 0.1, 0.36, stoneD, 0.02), 0, 1.95, -0.31));
  for (const x of RACK.cols) {
    // The stump, its shoulders and its head; and the peg over it.
    parts.push(at(taper(box(0.24, 0.5, 0.2, rough, 0.02), 0.85), x, RACK.plinth + 0.25, RACK.suitZ));
    parts.push(at(box(0.4, 0.1, 0.16, rough, 0.02), x, RACK.plinth + 0.52, RACK.suitZ));
    parts.push(at(ball(0.095, rough, 7, 5), x, RACK.plinth + 0.75, RACK.suitZ));
    parts.push(at(cyl(0.035, 0.045, 0.1, 6, rough), x, RACK.plinth + 0.62, RACK.suitZ));
    parts.push(at(cyl(0.02, 0.02, 0.1, 5, plateD).rotateX(X90), x, RACK.shieldY + 0.3, -0.25));
  }
  for (const x of RACK.spears) {
    for (const s of [-1, 1]) parts.push(at(box(0.016, 0.03, 0.1, plateD), x + s * 0.034, 1.25, -0.225));
    parts.push(at(cyl(0.04, 0.04, 0.024, 6, plateD), x, RACK.plinth + 0.012, RACK.spearZ));
  }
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
  for (const g of cuirassParts(false, false).slice(0, 3)) parts.push(g.translate(0, -0.45, 0).rotateY(0.3).translate(BX - 0.34, 0.93, 0.03));
  // The skull of a helm, upside down, with its band lying by it; sheets of plate; rivets in a bowl.
  parts.push(at(lathe([[0.19, 0.2], [0.186, 0.14], [0.13, 0.05], [0.05, 0.008], [0, 0]], 8, plate, 'none'), BX + 0.2, 0.795, 0.2));
  parts.push(at(torus(0.19, 0.016, 8, 4, plateL), BX + 0.2, 0.805, -0.2));
  for (let i = 0; i < 3; i++) parts.push(at(box(0.34, 0.016, 0.26, i === 1 ? plateD : plate).rotateY((rr(i, 1) - 0.5) * 0.3), BX + 0.5, 0.8 + i * 0.018, -0.18));
  parts.push(at(cyl(0.07, 0.05, 0.05, 7, oakD), BX + 0.56, 0.815, 0.26));
  for (let i = 0; i < 5; i++) parts.push(at(ball(0.016, trim, 4, 3), BX + 0.56 + Math.cos(i * 1.3) * 0.03, 0.845, 0.26 + Math.sin(i * 1.3) * 0.03));
  // A vice at the front edge.
  parts.push(at(box(0.16, 0.14, 0.14, plateD, 0.01), BX - 0.02, 0.86, 0.36));
  parts.push(at(box(0.04, 0.04, 0.3, steel), BX - 0.02, 0.88, 0.47));
  // Hung on the frame: a shield without its boss, tongs, and two hammers.
  for (const g of shieldParts(false)) parts.push(g.translate(0.82, 1.36, -0.28));
  for (const s of [-1, 1]) parts.push(at(box(0.02, 0.42, 0.02, plateD).rotateZ(s * 0.07), -0.2 + s * 0.02, 1.6, -0.4));
  for (const x of [-0.52, -0.38]) {
    parts.push(at(box(0.035, 0.36, 0.035, oak), x, 1.62, -0.4));
    parts.push(at(box(0.12, 0.07, 0.07, plateD, 0.008), x, 1.43, -0.4));
  }
  // Shafts for spears, standing in the corner; one of them has its head.
  for (let i = 0; i < 4; i++) {
    const g = cyl(0.017, 0.019, 1.5, 5, shaft);
    g.rotateZ(-0.05 - i * 0.025).rotateX(-0.08);
    parts.push(at(g, 1.2 + i * 0.05, 0.76, -0.3 + (i % 2) * 0.05));
  }
  const head = spearParts().slice(2);
  for (const g of head) parts.push(g.rotateZ(-0.05).rotateX(-0.08).translate(1.24, 0.22, -0.2));
  return model(parts, { dist: 0.3, strength: 0.7, ground: 0 });
}

// ---- all of it ------------------------------------------------------------------------------------------------

export interface ArmsLib {
  /** Worn: the helm about the neck, the cuirass from the feet, the plates of an arm from the shoulder and of a leg from the hip. */
  helm: Geo;
  /** The king's own helm, worn as the other is. */
  kingHelm: Geo;
  cuirass: Geo;
  arm: Geo;
  leg: Geo;
  /** The shield about its middle, its face to +z; the spear on its butt. */
  shield: Geo;
  spear: Geo;
  /** Carried: a suit, a shield, two spears and four. */
  loads: Geo[];
  /** Stored: suits, shields and spears, four heaps of each by how many there are. */
  piles: Geo[][];
  rack: Geo;
  rackSuit: Geo;
  smithy: Geo;
}

let lib: ArmsLib | null = null;

export function armsLib(): ArmsLib {
  if (lib) return lib;
  lib = {
    helm: model(helmParts(), { dist: 0.4, strength: 0.6, ground: null }),
    kingHelm: model(kingHelmParts(), { dist: 0.4, strength: 0.5, ground: null }),
    cuirass: model(cuirassParts(), { dist: 0.5, strength: 0.7, ground: null }),
    arm: model(armParts(), noAO),
    leg: model(legParts(), noAO),
    shield: model(shieldParts(), { dist: 0.12, strength: 0.6, ground: null }),
    spear: model(spearParts(), false),
    loads: armsLoads(),
    piles: armsPiles(),
    rack: rack(),
    rackSuit: rackSuit(),
    smithy: smithy(),
  };
  return lib;
}
