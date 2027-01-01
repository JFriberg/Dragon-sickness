// Gold on the floor: what a place of coins looks like, from one coin to five hundred; the sea of it a
// hoard becomes when it has spread; and what lies on a great hoard besides.
//
// The counts each have a look of their own, and the look says the count: up to ten, every coin is there to
// be counted - a little stack, and the rest lying by it. From twenty to a hundred they stand in stacks of
// ten, a stack for every ten. From two hundred they are poured out in a heap, which fills more of its
// place with every hundred, with a stack at its foot for each hundred in it.
//
// In the treasury chest every coin is there, whatever their number, and not one besides: a stack of ten for
// every ten, stood in rows on the floor of the chest and then on one another, and one stack of what is over.
import { ball, box, cone, cyl, ico, lathe, model, torus, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);
const r = (i: number, k: number): number => ((i * 7919 + k * 104729 + 17) % 1000) / 1000;

/** The counts that have a look of their own, in order. */
export const COIN_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500] as const;

/** Which of the looks so many coins have: that of the greatest count that is not more than there are. */
export function coinStep(n: number): number {
  let i = 0;
  while (i + 1 < COIN_STEPS.length && COIN_STEPS[i + 1] <= n) i++;
  return i;
}

const GOLD = [0xffd04a, 0xf6b21a, 0xe9a418, 0xffc233];
const coinSkin = (i: number): Skin => ({ c: GOLD[i % GOLD.length], metal: 0.95, rough: 0.26, glow: 0.2 });
const edge: Skin = { c: 0xa87410, metal: 0.9, rough: 0.4 };
/** The body of a heap: every face of it its own gold, so that it is seen to be made of many pieces. */
const deep: Skin = { c: 0xc9952a, metal: 0.95, rough: 0.3, glow: 0.08, vary: 0.34 };

/** One coin, lying: a little thick, so that it is seen at all from across a hall. */
const COIN_R = 0.058, COIN_H = 0.016;
const coin = (i: number, seg = 8): Geo => cyl(COIN_R, COIN_R, COIN_H, seg, coinSkin(i));

/** A stack of `n` coins, standing at the origin, leaning a little: one piece, with a dark line or two where coin lies on coin. */
function stack(n: number, i: number, lean = 0.05): Geo[] {
  const h = n * COIN_H;
  const tilt = (r(i, 1) - 0.5) * 2 * lean;
  const out: Geo[] = [cyl(COIN_R, COIN_R, h, 9, coinSkin(i)).translate(0, h / 2, 0)];
  if (n >= 4) out.push(cyl(COIN_R + 0.0016, COIN_R + 0.0016, 0.005, 9, edge).translate(0, h * (0.32 + r(i, 2) * 0.12), 0));
  if (n >= 8) out.push(cyl(COIN_R + 0.0016, COIN_R + 0.0016, 0.005, 9, edge).translate(0, h * (0.68 + r(i, 3) * 0.1), 0));
  // The top coin has slipped a little.
  if (n >= 3) out.push(coin(i + 1, 9).translate((r(i, 4) - 0.5) * 0.02, h + COIN_H * 0.4, (r(i, 5) - 0.5) * 0.02));
  return out.map((g) => g.rotateZ(tilt));
}

/** One to ten: a stack of up to five, and whatever is over that lying by it - flat, or leant on the stack. */
function few(n: number): Geo {
  const parts: Geo[] = [];
  const inStack = Math.min(n, 5);
  if (inStack === 1) parts.push(coin(0, 9).translate(0, COIN_H / 2, 0));
  else for (let k = 0; k < inStack; k++) parts.push(coin(k, 9).translate((r(k, 1) - 0.5) * 0.022, COIN_H * (k + 0.5), (r(k, 2) - 0.5) * 0.022));
  for (let k = 5; k < n; k++) {
    const a = ((k - 5) / 5) * Math.PI * 2 + 0.6, d = 0.15 + r(k, 3) * 0.05;
    const g = coin(k, 9);
    if (k === 6 || k === 9) {
      // Leant against the one beside it.
      g.rotateX(0.9).rotateY(-a);
      parts.push(at(g, Math.cos(a) * d, COIN_R * 0.72, Math.sin(a) * d));
    } else parts.push(at(g, Math.cos(a) * d, COIN_H / 2, Math.sin(a) * d));
  }
  return model(parts, { dist: 0.08, strength: 0.5, ground: 0 });
}

/** Where the stacks of a place stand: the first in the middle, the rest round it, a second ring outside the first. */
const STACK_AT: [number, number][] = [
  [0, 0], [0.135, 0.01], [-0.07, 0.118], [-0.068, -0.116], [0.066, 0.12], [0.07, -0.118], [-0.137, 0.004], [0.2, 0.13], [-0.2, -0.125], [0.005, -0.235],
];

/** Twenty to a hundred: a stack of ten for every ten, close together, and a coin or two that has fallen off. */
function tens(n: number): Geo {
  const parts: Geo[] = [];
  const stacks = n / 10;
  for (let s = 0; s < stacks; s++) {
    const [x, z] = STACK_AT[s];
    for (const g of stack(10, s * 3 + n)) parts.push(at(g, x, 0, z));
  }
  const loose = 1 + Math.floor(stacks / 3);
  for (let k = 0; k < loose; k++) {
    const a = k * 2.3 + stacks, d = 0.3 + r(k + n, 6) * 0.05;
    parts.push(at(coin(k + n, 8).rotateX((r(k, 7) - 0.5) * 0.4), Math.cos(a) * d, COIN_H / 2 + 0.003, Math.sin(a) * d));
  }
  return model(parts, { dist: 0.1, strength: 0.55, ground: 0 });
}

/**
 * Coins poured out: a mound of them, `rad` across the foot and `h` high. The body of it is one piece,
 * and on that lie coins - `n` of them, each flat to the slope where it lies - so that it is seen to be a
 * heap of coin and not a lump of gold.
 */
function mound(rad: number, h: number, n: number, seed: number, seg = 10, coinSeg = 7, size = 1): Geo[] {
  const parts: Geo[] = [];
  const prof: [number, number][] = [[rad, 0], [rad * 0.93, h * 0.2], [rad * 0.74, h * 0.52], [rad * 0.46, h * 0.82], [rad * 0.16, h * 0.97], [0, h]];
  parts.push(lathe(prof, seg, deep, 'none').rotateY(seed));
  // How high the mound is at a distance from its middle; and how steep.
  const high = (d: number): number => {
    const t = Math.min(1, d / rad);
    return h * (1 - t * t * (1.6 - 0.6 * t));
  };
  for (let k = 0; k < n; k++) {
    // Spread evenly over its area, with a little turn to each ring.
    const d = rad * Math.sqrt((k + 0.5) / n) * 0.97, a = k * 2.399963 + seed;
    const y = high(d), slope = Math.atan2(high(Math.max(0, d - 0.03)) - high(d + 0.03), 0.06);
    const g = coin(k + seed, coinSeg);
    if (size !== 1) g.scale(size, 1, size);
    // Flat to the slope, and then some of them cocked up a little further.
    g.rotateZ(-(slope + (r(k + seed, 8) - 0.35) * 0.5)).rotateY(-a);
    parts.push(at(g, Math.cos(a) * d, y + 0.012, Math.sin(a) * d));
  }
  return parts;
}

/** Two hundred to five hundred: a heap that fills more of its place with every hundred, and a stack at its foot for each. */
function heap(n: number): Geo {
  const hundreds = n / 100;
  const rad = 0.2 + hundreds * 0.058, h = 0.1 + hundreds * 0.052;
  const parts = mound(rad, h, 16 + hundreds * 7, n);
  // The stacks at its foot: counted, before they were poured on with the rest.
  for (let s = 0; s < hundreds; s++) {
    const a = 0.5 + (s / hundreds) * Math.PI * 2, d = Math.min(0.43, rad + 0.05);
    for (const g of stack(6 + ((s * 3) % 5), s + n, 0.08)) parts.push(at(g, Math.cos(a) * d, 0, Math.sin(a) * d));
  }
  // And what has run down from it.
  for (let k = 0; k < 4 + hundreds; k++) {
    const a = k * 1.9 + n, d = Math.min(0.46, rad + 0.04 + r(k + n, 9) * 0.05);
    parts.push(at(coin(k, 7).rotateX((r(k, 10) - 0.5) * 0.5), Math.cos(a) * d, COIN_H / 2 + 0.002, Math.sin(a) * d));
  }
  return model(parts, { dist: 0.14, strength: 0.5, ground: 0 });
}

export interface HoardLib {
  /** A place of coins by how many lie on it: one for each of `COIN_STEPS`. */
  coins: Geo[];
  /**
   * A place in the middle of a hoard that has spread: coin from edge to edge and over it, so that with
   * its neighbours it is one sea of gold.
   */
  sea: Geo;
  /**
   * One course of a place heaped higher: what five hundred coins more raise it by (`HOARD.up`). They are laid on
   * one another from the lowest place beside it up to its top.
   */
  bank: Geo;
  /** The top of a place with lower ones beside it: a round crown of coin that closes its last course. */
  crest: Geo;
  // What lies on a great hoard besides its coin.
  goblet: Geo;
  crown: Geo;
  /** A cut stone: white, to be given its colour. */
  gem: Geo;
  bar: Geo;
  chest: Geo;
  /** A sword of the old kings, standing in the gold by its point. */
  sword: Geo;
  /** A great dish, on its edge in the coin. */
  dish: Geo;
  /** A point of light on the gold: it comes and goes. */
  glint: Geo;
  /** The treasury chest the hoard is begun in: two places long, about the middle of the two, its length along x and its front to +z. */
  treasury: Geo;
  /** What stands in it: a stack of one coin, of two, and so on to ten - upright, to stand on the floor of the chest or on another stack. */
  piles: Geo[];
}

/** The treasury chest: the floor inside it and its brim, above the ground; and how far forward of the middle it stands. */
export const TREASURY = { floor: 0.2, brim: 0.56, z: 0.11 };

/** The stacks of one layer in the chest: so many along it and across it, and how far apart; and how high a stack of ten is. */
const PILE = { cols: 12, rows: 4, dx: 0.132, dz: 0.14, up: 10 * 0.016 };
/** How many coins the chest shows: a stack of ten for each place a stack has in it. */
export const CHEST_SHOWS = 1000;

/**
 * Where the stacks of ten stand in the chest, in the order they are put there: x, y, z by threes, about the
 * middle of the chest's floor (y above it). A layer spreads out from the middle, and the next is begun on it
 * before its corners are full, so that what is in the chest is always a little heaped - and at a thousand
 * coins it is two layers from wall to wall, just under the brim, and four stacks more that stand over it in
 * the middle. (As `chest_slots` in art/blender/stores.py.)
 */
export function chestSlots(): Float32Array {
  const slots: [number, number, number, number][] = [];
  for (let level = 0; level < 3; level++) {
    for (let row = 0; row < PILE.rows; row++) {
      for (let col = 0; col < PILE.cols; col++) {
        const x = (col - (PILE.cols - 1) / 2) * PILE.dx, z = (row - (PILE.rows - 1) / 2) * PILE.dz;
        const far = Math.sqrt((x / 0.75) * (x / 0.75) + (z / 0.25) * (z / 0.25));
        slots.push([level + far * 0.9, x, level * PILE.up, z]);
      }
    }
  }
  slots.sort((a, b) => a[0] - b[0]);
  const n = CHEST_SHOWS / 10;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set(slots[i].slice(1), i * 3);
  return out;
}

/** The colours cut stones come in. */
export const GEM_TINT = [0xff4a55, 0x3fd28a, 0x4d8dff, 0xc77dff, 0xfff1c9];

export function hoardLib(): HoardLib {
  // Each as it was made in Blender (`art/blender/stores.py`), or as it is built here when it was not.
  const coins: Geo[] = COIN_STEPS.map((n) => made('stores', `coins${n}`, () => n <= 10 ? few(n) : n <= 100 ? tens(n) : heap(n)));

  // The sea: a low swell that runs out past the edges of its place, so that place joins place.
  const sea = made('stores', 'sea', () => model(mound(0.8, 0.2, 30, 3, 11, 6, 1.25), { dist: 0.14, strength: 0.35, ground: 0 }));
  // A course of the pile: gold, and coin laid on the steep side of it.
  const bank = made('stores', 'bank', () => {
    const parts: Geo[] = [lathe([[0.78, 0], [0.745, 0.07], [0.66, 0.2], [0.53, 0.34]], 13, deep, 'none')];
    for (let k = 0; k < 40; k++) {
      const t = (k % 4) * 0.08 + 0.04 + r(k, 12) * 0.03, a = k * 2.399963, out = 0.79 - t * 0.72;
      parts.push(at(coin(k, 6).scale(1.2, 1, 1.2).rotateZ(-1).rotateY(-a), Math.cos(a) * out, t, Math.sin(a) * out));
    }
    return model(parts, false);
  });
  const crest = made('stores', 'crest', () => model(mound(0.74, 0.13, 40, 11, 11, 6, 1.2), { dist: 0.14, strength: 0.35, ground: 0 }));

  const gold: Skin = { c: 0xf4bd3a, metal: 0.95, rough: 0.24, glow: 0.22 };
  const goldD: Skin = { c: 0xb8801a, metal: 0.9, rough: 0.38, glow: 0.1 };
  const steel: Skin = { c: 0xcfd6dd, metal: 0.95, rough: 0.2, glow: 0.05 };
  const wood: Skin = { c: 0x8a5a30, vary: 0.14 };
  const iron: Skin = { c: 0xc79a34, metal: 0.9, rough: 0.35, glow: 0.08 };
  const stone: Skin = { c: 0xffffff, metal: 0.4, rough: 0.08, glow: 0.75 };

  // A cup of gold: foot, stem with a knop, and a bowl - with a ring of small stones under its lip.
  const goblet = model([
    lathe([[0.075, 0], [0.07, 0.012], [0.03, 0.03], [0.018, 0.06], [0.03, 0.085], [0.018, 0.11], [0.02, 0.13], [0.06, 0.16], [0.082, 0.22], [0.086, 0.27]], 9, gold, 'bottom'),
    at(cyl(0.078, 0.07, 0.006, 9, goldD), 0, 0.262, 0),
    at(torus(0.085, 0.008, 9, 4, goldD).rotateX(Math.PI / 2), 0, 0.235, 0),
    ...[0, 1, 2, 3].map((k) => at(ico(0.014, 0, { c: k % 2 ? 0xff4a55 : 0x4d8dff, glow: 0.7, metal: 0.4, rough: 0.1 }), Math.cos(k * 1.571) * 0.087, 0.235, Math.sin(k * 1.571) * 0.087)),
  ], { dist: 0.06, strength: 0.4 });

  // A crown: a band, eight points on it - four tall, four short - and a stone under each tall one.
  const crownParts: Geo[] = [lathe([[0.1, 0], [0.104, 0.02], [0.1, 0.06]], 12, gold, 'none'), lathe([[0.092, 0.06], [0.092, 0]], 12, goldD, 'none')];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, tall = k % 2 === 0;
    crownParts.push(at(cone(tall ? 0.024 : 0.018, tall ? 0.075 : 0.04, 4, gold).rotateY(a), Math.cos(a) * 0.098, 0.06 + (tall ? 0.0375 : 0.02), Math.sin(a) * 0.098));
    if (tall) {
      crownParts.push(at(ball(0.012, gold), Math.cos(a) * 0.098, 0.14, Math.sin(a) * 0.098));
      crownParts.push(at(ico(0.016, 0, { c: k % 4 === 0 ? 0xff4a55 : 0x3fd28a, glow: 0.7, metal: 0.4, rough: 0.1 }), Math.cos(a) * 0.106, 0.032, Math.sin(a) * 0.106));
    }
  }
  const crown = made('stores', 'crown', () => model(crownParts, { dist: 0.05, strength: 0.4 }));

  // A cut stone: two pyramids base to base, the upper one cut off flat.
  const gem = model([
    at(cyl(0.035, 0.06, 0.03, 6, stone), 0, 0.055, 0),
    at(cone(0.06, 0.05, 6, stone).rotateX(Math.PI), 0, 0.015, 0),
  ], false);

  // A bar of gold as it comes from the mould: wider at the foot.
  const bar = model([
    at(box(0.3, 0.035, 0.12, goldD, 0.006), 0, 0.0175, 0),
    at(box(0.27, 0.04, 0.09, gold, 0.008), 0, 0.055, 0),
  ], { dist: 0.05, strength: 0.4 });

  // A chest, its lid thrown back, heaped over the brim.
  const chest = model([
    at(box(0.62, 0.3, 0.4, wood, 0.012), 0, 0.15, 0),
    at(box(0.64, 0.04, 0.42, iron), 0, 0.02, 0),
    at(box(0.64, 0.035, 0.42, iron), 0, 0.29, 0),
    ...[-0.24, 0.24].map((x) => at(box(0.05, 0.3, 0.425, iron), x, 0.15, 0)),
    at(box(0.07, 0.09, 0.02, goldD), 0, 0.2, 0.21),
    // The lid, back on its hinges: a half barrel, hooped.
    at(cyl(0.2, 0.2, 0.62, 10, wood).rotateZ(Math.PI / 2), 0, 0.38, -0.33),
    ...[-0.24, 0.24].map((x) => at(cyl(0.206, 0.206, 0.05, 10, iron).rotateZ(Math.PI / 2), x, 0.38, -0.33)),
    // What is in it: coin over the brim, a cup and a string of stones.
    ...mound(0.2, 0.11, 12, 5, 8, 6).map((g) => at(g.scale(1.35, 1, 0.85), 0, 0.3, 0)),
    at(ico(0.03, 0, { c: 0xff4a55, glow: 0.8, metal: 0.4, rough: 0.1 }), 0.14, 0.37, 0.06),
    at(ico(0.026, 0, { c: 0x4d8dff, glow: 0.8, metal: 0.4, rough: 0.1 }), -0.1, 0.38, -0.02),
    at(ico(0.024, 0, { c: 0x3fd28a, glow: 0.8, metal: 0.4, rough: 0.1 }), 0.02, 0.4, 0.08),
  ], { dist: 0.12, strength: 0.5 });

  // A sword, point down in the gold: blade, a fuller down it, cross, grip and a pommel with a stone.
  const sword = model([
    at(box(0.06, 0.78, 0.014, steel, 0.004), 0, 0.39, 0),
    at(box(0.018, 0.6, 0.018, { c: 0x9aa3ad, metal: 0.9, rough: 0.3 }), 0, 0.46, 0),
    at(box(0.3, 0.04, 0.04, gold, 0.008), 0, 0.8, 0),
    ...[-0.15, 0.15].map((x) => at(ball(0.026, gold), x, 0.8, 0)),
    at(cyl(0.02, 0.022, 0.17, 7, { c: 0x4a2c1c, vary: 0.1 }), 0, 0.905, 0),
    at(ball(0.036, gold), 0, 1.01, 0),
    at(ico(0.02, 0, { c: 0xff4a55, glow: 0.8, metal: 0.4, rough: 0.1 }), 0, 1.01, 0.026),
  ], { dist: 0.05, strength: 0.4 });

  // A dish of gold: shallow, with a rolled rim and a boss in the middle of it. It lies in the coin, tipped up.
  const dish = model([
    lathe([[0.05, 0], [0.13, 0.012], [0.2, 0.04], [0.215, 0.05]], 12, gold, 'bottom'),
    at(torus(0.215, 0.011, 12, 4, goldD).rotateX(Math.PI / 2), 0, 0.05, 0),
    at(ball(0.035, goldD, 8, 5).scale(1, 0.5, 1), 0, 0.012, 0),
  ], { dist: 0.05, strength: 0.35 });

  // A point of light: two thin blades crossed, bright.
  const spark: Skin = { c: 0xfff3c4, glow: 1, metal: 0, rough: 1 };
  const glint = model([box(0.11, 0.012, 0.012, spark), box(0.012, 0.11, 0.012, spark), box(0.012, 0.012, 0.11, spark)], false);

  return {
    coins,
    sea,
    bank,
    crest,
    goblet: made('stores', 'goblet', goblet),
    crown,
    gem: made('stores', 'gem', gem),
    bar: made('stores', 'goldbar', bar),
    chest: made('stores', 'chest', chest),
    sword: made('stores', 'sword', sword),
    dish: made('stores', 'dish', dish),
    glint: made('stores', 'glint', glint),
    // (Plainly, where it was not made in Blender: a box of planks in iron, and stacks of coin.)
    treasury: made('stores', 'treasury', () => model([
      at(box(1.72, 0.5, 0.7, wood, 0.012), 0, 0.31, TREASURY.z),
      at(box(1.75, 0.07, 0.73, iron, 0.01), 0, 0.075, TREASURY.z),
      ...[-0.62, -0.22, 0.22, 0.62].map((x) => at(box(0.085, 0.5, 0.72, iron), x, 0.31, TREASURY.z)),
      at(box(1.72, 0.045, 0.66, wood, 0.01), 0, 0.9, TREASURY.z - 0.36),
    ], { dist: 0.14, strength: 0.5, ground: 0 })),
    piles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => made('stores', `pile${n}`, () => model(stack(n, n * 3 + 1, 0), { dist: 0.05, strength: 0.4 }))),
  };
}
