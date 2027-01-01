// What a market is built up into: a hall of timber, and then one of stone. Both stand in parts - posts, trusses, rafters,
// cloth, walls, shingles, flags - each of which is modelled once and set up as often as it is wanted; where
// each goes is told here (`hallPlaces`), about the middle of the market at the level of its floor, with the way in at +z.
// The parts are made in Blender (`art/blender/market.py`); what is built here stands in for any that has not come.
// Which cells of the market they take up is another matter: see sim/hall.ts.
import { ball, box, cyl, model, type Geo, type Skin } from './kit';
import { made } from './models';

/** From post to post; from the middle out to the walls; and out to the two great posts. */
const BAY = 4.86, SIDE = 9.72, ARCADE = 4;
/** Half a turn of a right angle, and the middles of the four bays. */
const W90 = Math.PI / 2;
const Z = [-7.29, -2.43, 2.43, 7.29];
const LINES = [-SIDE, -BAY, 0, BAY, SIDE];
/** How high the underside of the roof is, so far from the middle. */
const slope = (x: number): number => 4.7 - (Math.abs(x) / 9.86) * 1.3;
const PITCH = Math.atan2(1.3, 9.86);

const oak: Skin = { c: 0x7a5638, vary: 0.1 };
const oakD: Skin = { c: 0x553a24, vary: 0.1 };
const pale: Skin = { c: 0xa9a49a, vary: 0.05 };
const grey: Skin = { c: 0x6d6a66, vary: 0.06 };
const brass: Skin = { c: 0xb98a30, metal: 0.8, rough: 0.4 };
const iron: Skin = { c: 0x2a2c30, metal: 0.7, rough: 0.5 };
const cream: Skin = { c: 0xe4dcc6, vary: 0.03 };
const white: Skin = { c: 0xffffff, vary: 0.03 };
const red: Skin = { c: 0x6e1c17, vary: 0.04 };
const green: Skin = { c: 0x1f4a3a, vary: 0.04 };
const flame: Skin = { c: 0xffc46a, glow: 2, vary: 0 };
const shingle: Skin = { c: 0x6a5140, vary: 0.16 };

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);
/** A sheet on the slope of the roof on the +x side, from one place to another out from the middle. */
const sheet = (x0: number, x1: number, d: number, up: number, thick: number, s: Skin): Geo =>
  at(box((x1 - x0) / Math.cos(PITCH), thick, d, s).rotateZ(-PITCH), (x0 + x1) / 2, slope((x0 + x1) / 2) + up, 0);
/** The same in stripes along it: every other one, from the first or from the second. */
const stripes = (x0: number, x1: number, first: number, s: Skin): Geo =>
  model(Array.from({ length: 4 }, (_, i) => at(sheet(x0, x1, BAY / 8, 0.05, 0.03, s), 0, 0, -BAY / 2 + ((i * 2 + first + 0.5) * BAY) / 8)), false);
const hung = (first: number, s: Skin): Geo => model(Array.from({ length: 4 }, (_, i) => at(box(BAY / 8, 2.2, 0.04, s), -BAY / 2 + ((i * 2 + first + 0.5) * BAY) / 8, 2.1, 0.06)), false);

const STAND_INS = {
  post: () => model([at(box(0.3, 3.4, 0.3, oak), 0, 1.7, 0), at(box(0.46, 0.14, 0.46, grey), 0, 0.07, 0)]),
  great: () => model([at(box(0.5, 4, 0.5, oakD), 0, 2, 0), at(box(0.84, 0.3, 0.84, grey), 0, 0.15, 0)]),
  truss: () => model([at(box(SIDE, 0.24, 0.2, oakD), SIDE / 2, 3.3, 0), sheet(0, 9.86, 0.2, -0.12, 0.2, oakD)]),
  trussMid: () => model([at(box(SIDE, 0.24, 0.2, oakD), SIDE / 2, 3.3, 0), sheet(0, 9.86, 0.2, -0.12, 0.2, oakD)]),
  frameIn: () => model([-1.62, 0, 1.62].map((z) => at(sheet(0, 5, 0.1, -0.05, 0.12, oak), 0, 0, z))),
  frameOut: () => model([-1.62, 0, 1.62].map((z) => at(sheet(5, 9.86, 0.1, -0.05, 0.12, oak), 0, 0, z))),
  clothInCream: () => stripes(0, 5, 0, cream),
  clothInDye: () => stripes(0, 5, 1, white),
  clothOutCream: () => stripes(5, 9.86, 0, cream),
  clothOutDye: () => stripes(5, 9.86, 1, white),
  drapeCream: () => hung(0, cream),
  drapeDye: () => hung(1, white),
  awningCream: () => model([-0.9, -0.3, 0.3, 0.9].map((x) => at(box(0.3, 0.04, 1.3, cream).rotateX(0.2), x, 2.05, 0))),
  awningDye: () => model([-0.6, 0, 0.6, 1.2].map((x) => at(box(0.3, 0.04, 1.3, white).rotateX(0.2), x, 2.05, 0))),
  banner: () => model([at(box(2.6, 1.4, 0.05, red), 0, 2.5, 0), at(box(0.06, 0.8, 0.03, brass), 0, 2.5, 0.04), at(box(0.8, 0.06, 0.03, brass), 0, 2.8, 0.04)]),
  sign: () => model([at(cyl(0.42, 0.42, 0.08, 16, oak).rotateX(W90), 0, 0, 0), at(box(0.5, 0.05, 0.03, brass), 0, 0.1, 0.05)]),
  lamp: () => model([at(box(0.2, 0.28, 0.2, flame), 0, -0.4, 0), at(box(0.28, 0.04, 0.28, iron), 0, -0.24, 0), at(box(0.03, 0.24, 0.03, iron), 0, -0.1, 0)]),
  desk: () => model([at(box(1.9, 0.08, 0.8, oak), 0, 0.72, 0), at(box(1.7, 0.66, 0.6, oakD), 0, 0.34, 0), at(box(0.5, 0.05, 0.3, cream), 0, 0.78, 0)]),
  medal: () => model([at(box(2.9, 0.02, 2.9, pale), 1.5, 0.01, 1.5), at(box(0.3, 0.02, 2.4, red), 0.2, 0.02, 1.3)]),
  pier: () => model([at(box(0.7, 3.2, 0.5, pale), 0, 1.6, 0), at(box(0.9, 0.3, 0.6, grey), 0, 3.3, 0)]),
  pillar: () => model([at(cyl(0.58, 0.62, 2.8, 8, pale), 0, 1.6, 0), at(box(1.5, 0.3, 1.5, grey), 0, 0.15, 0), at(box(1.4, 0.8, 1.4, pale), 0, 3.4, 0)]),
  wall0: () => model([at(box(BAY, 2.5, 0.1, oak), 0, 2.2, 0)]),
  wall1: () => model([at(box(BAY, 2.5, 0.1, oak), 0, 2.2, 0), at(box(4, 0.06, 0.3, oakD), 0, 1.9, 0.2), at(box(4, 0.06, 0.3, oakD), 0, 2.5, 0.2)]),
  gable: () => model([at(box(SIDE, 0.7, 0.1, oak), SIDE / 2, 3.7, 0)]),
  gableL: () => model([at(box(SIDE, 0.7, 0.1, oak), -SIDE / 2, 3.7, 0)]),
  roofIn: () => sheet(0, 5, BAY, 0.1, 0.1, shingle),
  roofOut: () => sheet(5, 10.1, BAY, 0.1, 0.1, shingle),
  wheel: () => model([at(cyl(0.7, 0.7, 0.06, 16, oakD), 0, -1.3, 0), ...[0, 1, 2, 3, 4, 5].map((i) => at(box(0.06, 0.16, 0.06, flame), Math.cos(i) * 0.62, -1.18, Math.sin(i) * 0.62)), at(box(0.03, 1.3, 0.03, iron), 0, -0.65, 0)]),
  stand: () => model([at(box(2.4, 0.08, 0.8, oak), 0, 0.72, 0), at(box(2.3, 0.66, 0.6, oakD), 0, 0.34, 0), ...[-1.15, 1.15].flatMap((x) => [-0.5, 0.5].map((z) => at(box(0.1, 2, 0.1, oakD), x, 1, z)))]),
  board: () => model([box(1, 0.3, 0.05, oak)]),
  wares0: () => model([at(box(0.5, 0.3, 0.4, grey), -0.6, 0.9, 0), at(ball(0.25, oakD), 0.6, 0.95, 0)]),
  wares1: () => model([at(box(0.5, 0.3, 0.4, iron), -0.6, 0.9, 0), at(ball(0.25, oakD), 0.6, 0.95, 0)]),
  wares2: () => model([at(box(0.5, 0.3, 0.4, oak), -0.6, 0.9, 0), at(ball(0.25, oakD), 0.6, 0.95, 0)]),
  wares3: () => model([at(box(0.5, 0.3, 0.4, brass), -0.6, 0.9, 0), at(ball(0.25, oakD), 0.6, 0.95, 0)]),
  flag0: () => model([at(box(0.98, 0.02, 0.98, pale), 0, 0.01, 0)]),
  flag1: () => model([at(box(0.98, 0.02, 0.48, pale), 0, 0.01, -0.25), at(box(0.98, 0.02, 0.48, pale), 0, 0.01, 0.25)]),
  flag2: () => model([at(box(0.98, 0.02, 0.98, pale), 0, 0.01, 0)]),
  flag3: () => model([at(box(0.48, 0.02, 0.98, pale), -0.25, 0.01, 0), at(box(0.48, 0.02, 0.98, pale), 0.25, 0.01, 0)]),
  cap: () => model([at(cyl(0.3, 0.24, 0.14, 12, green), 0, 0.26, 0), at(cyl(0.22, 0.22, 0.06, 12, brass), 0, 0.15, 0)]),
  mantle: () => model([at(cyl(0.3, 0.46, 0.28, 12, green), 0, 0.8, 0), at(cyl(0.47, 0.47, 0.05, 12, cream), 0, 0.67, 0)]),
} as const;

export type HallPart = keyof typeof STAND_INS;
export const HALL_PARTS = Object.keys(STAND_INS) as HallPart[];

const parts = new Map<HallPart, Geo>();

export function hallPart(name: HallPart): Geo {
  let g = parts.get(name);
  if (!g) parts.set(name, (g = made('market', name, STAND_INS[name])));
  return g;
}

/** The colours cloth is dyed in: red, green, blue and ochre. */
export const DYES = [0xc5655e, 0x5e8e73, 0x6176a6, 0xcfad59] as const;

export interface HallPlace {
  part: HallPart;
  x: number;
  y: number;
  z: number;
  /** How it is turned about its own middle, and how far it is stretched across. */
  turn: number;
  sx: number;
  /** Its colour, over what it is modelled in. */
  dye: number;
  /** While the hall is being built: the part of the work that is done when it goes up; and, of the hall that is there already, when it comes down. */
  from: number;
  till: number;
}

/** In what order a hall goes up: what part of the work each kind of thing takes. What is not named goes up last of all. */
const RISE: Record<number, [RegExp, number, number][]> = {
  2: [[/^post$/, 0.02, 0.14], [/^great$/, 0.1, 0.16], [/^truss/, 0.16, 0.5], [/^frame/, 0.5, 0.72], [/^cloth/, 0.72, 0.88], [/^drape/, 0.84, 0.98]],
  3: [[/^(flag|medal)/, 0.01, 0.4], [/^pillar$/, 0.38, 0.44], [/^pier$/, 0.4, 0.48], [/^wall/, 0.46, 0.68], [/^roof/, 0.68, 0.96], [/^gable/, 0.9, 0.98]],
};
/** What of the hall of timber comes down as the hall of stone goes up, and when. */
const FALL: [RegExp, number, number][] = [[/^great$/, 0.38, 0.44], [/^post$/, 0.4, 0.48], [/^drape/, 0.44, 0.64], [/^cloth/, 0.66, 0.9]];

const made_ = new Map<number, HallPlace[]>();

/** Everything a hall of a level is of, and where each piece of it goes. */
export function hallPlaces(level: number): HallPlace[] {
  const kept = made_.get(level);
  if (kept) return kept;
  const out: HallPlace[] = [];
  const put = (part: HallPart, x = 0, y = 0, z = 0, turn = 0, sx = 1, dye = 0xffffff): void => void out.push({ part, x, y, z, turn, sx, dye, from: 1, till: 1 });
  const timber = level === 2, up: HallPart = timber ? 'post' : 'pier';
  for (const s of [-1, 1]) {
    for (const z of LINES) put(up, s * SIDE, 0, z, -s * W90);
    put(up, s * BAY, 0, -SIDE);
    for (const x of [6.1, 2.3]) put(up, s * x, 0, SIDE, Math.PI);
    put(timber ? 'great' : 'pillar', s * ARCADE, 0, 0);
    const turn = s > 0 ? 0 : Math.PI;
    for (const z of LINES) put(z === 0 ? 'trussMid' : 'truss', 0, 0, z, turn);
    for (const z of Z) {
      put('frameIn', 0, 0, z, turn);
      put('frameOut', 0, 0, z, turn);
    }
  }
  put('banner', 0, 0, -SIDE + 0.2);
  put('sign', 0, 3.86, SIDE + 0.17);
  for (const x of [-1, 1]) for (const z of [-1, 1]) put('lamp', x * ARCADE, 3.16, z * BAY);
  if (timber) {
    const cloth = (a: HallPart, b: HallPart, dye: number, x: number, z: number, turn: number, sx = 1): void => {
      put(a, x, 0, z, turn, sx);
      put(b, x, 0, z, turn, sx, DYES[dye]);
    };
    // Cloth over some of the roof: a bay here and a bay there, each of its own colour.
    for (const [side, s, b, d] of [
      ['Out', -1, 0, 0], ['In', -1, 0, 0], ['Out', -1, 2, 1], ['Out', -1, 3, 2], ['In', -1, 2, 1], ['Out', 1, 0, 2], ['Out', 1, 1, 0], ['In', 1, 1, 0], ['Out', 1, 3, 1], ['In', 1, 3, 1], ['In', 1, 0, 2],
    ] as const) cloth(`cloth${side}Cream`, `cloth${side}Dye`, d, 0, Z[b], s > 0 ? 0 : Math.PI);
    for (const [s, b, d] of [[-1, 0, 2], [-1, 1, 0], [-1, 3, 1], [1, 0, 1], [1, 2, 2], [1, 3, 0]]) cloth('drapeCream', 'drapeDye', d, s * (SIDE - 0.1), Z[b], -s * W90);
    for (const [x, d] of [[-7.29, 1], [7.29, 0], [-3.1, 2], [3.1, 2]]) cloth('drapeCream', 'drapeDye', d, x, -SIDE + 0.1, 0, Math.abs(x) > 5 ? 1 : 0.62);
    for (const s of [-1, 1]) cloth('drapeCream', 'drapeDye', s > 0 ? 0 : 2, s * 7.9, SIDE - 0.1, Math.PI, 0.72);
  } else {
    for (const s of [-1, 1]) {
      Z.forEach((z, i) => {
        put((s > 0 ? i : i + 1) % 2 ? 'wall1' : 'wall0', s * SIDE, 0, z, -s * W90);
        put('roofIn', 0, 0, z, s > 0 ? 0 : Math.PI);
        put('roofOut', 0, 0, z, s > 0 ? 0 : Math.PI);
      });
      put('wall1', s * 7.29, 0, -SIDE);
      put('wall0', s * 2.35, 0, -SIDE, 0, 1.03);
      put('wall0', s * 7.92, 0, SIDE, Math.PI, 0.745);
      put('wall1', s * 4.2, 0, SIDE, Math.PI, 0.78);
    }
    for (const [z, t] of [[-SIDE, 0], [SIDE, Math.PI]]) {
      put('gable', 0, 0, z, t);
      put('gableL', 0, 0, z, t);
    }
    for (const z of [-Z[2], Z[2]]) put('wheel', 0, 4.35, z);
    for (let q = 0; q < 4; q++) put('medal', 0, 0, 0, q * W90);
    // The floor, a flag to a cell. (Under the star as well: that is left out where a pillar of the hold's own stands in the middle.)
    for (let iz = 0; iz < 18; iz++) for (let ix = 0; ix < 18; ix++) {
      const h = (ix * 7919 + iz * 104729 + ix * iz * 31) % 997, edge = ix === 0 || ix === 17 || iz === 0 || iz === 17;
      const tone = Math.round((edge ? 0.61 : Math.min(1, 0.94 + (h % 7) * 0.012)) ** (1 / 2.2) * 255);
      put((['flag0', 'flag1', 'flag2', 'flag3'] as const)[edge ? 0 : h % 4], ix - 8.5, 0, iz - 8.5, ((h >> 2) % 4) * W90, 1, (tone << 16) | (tone << 8) | tone);
    }
  }
  // Each kind goes up from the back of the hall to the way in.
  const spread = (rules: [RegExp, number, number][], set: (p: HallPlace, t: number) => void): void => {
    for (const [like, a, b] of rules) {
      const those = out.filter((p) => like.test(p.part)).sort((p, q) => p.z - q.z || p.x - q.x || p.turn - q.turn);
      // (A cloth is of two parts, one for each of its colours: they go up as one, and come down as one.)
      const where = (p: HallPlace): string => `${p.part.replace(/Cream|Dye/, '')} ${p.x} ${p.z} ${p.turn}`;
      const spots = [...new Set(those.map(where))];
      for (const p of those) set(p, a + ((b - a) * (spots.indexOf(where(p)) + 1)) / spots.length);
    }
  };
  spread(RISE[level] ?? [], (p, t) => (p.from = t));
  if (timber) {
    spread(FALL, (p, t) => (p.till = t));
  } else {
    // (What both halls have is there from the first.)
    for (const p of out) if (/^(truss|frame|banner|sign|lamp)/.test(p.part)) p.from = 0;
  }
  made_.set(level, out);
  return out;
}
