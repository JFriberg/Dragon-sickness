// Sizes and tunables of the simulation. Free of DOM and rendering code, so the game can be played headless
// (see scripts/simtest.ts).
import { R_COAL, R_IRON, R_STONE } from './blocks';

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
/** The camp fire. */
export const CAMP_X = 128;
export const CAMP_Z = 157;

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
  /** A built pillar under the roof carries this much further. */
  pillar: 2,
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
  /** Seconds for a step up or down, a rung of a ladder, and to rig a new rung. */
  step: 0.42,
  stairs: 0.34,
  rung: 0.36,
  rig: 0.55,
  /** How much one carries before going to a stockpile. */
  pack: 8,
  /** Reach of a pick: one cell sideways, and from one below the feet to this far above them. */
  reachUp: 3,
  reachDown: -1,
  /** The highest a scaffold is raised in open air. */
  scaffoldMax: 40,
};

/** Path costs, in cells of level walking. */
export const COST = {
  diag: 1.42,
  up: 1.7,
  down: 1.4,
  stairs: 1.15,
  rung: 2.2,
  newRung: 7,
};

// ---- stores and works --------------------------------------------------------------------------------

/** How much of one thing lies on one cell of a stockpile. */
export const PILE = 60;
/** What the camp starts with. */
export const START_STORES: readonly [number, number][] = [
  [R_STONE, 24],
  [R_COAL, 16],
  [R_IRON, 6],
];

export const FURNACE_CFG = {
  /** Ore and coal the hopper holds, and bars the plate holds. */
  hopper: 8,
  plate: 20,
  /** Seconds a bar. */
  smelt: 8,
  /** It is fed when either falls to this. */
  feedAt: 3,
};

export const LIGHT_CFG = {
  /** Seconds one coal burns in a torch and in a lantern, and how many each holds. */
  torchBurn: 480,
  lanternBurn: 960,
  holds: 3,
  /** Someone is sent to feed it when it is on its last piece and this much of that is left to burn. */
  feedWhen: 0.25,
};

// ---- pieces ------------------------------------------------------------------------------------------

export type PieceId = 'block' | 'pillar' | 'stairs' | 'furnace' | 'torch' | 'lantern';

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
  stairs: { id: 'stairs', name: 'Stairs', cost: [[R_STONE, 1]], work: 1.2, blurb: 'A flight up one level. Quicker than scrambling.' },
  furnace: { id: 'furnace', name: 'Furnace', cost: [[R_STONE, 8]], work: 4, blurb: 'Smelts a bar of iron from one ore and one coal, by itself.' },
  torch: { id: 'torch', name: 'Torch', cost: [[R_IRON, 1], [R_COAL, 1]], work: 0.8, blurb: 'A bracket of iron on a wall or the floor. Burns coal.' },
  lantern: { id: 'lantern', name: 'Lantern', cost: [[R_IRON, 2], [R_COAL, 1]], work: 1.0, blurb: 'Brighter and thriftier than a torch. Hangs from a roof too.' },
};

/** The most cells one stroke of the marker takes. */
export const MARK_MAX = 24000;
export const MARK_SIDE = 96;
