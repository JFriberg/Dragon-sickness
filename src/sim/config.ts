// Sizes and tunables of the simulation. Free of DOM and rendering code, so the game can be played headless
// (see scripts/simtest.ts).
import { R_ARMOUR, R_COAL, R_GOLD, R_GOLD_ORE, R_IRON, R_LADDER, R_LANTERN, R_MEAD, R_NUGGET, R_ORE, R_ROCK, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD } from './blocks';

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
  max: 50,
  /** How long those who would join wait at the gate for an answer, before they come in without one. */
  knockWait: 60,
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
   * A ladder a dwarf put up for its own work comes down again when it has not been wanted for this long;
   * one that cannot be got at to take down is left this long before it is tried again.
   */
  rungIdle: 20,
  rungLeave: 240,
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
  aside: 0.3,
  /**
   * One who stands in a line behind another waits its turn for as long as the line moves, and this long
   * after it has stopped moving. And the same two do not change places again within `again` seconds:
   * once is passing, twice is dancing.
   */
  patience: 8,
  again: 5,
  /**
   * No more than this many take work whose way lies by one ladder at a time, and no more than `throngWide`
   * by one stair or one way a cell wide: the rest leave it to them, and do not stand in a line before it.
   */
  throng: 5,
  throngWide: 9,
  /**
   * A way round another is taken, when the two meet face to face, if it is no more than this many cells
   * longer; round one that stands still, this many; and not again for this long after one was taken -
   * nor ever one that begins by running into somebody else.
   */
  round: 3,
  roundStill: 6,
  roundEvery: 2,
  /** How long one waits before it slips past the king where there is no way round him; how far aside it keeps, and how far he leans the other way. */
  pardon: 1.2,
  pastKing: 0.36,
  kingLean: 0.2,
};

/**
 * Those who come to join. How many on each day of the first two weeks - ten dwarfs at the end of the first, twenty
 * at the end of the second; from the third week on, `week` in the course of each, on days that fall as they
 * will. They come up the road together when the day is `at` along, and until `until`. Those who are kept away - there
 * is no mead, or no way to the gate - come when they can: it is asked again every `again` seconds.
 */
export const JOIN = { days: [0, 0, 2, 1, 1, 1, 0, 2, 3, 0, 0, 1, 0, 4] as readonly number[], week: 5, at: 0.3, until: 0.62, again: 20 };

/** Path costs, in cells of level walking. */
export const COST = {
  diag: 1.42,
  up: 1.7,
  down: 1.4,
  stairs: 1.15,
  rung: 2.2,
  newRung: 7,
  /** A new rung that leans on nothing - no wall beside it, no pillar - costs this much more: a ladder is put up against what is there. */
  freeRung: 3,
  /** Going through a place where somebody stands: a way round that is this much longer is taken instead. */
  crowd: 5,
  /** Over the gold of the treasury: gone round, where there is any way round. */
  wade: 30,
  /** Onto a lift - the cage may have to be waited for - and a level up or down in it. */
  board: 5,
  ride: 0.6,
  /** To stop at the way on or off a lift, or under its cage, where there is another place to stop: and to walk over it. */
  apart: 14,
  by: 3,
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
/** What a cell of coal or of iron ore gives when it is dug: this many, where a cell of rock gives one. */
export const SEAM_GIVES = 2;

/**
 * The king's own pick. He digs a cell at a time, within twice the reach a dwarf has - `reach` cells from
 * where he stands, from `down` below his feet to `up` above them - and is `slow` times as long about it
 * as a dwarf is; a blow of the pick this often.
 */
export const KING_DIG = { slow: 1.3, blowEvery: 0.48, reach: 2, up: 4, down: -2 };

/**
 * Walking into people. How wide a dwarf, one of the tall folk, and one who robs is taken to be (the king
 * is KING_R wide); how far one who is pushed leans out of his way; how long he pushes before it gets out
 * of the way, and before - if it has nowhere to go - it flattens itself against the wall to let him by,
 * and for how long it does; and how often one says it is sorry.
 */
export const BODY = { dwarf: 0.3, tall: 0.36, raider: 0.52, troll: 0.95, lean: 0.24, room: 0.45, thin: 1.1, thinFor: 1.6, sorryEvery: 5 };

export const TREE_CFG = {
  time: 60,
  wood: 10,
};

export const FURNACE_CFG = {
  /** Coal a furnace holds. */
  hopper: 10,
  /** It is fed when what it burns, or its coal, falls to this; and so much coal is brought at a time. */
  feedAt: 4,
  bring: 4,
};

/** What is made at a bench: what of, how long one takes, how many are made at a time - and at which bench. */
export interface Recipe {
  /** The thing made. */
  out: number;
  name: string;
  cost: readonly (readonly [number, number])[];
  work: number;
  batch: number;
  /** The workbench, or the armourer's. */
  at: 'bench' | 'smithy';
}
export const RECIPES: readonly Recipe[] = [
  { out: R_TORCH, name: 'Torch', cost: [[R_IRON, 1]], work: 2.2, batch: 4, at: 'bench' },
  { out: R_LANTERN, name: 'Lantern', cost: [[R_IRON, 2]], work: 3.2, batch: 2, at: 'bench' },
  { out: R_LADDER, name: 'Ladder', cost: [[R_WOOD, 2]], work: 2.6, batch: 2, at: 'bench' },
  // Arms are long in the making, and are made one at a time: a spear in a minute, a shield in two, a suit of armour in five.
  { out: R_ARMOUR, name: 'Suit of armour', cost: [[R_IRON, 5]], work: 300, batch: 1, at: 'smithy' },
  { out: R_SHIELD, name: 'Great shield', cost: [[R_IRON, 2]], work: 120, batch: 1, at: 'smithy' },
  { out: R_SPEAR, name: 'Spear', cost: [[R_IRON, 1], [R_WOOD, 1]], work: 60, batch: 1, at: 'smithy' },
];

/**
 * Arms. A dwarf goes armed in one of each: a suit of heavy armour, a great shield and a spear. They are
 * kept on weapon racks, in this order; a rack holds so many of each; and taking a set up, or putting it
 * back, takes so long.
 */
export const ARMS = {
  kinds: [R_ARMOUR, R_SHIELD, R_SPEAR] as const,
  rack: 4,
  /** The king's rack holds his own set, and no more. */
  kingRack: 1,
  take: 2.5,
};

/**
 * Those who keep a work: every furnace that is lit has a dwarf of its own, who fetches what it burns,
 * tends it, and carries off what it makes; and a bench has one for as long as there is something to make
 * at it. How long one stays by a work that has run out of things to do before it is let go; how long it
 * tends the fire at a time; how often it is looked at who keeps what; and how long a stroke of the armourer's hammer takes.
 */
export const KEEP = { linger: 12, tend: 2.4, every: 1, stroke: 0.62 };

/**
 * Walking out of doors: straight, at whatever angle. `on`: whether ways are straightened at all. `reach`:
 * how many cells of a way are tried at once for one line - and `road`, for one who keeps to the road.
 * `off`: how far off the middle of a cell a way
 * may run. `apart`: how near the line one walks may come to the line another walks, or the place it stands
 * in. `stand`: how long one is left standing off the middle of a cell before it moves to the middle.
 */
export const STRAIGHT = { on: true, reach: 40, road: 7, off: 0.4, apart: 0.6, stand: 0.6 };

/**
 * What lies open in the mine - coal, iron ore, gold ore, showing in a wall that was dug - is dug by
 * dwarfs with nothing else to do: so many cells of it are taken on at a time, and it is looked for this often.
 */
export const SEAMS = { batch: 6, every: 1.5, far: 60, on: true };

/**
 * What the king bids be dug is taken a layer at a time. Rock that shows from above - a pit, a floor that
 * is lowered - goes a level at a time, the top one first. Rock that shows only from beside - the face of
 * a tunnel, the wall of a hall - goes a cell in at a time, all the height of it, and of that the top
 * `band` + 1 rows first: from ladders, where they stand higher than a dwarf reaches, which come down again
 * when the rows are done. What is built goes up a row at a time from the lowest, and in each row from the
 * inside out: what lies deepest in first, and last what can be set from without - so that nothing is walled
 * in unset. (Under a roof, the top row goes with the one beneath it: nobody can stand in it.)
 * Where nothing of the layer in hand can be got at - nobody saw anyone at it, and nothing has been done
 * at the bidding for `wait` seconds (`fetch`, while somebody is gone for ladders) - the order is let go a
 * step at a time, until the work moves on. What is left standing for a while - a step somebody climbs out
 * by - does not keep the next layer from being begun, if it is no more than `steps` cells of its own.
 */
export const LAYER = { on: true, band: 2, wait: 4, fetch: 30, steps: 3 };

/** The king's band, and those it fights. */
export const WAR = {
  hp: 100,
  /** How many dwarfs the king takes with him when he has said "all of them": more than there will ever be. */
  all: 99,
  /** Armour takes so many parts in a hundred off a blow: one that comes from in front, and one from the side or behind. */
  front: 99,
  side: 50,
  /** In front is within so wide a turn of the way it faces: the cosine of it. */
  frontCos: 0.5,
  /** A thrust of a spear: what it does, how often, and how far it reaches. */
  hit: 100,
  every: 1.1,
  reach: 3,
  /** Those who come to rob: a blow of a cudgel, and how far it reaches. */
  raider: { hp: 100, hit: 10, every: 1 },
  goblin: { hp: 100, hit: 5, every: 0.8 },
  /**
   * A cave troll. Its hide and the stone grown over it keep out `armour` parts in a hundred of every blow. Its club
   * comes down on everybody within `reach` cells of the middle of it, before it or to the side (`arc`: the cosine of how far
   * round), and so heavily that armour and shields keep out only the part `pierce` of what they else do. `smash`: seconds it
   * takes it to break the rock out of its way, one step of it; `rock`: how many cells it will go round sooner than do that, for every cell of rock.
   */
  troll: { hp: 100, armour: 90, hit: 40, every: 2.4, reach: 2.9, arc: 0.3, pierce: 0.5, walk: 2.4, smash: 1.5, rock: 1.5, lie: 20 },
  foeReach: 1.55,
  /**
   * One without arms goes out of the way of them: it does when one of them is nearer than `shy` cells - in
   * sight of it, or so few steps off - and goes until it is `shyTo` cells from all of them, where it waits
   * `shyWait` seconds before it goes back to work.
   */
  shy: 5,
  shySteps: 7,
  shyTo: 9,
  shyWait: 4,
  /** They go for one of the band who is this near, and between them and the gate. */
  see: 7,
  /** Seconds one of the band lies where it was struck down; and one of the others, before it is gone. */
  down: 9,
  lie: 7,
  /** What each of the band gets back each second, when nobody is about to fight. */
  mend: 4,
  /** How many of the places the king stood in last are kept, for those who follow him in a line. */
  trail: 44,
  /** Cells a second the king walks when he is sent somewhere; in armour, so much of that; and with the shields up, at the head of the wall. */
  kingWalk: 3,
  heavy: 0.8,
  wallWalk: 0.7,
  /**
   * The block. How far apart they stand side by side, and how far behind the front rank the rear rank
   * stands. How fast one of them goes to keep its place, marching and with the shields up. How fast the
   * block comes round to face another way, marching and with the shields up (in parts of a turn of one
   * radian a second).
   */
  space: 0.82,
  depth: 0.68,
  /**
   * The other order of the shields: a single line, bent like a bow towards whoever comes - a part of a ring
   * so wide across its middle, about a place so far behind the king. Each stands `bowOut` behind its shield:
   * the shields are spaced to close edge to edge there.
   */
  bow: 9,
  bowOut: 0.37,
  keep: 4.4,
  wallKeep: 1.7,
  turn: 2.6,
  wheel: 0.75,
  /** The king slows for those who are this far out of their places, and stands for those who are this much further. */
  lag: 0.9,
  lagMore: 1.4,
  /**
   * On the way to their places they keep this far from each other, and never step in nearer than `tight`
   * of themselves. Kept from its place this long, one looks for a way round; this long, and the block does not wait for it.
   */
  elbow: 0.6,
  tight: 0.6,
  /** Kept back this long by one of the block who stands in its own place, the two change places. */
  swap: 0.5,
  /** And this far from whoever is not of the block, and from the middle of a barrow: the block does not march or wheel nearer to them, nor does one on the way to its place step nearer. */
  clear: 0.62,
  clearBarrow: 0.5,
  stuck: 1.5,
  lost: 5,
  /** The drill of the spears: seconds each rank takes to thrust, and to draw back. */
  beat: 0.42,
  /** Behind a wall of shields is what lies further round from the way it faces than this: the cosine of it. */
  arc: -0.2,
};
/**
 * The hoard. The treasury chest takes the first of the coins, `cell` to each of its two places; what it has
 * no room for is heaped about it, in one great pile with one slope to it (see `heap.ts`): `cell` coins fill
 * one place as high as `up`, and the pile grows out and up together as far as `wide` cells from the chest, and
 * up to the roof. From `great` coins on, it is a great hoard. A place as high as `wade` or more is not walked
 * over.
 */
export const HOARD = { cell: 500, great: 100000, up: 0.34, wide: 12, wade: 0.3 };
/** The treasury chest the hoard is begun in: two places of it, side by side. There is one. */
export const CHEST = { cells: 2 };
/** The small folk of the woods, who come for the gold when there is more of it than this and the way in stands open. */
export const GOBLIN = {
  n: 10,
  /** Seconds before those who wait look again for a way to the gold, where there was none and no door has moved. */
  look: 4,
  /** The strongest gate they beat down when they find it shut: every gate of wood, the great gate with them. Gates of iron hold. */
  breaks: 3,
  gold: 100,
  /** What each of them carries off, and seconds it takes to stuff its sack. */
  take: 10,
  grab: 2.5,
  /** Seconds they hang about before a way in that is shut. */
  linger: 14,
  /** Seconds between one and the next out of the woods; and before the same band, or another, comes again. */
  gap: 0.9,
  every: 1500,
  first: 90,
  /** They make up their minds at daybreak or at nightfall, and word of it comes at once: so many seconds later they are here. */
  after: 180,
  wood: { dx: 46, dz: 30 },
};
/** The four ways the block can face: into the mountain, east, out from it, west. */
export const FACES: readonly (readonly [number, number])[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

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
  /** How many times as long a step takes on a flight of stairs, and up or down a block, with a barrow to see over it. */
  onStairs: 1.5,
  onStep: 2,
  /** How far before its trader the wheel of a barrow runs. */
  reach: 1.41,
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
  { give: R_STONE, n: 40, get: R_GOLD, m: 1 },
  { give: R_COAL, n: 30, get: R_GOLD, m: 1 },
  { give: R_IRON, n: 10, get: R_GOLD, m: 1 },
  { give: R_GOLD, n: 1, get: R_WOOD, m: 20 },
  { give: R_GOLD, n: 1, get: R_MEAD, m: 2 },
];

/** What each of the TRADES is called, from the dwarfs' side of the table. */
export const TRADE_NAME = ['Buys stone', 'Buys coal', 'Buys iron', 'Sells wood', 'Sells mead'] as const;

/**
 * What a merchant has with it. Every one of them does every one of the TRADES: it has so much gold to buy
 * with, and goods to sell for so much gold - wood and mead, in whatever parts they are asked for. With
 * its gold spent and its goods sold it packs up and goes. The king only says what is to be bought and
 * sold: the dwarfs carry it to the merchant and back. `near`: how near its table one of them stands to
 * do that; `hand`: the seconds it takes.
 */
export const MERCHANT = { buys: 5, sells: 5, near: 2, hand: 1.6 };

/** What a market is built up into, a level at a time: what each costs on top of the one before it, and the seconds a dwarf is at it with each load. */
export interface HallDef {
  level: number;
  name: string;
  cost: readonly (readonly [number, number])[];
  blurb: string;
}
export const HALLS: readonly HallDef[] = [
  { level: 0, name: 'No market', cost: [], blurb: '' },
  { level: 1, name: 'Market', cost: [], blurb: 'A yard within a low wall. Merchants bring their own stalls.' },
  { level: 2, name: 'Timber market hall', cost: [[R_WOOD, 100]], blurb: 'Posts and a roof frame of timber over the whole market, with striped cloth for a roof and for walls. A market manager has his desk in it.' },
  { level: 3, name: 'Stone market hall', cost: [[R_STONE, 200], [R_WOOD, 200]], blurb: 'A floor and pillars of stone, walls of oak and a shingled roof. Six stands stand ready in it, and there is always a merchant on the way to an empty one.' },
];
export const HALL = {
  /** The seconds a dwarf is at it with each load. */
  work: 1.4,
  /** A merchant sets out this often for a stand that is free, in a stone hall; and stays its time, give or take this part of it. */
  every: 5,
  spread: 0.25,
};

/**
 * The market's manager: a dwarf who does nothing else. What is ordered of him he sees to with whichever
 * merchants there are, for as long as it takes, and nobody else carries for him. `pack`: he carries more at a
 * time than another does. `talk`: the seconds it takes him to agree on a trade. `spell`: how long he sits at
 * his book before he looks up. `most`: the most of one thing that can be ordered of him, but for "always".
 */
export const MANAGER = { pack: 20, talk: 1.8, spell: 1.1, most: 9999 };

/**
 * The merchant who travels the road alone, where there is no market yet: one a day. When in the day it
 * comes by (as a part of the day), how long it stops before the gate, and how far along the road from the
 * gate's line.
 */
export const PEDLAR = { at: 0.04, stay: 360, off: 5 };

/**
 * Mead. A keg holds so many cups. Every dwarf draws one by day and one by night, at a time of its own.
 * A hold of `need` dwarfs or more that has none gets no newcomers, and its dwarfs say so - softly.
 * `sip`: the seconds a cup takes. `grumble`: at least so many seconds between two of them saying it.
 * The king takes a cup when he is bidden to, standing within `by` of the cask: it lasts him `king` seconds,
 * unless he walks off from it; and those within `join` of him who have not had theirs come and have it with him.
 */
export const MEAD = { cups: 200, need: 10, sip: 4, grumble: 45, king: 30, by: 2.6, join: 9 };

/** A day and a night, in seconds; how much of it is light; and the hour a new game begins at (0 is sunrise). */
export const DAY = { len: 1500, light: 0.72, start: 0.1 };

/**
 * The king waiting in the mouth of a tunnel of his own: how near to it the camera has to be brought to be
 * him again - at a keystroke, and of itself, when it is zoomed in as near as `zoom` besides.
 */
export const MOUTH = { tab: 11, near: 6, zoom: 6.2 };

export const GATE = {
  /** How near the gate the king has to be to shut it or open it, in cells. */
  reach: 6,
  /** How much faster than its walk a dwarf goes who runs to shut the gate at nightfall. */
  run: 1.5,
  /** How long a dwarf works at a gate that is being built, with each load it brings. */
  work: 2.5,
  /** The least gate the tall folk of the valley can come in by: lower, and they cannot stoop through. */
  tall: 2,
  /** How high above the road the floor of an entrance can lie. */
  rise: 15,
  /** Two entrances are so many cells apart, one beside the other - or so many, one over the other. */
  beside: 5,
  over: 7,
  /** A gate that was beaten down is hung again for this part of the wood it was built of. */
  mend: 0.25,
  /** A gate or a door that has been left alone for this many seconds comes back to itself: so much of its life each second. */
  settle: 8,
  regain: 0.1,
};

/** A gate: how wide and how high the way through it is, and what it costs to build. */
export interface GateDef {
  level: number;
  name: string;
  w: number;
  h: number;
  cost: readonly (readonly [number, number])[];
  /**
   * Its life, shut: what the blows of those who can hurt it at all (see `RAID.breaks` and `GOBLIN.breaks`) take
   * from it, until it gives. To all the others it is as if of rock.
   */
  hp: number;
  blurb: string;
}

/**
 * The gates there are, each built on the one before. The first of them is no gate at all: the hole in the
 * foot of the cliff that the dwarfs found, two cells wide and two high.
 */
export const GATES: readonly GateDef[] = [
  { level: 0, name: 'Cave mouth', w: 2, h: 2, cost: [], hp: 0, blurb: 'A hole in the foot of the cliff. Nothing shuts it.' },
  { level: 1, name: 'Plank door', w: 2, h: 2, cost: [[R_WOOD, 20]], hp: 100, blurb: 'Two cells wide and two high, of wood. It shuts - but the tall folk of the valley cannot stoop through it: no trader comes. Bandits and goblins beat it down.' },
  { level: 2, name: 'Timber gate', w: 2, h: 3, cost: [[R_WOOD, 40]], hp: 700, blurb: 'Two cells wide and three high, of wood: high enough for the folk of the valley and their barrows. It holds against bandits; a band of goblins beats it down.' },
  { level: 3, name: 'Great gate', w: 3, h: 4, cost: [[R_WOOD, 60], [R_IRON, 10]], hp: 3750, blurb: 'Three cells wide and four high, of oak bound with iron, in a frame of carved stone. It holds against bandits; a band of goblins beats it down in a minute.' },
  { level: 4, name: 'Iron gate', w: 3, h: 4, cost: [[R_IRON, 60], [R_WOOD, 20]], hp: 6000, blurb: 'The same way in, with leaves of black iron plate riveted over oak. Nobody beats it down.' },
  { level: 5, name: 'Gate of the king', w: 3, h: 4, cost: [[R_IRON, 80], [R_STONE, 40], [R_GOLD, 200]], hp: 10000, blurb: 'Leaves of iron inlaid with gold, the runes of the hold on them. Nobody beats it down - and it is seen from the far side of the valley.' },
];
/** The first gate that is of iron and not of wood: from it on, no gate is beaten down. */
export const GATE_IRON = 4;

/** Those who come by night to rob the market. */
export const RAID = {
  n: 3,
  /** The strongest gate they beat down when they find it shut: the plank door, and nothing above it. */
  breaks: 1,
  /**
   * Of the nights there is a market to rob: on this part of them they light a fire in the woods at
   * nightfall, and come to the gate, whether it is shut or not; on the rest nobody comes at all.
   */
  door: 0.5,
  /** Where in the woods they come out of: so far to one side of the gate's line, and so far out from it. */
  wood: { dx: 34, dz: 41 },
  /**
   * Before a shut gate they stand a cell out from its leaves, not in the doorway - and are drawn stepping
   * in so far to beat on them.
   */
  lean: 0.34,
  /**
   * Word of them comes at nightfall: so many seconds after it they set out - time enough to arm and to go
   * out to meet them. And seconds between one and the next.
   */
  after: 180,
  gap: 2.5,
  walk: 3,
  /** Seconds they are at a shut gate, beating on it and shouting; and seconds they are at it in a market with nobody in it. */
  linger: 48,
  rob: 18,
  /** A blow at the gate, this often; and one of them shouts something this often. */
  bangEvery: 1.15,
  shoutEvery: 2.6,
  /** Seconds from the cudgel going up to the trader going down; seconds to break up a stall, and a blow at it this often. */
  strike: 0.9,
  smash: 3.6,
  blowEvery: 0.72,
  /** When there is nobody left standing, they are this much longer at what is left. */
  grab: 5,
  /** Seconds a trader who has come round stands and says what it thinks of it, before it goes home. */
  wake: 7,
};

export const LIGHT_CFG = {
  /** Seconds one coal burns in a torch and in a lantern, and how many each holds. */
  torchBurn: 480,
  lanternBurn: 960,
  holds: 3,
  /** A bowl of fire: seconds one coal burns in it, and how many it holds beside the one that burns. */
  bowlBurn: 300,
  bowlHolds: 6,
  /** Someone is sent to feed it when it is on its last piece and this much of that is left to burn. */
  feedWhen: 0.25,
};

// ---- pieces ------------------------------------------------------------------------------------------

export type PieceId = 'block' | 'pillar' | 'bigpillar' | 'stairs' | 'crenel' | 'torch' | 'lantern' | 'ladder';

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
  block: { id: 'block', name: 'Block', cost: [[R_ROCK, 1]], work: 1.0, blurb: 'Walls, floors, and something to stand on.' },
  pillar: { id: 'pillar', name: 'Pillar', cost: [[R_ROCK, 2]], work: 1.4, blurb: 'Holds the roof six cells out, where bare rock holds four. One a click.' },
  bigpillar: { id: 'bigpillar', name: 'Great pillar', cost: [[R_ROCK, 2]], work: 1.6, blurb: 'Two cells by two, two a quarter. Holds the roof eight cells out. One a click.' },
  stairs: { id: 'stairs', name: 'Stairs', cost: [[R_ROCK, 1]], work: 1.2, blurb: 'Built steps, one for each level they climb, on masonry of their own.' },
  crenel: { id: 'crenel', name: 'Battlement', cost: [[R_ROCK, 1]], work: 1.2, blurb: 'For the top of a wall: a low parapet with a merlon on it. A dwarf sees out over it, and a guard shoots over it - and it is cover all the same.' },
  torch: { id: 'torch', name: 'Torch', cost: [[R_TORCH, 1], [R_COAL, 1]], work: 0.8, blurb: 'A bracket of iron on a wall or the floor. Burns coal.' },
  lantern: { id: 'lantern', name: 'Lantern', cost: [[R_LANTERN, 1], [R_COAL, 1]], work: 1.0, blurb: 'Brighter and thriftier than a torch. Hangs from a roof too.' },
  ladder: { id: 'ladder', name: 'Ladder', cost: [[R_LADDER, 1]], work: 0.8, blurb: 'Made fast to a wall. Each one takes a dwarf a cell higher.' },
};

/**
 * What a piece costs, built of rock or - its number having the bit for it (see FINE) - of stone: the same
 * count, of the one or of the other.
 */
const STONE_COST = new Map<PieceId, readonly (readonly [number, number])[]>();
export function pieceCost(piece: PieceId, id: number): readonly (readonly [number, number])[] {
  const cost = PIECES[piece].cost;
  if (id < 64 || id >= 128) return cost;
  let fine = STONE_COST.get(piece);
  if (!fine) {
    fine = cost.map(([k, n]) => [k === R_ROCK ? R_STONE : k, n] as const);
    STONE_COST.set(piece, fine);
  }
  return fine;
}

// ---- works ---------------------------------------------------------------------------------------------
// Things bigger than a cell: so wide across the front, so deep, so high.

export type StructKind = 'yard' | 'bench' | 'furnace' | 'market' | 'kiln' | 'bigkiln' | 'goldforge' | 'mint' | 'smithy' | 'rack' | 'kingrack' | 'door' | 'ingate' | 'irongate' | 'meet' | 'brazier' | 'guard' | 'xbow' | 'hoist';
/** A weapon rack: the dwarfs', or the king's own. */
export const isRack = (k: StructKind): boolean => k === 'rack' || k === 'kingrack';
/** How many of each kind of arms a rack holds. */
export const rackHolds = (k: StructKind): number => (k === 'kingrack' ? ARMS.kingRack : ARMS.rack);
/** A door, or a gate within - of wood or of iron: hung in a way through under the mountain, and shut or open. */
export const isDoor = (k: StructKind): boolean => k === 'door' || k === 'ingate' || k === 'irongate';
/**
 * The life of a shut door within, for the blows of those who have come to rob: on a gate of iron they do
 * nothing. One that was beaten down hangs open until it is mended: for `mend` of the wood it was built of,
 * once they are gone.
 */
export const DOORS = { hp: { door: 100, ingate: 250, irongate: 4000 }, mend: 0.25 };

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
  yard: { kind: 'yard', name: 'Stockpile', w: 4, d: 4, h: 1, cost: [[R_ROCK, 4]], work: 3, blurb: 'A stone fence, four cells by four, under the mountain. What lies about is carried here.' },
  bench: { kind: 'bench', name: 'Workbench', w: 2, d: 1, h: 2, cost: [[R_ROCK, 6]], work: 4, blurb: 'Torches, lanterns and ladders are made here.' },
  furnace: { kind: 'furnace', name: 'Iron furnace', w: 2, d: 2, h: 4, cost: [[R_ROCK, 8]], work: 6, blurb: 'Smelts iron ore: a bar of iron of one ore and one coal, in a minute.' },
  kiln: { kind: 'kiln', name: 'Stone furnace', w: 2, d: 2, h: 2, cost: [[R_ROCK, 6]], work: 4, blurb: 'Burns rock into pale stone: one in twenty seconds, four to a coal.' },
  bigkiln: { kind: 'bigkiln', name: 'Large stone furnace', w: 6, d: 2, h: 3, cost: [[R_STONE, 40], [R_IRON, 10]], work: 14, blurb: 'Six wide, two deep and three high. It burns rock into stone as fast as three stone furnaces, and one dwarf keeps it.' },
  goldforge: { kind: 'goldforge', name: 'Gold furnace', w: 4, d: 4, h: 8, cost: [[R_ROCK, 40], [R_IRON, 6]], work: 12, blurb: 'Four by four, and eight high. Melts gold ore into nuggets: one of one ore and one coal, in a minute.' },
  mint: { kind: 'mint', name: 'Mint', w: 6, d: 2, h: 2, cost: [[R_ROCK, 12], [R_IRON, 4]], work: 8, blurb: 'Six wide, two deep. Strikes coins of gold nuggets: four hundred of one, a coin a second, while a dwarf works it.' },
  smithy: { kind: 'smithy', name: "Armourer's bench", w: 3, d: 1, h: 2, cost: [[R_ROCK, 8], [R_IRON, 4]], work: 6, blurb: 'Three wide. An armourer works here for as long as there is iron, something asked for, and a rack to fill: a spear in a minute, a shield in two, a suit of armour in five.' },
  rack: { kind: 'rack', name: 'Weapon rack', w: 3, d: 1, h: 2, cost: [[R_ROCK, 8]], work: 5, blurb: 'Of stone, three wide. It holds four suits of armour, four shields and four spears, ready to be taken up.' },
  kingrack: { kind: 'kingrack', name: "King's rack", w: 2, d: 1, h: 3, cost: [[R_ROCK, 10], [R_IRON, 2]], work: 6, blurb: "Of stone, two wide and three high: the king's own armour, shield and spear, and his helm. There is one, and only there is the call to arms given." },
  door: { kind: 'door', name: 'Door', w: 1, d: 1, h: 2, cost: [[R_WOOD, 4], [R_IRON, 1]], work: 4, blurb: 'Of plank, banded with iron: hung in a way through that is one cell wide. Shut, it keeps out all but your own folk.' },
  ingate: { kind: 'ingate', name: 'Wooden gate', w: 2, d: 1, h: 3, cost: [[R_WOOD, 12], [R_IRON, 4]], work: 8, blurb: 'Two leaves of timber, two cells wide and three high: for a way the tall folk of the valley use, or the mouth of a vault. Shut, it keeps out all but your own folk - until bandits or goblins beat it down.' },
  irongate: { kind: 'irongate', name: 'Metal gate', w: 2, d: 1, h: 3, cost: [[R_IRON, 20], [R_WOOD, 4]], work: 10, blurb: 'Two leaves of iron bars and plate, two cells wide and three high. Shut, nobody beats it down: what lies behind it is safe.' },
  meet: { kind: 'meet', name: 'Mead barrel', w: 1, d: 1, h: 2, cost: [[R_WOOD, 2]], work: 3, blurb: 'A trestle under a sign, for a keg of mead out of the stores: two hundred cups of it. Every dwarf draws one by day and one by night; and those with nothing to do come here to talk and light a pipe.' },
  guard: { kind: 'guard', name: 'Guard stand', w: 1, d: 1, h: 2, cost: [[R_IRON, 8], [R_WOOD, 4]], work: 6, blurb: 'A stand with a suit of armour and a halberd on it. While the gate is kept (K) a dwarf takes them up and stands guard: the gate stays open day and night, and the guard shuts it when an attacker is seen, and opens it again. Whoever beats the gate down has the halberd.' },
  xbow: { kind: 'xbow', name: 'Crossbow stand', w: 1, d: 1, h: 2, cost: [[R_ROCK, 6], [R_IRON, 4], [R_WOOD, 4]], work: 6, blurb: 'A bench of stone with a coat of ring mail, a crossbow and a quiver by it. While the gate is kept (K) a dwarf sits here with the crossbow. At the alarm it goes up to a wall with battlements and shoots at whoever comes for the gate: twenty cells, and a cell further for every cell it stands above the ground - to forty.' },
  brazier: { kind: 'brazier', name: 'Fire bowl', w: 2, d: 2, h: 2, cost: [[R_IRON, 3], [R_COAL, 2]], work: 5, blurb: 'A wide bowl of black iron on a foot, two cells by two, with a fire of coal in it. The brightest light there is: it is seen thirty-six cells off. The dwarfs keep it fed.' },
  hoist: { kind: 'hoist', name: 'Lift', w: 2, d: 2, h: 3, cost: [[R_WOOD, 10], [R_IRON, 4]], work: 8, blurb: 'A head frame of timber over a hole two cells by two, with a winding drum on it, and a cage on a rope. The cage goes up and down the hole as far as it is dug, and takes four: the dwarfs ride it wherever that is quicker than their legs.' },
  market: { kind: 'market', name: 'Market', w: 20, d: 20, h: 5, cost: [[R_ROCK, 80]], work: 0, blurb: 'A hall under the mountain, twenty by twenty and five high, walled round. Traders come in by the gate and set up their tables.' },
};

/**
 * The lift. `hop`: seconds the cage takes over one level. `holds`: how many it takes. `join`: how long it
 * stands after one has got on, in case more are coming; and `most`: how long at the most, for those who
 * are on their way to it. `patience`: how long it waits for one who is kept from getting off, or for one
 * who stands where it would come down, before that one is made to go. `idle`: how long the empty cage hangs
 * at a level with no floor beside it any more, before it goes to one that has. `call`: how long a call stands
 * that nobody makes any longer. `king`: how long it waits for the king where he has called it to. `deep`:
 * how far down a shaft it goes. `near`: the king, on his own feet, calls it by standing this near its
 * shaft; `reach`: and is on its deck when his feet are this near the level of it.
 */
export const CAGE = { hop: 0.3, holds: 4, join: 1, most: 4, patience: 3, idle: 0.8, call: 0.5, king: 15, deep: 160, near: 1.3, reach: 0.62 };

/**
 * Those who come out of the woods - bandits by night, the small folk by day or by night - make a camp
 * there first, about one fire, when word of them comes. They set out from it; they go back to it; and
 * when the day or the night they came in is over they leave it, and the land.
 * `near`: one under arms who comes this near the fire is gone for. `ring`: how far from it they sit.
 * `far`: no fire is lit nearer the way in than this.
 */
export const CAMP = { near: 9, ring: 2, least: 150, far: 50 };

/**
 * The troll caves in the foot of the mountain (see `dens.ts`): `n` of them, each a hall `long` cells from end to
 * end, about `broad` across and `high` under its roof, its floor anywhere from `down` cells below the level of the gate
 * to `up` above it. None opens within `far` cells of the gate, nor under the first halls - `clear` to either side of
 * it. Where the slope is gentle a way is cut into it to the mouth, `cut` cells at most. The first `porch` cells of the mouth are open to see; the rest is not known to be there until somebody comes
 * within `near` cells of the mouth, or digs into it.
 *
 * In each are a troll and `goblins` goblins. They wake when somebody is within `see` cells of one of them, in sight -
 * or `hear`, in sight or not - and go for whoever it is, as far as `leash` cells from their cave; and when they
 * have had nobody to go for in `calm` seconds, they go back to it. Whoever is struck down there and has nobody left to
 * stand by them is thrown out, `out` cells from the mouth, and let be for `spare` seconds.
 */
export const DEN = { n: 5, long: 30, broad: 18, high: 7, up: 10, down: 10, far: 55, clear: 46, cut: 6, porch: 2, near: 7, goblins: 10, see: 13, hear: 4, leash: 34, calm: 5, out: 17, spare: 10 };

/**
 * The watch, while the gate is kept. A guard - posted at a guard stand, in plate, with a halberd - shuts
 * the gate when one who has come to rob is within `see` of it, and opens it when none has been for `calm`
 * seconds; its halberd does `halberd` at the pace of a spear, to whoever is within `reach`. A crossbow
 * dwarf - posted at a crossbow stand, in ring mail - goes at the alarm to a wall with battlements within
 * `wallOut` cells of the gate and `wallUp` above it (failing one, a ledge up to `perch` over the gate), and
 * shoots at whoever is within `range` cells and one more for every cell it stands above the ground, up
 * to `rise` more: a bolt does `bolt`, one for every `reload` thrusts of a spear.
 */
export const GUARD = { see: 45, calm: 6, range: 20, rise: 20, bolt: 50, reload: 4, halberd: 50, reach: 2.4, flies: 38, perch: 9, wallOut: 24, wallUp: 26 };

/** Where those with nothing to do gather. */
export const MEET = {
  /** Seconds a dwarf has had nothing to do before it sets off there. */
  after: 6,
  /** How many steps from the cask they stand about. */
  near: 3,
  /** Seconds one keeps at what it is at there - talk, a pipe, a mug - before it turns to something else. */
  spell: [9, 18] as readonly [number, number],
  /** Seconds between one of them saying something. */
  talk: [5, 9] as readonly [number, number],
};

/**
 * A work that turns one thing into another, once it is fed, while a dwarf keeps it: the furnaces, and the mint.
 */
export interface SmeltDef {
  /** What goes in, and what comes out. */
  in: number;
  out: number;
  /** Seconds one takes, and how many come of one. Where many come of one, they come one at a time, evenly. */
  time: number;
  gives: number;
  /** How many it burns side by side, each for `time`: one, if this is not said. */
  batch?: number;
  /** It is fed when what goes in it falls to this, and its coal to that, and it holds so much coal: as `FURNACE_CFG`, if this is not said. */
  low?: number;
  coalLow?: number;
  hopper?: number;
  /** How much of what goes in it holds, and how much is brought at a time. */
  hold: number;
  bring: number;
  /** How many it turns out for one coal: none, if it burns no coal. */
  perCoal: number;
  /** How much lies on its plate before it stops; and when there is this much it is carried off: to the stores by its keeper - or, from the mint, to the treasury chest by another. */
  plate: number;
  clearAt: number;
  /** What it is said to be doing. */
  verb: string;
}
export const SMELT: Partial<Record<StructKind, SmeltDef>> = {
  kiln: { in: R_ROCK, out: R_STONE, time: 20, gives: 1, hold: 20, bring: 8, perCoal: 4, plate: 20, clearAt: 8, verb: 'Burning' },
  // Three fires, and one dwarf to them: it holds enough that its keeper always has a whole load to fetch, and is never late with it.
  bigkiln: { in: R_ROCK, out: R_STONE, time: 20, gives: 1, batch: 3, hold: 60, bring: 8, low: 48, coalLow: 12, hopper: 24, perCoal: 4, plate: 48, clearAt: 8, verb: 'Burning' },
  furnace: { in: R_ORE, out: R_IRON, time: 60, gives: 1, hold: 10, bring: 4, perCoal: 1, plate: 20, clearAt: 8, verb: 'Smelting' },
  goldforge: { in: R_GOLD_ORE, out: R_NUGGET, time: 60, gives: 1, hold: 10, bring: 4, perCoal: 1, plate: 12, clearAt: 4, verb: 'Melting' },
  mint: { in: R_NUGGET, out: R_GOLD, time: 400, gives: 400, hold: 1, bring: 1, perCoal: 0, plate: 400, clearAt: 100, verb: 'Striking' },
};

/**
 * The mint: how far along its front, from the middle of it, its press stands - which its keeper works, and without
 * him no coin is struck - and the chest the coin falls into, where those come who carry it to the treasury.
 */
export const MINT = { press: 0.15, chest: 2.2 };

/** The most cells one stroke of the marker takes. */
export const MARK_MAX = 24000;
export const MARK_SIDE = 96;
