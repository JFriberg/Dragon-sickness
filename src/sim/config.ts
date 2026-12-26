// Sizes and tunables of the simulation. Free of DOM and rendering code, so the game can be played headless
// (see scripts/simtest.ts).
import { R_COAL, R_GOLD, R_IRON, R_LADDER, R_LANTERN, R_STONE, R_TORCH, R_WOOD } from './blocks';

/** A chunk is a cube this many cells a side. */
export const CS = 32;
export const CS_BITS = 5;
export const CS_MASK = CS - 1;
export const CS3 = CS * CS * CS;

/** The world, in cells: 256 by 256, and 1280 from the lava to the sky - the top 240 of them mountain. */
export const WX = 256;
export const WZ = 256;
export const WY = 1280;
export const CX = WX / CS;
export const CZ = WZ / CS;
export const CY = WY / CS;
export const CHUNKS = CX * CY * CZ;

/** The plain lies at this level: the cell at GROUND is open air, the one below it is turf. */
export const GROUND = 1040;
/** Everything below this is lava. A thousand levels and more under the gate. */
export const MAGMA_TOP = 8;
/** The main gate: the middle of its sill. It faces +z, towards the plain. */
export const GATE_X = 128;
export const GATE_Z = 146;
/** Where the road passes before the gate, running from west to east: the middle of it. */
export const ROAD_Z = GATE_Z + 9;

/** Simulation steps a second. */
export const TICK_HZ = 30;
export const TICK = 1 / TICK_HZ;

export const cellKey = (x: number, y: number, z: number): number => x + (z << 8) + y * 65536;
export const keyX = (k: number): number => k & 255;
export const keyZ = (k: number): number => (k >> 8) & 255;
export const keyY = (k: number): number => Math.floor(k / 65536);

/** Depth as the game speaks of it: levels below the sill of the gate. */
export const depthOf = (y: number): number => GROUND - y;

// ---- cave-ins --------------------------------------------------------------------------------------

export const SUPPORT = {
  /** Rock holds this far out sideways from a wall or a column that stands on something. */
  span: 4,
  /** A built pillar under the roof carries this much further, and a great pillar this much. */
  pillar: 2,
  bigPillar: 4,
  /** Seconds between rock losing its hold and coming down: the first of it, and the spread. */
  delay: 0.7,
  jitter: 0.9,
  /** Falling rock, cells a second squared, and the most there is in the air at once (the rest lands at once). */
  gravity: 26,
  maxFalling: 160,
};

// ---- dwarfs ----------------------------------------------------------------------------------------

export const DWARF = {
  start: 5,
  max: 30,
  /** Seconds between two knocks at the gate. */
  knockEvery: 600,
  /** How long one waits at the gate for an answer. */
  knockWait: 150,
  /** Cells a second. */
  walk: 3.1,
  loaded: 2.5,
  /** Seconds for a step up or down, a rung of a ladder, and to make a ladder fast to the wall. */
  step: 0.42,
  stairs: 0.34,
  rung: 0.36,
  rig: 0.8,
  /** How much one carries before going to a stockpile, and how many ladders at once. */
  pack: 8,
  ladders: 2,
  /**
   * Reach of a pick: one cell away from the dwarf, every way. A dwarf is two cells tall, so that is one
   * cell sideways (and cornerwise), from one below its feet to one above its head.
   */
  reachUp: 2,
  reachDown: -1,
  /** One who stands on another's shoulders reaches this much higher; and how long one waits to be lifted. */
  lift: 1,
  liftWait: 30,
  /** How near the king has to come to be greeted, and how long before the same dwarf greets him again. */
  hailNear: 3.4,
  hailEvery: 80,
  /**
   * Two do not stand in one place. One whose way is barred by another who is going somewhere waits this
   * long for it to move on; one who has to squeeze past takes this many times as long over the step, and
   * keeps this far to its own right while it does.
   */
  yield: 0.7,
  squeeze: 1.5,
  aside: 0.26,
};

/** Path costs, in cells of level walking. */
export const COST = {
  diag: 1.42,
  up: 1.7,
  down: 1.4,
  stairs: 1.15,
  rung: 2.2,
  newRung: 7,
  /** Going through a place where somebody stands: a way round that is this much longer is taken instead. */
  crowd: 5,
};

// ---- stores and works --------------------------------------------------------------------------------

/** How much of one thing lies on one cell of a stockpile. */
export const PILE = 60;
/**
 * What the dwarfs come with: set down beside the road where they stand, since there is no stockpile yet.
 * Stone they cut themselves.
 */
export const START_KIT: readonly [number, number][] = [
  [R_COAL, 16],
  [R_IRON, 6],
  [R_WOOD, 8],
  [R_TORCH, 4],
  [R_LADDER, 2],
];

/** Felling a tree: how long it takes one dwarf, and the wood it gives. */
export const TREE_CFG = {
  time: 60,
  wood: 10,
};

export const FURNACE_CFG = {
  /** Ore and coal the furnace holds, and bars that lie on its plate before it stops. */
  hopper: 10,
  plate: 20,
  /** Seconds a bar: one ore and one coal make one. */
  smelt: 30,
  /** It is fed when either falls to this; and how much of each is brought at a time. */
  feedAt: 4,
  bring: 4,
};

/** What is made at the workbench: what of, how long one takes, and how many are made at a time. */
export interface Recipe {
  /** The thing made. */
  out: number;
  name: string;
  cost: readonly (readonly [number, number])[];
  work: number;
  batch: number;
}
export const RECIPES: readonly Recipe[] = [
  { out: R_TORCH, name: 'Torch', cost: [[R_IRON, 1]], work: 2.2, batch: 4 },
  { out: R_LANTERN, name: 'Lantern', cost: [[R_IRON, 2]], work: 3.2, batch: 2 },
  { out: R_LADDER, name: 'Ladder', cost: [[R_WOOD, 2]], work: 2.6, batch: 2 },
];

export const MARKET = {
  /** A trader comes up the road this often, while there is a place free. */
  every: 60,
  /** And stays this long. */
  stay: 300,
  /** Places for a table within the wall. */
  spots: 6,
  /** How wide the way in is. */
  gap: 4,
  /** Cells a second, behind a barrow. */
  walk: 2.5,
  /** The valley folk are tall: the way to the market has to be this many cells high. */
  head: 3,
};

/** What the traders give and take: so many of one thing for so many of another. */
export interface Trade {
  give: number;
  n: number;
  get: number;
  m: number;
}
export const TRADES: readonly Trade[] = [
  { give: R_STONE, n: 100, get: R_GOLD, m: 1 },
  { give: R_COAL, n: 100, get: R_GOLD, m: 1 },
  { give: R_IRON, n: 10, get: R_GOLD, m: 1 },
  { give: R_GOLD, n: 1, get: R_WOOD, m: 20 },
];

export const LIGHT_CFG = {
  /** Seconds one coal burns in a torch and in a lantern, and how many each holds. */
  torchBurn: 480,
  lanternBurn: 960,
  holds: 3,
  /** Someone is sent to feed it when it is on its last piece and this much of that is left to burn. */
  feedWhen: 0.25,
};

// ---- pieces ------------------------------------------------------------------------------------------

export type PieceId = 'block' | 'pillar' | 'bigpillar' | 'stairs' | 'torch' | 'lantern' | 'ladder';

export interface PieceDef {
  id: PieceId;
  name: string;
  /** [resource, amount] pairs. */
  cost: readonly (readonly [number, number])[];
  /** Seconds to set, once the makings are there. */
  work: number;
  blurb: string;
}

export const PIECES: Record<PieceId, PieceDef> = {
  block: { id: 'block', name: 'Stone block', cost: [[R_STONE, 1]], work: 1.0, blurb: 'Dressed stone. Walls, floors, and something to stand on.' },
  pillar: { id: 'pillar', name: 'Pillar', cost: [[R_STONE, 2]], work: 1.4, blurb: 'Holds the roof six cells out, where bare rock holds four.' },
  bigpillar: { id: 'bigpillar', name: 'Great pillar', cost: [[R_STONE, 2]], work: 1.6, blurb: 'Two cells by two, two stone a quarter. Holds the roof eight cells out.' },
  stairs: { id: 'stairs', name: 'Stairs', cost: [[R_STONE, 1]], work: 1.2, blurb: 'A flight up one level. Quicker than scrambling.' },
  torch: { id: 'torch', name: 'Torch', cost: [[R_TORCH, 1], [R_COAL, 1]], work: 0.8, blurb: 'A bracket of iron on a wall or the floor. Burns coal.' },
  lantern: { id: 'lantern', name: 'Lantern', cost: [[R_LANTERN, 1], [R_COAL, 1]], work: 1.0, blurb: 'Brighter and thriftier than a torch. Hangs from a roof too.' },
  ladder: { id: 'ladder', name: 'Ladder', cost: [[R_LADDER, 1]], work: 0.8, blurb: 'Made fast to a wall. Each one takes a dwarf a cell higher.' },
};

// ---- works ---------------------------------------------------------------------------------------------
// Things bigger than a cell: so wide across the front, so deep, so high.

export type StructKind = 'yard' | 'bench' | 'furnace' | 'market';

export interface StructDef {
  kind: StructKind;
  name: string;
  w: number;
  d: number;
  h: number;
  cost: readonly (readonly [number, number])[];
  work: number;
  blurb: string;
}

export const STRUCTS: Record<StructKind, StructDef> = {
  yard: { kind: 'yard', name: 'Stockpile', w: 4, d: 4, h: 2, cost: [[R_STONE, 4]], work: 3, blurb: 'A stone fence, four cells by four, under the mountain. What lies about is carried here.' },
  bench: { kind: 'bench', name: 'Workbench', w: 2, d: 1, h: 2, cost: [[R_STONE, 6]], work: 4, blurb: 'Torches, lanterns and ladders are made here.' },
  furnace: { kind: 'furnace', name: 'Furnace', w: 2, d: 2, h: 4, cost: [[R_STONE, 8]], work: 6, blurb: 'Smelts a bar of iron from one ore and one coal, every half minute.' },
  market: { kind: 'market', name: 'Market', w: 20, d: 20, h: 5, cost: [[R_STONE, 80]], work: 0, blurb: 'A hall under the mountain, twenty by twenty and five high, walled round. Traders come in by the gate and set up their tables.' },
};

/** The most cells one stroke of the marker takes. */
export const MARK_MAX = 24000;
export const MARK_SIDE = 96;
