// The works of fire and gold: the stone furnace, the gold furnace and the mint - and what shows in them.
// Each stands about the middle of its floor, with its front towards +z. (The iron furnace, which is older,
// is in props.ts; the stone furnace shares its front, so that what lies in their bins is the same.)
import { Convex, ball, boulder, box, cone, cyl, ico, lathe, model, taper, topTint, torus, type Geo, type Skin } from './kit';
import { C, COLD, WAITING, WORKING, fires, grate, hearthFront, paleGeo, type Fire } from './props';
import { made } from './models';
import { DRESSED_TONES } from './stone';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);
const iron = { c: C.iron, metal: 0.8, rough: 0.5, vary: 0.05 };
const ironDark = { c: C.ironDark, metal: 0.7, rough: 0.6, vary: 0.06 };
const steel = { c: C.bar, metal: 0.85, rough: 0.4 };
const dark = { c: 0x77726a, vary: 0.1 };
const body = { c: 0x8f897e, vary: 0.11 };
const oak = { c: 0x8a6642, vary: 0.1 };
const oakD = { c: 0x5c4129, vary: 0.1 };
const X90 = Math.PI / 2;
const rr = (i: number, k: number): number => ((i * 7919 + k * 104729) % 1000) / 1000;


/**
 * A round-headed arch of cut stones that looks towards +z: its opening `w` wide and springing at `y`, the
 * stones `t` through the ring and `d` deep, with a jamb down either side to `foot`. The stone at its
 * crown stands a little proud, and may be of another skin.
 */
function arch(x: number, y: number, z: number, w: number, t: number, d: number, foot: number, skin: Skin, stones = 7, key: Skin | null = null): Geo[] {
  const out: Geo[] = [];
  const r = w / 2 + t / 2;
  const len = (Math.PI * r) / stones;
  for (let i = 0; i < stones; i++) {
    const a = ((i + 0.5) / stones) * Math.PI;
    const crown = i === (stones - 1) / 2;
    const g = taper(box(len * 1.08, crown ? t * 1.16 : t, crown ? d * 1.25 : d, crown && key ? key : skin, 0.012), 1, 1);
    // Its length lies along the ring.
    g.rotateZ(a - X90);
    out.push(at(g, x + Math.cos(a) * r, y + Math.sin(a) * r * (crown ? 1.03 : 1), z));
  }
  for (const s of [-1, 1]) out.push(at(box(t, y - foot, d, skin, 0.012), x + s * r, (y + foot) / 2, z));
  return out;
}

/**
 * The stone furnace: two cells by two, and two high. A low dome of corbelled stone - the shape of a
 * beehive, drawn in at each course - behind a breast wall, with the arched mouth of its fire in the wall,
 * the slab the stone is set out on before it, and a bin to either side: coal in the left as one faces
 * it, rock in the right. A stub of a flue stands on the crown of the dome.
 */
export function kiln(state: Fire): Geo {
  const parts: Geo[] = [];
  const { fire, core, hot } = fires(state);
  const ZC = -0.3;
  parts.push(at(box(1.98, 0.22, 1.98, dark, 0.02), 0, 0.11, 0));
  // The dome: each course stands in from the one under it. It is wider than it is deep.
  const dome = lathe(
    [[0.94, 0.22], [0.94, 0.52], [0.9, 0.52], [0.87, 0.84], [0.79, 0.84], [0.72, 1.12], [0.61, 1.12], [0.5, 1.34], [0.38, 1.34], [0.27, 1.5], [0.2, 1.5]],
    12,
    { ...body, smooth: false },
    'none',
  );
  dome.scale(1, 1, 0.7);
  parts.push(at(dome, 0, 0, ZC));
  // A hoop of iron about it, where it begins to draw in.
  const hoop = torus(0.905, 0.028, 16, 4, iron);
  hoop.scale(1, 1, 0.7);
  parts.push(at(hoop, 0, 0.7, ZC));
  // The flue: a short collar on the crown, with the heat of the fire in its throat.
  parts.push(at(cyl(0.19, 0.25, 0.3, 8, dark), 0, 1.6, ZC));
  parts.push(at(cyl(0.245, 0.245, 0.06, 8, body), 0, 1.77, ZC));
  parts.push(at(cyl(0.15, 0.15, 0.02, 8, hot), 0, 1.805, ZC));
  // A spy hole in either flank, to judge the fire by.
  for (const s of [-1, 1]) {
    parts.push(at(box(0.07, 0.15, 0.2, fire), s * 0.765, 0.98, ZC));
    parts.push(at(box(0.05, 0.03, 0.26, iron), s * 0.8, 1.07, ZC));
    parts.push(at(box(0.05, 0.03, 0.26, iron), s * 0.8, 0.89, ZC));
  }
  // The breast wall, which the bins lean against, and its coping.
  parts.push(at(box(1.94, 0.86, 0.21, body, 0.014), 0, 0.65, 0.305));
  parts.push(at(box(1.98, 0.09, 0.27, dark, 0.012), 0, 1.125, 0.3));
  // The mouth: an arch that stands up through the coping, the fire behind its bars.
  parts.push(...arch(0, 0.86, 0.445, 0.5, 0.16, 0.13, 0.497, dark, 7));
  parts.push(at(box(0.5, 0.37, 0.04, fire), 0, 0.68, 0.425));
  parts.push(at(cyl(0.25, 0.25, 0.04, 12, fire).rotateX(X90), 0, 0.86, 0.425));
  parts.push(at(box(0.3, 0.2, 0.05, core), 0, 0.63, 0.435));
  parts.push(...grate(0, 0.72, 0.475, 0.5, 0.44, 4));
  parts.push(...hearthFront(dark));
  return made('works', `kiln${state}`, () => model(parts, { dist: 0.5, strength: 0.75, ground: 0 }));
}

// ---- the fire bowl -----------------------------------------------------------------------------------

/**
 * The fire bowl: two cells by two, and with its fire two high. A wide dish of black iron on a short round
 * foot, standing on a paved floor and heaped with coal. Out (0), the coal is black; burning (1), it is red
 * and the fire stands over it as high again as the bowl.
 */
export function fireBowl(lit: 0 | 1): Geo {
  const parts: Geo[] = [];
  const { fire, core } = fires(lit ? WORKING : COLD);
  const black = { c: 0x26282d, metal: 0.75, rough: 0.5, vary: 0.08 };
  parts.push(at(box(1.98, 0.22, 1.98, dark, 0.02), 0, 0.11, 0));
  // The foot, and the dish on it.
  parts.push(lathe([[0.56, 0.22], [0.56, 0.265], [0.44, 0.3], [0.37, 0.47], [0.42, 0.5], [0.42, 0.545]], 12, iron, 'none'));
  parts.push(lathe([[0.3, 0.52], [0.5, 0.56], [0.67, 0.63], [0.8, 0.72], [0.885, 0.82], [0.93, 0.9]], 16, { ...black, smooth: false }, 'bottom'));
  parts.push(at(torus(0.93, 0.036, 16, 5, iron), 0, 0.9, 0));
  // What burns in it - and, burning, the fire over that.
  parts.push(at(cyl(0.86, 0.86, 0.04, 16, lit ? fire : { c: 0x15161a, rough: 0.7, vary: 0.2 }), 0, 0.8, 0));
  parts.push(at(cyl(0.3, 0.6, 0.16, 8, lit ? fire : { c: 0x15161a, rough: 0.7, vary: 0.2 }), 0, 0.9, 0));
  if (lit) {
    parts.push(at(cone(0.24, 0.98, 6, core), 0, 1.47, 0));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      parts.push(at(cone(0.15, 0.5 + rr(i, 3) * 0.2, 5, fire), Math.cos(a) * 0.38, 1.2, Math.sin(a) * 0.38));
    }
  }
  return made('works', `bowl${lit}`, () => model(parts, { dist: 0.5, strength: 0.7, ground: 0 }));
}

// ---- the gold furnace --------------------------------------------------------------------------------

/** Where the middle of the gold furnace's tower lies, back from the middle of its floor. */
const GZ = -0.62;
/** Its troughs: the middle of each across the floor, and where they stand towards the front. */
const TROUGH_X = 1.38, TROUGH_Z = 1.5;
/** The casting table: its middle towards the front, and the height of its plate. */
const CAST_Z = 1.64, CAST_Y = 0.79;

/** Something made looking towards +z, set against a face of the tower: turned to the face, and so far out from the middle. */
const onFace = (g: Geo, turn: number, out: number, y: number): Geo => at(g.rotateY(turn), Math.sin(turn) * out, y, GZ + Math.cos(turn) * out);

/**
 * The gold furnace: four cells by four, and eight high. An eight-sided tower of stone that draws in by
 * courses to a flared crown, with a buttress against each slanting face and bands of gold let into it.
 * Before it, a porch of stone over the hearth: a crucible stands in there over the fire, and the gold
 * runs from its lip down a spout to the casting table. Coal lies in the trough to the left as one faces
 * it, gold ore in the one to the right.
 */
export function goldForge(state: Fire): Geo {
  const parts: Geo[] = [];
  const lit = state === WORKING;
  const { fire, core, hot } = fires(state);
  const melt: Skin = lit ? { c: 0xffc83a, glow: 2.4 } : { c: 0x4a3a18, metal: 0.6, rough: 0.6 };
  const leaf: Skin = { c: 0xe2a620, metal: 0.92, rough: 0.3, glow: lit ? 0.6 : 0.22 };
  const flat = (s: Skin): Skin => ({ ...s, smooth: false });
  /** A stretch of the tower: eight-sided, one face looking to the front. */
  const oct = (profile: [number, number][], s: Skin): Geo => at(lathe(profile, 8, flat(s), 'none').rotateY(Math.PI / 8), 0, 0, GZ);

  // The floor of it: one slab under everything.
  parts.push(at(box(3.96, 0.26, 3.96, dark, 0.03), 0, 0.13, 0));
  // The tower. A foot course; three courses of the great drum, each standing in from the last; a
  // cornice; the lesser drum; a second cornice; the flue; and the crown, which flares.
  parts.push(oct([[1.47, 0.26], [1.47, 0.62], [1.42, 0.62], [1.38, 1.3], [1.33, 1.3], [1.29, 2.05], [1.24, 2.05], [1.2, 2.8], [1.15, 2.8], [1.11, 3.5], [1.2, 3.5], [1.2, 3.72], [0.96, 3.72], [0.87, 5.4], [0.95, 5.4], [0.95, 5.58], [0.74, 5.58], [0.62, 7.0]], body));
  parts.push(oct([[0.62, 7.0], [0.88, 7.32], [0.88, 7.52], [0.7, 7.52], [0.7, 7.74], [0.56, 7.74]], dark));
  parts.push(at(cyl(0.56, 0.56, 0.02, 8, lit ? { c: 0xffa53a, glow: 1.5 } : { c: 0x1b1512 }).rotateY(Math.PI / 8), 0, 7.72, GZ));
  // Gold let into the two cornices, and into the lip of the crown.
  parts.push(oct([[1.212, 3.57], [1.212, 3.66]], leaf));
  parts.push(oct([[0.962, 5.45], [0.962, 5.53]], leaf));
  parts.push(oct([[0.892, 7.38], [0.892, 7.46]], leaf));
  // Iron bands where the courses of the great drum meet.
  parts.push(oct([[1.345, 1.26], [1.345, 1.34]], iron));
  parts.push(oct([[1.255, 2.01], [1.255, 2.09]], iron));
  parts.push(oct([[1.165, 2.76], [1.165, 2.84]], iron));

  // A buttress against each slanting face: broad at the foot, leaning in to die away under the cornice.
  for (const turn of [Math.PI / 4, -Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4]) {
    const c = Convex.box(0.5, 3.3, 0.86);
    // Its outer face: 0.43 out at the foot, 0.3 in at the head.
    const l = Math.hypot(0.73, 3.3);
    c.cut(0, 0.73 / l, 3.3 / l, (0.73 * -1.65 + 3.3 * 0.43) / l);
    parts.push(onFace(c.geo(dark), turn, 1.47, 0.26 + 1.65));
    // A cap of gold on the head of each.
    parts.push(onFace(box(0.52, 0.06, 0.2, leaf), turn, 1.14, 3.6));
  }

  // Vents: in the flanks and the back of the great drum, and smaller ones high in the lesser.
  const vent = (turn: number, out: number, y: number, w: number, h: number, skin: Skin, bars: number): void => {
    parts.push(onFace(box(w, h, 0.06, skin), turn, out - 0.015, y));
    for (const g of grate(0, 0, 0, w, h, bars)) parts.push(onFace(g, turn, out + 0.025, y));
  };
  for (const turn of [X90, -X90, Math.PI]) {
    vent(turn, 1.21, 1.66, 0.56, 0.42, fire, 5);
    vent(turn, 0.86, 4.5, 0.34, 0.26, hot, 3);
  }
  // The old writing, in gold, round the lesser drum: a sign on each face that looks forward.
  for (const turn of [0, Math.PI / 4, -Math.PI / 4]) {
    const out = 0.845;
    parts.push(onFace(box(0.2, 0.2, 0.02, leaf).rotateZ(Math.PI / 4), turn, out, 4.55));
    parts.push(onFace(box(0.05, 0.42, 0.02, leaf), turn, out, 4.55));
    parts.push(onFace(box(0.3, 0.045, 0.02, leaf), turn, out - 0.012, 4.08));
    parts.push(onFace(box(0.3, 0.045, 0.02, leaf), turn, out - 0.035, 5.02));
  }

  // The porch over the hearth: two piers, an arch between them with a keystone of gold, and a roof of slabs.
  for (const s of [-1, 1]) parts.push(at(box(0.28, 2.06, 0.5, body, 0.016), s * 0.63, 0.26 + 1.03, 0.93));
  parts.push(...arch(0, 1.5, 1.12, 0.98, 0.2, 0.16, 0.26, dark, 9, leaf));
  // The stones over the arch, to either side of its crown, and the course that lies across the top.
  for (const s of [-1, 1]) parts.push(at(box(0.3, 0.36, 0.14, body, 0.012), s * 0.6, 2.13, 1.09));
  parts.push(at(box(1.62, 0.16, 0.66, dark, 0.016), 0, 2.4, 0.9));
  parts.push(at(box(1.5, 0.1, 0.56, body, 0.012), 0, 2.53, 0.88));
  // Within: the back of the hearth, black with soot and red where the fire is against it; the fire on its
  // bed, tongues of it standing up the back and round the crucible; and the crucible on a block over it.
  parts.push(at(box(0.98, 1.84, 0.04, lit ? { c: 0x3a1206, glow: 0.5 } : { c: 0x1b1512, vary: 0.2 }), 0, 1.3, 0.735));
  if (lit) {
    parts.push(at(box(0.9, 0.62, 0.02, { c: 0xc8380a, glow: 1.15 }), 0, 0.7, 0.76));
    parts.push(at(cyl(0.45, 0.45, 0.02, 12, { c: 0xc8380a, glow: 1.15 }).rotateX(X90).scale(1, 0.62, 1), 0, 1.01, 0.76));
  }
  parts.push(at(box(0.98, 0.14, 0.44, { c: 0x2a2420, vary: 0.2 }), 0, 0.33, 0.95));
  parts.push(at(box(0.44, 0.34, 0.36, dark, 0.014), 0, 0.57, 0.95));
  const tongues: [number, number, number][] = [[-0.36, 0.84, 1.5], [0.36, 0.85, 1.35], [-0.2, 0.8, 2.3], [0.19, 0.8, 2.1], [0, 0.79, 2.9], [-0.3, 1.04, 0.8], [0.32, 1.05, 0.9]];
  for (const [fx, fz, fs] of tongues) {
    parts.push(at(cone(0.075 + 0.02 * fs, 0.3 * fs, 5, fire), fx, 0.4 + 0.15 * fs, fz));
    if (lit) parts.push(at(cone(0.04 + 0.01 * fs, 0.19 * fs, 5, core), fx, 0.4 + 0.1 * fs, fz + 0.012));
  }
  parts.push(at(lathe([[0.15, 0], [0.29, 0.1], [0.33, 0.32], [0.3, 0.335], [0.27, 0.12], [0.13, 0.035]], 10, { c: 0x2b2d33, metal: 0.75, rough: 0.55 }, 'bottom'), 0, 0.74, 0.95));
  parts.push(at(cyl(0.285, 0.285, 0.012, 10, melt), 0, 1.0, 0.95));
  // An iron fender across the mouth of the porch, low down.
  parts.push(at(box(1.0, 0.05, 0.05, iron), 0, 0.5, 1.15));
  for (const s of [-1, 0, 1]) parts.push(at(box(0.04, 0.24, 0.04, iron), s * 0.36, 0.38, 1.15));
  // The spout: an iron channel from the lip of the crucible down to the casting table.
  const spout = box(0.1, 0.03, 0.46, iron);
  spout.rotateX(0.46);
  parts.push(at(spout, 0, 0.955, 1.42));
  if (lit) {
    const run = box(0.045, 0.014, 0.44, melt);
    run.rotateX(0.46);
    parts.push(at(run, 0, 0.978, 1.42));
  }
  // The casting table: a block of stone with a plate of iron on it, hollowed for the gold to set in.
  parts.push(at(box(0.92, 0.5, 0.5, dark, 0.02), 0, 0.51, CAST_Z));
  parts.push(at(box(0.82, 0.03, 0.42, ironDark), 0, CAST_Y - 0.015, CAST_Z));
  for (const s of [-1, 1]) parts.push(at(box(0.03, 0.035, 0.44, iron), s * 0.425, CAST_Y, CAST_Z));

  // The troughs: stone, bound with iron, lower in front so that what lies in them is seen.
  for (const s of [-1, 1]) {
    const x = s * TROUGH_X;
    parts.push(at(box(0.96, 0.1, 0.82, dark, 0.012), x, 0.31, TROUGH_Z));
    parts.push(at(box(0.96, 0.52, 0.08, dark, 0.012), x, 0.52, TROUGH_Z - 0.37));
    parts.push(at(box(0.96, 0.3, 0.08, dark, 0.012), x, 0.41, TROUGH_Z + 0.37));
    for (const e of [-1, 1]) {
      const c = Convex.box(0.08, 0.52, 0.82);
      // Its top slopes from the back wall down to the front one.
      const l = Math.hypot(0.74, 0.22);
      c.cut(0, 0.74 / l, 0.22 / l, (0.74 * 0.26 + 0.22 * -0.37) / l);
      c.move(x + e * 0.44, 0.52, TROUGH_Z);
      parts.push(c.geo(dark));
    }
    parts.push(at(box(0.98, 0.035, 0.095, iron), x, 0.565, TROUGH_Z + 0.37));
  }
  return made('works', `gold${state}`, () => model(parts, { dist: 0.7, strength: 0.75, ground: 0 }));
}

/**
 * What lies in a trough of the gold furnace, as much as there is of it (1 a little, 3 full): a heap that
 * is highest against the back. `side` is -1 for the left as one faces it, 1 for the right.
 */
function troughFill(side: number, level: number, base: number, lump: (i: number) => Geo): Geo {
  const back = [0.44, 0.55, 0.7][level - 1], front = [0.39, 0.45, 0.54][level - 1];
  const x = side * TROUGH_X, w = 0.8, z0 = TROUGH_Z - 0.33, z1 = TROUGH_Z + 0.33;
  const parts: Geo[] = [];
  const c = Convex.box(w, 1, z1 - z0);
  c.move(x, 0.72, TROUGH_Z);
  const dz = z1 - z0, dy = back - front, l = Math.hypot(dz, dy);
  c.cut(0, dz / l, dy / l, (dz * (back - 0.03) + dy * z0) / l);
  parts.push(c.geo({ c: base, vary: 0.12 }));
  const rows = 2 + level;
  let i = 0;
  for (let a = 0; a < rows; a++) {
    for (let b = 0; b < 5; b++, i++) {
      const t = (a + 0.5) / rows, u = (b + 0.5) / 5;
      const g = lump(i).rotateY(rr(i + level * 7, 3) * 6).rotateX(rr(i, 4) * 3);
      parts.push(at(g, x - w / 2 + 0.07 + u * (w - 0.14) + (rr(i, 5) - 0.5) * 0.05, back + (front - back) * t - 0.015 + rr(i, 6) * 0.02, z0 + 0.06 + t * (dz - 0.12) + (rr(i, 7) - 0.5) * 0.04));
    }
  }
  return model(parts, { dist: 0.14, strength: 0.55, ground: null });
}

const nuggetSkin = (i: number): Skin => ({ c: i % 2 ? 0xf6b21a : 0xe09a12, metal: 0.92, rough: 0.3, glow: 0.18, vary: 0.1 });
/** A nugget of gold: a lump the size of a fist, as it set in the mould. */
export const nugget = (i: number, size = 1): Geo => boulder((0.15 + rr(i, 5) * 0.04) * size, (0.085 + rr(i, 6) * 0.03) * size, (0.12 + rr(i, 7) * 0.04) * size, 5, i + 71, nuggetSkin(i));
/** A piece of gold ore: grey rock, the gold showing in it. */
export const goldOre = (i: number, size = 1): Geo => {
  const g = boulder((0.15 + rr(i, 5) * 0.05) * size, (0.11 + rr(i, 6) * 0.04) * size, (0.13 + rr(i, 7) * 0.05) * size, 4, i + 51, { c: i % 3 === 0 ? 0x5a5650 : i % 3 === 1 ? 0x6e6248 : 0x4e4a44, vary: 0.14 });
  return i % 2 === 0 ? topTint(g, 0xf2b62c, 0.75, 1.6) : g;
};
const coalLump = (i: number): Geo => ico(0.062 + rr(i, 5) * 0.03, 0, i % 5 === 0 ? { c: 0x2c2e36, metal: 0.6, rough: 0.25 } : { c: i % 2 ? 0x15161a : 0x0c0d10, vary: 0.2, rough: 0.5 });

/** What is in and on the gold furnace, to be drawn over it: by how much there is, least first. */
export function goldForgeGoods(): { coal: Geo[]; ore: Geo[]; nuggets: Geo[] } {
  const coal = [1, 2, 3].map((lv) => made('works', `goldCoal${lv}`, () => troughFill(-1, lv, 0x0e0f12, coalLump)));
  const ore = [1, 2, 3].map((lv) => made('works', `goldOre${lv}`, () => troughFill(1, lv, 0x4c4840, (i) => goldOre(i))));
  // Nuggets on the casting table: in two rows, and then a second layer on the first.
  const spots: [number, number, number][] = [[-0.26, 0, -0.09], [0.0, 0, -0.1], [0.26, 0, -0.09], [-0.27, 0, 0.1], [-0.01, 0, 0.11], [0.25, 0, 0.1], [-0.13, 1, -0.01], [0.13, 1, 0.0], [-0.14, 1, 0.12], [0.0, 2, 0.04]];
  const nuggetsOf = (n: number): Geo => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) parts.push(at(nugget(i).rotateY(rr(i, 3) * 6), spots[i][0], CAST_Y + 0.045 + spots[i][1] * 0.075, CAST_Z + spots[i][2]));
    return model(parts, { dist: 0.12, strength: 0.5, ground: CAST_Y });
  };
  return { coal, ore, nuggets: [1, 2, 4, 7, 10].map((n, k) => made('works', `goldNuggets${k}`, () => nuggetsOf(n))) };
}

// ---- the mint ----------------------------------------------------------------------------------------

/** The top of the mint's counter; and where its press stands on it, its tray of nuggets and its chest. */
const TOP = 0.91;
export const MINT_PRESS = { x: 0.15, z: -0.05 };
const TRAY_X = -2.2, CHEST_X = 2.05, CHEST_Z = 0.02;

const coinSkin = (i: number): Skin => ({ c: i % 3 === 0 ? 0xffd04a : i % 3 === 1 ? 0xf6b21a : 0xe9a418, metal: 0.95, rough: 0.26, glow: 0.22 });
const coin = (i: number): Geo => cyl(0.045, 0.045, 0.012, 8, coinSkin(i));

/**
 * The mint: six cells wide, two deep, two high. A long counter of oak on trestles of stone, against a
 * low wall: at the left as one faces it a tray for the nuggets; then the block they are beaten flat on,
 * and cut into blanks; in the middle the press, a screw in a frame of stone and iron that drives the die
 * down (its arm, which swings, is `mintArm`); and at the right the chest the coin falls into.
 */
export function mint(): Geo {
  const parts: Geo[] = [];
  const gold: Skin = { c: 0xf6b21a, metal: 0.95, rough: 0.28, glow: 0.18 };
  const leaf: Skin = { c: 0xe2a620, metal: 0.92, rough: 0.3, glow: 0.24 };
  parts.push(at(box(5.96, 0.14, 1.96, dark, 0.02), 0, 0.07, 0));
  // The wall behind, its coping, and four piers that divide it; a band of gold runs along it.
  parts.push(at(box(5.9, 1.3, 0.24, body, 0.014), 0, 0.79, -0.85));
  parts.push(at(box(5.96, 0.1, 0.32, dark, 0.012), 0, 1.49, -0.83));
  for (const x of [-2.86, -0.95, 0.95, 2.86]) parts.push(at(box(0.2, 1.3, 0.1, dark, 0.012), x, 0.79, -0.7));
  parts.push(at(box(5.5, 0.06, 0.02, leaf), 0, 1.32, -0.725));
  // The counter: trestles of stone, a thick top, and a rail to rest a foot on.
  for (const x of [-2.5, -0.85, 0.85, 2.5]) parts.push(at(box(0.26, 0.64, 0.92, body, 0.014), x, 0.46, -0.08));
  parts.push(at(box(5.6, 0.13, 1.14, oak, 0.015), 0, TOP - 0.065, -0.08));
  parts.push(at(box(5.0, 0.07, 0.08, oakD), 0, 0.3, 0.3));

  // The tray for the nuggets: stone, shallow.
  parts.push(at(box(0.84, 0.05, 0.72, dark, 0.01), TRAY_X, TOP + 0.025, 0));
  for (const s of [-1, 1]) {
    parts.push(at(box(0.05, 0.13, 0.72, dark, 0.01), TRAY_X + s * 0.395, TOP + 0.065, 0));
    parts.push(at(box(0.84, 0.13, 0.05, dark, 0.01), TRAY_X, TOP + 0.065, s * 0.335));
  }
  // The beating block: an anvil on a stump of stone, a strip of gold drawn out across it, the hammer by it.
  parts.push(at(box(0.36, 0.18, 0.32, body, 0.014), -1.42, TOP + 0.09, -0.05));
  parts.push(at(box(0.44, 0.08, 0.18, steel, 0.01), -1.42, TOP + 0.22, -0.05));
  parts.push(at(cone(0.07, 0.22, 6, steel).rotateZ(X90), -1.73, TOP + 0.22, -0.05));
  parts.push(at(box(0.62, 0.012, 0.085, gold).rotateY(0.2), -1.34, TOP + 0.268, -0.05));
  parts.push(at(box(0.05, 0.34, 0.05, oak).rotateZ(1.25).rotateY(-0.5), -1.08, TOP + 0.03, 0.3));
  parts.push(at(box(0.15, 0.09, 0.09, iron).rotateY(-0.5), -0.94, TOP + 0.05, 0.38));
  // The cutter: a block with a hole in it, the punch standing in the hole, and the blanks it has cut in a row.
  parts.push(at(box(0.26, 0.1, 0.26, ironDark, 0.01), -0.62, TOP + 0.05, -0.18));
  parts.push(at(cyl(0.035, 0.035, 0.3, 7, steel), -0.62, TOP + 0.24, -0.18));
  parts.push(at(cyl(0.055, 0.055, 0.03, 7, iron), -0.62, TOP + 0.4, -0.18));
  for (let i = 0; i < 6; i++) parts.push(at(coin(i).rotateX((rr(i, 2) - 0.5) * 0.3), -0.7 + i * 0.075, TOP + 0.008, 0.22 + (rr(i, 3) - 0.5) * 0.08));

  // The press: a block with the lower die in it, two posts of stone bound in iron, and the head the screw runs in.
  const px = MINT_PRESS.x, pz = MINT_PRESS.z;
  parts.push(at(box(0.56, 0.16, 0.5, body, 0.014), px, TOP + 0.08, pz));
  parts.push(at(cyl(0.075, 0.085, 0.06, 10, steel), px, TOP + 0.19, pz));
  parts.push(at(coin(1), px, TOP + 0.226, pz));
  for (const s of [-1, 1]) {
    parts.push(at(box(0.15, 0.62, 0.22, body, 0.012), px + s * 0.37, TOP + 0.31, pz));
    parts.push(at(box(0.17, 0.035, 0.24, iron), px + s * 0.37, TOP + 0.2, pz));
    parts.push(at(box(0.17, 0.035, 0.24, iron), px + s * 0.37, TOP + 0.5, pz));
  }
  parts.push(at(box(0.96, 0.13, 0.28, ironDark, 0.012), px, TOP + 0.685, pz));
  parts.push(at(cyl(0.095, 0.11, 0.07, 8, iron), px, TOP + 0.785, pz));
  // A chute of oak that the struck coin slides down, into the chest.
  parts.push(at(box(0.9, 0.02, 0.17, oakD).rotateZ(-0.12), px + 0.82, TOP + 0.15, pz + 0.04));
  for (const s of [-1, 1]) parts.push(at(box(0.9, 0.05, 0.02, oak).rotateZ(-0.12), px + 0.82, TOP + 0.17, pz + 0.04 + s * 0.085));

  // The chest: oak bound with iron, its lid thrown back against the wall.
  const cw = 1.0, cd = 0.66, ch = 0.42;
  parts.push(at(box(cw, 0.05, cd, oakD), CHEST_X, TOP + 0.025, CHEST_Z));
  for (const s of [-1, 1]) {
    parts.push(at(box(0.05, ch, cd, oak, 0.01), CHEST_X + s * (cw / 2 - 0.025), TOP + ch / 2, CHEST_Z));
    parts.push(at(box(cw, ch, 0.05, oak, 0.01), CHEST_X, TOP + ch / 2, CHEST_Z + s * (cd / 2 - 0.025)));
  }
  for (const x of [-0.3, 0.3]) {
    parts.push(at(box(0.07, ch + 0.01, 0.02, iron), CHEST_X + x, TOP + ch / 2, CHEST_Z + cd / 2 + 0.006));
    parts.push(at(box(0.07, 0.02, cd + 0.02, iron), CHEST_X + x, TOP + ch + 0.006, CHEST_Z));
  }
  parts.push(at(box(0.14, 0.12, 0.03, iron), CHEST_X, TOP + ch - 0.1, CHEST_Z + cd / 2 + 0.012));
  const lid = box(cw, 0.05, cd, oak, 0.01);
  lid.translate(0, 0, -cd / 2).rotateX(-1.83);
  parts.push(at(lid, CHEST_X, TOP + ch, CHEST_Z - cd / 2 + 0.01));
  for (const x of [-0.3, 0.3]) {
    const strap = box(0.07, 0.02, cd, iron);
    strap.translate(0, 0.036, -cd / 2).rotateX(-1.83);
    parts.push(at(strap, CHEST_X + x, TOP + ch, CHEST_Z - cd / 2 + 0.01));
  }

  // On the wall: the dies and punches hung in a row, a pair of scales on a shelf, coin told out in stacks,
  // and over the press the great seal that every coin is struck with.
  parts.push(at(box(1.5, 0.04, 0.05, oakD), -1.9, 1.22, -0.7));
  for (let i = 0; i < 7; i++) {
    const x = -2.5 + i * 0.2, len = 0.2 + rr(i, 1) * 0.14;
    parts.push(at(box(0.03, len, 0.03, i % 3 === 0 ? steel : iron), x, 1.2 - len / 2, -0.68));
    parts.push(at(box(0.055, 0.045, 0.05, i % 2 ? iron : steel), x, 1.2 - len, -0.68));
  }
  parts.push(at(box(1.3, 0.045, 0.24, oak, 0.008), -0.05, 1.12, -0.62));
  for (const x of [-0.6, 0.5]) parts.push(at(box(0.04, 0.2, 0.04, oakD).rotateX(0.75), x, 1.02, -0.6));
  // The scales: a post, a beam, and a pan hung from either end of it.
  const brass: Skin = { c: 0xd8a640, metal: 0.9, rough: 0.35 };
  parts.push(at(cyl(0.02, 0.05, 0.3, 6, brass), -0.42, 1.29, -0.6));
  parts.push(at(box(0.5, 0.022, 0.022, brass).rotateZ(0.09), -0.42, 1.43, -0.6));
  for (const s of [-1, 1]) {
    const y = 1.43 + s * 0.022;
    parts.push(at(box(0.008, 0.16, 0.008, brass), -0.42 + s * 0.24, y - 0.08, -0.6));
    parts.push(at(cyl(0.085, 0.06, 0.02, 8, brass), -0.42 + s * 0.24, y - 0.17, -0.6));
  }
  parts.push(at(nugget(3, 0.5), -0.66, 1.3, -0.6));
  for (let i = 0; i < 5; i++) {
    const h = 0.05 + ((i * 3) % 4) * 0.035;
    parts.push(at(cyl(0.045, 0.045, h, 8, coinSkin(i)), 0.1 + i * 0.105, 1.143 + h / 2, -0.6 + (i % 2) * 0.04));
  }
  parts.push(at(cyl(0.25, 0.25, 0.04, 14, leaf).rotateX(X90), px, 1.02, -0.715));
  parts.push(at(cyl(0.2, 0.2, 0.05, 14, { c: 0xc8901a, metal: 0.9, rough: 0.4 }).rotateX(X90), px, 1.02, -0.712));
  parts.push(at(box(0.2, 0.2, 0.03, leaf).rotateZ(Math.PI / 4), px, 1.02, -0.69));
  parts.push(at(box(0.045, 0.34, 0.035, leaf), px, 1.02, -0.688));
  return made('works', 'mint', () => model(parts, { dist: 0.5, strength: 0.7, ground: 0 }));
}

/** How high over the floor the arm of the press turns, when the die is up; and how far the die comes down. */
export const MINT_ARM = { y: TOP + 0.87, drop: 0.115 };

/**
 * The part of the press that moves, about the line its screw turns on, with the top of the screw at the
 * origin: the screw, the ram and the upper die at the foot of it, and across its head the arm, weighted
 * with a ball of iron at either end, that is swung to drive it down.
 */
export function mintArm(): Geo {
  const parts: Geo[] = [];
  parts.push(at(cyl(0.04, 0.04, 0.58, 8, steel), 0, -0.29, 0));
  // The thread of it: rings down its length.
  for (let i = 0; i < 6; i++) parts.push(at(cyl(0.05, 0.05, 0.018, 8, iron), 0, -0.1 - i * 0.06, 0));
  parts.push(at(box(0.17, 0.09, 0.17, iron, 0.01), 0, -0.535, 0));
  parts.push(at(cyl(0.065, 0.06, 0.05, 10, steel), 0, -0.6, 0));
  parts.push(at(box(1.5, 0.05, 0.07, iron, 0.01), 0, 0, 0));
  parts.push(at(cyl(0.075, 0.075, 0.07, 8, ironDark), 0, 0.02, 0));
  for (const s of [-1, 1]) {
    parts.push(at(ball(0.095, { c: C.ironDark, metal: 0.8, rough: 0.45 }, 9, 6), s * 0.78, 0, 0));
    parts.push(at(cyl(0.018, 0.018, 0.2, 5, oakD), s * 0.6, -0.12, 0));
  }
  return made('works', 'mintArm', () => model(parts, { dist: 0.2, strength: 0.5, ground: null }));
}

/** What is in the mint, to be drawn over it: nuggets in its tray and coin in its chest, by how much there is. */
export function mintGoods(): { nuggets: Geo[]; coins: Geo[] } {
  const spots: [number, number][] = [[-0.2, -0.14], [0.14, -0.1], [-0.05, 0.14], [0.24, 0.16], [-0.26, 0.1], [0.02, -0.2]];
  const nuggets = [1, 3, 6].map((n, k) => {
    const parts: Geo[] = [];
    for (let i = 0; i < n; i++) parts.push(at(nugget(i + 2).rotateY(rr(i, 3) * 6), TRAY_X + spots[i][0], TOP + 0.095 + (i > 3 ? 0.06 : 0), spots[i][1]));
    return made('works', `mintNuggets${k}`, () => model(parts, { dist: 0.12, strength: 0.5, ground: TOP + 0.05 }));
  });
  // Coin in the chest: a heap that rises with what is in it, loose coin over it; and when it is full, over the rim and on to the counter.
  const coins = [0.07, 0.16, 0.26, 0.36, 0.47].map((h, lv) => {
    const parts: Geo[] = [];
    const w = 0.88, d = 0.54;
    // The body of the heap: highest in the middle.
    parts.push(at(box(w, h, d, { c: 0xd9960f, metal: 0.9, rough: 0.35, glow: 0.14 }), CHEST_X, TOP + 0.05 + h / 2, CHEST_Z));
    if (lv >= 2) parts.push(at(taper(box(w * 0.7, 0.07, d * 0.7, { c: 0xe2a012, metal: 0.9, rough: 0.33, glow: 0.16 }), 0.6), CHEST_X, TOP + 0.05 + h + 0.035, CHEST_Z));
    const n = 26 + lv * 6;
    for (let i = 0; i < n; i++) {
      const u = rr(i, 1 + lv), v = rr(i, 11 + lv);
      const dx = (u - 0.5) * (w - 0.1), dz = (v - 0.5) * (d - 0.1);
      const mound = lv >= 2 ? 0.07 * Math.max(0, 1 - Math.hypot(dx / (w * 0.4), dz / (d * 0.4))) : 0;
      parts.push(at(coin(i).rotateX((rr(i, 5) - 0.5) * 0.9).rotateZ((rr(i, 6) - 0.5) * 0.9), CHEST_X + dx, TOP + 0.05 + h + mound + 0.008, CHEST_Z + dz));
    }
    if (lv === 4) {
      for (let i = 0; i < 9; i++) parts.push(at(coin(i + 3).rotateX((rr(i, 7) - 0.5) * 0.3), CHEST_X - 0.6 - rr(i, 8) * 0.3, TOP + 0.008, CHEST_Z + 0.42 + (rr(i, 9) - 0.5) * 0.14));
    }
    return made('works', `mintCoins${lv}`, () => model(parts, { dist: 0.12, strength: 0.45, ground: null }));
  });
  return { nuggets, coins };
}

// ---- the large stone furnace -------------------------------------------------------------------------

/**
 * Six cells by two, and three high: the stone furnace drawn out to three times its length. One long vault
 * with round ends, bound with straps of iron, behind a breast wall with three mouths in it; over the
 * middle one the chimney they share, and a lesser flue to either side. A slab before the mouths, and a
 * great bin at either end: coal in the left as one faces it, rock in the right.
 */
export function bigKiln(state: Fire): Geo {
  const parts: Geo[] = [];
  const { fire, core, hot } = fires(state);
  const ZC = -0.3, LX = 1.98;
  parts.push(at(box(5.98, 0.22, 1.98, dark, 0.02), 0, 0.11, 0));
  // The vault, course by course: a long box for each, and its round ends.
  const courses: [number, number, number, number][] = [[0.94, 0.94, 0.22, 0.6], [0.92, 0.9, 0.6, 1.0], [0.87, 0.81, 1.0, 1.38], [0.76, 0.66, 1.38, 1.7], [0.59, 0.43, 1.7, 1.94], [0.36, 0.16, 1.94, 2.08]];
  courses.forEach(([rb, rt, y0, y1], k) => {
    const skin = k ? body : dark;
    parts.push(at(taper(box(2 * LX, y1 - y0, 2 * rb * 0.7, skin), 1, rt / rb), 0, (y0 + y1) / 2, ZC));
    for (const s of [-1, 1]) {
      const end = cyl(rt, rb, y1 - y0, 10, skin);
      end.scale(1, 1, 0.7);
      parts.push(at(end, s * LX, (y0 + y1) / 2, ZC));
    }
  });
  parts.push(at(box(4.12, 0.1, 0.36, dark, 0.02), 0, 2.105, ZC));
  // The chimney and the two flues, with the heat of the fires in their throats.
  parts.push(at(cyl(0.52, 0.56, 0.78, 8, body), 0, 2.11, ZC));
  parts.push(at(cyl(0.58, 0.58, 0.08, 8, iron), 0, 2.11, ZC));
  parts.push(at(cyl(0.62, 0.62, 0.17, 8, dark), 0, 2.6, ZC));
  parts.push(at(cyl(0.56, 0.48, 0.28, 8, body), 0, 2.83, ZC));
  parts.push(at(cyl(0.42, 0.42, 0.02, 8, hot), 0, 2.975, ZC));
  for (const s of [-1, 1]) {
    parts.push(at(cyl(0.2, 0.26, 0.26, 8, dark), s * 1.46, 2.2, ZC));
    parts.push(at(cyl(0.255, 0.255, 0.07, 8, body), s * 1.46, 2.35, ZC));
    parts.push(at(cyl(0.16, 0.16, 0.02, 8, hot), s * 1.46, 2.39, ZC));
    parts.push(at(box(0.07, 0.15, 0.2, fire), s * 2.83, 1.24, ZC));
  }
  // The breast wall and its coping, and the three mouths.
  parts.push(at(box(5.94, 1.05, 0.21, body, 0.014), 0, 0.745, 0.305));
  for (const s of [-1, 1]) parts.push(at(box(2.38, 0.1, 0.28, dark, 0.012), s * 1.79, 1.32, 0.3));
  for (const [x, w, y, t] of [[0, 0.78, 0.93, 0.19], [-1.305, 0.5, 0.84, 0.15], [1.305, 0.5, 0.84, 0.15]]) {
    parts.push(...arch(x, y, 0.445, w, t, 0.13, 0.497, dark, 7));
    parts.push(at(box(w, y - 0.497, 0.04, fire), x, (y + 0.497) / 2, 0.425));
    parts.push(at(cyl(w / 2, w / 2, 0.04, 12, fire).rotateX(X90), x, y, 0.425));
    parts.push(at(box(w * 0.6, 0.22, 0.05, core), x, 0.64, 0.435));
    parts.push(...grate(x, (0.497 + y + w * 0.36) / 2, 0.475, w, y + w * 0.36 - 0.497, w > 0.6 ? 6 : 4));
  }
  // The slab, in three, and the bins.
  for (const i of [-1, 0, 1]) {
    parts.push(at(box(1.235, 0.25, 0.52, dark, 0.014), i * 1.245, 0.345, 0.7));
    parts.push(at(box(1.14, 0.03, 0.44, ironDark), i * 1.245, 0.482, 0.7));
  }
  for (const s of [-1, 1]) {
    for (const x of [1.92, 2.925]) parts.push(at(box(0.09, 0.5, 0.57, dark, 0.012), s * x, 0.47, 0.695));
    parts.push(at(box(0.92, 0.2, 0.06, dark, 0.012), s * 2.42, 0.32, 0.95));
    parts.push(at(box(0.96, 0.035, 0.08, iron), s * 2.42, 0.437, 0.95));
  }
  return made('works', `bigkiln${state}`, () => model(parts, { dist: 0.5, strength: 0.75, ground: 0 }));
}

/** What lies in its bins, a little to full, and on its slab. */
export function bigKilnGoods(): { coal: Geo[]; rock: Geo[]; blocks: Geo[] } {
  const bin = (lv: number, side: number, base: number, lump: (i: number) => Geo): Geo => {
    const parts: Geo[] = [], top = [0.42, 0.56, 0.72][lv - 1];
    parts.push(at(box(0.9, top - 0.22, 0.5, { c: base, vary: 0.15 }), side * 2.42, (top + 0.22) / 2, 0.665));
    for (let i = 0; i < 18; i++) parts.push(at(lump(i), side * (2.07 + (i % 6) * 0.14), top + rr(i, 3) * 0.04, 0.48 + Math.floor(i / 6) * 0.17));
    return model(parts, { dist: 0.12, strength: 0.5, ground: null });
  };
  const coal = [1, 2, 3].map((lv) => made('works', `bigCoal${lv}`, () => bin(lv, -1, 0x0e0f12, (i) => ico(0.062 + rr(i, 5) * 0.03, 0, { c: i % 2 ? 0x15161a : 0x0c0d10, vary: 0.2, rough: 0.5 }))));
  const rock = [1, 2, 3].map((lv) => made('works', `bigRock${lv}`, () => bin(lv, 1, 0x4a4948, (i) => boulder(0.16 + rr(i, 5) * 0.05, 0.12 + rr(i, 6) * 0.04, 0.14 + rr(i, 7) * 0.05, 5, i + 31, { c: 0x77736c, vary: 0.16 }))));
  const blocks = [3, 7, 14, 24, 36].map((n, k) =>
    paleGeo(made('works', `bigBlocks${k}`, () => {
      const parts: Geo[] = [];
      for (let i = 0; i < n; i++) {
        // Before all three mouths in turn, and then a second row on the first.
        const up = i >= 24 ? 1 : 0, q = Math.floor((i - up * 24) / 3), m = [0, -1, 1][i % 3];
        const x = m * 1.245 + (up ? ((q % 2) - 0.5) * 0.26 + 0.02 : ((q % 4) - 1.5) * 0.25);
        const z = Math.floor(q / (up ? 2 : 4)) ? 0.82 : 0.6;
        parts.push(at(box(0.2, 0.15, 0.2, { c: DRESSED_TONES[i % 3], vary: 0.1 }, 0.014).rotateY((rr(i, 3) - 0.5) * 0.2), x, 0.572 + up * 0.152, z));
      }
      return model(parts, { dist: 0.12, strength: 0.5, ground: 0.497 });
    })),
  );
  return { coal, rock, blocks };
}

// ---- the library -------------------------------------------------------------------------------------

export interface WorksLib {
  /** Cold, at work, and lit but waiting: by `Fire`. */
  kiln: Geo[];
  bigKiln: Geo[];
  bigKilnGoods: { coal: Geo[]; rock: Geo[]; blocks: Geo[] };
  /** The fire bowl: out, and burning. */
  bowl: Geo[];
  goldForge: Geo[];
  goldForgeGoods: { coal: Geo[]; ore: Geo[]; nuggets: Geo[] };
  mint: Geo;
  mintArm: Geo;
  mintGoods: { nuggets: Geo[]; coins: Geo[] };
}

let lib: WorksLib | null = null;

export function worksLib(): WorksLib {
  if (!lib) lib = { kiln: [kiln(COLD), kiln(WORKING), kiln(WAITING)], bigKiln: [bigKiln(COLD), bigKiln(WORKING), bigKiln(WAITING)], bigKilnGoods: bigKilnGoods(), bowl: [fireBowl(0), fireBowl(1)], goldForge: [goldForge(COLD), goldForge(WORKING), goldForge(WAITING)], goldForgeGoods: goldForgeGoods(), mint: mint(), mintArm: mintArm(), mintGoods: mintGoods() };
  return lib;
}
