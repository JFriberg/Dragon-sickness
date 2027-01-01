// The game itself: the mountain, the dwarfs, what they have been told to do, and what they have laid by.
// Nothing in here knows about the screen; it can be run headless (scripts/simtest.ts).
import {
  AIR, BLOCK, BULK, BUSH, CAVERN, CLIMB, COAL, DIGGABLE, DUG, FINE, GATEWORK, GATE_SHUT, GLOW, GOLD, GRASS, HARD, HOIST, IRON, LADDER, LANTERN, LANTERN_OUT, NATURAL, OPAQUE, PASS, PATH, PILLAR,
  PILLAR_BIG, RES_NAME, RUBBLE, R_ARMOUR, R_COAL, R_COUNT, R_GOLD, R_IRON, R_LADDER, R_LANTERN, R_MEAD, R_ORE, R_ROCK, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD, SOLID, STAIRS, STAIR_DX,
  STAIR_DZ, TORCH, TORCH_OUT, TREE, WORKS, FIRE, CRENEL, WORKS_FIRE, WORKS_LIT, YIELD, isBigPillar, isDug, isStairs, isVoid, plain,
} from './blocks';
import {
  ARMS, BODY, CAGE, CAMP, DAY, DEN, DOORS, GATE_IRON, GUARD, HALL, HALLS, LAYER, MANAGER, MEAD, MINT, MERCHANT, isDoor, isRack, rackHolds, JOIN, KEEP, SEAMS, STRAIGHT, DWARF, FACES, GOBLIN, CHEST, HOARD, MEET, PEDLAR, WAR, FURNACE_CFG, GATE, GATES, GATE_X, GATE_Z, GROUND, LIGHT_CFG, MARKET, MARK_MAX, KING_DIG, PIECES, PILE, RAID, RECIPES, ROAD_Z, SEAM_GIVES, SMELT, START_KIT, STRUCTS, SUPPORT, TRADES,
  TREE_CFG, CS, CS3, CS_MASK, WX, WY, WZ, cellKey, keyX, keyY, keyZ, pieceCost, type PieceId, type SmeltDef, type StructKind,
} from './config';
import { IN_X, IN_Z, trollWay, type DenShape, type DenSite } from './dens';
import { FACE_HALF } from './gen';
import { DESKS, POSTS, STALLS, hallCells } from './hall';
import { GoldHeap, HEAP, heapFloor } from './heap';
import { Nav, type Found, type GoalFn } from './nav';
import { RNG } from './rng';
import { Support } from './support';
import { MarkSet, World } from './world';

/** The armourer works at a piece for a spell of this many seconds at a time: what is done of it stays done. */
const SMITH_SPELL = 2;

// ---- what a dwarf is doing, for whoever draws it -----------------------------------------------------
export const A_IDLE = 0;
export const A_WALK = 1;
export const A_CLIMB = 2;
export const A_DIG = 3;
export const A_BUILD = 4;
export const A_RIG = 5;
export const A_STUN = 6;
/** Holding another up on its shoulders. */
export const A_LIFT = 7;
/** Felling a tree. */
export const A_FELL = 8;
/** Tending a fire: raking it out, and feeding it. */
export const A_TEND = 9;
/** Handing something over to a merchant, and taking what is given for it. */
export const A_GIVE = 10;
/** Drawing a cup of mead at the cask, and drinking it. */
export const A_DRINK = 11;
/** A guard: levelling its crossbow and loosing a bolt; and a blow of its halberd. */
export const A_SHOOT = 12;
export const A_HEW = 13;
/** Sitting: a crossbow dwarf on the bench of its stand, the bow across its knees. */
export const A_SIT = 14;

export type TaskKind = 'dig' | 'build' | 'works' | 'timber' | 'hall' | 'manage' | 'raze' | 'feed' | 'fuel' | 'craft' | 'haul' | 'gather' | 'coins' | 'fell' | 'ladders' | 'lift' | 'visit' | 'leave' | 'gate' | 'arm' | 'tend' | 'trade' | 'drink' | 'guard';

export interface Task {
  kind: TaskKind;
  /** The cell worked on. */
  cell: number;
  /** What must be in the pack before the work can be done, by kind of thing. */
  need: number[] | null;
  /** 0 fetching, 1 on the way, 2 at work. */
  stage: number;
  /** A cell out of reach, that is dug from another's shoulders. */
  lift?: boolean;
  /** For one who lifts: whom. */
  who?: number;
  /** For one who makes things at the bench: which, and how many are still to make. */
  recipe?: number;
  left?: number;
  /** For one who digs or sets a piece: which of the king's biddings it is at, if it is one of them. */
  bid?: Bidding | null;
  /** A trade that the market's manager sees to by himself, and not one the king ordered of the merchant. */
  own?: boolean;
}

/** What is ordered of a merchant, for each of the TRADES: how many times over; what it has been handed towards that; and what is on its way to it. */
export interface Dealings {
  asked: number[];
  got: number[];
  coming: number[];
}

/**
 * One thing the king bade be done: a box of rock marked to be dug, or of pieces to be set. They are kept so
 * that the dwarfs can be shared out between them (see `fairAim`), and forgotten when nothing of one is left.
 */
export interface Bidding {
  x0: number;
  y0: number;
  z0: number;
  x1: number;
  y1: number;
  z1: number;
  build: boolean;
  /** How often in a row nobody found anything to do at it, and until when it is left out of the sharing for that. */
  fails: number;
  until: number;
  /**
   * The order it is taken in (see `LAYER`): its cells in layers, counted from where the rock showed when
   * it was bidden - or, of what is built, from what it is built on - and which layer each is in. Null while
   * nothing of it shows; `tried` is when that was last looked at.
   */
  shells: number[][] | null;
  depth: Map<number, number> | null;
  tried: number;
  /** How many rows under the top one of the layer in hand may be dug with it: none, where the rock shows from above. */
  band: number;
  /** The first layer there is anything left of; the layer in hand; the top row of it (of what is built, the lowest) - and when that was worked out. */
  from: number;
  at: number;
  far: number;
  row: number;
  atT: number;
  /** How far past the layer in hand anybody may go, for want of anything to do there; when that was last let go; and when anything was last done here. */
  slack: number;
  slackT: number;
  doneT: number;
  /** When a search last passed work over here because it was not its turn. */
  gatedT: number;
}

/** Whatever walks: where it is, and the step it is taking. */
export interface Mover {
  id: number;
  /** One of the tall folk of the valley, and not a dwarf. */
  tall: boolean;
  /** The place it has laid claim to, to stop in: where it is going, or where it stands. A cell key, or -1. */
  place: number;
  /** 1 while it squeezes past another: it keeps to its own right. */
  side: number;
  /** The cell it wants to step into and cannot, for somebody is there; since when; and whether it has looked for a way round. */
  bumpAt: number;
  bumpT: number;
  /** Ways round it has tried since it last took a step. */
  bumpN: number;
  /** When it was first barred, since it last took a step; -1 if it has not been. */
  barT: number;
  /** When it last began a step; when it last turned off its way to go round somebody; whom it last changed places with, and when. */
  stepT: number;
  roundT: number;
  swapId: number;
  swapT: number;
  /** It has been put off its way and found no other: it thinks again as soon as it stands. */
  astray: boolean;
  /** It has ended up in a place that is somebody else's, and has to get out of it. */
  crowded: boolean;
  /** One it is slipping past, where there was no way round and no changing places: its number, or -1. */
  pass: number;
  /** How far aside it keeps while it does - where it is making for, and how far it has got - and how far it has turned to face the other. */
  sx: number;
  sz: number;
  lx: number;
  lz: number;
  turn: number;
  /**
   * Where in its cell it stands, or is making for, off the middle of it - and where in the cell it is
   * leaving it set out from. Out of doors a way runs straight, at whatever angle, and not from the middle
   * of one cell to the middle of the next.
   */
  ex: number;
  ez: number;
  efx: number;
  efz: number;
  /** Where in each cell of its way the way runs - two numbers a cell - and the way that belongs to. */
  via: number[] | null;
  viaOf: number[] | null;
  /** Where in the cell it is about to step into it may make for: worked out when it was seen that nobody bars it. The cell, when, and where. */
  noKey: number;
  noT: number;
  nox: number;
  noz: number;
  /**
   * The king walks into it: how much longer it leans out of his way, how long he has pushed at it without
   * letting up, when it last said it was sorry, and until when it flattens itself against the wall for him.
   */
  pushT: number;
  pushed: number;
  sorryAt: number;
  thinT: number;
  /** The cell its feet are in - or are going into. */
  x: number;
  y: number;
  z: number;
  /** A move under way: where from, how far into it, how long it takes. */
  fx: number;
  fy: number;
  fz: number;
  mt: number;
  md: number;
  /** Where it is, for drawing: now and a tick ago. */
  rx: number;
  ry: number;
  rz: number;
  ox: number;
  oy: number;
  oz: number;
  face: number;
  path: number[];
  pi: number;
}

export interface Dwarf extends Mover {
  id: number;
  name: string;
  /** A number its looks are made from. */
  look: number;
  task: Task | null;
  act: number;
  /** Seconds left of the piece of work in hand, and the cell it is on (for rigging). */
  work: number;
  workCell: number;
  pack: number[];
  load: number;
  /** Things in the stores that are promised to it. */
  res: number[];
  /** What it was doing when it was pushed off its place in the middle of a piece of work, or -1. */
  shoved: number;
  /** Seconds until it looks for work again; and how often it has looked in vain. */
  wait: number;
  fails: number;
  /** How many times running it has looked for a way to work and found none - and nobody else at that work either. */
  lost: number;
  /** How things stood when it last looked in vain, and when that was. */
  seen: number;
  seenAt: number;
  stun: number;
  /** A count that runs while it works, for the swing of the pick. */
  swing: number;
  visitor: boolean;
  /** 1 while it stands on another's shoulders; `lifted` follows it smoothly, for drawing. */
  up: number;
  lifted: number;
  /** The other of the two, in a lift. */
  mate: number;
  /** What it last said to the king, how long that still shows, and when it spoke. */
  say: string;
  sayT: number;
  hailAt: number;
  hails: number;
  /** When it last went for ladders and could not get to any. */
  ladderFail: number;
  /** When it last looked in vain for a way, by ladder, to a piece that is to be set out of reach. */
  highFail: number;
  /** When it last looked in vain for work at one of the king's biddings that has fewer at it than its share. */
  fairFail: number;
  /** When it last looked for work the king had bidden and found none it could get at, with coal or ore of the dwarfs' own marking to dig instead. */
  bidFail: number;
  /** When it last looked in vain for a ladder way out of a hole; when it last took that on; when it last looked whether it is shut in. */
  wayFail: number;
  wayT: number;
  strandAt: number;
  /** Where it is to come out to, and when it was told: it stood about where rock that is to be dug was the only way back. */
  outTo: number;
  outAt: number;
  /** How the stores stood, and when, as it last found nowhere to empty its pack. */
  haulSeen: number;
  haulAt: number;
  /** When it last looked for a way to something lying about, and found none. */
  tidyFail: number;
  /** The last time it looked for work, the work it saw was in other hands. */
  sawBusy: boolean;
  /** When it last looked for a way out of the place of something planned. */
  offAt: number;
  /** When it last looked for a roomier place to stand, having nothing to do. */
  clearAt: number;
  /** When it last found no way to a furnace that wanted feeding. */
  feedFail: number;
  /** When it last found no way to rock that has come down and is to be cleared. */
  rubbleFail: number;
  /** It goes armed: in heavy armour, with a great shield and a spear. And when it last found no way to a weapon rack. */
  armed: boolean;
  /** What it can still take; when it was last hit, and when it last thrust with its spear. */
  hp: number;
  hurtT: number;
  thrust: number;
  strikeT: number;
  /** In the block out of doors: 0 not in it, 1 in the front of it, 2 behind. And its place there: a cell, or -1. */
  rank: number;
  slot: number;
  rackFail: number;
  benchFail: number;
  /** The work it keeps - a furnace, or the armourer's bench - by number, or -1. */
  post: number;
  /**
   * One of the king's block, out of doors: it goes where its place in the block is, as near to its
   * neighbours as they stand there, and not from cell to cell. `off`: how far to one side of the king its
   * place is, in places.
   */
  free: boolean;
  off: number;
  /** How long it has been kept from its place in the block; and how long it has stood waiting behind others of the block to get to it. */
  lagT: number;
  heldT: number;
  /** It is one of those the king has called to go armed. */
  called: boolean;
  /**
   * At the gathering place: what it is at there (0 nothing - it is not there; 1 talk, 2 a pipe, 3 a mug),
   * and for how long yet. How long it has had nothing to do; when it last looked for a way there; and
   * whether it is on its way.
   */
  rest: number;
  restT: number;
  idleT: number;
  meetT: number;
  meetGo: boolean;
  /** When it last found no way to a merchant, or to what was to be taken to one. */
  tradeFail: number;
  /** When it next goes for a cup of mead (never, while it has had its cup); when it last found no way to a cask; and whether it went without. */
  thirstAt: number;
  /** The day or the night that time was set for, by number (-1: none yet). */
  cupSpan: number;
  drinkFail: number;
  dry: boolean;
  /**
   * A guard: it has taken up the armour, the halberd and the crossbow of the stand it is posted at.
   * Seconds to its next bolt or blow; the place above the gate it shoots from (a cell, or -1); whom it
   * last shot or struck at (by number, or -1), and when; and when it last looked for such a place.
   */
  guard: boolean;
  /** A crossbow dwarf: it has taken up the ring mail, the crossbow and the quiver of the crossbow stand it is posted at. */
  bow: boolean;
  /** The guard stand or the crossbow stand it is posted at, by number, or -1. */
  stand: number;
  shotT: number;
  /** It has no arms, and has gone out of the way of those who come to rob: when it looks about for them next. */
  shyAt: number;
  perch: number;
  mark: number;
  markT: number;
  perchAt: number;
}

/** One of the folk from the valley, come to trade: a head and more over a dwarf, with a barrow. */
export interface Trader extends Mover {
  id: number;
  look: number;
  /** Which of the market's places it has. */
  spot: number;
  /**
   * 0 on the way, 1 at its table, 2 going home, 3 struck down and lying behind its stall, 4 come round
   * and saying what it thinks of it. One who has come to rob: 5 on the way to the gate, 6 before it and
   * finding it shut, 7 on the way in, 8 at it in the market, 9 making off.
   */
  state: number;
  /** It has come by night to rob the market, with no barrow and nothing to sell. */
  raid: boolean;
  /** Until then it looks for nobody to fight: there was no getting at the last one it went for. */
  calmT: number;
  /** Its time was up, and it found the gate shut: back at its table, it goes as soon as that is opened. */
  late: boolean;
  /** It has been robbed, and its barrow broken up: it goes home on its own two feet. */
  bare: boolean;
  /** What it is saying, and for how much longer it is shown. */
  say: string;
  sayT: number;
  /**
   * What one who robs is at. In the market: 0 looking for somebody to go for, 1 on the way to them, 2
   * striking, 3 breaking up the stall, 4 helping itself. Before a shut gate: 5 beating on it, 6 standing off.
   */
  job: number;
  /** What it deals in: which of the TRADES. Each of them deals in one thing. */
  deal: number;
  /** It travels the road alone, and stops before the gate where there is no market: it has no stall. */
  lone: boolean;
  /** Of one who travels alone: the end of the road it goes on to. */
  away: number;
  /** When it last looked whether the way it will take its barrow by is clear, before setting off. */
  goT?: number;
  /** Of one who came out of the woods by night: the place among the trees it came from, and goes back to. A cell key, or -1. */
  home: number;
  /** Of one who has come to rob: what it can still take, whom it has gone for (an id, or -1), and its blows at it. */
  hp: number;
  foe: number;
  /** One who lives in a troll cave: in which; and it is the troll. Then `state` is 14 at home, 15 after somebody - or looking about for them - and 16 on the way back. */
  den?: number;
  troll?: boolean;
  strikeT: number;
  frayT: number;
  hurtT: number;
  /** One of the small folk of the woods, who come for the gold; what it carries off; and seconds it has still to lie where it fell. */
  gob: boolean;
  loot: number;
  dead: number;
  /** Whom it is going for: a trader's number, or -1. */
  aim: number;
  /** Seconds to its next blow. For a trader, seconds since it was struck down, or since it came round. */
  hit: number;
  /** Seconds it still stays. */
  t: number;
  /**
   * The cells it takes up besides its own: the two its barrow is over, which are the next two of its way -
   * or, at its table, the table's and the one its barrow is set down in. Cell keys, or -1.
   */
  b1: number;
  b2: number;
  /** At its stall: the other half of the table, and where the shafts of its barrow lie. */
  b3: number;
  b4: number;
  /** Of one struck down: the second cell behind where it stood, where its head and shoulders lie. */
  b5: number;
  /** Where the wheel of its barrow is, for drawing: now and a tick ago. */
  wx: number;
  wy: number;
  wz: number;
  owx: number;
  owy: number;
  owz: number;
  /** The step it is taking is on a flight of stairs: it goes up or down it evenly. */
  ramp: boolean;
  /** A merchant: the gold it has left to buy with, and what it has left to sell, in gold. */
  purse: number;
  wares: number;
  /**
   * What the king has ordered of it, by which of the TRADES: how many times, still to be done; what has
   * been handed to it towards that, and is not paid for yet; and what dwarfs are on their way to it with.
   */
  asked: number[];
  got: number[];
  coming: number[];
  /** And the same of what the market's manager has agreed with it, which he carries by himself: with what it has been paid for and he has yet to fetch. */
  own: Dealings & { due: number[] };
  /** Of one who came out of the woods: the camp it belongs to, by number, or -1. */
  camp: number;
  /** Of one who is beating on a door within: the door, by number, or -1. */
  door: number;
}

/** The king's number, where he is counted among those who stand in the way. */
export const KING_ID = -7;

/**
 * Where a place of the block is, from the king's: so far to his side, so far behind him, and turned so far
 * from the way the block faces. In two ranks they stand side by side, and the rear rank straight behind
 * (`off` counts places along the rank: whole ones in the front rank, halves in the rear). In the single
 * line they stand on a bow, the king at the middle of it and the furthest forward: each faces outwards from
 * it, and their shields close edge to edge before them.
 */
export function blockSpot(line: boolean, rank: number, off: number, out: { side: number; back: number; turn: number }): void {
  if (line) {
    const a = (off * WAR.space) / (WAR.bow + WAR.bowOut);
    out.side = Math.sin(a) * WAR.bow;
    out.back = (1 - Math.cos(a)) * WAR.bow;
    out.turn = a;
    return;
  }
  out.side = off * WAR.space;
  out.back = rank === 2 ? WAR.depth : 0;
  out.turn = 0;
}

/** What those who rob do on a night, by the throw of the dice: 1 they come to the gate, 2 they keep to the woods, 0 nobody comes. */
/** A band there is word of, or that is here: see `Game.threats`. */
export interface Threat {
  who: 'raiders' | 'goblins';
  part: number;
  secs: number;
  left: number;
  /** Which bank of the valley their fire is on: 0 west, 1 east (-1 where they have none). And: they are back by it, or leaving. */
  side: number;
  back: boolean;
}

export function raidPlan(r: number): number {
  return r < RAID.door ? 1 : 0;
}

/**
 * A camp in the woods: one fire, and a band about it. They wait by it until their hour, set out from it,
 * come back to it - and when the day or the night they came in is over, they leave it and are gone.
 */
export interface Camp {
  id: number;
  gob: boolean;
  /** The fire. */
  x: number;
  y: number;
  z: number;
  /** Which bank of the valley: 0 west, 1 east. */
  side: number;
  /** When they set out; and when they give it up for good. */
  at: number;
  until: number;
  /** 0 they wait by the fire; 1 they have set out; 2 they have broken camp, and are leaving. */
  state: number;
  /** It has been said that they are back by it. */
  said: boolean;
}

/** A troll cave, and how things stand with it. */
export interface Den {
  n: number;
  site: DenSite;
  shape: DenShape;
  /** It has been come upon: since when (and once nobody is left in it, since when that is). */
  found: boolean;
  at: number;
  /** Those who live there are about; and nobody is left of them. */
  manned: boolean;
  done: boolean;
  /** How many goblins are left, and how much life the troll has: as it was written down. */
  goblins: number;
  troll: number;
  /** The place before it, out of their sight, where those who are thrown out of it find themselves: a cell, or -1 while it has not been looked for. */
  out: number;
}

/**
 * One who can be walked into: where it stands, how wide it is, and what comes of walking into it - 0 it
 * is pushed a little and says it is sorry, 1 it has flattened itself against the wall and is slipped
 * past, 2 it does the pushing.
 */
export interface Body {
  id: number;
  x: number;
  y: number;
  z: number;
  r: number;
  kind: 0 | 1 | 2;
}

export interface BuildPlan {
  piece: PieceId;
  /** The block that goes there. */
  id: number;
}

/**
 * Something bigger than a cell: a stockpile in its fence, a workbench, a furnace, the market. A box of
 * cells, lowest corner first, with a front that faces one of four ways.
 */
export interface Struct {
  id: number;
  kind: StructKind;
  x: number;
  y: number;
  z: number;
  sx: number;
  sz: number;
  h: number;
  /** The way the front faces: 0..3 for +x, -x, +z, -z. */
  dir: number;
  /** The key of its lowest corner: what a dwarf lays claim to when it works at it. */
  key: number;
  built: boolean;
  /** To be taken down. */
  remove: boolean;
  /** What has been brought to build it of, so far: a big thing takes more than one dwarf's load. */
  got: number[];
  // A furnace, or the mint (see `SMELT`): how much it holds of what goes in, its coal, what lies made on
  // its plate, how far the one in hand has got, and how many more the coal last burnt will pay for.
  held: number;
  coal: number;
  made: number;
  t: number;
  heat: number;
  /** Lit: it works whenever it has what it needs. Banked, it does nothing. */
  on: boolean;
  /** Working now. */
  lit: boolean;
  /** A market: the cells of its wall, and whether the wall stands. A bench: when it was last worked at. */
  walls: number[];
  open: boolean;
  /** A door: how far its leaves stand open as they are drawn, 0 shut to 1 open. */
  swing: number;
  /** A door: how much of its life it has lost, and when it was last beaten on; and it has been beaten down, and hangs open until it is mended. */
  hurt: number;
  hurtAt: number;
  broken: boolean;
  used: number;
  /** A weapon rack: how many suits of armour, shields and spears stand on it. They are not in the stores: they are counted here. */
  arms: number[];
  /** A furnace, or the armourer's bench: the dwarf who keeps it (by number, or -1), and when it last had something for a keeper to do. */
  keeper: number;
  keptAt: number;
  /** No way on foot leads to it from the way in: nobody of the hold can use it. (Found out anew as the game goes: not kept.) */
  lost: boolean;
  /** A lift: its cage. (None while it is to be taken down, once nobody is in it.) */
  cage: Cage | null;
  /** A market: what it is built up into (see `HALLS`), and in which of the places for it the manager's desk stands. */
  level: number;
  desk: number;
  /** A market: what its manager has standing orders for - how many more times each of the TRADES is to be done, or -1 for always - and how often he has done each. */
  standing: number[];
  dealt: number[];
}

/** The cage of a lift: where it is, and what it is about. */
export interface Cage {
  /** How many levels the shaft goes down under the one the lift stands on. */
  depth: number;
  /** The level its deck is at - between two, while it goes - and where it was a moment ago (for whoever draws it). */
  deck: number;
  odeck: number;
  /** Going: from which level, which way (0: it stands), and for how long. */
  from: number;
  dir: number;
  hopT: number;
  /** Which way it went last. */
  went: number;
  /** The levels somebody waits for it at: since when, and when that was last heard. */
  calls: Map<number, [number, number]>;
  /** Whom it is taking with it, this level; and whether the king is one of them. */
  riders: Mover[];
  king: boolean;
  /** How long it has stood; when somebody last got on; how long it has been kept from going; and how long it has hung at a level with no floor by it. */
  stood: number;
  joinT: number;
  kept: number;
  lost: number;
  /** The level the king has called it to, or waits for it at, and until when it is his: a place on it is kept for him. `kingFirst`: it was called, and comes to him before it goes anywhere else. */
  kingAt: number;
  kingTill: number;
  kingFirst: boolean;
  /** Until its shaft is sounded again. */
  scan: number;
}

/** Where something of a kind would stand, and what is against it (nothing, if it can). */
export interface StructSite {
  x: number;
  y: number;
  z: number;
  sx: number;
  sz: number;
  h: number;
  why: string;
  /** The cells of its floor where something is against it, as x and z by turns. */
  bad: number[];
}

export interface Light {
  /** TORCH or LANTERN. */
  kind: number;
  /** Coal in hand, besides the one burning; and seconds of that one left. */
  fuel: number;
  burn: number;
  lit: boolean;
}

export interface Pile {
  kind: number;
  n: number;
  /** A place of the hoard: it takes coins and nothing else, and a great many of them. */
  gold?: boolean;
  /** No more is put here; it goes when it is empty. */
  closing: boolean;
}

/** The treasury: where its chest was set down, how many coins are in it, and the places it lies on. */
export interface Hoard {
  x: number;
  y: number;
  z: number;
  n: number;
  cells: number[];
  /** How it lies: the one slope of it, from the chest down to the floor. */
  heap?: GoldHeap;
  /** The floor about it as it was when that was worked out. */
  floor?: string;
}

export type GameEvent =
  | { type: 'dig'; x: number; y: number; z: number; id: number }
  | { type: 'built'; x: number; y: number; z: number; piece: PieceId }
  | { type: 'works'; x: number; y: number; z: number; kind: StructKind }
  | { type: 'razed'; kind: StructKind }
  | { type: 'door'; x: number; y: number; z: number; shut: boolean; kind: StructKind }
  /** A dwarf has taken up arms at a rack there, or laid them by. And the word has been given, to go armed or not. */
  | { type: 'armed'; x: number; y: number; z: number; on: boolean }
  | { type: 'muster'; on: boolean; alone: boolean; band: number; again: boolean }
  /** Word has come of a band that is on its way: who they are, and in how many seconds they are here. */
  | { type: 'word'; of: 'raiders' | 'goblins'; secs: number; side: number }
  /** A band is back by its fire - with so much in its sacks - or has left it for good. */
  | { type: 'camp'; who: 'raiders' | 'goblins'; what: 'back' | 'left'; n: number; side: number }
  /** A door within is beaten down; and hung again, of so much wood. */
  | { type: 'doorBroken'; x: number; y: number; z: number; kind: StructKind; by: 'raiders' | 'goblins' }
  | { type: 'doorMended'; wood: number; kind: StructKind }
  /** A guard looses a bolt, from there to there: it goes home, or it does not. And a blow of its halberd. */
  | { type: 'bolt'; x: number; y: number; z: number; tx: number; ty: number; tz: number; hit: boolean }
  | { type: 'hew'; x: number; y: number; z: number }
  /** The guards: one has taken its post; they have seen somebody coming; it is quiet again. */
  | { type: 'guard'; what: 'posted' | 'alarm' | 'clear' | 'none'; name: string; bow?: boolean }
  | { type: 'fall'; x: number; y: number; z: number; first: boolean }
  | { type: 'land'; x: number; y: number; z: number }
  | { type: 'cavern'; x: number; y: number; z: number }
  /** A troll cave: somebody has come upon it, or nobody is left in it. And somebody is thrown out of one: the king, or a dwarf. */
  | { type: 'den'; what: 'found' | 'cleared'; x: number; y: number; z: number }
  | { type: 'thrown'; king: boolean; name: string; x: number; y: number; z: number }
  /** The troll's club has broken rock out of its way. */
  | { type: 'smash'; x: number; y: number; z: number }
  | { type: 'knock' }
  | { type: 'join'; name: string; n: number }
  | { type: 'left'; name: string }
  | { type: 'unlock' }
  | { type: 'gate'; shut: boolean; by: string }
  /** A gate stands. `moved`: it is a new way in, beside the one there was. */
  | { type: 'gateBuilt'; level: number; moved: boolean }
  /** While there are two ways in: everybody can come in by the new one, or why they cannot. */
  | { type: 'gateMove'; why: string }
  /** The old way in has been given up, and the gate in it taken down. */
  | { type: 'gateGone'; level: number }
  | { type: 'gateBroken'; by: 'raiders' | 'goblins' }
  | { type: 'gateMended'; wood: number }
  | { type: 'timber'; level: number }
  | { type: 'hall'; level: number; done: boolean }
  | { type: 'dusk'; market: boolean; kept: boolean }
  | { type: 'dawn'; robbed: boolean }
  | { type: 'raid'; what: 'come' | 'shut' | 'in' | 'robbed' | 'opened' | 'gone' | 'struck' | 'woke' | 'forced' }
  | { type: 'blow'; x: number; y: number; z: number; what: 'gate' | 'head' | 'wood' | 'crash' | 'shield' }
  /** Somebody is hit, and how hard: `who` has it - one of those who came to rob, one of the band, or the king. `after`: seconds until it lands (a bolt is a while on its way). */
  | { type: 'hit'; x: number; y: number; z: number; n: number; who: 'foe' | 'band' | 'king' | 'gate'; after: number }
  /** The king is sent somewhere, with those who follow him; a spear goes home; and somebody is struck down: one of the band (0), one who came to rob (1), one of the small folk of the woods (2). */
  | { type: 'order'; x: number; y: number; z: number; px: number; pz: number; ang: number }
  | { type: 'wall'; on: boolean; line: boolean }
  /** The armourer's hammer comes down. */
  | { type: 'hammer'; x: number; y: number; z: number }
  | { type: 'drill'; rank: number; x: number; y: number; z: number }
  | { type: 'kingin' }
  | { type: 'thrust'; x: number; y: number; z: number }
  /** A hoard is begun, or done away with. */
  | { type: 'hoard'; x: number; y: number; z: number; on: boolean; moved?: boolean }
  /** The small folk of the woods: they come, find the way shut, are in, have made off with so much, or have gone with nothing. */
  | { type: 'goblins'; what: 'come' | 'shut' | 'in' | 'stole' | 'gone'; n: number }
  | { type: 'fell'; who: number; king: boolean; x: number; y: number; z: number; den?: boolean }
  | { type: 'smelt'; kind: StructKind }
  /** The mint has struck a coin, there. */
  | { type: 'coin'; x: number; y: number; z: number }
  | { type: 'furnace'; on: boolean; kind: StructKind; x: number; y: number; z: number }
  | { type: 'craft'; out: number }
  | { type: 'market'; open: boolean }
  | { type: 'trader'; came: boolean; lone?: boolean; deal?: number; sold?: boolean }
  /** A trade is done: so much was handed over, and so much had for it, there. */
  | { type: 'trade'; give: number; n: number; get: number; m: number; x: number; y: number; z: number }
  /** A keg is set up on a mead barrel's trestle; a cask has run dry; and the dwarfs go without. */
  | { type: 'mead'; what: 'tapped' | 'dry' | 'none' | 'nobody' }
  | { type: 'cup'; what: 'taken' | 'down' | 'done'; n: number }
  | { type: 'hail'; id: number; name: string; text: string }
  | { type: 'hint'; what: 'bench' | 'wood' | 'road' | 'yard' | 'gate' | 'lowgate' | 'furnaces' | 'rack' | 'arms' | 'coins' | 'hoard' | 'blockway' | 'nochest' | 'lift' }
  | { type: 'out'; x: number; y: number; z: number }
  /** A full pack, and nowhere to take it: the stockpiles take no more rock, or no more of anything, or there is no way to one that would. */
  | { type: 'full'; what: 'rock' | 'all' | 'way' }
  /** No way on foot leads to one of the works, or to the treasury chest. */
  | { type: 'lost'; name: string; x: number; y: number; z: number }
  | { type: 'felled'; x: number; y: number; z: number }
  | { type: 'chop'; x: number; y: number; z: number }
  /** A blow of the king's own pick. */
  | { type: 'swing'; x: number; y: number; z: number }
  | { type: 'depth'; depth: number };

const NAMES = [
  'Borrik', 'Dagna', 'Hroth', 'Kelda', 'Ulfa', 'Torvald', 'Brynja', 'Eikin', 'Grettir', 'Halla', 'Ingmar', 'Jorunn', 'Ketil', 'Lofn', 'Mundi',
  'Nanna', 'Orm', 'Ragna', 'Skadi', 'Tova', 'Ulrik', 'Vigdis', 'Yngvar', 'Asta', 'Bodil', 'Dyri', 'Embla', 'Gudrun', 'Hakon', 'Idunn', 'Sindri',
  'Thrand', 'Runa', 'Svala', 'Geir', 'Alfhild', 'Brand', 'Eydis', 'Frodi', 'Gisla', 'Aslaug', 'Bersi', 'Dotta', 'Eirik', 'Finna', 'Gorm',
  'Helga', 'Ivar', 'Jarl', 'Kari', 'Liv', 'Modi', 'Njal', 'Oddny', 'Rolf', 'Signy', 'Steinar', 'Thora', 'Ubbe', 'Vidar', 'Yrsa', 'Arni', 'Birla', 'Snorri',
];

/** Names in a row, as one says them. */
export const sayAll = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** The whole life of a door, or a gate within. */
export const doorHp = (k: StructKind): number => (k === 'door' ? DOORS.hp.door : k === 'irongate' ? DOORS.hp.irongate : DOORS.hp.ingate);

/**
 * How many come to join on a day, the first being 1: as the first two weeks have it, and after that so many a
 * week, each on a day of it that falls as it will - none on some days, and it may be all on one.
 */
export function joinsOn(seed: number, day: number): number {
  if (day <= JOIN.days.length) return JOIN.days[day - 1] ?? 0;
  const week = Math.floor((day - 1) / 7), rng = new RNG((seed ^ Math.imul(week + 1, 0x9e3779b1)) >>> 0);
  let n = 0;
  for (let i = 0; i < JOIN.week; i++) if (rng.int(7) === (day - 1) % 7) n++;
  return n;
}

// What the valley folk say when they come round after a robbery: that they have been robbed, and whose fault it is.
const ROBBED = [
  'Robbed! We have been robbed!', 'Ohh, my head... Robbed, and beaten too!', 'My stall. My barrow. All of it in splinters!', 'Thieves! They have taken the lot!',
  'Everything I brought up the road, gone.', 'Robbed, under a king\'s own roof!',
];
const BLAME = [
  'An open gate at night! What did you expect?', 'Where were your guards, king under the mountain?', 'No watch, no guard, not so much as a shut door.', 'I do not trade where nobody keeps the gate.',
  'Shut your gate at night - or trade with the bats.', 'Is there no law in this hall? I am going home.',
];
// What a dwarf says who has gone without its cup of mead.
/** What one says who has its cup with the king. */
const CHEER = ['To the king!', 'To the hoard!', 'A cup with the king - that is a day.', 'Long beard to him!', 'And one for the mountain.'];
const DRY = [
  'A dry throat makes a long day.', 'No mead again? Hm.', 'My grandfather dug on mead, not on water.', 'A hall without mead is a hole in the ground.', 'I could do with a cup, that is all I am saying.',
  'Stone dust in the throat, and nothing to wash it down.', 'When is the mead coming, do you know?', 'Ten of us, and not a keg in the house.',
];
// What those who rob shout at a shut gate.
const TAUNTS = [
  'Open up, little diggers!', 'We know what you keep in there!', 'Come out and trade with us!', 'Open, or we break it down!', 'Hiding behind planks, king of moles?',
  'A fine door. It will not always be shut!', 'We can wait. Can you?', 'Hand it over, and nobody gets hurt!', 'We will be back, stone-eaters!',
];

// What a dwarf says to its king when he comes by. `{k}` is his name, `{n}` its own.
const HAIL = [
  'My king.', 'Hail, King {k}!', 'Stone and steel, my king.', 'At your word, sire.', 'The mountain is yours, King {k}.',
  'Long may you reign under stone.', 'A good day to you, sire.', 'King {k}. We keep at it.', 'Your hall grows, my king.',
  'The deep keeps its promises, my king.', 'Sire! Mind your head, the roof is low here.', 'King {k}! It does us good to see you down here.',
];
const HAIL_DIG = ['This rock will not stand long, my king.', 'Good stone here, sire. It rings true.', 'Deeper every day, King {k}.', 'Stand clear of the chips, my king.'];
const HAIL_CARRY = ['Heavy, my king, but it gets where it is going.', 'For your stores, sire.', 'Make way for a full pack, my king!'];
const HAIL_BUILD = ['It will stand a thousand years, my king.', 'Square and true, sire.', 'Every stone in its place, King {k}.'];
const HAIL_IDLE = ['Give the word, my king, and we dig.', 'Point me at a wall, sire.', 'My pick is idle, King {k}. Say where.'];
// What they say to each other, standing about the cask with nothing to do.
const CHAT = [
  'They say the deep rock sings, if you listen for it.',
  'My pick wants a new haft.',
  'Good ale. It could be colder.',
  'Have you seen the size of that seam?',
  'My back remembers every cell of that tunnel.',
  'A hall is no hall without pillars.',
  'I dreamt of gold again.',
  'Who has my good mug?',
  'The valley folk walk as if the roof were sky.',
  'Hard rock today. My arms say so.',
  'Coal dust keeps a beard dark, my mother said.',
  'One more, and then back to it.',
  'A quiet shift.',
  'The king has an eye for a straight wall.',
  'Stone keeps its word. Folk, less so.',
  'Pass the pouch, will you?',
  'That lantern smokes worse than you do.',
  'I heard knocking, down under the third level.',
  'Do not start on the goblins again.',
  'A door is only as good as whoever shuts it.',
  'Mine was the first pick through, mind.',
  'You call that a beard?',
];
// What one says who has to slip past him in a narrow place.
const PARDON = ['By your leave, my king.', 'Your pardon, sire.', 'Begging your pardon, my king: coming by.', 'Mind your toes, sire.', 'If I may pass, my king.'];
/** What a dwarf says when the king walks into it; and what one of the tall folk says. */
const SORRY = ['Sorry, my king!', 'Forgive me, sire - I am in your way.', 'Your pardon, my king. I will shift.', 'Oh! My king. Beg pardon.', 'Out of the king\'s way, you lump - sorry, sire.', 'I did not see you, my king. Sorry!', 'A thousand pardons, sire.'];
const SORRY_TALL = ['Beg pardon, your majesty.', 'Oh - sorry, little king. I did not see you down there.', 'Mind yourself, your majesty. My fault.', 'Pardon me, sire.', 'Sorry, sorry - after you, your majesty.'];
/** What a guard on duty says to him. */
const HAIL_BOW = ['A full quiver, my king.', 'The string is dry and the eye is good, sire.', 'Let them come within forty paces, my king.', '{n} keeps the wall, sire.'];
/** The stands of the watch: a dwarf is posted at each while the gate is kept. */
const isPost = (k: StructKind): boolean => k === 'guard' || k === 'xbow';
const HAIL_GUARD = ['All quiet at the gate, my king.', 'Nothing gets by {n}, sire.', 'The watch is kept, my king.', 'A sharp edge and a shut gate, sire.', 'Eyes on the road, my king.'];
const HAIL_FIRST = ['I am {n}, my king. My pick is yours.', '{n}, sire, at your service and your hall\'s.', 'King {k}! {n}, come to dig for you.'];

/**
 * The cells a dwarf can reach from where it stands: one cell away from it, every way. It is two cells
 * tall, so that is from one below its feet to one above its head, in its own column and the eight round
 * it. The highest come first - a dig is begun at the top - as dx, dy, dz.
 */
const REACH: number[] = [];
for (const dy of [2, 1, 0, -1]) {
  const ring: number[][] = [];
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (!(dy <= 1 && dx === 0 && dz === 0)) ring.push([dx, dy, dz]);
  ring.sort((a, b) => Math.abs(a[0]) + Math.abs(a[2]) - Math.abs(b[0]) - Math.abs(b[2]));
  for (const r of ring) REACH.push(r[0], r[1], r[2]);
}
// The rock under its own feet comes last of all.
REACH.push(0, -1, 0);
/** And what it reaches from another's shoulders, besides. */
const REACH_LIFT: number[] = [];
{
  const ring: number[][] = [];
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) ring.push([dx, DWARF.reachUp + DWARF.lift, dz]);
  ring.sort((a, b) => Math.abs(a[0]) + Math.abs(a[2]) - Math.abs(b[0]) - Math.abs(b[2]));
  for (const r of ring) REACH_LIFT.push(r[0], r[1], r[2]);
}
const SIDE_X = [1, -1, 0, 0];
const SIDE_Z = [0, 0, 1, -1];
/** The eight cells round one. */
const RING_X = [1, -1, 0, 0, 1, 1, -1, -1];
const RING_Z = [0, 0, 1, -1, 1, -1, 1, -1];
/** Places a search may look at in one step of time, over all dwarfs. */
const SEARCH_BUDGET = 9000;
/** How many places are looked at for a way between one of the works and the way in, before it is left as not known. */
const REACH_NODES = 4000;
/** The eight places round one, by twos (x, z). */
const AROUND = [1, 0, -1, 0, 0, 1, 0, -1, 1, 1, 1, -1, -1, 1, -1, -1];
/** Marked rock this far above a cell keeps it from being dug: it may be wanted to stand on. */
const HOLD_HIGH = 32;
/** How long a cell is left alone for the sake of marked rock that would fall with it, from when it was first refused, before it is dug all the same: seconds. */
const DROP_WAIT = 40;
const NB = [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1];

const near = (key: number, d: { x: number; y: number; z: number }): number => Math.abs(keyX(key) - d.x) + Math.abs(keyZ(key) - d.z) + Math.abs(keyY(key) - d.y) * 1.5;
const isLight = (b: number): boolean => b === TORCH || b === LANTERN || b === TORCH_OUT || b === LANTERN_OUT;
/** Coal, iron ore or gold ore in the rock. */
const isSeam = (id: number): boolean => id === COAL || id === IRON || id === GOLD;
/** Nothing stands in it that would be in the way of what is built or laid there: open air, or low growth. */
const isBare = (id: number): boolean => (id & 0x7f) === AIR || (id & 0x7f) === BUSH;
const isWorks = (id: number): boolean => id < 16 || id >= 128 ? (id & 0x7f) === WORKS || (id & 0x7f) === WORKS_LIT || (id & 0x7f) === WORKS_FIRE : false;

/** The player's own dwarf: the king. Where his feet are, and which way he faces. */
export interface King {
  name: string;
  look: number;
  x: number;
  y: number;
  z: number;
  /** The way he faces, as a turn about the upright: nought looks towards -z, into the mountain. */
  face: number;
  /** How far he has walked, for his stride; and how fast he is going, 0..1. */
  stride: number;
  pace: number;
}

/** Where the king stands when he is at the door: just inside it, in the middle of the way. */
/**
 * Where the king stands at the gate: in the middle of the widest of them - which is the middle of a cell
 * of the narrower ones, so that he leaves the other cell of the way free for whoever comes and goes.
 * (`Game.doorX` is the middle of the way through the gate that stands.)
 */
export const DOOR_X = GATE_X + 0.5;
export const DOOR_Z = GATE_Z - 0.45;
/** Where the dwarfs work at a gate that stands, to build the next in its place or to take it down: the rock beside the way in. */
const siteOf = (g: { x: number; y: number }): number => cellKey(g.x - 2, g.y, GATE_Z - 1);

/** A gate that is being built: which, where, and what has been brought for it so far, by kind. */
export interface GatePlan {
  level: number;
  got: number[];
  /** As a `Way` has it: where one stands already it takes the place of that, and elsewhere it is a new way in. */
  x: number;
  y: number;
}

/**
 * A way in through the face of the mountain: a gate - or, of level 0, the hole there was before any. There is one,
 * and for a while two, when a gate is moved: the new one is built, and only when everybody can come in by it can the
 * old one be taken down.
 */
export interface Way {
  /** The cell in the middle of the narrow ones - the way begins one to the left of it - and the level of its floor. */
  x: number;
  y: number;
  level: number;
  /** Shut: the dwarfs push through it, daylight and the king do not. */
  shut: boolean;
  /** Beaten down: its leaves hang open, and it cannot be shut until it is mended. */
  broken: boolean;
  /** How much of its life it has lost to those who beat on it; and when a blow last fell on it, whether it did anything or not. */
  hurt: number;
  hurtAt: number;
  /** How far the leaves stand open, 0..1: they swing to for the one who shuts them, and open for a dwarf who comes up to them. */
  swing: number;
  /** When it was last struck: it shakes. */
  struck: number;
  /** It is to be taken down. */
  remove: boolean;
  /** While there are two: why not everybody can come in by this one - or nothing, if they can. */
  why: string;
}
const newWay = (x: number, y: number): Way => ({ x, y, level: 0, shut: false, broken: false, hurt: 0, hurtAt: -1000, swing: 1, struck: -1000, remove: false, why: '-' });
/** Can a dwarf take this away when told to? */
const removable = (id: number): boolean => DIGGABLE[id] === 1 || (isVoid(id) && (isLight(id & 0x7f) || (id & 0x7f) === LADDER));

export interface Box {
  x0: number;
  y0: number;
  z0: number;
  x1: number;
  y1: number;
  z1: number;
}

/** One layer of a way dug on the slant: the cells opened, and under them the cells cut into a step (none under a landing). */
export interface SlopeLayer {
  open: Box;
  step: Box | null;
  /** The block the step is: stairs, turned the way they climb. */
  stairs: number;
}

/**
 * The layers of a way dug on the slant, from the wall inwards. Its first layer begins at (ax, az) and is
 * `width` cells wide to the right of the way it runs (`dir`: 0..3 for +x, -x, +z, -z); `y0` is the level
 * the one who walks in stands on, and `h` how high the way is. `n` steps climb (above nought) or go down
 * (below it), each a cell further in and a cell higher or lower; after the last comes a landing.
 */
export function slopeLayers(ax: number, az: number, width: number, y0: number, h: number, dir: number, n: number): SlopeLayer[] {
  const dx = STAIR_DX[dir], dz = STAIR_DZ[dir];
  // To the right of the way it runs.
  const px = -dz, pz = dx;
  const up = n > 0;
  const steps = Math.abs(n);
  const out: SlopeLayer[] = [];
  const span = (i: number, ya: number, yb: number): Box => {
    const x = ax + dx * i, z = az + dz * i;
    const xe = x + px * (width - 1), ze = z + pz * (width - 1);
    return { x0: Math.min(x, xe), y0: ya, z0: Math.min(z, ze), x1: Math.max(x, xe), y1: yb, z1: Math.max(z, ze) };
  };
  for (let i = 0; i < steps; i++) {
    // Going up, the step is cut from the foot of the layer; going down, from the floor under it.
    const sy = up ? y0 + i : y0 - 1 - i;
    // The way it climbs: towards the far end going up, back towards the start going down.
    out.push({ open: span(i, sy + 1, sy + h), step: span(i, sy, sy), stairs: STAIRS + (up ? dir : dir ^ 1) });
  }
  const ly = up ? y0 + steps : y0 - steps;
  out.push({ open: span(steps, ly, ly + h - 1), step: null, stairs: 0 });
  return out;
}

/** A stroke of the axe, in seconds: a tree is felled a stroke at a time. */
const FELL_STROKE = 0.5;
/** How far a step up or down has got, by how far the move has: taken in the first or the last half of it, as a foot would. */
const foot = (rise: number, s: number): number => (rise > 0 ? Math.min(1, s * 1.8) : Math.max(0, s * 1.8 - 0.8));

/** Nothing agreed on yet. */
const dealings = (): Dealings & { due: number[] } => {
  const none = (): number[] => new Array(TRADES.length).fill(0);
  return { asked: none(), got: none(), coming: none(), due: none() };
};

/** Something laid out four-square that faces one of four ways: the market, or where one would stand. */
interface Frame {
  x: number;
  z: number;
  sx: number;
  sz: number;
  dir: number;
}

/** One who waits to be lifted: where, since when, and who has said it will come. */
interface Call {
  x: number;
  y: number;
  z: number;
  at: number;
  helper: number;
}

/** How near a point comes to a stretch of a line, on the flat. */
function segPoint(ax: number, az: number, bx: number, bz: number, px: number, pz: number): number {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0;
  return Math.hypot(ax + dx * t - px, az + dz * t - pz);
}

/** How near two stretches of line come to each other, on the flat: nought where they cross. */
function segSeg(ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number): number {
  const o = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number): number => (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
  const o1 = o(ax, az, bx, bz, cx, cz), o2 = o(ax, az, bx, bz, dx, dz), o3 = o(cx, cz, dx, dz, ax, az), o4 = o(cx, cz, dx, dz, bx, bz);
  if (o1 * o2 < 0 && o3 * o4 < 0) return 0;
  return Math.min(segPoint(ax, az, bx, bz, cx, cz), segPoint(ax, az, bx, bz, dx, dz), segPoint(cx, cz, dx, dz, ax, az), segPoint(cx, cz, dx, dz, bx, bz));
}

export class Game {
  readonly world: World;
  readonly nav: Nav;
  /** A second finder of ways, for asking "what if this were gone?" in the middle of a search. */
  private readonly probe: Nav;
  readonly support: Support;
  readonly rng: RNG;
  readonly dwarfs: Dwarf[] = [];
  /** Someone at the gate, asking to come in - or on the way there, or going away again. */
  visitors: Dwarf[] = [];
  /** True while they stand at the gate waiting for an answer, all of them. */
  knocking = false;
  private knockLeft = 0;
  /** How many are to come yet, of those whose day it has been; the last day whose newcomers were counted in; how many of them are to set out now, which way they come from, and when that is looked at again. */
  joinOwed = 0;
  joinDay = 1;
  private joinSend = 0;
  private joinSide = 0;
  private joinNext = 0;
  time = 0;

  // What has been asked for.
  readonly builds = new Map<number, BuildPlan>();
  /** Rock that is to be left as stairs when it is cut. */
  readonly carve = new Map<number, number>();
  /** Places a dwarf is wanted at: things to build, furnaces to feed, lights to fill, benches to work at. */
  readonly sites = new MarkSet(() => this.workVersion++);
  /** Marked for taking away, and not a cube of rock (so the mark has to be drawn some other way). */
  readonly removals = new Set<number>();
  /**
   * Ladders the dwarfs made fast for their own work, a rung to a cell: they are taken down again when
   * the work is done. (One that was asked for is not among them, and stays.)
   */
  readonly rigged = new Set<number>();
  /** The foot of the one that is marked to come down, or -1; and when it was marked. */
  private unrig = -1;
  /** Is it coming down from its top - where it goes down into a place that is left - and not from its foot? */
  private unrigTop = false;
  private unrigAt = 0;
  /** When each of them was last wanted, by its lowest rung. */
  private readonly rungUse = new Map<number, number>();
  /** Things to make at the bench that the player has asked for, over and above what is planned. */
  readonly orders = new Int32Array(R_COUNT);

  // What there is.
  readonly structs = new Map<number, Struct>();
  /** Every cell of a stockpile, a bench or a furnace - planned or standing. */
  readonly structAt = new Map<number, Struct>();
  market: Struct | null = null;
  readonly traders: Trader[] = [];
  /** Stalls that have been broken up, and lie where they stood: the place, and the looks of whoever kept it. */
  readonly wrecks = new Map<number, number>();
  /** When one of those at the gate last shouted. */
  private raidShout = -1000;
  nextTrader = 0;
  /** Whose turn it is among the TRADES: each trader who sets out for the market deals in the next of them. */
  private dealTurn = 0;
  /** The day the lone merchant last came by. */
  pedlarDay = 0;
  stallTurn = 0;
  readonly piles = new Map<number, Pile>();
  /**
   * What lies about on the floor, by cell: how many of each kind of thing. It is set down where a dwarf
   * stood with a full pack and no stockpile to take it to, and carried in when there is one.
   */
  readonly heaps = new Map<number, number[]>();
  /** The heaps that hold something a stockpile has room for: work for whoever tidies up. */
  readonly litter = new MarkSet(() => this.workVersion++);
  /** Every cell of a stockpile that stands and is not being taken down: where a full pack is carried to. */
  private readonly yardCells = new MarkSet();
  /** Where things can be fetched from: stockpiles, heaps on the floor, and furnaces with bars on the plate. */
  readonly stores = new MarkSet(() => this.workVersion++);
  readonly total = new Int32Array(R_COUNT);
  readonly reserved = new Int32Array(R_COUNT);
  readonly lights = new Map<number, Light>();

  private readonly claims = new Map<number, number>();
  /** The place each mover has laid claim to, to stop in: cell to who. */
  private readonly spots = new Map<number, number>();
  /** Who is in each cell: by the cell their feet are in, or are going into. */
  private readonly occ = new Map<number, Mover>();
  /** How many are on their way through each cell: counted once in a step of time, when it is first asked for. */
  private readonly load = new Map<number, number>();
  private loadAt = -1;
  /** What the rules of the road have had to do, counted: for the checks. */
  readonly traffic = { swap: 0, round: 0, ring: 0, yielded: 0, gaveUp: 0, cleared: 0, metered: 0 };
  /** The king, as one who stands in the way: he is gone round, and nobody asks him to move. */
  private readonly kingM: Mover = {
    id: KING_ID, tall: false, place: -1, side: 0, bumpAt: -1, bumpT: 0, bumpN: 0, barT: -1, stepT: -1000, roundT: -1000, swapId: -1, swapT: -1000, astray: false, crowded: false, pass: -1, ex: 0, ez: 0, efx: 0, efz: 0, via: null, viaOf: null, noKey: -1, noT: -1, nox: 0, noz: 0, sx: 0, sz: 0, lx: 0, lz: 0, turn: 0, pushT: 0, pushed: 0, sorryAt: -1000, thinT: -1000,
    x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, mt: 0, md: 0, rx: 0, ry: 0, rz: 0, ox: 0, oy: 0, oz: 0, face: 0, path: [], pi: 0,
  };
  private kingKey = -1;
  private lastPardon = -1000;
  /** How far the king leans out of the way of one who slips past him, while he stands where he was left. */
  kingLx = 0;
  kingLz = 0;
  private readonly cellsA: number[] = [];
  private readonly cellsB: number[] = [];
  /** Trees that are to be felled, by the cell they stand in: how many seconds of work have gone into each. */
  readonly fells = new Map<number, number>();
  /** The road has put out a branch to the gate. */
  branch = false;
  private readonly calls = new Map<number, Call>();
  /** Cells that may not be dug just now - it would cut somebody off - and until when; and how often each has been refused. */
  private readonly keep = new Map<number, number>();
  private readonly keepN = new Map<number, number>();
  /** When a cell was first left alone because marked rock would have come down with it. */
  private readonly dropSince = new Map<number, number>();
  /** Cells that are left alone for now because marked rock would come down with them. */
  private readonly keepDrop = new Set<number>();
  events: GameEvent[] = [];
  /** The camera may go inside. */
  unlocked = false;
  /** The ways in: the first is the one the folk of the valley come by, and those who mean no good, and that is kept. */
  gates: Way[] = [newWay(GATE_X, GROUND)];
  get way(): Way {
    return this.gates[0];
  }

  /** How much of a gate there is at it: 0 none - a hole in the cliff - and then 1 to 5, as `GATES` has them. */
  get gateLevel(): number {
    return this.way.level;
  }
  set gateLevel(n: number) {
    this.way.level = n;
  }
  /** The next gate, if it is being built. */
  gatePlan: GatePlan | null = null;
  /** What is so of the gate at the first of the ways: see `Way`. */
  get gateBroken(): boolean {
    return this.way.broken;
  }
  set gateBroken(on: boolean) {
    this.way.broken = on;
  }
  get gateHurt(): number {
    return this.way.hurt;
  }
  set gateHurt(n: number) {
    this.way.hurt = n;
  }
  get gateHurtAt(): number {
    return this.way.hurtAt;
  }
  set gateHurtAt(t: number) {
    this.way.hurtAt = t;
  }
  get gateStruck(): number {
    return this.way.struck;
  }
  set gateStruck(t: number) {
    this.way.struck = t;
  }
  private waysAt = -1000;
  /** The cells the dwarfs work at the gate from that is being built. */
  private readonly gateSites = new Set<number>();
  /** Blocks that were asked for in a way in, and not set: for saying so. */
  waySpared = 0;
  /** When it was last said that the tall folk cannot get in at so low a gate. */
  private lowSaid = -1000;
  get gateShut(): boolean {
    return this.way.shut;
  }
  set gateShut(on: boolean) {
    this.way.shut = on;
  }
  get gateSwing(): number {
    return this.way.swing;
  }
  set gateSwing(n: number) {
    this.way.swing = n;
  }
  /** The hour: 0 at sunrise, DAY.light at nightfall, and 1 - which is 0 again - at the next sunrise. And the days that have gone. */
  hour = DAY.start;
  days = 0;
  /** The dwarfs keep the gate: one of them runs to shut it at nightfall, and to open it at daybreak. */
  gateKept = false;
  /** What the gate is wanted to be by whoever keeps it: 1 shut, 0 open, -1 as it is. */
  private gateWant = -1;
  /** Who shut the gate: 0 the king, or nobody; 1 whoever keeps it, for the night; 2 a guard, on somebody coming. */
  gateBy = 0;
  /** The market was robbed in the night: nobody comes to trade the day after. */
  robbed = false;
  /** When those who rob set out, or -1; how many of them are still to come; and which end of the road they come from. */
  private raidAt = -1;
  /** When word of them came: the wait for them is counted from then. */
  raidFrom = 0;
  /** What they do tonight: nothing, come to the gate, or keep to the woods and come only if it stands open. */
  raidMode = 0;
  /** For the checks, and to show it: what they do every night, whatever the dice say. -1 leaves it to the dice. */
  raidFix = -1;
  private raidSide = 0;
  /** What has been said of them this night, a bit for each thing, so that it is said once. */
  private raidSaid = 0;
  private raidNext = 0;
  /** Furnaces that want a dwarf and have none: counted once a second. */
  private coinCalls = 0;
  /** The dwarfs go armed: each takes a set of arms from a rack, and keeps it on. If not, they take them back. */
  muster = false;
  /** Weapon racks that want a dwarf and have none; and what has been said about arms, so that it is said once. */
  private rackCalls = 0;
  /** A rack that has room for a set is in somebody's hands. */
  private rackBusy = false;
  private benchCalls = 0;
  /** How many dwarfs the king takes with him when he goes armed: so many, where there are sets and dwarfs for them. None, and he goes by himself. */
  bandSize: number = WAR.all;
  /** The king goes armed by himself: under arms, but no dwarf is called from its work. */
  get alone(): boolean {
    return this.muster && this.bandSize === 0;
  }
  /** The block has its shields up: the wall. Down, it marches. */
  wall = false;
  private saidArms = false;
  private saidRack = false;
  king: King = { name: '', look: 0, x: DOOR_X, y: GROUND, z: DOOR_Z, face: Math.PI, stride: 0, pace: 0 };
  /**
   * For a scene that is played and not lived - the opening: what the king is shown to be at where he stands
   * (as a dwarf's `act`; -1 nothing), the count his pick swings by, and what he does with his hands (as a
   * dwarf's `rest`). The game itself never sets them, and they are not kept.
   */
  kingAct = -1;
  kingSwing = 0;
  kingRest = 0;
  /** The king is about, under the mountain: the dwarfs greet him as he passes. */
  kingIn = false;
  /** The king has a cup of mead in his hand: the seconds of it that are left (0: he has none), and the cask it is of. */
  kingCup = 0;
  kingCupOf = -1;
  private cupX = 0;
  private cupZ = 0;
  private cupT = 0;
  private cupSaid = -1000;
  /** Coal kept back from the furnaces, so that smelting never puts the lights out. */
  keptCoal = 0;
  /** The lowest level dug to, in levels below the gate. */
  deepest = 0;
  /** How far in from the gate the digging has got, in cells: ten of them open the mountain to the camera. */
  reach = 0;
  dug = 0;
  /** Trees felled. */
  felled = 0;
  /** Count up whenever plans, stores or works change, for whoever draws them. */
  planVersion = 0;
  storeVersion = 0;
  structVersion = 0;

  private nextId = 1;
  /** Which kinds of thing the stockpiles still have room for. */
  private readonly room = new Uint8Array(R_COUNT);
  /** Pieces planned that want something made at the bench, by kind of thing. */
  private readonly planned = new Int32Array(R_COUNT);
  /** When a dwarf last wanted a ladder and there was none. */
  private ladderWant = -1000;
  /** How many more ladders a way out of a hole wants than there are, and when that was found. */
  private ladderMore = 0;
  private ladderMoreAt = -1000;
  private lastHint = -1000;
  private lastHail = -1000;
  /** Counts up whenever anything changes that could make work for an idle dwarf. */
  private workVersion = 0;
  private turn = 0;
  /**
   * Places of the stockpiles with nothing on them, and how many of those rock leaves bare for other things:
   * rock is the one thing there is always more of, and it would soon leave room for nothing else.
   */
  private bareCells = 0;
  private bareKeep = 4;
  /** The works are looked at one a second, for a way to each: which is next. And the place just inside the way in that the ways are looked for from. */
  private reachTurn = 0;
  private homeAt = -1;
  /** No way on foot leads to the treasury chest: coins are neither brought to it nor fetched from it. */
  chestLost = false;
  private lostSaid = -1000;
  /** Where each of the works that cannot be got to stands, for the mark that is drawn over it: the middle of it, and how high it is. */
  lostMarks: { id: number; x: number; y: number; z: number }[] = [];
  /** Set by a search that passed work it could not take because someone else was at it. */
  private sawBusy = false;
  /** Set by a search for work that found it by a way that wants ladders put up. */
  /** What `held` said of a cell, until anything is dug, built or marked. */
  private readonly heldMemo = new Map<number, boolean>();
  private readonly dropMemo = new Map<number, boolean>();
  private readonly stepMemo = new Map<number, boolean>();
  private viaRig = false;
  /** Why the cell last asked about may not go: somebody would be cut off (1), things would be out of reach (2), or rock that is still to be dug (3). */
  private cutWhy = 1;
  /** The dig last found wants a ladder hung first, and the dwarf has none: there are some in the stores. */
  /**
   * A hole that wants a ladder way to the rest of the hold: when that was last found, a place in it, and
   * whether somebody is shut in there. Where the new rungs are to go, once one of them has looked.
   */
  private wayWant = -1000;
  private wayFrom = -1;
  private wayUrgent = false;
  private wayPlan: Set<number> | null = null;
  private wayPlanAt = -1000;
  /** When a ladder way was last looked for, by anybody: not everybody looks in the same step of time. */
  private wayLook = -1000;
  private readonly wayKnown = new Set<number>();
  /** Cells that were not dug because they are somebody's way out, and when: nothing brings them down either. */
  private readonly stepKept = new Map<number, number>();
  /** When ladders were last wanted and none could be had: pieces that hang about unused are taken down then. */
  private ladderShort = -1000;
  private readonly wayPart = new Set<number>();
  private readonly wayReal = new Set<number>();
  private wantLadder = false;
  /** Set by `underOk`: it may cut the rock from under its feet only once it hangs on a ladder there. */
  private mustRig = false;
  /** The rock under its feet may go only if a ladder is hung in its place at once: it is what others get on to the ladder by. */
  private rigUnder = false;
  /** For each kind of search: how many, places looked at, and how many found nothing. */
  readonly searchLog: Record<string, number[]> = {};
  private readonly revealQ: number[] = [];
  private revealHead = 0;
  private second = 0;
  private half = 0;
  private lastFull = -1000;
  /** It has been said that there is no stockpile. */
  private saidNoYard = false;
  private searchNodes = 0;

  // What the search goals look at.
  private seeker!: Dwarf;
  private seekNeed: number[] = [];
  private seekLift = false;
  /** Set while a way is looked for to what is to be built only: nothing that is to be dug is a goal then. */
  private sitesOnly = false;
  /** What the king has bidden, in the order he bade it: see `Bidding`. */
  readonly biddings: Bidding[] = [];
  private biddingsAt = -1000;
  /** Set while work is looked for at a bidding that has not its share of dwarfs: work at one that has is passed over then. */
  private fairOn = false;
  private fairShare = 0;
  private readonly fairLoad = new Map<Bidding, number>();
  /** When anybody last looked in vain for something lying about to carry in. */
  private tidyLost = -1000;
  /** When a place to be lifted from was last looked for and not found. */
  private liftFail = -1000;
  private hit = 0;
  private readonly goalJob: GoalFn;
  private readonly goalSource: GoalFn;
  private readonly goalDrop: GoalFn;
  private readonly goalLitter: GoalFn;
  // What the asking "what if this were gone?" looks for.
  private readonly cutX = new Int32Array(24);
  private readonly cutY = new Int32Array(24);
  private readonly cutZ = new Int32Array(24);
  private readonly cutGot = new Uint8Array(24);
  private cutN = 0;
  private cutLeft = 0;
  private readonly goalCut: GoalFn;

  /**
   * `sealed`: the game begins with its opening, in which the dwarfs come to the mountain and cut the cleft
   * themselves - so the foot of the cliff is whole rock still (see `openCleft`).
   */
  constructor(readonly seed: number, fresh = true, land?: number, sealed = false, dens?: ConstructorParameters<typeof World>[2]) {
    this.sealed = fresh && sealed;
    this.world = new World(seed, land, dens);
    this.dens = this.world.gen.dens.map((site, n) => ({ n, site, shape: this.world.gen.denShapes[n], found: false, at: 0, manned: false, done: false, goblins: DEN.goblins, troll: WAR.troll.hp, out: -1 }));
    this.nav = new Nav(this.world);
    this.probe = new Nav(this.world);
    this.rng = new RNG(seed ^ 0x5bd1e995);
    this.support = new Support(this.world, {
      onFall: (x, y, z, first) => this.events.push({ type: 'fall', x, y, z, first }),
      onLand: (x, y, z, id, wasDug) => this.landed(x, y, z, id, wasDug),
      random: () => this.rng.next(),
    });
    this.world.onChange((x, y, z, was, now) => this.changed(x, y, z, was, now));
    // The rock the gate is set in, and that the next gate will be cut out of, is not dug.
    this.world.dig.guard = (x, y, z) => {
      if (!this.gateRock(x, y, z)) return true;
      this.gateSpared++;
      return false;
    };
    let kept = -1;
    this.nav.note = {
      keep: () => void (kept = this.hit),
      back: () => void (this.hit = kept),
    };
    this.goalJob = (x, y, z) => (this.wary(x, y, z) ? 0 : this.jobAt(x, y, z));
    this.goalSource = (x, y, z) => (this.wary(x, y, z) ? 0 : this.sourceAt(x, y, z));
    this.goalDrop = (x, y, z) => (this.wary(x, y, z) ? 0 : this.dropAt(x, y, z));
    this.goalLitter = (x, y, z) => (this.wary(x, y, z) ? 0 : this.litterAt(x, y, z));
    this.goalCut = (x, y, z) => {
      if (this.wary(x, y, z)) return 0;
      for (let i = 0; i < this.cutN; i++) {
        if (!this.cutGot[i] && this.cutX[i] === x && this.cutY[i] === y && this.cutZ[i] === z) {
          this.cutGot[i] = 1;
          if (--this.cutLeft === 0) return 1;
        }
      }
      return 0;
    };
    if (fresh) this.settle();
  }

  // ---- the beginning -----------------------------------------------------------------------------------

  /**
   * The foot of the cliff is whole rock still: the game is to begin with its opening, and the cleft is cut
   * in that. (Never true of a game that is being played: the opening ends with all of it cut.)
   */
  sealed = false;

  /**
   * The cells of the cleft the game begins with - two wide, two high and two deep, in the foot of the cliff
   * - in the order they are cut in: the four in the face of the cliff, from the top, and then the four behind them.
   */
  static cleft(): [number, number, number][] {
    const out: [number, number, number][] = [];
    const first = GATES[0];
    for (let z = GATE_Z - 1; z >= GATE_Z - 2; z--) {
      for (let y = GROUND + first.h - 1; y >= GROUND; y--) {
        for (let x = GATE_X - 1; x < GATE_X - 1 + first.w; x++) out.push([x, y, z]);
      }
    }
    return out;
  }

  /**
   * Cut the cleft: so many of its cells as are still rock, in their order - or, asked for no number, all of
   * them: and then it is sealed no longer, and the game can begin.
   */
  openCleft(n = Infinity): void {
    const all = n === Infinity;
    const w = this.world;
    for (const [x, y, z] of Game.cleft()) {
      if (n <= 0) break;
      if (!SOLID[w.get(x, y, z)]) continue;
      w.set(x, y, z, AIR | DUG);
      n--;
    }
    if (all) {
      this.sealed = false;
      // (Nothing of the cutting is news to a game that has not begun.)
      this.events.length = 0;
    }
    this.structVersion++;
  }

  /** A hole in the foot of the cliff, and on the road before it five dwarfs, with what they brought set down beside them. */
  private settle(): void {
    const y0 = GROUND, gx = GATE_X;
    // There is no gate: that is theirs to build. What is there is a cleft two wide, two high and two
    // deep - and solid rock behind it. (Where the game begins with its opening, they cut it in that.)
    if (!this.sealed) this.openCleft();
    // No camp, no fire, no stockpile: they have come up the road and stopped where it passes the gate.
    const spots = [[-2, 0], [0, -1], [2, 0], [-1, 1], [1, 1], [3, -1]];
    for (let k = 0; k < DWARF.start; k++) {
      const [dx, dz] = spots[k % spots.length];
      const d = this.makeDwarf(gx + dx, y0, ROAD_Z + dz);
      // They look up at the gate.
      d.face = Math.atan2(-dx * 0.2, -1);
      this.dwarfs.push(d);
      this.go(d, []);
    }
    // What they carried lies beside the road: there is nowhere else to put it yet.
    this.takeStock();
    const lay = [[4, 2], [4, 2], [5, 2], [4, 3], [4, 3]];
    START_KIT.forEach(([kind, n], i) => this.layDown(gx + lay[i % lay.length][0], y0, ROAD_Z + lay[i % lay.length][1], kind, n));
    // The king: one of them, who has gone in at the gate before the rest.
    const used = new Set(this.dwarfs.map((d) => d.name));
    const free = NAMES.filter((n) => !used.has(n));
    this.king.name = free[this.rng.int(free.length)];
    this.king.look = this.rng.int(1 << 30);
    this.events.length = 0;
  }

  /** Which day it is: the first is 1. */
  get day(): number {
    return Math.floor(this.time / DAY.len + DAY.start) + 1;
  }

  /** Is it night? */
  get night(): boolean {
    return this.hour >= DAY.light;
  }

  /** The middle of the way in, across it: of the gate that stands, or of the hole there was before any. */
  get doorX(): number {
    return this.way.x - 1 + GATES[this.gateLevel].w / 2;
  }

  /** The cells of the way through a gate, in the face of the cliff: from x0 to x1 across, and so many high. */
  gateSpan(level = this.gateLevel, x = this.way.x): { x0: number; x1: number; h: number } {
    const def = GATES[level];
    return { x0: x - 1, x1: x - 2 + def.w, h: def.h };
  }

  /** The way in this cell is a part of - in the face of the cliff, or right behind it if `deep` - or null. */
  gateAt(x: number, y: number, z: number, deep = false): Way | null {
    if (z !== GATE_Z - 1 && !(deep && z === GATE_Z - 2)) return null;
    for (const g of this.gates) {
      const { x0, x1, h } = this.gateSpan(g.level, g.x);
      if (x >= x0 && x <= x1 && y >= g.y && y < g.y + h) return g;
    }
    return null;
  }

  /** Is this cell in the way through a gate that is shut? */
  private shutAt(x: number, y: number, z: number): boolean {
    return this.gateAt(x, y, z)?.shut === true;
  }

  /** Is this gate down, while the next is built in its place? */
  wayDown(g: Way): boolean {
    const plan = this.gatePlan;
    return plan !== null && g.level > 0 && plan.x === g.x && plan.y === g.y;
  }

  /** Where the king stands at the gate, as `DOOR_X` has it for the first there is. */
  get kingDoor(): { x: number; y: number; z: number } {
    return { x: this.way.x + 0.5, y: this.way.y, z: DOOR_Z };
  }

  // ---- the king's own pick -----------------------------------------------------------------------------

  /** The cell the king has his own pick in, or -1; how long he has been at it, and how long it takes. */
  kingDigAt = -1;
  kingDigT = 0;
  kingDigOf = 1;
  private kingBlow = 0;

  /** Why the king cannot put his own pick to a cell - or nothing, if he can. */
  kingDigWhy(x: number, y: number, z: number): string {
    const w = this.world;
    if (!w.inWorld(x, y, z)) return 'There is nothing there';
    const id = w.get(x, y, z);
    if (!SOLID[id] || !DIGGABLE[id]) return isVoid(id) ? 'There is nothing there to dig' : 'His pick will not bite on that';
    const k = this.king;
    const kx = Math.floor(k.x), ky = Math.floor(k.y + 0.01), kz = Math.floor(k.z);
    if (Math.abs(x - kx) > KING_DIG.reach || Math.abs(z - kz) > KING_DIG.reach || y - ky < KING_DIG.down || y - ky > KING_DIG.up) return 'Out of his reach';
    if (this.gateRock(x, y, z)) return 'That rock is the gate\'s: it is left standing';
    const key = cellKey(x, y, z);
    if (this.structAt.has(key) || this.structAt.has(key + 65536)) return 'Something stands there: take that down first';
    return '';
  }

  /** The king sets his own pick to a cell. Says why not, or nothing if he has begun. */
  kingDig(x: number, y: number, z: number): string {
    const why = this.kingDigWhy(x, y, z);
    if (why) return why;
    const key = cellKey(x, y, z);
    if (this.kingDigAt === key) return '';
    const id = this.world.get(x, y, z);
    this.kingDigAt = key;
    this.kingDigT = 0;
    this.kingDigOf = Math.max(0.5, (HARD[id] || 1.2) * (1 + (GROUND - y) / 2500) * KING_DIG.slow);
    this.kingBlow = 0;
    return '';
  }

  /** He lets it be. */
  kingDigStop(): void {
    this.kingDigAt = -1;
  }

  /** A step of time at the cell the king is digging: when he has done, it is dug, and what was in it lies at his feet. */
  private kingDigs(dt: number): void {
    const key = this.kingDigAt;
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    // He has walked off from it, or it has gone: he is at it no more.
    if (this.kingDigWhy(x, y, z)) {
      this.kingDigAt = -1;
      return;
    }
    this.kingDigT += dt;
    this.kingBlow -= dt;
    if (this.kingBlow <= 0) {
      this.kingBlow = KING_DIG.blowEvery;
      this.events.push({ type: 'swing', x, y, z });
    }
    if (this.kingDigT < this.kingDigOf) return;
    this.kingDigAt = -1;
    this.digCell(null, key);
    this.ordered();
  }

  /** Rock that is the gate's: what it is set in, its sill, and what the next of them will be cut out of. */
  /** How many cells of the rock about the way in have been asked for and left standing: for saying so. */
  gateSpared = 0;

  private gateRock(x: number, y: number, z: number): boolean {
    if (z !== GATE_Z - 1 || NATURAL[this.world.get(x, y, z)] !== 1) return false;
    const of = (g: { x: number; y: number }): boolean => x >= g.x - 2 && x <= g.x + 2 && y >= g.y - 1 && y <= g.y + 5;
    return this.gates.some(of) || (this.gatePlan !== null && of(this.gatePlan));
  }

  /** The next gate there is to build, if the greatest does not stand yet. */
  get nextGate(): (typeof GATES)[number] | null {
    return this.gateLevel + 1 < GATES.length ? GATES[this.gateLevel + 1] : null;
  }

  /**
   * The gate that stood is down, while the next is built in its place: the old one is taken out first.
   * Until the new one hangs the way in stands open - to those of the mountain, and to whoever comes.
   */
  get gateDown(): boolean {
    return this.wayDown(this.way);
  }

  /** What is against a new way in here, in the face of the cliff, its floor at this height - or nothing. */
  gateWhy(x: number, y: number): string {
    const w = this.world, up = y - GROUND;
    if (this.gates.length > 1) return 'Two entrances stand already: take the old one down first';
    if (up < 0 || up > GATE.rise) return `An entrance can be built from 0 to ${GATE.rise} above the road`;
    if (Math.abs(x - GATE_X) > FACE_HALF - 3) return 'The face of the mountain is not even enough there';
    for (const g of this.gates) if (Math.abs(x - g.x) < GATE.beside && Math.abs(y - g.y) < GATE.over) return `Too near the entrance that stands: ${GATE.beside} beside it, or ${GATE.over} above it`;
    const { x0, x1, h } = this.gateSpan(Math.max(1, this.gateLevel), x);
    for (let cy = y - 1; cy <= y + h; cy++) {
      for (let cx = x0 - 1; cx <= x1 + 1; cx++) {
        const way = cx >= x0 && cx <= x1 && cy >= y && cy < y + h, here = w.get(cx, cy, GATE_Z - 1);
        if (this.structAt.has(cellKey(cx, cy, GATE_Z - 1)) || this.structAt.has(cellKey(cx, cy, GATE_Z - 2))) return 'Something is built there';
        if (!way) {
          if (!SOLID[here]) return 'It wants rock to either side of it, over its head and under its floor';
          continue;
        }
        if (!PASS[w.get(cx, cy, GATE_Z)]) return 'Something stands before it there: that has to be taken away first';
        for (const z of [GATE_Z - 1, GATE_Z - 2]) {
          const id = w.get(cx, cy, z);
          if (!isVoid(id) && !NATURAL[id] && id !== RUBBLE) return 'Blocks are built in the way there: take them down first';
        }
      }
    }
    return '';
  }

  /** The level a new way in would have its floor at, pointed at from here: that of a ledge before it or of a tunnel behind it, if there is one just by. */
  gateFloor(x: number, y: number): number {
    const w = this.world;
    for (const z of [GATE_Z, GATE_Z - 3]) {
      for (const dy of [0, -1, 1, -2]) {
        const f = y + dy;
        if (f < GROUND || f > GROUND + GATE.rise) continue;
        if (SOLID[w.get(x, f - 1, z)] && PASS[w.get(x, f, z)] && PASS[w.get(x, f + 1, z)]) return f;
      }
    }
    return y;
  }

  /**
   * Have a gate built: the next, in the place of the one that stands here - or, where none does, a new way in
   * with a gate like the one there is. Says what is against it, or nothing if the dwarfs are to set about it.
   */
  planGate(x = this.way.x, y = this.way.y): string {
    if (this.gatePlan) return `The ${GATES[this.gatePlan.level].name.toLowerCase()} is being built already.`;
    const at = this.gates.find((g) => g.x === x && g.y === y);
    const level = at ? at.level + 1 : Math.max(1, this.gateLevel);
    if (at) {
      if (level >= GATES.length) return 'The great gate stands: there is none greater to build.';
      // The gate that stands is taken down to make room: from now until the new one hangs, the way is open.
      if (at.level > 0) {
        if (at === this.way) this.gateWant = -1;
        this.swingGate([at], false, 'builders');
      }
      if (at.remove) this.keepWay(at);
    } else {
      const why = this.gateWhy(x, y);
      if (why) return why + '.';
    }
    this.gatePlan = { level, got: new Array(R_COUNT).fill(0), x, y };
    this.markGate();
    this.planVersion++;
    this.structVersion++;
    this.ordered();
    return '';
  }

  /**
   * The cells the gate that is being built is worked at from: where one stands, the rock beside the way; for a new
   * way in all the foot of it, since it may be come at from a ledge before it as well as from a tunnel behind it.
   */
  private markGate(): void {
    for (const k of this.gateSites) this.sites.set(keyX(k), keyY(k), keyZ(k), false);
    this.gateSites.clear();
    const plan = this.gatePlan;
    if (!plan) return;
    if (this.gates.some((g) => g.x === plan.x && g.y === plan.y)) this.gateSites.add(siteOf(plan));
    else for (let x = plan.x - 2; x <= plan.x + 2; x++) for (const z of [GATE_Z - 1, GATE_Z - 2]) this.gateSites.add(cellKey(x, plan.y, z));
    for (const k of this.gateSites) this.sites.set(keyX(k), keyY(k), keyZ(k), true);
  }

  /** The gate that was being built is not to be, after all: what was brought for it is laid down before it. */
  cancelGate(): boolean {
    const plan = this.gatePlan;
    if (!plan) return false;
    this.gatePlan = null;
    this.markGate();
    const by = this.nav.nearestStand(plan.x + 3, plan.y, GATE_Z + 1, 4) ?? this.nav.nearestStand(plan.x, plan.y, GATE_Z - 3, 4) ?? [this.way.x + 3, this.way.y, GATE_Z + 1];
    for (let k = 0; k < R_COUNT; k++) if (plan.got[k] > 0) this.layDown(by[0], by[1], by[2], k, plan.got[k]);
    this.planVersion++;
    this.structVersion++;
    // The gate that was taken down is hung again as it was: and kept by night, somebody runs to shut it.
    if (this.gateLevel > 0 && this.gateKept && this.night && !this.gateBroken) this.gateWant = 1;
    return true;
  }

  /** How much of what the gate being built costs has been brought: 0 to 1. */
  get gateDone(): number {
    const plan = this.gatePlan;
    if (!plan) return 0;
    let all = 0, got = 0;
    for (const [k, n] of GATES[plan.level].cost) {
      all += n;
      got += Math.min(n, plan.got[k]);
    }
    return all > 0 ? got / all : 1;
  }

  /** What a dwarf could bring now for the gate that is being built - a pack of it at most - or null if nothing. */
  private gateNeed(d: Dwarf): number[] | null {
    const plan = this.gatePlan;
    if (!plan) return null;
    const need = new Array(R_COUNT).fill(0);
    let room = DWARF.pack, any = false;
    for (const [k, n] of GATES[plan.level].cost) {
      const bring = Math.min(n - plan.got[k], room, d.pack[k] + this.avail(k));
      if (bring <= 0) continue;
      need[k] = bring;
      room -= bring;
      any = true;
    }
    return any ? need : null;
  }

  /**
   * A gate stands, of this level: the way through is cut to its size, in the face of the cliff and a cell
   * behind it, and the great gate is framed in carved stone. (Called from outside only to set a scene.)
   */
  raiseGate(level: number, x = this.way.x, y = this.way.y): void {
    const w = this.world;
    level = Math.max(0, Math.min(GATES.length - 1, level));
    let g = this.gates.find((o) => o.x === x && o.y === y);
    // (A new way in is kept as the other is: shut, if that is shut.)
    const shut = g ? g.shut : this.way.shut;
    if (!g) {
      g = newWay(x, y);
      this.gates.push(g);
      this.waysAt = -1000;
    }
    if (g.shut) this.bar(g, false);
    g.level = level;
    g.shut = false;
    g.broken = false;
    g.hurt = 0;
    this.gatePlan = null;
    this.markGate();
    const gz = GATE_Z - 1, y0 = y;
    const { x0, x1, h } = this.gateSpan(level, x);
    for (let z = gz; z >= gz - 1; z--) {
      for (let x = x0; x <= x1; x++) {
        for (let y = y0; y < y0 + h; y++) {
          const here = w.get(x, y, z);
          // The rock is cut away. What the dwarfs themselves have built in the way stays: that is theirs to take down.
          if (!isVoid(here) && (NATURAL[here] || here === RUBBLE)) w.set(x, y, z, AIR | DUG);
        }
        if (level >= 3 && NATURAL[w.get(x, y0 - 1, z)]) w.set(x, y0 - 1, z, GATEWORK);
      }
    }
    if (level >= 3) {
      const stone = (x: number, y: number, id: number): void => {
        if (NATURAL[w.get(x, y, gz)]) w.set(x, y, gz, id);
      };
      for (let y = y0; y <= y0 + 4; y++) for (const x of [x0 - 1, x1 + 1]) stone(x, y, GATEWORK);
      for (let x = x0 - 1; x <= x1 + 1; x++) stone(x, y0 + 4, GATEWORK);
      for (let x = x0; x <= x1; x++) stone(x, y0 + 5, GATEWORK);
    }
    if (level > 0 && shut) {
      g.shut = true;
      this.bar(g, true);
    }
    if (this.gateLevel < 1) {
      this.gateKept = false;
      this.gateWant = -1;
    } else if (g === this.way && this.gateKept && this.night && !this.gateShut) this.gateWant = 1;
    g.swing = g.shut ? 0 : 1;
    this.planVersion++;
    this.structVersion++;
  }

  /**
   * Why a way in cannot be given up - or nothing, if it can: there is another, and by that one everybody can
   * come in who comes to the mountain.
   */
  leaveWhy(g: Way): string {
    const other = this.gates.find((o) => o !== g);
    if (!other) return 'It is the only way in: build another entrance first';
    if (other.level < 1) return 'The other way in has no gate: build one there first';
    other.why = this.whyNotAll(other);
    return other.why ? `The other entrance will not do yet: ${other.why}` : '';
  }

  /** Have a gate taken down, when there is another way in for everybody. Says what is against it, or nothing. */
  leaveGate(g: Way): string {
    const why = this.leaveWhy(g);
    if (why) return why;
    if (this.wayDown(g)) this.cancelGate();
    g.remove = true;
    const k = siteOf(g);
    this.sites.set(keyX(k), keyY(k), keyZ(k), true);
    this.planVersion++;
    this.structVersion++;
    this.ordered();
    return '';
  }

  /** It is not to be taken down, after all. */
  keepWay(g: Way): void {
    if (!g.remove) return;
    g.remove = false;
    const k = siteOf(g);
    if (!this.gateSites.has(k)) this.sites.set(keyX(k), keyY(k), keyZ(k), false);
    this.planVersion++;
    this.structVersion++;
  }

  /**
   * A way in is given up: the leaves are off, the carved stone about it is stone that can be taken away like
   * any other, and what is left is a hole in the face of the mountain - to be walled up, or not.
   */
  private dropWay(g: Way): void {
    const w = this.world;
    if (this.gates.length < 2) return;
    this.keepWay(g);
    if (g.shut) this.bar(g, false);
    for (let z = GATE_Z - 2; z <= GATE_Z - 1; z++) for (let y = g.y - 1; y <= g.y + 5; y++) for (let x = g.x - 2; x <= g.x + 2; x++) if (w.get(x, y, z) === GATEWORK) w.set(x, y, z, FINE | BLOCK);
    this.gates.splice(this.gates.indexOf(g), 1);
    if (this.gateLevel < 1) this.gateKept = false;
    this.way.why = '';
    this.branch = false;
    if (this.market) this.layBranch();
    this.planVersion++;
    this.structVersion++;
    this.crenelsAt = -1000;
    this.events.push({ type: 'gateGone', level: g.level });
  }

  /**
   * Why not everybody can come in by one of two ways: the folk of the valley up the road from either end of it -
   * with their barrows, where its gate is high enough for them - and on from it to where they are bound for. Nothing, if
   * they can. (The other way is as good as walled up, for this: it is to be.)
   */
  private whyNotAll(g: Way): string {
    const nav = this.nav, other = this.gates.find((o) => o !== g);
    const head = g.level >= GATE.tall ? MARKET.head : 2;
    const barred = nav.barred, rides = nav.rides, doors = nav.doors;
    nav.barred = null;
    nav.rides = false;
    nav.doors = true;
    if (other) {
      nav.barred = new Set();
      const { x0, x1, h } = this.gateSpan(other.level, other.x);
      for (let x = x0; x <= x1; x++) for (let y = other.y; y < other.y + h; y++) nav.barred.add(cellKey(x, y, GATE_Z - 1));
    }
    nav.head = head;
    let why = '';
    const ends = [this.roadIn(0), this.roadIn(1)], road = ends[0] ?? ends[1];
    if (!road || !ends[0] || !ends[1]) why = 'the road to it is cut';
    else if (!nav.pathTo(road.at[0], road.at[1], road.at[2], g.x, g.y, GATE_Z - 1, false, 60000)) {
      why = head > 2 ? 'there is no way up to it from the road for a merchant with a barrow (stairs, and three cells of room overhead)' : 'there is no way up to it from the road';
    } else {
      const m = this.market;
      let to: [number, number, number] | null = null;
      if (m && m.open) {
        const st = this.stall(m, 0);
        to = [st.x, m.y, st.z];
      } else if (other) {
        to = [other.x, other.y, GATE_Z - 2];
        nav.head = 2;
      }
      if (to && !nav.pathTo(g.x, g.y, GATE_Z - 1, to[0], to[1], to[2], false, 60000)) why = m && m.open ? 'there is no way from it to the market for a merchant with a barrow' : 'there is no way from it into the halls behind the old one';
    }
    nav.head = 2;
    nav.barred = barred;
    nav.rides = rides;
    nav.doors = doors;
    return why;
  }

  /**
   * While there are two ways in: which of them everybody can come in by. The newer of those is the way in from then
   * on - for the folk of the valley, for those who mean no good, and for whoever keeps the gate - and the old one can go.
   */
  private tendWays(): void {
    if (this.gates.length < 2 || this.time - this.waysAt < 3) return;
    this.waysAt = this.time;
    const newer = this.gates.reduce((a, b) => (this.wayBorn(a) > this.wayBorn(b) ? a : b));
    const was = newer.why;
    newer.why = this.whyNotAll(newer);
    if (newer.level < 1) return;
    if (newer.why === '' && newer !== this.way) {
      // (Not while there is somebody at the old one.)
      if (this.foes > 0) return;
      this.gates.reverse();
      this.structVersion++;
      this.crenelsAt = -1000;
      for (const d of this.dwarfs) d.perch = -1;
    }
    if (was !== newer.why) this.events.push({ type: 'gateMove', why: newer.why });
    if (newer.why !== '') {
      for (const g of this.gates) if (g !== newer) this.keepWay(g);
      return;
    }
    // A hole with no gate in it is a way in no longer: it is for whoever likes to wall it up.
    for (const g of [...this.gates]) if (g !== newer && g.level < 1) this.dropWay(g);
  }

  /** Which of the ways is the newer: each is numbered as it is made. */
  private readonly wayAge = new WeakMap<Way, number>();
  private wayBorn(g: Way): number {
    let n = this.wayAge.get(g);
    if (n === undefined) {
      n = this.gates.reduce((a, o) => Math.max(a, this.wayAge.get(o) ?? 0), 0) + 1;
      this.wayAge.set(g, n);
    }
    return n;
  }

  /** Is the king near enough to a gate to put his hand to it? */
  get kingAtGate(): boolean {
    const k = this.king;
    return this.gates.some((g) => g.level > 0 && Math.abs(k.y - g.y) < 3 && Math.hypot(k.x - (g.x - 1 + GATES[g.level].w / 2), k.z - (GATE_Z - 0.5)) <= GATE.reach);
  }

  /** The king shuts the gate, or opens it - if he is at it. Says whether he was. */
  workGate(): boolean {
    if (!this.kingAtGate) return false;
    this.gateWant = -1;
    this.setGate(!this.gateShut || this.gates.some((g) => g.level > 0 && !g.shut && !g.broken && !this.wayDown(g)));
    this.gateBy = 0;
    return true;
  }

  /** Have the dwarfs keep the gate, or not. Set at night with the gate open, one runs to shut it at once. */
  keepGate(on: boolean): void {
    // There is nothing to keep where there is no gate.
    if (this.gateLevel < 1) on = false;
    this.gateKept = on;
    this.gateWant = on && this.night && !this.gateShut ? 1 : -1;
  }

  /** What it takes to hang a gate again that was beaten down: so much wood. */
  get gateMendCost(): number {
    return this.mendCost(this.way);
  }

  private mendCost(g: Way): number {
    let wood = 0;
    for (const [k, n] of GATES[g.level].cost) if (k === R_WOOD) wood += n;
    return Math.ceil(wood * GATE.mend);
  }

  /** What is left of the life of the gate, and the whole of it. */
  get gateLife(): { hp: number; full: number } {
    return this.lifeOf(this.way);
  }

  lifeOf(g: Way): { hp: number; full: number } {
    const full = GATES[g.level].hp;
    return { hp: g.broken ? 0 : Math.max(0, full - g.hurt), full };
  }

  /** Is the life of the gate something to show: has it lost any, or has a blow fallen on it just now? */
  get gateStruckNow(): boolean {
    return this.struckNow(this.way);
  }

  struckNow(g: Way): boolean {
    return g.level > 0 && (g.hurt > 0 || this.time - g.hurtAt <= GATE.settle);
  }

  /**
   * A blow on the shut gate. From one who is strong enough for it, it takes what it takes, and from another
   * nothing: either is told. When it has no life left it gives: the leaves hang open, and it is not
   * shut again until it has been mended. Says whether it gave.
   */
  private batter(t: Trader): boolean {
    if (!this.gateShut || this.gateLevel < 1) return false;
    const by = t.gob ? 'goblins' : 'raiders';
    const n = this.gateLevel <= (t.gob ? GOBLIN.breaks : RAID.breaks) ? (t.gob ? WAR.goblin : WAR.raider).hit : 0;
    const { x0, x1 } = this.gateSpan();
    this.events.push({ type: 'hit', x: Math.max(x0 + 0.3, Math.min(x1 + 0.7, t.rx)), y: this.way.y - 0.6 + this.rng.next() * 0.9, z: GATE_Z + 0.15, n, who: 'gate', after: 0 });
    this.gateHurtAt = this.time;
    this.gateHurt += n;
    if (this.gateHurt < GATES[this.gateLevel].hp - 1e-6) return false;
    this.gateHurt = 0;
    this.gateWant = -1;
    this.setGate(false, by);
    this.gateBroken = true;
    this.structVersion++;
    this.events.push({ type: 'gateBroken', by });
    return true;
  }

  /**
   * A gate that was beaten down is hung again once those who did it are gone, of wood out of the stores:
   * a quarter of what it was built of. Until there is that much to spare it hangs open.
   */
  private mendGate(dt: number): void {
    for (const g of this.gates) {
      // (Left alone, it comes back to itself.)
      if (g.hurt > 0 && this.time - g.hurtAt > GATE.settle) g.hurt = Math.max(0, g.hurt - GATES[g.level].hp * GATE.regain * dt);
      if (!g.broken) continue;
      if (g.level < 1) {
        g.broken = false;
        continue;
      }
      // (A gate that is down for the next to be built is not mended: the new one is hung whole.)
      if (this.wayDown(g) || g.remove) continue;
      if (this.traders.some((t) => (t.raid || t.gob) && t.dead <= 0 && t.den === undefined)) return;
      const wood = this.mendCost(g);
      if (this.spare(R_WOOD) < wood) continue;
      this.takeOut(R_WOOD, wood);
      g.broken = false;
      this.structVersion++;
      this.events.push({ type: 'gateMended', wood });
      // Kept by night: somebody runs to shut it again.
      if (g === this.way && this.gateKept && this.night) this.gateWant = 1;
    }
  }

  /** Shut the gate, or open it. `by` is who did it, if it was not the king. */
  setGate(shut: boolean, by = ''): void {
    this.swingGate(this.gates, shut, by);
  }

  private swingGate(which: readonly Way[], shut: boolean, by: string): void {
    let any = false;
    for (const g of which) {
      if (shut === g.shut || g.level < 1) continue;
      // (Leaves that were beaten down do not shut: nor does a gate that is down while the next is built.)
      if (shut && (g.broken || this.wayDown(g))) continue;
      g.shut = shut;
      this.bar(g, shut);
      any = true;
    }
    if (!any) return;
    this.events.push({ type: 'gate', shut, by });
    // Shut on one of the valley folk who was on its way out: back to its table it goes, to wait.
    if (this.wayOpen) return;
    for (const t of this.traders) {
      if (t.raid || t.bare || t.lone) continue;
      if (t.state === 2 && t.z < GATE_Z - 1) this.turnBack(t);
      // One who was still on its way here sees it shut from afar, and turns for home where it is - not
      // under the gate itself, among whoever else stands before it.
      else if (t.state === 0 && t.z >= GATE_Z) this.sendHome(t);
    }
  }

  /** The leaves stand in the way through the gate, or they do not. */
  private bar(g: Way, shut: boolean): void {
    const id = (shut ? GATE_SHUT : AIR) | DUG;
    const { x0, x1, h } = this.gateSpan(g.level, g.x);
    for (let x = x0; x <= x1; x++) {
      for (let y = g.y; y < g.y + h; y++) {
        const here = this.world.get(x, y, GATE_Z - 1);
        // Only the open way is barred: whatever has been built in it stays as it is.
        if (isVoid(here) && ((here & 0x7f) === AIR || (here & 0x7f) === GATE_SHUT)) this.world.set(x, y, GATE_Z - 1, id);
      }
    }
  }

  /** Night falls: the gate is seen to, if it is kept; and if there is a market, there are those who will come for it. */
  private dusk(): void {
    this.spanOver();
    const m = this.market;
    // (Those who rob are of the valley too, and as tall: at a low gate there is nothing for them.)
    const market = !!m && m.open && this.gateLevel >= GATE.tall;
    // Yesterday's robbery is slept on: they come to trade again in the morning, if nothing happens tonight.
    // (What was broken up has been cleared away by then.)
    this.robbed = false;
    if (this.wrecks.size > 0) {
      this.wrecks.clear();
      this.structVersion++;
    }
    this.raidSaid = 0;
    this.raidMode = !market || this.campOf(false) ? 0 : this.raidFix >= 0 ? (this.raidFix ? 1 : 0) : raidPlan(this.rng.next());
    this.raidAt = this.raidMode ? this.time + RAID.after : -1;
    this.raidFrom = this.time;
    this.raidSide = this.rng.int(2);
    // (Where there is a guard, the gate stands open day and night: it is the guard who shuts it.)
    if (this.gateKept && !this.guarded) this.gateWant = this.gateShut ? -1 : 1;
    this.events.push({ type: 'dusk', market, kept: this.gateKept });
    // Word of them comes with the dark, while there is time to arm: those who would rob the market have
    // lit a fire in the woods, and so have the small folk, if they are coming for the gold tonight.
    if (this.raidMode) {
      // (No place for a fire anywhere: then they do not come.)
      if (this.pitch(false, this.raidAt)) this.events.push({ type: 'word', of: 'raiders', secs: RAID.after, side: this.raidSide });
      else this.raidAt = -1;
    }
    this.gobPlan();
    this.thirst();
  }

  /** Day breaks. */
  private dawn(): void {
    this.spanOver();
    this.raidAt = -1;
    if (this.gateKept && !this.guarded) this.gateWant = this.gateShut ? 0 : -1;
    this.events.push({ type: 'dawn', robbed: this.robbed });
    // The first of the day's traders is not long in coming.
    this.nextTrader = Math.min(this.nextTrader, this.time + 20);
    // And the small folk, if it is by day that they are coming for the gold.
    this.gobPlan();
    this.thirst();
  }

  /** Whoever keeps the gate sees to it: the nearest dwarf who can get there runs to it. */
  private seeToGate(): void {
    const want = this.gateWant;
    if (want < 0) return;
    if (this.gateLevel < 1) {
      this.gateWant = -1;
      return;
    }
    if ((this.gateShut ? 1 : 0) === want || (want === 1 && (this.gateBroken || this.gateDown))) {
      this.gateWant = -1;
      return;
    }
    if (this.dwarfs.some((d) => d.task && d.task.kind === 'gate')) return;
    const gx = this.way.x, gy = this.way.y, gz = GATE_Z - 2;
    // (With somebody coming it is a guard who runs, if one is anywhere near.)
    const far = (d: Dwarf): number => Math.abs(d.x - gx) + Math.abs(d.z - gz) + Math.abs(d.y - gy) * 1.5 - (d.guard && this.alarm ? 40 : 0);
    const able = this.dwarfs.filter((d) => d.stun <= 0 && d.up === 0 && d.mate < 0 && d.act !== A_RIG && !d.bow && !this.calls.has(d.id));
    able.sort((a, b) => far(a) - far(b));
    for (let i = 0; i < able.length && i < 2; i++) {
      const d = able[i];
      const at = this.freeNear(gx, gy, gz, d, 2) ?? [gx, gy, gz];
      const f = d.x === at[0] && d.y === at[1] && d.z === at[2] ? { path: [] as number[] } : this.nav.pathTo(d.x, d.y, d.z, at[0], at[1], at[2], false, 40000);
      if (!f) continue;
      this.dropTask(d);
      d.task = { kind: 'gate', cell: -1, need: null, stage: want };
      d.wait = 0;
      this.go(d, f.path);
      return;
    }
  }

  /** The one who ran to the gate is there: it shuts it, or opens it. */
  private doGate(d: Dwarf, t: Task): void {
    if (this.gateWant === t.stage) {
      this.faceTo(d, Math.floor(this.doorX), GATE_Z);
      this.setGate(t.stage === 1, d.name);
      this.gateBy = this.gateShut ? (this.alarm ? 2 : 1) : 0;
    }
    this.gateWant = -1;
    d.task = null;
    d.wait = d.stand >= 0 ? 0 : 0.6;
  }

  /** For the made-up scenes: one more dwarf, set down at a place. */
  addDwarf(x: number, y: number, z: number): Dwarf {
    const d = this.makeDwarf(x, y, z);
    this.dwarfs.push(d);
    return d;
  }

  private makeDwarf(x: number, y: number, z: number): Dwarf {
    const id = this.nextId++;
    const used = new Set(this.dwarfs.map((d) => d.name));
    let name = NAMES[this.rng.int(NAMES.length)];
    for (let k = 0; k < NAMES.length && used.has(name); k++) name = NAMES[(NAMES.indexOf(name) + 1) % NAMES.length];
    return {
      id, name, look: this.rng.int(1 << 30),
      x, y, z, fx: x, fy: y, fz: z, mt: 0, md: 0,
      rx: x + 0.5, ry: y, rz: z + 0.5, ox: x + 0.5, oy: y, oz: z + 0.5,
      face: 0, path: [], pi: 0, task: null, act: A_IDLE, work: 0, workCell: -1,
      pack: new Array(R_COUNT).fill(0), load: 0, res: new Array(R_COUNT).fill(0), shoved: -1,
      tall: false, place: -1, side: 0, bumpAt: -1, bumpT: 0, bumpN: 0, barT: -1, stepT: -1000, roundT: -1000, swapId: -1, swapT: -1000, astray: false, crowded: false, pass: -1, ex: 0, ez: 0, efx: 0, efz: 0, via: null, viaOf: null, noKey: -1, noT: -1, nox: 0, noz: 0, sx: 0, sz: 0, lx: 0, lz: 0, turn: 0, pushT: 0, pushed: 0, sorryAt: -1000, thinT: -1000,
      wait: this.rng.next() * 0.6, fails: 0, lost: 0, seen: -1, seenAt: 0, stun: 0, swing: 0, visitor: false,
      up: 0, lifted: 0, mate: -1, say: '', sayT: 0, hailAt: -1000, hails: 0, ladderFail: -1000, highFail: -1000, fairFail: -1000, bidFail: -1000, wayFail: -1000, wayT: -1000, strandAt: -1000, outTo: -1, outAt: -1000, haulSeen: -1, haulAt: -1000, tidyFail: -1000, sawBusy: false, offAt: -1000, clearAt: -1000, feedFail: -1000, rubbleFail: -1000, armed: false, rackFail: -1000, benchFail: -1000,
      rest: 0, restT: 0, idleT: 0, meetT: -1000, meetGo: false,
      tradeFail: -1000, thirstAt: Infinity, cupSpan: -1, drinkFail: -1000, dry: false, shyAt: 0, guard: false, bow: false, stand: -1, shotT: 0, perch: -1, mark: -1, markT: -1000, perchAt: -1000,
      hp: WAR.hp, hurtT: -1000, thrust: -1000, strikeT: 0, rank: 0, slot: -1, post: -1, called: false, free: false, off: 0, lagT: 0, heldT: 0,
    };
  }

  private byId(id: number): Dwarf | null {
    for (const d of this.dwarfs) if (d.id === id) return d;
    return null;
  }

  // ---- when the world changes --------------------------------------------------------------------------

  private wallBeside(x: number, y: number, z: number): boolean {
    const w = this.world;
    return SOLID[w.get(x + 1, y, z)] === 1 || SOLID[w.get(x - 1, y, z)] === 1 || SOLID[w.get(x, y, z + 1)] === 1 || SOLID[w.get(x, y, z - 1)] === 1;
  }

  /** Does anything hold a ladder in this cell: a wall beside it, the floor under it, or the ladder it stands on? */
  private rungHolds(x: number, y: number, z: number): boolean {
    const u = this.world.get(x, y - 1, z);
    return SOLID[u] === 1 || CLIMB[u] === 1 || this.wallBeside(x, y, z);
  }

  /** A ladder in this cell that nothing holds any more comes down, and goes back to the stores. */
  private dropRung(x: number, y: number, z: number): void {
    const w = this.world;
    const id = w.get(x, y, z);
    if (!isVoid(id) || (id & 0x7f) !== LADDER || this.rungHolds(x, y, z)) return;
    w.set(x, y, z, AIR | (id & DUG));
    this.store(R_LADDER, 1, x, y, z);
  }

  private changed(x: number, y: number, z: number, was: number, now: number): void {
    const key = cellKey(x, y, z);
    const w = this.world;
    this.workVersion++;
    this.heldMemo.clear();
    this.dropMemo.clear();
    this.stepMemo.clear();
    if (!OPAQUE[now] && OPAQUE[was]) {
      // Opening a cell may break into a hollow nobody knew of.
      for (let i = 0; i < 18; i += 3) {
        const nx = x + NB[i], ny = y + NB[i + 1], nz = z + NB[i + 2];
        if ((w.get(nx, ny, nz) & 0x7f) === CAVERN) this.openCavern(nx, ny, nz);
      }
    }
    if (this.rigged.size > 0 && isVoid(was) && (was & 0x7f) === LADDER && !(isVoid(now) && (now & 0x7f) === LADDER)) {
      this.rigged.delete(key);
      this.rungUse.delete(key);
      if (this.unrig === key) this.unrig = -1;
    }
    this.seamMemo.clear();
    // Coal and ore: what is dug is gone; and a cell that is opened shows what lies in the rock beside it.
    if (isSeam(was) && !isSeam(now)) {
      this.openSeams.delete(key);
      this.seamMarks.delete(key);
    }
    if (PASS[now] && !PASS[was]) this.showSeams(x, y, z);
    const wasSolid = SOLID[was] === 1, nowSolid = SOLID[now] === 1;
    if (wasSolid !== nowSolid) {
      this.support.disturb(x, y, z);
      this.dropSince.delete(key);
    }
    // Rock has gone: what was left alone because this would have come down with it - the cell under it,
    // and what held it from the side - need wait for it no longer.
    if (wasSolid && !nowSolid && this.keepDrop.size > 0) {
      for (const k of this.keepDrop) {
        const dy = y - keyY(k);
        if ((dy !== 0 && dy !== 1) || Math.abs(keyX(k) - x) > SUPPORT.span || Math.abs(keyZ(k) - z) > SUPPORT.span) continue;
        // (It is looked at again at once - but how long it has been waited for is not forgotten: where
        // digging goes on all round, the wait would else never end.)
        this.keep.delete(k);
        this.keepN.delete(k);
        this.keepDrop.delete(k);
      }
    }
    if ((was & 0x7f) === TREE && was < 16 && this.fells.delete(key)) {
      this.sites.set(x, y, z, false);
      this.planVersion++;
    }
    if (this.heaps.size > 0) {
      // What lay there cannot lie in rock; and what lay on it cannot lie on nothing.
      if (!PASS[now] && this.heaps.has(key)) this.moveHeap(key);
      if (PASS[now] && !PASS[was] && this.heaps.has(key + 65536)) this.moveHeap(key + 65536);
    }
    if (!nowSolid) {
      if (wasSolid) {
        // What grew on it goes with it.
        const up = w.get(x, y + 1, z) & 0x7f;
        if (up === TREE || up === BUSH) w.set(x, y + 1, z, AIR);
        // And a ladder that was made fast to it, and has nothing else to hold it - no other wall, nothing
        // under it - comes down and goes back to the stores.
        for (let i = 0; i < 4; i++) this.dropRung(x + SIDE_X[i], y, z + SIDE_Z[i]);
      }
      // So does one that stood on it: on the rock, or on the ladder that was here.
      if (wasSolid || (isVoid(was) && (was & 0x7f) === LADDER)) this.dropRung(x, y + 1, z);
      if ((now & 0x7f) === AIR) {
        w.dig.set(x, y, z, false);
        this.removals.delete(key);
      }
      if (isDug(now) && !isDug(was)) this.noteDug(x, y, z);
    }
    // A new way up or across: what could not be dug for fear of cutting somebody off may be dug now.
    if ((nowSolid && !wasSolid) || (isVoid(now) && (now & 0x7f) === LADDER)) {
      this.keep.clear();
      this.keepN.clear();
      this.keepDrop.clear();
    }
    if (isVoid(was) && isLight(was & 0x7f) && !(isVoid(now) && isLight(now & 0x7f))) {
      this.lights.delete(key);
      this.sites.set(x, y, z, false);
    }
    // A great pillar is drawn whole from one of its quarters: that one's picture is out of date too.
    const big = !isVoid(was) && isBigPillar(was) ? was : !isVoid(now) && isBigPillar(now) ? now : 0;
    if (big) {
      const q = big & 3;
      for (let dy = -1; dy <= 1; dy++) w.redraw(x - (q & 1), y + dy, z - (q >> 1));
    }
  }

  // ---- what lies open in the mine -----------------------------------------------------------------------
  // Coal, iron ore and gold ore that show in a wall or a roof the dwarfs have opened are dug by those with
  // nothing else to do: a cell at a time, the nearest that can be got at - and only where taking it brings
  // nothing down. They follow a seam into the rock in this way for as long as it shows. What lies in a
  // floor they leave: a pit in the way is for the king to order.

  /** Cells of coal and ore that show in what has been opened under the mountain. */
  private readonly openSeams = new Set<number>();
  /** Those of them that dwarfs with nothing else to do have marked to dig. */
  readonly seamMarks = new Set<number>();
  /** Those the king has had unmarked again: they are left alone. */
  readonly seamLeft = new Set<number>();
  /** Those that could not be dug without bringing something down, and when that was found. */
  private readonly seamWait = new Map<number, number>();
  private readonly seamMemo = new Map<number, boolean>();
  private readonly seamDrop: number[] = [];
  private seamAt = -1000;

  /** How many cells of coal and ore show in the mine. */
  get seamsOpen(): number {
    return this.openSeams.size;
  }

  private showSeams(x: number, y: number, z: number): void {
    const w = this.world;
    if (w.gen.outdoors(x, y, z)) return;
    for (let i = 0; i < 18; i += 3) {
      const nx = x + NB[i], ny = y + NB[i + 1], nz = z + NB[i + 2];
      if (isSeam(w.real(nx, ny, nz))) this.openSeams.add(cellKey(nx, ny, nz));
    }
  }

  /** For reading a game back: find what shows, in the parts of the mountain that have been worked. */
  findSeams(): void {
    const w = this.world;
    this.openSeams.clear();
    for (const ch of w.chunks) {
      if (!ch || !ch.modified) continue;
      const x0 = ch.cx * CS, y0 = ch.cy * CS, z0 = ch.cz * CS;
      for (let i = 0; i < CS3; i++) {
        if (!PASS[ch.blocks[i]]) continue;
        this.showSeams(x0 + (i & CS_MASK), y0 + (i >> 10), z0 + ((i >> 5) & CS_MASK));
      }
    }
  }

  /** Could a dwarf get a pick at this cell, from somewhere it can stand - and is it wall or roof, and no floor? */
  private seamInReach(x: number, y: number, z: number): boolean {
    const w = this.world, nav = this.nav;
    // A floor that is walked on is left: so is what something stands on.
    if (PASS[w.get(x, y + 1, z)] && nav.stands(x, y + 1, z)) return false;
    if (this.structAt.has(cellKey(x, y + 1, z))) return false;
    for (let py = y - DWARF.reachUp; py <= y; py++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dz) continue;
          if (nav.stands(x + dx, py, z + dz) && !w.gen.outdoors(x + dx, py, z + dz)) return true;
        }
      }
    }
    return false;
  }

  /** Would taking this cell out leave everything round it held? It is the cave-in rule itself that is asked. */
  private seamSafe(x: number, y: number, z: number): boolean {
    const w = this.world;
    if (!SOLID[w.get(x, y, z)]) return true;
    const was = w.swap(x, y, z, AIR | DUG);
    let safe = true;
    for (let L = y; L <= y + 1 && safe; L++) {
      this.support.unheld(x, L, z, () => {
        safe = false;
      });
    }
    w.swap(x, y, z, was);
    return safe;
  }

  /** Marks that are done with: what is dug, what the king has had unmarked, what has turned out not to be safe. */
  private sweepSeams(): void {
    const w = this.world;
    for (const k of this.seamDrop) {
      if (!this.seamMarks.delete(k)) continue;
      w.dig.set(keyX(k), keyY(k), keyZ(k), false);
      this.seamWait.set(k, this.time);
      this.claims.delete(k);
    }
    this.seamDrop.length = 0;
    for (const k of this.seamMarks) {
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      if (w.dig.has(x, y, z)) continue;
      this.seamMarks.delete(k);
      if (isSeam(w.get(x, y, z))) this.seamLeft.add(k);
    }
  }

  /**
   * A dwarf with nothing to do looks for coal or ore that shows in the mine, and marks the nearest of it
   * that can be got at and that can be dug without bringing anything down. Says whether it marked any.
   */
  private markSeam(d: Dwarf): boolean {
    const w = this.world;
    this.seamAt = this.time;
    this.sweepSeams();
    if (this.seamMarks.size >= SEAMS.batch) return false;
    const cand: number[] = [];
    for (const k of this.openSeams) {
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      if (!isSeam(w.get(x, y, z))) {
        this.openSeams.delete(k);
        continue;
      }
      if (w.dig.has(x, y, z) || this.seamLeft.has(k) || near(k, d) > SEAMS.far) continue;
      if (this.time - (this.seamWait.get(k) ?? -1000) < 30) continue;
      cand.push(k);
    }
    if (cand.length === 0) return false;
    cand.sort((a, b) => near(a, d) - near(b, d));
    let tried = 0;
    for (const k of cand) {
      if (tried >= 4) break;
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      if (!this.seamInReach(x, y, z)) continue;
      tried++;
      if (!this.seamSafe(x, y, z)) {
        this.seamWait.set(k, this.time);
        continue;
      }
      w.dig.set(x, y, z, true);
      this.seamMarks.add(k);
      this.workVersion++;
      this.heldMemo.clear();
      this.dropMemo.clear();
      this.stepMemo.clear();
      return true;
    }
    return false;
  }

  private noteDug(x: number, y: number, z: number): void {
    const depth = GROUND - y;
    if (depth > this.deepest) {
      const before = this.deepest;
      this.deepest = depth;
      if (Math.floor(depth / 50) > Math.floor(before / 50)) this.events.push({ type: 'depth', depth: Math.floor(depth / 50) * 50 });
    }
    this.reach = Math.max(this.reach, GATE_Z - 1 - z, depth);
    if (!this.unlocked && (GATE_Z - 1 - z >= 10 || depth >= 10)) {
      this.unlocked = true;
      this.events.push({ type: 'unlock' });
    }
  }

  private openCavern(x: number, y: number, z: number): void {
    const den = this.denAt(x, y, z);
    if (den) this.findDen(den);
    else if (this.revealHead >= this.revealQ.length) this.events.push({ type: 'cavern', x, y, z });
    this.revealQ.push(cellKey(x, y, z));
  }

  private landed(x: number, y: number, z: number, _id: number, wasDug: boolean): void {
    this.events.push({ type: 'land', x, y, z });
    for (const d of this.dwarfs) {
      if (d.x === x && d.z === z && (d.y === y || d.y + 1 === y)) this.knock(d, 5);
    }
    // On one of the works it does not stay: there it would lie out of everybody's reach.
    if (this.offWorks(x, y, z)) return;
    // Rock that has come down in a place the dwarfs made is in the way, and is cleared - before anything new is dug.
    if (wasDug && this.world.dig.set(x, y, z, true)) this.fallenMarks.add(cellKey(x, y, z));
  }

  /**
   * Rock that has come down and is to be cleared: where it lies. It goes before any other digging (see
   * `rubbleFirst`). What has been cleared since, or let be, is forgotten when it is next looked for.
   */
  private readonly fallenMarks = new Set<number>();
  /** A dwarf is looking for fallen rock to clear, and for nothing else. */
  private rubbleOnly = false;
  /** Whether a game that was read back has been looked through for what had come down in it. */
  private fallenSeen = false;
  private perchT = 0;

  /**
   * Rock that has come down on top of one of the works - a stockpile, a bench, a furnace - lies where no
   * dwarf can get at it: nobody stands in the works, and it is too far in to reach from beside them. So it
   * does not stay there: it rolls off, and lies loose on the nearest floor, to be carried to the stores like
   * anything else that lies about. True if this cell was such rock, and is no more.
   */
  private offWorks(x: number, y: number, z: number): boolean {
    const w = this.world;
    const id = w.get(x, y, z);
    if (!SOLID[id] || !isWorks(w.get(x, y - 1, z))) return false;
    const s = this.structAt.get(cellKey(x, y - 1, z));
    const at = this.nav.nearestStand(x, s ? s.y : y - 1, z, 8);
    if (!at) return false;
    const kind = YIELD[id];
    w.set(x, y, z, AIR | DUG);
    w.dig.set(x, y, z, false);
    this.fallenMarks.delete(cellKey(x, y, z));
    if (kind >= 0) this.layDown(at[0], at[1], at[2], kind, kind === R_COAL || kind === R_ORE ? SEAM_GIVES : 1);
    this.planVersion++;
    this.workVersion++;
    this.heldMemo.clear();
    this.dropMemo.clear();
    this.stepMemo.clear();
    return true;
  }

  /**
   * Now and then: rubble that lies on one of the works is taken off it (a game saved before it rolled off by
   * itself may have some), and - once - what had come down in a game that was read back is found again.
   */
  private tendFallen(dt: number): void {
    const w = this.world;
    if (!this.fallenSeen) {
      this.fallenSeen = true;
      w.dig.each((x, y, z) => {
        if (w.get(x, y, z) === RUBBLE) this.fallenMarks.add(cellKey(x, y, z));
      });
    }
    this.perchT -= dt;
    if (this.perchT > 0) return;
    this.perchT = 4;
    for (const s of this.structs.values()) {
      if (!s.built || isDoor(s.kind)) continue;
      const top = s.y + STRUCTS[s.kind].h;
      for (let z = s.z; z < s.z + s.sz; z++) for (let x = s.x; x < s.x + s.sx; x++) if (w.get(x, top, z) === RUBBLE) this.offWorks(x, top, z);
    }
  }

  /**
   * Rock has come down where the dwarfs had dug, and is to be cleared: this one goes for the nearest of it
   * that nobody else has in hand, before it looks for anything else to dig. True if it is on its way.
   */
  private rubbleFirst(d: Dwarf): boolean {
    const w = this.world;
    let aim = -1, best = Infinity;
    for (const k of this.fallenMarks) {
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      if (!w.dig.has(x, y, z) || !SOLID[w.get(x, y, z)]) {
        this.fallenMarks.delete(k);
        continue;
      }
      const c = this.claims.get(k);
      if (c !== undefined && c !== d.id) continue;
      const far = Math.abs(x - d.x) + Math.abs(z - d.z) + Math.abs(y - d.y) * 1.5;
      if (far < best) {
        best = far;
        aim = k;
      }
    }
    if (aim < 0) return false;
    this.seeker = d;
    this.seekLift = false;
    this.rubbleOnly = true;
    const f = this.nav.find(d.x, d.y, d.z, this.goalJob, false, 3000, keyX(aim), keyY(aim), keyZ(aim), true);
    this.rubbleOnly = false;
    this.searchNodes += this.nav.lastNodes;
    if (!f) {
      d.rubbleFail = this.time;
      return false;
    }
    const cell = this.hit;
    d.fails = 0;
    d.lost = 0;
    this.claims.set(this.claimKey(cell), d.id);
    this.go(d, f.path);
    d.task = { kind: 'dig', cell, need: null, stage: 1, lift: false };
    return true;
  }

  /** Knock a dwarf off its feet and off its work, and find it somewhere to be. */
  private knock(d: Dwarf, seconds: number): void {
    this.dropTask(d);
    d.stun = Math.max(d.stun, seconds);
    d.act = A_STUN;
    d.md = 0;
    d.side = 0;
    // Not in the rock, and not on top of anybody.
    const here = this.nav.stands(d.x, d.y, d.z);
    const at = here && !this.inWay(d, d.x, d.y, d.z) ? null : (this.freeNear(d.x, d.y, d.z, d, 6) ?? (here ? null : (this.nav.nearestStand(d.x, d.y, d.z, 6) ?? this.nav.nearestStand(d.x, d.y, d.z, 24))));
    if (at) this.putAt(d, at[0], at[1], at[2]);
    d.rx = d.x + 0.5;
    d.ry = d.y;
    d.rz = d.z + 0.5;
    this.go(d, []);
  }

  // ---- stores ------------------------------------------------------------------------------------------

  avail(kind: number): number {
    // (Coin is in the treasury when a dwarf has carried it there, and not before: what lies at the mint or on the floor is not to be spent yet.)
    if (kind === R_GOLD && this.hoards.length > 0) return (this.chestLost ? 0 : this.hoarded) - this.reserved[kind];
    return this.total[kind] - this.reserved[kind];
  }

  /** The coins there are to spend, as they are counted for whoever plays: those in the treasury - or, while there is none, those that lie about. */
  get coins(): number {
    return this.hoards.length > 0 ? this.hoarded : this.total[R_GOLD];
  }

  /**
   * A light wants coal when it has gone out, or is on its last piece and near the end of it. Not before:
   * a torch that filled itself the moment it was hung would cost four coal, not the one it says.
   */
  private lightWants(l: Light): boolean {
    if (!l.lit) return true;
    return l.fuel <= 0 && l.burn <= (l.kind === TORCH ? LIGHT_CFG.torchBurn : LIGHT_CFG.lanternBurn) * LIGHT_CFG.feedWhen;
  }

  /** Coal the furnaces may have: what is left when the lights, burning and planned, have been seen to. */
  private spareCoal(): number {
    return Math.max(0, this.avail(R_COAL) - this.keptCoal);
  }

  /** How much of a kind lies in the stockpiles and about on the floor: what can be had for the taking. */
  lying(kind: number): number {
    let n = 0;
    for (const p of this.piles.values()) if (p.kind === kind) n += p.n;
    for (const h of this.heaps.values()) n += h[kind];
    // And what a furnace has run out on to its plate, or the mint has struck: it lies there for the taking.
    for (const s of this.structs.values()) if (s.made > 0 && SMELT[s.kind]?.out === kind) n += s.made;
    return n;
  }

  /** How much of a kind one place in a stockpile takes. */
  private pileCap(kind: number): number {
    return kind === R_GOLD ? HOARD.cell : PILE * BULK[kind];
  }

  /** How much of a kind can be traded away at once: what lies in the stockpiles or on the floor, and is promised to nobody. */
  spare(kind: number): number {
    return Math.max(0, Math.min(this.avail(kind), this.lying(kind)));
  }

  /** How much more of a kind the stockpiles would take. */
  roomFor(kind: number): number {
    if (kind === R_GOLD) return this.hoards.length > 0 ? 1e9 : 0;
    let n = 0, bare = 0, cells = 0;
    for (const p of this.piles.values()) {
      // Coins go to a hoard, and nothing else does.
      if (p.closing || p.gold) continue;
      cells++;
      if (p.n === 0) bare++;
      else if (p.kind === kind) n += this.pileCap(kind) - p.n;
    }
    if (kind === R_ROCK) bare = Math.max(0, bare - Game.keepBare(cells));
    return n + bare * this.pileCap(kind);
  }

  /** Of so many places in the stockpiles, how many rock leaves bare: a quarter of them, but four at the least and twelve at the most. */
  private static keepBare(cells: number): number {
    return Math.max(4, Math.min(12, Math.ceil(cells / 4)));
  }

  /** The bare places are counted anew, and how many of them rock leaves. */
  private countBare(): void {
    let bare = 0, cells = 0;
    for (const p of this.piles.values()) {
      if (p.closing || p.gold) continue;
      cells++;
      if (p.n === 0) bare++;
    }
    this.bareCells = bare;
    this.bareKeep = Game.keepBare(cells);
  }

  /** Would a bare place of a stockpile take something of what a dwarf carries? Anything but coins - and rock only while it leaves the others their places. */
  private bareTakes(d: Dwarf): boolean {
    for (let k = 1; k < R_COUNT; k++) if (k !== R_GOLD && d.pack[k] > 0) return true;
    return d.pack[R_ROCK] > 0 && this.bareCells > this.bareKeep;
  }

  /** Put things straight into the stockpiles. Says how many found room. */
  stock(kind: number, n: number): number {
    let left = n;
    if (kind === R_GOLD) {
      const h = this.hoards[0];
      if (!h || n <= 0) return 0;
      this.heapCoins(h, h.n + n);
      this.total[R_GOLD] += n;
      return n;
    }
    for (const p of this.piles.values()) {
      if (left <= 0) break;
      if (p.closing || p.n === 0 || p.kind !== kind || p.gold || p.n >= this.pileCap(kind)) continue;
      const k = Math.min(left, this.pileCap(kind) - p.n);
      p.n += k;
      left -= k;
    }
    if (left > 0) {
      this.countBare();
      for (const p of this.piles.values()) {
        if (left <= 0) break;
        if (p.closing || p.n > 0 || p.gold) continue;
        if (kind === R_ROCK && this.bareCells <= this.bareKeep) break;
        this.bareCells--;
        p.kind = kind;
        p.n = Math.min(left, this.pileCap(kind));
        left -= p.n;
      }
    }
    const put = n - left;
    if (put > 0) {
      this.total[kind] += put;
      this.storeVersion++;
      this.workVersion++;
    }
    return put;
  }

  /** Take things straight out of the stockpiles, and then from what lies about. Says how many there were to take. */
  takeOut(kind: number, n: number): number {
    let left = n;
    if (kind === R_GOLD) return this.spend(n);
    for (const p of this.piles.values()) {
      if (left <= 0) break;
      if (p.kind !== kind || p.n <= 0) continue;
      const k = Math.min(left, p.n);
      p.n -= k;
      left -= k;
      if (p.n === 0 && !p.gold) {
        this.bareCells++;
        p.kind = -1;
      }
    }
    if (left > 0) {
      const gone: number[] = [];
      for (const [key, h] of this.heaps) {
        if (left <= 0) break;
        if (h[kind] <= 0) continue;
        const k = Math.min(left, h[kind]);
        h[kind] -= k;
        left -= k;
        gone.push(key);
      }
      for (const key of gone) this.heapGone(key);
    }
    if (left > 0) {
      for (const s of this.structs.values()) {
        if (left <= 0) break;
        if (s.made <= 0 || SMELT[s.kind]?.out !== kind) continue;
        const k = Math.min(left, s.made);
        s.made -= k;
        left -= k;
        if (s.made === 0) this.eachBase(s, (px, pz) => this.stores.set(px, s.y, pz, false));
        this.structVersion++;
      }
    }
    const took = n - left;
    if (took > 0) {
      this.total[kind] -= took;
      this.storeVersion++;
      this.workVersion++;
    }
    return took;
  }

  /** A stockpile cell is gone, with whatever lay on it. */
  private dropPile(key: number): void {
    const p = this.piles.get(key);
    if (!p) return;
    if (p.n > 0) this.total[p.kind] -= p.n;
    this.piles.delete(key);
    this.stores.set(keyX(key), keyY(key), keyZ(key), false);
    this.storeVersion++;
  }

  private give(d: Dwarf, kind: number, n: number): void {
    d.pack[kind] += n;
    this.weigh(d);
  }

  /** How much a dwarf has in its arms, counted anew: coins go fifty to the place of one of anything else. */
  private weigh(d: Dwarf): void {
    let n = 0;
    for (let k = 0; k < R_COUNT; k++) if (d.pack[k] > 0) n += BULK[k] === 1 ? d.pack[k] : Math.ceil(d.pack[k] / BULK[k]);
    d.load = n;
  }

  /** How many more of a kind a dwarf can take up. */
  private roomIn(d: Dwarf, kind: number): number {
    const b = BULK[kind];
    const pack = this.packOf(d);
    if (b === 1) return Math.max(0, pack - d.load);
    const others = d.load - Math.ceil(d.pack[kind] / b);
    return Math.max(0, (pack - others) * b - d.pack[kind]);
  }

  /** How much a dwarf carries at a time: the market's manager more than the others. */
  private packOf(d: Dwarf): number {
    const m = this.market;
    return m && m.keeper === d.id && d.post === m.id ? MANAGER.pack : DWARF.pack;
  }

  // ---- what lies about -----------------------------------------------------------------------------------

  /**
   * Where something let go of at a place comes to rest: straight down on the first floor under it - or,
   * if the place itself is taken up, the nearest place a dwarf could stand.
   */
  private restAt(x: number, y: number, z: number): [number, number, number] | null {
    const w = this.world;
    if (x < 0 || z < 0 || x >= WX || z >= WZ) return null;
    y = Math.max(2, Math.min(WY - 2, y));
    if (PASS[w.get(x, y, z)]) {
      while (y > 2 && PASS[w.get(x, y - 1, z)]) y--;
      return [x, y, z];
    }
    return this.nav.nearestStand(x, y, z, 6) ?? this.nav.nearestStand(x, y, z, 24);
  }

  /** Set things down on the floor at a place, or as near to it as they can lie. */
  layDown(x: number, y: number, z: number, kind: number, n: number): void {
    if (n <= 0) return;
    const at = this.restAt(x, y, z);
    if (!at) return;
    const key = cellKey(at[0], at[1], at[2]);
    let h = this.heaps.get(key);
    if (!h) {
      h = new Array(R_COUNT).fill(0);
      this.heaps.set(key, h);
      this.stores.set(at[0], at[1], at[2], true);
    }
    h[kind] += n;
    this.total[kind] += n;
    if (this.room[kind]) this.litter.set(at[0], at[1], at[2], true);
    this.storeVersion++;
    this.workVersion++;
  }

  /** Take things up off the floor. Says how many there were to take. */
  private pickUp(key: number, kind: number, n: number): number {
    const h = this.heaps.get(key);
    if (!h) return 0;
    const k = Math.min(n, h[kind]);
    if (k <= 0) return 0;
    h[kind] -= k;
    this.total[kind] -= k;
    this.heapGone(key);
    this.storeVersion++;
    this.workVersion++;
    return k;
  }

  /** A heap with nothing left in it is no heap. */
  private heapGone(key: number): void {
    const h = this.heaps.get(key);
    if (!h) return;
    for (let k = 0; k < R_COUNT; k++) if (h[k] > 0) return;
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    this.heaps.delete(key);
    this.stores.set(x, y, z, false);
    this.litter.set(x, y, z, false);
    this.storeVersion++;
  }

  /** What lay in a cell has to lie somewhere else: the floor has gone from under it, or something stands there now. */
  private moveHeap(key: number): void {
    const h = this.heaps.get(key);
    if (!h) return;
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    this.heaps.delete(key);
    this.stores.set(x, y, z, false);
    this.litter.set(x, y, z, false);
    for (let k = 0; k < R_COUNT; k++) {
      if (h[k] <= 0) continue;
      this.total[k] -= h[k];
      this.layDown(x, y, z, k, h[k]);
    }
    this.storeVersion++;
  }

  /** Put things in the stockpiles if they have room; what they have none for is set down at the place given. */
  store(kind: number, n: number, x: number, y: number, z: number): void {
    // (Coins are set down where they were paid: the dwarfs carry them to the hoard.)
    const put = kind === R_GOLD ? 0 : this.stock(kind, n);
    if (put < n) this.layDown(x, y, z, kind, n - put);
  }

  /** Coins paid out: those lying about first, then those in the mint's chest, and then off the outside of the treasury's pile. */
  private spend(n: number): number {
    let left = n;
    const gone: number[] = [];
    for (const [key, h] of this.heaps) {
      if (left <= 0) break;
      if (h[R_GOLD] <= 0) continue;
      const k = Math.min(left, h[R_GOLD]);
      h[R_GOLD] -= k;
      left -= k;
      gone.push(key);
    }
    for (const key of gone) this.heapGone(key);
    for (const s of this.structs.values()) {
      if (left <= 0) break;
      if (s.made <= 0 || SMELT[s.kind]?.out !== R_GOLD) continue;
      const k = Math.min(left, s.made);
      s.made -= k;
      left -= k;
      if (s.made === 0) this.eachBase(s, (px, pz) => this.stores.set(px, s.y, pz, false));
      this.structVersion++;
    }
    for (let i = this.hoards.length - 1; i >= 0 && left > 0; i--) {
      const h = this.hoards[i], k = Math.min(left, h.n);
      this.heapCoins(h, h.n - k);
      left -= k;
    }
    const took = n - left;
    if (took > 0) {
      this.total[R_GOLD] -= took;
      this.storeVersion++;
      this.workVersion++;
    }
    return took;
  }

  /** A dwarf sets down so many of the things it carries, where it stands, to have room for something else: rock and stone first, and no ladders. */
  private shed(d: Dwarf, n: number): void {
    for (let i = -2; i < R_COUNT && n > 0; i++) {
      const k = i === -2 ? R_ROCK : i === -1 ? R_STONE : i;
      if (k === R_LADDER || d.pack[k] <= 0) continue;
      const m = Math.min(n, d.pack[k]);
      this.layDown(d.x, d.y, d.z, k, m);
      d.pack[k] -= m;
      d.load -= m;
      n -= m;
    }
  }

  /** A dwarf empties its pack where it stands: there is nowhere to take it. */
  private unload(d: Dwarf): void {
    // On a heap that lies within arm's reach, rather than beginning another beside it.
    let x = d.x, z = d.z;
    if (!this.heaps.has(cellKey(d.x, d.y, d.z))) {
      for (let i = 0; i < 4; i++) {
        if (this.heaps.has(cellKey(d.x + SIDE_X[i], d.y, d.z + SIDE_Z[i]))) {
          x = d.x + SIDE_X[i];
          z = d.z + SIDE_Z[i];
          break;
        }
      }
    }
    for (let k = 0; k < R_COUNT; k++) {
      if (d.pack[k] <= 0) continue;
      this.layDown(x, d.y, z, k, d.pack[k]);
      d.pack[k] = 0;
    }
    d.load = 0;
  }

  // ---- telling the dwarfs what to do -------------------------------------------------------------------

  private eachCell(b: Box, fn: (x: number, y: number, z: number) => void): number {
    const x0 = Math.max(0, Math.min(b.x0, b.x1)), x1 = Math.min(WX - 1, Math.max(b.x0, b.x1));
    const y0 = Math.max(1, Math.min(b.y0, b.y1)), y1 = Math.min(WY - 2, Math.max(b.y0, b.y1));
    const z0 = Math.max(0, Math.min(b.z0, b.z1)), z1 = Math.min(WZ - 1, Math.max(b.z0, b.z1));
    let n = 0;
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (++n > MARK_MAX) return n;
      fn(x, y, z);
    }
    return n;
  }

  /** Mark rock to be dug. Rock that has not been reached yet can be marked; what is in it is not told. */
  markDig(b: Box): number {
    let n = 0;
    this.eachCell(b, (x, y, z) => {
      const id = this.world.get(x, y, z);
      if (id === CAVERN || ((NATURAL[id] || id === RUBBLE) && DIGGABLE[id])) {
        // Not the floor that something stands on.
        if (this.structAt.has(cellKey(x, y + 1, z))) return;
        if (this.world.dig.set(x, y, z, true)) n++;
      }
    });
    if (n) {
      this.bid(b, false);
      this.ordered();
      this.heldMemo.clear();
      this.dropMemo.clear();
      this.stepMemo.clear();
    }
    return n;
  }

  /** Mark what the dwarfs made - masonry, ladders, lights, benches and the rest - to be taken away. */
  markRemove(b: Box): number {
    let n = 0;
    const hit = new Set<Struct>();
    let market = false;
    const gone = new Set<Hoard>();
    this.eachCell(b, (x, y, z) => {
      const id = this.world.get(x, y, z);
      const key = cellKey(x, y, z);
      const hd = this.hoardAt(key);
      if (hd) {
        gone.add(hd);
        return;
      }
      const s = this.structAt.get(key);
      if (s) {
        hit.add(s);
        return;
      }
      if (this.marketCell(key)) {
        market = true;
        return;
      }
      if (NATURAL[id] || id === RUBBLE || !removable(id)) return;
      if (this.world.dig.set(x, y, z, true)) {
        n++;
        if (plain(id) !== BLOCK) this.removals.add(key);
      }
    });
    for (const s of hit) {
      n++;
      if (!s.built) this.dropStruct(s);
      else if (!s.remove) {
        s.remove = true;
        if (s.kind === 'yard') this.eachBase(s, (x, z) => (this.piles.get(cellKey(x, s.y, z))!.closing = true));
        // (A stockpile need not be empty to be taken down: what lies in it is left on the floor.)
        this.siteCells(s, true);
        this.structVersion++;
      }
    }
    if (market) {
      n++;
      this.dropMarket(true);
    }
    // A hoard is no more than where the coins are heaped: it is gone at once, and they lie loose.
    for (const hd of gone) {
      n++;
      this.removeHoard(hd);
    }
    if (n) {
      this.planVersion++;
      this.ordered();
      this.heldMemo.clear();
      this.dropMemo.clear();
      this.stepMemo.clear();
    }
    return n;
  }

  /** Is this cell part of the market: its wall, built or only planned, one of its lamps, or something of the hall it was built up into? */
  marketCell(key: number): boolean {
    return this.marketWalls.has(key) || this.marketLamps.has(key) || this.hall.has(key);
  }

  /** Is there something in this cell that the dwarfs made, and could take away again? */
  removableAt(x: number, y: number, z: number): boolean {
    const key = cellKey(x, y, z);
    const s = this.structAt.get(key);
    if (s) return s.built && !s.remove;
    if (this.hoardAt(key) || this.marketCell(key)) return true;
    const id = this.world.get(x, y, z);
    return !NATURAL[id] && id !== RUBBLE && removable(id) && !this.world.dig.has(x, y, z);
  }

  /** One of the works is to be taken away (see `pointRemove`). */
  pointRemoveOf(s: Struct): number {
    for (const [k, t] of this.structAt) if (t === s) return this.pointRemove(keyX(k), keyY(k), keyZ(k));
    return 0;
  }

  /**
   * Something built is pointed at, to be taken away: the dwarfs are told at once. (The mark it leaves is
   * an order like any other: pointing at that takes it back.) 1: it is to go; 0: nothing there can be taken away.
   */
  pointRemove(x: number, y: number, z: number): number {
    if (!this.removableAt(x, y, z)) return 0;
    return this.markRemove({ x0: x, y0: y, z0: z, x1: x, y1: y, z1: z }) > 0 ? 1 : 0;
  }

  /** Is there a tree in this cell? */
  treeAt(x: number, y: number, z: number): boolean {
    return (this.world.get(x, y, z) & 0x7f) === TREE;
  }

  /** Mark every tree that stands on the ground of a box to be felled. Says how many were marked. */
  markFell(b: Box): number {
    const gen = this.world.gen;
    let n = 0;
    for (let z = Math.max(1, b.z0); z <= Math.min(WZ - 2, b.z1); z++) {
      for (let x = Math.max(1, b.x0); x <= Math.min(WX - 2, b.x1); x++) {
        const y = gen.heightAt(x, z);
        const key = cellKey(x, y, z);
        if (!this.treeAt(x, y, z) || this.fells.has(key)) continue;
        this.fells.set(key, 0);
        this.sites.set(x, y, z, true);
        n++;
      }
    }
    if (n) {
      this.planVersion++;
      this.ordered();
    }
    return n;
  }

  /** How far a tree is on the way to coming down, from nought to one - and who is at it, if anybody. */
  felling(key: number): { part: number; who: Dwarf | null } {
    const done = this.fells.get(key) ?? 0;
    let who: Dwarf | null = null;
    const id = this.claims.get(key);
    if (id !== undefined) {
      const d = this.byId(id);
      if (d && d.task && d.task.kind === 'fell' && d.task.cell === key) who = d;
    }
    // The stroke in hand counts for as much of it as is done.
    const stroke = who && who.act === A_FELL ? FELL_STROKE - who.work : 0;
    return { part: Math.min(1, (done + stroke) / TREE_CFG.time), who };
  }

  /** Take back whatever has been asked for in a box: digging, building, taking away. */
  cancel(b: Box): number {
    let n = 0;
    const hit = new Set<Struct>();
    let market = false;
    this.eachCell(b, (x, y, z) => {
      const key = cellKey(x, y, z);
      const s = this.structAt.get(key);
      if (s) {
        hit.add(s);
        return;
      }
      if (this.world.dig.set(x, y, z, false)) {
        n++;
        this.removals.delete(key);
        this.carve.delete(key);
        // A ladder of the dwarfs' own that was coming down, and is told to stay: it is nobody's to take down now.
        if (this.unrig === key) {
          this.unrig = -1;
          for (const k of this.rungsOf(key)) {
            this.rigged.delete(k);
            this.rungUse.delete(k);
          }
        }
      }
      if (this.builds.delete(key)) {
        this.sites.set(x, y, z, false);
        n++;
        if (this.marketWalls.has(key)) market = true;
      }
      if (this.fells.delete(key)) {
        this.sites.set(x, y, z, false);
        n++;
      }
    });
    // A tree is taken back by the ground it stands on, as well.
    if (this.fells.size > 0) {
      const gen = this.world.gen;
      for (let z = Math.max(0, b.z0); z <= Math.min(WZ - 1, b.z1); z++) {
        for (let x = Math.max(0, b.x0); x <= Math.min(WX - 1, b.x1); x++) {
          const y = gen.heightAt(x, z);
          if (y < b.y0 - 1 || y > b.y1 + 3) continue;
          if (this.fells.delete(cellKey(x, y, z))) {
            this.sites.set(x, y, z, false);
            n++;
          }
        }
      }
    }
    for (const s of hit) {
      if (!s.built) {
        this.dropStruct(s);
        n++;
      } else if (s.remove) {
        s.remove = false;
        if (s.kind === 'yard') this.eachBase(s, (x, z) => (this.piles.get(cellKey(x, s.y, z))!.closing = false));
        this.siteCells(s, false);
        this.structVersion++;
        n++;
      }
    }
    // A market wall with a piece taken out of its plan will never stand: the whole plan goes.
    if (market && this.market && !this.market.open) this.dropMarket(false);
    // The gate that was being built, if the box takes in any of the gateway.
    const takesIn = (g: { x: number; y: number }): boolean =>
      Math.max(b.x0, b.x1) >= g.x - 2 && Math.min(b.x0, b.x1) <= g.x + 2 && Math.max(b.y0, b.y1) >= g.y && Math.min(b.y0, b.y1) <= g.y + 5 && Math.max(b.z0, b.z1) >= GATE_Z - 2 && Math.min(b.z0, b.z1) <= GATE_Z;
    if (this.gatePlan && takesIn(this.gatePlan) && this.cancelGate()) n++;
    // And the hall the market was being built up into, if it takes in a cell of the market.
    if (this.hallPlan && this.marketHas(b.x0, b.y0, b.z0) && this.cancelHall()) n++;
    for (const g of this.gates) {
      if (!g.remove || !takesIn(g)) continue;
      this.keepWay(g);
      n++;
    }
    if (n) {
      this.planVersion++;
      this.ordered();
      this.heldMemo.clear();
      this.dropMemo.clear();
      this.stepMemo.clear();
    }
    return n;
  }

  /** May a battlement stand here: a clear cell - or one that is to be dug - with something solid under it, or planned there? */
  bearsCrenel(x: number, y: number, z: number): boolean {
    const w = this.world, here = w.get(x, y, z), key = cellKey(x, y, z);
    if ((!PASS[here] || (here & 0x7f) !== AIR) && !w.dig.has(x, y, z)) return false;
    if (this.structAt.has(key)) return false;
    const under = this.builds.get(cellKey(x, y - 1, z));
    return (SOLID[w.get(x, y - 1, z)] === 1 && !w.dig.has(x, y - 1, z)) || (!!under && SOLID[under.id] === 1);
  }

  /**
   * Plan a piece in each open cell of a box. `dir` is the way stairs climb. Great pillars are planned by
   * the quarter: a box two cells by two (or four by four, and so on) makes whole ones.
   */
  planBuild(piece: PieceId, b: Box, dir = 0, fine = false): number {
    let n = 0;
    const bx = Math.min(b.x0, b.x1), bz = Math.min(b.z0, b.z1);
    // Of rock as it was dug - or, with `fine`, of stone that has been through the furnace.
    const of = fine && (piece === 'block' || piece === 'pillar' || piece === 'stairs' || piece === 'bigpillar' || piece === 'crenel') ? FINE : 0;
    const base = of | (piece === 'block' ? BLOCK : piece === 'crenel' ? CRENEL : piece === 'pillar' ? PILLAR : piece === 'stairs' ? STAIRS + dir : piece === 'torch' ? TORCH : piece === 'lantern' ? LANTERN : piece === 'ladder' ? LADDER : PILLAR_BIG);
    this.eachCell(b, (x, y, z) => {
      const here = this.world.get(x, y, z);
      const key = cellKey(x, y, z);
      // An open cell, or one that will be open once it has been dug.
      const open = PASS[here] && (here & 0x7f) === AIR;
      if (!open && !this.world.dig.has(x, y, z)) return;
      if (this.structAt.has(key) || (piece === 'crenel' && !this.bearsCrenel(x, y, z))) return;
      // (A way in is not walled up while it is one.)
      if (piece !== 'torch' && piece !== 'lantern' && this.gateAt(x, y, z, true)) {
        this.waySpared++;
        return;
      }
      const id = piece === 'bigpillar' ? (of | (PILLAR_BIG + ((x - bx) & 1) + (((z - bz) & 1) << 1))) : base;
      this.builds.set(key, { piece, id });
      this.sites.set(x, y, z, true);
      n++;
    });
    if (n) {
      this.bid(b, true);
      this.planVersion++;
      this.ordered();
    }
    return n;
  }

  /** Remember a bidding of the king's: a box that was marked to be dug, or planned to be built in. */
  bid(b: Box, build: boolean): void {
    const o: Bidding = {
      x0: Math.min(b.x0, b.x1), y0: Math.min(b.y0, b.y1), z0: Math.min(b.z0, b.z1),
      x1: Math.max(b.x0, b.x1), y1: Math.max(b.y0, b.y1), z1: Math.max(b.z0, b.z1), build, fails: 0, until: -1000,
      shells: null, depth: null, tried: -1000, band: 0, from: 0, at: 0, far: 0, row: 0, atT: -1000, slack: 0, slackT: -1000, doneT: this.time, gatedT: -1000,
    };
    // (What it shares with one given before is its own now: the layers of that one are counted afresh.)
    for (const p of this.biddings) {
      if (p.build === build && p.shells && p.x0 <= o.x1 && p.x1 >= o.x0 && p.y0 <= o.y1 && p.y1 >= o.y0 && p.z0 <= o.z1 && p.z1 >= o.z0) {
        p.shells = null;
        p.depth = null;
        p.tried = -1000;
      }
    }
    // One that lies wholly within the new one is the same work bidden again.
    for (let i = this.biddings.length - 1; i >= 0; i--) {
      const p = this.biddings[i];
      if (p.build === build && p.x0 >= o.x0 && p.y0 >= o.y0 && p.z0 >= o.z0 && p.x1 <= o.x1 && p.y1 <= o.y1 && p.z1 <= o.z1) this.biddings.splice(i, 1);
    }
    this.biddings.push(o);
    if (this.biddings.length > 48) this.biddings.shift();
  }

  /** The bidding a cell is of - the last given that it lies in - or null. */
  private bidOf(key: number, build: boolean): Bidding | null {
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    for (let i = this.biddings.length - 1; i >= 0; i--) {
      const o = this.biddings[i];
      if (o.build === build && x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1 && z >= o.z0 && z <= o.z1) return o;
    }
    return null;
  }

  // ---- a layer at a time ---------------------------------------------------------------------------------

  /**
   * The layers of a bidding. Of what is to be dug: every column of it, by how far in it stands from a
   * column whose rock shows - from above, or from beside. (Where it shows from above, that is every column:
   * then the layers are the levels, by the order of the rows.) What no such way leads to is in no layer, and
   * is anybody's. Of what is to be built - of rock, stone and the like: what hangs on a wall has no order -
   * every row from the lowest, and of each row first what lies furthest in from its open sides.
   */
  private shellsOf(o: Bidding): void {
    o.tried = this.time;
    const w = this.world, dig = w.dig;
    const mine = new Set<number>();
    if (o.build) {
      for (const [k, plan] of this.builds) {
        const x = keyX(k), y = keyY(k), z = keyZ(k);
        if (SOLID[plan.id] === 1 && x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1 && z >= o.z0 && z <= o.z1 && this.bidOf(k, true) === o) mine.add(k);
      }
    } else {
      let n = 0;
      all: for (let y = o.y0; y <= o.y1; y++) for (let z = o.z0; z <= o.z1; z++) for (let x = o.x0; x <= o.x1; x++) {
        if (++n > MARK_MAX) break all;
        if (!dig.has(x, y, z) || !SOLID[w.get(x, y, z)]) continue;
        const k = cellKey(x, y, z);
        if (this.bidOf(k, false) === o) mine.add(k);
      }
    }
    const depth = new Map<number, number>();
    if (!o.build) {
      // By columns: the ones that show, and then a cell in at a time.
      const cols = new Map<number, number>();
      const has = new Set<number>();
      let frontC: number[] = [], above = false;
      for (const k of mine) {
        const x = keyX(k), y = keyY(k), z = keyZ(k), c = k & 0xffff;
        has.add(c);
        if (cols.has(c)) continue;
        const up = PASS[w.get(x, y + 1, z)] === 1;
        if (up || PASS[w.get(x + 1, y, z)] === 1 || PASS[w.get(x - 1, y, z)] === 1 || PASS[w.get(x, y, z + 1)] === 1 || PASS[w.get(x, y, z - 1)] === 1) {
          cols.set(c, 0);
          frontC.push(c);
          if (up) above = true;
        }
      }
      if (frontC.length === 0) {
        o.shells = null;
        o.depth = null;
        return;
      }
      let far = 0;
      while (frontC.length > 0) {
        const next: number[] = [];
        far++;
        for (const c of frontC) {
          const x = c & 255, z = c >> 8;
          for (let i = 0; i < 4; i++) {
            const nx = x + SIDE_X[i], nz = z + SIDE_Z[i];
            if (nx < 0 || nz < 0 || nx >= WX || nz >= WZ) continue;
            const nc = nx + (nz << 8);
            if (!has.has(nc) || cols.has(nc)) continue;
            cols.set(nc, far);
            next.push(nc);
          }
        }
        frontC = next;
      }
      const shells: number[][] = [];
      for (const k of mine) {
        const dep = cols.get(k & 0xffff);
        if (dep === undefined) continue;
        depth.set(k, dep);
        (shells[dep] ??= []).push(k);
      }
      for (let i = 0; i < shells.length; i++) shells[i] ??= [];
      o.shells = shells;
      o.depth = depth;
      o.band = above ? 0 : LAYER.band;
      o.from = 0;
      o.atT = -1000;
      return;
    }
    if (mine.size < 2) {
      o.shells = null;
      o.depth = null;
      return;
    }
    // How far in from the open sides of its row each piece lies: none, where its row is shut in all round.
    const rim = new Map<number, number>();
    let front: number[] = [];
    for (const k of mine) {
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      for (let i = 0; i < 4; i++) {
        const nx = x + SIDE_X[i], nz = z + SIDE_Z[i];
        if (nx < 0 || nz < 0 || nx >= WX || nz >= WZ || mine.has(cellKey(nx, y, nz)) || !PASS[w.get(nx, y, nz)]) continue;
        rim.set(k, 0);
        front.push(k);
        break;
      }
    }
    for (let far = 1; front.length > 0; far++) {
      const next: number[] = [];
      for (const k of front) {
        const x = keyX(k), y = keyY(k), z = keyZ(k);
        for (let i = 0; i < 4; i++) {
          const nx = x + SIDE_X[i], nz = z + SIDE_Z[i];
          if (nx < 0 || nz < 0 || nx >= WX || nz >= WZ) continue;
          const nk = cellKey(nx, y, nz);
          if (!mine.has(nk) || rim.has(nk)) continue;
          rim.set(nk, far);
          next.push(nk);
        }
      }
      front = next;
    }
    // The rows from the lowest; in each, the furthest in first. (The top of a column that stands under a
    // roof goes with the piece beneath it: it is set from beside that, not from within its own row.)
    const groups = new Map<number, number[]>();
    for (const k of mine) {
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      const row = !mine.has(k + 65536) && mine.has(k - 65536) && SOLID[w.get(x, y + 1, z)] === 1 ? y - 1 : y;
      const g = row * 1024 + 1023 - Math.min(1023, rim.get(k) ?? 0);
      const list = groups.get(g);
      if (list) list.push(k);
      else groups.set(g, [k]);
    }
    const shells: number[][] = [];
    for (const g of [...groups.keys()].sort((a, b) => a - b)) {
      for (const k of groups.get(g)!) depth.set(k, shells.length);
      shells.push(groups.get(g)!);
    }
    o.shells = shells;
    o.depth = depth;
    o.band = 0;
    o.from = 0;
    o.atT = -1000;
  }

  /** Which layer of a bidding is in hand, and which row of it: the first there is anything left of that could be done. */
  private layerAt(o: Bidding): void {
    if (this.time - o.atT < 0.4) return;
    o.atT = this.time;
    const sh = o.shells!, w = this.world, dig = w.dig;
    let at = sh.length, row = o.build ? Infinity : -Infinity;
    for (let i = o.from; i < sh.length; i++) {
      let any = false, free = false, stuck = 0, high = -Infinity;
      for (const k of sh[i]) {
        const x = keyX(k), y = keyY(k), z = keyZ(k);
        if (o.build) {
          const plan = this.builds.get(k);
          if (!plan) continue;
          any = true;
          // (A piece that cannot be set as things stand is not waited for.)
          if (!this.canPlace(plan, x, y, z)) continue;
          if (y < row) row = y;
        } else {
          if (!dig.has(x, y, z)) continue;
          any = true;
          // (Nor is rock that is left alone for now - a step somebody climbs out by, until a ladder stands in its stead - or that something stands on.)
          if (this.structAt.has(k + 65536)) continue;
          const step = this.isStep(k);
          if (step || this.kept(k)) {
            stuck++;
            if (!step && y > high) high = y;
            continue;
          }
          // (Nor what no pick can be got at yet: rock with rock on every side of it.)
          let open = false;
          for (let j = 0; j < 18 && !open; j += 3) open = PASS[w.get(x + NB[j], y + NB[j + 1], z + NB[j + 2])] === 1;
          if (!open) continue;
          if (y > row) row = y;
        }
        free = true;
      }
      if (!any && i === o.from) o.from++;
      if (!free && stuck > LAYER.steps) {
        // (A whole lot of it, left alone for the moment only: that is no step but the layer itself. It is waited for.)
        free = true;
      }
      if (free) {
        // (So is what is left for a moment in its top rows: the rows beneath are what it is got at from.)
        if (o.band > 0 && high > row) row = high;
        at = i;
        break;
      }
    }
    if (at !== o.at && o.slack > 0) this.heldMemo.clear();
    o.at = at;
    if (at > o.far) {
      // The work has moved on, further than it had got before: what was let go of the order is taken back, a step at a time.
      o.far = at;
      if (o.slack > 0) o.slack--;
    }
    o.row = row;
  }

  /** Is it the turn of this cell of a bidding - to be dug, or to have its piece set? */
  private layerOk(o: Bidding, key: number, y: number): boolean {
    if (!o.shells) {
      if (this.time - o.tried > 3) this.shellsOf(o);
      if (!o.shells) return true;
    }
    const dep = o.depth!.get(key);
    if (dep === undefined) return true;
    this.layerAt(o);
    if (dep < o.at) return true;
    const ok = o.build ? dep <= o.at + o.slack : o.slack === 0 ? dep === o.at && y >= o.row - o.band : dep <= o.at + o.slack - 1;
    if (!ok) {
      o.gatedT = this.time;
      this.gated = true;
    }
    return ok;
  }

  /** A search passed work over because it was not its turn. (Set by `layerOk`; looked at by whoever searched.) */
  private gated = false;
  /** When somebody last went for ladders to get at work with. */
  private rigFetchAt = -1000;

  /**
   * Somebody looked for work in vain, saw nobody at any, and was kept from some by the order of the
   * layers: where nothing has been done for a while, the order is let go a step. Says whether it was.
   */
  private loosen(): boolean {
    let any = false;
    const wait = this.time - this.rigFetchAt < LAYER.fetch ? LAYER.fetch : LAYER.wait;
    for (const o of this.biddings) {
      if (o.gatedT !== this.time || this.time - o.doneT < wait || this.time - o.slackT < LAYER.wait) continue;
      o.slack++;
      o.slackT = this.time;
      this.heldMemo.clear();
      any = true;
    }
    return any;
  }

  /** Something was done at a cell: if it is of a bidding, the work there goes on. */
  private layerDone(key: number, build: boolean): void {
    if (this.biddings.length === 0) return;
    const o = this.bidOf(key, build);
    if (!o) return;
    o.doneT = this.time;
    o.atT = -1000;
  }

  /** Has the bidding a cell is of as many at it as its share? (Asked while `fairOn` only.) */
  private bidFull(key: number, build: boolean): boolean {
    const o = this.bidOf(key, build);
    return !!o && (this.fairLoad.get(o) ?? 0) >= this.fairShare;
  }

  /**
   * Sharing the dwarfs out. With two biddings or more in hand each is to have its share of those who dig
   * and build - as many as there are of them, by the number of biddings - so that they are not all at the
   * one dig while another waits. Where one has its share already, a dwarf looking for work is given the
   * nearest that has not, to make for: null where there is nothing to share out. (A bidding nobody could
   * find anything to do at - it is out of reach, or all that can be got at is in hand - is left out for a while.)
   */
  private fairAim(d: Dwarf): Bidding | null {
    const w = this.world, bids = this.biddings;
    if (this.time - this.biddingsAt > 2) {
      this.biddingsAt = this.time;
      for (let i = bids.length - 1; i >= 0; i--) {
        const o = bids[i];
        if (!(o.build ? this.sites : w.dig).any(o.x0, o.y0, o.z0, o.x1, o.y1, o.z1)) bids.splice(i, 1);
      }
    }
    if (bids.length < 2) return null;
    const load = this.fairLoad;
    load.clear();
    let at = 1;
    for (const q of this.dwarfs) {
      const o = q.task?.bid;
      if (q === d || !o) continue;
      load.set(o, (load.get(o) ?? 0) + 1);
      at++;
    }
    let open = 0;
    for (const o of bids) if (this.time >= o.until || load.has(o)) open++;
    if (open < 2) return null;
    this.fairShare = Math.ceil(at / open);
    let best: Bidding | null = null, bestD = Infinity, full = false;
    for (const o of bids) {
      if ((load.get(o) ?? 0) >= this.fairShare) {
        full = true;
        continue;
      }
      if (this.time < o.until) continue;
      const dx = d.x < o.x0 ? o.x0 - d.x : d.x > o.x1 ? d.x - o.x1 : 0;
      const dy = d.y < o.y0 ? o.y0 - d.y : d.y > o.y1 ? d.y - o.y1 : 0;
      const dz = d.z < o.z0 ? o.z0 - d.z : d.z > o.z1 ? d.z - o.z1 : 0;
      const dist = dx + dz + dy * 1.5;
      if (dist < bestD) {
        bestD = dist;
        best = o;
      }
    }
    return full ? best : null;
  }

  /**
   * A flight of steps built in the open: `n` of them, each a cell further on and a cell higher, `width`
   * wide to the right of the way they climb (`dir`), the first standing at (ax, y0, az). Under each is
   * masonry, down to the floor. Nothing is dug for it: where something is in its way a flight ends.
   */
  planFlight(ax: number, az: number, width: number, y0: number, dir: number, n: number, fine = false): number {
    const of = fine ? FINE : 0;
    const dx = STAIR_DX[dir], dz = STAIR_DZ[dir];
    // To the right of the way it runs.
    const px = -dz, pz = dx;
    const w = this.world;
    let count = 0;
    for (let j = 0; j < width; j++) {
      for (let i = 0; i < n; i++) {
        const x = ax + dx * i + px * j, z = az + dz * i + pz * j, y = y0 + i;
        if (x < 1 || z < 1 || x >= WX - 1 || z >= WZ - 1 || y < 2 || y >= WY - 6) break;
        const here = w.get(x, y, z), b = here & 0x7f;
        const key = cellKey(x, y, z);
        if (!PASS[here] || (b !== AIR && b !== BUSH) || this.structAt.has(key) || this.structAt.has(key + 65536)) break;
        this.builds.set(key, { piece: 'stairs', id: of | (STAIRS + dir) });
        this.sites.set(x, y, z, true);
        count++;
        // A step in the open has to stand on something: masonry under it, down to the floor.
        for (let k = 1; k <= 16; k++) {
          const under = w.get(x, y - k, z);
          if ((under & 0x7f) !== AIR || !PASS[under] || y - k < 2) break;
          const uk = cellKey(x, y - k, z);
          if (this.structAt.has(uk)) break;
          this.builds.set(uk, { piece: 'block', id: of | BLOCK });
          this.sites.set(x, y - k, z, true);
          count++;
        }
      }
    }
    if (count) {
      this.planVersion++;
      this.ordered();
    }
    return count;
  }

  /**
   * A way dug on the slant: a flight of steps that climbs into the rock, or goes down into it, one cell
   * up or down for each cell in. See `slopeLayers` for what is given. Rock is cut into steps where there
   * is rock, and steps are built where there is none. `n` is how many steps: above nought they climb,
   * below it they go down, and at nought the first layer alone is dug, on the level.
   */
  planSlope(ax: number, az: number, width: number, y0: number, h: number, dir: number, n: number): number {
    let count = 0;
    const all: Box = { x0: WX, y0: WY, z0: WZ, x1: -1, y1: -1, z1: -1 };
    for (const L of slopeLayers(ax, az, width, y0, h, dir, n)) {
      for (const b of L.step ? [L.step, L.open] : [L.open]) {
        all.x0 = Math.min(all.x0, b.x0, b.x1); all.x1 = Math.max(all.x1, b.x0, b.x1);
        all.y0 = Math.min(all.y0, b.y0, b.y1); all.y1 = Math.max(all.y1, b.y0, b.y1);
        all.z0 = Math.min(all.z0, b.z0, b.z1); all.z1 = Math.max(all.z1, b.z0, b.z1);
      }
      if (L.step) {
        const b = L.step;
        this.eachCell(b, (sx, sy, sz) => {
          if (sx < 1 || sz < 1 || sx >= WX - 1 || sz >= WZ - 1 || sy < 2 || sy >= WY - 6) return;
          const key = cellKey(sx, sy, sz);
          const here = this.world.get(sx, sy, sz);
          if (this.structAt.has(key) || this.structAt.has(key + 65536)) return;
          if (SOLID[here] || (here & 0x7f) === CAVERN) {
            if (DIGGABLE[here] || (here & 0x7f) === CAVERN) {
              this.world.dig.set(sx, sy, sz, true);
              this.carve.set(key, L.stairs);
              count++;
            }
          } else if ((here & 0x7f) === AIR || (here & 0x7f) === BUSH) {
            this.builds.set(key, { piece: 'stairs', id: L.stairs });
            this.sites.set(sx, sy, sz, true);
            count++;
            // A step in the open has to stand on something: masonry under it, down to the ground.
            for (let k = 1; k <= 16; k++) {
              const under = this.world.get(sx, sy - k, sz);
              if ((under & 0x7f) !== AIR || !PASS[under] || sy - k < 2) break;
              const uk = cellKey(sx, sy - k, sz);
              if (this.structAt.has(uk)) break;
              this.builds.set(uk, { piece: 'block', id: BLOCK });
              this.sites.set(sx, sy - k, sz, true);
              count++;
            }
          }
        });
      }
      // Room to walk in.
      this.eachCell(L.open, (x, y, z) => {
        if (x < 1 || z < 1 || x >= WX - 1 || z >= WZ - 1 || y < 2 || y >= WY - 4) return;
        const id = this.world.get(x, y, z);
        if ((NATURAL[id] && DIGGABLE[id]) || id === RUBBLE || (id & 0x7f) === CAVERN) {
          if (this.world.dig.set(x, y, z, true)) count++;
        }
      });
    }
    if (count) {
      this.bid(all, false);
      this.planVersion++;
      this.ordered();
      this.heldMemo.clear();
      this.dropMemo.clear();
      this.stepMemo.clear();
    }
    return count;
  }

  /** Can a piece be set in this cell as things stand? */
  canPlace(plan: BuildPlan, x: number, y: number, z: number): boolean {
    const w = this.world;
    const here = w.get(x, y, z);
    if (!PASS[here] || !isBare(here)) return false;
    if (plan.piece === 'ladder') return this.wallBeside(x, y, z);
    if (SOLID[w.get(x, y - 1, z)]) return true;
    if (plan.piece === 'pillar' || plan.piece === 'bigpillar' || plan.piece === 'stairs' || plan.piece === 'crenel') return false;
    for (let i = 0; i < 18; i += 3) if (SOLID[w.get(x + NB[i], y + NB[i + 1], z + NB[i + 2])]) return true;
    return false;
  }

  // ---- works: stockpiles, benches, furnaces, the market -------------------------------------------------

  private readonly marketWalls = new Set<number>();
  /** The lanterns of the market: one on each post of its wall. They are the traders' own, need no coal, and burn while it is open. */
  private readonly marketLamps = new Set<number>();

  /** What the market is being built up into, and what has been brought for it so far; and the cells that is brought to. */
  hallPlan: { level: number; got: number[] } | null = null;
  private readonly hallSites = new Set<number>();
  /** The cells that the hall takes up, by what each of them is: 0 nobody walks through it, 1 a light hangs there. */
  private readonly hall = new Map<number, number>();
  /** Not all of them are as they should be yet: somebody was in the way. */
  private hallLoose = false;

  /** Light the market's lanterns, or put them out. */
  private lightMarket(on: boolean): void {
    const w = this.world;
    for (const [key, what] of this.hall) {
      if (what !== 1) continue;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const here = w.get(x, y, z), b = here & 0x7f;
      if (isVoid(here) && (b === AIR || b === GLOW)) w.set(x, y, z, (on ? GLOW : AIR) | DUG);
    }
    for (const key of this.marketLamps) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const here = w.get(x, y, z);
      if (!isVoid(here)) continue;
      const b = here & 0x7f;
      if (b === AIR || b === LANTERN || b === LANTERN_OUT) w.set(x, y, z, (on ? LANTERN : LANTERN_OUT) | DUG);
    }
  }

  /** Every cell of the floor of something, as x and z. */
  private eachBase(s: Struct, fn: (x: number, z: number) => void): void {
    for (let z = s.z; z < s.z + s.sz; z++) for (let x = s.x; x < s.x + s.sx; x++) fn(x, z);
  }

  /** Is a cell within the market's wall, or part of it? */
  private marketHas(x: number, y: number, z: number): boolean {
    const m = this.market;
    return !!m && x >= m.x && x < m.x + m.sx && z >= m.z && z < m.z + m.sz && y >= m.y && y < m.y + m.h;
  }

  /** Is there rock - or a pillar built - from the floor to the roof of something, in one column? */
  private column(x: number, y: number, z: number, h: number): boolean {
    for (let cy = y; cy < y + h; cy++) if (!SOLID[this.world.get(x, cy, z)]) return false;
    return true;
  }

  /** A cell of the market the other way about: how far across it lies, and how far in from the front. */
  private localOf(m: Frame, x: number, z: number): [number, number] {
    const x1 = m.x + m.sx - 1, z1 = m.z + m.sz - 1;
    switch (m.dir) {
      case 0:
        return [z - m.z, x1 - x];
      case 1:
        return [z1 - z, x - m.x];
      case 2:
        return [x - m.x, z1 - z];
      default:
        return [x1 - x, z - m.z];
    }
  }

  /**
   * May a pillar stand in this cell of the market hall? Anywhere but where the wall goes, in the way in,
   * and next to where a trader stands or sets up a table.
   */
  private pillarPlace(m: Frame, x: number, z: number): boolean {
    const W = STRUCTS.market.w, D = STRUCTS.market.d;
    const [u, v] = this.localOf(m, x, z);
    if (u < 1 || v < 1 || u > W - 2 || v > D - 2) return false;
    const g0 = (W - MARKET.gap) >> 1, g1 = g0 + MARKET.gap - 1;
    if (v <= 3 && u >= g0 - 1 && u <= g1 + 1) return false;
    for (const [su, sv, du, dv] of STALLS) {
      if (Math.abs(u - su) <= 1 && Math.abs(v - sv) <= 1) return false;
      if (Math.abs(u - su - du) <= 1 && Math.abs(v - sv - dv) <= 1) return false;
    }
    return true;
  }

  /**
   * Where something of a kind would stand if the cell pointed at is (x, y, z) and its front faces `dir`:
   * that cell is in its front row, as near the middle as may be, and the rest runs back from there.
   * `why` says what is against it, if anything is. Everything stands under the mountain: nothing is built
   * out of doors. The market wants a hall dug for it; the pillars that hold the roof of one up may stay.
   * With `quick`, the first thing against it is enough, and the cells in the way are not all found.
   */
  checkStruct(kind: StructKind, x: number, y: number, z: number, dir: number, quick = false): StructSite {
    const def = STRUCTS[kind];
    const across = dir >= 2;
    const sx = across ? def.w : def.d, sz = across ? def.d : def.w;
    const x0 = across ? x - ((def.w - 1) >> 1) : dir === 0 ? x - (def.d - 1) : x;
    const z0 = across ? (dir === 2 ? z - (def.d - 1) : z) : z - ((def.w - 1) >> 1);
    const site: StructSite = { x: x0, y, z: z0, sx, sz, h: def.h, why: '', bad: [] };
    const w = this.world, gen = w.gen;
    if (x0 < 2 || z0 < 2 || x0 + sx > WX - 2 || z0 + sz > WZ - 2 || y < 2 || y + def.h > WY - 2) {
      site.why = 'Too near the edge of the world';
      return site;
    }
    if (kind === 'market' && this.market) {
      site.why = 'There is a market already';
      return site;
    }
    if (kind === 'kingrack') {
      for (const o of this.structs.values()) {
        if (o.kind !== 'kingrack') continue;
        site.why = "The king has his rack already: there is one, and no more";
        return site;
      }
    }
    // Every cell of the floor is looked at, so that it can be shown which of them are in the way; what is
    // said is the gravest thing found.
    let rank = 9;
    const say = (r: number, why: string): void => {
      if (r < rank) {
        rank = r;
        site.why = why;
      }
    };
    const market = kind === 'market';
    const frame: Frame = { x: x0, z: z0, sx, sz, dir };
    const noRoom = market ? `It wants a hall dug for it: ${def.w} by ${def.d}, and ${def.h} high` : `No room: it wants ${def.w} wide, ${def.d} deep and ${def.h} high`;
    for (let cz = z0; cz < z0 + sz; cz++) {
      for (let cx = x0; cx < x0 + sx; cx++) {
        let bad = false;
        if (gen.outdoors(cx, y, cz)) {
          say(0, 'It has to stand under the mountain: nothing is built out of doors');
          bad = true;
        } else if (market && this.column(cx, y, cz, def.h)) {
          // Rock left standing from floor to roof, or a pillar built there: a hall this wide wants them.
          if (this.pillarPlace(frame, cx, cz)) continue;
          say(1, 'A pillar stands where the wall, the way in or a table goes');
          bad = true;
        }
        for (let cy = y; cy < y + def.h && !bad; cy++) {
          const id = w.get(cx, cy, cz), b = id & 0x7f;
          if (!isVoid(id)) {
            say(1, noRoom);
            bad = true;
          } else if ((b !== AIR && b !== BUSH && b !== TREE) || this.structAt.has(cellKey(cx, cy, cz)) || this.builds.has(cellKey(cx, cy, cz)) || this.marketHas(cx, cy, cz)) {
            say(2, 'Something else stands there, or is planned');
            bad = true;
          }
        }
        if (!bad && kind === 'hoist') {
          // A lift stands over a hole: there is nothing under any of its four cells.
          const under = w.get(cx, y - 1, cz), ub = under & 0x7f;
          if (!isVoid(under) || (ub !== AIR && ub !== LADDER && ub !== BUSH && ub !== TORCH && ub !== TORCH_OUT && ub !== LANTERN && ub !== LANTERN_OUT)) {
            say(3, 'It stands over a hole two cells by two: dig the hole first, as deep as the lift is to go');
            bad = true;
          } else if (this.structAt.has(cellKey(cx, y - 1, cz))) {
            say(2, 'Something else stands there, or is planned');
            bad = true;
          }
        } else if (!bad) {
          const under = w.get(cx, y - 1, cz);
          if (!SOLID[under] || isStairs(under)) {
            say(3, 'The floor is not level there');
            bad = true;
          } else if (w.dig.has(cx, y - 1, cz)) {
            say(4, 'The floor there is to be dug');
            bad = true;
          }
        }
        if (bad) {
          if (quick) return site;
          site.bad.push(cx, cz);
        }
      }
    }
    if (kind === 'hoist' && !site.why) {
      // And at the edge of the hole: there is floor beside it, to step onto the cage from.
      let edge = false;
      for (let i = 0; i < 2 && !edge; i++) edge = this.nav.stands(x0 - 1, y, z0 + i) || this.nav.stands(x0 + 2, y, z0 + i) || this.nav.stands(x0 + i, y, z0 - 1) || this.nav.stands(x0 + i, y, z0 + 2);
      if (!edge) site.why = 'It stands at the edge of the hole: there has to be floor beside it, to step onto the cage from';
    }
    if (isDoor(kind) && !site.why) {
      // It is hung in a way through: rock, or something built, on either side of it for all its height.
      const wall = (cx: number, cz: number): boolean => {
        for (let cy = y; cy < y + def.h; cy++) if (PASS[w.get(cx, cy, cz)]) return false;
        return true;
      };
      let ok = across ? wall(x0 - 1, z0) && wall(x0 + sx, z0) : wall(x0, z0 - 1) && wall(x0, z0 + sz);
      // And over its head: a door under which one could climb over shuts nothing.
      for (let cz = z0; cz < z0 + sz; cz++) for (let cx = x0; cx < x0 + sx; cx++) if (PASS[w.get(cx, y + def.h, cz)]) ok = false;
      if (z0 >= GATE_Z - 1 && this.gates.some((g) => Math.abs(x0 - g.x) <= 4 && y >= g.y - 1 && y <= g.y + 6)) site.why = 'That is the way in: the entrance gate is built there (Construct, then Entrance gate)';
      else if (!ok) site.why = `It shuts a way ${def.w === 1 ? 'one cell wide and two high' : 'two cells wide and three high'}: it wants rock on either side of it and over its head`;
    }
    return site;
  }

  /**
   * As `checkStruct` - but where it will not go just there, the nearest place within `reach` cells where
   * it will: so that a hall dug for the market need not be pointed at to the very cell. Says where it
   * would stand, and the cell to plan it at.
   */
  fitStruct(kind: StructKind, x: number, y: number, z: number, dir: number, reach: number): { site: StructSite; x: number; z: number } {
    const first = this.checkStruct(kind, x, y, z, dir);
    if (!first.why || reach <= 0) return { site: first, x, z };
    for (let r = 1; r <= reach; r++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          if (this.checkStruct(kind, x + dx, y, z + dz, dir, true).why) continue;
          return { site: this.checkStruct(kind, x + dx, y, z + dz, dir), x: x + dx, z: z + dz };
        }
      }
    }
    return { site: first, x, z };
  }

  /** Plan a stockpile, a bench, a furnace or the market. Says what is against it, or nothing if it is planned. */
  planStruct(kind: StructKind, x: number, y: number, z: number, dir: number): string {
    const site = this.checkStruct(kind, x, y, z, dir);
    if (site.why) return site.why;
    const s = this.newStruct(kind, site.x, site.y, site.z, dir);
    this.clearGround(s);
    if (kind === 'market') {
      this.planWalls(s);
      // And the road, which has passed the gate by until now, puts out a branch to it.
      this.layBranch();
      // Nobody of the valley gets in at a low gate, or at a hole in the rock: that is said at once.
      if (this.gateLevel < GATE.tall) {
        this.lowSaid = this.time;
        this.events.push({ type: 'hint', what: 'lowgate' });
      }
    } else this.siteCells(s, true);
    this.planVersion++;
    this.structVersion++;
    this.ordered();
    return '';
  }

  private newStruct(kind: StructKind, x: number, y: number, z: number, dir: number): Struct {
    const def = STRUCTS[kind];
    const across = dir >= 2;
    const s: Struct = {
      id: this.nextId++, kind, x, y, z, sx: across ? def.w : def.d, sz: across ? def.d : def.w, h: def.h, dir, key: cellKey(x, y, z),
      built: false, remove: false, got: new Array(R_COUNT).fill(0), held: 0, coal: 0, made: 0, t: 0, heat: 0, on: true, lit: false, walls: [], open: false, level: kind === 'market' ? 1 : 0, desk: -1, standing: kind === 'market' ? new Array(TRADES.length).fill(0) : [], dealt: kind === 'market' ? new Array(TRADES.length).fill(0) : [], swing: 0, hurt: 0, hurtAt: -1000, broken: false, used: -1000, arms: [0, 0, 0], cage: null, keeper: -1, keptAt: -1000, lost: false,
    };
    this.structs.set(s.id, s);
    if (kind === 'market') this.market = s;
    else for (let cy = y; cy < y + s.h; cy++) this.eachBase(s, (cx, cz) => this.structAt.set(cellKey(cx, cy, cz), s));
    return s;
  }

  /** Bushes and trees where something is to stand are cleared away. */
  private clearGround(s: Struct): void {
    const w = this.world;
    for (let cy = s.y; cy < s.y + s.h; cy++) {
      this.eachBase(s, (cx, cz) => {
        const id = w.get(cx, cy, cz), b = id & 0x7f;
        if (isVoid(id) && (b === BUSH || b === TREE)) w.set(cx, cy, cz, AIR | (id & DUG));
      });
    }
  }

  /** Dwarfs are wanted at the foot of something, or are not. */
  private siteCells(s: Struct, on: boolean): void {
    this.eachBase(s, (x, z) => this.sites.set(x, s.y, z, on));
  }

  /** It is built: its cells are taken up, and it begins to be what it is. (Called from outside only to set a scene.) */
  raise(s: Struct): void {
    const w = this.world;
    s.built = true;
    // (A guard stand is built with what a guard wears and carries on it: and a crossbow stand likewise.)
    if (isPost(s.kind)) s.arms[0] = 1;
    // What lay on the ground a stockpile is built on is in it from the first.
    const had: number[] = new Array(R_COUNT).fill(0);
    if (s.kind === 'yard') {
      this.eachBase(s, (cx, cz) => {
        const key = cellKey(cx, s.y, cz);
        const h = this.heaps.get(key);
        if (!h) return;
        for (let k = 0; k < R_COUNT; k++) {
          had[k] += h[k];
          this.total[k] -= h[k];
          h[k] = 0;
        }
        this.heapGone(key);
      });
    }
    if (isDoor(s.kind)) this.hangDoor(s);
    else if (s.kind === 'hoist') this.hangCage(s);
    else {
      for (let cy = s.y; cy < s.y + s.h; cy++) {
        this.eachBase(s, (cx, cz) => {
          const was = w.get(cx, cy, cz);
          w.set(cx, cy, cz, WORKS | (was & DUG));
        });
      }
    }
    this.siteCells(s, false);
    if (s.kind === 'brazier') {
      // Of the coal it was built with, one piece burns and the rest lies under it.
      const coal = STRUCTS.brazier.cost.reduce((n, [k, c]) => (k === R_COAL ? n + c : n), 0);
      s.coal = Math.max(0, coal - 1);
      s.t = LIGHT_CFG.bowlBurn;
      this.setLit(s, true);
    }
    if (s.kind === 'yard') {
      this.eachBase(s, (x, z) => {
        this.piles.set(cellKey(x, s.y, z), { kind: -1, n: 0, closing: false });
        this.stores.set(x, s.y, z, true);
        this.yardCells.set(x, s.y, z, true);
      });
      this.takeStock();
      for (let k = R_COUNT - 1; k >= 0; k--) if (had[k] > 0) this.store(k, had[k], s.x, s.y, s.z);
      // There is room now: whatever lies about is wanted in it, from this moment.
      this.sweep();
    }
    this.structVersion++;
    this.storeVersion++;
    this.planVersion++;
    this.workVersion++;
  }

  // ---- lifts ---------------------------------------------------------------------------------------------

  /** Every lift that stands. */
  private readonly hoists: Struct[] = [];
  /** The king, on the deck of a lift on his own feet, wants it up (1) or down (-1): set by whoever reads the keys. */
  kingRide = 0;
  /** While work is looked for: what the dwarfs marked of themselves - coal and ore that shows - is passed over. */
  private noSeams = false;
  private readonly cageOn: Mover[] = [];
  /** The one who plays has been told how a lift is worked. */
  private liftSaid = false;

  /** Every lift that stands, for whoever draws them - or walks onto one. */
  get lifts(): readonly Struct[] {
    return this.hoists;
  }

  /** A lift as it stands: its shaft is the cage's, from under the drum down to the foot of the hole. */
  private hangCage(s: Struct): void {
    const w = this.world;
    this.eachBase(s, (cx, cz) => {
      for (let cy = s.y; cy < s.y + 2; cy++) w.set(cx, cy, cz, HOIST | (w.get(cx, cy, cz) & DUG));
      w.set(cx, s.y + 2, cz, WORKS | (w.get(cx, s.y + 2, cz) & DUG));
    });
    const at = s.y - Math.max(0, Math.round(s.t));
    s.cage = { depth: 0, deck: at, odeck: at, from: at, dir: 0, hopT: 0, went: 0, calls: new Map(), riders: [], king: false, stood: 0, joinT: -1e9, kept: 0, lost: 0, kingAt: -1, kingTill: 0, kingFirst: false, scan: 0.5 };
    if (!this.hoists.includes(s)) this.hoists.push(s);
    this.plumb(s);
    this.workVersion++;
  }

  /** The shaft is nobody's any more: open air again, all the way down. */
  private unhang(s: Struct): void {
    const c = s.cage;
    if (!c) return;
    const w = this.world;
    for (let cy = s.y - c.depth; cy < s.y + 2; cy++) {
      this.eachBase(s, (cx, cz) => {
        const was = w.get(cx, cy, cz);
        if ((was & 0x7f) === HOIST) w.set(cx, cy, cz, AIR | (was & DUG));
      });
    }
    s.cage = null;
    s.t = 0;
    this.gateLifts();
    this.workVersion++;
  }

  /**
   * Where one gets on a lift and where one gets off it, at every level with floor beside the shaft: on one side
   * of it, two cells wide, on; and on another - the one over against it, if it can be - off. Where there is floor
   * on one side only, one of its two cells is for the one and one for the other; and where there is but one
   * cell, both go by that. What lies apart - a room on either side of the shaft, with no way round
   * between them - has each its own.
   */
  private gateLifts(): void {
    const nav = this.nav;
    nav.liftIn.clear();
    nav.liftOut.clear();
    nav.apart.clear();
    for (const s of this.hoists) {
      const c = s.cage;
      if (!c) continue;
      const foot = s.y - c.depth;
      if (SOLID[this.world.get(s.x, foot - 1, s.z)] === 1) this.eachBase(s, (x, z) => void nav.apart.add(cellKey(x, foot, z)));
      for (let y = foot; y <= s.y; y++) {
        // The cells beside it, a side at a time: east, south, west, north.
        const by = this.liftBy;
        by.length = 0;
        for (let i = 0; i < 2; i++) by.push(s.x + 2, s.z + i);
        for (let i = 0; i < 2; i++) by.push(s.x + i, s.z + 2);
        for (let i = 0; i < 2; i++) by.push(s.x - 1, s.z + i);
        for (let i = 0; i < 2; i++) by.push(s.x + i, s.z - 1);
        const left: number[] = [];
        for (let i = 0; i < 8; i++) if (nav.stands(by[2 * i], y, by[2 * i + 1])) left.push(i);
        while (left.length > 0) {
          // Those that can be walked between, near the shaft and not through it.
          const near = this.walkedFrom(s, by[2 * left[0]], y, by[2 * left[0] + 1]);
          const mine = left.filter((i) => near.has(cellKey(by[2 * i], y, by[2 * i + 1])));
          for (const i of mine) left.splice(left.indexOf(i), 1);
          if (mine.length === 0) {
            left.shift();
            continue;
          }
          const key = (i: number): number => cellKey(by[2 * i], y, by[2 * i + 1]);
          for (const i of mine) nav.apart.add(key(i));
          if (mine.length === 1) continue;
          const side = [0, 1, 2, 3].map((k) => mine.filter((i) => i >> 1 === k));
          let a = -1, b = -1, best = 0;
          for (let i = 0; i < 4; i++) {
            for (let j = i + 1; j < 4; j++) {
              const v = Math.min(side[i].length, side[j].length) * 4 + (side[i].length + side[j].length) * (Math.min(side[i].length, side[j].length) > 0 ? 1 : 0) + (j === i + 2 ? 1 : 0);
              if (side[i].length > 0 && side[j].length > 0 && v > best) {
                best = v;
                a = i;
                b = j;
              }
            }
          }
          const on = a >= 0 ? side[a] : [mine[0]], off = a >= 0 ? side[b] : [mine[1]];
          for (const i of mine) {
            // (By the sides that are neither, nobody goes on or off: and there one may stand.)
            const k = key(i);
            if (!on.includes(i)) nav.liftOut.add(k);
            if (!off.includes(i)) nav.liftIn.add(k);
            if (!on.includes(i) && !off.includes(i)) nav.apart.delete(k);
          }
        }
      }
    }
  }

  private readonly liftBy: number[] = [];

  /** What can be walked to from a place by the shaft of a lift, close about it, without going through it. */
  private walkedFrom(s: Struct, x0: number, y0: number, z0: number): Set<number> {
    const nav = this.nav, w = this.world;
    const seen = new Set<number>([cellKey(x0, y0, z0)]);
    const todo = [x0, y0, z0];
    nav.oneWay = false;
    for (let i = 0; i < todo.length && i < 1200; i += 3) {
      const n = nav.steps(todo[i], todo[i + 1], todo[i + 2], false);
      for (let j = 0; j < n; j++) {
        const x = nav.nx[j], y = nav.ny[j], z = nav.nz[j];
        if (x < s.x - 5 || x > s.x + 6 || z < s.z - 5 || z > s.z + 6 || Math.abs(y - y0) > 2) continue;
        const k = cellKey(x, y, z);
        if (seen.has(k) || (w.get(x, y, z) & 0x7f) === HOIST) continue;
        seen.add(k);
        todo.push(x, y, z);
      }
    }
    nav.oneWay = true;
    return seen;
  }

  /**
   * How far down the shaft of a lift goes: as far as all four of its cells are open. What has been dug
   * under it since is the cage's too; what has been filled in is its no longer. (A ladder or a lamp in one
   * of the four is left where it is: the cage goes by it.)
   */
  private plumb(s: Struct): void {
    const c = s.cage!, w = this.world;
    const open = (x: number, y: number, z: number): boolean => {
      const id = w.get(x, y, z), b = id & 0x7f;
      return isVoid(id) && (b === AIR || b === HOIST || b === BUSH || b === LADDER || b === TORCH || b === TORCH_OUT || b === LANTERN || b === LANTERN_OUT);
    };
    let depth = 0;
    while (depth < CAGE.deep && s.y - depth - 1 > 1) {
      const y = s.y - depth - 1;
      if (!open(s.x, y, s.z) || !open(s.x + 1, y, s.z) || !open(s.x, y, s.z + 1) || !open(s.x + 1, y, s.z + 1)) break;
      depth++;
    }
    let changed = depth !== c.depth;
    for (let k = 1, far = Math.max(depth, c.depth); k <= far; k++) {
      const y = s.y - k;
      this.eachBase(s, (cx, cz) => {
        const was = w.get(cx, y, cz), b = was & 0x7f;
        if (k <= depth ? b === AIR || b === BUSH : b === HOIST) {
          w.set(cx, y, cz, (k <= depth ? HOIST : AIR) | (was & DUG));
          changed = true;
        }
      });
    }
    c.depth = depth;
    // (Rock has come down into it under the cage: it stands where the shaft ends now.)
    if (c.dir === 0 && c.deck < s.y - depth) {
      c.deck = c.odeck = c.from = s.y - depth;
      s.t = depth;
    }
    if (changed) this.workVersion++;
    this.gateLifts();
  }

  /** One of those who climb the rope of a lift, and are not carried by its cage: a goblin. */
  private ropeHand(m: Mover): boolean {
    return (m as Trader).gob === true;
  }

  /** The lift whose shaft a cell is in, if it is in one. */
  private hoistOf(x: number, y: number, z: number): Struct | null {
    for (const s of this.hoists) {
      const c = s.cage;
      if (c && x >= s.x && x < s.x + 2 && z >= s.z && z < s.z + 2 && y <= s.y + 1 && y >= s.y - c.depth) return s;
    }
    return null;
  }

  /** Is a mover in the cage of a lift: in its shaft, where the cage stands - or is taking it? */
  private aboard(m: Mover): boolean {
    if ((this.world.get(m.x, m.y, m.z) & 0x7f) !== HOIST) return false;
    const s = this.hoistOf(m.x, m.y, m.z);
    if (!s) return false;
    const c = s.cage!;
    return c.riders.includes(m) || (c.dir === 0 && c.deck === m.y);
  }

  /**
   * One would step onto the deck of a lift from beside it, where another stands who is going with the cage:
   * that one moves over to a place on the deck that is free, if there is one - the one furthest from where
   * the newcomer gets on. Says whether it does: the cage waits for both of them.
   */
  private moveDown(m: Mover, o: Mover, tx: number, ty: number, tz: number): boolean {
    if (o.md > 0 || o.tall || o === this.kingM || o.x !== tx || o.y !== ty || o.z !== tz) return false;
    if ((this.world.get(tx, ty, tz) & 0x7f) !== HOIST) return false;
    const s = this.hoistOf(tx, ty, tz);
    const c = s ? s.cage : null;
    if (!s || !c || s.remove || c.dir !== 0 || c.deck !== ty) return false;
    if (m.x >= s.x && m.x < s.x + 2 && m.z >= s.z && m.z < s.z + 2) return false;
    // (One who is getting off here is waited for, or changed places with, as anywhere.)
    if (this.wishOf(o) === 2 || !this.movable(o)) return false;
    return this.shift(s, o, m.x, m.z);
  }

  /** One who is aboard moves over to a free place on the deck beside it - the one further from (fx, fz) - and goes on its way from there. Says whether it did. */
  private shift(s: Struct, o: Mover, fx: number, fz: number): boolean {
    if (o.md > 0) return false;
    let best = -1, far = -1;
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? 2 * s.x + 1 - o.x : o.x, z = i === 0 ? o.z : 2 * s.z + 1 - o.z;
      const k = cellKey(x, o.y, z);
      if (this.occ.has(k) || this.taken(x, o.y, z, o)) continue;
      const d = Math.abs(x + 0.5 - fx) + Math.abs(z + 0.5 - fz);
      if (d > far) {
        far = d;
        best = k;
      }
    }
    if (best < 0) return false;
    // Its way, from its new place: straight up or down there as far as it went up or down here, and across then.
    const from = o.path, at = o.pi, ox = o.x, oz = o.z, nx = keyX(best), nz = keyZ(best);
    const way = [best];
    let i = at, y = o.y;
    if (i < from.length && from[i] === best) i++;
    else {
      while (i < from.length && keyX(from[i]) === ox && keyZ(from[i]) === oz) {
        y = keyY(from[i++]);
        way.push(cellKey(nx, y, nz));
      }
      if (i < from.length && from[i] !== cellKey(nx, y, nz)) way.push(cellKey(ox, y, oz));
      else if (i < from.length) i++;
    }
    for (; i < from.length; i++) way.push(from[i]);
    o.path = way;
    o.pi = 0;
    o.via = null;
    o.viaOf = null;
    o.bumpAt = -1;
    return true;
  }

  /** Is there floor beside the shaft of a lift at a level: somewhere to step off the cage onto? */
  private landing(s: Struct, y: number): boolean {
    const nav = this.nav;
    for (let i = 0; i < 2; i++) {
      if (nav.stands(s.x - 1, y, s.z + i) || nav.stands(s.x + 2, y, s.z + i) || nav.stands(s.x + i, y, s.z - 1) || nav.stands(s.x + i, y, s.z + 2)) return true;
    }
    return false;
  }

  /** What one aboard a lift wants of it next: up (1), down (-1), off it (2) - or nothing (0). (Across its deck it goes for the sake of the one or the other.) */
  private wishOf(m: Mover): number {
    return this.wishFrom(m, m.pi, m.y);
  }

  /** The same, of what is left of its way from step `i` on, with its feet at a level of the shaft. */
  private wishFrom(m: Mover, i: number, y: number): number {
    for (; i < m.path.length; i++) {
      const k = m.path[i], ky = keyY(k);
      if ((this.world.get(keyX(k), ky, keyZ(k)) & 0x7f) !== HOIST) return 2;
      if (ky !== y) return ky > y ? 1 : -1;
    }
    return 0;
  }

  /** Which way those go who are aboard a lift: up (1), down (-1), or nobody wants either (0). */
  private wayOf(s: Struct): number {
    const c = s.cage!;
    let up = 0, down = 0;
    for (let i = 0; i < 4; i++) {
      const m = this.occ.get(cellKey(s.x + (i & 1), c.deck, s.z + (i >> 1)));
      if (!m || m.tall || m === this.kingM || this.ropeHand(m)) continue;
      const v = this.wishOf(m);
      if (v === 1) up++;
      else if (v === -1) down++;
    }
    return up > 0 && down > 0 ? (c.went !== 0 ? c.went : 1) : up > 0 ? 1 : down > 0 ? -1 : 0;
  }

  /** How many places there are free on the deck of a lift, where it stands - but for the one that is kept for the king. */
  private roomOn(s: Struct): number {
    const c = s.cage!;
    let n = CAGE.holds;
    for (let i = 0; i < 4; i++) if (this.occ.has(cellKey(s.x + (i & 1), c.deck, s.z + (i >> 1)))) n--;
    return c.kingAt >= 0 && !this.kingOn(s) ? n - 1 : n;
  }

  /** Is the king on the deck of a lift, on his own feet or not? */
  private kingOn(s: Struct): boolean {
    const k = this.king;
    return k.x >= s.x && k.x < s.x + 2 && k.z >= s.z && k.z < s.z + 2 && Math.abs(k.y - s.cage!.deck) < CAGE.reach;
  }

  /** How many are about to get on a lift where it stands, and want to go the way it goes (0: either way). */
  private lining(s: Struct, L: number, way: number): number {
    let n = 0;
    for (const d of this.dwarfs) {
      if (d.free || d.stun > 0 || Math.abs(d.y - L) > 1 || d.pi >= d.path.length) continue;
      if (d.x < s.x - 4 || d.x > s.x + 5 || d.z < s.z - 4 || d.z > s.z + 5) continue;
      if (d.x >= s.x && d.x < s.x + 2 && d.z >= s.z && d.z < s.z + 2) continue;
      for (let i = d.pi; i < d.path.length && i < d.pi + 3; i++) {
        const k = d.path[i], x = keyX(k), z = keyZ(k);
        if (x < s.x || x > s.x + 1 || z < s.z || z > s.z + 1) continue;
        if (keyY(k) !== L) break;
        const v = this.wishFrom(d, i + 1, L);
        if (way === 0 || v === way || v === 2) n++;
        break;
      }
    }
    return n;
  }

  /** Does one stand by the shaft of a lift, and wait to get on? */
  private waitsLift(m: Mover): boolean {
    if (m.md > 0 || m.pi >= m.path.length) return false;
    const k = m.path[m.pi];
    return (keyX(k) !== m.x || keyZ(k) !== m.z) && (this.world.get(keyX(k), keyY(k), keyZ(k)) & 0x7f) === HOIST && (this.world.get(m.x, m.y, m.z) & 0x7f) !== HOIST;
  }

  /** How many steps on along its way one gets on a lift, if it is within so many: else -1. */
  private boardsIn(m: Mover, most: number): number {
    if ((this.world.get(m.x, m.y, m.z) & 0x7f) === HOIST) return -1;
    for (let i = m.pi; i < m.path.length && i < m.pi + most; i++) {
      const k = m.path[i];
      if ((this.world.get(keyX(k), keyY(k), keyZ(k)) & 0x7f) === HOIST) return i - m.pi;
    }
    return -1;
  }

  /**
   * One on its way to a lift finds another in its way who waits for the same. It does not push: it takes the
   * other of the two places one gets on from, if that is free - so that they stand two and two - and else
   * it waits behind. True if it has been seen to.
   */
  private lineUp(d: Dwarf, o: Mover): boolean {
    const nav = this.nav, n = this.boardsIn(d, 5);
    if (n < 1 || o.tall || o === this.kingM) return false;
    if (n === 1 && this.waitsLift(o)) {
      const door = d.path[d.pi], deck = d.path[d.pi + 1], y = keyY(door), s = this.hoistOf(keyX(deck), keyY(deck), keyZ(deck));
      const ox = keyX(door), oz = keyZ(door), dx = keyX(deck), dz = keyZ(deck);
      for (let q = -1; q <= 1 && s && keyY(deck) === y; q += 2) {
        // (Along the side of the shaft.)
        const ax = dx === ox ? q : 0, az = dz === oz ? q : 0;
        const ex = ox + ax, ez = oz + az, tx = dx + ax, tz = dz + az;
        if (tx < s.x || tx > s.x + 1 || tz < s.z || tz > s.z + 1) continue;
        const k = cellKey(ex, y, ez);
        if (nav.liftOut.has(k) || this.occ.has(k) || this.taken(ex, y, ez, d) || this.inWay(d, ex, y, ez) || !this.canGo(d, d.x, d.y, d.z, ex, y, ez)) continue;
        const way = [k, cellKey(tx, y, tz)];
        let i = d.pi + 2, yy = y;
        while (i < d.path.length && keyX(d.path[i]) === dx && keyZ(d.path[i]) === dz) {
          yy = keyY(d.path[i++]);
          way.push(cellKey(tx, yy, tz));
        }
        if (i < d.path.length && d.path[i] === cellKey(tx, yy, tz)) i++;
        else if (i < d.path.length) way.push(cellKey(dx, yy, dz));
        for (; i < d.path.length; i++) way.push(d.path[i]);
        d.path = way;
        d.pi = 0;
        d.via = null;
        d.viaOf = null;
        d.bumpAt = -1;
        return true;
      }
    }
    if (!this.waitsLift(o) && !(o.md <= 0 && this.boardsIn(o, 5) >= 0)) return false;
    if (d.barT < 0) d.barT = this.time;
    // (Not for ever: if the cage never comes, it thinks again.)
    if (this.time - d.barT > 25) return false;
    d.act = A_IDLE;
    return true;
  }

  /**
   * The king calls a lift to him, wherever it is and whoever is on it: it comes to his level before it goes
   * anywhere else, and there is a place on it for him. Gives why not, or nothing.
   */
  callLift(s: Struct): string {
    const c = s.cage;
    if (!c || s.remove) return 'The lift is being taken down';
    if (this.kingOn(s)) return 'You are on it: Space takes it up, Ctrl down';
    const lv = Math.round(this.king.y);
    let best = -1, far = Infinity;
    for (let y = s.y - c.depth; y <= s.y; y++) {
      const off = Math.abs(y - lv);
      if (off < far && this.landing(s, y)) {
        far = off;
        best = y;
      }
    }
    if (best < 0) return 'There is no floor beside its shaft to get on from';
    c.kingAt = best;
    c.kingFirst = true;
    c.kingTill = this.time + 120;
    return '';
  }

  /**
   * A step that has to do with a lift: into its shaft, or up or down it. Into the shaft one steps only
   * where the cage stands; and it is the cage that takes one up and down. True if the step has to wait -
   * for the cage to come, or to stop. (At the foot of the shaft there is a floor, walked on like any other.)
   */
  private cageHolds(m: Mover, tx: number, ty: number, tz: number): boolean {
    // (A goblin waits for no cage: it goes up and down the shaft by the rope, hand over hand.)
    if (this.ropeHand(m)) return false;
    const w = this.world;
    const to = (w.get(tx, ty, tz) & 0x7f) === HOIST, from = (w.get(m.x, m.y, m.z) & 0x7f) === HOIST;
    if (!to && !from) return false;
    const s = (to ? this.hoistOf(tx, ty, tz) : null) ?? (from ? this.hoistOf(m.x, m.y, m.z) : null);
    if (!s) return false;
    const c = s.cage!;
    const call = (lv: number): void => {
      const a = c.calls.get(lv);
      if (a) a[1] = this.time;
      else c.calls.set(lv, [this.time, this.time]);
    };
    if (tx === m.x && tz === m.z) {
      // Up or down: the cage does that. It is called to where one waits for it.
      if (!to || !from) return false;
      if (c.dir === 0 && c.deck !== m.y) call(m.y);
      return true;
    }
    if (to) {
      // At the foot of the shaft there is a floor, and one who is in the shaft walks on it as on any other.
      // From beside it one steps in only where the cage stands, as higher up: nobody waits under a cage.
      if (from && SOLID[w.get(tx, ty - 1, tz)] === 1) return false;
      // (Onto one that is to be taken down nobody gets any more.)
      if (!from && s.remove) return true;
      if (c.dir !== 0 || c.deck !== ty) {
        if (!s.remove) call(ty);
        return true;
      }
      // Across the deck one goes only to get off: for the rest of the ride it stays where it is.
      if (from) return Math.abs(this.wishOf(m)) === 1;
      // On it, when whoever gets off here has got off; when there is room; and when it goes the right way.
      for (let i = 0; i < 4; i++) {
        const o = this.occ.get(cellKey(s.x + (i & 1), ty, s.z + (i >> 1)));
        if (o && !o.tall && o !== this.kingM && this.wishOf(o) === 2 && o.pi < o.path.length && c.kept < 1.5) return true;
      }
      const way = this.wayOf(s), mine = this.wishFrom(m, m.pi + 1, ty);
      if (this.roomOn(s) <= 0 || (way !== 0 && Math.abs(mine) === 1 && mine !== way)) {
        call(ty);
        return true;
      }
      return false;
    }
    // Off it: when it stands.
    return c.dir !== 0 && c.riders.includes(m);
  }

  /** Which way the nearest level is with floor beside the shaft - down, if there is one as near either way. */
  private toLanding(s: Struct, L: number): number {
    const top = s.y, foot = s.y - s.cage!.depth;
    for (let r = 1; r <= top - foot; r++) {
      if (L - r >= foot && this.landing(s, L - r)) return -1;
      if (L + r <= top && this.landing(s, L + r)) return 1;
    }
    return 0;
  }

  /**
   * One who stands at the foot of a shaft is to be gone from there: the cage comes down, or goes up over it.
   * It drops what it is at and walks off; with `now`, it is set down beside the shaft at once.
   */
  private seeOff(s: Struct, d: Dwarf, now: boolean): void {
    if (d.md > 0 && !now) return;
    const out = (k: number): boolean => keyX(k) < s.x || keyX(k) > s.x + 1 || keyZ(k) < s.z || keyZ(k) > s.z + 1;
    if (now && d.md <= 0) {
      // (Out by the floor, on whichever side there is room: not up the shaft.)
      const nav = this.nav;
      nav.rides = nav.oneWay = false;
      const f = nav.find(d.x, d.y, d.z, (x, y, z) => (out(cellKey(x, y, z)) && !this.taken(x, y, z, d) && !this.inWay(d, x, y, z) ? 1 : 0), false, 400);
      nav.rides = nav.oneWay = true;
      if (f && f.path.length > 0) {
        const to = f.path[f.path.length - 1];
        if (d.task) this.dropTask(d);
        d.work = 0;
        this.ground(d, [keyX(to), keyY(to), keyZ(to)]);
        this.claimPlace(d, to);
        return;
      }
    }
    // (It is on its way out.)
    if (d.pi < d.path.length && this.wishOf(d) === 2) return;
    if (!this.movable(d) || this.time - d.offAt < 0.5) return;
    if (d.task) this.dropTask(d);
    d.work = 0;
    d.shoved = -1;
    this.clearOff(d);
  }

  /** The king waits by a lift where it stands: the place on its deck that is nearest to him is made free. True while somebody is moving for it. */
  private roomForKing(s: Struct): boolean {
    const c = s.cage!, k = this.king;
    let best = -1, near = Infinity, free = 0;
    for (let i = 0; i < 4; i++) {
      const x = s.x + (i & 1), z = s.z + (i >> 1), d = Math.hypot(x + 0.5 - k.x, z + 0.5 - k.z);
      if (!this.occ.has(cellKey(x, c.deck, z))) free++;
      if (d < near) {
        near = d;
        best = cellKey(x, c.deck, z);
      }
    }
    const o = this.occ.get(best);
    if (!o || o === this.kingM || o.tall || near > 4) return false;
    if (o.md > 0) return true;
    if (free > 0) return this.shift(s, o, k.x, k.z);
    // Full: one of them gets off, and waits for the next.
    if (!this.movable(o) || this.time - (o as Dwarf).offAt < 1) return false;
    return this.clearOff(o as Dwarf);
  }

  /**
   * The lifts go. Each takes whoever is aboard where they want to go, a level at a time - on the way it
   * was going, where they want both ways - and with nobody aboard who wants anything, it goes where it is
   * called. It waits for whoever is getting on or off, and a moment for more to come; and it stops on its
   * way only where somebody gets off, or waits to go the same way. Where the king calls it, it goes first.
   */
  private tickCages(dt: number): void {
    const occ = this.occ, k = this.king, km = this.kingM;
    for (const s of this.hoists) {
      const c = s.cage;
      if (!c) {
        // (It was to come down, and is not to after all.)
        if (!s.remove) this.hangCage(s);
        continue;
      }
      c.odeck = c.deck;
      c.scan -= dt;
      if (c.scan <= 0) {
        c.scan = 0.5;
        this.plumb(s);
      }
      const top = s.y, foot = s.y - c.depth;
      if (c.dir !== 0) {
        // On its way from one level to the next.
        c.hopT += dt;
        if (c.hopT / CAGE.hop < 1) {
          c.deck = c.from + c.dir * (c.hopT / CAGE.hop);
          if (c.king && !this.kingIn) k.y = c.deck;
          continue;
        }
        c.deck = c.from + c.dir;
        if (c.king && !this.kingIn) k.y = c.deck;
        c.from = c.deck;
        c.went = c.dir;
        c.dir = 0;
        c.hopT = 0;
        c.riders.length = 0;
        c.king = false;
        c.stood = 0;
        c.kept = 0;
        s.t = top - c.deck;
      } else c.stood += dt;
      const L = c.deck, floorless = L > foot, now = this.time;
      c.calls.delete(L);
      // (A call that nobody makes any longer is none: nor is one to a level with no floor beside the shaft any more.)
      for (const [lv, a] of c.calls) if (now - a[1] > CAGE.call || lv < foot || lv > top) c.calls.delete(lv);
      // The king, on his own feet: on its deck - or by its shaft, which calls it to him.
      const kingOn = this.kingOn(s);
      if (this.kingIn && !kingOn) {
        const lv = Math.round(k.y);
        const dx = Math.max(s.x - k.x, 0, k.x - s.x - 2), dz = Math.max(s.z - k.z, 0, k.z - s.z - 2);
        if (lv >= foot && lv <= top && Math.abs(k.y - lv) < 0.2 && Math.hypot(dx, dz) < CAGE.near) {
          if (lv !== L) {
            const a = c.calls.get(lv);
            if (a) a[1] = now;
            else c.calls.set(lv, [now, now]);
          }
          if (!c.kingFirst) {
            c.kingAt = lv;
            c.kingTill = now + 1;
          }
        }
      }
      if (c.kingAt >= 0 && (kingOn || now > c.kingTill || c.kingAt < foot || c.kingAt > top)) {
        c.kingAt = -1;
        c.kingFirst = false;
      }
      // Who is aboard: whoever is in one of its four cells, at its level. At the foot of the shaft, where
      // there is a floor under it, only one who wants to go up rides: whoever else stands there is to go.
      const on = this.cageOn;
      on.length = 0;
      let moving = false, up = 0, down = 0, off = 0, idle = 0, at = 0;
      for (let i = 0; i < 4; i++) {
        const cx = s.x + (i & 1), cz = s.z + (i >> 1);
        const m = occ.get(cellKey(cx, L, cz));
        if (!m || m === km || m.x !== cx || m.z !== cz || m.y !== L) continue;
        if (m.md > 0) {
          moving = true;
          // (One has just got on: it waits a little, for the next.)
          if (Math.floor(m.fx) < s.x || Math.floor(m.fx) > s.x + 1 || Math.floor(m.fz) < s.z || Math.floor(m.fz) > s.z + 1) c.joinT = now;
          continue;
        }
        if (m.tall || this.ropeHand(m)) continue;
        const wish = this.wishOf(m);
        if (wish === 2) off++;
        else if (!floorless && wish !== 1) {
          // At work there, or taking something up.
          at++;
          continue;
        } else if (wish === 0) idle++;
        on.push(m);
        if (wish === 1) up++;
        else if (wish === -1) down++;
      }
      const kingWish = kingOn && this.kingIn ? Math.sign(this.kingRide) : 0;
      if (kingOn && this.kingIn && !this.liftSaid && c.depth > 0) {
        this.liftSaid = true;
        this.events.push({ type: 'hint', what: 'lift' });
      }
      if (s.remove && on.length === 0 && !moving && !(kingOn && floorless)) {
        // To be taken down, and nobody in it: its shaft is a hole again.
        this.unhang(s);
        continue;
      }
      // It waits for whoever is stepping on, or off, or across it: and a while for one who is kept from getting off.
      if (moving) continue;
      if (off > 0 || at > 0) {
        c.kept += dt;
        if (c.kept < CAGE.patience) continue;
        // It has waited long enough. Nobody is left standing under it when it goes: they are seen off.
        if (!floorless && c.kept < 3 * CAGE.patience) {
          for (let i = 0; i < 4; i++) {
            const m = occ.get(cellKey(s.x + (i & 1), L, s.z + (i >> 1)));
            if (m && m !== km && !m.tall && !this.ropeHand(m) && m.md <= 0 && this.wishOf(m) !== 1) this.seeOff(s, m as Dwarf, c.kept > 2 * CAGE.patience);
          }
          continue;
        }
      }
      if (c.kingAt === L) {
        // The king has called it here, or stands by: a place is free for him - the nearest to him - and it waits for him a while.
        if (c.kingFirst && c.kingTill > now + CAGE.king) c.kingTill = now + CAGE.king;
        if (this.roomForKing(s) || c.kingFirst) continue;
      }
      // Which way: the king's, if he is aboard and says so; then to where he has called it; then that of those aboard.
      const call = c.kingFirst && c.kingAt !== L ? Math.sign(c.kingAt - L) : 0;
      let dir = kingWish !== 0 ? kingWish : call !== 0 ? call : up > 0 && down > 0 ? (c.went !== 0 ? c.went : 1) : up > 0 ? 1 : down > 0 ? -1 : 0;
      const riding = kingWish === 0 && call === 0;
      if (riding && !s.remove && this.roomOn(s) > 0) {
        // There is room on it yet. One who has just got on, it gives the next a moment to come; and it waits for those who are on their way to it.
        if (dir !== 0 && now - c.joinT < CAGE.join) continue;
        if (c.stood < CAGE.most && this.lining(s, L, dir) > 0) continue;
      }
      if (dir === 0) {
        // Nobody aboard wants anything of it: it goes where it is called - to the nearest who waits, and to one
        // who has waited long before one who is nearer.
        let best = 0, least = Infinity;
        for (const [lv, a] of c.calls) {
          const v = Math.abs(lv - L) - (now - a[0]) * 0.6;
          if (v < least) {
            least = v;
            best = lv;
          }
        }
        if (least < Infinity) dir = best > L ? 1 : -1;
        else if (idle > 0) {
          // Somebody stands in it who is going nowhere. Off it gets, where there is floor beside the shaft;
          // and where there is none, the cage takes it to where there is.
          c.kept += dt;
          if (c.kept > 0.6) {
            c.kept = 0;
            if (this.landing(s, L)) {
              for (const m of on) if (this.wishOf(m) === 0 && this.movable(m)) this.clearOff(m as Dwarf);
            } else dir = this.toLanding(s, L);
          }
        } else if (!kingOn && !this.landing(s, L)) {
          // Empty, and where it hangs the floor has been dug away: it goes to where one can get on.
          c.lost += dt;
          if (c.lost > CAGE.idle) dir = this.toLanding(s, L);
        }
        if (dir === 0) continue;
      }
      c.lost = 0;
      if (dir > 0 ? L >= top : L <= foot) {
        // No further that way: whoever wanted it thinks again.
        for (const m of on) if (this.wishOf(m) === dir) this.giveUp(m);
        continue;
      }
      // At the foot of the shaft somebody may stand where it comes down. They are to go: it waits for that, a
      // level above. One who cannot get away in time is put out beside the shaft: it never hangs there for good.
      if (dir < 0 && L - 1 === foot) {
        let barred = false;
        for (let i = 0; i < 4; i++) {
          const ck = cellKey(s.x + (i & 1), foot, s.z + (i >> 1)), o = occ.get(ck);
          if (!o || o === km || this.ropeHand(o)) continue;
          const over = on.some((m) => m.x === keyX(ck) && m.z === keyZ(ck)) || (kingOn && Math.floor(k.x) === keyX(ck) && Math.floor(k.z) === keyZ(ck));
          if (!o.tall) this.seeOff(s, o as Dwarf, c.kept > CAGE.patience);
          if (over && occ.get(ck) === o) barred = true;
        }
        // (And until whoever goes from there has gone: it does not come down on their heels.)
        for (const d of this.dwarfs) {
          if (d.md > 0 && d.fy === foot && Math.floor(d.fx) >= s.x && Math.floor(d.fx) <= s.x + 1 && Math.floor(d.fz) >= s.z && Math.floor(d.fz) <= s.z + 1) barred = true;
        }
        // (The king himself: whoever would come down on him moves over on the deck.)
        for (const m of on) {
          if (occ.get(cellKey(m.x, foot, m.z)) !== km) continue;
          barred = true;
          this.shift(s, m, k.x, k.z);
        }
        if (barred) {
          c.kept += dt;
          continue;
        }
      }
      // It goes: and whoever is aboard goes with it - one whose way went the other way comes back by it.
      c.kept = 0;
      c.dir = dir;
      c.from = L;
      c.hopT = 0;
      // (Written down, it is where it is going: those aboard are in the cells of that level already.)
      s.t = top - (L + dir);
      c.king = kingOn && (floorless || kingWish === dir);
      for (const m of on) {
        const to = cellKey(m.x, L + dir, m.z);
        if (m.pi < m.path.length) {
          const next = m.path[m.pi];
          if (next === to) m.pi++;
          else {
            const nx = keyX(next), nz = keyZ(next);
            const across = keyY(next) === L && nx >= s.x && nx < s.x + 2 && nz >= s.z && nz < s.z + 2;
            if (across && m.pi + 1 < m.path.length && m.path[m.pi + 1] === cellKey(nx, L + dir, nz)) {
              // It was about to step across the deck, and go the cage's way from there: it goes with the cage first, and steps across after.
              m.path = m.path.slice();
              m.path[m.pi] = to;
              m.pi++;
            } else if (across) {
              // It was changing its place on the deck, for some other end: it thinks again where the cage takes it.
              m.path = [];
              m.pi = 0;
            } else {
              // Its way went the other way, or off the deck here: it comes back by the cage to where it was.
              m.path = m.path.slice(0, m.pi).concat([cellKey(m.x, L, m.z)], m.path.slice(m.pi));
            }
            m.via = null;
            m.viaOf = null;
          }
        }
        this.beginStep(m, m.x, L + dir, m.z, false);
        m.md = CAGE.hop;
        (m as Dwarf).act = A_IDLE;
        c.riders.push(m);
      }
    }
  }

  /** A door as it stands: its way through is shut, or open. (Shut, it is as the gate is shut: dwarfs push through, light does not.) */
  private hangDoor(s: Struct): void {
    const w = this.world;
    for (let cy = s.y; cy < s.y + s.h; cy++) {
      this.eachBase(s, (cx, cz) => {
        const was = w.get(cx, cy, cz);
        w.set(cx, cy, cz, (s.on ? GATE_SHUT : AIR) | (was & DUG));
      });
    }
  }

  /** The doors within swing: open when they are not shut - and, shut, for whoever of the hold or the valley comes through. */
  private swingDoors(dt: number): void {
    for (const s of this.structs.values()) {
      if (!s.built || !isDoor(s.kind)) continue;
      let want = s.on ? 0 : 1;
      if (!want) {
        const cx = s.x + s.sx / 2, cz = s.z + s.sz / 2, reach = s.sx + s.sz > 2 ? 1.9 : 1.45;
        const near = (m: Mover): boolean =>
          Math.abs(m.ry - s.y) < 1.5 && Math.abs(m.rx + 0.5 - cx) < reach && Math.abs(m.rz + 0.5 - cz) < reach &&
          (m.md > 0 || m.pi < m.path.length || this.structAt.get(cellKey(m.x, m.y, m.z)) === s);
        for (const d of this.dwarfs) {
          if (near(d)) {
            want = 1;
            break;
          }
        }
        if (!want) {
          for (const t of this.traders) {
            // (Those who came to rob get through it only on their way out.)
            if ((!t.raid || t.state === 9 || t.state === 13) && t.dead <= 0 && near(t)) {
              want = 1;
              break;
            }
          }
        }
      }
      if (s.swing !== want) s.swing = want > s.swing ? Math.min(1, s.swing + dt * 2.4) : Math.max(0, s.swing - dt * 1.7);
    }
  }

  /** Is a door, or an inner gate, shut? */
  doorShut(s: Struct): boolean {
    return isDoor(s.kind) && s.built && s.on;
  }

  /** A door is shut, or opened. False if it is no door, or does not stand yet. */
  toggleDoor(s: Struct, shut = !s.on): boolean {
    if (!isDoor(s.kind) || !s.built || s.remove) return false;
    // (One that was beaten down does not shut until it has been mended.)
    if (shut && s.broken) return false;
    if (s.on === shut) return true;
    s.on = shut;
    this.hangDoor(s);
    this.structVersion++;
    this.events.push({ type: 'door', x: s.x, y: s.y, z: s.z, shut, kind: s.kind });
    return true;
  }

  /** The door nearest a place, within so many cells of it - or none. */
  doorNear(x: number, y: number, z: number, reach: number): Struct | null {
    let best: Struct | null = null, bd = reach;
    for (const s of this.structs.values()) {
      if (!isDoor(s.kind) || !s.built || s.remove || Math.abs(s.y - y) > 1.6) continue;
      const d = Math.hypot(s.x + s.sx / 2 - x, s.z + s.sz / 2 - z);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best;
  }

  /** It is taken down, with whatever was in it. */
  private raze(s: Struct): void {
    const w = this.world;
    // What lies in a stockpile is not lost with it: it is left on the floor, each thing where it lay.
    const lying: [number, number, number, number][] = [];
    if (s.kind === 'yard') {
      this.eachBase(s, (x, z) => {
        const p = this.piles.get(cellKey(x, s.y, z));
        if (p && p.n > 0) lying.push([x, z, p.kind, p.n]);
        this.dropPile(cellKey(x, s.y, z));
      });
    }
    const def = SMELT[s.kind];
    if (def) {
      // What lay on its plate, and what was in it unburnt, is set down where it stood. (Of a nugget that
      // the mint has begun on, what is struck is struck: the rest of it is lost.)
      this.total[def.out] -= s.made;
      const whole = def.gives > 1 && s.t > 0 ? s.held - 1 : s.held;
      const left: [number, number][] = [[def.out, s.made], [def.in, whole], [R_COAL, s.coal]];
      for (const [kind, n] of left) if (n > 0) this.layDown(s.x, s.y, s.z, kind, n);
      s.made = s.held = s.coal = s.t = s.heat = 0;
    }
    if (isRack(s.kind)) {
      // The arms that stood on it are set down where it stood.
      for (let i = 0; i < 3; i++) if (s.arms[i] > 0) this.layDown(s.x, s.y, s.z, ARMS.kinds[i], s.arms[i]);
      s.arms.fill(0);
    }
    for (let cy = s.y; cy < s.y + s.h; cy++) {
      this.eachBase(s, (cx, cz) => {
        const was = w.get(cx, cy, cz);
        if (isWorks(was) || isDoor(s.kind)) w.set(cx, cy, cz, AIR | (was & DUG));
      });
    }
    if (s.kind === 'hoist') this.unhang(s);
    this.dropStruct(s);
    for (const [x, z, kind, n] of lying) this.layDown(x, s.y, z, kind, n);
    this.events.push({ type: 'razed', kind: s.kind });
  }

  /** Forget something: a plan given up, or what has just been taken down. */
  private dropStruct(s: Struct): void {
    // What had been brought to build it of is set down where it was to stand.
    if (!s.built) {
      for (let k = 0; k < R_COUNT; k++) {
        if (s.got[k] > 0) this.layDown(s.x, s.y, s.z, k, s.got[k]);
        s.got[k] = 0;
      }
    }
    for (let cy = s.y; cy < s.y + s.h; cy++) this.eachBase(s, (cx, cz) => this.structAt.delete(cellKey(cx, cy, cz)));
    // Whoever kept it keeps it no longer.
    if (s.keeper >= 0) {
      const k = this.byId(s.keeper);
      if (k && k.post === s.id) k.post = -1;
      s.keeper = -1;
    }
    this.eachBase(s, (x, z) => {
      this.sites.set(x, s.y, z, false);
      this.stores.set(x, s.y, z, false);
      this.yardCells.set(x, s.y, z, false);
    });
    this.structs.delete(s.id);
    const hi = this.hoists.indexOf(s);
    if (hi >= 0) this.hoists.splice(hi, 1);
    this.claims.delete(s.key);
    this.structVersion++;
    this.storeVersion++;
    this.planVersion++;
    this.workVersion++;
  }

  /** A furnace burns or does not: one cell of it glows. (The mint works without fire.) A bowl of fire shines from all the cells over it. */
  private setLit(s: Struct, lit: boolean): void {
    if (s.lit === lit) return;
    s.lit = lit;
    if (s.kind === 'brazier') {
      this.eachBase(s, (x, z) => {
        const id = this.world.get(x, s.y + 1, z);
        if (isWorks(id)) this.world.set(x, s.y + 1, z, (lit ? WORKS_FIRE : WORKS) | (id & DUG));
      });
    } else if (SMELT[s.kind]?.perCoal) {
      for (const [x, y, z] of this.glowCells(s)) {
        const id = this.world.get(x, y, z);
        if (isWorks(id)) this.world.set(x, y, z, (lit ? WORKS_LIT : WORKS) | (id & DUG));
      }
    }
    this.structVersion++;
  }

  /** A fire bowl is put out, and what was in it is gone. (Called from outside only to set a scene.) */
  douse(s: Struct): void {
    if (s.kind !== 'brazier' || !s.built) return;
    s.coal = 0;
    s.t = 0;
    this.setLit(s, false);
  }

  /** Does a bowl of fire want feeding: nothing in it but the piece that burns, and that nearly gone - or out? */
  private bowlWants(s: Struct): boolean {
    return s.built && !s.remove && s.coal <= 0 && (!s.lit || s.t <= LIGHT_CFG.bowlBurn * LIGHT_CFG.feedWhen);
  }

  /** What is to be brought to a bowl of fire: coal, as much as it holds - if there is any. */
  private bowlNeed(s: Struct, d: Dwarf | null): number[] | null {
    if (s.kind !== 'brazier' || !this.bowlWants(s)) return null;
    const coal = (d ? d.pack[R_COAL] : 0) + this.avail(R_COAL);
    if (coal <= 0) return null;
    const need = new Array(R_COUNT).fill(0);
    need[R_COAL] = Math.min(LIGHT_CFG.bowlHolds - s.coal, coal, DWARF.pack);
    return need;
  }

  /**
   * The cells of a furnace that give light while it burns. Of one two cells by two, a corner of it, a cell
   * up; of the gold furnace, the two cells of its mouth, in the middle of its front.
   */
  private glowCells(s: Struct): [number, number, number][] {
    if (s.sx <= 2 && s.sz <= 2) return [[s.x, s.y + 1, s.z]];
    const out: [number, number, number][] = [];
    for (let m = 1; m < (s.dir < 2 ? s.sz : s.sx) - 1; m++) {
      if (s.dir === 0) out.push([s.x + s.sx - 1, s.y + 1, s.z + m]);
      else if (s.dir === 1) out.push([s.x, s.y + 1, s.z + m]);
      else if (s.dir === 2) out.push([s.x + m, s.y + 1, s.z + s.sz - 1]);
      else out.push([s.x + m, s.y + 1, s.z]);
    }
    return out;
  }

  /** Bank a furnace's fire, or light it again; stop the mint, or set it going. */
  toggleFurnace(s: Struct): void {
    const def = SMELT[s.kind];
    if (!def || !s.built) return;
    s.on = !s.on;
    if (!s.on) this.setLit(s, false);
    this.siteCells(s, s.remove);
    this.events.push({ type: 'furnace', on: s.on, kind: s.kind, x: s.x, y: s.y, z: s.z });
    this.structVersion++;
    this.workVersion++;
  }

  /** Could it work, as things are: lit, with something in it and coal to burn it with (if it burns any), and room on its plate? */
  private fire(s: Struct, def: SmeltDef): boolean {
    return s.on && s.held > 0 && s.made < def.plate && (def.perCoal === 0 || s.heat > 0 || s.coal > 0);
  }

  /**
   * Does it work? A furnace burns while it has a keeper, who may be off for coal. The mint has no fire: coin is
   * struck by its keeper's own hands, and only while he stands at the press.
   */
  private burning(s: Struct, def: SmeltDef): boolean {
    if (!this.fire(s, def)) return false;
    if (this.untended) return true;
    if (s.keeper < 0) return false;
    return def.perCoal > 0 || this.byId(s.keeper)?.act === A_TEND;
  }

  /** For the checks that time a furnace to the second, walled up where nobody comes: fires burn with nobody by them. */
  untended = false;

  /**
   * Is there coin in the mint to be carried to the treasury: a load of it - or the last, with no more nuggets to
   * strike - and a chest for it that can be got to? That is for any dwarf but the one who keeps it. With no chest
   * it stays where it is, and the mint stands still when it is full.
   */
  private coinWaits(s: Struct): boolean {
    const def = SMELT[s.kind];
    if (!def || def.out !== R_GOLD || !s.built || s.made <= 0 || this.hoards.length === 0 || this.chestLost) return false;
    if (s.made < def.clearAt && (s.held > 0 || this.avail(def.in) > 0)) return false;
    for (const d of this.dwarfs) if (d.task?.kind === 'coins' && this.structAt.get(d.task.cell) === s) return false;
    return true;
  }

  /** The place before the mint that is so far along its front, from the middle of it. */
  private mintPlace(s: Struct, along: number): [number, number] {
    const mx = s.x + s.sx / 2, mz = s.z + s.sz / 2;
    if (s.dir === 0) return [s.x + s.sx, Math.floor(mz - along)];
    if (s.dir === 1) return [s.x - 1, Math.floor(mz + along)];
    if (s.dir === 2) return [Math.floor(mx + along), s.z + s.sz];
    return [Math.floor(mx - along), s.z - 1];
  }

  /** One with nothing better to do goes to the mint for the coin in its chest. Says whether it went. */
  private coinFirst(d: Dwarf): boolean {
    for (const s of this.structs.values()) {
      if (s.keeper === d.id || !this.coinWaits(s) || this.roomIn(d, R_GOLD) < Math.min(s.made, BULK[R_GOLD])) continue;
      if (this.searchNodes >= SEARCH_BUDGET) return false;
      const [px, pz] = this.mintPlace(s, MINT.chest);
      let f = this.taken(px, s.y, pz, d) ? null : this.nav.pathTo(d.x, d.y, d.z, px, s.y, pz, false, 9000);
      if (f) this.searchNodes += this.nav.lastNodes;
      else {
        f = this.nav.find(d.x, d.y, d.z, this.besideGoal(s, d), false, 9000, s.x, s.y, s.z);
        this.searchNodes += this.nav.lastNodes;
      }
      if (!f) {
        d.feedFail = this.time;
        continue;
      }
      const end = f.path.length > 0 ? f.path[f.path.length - 1] : cellKey(d.x, d.y, d.z);
      const cx = Math.max(s.x, Math.min(s.x + s.sx - 1, keyX(end))), cz = Math.max(s.z, Math.min(s.z + s.sz - 1, keyZ(end)));
      d.task = { kind: 'coins', cell: cellKey(cx, s.y, cz), need: null, stage: 1 };
      d.fails = 0;
      this.go(d, f.path);
      return true;
    }
    return false;
  }

  /** At the mint: it bends to the chest. */
  private doCoins(d: Dwarf, t: Task): void {
    const s = this.structAt.get(t.cell), x = keyX(t.cell), z = keyZ(t.cell);
    if (!s || s.made <= 0 || d.y !== s.y || Math.abs(x - d.x) > 1 || Math.abs(z - d.z) > 1) {
      this.dropTask(d);
      return;
    }
    this.faceTo(d, x, z);
    d.act = A_BUILD;
    d.workCell = t.cell;
    d.work = 1.2;
    t.stage = 2;
  }

  /** And off to the treasury with all it can carry of it. */
  private finishCoins(d: Dwarf, t: Task): void {
    const s = this.structAt.get(t.cell);
    const n = s ? Math.min(s.made, this.roomIn(d, R_GOLD)) : 0;
    if (s && n > 0) {
      s.made -= n;
      this.total[R_GOLD] -= n;
      this.give(d, R_GOLD, n);
      if (s.made === 0) this.eachBase(s, (px, pz) => this.stores.set(px, s.y, pz, false));
      this.storeVersion++;
      this.structVersion++;
    }
    this.dropTask(d);
    if (d.load > 0) d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
  }

  /**
   * What it wants of a dwarf who comes to it: so much of what goes in it, and so much coal - nothing
   * of either, where it is only its plate that wants clearing. Null if it wants nobody.
   */
  private feedNeed(s: Struct, d: Dwarf | null): number[] | null {
    const def = SMELT[s.kind];
    if (!def || !s.on || s.remove || !s.built) return null;
    const have = (d ? d.pack[def.in] : 0) + this.avail(def.in), coal = def.perCoal ? (d ? d.pack[R_COAL] : 0) + this.spareCoal() : 0;
    const need = new Array(R_COUNT).fill(0);
    let any = false;
    // It is fed when either side runs low - but only if there is, or will be, both to burn; and not while its plate is full.
    if (s.made < def.plate && s.held + have > 0 && (def.perCoal === 0 || s.coal + s.heat + coal > 0)) {
      const hopper = def.hopper ?? FURNACE_CFG.hopper, wantsCoal = def.perCoal > 0 && s.coal <= (def.coalLow ?? FURNACE_CFG.feedAt) && coal > 0;
      if (s.held <= (def.low ?? Math.min(FURNACE_CFG.feedAt, def.hold - 1)) && have > 0) {
        // (Where a load of what goes in it would fill the pack every time, room is left in it for the coal it wants.)
        const room = DWARF.pack - (def.batch && wantsCoal ? Math.min(FURNACE_CFG.bring, hopper - s.coal, coal) : 0);
        need[def.in] = Math.min(def.bring, def.hold - s.held, have, room);
        any = true;
      }
      if (wantsCoal) {
        need[R_COAL] = Math.max(0, Math.min(FURNACE_CFG.bring, hopper - s.coal, coal, DWARF.pack - need[def.in]));
        any = any || need[R_COAL] > 0;
      }
    }
    // What has gathered on its plate is carried off to the stores. (Coin is for another to carry: see `coinWaits`.)
    if (def.perCoal > 0 && s.made >= def.clearAt) any = true;
    // And a furnace's keeper carries off what is made as soon as the fire is out with nothing more to burn.
    if (!any && def.perCoal > 0 && s.made > 0 && (!d || s.keeper === d.id) && !this.fire(s, def)) any = true;
    return any ? need : null;
  }

  /** Ask for so many more of something to be made at the bench (or, below nought, so many fewer). */
  order(out: number, n: number): void {
    this.orders[out] = Math.max(0, Math.min(60, this.orders[out] + n));
    this.workVersion++;
  }

  /** How many of what a recipe makes are wanted: for what is planned, for the ladders a dwarf went without, and to order. */
  craftWant(i: number): number {
    const r = RECIPES[i];
    let have = this.total[r.out];
    for (const d of this.dwarfs) have += d.pack[r.out];
    let want = this.planned[r.out] - have;
    if (r.out === R_LADDER && this.time - this.ladderWant < 60) want = Math.max(want, DWARF.ladders - have);
    if (r.out === R_LADDER && this.time - this.ladderMoreAt < 60) want = Math.max(want, this.ladderMore);
    return Math.max(0, want) + this.orders[r.out];
  }

  /** The first thing wanted at a bench of this kind that this dwarf could get the makings of, or -1. */
  private pickRecipe(d: Dwarf, at: StructKind): number {
    for (let i = 0; i < RECIPES.length; i++) {
      if (RECIPES[i].at !== at || this.craftWant(i) <= 0) continue;
      let ok = true;
      for (const [k, n] of RECIPES[i].cost) if (d.pack[k] + this.avail(k) < n) ok = false;
      if (ok) return i;
    }
    return -1;
  }

  /** Is there a bench standing? */
  get hasBench(): boolean {
    return this.has('bench');
  }

  /** Does something of this kind stand? */
  has(kind: StructKind): boolean {
    for (const s of this.structs.values()) if (s.kind === kind && s.built) return true;
    return false;
  }

  // Arms. They are made at the armourer's bench and lie in the stores like anything else, until they are
  // carried to a weapon rack. What stands on a rack is out of the stores: nothing is fetched from there,
  // but a dwarf who is to go armed takes a set - one of each - straight off a rack, and wears it.

  /** How many of each kind of arms stand on the dwarfs' racks, all told. (What stands on the king's rack is his own.) */
  racked(): number[] {
    const n = [0, 0, 0];
    for (const s of this.structs.values()) if (s.kind === 'rack') for (let i = 0; i < 3; i++) n[i] += s.arms[i];
    return n;
  }

  /** The king's rack, if it stands: there is never more than one. */
  get kingRack(): Struct | null {
    for (const s of this.structs.values()) if (s.kind === 'kingrack' && s.built && !s.remove) return s;
    return null;
  }

  /** Does a whole set stand on the king's rack: armour, a shield and a spear? */
  get kingSet(): boolean {
    const r = this.kingRack;
    return !!r && r.arms[0] > 0 && r.arms[1] > 0 && r.arms[2] > 0;
  }

  /** How many of the dwarfs are called to go armed: those who are, and those on their way to a rack. */
  get calledCount(): number {
    let n = 0;
    for (const d of this.dwarfs) if (d.called) n++;
    return n;
  }

  /** The armourers' benches with a piece on them, and how far each has got: for the bar that is shown over it. */
  get smithing(): { id: number; x: number; y: number; z: number; sx: number; sz: number; part: number }[] {
    const out: { id: number; x: number; y: number; z: number; sx: number; sz: number; part: number }[] = [];
    for (const s of this.structs.values()) {
      if (s.kind !== 'smithy' || !s.built || s.held <= 0) continue;
      out.push({ id: s.id, x: s.x, y: s.y, z: s.z, sx: s.sx, sz: s.sz, part: Math.max(0, Math.min(1, s.t / RECIPES[s.held - 1].work)) });
    }
    return out;
  }

  /** How many of the dwarfs go armed. */
  get armedCount(): number {
    let n = 0;
    for (const d of this.dwarfs) if (d.armed) n++;
    return n;
  }

  /** What stands on a rack, set from outside: for the made-up scenes, and for the checks. */
  hang(s: Struct, arms: readonly number[]): void {
    for (let i = 0; i < 3; i++) s.arms[i] = Math.max(0, Math.min(rackHolds(s.kind), arms[i] | 0));
    this.structVersion++;
    this.workVersion++;
    this.tendRacks();
  }

  /**
   * The call to arms, and the word to stand down. It is given at the king's rack and nowhere else: the
   * king takes his own set off it, and the dwarfs go to theirs - an even number of them, for the block
   * has the king and half of them in its front rank, and the other half behind. `band`: how many of them
   * he takes - none, and he arms alone. (Given again while they are under arms, it changes only that: more
   * are called, or some lay their arms by and go back to their work.)
   */
  setMuster(on: boolean, band: number = WAR.all): string {
    band = Math.max(0, Math.min(WAR.all, Math.floor(band)));
    if (this.muster === on) {
      if (on && this.bandSize !== band) {
        this.bandSize = band;
        this.structVersion++;
        this.workVersion++;
        this.tendRacks();
        this.ranks();
        this.events.push({ type: 'muster', on, alone: band === 0, band, again: true });
      }
      return '';
    }
    if (on) {
      const kr = this.kingRack;
      if (!kr) return "There is no king's rack: the call to arms is given there, and nowhere else.";
      if (kr.arms[0] < 1 || kr.arms[1] < 1 || kr.arms[2] < 1) return "The king's rack wants his whole set first: armour, a shield and a spear.";
      for (let i = 0; i < 3; i++) kr.arms[i]--;
      this.kingArmed = true;
    } else {
      if (this.kingArmed) {
        // His set goes back on his own rack - or, where that is gone, on one of the dwarfs', or down at his feet.
        const km = this.kingM;
        for (let i = 0; i < 3; i++) {
          let put = false;
          for (let pass = 0; pass < 2 && !put; pass++) {
            for (const s of this.structs.values()) {
              if (s.kind !== (pass === 0 ? 'kingrack' : 'rack') || !s.built || s.remove || s.arms[i] >= rackHolds(s.kind)) continue;
              s.arms[i]++;
              put = true;
              break;
            }
          }
          if (!put) this.layDown(km.x, km.y, km.z, ARMS.kinds[i], 1);
        }
      }
      this.kingArmed = false;
      // (The block breaks up where it stands.)
      if (this.formed) this.unform();
      this.formed = false;
      this.wall = false;
      this.line = false;
      for (const d of this.dwarfs) {
        d.called = false;
        d.rank = 0;
        d.slot = -1;
      }
    }
    this.muster = on;
    // (At ease, what he said last is kept for the next call.)
    if (on) this.bandSize = band;
    this.structVersion++;
    this.workVersion++;
    this.tendRacks();
    this.ranks();
    this.events.push({ type: 'muster', on, alone: on && band === 0, band: this.bandSize, again: false });
    return '';
  }

  /** How many he takes with him is said: at once, if they are under arms - and for the next call to arms, if they are not. */
  setBand(n: number): void {
    n = Math.max(0, Math.min(WAR.all, Math.floor(n)));
    if (this.muster) this.setMuster(true, n);
    else this.bandSize = n;
  }

  /**
   * How many more of a kind of arms a rack takes of what is brought to it. A set that is worn keeps its
   * place: the king's rack takes nothing while he wears his, and the dwarfs' racks keep as many places
   * empty between them as there are dwarfs under arms - so that nothing is made or carried for those
   * places, and every set has a place to come back to.
   */
  private rackTakes(s: Struct, i: number): number {
    const room = rackHolds(s.kind) - s.arms[i];
    if (room <= 0) return 0;
    if (s.kind === 'kingrack') return this.kingArmed ? 0 : room;
    let all = 0, worn = 0;
    for (const o of this.structs.values()) if (o.kind === 'rack' && o.built && !o.remove) all += ARMS.rack - o.arms[i];
    for (const d of this.dwarfs) if (d.armed) worn++;
    return Math.max(0, Math.min(room, all - worn));
  }

  /**
   * What a rack wants of a dwarf who comes to it: the arms it has in its pack that there is room for, and
   * as many more as lie in the stores and it can carry. Null if there is nothing to bring.
   */
  private rackNeed(s: Struct, d: Dwarf): number[] | null {
    if (!isRack(s.kind) || !s.built || s.remove) return null;
    const need = new Array(R_COUNT).fill(0);
    let free = Math.max(0, DWARF.pack - d.load), any = false;
    for (let i = 0; i < 3; i++) {
      const k = ARMS.kinds[i];
      const room = this.rackTakes(s, i);
      if (room <= 0) continue;
      const mine = Math.min(d.pack[k], room);
      const more = Math.max(0, Math.min(room - mine, this.avail(k), free));
      if (mine + more <= 0) continue;
      need[k] = mine + more;
      free -= more;
      any = true;
    }
    return any ? need : null;
  }

  /**
   * Has this dwarf a set to take up at this rack - or, when they go unarmed, a set to put back at it?
   * A set is one of each, and need not all stand on one rack: a dwarf that comes to a rack with something
   * on it makes its set up from the others, where they stand in the same armoury. And one that lays its
   * arms by puts them wherever there is room - on this rack, on another, or failing that on the floor.
   */
  private armAt(s: Struct, d: Dwarf): boolean {
    if (s.kind !== 'rack' || !s.built || s.remove || d.visitor) return false;
    if (!d.called) return d.armed;
    if (d.armed || s.arms[0] + s.arms[1] + s.arms[2] <= 0) return false;
    const all = this.racked();
    return all[0] > 0 && all[1] > 0 && all[2] > 0;
  }

  /** One of a kind of arms off a rack: this one if it has it, or else another that does. Says whether there was one. */
  private offRack(s: Struct, i: number): boolean {
    if (s.arms[i] > 0) {
      s.arms[i]--;
      return true;
    }
    for (const o of this.structs.values()) {
      if (o.kind !== 'rack' || !o.built || o.arms[i] <= 0) continue;
      o.arms[i]--;
      return true;
    }
    return false;
  }

  /** One of a kind of arms on to a rack: this one if it has room, or else another that has. Says whether there was room. */
  private onRack(s: Struct, i: number): boolean {
    if (s.arms[i] < ARMS.rack) {
      s.arms[i]++;
      return true;
    }
    for (const o of this.structs.values()) {
      if (o.kind !== 'rack' || !o.built || o.remove || o.arms[i] >= ARMS.rack) continue;
      o.arms[i]++;
      return true;
    }
    return false;
  }

  /**
   * The racks: which of them want a dwarf - to bring arms to, to take a set from, or to put one back on.
   * Counted once a second, and when the word is given to arm or to disarm.
   */
  private tendRacks(): void {
    // What lies loose of each kind: in the stores and promised to nobody, or in a pack.
    const loose = [0, 0, 0];
    let racks = 0;
    for (let i = 0; i < 3; i++) loose[i] = Math.max(0, this.avail(ARMS.kinds[i]));
    for (const d of this.dwarfs) for (let i = 0; i < 3; i++) loose[i] += d.pack[ARMS.kinds[i]];
    // Whole sets, counted over all the dwarfs' racks together.
    const all = this.racked();
    const sets = Math.min(all[0], all[1], all[2]);
    this.callUp(sets);
    // Who is on the way to a set, and who has one to put back.
    let toArm = 0, toLay = 0;
    for (const d of this.dwarfs) {
      if (d.called && !d.armed) toArm++;
      else if (!d.called && d.armed) toLay++;
    }
    this.rackCalls = 0;
    this.rackBusy = false;
    for (const s of this.structs.values()) {
      if (!isRack(s.kind) || !s.built) continue;
      racks++;
      const holds = rackHolds(s.kind);
      if (s.kind === 'rack' && !s.remove && this.claims.has(s.key) && s.arms[0] < holds && s.arms[1] < holds && s.arms[2] < holds) this.rackBusy = true;
      let bring = false;
      for (let i = 0; i < 3; i++) if (loose[i] > 0 && this.rackTakes(s, i) > 0) bring = true;
      const some = s.arms[0] + s.arms[1] + s.arms[2] > 0;
      const sets1 = s.kind === 'rack' && ((toArm > 0 && sets > 0 && some) || toLay > 0);
      const calls = !s.remove && (bring || sets1);
      // (One that arms are being brought to is in that one's hands - but not to those who come for their sets.)
      if (calls && (sets1 || !this.claims.has(s.key))) this.rackCalls++;
      this.siteCells(s, s.remove || calls);
    }
    // Arms lie about, and there is nowhere to keep them: said once. And once, that the king's set stands ready.
    if (racks === 0 && !this.saidRack && loose[0] + loose[1] + loose[2] > 0) {
      this.saidRack = true;
      this.events.push({ type: 'hint', what: 'rack' });
    }
    if (!this.muster && !this.saidArms && this.kingSet) {
      this.saidArms = true;
      this.events.push({ type: 'hint', what: 'arms' });
    }
  }

  /**
   * Who is to go armed. The king takes as many dwarfs with him as he has said - or as there are whole sets
   * for on the racks, if that is fewer: those who keep no work first, and the nearest to a rack of them.
   * Whoever is called drops what it was doing where it stands, and goes for its set at once. When a set is
   * made that one more is wanted for, one more is called; and when there is one too many - a set is gone,
   * or a dwarf, or he has said fewer - the last lays its arms by.
   */
  private callUp(sets: number): void {
    if (!this.muster) {
      for (const d of this.dwarfs) d.called = false;
      return;
    }
    let armed = 0, coming = 0, free = 0;
    for (const d of this.dwarfs) {
      if (d.visitor) {
        d.called = false;
        continue;
      }
      if (d.called) {
        if (d.armed) armed++;
        else coming++;
      } else if (!d.armed) free++;
    }
    const most = armed + Math.min(sets, coming + free);
    // (Where the king goes armed alone, nobody is wanted: whoever was called lays its arms by.)
    const want = Math.min(this.bandSize, most);
    let have = armed + coming;
    if (have === want) return;
    // Too many: those still on their way to a rack stay at their work; then the last to arm lays its arms by.
    for (let i = this.dwarfs.length - 1; i >= 0 && have > want; i--) {
      const d = this.dwarfs[i];
      if (!d.called || d.armed) continue;
      d.called = false;
      have--;
    }
    for (let i = this.dwarfs.length - 1; i >= 0 && have > want; i--) {
      const d = this.dwarfs[i];
      if (!d.called) continue;
      d.called = false;
      d.rank = 0;
      d.slot = -1;
      have--;
      this.ranks();
    }
    // Too few: the nearest to a rack with something on it, of those who keep no furnace and no bench - and then of those who do.
    while (have < want) {
      let best: Dwarf | null = null, bestD = Infinity;
      for (const d of this.dwarfs) {
        if (d.called || d.armed || d.visitor || d.stand >= 0) continue;
        let near = 400;
        for (const s of this.structs.values()) {
          if (s.kind !== 'rack' || !s.built || s.remove || s.arms[0] + s.arms[1] + s.arms[2] <= 0) continue;
          near = Math.min(near, Math.abs(d.x - s.x) + Math.abs(d.z - s.z) + 2 * Math.abs(d.y - s.y));
        }
        // (One that lately found no way to a rack is the last to be asked again.)
        const score = near + (d.post >= 0 ? 1000 : 0) + (d.stun > 0 ? 300 : 0) + (this.time - d.rackFail < 30 ? 2000 : 0);
        if (score < bestD) {
          bestD = score;
          best = d;
        }
      }
      if (!best) break;
      best.called = true;
      // What it was about is dropped where it stands: arms come first, and at once.
      if (best.task && best.task.kind !== 'arm') this.dropTask(best);
      best.seen = -1;
      best.wait = 0;
      best.rackFail = -1000;
      have++;
    }
    this.workVersion++;
  }

  /**
   * Sets a dwarf to something that stands, if there is a way to a place beside it: 1 if it went, 0 if
   * there is no way, -1 if enough looking has been done for this step of time.
   */
  private setTo(d: Dwarf, s: Struct, kind: TaskKind, need: number[]): number {
    if (this.searchNodes >= SEARCH_BUDGET) return -1;
    // One who tends a fire, and the armourer, stand before its front, where there is room there: the rest come to whichever side is nearest.
    // (And the keeper of the mint at its press.)
    let f = null;
    if (kind === 'tend' && s.kind === 'mint') {
      const [px, pz] = this.mintPlace(s, MINT.press);
      if (!this.taken(px, s.y, pz, d)) f = this.nav.pathTo(d.x, d.y, d.z, px, s.y, pz, false, 9000);
    }
    if (!f && (kind === 'tend' || s.kind === 'smithy')) f = this.nav.find(d.x, d.y, d.z, this.frontGoal(s, d), false, 9000, s.x, s.y, s.z);
    if (f) this.searchNodes += this.nav.lastNodes;
    else {
      f = this.nav.find(d.x, d.y, d.z, this.besideGoal(s, d), false, 9000, s.x, s.y, s.z);
      this.searchNodes += this.nav.lastNodes;
    }
    if (!f) return 0;
    const end = f.path.length > 0 ? f.path[f.path.length - 1] : cellKey(d.x, d.y, d.z);
    const cx = Math.max(s.x, Math.min(s.x + s.sx - 1, keyX(end))), cz = Math.max(s.z, Math.min(s.z + s.sz - 1, keyZ(end)));
    const task: Task = { kind, cell: cellKey(cx, s.y, cz), need, stage: 1 };
    // (One who goes to a rack for its set lays no claim to the rack: as many go at once as there are sets, and places to stand.)
    if (kind !== 'arm') this.claims.set(s.key, d.id);
    let missing = false;
    for (let k = 0; k < R_COUNT; k++) {
      const short = need[k] - d.pack[k];
      if (short > 0) {
        missing = true;
        d.res[k] = short;
        this.reserved[k] += short;
      }
    }
    // With something to fetch first, it goes nowhere yet.
    task.stage = missing ? 0 : 1;
    d.task = task;
    d.fails = 0;
    d.lost = 0;
    this.go(d, missing ? [] : f.path);
    return 1;
  }

  /**
   * Arms come before the common work: when the dwarfs go armed, one who is not goes to a rack for a set
   * (and when they do not, one who is takes its set back); and what is made is carried to a rack that
   * has room for it. Says whether this dwarf went.
   */
  private rackFirst(d: Dwarf): boolean {
    // One that goes for its set, or to lay it by, goes to the rack with the most room to stand at: they
    // come for their sets together, so they spread over the racks, and none waits behind a rack that is
    // full of others. (A rack that arms are being brought to is not kept from them.)
    if (d.called !== d.armed) {
      const tried = new Set<Struct>();
      for (;;) {
        let best: Struct | null = null, room = 0;
        for (const s of this.structs.values()) {
          if (tried.has(s) || !this.armAt(s, d)) continue;
          const n = this.placesBeside(s, d);
          if (n > room) {
            room = n;
            best = s;
          }
        }
        if (!best) break;
        tried.add(best);
        const went = this.setTo(d, best, 'arm', new Array(R_COUNT).fill(0));
        if (went < 0) return false;
        if (went > 0) return true;
        d.rackFail = this.time;
      }
      if (d.armed) {
        d.rackFail = this.time;
        return false;
      }
    }
    // What is made is brought to a rack that has room for it. (The king's rack is filled before the dwarfs'.)
    for (let pass = 0; pass < 2; pass++) {
      for (const s of this.structs.values()) {
        if (!isRack(s.kind) || (s.kind === 'kingrack') !== (pass === 0) || !s.built || s.remove) continue;
        // A rack that arms are being brought to is in that one's hands for the moment.
        if (this.claims.has(s.key) || this.armAt(s, d)) continue;
        const need = this.rackNeed(s, d);
        if (!need) continue;
        const went = this.setTo(d, s, 'feed', need);
        if (went < 0) return false;
        if (went === 0) {
          d.rackFail = this.time;
          continue;
        }
        return true;
      }
    }
    return false;
  }

  /** How many places beside something that stands are free for this one to stop in. */
  private placesBeside(s: Struct, d: Dwarf): number {
    let n = 0;
    for (let pz = s.z - 1; pz <= s.z + s.sz; pz++) for (let px = s.x - 1; px <= s.x + s.sx; px++) {
      if (this.structAt.has(cellKey(px, s.y, pz))) continue;
      if (this.nav.stands(px, s.y, pz) && !this.taken(px, s.y, pz, d)) n++;
    }
    return n;
  }

  // ---- those who keep a work ---------------------------------------------------------------------------
  // Every furnace that is lit has a dwarf of its own: one who fetches what it burns, tends it while it
  // burns, and carries off what it makes - and it does not burn without one. The armourer's bench has an
  // armourer for as long as something is asked for there, the makings of it are to be had, and there is a
  // rack with room for it. Such work comes before digging and building: to have more digging done, the
  // king banks a fire, or asks less of the benches.

  /** Is this a work that a dwarf keeps? */
  private keptKind(kind: StructKind): boolean {
    const def = SMELT[kind];
    return kind === 'smithy' || !!def;
  }

  /** Who keeps a work, if anybody does. */
  keeperOf(s: Struct): Dwarf | null {
    return s.keeper >= 0 ? this.byId(s.keeper) : null;
  }

  /**
   * Room on the racks for one more of a kind of arms, once what lies loose and what is in hand at a bench
   * has gone on to them - and what is worn has come back: a set that the king or a dwarf has on him is
   * not made a second time for the place it left empty.
   */
  private rackRoom(i: number): number {
    const k = ARMS.kinds[i];
    let room = -Math.max(0, this.total[k]);
    for (const s of this.structs.values()) {
      if (!s.built || s.remove) continue;
      if (isRack(s.kind)) room += rackHolds(s.kind) - s.arms[i];
      else if (s.kind === 'smithy' && s.held > 0 && RECIPES[s.held - 1].out === k) room--;
    }
    for (const d of this.dwarfs) room -= d.pack[k] + (d.armed ? 1 : 0);
    if (this.kingArmed) room--;
    return room;
  }

  /**
   * What the armourer would begin on next: of what is asked for, that there are the makings of and a rack
   * with room for, the kind there is least of - so that whole sets come of it. -1 if there is nothing.
   */
  private smithPick(d: Dwarf | null): number {
    let best = -1, least = Infinity;
    for (let ri = 0; ri < RECIPES.length; ri++) {
      const r = RECIPES[ri];
      if (r.at !== 'smithy' || this.craftWant(ri) <= 0) continue;
      const i = ARMS.kinds.indexOf(r.out as (typeof ARMS.kinds)[number]);
      if (i < 0 || this.rackRoom(i) <= 0) continue;
      let ok = true;
      for (const [k, n] of r.cost) if ((d ? d.pack[k] : 0) + this.avail(k) < n) ok = false;
      if (!ok) continue;
      let have = Math.max(0, this.total[r.out]);
      for (const s of this.structs.values()) if (isRack(s.kind)) have += s.arms[i];
      for (const o of this.dwarfs) have += o.pack[r.out] + (o.armed ? 1 : 0);
      if (this.kingArmed) have++;
      if (have < least) {
        least = have;
        best = ri;
      }
    }
    return best;
  }

  /** Is something asked for at the armourer's bench that waits only for a rack with room for it? */
  private smithWaits(): boolean {
    for (let ri = 0; ri < RECIPES.length; ri++) {
      const r = RECIPES[ri];
      if (r.at !== 'smithy' || this.craftWant(ri) <= 0) continue;
      const i = ARMS.kinds.indexOf(r.out as (typeof ARMS.kinds)[number]);
      if (i >= 0 && this.rackRoom(i) <= 0) return true;
    }
    return false;
  }

  /** Has a work something for a keeper to do, as things are? `d` is the one who keeps it, if anybody does. */
  private postWants(s: Struct, d: Dwarf | null): boolean {
    const def = SMELT[s.kind];
    if (def) return s.on && (this.fire(s, def) || this.feedNeed(s, d) !== null);
    // The armourer's bench: a piece in hand, arms to take to a rack, or something to begin on.
    if (s.held > 0) return true;
    if (d && d.pack[R_ARMOUR] + d.pack[R_SHIELD] + d.pack[R_SPEAR] > 0) return true;
    return this.smithPick(d) >= 0;
  }

  /**
   * Who keeps what: looked at once a second. A work with something to do and nobody to do it is given the
   * nearest dwarf who keeps nothing and is not called to arms - one with nothing in hand before one at
   * work; and one whose work has had nothing for it for a while is let go.
   */
  private tendPosts(): void {
    for (const s of this.structs.values()) {
      // (A market that has been built up into a hall has a manager for as long as he is wanted: he has nothing else to do.)
      const hall = s.kind === 'market' && s.level >= 2;
      if (!hall && (!this.keptKind(s.kind) || (this.untended && s.kind !== 'smithy'))) continue;
      let k = s.keeper >= 0 ? this.byId(s.keeper) : null;
      if (k && (k.post !== s.id || k.armed || k.called || k.visitor)) {
        if (k.post === s.id) k.post = -1;
        k = null;
      }
      if (!k) s.keeper = -1;
      const live = s.built && !s.remove && (hall ? s.on && s.open : SMELT[s.kind] ? s.on : true);
      const wants = live && (hall || this.postWants(s, k));
      if (wants) s.keptAt = this.time;
      if (k) {
        if (!live || this.time - s.keptAt > KEEP.linger) {
          k.post = -1;
          s.keeper = -1;
          this.workVersion++;
        }
        continue;
      }
      if (!wants) continue;
      let best: Dwarf | null = null, bestD = Infinity;
      for (const d of this.dwarfs) {
        if (d.armed || d.called || d.visitor || d.post >= 0 || d.stand >= 0 || d.stun > 0 || d.up !== 0 || d.mate >= 0 || this.calls.has(d.id) || this.time - d.feedFail < 20) continue;
        const t = d.task;
        if (t && (t.kind === 'lift' || t.kind === 'gate' || t.kind === 'arm' || t.kind === 'visit' || t.kind === 'leave')) continue;
        const score = Math.abs(d.x - s.x) + Math.abs(d.z - s.z) + 2 * Math.abs(d.y - s.y) + (t ? 25 : 0);
        if (score < bestD) {
          bestD = score;
          best = d;
        }
      }
      if (!best) continue;
      // It has to be able to get there: one that cannot is not asked again for a while, and another is tried next time.
      const way = hall
        ? this.nav.find(best.x, best.y, best.z, this.deskGoal(s, best), false, 20000, this.deskAt(s).hx, s.y, this.deskAt(s).hz)
        : this.nav.find(best.x, best.y, best.z, this.besideGoal(s, best), false, 9000, s.x, s.y, s.z);
      if (!way) {
        best.feedFail = this.time;
        continue;
      }
      s.keeper = best.id;
      best.post = s.id;
      // What it was at, it leaves to the others.
      if (best.task) this.dropTask(best);
      best.wait = 0;
      best.seen = -1;
      best.meetGo = false;
      this.workVersion++;
      this.structVersion++;
    }
  }

  /** The goal of one on its way to something that stands: a free place beside it. */
  private besideGoal(s: Struct, d: Dwarf): GoalFn {
    return (px, py, pz) =>
      py === s.y && px >= s.x - 1 && px <= s.x + s.sx && pz >= s.z - 1 && pz <= s.z + s.sz && this.structAt.get(cellKey(px, py, pz)) !== s && !this.taken(px, py, pz, d) ? 1 : 0;
  }

  /** The goal of one who is to stand before its front: where the fire door is, or the bench is worked at. */
  private frontGoal(s: Struct, d: Dwarf): GoalFn {
    return (px, py, pz) => {
      if (py !== s.y || this.taken(px, py, pz, d)) return 0;
      switch (s.dir) {
        case 0:
          return px === s.x + s.sx && pz >= s.z && pz < s.z + s.sz ? 1 : 0;
        case 1:
          return px === s.x - 1 && pz >= s.z && pz < s.z + s.sz ? 1 : 0;
        case 2:
          return pz === s.z + s.sz && px >= s.x && px < s.x + s.sx ? 1 : 0;
        default:
          return pz === s.z - 1 && px >= s.x && px < s.x + s.sx ? 1 : 0;
      }
    };
  }

  /** A keeper leaves its work: it could not get to it, or the work is gone. */
  private leavePost(d: Dwarf): void {
    const s = this.structs.get(d.post);
    if (s && s.keeper === d.id) s.keeper = -1;
    d.post = -1;
    this.structVersion++;
  }

  /**
   * What a keeper does next at its work: fetches what it wants, carries off what it has made, or - while
   * there is neither to do - tends it. False if there is nothing for it there at all just now.
   */
  private postWork(d: Dwarf): boolean {
    const s = this.structs.get(d.post);
    if (!s || !s.built || s.remove || s.keeper !== d.id) {
      this.leavePost(d);
      return false;
    }
    if (s.kind === 'market') return this.manage(d, s);
    // Somebody else has it in hand - it is being looked at, or taken down: in a moment, then.
    const c = this.claims.get(s.key);
    if (c !== undefined && c !== d.id) return false;
    const def = SMELT[s.kind];
    let went = 1;
    if (def) {
      if (!s.on) return false;
      const need = this.feedNeed(s, d);
      if (need) {
        // With its arms full of something else, it lays that by first.
        if (d.load > d.pack[def.in] + d.pack[R_COAL] || (d.load > 0 && need[def.in] + need[R_COAL] === 0)) {
          d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
          return true;
        }
        went = this.setTo(d, s, 'feed', need);
      } else if (this.fire(s, def) || this.time - s.keptAt < KEEP.linger) {
        if (d.load > 0) {
          d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
          return true;
        }
        went = this.setTo(d, s, 'tend', new Array(R_COUNT).fill(0));
      } else return false;
    } else {
      // The armourer. What he has made goes to a rack by his own hand.
      if (d.pack[R_ARMOUR] + d.pack[R_SHIELD] + d.pack[R_SPEAR] > 0) {
        if (this.rackFirst(d)) return true;
        let room = false;
        for (const r of this.structs.values()) {
          if (!isRack(r.kind) || !r.built || r.remove) continue;
          for (let i = 0; i < 3; i++) if (d.pack[ARMS.kinds[i]] > 0 && this.rackTakes(r, i) > 0) room = true;
        }
        if (room) {
          // The rack is in somebody's hands: in a moment.
          d.wait = 0.8;
          return true;
        }
        d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
        return true;
      }
      const ri = s.held > 0 ? s.held - 1 : this.smithPick(d);
      if (ri < 0) return false;
      const need = new Array(R_COUNT).fill(0);
      if (s.held === 0) for (const [k, n] of RECIPES[ri].cost) need[k] = n;
      // His arms are wanted for the makings.
      let other = d.load;
      for (const [k] of RECIPES[ri].cost) other -= d.pack[k];
      if (other > 0) {
        d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
        return true;
      }
      went = this.setTo(d, s, 'craft', need);
      if (went === 1 && d.task) {
        d.task.recipe = ri;
        d.task.left = 0;
      }
    }
    if (went === 1) return true;
    if (went === 0) {
      // There is no way to it from where this one is: another may be nearer.
      d.feedFail = this.time;
      this.leavePost(d);
    }
    return false;
  }

  /** Workbenches come before digging and building too: one that something is wanted of, and that nobody is at, is gone to first. */
  private benchFirst(d: Dwarf): boolean {
    for (const s of this.structs.values()) {
      if (s.kind !== 'bench' || !s.built || s.remove || this.claims.has(s.key)) continue;
      const ri = this.pickRecipe(d, 'bench');
      if (ri < 0) return false;
      const went = this.setTo(d, s, 'craft', this.craftNeed(d, ri));
      if (went < 0) return false;
      if (went === 0) {
        d.benchFail = this.time;
        continue;
      }
      d.task!.recipe = ri;
      d.task!.left = this.craftCount;
      return true;
    }
    return false;
  }

  private craftCount = 1;
  /** What a dwarf fetches to make something of: the makings of as many as are wanted, it can carry, and there is enough for. How many, in `craftCount`. */
  private craftNeed(d: Dwarf, ri: number): number[] {
    const r = RECIPES[ri];
    const need = new Array(R_COUNT).fill(0);
    let count = Math.min(r.batch, Math.max(1, this.craftWant(ri)));
    let each = 0;
    for (const [k, n] of r.cost) {
      count = Math.min(count, Math.floor((d.pack[k] + this.avail(k)) / n));
      each += n;
    }
    // No more at a time than one dwarf can carry the makings of.
    count = Math.max(1, Math.min(count, Math.floor(DWARF.pack / each)));
    for (const [k, n] of r.cost) need[k] = n * count;
    this.craftCount = count;
    return need;
  }

  // The market. Its wall is plain masonry, planned a block at a time; it is open when the wall stands.

  /** A cell of the market by how far across it lies and how far in from the front. */
  private local(m: Frame, u: number, v: number): [number, number] {
    const x1 = m.x + m.sx - 1, z1 = m.z + m.sz - 1;
    switch (m.dir) {
      case 0:
        return [x1 - v, m.z + u];
      case 1:
        return [m.x + v, z1 - u];
      case 2:
        return [m.x + u, z1 - v];
      default:
        return [x1 - u, m.z + v];
    }
  }

  /** A way within the market, turned from across-and-in to x and z. */
  private turn2(m: Struct, du: number, dv: number): [number, number] {
    switch (m.dir) {
      case 0:
        return [-dv, du];
      case 1:
        return [dv, -du];
      case 2:
        return [du, -dv];
      default:
        return [-du, dv];
    }
  }

  /** Where the trader of a place stands, where its table is, and which way it faces. */
  stall(m: Struct, i: number): { x: number; z: number; tx: number; tz: number; face: number } {
    const [u, v, du, dv] = STALLS[i % STALLS.length];
    const [x, z] = this.local(m, u, v);
    const [dx, dz] = this.turn2(m, du, dv);
    return { x, z, tx: x + dx, tz: z + dz, face: Math.atan2(dx, dz) };
  }

  /** Eighty blocks: a wall round the yard with a way in four cells wide, and posts at the corners, the way in and the sides. */
  private planWalls(m: Struct): void {
    const W = STRUCTS.market.w, D = STRUCTS.market.d;
    const g0 = (W - MARKET.gap) >> 1, g1 = g0 + MARKET.gap - 1;
    const add = (u: number, v: number, up: number): void => {
      const [x, z] = this.local(m, u, v);
      const key = cellKey(x, m.y + up, z);
      m.walls.push(key);
      this.marketWalls.add(key);
      // The wall is there to be walked round: the tall folk come in by the way in, and do not step over it.
      this.nav.noTall.add(key + 65536);
    };
    for (let u = 0; u < W; u++) {
      if (u < g0 || u > g1) add(u, 0, 0);
      add(u, D - 1, 0);
    }
    for (let v = 1; v < D - 1; v++) {
      add(0, v, 0);
      add(W - 1, v, 0);
    }
    for (const [u, v] of [[0, 0], [W - 1, 0], [0, D - 1], [W - 1, D - 1], [g0 - 1, 0], [g1 + 1, 0], [0, D >> 1], [W - 1, D >> 1]]) {
      add(u, v, 1);
      // And on each post, a lantern.
      const [x, z] = this.local(m, u, v);
      this.marketLamps.add(cellKey(x, m.y + 2, z));
    }
    for (const key of m.walls) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      if (this.world.get(x, y, z) === BLOCK) continue;
      this.builds.set(key, { piece: 'block', id: BLOCK });
      this.sites.set(x, y, z, true);
    }
  }

  /** The market is given up: what is planned of its wall is forgotten, and what stands is taken down if asked. */
  private dropMarket(takeDown: boolean): void {
    const m = this.market;
    if (!m) return;
    for (const key of m.walls) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      if (this.builds.delete(key)) this.sites.set(x, y, z, false);
      else if (takeDown && this.world.get(x, y, z) === BLOCK) this.world.dig.set(x, y, z, true);
    }
    for (const t of this.traders) if (t.state < 2) this.sendHome(t);
    if (this.hallPlan) this.cancelHall();
    this.clearHall(m);
    const k = this.keeperOf(m);
    if (k) this.leavePost(k);
    if (m.open) this.events.push({ type: 'market', open: false });
    this.marketWalls.clear();
    this.nav.noTall.clear();
    for (const key of this.marketLamps) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const b = this.world.get(x, y, z);
      if (isVoid(b) && ((b & 0x7f) === LANTERN || (b & 0x7f) === LANTERN_OUT)) this.world.set(x, y, z, AIR | DUG);
    }
    this.marketLamps.clear();
    this.structs.delete(m.id);
    this.market = null;
    this.structVersion++;
    this.planVersion++;
    this.workVersion++;
  }

  /**
   * Trade with one of the valley folk who has its barrow set down - at its table in the market, or before
   * the gate: the one thing it deals in, so many times over - or as often as the stores allow, if that is
   * fewer. Says how many times it was done, and why not more.
   */
  trade(id: number, deal: number, times: number): { done: number; why: string } {
    const who = this.traders.find((tr) => tr.id === id && !tr.raid);
    if (!who || who.state !== 1) return { done: 0, why: 'That merchant has packed up' };
    const t = TRADES[deal];
    if (!t || times <= 0) return { done: 0, why: '' };
    const buys = t.get === R_GOLD;
    const can = Math.min(times, Math.floor(this.tradeLeft(who, buys)));
    if (can <= 0) return { done: 0, why: buys ? 'The merchant has no more gold to buy with' : 'The merchant has no more to sell' };
    who.asked[deal] += can;
    this.countTrades();
    this.workVersion++;
    this.structVersion++;
    return { done: can, why: can < times ? (buys ? 'That is all the gold the merchant has' : 'That is all the merchant has to sell') : '' };
  }

  /**
   * What a merchant has left to buy with - or, of what it sells, to sell - in gold: less what is ordered
   * of it and not yet done.
   */
  tradeLeft(who: Trader, buys: boolean): number {
    let n = buys ? who.purse : who.wares;
    for (let i = 0; i < TRADES.length; i++) {
      const t = TRADES[i];
      if ((t.get === R_GOLD) === buys) n -= (who.asked[i] + who.own.asked[i]) * (buys ? t.m : t.n);
    }
    return Math.max(0, n);
  }

  /** An order is taken back: so many times of it. What was handed over towards it is set down before the merchant again. Says how many. */
  untrade(id: number, deal: number, times: number): number {
    const who = this.traders.find((tr) => tr.id === id && !tr.raid);
    if (!who || !TRADES[deal]) return 0;
    const n = Math.min(times, who.asked[deal]);
    if (n <= 0) return 0;
    who.asked[deal] -= n;
    this.handBack(who, who, deal);
    this.countTrades();
    this.workVersion++;
    this.structVersion++;
    return n;
  }

  /** What a merchant was handed towards a trade that is not asked for any more is set down before it again: nothing is lost. */
  private handBack(who: Trader, of: Dealings, deal: number): void {
    const t = TRADES[deal];
    const over = of.got[deal] - of.asked[deal] * t.n;
    if (over <= 0) return;
    of.got[deal] -= over;
    this.layDown(who.x, who.y, who.z, t.give, over);
  }

  /** A merchant packs up, or is struck down: whatever was ordered of it is off, and what it was handed and has not paid for stays behind. */
  private endTrades(who: Trader): void {
    for (let i = 0; i < TRADES.length; i++) {
      if (who.asked[i] <= 0 && who.got[i] <= 0) continue;
      who.asked[i] = 0;
      this.handBack(who, who, i);
    }
    this.endOwn(who);
    this.workVersion++;
  }

  /** What the manager had agreed with a merchant is off: it is left with him again, for the next one. What was paid for and not fetched is set down. */
  private endOwn(who: Trader): void {
    const m = this.market, own = who.own;
    for (let i = 0; i < TRADES.length; i++) {
      if (m && own.asked[i] > 0 && m.standing[i] >= 0) m.standing[i] += own.asked[i];
      own.asked[i] = 0;
      this.handBack(who, own, i);
      if (own.due[i] > 0) this.layDown(who.x, who.y, who.z, TRADES[i].get, own.due[i]);
      own.due[i] = 0;
    }
  }

  /** How many trades wait for something to be carried to a merchant, that there is some of to carry: counted once a second. */
  private tradeCalls = 0;
  /** How many trades have been done, all told. */
  traded = 0;

  /** What is still to be brought to a merchant for one of its trades: not what it has been handed, nor what is on its way. */
  private tradeWant(of: Dealings, i: number): number {
    return of.asked[i] * TRADES[i].n - of.got[i] - of.coming[i];
  }

  private countTrades(): void {
    let n = 0;
    for (const who of this.traders) {
      if (who.raid || who.state !== 1) continue;
      for (let i = 0; i < TRADES.length; i++) if (who.asked[i] > 0 && this.tradeWant(who, i) > 0 && this.avail(TRADES[i].give) > 0) n++;
    }
    this.tradeCalls = n;
  }

  /** Where a dwarf stands to deal with a merchant: within a step or two of it, on its own level, in a place nobody has. */
  private tradeGoal(who: Trader, d: Dwarf): GoalFn {
    return (px, py, pz) =>
      Math.abs(py - who.y) <= 1 && Math.max(Math.abs(px - who.x), Math.abs(pz - who.z)) <= MERCHANT.near && !(px === who.x && pz === who.z) && !this.taken(px, py, pz, d) ? 1 : 0;
  }

  /**
   * A dwarf takes on the carrying for a trade the king has ordered: a pack of what is given - or the gold
   * for what is bought - from the stores to the merchant. False if there is none it can do.
   */
  private tradeFirst(d: Dwarf): boolean {
    for (const who of this.traders) {
      if (who.raid || who.state !== 1) continue;
      for (let i = 0; i < TRADES.length; i++) {
        if (who.asked[i] <= 0) continue;
        if (this.carryFor(d, who, i, false)) return true;
      }
    }
    return false;
  }

  /** It takes on a load for a trade: what is still wanted for it, as far as it can carry that and there is any. `own`: for the manager's side of it. */
  private carryFor(d: Dwarf, who: Trader, i: number, own: boolean): boolean {
    const t = TRADES[i], of = own ? who.own : who;
    const want = this.tradeWant(of, i);
    if (want <= 0) return false;
    const bring = Math.min(want, d.pack[t.give] + this.roomIn(d, t.give), d.pack[t.give] + this.avail(t.give));
    if (bring <= 0) return false;
    const need = new Array(R_COUNT).fill(0);
    need[t.give] = bring;
    const short = bring - d.pack[t.give];
    if (short > 0) {
      d.res[t.give] = short;
      this.reserved[t.give] += short;
    }
    of.coming[i] += bring;
    d.task = { kind: 'trade', cell: -1, need, stage: 0, who: who.id, recipe: i, ...(own ? { own: true } : {}) };
    this.go(d, []);
    return true;
  }

  /** On a trade: it fetches what is to be given, carries it to the merchant, and hands it over. */
  private doTrade(d: Dwarf, t: Task): void {
    const who = this.traderOf(t.who ?? -1);
    const i = t.recipe ?? 0;
    const need = t.need!;
    // The merchant has gone, or the order has been taken back: what it carries goes back to the stores.
    if (!who || who.state !== 1 || (t.own ? who.own : who).asked[i] <= 0) {
      this.dropTask(d);
      d.wait = 0.2;
      return;
    }
    if (t.stage === 0) {
      let missing = false;
      for (let k = 0; k < R_COUNT; k++) if (need[k] > d.pack[k]) missing = true;
      if (missing) {
        this.seeker = d;
        this.seekNeed = need;
        if (this.sourceAt(d.x, d.y, d.z)) {
          const before = d.load, had = d.pack[TRADES[i].give];
          this.takeFrom(d, this.hit, need, 0);
          if (d.load === before && d.pack[TRADES[i].give] === had) {
            this.dropTask(d);
            d.wait = 1;
          }
          return;
        }
        if (this.searchNodes >= SEARCH_BUDGET) return;
        const f = this.wayTo(d, this.goalSource, 'fetch', this.stores, null, 0, d.fails % 2 === 1, false);
        if (!f) {
          d.tradeFail = this.time;
          this.dropTask(d);
          d.wait = 2;
          return;
        }
        this.go(d, f.path);
        return;
      }
      if (this.searchNodes >= SEARCH_BUDGET) return;
      const f = this.nav.find(d.x, d.y, d.z, this.tradeGoal(who, d), false, 30000, who.x, who.y, who.z);
      this.searchNodes += this.nav.lastNodes;
      if (!f) {
        d.tradeFail = this.time;
        this.dropTask(d);
        d.wait = 2;
        return;
      }
      this.go(d, f.path);
      t.stage = 1;
      return;
    }
    if (t.stage === 1) {
      // (Not there after all - pushed off its way, or the merchant has moved: it looks again.)
      if (Math.abs(d.y - who.y) > 1 || Math.max(Math.abs(d.x - who.x), Math.abs(d.z - who.z)) > MERCHANT.near) {
        t.stage = 0;
        return;
      }
      this.faceTo(d, who.x, who.z);
      d.act = A_GIVE;
      d.work = MERCHANT.hand;
      t.stage = 2;
    }
  }

  /**
   * What it brought is handed over. Each time the whole of what one trade asks has been handed over, the
   * merchant pays: gold in a bag - which the dwarf carries straight to the treasury - or the goods, as
   * many as it can carry, and the rest set down before the table for whoever comes next.
   */
  private finishTrade(d: Dwarf, t: Task): void {
    const who = this.traderOf(t.who ?? -1);
    const i = t.recipe ?? 0, tr = TRADES[i];
    const brought = t.need ? t.need[tr.give] : 0;
    this.dropTask(d);
    d.wait = 0.2;
    const of: Dealings | null = who ? (t.own ? who.own : who) : null;
    if (who && of && who.state === 1 && of.asked[i] > 0) {
      const give = Math.max(0, Math.min(d.pack[tr.give], brought, of.asked[i] * tr.n - of.got[i]));
      if (give > 0) {
        d.pack[tr.give] -= give;
        this.weigh(d);
        of.got[i] += give;
      }
      let paid = 0;
      while (of.asked[i] > 0 && of.got[i] >= tr.n) {
        of.got[i] -= tr.n;
        of.asked[i]--;
        paid++;
        if (tr.get === R_GOLD) who.purse -= tr.m;
        else who.wares -= tr.n;
      }
      if (paid > 0) {
        const all = paid * tr.m;
        const take = Math.min(all, this.roomIn(d, tr.get));
        if (take > 0) this.give(d, tr.get, take);
        // (What is more than one can carry is set down before the table for the next - but what the manager
        // bought is kept there for him: he comes back for it.)
        if (all > take) {
          if (t.own) who.own.due[i] += all - take;
          else this.layDown(d.x, d.y, d.z, tr.get, all - take);
        }
        if (t.own && this.market) this.market.dealt[i] += paid;
        this.traded += paid;
        this.events.push({ type: 'trade', give: tr.give, n: paid * tr.n, get: tr.get, m: all, x: d.x, y: d.y, z: d.z });
      }
      this.countTrades();
      this.structVersion++;
      this.workVersion++;
    }
    // What it has now - the gold it was paid, the goods, or what was not wanted after all - it goes to put by.
    if (d.load > 0) d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
  }

  // ---- the market hall, and its manager ------------------------------------------------------------------
  //
  // A market is built up, a level at a time: first into a hall of timber, then into one of stone. The market
  // goes on as it is while that is done. A hall has a manager: a dwarf who keeps nothing else, and can be let
  // go. What the king orders of him he sees to with whatever merchants there are, by himself: he walks over to
  // one, agrees on as many of the trades as it has the gold or the goods for and the stores can cover, carries
  // it all over and back, and starts on the next. What the king orders of a merchant himself is carried by
  // everybody, as ever.

  /** What is against building the market up to a level. Nothing, if it can be. */
  hallWhy(level: number): string {
    const m = this.market;
    if (!m || !m.built) return 'There is no market standing to build up';
    if (this.hallPlan) return `The ${HALLS[this.hallPlan.level].name.toLowerCase()} is being built already`;
    if (m.level >= level) return `The ${HALLS[m.level].name.toLowerCase()} stands already`;
    if (level > m.level + 1) return `The ${HALLS[m.level + 1].name.toLowerCase()} comes first`;
    if (!m.open) return 'The wall of the market has to stand first';
    return '';
  }

  /** Have the market built up to the next level. Says what is against it, or nothing if the dwarfs are to set about it. */
  planHall(level: number): string {
    const why = this.hallWhy(level);
    if (why) return why + '.';
    this.hallPlan = { level, got: new Array(R_COUNT).fill(0) };
    this.markHall();
    this.planVersion++;
    this.structVersion++;
    this.ordered();
    return '';
  }

  /** What is brought for the hall is brought to the wall of the market, from within or from without: anywhere along it. */
  private markHall(): void {
    for (const k of this.hallSites) if (!this.builds.has(k)) this.sites.set(keyX(k), keyY(k), keyZ(k), false);
    this.hallSites.clear();
    const m = this.market;
    if (!this.hallPlan || !m) return;
    for (const k of m.walls) if (keyY(k) === m.y) this.hallSites.add(k);
    for (const k of this.hallSites) this.sites.set(keyX(k), keyY(k), keyZ(k), true);
  }

  /** The hall is not to be built after all: what was brought for it is laid down within the market. */
  cancelHall(): boolean {
    const plan = this.hallPlan, m = this.market;
    if (!plan || !m) return false;
    this.hallPlan = null;
    this.markHall();
    const [x, z] = this.local(m, 9, 3);
    for (let k = 0; k < R_COUNT; k++) if (plan.got[k] > 0) this.layDown(x, m.y, z, k, plan.got[k]);
    this.planVersion++;
    this.structVersion++;
    this.workVersion++;
    return true;
  }

  /** How much of what the hall that is being built costs has been brought: 0 to 1. */
  get hallDone(): number {
    const plan = this.hallPlan;
    if (!plan) return 0;
    let all = 0, got = 0;
    for (const [k, n] of HALLS[plan.level].cost) {
      all += n;
      got += Math.min(n, plan.got[k]);
    }
    return all > 0 ? got / all : 1;
  }

  /** What a dwarf could bring now for the hall - a pack of it at most, and not what others are bringing already - or null if nothing. */
  private hallNeed(d: Dwarf): number[] | null {
    const plan = this.hallPlan;
    if (!plan) return null;
    let room = DWARF.pack, need: number[] | null = null;
    for (const [k, n] of HALLS[plan.level].cost) {
      let left = n - plan.got[k];
      if (left <= 0) continue;
      for (const o of this.dwarfs) if (o !== d && o.task && o.task.kind === 'hall' && o.task.need) left -= o.task.need[k];
      const bring = Math.min(left, room, d.pack[k] + this.avail(k));
      if (bring <= 0) continue;
      need ??= new Array<number>(R_COUNT).fill(0);
      need[k] = bring;
      room -= bring;
    }
    return need;
  }

  /** The hall stands. (Called from outside only to set a scene.) */
  raiseHall(level: number): void {
    const m = this.market;
    if (!m) return;
    this.hallPlan = null;
    this.markHall();
    m.level = level;
    this.layHall(m);
    this.fitHall();
    this.lightMarket(m.open);
    if (level >= 3) this.nextTrader = Math.min(this.nextTrader, this.time + HALL.every);
    this.events.push({ type: 'hall', level, done: true });
    this.planVersion++;
    this.structVersion++;
    this.workVersion++;
  }

  /** For reading a game back: what the market was built up into, or was being; and its manager's orders. */
  restoreHall(level: number, desk: number, standing: readonly number[], dealt: readonly number[], plan: { level: number; got: number[] } | null): void {
    const m = this.market;
    if (!m) return;
    m.level = Math.max(1, Math.min(HALLS.length - 1, level));
    m.desk = desk >= 0 && desk < DESKS.length ? desk : -1;
    for (let i = 0; i < TRADES.length; i++) {
      m.standing[i] = Math.max(-1, Math.min(MANAGER.most, standing[i] ?? 0));
      m.dealt[i] = Math.max(0, dealt[i] ?? 0);
    }
    this.layHall(m);
    if (plan && plan.level === m.level + 1 && plan.level < HALLS.length) {
      const got = new Array(R_COUNT).fill(0);
      for (let k = 0; k < R_COUNT; k++) got[k] = Math.max(0, plan.got[k] ?? 0);
      this.hallPlan = { level: plan.level, got };
      this.markHall();
    }
  }

  /** Work out which cells the hall takes up, and where its posts hold the roof. */
  private layHall(m: Struct): void {
    this.hall.clear();
    this.support.posts.clear();
    if (m.level < 2) return;
    if (m.desk < 0) m.desk = this.deskSpot(m);
    for (const c of hallCells(m.level, m.desk, m.dir >= 2 ? 1 : -1)) {
      const [x, z] = this.local(m, c.u, c.v);
      this.hall.set(cellKey(x, m.y + c.up, z), c.lamp ? 1 : 0);
    }
    // A post of timber carries the roof as a pillar does; a pillar of the hall of stone, as a great one does.
    for (const [u, v] of POSTS) {
      for (let q = 0; q < 4; q++) {
        const [x, z] = this.local(m, u + (q & 1), v + (q >> 1));
        this.support.posts.set(cellKey(x, m.y + m.h, z), m.level > 2 ? SUPPORT.bigPillar : SUPPORT.pillar);
      }
    }
    this.hallLoose = true;
  }

  /** The best of the places for the manager's desk that nothing stands in: no pillar of the hold's own, and no rock. */
  private deskSpot(m: Struct): number {
    for (let i = 0; i < DESKS.length; i++) {
      const [u, v, way] = DESKS[i];
      let free = true;
      for (let a = 0; a < 2 && free; a++) {
        for (let b = -1; b <= 1 && free; b++) {
          const [x, z] = this.local(m, u + a, v + b * way);
          if (!PASS[this.world.get(x, m.y, z)] || !PASS[this.world.get(x, m.y + 1, z)]) free = false;
        }
      }
      if (free) return i;
    }
    return 0;
  }

  /** What the hall is of is set up, cell by cell: as far as nobody stands where it goes. The rest is done in a second's time. */
  private fitHall(): void {
    this.hallLoose = false;
    const w = this.world;
    for (const [key, what] of this.hall) {
      if (what !== 0) continue;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const here = w.get(x, y, z), b = here & 0x7f;
      // (Rock that was left standing there is left; and so is a light that somebody hung there.)
      if (!isVoid(here) || b !== AIR) continue;
      if (this.someoneIn(x, y, z, null)) {
        this.kingAside(x, y, z);
        this.hallLoose = true;
        continue;
      }
      w.set(x, y, z, WORKS | DUG);
      // What lay there is moved out from under it.
      const h = this.heaps.get(key);
      if (!h) continue;
      const lay = h.slice();
      for (let k = 0; k < R_COUNT; k++) {
        this.total[k] -= h[k];
        h[k] = 0;
      }
      this.heapGone(key);
      for (let k = 0; k < R_COUNT; k++) if (lay[k] > 0) this.layDown(x, y, z, k, lay[k]);
    }
  }

  /** The hall is taken down: its cells are open again, and what it was built of is left on the floor of it. */
  private clearHall(m: Struct): void {
    const w = this.world;
    for (const key of this.hall.keys()) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const here = w.get(x, y, z), b = here & 0x7f;
      if (isVoid(here) && (b === WORKS || b === GLOW)) w.set(x, y, z, AIR | DUG);
    }
    this.hall.clear();
    const held = [...this.support.posts.keys()];
    this.support.posts.clear();
    for (const k of held) this.support.disturb(keyX(k), keyY(k), keyZ(k));
    const [x, z] = this.local(m, 9, 4);
    for (let level = 2; level <= m.level; level++) for (const [k, n] of HALLS[level].cost) this.layDown(x, m.y, z, k, n);
    m.level = 1;
  }

  /** Where the manager's desk stands: the middle of it; the two cells he stands in at it; and the way he looks across it. */
  deskAt(m: Struct): { x: number; z: number; hx: number; hz: number; gx: number; gz: number; face: number } {
    const [u, v, way] = DESKS[Math.max(0, m.desk)];
    const [ax, az] = this.local(m, u, v), [bx, bz] = this.local(m, u + 1, v);
    const [hx, hz] = this.local(m, u + 1, v - way), [gx, gz] = this.local(m, u, v - way);
    const [dx, dz] = this.turn2(m, 0, way);
    return { x: (ax + bx + 1) / 2, z: (az + bz + 1) / 2, hx, hz, gx, gz, face: Math.atan2(dx, dz) };
  }

  /** The goal of the manager on his way to his desk: behind it, at either end. */
  private deskGoal(m: Struct, d: Dwarf): GoalFn {
    const at = this.deskAt(m);
    return (px, py, pz) => (py === m.y && ((px === at.hx && pz === at.hz) || (px === at.gx && pz === at.gz)) && !this.taken(px, py, pz, d) ? 1 : 0);
  }

  /** The market's manager is wanted, or is let go: then he is a dwarf like another again, at once, and what he had agreed on is off. */
  setManager(on: boolean): void {
    const m = this.market;
    if (!m || m.level < 2 || m.on === on) return;
    m.on = on;
    if (!on) {
      for (const t of this.traders) if (!t.raid) this.endOwn(t);
      const k = this.keeperOf(m);
      if (k) {
        if (k.task && (k.task.kind === 'manage' || k.task.own)) this.dropTask(k);
        this.leavePost(k);
      }
    }
    this.workVersion++;
    this.structVersion++;
  }

  /** How much of a trade the manager still has to see to - with what he has agreed on and not done - or -1 if it is to go on for always. */
  orderLeft(deal: number): number {
    const m = this.market;
    if (!m || m.level < 2) return 0;
    if (m.standing[deal] < 0) return -1;
    let n = m.standing[deal];
    for (const t of this.traders) if (!t.raid) n += t.own.asked[deal];
    return n;
  }

  /** So many more of a trade are ordered of the manager, or so many fewer. */
  orderMore(deal: number, n: number): void {
    const m = this.market;
    if (!m || m.level < 2 || !TRADES[deal] || n === 0) return;
    if (m.standing[deal] < 0) m.standing[deal] = 0;
    else if (n > 0) m.standing[deal] = Math.min(MANAGER.most, m.standing[deal] + n);
    else {
      let less = -n;
      const off = Math.min(less, m.standing[deal]);
      m.standing[deal] -= off;
      less -= off;
      // (And then of what he has agreed on with somebody, and not done yet.)
      for (const t of this.traders) {
        if (less <= 0 || t.raid) continue;
        const back = Math.min(less, t.own.asked[deal]);
        if (back <= 0) continue;
        t.own.asked[deal] -= back;
        this.handBack(t, t.own, deal);
        less -= back;
      }
    }
    this.workVersion++;
    this.structVersion++;
  }

  /** A trade is to go on for always: as often as there is somebody to do it with and the stores allow it. Or no longer. */
  orderAlways(deal: number, on: boolean): void {
    const m = this.market;
    if (!m || m.level < 2 || !TRADES[deal]) return;
    m.standing[deal] = on ? -1 : 0;
    this.workVersion++;
    this.structVersion++;
  }

  /**
   * What the manager would agree on with a merchant as things are: how many times each of the TRADES. As much
   * as it has the gold, or the goods, for; as the stores can cover, besides what he has agreed on already; and
   * turn and turn about, so that one order does not wait for another to be done with.
   */
  private agree(m: Struct, who: Trader): number[] | null {
    const n = TRADES.length, out: number[] = new Array(n).fill(0);
    let buys = this.tradeLeft(who, true), sells = this.tradeLeft(who, false), any = false;
    const spare = new Map<number, number>();
    for (const t of TRADES) if (!spare.has(t.give)) spare.set(t.give, this.avail(t.give));
    for (const o of this.traders) {
      if (o.raid) continue;
      for (let i = 0; i < n; i++) spare.set(TRADES[i].give, spare.get(TRADES[i].give)! - Math.max(0, this.tradeWant(o.own, i)));
    }
    for (let more = true; more; ) {
      more = false;
      for (let i = 0; i < n; i++) {
        const t = TRADES[i], buy = t.get === R_GOLD;
        if (m.standing[i] >= 0 && out[i] >= m.standing[i]) continue;
        if ((buy ? buys : sells) < (buy ? t.m : t.n) || spare.get(t.give)! < t.n) continue;
        out[i]++;
        if (buy) buys -= t.m;
        else sells -= t.n;
        spare.set(t.give, spare.get(t.give)! - t.n);
        more = any = true;
      }
    }
    return any ? out : null;
  }

  /** The manager looks to what there is to do: to his cup, to what he has bought, to what he has agreed to bring, to the next merchant - or sits down at his desk. */
  private manage(d: Dwarf, m: Struct): boolean {
    if (!m.open || !m.on) {
      this.leavePost(d);
      return false;
    }
    const putBy = (): boolean => {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return true;
    };
    if (d.cupSpan !== this.cupSpanNo) this.lateThirst(d);
    if (d.load === 0 && this.time >= d.thirstAt && this.drinkFirst(d)) return true;
    if (this.searchNodes >= SEARCH_BUDGET) return true;
    if (this.time - d.tradeFail > 6) {
      const at = this.traders.filter((t) => !t.raid && !t.lone && t.state === 1);
      // What has been paid for, and waits for him by a merchant's table.
      for (const who of at) {
        for (let i = 0; i < TRADES.length; i++) {
          if (who.own.due[i] <= 0) continue;
          if (d.load > 0) return putBy();
          if (this.goTo(d, who, 4, i)) return true;
        }
      }
      // What he has said he would bring.
      for (const who of at) {
        for (let i = 0; i < TRADES.length; i++) {
          if (this.tradeWant(who.own, i) <= 0) continue;
          for (let k = 0; k < R_COUNT; k++) if (k !== TRADES[i].give && d.pack[k] > 0) return putBy();
          if (this.carryFor(d, who, i, true)) return true;
        }
      }
      // And somebody to talk to, who has time for it.
      if (m.standing.some((n) => n !== 0)) {
        for (const who of at) if (who.t > 20 && this.agree(m, who) && this.goTo(d, who, 1, 0)) return true;
      }
    }
    if (d.load > 0) return putBy();
    const desk = this.deskAt(m);
    if (d.y === m.y && ((d.x === desk.hx && d.z === desk.hz) || (d.x === desk.gx && d.z === desk.gz))) {
      d.task = { kind: 'manage', cell: -1, need: null, stage: 8 };
      this.go(d, []);
      d.face = desk.face;
      d.act = A_TEND;
      d.work = MANAGER.spell;
      return true;
    }
    const f = this.nav.find(d.x, d.y, d.z, this.deskGoal(m, d), false, 20000, desk.hx, m.y, desk.hz);
    this.searchNodes += this.nav.lastNodes;
    if (!f) {
      // There is no getting to it from where he is: somebody else has it, then, if there is anybody.
      d.feedFail = this.time;
      this.leavePost(d);
      return false;
    }
    d.task = { kind: 'manage', cell: -1, need: null, stage: 0 };
    this.go(d, f.path);
    return true;
  }

  /** The manager goes to a merchant: to talk (1), or to fetch something (4). */
  private goTo(d: Dwarf, who: Trader, stage: number, deal: number): boolean {
    const f = this.nav.find(d.x, d.y, d.z, this.tradeGoal(who, d), false, 20000, who.x, who.y, who.z);
    this.searchNodes += this.nav.lastNodes;
    if (!f) {
      d.tradeFail = this.time;
      return false;
    }
    d.task = { kind: 'manage', cell: -1, need: null, stage, who: who.id, recipe: deal };
    this.go(d, f.path);
    return true;
  }

  /** He has got to where he was going. */
  private doManage(d: Dwarf, t: Task): void {
    const who = t.stage === 1 || t.stage === 4 ? this.traderOf(t.who ?? -1) : null;
    if (!who || who.state !== 1 || Math.abs(d.y - who.y) > 1 || Math.max(Math.abs(d.x - who.x), Math.abs(d.z - who.z)) > MERCHANT.near) {
      // At his desk, or at nobody's table any more: what is next?
      this.dropTask(d);
      d.wait = 0;
      return;
    }
    this.faceTo(d, who.x, who.z);
    d.act = A_GIVE;
    d.work = t.stage === 1 ? MANAGER.talk : MERCHANT.hand;
    t.stage++;
  }

  /** He has had his talk with a merchant - or has what he came for. */
  private finishManage(d: Dwarf, t: Task): void {
    const who = this.traderOf(t.who ?? -1), m = this.market, stage = t.stage, i = t.recipe ?? 0;
    this.dropTask(d);
    d.wait = 0.1;
    if (!who || who.state !== 1 || !m || m.keeper !== d.id) return;
    if (stage === 2) {
      const out = this.agree(m, who);
      if (!out) return;
      for (let k = 0; k < out.length; k++) {
        who.own.asked[k] += out[k];
        if (m.standing[k] > 0) m.standing[k] -= out[k];
      }
    } else {
      const k = TRADES[i].get;
      const n = Math.min(who.own.due[i], this.roomIn(d, k));
      if (n <= 0) return;
      who.own.due[i] -= n;
      this.give(d, k, n);
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
    }
    this.structVersion++;
  }

  // ---- mead ----------------------------------------------------------------------------------------------
  //
  // A keg of mead out of the stores is set up on the trestle of a mead barrel: so many cups. Every dwarf
  // draws one by day and one by night, at a time of its own, between two pieces of work. A hold of ten or
  // more that has none gets no newcomers, and hears about it - softly.

  /** Cups there are to draw, in the casks that stand on their trestles; and with the kegs in the stores counted in. */
  get meadCups(): number {
    let n = 0;
    for (const s of this.structs.values()) if (s.kind === 'meet' && s.built && !s.remove) n += s.held;
    return n;
  }

  get meadLeft(): number {
    // (With the keg that is on somebody's shoulder this moment, on its way to the trestle.)
    let kegs = this.total[R_MEAD];
    for (const d of this.dwarfs) kegs += d.pack[R_MEAD];
    return this.meadCups + kegs * MEAD.cups;
  }

  /** The cask with something in it that a cup can be drawn from, from here: it is within two cells, on this floor. */
  private caskBy(x: number, y: number, z: number): Struct | null {
    let best: Struct | null = null, bd = 9;
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (!dx && !dz) continue;
      for (let dy = -1; dy <= 1; dy++) {
        const s = this.structAt.get(cellKey(x + dx, y + dy, z + dz));
        if (!s || s.kind !== 'meet' || !s.built || s.remove || s.held <= 0) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dz)) + Math.abs(dy) * 0.5;
        if (d < bd) {
          bd = d;
          best = s;
        }
      }
    }
    return best;
  }

  /** When one of them last said that there is no mead; and the day it was last said to the king. */
  private grumbleAt = -1000;
  private dryDay = -1;
  private noJoinSaid = -1e9;

  /** Day breaks, or night falls: each of them will have a cup in the course of it, at a time of its own. */
  private thirst(): void {
    const left = (this.night ? 1 - this.hour : DAY.light - this.hour) * DAY.len;
    const span = this.cupSpanNo;
    for (const d of this.dwarfs) {
      d.thirstAt = this.time + 15 + this.rng.next() * Math.max(10, left - 75);
      d.cupSpan = span;
    }
  }

  /** The day or the night it is, by number: every one has its own. */
  private get cupSpanNo(): number {
    return this.day * 2 + (this.night ? 1 : 0);
  }

  /**
   * One who was not there when the day or the night began - in a game just begun or read back, or come up
   * the road since - has its cup in what is left of it, if that is long enough. (Its time is made of what
   * it is, not drawn: nothing else in the game falls out otherwise for it.)
   */
  private lateThirst(d: Dwarf): void {
    d.cupSpan = this.cupSpanNo;
    const left = (this.night ? 1 - this.hour : DAY.light - this.hour) * DAY.len;
    if (left < 90) return;
    const part = (((d.look ^ Math.imul(d.cupSpan + 1, 0x9e3779b1)) >>> 0) % 1000) / 1000;
    d.thirstAt = this.time + 15 + part * Math.max(10, left - 75);
  }

  /** Does a cask want a keg: it stands empty, and there is one in the stores? */
  private caskWants(s: Struct): boolean {
    return s.kind === 'meet' && s.built && !s.remove && s.held <= 0;
  }

  /** What is to be brought to an empty cask: a keg, if there is one. */
  private caskNeed(s: Struct, d: Dwarf | null): number[] | null {
    if (!this.caskWants(s) || (d ? d.pack[R_MEAD] : 0) + this.avail(R_MEAD) <= 0) return null;
    const need = new Array(R_COUNT).fill(0);
    need[R_MEAD] = 1;
    return need;
  }

  /** Its time for a cup has come: off to the nearest cask with something in it. False if it goes without, or cannot go now. */
  private drinkFirst(d: Dwarf): boolean {
    let best: Struct | null = null, bd = Infinity;
    for (const s of this.structs.values()) {
      if (s.kind !== 'meet' || !s.built || s.remove || s.held <= 0 || s.lost) continue;
      const dd = Math.abs(s.x - d.x) + Math.abs(s.z - d.z) + Math.abs(s.y - d.y) * 2;
      if (dd < bd) {
        bd = dd;
        best = s;
      }
    }
    if (!best) {
      // None anywhere: it goes without, and - in a hold big enough to mind - says so.
      d.thirstAt = Infinity;
      d.dry = true;
      this.grumble(d);
      return false;
    }
    if (this.time - d.drinkFail < 12 || this.searchNodes >= SEARCH_BUDGET) return false;
    // (To a place of its own by the cask - or anywhere among those who stand about it: the mugs go from hand to hand.)
    const goal: GoalFn = (x, y, z) => (!this.taken(x, y, z, d) && this.caskBy(x, y, z) ? 1 : 0);
    const f = this.nav.find(d.x, d.y, d.z, goal, false, 9000, best.x, best.y, best.z);
    this.searchNodes += this.nav.lastNodes;
    if (!f) {
      d.drinkFail = this.time;
      return false;
    }
    d.task = { kind: 'drink', cell: -1, need: null, stage: 1 };
    this.go(d, f.path);
    return true;
  }

  /** At the cask: it draws its cup. */
  private doDrink(d: Dwarf, t: Task): void {
    if (t.stage === 2) return;
    const at = this.caskBy(d.x, d.y, d.z);
    if (!at) {
      // The last of it went while it was on its way: it looks for another, next time.
      this.dropTask(d);
      d.wait = 0.5;
      return;
    }
    this.faceTo(d, at.x, at.z);
    t.who = at.id;
    t.stage = 2;
    d.act = A_DRINK;
    d.work = MEAD.sip;
  }

  private finishDrink(d: Dwarf, t: Task): void {
    const s = this.structs.get(t.who ?? -1);
    this.dropTask(d);
    d.wait = 0.2;
    if (!s || s.held <= 0) return;
    d.thirstAt = Infinity;
    d.dry = false;
    // With the king, cup in hand, near by: it is drunk to him.
    if (this.kingCup > 0 && this.time - this.cupSaid > 2.5 && d.sayT <= 0 && Math.abs(d.x + 0.5 - this.king.x) + Math.abs(d.z + 0.5 - this.king.z) < MEAD.join) {
      this.cupSaid = this.time;
      d.say = CHEER[this.rng.int(CHEER.length)];
      d.sayT = 3.5;
    }
    this.drawCup(s);
  }

  /** A cup is drawn from a cask: one the less in it - and when that was the last, a keg is wanted. */
  private drawCup(s: Struct): void {
    s.held--;
    if (s.held === 0) {
      this.siteCells(s, true);
      this.events.push({ type: 'mead', what: this.total[R_MEAD] > 0 ? 'dry' : 'none' });
      this.workVersion++;
    }
    // (How full it is shows in how it is drawn, a quarter at a time.)
    if (s.held === 0 || s.held % (MEAD.cups / 4) === 0) this.structVersion++;
  }

  /** Why the king cannot take a cup of this cask now - or nothing, if he can. */
  kingCupWhy(s: Struct): string {
    if (s.kind !== 'meet' || !s.built || s.remove) return 'There is no cask there';
    if (s.held <= 0) return 'The cask is empty';
    if (this.kingDown > 0) return 'The king is down';
    if (this.kingArmed) return 'Not under arms: his hands are full of shield and spear';
    const k = this.king;
    if (Math.abs(s.x + 0.5 - k.x) > MEAD.by || Math.abs(s.z + 0.5 - k.z) > MEAD.by || Math.abs(s.y - k.y) > 1.6) return 'The king must stand by the cask to take a cup';
    return '';
  }

  /**
   * The king takes a cup of mead at a cask he stands by. It lasts him a while - unless he walks off, which
   * puts it down - and those near by who have not had theirs this day or night come and have it with him.
   * Says why not, or nothing if he has it (or had it in his hand already).
   */
  kingSip(s: Struct): string {
    if (this.kingCup > 0) return '';
    const why = this.kingCupWhy(s);
    if (why) return why;
    const k = this.king;
    this.kingWay.length = 0;
    this.kingWi = 0;
    this.kingDigAt = -1;
    this.kingCup = MEAD.king;
    this.kingCupOf = s.id;
    this.cupX = k.x;
    this.cupZ = k.z;
    this.cupT = 1;
    this.drawCup(s);
    this.events.push({ type: 'cup', what: 'taken', n: this.cupCompany() });
    return '';
  }

  /** He puts it down. */
  kingCupDown(): void {
    if (this.kingCup <= 0) return;
    this.kingCup = 0;
    this.kingCupOf = -1;
    this.events.push({ type: 'cup', what: 'down', n: 0 });
  }

  /**
   * Those near the king who have not had their cup this day or night: their time for it has come now, and
   * what they were about is left where it is. (A guard or a crossbow dwarf leaves its post for it as it
   * does for its own - and not while the alarm is up.) How many of them there were.
   */
  private cupCompany(): number {
    const k = this.king, span = this.cupSpanNo;
    let any = false;
    for (const s of this.structs.values()) if (s.kind === 'meet' && s.built && !s.remove && s.held > 0 && !s.lost) any = true;
    if (!any) return 0;
    let n = 0;
    for (const d of this.dwarfs) {
      if (d.armed || d.called || d.visitor || d.stun > 0 || d.lifted > 0) continue;
      if (Math.abs(d.x + 0.5 - k.x) > MEAD.join || Math.abs(d.z + 0.5 - k.z) > MEAD.join || Math.abs(d.y - k.y) > 2.5) continue;
      const t = d.task;
      if (t && (t.kind === 'drink' || t.kind === 'arm' || t.kind === 'lift')) continue;
      // It has had its cup - this day or night, that is: one whose time was still that of the last has not.
      const had = d.cupSpan === span && d.thirstAt === Infinity && !d.dry;
      if (had || (d.cupSpan === span && d.thirstAt <= this.time)) continue;
      d.cupSpan = span;
      d.thirstAt = this.time;
      d.drinkFail = -1000;
      d.dry = false;
      if (t && t.kind !== 'guard') {
        this.dropTask(d);
        d.wait = 0;
      }
      n++;
    }
    if (n > 0) this.workVersion++;
    return n;
  }

  /** A step of time with a cup in the king's hand. */
  private kingCups(dt: number): void {
    const k = this.king;
    // He has walked off from where he took it - or been sent off, or taken arms, or been struck down: it is put down.
    if (Math.hypot(k.x - this.cupX, k.z - this.cupZ) > 0.3 || this.kingWalking || this.kingArmed || this.kingDown > 0) {
      this.kingCupDown();
      return;
    }
    this.kingCup -= dt;
    if (this.kingCup <= 0) {
      this.kingCup = 0;
      this.kingCupOf = -1;
      this.events.push({ type: 'cup', what: 'done', n: 0 });
      return;
    }
    // Whoever comes near while he has it is of the company too.
    this.cupT -= dt;
    if (this.cupT <= 0) {
      this.cupT = 1;
      this.cupCompany();
    }
  }

  /** One who went without says so, where the hold is big enough to mind - not often; and it is said to the king once a day. */
  private grumble(d: Dwarf): void {
    if (this.dwarfs.length < MEAD.need) return;
    if (this.time - this.grumbleAt >= MEAD.grumble && d.sayT <= 0) {
      this.grumbleAt = this.time;
      d.say = DRY[this.rng.int(DRY.length)];
      d.sayT = 4;
    }
    if (this.dryDay !== this.days) {
      this.dryDay = this.days;
      this.events.push({ type: 'mead', what: 'none' });
    }
  }

  // ---- finding work ------------------------------------------------------------------------------------

  /** Who stands on a cell, if anybody but the one asking. */
  private someoneOn(x: number, y: number, z: number, but: Dwarf): Dwarf | null {
    for (const d of this.dwarfs) if (d !== but && d.x === x && d.z === z && d.y === y + 1) return d;
    return null;
  }

  private someoneIn(x: number, y: number, z: number, but: Dwarf | null): boolean {
    for (const d of this.dwarfs) if (d !== but && d.x === x && d.z === z && (d.y === y || d.y + 1 === y)) return true;
    for (const t of this.traders) if (t.x === x && t.z === z && y >= t.y && y <= t.y + 2) return true;
    const km = this.kingM;
    if (km.x === x && km.z === z && this.kingKey >= 0 && (km.y === y || km.y + 1 === y)) return true;
    return this.visitors.some((v) => v.x === x && v.z === z && (v.y === y || v.y + 1 === y));
  }

  /** Is anybody standing where something is about to be raised? */
  private someoneInside(s: Struct): boolean {
    const inside = (m: Mover): boolean => m.x >= s.x && m.x < s.x + s.sx && m.z >= s.z && m.z < s.z + s.sz && m.y + 1 >= s.y && m.y < s.y + s.h;
    for (const d of this.dwarfs) if (inside(d)) return true;
    for (const t of this.traders) if (inside(t)) return true;
    return this.visitors.some(inside);
  }

  // ---- keeping out of each other's way -------------------------------------------------------------------
  //
  // No two stand in one place. Whatever walks has a cell it is in - or is going into, while it takes a
  // step - and nobody else steps into that. Each has, besides, one place it has laid claim to: where it is
  // going to stop, or where it stands; nobody else picks that to stop in. Where one bars another's way it
  // is waited for if it is going somewhere, gone round if there is a way round, and otherwise the two
  // squeeze past each other, changing places. Everything is done one mover at a time, in turn: whoever
  // comes first has the place, and the next finds it taken.

  /** Count everybody in: who is where, and who stands still. Whoever has ended up in another's place is told to move. */
  private census(): void {
    const occ = this.occ, busy = this.nav.busy;
    occ.clear();
    busy.clear();
    const put = (m: Mover): void => {
      const k = cellKey(m.x, m.y, m.z);
      const o = occ.get(k);
      if (!o) occ.set(k, m);
      // (Two of the block, out of doors, stand nearer than a cell apart: the cell is the block's.)
      else if (!m.tall && (m as Dwarf).free && !o.tall && (o as Dwarf).free) return;
      else if (!this.paired(o, m)) {
        // Two in one place: one of them fell there, or was put there. The one with no claim to it moves off.
        const loser = m.tall ? o : o.tall ? m : this.spots.get(k) === m.id ? o : m;
        if (loser === o) occ.set(k, m);
        loser.crowded = true;
      }
      if (m.md <= 0 && m.pi >= m.path.length) busy.add(k);
    };
    for (const d of this.dwarfs) put(d);
    for (const v of this.visitors) put(v);
    // (One of a band that was struck down lies on the floor: it is stepped over.)
    for (const t of this.traders) if (t.dead <= 0) put(t);
    // What goes before one of the tall folk, or stands beside it at its table, is in the way as it is itself.
    // What a barrow is over comes before what is only on its trader's way: of two who meet head on, each
    // keeps the cell its own barrow stands in, and the other goes round that as it does round the trader.
    for (const t of this.traders) this.reserve(t, false);
    const solid = this.solid;
    solid.clear();
    for (const t of this.traders) {
      this.reserveAhead(t);
      // A table that stands, and the barrow beside it, are not walked through - by the king either.
      if (!t.raid && !t.bare && (t.state === 1 || ((t.state === 3 || t.state === 4) && !this.wrecks.has(t.spot)))) {
        if (t.b1 >= 0) solid.add(t.b1);
        if (t.b2 >= 0) solid.add(t.b2);
        if (t.b3 >= 0) solid.add(t.b3);
      }
      if (t.state === 1 || t.state === 3 || t.state === 4) {
        if (t.b1 >= 0) busy.add(t.b1);
        if (t.b2 >= 0) busy.add(t.b2);
        if (t.b3 >= 0) busy.add(t.b3);
        if (t.b4 >= 0) busy.add(t.b4);
        if (t.b5 >= 0) busy.add(t.b5);
      }
    }
    // The treasury chest is not walked through either: it stops the king, and the dwarfs go round it
    // wherever there is a way round (they fill it from beside it).
    // (And so it is with the gold that is heaped about it, where that lies higher than one steps over - but
    // not where the king stands already: he is let out of it.)
    for (const c of this.nav.gold) {
      const x = keyX(c), z = keyZ(c);
      if (!this.inChest(c)) {
        if (this.goldHigh(c) < HOARD.wade) continue;
        if (Math.abs(this.king.x - x - 0.5) < 0.82 && Math.abs(this.king.z - z - 0.5) < 0.82) continue;
      }
      solid.add(c);
    }
    // The king stands where he stands: nobody stops there, and whoever comes by goes round him.
    const k = this.king, km = this.kingM;
    km.x = Math.floor(k.x);
    km.y = Math.floor(k.y + 0.01);
    km.z = Math.floor(k.z);
    km.rx = k.x;
    km.ry = k.y;
    km.rz = k.z;
    const kk = cellKey(km.x, km.y, km.z);
    if (kk !== this.kingKey) {
      if (this.kingKey >= 0 && this.spots.get(this.kingKey) === KING_ID) this.spots.delete(this.kingKey);
      this.kingKey = kk;
      // Where he has stood: those who follow him stand along it.
      if (this.nav.stands(km.x, km.y, km.z)) {
        const tr = this.trail, i = tr.indexOf(kk);
        if (i >= 0) tr.splice(i, 1);
        tr.unshift(kk);
        if (tr.length > WAR.trail) tr.length = WAR.trail;
      }
    }
    if (!this.spots.has(kk)) this.spots.set(kk, KING_ID);
    if (!occ.has(kk)) occ.set(kk, km);
    busy.add(kk);
    // Walking on his own feet, the cell he is stepping into is his as well: nobody steps into it under him.
    if (!this.kingIn && this.kingWi < this.kingWay.length) {
      const nk = this.kingWay[this.kingWi];
      if (nk !== kk && !occ.has(nk)) occ.set(nk, km);
    }
  }

  /**
   * The cells one of the tall folk takes up besides its own. On the way, the two its barrow is over: the
   * next two of its way. At its stall, the two the table stands in, the one its barrow is set down in
   * beside it, and the one behind that, where the shafts lie.
   */
  private reserve(t: Trader, ahead = true): void {
    const occ = this.occ;
    const body = cellKey(t.x, t.y, t.z);
    for (const b of [t.b1, t.b2, t.b3, t.b4, t.b5]) if (b >= 0 && b !== body && occ.get(b) === t) occ.delete(b);
    let b1 = -1, b2 = -1, b3 = -1, b4 = -1, b5 = -1;
    if (t.troll) {
      // It is two cells broad, and two deep.
      if (t.dead <= 0) {
        b1 = cellKey(t.x + 1, t.y, t.z);
        b3 = cellKey(t.x, t.y, t.z + 1);
        b4 = cellKey(t.x + 1, t.y, t.z + 1);
      }
    } else if (t.raid || t.bare) {
      // Nothing goes before it, and nothing stands by it.
    } else if (t.lone && t.state === 1) {
      // Its barrow is set down before it, where it stopped.
      b1 = this.wayCell(t, t.pi);
      b3 = this.wayCell(t, t.pi + 1);
    } else if (t.state === 1 || t.state === 3 || t.state === 4) {
      const m = this.market;
      if (m) {
        const st = this.stall(m, t.spot);
        // To the side the barrow stands on, and on from the trader to its table.
        const px = Math.round(Math.cos(st.face)), pz = -Math.round(Math.sin(st.face));
        const dx = st.tx - st.x, dz = st.tz - st.z;
        b1 = cellKey(st.tx, m.y, st.tz);
        b2 = cellKey(st.x + px, m.y, st.z + pz);
        b3 = cellKey(st.tx + px, m.y, st.tz + pz);
        // Behind the barrow, where its shafts lie - or, of one struck down, behind where it stood: it lies
        // on its back, its feet under its table, two cells long.
        b4 = t.state === 1 ? cellKey(st.x + px - dx, m.y, st.z + pz - dz) : cellKey(st.x - dx, m.y, st.z - dz);
        if (t.state === 3) b5 = cellKey(st.x - dx * 2, m.y, st.z - dz * 2);
      }
    } else {
      b1 = this.wayCell(t, t.pi);
      b2 = this.wayCell(t, t.pi + 1);
    }
    t.b1 = b1;
    t.b2 = b2;
    t.b3 = b3;
    t.b4 = b4;
    t.b5 = b5;
    // On the way, the first of them is where the barrow is; the second is only where it is going.
    for (const b of [b1, b3, b4, b5]) if (b >= 0 && !occ.has(b)) occ.set(b, t);
    if (ahead || t.state === 1 || t.state === 3 || t.state === 4) this.reserveAhead(t);
  }

  /**
   * A cell of the way one of the tall folk is taking - and past the end of that way, straight on, where
   * its barrow goes before it as it comes to a stop. Or -1, where there is rock or nothing.
   */
  private wayCell(t: Trader, i: number): number {
    const n = t.path.length;
    if (i < n) return t.path[i];
    let lx = t.x, ly = t.y, lz = t.z, px = t.fx, pz = t.fz;
    if (n > 0) {
      const l = t.path[n - 1];
      lx = keyX(l);
      ly = keyY(l);
      lz = keyZ(l);
      if (n > 1) {
        px = keyX(t.path[n - 2]);
        pz = keyZ(t.path[n - 2]);
      } else if (t.pi < n) {
        px = t.x;
        pz = t.z;
      }
    }
    const dx = Math.sign(lx - px), dz = Math.sign(lz - pz);
    if (dx === 0 && dz === 0) return -1;
    const s = i - n + 1;
    const x = lx + dx * s, z = lz + dz * s;
    if (x < 0 || z < 0 || x >= WX || z >= WZ || SOLID[this.world.get(x, ly, z)]) return -1;
    return cellKey(x, ly, z);
  }

  /** The second of the cells before one who wheels a barrow: where it is going next, if nobody has that already. */
  private reserveAhead(t: Trader): void {
    if (t.b2 >= 0 && !this.occ.has(t.b2)) this.occ.set(t.b2, t);
  }

  /** Every cell a mover takes up: its own and, for one of the tall folk, what goes before it or stands by it. */
  private cellsOf(o: Mover, out: number[]): number[] {
    out.length = 0;
    out.push(cellKey(o.x, o.y, o.z));
    if (o.tall) {
      const t = o as Trader;
      if (t.b1 >= 0) out.push(t.b1);
      if (t.b2 >= 0) out.push(t.b2);
      if (t.b3 >= 0) out.push(t.b3);
      if (t.b4 >= 0) out.push(t.b4);
      if (t.b5 >= 0) out.push(t.b5);
    }
    return out;
  }

  /**
   * Whoever is near enough to the king to be walked into, for the one who walks him - and the cells that
   * are taken up by something that does not give at all: a trader's table, and its barrow beside it.
   */
  bodies(out: Body[]): Body[] {
    out.length = 0;
    const k = this.king, now = this.time;
    const near = (m: Mover): boolean => Math.abs(m.rx - k.x) < 3 && Math.abs(m.rz - k.z) < 3 && m.ry - k.y < 1.3 && k.y - m.ry < (m.tall ? 2.4 : 1.3);
    for (const d of this.dwarfs) if (near(d)) out.push({ id: d.id, x: d.rx, y: d.ry, z: d.rz, r: BODY.dwarf, kind: now < d.thinT ? 1 : 0 });
    for (const v of this.visitors) if (near(v)) out.push({ id: v.id, x: v.rx, y: v.ry, z: v.rz, r: BODY.dwarf, kind: now < v.thinT ? 1 : 0 });
    for (const t of this.traders) {
      if (!near(t)) continue;
      // One who lies on the floor is stepped over.
      if (t.state === 3 || t.dead > 0) continue;
      out.push({ id: t.id, x: t.rx, y: t.ry, z: t.rz, r: t.troll ? BODY.troll : t.raid ? BODY.raider : BODY.tall, kind: t.raid ? 2 : now < t.thinT ? 1 : 0 });
    }
    return out;
  }

  /** The cells a table and a barrow stand in, at the market, and the two the treasury chest stands in: there is no walking through those. */
  readonly solid = new Set<number>();

  /**
   * The king has walked into somebody: (nx, nz) is the way he pushes, and `dt` how long he has. It is
   * pushed aside a little, and says it is sorry. If he keeps on, it gets out of his way if it has
   * anywhere to go - and if it has not, it flattens itself against the wall and lets him by.
   */
  kingBumps(id: number, nx: number, nz: number, dt: number): void {
    const m = this.moverOf(id);
    if (!m || m === this.kingM) return;
    // (One who robs is not pushed: it is he who is.)
    if (m.tall && (m as Trader).raid) return;
    m.pushT = 0.3;
    m.pushed += dt;
    if (m.pass === -1) {
      m.sx = nx * BODY.lean;
      m.sz = nz * BODY.lean;
    }
    const now = this.time;
    if (now - m.sorryAt > BODY.sorryEvery && now - this.lastPardon > 1.2) {
      m.sorryAt = now;
      this.lastPardon = now;
      if (m.tall) {
        const t = m as Trader;
        t.say = SORRY_TALL[this.rng.int(SORRY_TALL.length)];
        t.sayT = 3;
      } else {
        const d = m as Dwarf;
        d.say = SORRY[this.rng.int(SORRY.length)];
        d.sayT = 3;
        this.events.push({ type: 'hail', id: d.id, name: d.name, text: d.say });
      }
    }
    if (m.pushed > BODY.room && !m.tall && m.md <= 0 && m.pi >= m.path.length && this.movable(m) && this.makeRoom(m as Dwarf, nx, nz)) {
      m.pushed = 0;
      return;
    }
    if (m.pushed > BODY.thin) m.thinT = now + BODY.thinFor;
  }

  /**
   * A dwarf the king pushes at steps out of his way: to the side of the way he is going rather than on
   * ahead of him, and never back into him. False if there is nowhere to step to.
   */
  private makeRoom(d: Dwarf, nx: number, nz: number): boolean {
    const nav = this.nav;
    const n = nav.steps(d.x, d.y, d.z, false);
    let best = -1, bestS = -Infinity;
    for (let i = 0; i < n; i++) {
      const x = nav.nx[i], y = nav.ny[i], z = nav.nz[i];
      const dx = x - d.x, dz = z - d.z;
      if ((dx === 0 && dz === 0) || this.taken(x, y, z, d) || this.inWay(d, x, y, z)) continue;
      const along = (dx * nx + dz * nz) / Math.hypot(dx, dz);
      if (along < -0.3) continue;
      const s = -along - (y !== d.y ? 0.2 : 0) + this.rng.next() * 0.05;
      if (s > bestS) {
        bestS = s;
        best = i;
      }
    }
    if (best < 0) return false;
    const to = cellKey(nav.nx[best], nav.ny[best], nav.nz[best]);
    if (d.task) this.dropTask(d);
    this.go(d, [to]);
    d.wait = 0.8;
    this.workVersion++;
    return true;
  }

  /**
   * One who robs does not go round the king, or wait for him: it walks on, and he is pushed out of its
   * way - to the side, if the rock gives him room there. (As the king, it is the one who plays who is
   * pushed, where he walks; this is for the king left standing.)
   */
  private shoveKing(): void {
    const k = this.king;
    for (const t of this.traders) {
      if (!t.raid) continue;
      const dx = k.x - t.rx, dz = k.z - t.rz;
      const d = Math.hypot(dx, dz);
      const r = (t.troll ? BODY.troll : BODY.raider) + 0.27;
      if (t.dead > 0 || d >= r || Math.abs(t.ry - k.y) > 1.3) continue;
      // Out along the line between them; and where that is rock, to one side of the way it is going or the other.
      const fx = Math.sin(t.face), fz = Math.cos(t.face);
      const tries: [number, number][] = d > 0.02 ? [[dx / d, dz / d], [fz, -fx], [-fz, fx]] : [[fz, -fx], [-fz, fx]];
      for (const [ux, uz] of tries) {
        const x = t.rx + ux * r, z = t.rz + uz * r;
        if (!this.kingFits(x, k.y, z)) continue;
        k.x = x;
        k.z = z;
        break;
      }
    }
  }

  /** Is there room for the king to stand with his feet at a place: nothing in the way of him, and a floor under him? */
  kingFits(x: number, y: number, z: number): boolean {
    const w = this.world;
    const cy = Math.floor(y + 0.02);
    const r = 0.27;
    for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]] as const) {
      const cx = Math.floor(x + ox), cz = Math.floor(z + oz);
      if (!w.inWorld(cx, cy, cz) || !PASS[w.get(cx, cy, cz)] || !PASS[w.get(cx, cy + 1, cz)]) return false;
      if (this.solid.has(cellKey(cx, cy, cz))) return false;
    }
    return !PASS[w.get(Math.floor(x), cy - 1, Math.floor(z))] || CLIMB[w.get(Math.floor(x), cy, Math.floor(z))] === 1;
  }

  /** Whoever has a number: a dwarf, the one at the gate, one of the tall folk - or the king. */
  private moverOf(id: number): Mover | null {
    if (id === KING_ID) return this.kingM;
    for (const d of this.dwarfs) if (d.id === id) return d;
    for (const t of this.traders) if (t.id === id) return t;
    return this.visitors.find((v) => v.id === id) ?? null;
  }

  /** One is slipping past the other: neither is in the other's way until they are clear. */
  private passing(a: Mover, b: Mover): boolean {
    return a.pass === b.id || b.pass === a.id;
  }

  /**
   * Two who slip past each other are clear when neither is in a cell of the other's, nor on the way out
   * of one, nor about to step into one.
   */
  private clearOf(m: Mover, o: Mover): boolean {
    const a = this.cellsOf(m, this.cellsA), b = this.cellsOf(o, this.cellsB);
    if (m.md > 0) a.push(cellKey(m.fx, m.fy, m.fz));
    if (o.md > 0) b.push(cellKey(o.fx, o.fy, o.fz));
    // (One with a barrow has the cells before it already; one without - a dwarf, or one who robs - has the next of its way.)
    const light = (x: Mover): boolean => !x.tall || (x as Trader).raid || (x as Trader).bare;
    if (light(m) && m.pi < m.path.length) a.push(m.path[m.pi]);
    if (light(o) && o.pi < o.path.length) b.push(o.path[o.pi]);
    for (const c of a) if (b.includes(c)) return false;
    return true;
  }

  /** The two of a lift - or one who has called and the one coming to it - share a place. */
  private paired(a: Mover, b: Mover): boolean {
    if (a.tall || b.tall) return false;
    const da = a as Dwarf, db = b as Dwarf;
    if (da.mate === db.id || db.mate === da.id) return true;
    const ca = this.calls.get(da.id);
    if (ca && ca.helper === db.id) return true;
    const cb = this.calls.get(db.id);
    return !!cb && cb.helper === da.id;
  }

  /** Who bars the way into a cell, if anybody. One on the rungs just over or under it does too: a dwarf is two cells high. */
  private inWay(m: Mover, x: number, y: number, z: number): Mover | null {
    const k = cellKey(x, y, z), occ = this.occ;
    // (One who robs walks on where the king stands: it is he who gets out of its way.)
    const king = m.tall && (m as Trader).raid ? this.kingM : null;
    let o = occ.get(k);
    if (o && o !== m && o !== king && !this.paired(o, m) && !this.passing(o, m)) return o;
    o = occ.get(k + 65536);
    if (o && o !== m && o !== king && !this.paired(o, m) && !this.passing(o, m)) return o;
    o = occ.get(k - 65536);
    if (o && o !== m && o !== king && !this.paired(o, m) && !this.passing(o, m)) return o;
    return null;
  }

  /** Does one who stands at the corner a step would cut - or the one it stands in one place with - lean out into that corner? */
  private leansOut(o: Mover | undefined, m: Mover, tx: number, tz: number): Mover | null {
    if (!o || o === m || o.pass === -1) return null;
    // (The corner itself: where the four cells meet.)
    const kx = (m.x + tx + 1) / 2, kz = (m.z + tz + 1) / 2;
    const out = (e: Mover | null | undefined): boolean =>
      !!e && e !== m && e.md <= 0 && e.x === o.x && e.y === o.y && e.z === o.z && !this.passing(e, m) && e.lx * (kx - e.x - 0.5) + e.lz * (kz - e.z - 0.5) > 0.05;
    if (out(o)) return o;
    const p = this.moverOf(o.pass);
    return out(p) ? p! : null;
  }

  /** One who is cutting the corner this step would cut, the other way: the two would meet in the middle of it. */
  private crossing(m: Mover, tx: number, ty: number, tz: number): Mover | null {
    if (tx === m.x || tz === m.z) return null;
    const a = this.occ.get(cellKey(tx, ty, m.z)), b = this.occ.get(cellKey(m.x, ty, tz));
    // A barrow lies across the corner - its trader on one side of it and its wheel on the other: there is no stepping through that.
    if (a && a === b && a !== m && a.tall && !this.passing(a, m)) return a;
    // One who leans aside as it slips past another cuts no corner that somebody stands in: it would lean into them.
    // (It goes by the other side of the corner instead: see roundCorner.)
    if (m.pass !== -1) {
      if (a && a !== m && !this.passing(a, m)) return a;
      if (b && b !== m && !this.passing(b, m)) return b;
    }
    // Nor is a corner cut that somebody who stands at it leans out into, as it slips past another - or
    // stands with another in the one place, as two do who were slipping past each other and then turned
    // the same way: it would be walked into.
    const la = this.leansOut(a, m, tx, tz) ?? this.leansOut(b, m, tx, tz);
    if (la) return la;
    // (Whoever is in those cells themselves, that is: not one whose barrow is.)
    if (a && a !== m && a.md > 0 && a.x === tx && a.z === m.z && a.fx === m.x && a.fz === tz && !this.passing(a, m)) return a;
    if (b && b !== m && b.md > 0 && b.x === m.x && b.z === tz && b.fx === tx && b.fz === m.z && !this.passing(b, m)) return b;
    // (Of two who are about to lift one another only one is found by the cell they are both in.)
    for (const d of this.dwarfs) {
      if (d.mate < 0 || d === m || d.md <= 0 || Math.abs(d.y - m.y) > 1 || this.passing(d, m)) continue;
      if ((d.x === tx && d.z === m.z && d.fx === m.x && d.fz === tz) || (d.x === m.x && d.z === tz && d.fx === tx && d.fz === m.z)) return d;
    }
    return null;
  }

  /**
   * One who is only just leaving the cell this step goes into, and not straight ahead of the one who
   * wants it: it is given half its step's start, or the two would rub shoulders in the doorway.
   */
  private leaving(m: Mover, tx: number, ty: number, tz: number): Mover | null {
    const dx = tx - m.x, dz = tz - m.z;
    // (Nor into the corner that one who squeezes past another across it is swinging out into.)
    const test = (e: Mover): boolean =>
      e !== m && e.md > 0 && !this.passing(e, m) &&
      ((e.fx === tx && e.fz === tz && e.fy === ty && e.mt < e.md * 0.5 && !(e.x - e.fx === dx && e.z - e.fz === dz && e.y === e.fy)) ||
        (e.side === 1 && e.x !== e.fx && e.z !== e.fz && e.x === tx && e.fz === tz && Math.abs(e.y - ty) <= 1));
    for (const d of this.dwarfs) if (test(d)) return d;
    for (const t of this.traders) if (test(t)) return t;
    return this.visitors.find(test) ?? null;
  }

  /** Is somebody still on the way out of a cell, at one of two levels? */
  private stillIn(x: number, z: number, y0: number, y1: number): boolean {
    const test = (e: Mover): boolean => e.md > 0 && e.fx === x && e.fz === z && (e.fy === y0 || e.fy === y1) && e.mt < e.md * 0.75;
    for (const d of this.dwarfs) if (test(d)) return true;
    for (const t of this.traders) if (test(t)) return true;
    return this.visitors.some(test);
  }

  /** Who keeps a mover from stepping into a cell just now, if anybody. */
  private barred(m: Mover, tx: number, ty: number, tz: number): Mover | null {
    return this.inWay(m, tx, ty, tz) ?? this.crossing(m, tx, ty, tz) ?? this.leaving(m, tx, ty, tz) ?? this.crowding(m, tx, ty, tz);
  }

  /**
   * Out of doors, where ways run straight and not from the middle of one cell to the middle of the next,
   * a cell to oneself is not room enough: one may be at the edge of its cell, and another at the edge of
   * the next. So where a step goes is chosen here. It goes where the way runs, if the line it is walked
   * along keeps clear of the lines everybody near is walking along; else to the middle of the cell, if
   * that does; else it is barred, by whoever is too near, until they have gone by. Under the mountain,
   * with everybody in the middle of a cell, there is nothing to choose.
   */
  private crowding(m: Mover, tx: number, ty: number, tz: number): Mover | null {
    m.noKey = -1;
    if (tx === m.x && tz === m.z) return null;
    const key = cellKey(tx, ty, tz);
    let ox = 0, oz = 0;
    const via = m.via;
    if (via && m.viaOf === m.path) {
      const p = m.path;
      const i = p[m.pi] === key ? m.pi : m.pi > 0 && p[m.pi - 1] === key ? m.pi - 1 : -1;
      if (i >= 0 && 2 * i + 1 < via.length) {
        ox = via[2 * i];
        oz = via[2 * i + 1];
      }
    }
    const off = m.ex !== 0 || m.ez !== 0;
    const gen = this.world.gen;
    if (!off && ox === 0 && oz === 0 && !gen.outdoors(tx, ty, tz) && !gen.outdoors(m.x, m.y, m.z)) return null;
    const px = m.x + 0.5 + m.ex, pz = m.z + 0.5 + m.ez;
    if (ox !== 0 || oz !== 0) {
      if (!this.nearLine(m, px, pz, tx + 0.5 + ox, tz + 0.5 + oz, tx, ty, tz, true, true)) {
        m.noKey = key;
        m.noT = this.time;
        m.nox = ox;
        m.noz = oz;
        return null;
      }
    }
    const who = this.nearLine(m, px, pz, tx + 0.5, tz + 0.5, tx, ty, tz, off, false);
    if (who) return who;
    m.noKey = key;
    m.noT = this.time;
    m.nox = m.noz = 0;
    return null;
  }

  /**
   * Whoever is too near the line a mover would walk, from where it stands to a place in the cell beside
   * it - going by the line they are walking themselves, or the place they stand in. `off`: its line does
   * not run from the middle of a cell to the middle of a cell. `choice`: it is a place off the middle of
   * the cell that is being tried, which need not be taken: then the king counts, and one with a barrow,
   * whom nobody is kept waiting by otherwise.
   */
  private nearLine(m: Mover, px: number, pz: number, qx: number, qz: number, tx: number, ty: number, tz: number, off: boolean, choice: boolean): Mover | null {
    const occ = this.occ, km = this.kingM;
    const lim = STRAIGHT.apart;
    for (let pass = 0; pass < 2; pass++) {
      const cx = pass === 0 ? tx : m.x, cy = pass === 0 ? ty : m.y, cz = pass === 0 ? tz : m.z;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          // (The cells round the one it leaves that are round the one it goes to as well have been looked at.)
          if (pass === 1 && Math.abs(cx + dx - tx) <= 1 && Math.abs(cz + dz - tz) <= 1) continue;
          const k = cellKey(cx + dx, cy, cz + dz);
          for (let dy = -1; dy <= 1; dy++) {
            const o = occ.get(k + dy * 65536);
            if (!o || o === m) continue;
            if (o === km) {
              if (choice && segPoint(px, pz, qx, qz, this.king.x, this.king.z) < lim) return o;
              continue;
            }
            if (o.tall && !(o as Trader).raid && !(o as Trader).bare) {
              if (choice) return o;
              continue;
            }
            if (!o.tall && (o as Dwarf).free) {
              if (choice && segPoint(px, pz, qx, qz, o.rx, o.rz) < lim) return o;
              continue;
            }
            const theirs = o.ex !== 0 || o.ez !== 0 || (o.md > 0 && (o.efx !== 0 || o.efz !== 0));
            if (!off && !theirs) continue;
            const ex = o.x + 0.5 + o.ex, ez = o.z + 0.5 + o.ez;
            const d = o.md > 0 ? segSeg(px, pz, qx, qz, o.rx - o.lx, o.rz - o.lz, ex, ez) : segPoint(px, pz, qx, qz, ex, ez);
            if (d < lim) return o;
          }
        }
      }
    }
    return null;
  }

  /** One who has been left standing off the middle of its cell moves to the middle of it, when the way there is clear. */
  private recentre(m: Mover): void {
    const px = m.x + 0.5 + m.ex, pz = m.z + 0.5 + m.ez;
    if (this.nearLine(m, px, pz, m.x + 0.5, m.z + 0.5, m.x, m.y, m.z, true, false)) return;
    const far = Math.hypot(m.ex, m.ez);
    m.fx = m.x;
    m.fy = m.y;
    m.fz = m.z;
    m.efx = m.ex;
    m.efz = m.ez;
    m.ex = m.ez = 0;
    m.mt = 0;
    m.md = Math.max(0.08, far / DWARF.walk);
    m.side = 0;
    m.stepT = this.time;
  }

  /** Has somebody else laid claim to a cell, to stop in - or to the one just over or under it? */
  private taken(x: number, y: number, z: number, m: Mover): boolean {
    const k = cellKey(x, y, z), spots = this.spots;
    // (Nobody stops on the gold: what is brought to it, or taken of it, is from beside it.)
    if (this.nav.gold.size > 0 && this.nav.gold.has(k)) return true;
    let s = spots.get(k);
    if (s !== undefined && s !== m.id) return true;
    s = spots.get(k + 65536);
    if (s !== undefined && s !== m.id) return true;
    s = spots.get(k - 65536);
    return s !== undefined && s !== m.id;
  }

  /** Lay claim to a place to stop in, giving up the one it had. If somebody else has it, it has none. */
  private claimPlace(m: Mover, cell: number): void {
    if (m.place >= 0 && m.place !== cell && this.spots.get(m.place) === m.id) this.spots.delete(m.place);
    const o = this.spots.get(cell);
    if (o === undefined || o === m.id) {
      this.spots.set(cell, m.id);
      m.place = cell;
    } else m.place = -1;
  }

  private unclaim(m: Mover): void {
    if (m.place >= 0 && this.spots.get(m.place) === m.id) this.spots.delete(m.place);
    m.place = -1;
  }

  /** Set off along a way - or, with no way, stay - laying claim to the place at the end of it. */
  private go(m: Mover, path: number[], claim = true): void {
    m.path = path;
    m.pi = 0;
    m.bumpAt = -1;
    m.bumpN = 0;
    m.barT = -1;
    if (claim) this.claimPlace(m, path.length ? path[path.length - 1] : cellKey(m.x, m.y, m.z));
    else this.unclaim(m);
    // Out of doors it goes straight, and not by the middles of the cells.
    // (One with a barrow keeps to the road, and so does one who comes along it to knock: they take the road's
    // own line, a short stretch of it at a time, and leave it nowhere.)
    const roams = m.tall ? (m as Trader).raid || (m as Trader).bare : !(m as Dwarf).visitor;
    m.via = STRAIGHT.on ? this.straighten(m, path, m.x + 0.5 + m.ex, m.z + 0.5 + m.ez, 0, 0, roams ? STRAIGHT.reach : STRAIGHT.road) : null;
    m.viaOf = m.via ? path : null;
    if (m.tall) this.reserve(m as Trader);
  }

  /** The step from a place into a cell beside it or across the corner from it, as a way out of doors may take it: the level it comes out at, or -1. */
  private lineStep(x: number, y: number, z: number, tx: number, tz: number): number {
    this.searchNodes++;
    const ty = this.nav.stepTo(x, y, z, tx, tz);
    return ty >= 0 && this.world.gen.outdoors(tx, ty, tz) ? ty : -1;
  }

  /**
   * Can a place be walked to in a straight line, out of doors: from a point in one cell to a point in
   * another? The line is taken a cell at a time along the way it mostly runs, and across a corner only
   * where a step across it can be taken - else round by the cell the line itself goes through. With
   * `out`, the cells it goes through are written there, and to `via` where in each of them it runs.
   */
  private lineTo(ax: number, az: number, cx: number, cy: number, cz: number, to: number, tox: number, toz: number, out: number[] | null, via: number[] | null): boolean {
    const bx = keyX(to), by = keyY(to), bz = keyZ(to);
    const ex = bx + 0.5 + tox, ez = bz + 0.5 + toz;
    const dx = ex - ax, dz = ez - az;
    const alongX = Math.abs(dx) >= Math.abs(dz);
    // (Major: the way it mostly runs. Minor: across that.)
    const aM = alongX ? ax : az, am = alongX ? az : ax, dM = alongX ? dx : dz, dm = alongX ? dz : dx;
    const cM = alongX ? cx : cz, bM = alongX ? bx : bz, bm = alongX ? bz : bx;
    const n = Math.abs(bM - cM);
    if (n === 0) return false;
    const sM = bM > cM ? 1 : -1;
    const lim = STRAIGHT.off;
    const clamp = (v: number): number => (v > lim ? lim : v < -lim ? -lim : v);
    let x = cx, y = cy, z = cz;
    for (let s = 1; s <= n; s++) {
      const M = cM + sM * s;
      const last = s === n;
      const pM = last ? aM + dM : M + 0.5;
      const pm = last ? am + dm : am + ((pM - aM) / dM) * dm;
      const m = last ? bm : Math.floor(pm);
      const oM = alongX ? x : z, om = alongX ? z : x;
      if (Math.abs(m - om) > 1) return false;
      const tx = alongX ? M : m, tz = alongX ? m : M;
      const offM = clamp(pM - (M + 0.5)), offm = clamp(pm - (m + 0.5));
      let ty = this.lineStep(x, y, z, tx, tz);
      if (ty < 0 && m !== om) {
        // Not across the corner: round it, by the cell the line goes through - or, failing that, by the other.
        // (Where the line crosses from one row into the next: before it leaves the cell it is in, or after.)
        const edge = Math.max(om, m);
        const at = aM + ((edge - am) / dm) * dM;
        const wall = Math.max(oM, M);
        const first = sM > 0 ? at < wall : at > wall;
        for (let turn = 0; turn < 2 && ty < 0; turn++) {
          const minorFirst = turn === 0 ? first : !first;
          // The cell beside: in the next row and this column, or in this row and the next column.
          const sMaj = minorFirst ? oM : M, sMin = minorFirst ? m : om;
          const sx = alongX ? sMaj : sMin, sz = alongX ? sMin : sMaj;
          const y1 = this.lineStep(x, y, z, sx, sz);
          if (y1 < 0) continue;
          const y2 = this.lineStep(sx, y1, sz, tx, tz);
          if (y2 < 0) continue;
          ty = y2;
          if (out && via) {
            // Where the line is nearest the middle of that cell: where it comes in at its edge.
            let vM: number, vm: number;
            if (minorFirst) {
              vM = clamp(at - (oM + 0.5));
              vm = m > om ? -lim : lim;
            } else {
              vM = sM > 0 ? -lim : lim;
              vm = clamp(am + ((wall - aM) / dM) * dm - (om + 0.5));
            }
            out.push(cellKey(sx, y1, sz));
            via.push(alongX ? vM : vm, alongX ? vm : vM);
          }
        }
      }
      if (ty < 0) return false;
      if (out && via) {
        out.push(cellKey(tx, ty, tz));
        via.push(alongX ? offM : offm, alongX ? offm : offM);
      }
      x = tx;
      y = ty;
      z = tz;
    }
    return x === bx && y === by && z === bz;
  }

  /**
   * Out of doors a way is walked straight: from each turn of it to the furthest place on it that can be
   * walked to in a line. The cells of the way are changed for those the lines go through; what is given
   * back is where in each of them the line runs, two numbers a cell, off its middle - or null where the
   * way is under the mountain and stays as it is. It sets out from a point in the cell the mover is in,
   * and ends at a point in the last cell of the way.
   */
  private straighten(m: Mover, path: number[], ax: number, az: number, endX: number, endZ: number, reach: number = STRAIGHT.reach): number[] | null {
    const n = path.length;
    if (n === 0) return null;
    const gen = this.world.gen;
    let any = gen.outdoors(m.x, m.y, m.z);
    for (let i = 0; i < n && !any; i++) any = gen.outdoors(keyX(path[i]), keyY(path[i]), keyZ(path[i]));
    if (!any) return null;
    const nav = this.nav;
    this.fit(m);
    const out: number[] = [], via: number[] = [];
    let cx = m.x, cy = m.y, cz = m.z, i = -1;
    const open = (k: number): boolean => gen.outdoors(keyX(k), keyY(k), keyZ(k));
    while (i < n - 1) {
      let j = i + 1;
      if (gen.outdoors(cx, cy, cz) && open(path[j])) {
        // As far along the way as is out of doors - and not further at once than a line is worth trying.
        let e = j;
        while (e + 1 < n && e - i < reach && open(path[e + 1])) e++;
        const tryTo = (c: number): boolean => this.lineTo(ax, az, cx, cy, cz, path[c], c === n - 1 ? endX : 0, c === n - 1 ? endZ : 0, null, null);
        if (e > j) {
          // Twice as far each time, until it cannot be done; then between the last that could and the first that could not.
          let good = j, bad = -1;
          for (let span = 2; ; span *= 2) {
            const c = Math.min(i + span, e);
            if (tryTo(c)) {
              good = c;
              if (c === e) break;
            } else {
              bad = c;
              break;
            }
          }
          while (bad - good > 1) {
            const mid = (good + bad) >> 1;
            if (tryTo(mid)) good = mid;
            else bad = mid;
          }
          j = good;
        }
      }
      const endHere = j === n - 1;
      if (j === i + 1 || !this.lineTo(ax, az, cx, cy, cz, path[j], endHere ? endX : 0, endHere ? endZ : 0, out, via)) {
        // One step, as the way had it.
        j = i + 1;
        const last = j === n - 1 && open(path[j]);
        out.push(path[j]);
        via.push(last ? endX : 0, last ? endZ : 0);
      }
      i = j;
      const k = path[j];
      cx = keyX(k);
      cy = keyY(k);
      cz = keyZ(k);
      ax = cx + 0.5 + via[via.length - 2];
      az = cz + 0.5 + via[via.length - 1];
    }
    this.unfit();
    path.length = 0;
    for (const k of out) path.push(k);
    return via;
  }

  /** Put a mover in a cell at once - it has fallen there, or been set there. */
  private putAt(m: Mover, x: number, y: number, z: number): void {
    const from = cellKey(m.x, m.y, m.z);
    if (this.occ.get(from) === m) this.occ.delete(from);
    m.x = x;
    m.y = y;
    m.z = z;
    m.ex = m.ez = m.efx = m.efz = 0;
    const to = cellKey(x, y, z);
    if (!this.occ.has(to)) this.occ.set(to, m);
  }

  /** The nearest place to a cell where a mover could stop: somewhere to stand that nobody is in or has laid claim to. */
  private freeNear(x: number, y: number, z: number, m: Mover, r = 4): [number, number, number] | null {
    const nav = this.nav;
    for (let d = 0; d <= r; d++) {
      for (let dz = -d; dz <= d; dz++) {
        for (let dx = -d; dx <= d; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== d) continue;
          for (const dy of [0, 1, -1]) {
            const px = x + dx, py = y + dy, pz = z + dz;
            if (nav.stands(px, py, pz) && !this.taken(px, py, pz, m) && !this.inWay(m, px, py, pz)) return [px, py, pz];
          }
        }
      }
    }
    return null;
  }

  /** Can this one be got to move out of the way? Not while it lies stunned, is in a lift, makes a ladder fast, or keeps a table. */
  private movable(o: Mover): boolean {
    if (o.md > 0 || o === this.kingM) return false;
    if (o.tall) {
      const s = (o as Trader).state;
      // (Nor one that sits by its fire.)
      return s !== 1 && s !== 3 && s !== 4 && s !== 6 && s !== 8 && s !== 11 && s !== 12;
    }
    const d = o as Dwarf;
    if (d.free || d.stun > 0 || d.up > 0 || d.mate >= 0 || d.act === A_RIG || this.calls.has(d.id)) return false;
    return !(d.visitor && this.knocking);
  }

  /** Can a mover take the step from one cell to the next as things are, with nothing to put up first? */
  private canGo(m: Mover, x: number, y: number, z: number, tx: number, ty: number, tz: number): boolean {
    const nav = this.nav;
    this.fit(m);
    const ok = nav.canStep(x, y, z, tx, ty, tz) && nav.rungFor(x, y, z, tx, ty, tz) < 0;
    this.unfit();
    return ok;
  }

  /**
   * Begin a step into a cell. From now on the mover is in that cell, as far as anybody else is concerned,
   * and the one it leaves is free - which is what keeps two from stepping into the same place.
   */
  private beginStep(m: Mover, tx: number, ty: number, tz: number, squeeze: boolean): void {
    const from = cellKey(m.x, m.y, m.z);
    if (this.occ.get(from) === m) {
      this.occ.delete(from);
      // (One it stood in one place with, as the two of a lift do, is there still.)
      if (!m.tall) for (const o of this.dwarfs) if (o !== m && o.x === m.x && o.y === m.y && o.z === m.z) this.occ.set(from, o);
    }
    const vertical = tx === m.x && tz === m.z;
    // Where in the cell it makes for: on a way that runs straight, out of doors, that need not be the
    // middle of it - but it is, where somebody near would be too near.
    let ox = 0, oz = 0;
    if (!squeeze && !vertical && m.noKey === cellKey(tx, ty, tz) && m.noT === this.time) {
      ox = m.nox;
      oz = m.noz;
    }
    m.noKey = -1;
    m.fx = m.x;
    m.fy = m.y;
    m.fz = m.z;
    m.efx = m.ex;
    m.efz = m.ez;
    m.ex = ox;
    m.ez = oz;
    m.x = tx;
    m.y = ty;
    m.z = tz;
    this.occ.set(cellKey(tx, ty, tz), m);
    m.mt = 0;
    m.side = squeeze ? 1 : 0;
    m.stepT = this.time;
    m.bumpAt = -1;
    m.bumpN = 0;
    m.barT = -1;
    // How far it is: between the middles of two cells, one or across a corner - and off them, as far as it is.
    const off = ox !== 0 || oz !== 0 || m.efx !== 0 || m.efz !== 0;
    const gx = tx + ox - m.fx - m.efx, gz = tz + oz - m.fz - m.efz;
    const flat = off ? Math.max(0.12, Math.hypot(gx, gz)) : tx !== m.fx && tz !== m.fz ? 1.414 : 1;
    // (A step up or down that is a short one across takes less time than a whole one.)
    const rise = off ? Math.max(0.5, Math.min(1.2, flat)) : 1;
    if (m.tall) {
      // With a barrow to see over: evenly down a flight of stairs, and slowly over a block.
      const t = m as Trader;
      t.ramp = false;
      if (ty !== m.fy) {
        const block = this.world.get(ty > m.fy ? tx : m.fx, Math.max(ty, m.fy) - 1, ty > m.fy ? tz : m.fz);
        t.ramp = isStairs(block);
      }
      m.md = (ty === m.fy ? flat : (t.ramp ? MARKET.onStairs : MARKET.onStep) * rise) / (t.raid || t.bare ? RAID.walk : MARKET.walk);
    } else {
      const d = m as Dwarf;
      // One who runs to shut the gate runs, whatever it carries.
      const run = d.task && d.task.kind === 'gate' && d.task.stage === 1;
      if (vertical) {
        d.md = DWARF.rung * Math.abs(ty - m.fy);
        d.act = A_CLIMB;
      } else if (ty !== m.fy) {
        const block = this.world.get(ty > m.fy ? tx : m.fx, Math.max(ty, m.fy) - 1, ty > m.fy ? tz : m.fz);
        d.md = ((isStairs(block) ? DWARF.stairs : DWARF.step) * rise) / (run ? GATE.run : 1);
        d.act = A_WALK;
      } else {
        d.md = flat / (run ? DWARF.walk * GATE.run : d.load > 0 ? DWARF.loaded : DWARF.walk);
        d.act = A_WALK;
      }
    }
    if (squeeze) m.md *= DWARF.squeeze;
    if (!vertical) m.face = off && flat > 0.2 ? Math.atan2(gx, gz) : Math.atan2(tx - m.fx, tz - m.fz);
  }

  /** Two on the deck of a lift change places, the one to get off it and the other to ride on: each takes up its own way from there. */
  private passOn(a: Dwarf, b: Mover): boolean {
    const s = this.hoistOf(a.x, a.y, a.z);
    if (!s || this.hoistOf(b.x, b.y, b.z) !== s || a.y !== b.y || a.md > 0 || b.md > 0 || !this.movable(b) || this.shares(a) || this.shares(b)) return false;
    const ax = a.x, az = a.z, bx = b.x, bz = b.z, y = a.y;
    const ka = cellKey(ax, y, az), kb = cellKey(bx, y, bz);
    // (The one that stays goes up or down from its new place, and comes across again at the end.)
    const way: number[] = [];
    let i = b.pi, yy = y;
    while (i < b.path.length && keyX(b.path[i]) === bx && keyZ(b.path[i]) === bz) way.push(cellKey(ax, (yy = keyY(b.path[i++])), az));
    if (i < b.path.length && b.path[i] !== cellKey(ax, yy, az)) way.push(cellKey(bx, yy, bz));
    else if (i < b.path.length) i++;
    for (; i < b.path.length; i++) way.push(b.path[i]);
    a.pi++;
    b.path = way;
    b.pi = 0;
    b.via = null;
    b.viaOf = null;
    b.bumpAt = -1;
    this.beginStep(a, bx, y, bz, true);
    this.beginStep(b, ax, y, az, true);
    this.occ.set(kb, a);
    this.occ.set(ka, b);
    return true;
  }

  /**
   * Two change places, squeezing past each other: each steps into the cell the other is in, keeping to
   * its own right. On a ladder, where they are a rung apart, they pass on it. False if they cannot.
   */
  private exchange(a: Mover, b: Mover): boolean {
    if (a.md > 0 || !this.movable(b)) return false;
    if (this.shares(a) || this.shares(b)) return false;
    // (Each from the middle of its cell: one left standing off it moves there first.)
    if (a.ex !== 0 || a.ez !== 0 || b.ex !== 0 || b.ez !== 0) return false;
    // Not with the same one again, straight away: once is passing, twice is dancing.
    if ((a.swapId === b.id && this.time - a.swapT < DWARF.again) || (b.swapId === a.id && this.time - b.swapT < DWARF.again)) return false;
    const ax = a.x, ay = a.y, az = a.z, bx = b.x, by = b.y, bz = b.z;
    const ka = cellKey(ax, ay, az), kb = cellKey(bx, by, bz);
    let mid = -1;
    if (ax === bx && az === bz) {
      if (Math.abs(ay - by) !== 2 || a.tall || b.tall) return false;
      mid = cellKey(ax, (ay + by) >> 1, az);
    } else {
      if (!this.canGo(a, ax, ay, az, bx, by, bz) || !this.canGo(b, bx, by, bz, ax, ay, az)) return false;
      // Across a corner, each keeps to its right into the corner beside it: not where somebody stands, or is only just leaving.
      if (ax !== bx && az !== bz) {
        if (this.occ.has(cellKey(ax, ay, bz)) || this.occ.has(cellKey(bx, ay, az)) || this.occ.has(cellKey(ax, by, bz)) || this.occ.has(cellKey(bx, by, az))) return false;
        if (this.stillIn(ax, bz, ay, by) || this.stillIn(bx, az, ay, by)) return false;
      } else {
        // Beside two others who are squeezing past each other, the four of them would rub shoulders: these two wait.
        const px = az !== bz ? 1 : 0, pz = ax !== bx ? 1 : 0;
        for (let s = -1; s <= 1; s += 2) {
          const e1 = this.occ.get(cellKey(ax + px * s, ay, az + pz * s)), e2 = this.occ.get(cellKey(bx + px * s, by, bz + pz * s));
          if ((e1 && e1.side === 1 && e1.md > 0) || (e2 && e2.side === 1 && e2.md > 0)) return false;
        }
      }
    }
    // What the one pushed aside was in the middle of, it takes up again when it is back.
    if (!b.tall) {
      const d = b as Dwarf;
      if (d.work > 0 && d.shoved < 0) d.shoved = d.act;
    }
    a.swapId = b.id;
    b.swapId = a.id;
    a.swapT = b.swapT = this.time;
    this.beginStep(a, bx, by, bz, true);
    this.beginStep(b, ax, ay, az, true);
    // Each is in the other's cell now: the map of who is where has to say so.
    this.occ.set(kb, a);
    this.occ.set(ka, b);
    this.rejoin(a, ka, mid);
    this.rejoin(b, kb, mid);
    return true;
  }

  /**
   * After changing places: take up its way again from where it now is. One that has been put off its way
   * finds a new one to where it was going - never back to where it was first, which is where the other
   * now is, and would only set the two changing places again. One that stood still stays where it has
   * been put, unless it was at work: then back it goes to its place, when the other has gone on.
   */
  private rejoin(m: Mover, from: number, mid: number): void {
    const now = cellKey(m.x, m.y, m.z), path = m.path, pi = m.pi;
    if (pi < path.length && path[pi] === now) {
      m.pi = pi + 1;
      return;
    }
    if (pi + 1 < path.length && path[pi + 1] === now) {
      m.pi = pi + 2;
      return;
    }
    if (pi < path.length) {
      // (Whatever has been looked for in this step of time already: this is one short look, and there is no doing without it.)
      const end = path[path.length - 1];
      const nav = this.nav;
      this.fit(m);
      const f = now === end ? null : nav.pathTo(m.x, m.y, m.z, keyX(end), keyY(end), keyZ(end), false, 4000);
      this.unfit();
      this.searchNodes += nav.lastNodes;
      m.path = f ? f.path : [];
      m.pi = 0;
      // No way from here: it thinks again when it has stepped.
      if (!f && now !== end) m.astray = true;
      return;
    }
    const d = m.tall ? null : (m as Dwarf);
    if (d && (d.shoved >= 0 || d.task)) {
      m.path = mid >= 0 ? [mid, from] : [from];
      m.pi = 0;
    } else {
      m.path = [];
      m.pi = 0;
      this.claimPlace(m, now);
    }
  }

  /**
   * A way round whoever bars the way, to where the mover is going: one that does not lead through any
   * cell of theirs, and is no more than `most` cells longer than the way it had.
   */
  private wayRound(m: Mover, o: Mover, most = Infinity): number[] | null {
    if (this.searchNodes >= SEARCH_BUDGET) return null;
    // One way round at a time: turning off again at once, round whoever is in the way of that, is how two
    // come to walk to and fro between two ways that are both barred.
    if (!m.tall && this.time - m.roundT < DWARF.roundEvery) return null;
    const end = m.path[m.path.length - 1];
    const nav = this.nav;
    this.fit(m);
    // Whoever stands there counts as standing still, whatever they are about - and all of them: one behind a barrow is three cells long.
    const cells = this.cellsOf(o, this.cellsB);
    const added: number[] = [];
    for (const c of cells) {
      if (nav.busy.has(c)) continue;
      nav.busy.add(c);
      added.push(c);
    }
    // Back onto the way it had a little beyond them, if that can be done: the rest of the way is as it was.
    const path = m.path;
    let hit = -1;
    for (let i = m.pi; i < path.length && i < m.pi + 12; i++) if (cells.includes(path[i])) hit = i;
    const join = hit + (m.tall || o.tall ? 3 : 2);
    let out: number[] | null = null;
    if (hit >= 0 && join < path.length - 1) {
      const k = path[join];
      const f = nav.pathTo(m.x, m.y, m.z, keyX(k), keyY(k), keyZ(k), false, 500);
      this.searchNodes += nav.lastNodes;
      if (f && f.path.length > 0 && f.path.length <= join - m.pi + 1 + Math.min(most, 8) && !cells.some((c) => f.path.includes(c))) out = f.path.concat(path.slice(join + 1));
    }
    if (!out) {
      const f = nav.pathTo(m.x, m.y, m.z, keyX(end), keyY(end), keyZ(end), false, 1500);
      this.searchNodes += nav.lastNodes;
      if (f && f.path.length > 0 && f.path.length <= path.length - m.pi + most && !cells.some((c) => f.path.includes(c))) out = f.path;
    }
    for (const c of added) nav.busy.delete(c);
    this.unfit();
    // A way that begins by running into somebody else who stands there is no way round. (The tall folk are let by.)
    if (out && !m.tall) {
      for (let i = 0; i < out.length && i < 4; i++) {
        const e = this.occ.get(out[i]) ?? this.occ.get(out[i] + 65536) ?? this.occ.get(out[i] - 65536);
        if (e && e !== m && e.md <= 0 && !this.paired(e, m)) return null;
      }
    }
    return out;
  }

  /** Is this one of a band that beats on a door within - or stands still behind its fellows, who are in its way? */
  private pressed(o: Mover): boolean {
    if (!o.tall || !(o as Trader).raid || o.md > 0) return false;
    const t = o as Trader;
    if (t.dead > 0) return false;
    if (t.job === 5) return true;
    if (t.state !== 7 || o.pi >= o.path.length) return false;
    const e = this.inWay(o, keyX(o.path[o.pi]), keyY(o.path[o.pi]), keyZ(o.path[o.pi]));
    return !!e && e.tall && !!(e as Trader).raid;
  }

  /**
   * One who leans aside as it slips past another cuts no corner that somebody stands at, and nobody cuts
   * one that somebody leans out into. Kept from a step by that, it goes by the other side of the corner
   * where that is free: two steps for the one. (Or two who stand in one place as they slip past each
   * other, and two more who do beside them - each pair wanting round the corner the other stands at -
   * would be there for good.)
   */
  private roundCorner(m: Mover, o: Mover, key: number): boolean {
    if (m.md > 0 || m.pi >= m.path.length || m.path[m.pi] !== key) return false;
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if (tx === m.x || tz === m.z || ty !== m.y) return false;
    const ka = cellKey(tx, ty, m.z), kb = cellKey(m.x, ty, tz);
    const at = cellKey(o.x, o.y, o.z);
    const free = at === kb ? ka : at === ka ? kb : -1;
    if (free < 0 || this.occ.has(free)) return false;
    const fx = keyX(free), fz = keyZ(free);
    if (!this.nav.stands(fx, ty, fz) || this.barred(m, fx, ty, fz)) return false;
    this.turnOff(m, [free, ...m.path.slice(m.pi)]);
    return true;
  }

  /** Take another way to where it was going. */
  private turnOff(m: Mover, round: number[]): void {
    m.path = round;
    m.pi = 0;
    m.bumpAt = -1;
    m.roundT = this.time;
    this.traffic.round++;
    if (m.tall) this.reserve(m as Trader);
  }

  /**
   * Where there is no way round one who cannot change places - one of the tall folk behind a barrow, or
   * the king - a mover slips past: each keeps to its own side of the way, and neither is in the other's
   * way until they are clear of each other. False if there is nowhere beyond to come out at.
   */
  private slipPast(m: Mover, o: Mover): boolean {
    if (m.md > 0 || m.pi >= m.path.length) return false;
    // One of a band that is at a door, or stands in the press behind those who are, is not slipped past by
    // the hold's folk: there is no squeezing through that. It is gone round, or waited for.
    if (!m.tall && this.pressed(o)) return false;
    // (From the middle of the way: one left standing off it moves there first.)
    if (m.ex !== 0 || m.ez !== 0 || o.ex !== 0 || o.ez !== 0) return false;
    // Two of the tall folk take up the way between them: neither begins on it while it is still coming back
    // to the middle of its way from slipping past the last one, who is not far off yet.
    if (m.tall && o.tall && (Math.abs(m.lx) + Math.abs(m.lz) > 0.03 || Math.abs(o.lx) + Math.abs(o.lz) > 0.03)) return false;
    const key = m.path[m.pi];
    const dx = keyX(key) - m.x, dz = keyZ(key) - m.z;
    if (dx === 0 && dz === 0) return false;
    // One who is going the same way - about to step where this one's way goes too - is not slipped past:
    // the two would go on side by side, in each other, and never be clear. It is followed.
    if (o !== this.kingM && o.pi < o.path.length) {
      const next = o.path[o.pi];
      for (let i = m.pi; i < m.path.length && i < m.pi + 4; i++) if (m.path[i] === next) return false;
      // (Nor one who goes the same way along a line of its own beside this one's, as they do out of doors.)
      if ((keyX(next) - o.x) * dx + (keyZ(next) - o.z) * dz > 0) return false;
    }
    // Somewhere to come out at: the first cell of its way that the other is not in has to be free.
    const theirs = this.cellsOf(o, this.cellsB);
    let out = -1;
    for (let i = m.pi; i < m.path.length; i++) {
      if (theirs.includes(m.path[i])) continue;
      out = m.path[i];
      break;
    }
    if (out < 0) return false;
    const beyond = this.inWay(m, keyX(out), keyY(out), keyZ(out));
    if (beyond && beyond !== o) return false;
    const l = Math.hypot(dx, dz);
    let rx = -dz / l, rz = dx / l;
    const king = o === this.kingM;
    // Each keeps to its own right - unless the way of one of them goes by the other on the other side: then
    // each keeps to the side it goes by on, or they would lean into each other as they pass.
    const by = (a: Mover, b: Mover): number => {
      for (let i = a.pi; i < a.path.length && i < a.pi + 6; i++) {
        const cx = keyX(a.path[i]) - b.x, cz = keyZ(a.path[i]) - b.z;
        if (Math.abs(cx) > 1 || Math.abs(cz) > 1 || (cx === 0 && cz === 0)) continue;
        const s = cx * rx + cz * rz;
        if (Math.abs(s) > 0.1) return Math.sign(s);
      }
      return 0;
    };
    // (The one who slips past goes by on the side it leans to; the other, on the side that one leans away from.)
    if (by(m, o) < 0 || (by(m, o) === 0 && by(o, m) > 0)) {
      rx = -rx;
      rz = -rz;
    }
    if (king) {
      // Past the king on the side he is not on.
      const k = this.king;
      if ((k.x - (o.x + 0.5)) * rx + (k.z - (o.z + 0.5)) * rz > 0.02) {
        rx = -rx;
        rz = -rz;
      }
    }
    const a = king ? DWARF.pastKing : DWARF.aside;
    if (!king) {
      // One of them leans aside already, for somebody else it is slipping past - in a line of them, where the
      // one who comes the other way meets each in turn. It keeps to that side: changed, it would lean into
      // the one it is not clear of yet. The other takes the side it has left.
      const mHas = m.pass !== -1 && m.pass !== o.id && (m.sx !== 0 || m.sz !== 0);
      const oHas = o.pass !== -1 && o.pass !== m.id && (o.sx !== 0 || o.sz !== 0);
      if (mHas || oHas) {
        const mc = mHas ? (m.sx * rx + m.sz * rz) / Math.hypot(m.sx, m.sz) : 0;
        const oc = oHas ? (o.sx * rx + o.sz * rz) / Math.hypot(o.sx, o.sz) : 0;
        // (Not where that lean is along this way and not across it, nor where both lean to the one side: then it waits.)
        if ((mHas && Math.abs(mc) < 0.5) || (oHas && Math.abs(oc) < 0.5) || (mHas && oHas && mc * oc > 0)) return false;
        const s = mHas ? Math.sign(mc) : -Math.sign(oc);
        m.pass = o.id;
        o.pass = m.id;
        if (!mHas) {
          m.sx = rx * a * s;
          m.sz = rz * a * s;
        }
        if (!oHas) {
          o.sx = -rx * a * s;
          o.sz = -rz * a * s;
        }
        return true;
      }
    }
    m.pass = o.id;
    m.sx = rx * a;
    m.sz = rz * a;
    if (!king) {
      o.pass = m.id;
      o.sx = -rx * a;
      o.sz = -rz * a;
    } else if (!m.tall && this.kingIn && this.time - this.lastPardon > 4) {
      // A word, as it goes by.
      const d = m as Dwarf;
      this.lastPardon = this.time;
      d.say = PARDON[this.rng.int(PARDON.length)];
      d.sayT = 3;
      this.events.push({ type: 'hail', id: d.id, name: d.name, text: d.say });
    }
    return true;
  }

  /** It cannot get where it was going: it thinks again. */
  private giveUp(m: Mover): void {
    m.bumpAt = -1;
    if (m.tall) {
      const t = m as Trader;
      if (t.den !== undefined) this.go(t, [], false);
      else if (!t.raid) this.reroute(t);
      else if (t.state === 7) {
        // Kept from its way in by its fellows, who are at a door that is shut in it: it waits behind them until the door gives.
        if (this.traders.some((o) => o !== t && o.raid && o.camp === t.camp && o.job === 5 && o.door >= 0 && o.dead <= 0 && Math.abs(o.x - t.x) + Math.abs(o.z - t.z) <= 8 && Math.abs(o.y - t.y) <= 2)) {
          m.barT = this.time;
          return;
        }
        if (t.gob ? !this.gobIn(t) : !this.raidIn(t)) this.raidOut(t);
      } else if (t.state === 9) this.raidOut(t);
      else if (t.state === 5) {
        // Before the gate, as near as it can get.
        this.atGate(t);
      } else if (t.state === 8 || t.state === 6) {
        // No getting at that one, or at that place by the gate: it thinks again where it stands.
        t.job = t.state === 8 ? 0 : 6;
        t.aim = -1;
        this.go(t, []);
      }
      return;
    }
    const d = m as Dwarf;
    const t = d.task;
    if (t && t.kind === 'visit') {
      // Somewhere else before the gate will do to knock from - or where it stands.
      const at = this.beforeGate(d);
      const f = at ? this.nav.pathTo(d.x, d.y, d.z, at[0], at[1], at[2], false, 4000) : null;
      this.go(d, f ? f.path : []);
      return;
    }
    if (t && t.kind === 'leave') {
      this.go(d, []);
      return;
    }
    this.dropTask(d);
    d.wait = 0.3 + this.rng.next() * 0.5;
  }

  /**
   * The ring that begins with these two, if there is one: each of them standing, going somewhere, and
   * kept from it by the next - and the last by the first. Null where the line leads off to somebody who
   * is not waiting, or comes round on itself further along: then it is a line, and is waited in.
   */
  private ringOf(m: Mover, o: Mover): Mover[] | null {
    // (Goblins make rings among themselves like anybody, where some go in as others come out. The rest of the tall folk go by other ways.)
    const big = (e: Mover): boolean => (this.ropeHand(m) ? !this.ropeHand(e) : e.tall);
    if (big(m) || m.md > 0 || m.pi >= m.path.length) return null;
    const ring: Mover[] = [m];
    let e = o;
    for (;;) {
      if (ring.length > 5 || big(e) || e === this.kingM || e.md > 0 || e.pi >= e.path.length) return null;
      ring.push(e);
      const k = e.path[e.pi];
      const next = this.inWay(e, keyX(k), keyY(k), keyZ(k));
      if (!next || next === e) return null;
      if (next === m) return ring;
      if (ring.includes(next)) return null;
      e = next;
    }
  }

  /**
   * A ring of them - four at a crossing, or two at the foot of a ladder, where one wants off as the
   * other wants on - turns as one: all step at once. False if they would not be clear of each other as
   * they stepped.
   */
  private turnRing(ring: Mover[]): boolean {
    const n = ring.length;
    // Two who want each other's places are two who change places: that is done by squeezing past, not here.
    if (n === 2 && ring[0].path[ring[0].pi] === cellKey(ring[1].x, ring[1].y, ring[1].z) && ring[1].path[ring[1].pi] === cellKey(ring[0].x, ring[0].y, ring[0].z)) return false;
    // Each can take its step as things are, into a place that nobody outside the ring is in the way of -
    // and when all have stepped, no two of them are in each other.
    for (let i = 0; i < n; i++) {
      const a = ring[i];
      if (a.pass !== -1 || !this.movable(a) || a.ex !== 0 || a.ez !== 0 || this.shares(a)) return false;
      const t = (a as Dwarf).task;
      if (t && t.kind === 'lift') return false;
      const k = a.path[a.pi];
      const tx = keyX(k), ty = keyY(k), tz = keyZ(k);
      if (!this.canGo(a, a.x, a.y, a.z, tx, ty, tz)) return false;
      // Three or four turn about a square, on the level, each straight into the next one's place: across
      // a corner, or one of them slower than the rest on a step, they would brush each other.
      if (n > 2 && (Math.abs(tx - a.x) + Math.abs(tz - a.z) !== 1 || ty !== a.y || ((a as Dwarf).load > 0) !== ((ring[0] as Dwarf).load > 0))) return false;
      for (let j = 0; j < 3; j++) {
        const b = this.occ.get(j === 0 ? k : j === 1 ? k + 65536 : k - 65536);
        if (b && !ring.includes(b)) return false;
      }
      for (let j = i + 1; j < n; j++) {
        const kb = ring[j].path[ring[j].pi];
        if (kb === k || kb === k + 65536 || kb === k - 65536) return false;
      }
      // (Two keep each to its right as they turn: not beside others who are squeezing past each other - nor,
      // across a corner, into the cell beside it where somebody stands, or is only just leaving.)
      if (n === 2) {
        if (tx !== a.x && tz !== a.z) {
          for (let dy = -1; dy <= 1; dy++) {
            const c1 = this.occ.get(cellKey(a.x, a.y + dy, tz)), c2 = this.occ.get(cellKey(tx, a.y + dy, a.z));
            if ((c1 && !ring.includes(c1)) || (c2 && !ring.includes(c2))) return false;
          }
          if (this.stillIn(a.x, tz, a.y, ty) || this.stillIn(tx, a.z, a.y, ty)) return false;
        }
        for (let s = 0; s < AROUND.length; s += 2) {
          for (let dy = -1; dy <= 1; dy++) {
            const b = this.occ.get(cellKey(a.x + AROUND[s], a.y + dy, a.z + AROUND[s + 1]));
            if (b && !ring.includes(b) && b.side === 1 && b.md > 0) return false;
          }
        }
      }
    }
    for (const a of ring) {
      const k = a.path[a.pi];
      a.pi++;
      this.beginStep(a, keyX(k), keyY(k), keyZ(k), n === 2);
    }
    for (const a of ring) this.occ.set(cellKey(a.x, a.y, a.z), a);
    this.traffic.ring++;
    return true;
  }

  /**
   * A ring that cannot turn, or two face to face who cannot change places - across a corner with
   * somebody in each of the cells beside it. Waiting will not undo it: every one of them waits for
   * another. So this one gives way: it goes another way if there is any, however long, and else steps
   * out of the ring into whatever place is free beside it, and thinks again from there.
   */
  private giveWay(m: Mover, o: Mover): boolean {
    if (m.tall || m === this.kingM || m.md > 0 || !this.movable(m)) return false;
    const d = m as Dwarf;
    const t = d.task;
    if (t && t.kind === 'lift') return false;
    const round = this.wayRound(m, o);
    if (round) {
      this.turnOff(m, round);
      this.traffic.yielded++;
      return true;
    }
    if (!this.stepAside(d, true, o)) return false;
    this.traffic.yielded++;
    return true;
  }

  /**
   * Two on a ladder, a rung apart, who both want off it at the rung between them: neither can step
   * there while the other is so near. One of them backs off a rung - the upper, if it can - lets the
   * other off, and comes back. Says whether one did.
   */
  private backOff(m: Mover, o: Mover): boolean {
    const upper = m.y > o.y ? m : o, lower = upper === m ? o : m;
    for (const e of [upper, lower]) {
      if (e.md > 0 || !this.movable(e)) continue;
      const ty = e.y + (e === upper ? 1 : -1);
      if (!this.canGo(e, e.x, e.y, e.z, e.x, ty, e.z) || this.inWay(e, e.x, ty, e.z)) continue;
      e.path = [cellKey(e.x, ty, e.z), cellKey(e.x, e.y, e.z)].concat(e.path.slice(e.pi));
      e.pi = 0;
      e.bumpAt = -1;
      this.traffic.yielded++;
      return true;
    }
    return false;
  }

  /**
   * Its way is barred by another. One that is on the move is waited for. One coming the other way is
   * passed, the two changing places - or gone round, where there is room. One that is going somewhere
   * and is itself kept waiting is waited behind: nobody pushes into a line, which only sets the two of
   * them changing places to and fro; and a line is waited in for as long as it moves. One that stands
   * still is gone round if there is a way round; if it has nothing to do it steps aside; and otherwise
   * the two change places, and the one who stood goes back to where it stood.
   */
  private bump(m: Mover, o: Mover, key: number): void {
    const now = this.time;
    // (Back by its fire, with one who sits there already in its way: it sits down where it has got to.)
    if (m.tall && o.tall && (m as Trader).state === 9 && (o as Trader).state === 12 && (o as Trader).camp === (m as Trader).camp && this.backAtCamp(m as Trader)) {
      this.go(m as Trader, [], false);
      return;
    }
    if (m.bumpAt !== key) {
      m.bumpAt = key;
      m.bumpT = now;
    }
    // How long it has been kept from taking a step at all - whichever way it tried to go.
    if (m.barT < 0) m.barT = now;
    if (!m.tall) (m as Dwarf).act = A_IDLE;
    if (o.md > 0) return;
    const waited = now - m.bumpT;
    if (waited > 0.8 && this.roundCorner(m, o, key)) return;
    const mine = cellKey(m.x, m.y, m.z), theirs = cellKey(o.x, o.y, o.z);
    const direct = theirs === key;
    const going = o.pi < o.path.length;
    // (One of the block, out of doors, is as the king is: it keeps its place, and is gone round.)
    const king = o === this.kingM || (!o.tall && (o as Dwarf).free);
    // One behind a barrow is three cells long, and the king is the king: there is no changing places with either.
    // (Two goblins wheel nothing, and are of one band: they change places like anybody - at the foot of a
    // rope, or in a doorway, where one is going in as the other comes out with its sack.)
    const long = (m.tall || o.tall || king) && !(this.ropeHand(m) && this.ropeHand(o));
    // How long it stands before it thinks again: not all of a line at the same moment.
    const patience = DWARF.patience + (m.id % 5);
    if (!long && going && this.hoists.length > 0 && this.waitsLift(o) && this.boardsIn(m, 4) < 0) {
      // One who stands and waits for a lift is no line to wait in, for one who is not going by it: that one goes round, or past.
      const round = (m.bumpN & 4) === 0 ? this.wayRound(m, o, DWARF.roundStill) : null;
      m.bumpN |= 4;
      if (round) {
        this.turnOff(m, round);
        return;
      }
      if (this.exchange(m, o)) {
        this.traffic.swap++;
        return;
      }
    }
    if (!long && going) {
      const next = o.path[o.pi];
      // (On a ladder the two are a rung apart when they meet, and each wants the rung between them.)
      const rungs = !direct && o.x === m.x && o.z === m.z && Math.abs(o.y - m.y) === 2 && next === key;
      const past = rungs && ((m.pi + 1 < m.path.length && m.path[m.pi + 1] === theirs) || (o.pi + 1 < o.path.length && o.path[o.pi + 1] === mine));
      if ((direct && next === mine) || past) {
        // Face to face, each wanting the other's place. Where there is room one of them goes round; where
        // there is none, they pass at once.
        if ((m.bumpN & 1) === 0) {
          m.bumpN |= 1;
          const round = this.wayRound(m, o, DWARF.round);
          if (round) {
            this.turnOff(m, round);
            return;
          }
        }
        if (this.exchange(m, o)) {
          this.traffic.swap++;
          return;
        }
        // No changing places as things are - hemmed in at a corner. A moment, in case that clears; then this one gives way.
        if (waited > 1 + (m.id % 3) * 0.5 && this.giveWay(m, o)) return;
      } else if (rungs) {
        // Both want off the ladder at the rung between them: one backs off to let the other.
        if (this.backOff(m, o)) return;
      } else {
        const ring = this.ringOf(m, o);
        if (ring) {
          // Each of them waits for the next, and the last for this one. They turn as one, where they can;
          // or this one changes places with the next; or it gives way.
          if (this.turnRing(ring)) return;
          if (this.exchange(m, o)) {
            this.traffic.swap++;
            return;
          }
          if (waited > 0.6 + (m.id % 3) * 0.4 && this.giveWay(m, o)) return;
        }
      }
      // It stands in a line, behind one who is waiting too - or is about to step. It waits its turn.
      if (o.stepT > m.barT) m.barT = o.stepT;
      if (now - m.barT > patience) {
        this.traffic.gaveUp++;
        this.giveUp(m);
      }
      return;
    }
    if (waited < (going ? 0.4 : DWARF.yield)) return;
    const last = m.path[m.path.length - 1];
    const idle = !king && !going && !o.tall && !(o as Dwarf).task && this.movable(o);
    if (key === last && direct) {
      // Somebody stands where it was going to stop. One with nothing to do makes room; else it thinks again.
      if (idle && this.stepAside(o as Dwarf, true, m)) return;
      if (waited > 2) {
        this.traffic.gaveUp++;
        this.giveUp(m);
      }
      return;
    }
    // One with nothing to do gets out of the way of a barrow - and so does one at work, for one of the
    // valley folk: it steps off, lets the barrow by, and goes back to what it was at.
    if (m.tall && idle && this.stepAside(o as Dwarf, false, m)) return;
    if (m.tall && !(m as Trader).raid && !king && !going && !o.tall && this.movable(o) && !(o as Dwarf).visitor) {
      const d = o as Dwarf;
      if (this.stepAside(d, false, m, true) || this.stepAside(d, true, m)) {
        d.wait = Math.max(d.wait, 1.2);
        this.traffic.yielded++;
        return;
      }
    }
    // One way round is tried. If that is barred too, there is no going back and forth between the two.
    if ((m.bumpN & 2) === 0) {
      m.bumpN |= 2;
      const round = this.wayRound(m, o, long ? Infinity : DWARF.roundStill);
      if (round) {
        this.turnOff(m, round);
        return;
      }
    }
    if (long) {
      // The king is given a moment to step aside of his own accord.
      if (king && this.kingIn && waited < DWARF.pardon) return;
      // A dwarf who is about to take a step is given a moment to take it: there is no slipping past one
      // who sets off just as it is passed.
      if (m.tall && going && !o.tall && !king && waited < 1.2) return;
      if (this.slipPast(m, o)) return;
      // Hemmed in by one with nothing to do: that one makes room.
      if (idle && this.stepAside(o as Dwarf, true, m)) return;
      if (now - m.barT > 4) this.giveUp(m);
      return;
    }
    // No way round. One with nothing to do steps out of the way - off the way, if there is anywhere off
    // it to step to. Otherwise the two change places, and one who was at work goes back to it.
    if (idle && this.stepAside(o as Dwarf, false, m)) return;
    if (this.exchange(m, o)) {
      this.traffic.swap++;
      return;
    }
    if (idle && this.stepAside(o as Dwarf, true, m)) return;
    if (now - m.barT > patience) {
      this.traffic.gaveUp++;
      this.giveUp(m);
    }
  }

  /** What a dwarf lays claim to when it works at a cell: the cell, or the whole of what stands there. */
  private claimKey(cell: number): number {
    return this.structAt.get(cell)?.key ?? cell;
  }

  /** May this dwarf dig this cell at all, wherever it stands? */
  private digOk(x: number, y: number, z: number, d: Dwarf): boolean {
    const w = this.world;
    if (!w.dig.has(x, y, z)) return false;
    const id = w.get(x, y, z);
    if (!removable(id)) return false;
    const key = cellKey(x, y, z);
    const c = this.claims.get(key);
    if (c !== undefined && c !== d.id) {
      this.sawBusy = true;
      return false;
    }
    if (isVoid(id)) return true;
    // What something stands on is left alone.
    if (this.structAt.has(key + 65536)) return false;
    // A layer at a time: what lies further in waits its turn. (What has come down, and what the dwarfs marked of themselves, has none.)
    if (LAYER.on && this.biddings.length > 0 && !this.rubbleOnly && !this.fallenMarks.has(key) && !this.seamMarks.has(key)) {
      const o = this.bidOf(key, false);
      if (o && !this.layerOk(o, key, y)) return false;
    }
    // What the dwarfs marked of themselves is dug only while that brings nothing down.
    if (this.seamMarks.size > 0 && this.seamMarks.has(key)) {
      let safe = this.seamMemo.get(key);
      if (safe === undefined) {
        safe = this.seamSafe(x, y, z);
        this.seamMemo.set(key, safe);
        if (!safe) this.seamDrop.push(key);
      }
      if (!safe) return false;
    }
    // Some side of it has to be open to get a pick at.
    let open = false;
    for (let i = 0; i < 18; i += 3) {
      if (PASS[w.get(x + NB[i], y + NB[i + 1], z + NB[i + 2])]) {
        open = true;
        break;
      }
    }
    if (!open) return false;
    const on = this.someoneOn(x, y, z, d);
    if (on) {
      // One who is at work there will move on; one who stands idle may stand there all day.
      if (on.task) this.sawBusy = true;
      return false;
    }
    return true;
  }

  /**
   * Are there ladders to be had at all: on somebody's back, standing where the dwarfs rigged them - or in the
   * stores, and nobody has gone for them lately and found no way there?
   */
  private rungsAbout(): boolean {
    if (this.rungsAt !== this.time) {
      this.rungsAt = this.time;
      this.rungsAre = this.rigged.size > 0 || this.dwarfs.some((d) => d.pack[R_LADDER] > 0) ||
        (this.avail(R_LADDER) > 0 && this.dwarfs.every((d) => this.time - d.ladderFail > 300));
    }
    return this.rungsAre;
  }
  private rungsAt = -1;
  private rungsAre = false;

  /**
   * Is this cell wanted to stand on? It is, while marked rock stands three or more levels above it, in
   * its own column or the eight round it: whoever digs that will need something under their feet. So a
   * dig begins with its top layer, and the blocks the dwarfs climbed by are the last to go.
   */
  private held(x: number, y: number, z: number): boolean {
    const key = cellKey(x, y, z);
    // (Where the king's bidding is taken a layer at a time, that order is the rule: the rock over a layer's
    // foot is of the layers behind it, and is got at from ladders when their turn comes. Only where the
    // order has been let go is rock kept to climb by, as of old: for the sake of all that is marked, where
    // there are no ladders to be had - and else of the layers only that may be dug as things are.)
    let order: Bidding | null = null;
    if (LAYER.on && this.biddings.length > 0) {
      const o = this.bidOf(key, false);
      if (o && o.shells && o.depth!.has(key)) {
        if (o.slack === 0) return false;
        if (this.rungsAbout()) order = o;
      }
    }
    const known = this.heldMemo.get(key);
    if (known !== undefined) return known;
    const w = this.world, dig = w.dig;
    const top = Math.min(WY - 2, y + 2 + HOLD_HIGH);
    let is = false;
    if (dig.near(x - 1, y + 3, z - 1, x + 1, top, z + 1)) {
      scan: for (let yy = y + 3; yy <= top; yy++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dig.has(x + dx, yy, z + dz) && SOLID[w.get(x + dx, yy, z + dz)]) {
              if (order && (order.depth!.get(cellKey(x + dx, yy, z + dz)) ?? 0) > order.at + order.slack - 1) continue;
              is = true;
              break scan;
            }
          }
        }
      }
    }
    this.heldMemo.set(key, is);
    return is;
  }

  /**
   * Would marked rock that lies on this cell come down, if the cell were dug from under it? Then it is to
   * be dug first: a block left hanging in the air falls on whoever is below.
   */
  private wouldDrop(x: number, y: number, z: number): boolean {
    const w = this.world;
    if (!w.dig.has(x, y + 1, z) || !SOLID[w.get(x, y + 1, z)]) return false;
    // What nobody can get a pick at is not waited for: it comes down, and is cleared where it lands.
    if (!this.pickable(x, y + 1, z)) return false;
    // Rock beside it that stands on something will hold it.
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dz) && SOLID[w.get(x + dx, y + 1, z + dz)] && SOLID[w.get(x + dx, y, z + dz)]) return false;
      }
    }
    const key = cellKey(x, y, z);
    const known = this.dropMemo.get(key);
    if (known !== undefined) return known;
    const was = w.swap(x, y, z, AIR | DUG);
    const drops = !this.support.holds(x, y + 1, z);
    w.swap(x, y, z, was);
    this.dropMemo.set(key, drops);
    return drops;
  }

  /**
   * Could a dwarf get its pick at this cell from anywhere, as things stand: is there a place to stand
   * within reach of it - or one where another's shoulders would bring it within reach? A roof high over an
   * open floor has none. Marked rock that nobody can get at is not kept up for the sake of digging it where
   * it is: what holds it is dug like any other rock, and down it comes - as a roof that is not marked does.
   */
  private pickable(x: number, y: number, z: number): boolean {
    const nav = this.nav, w = this.world;
    for (let i = 0; i < REACH.length; i += 3) {
      if (nav.stands(x - REACH[i], y - REACH[i + 1], z - REACH[i + 2])) return true;
    }
    for (let i = 0; i < REACH_LIFT.length; i += 3) {
      const sx = x - REACH_LIFT[i], sy = y - REACH_LIFT[i + 1], sz = z - REACH_LIFT[i + 2];
      if (nav.stands(sx, sy, sz) && PASS[w.get(sx, sy + 2, sz)] && SOLID[w.get(sx, sy - 1, sz)]) return true;
    }
    return false;
  }

  /** Is a cell still left alone for the sake of marked rock that would come down with it? For so long from when it was first refused, and no longer. */
  private patient(key: number): boolean {
    const since = this.dropSince.get(key);
    // (Not refused yet; or so long ago that it is another matter now, and is waited for afresh.)
    return since === undefined || this.time - since < DROP_WAIT || this.time - since > DROP_WAIT * 4;
  }

  /**
   * Would digging this cell bring marked rock down - over it, or beside it? Looked at only when a dig
   * is begun and ended: it is the cave-in rule itself that is asked. Rock that is not to be dug may
   * fall as it will: how wide a hall can be is for the king to learn.
   */
  private loosens(x: number, y: number, z: number): number {
    const w = this.world;
    if (!SOLID[w.get(x, y, z)]) return 0;
    const was = w.swap(x, y, z, AIR | DUG);
    let bad = 0;
    const down: number[] = [];
    for (let L = y; L <= y + 1; L++) {
      this.support.unheld(x, L, z, (ux, uz) => {
        if (w.dig.has(ux, L, uz)) down.push(cellKey(ux, L, uz));
      });
    }
    // A step that somebody climbs out by is not brought down either: whether it was lately left alone
    // for that, or would have to be if anybody came to dig it.
    for (const k of down) {
      if (this.isStep(k) || (this.cuts(keyX(k), keyY(k), keyZ(k), false) && this.cutWhy === 1)) {
        bad = 2;
        break;
      }
    }
    w.swap(x, y, z, was);
    // Else it is waited for only if somebody could get a pick at it where it is (looked at as things stand, the cell not yet dug).
    if (bad === 0) {
      for (const k of down) {
        if (this.pickable(keyX(k), keyY(k), keyZ(k))) {
          bad = 1;
          break;
        }
      }
    }
    return bad;
  }

  /** Was this cell lately left alone because it is somebody's way out? */
  private isStep(key: number): boolean {
    return this.time - (this.stepKept.get(key) ?? -1000) < 20;
  }

  private keepStep(key: number): void {
    if (this.cutWhy === 1) {
      if (this.stepKept.size > 600) this.stepKept.clear();
      this.stepKept.set(key, this.time);
    }
    this.keepFor(key);
  }

  /**
   * May this cell not be dug yet, for what it would bring down? Marked rock goes before what holds it up -
   * unless it has been left a good while and nobody could get at it: then down it comes. But a step that
   * is somebody's way out is never brought down so.
   */
  private bars(cell: number, x: number, y: number, z: number): number {
    if (this.carve.has(cell)) return 0;
    const l = this.loosens(x, y, z);
    return l === 2 ? 2 : l === 1 && this.patient(cell) ? 1 : 0;
  }

  /** Left alone for what it would bring down: for a step that is somebody's way out, without that being held against it. */
  private keepBarred(cell: number, why: number, d: Dwarf): void {
    if (why === 2) {
      this.keepFor(cell, 6);
      this.wantWay(d.x, d.y, d.z);
    } else this.keepFor(cell, 0, true);
  }

  /** A step was left standing because it is somebody's way: a ladder is wanted there in its stead. */
  private wantWay(sx: number, sy: number, sz: number): void {
    if (this.wayUrgent && this.time - this.wayWant <= 12) return;
    this.wayWant = this.time;
    this.wayFrom = cellKey(sx, sy, sz);
    this.wayUrgent = false;
  }

  /** Is there a place one level up that can be stepped to from here, or from right beside here? */
  private stepNear(sx: number, sy: number, sz: number): boolean {
    const key = cellKey(sx, sy, sz);
    const known = this.stepMemo.get(key);
    if (known !== undefined) return known;
    const nav = this.probe;
    const n = nav.steps(sx, sy, sz, false);
    let is = false;
    const bx: number[] = [], bz: number[] = [];
    for (let i = 0; i < n; i++) {
      if (nav.ny[i] === sy + 1) is = true;
      else if (nav.ny[i] === sy) {
        bx.push(nav.nx[i]);
        bz.push(nav.nz[i]);
      }
    }
    for (let k = 0; k < bx.length && !is; k++) {
      const m = nav.steps(bx[k], sy, bz[k], false);
      for (let i = 0; i < m; i++) if (nav.ny[i] === sy + 1) is = true;
    }
    this.stepMemo.set(key, is);
    return is;
  }

  /** Could the two cells over a block be cut to make a step up onto it - without taking a step from anybody? */
  private stepShape(x: number, sy: number, z: number): boolean {
    const w = this.world;
    if (!SOLID[w.get(x, sy, z)]) return false;
    const low = SOLID[w.get(x, sy + 1, z)] === 1;
    const open3 = PASS[w.get(x, sy + 3, z)] === 1;
    if (low) return !open3;
    return !(open3 && PASS[w.get(x, sy + 4, z)] === 1);
  }

  /**
   * Rock that is wanted to stand on may still be cut where that makes a step up: the two cells over a
   * block right beside the dwarf, at the level of its feet. But never what somebody can stand on already -
   * that would be taking a step away, not making one - and not where there is a step up close by: one
   * way up is enough, and the rock beside it is wanted for the next turn of the stair.
   */
  private stepCut(sx: number, sy: number, sz: number, x: number, y: number, z: number): boolean {
    if (Math.abs(x - sx) + Math.abs(z - sz) !== 1 || (y !== sy + 1 && y !== sy + 2)) return false;
    return this.stepShape(x, sy, z) && !this.stepNear(sx, sy, sz);
  }

  /**
   * Where no step can be made at all - a shaft one cell wide, the end of a narrow cut - the rock straight
   * overhead may be dug: the way up from there is by ladder.
   */
  private overhead(sx: number, sy: number, sz: number, x: number, y: number, z: number): boolean {
    if (x !== sx || z !== sz || y < sy + 2 || y > sy + 3) return false;
    if (this.stepNear(sx, sy, sz)) return false;
    const w = this.world;
    for (let i = 0; i < 4; i++) {
      const mx = sx + SIDE_X[i], mz = sz + SIDE_Z[i];
      if (!this.stepShape(mx, sy, mz)) continue;
      const u1 = w.get(mx, sy + 1, mz), u2 = w.get(mx, sy + 2, mz);
      if ((PASS[u1] || w.dig.has(mx, sy + 1, mz)) && (PASS[u2] || w.dig.has(mx, sy + 2, mz))) return false;
    }
    return true;
  }

  /**
   * Would taking this cell away cut anybody off? It would if somebody can stand on it now, and the places
   * that can be stepped to from there could not all be reached from one another once it is gone. `own`
   * says the one who digs is standing on it: then it drops a cell, and has to be able to get back from
   * there to every place it could step to before.
   *
   * A few places that lead nowhere may be cut off all the same - the last steps of a stair that has been
   * climbed and is no longer wanted - as long as nobody is on them and nothing is left to do there that
   * cannot be done from somewhere else.
   */
  private cuts(x: number, y: number, z: number, own: boolean): boolean {
    const nav = this.probe, w = this.world;
    this.cutWhy = 1;
    if (!nav.stands(x, y + 1, z)) return false;
    const n = Math.min(24, nav.steps(x, y + 1, z, false));
    if (own && !nav.floor(x, y, z)) return true;
    if (n === 0 || (!own && n === 1)) return false;
    for (let i = 0; i < n; i++) {
      this.cutX[i] = nav.nx[i];
      this.cutY[i] = nav.ny[i];
      this.cutZ[i] = nav.nz[i];
      this.cutGot[i] = 0;
    }
    this.cutN = n;
    let rx = x, ry = y, rz = z;
    if (own) this.cutLeft = n;
    else {
      rx = this.cutX[0];
      ry = this.cutY[0];
      rz = this.cutZ[0];
      this.cutGot[0] = 1;
      this.cutLeft = n - 1;
    }
    const was = w.swap(x, y, z, AIR | DUG);
    const f = nav.find(rx, ry, rz, this.goalCut, false, own ? 1200 : 400);
    this.searchNodes += nav.lastNodes;
    let cut = !f;
    if (cut && !own) cut = this.strands(x, y, z, n);
    w.swap(x, y, z, was);
    return cut;
  }

  /**
   * The slower look, when the places round a cell fall apart without it: is anything lost that matters?
   * Called with the cell already taken out of the world.
   */
  private strands(x: number, y: number, z: number, n: number): boolean {
    const nav = this.probe, w = this.world;
    const LIMIT = 48;
    const group = new Int8Array(n).fill(-1);
    const sets: Set<number>[] = [];
    const big: boolean[] = [];
    for (let i = 0; i < n; i++) {
      if (group[i] >= 0) continue;
      // Everywhere that can be got to from this one - up to a few dozen places: more than that is no dead end.
      const k0 = cellKey(this.cutX[i], this.cutY[i], this.cutZ[i]);
      const set = new Set<number>([k0]);
      const queue = [k0];
      for (let q = 0; q < queue.length && set.size <= LIMIT; q++) {
        const k = queue[q];
        const m = nav.steps(keyX(k), keyY(k), keyZ(k), false);
        for (let j = 0; j < m; j++) {
          const nk = cellKey(nav.nx[j], nav.ny[j], nav.nz[j]);
          if (!set.has(nk)) {
            set.add(nk);
            queue.push(nk);
          }
        }
      }
      this.searchNodes += queue.length;
      const gi = sets.length;
      sets.push(set);
      big.push(set.size > LIMIT);
      for (let j = i; j < n; j++) if (group[j] < 0 && set.has(cellKey(this.cutX[j], this.cutY[j], this.cutZ[j]))) group[j] = gi;
    }
    // The parts that are no dead ends have to hang together still.
    let root = -1, others = 0;
    for (let i = 0; i < n; i++) {
      this.cutGot[i] = 1;
      if (!big[group[i]]) continue;
      if (root < 0) root = i;
      else if (group[i] !== group[root]) {
        this.cutGot[i] = 0;
        others++;
      }
    }
    const king = this.kingIn ? cellKey(Math.floor(this.king.x), Math.floor(this.king.y + 0.01), Math.floor(this.king.z)) : -1;
    if (root < 0) {
      // Nothing but dead ends all round: the places here were a pocket by themselves before - the top of
      // a lump of rock left hanging, a ledge nobody can get up to. Somebody is cut off if somebody is in
      // it. If nobody is, it falls apart and nothing is lost - but for what is looked at below.
      for (const set of sets) {
        if (set.has(king)) return true;
        for (const d of this.dwarfs) if (set.has(cellKey(d.x, d.y, d.z))) return true;
      }
    } else if (others > 0) {
      this.cutLeft = others;
      const f = nav.find(this.cutX[root], this.cutY[root], this.cutZ[root], this.goalCut, false, 1500);
      this.searchNodes += nav.lastNodes;
      if (!f) return true;
    }
    // And each dead end must be one that nobody is on and nothing is wanted from.
    for (let gi = 0; gi < sets.length; gi++) {
      if (big[gi]) continue;
      const set = sets[gi];
      if (set.has(king)) return true;
      let on = false;
      for (const d of this.dwarfs) {
        if (!set.has(cellKey(d.x, d.y, d.z))) continue;
        on = true;
        // One who only stands about there is told to come out, to where the hold goes on: then the rock can go.
        // (Not the one who is looking for work this moment, nor one who has only just run out of it.)
        if (root >= 0 && d !== this.seeker && d.idleT >= 3 && !d.task && d.md <= 0 && d.pi >= d.path.length && !d.armed && !d.visitor) {
          d.outTo = cellKey(this.cutX[root], this.cutY[root], this.cutZ[root]);
          d.outAt = this.time;
        }
      }
      if (on) return true;
      for (const k of set) {
        const sx = keyX(k), sy = keyY(k), sz = keyZ(k);
        // Whatever is to be built from here, and whatever is stored here, has to be within reach of some
        // place outside. What only lies about on the floor is no reason to leave rock standing: set down
        // on a block that is to go, it comes down with the block.
        const sites = this.sites.near(sx - 1, sy - 1, sz - 1, sx + 1, sy + 2, sz + 1), stores = this.stores.near(sx - 1, sy - 1, sz - 1, sx + 1, sy + 1, sz + 1);
        if (sites || stores) {
          for (let dy = -1; dy <= 2; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
              for (let dx = -1; dx <= 1; dx++) {
                const mx = sx + dx, my = sy + dy, mz = sz + dz;
                if (sites && this.sites.has(mx, my, mz) && !this.reachOutside(set, mx, my, mz, 2, false)) {
                  this.cutWhy = 2;
                  return true;
                }
                if (stores && dy <= 1 && this.stores.has(mx, my, mz) && !this.heaps.has(cellKey(mx, my, mz)) && !this.reachOutside(set, mx, my, mz, 1, true)) {
                  this.cutWhy = 2;
                  return true;
                }
              }
            }
          }
        }
        // And whatever is still to be dug from here.
        for (let i = 0; i < REACH.length; i += 3) {
          const mx = sx + REACH[i], my = sy + REACH[i + 1], mz = sz + REACH[i + 2];
          if ((mx === x && my === y && mz === z) || !w.dig.has(mx, my, mz)) continue;
          // (Rock over a floor is not out of reach where there are ladders to stand under it.)
          if (!this.reachOutside(set, mx, my, mz, 2, false) && !this.ladderReach(set, mx, my, mz)) {
            this.cutWhy = 3;
            return true;
          }
        }
      }
    }
    return false;
  }

  /**
   * Could a cell be got at from the top of a ladder stood on a floor that stays, beside it - a ladder no
   * longer than there are ladders for, on a floor that is not one of a set of places?
   */
  private ladderReach(set: Set<number>, mx: number, my: number, mz: number): boolean {
    const w = this.world, nav = this.probe;
    let have = this.avail(R_LADDER);
    for (const q of this.dwarfs) have += q.pack[R_LADDER];
    if (have <= 0) return false;
    for (let i = 0; i < 8; i++) {
      const px = mx + RING_X[i], pz = mz + RING_Z[i];
      // Where it would stand: with its feet from one above the cell to two below it.
      for (let py = my + 1; py >= my - 2; py--) {
        if (!nav.fits(px, py, pz)) continue;
        // Open under there, all the way down to a floor that stays.
        let y = py - 1, n = 0;
        while (n <= have && y > 1 && PASS[w.get(px, y, pz)] === 1) {
          y--;
          n++;
        }
        if (n === 0 || n > have || SOLID[w.get(px, y, pz)] !== 1 || w.dig.has(px, y, pz)) continue;
        if (set.has(cellKey(px, y + 1, pz))) continue;
        return true;
      }
    }
    return false;
  }

  /**
   * Can a cell be got at from some place to stand that is not one of a set: beside it, up to a cell above
   * it and `down` below? With `within`, standing in the cell itself will do - for what lies on the floor.
   */
  private reachOutside(set: Set<number>, mx: number, my: number, mz: number, down: number, within: boolean): boolean {
    const nav = this.probe;
    for (let dy = -1; dy <= down; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!within && dx === 0 && dz === 0 && (dy === 0 || dy === 1)) continue;
          const px = mx + dx, py = my - dy, pz = mz + dz;
          if (!set.has(cellKey(px, py, pz)) && nav.stands(px, py, pz)) return true;
        }
      }
    }
    return false;
  }

  /**
   * Leave a cell alone for a while: longer each time it is refused. With `drop` it is refused because rock
   * that is to be dug would come down with it; that is counted by itself, for there is an end to waiting
   * for that - and none to waiting for somebody to get off a block.
   */
  private keepFor(key: number, seconds = 0, drop = false): void {
    const n = (this.keepN.get(key) ?? 0) + 1;
    this.keepN.set(key, n);
    if (drop) {
      const since = this.dropSince.get(key);
      if (since === undefined || this.time - since > DROP_WAIT * 4) {
        if (this.dropSince.size > 4000) this.dropSince.clear();
        this.dropSince.set(key, this.time);
      }
      this.keepDrop.add(key);
    } else this.keepDrop.delete(key);
    this.keep.set(key, this.time + (seconds || Math.min(drop ? 30 : 10, 3 * 2 ** (n - 1))));
  }

  private kept(key: number): boolean {
    const until = this.keep.get(key);
    if (until === undefined) return false;
    if (until > this.time) return true;
    this.keep.delete(key);
    this.keepDrop.delete(key);
    return false;
  }

  /** May a cell that can be dug at all be dug now, by one who stands at (sx, sy, sz)? */
  private mayDig(sx: number, sy: number, sz: number, x: number, y: number, z: number): boolean {
    const key = cellKey(x, y, z);
    if (this.kept(key)) return false;
    // A ladder of the dwarfs' own comes down from its foot - or from its top, where it goes down into a
    // place that is left: by one who stands on the floor there, and not on it.
    // (Or by one who hangs on the foot of the next ladder over it.)
    if (key === this.unrig) {
      const above = this.unrigTop && sx === x && sz === z && sy === y + 2 && CLIMB[this.world.get(sx, sy, sz)] === 1;
      return above || ((this.unrigTop ? sy > y : sy <= y) && (sx !== x || sz !== z) && (this.nav.floor(sx, sy, sz) || CLIMB[this.world.get(sx, sy, sz)] === 1));
    }
    if (isVoid(this.world.get(x, y, z)) || this.carve.has(key)) return true;
    // Nothing is dug from under rock that is still to be dug and would come down if it were; nor from
    // under rock that wants it to stand on - but for what makes a step up towards it.
    if (this.wouldDrop(x, y, z)) {
      if (this.isStep(key + 65536)) {
        this.keepFor(key, 6);
        this.wantWay(sx, sy, sz);
        return false;
      }
      if (this.patient(key)) {
        this.keepFor(key, 0, true);
        return false;
      }
    }
    if (!this.stepCut(sx, sy, sz, x, y, z) && this.held(x, y, z) && !this.overhead(sx, sy, sz, x, y, z)) return false;
    if (this.cuts(x, y, z, false)) {
      this.keepStep(key);
      // It may be a step that was left to climb out by: then a ladder is wanted there in its stead.
      this.wantWay(sx, sy, sz);
      return false;
    }
    return true;
  }

  /**
   * Every place that can be walked to from one, into `out` - with `shun`, without treading on rock that
   * is to be dug; with `own`, without the ladders the dwarfs put up themselves. False if there are more
   * than `cap` of them.
   */
  private walkable(from: number, cap: number, shun: boolean, out: Set<number>, own = false): boolean {
    const nav = this.nav;
    out.clear();
    out.add(from);
    const q = [from];
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      const n = nav.steps(keyX(c), keyY(c), keyZ(c), false);
      for (let j = 0; j < n; j++) {
        if (shun && nav.gone(nav.nx[j], nav.ny[j], nav.nz[j])) continue;
        const k = cellKey(nav.nx[j], nav.ny[j], nav.nz[j]);
        if (own && (this.rigged.has(k) || this.rigged.has(k - 65536))) continue;
        if (out.has(k)) continue;
        if (out.size >= cap) return false;
        out.add(k);
        q.push(k);
      }
    }
    return true;
  }

  /** Is it shut in a hole it cannot walk out of? Then a ladder is wanted there, before anything else. */
  private strandCheck(d: Dwarf): void {
    d.strandAt = this.time;
    if (d.md > 0 || d.armed || d.visitor || !this.nav.stands(d.x, d.y, d.z)) return;
    const part = this.wayPart;
    if (!this.walkable(cellKey(d.x, d.y, d.z), 700, false, part)) return;
    // Shut in - where there is somebody who is not, to bring a ladder. (A hold that is walled up whole is not shut in.)
    let out = false;
    for (const q of this.dwarfs) {
      if (q !== d && !q.visitor && !part.has(cellKey(q.x, q.y, q.z))) {
        out = true;
        break;
      }
    }
    if (!out) return;
    this.wayWant = this.time;
    this.wayFrom = cellKey(d.x, d.y, d.z);
    this.wayUrgent = true;
  }

  /**
   * The hole that a step left standing is the way out of: a place with a floor that stays, from which
   * there will be no walking out when everything that is marked has gone. It is found by walking on
   * from where the step was got at. The hole is left in `wayPart`. -1 if there is none near.
   */
  private holeNear(from: number): number {
    const nav = this.nav, w = this.world, part = this.wayPart, known = this.wayKnown;
    known.clear();
    const seen = new Set<number>([from]);
    const q = [from];
    let floods = 0;
    for (let i = 0; i < q.length && i < 600; i++) {
      const c = q[i];
      const x = keyX(c), y = keyY(c), z = keyZ(c);
      if (!known.has(c) && SOLID[w.get(x, y - 1, z)] === 1 && !w.dig.has(x, y - 1, z) && nav.fits(x, y, z)) {
        if (++floods > 4) break;
        if (this.walkable(c, 700, true, part)) return c;
        // (Part of the hold at large: nothing that is got to from here is a hole.)
        for (const k of part) known.add(k);
      }
      const n = nav.steps(x, y, z, false);
      for (let j = 0; j < n; j++) {
        const k = cellKey(nav.nx[j], nav.ny[j], nav.nz[j]);
        if (!seen.has(k)) {
          seen.add(k);
          q.push(k);
        }
      }
    }
    part.clear();
    return -1;
  }

  /**
   * A ladder near a step that was left standing, that could go on down: one that is made fast to a wall
   * that stays, and ends in the air over a place that is open under it. The cells it would go on down
   * through, from the top - the last of them where it would end; or null if there is none near.
   */
  private ladderOn(from: number): number[] | null {
    const nav = this.nav, w = this.world;
    const seen = new Set<number>([from]);
    const q = [from];
    const tried = new Set<number>();
    for (let i = 0; i < q.length && i < 400; i++) {
      const c = q[i];
      const x = keyX(c), z = keyZ(c);
      let y = keyY(c);
      // (On a ladder, or stood on the top of one.)
      if (!CLIMB[w.get(x, y, z)] && CLIMB[w.get(x, y - 1, z)]) y--;
      if (CLIMB[w.get(x, y, z)]) {
        while (CLIMB[w.get(x, y - 1, z)]) y--;
        const foot = cellKey(x, y, z);
        if (!tried.has(foot)) {
          tried.add(foot);
          if (nav.wallStays(x, y, z)) {
            const col: number[] = [];
            let floor = false;
            for (let yy = y - 1; yy > y - 14 && nav.bare(x, yy, z) && nav.wallStays(x, yy, z); yy--) {
              col.push(cellKey(x, yy, z));
              const u = w.get(x, yy - 1, z);
              if (SOLID[u] || CLIMB[u]) {
                floor = true;
                break;
              }
            }
            // (One that ends a step over a floor is got on to from there as it is.)
            if (col.length - (floor ? 1 : 0) >= 1) return col;
          }
        }
      }
      const m = nav.steps(keyX(c), keyY(c), keyZ(c), false);
      for (let j = 0; j < m; j++) {
        const k = cellKey(nav.nx[j], nav.ny[j], nav.nz[j]);
        if (!seen.has(k)) {
          seen.add(k);
          q.push(k);
        }
      }
    }
    return null;
  }

  /** (Scratch: where a dwarf with a load stands, as far as it can walk without their own ladders.) */
  private readonly outPart = new Set<number>();
  private readonly outFar = new Set<number>();

  /** Is a ladder way wanted, or being made: out of a hole somebody is shut in, or in place of steps that are to go? */
  private wayLive(): boolean {
    return this.wayFrom >= 0 && (this.time - this.wayWant < 12 || (this.wayPlan !== null && this.time - this.wayPlanAt < 120));
  }

  /** It goes to the stores for ladders. */
  private fetchLadders(d: Dwarf): void {
    this.rigFetchAt = this.time;
    const n = Math.min(DWARF.ladders, this.avail(R_LADDER));
    // A full pack has no room for a ladder: so much of what it carries is set down where it stands, to be
    // carried in later. (It keeps its load while it works - and would else come for ladders in vain, for ever.)
    this.shed(d, d.load + n - DWARF.pack);
    const need = new Array(R_COUNT).fill(0);
    need[R_LADDER] = n;
    d.res[R_LADDER] = n;
    this.reserved[R_LADDER] += n;
    d.task = { kind: 'ladders', cell: -1, need, stage: 0 };
  }

  /**
   * A ladder way between a hole and the rest of the hold. Where what is left to dig is the steps that
   * were left to climb out by, they cannot go while they are the only way: a ladder is set up from the
   * true floor instead, and then they can. And where somebody is shut in - the rock fell, a ladder came
   * down - one is brought. The way is one that will still be there when everything marked has gone: it
   * treads on no rock that is to be dug. One who is in the hole sets it up from below, on the floor; one
   * who is not hangs it down the wall. Two at a time at most, and the second where the first began.
   */
  private ladderWay(d: Dwarf, now = false): boolean {
    // (Looked for after the work has been looked for in vain, which may have taken all the looking there
    // is in a step of time: this has its own measure - each dwarf now and then, and one at a time. One who
    // has just come back with the ladders for it does not wait its turn.)
    if (d.visitor || this.wayFrom < 0 || (!now && (this.time - d.wayFail < 10 || this.time - this.wayLook < 0.3))) return false;
    if (d.pack[R_LADDER] <= 0) {
      if (this.avail(R_LADDER) <= 0) {
        this.ladderWant = this.time;
        this.ladderShort = this.time;
        return false;
      }
      if (this.time - d.ladderFail < 40) {
        this.ladderShort = this.time;
        return false;
      }
    }
    let at = 0;
    for (const q of this.dwarfs) if (q !== d && this.time - q.wayT < 25) at++;
    if (at >= 2) return false;
    const nav = this.nav, w = this.world, part = this.wayPart;
    d.wayFail = this.time;
    this.wayLook = this.time;
    const here = cellKey(d.x, d.y, d.z);
    const urgent = this.wayUrgent && this.time - this.wayWant < 12;
    if (this.wayPlan && this.time - this.wayPlanAt > 120) this.wayPlan = null;
    if (!urgent) {
      // The ladder that is there goes on down, before a new one is begun somewhere else: one long ladder
      // down one wall, as far as the place is open under it.
      const col = this.ladderOn(this.wayFrom);
      if (col) {
        // To its foot as things are - and on down from there, rung by rung. (Not by whatever way leads
        // to where it will end: that may be the very steps it is to stand in for.)
        const foot = col[0] + 65536;
        const f = here === foot ? { path: [] as number[] } : nav.find(d.x, d.y, d.z, (x, y, z) => (cellKey(x, y, z) === foot ? 1 : 0), false, 5000, keyX(foot), keyY(foot), keyZ(foot));
        this.searchNodes += nav.lastNodes;
        if (f) {
          const begun = this.beginWay(d, f.path.concat(col));
          if (begun !== 0) return begun > 0;
        }
      }
    }
    // A place to set out from that will stay: not a block that is itself to go.
    const sound = nav.stands(d.x, d.y, d.z) && !nav.gone(d.x, d.y, d.z);
    let inside = false, self = false;
    if (urgent) {
      // Somebody is shut in: the hole is as far as it can walk. It is one who is not in it that brings the
      // ladder - unless the one who is in it has ladders of its own: then it sets up its own way out.
      if (!this.walkable(this.wayFrom, 700, false, part)) {
        this.wayWant = -1000;
        return false;
      }
      if (part.has(here)) {
        if (d.pack[R_LADDER] <= 0) return false;
        self = true;
      }
    } else if (sound && this.walkable(here, 700, true, part)) {
      // It is in the hole itself: there will be no walking out from here when all that is marked has gone.
      inside = true;
    } else {
      // Not in it: the hole that the step last left standing is the way out of.
      if (!sound || this.holeNear(this.wayFrom) < 0 || part.has(here)) return false;
    }
    let goal: GoalFn = (x, y, z) => (part.has(cellKey(x, y, z)) ? 1 : 0);
    if (self) goal = (x, y, z) => (!part.has(cellKey(x, y, z)) && SOLID[w.get(x, y - 1, z)] === 1 && !w.dig.has(x, y - 1, z) ? 1 : 0);
    else if (inside) {
      // From inside: out to a place with a floor, where the steps lead as things are.
      const real = this.wayReal;
      this.walkable(here, 2500, false, real);
      goal = (x, y, z) => {
        const k = cellKey(x, y, z);
        return real.has(k) && !part.has(k) && SOLID[w.get(x, y - 1, z)] === 1 ? 1 : 0;
      };
    }
    nav.shun = true;
    nav.plan = this.wayPlan;
    const f = nav.find(d.x, d.y, d.z, goal, true, 5000);
    nav.shun = false;
    nav.plan = null;
    this.searchNodes += nav.lastNodes;
    if (!f) return false;
    return this.beginWay(d, f.path) > 0;
  }

  /**
   * A way that wants ladders is set out on - or the ladders for it are gone for. 1 if the dwarf has
   * something to do now, -1 if there are not ladders enough for it, 0 if it wants none.
   */
  private beginWay(d: Dwarf, path: number[]): number {
    const nav = this.nav;
    const rungs: number[] = [];
    let x = d.x, y = d.y, z = d.z;
    for (const k of path) {
      const r = nav.rungFor(x, y, z, keyX(k), keyY(k), keyZ(k));
      if (r >= 0) rungs.push(r);
      x = keyX(k);
      y = keyY(k);
      z = keyZ(k);
    }
    if (rungs.length === 0) return 0;
    // It is begun only where there are ladders enough to end it: half a ladder is a way to nowhere, and
    // the ladders in it are wanted for the next half.
    let have = this.avail(R_LADDER);
    for (const q of this.dwarfs) have += q.pack[R_LADDER];
    if (rungs.length > have) {
      this.ladderWant = this.time;
      this.ladderShort = this.time;
      this.ladderMore = rungs.length - have;
      this.ladderMoreAt = this.time;
      return -1;
    }
    if (!this.wayPlan) {
      this.wayPlan = new Set(rungs);
      this.wayPlanAt = this.time;
    }
    d.wayFail = -1000;
    d.wayT = this.time;
    if (d.pack[R_LADDER] <= 0) {
      this.fetchLadders(d);
      return 1;
    }
    d.fails = 0;
    this.go(d, path);
    return 1;
  }

  /**
   * May a dwarf standing at (x, y, z) cut the rock from under its own feet? Where it is being cut into
   * a stair; where it hangs on a ladder, or carries one to hang on; and where it will drop a cell and
   * can still get back to where it could go before.
   */
  private underOk(x: number, y: number, z: number, d: Dwarf): boolean {
    const key = cellKey(x, y - 1, z);
    this.mustRig = false;
    this.rigUnder = false;
    // (A ladder that is to come down is never taken from on top of it.)
    if (key === this.unrig) return false;
    if (this.carve.has(key)) return true;
    if (CLIMB[this.world.get(x, y, z)]) {
      // On a ladder it does not drop with the rock. But it may be what those below get on to the ladder by:
      // then the ladder goes on down in its place - the rock is cut away, and a ladder hung there at once,
      // on the wall the ladder is on. Whoever stepped up on to the rock steps across on to that.
      const stay = this.kept(key) || this.held(x, y - 1, z);
      if (!stay && !this.cuts(x, y - 1, z, false)) return true;
      if ((stay ? this.isStep(key) : this.cutWhy === 1) && this.nav.wallStays(x, y - 1, z) && this.time - d.ladderFail >= 40) {
        if (d.pack[R_LADDER] > 0 || this.avail(R_LADDER) > 0) {
          this.rigUnder = true;
          this.wantLadder = d.pack[R_LADDER] <= 0;
          return true;
        }
        this.ladderWant = this.time;
      }
      if (!stay) this.keepStep(key);
      return false;
    }
    if (this.kept(key) || this.held(x, y - 1, z)) return false;
    if (!this.cuts(x, y - 1, z, true)) return true;
    // It would be cut off down there: it has to hang a ladder first - on a wall that is to stay.
    this.nav.fast = true;
    const wall = this.nav.canRig(x, y, z);
    this.nav.fast = false;
    if (wall) {
      this.mustRig = true;
      if (d.pack[R_LADDER] > 0) return true;
      if (this.avail(R_LADDER) > 0) {
        // There are some in the stores: it goes for them first - unless it has just tried, and could not get to them.
        if (this.time - d.ladderFail < 40) return false;
        this.wantLadder = true;
        return true;
      }
      this.ladderWant = this.time;
      return false;
    }
    this.keepFor(key);
    return false;
  }

  /** The cell to dig from a place, the highest first, as a cell key, or -1. With `lift`, what is in reach from another's shoulders and not without. */
  private digFrom(x: number, y: number, z: number, d: Dwarf, lift: boolean): number {
    this.wantLadder = false;
    const seams = this.noSeams ? this.seamMarks : null;
    if (lift) {
      const ty = y + DWARF.reachUp + DWARF.lift;
      if (!this.world.dig.near(x - 1, ty, z - 1, x + 1, ty, z + 1)) return -1;
      for (let i = 0; i < REACH_LIFT.length; i += 3) {
        const tx = x + REACH_LIFT[i], tz = z + REACH_LIFT[i + 2];
        if (seams && seams.has(cellKey(tx, ty, tz))) continue;
        if (this.digOk(tx, ty, tz, d) && this.mayDig(x, y, z, tx, ty, tz)) return cellKey(tx, ty, tz);
      }
      return -1;
    }
    if (this.unrig >= 0 && this.unrigTop && !this.rubbleOnly) {
      // A ladder that is drawn up by its top, from the brink over it.
      const ux = keyX(this.unrig), uy = keyY(this.unrig), uz = keyZ(this.unrig);
      if (y + DWARF.reachDown - 1 === uy && Math.abs(ux - x) <= 1 && Math.abs(uz - z) <= 1 && this.digOk(ux, uy, uz, d) && this.mayDig(x, y, z, ux, uy, uz)) return this.unrig;
    }
    if (!this.world.dig.near(x - 1, y - 1, z - 1, x + 1, y + DWARF.reachUp, z + 1)) return -1;
    const last = REACH.length - 3;
    for (let i = 0; i < last; i += 3) {
      const tx = x + REACH[i], ty = y + REACH[i + 1], tz = z + REACH[i + 2];
      // (Looking for what has come down, nothing else will do.)
      if (this.rubbleOnly && !this.fallenMarks.has(cellKey(tx, ty, tz))) continue;
      // (And looking for what was bidden, not what shows of coal and ore.)
      if (seams && seams.has(cellKey(tx, ty, tz))) continue;
      if (this.digOk(tx, ty, tz, d) && this.mayDig(x, y, z, tx, ty, tz)) return cellKey(tx, ty, tz);
    }
    if (this.rubbleOnly && !this.fallenMarks.has(cellKey(x, y - 1, z))) return -1;
    if (seams && seams.has(cellKey(x, y - 1, z))) return -1;
    if (this.digOk(x, y - 1, z, d) && this.underOk(x, y, z, d)) return cellKey(x, y - 1, z);
    return -1;
  }

  /**
   * What a dwarf brings to something that is to be built: all of it, if it is no more than one can carry;
   * of a big thing, a load of what is still wanting. Null while the stores cannot find even that.
   */
  private worksNeed(s: Struct, d: Dwarf): number[] | null {
    const need = new Array(R_COUNT).fill(0);
    let room = DWARF.pack, left = 0, short = false;
    for (const [k, n] of STRUCTS[s.kind].cost) {
      const want = n - s.got[k];
      if (want <= 0) continue;
      left += want;
      const have = d.pack[k] + this.avail(k);
      const take = Math.min(want, room, have);
      if (have < want) short = true;
      need[k] = take;
      room -= take;
    }
    if (left === 0) return need;
    // A thing one dwarf can carry all of is not begun on until there is all of it.
    let all = 0;
    for (const [, n] of STRUCTS[s.kind].cost) all += n;
    if (all <= DWARF.pack) return short ? null : need;
    return room < DWARF.pack ? need : null;
  }

  /**
   * Is there something that wants doing at this cell, that this dwarf can do from (sx, sy, sz)?
   * 0 no, 2 set a piece, 3 feed a furnace (or bring arms to a rack), 4 fill a light, 5 build something big, 7 take it
   * down, 8 work at a bench, 11 take up arms at a rack (or put them back).
   */
  private siteOk(x: number, y: number, z: number, d: Dwarf, sx: number, sy: number, sz: number): number {
    const key = cellKey(x, y, z);
    const s = this.structAt.get(key);
    // A work that has a keeper is its keeper's, and nobody else's: and it need not be calling for anybody.
    if (s && s.built && !s.remove && this.keptKind(s.kind)) {
      if (s.keeper !== d.id || this.structAt.get(cellKey(sx, sy, sz)) === s) return 0;
      const c = this.claims.get(s.key);
      if (c !== undefined && c !== d.id) return 0;
      const t = d.task;
      if (t && t.kind === 'tend') return 12;
      return SMELT[s.kind] ? (this.feedNeed(s, d) ? 3 : 0) : 8;
    }
    if (!this.sites.has(x, y, z)) return 0;
    const c = this.claims.get(s ? s.key : key);
    // (A rack in somebody's hands is still gone to for a set, or to lay one by: that is done by many at once.)
    if (c !== undefined && c !== d.id && !(s && s.kind === 'rack' && s.built && !s.remove && this.armAt(s, d))) {
      this.sawBusy = true;
      return 0;
    }
    if (s) {
      // Whoever works at it stands outside it.
      if (this.structAt.get(cellKey(sx, sy, sz)) === s) return 0;
      if (!s.built) return this.worksNeed(s, d) ? 5 : 0;
      // (A lift is taken down when nobody is in it any more: its cage is gone by then.)
      if (s.remove) return s.cage ? 0 : 7;
      if (SMELT[s.kind]) return this.feedNeed(s, d) ? 3 : 0;
      if (s.kind === 'brazier') return this.bowlNeed(s, d) ? 3 : 0;
      if (s.kind === 'meet') return this.caskNeed(s, d) ? 3 : 0;
      if (s.kind === 'bench') return this.pickRecipe(d, s.kind) >= 0 ? 8 : 0;
      if (isRack(s.kind)) return this.rackNeed(s, d) ? 3 : this.armAt(s, d) ? 11 : 0;
      return 0;
    }
    const plan = this.builds.get(key);
    if (plan) {
      if (!this.canPlace(plan, x, y, z)) return 0;
      // From what it is built on outwards, and the lowest first.
      if (LAYER.on && this.biddings.length > 0) {
        const o = this.bidOf(key, true);
        if (o && !this.layerOk(o, key, y)) return 0;
      }
      for (const [kind, n] of pieceCost(plan.piece, plan.id)) if (d.pack[kind] + this.avail(kind) < n) return 0;
      return 2;
    }
    // The market, that is being built up: as many bring for it as there is something still to bring.
    if (this.hallPlan && this.hallSites.has(key)) return this.hallNeed(d) ? 13 : 0;
    // The gate that is being built: there is something to bring for it, or there is not yet.
    // (One of them at a time.)
    if (this.gatePlan && this.gateSites.has(key)) return !this.dwarfs.some((o) => o !== d && o.task?.kind === 'timber') && this.gateNeed(d) ? 10 : 0;
    // A gate that is to be taken down, now that there is another.
    for (const g of this.gates) if (g.remove && key === siteOf(g)) return this.gates.every((o) => o === g || o.why === '') ? 7 : 0;
    if (this.fells.has(key)) return 9;
    const l = this.lights.get(key);
    if (l && this.lightWants(l) && d.pack[R_COAL] + this.avail(R_COAL) > 0) return 4;
    return 0;
  }

  /** The goal of a dwarf looking for work: is there any to be done from here? */
  private jobAt(x: number, y: number, z: number): number {
    const d = this.seeker;
    const top = y + DWARF.reachUp + (this.seekLift ? DWARF.lift : 0);
    if (this.taken(x, y, z, d)) {
      // Somebody else's place. Is there work to be done from it? Then one who is at work there will be done
      // some time, and looking further afield is no use; one who only stands there is told to look about.
      let work = !this.sitesOnly && this.digFrom(x, y, z, d, this.seekLift) >= 0;
      if (!work && !this.seekLift && this.sites.near(x - 1, y - 1, z - 1, x + 1, top, z + 1)) {
        for (let i = 0; i < REACH.length - 3 && !work; i += 3) work = this.siteOk(x + REACH[i], y + REACH[i + 1], z + REACH[i + 2], d, x, y, z) !== 0;
      }
      if (work) {
        const k = cellKey(x, y, z);
        const o = this.byId(this.spots.get(k) ?? this.spots.get(k + 65536) ?? this.spots.get(k - 65536) ?? -1);
        if (o && !o.task) {
          if (o.wait > 0.3) o.wait = 0.3;
        } else if (o) this.sawBusy = true;
      }
      return 0;
    }
    if (this.seekLift) {
      // Room overhead for the one who is lifted - and rock under the one who lifts: nobody takes another
      // on its shoulders on a ladder, or on the top of one, where there is no getting down again but
      // through each other.
      if (!PASS[this.world.get(x, y + 2, z)] || !SOLID[this.world.get(x, y - 1, z)] || CLIMB[this.world.get(x, y, z)]) return 0;
      const t = this.digFrom(x, y, z, d, true);
      if (t < 0) return 0;
      this.hit = t;
      return 6;
    }
    const t = this.sitesOnly ? -1 : this.digFrom(x, y, z, d, false);
    // (Where the dwarfs are being shared out, work at a bidding that has its share is passed over.)
    if (t >= 0 && !(this.fairOn && this.bidFull(t, false))) {
      this.hit = t;
      return 1;
    }
    if (this.rubbleOnly) return 0;
    if (this.sites.near(x - 1, y - 1, z - 1, x + 1, top, z + 1)) {
      for (let i = 0; i < REACH.length - 3; i += 3) {
        const tx = x + REACH[i], ty = y + REACH[i + 1], tz = z + REACH[i + 2];
        const k = this.siteOk(tx, ty, tz, d, x, y, z);
        if (k && !(k === 2 && this.fairOn && this.bidFull(cellKey(tx, ty, tz), true))) {
          this.hit = cellKey(tx, ty, tz);
          return k;
        }
      }
    }
    return 0;
  }

  /** The goal of a dwarf fetching something: is what it needs lying next to here? */
  private sourceAt(x: number, y: number, z: number): number {
    if (!this.stores.near(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1)) return 0;
    const need = this.seekNeed, d = this.seeker;
    if (this.taken(x, y, z, d)) return 0;
    let seen: Struct | null = null;
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!this.stores.has(x + dx, y + dy, z + dz)) continue;
      const key = cellKey(x + dx, y + dy, z + dz);
      const h = this.heaps.get(key);
      if (h) {
        // What lies on the floor is anybody's.
        for (let k = 0; k < R_COUNT; k++) {
          if (h[k] > 0 && need[k] > d.pack[k]) {
            this.hit = key;
            return 1;
          }
        }
        continue;
      }
      // Coins out of the treasury - while there is a way to it.
      const hp = this.piles.get(key);
      if (hp && hp.gold) {
        if (need[R_GOLD] > d.pack[R_GOLD] && !this.chestLost && this.hoarded > 0) {
          this.hit = key;
          return 1;
        }
        continue;
      }
      const s = this.structAt.get(key);
      if (!s || s === seen || !s.built) continue;
      seen = s;
      if (s.kind === 'yard') {
        // Whatever lies anywhere within the fence can be had from beside it.
        for (let pz = s.z; pz < s.z + s.sz; pz++) {
          for (let px = s.x; px < s.x + s.sx; px++) {
            const k = cellKey(px, s.y, pz);
            const p = this.piles.get(k);
            if (p && p.n > 0 && need[p.kind] > d.pack[p.kind]) {
              this.hit = k;
              return 1;
            }
          }
        }
      } else if (s.made > 0 && SMELT[s.kind] && need[SMELT[s.kind]!.out] > d.pack[SMELT[s.kind]!.out]) {
        this.hit = s.key;
        return 1;
      }
    }
    return 0;
  }

  /** The goal of a dwarf with a full pack: is there a stockpile next to here that will take some of it? */
  private dropAt(x: number, y: number, z: number): number {
    if (!this.yardCells.near(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1)) return 0;
    const d = this.seeker;
    if (this.taken(x, y, z, d)) return 0;
    let seen: Struct | null = null;
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!this.yardCells.has(x + dx, y + dy, z + dz)) continue;
      // Any place of the treasury - the chest, or the pile about it - takes coins, as many as are brought.
      const hk = cellKey(x + dx, y + dy, z + dz), hp = this.piles.get(hk);
      if (hp && hp.gold) {
        if (d.pack[R_GOLD] > 0) {
          this.hit = hk;
          return 1;
        }
        continue;
      }
      const s = this.structAt.get(hk);
      if (!s || s === seen || !s.built || s.kind !== 'yard' || s.remove) continue;
      seen = s;
      let empty = 0;
      for (let pz = s.z; pz < s.z + s.sz; pz++) {
        for (let px = s.x; px < s.x + s.sx; px++) {
          const k = cellKey(px, s.y, pz);
          const p = this.piles.get(k);
          if (!p || p.closing) continue;
          if (p.n > 0 && p.kind !== R_GOLD && p.n < this.pileCap(p.kind) && d.pack[p.kind] > 0) {
            this.hit = k;
            return 1;
          }
          if (p.n === 0 && !empty) empty = k;
        }
      }
      // A bare place takes anything worth keeping - and rock only while it leaves the others their places.
      if (empty && this.bareTakes(d)) {
        this.hit = empty;
        return 1;
      }
    }
    return 0;
  }

  private dropTask(d: Dwarf): void {
    const t = d.task;
    if (t && t.cell >= 0) {
      if (this.claims.get(t.cell) === d.id) this.claims.delete(t.cell);
      const ck = this.claimKey(t.cell);
      if (this.claims.get(ck) === d.id) this.claims.delete(ck);
    }
    for (let k = 0; k < R_COUNT; k++) {
      if (d.res[k]) {
        this.reserved[k] -= d.res[k];
        d.res[k] = 0;
      }
    }
    if (t && t.kind === 'trade' && t.need) {
      // What it was bringing to a merchant is on its way no longer.
      const who = this.traderOf(t.who ?? -1), i = t.recipe ?? 0;
      const of = who && (t.own ? who.own : who);
      if (of) of.coming[i] = Math.max(0, of.coming[i] - t.need[TRADES[i].give]);
      t.need = null;
    }
    if (t && t.kind === 'lift') {
      // It lets down the one it was holding, who waits for another.
      const a = this.byId(t.who ?? -1);
      if (a && a.mate === d.id) {
        a.up = 0;
        a.mate = -1;
      }
      const c = this.calls.get(t.who ?? -1);
      if (c && c.helper === d.id) c.helper = -1;
      d.mate = -1;
    }
    const c = this.calls.get(d.id);
    if (c) {
      // It comes down, and whoever was holding it - or on the way to - is let go.
      this.calls.delete(d.id);
      const h = c.helper >= 0 ? this.byId(c.helper) : null;
      if (h && h.task && h.task.kind === 'lift' && h.task.who === d.id) {
        h.mate = -1;
        h.task = null;
        h.work = 0;
        h.wait = 0.2;
        if (h.act !== A_STUN) h.act = A_IDLE;
        this.go(h, []);
      }
    }
    d.up = 0;
    d.mate = -1;
    // Something it had laid claim to is free again: the others may look once more.
    if (t && (t.cell >= 0 || t.kind === 'lift')) this.workVersion++;
    d.task = null;
    d.work = 0;
    d.shoved = -1;
    if (d.act !== A_STUN) d.act = A_IDLE;
    // Where it stands - or where the step it is taking ends - is where it stops.
    this.go(d, []);
  }

  /**
   * Look for the nearest place the goal accepts, leaning towards the nearest thing in `a` or `b` - or,
   * with `skip`, towards the next nearest lot of them.
   */
  private seek(d: Dwarf, goal: GoalFn, rig: boolean, max: number, what: string, tight: boolean, a: MarkSet | null, b: MarkSet | null = null, skip = 0): Found | null {
    // (While what was bidden is looked for, what the dwarfs took on themselves is not made for.)
    let aim = a ? a.nearest(d.x, d.y, d.z, skip, this.noSeams && a === this.world.dig ? this.seamMarks : null) : -1;
    if (b) {
      const other = b.nearest(d.x, d.y, d.z, skip);
      if (other >= 0 && (aim < 0 || near(other, d) < near(aim, d))) aim = other;
    }
    // (Ladders are put up where they will stay up: on and against nothing that is to be dug.)
    this.nav.fast = rig;
    const f = aim >= 0 ? this.nav.find(d.x, d.y, d.z, goal, rig, max, keyX(aim), keyY(aim), keyZ(aim), tight) : this.nav.find(d.x, d.y, d.z, goal, rig, max);
    this.nav.fast = false;
    this.searchNodes += this.nav.lastNodes;
    const log = (this.searchLog[what + (rig ? ' rig' : aim < 0 ? ' all round' : tight ? '' : ' wide')] ??= [0, 0, 0]);
    log[0]++;
    log[1] += this.nav.lastNodes;
    if (!f) log[2]++;
    return f;
  }

  /** Would this way want a ladder put up somewhere along it? */
  private wantsRungs(d: Dwarf, path: number[]): boolean {
    let x = d.x, y = d.y, z = d.z;
    for (const k of path) {
      const tx = keyX(k), ty = keyY(k), tz = keyZ(k);
      if (this.nav.rungFor(x, y, z, tx, ty, tz) >= 0) return true;
      x = tx;
      y = ty;
      z = tz;
    }
    return false;
  }

  /**
   * The way to somewhere the goal accepts: first by what lies close to the straight way, then by any way
   * on foot; for work, then to a place where another dwarf's shoulders would bring it within reach; and
   * last by putting up ladders, if there are any to be had. `sawBusy` says that looking further is no use
   * just now, and `viaRig` that the way found wants ladders.
   */
  private wayTo(d: Dwarf, goal: GoalFn, what: string, a: MarkSet, b: MarkSet | null, skip: number, wide: boolean, jobs: boolean): Found | null {
    this.sawBusy = false;
    this.viaRig = false;
    let f = wide ? this.seek(d, goal, false, 10000, what, false, null) : this.seek(d, goal, false, 5000, what, true, a, b, skip);
    if (f) return f;
    if (!wide && !this.sawBusy) {
      f = this.seek(d, goal, false, 10000, what, false, a, b, skip);
      if (f) return f;
    }
    const busy = this.sawBusy;
    // A place to be lifted from lies under what is marked: it is looked for near the straight way there,
    // and now and then all round - and not again at once, by anybody, when there was none.
    if (jobs && this.dwarfs.length > 1 && this.world.dig.total > 0 && this.searchNodes < SEARCH_BUDGET && this.time - this.liftFail > 1.5) {
      this.seekLift = true;
      const all = d.fails % 8 === 7;
      f = this.seek(d, goal, false, all ? 5000 : 2500, 'lift', !all, a, null, skip);
      this.seekLift = false;
      if (f) return f;
      this.liftFail = this.time;
    }
    this.sawBusy = busy || this.sawBusy;
    // A piece that is to be set where nobody can get at it - a pillar gone higher than can be reached - is
    // made for by ladder: and work that others have in hand is no reason to leave it.
    const was = this.sawBusy;
    const high = jobs && this.time - d.highFail > 4 ? this.pieceWaits(d) : -1;
    if (was && high < 0) return null;
    if (d.pack[R_LADDER] <= 0 && (!jobs || this.avail(R_LADDER) <= 0 || this.time - d.ladderFail < 40)) {
      if (jobs && this.avail(R_LADDER) <= 0) {
        this.ladderWant = this.time;
        this.ladderShort = this.time;
      }
      this.sawBusy = was;
      return null;
    }
    if (high >= 0) {
      // (It makes straight for the piece, and up: the cheapest of all ways by ladder is a great deal to look for.)
      this.sitesOnly = true;
      this.nav.fast = true;
      this.nav.greed = 2.5;
      f = this.nav.find(d.x, d.y, d.z, goal, true, 5000, keyX(high), keyY(high), keyZ(high));
      this.nav.greed = 1;
      this.nav.fast = false;
      this.sitesOnly = false;
      this.searchNodes += this.nav.lastNodes;
      const log = (this.searchLog[what + ' high'] ??= [0, 0, 0]);
      log[0]++;
      log[1] += this.nav.lastNodes;
      if (f) {
        this.viaRig = this.wantsRungs(d, f.path);
        return f;
      }
      log[2]++;
      d.highFail = this.time;
      this.sawBusy = was;
      if (was) return null;
    }
    f = this.seek(d, goal, true, 5000, what, false, a, b, skip);
    if (f) this.viaRig = this.wantsRungs(d, f.path);
    return f;
  }

  /**
   * The nearest piece that is planned, could be set as things stand, that there is the stuff for and that
   * nobody has in hand - or -1. Where a dwarf finds no work but what others are at, such a piece is one
   * that is out of reach. (One that looked in vain does not look again at once.)
   */
  private pieceWaits(d: Dwarf): number {
    let best = -1, bestD = Infinity;
    for (const [key, plan] of this.builds) {
      if (this.claims.has(key)) continue;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const dist = Math.abs(x - d.x) + Math.abs(z - d.z) + Math.abs(y - d.y) * 2;
      if (dist >= bestD || !this.canPlace(plan, x, y, z)) continue;
      let stuff = true;
      for (const [kind, n] of pieceCost(plan.piece, plan.id)) if (d.pack[kind] + this.avail(kind) < n) stuff = false;
      if (!stuff) continue;
      bestD = dist;
      best = key;
    }
    if (best < 0) d.highFail = this.time;
    return best;
  }

  /** Somebody waits to be lifted: go and do it, if there is a way there. */
  private answerCall(d: Dwarf): boolean {
    let best = -1, bestD = Infinity;
    for (const [id, c] of this.calls) {
      if (c.helper >= 0 || id === d.id) continue;
      const dist = Math.abs(c.x - d.x) + Math.abs(c.z - d.z) + Math.abs(c.y - d.y) * 1.5;
      if (dist < bestD) {
        bestD = dist;
        best = id;
      }
    }
    if (best < 0 || this.searchNodes >= SEARCH_BUDGET) return false;
    const c = this.calls.get(best)!;
    const f = this.nav.pathTo(d.x, d.y, d.z, c.x, c.y, c.z, false, 6000);
    this.searchNodes += this.nav.lastNodes;
    if (!f) return false;
    c.helper = d.id;
    d.task = { kind: 'lift', cell: -1, need: null, stage: 0, who: best };
    // It is going to stand where the other stands: that place is the other's, and stays so.
    this.go(d, f.path, false);
    return true;
  }

  private findWork(d: Dwarf): void {
    if (d.armed) {
      // One who goes armed does no work. When it is to go unarmed it takes its arms back to a rack -
      // or, where there is none that will have them, lays them down where it stands.
      if (d.called) return;
      if (this.rackCalls > 0) {
        if (this.time - d.rackFail > 3) this.rackFirst(d);
        return;
      }
      // Every rack with room is in somebody's hands just now: it waits its turn.
      if (this.rackBusy) {
        d.wait = 0.4;
        return;
      }
      for (let i = 0; i < 3; i++) this.layDown(d.x, d.y, d.z, ARMS.kinds[i], 1);
      d.armed = false;
      this.events.push({ type: 'armed', x: d.x, y: d.y, z: d.z, on: false });
      this.structVersion++;
      return;
    }
    if (this.time - d.strandAt > 6) this.strandCheck(d);
    if (d.outTo >= 0) {
      // It was standing about where rock that is to be dug is the only way back: out it comes.
      const to = d.outTo, fresh = this.time - d.outAt < 8;
      d.outTo = -1;
      if (fresh && to !== cellKey(d.x, d.y, d.z)) {
        const f = this.nav.pathTo(d.x, d.y, d.z, keyX(to), keyY(to), keyZ(to), false, 1500);
        this.searchNodes += this.nav.lastNodes;
        if (f && f.path.length > 0) {
          this.go(d, f.path);
          return;
        }
      }
    }
    // One who is called to arms goes for its set, before anything else - with whatever it has on its back -
    // and takes up no other work until it has it.
    if (d.called) {
      if (this.rackCalls > 0 && this.time - d.rackFail > 2 && this.rackFirst(d)) return;
      if (this.time - d.rackFail < 0.05) {
        // There is no way from here to a rack with a set on it: somebody else is called in its place.
        d.called = false;
        this.workVersion++;
      } else {
        // Every place at the racks is taken, or enough looking has been done for now: it waits its turn there.
        d.wait = 0.3;
        return;
      }
    }
    if (d.load >= this.packOf(d)) {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return;
    }
    // (The manager of the market keeps nothing else: there are others to lift one up.)
    const boss = this.market !== null && this.market.level > 1 && d.post === this.market.id && this.dwarfs.length > 2;
    if (!boss && this.calls.size > 0 && this.answerCall(d)) return;
    // Somebody is shut in a hole: a ladder is brought, before anything else.
    if (this.wayUrgent && this.time - this.wayWant < 12 && this.ladderWay(d)) return;
    // One who keeps a furnace or the armourer's bench sees to that: before anything is dug, built or carried.
    if (d.post >= 0 && this.postWork(d)) return;
    // Coin is carried from the mint to the treasury, and the workbench gone to.
    if (this.coinCalls > 0 && this.time - d.feedFail > 8 && this.coinFirst(d)) return;
    if (this.benchCalls > 0 && this.time - d.benchFail > 8 && this.benchFirst(d)) return;
    // Then arms: to the racks with what lies about of them.
    if (this.rackCalls > 0 && this.time - d.rackFail > 8 && this.rackFirst(d)) return;
    // Its cup of mead, when its time for it has come: between two pieces of work.
    if (d.cupSpan !== this.cupSpanNo) this.lateThirst(d);
    if (this.time >= d.thirstAt && this.drinkFirst(d)) return;
    // What the king has ordered of a merchant is carried there - a merchant does not stay for ever.
    if (this.tradeCalls > 0 && this.time - d.tradeFail > 8 && this.tradeFirst(d)) return;
    const w = this.world;
    // What lies about is carried in, by one in three of them at most, while there is other work.
    const jobs = w.dig.total > 0 || this.sites.total > 0;
    // Rock that has come down in the halls is cleared before anything new is dug.
    if (this.fallenMarks.size > 0 && this.time - d.rubbleFail > 5 && this.searchNodes < SEARCH_BUDGET && this.rubbleFirst(d)) return;
    if (this.litter.total > 0 && (!jobs || d.fails > 0 || this.tidying() * 3 < this.dwarfs.length) && this.tidy(d)) return;
    if (jobs) {
      // Enough looking has been done for this step of time: next time, then.
      if (this.searchNodes >= SEARCH_BUDGET) return;
      this.seeker = d;
      this.gated = false;
      // Every fourth try it looks all round, in case what is nearest as the crow flies cannot be got at.
      // Work that others have in hand will not be found by looking further afield: then it is done less often.
      const wide = d.fails % 4 === 3 && (!d.sawBusy || d.fails % 12 === 11);
      // Sharing out: where one of the king's biddings has its share of dwarfs and another has not, the
      // work is looked for at the other first.
      let f: Found | null = null;
      // What the king has bidden comes before the coal and ore the dwarfs dig of themselves: that is for
      // when there is nothing of his to be got at.
      let own = 0;
      for (const k of this.seamMarks) if (w.dig.has(keyX(k), keyY(k), keyZ(k))) own++;
      // (Not looked for again at once by one who has just found none of it: that is a great deal of looking.)
      const bidden = own > 0 && (w.dig.total > own || this.sites.total > 0) && this.time - d.bidFail > 5;
      this.noSeams = bidden;
      const fair = this.time - d.fairFail > 6 ? this.fairAim(d) : null;
      if (fair) {
        this.sawBusy = false;
        this.viaRig = false;
        this.fairOn = true;
        const ax = Math.max(fair.x0, Math.min(fair.x1, d.x)), ay = Math.max(fair.y0, Math.min(fair.y1, d.y)), az = Math.max(fair.z0, Math.min(fair.z1, d.z));
        f = this.nav.find(d.x, d.y, d.z, this.goalJob, false, 4000, ax, ay, az);
        this.fairOn = false;
        this.searchNodes += this.nav.lastNodes;
        const log = (this.searchLog['job shared'] ??= [0, 0, 0]);
        log[0]++;
        log[1] += this.nav.lastNodes;
        if (f) fair.fails = 0;
        else {
          log[2]++;
          d.fairFail = this.time;
          fair.fails++;
          fair.until = this.time + Math.min(60, 8 * fair.fails);
        }
      }
      if (!f) f = this.wayTo(d, this.goalJob, 'job', w.dig, this.sites, d.fails % 3, wide, true);
      // (Before it turns to coal and ore of its own finding: what the king has bidden, and only the order of
      // the layers keeps it from - or those who wait would dig at the seams for ever, and never at that.)
      if (!f && bidden && !this.sawBusy && this.gated && this.loosen() && this.searchNodes < SEARCH_BUDGET) {
        f = this.wayTo(d, this.goalJob, 'job', w.dig, this.sites, d.fails % 3, wide, true);
      }
      this.noSeams = false;
      if (!f && bidden) {
        const busy = this.sawBusy;
        d.bidFail = this.time;
        f = this.wayTo(d, this.goalJob, 'job', w.dig, this.sites, d.fails % 3, wide, true);
        this.sawBusy = this.sawBusy || busy;
      }
      // Nothing, nobody seen at any, and work passed over because it was not its turn: where that has
      // stood still a while the order is let go a step, and it looks once more.
      if (!f && !this.sawBusy && this.gated && this.loosen() && this.searchNodes < SEARCH_BUDGET) {
        f = this.wayTo(d, this.goalJob, 'job', w.dig, this.sites, d.fails % 3, wide, true);
      }
      d.sawBusy = this.sawBusy;
      // The way there is by a ladder or a narrow place that enough are on their way through already: one
      // more would only stand in the line before it. It leaves that work to them, and looks again later.
      if (f && !this.viaRig && this.thronged(f.path)) {
        f = null;
        d.sawBusy = true;
        this.sawBusy = true;
        this.traffic.metered++;
      }
      if (f && (this.viaRig || (f.token === 1 && this.wantLadder)) && d.pack[R_LADDER] <= 0) {
        // The way wants ladders, and it has none: it goes for some, and looks again.
        this.fetchLadders(d);
        return;
      }
      if (f) {
        d.fails = 0;
        d.lost = 0;
        const cell = this.hit;
        if (f.token !== 11) this.claims.set(this.claimKey(cell), d.id);
        this.go(d, f.path);
        if (f.token === 1 || f.token === 6) {
          d.task = { kind: 'dig', cell, need: null, stage: 1, lift: f.token === 6, bid: this.bidOf(cell, false) };
          return;
        }
        const need = new Array(R_COUNT).fill(0);
        const task: Task = { kind: 'build', cell, need, stage: 0 };
        if (f.token === 2) {
          task.bid = this.bidOf(cell, true);
          const plan = this.builds.get(cell)!;
          for (const [k, n] of pieceCost(plan.piece, plan.id)) need[k] = n;
        } else if (f.token === 5) {
          task.kind = 'works';
          const want = this.worksNeed(this.structAt.get(cell)!, d);
          if (want) for (let k = 0; k < R_COUNT; k++) need[k] = want[k];
        } else if (f.token === 10) {
          task.kind = 'timber';
          const want = this.gateNeed(d);
          if (want) for (let k = 0; k < R_COUNT; k++) need[k] = want[k];
        } else if (f.token === 13) {
          task.kind = 'hall';
          const want = this.hallNeed(d);
          if (want) for (let k = 0; k < R_COUNT; k++) need[k] = want[k];
        } else if (f.token === 7) {
          task.kind = 'raze';
        } else if (f.token === 9) {
          task.kind = 'fell';
        } else if (f.token === 3) {
          task.kind = 'feed';
          const at = this.structAt.get(cell)!;
          const want = isRack(at.kind) ? this.rackNeed(at, d) : at.kind === 'brazier' ? this.bowlNeed(at, d) : at.kind === 'meet' ? this.caskNeed(at, d) : this.feedNeed(at, d);
          if (want) for (let k = 0; k < R_COUNT; k++) need[k] = want[k];
        } else if (f.token === 11) {
          task.kind = 'arm';
        } else if (f.token === 8) {
          task.kind = 'craft';
          const ri = Math.max(0, this.pickRecipe(d, this.structAt.get(cell)!.kind));
          const want = this.craftNeed(d, ri);
          for (let k = 0; k < R_COUNT; k++) need[k] = want[k];
          task.recipe = ri;
          task.left = this.craftCount;
        } else {
          task.kind = 'fuel';
          const l = this.lights.get(cell)!;
          need[R_COAL] = Math.min(LIGHT_CFG.holds - l.fuel, d.pack[R_COAL] + this.avail(R_COAL));
        }
        let missing = false;
        for (let k = 0; k < R_COUNT; k++) {
          const short = need[k] - d.pack[k];
          if (short > 0) {
            missing = true;
            d.res[k] = short;
            this.reserved[k] += short;
          }
        }
        task.stage = missing ? 0 : 1;
        d.task = task;
        // With something to fetch first, it goes nowhere yet.
        if (missing) this.go(d, []);
        return;
      }
      // What is left may be the steps that were left to climb out by: then a ladder is set up in their stead.
      // (And one who has come back with ladders for it goes on with it.)
      if ((this.time - this.wayWant < 12 || (this.wayPlan !== null && this.time - this.wayPlanAt < 120 && d.pack[R_LADDER] > 0)) && this.ladderWay(d)) return;
      d.fails++;
      // Work that another dwarf has in hand is not work that cannot be got at: nor is work that waits its turn.
      d.lost = this.sawBusy || this.gated ? 0 : d.lost + 1;
    }
    d.seen = this.workVersion;
    d.seenAt = this.time;
    if (d.load > 0 && (d.haulSeen !== this.storeVersion || this.time - d.haulAt > 30) && !(d.load === d.pack[R_LADDER] && this.wayLive())) {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return;
    }
    // With nothing else to do, it looks for coal or ore that shows in the mine.
    if (SEAMS.on && this.openSeams.size > 0 && this.time - this.seamAt >= SEAMS.every && this.markSeam(d)) {
      d.wait = 0.2;
      d.seen = -1;
      return;
    }
    d.wait = Math.min(6, 1 + d.fails * 0.7) + this.rng.next();
    // With nothing to do, it does not stand in the way of work that is planned.
    const k = cellKey(d.x, d.y, d.z);
    if ((this.builds.has(k) || this.builds.has(k + 65536) || w.dig.has(d.x, d.y - 1, d.z) || this.structAt.has(k)) && !this.stepAside(d, false)) this.clearOff(d);
  }

  /** Is something to be built where one standing in this cell stands? */
  private inPlan(x: number, y: number, z: number): boolean {
    const k = cellKey(x, y, z);
    const s = this.structAt.get(k) ?? this.structAt.get(k + 65536);
    if (s && !s.built) return true;
    const b = this.builds.get(k) ?? this.builds.get(k + 65536);
    return !!b && b.id >= 16;
  }

  /** Walk off to the nearest place where nothing is to be built, and that nobody has. Says whether it went. */
  private clearOff(d: Dwarf): boolean {
    d.offAt = this.time;
    if (this.searchNodes >= SEARCH_BUDGET) return false;
    const nav = this.nav, rides = nav.rides;
    const goal: GoalFn = (x, y, z) => (!this.inPlan(x, y, z) && !this.taken(x, y, z, d) && !this.world.dig.has(x, y - 1, z) ? 1 : 0);
    // (By no lift, if there is any other way: one who is to be gone from under the cage would stand there, and wait for it.)
    nav.rides = false;
    let f = nav.find(d.x, d.y, d.z, goal, false, 800);
    nav.rides = rides;
    this.searchNodes += nav.lastNodes;
    if (rides && (!f || f.path.length === 0)) {
      f = nav.find(d.x, d.y, d.z, goal, false, 800);
      this.searchNodes += nav.lastNodes;
    }
    if (!f || f.path.length === 0) return false;
    this.go(d, f.path);
    return true;
  }

  /** Does this way lead by a ladder, a stair or a way one cell wide that as many as it will bear are on their way through already? */
  private thronged(path: number[]): boolean {
    const load = this.loads();
    if (load.size === 0) return false;
    const w = this.world, nav = this.nav;
    for (let i = 0; i < path.length; i++) {
      const k = path[i];
      const n = load.get(k) ?? 0;
      if (n < DWARF.throng) continue;
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      const below = w.get(x, y - 1, z);
      if (CLIMB[w.get(x, y, z)] || CLIMB[below]) return true;
      if (n >= DWARF.throngWide && (isStairs(below) || nav.steps(x, y, z, false) <= 2)) return true;
    }
    return false;
  }

  /** How many are on their way through each cell, as far as eighty cells ahead of each of them. */
  private loads(): Map<number, number> {
    const load = this.load;
    if (this.loadAt === this.time) return load;
    this.loadAt = this.time;
    load.clear();
    for (const d of this.dwarfs) {
      if (d.pi >= d.path.length) continue;
      const path = d.path, end = Math.min(path.length, d.pi + 80);
      for (let i = d.pi; i < end; i++) load.set(path[i], (load.get(path[i]) ?? 0) + 1);
    }
    return load;
  }

  /**
   * Is this a place where one who stands about is in everybody's way? On a ladder or the top of one, on
   * a stair; where two or more are on their way through this very cell; and in a way one cell wide that
   * anybody at all is on the way through. (A quiet tunnel is as good a place to stand as any.)
   */
  private narrow(x: number, y: number, z: number): boolean {
    const w = this.world;
    const below = w.get(x, y - 1, z);
    if (CLIMB[w.get(x, y, z)] || CLIMB[below] || isStairs(below)) return true;
    const n = this.loads().get(cellKey(x, y, z)) ?? 0;
    if (n >= 2) return true;
    return n === 1 && this.nav.steps(x, y, z, false) <= 2;
  }

  /** And is this one where it would be in nobody's way: off the ladders and stairs, and off every way that anybody is going? */
  private roomy(x: number, y: number, z: number): boolean {
    const w = this.world;
    const below = w.get(x, y - 1, z);
    if (CLIMB[w.get(x, y, z)] || CLIMB[below] || isStairs(below)) return false;
    return !this.loads().has(cellKey(x, y, z));
  }

  /**
   * One with nothing to do, standing where it is in the way, walks off to the nearest place where it is
   * not - somewhere with room round it, that nobody has and nothing is planned for. Says whether it went.
   */
  private standClear(d: Dwarf): boolean {
    d.clearAt = this.time;
    // (Nor does it stand about in the gateway, where a gate hangs: its leaves would be held open for it.)
    const gateway = this.holdsGate(d.x, d.y, d.z);
    if (d.md > 0 || d.visitor || this.searchNodes >= SEARCH_BUDGET || !(gateway || this.narrow(d.x, d.y, d.z))) return false;
    const w = this.world;
    const f = this.nav.find(
      d.x, d.y, d.z,
      (x, y, z) => (!this.taken(x, y, z, d) && !this.inPlan(x, y, z) && !w.dig.has(x, y - 1, z) && !this.inWay(d, x, y, z) && this.roomy(x, y, z) && !this.holdsGate(x, y, z) ? 1 : 0),
      false, 700,
    );
    this.searchNodes += this.nav.lastNodes;
    if (!f || f.path.length === 0) return false;
    this.go(d, f.path);
    this.traffic.cleared++;
    return true;
  }

  /**
   * Step off to a place next to it that nobody is in or has laid claim to - and that is not in the way of
   * anything planned, if there is such a one. With `must`, any free place will do. Says whether it went.
   */
  private stepAside(d: Dwarf, must: boolean, from: Mover | null = null, drop = must): boolean {
    if (d.md > 0) return false;
    const nav = this.nav;
    if (this.hoists.length > 0 && nav.afloat(d.x, d.y, d.z)) {
      // (Aboard a lift, it moves over on the deck.)
      const s = this.hoistOf(d.x, d.y, d.z);
      if (s && this.shift(s, d, from ? from.x + 0.5 : d.x + 0.5, from ? from.z + 0.5 : d.z + 0.5)) return true;
    }
    const n = nav.steps(d.x, d.y, d.z, false);
    let pick = -1, seenFree = 0, spare = -1, seenSpare = 0;
    for (let i = 0; i < n; i++) {
      const x = nav.nx[i], y = nav.ny[i], z = nav.nz[i];
      if (this.taken(x, y, z, d) || this.inWay(d, x, y, z) || nav.afloat(x, y, z)) continue;
      const k = cellKey(x, y, z);
      // Out of the way of whoever it makes room for: not on along the way that one is going - unless there is nowhere else.
      let on = false;
      if (from) for (let j = from.pi; j < from.path.length && j < from.pi + 4 && !on; j++) on = from.path[j] === k;
      if (on || nav.apart.has(k) || this.builds.has(k) || this.builds.has(k + 65536) || this.world.dig.has(x, y - 1, z) || this.structAt.has(k) || this.holdsGate(x, y, z)) {
        if (this.rng.int(++seenSpare) === 0) spare = i;
        continue;
      }
      if (this.rng.int(++seenFree) === 0) pick = i;
    }
    if (pick < 0 && must) pick = spare;
    if (pick < 0) return false;
    // `steps` is used again by whatever is asked next: the place is noted first.
    const to = cellKey(nav.nx[pick], nav.ny[pick], nav.nz[pick]);
    if (drop && d.task) this.dropTask(d);
    this.go(d, [to]);
    this.workVersion++;
    return true;
  }

  // ---- doing it ----------------------------------------------------------------------------------------

  private inReach(d: Dwarf, x: number, y: number, z: number): boolean {
    if (Math.abs(x - d.x) > 1 || Math.abs(z - d.z) > 1) return false;
    const dy = y - d.y;
    if (dy >= DWARF.reachDown && dy <= DWARF.reachUp + d.up * DWARF.lift) return true;
    // A ladder is drawn up by its top by one who stands over it: that reaches an arm's length further down.
    return dy === DWARF.reachDown - 1 && this.unrigTop && cellKey(x, y, z) === this.unrig;
  }

  private faceTo(d: Dwarf, x: number, z: number): void {
    if (x !== d.x || z !== d.z) d.face = Math.atan2(x - d.x, z - d.z);
  }

  // ---- ladders of the dwarfs' own ------------------------------------------------------------------------

  /** The rung at which the one that is coming down is marked - its foot, or its top - or -1: for the save. */
  get unrigging(): number {
    return this.unrig;
  }

  get unriggingTop(): boolean {
    return this.unrig >= 0 && this.unrigTop;
  }

  /** From a save: which ladders are the dwarfs' own, and which of them was coming down. */
  /** From a save: the gate there was, and the one that was being built. (The rock itself is as the save has it.) */
  restoreGate(level: number, plan: { level: number; got: number[]; x?: number; y?: number } | null): void {
    this.gateLevel = Math.max(0, Math.min(GATES.length - 1, level));
    this.gatePlan = null;
    const px = plan?.x ?? this.way.x, py = plan?.y ?? this.way.y;
    const over = this.gates.find((g) => g.x === px && g.y === py);
    if (plan && plan.level === (over ? over.level + 1 : Math.max(1, this.gateLevel))) {
      const got = new Array(R_COUNT).fill(0);
      for (let k = 0; k < R_COUNT; k++) got[k] = plan.got[k] ?? 0;
      this.gatePlan = { level: plan.level, got, x: px, y: py };
      this.markGate();
      // (A game kept from before a gate came down to be built anew: it is down now.)
      if (over && over.level > 0 && over.shut) {
        this.bar(over, false);
        over.shut = false;
        over.swing = 1;
      }
    }
    if (this.gateLevel < 1) {
      this.gateShut = false;
      this.gateKept = false;
      this.gateSwing = 1;
    }
  }

  /** From a save: the ways in, as they were - the one everybody comes by first. */
  restoreWays(ways: readonly { x: number; y: number; level: number; shut: boolean; broken: boolean; old: boolean; remove: boolean }[]): void {
    this.gates = ways.slice(0, 2).map((s) => {
      const g = newWay(s.x, s.y);
      g.level = Math.max(0, Math.min(GATES.length - 1, s.level));
      g.shut = s.shut && g.level > 0;
      g.broken = s.broken && g.level > 0 && !g.shut;
      g.swing = g.shut ? 0 : 1;
      return g;
    });
    for (const g of this.gates) if (ways[this.gates.indexOf(g)].old) this.wayBorn(g);
    for (const g of this.gates) this.wayBorn(g);
    ways.forEach((s, i) => {
      const g = this.gates[i];
      if (!g || !s.remove || this.gates.length < 2) return;
      g.remove = true;
      const k = siteOf(g);
      this.sites.set(keyX(k), keyY(k), keyZ(k), true);
    });
  }

  /** For the save: is this the older of two ways in? */
  isOld(g: Way): boolean {
    return this.gates.some((o) => o !== g && this.wayBorn(o) > this.wayBorn(g));
  }

  restoreRigged(cells: number[], unrig: number, fromTop = false): void {
    const w = this.world;
    for (const k of cells) {
      const id = w.get(keyX(k), keyY(k), keyZ(k));
      if (isVoid(id) && (id & 0x7f) === LADDER) this.rigged.add(k);
    }
    if (unrig >= 0 && this.rigged.has(unrig) && w.dig.has(keyX(unrig), keyY(unrig), keyZ(unrig))) {
      this.unrig = unrig;
      this.unrigTop = fromTop;
      this.unrigAt = this.time;
    }
  }

  /** The lowest rung of the ladder of the dwarfs' own that a rung belongs to. */
  private footOf(key: number): number {
    while (this.rigged.has(key - 65536)) key -= 65536;
    return key;
  }

  /** Every rung of it, from the foot up. */
  private rungsOf(key: number): number[] {
    const out: number[] = [];
    for (let k = this.footOf(key); this.rigged.has(k); k += 65536) out.push(k);
    return out;
  }

  /** Is anybody on these rungs, or on the way over them? `but` is the one who asks. */
  private onRungs(rungs: number[], but: Dwarf | null): boolean {
    const foot = rungs[0], x = keyX(foot), z = keyZ(foot), y0 = keyY(foot), y1 = y0 + rungs.length;
    const over = new Set(rungs);
    over.add(foot + rungs.length * 65536);
    const on = (m: Mover): boolean => {
      if (m.x === x && m.z === z && m.y >= y0 && m.y <= y1) return true;
      for (let i = m.pi; i < m.path.length; i++) if (over.has(m.path[i])) return true;
      return false;
    };
    for (const d of this.dwarfs) if (d !== but && on(d)) return true;
    if (this.visitors.some(on)) return true;
    const k = this.king;
    return Math.floor(k.x) === x && Math.floor(k.z) === z && k.y >= y0 - 0.5 && k.y <= y1 + 0.5;
  }

  /**
   * Could these rungs go, and nobody be cut off by it - nor any place that is still wanted? Every place
   * that can be stepped to off them - at their foot, at their top, on the way - is gone over, as far as
   * one can walk from it without them. If all of it hangs together, they are not needed. If not, they are
   * all that joins the parts: the biggest part is home (a place too big to look all over is always that),
   * and they may go only if nobody is in any other part, and nothing there is wanted - no work, nothing
   * built to be used, nothing lying about. The answer is 1 if they may go, 0 if not for now, and 2 if not
   * for as long as the place stays as it is. `rungPart` says afterwards which part each place is in, and
   * `rungHome` which of them is home (-1: there is only one); `rungIdlers` are those who stand about with
   * nothing to do in a part that is not, and are all that keeps the rungs up.
   */
  private readonly rungPart = new Map<number, number>();
  private rungHome = -1;
  private rungIdlers: Dwarf[] = [];

  private spareRungs(rungs: number[]): 0 | 1 | 2 {
    const nav = this.nav, w = this.world;
    const foot = rungs[0], top = foot + rungs.length * 65536;
    const barred = new Set(rungs);
    barred.add(top);
    const part = this.rungPart;
    part.clear();
    this.rungHome = -1;
    this.rungIdlers.length = 0;
    // Where one steps off them.
    const exits: number[] = [];
    for (const c of barred) {
      const x = keyX(c), y = keyY(c), z = keyZ(c);
      if (!nav.fits(x, y, z)) continue;
      const n = nav.steps(x, y, z, false);
      for (let i = 0; i < n; i++) {
        const k = cellKey(nav.nx[i], nav.ny[i], nav.nz[i]);
        if (!barred.has(k)) exits.push(k);
      }
    }
    // The parts: each exit is gone over as far as one can walk from it. One that runs into a part
    // already gone over is of that part.
    const cells: number[][] = [];
    const big: boolean[] = [];
    let looked = 0;
    for (const e of exits) {
      if (part.has(e)) continue;
      const idx = cells.length;
      const mine = [e];
      part.set(e, idx);
      let into = -1, over = false;
      for (let q = 0; q < mine.length && into < 0; q++) {
        if (++looked > 4000) {
          over = true;
          break;
        }
        const c = mine[q];
        const n = nav.steps(keyX(c), keyY(c), keyZ(c), false);
        for (let i = 0; i < n; i++) {
          const k = cellKey(nav.nx[i], nav.ny[i], nav.nz[i]);
          if (barred.has(k)) continue;
          const was = part.get(k);
          if (was === undefined) {
            part.set(k, idx);
            mine.push(k);
          } else if (was !== idx) {
            into = was;
            break;
          }
        }
      }
      if (into >= 0) {
        for (const c of mine) part.set(c, into);
        for (const c of mine) cells[into].push(c);
        continue;
      }
      cells.push(mine);
      big.push(over);
      // Two places too big to look all over: both are wanted, and these rungs may be all that joins them.
      if (over && big.indexOf(true) !== idx) return 2;
      if (over) looked = 0;
    }
    // Somebody somewhere below, near by, in no part that was gone over, and shut in where it is - under
    // a foot that hangs, it may be: for all one knows these rungs are its way back.
    const lx = keyX(foot), ly = keyY(foot), lz = keyZ(foot), lt = keyY(top);
    for (const d of this.dwarfs) {
      if (part.has(cellKey(d.x, d.y, d.z)) || (d.md > 0 && part.has(cellKey(d.fx, d.fy, d.fz)))) continue;
      if (d.y < lt && d.y > ly - 24 && Math.abs(d.x - lx) <= 8 && Math.abs(d.z - lz) <= 8 && this.walkable(cellKey(d.x, d.y, d.z), 700, false, this.wayReal)) return 0;
    }
    if (cells.length <= 1) return 1;
    let home = big.indexOf(true);
    if (home < 0) {
      home = 0;
      for (let i = 1; i < cells.length; i++) if (cells[i].length > cells[home].length) home = i;
    }
    this.rungHome = home;
    // Nobody in any other part - nor anything to do there, to use or to fetch.
    let waits = false, lasting = false;
    const k = this.king;
    const kingAt = part.get(cellKey(Math.floor(k.x), Math.floor(k.y + 0.01), Math.floor(k.z)));
    if (kingAt !== undefined && kingAt !== home) return 0;
    for (const v of this.visitors) {
      const at = part.get(cellKey(v.x, v.y, v.z));
      if (at !== undefined && at !== home) return 0;
    }
    for (const d of this.dwarfs) {
      const at = part.get(cellKey(d.x, d.y, d.z)) ?? (d.md > 0 ? part.get(cellKey(d.fx, d.fy, d.fz)) : undefined);
      if (at === undefined || at === home) continue;
      if (!d.task && d.md <= 0 && d.pi >= d.path.length && !d.armed) this.rungIdlers.push(d);
      else waits = true;
    }
    for (let p = 0; p < cells.length; p++) {
      if (p === home) continue;
      let x0 = WX, y0 = WY, z0 = WZ, x1 = 0, y1 = 0, z1 = 0;
      for (const c of cells[p]) {
        const x = keyX(c), y = keyY(c), z = keyZ(c);
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
        // What lies about there is to be fetched first - and a ladder of their own that stands there is
        // to come down first: a string of them down into a hole is drawn up from the bottom.
        if (this.heaps.has(c) || (this.rigged.has(c) && !barred.has(c))) waits = true;
      }
      if (w.dig.any(x0 - 1, y0 - 1, z0 - 1, x1 + 1, y1 + 3, z1 + 1) || this.sites.any(x0 - 1, y0 - 1, z0 - 1, x1 + 1, y1 + 3, z1 + 1)) waits = true;
      for (const s of this.structs.values()) {
        if (s.kind !== 'market' && s.x + s.sx > x0 - 1 && s.x <= x1 + 1 && s.z + s.sz > z0 - 1 && s.z <= z1 + 1 && s.y + s.h > y0 - 1 && s.y <= y1 + 3) lasting = true;
      }
      for (const c of this.lights.keys()) {
        const x = keyX(c), y = keyY(c), z = keyZ(c);
        if (x >= x0 - 1 && x <= x1 + 1 && z >= z0 - 1 && z <= z1 + 1 && y >= y0 - 1 && y <= y1 + 3) lasting = true;
      }
    }
    if (lasting) {
      this.rungIdlers.length = 0;
      return 2;
    }
    if (waits) {
      this.rungIdlers.length = 0;
      return 0;
    }
    return this.rungIdlers.length > 0 ? 0 : 1;
  }

  /** A place to take a ladder down from: on a floor beside it, in the part that is home. From its foot (0), from its top (1) - or nowhere (-1). */
  private rungStand(rungs: number[]): number {
    const nav = this.nav, part = this.rungPart, home = this.rungHome;
    const foot = rungs[0], x = keyX(foot), z = keyZ(foot), y = keyY(foot), yTop = y + rungs.length - 1;
    // (A place that is got to from these rungs as they are - and where they join two parts, one in the
    // part that is kept: nobody goes down a hole to take away its own way out of it.)
    const ok = (ax: number, ay: number, az: number): boolean => nav.stands(ax, ay, az) && (home < 0 ? part.has(cellKey(ax, ay, az)) : part.get(cellKey(ax, ay, az)) === home);
    for (let i = 0; i < 8; i++) {
      const ax = x + RING_X[i], az = z + RING_Z[i];
      for (let ly = y; ly >= y - 2; ly--) if (ok(ax, ly, az)) return 0;
    }
    for (let i = 0; i < 8; i++) for (let up = 1; up <= 2; up++) if (ok(x + RING_X[i], yTop + up, z + RING_Z[i])) return 1;
    // Or on the foot of the next ladder over it, where there is a rung's gap between the two.
    if (CLIMB[this.world.get(x, yTop + 2, z)] === 1 && ok(x, yTop + 2, z)) return 1;
    return -1;
  }

  /**
   * Ladders the dwarfs put up for themselves come down again when the work they were put up for is done:
   * once a second the one that has gone longest unwanted is looked at. It is wanted while anybody is on
   * it or on the way over it, and while there is anything to dig or to build near it, over it or under
   * it. One that is spared is marked - at its foot, or at its top where it goes down into a place that
   * is left - and the next dwarf with nothing better to do takes it down whole from there, and carries
   * it back to the stores. Those who stand about idle where it leads are called out first.
   */
  private tidyRungs(): void {
    if (this.rigged.size === 0) return;
    const w = this.world;
    if (this.unrig >= 0) {
      const ux = keyX(this.unrig), uy = keyY(this.unrig), uz = keyZ(this.unrig);
      // It is coming down. If nobody has got to it in a good while, it is left where it is for now.
      if (this.rigged.has(this.unrig) && w.dig.has(ux, uy, uz) && this.time - this.unrigAt < 90) return;
      if (w.dig.set(ux, uy, uz, false)) this.removals.delete(this.unrig);
      if (this.rigged.has(this.unrig)) this.rungUse.set(this.footOf(this.unrig), this.time + DWARF.rungLeave);
      this.unrig = -1;
      this.planVersion++;
      return;
    }
    // (The lowest first: a string of them down into a hole is drawn up from the bottom.)
    let pick = -1, since = Infinity;
    for (const key of this.rigged) {
      if (this.rigged.has(key - 65536)) continue;
      const used = this.rungUse.get(key) ?? 0;
      if (this.time - used >= DWARF.rungIdle && (pick < 0 || keyY(key) < keyY(pick) || (keyY(key) === keyY(pick) && used < since))) {
        since = used;
        pick = key;
      }
    }
    if (pick < 0) return;
    const rungs = this.rungsOf(pick);
    const x = keyX(pick), y = keyY(pick), z = keyZ(pick), top = y + rungs.length - 1;
    // Wanted still: by one who is on it, by work that is reached from it - or it is part of a way that is
    // being made out of a hole.
    const plan = this.time - this.wayPlanAt < 120 ? this.wayPlan : null;
    let way = false;
    if (plan) for (const p of plan) if (keyX(p) === x && keyZ(p) === z) way = true;
    // (When ladders are short, work near by does not keep one up that leads to none of it.)
    const short = this.time - this.ladderShort < 60;
    // (Nor does it keep one up that stands where a piece is to be set, once nothing else there can be: it is in the way.)
    const inWay = this.rungInWay(rungs);
    if (way || this.onRungs(rungs, null) || (!short && !inWay && (w.dig.any(x - 3, y - 12, z - 3, x + 3, top + 12, z + 3) || this.sites.any(x - 3, y - 12, z - 3, x + 3, top + 12, z + 3)))) {
      this.rungUse.set(pick, this.time);
      return;
    }
    const spare = this.spareRungs(rungs);
    if (spare !== 1) {
      this.rungUse.set(pick, this.time + (spare === 2 ? DWARF.rungLeave : DWARF.rungIdle));
      // Nothing keeps it up but those who stand about where it leads: out they come.
      if (spare === 0 && this.rungIdlers.length > 0) this.callOut(rungs);
      return;
    }
    // Somewhere to take it down from: the floor beside its foot - or beside its top.
    const from = this.rungStand(rungs);
    if (from < 0) {
      // Nowhere to take it down from by hand. One that hangs over a floor is hooked loose, and picked up there.
      if (!this.letGo(rungs)) this.rungUse.set(pick, this.time + DWARF.rungLeave);
      return;
    }
    const mark = from === 1 ? pick + (rungs.length - 1) * 65536 : pick;
    w.dig.set(x, keyY(mark), z, true);
    this.removals.add(mark);
    this.unrig = mark;
    this.unrigTop = from === 1;
    this.unrigAt = this.time;
    this.planVersion++;
    this.workVersion++;
  }

  /**
   * Does a ladder of the dwarfs' own stand in the way of what is to be built: in a cell a piece is
   * planned for, with no piece near it left that could be set as things are - and nothing to dig there?
   */
  private rungInWay(rungs: number[]): boolean {
    let own = false;
    for (const k of rungs) if (this.builds.has(k)) own = true;
    if (!own) return false;
    const x = keyX(rungs[0]), y = keyY(rungs[0]), z = keyZ(rungs[0]), top = y + rungs.length - 1;
    if (this.world.dig.any(x - 3, y - 12, z - 3, x + 3, top + 12, z + 3)) return false;
    for (const [k, plan] of this.builds) {
      const px = keyX(k), py = keyY(k), pz = keyZ(k);
      if (px < x - 3 || px > x + 3 || pz < z - 3 || pz > z + 3 || py < y - 12 || py > top + 12) continue;
      if (this.canPlace(plan, px, py, pz)) return false;
    }
    return true;
  }

  /**
   * A ladder of the dwarfs' own that is wanted no more and hangs where nobody can get at it - high on a
   * wall, when what was stood on to put it up has been dug away: it is let go, and lies on the floor
   * under it to be carried in. False if there is no floor under it to fall to.
   */
  private letGo(rungs: number[]): boolean {
    const w = this.world, nav = this.nav;
    const x = keyX(rungs[0]), z = keyZ(rungs[0]);
    let y = keyY(rungs[0]);
    if (!PASS[w.get(x, y - 1, z)]) return false;
    while (y > 2 && y > keyY(rungs[0]) - 60 && PASS[w.get(x, y - 1, z)] && !CLIMB[w.get(x, y - 1, z)]) y--;
    if (!nav.floor(x, y, z) || !nav.fits(x, y, z)) return false;
    let n = 0;
    for (let i = rungs.length - 1; i >= 0; i--) {
      const k = rungs[i];
      const id = w.get(keyX(k), keyY(k), keyZ(k));
      if (!isVoid(id) || (id & 0x7f) !== LADDER) continue;
      w.set(keyX(k), keyY(k), keyZ(k), AIR | (id & DUG));
      n++;
    }
    if (n > 0) this.layDown(x, y, z, R_LADDER, n);
    this.planVersion++;
    return true;
  }

  /** Those who stand about with nothing to do where a ladder of their own leads, and nowhere else, come out by it: then it can come down. */
  private callOut(rungs: number[]): void {
    const nav = this.nav, part = this.rungPart, home = this.rungHome;
    for (const d of this.rungIdlers) {
      if (d.task || d.md > 0 || d.pi < d.path.length || d.visitor) continue;
      // (On rock, that is: the top of the next ladder up is no place to stand about - it would come down again.)
      const goal: GoalFn = (x, y, z) => (part.get(cellKey(x, y, z)) === home && SOLID[this.world.get(x, y - 1, z)] === 1 && !CLIMB[this.world.get(x, y, z)] && !this.taken(x, y, z, d) ? 1 : 0);
      const f = nav.find(d.x, d.y, d.z, goal, false, 1500, keyX(rungs[0]), keyY(rungs[0]) + rungs.length, keyZ(rungs[0]));
      this.searchNodes += nav.lastNodes;
      if (f && f.path.length > 0) {
        this.go(d, f.path);
        d.wait = 0;
      }
    }
    this.rungIdlers.length = 0;
  }

  /** A ladder of the dwarfs' own is taken down whole, from its foot: every rung of it, into the bag of the one who does it. */
  private takeDown(d: Dwarf, key: number): void {
    const w = this.world;
    const rungs = this.rungsOf(key);
    this.unrig = -1;
    if (w.dig.set(keyX(key), keyY(key), keyZ(key), false)) this.removals.delete(key);
    this.planVersion++;
    // Somebody has got on to it meanwhile: not now, then.
    if (rungs.length === 0 || this.onRungs(rungs, d)) {
      this.rungUse.set(key, this.time);
      return;
    }
    // (From the top down: each rung stands on the one under it.)
    let n = 0;
    for (let i = rungs.length - 1; i >= 0; i--) {
      const k = rungs[i];
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      const id = w.get(x, y, z);
      if (!isVoid(id) || (id & 0x7f) !== LADDER) continue;
      w.set(x, y, z, AIR | (id & DUG));
      n++;
    }
    const take = Math.max(0, Math.min(n, DWARF.pack - d.load));
    if (take > 0) this.give(d, R_LADDER, take);
    if (n > take) this.layDown(d.x, d.y, d.z, R_LADDER, n - take);
  }

  /** Begin making a ladder fast in a cell. */
  private startRig(d: Dwarf, cell: number): void {
    d.act = A_RIG;
    d.work = DWARF.rig;
    d.workCell = cell;
  }

  private doDig(d: Dwarf, t: Task): void {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    if (t.lift && d.up === 0) {
      // Out of reach, until somebody comes to stand under it: it calls, and waits.
      if (!this.digOk(x, y, z, d) || Math.abs(x - d.x) > 1 || Math.abs(z - d.z) > 1 || y - d.y !== DWARF.reachUp + DWARF.lift || !PASS[this.world.get(d.x, d.y + 2, d.z)]) {
        this.dropTask(d);
        return;
      }
      let c = this.calls.get(d.id);
      if (!c) {
        c = { x: d.x, y: d.y, z: d.z, at: this.time, helper: -1 };
        this.calls.set(d.id, c);
        this.workVersion++;
      }
      d.act = A_IDLE;
      this.faceTo(d, x, z);
      if (this.time - c.at > DWARF.liftWait) {
        // Nobody came. It leaves that cell be for a while, and does something else.
        this.keepFor(t.cell, 20);
        this.dropTask(d);
        d.fails++;
        d.lost++;
        d.wait = 2;
      }
      return;
    }
    if (!this.inReach(d, x, y, z) || !this.digOk(x, y, z, d)) {
      this.dropTask(d);
      return;
    }
    if (x === d.x && z === d.z && y === d.y - 1) {
      if (!this.underOk(d.x, d.y, d.z, d)) {
        this.dropTask(d);
        d.wait = 0.4;
        return;
      }
      // The step under a ladder's foot goes only with a ladder in the bag to hang in its place.
      if (this.rigUnder && d.pack[R_LADDER] <= 0) {
        this.dropTask(d);
        d.wait = 0.5;
        return;
      }
      // Where dropping with the rock would cut it off, it makes a ladder fast and hangs on to that.
      if (this.mustRig) {
        if (d.pack[R_LADDER] > 0 && this.nav.canRig(d.x, d.y, d.z)) this.startRig(d, cellKey(d.x, d.y, d.z));
        else {
          this.dropTask(d);
          d.wait = 0.5;
        }
        return;
      }
    } else if (!this.mayDig(d.x, d.y, d.z, x, y, z)) {
      this.dropTask(d);
      d.wait = 0.4;
      return;
    }
    const barred = this.bars(t.cell, x, y, z);
    if (barred) {
      // Rock that is still to be dug would come down with it: that goes first - unless it has been left
      // a good while and nobody could get at it. Then down it comes.
      this.keepBarred(t.cell, barred, d);
      this.dropTask(d);
      d.wait = 0.4;
      return;
    }
    const id = this.world.get(x, y, z);
    this.faceTo(d, x, z);
    d.act = A_DIG;
    d.workCell = t.cell;
    d.work = Math.max(0.3, (isVoid(id) ? 0.5 : HARD[id]) * (1 + (GROUND - y) / 2500));
  }

  private digCell(d: Dwarf | null, key: number): void {
    const w = this.world;
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    const id = w.real(x, y, z);
    w.dig.set(x, y, z, false);
    this.removals.delete(key);
    this.layerDone(key, false);
    // (Dug by the king himself, it is nobody's any more: whoever was coming for it finds it gone.)
    if (!d || this.claims.get(key) === d.id) this.claims.delete(key);
    if ((id & 0x7f) === CAVERN) {
      this.openCavern(x, y, z);
      return;
    }
    if (isVoid(id)) {
      if (!d) return;
      // What was hung or made fast there comes down whole, and goes back to the stores.
      const b = id & 0x7f;
      if (b === TORCH || b === TORCH_OUT) this.give(d, R_TORCH, 1);
      else if (b === LANTERN || b === LANTERN_OUT) this.give(d, R_LANTERN, 1);
      else if (b === LADDER) {
        if (key === this.unrig) {
          this.takeDown(d, key);
          return;
        }
        this.give(d, R_LADDER, 1);
      }
      if (b !== AIR) w.set(x, y, z, AIR | (id & DUG));
      this.planVersion++;
      return;
    }
    if (!DIGGABLE[id]) return;
    const stair = this.carve.get(key);
    if (stair !== undefined) {
      this.carve.delete(key);
      w.set(x, y, z, stair);
    } else {
      const kind = YIELD[id];
      // A cell of coal or of ore gives more than one; so does a pillar, which took two to build.
      const n = kind === R_COAL || kind === R_ORE ? SEAM_GIVES : plain(id) === PILLAR || isBigPillar(id) ? 2 : 1;
      if (kind >= 0) {
        if (d) this.give(d, kind, n);
        else {
          // What the king digs he lets lie at his feet: the dwarfs carry it off.
          const k = this.king;
          this.layDown(Math.floor(k.x), Math.floor(k.y + 0.01), Math.floor(k.z), kind, n);
        }
      }
      const own = !!d && x === d.x && z === d.z && y === d.y - 1;
      w.set(x, y, z, AIR | DUG);
      // The rock it stood on is gone: down it steps with it, unless it hangs on a ladder.
      if (d && own && !CLIMB[w.get(d.x, d.y, d.z)] && this.nav.floor(x, y, z)) {
        d.fx = d.x;
        d.fy = d.y;
        d.fz = d.z;
        this.putAt(d, d.x, d.y - 1, d.z);
        d.mt = 0;
        d.md = 0.25;
        this.go(d, []);
      }
    }
    this.dug++;
    this.events.push({ type: 'dig', x, y, z, id });
  }

  /** Take from a stockpile or a furnace's plate what the dwarf still needs, and a little over if it is building. */
  private takeFrom(d: Dwarf, key: number, need: number[], extra: number): void {
    const h = this.heaps.get(key);
    if (h) {
      for (let k = 0; k < R_COUNT; k++) {
        let want = need[k] - d.pack[k];
        if (want <= 0 || h[k] <= 0) continue;
        if (k === R_ROCK || k === R_STONE) want += Math.max(0, Math.min(extra, DWARF.pack - d.load - want, this.avail(k)));
        const n = this.pickUp(key, k, want);
        this.give(d, k, n);
        const r = Math.min(d.res[k], n);
        d.res[k] -= r;
        this.reserved[k] -= r;
      }
      return;
    }
    const p = this.piles.get(key);
    if (p) {
      const k = p.gold ? R_GOLD : p.kind;
      let want = need[k] - d.pack[k];
      if (want <= 0) return;
      if (k === R_ROCK || k === R_STONE) want += Math.max(0, Math.min(extra, DWARF.pack - d.load - want, this.avail(k)));
      const h = p.gold ? this.hoardAt(key) : null;
      const n = Math.min(want, h ? h.n : p.n, this.roomIn(d, k));
      // (Off the treasury's pile coins are taken wherever one comes to it: it sinks by that much.)
      if (h) this.heapCoins(h, h.n - n);
      else p.n -= n;
      this.total[k] -= n;
      this.give(d, k, n);
      const r = Math.min(d.res[k], n);
      d.res[k] -= r;
      this.reserved[k] -= r;
      // (A place of the treasury stays one, empty or not.)
      if (p.n === 0 && !p.gold) {
        this.bareCells++;
        p.kind = -1;
      }
      this.storeVersion++;
      this.workVersion++;
      return;
    }
    const f = this.structAt.get(key);
    const def = f && SMELT[f.kind];
    if (f && def) {
      // Off its plate: bars, stone, nuggets - or coins out of the mint's chest.
      const k = def.out;
      const n = Math.min(need[k] - d.pack[k], f.made, this.roomIn(d, k));
      if (n > 0) {
        f.made -= n;
        this.total[k] -= n;
        this.give(d, k, n);
        const r = Math.min(d.res[k], n);
        d.res[k] -= r;
        this.reserved[k] -= r;
        this.storeVersion++;
        this.structVersion++;
      }
      if (f.made === 0) this.eachBase(f, (px, pz) => this.stores.set(px, f.y, pz, false));
    }
  }

  /** A way to a place the task's cell can be worked at from: within reach of it, and outside what is being built. */
  private wayToSite(d: Dwarf, t: Task): Found | null {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    const s = this.structAt.get(t.cell);
    const goal: GoalFn = (px, py, pz) =>
      Math.abs(px - x) <= 1 && Math.abs(pz - z) <= 1 && y - py >= DWARF.reachDown && y - py <= DWARF.reachUp && !(px === x && pz === z && (y === py || y === py + 1)) &&
      (!s || this.structAt.get(cellKey(px, py, pz)) !== s) && !this.taken(px, py, pz, d)
        ? 1
        : 0;
    let f = this.nav.find(d.x, d.y, d.z, goal, false, 9000, x, y, z);
    this.searchNodes += this.nav.lastNodes;
    if (!f && d.pack[R_LADDER] > 0) {
      f = this.nav.find(d.x, d.y, d.z, goal, true, 5000, x, y, z);
      this.searchNodes += this.nav.lastNodes;
    }
    return f;
  }

  private doSupply(d: Dwarf, t: Task): void {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    const need = t.need!;
    if (t.stage === 0) {
      let missing = false;
      for (let k = 0; k < R_COUNT; k++) if (need[k] > d.pack[k]) missing = true;
      if (!missing) {
        if (t.kind === 'ladders') {
          // It has its ladders: now for the work they were wanted for.
          this.dropTask(d);
          d.wait = 0;
          if (this.wayLive()) this.ladderWay(d, true);
          return;
        }
        if (this.searchNodes >= SEARCH_BUDGET) return;
        const f = this.wayToSite(d, t);
        if (!f) {
          this.dropTask(d);
          d.wait = 2;
          return;
        }
        this.go(d, f.path);
        t.stage = 1;
        return;
      }
      this.seeker = d;
      this.seekNeed = need;
      if (this.sourceAt(d.x, d.y, d.z)) {
        // More stone than this one piece needs, if there is more of the same to build.
        const extra = t.kind === 'build' && this.builds.size > 1 ? DWARF.pack : 0;
        const before = d.load;
        this.takeFrom(d, this.hit, need, extra);
        if (d.load === before) {
          this.dropTask(d);
          d.wait = 1;
        }
        return;
      }
      if (this.searchNodes >= SEARCH_BUDGET) return;
      const f = this.wayTo(d, this.goalSource, 'fetch', this.stores, null, 0, d.fails % 2 === 1, false);
      if (!f) {
        if (t.kind === 'ladders') {
          d.ladderFail = this.time;
          d.wayT = -1000;
          this.ladderShort = this.time;
        }
        this.dropTask(d);
        d.fails++;
        d.lost++;
        d.wait = 3;
        return;
      }
      this.go(d, f.path);
      return;
    }
    if (t.stage === 1) {
      if (!this.inReach(d, x, y, z) || !this.siteOk(x, y, z, d, d.x, d.y, d.z)) {
        this.dropTask(d);
        return;
      }
      this.faceTo(d, x, z);
      d.workCell = t.cell;
      if (t.kind === 'fell') {
        // A stroke of the axe at a time: what is done stays done if it is called away.
        d.act = A_FELL;
        d.work = FELL_STROKE;
        return;
      }
      if (t.kind === 'tend') {
        // A spell at the fire: raking it, and looking to it.
        d.act = A_TEND;
        d.work = KEEP.tend;
        t.stage = 2;
        return;
      }
      const at = t.kind === 'craft' ? this.structAt.get(t.cell) : undefined;
      if (at && at.kind === 'smithy') {
        // The armourer's work is long, and is done a spell at a time: what is done stays done.
        const ri = t.recipe ?? 0, r = RECIPES[ri];
        if (at.held === 0) {
          // The makings go on to the bench, and the piece is begun.
          for (const [k, n] of r.cost) {
            if (d.pack[k] < n) {
              this.dropTask(d);
              return;
            }
          }
          for (const [k, n] of r.cost) {
            d.pack[k] -= n;
            d.load -= n;
          }
          at.held = ri + 1;
          at.t = 0;
          this.structVersion++;
        }
        d.act = A_BUILD;
        d.work = Math.max(0.1, Math.min(SMITH_SPELL, RECIPES[at.held - 1].work - at.t));
        t.left = d.work;
        t.stage = 2;
        return;
      }
      d.act = A_BUILD;
      d.work =
        t.kind === 'build' ? PIECES[this.builds.get(t.cell)!.piece].work
        : t.kind === 'works' ? this.worksTime(this.structAt.get(t.cell)!, d)
        : t.kind === 'craft' ? RECIPES[t.recipe ?? 0].work
        : t.kind === 'timber' ? GATE.work
        : t.kind === 'hall' ? HALL.work
        : t.kind === 'raze' ? 2.5
        : t.kind === 'arm' ? ARMS.take
        : 0.8;
      t.stage = 2;
    }
  }

  /** How long a dwarf is at something that is being built: the whole of the building if this load is the last of it, a moment if not. */
  private worksTime(s: Struct, d: Dwarf): number {
    for (const [k, n] of STRUCTS[s.kind].cost) if (s.got[k] + d.pack[k] < n) return 1.2;
    return STRUCTS[s.kind].work;
  }

  private finishSupply(d: Dwarf, t: Task): void {
    const key = t.cell;
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    const need = t.need!;
    if (t.kind === 'build') {
      const plan = this.builds.get(key);
      if (!plan || !this.canPlace(plan, x, y, z)) {
        this.dropTask(d);
        return;
      }
      const solid = plan.id >= 16;
      if (solid && this.someoneIn(x, y, z, null)) {
        this.kingAside(x, y, z);
        // Somebody is standing where it goes: wait for them to move on - but not for ever, in case they
        // are waiting for this one in the same way.
        t.left = (t.left ?? 0) + 1;
        if (t.left > 5) {
          this.dropTask(d);
          this.stepAside(d, false);
          d.wait = 1 + this.rng.next() * 2;
          return;
        }
        d.act = A_BUILD;
        d.work = 0.5;
        return;
      }
      for (const [k, n] of pieceCost(plan.piece, plan.id)) {
        if (d.pack[k] < n) {
          this.dropTask(d);
          return;
        }
      }
      for (const [k, n] of pieceCost(plan.piece, plan.id)) {
        d.pack[k] -= n;
        d.load -= n;
      }
      this.builds.delete(key);
      this.sites.set(x, y, z, false);
      this.layerDone(key, true);
      const was = this.world.get(x, y, z);
      if (solid) this.world.set(x, y, z, plan.id);
      else {
        this.world.set(x, y, z, plan.id | (was & DUG));
        if (plan.id !== LADDER) this.lights.set(key, { kind: plan.id, fuel: 0, burn: plan.id === TORCH ? LIGHT_CFG.torchBurn : LIGHT_CFG.lanternBurn, lit: true });
      }
      this.planVersion++;
      this.events.push({ type: 'built', x, y, z, piece: plan.piece });
    } else if (t.kind === 'works') {
      const s = this.structAt.get(key);
      if (!s || s.built) {
        this.dropTask(d);
        return;
      }
      if (this.someoneInside(s)) {
        t.left = (t.left ?? 0) + 1;
        if (t.left > 8) {
          this.dropTask(d);
          d.wait = 1 + this.rng.next() * 2;
          return;
        }
        d.act = A_BUILD;
        d.work = 0.5;
        return;
      }
      // What it brought goes into it; and when all of it is there, it stands.
      let left = 0;
      for (const [k, n] of STRUCTS[s.kind].cost) {
        const give = Math.max(0, Math.min(d.pack[k], n - s.got[k]));
        d.pack[k] -= give;
        s.got[k] += give;
        left += n - s.got[k];
      }
      this.weigh(d);
      this.dropTask(d);
      this.planVersion++;
      if (left > 0) {
        this.workVersion++;
        return;
      }
      s.got.fill(0);
      this.raise(s);
      this.events.push({ type: 'works', x: s.x, y: s.y, z: s.z, kind: s.kind });
      return;
    } else if (t.kind === 'timber') {
      // What it brought goes into the gate; and when all of it is there, the gate stands.
      const plan = this.gatePlan;
      this.dropTask(d);
      if (!plan) return;
      let left = 0;
      for (const [k, n] of GATES[plan.level].cost) {
        const give = Math.max(0, Math.min(d.pack[k], n - plan.got[k]));
        d.pack[k] -= give;
        d.load -= give;
        plan.got[k] += give;
        left += n - plan.got[k];
      }
      this.planVersion++;
      if (left > 0) this.events.push({ type: 'timber', level: plan.level });
      else {
        this.raiseGate(plan.level, plan.x, plan.y);
        this.events.push({ type: 'gateBuilt', level: plan.level, moved: this.gates.length > 1 });
      }
      return;
    } else if (t.kind === 'hall') {
      // What it brought goes into the hall; and when all of it is there, the hall stands.
      const plan = this.hallPlan;
      this.dropTask(d);
      if (!plan) return;
      let left = 0;
      for (const [k, n] of HALLS[plan.level].cost) {
        const give = Math.max(0, Math.min(d.pack[k], n - plan.got[k]));
        d.pack[k] -= give;
        plan.got[k] += give;
        left += n - plan.got[k];
      }
      this.weigh(d);
      this.planVersion++;
      this.structVersion++;
      if (left > 0) {
        this.workVersion++;
        this.events.push({ type: 'hall', level: plan.level, done: false });
      } else this.raiseHall(plan.level);
      return;
    } else if (t.kind === 'raze') {
      const s = this.structAt.get(key);
      this.dropTask(d);
      const way = s ? undefined : this.gates.find((g) => g.remove && siteOf(g) === key);
      if (way) this.dropWay(way);
      if (s && s.built && s.remove) {
        // The stone of it is carried off, and whatever lay on a furnace's plate.
        let stone = 0;
        for (const [k, n] of STRUCTS[s.kind].cost) if (k === R_ROCK) stone = n;
        this.give(d, R_ROCK, Math.max(0, Math.min(stone, DWARF.pack - d.load)));
        this.raze(s);
      }
      return;
    } else if (t.kind === 'arm') {
      // A set off the rack, and on: armour, shield and spear. Or, when they are to go unarmed, back on to it.
      const s = this.structAt.get(key);
      if (s && this.armAt(s, d)) {
        const on = d.called;
        for (let i = 0; i < 3; i++) {
          if (on) this.offRack(s, i);
          // No room on any rack: the thing is set down before this one, and goes to the stores with what else lies about.
          else if (!this.onRack(s, i)) this.layDown(d.x, d.y, d.z, ARMS.kinds[i], 1);
        }
        // What it had in its arms is set down: there is a shield on one of them now, and a spear in the other hand.
        if (on && d.load > 0) this.unload(d);
        d.armed = on;
        d.rank = 0;
        d.slot = -1;
        // One more in the block, or one fewer: it closes up.
        this.ranks();
        this.events.push({ type: 'armed', x, y, z, on });
        this.structVersion++;
        this.workVersion++;
        this.tendRacks();
      }
    } else if (t.kind === 'feed') {
      const f = this.structAt.get(key);
      const def = f && SMELT[f.kind];
      if (f && isRack(f.kind)) {
        // What it brought stands on the rack, as far as there is room; the rest stays in its pack.
        for (let i = 0; i < 3; i++) {
          const k = ARMS.kinds[i];
          const put = Math.max(0, Math.min(d.pack[k], this.rackTakes(f, i)));
          f.arms[i] += put;
          d.pack[k] -= put;
        }
        this.weigh(d);
        this.structVersion++;
        this.workVersion++;
        this.tendRacks();
      } else if (f && f.kind === 'brazier') {
        // Coal into the bowl; and if the fire was out, it is lit again of the first piece.
        const n = Math.max(0, Math.min(d.pack[R_COAL], need[R_COAL], LIGHT_CFG.bowlHolds - f.coal));
        f.coal += n;
        d.pack[R_COAL] -= n;
        this.weigh(d);
        if (!f.lit && f.coal > 0) {
          f.coal--;
          f.t = LIGHT_CFG.bowlBurn;
          this.setLit(f, true);
        }
        this.siteCells(f, f.remove || this.bowlWants(f));
        this.structVersion++;
      } else if (f && f.kind === 'meet') {
        // A keg on to the trestle: it is tapped, and there is mead again.
        if (f.held <= 0 && d.pack[R_MEAD] > 0) {
          d.pack[R_MEAD]--;
          this.weigh(d);
          f.held = MEAD.cups;
          this.events.push({ type: 'mead', what: 'tapped' });
        }
        this.siteCells(f, f.remove);
        this.structVersion++;
        this.workVersion++;
      } else if (f && def) {
        const put = Math.max(0, Math.min(d.pack[def.in], need[def.in], def.hold - f.held));
        const coal = def.perCoal ? Math.max(0, Math.min(d.pack[R_COAL], need[R_COAL], (def.hopper ?? FURNACE_CFG.hopper) - f.coal)) : 0;
        f.held += put;
        f.coal += coal;
        d.pack[def.in] -= put;
        d.pack[R_COAL] -= coal;
        this.weigh(d);
        // And what has gathered on its plate goes with the one who fed it, to be laid by in the stores: all
        // of it, with a keeper who came for nothing else.
        if (def.perCoal > 0 && (f.made >= def.clearAt || (f.made > 0 && f.keeper === d.id && put + coal === 0))) {
          const n = Math.min(f.made, this.roomIn(d, def.out));
          if (n > 0) {
            f.made -= n;
            this.total[def.out] -= n;
            this.give(d, def.out, n);
            this.storeVersion++;
          }
        }
        if (f.made === 0) this.eachBase(f, (px, pz) => this.stores.set(px, f.y, pz, false));
        this.siteCells(f, f.remove);
        this.structVersion++;
      }
    } else if (t.kind === 'fuel') {
      const l = this.lights.get(key);
      if (l) {
        const n = Math.min(d.pack[R_COAL], need[R_COAL], LIGHT_CFG.holds - l.fuel);
        l.fuel += n;
        d.pack[R_COAL] -= n;
        d.load -= n;
        if (!l.lit && l.fuel > 0) {
          l.fuel--;
          l.burn = l.kind === TORCH ? LIGHT_CFG.torchBurn : LIGHT_CFG.lanternBurn;
          l.lit = true;
          this.world.set(x, y, z, l.kind | (this.world.get(x, y, z) & DUG));
        }
        if (!this.lightWants(l)) this.sites.set(x, y, z, false);
      }
    } else if (t.kind === 'craft' && this.structAt.get(key)?.kind === 'smithy') {
      // A spell of the armourer's work is done.
      const s = this.structAt.get(key)!;
      if (!s.built || s.held === 0) {
        this.dropTask(d);
        return;
      }
      const r = RECIPES[s.held - 1];
      s.t += t.left ?? 0;
      s.used = this.time;
      if (s.t < r.work - 1e-6) {
        // On it goes - unless the king has called this one to arms.
        if (d.called || s.keeper !== d.id) {
          this.dropTask(d);
          return;
        }
        d.act = A_BUILD;
        d.work = Math.min(SMITH_SPELL, r.work - s.t);
        t.left = d.work;
        return;
      }
      // The piece is made: it is in his hands, and he takes it to a rack himself.
      s.held = 0;
      s.t = 0;
      this.give(d, r.out, 1);
      if (this.orders[r.out] > 0) this.orders[r.out]--;
      this.events.push({ type: 'craft', out: r.out });
      this.structVersion++;
      this.workVersion++;
    } else if (t.kind === 'tend') {
      // The spell at the fire is over. With nothing to fetch and nothing to carry off, on it goes.
      const s = this.structAt.get(key);
      const def = s && SMELT[s.kind];
      if (s && def && s.keeper === d.id && !d.called && s.on && !s.remove && this.fire(s, def) && !this.feedNeed(s, d)) {
        d.act = A_TEND;
        d.work = KEEP.tend;
        return;
      }
    } else if (t.kind === 'craft') {
      const s = this.structAt.get(key);
      const r = RECIPES[t.recipe ?? 0];
      let ok = !!s && s.built && s.kind === r.at;
      for (const [k, n] of r.cost) if (d.pack[k] < n) ok = false;
      if (!ok) {
        this.dropTask(d);
        return;
      }
      for (const [k, n] of r.cost) {
        d.pack[k] -= n;
        d.load -= n;
      }
      this.give(d, r.out, 1);
      if (this.orders[r.out] > 0) this.orders[r.out]--;
      s!.used = this.time;
      this.events.push({ type: 'craft', out: r.out });
      t.left = (t.left ?? 1) - 1;
      let more = t.left > 0;
      for (const [k, n] of r.cost) if (d.pack[k] < n) more = false;
      if (more) {
        // And the next one.
        d.act = A_BUILD;
        d.work = r.work;
        return;
      }
    }
    this.dropTask(d);
  }

  private doHaul(d: Dwarf): void {
    if (d.load <= 0) {
      d.load = 0;
      this.dropTask(d);
      return;
    }
    this.seeker = d;
    if (this.dropAt(d.x, d.y, d.z)) {
      const p = this.piles.get(this.hit)!;
      // Whatever it takes: more of what lies there already, or anything at all on a bare place.
      let k = p.kind;
      if (p.gold) k = R_GOLD;
      else if (p.n === 0) {
        k = -1;
        for (let i = R_COUNT - 1; i >= 1; i--) if (i !== R_GOLD && d.pack[i] > 0 && (k < 0 || d.pack[i] > d.pack[k])) k = i;
        if (k < 0) k = R_ROCK;
        this.bareCells--;
        p.kind = k;
      }
      const h = p.gold ? this.hoardAt(this.hit) : null;
      const n = h ? d.pack[k] : Math.min(d.pack[k], this.pileCap(k) - p.n);
      if (h) this.heapCoins(h, h.n + n);
      else p.n += n;
      this.total[k] += n;
      d.pack[k] -= n;
      this.weigh(d);
      this.storeVersion++;
      this.workVersion++;
      if (d.load <= 0) this.dropTask(d);
      return;
    }
    // Is there room anywhere for any of what it carries? If not, there is no use looking.
    let room = false, other = false, coins = d.pack[R_GOLD] > 0;
    for (let k = 0; k < R_COUNT; k++) {
      if (d.pack[k] <= 0) continue;
      if (this.room[k]) room = true;
      if (k !== R_ROCK) other = true;
      if (k !== R_GOLD) coins = false;
    }
    if (room && this.searchNodes >= SEARCH_BUDGET) return;
    // It looks towards the nearest place that would take something of its load - not towards the nearest
    // stockpile, which may be the one that is full - and then all round.
    let f: Found | null = null;
    const aim = room ? this.dropAim(d) : -1;
    if (aim >= 0) {
      const ax = keyX(aim), ay = keyY(aim), az = keyZ(aim);
      for (let pass = 0; pass < 2 && !f; pass++) {
        f = this.nav.find(d.x, d.y, d.z, this.goalDrop, false, pass ? 20000 : 5000, ax, ay, az, pass === 0);
        this.searchNodes += this.nav.lastNodes;
        const log = (this.searchLog[pass ? 'drop wide' : 'drop'] ??= [0, 0, 0]);
        log[0]++;
        log[1] += this.nav.lastNodes;
        if (!f) log[2]++;
      }
    }
    if (!f && room) f = this.wayTo(d, this.goalDrop, 'drop', this.yardCells, null, 0, true, false);
    if (f && f.path.length > 0) {
      this.go(d, f.path);
      return;
    }
    // Nowhere to take it. Down where only a ladder of their own leads out, it is carried up out of there
    // first: what lies about down a hole keeps the ladder to it up.
    if (this.rigged.size > 0 && d.fails < 2 && this.carryOut(d)) return;
    // It is set down where the dwarf stands, and lies there until there is somewhere.
    this.unload(d);
    if (this.piles.size === 0) {
      if (!this.saidNoYard) {
        this.saidNoYard = true;
        this.events.push({ type: 'hint', what: 'yard' });
      }
    } else if (this.time - this.lastFull > 120) {
      this.lastFull = this.time;
      // (Coins, and no chest for them - or no way to it - is not a full stockpile.)
      if (coins) this.events.push({ type: 'hint', what: 'nochest' });
      else this.events.push({ type: 'full', what: room ? 'way' : other ? 'all' : 'rock' });
    }
    this.dropTask(d);
    d.haulSeen = this.storeVersion;
    d.haulAt = this.time;
    d.wait = 0.2;
  }

  /**
   * The nearest place in a stockpile, as the crow flies, that would take something of what a dwarf carries -
   * in one that can be got to. Where its search for a way leans.
   */
  private dropAim(d: Dwarf): number {
    let best = -1, bestD = Infinity;
    const bare = this.bareTakes(d);
    for (const [key, p] of this.piles) {
      if (p.closing) continue;
      if (p.gold) {
        if (this.chestLost || d.pack[R_GOLD] <= 0) continue;
      } else {
        if (p.n > 0 ? p.kind === R_GOLD || p.n >= this.pileCap(p.kind) || d.pack[p.kind] <= 0 : !bare) continue;
        if (this.structAt.get(key)?.lost) continue;
      }
      const far = Math.abs(keyX(key) - d.x) + Math.abs(keyZ(key) - d.z) + Math.abs(keyY(key) - d.y) * 1.5;
      if (far < bestD) {
        bestD = far;
        best = key;
      }
    }
    return best;
  }

  /**
   * One with something to set down, where nothing leads out but a ladder of their own, sets off out of
   * there by it. False where it stands in the hold at large - or there is no way out at all.
   */
  private carryOut(d: Dwarf): boolean {
    const nav = this.nav, part = this.outPart;
    const here = cellKey(d.x, d.y, d.z);
    if (this.rigged.has(here) || this.rigged.has(here - 65536)) return false;
    if (!this.walkable(here, 700, false, part, true)) return false;
    const goal: GoalFn = (x, y, z) => {
      const k = cellKey(x, y, z);
      return !part.has(k) && !this.rigged.has(k) && !this.rigged.has(k - 65536) && SOLID[this.world.get(x, y - 1, z)] === 1 && !this.taken(x, y, z, d) ? 1 : 0;
    };
    const f = nav.find(d.x, d.y, d.z, goal, false, 1500);
    this.searchNodes += nav.lastNodes;
    if (!f || f.path.length === 0) return false;
    // Out of the lesser place into the greater, that is: not up into a loft out of the hold itself.
    if (this.walkable(f.path[f.path.length - 1], part.size * 2 + 20, false, this.outFar, true)) return false;
    this.go(d, f.path);
    return true;
  }

  /** The goal of a dwarf tidying up: does something lie next to here that a stockpile has room for? */
  private litterAt(x: number, y: number, z: number): number {
    if (!this.litter.near(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1)) return 0;
    const d = this.seeker;
    if (this.taken(x, y, z, d)) return 0;
    for (const dy of [0, -1, 1]) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!this.litter.has(x + dx, y + dy, z + dz)) continue;
          const key = cellKey(x + dx, y + dy, z + dz);
          const c = this.claims.get(key);
          if (c !== undefined && c !== d.id) continue;
          this.hit = key;
          return 1;
        }
      }
    }
    return 0;
  }

  /** How many dwarfs are picking up what lies about. */
  private tidying(): number {
    let n = 0;
    for (const d of this.dwarfs) if (d.task && d.task.kind === 'gather') n++;
    return n;
  }

  /** Go and pick up something that lies about, if a stockpile would take it. */
  private tidy(d: Dwarf): boolean {
    // (What lies where nobody can get to it is not looked for by everybody in turn: one look in vain does for all, for a while.)
    if (this.litter.total === 0 || d.load >= DWARF.pack || this.searchNodes >= SEARCH_BUDGET || this.time - d.tidyFail < 15 || this.time - this.tidyLost < 3) return false;
    this.seeker = d;
    const f = this.seek(d, this.goalLitter, false, 6000, 'tidy', false, this.litter);
    if (!f) {
      d.tidyFail = this.time;
      this.tidyLost = this.time;
      return false;
    }
    const cell = this.hit;
    this.claims.set(cell, d.id);
    d.task = { kind: 'gather', cell, need: null, stage: 1 };
    this.go(d, f.path);
    return true;
  }

  private doGather(d: Dwarf, t: Task): void {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    if (!this.heaps.has(t.cell) || Math.abs(x - d.x) > 1 || Math.abs(z - d.z) > 1 || Math.abs(y - d.y) > 1) {
      this.dropTask(d);
      return;
    }
    // It stoops for it.
    this.faceTo(d, x, z);
    d.act = A_BUILD;
    d.workCell = t.cell;
    d.work = 0.6;
    t.stage = 2;
  }

  private finishGather(d: Dwarf, t: Task): void {
    const h = this.heaps.get(t.cell);
    if (h) {
      // What is worth most first; and only what there is room for in a stockpile.
      for (let k = R_COUNT - 1; k >= 0 && d.load < DWARF.pack; k--) {
        if (h[k] <= 0 || !this.room[k]) continue;
        this.give(d, k, this.pickUp(t.cell, k, this.roomIn(d, k)));
      }
    }
    this.dropTask(d);
    if (d.load > 0) d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
  }

  /** Stand under the one who called, and hold it up for as long as it digs. */
  private doLift(d: Dwarf, t: Task): void {
    const who = t.who ?? -1;
    const c = this.calls.get(who), a = this.byId(who);
    if (!c || !a || c.helper !== d.id || a.x !== d.x || a.y !== d.y || a.z !== d.z || !a.task || !a.task.lift) {
      this.dropTask(d);
      return;
    }
    if (t.stage === 0) {
      t.stage = 1;
      t.left = this.time;
      a.up = 1;
      a.mate = d.id;
      d.mate = a.id;
    }
    d.act = A_LIFT;
    d.face = a.face;
    // Nobody is held up for ever.
    if (this.time - (t.left ?? 0) > 120) this.dropTask(a);
  }

  private finishWork(d: Dwarf): void {
    const t = d.task;
    if (d.act === A_RIG) {
      const x = keyX(d.workCell), y = keyY(d.workCell), z = keyZ(d.workCell);
      if (d.pack[R_LADDER] > 0 && (this.nav.canRig(x, y, z) || (x === d.x && z === d.z && y === d.y && this.nav.canStandRung(x, y, z)))) {
        const here = this.world.get(x, y, z);
        d.pack[R_LADDER]--;
        d.load--;
        this.world.set(x, y, z, LADDER | (here & DUG));
        this.rigged.add(d.workCell);
        this.rungUse.set(this.footOf(d.workCell), this.time);
        // One more rung of a way out of a hole: it is still being made - until the last of them is up.
        if (this.wayPlan && this.wayPlan.has(d.workCell)) {
          this.wayPlanAt = this.time;
          let whole = true;
          for (const k of this.wayPlan) if (!CLIMB[this.world.get(keyX(k), keyY(k), keyZ(k))]) whole = false;
          if (whole) this.wayPlan = null;
        }
        this.planVersion++;
      }
      d.act = A_IDLE;
      return;
    }
    if (!t) {
      d.act = A_IDLE;
      return;
    }
    if (d.act === A_DIG) {
      // Things may have changed while it was at it: somebody stands there now, or it is the last way out.
      const cx = keyX(t.cell), cy = keyY(t.cell), cz = keyZ(t.cell);
      const own = cx === d.x && cz === d.z && cy === d.y - 1;
      if (
        !this.digOk(cx, cy, cz, d) ||
        !(own ? this.underOk(d.x, d.y, d.z, d) && !this.wantLadder && !this.mustRig : this.mayDig(d.x, d.y, d.z, cx, cy, cz)) ||
        this.bars(t.cell, cx, cy, cz)
      ) {
        d.act = A_IDLE;
        this.dropTask(d);
        d.wait = 0.3 + this.rng.next() * 0.4;
        return;
      }
      const under = own && this.rigUnder;
      this.digCell(d, t.cell);
      d.act = A_IDLE;
      if (under && d.pack[R_LADDER] > 0 && this.nav.canRig(cx, cy, cz)) {
        // The ladder goes on down where the step was.
        const here = this.world.get(cx, cy, cz);
        d.pack[R_LADDER]--;
        d.load--;
        this.world.set(cx, cy, cz, LADDER | (here & DUG));
        this.rigged.add(t.cell);
        this.rungUse.set(this.footOf(t.cell), this.time);
        this.planVersion++;
      }
      if (d.load >= DWARF.pack) {
        this.dropTask(d);
        d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
        return;
      }
      // The next cell within reach, without taking a step.
      const next = this.nav.stands(d.x, d.y, d.z) ? this.digFrom(d.x, d.y, d.z, d, t.lift === true && d.up === 1) : -1;
      if (next >= 0) {
        this.claims.set(next, d.id);
        t.cell = next;
      } else {
        this.dropTask(d);
      }
      return;
    }
    if (d.act === A_FELL) {
      d.act = A_IDLE;
      this.finishStroke(d, t);
      return;
    }
    if (d.act === A_GIVE) {
      d.act = A_IDLE;
      if (t.kind === 'manage') this.finishManage(d, t);
      else this.finishTrade(d, t);
      return;
    }
    if (d.act === A_DRINK) {
      d.act = A_IDLE;
      this.finishDrink(d, t);
      return;
    }
    if (t.kind === 'manage') {
      // The manager looks up from his book.
      this.dropTask(d);
      d.act = A_IDLE;
      d.wait = 0;
      return;
    }
    if (d.act === A_BUILD || d.act === A_TEND) {
      d.act = A_IDLE;
      if (t.kind === 'coins') this.finishCoins(d, t);
      else if (t.kind === 'gather') this.finishGather(d, t);
      else this.finishSupply(d, t);
    }
  }

  /** A stroke of the axe is done: the tree is that much nearer to coming down - or down it comes. */
  private finishStroke(d: Dwarf, t: Task): void {
    const done = this.fells.get(t.cell);
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    if (done === undefined || (this.world.get(x, y, z) & 0x7f) !== TREE) {
      this.dropTask(d);
      return;
    }
    const now = done + FELL_STROKE;
    // (Every other stroke is heard.)
    if (Math.round(now / FELL_STROKE) % 2 === 0) this.events.push({ type: 'chop', x, y, z });
    if (now < TREE_CFG.time) {
      this.fells.set(t.cell, now);
      // On it goes, without looking up.
      d.act = A_FELL;
      d.work = FELL_STROKE;
      return;
    }
    // Down it comes; what it gives lies where it stood.
    this.world.set(x, y, z, AIR);
    this.fells.delete(t.cell);
    this.sites.set(x, y, z, false);
    this.layDown(x, y, z, R_WOOD, TREE_CFG.wood);
    this.felled++;
    this.planVersion++;
    this.events.push({ type: 'felled', x, y, z });
    this.dropTask(d);
  }


  /** Carry on with a step under way. True while it is still being taken. */
  private stepping(m: Mover, dt: number): boolean {
    // Clear of the one it was slipping past: back to the middle of the way.
    if (m.pass !== -1) {
      const o = this.moverOf(m.pass);
      if (!o || this.clearOf(m, o)) {
        m.pass = -1;
        m.sx = m.sz = 0;
      }
    }
    // Pushed at by the king: when he lets up, back it comes.
    if (m.pushT > 0) {
      m.pushT -= dt;
      if (m.pushT <= 0) {
        m.pushed = 0;
        if (m.pass === -1) m.sx = m.sz = 0;
      }
    }
    // Aside a little at a time, and back.
    const ease = Math.min(1, dt * 10);
    m.lx += (m.sx - m.lx) * ease;
    m.lz += (m.sz - m.lz) * ease;
    if (m.sx === 0 && m.sz === 0) {
      if (Math.abs(m.lx) + Math.abs(m.lz) < 0.004) m.lx = m.lz = 0;
    } else if (Math.abs(m.sx - m.lx) + Math.abs(m.sz - m.lz) < 0.03) {
      // (The last of it at once: two who meet at a run are past each other before it has all crept in.)
      m.lx = m.sx;
      m.lz = m.sz;
    }
    // One who squeezes by turns to face the other, back to the wall: a dwarf is broader than it is deep.
    let want = 0;
    if (!m.tall) {
      if (m.side && m.md > 0) want = Math.sin(Math.PI * Math.min(1, m.mt / m.md));
      else if (m.lx !== 0 || m.lz !== 0) want = Math.max(-1, Math.min(1, (Math.sin(m.face) * m.lz - Math.cos(m.face) * m.lx) / DWARF.aside));
    }
    m.turn += (want * 1.35 - m.turn) * Math.min(1, dt * 10);
    if (m.md <= 0 && (m.ex !== 0 || m.ez !== 0) && this.time - m.stepT > STRAIGHT.stand) this.recentre(m);
    if (m.md <= 0) {
      m.rx = m.x + 0.5 + m.ex + m.lx;
      m.rz = m.z + 0.5 + m.ez + m.lz;
      return false;
    }
    m.mt += dt;
    const s = Math.min(1, m.mt / m.md);
    m.rx = m.fx + 0.5 + m.efx + (m.x + m.ex - m.fx - m.efx) * s + m.lx;
    m.rz = m.fz + 0.5 + m.efz + (m.z + m.ez - m.fz - m.efz) * s + m.lz;
    // A step up or down is taken in the first or the last half of the move, as a foot would - but evenly, by one who wheels a barrow down a flight of stairs.
    const rise = m.y - m.fy;
    m.ry = m.fy + rise * ((m.x === m.fx && m.z === m.fz) || (m.tall && (m as Trader).ramp) ? s : foot(rise, s));
    if (m.side && s < 1) {
      // Squeezing past another: each keeps to its own right, so that the two do not go through each other.
      const a = Math.sin(Math.PI * s) * DWARF.aside;
      const dx = m.x - m.fx, dz = m.z - m.fz;
      if (dx === 0 && dz === 0) m.rx += rise > 0 ? a : -a;
      else {
        const l = Math.hypot(dx, dz);
        m.rx -= (dz / l) * a;
        m.rz += (dx / l) * a;
      }
    }
    if (s < 1) return true;
    m.md = 0;
    m.side = 0;
    m.rx = m.x + 0.5 + m.ex + m.lx;
    m.ry = m.y;
    m.rz = m.z + 0.5 + m.ez + m.lz;
    return false;
  }

  /**
   * Where the wheel of a barrow is: on the way its trader is taking, a barrow's length ahead - round a
   * corner and down a step before the trader gets there. Past the end of the way, straight on.
   */
  private wheel(t: Trader): void {
    let left: number = MARKET.reach;
    // From where the trader is: along what is left of the step it is taking, then along the way.
    let ax = t.fx + 0.5 + t.efx, ay = t.fy, az = t.fz + 0.5 + t.efz, bx = t.x + 0.5 + t.ex, by = t.y, bz = t.z + 0.5 + t.ez;
    const via = t.via && t.viaOf === t.path ? t.via : null;
    let u = t.md > 0 ? Math.min(1, t.mt / t.md) : 1;
    let ramp = t.ramp;
    let dirX = Math.sin(t.face), dirZ = Math.cos(t.face);
    let i = t.pi;
    let wx = t.rx - t.lx, wy = t.ry, wz = t.rz - t.lz;
    for (let guard = 0; guard < 8; guard++) {
      const len = Math.hypot(bx - ax, bz - az);
      if (len > 0) {
        dirX = (bx - ax) / len;
        dirZ = (bz - az) / len;
        const room = (1 - u) * len;
        if (left <= room) {
          const v = u + left / len;
          wx = ax + (bx - ax) * v;
          wz = az + (bz - az) * v;
          wy = ay + (by - ay) * (ramp ? v : foot(by - ay, v));
          left = 0;
          break;
        }
        left -= room;
      }
      wx = bx;
      wy = by;
      wz = bz;
      if (i >= t.path.length) break;
      const k = t.path[i];
      ax = bx;
      ay = by;
      az = bz;
      bx = keyX(k) + 0.5 + (via && 2 * i + 1 < via.length ? via[2 * i] : 0);
      by = keyY(k);
      bz = keyZ(k) + 0.5 + (via && 2 * i + 1 < via.length ? via[2 * i + 1] : 0);
      i++;
      u = 0;
      ramp = false;
      if (by !== ay) {
        const up = by > ay;
        const block = this.world.get(Math.floor(up ? bx : ax), Math.max(by, ay) - 1, Math.floor(up ? bz : az));
        ramp = isStairs(block);
      }
    }
    t.wx = wx + dirX * left + t.lx;
    t.wy = wy;
    t.wz = wz + dirZ * left + t.lz;
  }

  /** Begin the next step of the way, making a ladder fast first if one is wanted - unless somebody is in the way. */
  private startStep(d: Dwarf): void {
    const key = d.path[d.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    const nav = this.nav;
    if (!nav.canStep(d.x, d.y, d.z, tx, ty, tz)) {
      // The way is not there any more.
      this.giveUp(d);
      return;
    }
    // A ladder first, where the step wants one - before who is in the way is thought of: one with none to
    // hang does not change places with whoever is under it, down into a hole.
    const rung = nav.rungFor(d.x, d.y, d.z, tx, ty, tz);
    if (rung >= 0) {
      // (Where it is to go straight up from where it is, the ladder may stand on what it stands on itself.)
      const rx = keyX(rung), ry = keyY(rung), rz = keyZ(rung);
      const up = rx === d.x && rz === d.z && ry === d.y;
      if (d.pack[R_LADDER] > 0 && !d.visitor && (up ? nav.canStandRung(rx, ry, rz) : nav.canRig(rx, ry, rz))) this.startRig(d, rung);
      else this.giveUp(d);
      return;
    }
    // A lift: onto it where its cage stands, and up and down with it.
    if (this.cageHolds(d, tx, ty, tz)) {
      d.act = A_IDLE;
      return;
    }
    // One on its way in under another, to lift it, is down off somebody's shoulders itself first: they would be at one height.
    if (d.lifted > 0.15 && d.task && d.task.kind === 'lift' && d.pi + 1 >= d.path.length) {
      d.act = A_IDLE;
      return;
    }
    // Somebody is there: it does not walk into them.
    const o = this.barred(d, tx, ty, tz);
    if (o) {
      // (On the deck of a lift, one who is going with it moves down the car to let the next one on.)
      if (this.moveDown(d, o, tx, ty, tz)) d.act = A_IDLE;
      // (And one who gets off changes places with one who stays on.)
      else if (this.hoists.length > 0 && o.md <= 0 && !o.tall && (this.world.get(d.x, d.y, d.z) & 0x7f) === HOIST && (this.world.get(tx, ty, tz) & 0x7f) === HOIST && this.wishOf(o) !== 2 && this.passOn(d, o)) d.act = A_IDLE;
      else if (this.hoists.length > 0 && this.lineUp(d, o)) return;
      else this.bump(d, o, key);
      return;
    }
    d.pi++;
    this.beginStep(d, tx, ty, tz, false);
    // One who has let another down from its shoulders, and goes up a step while that one is up there still,
    // comes to the height it is at: they lean out of each other's way, as two do who slip past each other.
    if (ty > d.fy && (tx !== d.fx || tz !== d.fz) && d.pass === -1) {
      for (const e of this.dwarfs) {
        if (e === d || e.lifted < 0.3 || e.up > 0 || e.md > 0 || e.pass !== -1 || e.x !== d.fx || e.y !== d.fy || e.z !== d.fz) continue;
        const l = Math.hypot(tx - d.fx, tz - d.fz), px = (-(tz - d.fz) / l) * DWARF.aside, pz = ((tx - d.fx) / l) * DWARF.aside;
        d.pass = e.id;
        d.sx = px;
        d.sz = pz;
        e.pass = d.id;
        e.sx = -px;
        e.sz = -pz;
        break;
      }
    }
    // The last step of one who comes to lift another: up the other goes, as this one steps in under it.
    const t = d.task;
    if (t && t.kind === 'lift' && d.pi >= d.path.length) {
      const a = this.byId(t.who ?? -1), c = this.calls.get(t.who ?? -1);
      if (a && c && c.helper === d.id && a.x === tx && a.y === ty && a.z === tz && a.md <= 0 && a.task && a.task.lift) {
        a.up = 1;
        a.mate = d.id;
        d.mate = a.id;
      }
    }
  }

  /**
   * Does somebody else stand in the very cell this one does? So do the two of a lift, until they have stepped
   * apart - and only one of them is known to be there: whoever took its place would be in the other.
   */
  private shares(m: Mover): boolean {
    if (m.tall) return false;
    for (const o of this.dwarfs) if (o !== m && o.x === m.x && o.y === m.y && o.z === m.z) return true;
    return false;
  }

  /** Does somebody still stand under one who has been lifted? */
  private stoodOn(d: Dwarf): boolean {
    for (const o of this.dwarfs) {
      if (o !== d && o.up === 0 && o.lifted < 0.02 && o.ry - d.ry > -0.6 && o.ry - d.ry < 1.1 && Math.hypot(o.rx - d.rx, o.rz - d.rz) < 0.5) return true;
    }
    return false;
  }

  private updateDwarf(d: Dwarf, dt: number): void {
    d.ox = d.rx;
    d.oy = d.ry;
    d.oz = d.rz;
    // Up on another's shoulders quickly; down again more slowly, once the one below is stepping out from
    // under - not before: it would come down through it.
    if (d.up >= d.lifted || d.lifted < 0.02 || !this.stoodOn(d)) d.lifted += (d.up - d.lifted) * Math.min(1, dt * (d.up > d.lifted ? 7 : 4));
    if (d.sayT > 0) d.sayT -= dt;
    if (d.stun > 0) {
      d.stun -= dt;
      if (d.stun <= 0) {
        d.act = A_IDLE;
        this.thrownOut(d);
      }
      return;
    }
    // One of the block, out of doors: it keeps its place by the king.
    if (d.free) {
      if (this.formed && d.armed && d.called) {
        this.freeMove(d, dt);
        return;
      }
      // The block has broken up: a cell of its own again, as soon as it can get to one without going
      // through anybody - and after a while, the nearest there is.
      const to = this.settleTo(d);
      if (to) this.ground(d, to);
      else {
        d.lagT += dt;
        if (d.lagT < WAR.stuck) {
          d.act = A_IDLE;
          return;
        }
        this.ground(d);
      }
    }
    if (this.stepping(d, dt)) return;
    // Nothing underfoot any more: down it goes, to the first floor or the first ladder. (The deck of a lift is underfoot.)
    if (!this.nav.stands(d.x, d.y, d.z) && !this.aboard(d)) {
      const w = this.world;
      let y = d.y, fell = 0;
      if (PASS[w.get(d.x, y, d.z)] && PASS[w.get(d.x, y + 1, d.z)]) {
        while (y > 1 && !CLIMB[w.get(d.x, y, d.z)] && PASS[w.get(d.x, y - 1, d.z)] && !CLIMB[w.get(d.x, y - 1, d.z)]) {
          y--;
          fell++;
        }
      }
      this.putAt(d, d.x, y, d.z);
      this.knock(d, fell >= 3 ? 4 : fell > 0 ? 1.2 : 2);
      return;
    }
    // Out under the sky, where the block stands: from here on it is one of it.
    if (this.formed && d.armed && d.called && !d.visitor && this.world.gen.outdoors(d.x, d.y, d.z)) {
      this.setFree(d);
      this.ranks();
      this.freeMove(d, dt);
      return;
    }
    if (this.foes > 0 && this.time >= d.shyAt && this.shy(d)) return;
    if (d.crowded) {
      // It has ended up in a place that is somebody else's - it fell there, or was let down there. Off it
      // gets, whatever it was about.
      d.crowded = false;
      // (Where there is no place beside it to step to - on a ladder - it goes as far as the nearest that is free.)
      if (d.pi >= d.path.length && d.up === 0 && d.mate < 0 && (this.stepAside(d, true) || this.clearOff(d))) d.work = 0;
    }
    if (d.astray) {
      d.astray = false;
      this.giveUp(d);
      return;
    }
    if (d.shoved >= 0) {
      // Pushed off its place in the middle of a piece of work: back it goes, and takes it up again.
      if (d.pi < d.path.length) {
        this.startStep(d);
        return;
      }
      d.act = d.shoved;
      d.shoved = -1;
    }
    if (d.work > 0) {
      d.work -= dt;
      d.swing += dt;
      // The armourer at its bench: each time the hammer comes down, it is heard.
      if (d.post >= 0 && d.act === A_BUILD && d.task && d.task.kind === 'craft' && Math.floor(d.swing / KEEP.stroke + 0.5) !== Math.floor((d.swing - dt) / KEEP.stroke + 0.5)) {
        this.events.push({ type: 'hammer', x: d.x, y: d.y, z: d.z });
      }
      // (Short of nought by a rounding error is nought: a stroke of half a second is fifteen steps of time.)
      if (d.work <= 1e-9) {
        d.work = 0;
        this.finishWork(d);
      }
      return;
    }
    if (d.pi < d.path.length) {
      // On its way to stand about with the others: work that has come up since comes first.
      if (d.meetGo && !d.task && d.seen !== this.workVersion) {
        this.findWork(d);
        if (d.task) {
          d.meetGo = false;
          return;
        }
      }
      this.startStep(d);
      return;
    }
    const t = d.task;
    // It stands still: the place is its own, if nobody has it.
    if (d.place < 0 && !(t && t.kind === 'lift')) this.claimPlace(d, cellKey(d.x, d.y, d.z));
    if (t) {
      d.idleT = 0;
      d.rest = 0;
      d.meetGo = false;
      if (t.kind === 'dig') this.doDig(d, t);
      else if (t.kind === 'haul') this.doHaul(d);
      else if (t.kind === 'gather') this.doGather(d, t);
      else if (t.kind === 'coins') this.doCoins(d, t);
      else if (t.kind === 'lift') this.doLift(d, t);
      else if (t.kind === 'visit' || t.kind === 'leave') this.doVisit(d, t);
      else if (t.kind === 'gate') this.doGate(d, t);
      else if (t.kind === 'trade') this.doTrade(d, t);
      else if (t.kind === 'manage') this.doManage(d, t);
      else if (t.kind === 'drink') this.doDrink(d, t);
      else if (t.kind === 'guard') this.doGuard(d, t, dt);
      else this.doSupply(d, t);
      return;
    }
    d.act = A_IDLE;
    if (d.visitor) return;
    // One who goes armed follows the king, and stands in the block beside him. (Not one who is called no longer: that one has its arms to lay by.)
    if (d.armed && d.called) {
      d.rest = 0;
      d.meetGo = false;
      if (this.band(d, dt)) return;
    }
    d.idleT += dt;
    if (d.rest > 0) this.resting(d, dt);
    // Standing idle in a place that another is on the way to - or that the king has walked into: it gets out of it.
    if ((d.place < 0 || cellKey(d.x, d.y, d.z) === this.kingKey) && this.stepAside(d, true)) return;
    // And out of the way of whatever is to be built where it stands - and of those who get on and off a lift.
    if (this.time - d.offAt > 1.5 && (this.inPlan(d.x, d.y, d.z) || this.nav.apart.has(cellKey(d.x, d.y, d.z))) && this.clearOff(d)) return;
    d.wait -= dt;
    if (d.wait > 0) return;
    // Nothing has changed since it last looked in vain: no use looking again, yet. (One who keeps a work looks to it all the same.)
    if (d.post < 0 && d.seen === this.workVersion && this.time - d.seenAt < 20) {
      d.wait = 0.5;
      // Nothing to do for a while now: off to where the others with nothing to do are, if there is such a place.
      if (d.idleT > MEET.after && this.toMeet(d)) return;
      // It has nothing to do: then not on the ladder, the stair or the narrow way it stopped in, where everybody has to get by it.
      if (this.time - d.clearAt > 1.5) this.standClear(d);
      return;
    }
    this.findWork(d);
    if (!d.task && d.pi >= d.path.length && d.seen === this.workVersion && this.time - d.clearAt > 1.5) this.standClear(d);
  }

  /** The cells that can be walked to from one of those who have come to rob, in a few steps: where nobody without arms stays. */
  private readonly dread = new Set<number>();
  private dreadAt = -1000;

  /** One who has come to rob, and is on its feet - and, of those who live in a troll cave, has been woken. */
  private awake(t: Trader): boolean {
    return t.raid && t.dead <= 0 && t.state !== 14;
  }

  private seeDread(): void {
    if (this.time - this.dreadAt < 0.3) return;
    this.dreadAt = this.time;
    const out = this.dread, nav = this.nav;
    out.clear();
    for (const t of this.traders) {
      if (!this.awake(t)) continue;
      let ring = [cellKey(t.x, t.y, t.z)];
      const seen = new Set<number>(ring);
      out.add(ring[0]);
      // (A door that is shut is shut to them: what is behind it is safe as long as it holds.)
      nav.doors = false;
      for (let i = 0; i < WAR.shySteps && ring.length > 0; i++) {
        const next: number[] = [];
        for (const k of ring) {
          const n = nav.steps(keyX(k), keyY(k), keyZ(k), false);
          for (let j = 0; j < n; j++) {
            const q = cellKey(nav.nx[j], nav.ny[j], nav.nz[j]);
            if (seen.has(q)) continue;
            seen.add(q);
            out.add(q);
            next.push(q);
          }
        }
        ring = next;
      }
      nav.doors = true;
    }
  }

  /**
   * One without arms, and somebody near who has come to rob: whatever it is about it leaves, and walks off
   * to where none of them is near. True if it is on its way - and false if nobody is near, or there is no
   * way out past them: then it goes on with what it was at. (One on its way to its arms, or to the gate to
   * shut it, goes there all the same.)
   */
  private shy(d: Dwarf): boolean {
    d.shyAt = this.time + 0.3;
    if (d.armed || d.guard || d.visitor || d.up !== 0 || d.lifted > 0.02) return false;
    const kind = d.task ? d.task.kind : '';
    if (kind === 'arm' || kind === 'guard' || kind === 'gate') return false;
    if (this.nav.afloat(d.x, d.y, d.z)) return false;
    let near = false;
    for (const t of this.traders) {
      if (!this.awake(t)) continue;
      const dx = t.rx - d.rx, dy = t.ry - d.ry, dz = t.rz - d.rz;
      if (dx * dx + dy * dy + dz * dz >= WAR.shy * WAR.shy) continue;
      this.seeDread();
      if (this.dread.has(cellKey(d.x, d.y, d.z)) || this.sightLine(d.rx, d.ry + 1, d.rz, t.rx, t.ry + 1, t.rz)) {
        near = true;
        break;
      }
    }
    if (!near) return false;
    if (this.searchNodes >= SEARCH_BUDGET) return false;
    // How far it is from a place to the nearest of them.
    const off = (x: number, y: number, z: number): number => {
      let best = Infinity;
      for (const t of this.traders) {
        if (!this.awake(t)) continue;
        best = Math.min(best, Math.hypot(t.rx - x - 0.5, t.ry - y, t.rz - z - 0.5));
      }
      return best;
    };
    // Not by where they stand, nor right past them.
    const shut = new Set<number>();
    for (const t of this.traders) {
      if (!this.awake(t)) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) shut.add(cellKey(t.x + dx, t.y + dy, t.z + dz));
    }
    const nav = this.nav, here = off(d.x, d.y, d.z);
    let f: Found | null = null;
    for (const far of [WAR.shyTo, Math.min(WAR.shyTo - 1, here + 2.5)]) {
      nav.barred = shut;
      f = nav.find(d.x, d.y, d.z, (x, y, z) => (off(x, y, z) >= far && !this.dread.has(cellKey(x, y, z)) && !this.taken(x, y, z, d) ? 1 : 0), false, 2500);
      nav.barred = null;
      this.searchNodes += nav.lastNodes;
      if (f && f.path.length > 0) break;
    }
    if (!f || f.path.length === 0) return false;
    if (d.task) this.dropTask(d);
    d.work = 0;
    d.meetGo = false;
    d.rest = 0;
    d.seen = -1;
    d.wait = WAR.shyWait;
    d.shyAt = this.time + 1;
    this.go(d, f.path);
    return true;
  }

  // ---- the gathering place ------------------------------------------------------------------------------
  //
  // Where a cask stands on its trestle, those with nothing to do gather: they stand about it and talk,
  // light a pipe or draw a mug - until there is work again.

  /** The places about the casks where one may stand, and which cask each is by: found afresh when the works change, and every other second. */
  private meetCells = new Set<number>();
  private meetOf = new Map<number, Struct>();
  private meetSeen = -1;
  private meetAt = -1000;
  private chatAt = 0;

  /**
   * May one stand about here: not on a ladder or a stair, in a doorway, on a store, where something is to
   * be built or dug - nor in a way one cell wide, where it would be in the way of all who come through?
   */
  private meetOk(x: number, y: number, z: number): boolean {
    const k = cellKey(x, y, z), w = this.world;
    if (this.structAt.has(k) || this.piles.has(k) || this.inGate(x, y, z) || w.dig.has(x, y - 1, z) || this.inPlan(x, y, z)) return false;
    const below = w.get(x, y - 1, z);
    if (CLIMB[w.get(x, y, z)] || CLIMB[below] || isStairs(below)) return false;
    return this.nav.steps(x, y, z, false) > 2;
  }

  private meetSpots(): Set<number> {
    if (this.meetSeen === this.structVersion && this.time - this.meetAt < 2) return this.meetCells;
    this.meetSeen = this.structVersion;
    this.meetAt = this.time;
    const out = this.meetCells, of = this.meetOf, nav = this.nav;
    out.clear();
    of.clear();
    for (const s of this.structs.values()) {
      if (s.kind !== 'meet' || !s.built || s.remove) continue;
      // Out from the places beside it, as far as a few steps go.
      let ring: number[] = [];
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((dx || dz) && nav.stands(s.x + dx, s.y, s.z + dz)) ring.push(cellKey(s.x + dx, s.y, s.z + dz));
        }
      }
      const seen = new Set<number>(ring);
      for (let depth = 1; depth <= MEET.near && ring.length; depth++) {
        const next: number[] = [];
        for (const k of ring) {
          const x = keyX(k), y = keyY(k), z = keyZ(k);
          if (!of.has(k) && this.meetOk(x, y, z)) {
            out.add(k);
            of.set(k, s);
          }
          if (depth === MEET.near) continue;
          const n = nav.steps(x, y, z, false);
          for (let i = 0; i < n; i++) {
            const c = cellKey(nav.nx[i], nav.ny[i], nav.nz[i]);
            if (seen.has(c)) continue;
            seen.add(c);
            next.push(c);
          }
        }
        ring = next;
      }
    }
    return out;
  }

  /** How many have had nothing to do for half a minute. */
  get idlers(): number {
    let n = 0;
    for (const d of this.dwarfs) if (!d.task && !d.visitor && !d.armed && d.idleT > 30) n++;
    return n;
  }

  /** How many places there are to stand about this cask: none, where it has no open floor beside it. */
  meetRoom(s: Struct): number {
    this.meetSpots();
    let n = 0;
    for (const o of this.meetOf.values()) if (o === s) n++;
    return n;
  }

  /** How many stand about the casks with nothing to do: about all of them, or about this one. */
  get gathered(): number {
    let n = 0;
    for (const d of this.dwarfs) if (d.rest > 0) n++;
    return n;
  }

  gatheredAt(s: Struct): number {
    let n = 0;
    for (const d of this.dwarfs) if (d.rest > 0 && this.meetOf.get(cellKey(d.x, d.y, d.z)) === s) n++;
    return n;
  }

  /**
   * It has had nothing to do for a while: off it goes to the nearest gathering place, if there is one it
   * can get to, and there it stays. True if it is there, or is on its way.
   */
  private toMeet(d: Dwarf): boolean {
    if (d.md > 0 || d.visitor || d.armed || d.up !== 0 || d.mate >= 0) return false;
    const spots = this.meetSpots();
    if (spots.size === 0) return false;
    if (spots.has(cellKey(d.x, d.y, d.z))) {
      d.meetGo = false;
      if (d.rest === 0) this.atEase(d, 0);
      return true;
    }
    if (this.time - d.meetT < 6 || this.searchNodes >= SEARCH_BUDGET) return false;
    d.meetT = this.time;
    // The search leans towards the nearest of them.
    let best: Struct | null = null, bd = Infinity;
    for (const s of this.structs.values()) {
      if (s.kind !== 'meet' || !s.built || s.remove) continue;
      const dd = Math.abs(s.x - d.x) + Math.abs(s.z - d.z) + Math.abs(s.y - d.y) * 2;
      if (dd < bd) {
        bd = dd;
        best = s;
      }
    }
    if (!best) return false;
    const f = this.nav.find(d.x, d.y, d.z, (x, y, z) => (spots.has(cellKey(x, y, z)) && !this.taken(x, y, z, d) && !this.inWay(d, x, y, z) ? 1 : 0), false, 5000, best.x, best.y, best.z);
    this.searchNodes += this.nav.lastNodes;
    if (!f || f.path.length === 0) {
      // No way there, or no room: it does not look again for a good while.
      d.meetT = this.time + 14;
      return false;
    }
    this.go(d, f.path);
    d.meetGo = true;
    return true;
  }

  /** Take up something to be at there - not what it was at before - and turn to the cask, or to one of the others. */
  private atEase(d: Dwarf, was: number): void {
    const s = this.meetOf.get(cellKey(d.x, d.y, d.z));
    // (A mug only where there is something in the cask.)
    const kinds = s && s.held > 0 ? 3 : 2;
    let r = 1 + this.rng.int(kinds);
    if (r === was) r = 1 + (r % kinds);
    d.rest = r;
    d.restT = MEET.spell[0] + this.rng.next() * (MEET.spell[1] - MEET.spell[0]);
    let tx = s ? s.x + 0.5 : d.rx, tz = s ? s.z + 0.5 : d.rz;
    if (this.rng.next() < 0.6) {
      let near = 2.6;
      for (const o of this.dwarfs) {
        if (o === d || o.rest === 0 || Math.abs(o.ry - d.ry) > 1.2) continue;
        const dd = Math.hypot(o.rx - d.rx, o.rz - d.rz);
        if (dd < near) {
          near = dd;
          tx = o.rx;
          tz = o.rz;
        }
      }
    }
    if (Math.abs(tx - d.rx) + Math.abs(tz - d.rz) > 0.05) d.face = Math.atan2(tx - d.rx, tz - d.rz);
  }

  /** Standing about there: after a while, it turns to something else. Gone from there, it is at nothing. */
  private resting(d: Dwarf, dt: number): void {
    if (!this.meetCells.has(cellKey(d.x, d.y, d.z))) {
      d.rest = 0;
      return;
    }
    d.restT -= dt;
    if (d.restT <= 0) this.atEase(d, d.rest);
  }

  /** Now and then one of those who stand about together says something to the rest. */
  private chat(): void {
    if (this.time < this.chatAt || this.meetCells.size === 0) return;
    let pick: Dwarf | null = null, n = 0;
    for (const d of this.dwarfs) {
      if (d.rest === 0 || d.sayT > 0) continue;
      let near = false;
      for (const o of this.dwarfs) {
        if (o !== d && o.rest > 0 && Math.hypot(o.rx - d.rx, o.rz - d.rz) < 3.3 && Math.abs(o.ry - d.ry) < 1.2) {
          near = true;
          break;
        }
      }
      if (near && this.rng.int(++n) === 0) pick = d;
    }
    if (!pick) {
      this.chatAt = this.time + 1;
      return;
    }
    this.chatAt = this.time + MEET.talk[0] + this.rng.next() * (MEET.talk[1] - MEET.talk[0]);
    pick.say = CHAT[this.rng.int(CHAT.length)];
    pick.sayT = 3.8;
    // (One who speaks is talking: the pipe comes out of its mouth, the mug down from it.)
    if (pick.rest !== 1) {
      pick.rest = 1;
      pick.restT = Math.max(pick.restT, 5);
    }
  }

  // ---- the king's arms, and those who follow him --------------------------------------------------------
  //
  // Where the king goes armed, the dwarfs do: each takes a set from a rack, and then does no work - it
  // follows him. Under the mountain they go in a line behind him, each where he stood a moment ago. Out
  // of doors, where the one who plays looks on from above and sends him about with a click, they stand
  // in a block: side by side, two deep, the king in the middle of the front of it.

  /** Does the king go armed; what he can still take; and seconds he has still to lie where he was struck down. */
  kingArmed = false;
  kingHp: number = WAR.hp;
  kingDown = 0;
  kingHurt = -1000;
  /** When he last thrust with his spear. */
  kingThrust = -1000;
  private kingStrikeT = 0;
  /** The way he goes on foot when he is sent somewhere - the cells of it, and where in each of them it runs - and how far along it he is. */
  private kingWay: number[] = [];
  private kingVia: number[] | null = null;
  /** He has been out under the sky on this way of his. */
  private kingCame = false;
  private kingWi = 0;
  private kingStuck = 0;
  /** For how long he has stood waiting for those who cannot get to their places. */
  private kingHeld = 0;
  /** Where he has stood of late, newest first. */
  private trail: number[] = [];
  /**
   * The block. Where the king was last sent: the cell (or -1), and the place in it. Which way the block
   * faces now, and which way it was told to face where it is going (not a number: marching, the way it
   * gets there; with the shields up, the way it faces already) - as an angle, nought being south, away
   * from the mountain, and a quarter turn on from that east. And whether they are out of doors, where
   * they stand in it.
   */
  unitAt = -1;
  unitX = 0;
  unitZ = 0;
  unitAng = 0;
  unitAim = NaN;
  formed = false;
  /** How many go armed in the block, when its places were last given out; and how far it is from the king to the further end of it. */
  private ranked = -1;
  private halfWide = 1;
  /**
   * The drill of the spears, with the shields up. They thrust on the word of the one who plays - a click
   * for one thrust, held for one after another: the front rank, then the rear rank, turn about (in the
   * single line there is one rank, and all of it thrusts at each word). `drillT` is seconds into the thrust
   * that is under way, or -1; `jabRank` the rank whose spears are on their way out and have still to go home.
   */
  drillT = -1;
  private jabAsk = false;
  private jabHeld = false;
  private jabNext = 1;
  private jabRank = 0;
  /** The shields are up in a single line, bent like a bow: not in two ranks. */
  line = false;
  /** How many there are about who have come to rob, and are on their feet. */
  foes = 0;

  /** Is a place in one of the troll caves, or in the rock about one? */
  nearDen(x: number, y: number, z: number): boolean {
    return this.dens.some(({ shape: s }) => x >= s.x0 - 1 && x <= s.x0 + s.w && y >= s.y0 - 1 && y <= s.y0 + s.h && z >= s.z0 - 1 && z <= s.z0 + s.d);
  }

  /** Is the king out under the sky, away from his door? */
  get kingAbroad(): boolean {
    const km = this.kingM;
    return this.world.gen.outdoors(km.x, km.y, km.z);
  }

  /** Is he on his way somewhere he was sent? */
  get kingWalking(): boolean {
    return this.kingWi < this.kingWay.length;
  }

  /** Where he is going: the end of his way, as a cell - or -1. */
  get kingGoal(): number {
    return this.kingWalking ? this.kingWay[this.kingWay.length - 1] : -1;
  }

  /**
   * Those who go armed with the king, in the order they stand in. (One who is armed still, and called no
   * longer, is not of them: it is on its way to a rack to lay its arms by.)
   */
  bandOf(): Dwarf[] {
    const out: Dwarf[] = [];
    for (const d of this.dwarfs) if (d.armed && d.called && !d.visitor) out.push(d);
    return out;
  }

  /** How high one of them has to be able to stand: the tall folk of the valley, and everybody else. */
  private headOf(m: Mover): number {
    return m.tall && !(m as Trader).gob ? MARKET.head : 2;
  }

  /**
   * The pathfinder, made ready for one mover: the room it wants over its head - and for a goblin, the
   * ropes of the lifts as ways up and down. `unfit` puts it back as the dwarfs have it.
   */
  private fit(m: Mover): void {
    this.nav.head = this.headOf(m);
    this.nav.ropes = this.ropeHand(m);
  }

  private unfit(): void {
    this.nav.head = 2;
    this.nav.ropes = false;
  }

  /**
   * The king is sent somewhere on foot, by the one who looks on from above: to a cell, and to the place in
   * it that was pointed at (`px`, `pz`), if one was. `ang`: which way the block is to face when it stands
   * there - not a number for the way it gets there (or, with the shields up, the way it faces now: a wall
   * goes any way without turning). Says why not, if he does not go.
   */
  kingGo(x: number, y: number, z: number, ang = NaN, px = NaN, pz = NaN): string {
    if (this.kingIn) return 'in';
    if (this.kingDown > 0) return 'The king is down. He will be on his feet again in a moment.';
    const km = this.kingM, nav = this.nav, k = this.king;
    const to = nav.stands(x, y, z) ? ([x, y, z] as [number, number, number]) : nav.nearestStand(x, y, z, 2);
    if (!to) return 'There is nowhere to stand there.';
    // Out of doors he goes to the very place: not to the middle of the cell it is in.
    const lim = STRAIGHT.off;
    let ox = 0, oz = 0;
    if (px === px && pz === pz && Math.floor(px) === to[0] && Math.floor(pz) === to[2] && this.world.gen.outdoors(to[0], to[1], to[2])) {
      ox = Math.max(-lim, Math.min(lim, px - to[0] - 0.5));
      oz = Math.max(-lim, Math.min(lim, pz - to[2] - 0.5));
    }
    const here = to[0] === km.x && to[1] === km.y && to[2] === km.z;
    let path: number[] = [];
    if (!here) {
      nav.head = 2;
      // Round whatever is shut, if there is a way round: a king does not push through his own doors.
      // (And by no lift: he rides one on his own feet, not where he is sent.)
      nav.rides = false;
      nav.doors = false;
      let f = nav.pathTo(km.x, km.y, km.z, to[0], to[1], to[2], false, 90000);
      nav.doors = true;
      const through = f ? null : nav.pathTo(km.x, km.y, km.z, to[0], to[1], to[2], false, 90000);
      nav.rides = true;
      if (!f) {
        f = through;
        if (!f) return 'The king finds no way there.';
        for (const c of f.path) {
          if ((this.world.get(keyX(c), keyY(c), keyZ(c)) & 0x7f) !== GATE_SHUT) continue;
          return this.inGate(keyX(c), keyY(c), keyZ(c)) ? 'The gate is shut: the king cannot go through it. Open it first (G).' : 'A door on his way is shut: the king cannot go through it. Open it first (click it).';
        }
      }
      path = f.path;
    } else path = [cellKey(to[0], to[1], to[2])];
    // Straight over open ground, from where he stands.
    const via = STRAIGHT.on ? this.straighten(km, path, k.x, k.z, ox, oz) : null;
    this.kingWay = path;
    this.kingVia = via;
    this.kingWi = 0;
    this.kingStuck = 0;
    this.unitAim = ang;
    this.unitAt = cellKey(to[0], to[1], to[2]);
    this.unitX = to[0] + 0.5 + ox;
    this.unitZ = to[2] + 0.5 + oz;
    // Whoever of them is on its way to where he stood before thinks again at its next step.
    for (const d of this.dwarfs) {
      if (!d.armed) continue;
      if (d.path.length > d.pi) d.path.length = d.pi;
      d.wait = 0;
      d.lagT = 0;
    }
    this.events.push({ type: 'order', x: to[0], y: to[1], z: to[2], px: this.unitX, pz: this.unitZ, ang });
    return '';
  }

  /**
   * A block is to be set where the king stands, and nobody plays him: he steps out of the way - to the nearest place
   * that nothing is planned in, on the side the builders come from if he can.
   */
  private kingAside(x: number, y: number, z: number): void {
    const km = this.kingM;
    if (this.kingIn || this.kingWalking || this.kingArmed || this.kingDown > 0 || km.x !== x || km.z !== z || (km.y !== y && km.y + 1 !== y)) return;
    let best: number[] | null = null, least = Infinity;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) for (const dy of [0, 1, -1]) {
      const a = km.x + dx, b = km.y + dy, c = km.z + dz;
      if ((dx === 0 && dz === 0) || !this.nav.stands(a, b, c) || this.builds.has(cellKey(a, b, c)) || this.builds.has(cellKey(a, b + 1, c))) continue;
      // (Rather under the mountain than out of it.)
      const far = Math.hypot(dx, dz) + Math.abs(dy) + (c >= GATE_Z ? 6 : 0);
      if (far < least) {
        least = far;
        best = [a, b, c];
      }
    }
    if (best) this.kingGo(best[0], best[1], best[2]);
  }

  /** Home with him: to his door, where the one who plays can be him again. */
  kingHome(): string {
    return this.kingGo(Math.floor(this.doorX), this.way.y, GATE_Z - 1);
  }

  /**
   * Shields up, or down: up, they stand and go as a wall, slowly; down, they march. Up, they stand in two
   * ranks, the rear rank's shields over the front rank's - or, with `line`, in a single line bent like a bow.
   * Says why not, if not.
   */
  setWall(on: boolean, line = false): string {
    if (!this.muster || !this.kingArmed) return 'There is nobody under arms.';
    line = on && line;
    if (this.wall === on && this.line === line) return '';
    const order = this.line !== line;
    this.wall = on;
    this.line = line;
    this.drillT = -1;
    this.jabRank = 0;
    this.jabNext = 1;
    this.jabAsk = false;
    this.jabHeld = false;
    // (Another order: everybody has another place.)
    if (order && this.formed) this.ranks();
    this.events.push({ type: 'wall', on, line });
    this.structVersion++;
    return '';
  }

  /** The word for the spears: one thrust now - and, held, one after another for as long as it is. */
  thrust(held = false): void {
    this.jabAsk = true;
    this.jabHeld = held;
  }

  /** The word is no longer held. */
  thrustEnd(): void {
    this.jabHeld = false;
  }

  /** In the drill, which of the two that thrust turn about one belongs to: its rank. (In the single line all are of the one rank: they thrust together.) */
  private jabOf(rank: number): number {
    return !this.line && rank === 2 ? 2 : 1;
  }

  /**
   * The places of the block: the king's, in the middle of the front rank, and one for each who goes armed.
   * The front rank is one longer than the rear, the king counted in it; and each of the rear rank stands
   * behind the gap between two of the front, so that its shield comes over the place where theirs meet.
   */
  private ranks(): void {
    const all = this.bandOf();
    // A place for each who has come out to the block, and no place kept for one who has not: so the
    // place one gets, coming late, is at an end of a rank, where it can walk to it - and not between
    // two who stand there already, with the rear rank closed behind it.
    const band = this.formed ? all.filter((d) => d.free) : all;
    this.ranked = band.length;
    for (const d of all) {
      if (this.muster && band.includes(d)) continue;
      d.rank = 0;
      d.off = 0;
    }
    if (!this.muster) return;
    const n = band.length;
    // (In the single line everybody is in the front rank.)
    const front = this.line ? n : Math.ceil(n / 2), rear = n - front;
    // Places in the front rank, counted from one end; and which of them is the king's.
    const places = front + 1, mine = (places - 1) >> 1;
    const fronts: number[] = [], rears: number[] = [];
    for (let i = 0; i < places; i++) if (i !== mine) fronts.push(i - mine);
    if (!this.line) for (let i = 0; i < places - 1; i++) rears.push(i + 0.5 - mine);
    // From the king outwards, a side at a time.
    const near = (a: number, b: number): number => Math.abs(a) - Math.abs(b) || a - b;
    fronts.sort(near);
    rears.sort(near);
    // Whoever has a place that is still one keeps it: nobody changes places because one more has come.
    // (They would walk through each other to do it.)
    const freeF = new Set(fronts), freeR = new Set(rears);
    const loose: Dwarf[] = [];
    let behind: Dwarf[] = [];
    for (const d of band) {
      if (d.rank === 1 && freeF.delete(d.off)) continue;
      if (d.rank === 2 && freeR.has(d.off)) behind.push(d);
      else loose.push(d);
    }
    // More behind than the rear rank has room for now: those right behind a gap in the front rank step up into it.
    for (const f of fronts) {
      if (behind.length <= rear) break;
      if (!freeF.has(f)) continue;
      let best = behind[0];
      for (const d of behind) if (Math.abs(d.off - f) < Math.abs(best.off - f)) best = d;
      behind = behind.filter((d) => d !== best);
      freeF.delete(f);
      best.rank = 1;
      best.off = f;
      best.lagT = 0;
    }
    for (const d of behind) freeR.delete(d.off);
    // The places that are left, from the king outwards, each to whoever of the rest is nearest it.
    const k = this.king, fx = Math.sin(this.unitAng), fz = Math.cos(this.unitAng);
    const sp = this.sp;
    const give = (rank: number, off: number): void => {
      if (loose.length === 0) return;
      blockSpot(this.line, rank, off, sp);
      const px = k.x + fz * sp.side - fx * sp.back, pz = k.z - fx * sp.side - fz * sp.back;
      let bi = 0, bd = Infinity;
      for (let i = 0; i < loose.length; i++) {
        const d = loose[i], far = Math.hypot(d.rx - px, d.rz - pz) + Math.abs(d.ry - k.y) * 4;
        if (far < bd) {
          bd = far;
          bi = i;
        }
      }
      const d = loose.splice(bi, 1)[0];
      d.rank = rank;
      d.off = off;
      d.lagT = 0;
    };
    for (const f of fronts) if (freeF.has(f)) give(1, f);
    let need = rear - behind.length;
    for (const r of rears) {
      if (need <= 0) break;
      if (!freeR.has(r)) continue;
      give(2, r);
      need--;
    }
    // (There is a place for everybody; but nobody is left without one whatever happens.)
    for (const d of loose) {
      d.rank = this.line ? 1 : 2;
      d.off = (this.line ? fronts[fronts.length - 1] : rears[rears.length - 1]) ?? 0;
    }
    // Of those who are not in their places yet, any two change places where that is the shorter way
    // for the two of them: then no two of them have ways that cross.
    const way = (d: Dwarf, rank: number, off: number): number => {
      blockSpot(this.line, rank, off, sp);
      return Math.hypot(k.x + fz * sp.side - fx * sp.back - d.rx, k.z - fx * sp.side - fz * sp.back - d.rz);
    };
    const out = band.filter((d) => way(d, d.rank, d.off) > 0.3);
    for (let pass = 0, any = true; any && pass < out.length; pass++) {
      any = false;
      for (let i = 0; i < out.length; i++) {
        for (let j = i + 1; j < out.length; j++) {
          const a = out[i], b = out[j];
          if (way(a, b.rank, b.off) + way(b, a.rank, a.off) >= way(a, a.rank, a.off) + way(b, b.rank, b.off) - 0.05) continue;
          const rank = a.rank, off = a.off;
          a.rank = b.rank;
          a.off = b.off;
          b.rank = rank;
          b.off = off;
          any = true;
        }
      }
    }
    let wide = 0;
    for (const d of band) {
      blockSpot(this.line, d.rank, d.off, sp);
      wide = Math.max(wide, Math.abs(sp.side));
    }
    this.halfWide = wide;
    void rear;
  }
  private readonly sp = { side: 0, back: 0, turn: 0 };

  /** Whoever is not of the block, near a place: where each stands and how near it may be come, three numbers apiece - and its barrow with it. */
  private readonly nearBy: number[] = [];
  private readonly nearWho: Mover[] = [];
  private outsiders(cx: number, cy: number, cz: number, far: number): void {
    const out = this.nearBy, who = this.nearWho;
    out.length = 0;
    who.length = 0;
    const close = (m: Mover): boolean => Math.abs(m.rx - cx) < far && Math.abs(m.rz - cz) < far && Math.abs(m.ry - cy) < 1.5;
    for (const d of this.dwarfs) {
      if (d.free || d.stun > 0 || !close(d)) continue;
      out.push(d.rx, d.rz, WAR.clear);
      who.push(d);
    }
    for (const v of this.visitors) {
      if (!close(v)) continue;
      out.push(v.rx, v.rz, WAR.clear);
      who.push(v);
    }
    for (const t of this.traders) {
      // (One who lies on the ground is stepped over.)
      if (t.state === 3 || t.dead > 0 || !close(t)) continue;
      out.push(t.rx, t.rz, WAR.clear);
      who.push(t);
      if (t.raid || t.bare || t.state === 1) continue;
      for (const f of [0.5, 0.75, 1]) {
        out.push(t.rx + (t.wx - t.rx) * f, t.rz + (t.wz - t.rz) * f, WAR.clearBarrow);
        who.push(t);
      }
    }
  }

  /**
   * Would the block - with the king at a place, and facing a way - have one of its own step into somebody
   * who is not of it? The block does not march or wheel through anybody: it waits. Who, if so.
   */
  private blockMeets(kx: number, kz: number, ang: number): Mover | null {
    const k = this.king;
    this.outsiders(k.x, k.y, k.z, this.halfWide + 3.5);
    const near = this.nearBy;
    if (near.length === 0) return null;
    const fx0 = Math.sin(this.unitAng), fz0 = Math.cos(this.unitAng), fx1 = Math.sin(ang), fz1 = Math.cos(ang);
    for (const d of this.dwarfs) {
      if (!d.free || d.stun > 0 || d.rank === 0) continue;
      blockSpot(this.line, d.rank, d.off, this.sp);
      const side = this.sp.side, back = this.sp.back;
      const ax = k.x + fz0 * side - fx0 * back, az = k.z - fx0 * side - fz0 * back;
      const bx = kx + fz1 * side - fx1 * back, bz = kz - fx1 * side - fz1 * back;
      for (let i = 0; i < near.length; i += 3) {
        const now = Math.hypot(near[i] - bx, near[i + 1] - bz);
        if (now < near[i + 2] && now < Math.hypot(near[i] - ax, near[i + 1] - az) - 1e-6) return this.nearWho[i / 3];
      }
    }
    return null;
  }

  /** Where one of the block has its place: beside the king, or behind the gap between two beside him - or on the bow of the single line. */
  placeOf(d: Dwarf, out: { x: number; z: number }): void {
    const k = this.king, a = this.unitAng;
    const fx = Math.sin(a), fz = Math.cos(a);
    blockSpot(this.line, d.rank, d.off, this.sp);
    out.x = k.x + fz * this.sp.side - fx * this.sp.back;
    out.z = k.z - fx * this.sp.side - fz * this.sp.back;
  }

  /** The way one of the block faces in its place: as the block does - or, on the bow of the single line, outwards from it. */
  faceOf(d: Dwarf): number {
    blockSpot(this.line, d.rank, d.off, this.sp);
    return this.unitAng + this.sp.turn;
  }
  private readonly at = { x: 0, z: 0 };
  private readonly at2 = { x: 0, z: 0 };

  /** The king goes where he was sent, a step of time at a time; and where he stands armed, he fights. */
  private kingWalk(dt: number): void {
    const k = this.king, km = this.kingM, occ = this.occ;
    // Out of doors they stand in the block; under the mountain, in a line behind him.
    const out = this.muster && this.kingArmed && this.kingAbroad;
    if (out !== this.formed) {
      this.formed = out;
      if (out) {
        this.ranks();
        // Facing the way he came out, until he is sent somewhere.
        if (this.unitAim !== this.unitAim && this.kingWi >= this.kingWay.length) this.unitAng = Math.atan2(-Math.sin(k.face), -Math.cos(k.face));
      } else {
        // Under the mountain again: the shields come down, and stay down until they are bidden up again.
        if (this.wall) {
          this.wall = false;
          this.line = false;
          this.jabAsk = false;
          this.jabHeld = false;
          this.events.push({ type: 'wall', on: false, line: false });
          this.structVersion++;
        }
        this.unform();
      }
    }
    if (this.formed && this.ranked !== this.bandOf().reduce((n, d) => n + (d.free ? 1 : 0), 0)) this.ranks();
    if (this.kingDown > 0) {
      this.kingDown -= dt;
      this.kingWay.length = 0;
      k.pace = 0;
      if (this.kingDown <= 0) {
        this.kingHp = WAR.hp * 0.5;
        this.thrownOut(km);
      }
      return;
    }
    const walled = this.formed && this.wall;
    if (walled) this.drill(dt);
    else {
      this.drillT = -1;
      this.jabRank = 0;
      this.jabAsk = false;
      if (this.kingArmed && this.foes > 0) {
        const t = this.foeNear(k.x, k.y, k.z, WAR.reach);
        if (t) {
          this.kingStrikeT -= dt;
          if (this.kingStrikeT <= 0) {
            this.kingStrikeT = WAR.every * (0.85 + this.rng.next() * 0.3);
            this.kingThrust = this.time;
            this.wound(t, WAR.hit, KING_ID);
            this.events.push({ type: 'thrust', x: t.x, y: t.y + 1, z: t.z });
          }
        }
      }
    }
    if (this.kingIn) {
      // The one who plays walks him now: his own way is forgotten, and they follow in a line.
      this.kingWay.length = 0;
      this.kingCame = false;
      return;
    }
    // Out under the sky on his own feet: where he next comes in under the mountain, the one who plays is him again.
    if (this.kingAbroad && this.kingWi < this.kingWay.length) this.kingCame = true;
    const turn = (to: number, rate: number): void => {
      let d = to - k.face;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      k.face += d * Math.min(1, dt * rate);
    };
    /** The block comes round to face a way, as fast as it can wheel: how far it has still to come. */
    const wheel = (to: number): number => {
      let d = to - this.unitAng;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      // (No faster than those at the ends of it can keep up with.)
      const keep = (this.wall ? WAR.wallKeep : WAR.keep) * 0.85 / Math.max(1, this.halfWide);
      const most = Math.min(this.wall ? WAR.wheel : WAR.turn, keep) * dt;
      const next = this.unitAng + Math.max(-most, Math.min(most, d));
      // (Not round into anybody who stands by: it waits for them.)
      if (Math.abs(d) > 1e-4) {
        swept = this.blockMeets(k.x, k.z, next);
        if (swept) {
          if (!swept.tall && swept.md <= 0 && this.movable(swept)) this.stepAside(swept as Dwarf, true, km);
          return Math.abs(d);
        }
      }
      this.unitAng = next;
      return Math.abs(d) - most;
    };
    let swept: Mover | null = null;
    /** Somebody is in the way of the block: it stands, asks them to move if they are of the mountain, and after a while goes no further. */
    const wait = (o: Mover): void => {
      k.pace += (0 - k.pace) * Math.min(1, dt * 8);
      this.kingStuck += dt;
      if (!o.tall && o.md <= 0 && this.movable(o)) this.stepAside(o as Dwarf, true, km);
      if (this.kingStuck > 4) {
        this.kingWay.length = 0;
        // (Of one who has come to rob there is nothing to say: it is being seen to.)
        if (!(o.tall && ((o as Trader).raid || (o as Trader).gob))) this.events.push({ type: 'hint', what: 'blockway' });
      }
    };
    if (this.kingWi >= this.kingWay.length) {
      k.pace += (0 - k.pace) * Math.min(1, dt * 8);
      if (this.formed) {
        if (this.unitAim === this.unitAim) wheel(this.unitAim);
        turn(this.unitAng + Math.PI, 9);
      }
      return;
    }
    const i = this.kingWi, key = this.kingWay[i], via = this.kingVia;
    const cx = keyX(key), cy = keyY(key), cz = keyZ(key);
    const tx = cx + 0.5 + (via && 2 * i + 1 < via.length ? via[2 * i] : 0), tz = cz + 0.5 + (via && 2 * i + 1 < via.length ? via[2 * i + 1] : 0);
    if (cx !== km.x || cz !== km.z || cy !== km.y) {
      // Into the next cell of his way: not through a shut gate, and not into anybody who stands there.
      if ((this.world.get(cx, cy, cz) & 0x7f) === GATE_SHUT || !this.nav.stands(cx, cy, cz)) {
        this.kingWay.length = 0;
        return;
      }
      const o = occ.get(key) ?? occ.get(key + 65536) ?? occ.get(key - 65536);
      if (o && o !== km && !(!o.tall && (o as Dwarf).free)) {
        k.pace += (0 - k.pace) * Math.min(1, dt * 8);
        this.kingStuck += dt;
        if (!o.tall && o.md <= 0 && this.movable(o)) this.stepAside(o as Dwarf, true, km);
        if (this.kingStuck > 4) this.kingWay.length = 0;
        return;
      }
    }
    const dx = tx - k.x, dz = tz - k.z, l = Math.hypot(dx, dz);
    let pace = walled ? WAR.wallWalk : this.kingArmed ? WAR.kingWalk * WAR.heavy : WAR.kingWalk;
    if (this.formed) {
      // Marching, the block faces the way it goes. With the shields up it goes as it stands - forward, sideways
      // or back, whichever way it is sent - and comes round, as it goes, only to the way it was told to face.
      const last = i === this.kingWay.length - 1;
      const short = last && l < 0.6;
      if (walled) {
        if (this.unitAim === this.unitAim) wheel(this.unitAim);
      } else if (!short) wheel(Math.atan2(dx, dz));
      // And he does not outwalk those who have to keep their places by him.
      let lag = 0;
      const at = this.at;
      for (const d of this.dwarfs) {
        if (!d.free || d.stun > 0 || d.lagT > WAR.lost) continue;
        this.placeOf(d, at);
        lag = Math.max(lag, Math.hypot(at.x - d.rx, at.z - d.rz));
      }
      // (But a few steps from where he goes in under the rock he waits for nobody: there is no place for a block before
      // the mouth of a cave, and the half of them would have to stand in the mountain. They go in after him, in a file.)
      const ahead = this.kingWay[Math.min(this.kingWay.length - 1, i + 5)];
      // (And nowhere for ever: where the block does not fit between the rocks, there are some who never get to
      // their places. After a moment he goes on, slower, and they come after as they can.)
      this.kingHeld = lag > WAR.lag ? this.kingHeld + (lag > WAR.lag + WAR.lagMore * 0.6 || this.kingHeld > 1.5 ? dt : 0) : 0;
      if (this.kingHeld > 1.5) pace *= 0.6;
      else if (lag > WAR.lag && this.world.gen.outdoors(keyX(ahead), keyY(ahead), keyZ(ahead))) pace *= Math.max(0, 1 - (lag - WAR.lag) / WAR.lagMore);
      turn(walled ? this.unitAng + Math.PI : Math.atan2(-dx, -dz), 9);
    } else if (l > 1e-4) turn(Math.atan2(-dx, -dz), 9);
    const step = pace * dt;
    if (this.formed) {
      // The block walks through nobody, and wheels through nobody.
      const far = Math.min(l, step);
      const met = l > 1e-6 && far > 0 ? this.blockMeets(k.x + (dx / l) * far, k.z + (dz / l) * far, this.unitAng) : null;
      if (met) {
        wait(met);
        return;
      }
    }
    this.kingStuck = 0;
    let there = false;
    if (l <= step) {
      k.x = tx;
      k.z = tz;
      k.y = cy;
      this.kingWi++;
      there = true;
    } else {
      k.x += (dx / l) * step;
      k.z += (dz / l) * step;
      const dy = cy - k.y;
      k.y += Math.sign(dy) * Math.min(Math.abs(dy), 4 * dt);
    }
    k.stride += step;
    k.pace += ((pace > 0 ? 1 : 0) - k.pace) * Math.min(1, dt * 8);
    // In under the mountain, from out of doors: there the one who plays is him again, and he goes no further of himself.
    if (there && this.kingCame && !this.world.gen.outdoors(cx, cy, cz)) {
      this.kingCame = false;
      this.kingWay.length = 0;
      // (In the mouth of a cave he looks the way it goes in, however he came round to it.)
      const den = this.dens.find(({ site: s }) => Math.hypot(cx - s.x, cz - s.z) < 5 && Math.abs(cy - s.y) < 4);
      if (den) k.face = Math.atan2(-IN_X[den.site.dir], -IN_Z[den.site.dir]);
      this.events.push({ type: 'kingin' });
      return;
    }
    if (this.kingWi >= this.kingWay.length) {
      k.y = cy;
      if (this.unitAim !== this.unitAim) this.unitAim = this.unitAng;
    }
  }

  /** The block breaks up: each of them takes a cell of its own again, and they follow the king in a line. */
  private unform(): void {
    this.formed = false;
    this.unitAt = -1;
    this.drillT = -1;
    const occ = this.occ;
    const free = this.dwarfs.filter((d) => d.free);
    for (const d of free) {
      const c = cellKey(d.x, d.y, d.z);
      if (occ.get(c) === d) occ.delete(c);
    }
    // Nobody goes through anybody to do it: each takes a cell that it can get to the middle of by a way
    // that keeps an elbow's length from everybody else, and from the way each of them goes - whoever has
    // the least way to go, first. One who has no such way yet stands where it is until it has.
    const left = new Set(free);
    for (const d of free) d.lagT = 0;
    for (;;) {
      let who: Dwarf | null = null, to: [number, number, number] | null = null, cost = Infinity;
      for (const d of left) {
        const c = this.settleTo(d);
        if (c && this.settleFar < cost) {
          cost = this.settleFar;
          who = d;
          to = c;
        }
      }
      if (!who || !to) break;
      left.delete(who);
      this.ground(who, to);
    }
    for (const d of left) {
      const c = cellKey(d.x, d.y, d.z);
      if (!occ.has(c)) occ.set(c, d);
      d.act = A_IDLE;
    }
    for (const d of this.dwarfs) {
      d.rank = 0;
      d.off = 0;
      d.slot = -1;
    }
  }

  /** Everybody near a place but one, each as the way it has still to go: from where it is to where its step takes it. Four numbers apiece. */
  private readonly ways: number[] = [];
  private waysNear(but: Mover, cx: number, cy: number, cz: number, far: number): number[] {
    const out = this.ways;
    out.length = 0;
    const add = (m: Mover): void => {
      if (m === but || Math.abs(m.rx - cx) > far || Math.abs(m.rz - cz) > far || Math.abs(m.ry - cy) > 1.5) return;
      const going = m.md > 0 && !(!m.tall && (m as Dwarf).free);
      out.push(m.rx, m.rz, going ? m.x + 0.5 + m.ex : m.rx, going ? m.z + 0.5 + m.ez : m.rz);
    };
    for (const d of this.dwarfs) add(d);
    for (const v of this.visitors) add(v);
    for (const t of this.traders) {
      // (One who lies on the ground is stepped over.)
      if (t.state === 3 || t.dead > 0) continue;
      add(t);
    }
    const k = this.king;
    if (Math.abs(k.x - cx) <= far && Math.abs(k.z - cz) <= far && Math.abs(k.y - cy) <= 1.5) out.push(k.x, k.z, k.x, k.z);
    return out;
  }

  /**
   * A cell for one of a block that has broken up: one that nobody has, and that it can walk to the
   * middle of without coming within an elbow's length of anybody, or of the way anybody is going - the
   * nearest such. (Of one who is nearer than that already, it is enough not to come nearer.) How far
   * it is, in `settleFar`.
   */
  private settleFar = 0;
  private settleTo(d: Dwarf): [number, number, number] | null {
    const nav = this.nav, occ = this.occ, room = WAR.elbow;
    const ways = this.waysNear(d, d.rx, d.ry, d.rz, 4.5);
    let best: [number, number, number] | null = null, cost = Infinity;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (const dy of [0, 1, -1]) {
          const px = d.x + dx, py = d.y + dy, pz = d.z + dz;
          if (!nav.stands(px, py, pz)) continue;
          const c = cellKey(px, py, pz);
          const o = occ.get(c) ?? occ.get(c + 65536) ?? occ.get(c - 65536);
          if ((o && o !== d) || this.taken(px, py, pz, d)) continue;
          const tx = px + 0.5, tz = pz + 0.5;
          const far = Math.hypot(tx - d.rx, tz - d.rz) + (dy !== 0 ? 0.5 : 0);
          if (far >= cost) continue;
          let clear = true;
          for (let j = 0; j < ways.length && clear; j += 4) {
            const now = segPoint(ways[j], ways[j + 1], ways[j + 2], ways[j + 3], d.rx, d.rz);
            clear = segSeg(d.rx, d.rz, tx, tz, ways[j], ways[j + 1], ways[j + 2], ways[j + 3]) >= Math.min(room, now - 0.01);
          }
          if (!clear) continue;
          cost = far;
          best = [px, py, pz];
        }
      }
    }
    this.settleFar = cost;
    return best;
  }

  /**
   * One of the block is of it no longer: it takes the nearest cell that nobody is in, and walks to the
   * middle of it. Or the cell it is given.
   */
  private ground(d: Dwarf, to: [number, number, number] | null = null): void {
    d.free = false;
    d.lagT = 0;
    const old = cellKey(d.x, d.y, d.z);
    if (this.occ.get(old) === d) this.occ.delete(old);
    const cell = to ?? (this.nav.stands(d.x, d.y, d.z) ? this.freeNear(d.x, d.y, d.z, d, 5) : this.nav.nearestStand(d.x, d.y, d.z, 3));
    const fx = Math.floor(d.rx), fz = Math.floor(d.rz);
    d.fx = fx;
    d.fy = d.y;
    d.fz = fz;
    d.efx = d.rx - fx - 0.5;
    d.efz = d.rz - fz - 0.5;
    if (cell) {
      d.x = cell[0];
      d.y = cell[1];
      d.z = cell[2];
    }
    d.ex = d.ez = 0;
    const c = cellKey(d.x, d.y, d.z);
    if (!this.occ.has(c)) this.occ.set(c, d);
    else if (this.occ.get(c) !== d) d.crowded = true;
    d.path = [];
    d.pi = 0;
    d.via = null;
    this.claimPlace(d, c);
    const gx = d.x + 0.5 - d.rx, gz = d.z + 0.5 - d.rz;
    d.mt = 0;
    d.md = Math.max(0.1, Math.hypot(gx, gz) / DWARF.walk);
    d.side = 0;
    d.stepT = this.time;
    d.act = A_WALK;
    d.face = d.md > 0.12 ? Math.atan2(gx, gz) : d.face;
  }

  /** One who goes armed comes out of doors, where the block stands: from here on it goes where its place is, and not from cell to cell. */
  private setFree(d: Dwarf): void {
    d.path = [];
    d.pi = 0;
    d.via = null;
    this.unclaim(d);
    d.free = true;
    d.lagT = d.heldT = 0;
    d.ex = d.ez = d.efx = d.efz = 0;
    d.lx = d.lz = d.sx = d.sz = 0;
    d.pass = -1;
    d.act = A_IDLE;
  }

  /**
   * One of the block moves a little way over the ground. Into another cell only where it can stand
   * there, a step up or down at the most - and where nobody who is not of the block is. Says whether it moved.
   */
  private freeStep(d: Dwarf, mx: number, mz: number): boolean {
    const nx = d.rx + mx, nz = d.rz + mz;
    const cx = Math.floor(nx), cz = Math.floor(nz);
    if (cx === d.x && cz === d.z) {
      d.rx = nx;
      d.rz = nz;
      return true;
    }
    const nav = this.nav, occ = this.occ;
    for (let j = 0; j < 3; j++) {
      const y = d.y + (j === 0 ? 0 : j === 1 ? 1 : -1);
      if (!nav.stands(cx, y, cz)) continue;
      const c = cellKey(cx, y, cz);
      const o = occ.get(c) ?? occ.get(c + 65536) ?? occ.get(c - 65536);
      if (o && o !== d && o !== this.kingM && !(!o.tall && (o as Dwarf).free)) {
        // Somebody of the mountain is in the way: they are asked to move. (One who has come to rob is not asked.)
        if (!o.tall && o.md <= 0 && this.movable(o)) this.stepAside(o as Dwarf, true, d);
        return false;
      }
      const old = cellKey(d.x, d.y, d.z);
      if (occ.get(old) === d) occ.delete(old);
      d.x = cx;
      d.y = y;
      d.z = cz;
      if (!occ.has(c)) occ.set(c, d);
      d.rx = nx;
      d.rz = nz;
      return true;
    }
    return false;
  }

  /**
   * One of the block, out of doors: it makes for its place by the king, and keeps it as he goes. Where
   * something stands between it and its place - a tree, a rock - it goes round by the cells.
   */
  private freeMove(d: Dwarf, dt: number): void {
    const at = this.at, k = this.king;
    this.placeOf(d, at);
    let gx = at.x, gz = at.z;
    const lag = Math.hypot(gx - d.rx, gz - d.rz);
    // Round whatever is in the way: by a way of cells, a cell at a time.
    if (d.pi < d.path.length) {
      const c = d.path[d.pi];
      const px = keyX(c) + 0.5, pz = keyZ(c) + 0.5;
      if (Math.hypot(px - d.rx, pz - d.rz) < 0.2 || lag < 1.2) {
        d.pi++;
        if (lag < 1.2) d.pi = d.path.length;
      } else {
        gx = px;
        gz = pz;
      }
    }
    const dx = gx - d.rx, dz = gz - d.rz, far = Math.hypot(dx, dz);
    const most = (this.wall ? WAR.wallKeep : WAR.keep) * dt;
    const step = Math.min(far, most);
    let mx = far > 1e-6 ? (dx / far) * step : 0, mz = far > 1e-6 ? (dz / far) * step : 0;
    // Whoever is near and not of the block: and a barrow.
    this.outsiders(d.rx, d.ry, d.rz, 2.5);
    const by = this.nearBy;
    if (lag > 0.25) {
      // On the way to its place: not through the others, nor through the king. It does not step in
      // nearer than an elbow's length to anybody: what of its step would bring it there it takes to
      // the side instead, the side its place lies to, and so goes round.
      const round = (ox: number, oz: number, R: number): void => {
        const ex = ox - d.rx, ez = oz - d.rz, l = Math.hypot(ex, ez);
        if (l >= R + most * 2 || l < 1e-4) return;
        const ux = ex / l, uz = ez / l;
        const toward = mx * ux + mz * uz;
        if (toward > 0 && l - toward < R) {
          const cut = Math.min(toward, R - (l - toward));
          const turn = (gx - d.rx) * -uz + (gz - d.rz) * ux >= 0 ? 1 : -1;
          mx += -ux * cut - uz * turn * cut;
          mz += -uz * cut + ux * turn * cut;
        }
      };
      const R = WAR.elbow + 0.05;
      for (const o of this.dwarfs) if (o !== d && o.free && Math.abs(o.ry - d.ry) < 1.5) round(o.rx, o.rz, R);
      round(k.x, k.z, R);
      // (And round whoever is not of the block, and round a barrow.)
      for (let i = 0; i < by.length; i += 3) round(by[i], by[i + 1], by[i + 2] + 0.04);
    }
    // And where that is not enough - between two of them, say, or behind one who is kept from its own
    // place - it stands and waits, rather than go through: until it has been kept from its place so
    // long that it must be let by. (Into somebody who is not of the block it does not step at all.)
    if (mx !== 0 || mz !== 0) {
      const nx = d.rx + mx, nz = d.rz + mz;
      const tight = (ox: number, oz: number, T: number): boolean => {
        const now = Math.hypot(ox - nx, oz - nz);
        return now < T && now < Math.hypot(ox - d.rx, oz - d.rz);
      };
      let held = false;
      for (let i = 0; i < by.length && !held; i += 3) held = tight(by[i], by[i + 1], by[i + 2]);
      if (!held && d.heldT < WAR.lost) {
        held = tight(k.x, k.z, WAR.tight);
        let mate: Dwarf | null = null;
        if (!held) {
          for (const o of this.dwarfs) {
            if (o === d || !o.free || Math.abs(o.ry - d.ry) >= 1.5 || !tight(o.rx, o.rz, WAR.tight)) continue;
            held = true;
            mate = o;
            break;
          }
        }
        if (held) {
          d.heldT += dt;
          // Kept back by one who stands in its own place: the two change places. This one takes the
          // place before it, and the one who stood there goes on to where this one was going - which
          // it has an open way to. So nobody pushes through anybody.
          if (mate && mate.rank > 0 && d.rank > 0 && d.heldT > WAR.swap) {
            const pl = this.at2;
            this.placeOf(mate, pl);
            const its = Math.hypot(pl.x - mate.rx, pl.z - mate.rz), mine = Math.hypot(at.x - d.rx, at.z - d.rz);
            // (Or neither is in its place, and it is the shorter way for the two of them.)
            if (its < 0.2 || Math.hypot(pl.x - d.rx, pl.z - d.rz) + Math.hypot(at.x - mate.rx, at.z - mate.rz) < its + mine - 0.05) {
              const rank = d.rank, off = d.off;
              d.rank = mate.rank;
              d.off = mate.off;
              mate.rank = rank;
              mate.off = off;
              d.heldT = mate.heldT = 0;
              d.lagT = mate.lagT = 0;
              d.path.length = d.pi = 0;
            }
          }
        }
      }
      if (held) mx = mz = 0;
    }
    if (lag < 0.15) d.heldT = 0;
    // Whoever is nearer than that already pushes it off a little: somebody who is not of the block and
    // has come up close - a merchant on the road, say - whose way it leans out of; and one of the block
    // that has been pushed up against it.
    {
      let qx = 0, qz = 0;
      const off = (ox: number, oz: number, R: number): void => {
        const ex = d.rx - ox, ez = d.rz - oz, l = Math.hypot(ex, ez);
        if (l >= R || l < 1e-4) return;
        const push = Math.min(most, (R - l) * 0.5);
        qx += (ex / l) * push;
        qz += (ez / l) * push;
      };
      for (let i = 0; i < by.length; i += 3) off(by[i], by[i + 1], by[i + 2]);
      for (const o of this.dwarfs) if (o !== d && o.free && Math.abs(o.ry - d.ry) < 1.5) off(o.rx, o.rz, WAR.elbow);
      off(k.x, k.z, WAR.elbow);
      if (qx !== 0 || qz !== 0) {
        mx += qx;
        mz += qz;
        const l = Math.hypot(mx, mz);
        if (l > most) {
          mx *= most / l;
          mz *= most / l;
        }
      }
    }
    const ox = d.rx, oz = d.rz;
    const moved = (mx !== 0 || mz !== 0) && (this.freeStep(d, mx, mz) || (mx !== 0 && this.freeStep(d, mx, 0)) || (mz !== 0 && this.freeStep(d, 0, mz)));
    const went = Math.hypot(d.rx - ox, d.rz - oz);
    // Kept from its place: after a while it looks for a way round.
    if (lag > 0.7 && went < most * 0.3) {
      d.lagT += dt;
      if (d.lagT > WAR.stuck && d.pi >= d.path.length && this.searchNodes < SEARCH_BUDGET) {
        const to = this.nav.nearestStand(Math.floor(at.x), d.y, Math.floor(at.z), 2);
        const f = to ? this.nav.pathTo(d.x, d.y, d.z, to[0], to[1], to[2], false, 6000) : null;
        this.searchNodes += this.nav.lastNodes;
        if (f && f.path.length > 0) {
          d.path = f.path;
          d.pi = 0;
        }
        d.lagT = f && f.path.length > 0 ? WAR.stuck * 0.5 : WAR.lost + 1;
      }
    } else if (lag < 0.7) d.lagT = 0;
    d.act = moved && went > 0.004 ? A_WALK : A_IDLE;
    // Up and down with the ground.
    const rise = d.y - d.ry;
    d.ry += Math.sign(rise) * Math.min(Math.abs(rise), 5 * dt);
    // Facing as the block faces, in its place; and the way it goes, on the way to it.
    const want = this.wall || lag < 0.35 ? this.faceOf(d) : Math.atan2(d.rx - ox, d.rz - oz);
    if (this.wall || lag < 0.35 || went > 0.004) {
      let t = want - d.face;
      t = Math.atan2(Math.sin(t), Math.cos(t));
      d.face += t * Math.min(1, dt * 10);
    }
    // Marching, each thrusts at whoever comes within reach of it. (With the shields up they do it together.)
    if (!this.wall && this.foes > 0) {
      const t = this.foeNear(d.rx, d.ry, d.rz, WAR.reach);
      if (t) {
        d.face = Math.atan2(t.rx - d.rx, t.rz - d.rz);
        d.strikeT -= dt;
        if (d.strikeT <= 0) {
          d.strikeT = WAR.every * (0.85 + this.rng.next() * 0.3);
          d.thrust = this.time;
          this.wound(t, WAR.hit, d.id);
          this.events.push({ type: 'thrust', x: t.x, y: t.y + 1, z: t.z });
        }
      }
    }
  }

  /**
   * The drill of the spears, with the shields up. They do not thrust of themselves: they thrust on the word
   * (see `thrust`). One word, one thrust: a beat out and a beat back, all of one rank together - the front
   * rank, and at the next word the rear rank, over their shoulders; and so on, turn about. (The single line
   * is one rank: every spear of it goes out at every word.) At its full reach each spear goes home in
   * whoever is nearest before it: that is the blow.
   */
  private drill(dt: number): void {
    const k = this.king;
    // The spears stand out before the wall: what is behind it they do not reach.
    const fx = Math.sin(this.unitAng), fz = Math.cos(this.unitAng);
    const of = (d: Dwarf): boolean => d.free && d.stun <= 0 && d.rank > 0;
    if (this.drillT >= 0) {
      this.drillT += dt;
      if (this.jabRank > 0 && this.drillT >= WAR.beat) {
        // At the full reach of them: whoever is there has it.
        const rank = this.jabRank;
        this.jabRank = 0;
        const stab = (x: number, y: number, z: number, by: number): void => {
          const t = this.foes > 0 ? this.foeNear(x, y, z, WAR.reach, fx, fz) : null;
          if (!t) return;
          this.wound(t, WAR.hit, by);
          this.events.push({ type: 'thrust', x: t.x, y: t.y + 1, z: t.z });
        };
        if (rank === 1) stab(k.x, k.y, k.z, KING_ID);
        for (const d of this.dwarfs) if (of(d) && this.jabOf(d.rank) === rank) stab(d.rx, d.ry, d.rz, d.id);
      }
      // (A thrust begun is finished: the next begins when the spears are back.)
      if (this.drillT < 2 * WAR.beat) return;
      this.drillT = -1;
    }
    if (!this.jabAsk && !this.jabHeld) return;
    this.jabAsk = false;
    // Whose turn it is: and if there is nobody of those, the others'.
    let rank = this.jabNext;
    if (rank === 2 && !this.dwarfs.some((d) => of(d) && this.jabOf(d.rank) === 2)) rank = 1;
    this.jabNext = rank === 1 ? 2 : 1;
    this.jabRank = rank;
    this.drillT = 0;
    // Out they go, all of them together.
    if (rank === 1) this.kingThrust = this.time;
    for (const d of this.dwarfs) if (of(d) && this.jabOf(d.rank) === rank) d.thrust = this.time;
    this.events.push({ type: 'drill', rank, x: Math.floor(k.x), y: Math.floor(k.y), z: Math.floor(k.z) });
  }

  /**
   * One who goes armed, and is not out of doors in the block: it follows the king in a line, each where
   * he stood a moment ago. And it thrusts at whoever comes within reach of its spear. False if they are
   * not to go armed at all.
   */
  private band(d: Dwarf, dt: number): boolean {
    if (!this.muster) return false;
    const here = cellKey(d.x, d.y, d.z);
    if (this.foes > 0) {
      const t = this.foeNear(d.rx, d.ry, d.rz, WAR.reach);
      if (t) {
        d.face = Math.atan2(t.rx - d.rx, t.rz - d.rz);
        d.strikeT -= dt;
        if (d.strikeT <= 0) {
          d.strikeT = WAR.every * (0.85 + this.rng.next() * 0.3);
          d.thrust = this.time;
          this.wound(t, WAR.hit, d.id);
          this.events.push({ type: 'thrust', x: t.x, y: t.y + 1, z: t.z });
        }
        return true;
      }
    }
    d.wait -= dt;
    if (d.wait > 0) return true;
    d.wait = 0.2 + (d.id % 3) * 0.06;
    let goal = -1, near = false;
    const km = this.kingM;
    // In a line behind him, each where he stood a moment ago - or, where he has not stood anywhere yet, near him.
    const i = this.bandOf().indexOf(d), tr = this.trail;
    if (i + 1 < tr.length && tr[0] === this.kingKey) goal = tr[i + 1];
    else {
      near = true;
      goal = this.kingKey;
      if (Math.abs(d.x - km.x) + Math.abs(d.z - km.z) <= 2 + (i >> 1) && Math.abs(d.y - km.y) <= 2) goal = here;
    }
    if (this.formed) {
      // The block stands out of doors: it makes for its place in it, and from the door on it goes as one of it.
      const at = this.at;
      this.placeOf(d, at);
      const to = this.nav.nearestStand(Math.floor(at.x), km.y, Math.floor(at.z), 2);
      goal = to ? cellKey(to[0], to[1], to[2]) : this.kingKey;
      near = true;
    }
    if (goal === here || goal < 0) {
      d.face = Math.atan2(km.rx - d.rx, km.rz - d.rz);
      return true;
    }
    const f = this.nav.pathTo(d.x, d.y, d.z, keyX(goal), keyY(goal), keyZ(goal), near, 12000);
    if (f && f.path.length > 0) this.go(d, f.path);
    else d.wait = 1;
    return true;
  }

  /** The nearest of those who have come to rob, on its feet and within so far of a place - and, of a wall of shields, before it. */
  private foeNear(x: number, y: number, z: number, r: number, fx = 0, fz = 0): Trader | null {
    let best: Trader | null = null, bestD = r;
    for (const t of this.traders) {
      if (!t.raid || t.dead > 0 || Math.abs(t.ry - y) > 1.6) continue;
      // (The troll is as broad as two: one is at it sooner.)
      const d = Math.hypot(t.rx - x, t.rz - z) - (t.troll ? 0.6 : 0);
      // (Given a way that is faced: only what is before it, or beside it - not what is behind.)
      if ((fx !== 0 || fz !== 0) && d > 0.5 && ((t.rx - x) * fx + (t.rz - z) * fz) / d < WAR.arc) continue;
      if (d <= bestD && this.canStrike(x, y, z, t.rx, t.ry, t.rz)) {
        bestD = d;
        best = t;
      }
    }
    return best;
  }

  /**
   * Can one who stands there strike one who stands here - with a cudgel, a spear, a halberd? Not through rock
   * or a wall, nor through a gate or a door that is shut, nor over a battlement: the way between the two, as
   * high as the chest, is to be open all along - and not only by the crack between two walls that meet at a corner.
   */
  private canStrike(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    const w = this.world;
    const open = (x: number, y: number, z: number): boolean => {
      const id = w.get(x, y, z);
      return SOLID[id] !== 1 && (id & 0x7f) !== GATE_SHUT;
    };
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / 0.15));
    let cx = Math.floor(x0), cz = Math.floor(z0);
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      const x = Math.floor(x0 + dx * f), y = Math.floor(y0 + 0.95 + dy * f), z = Math.floor(z0 + dz * f);
      if (i < n && !open(x, y, z)) return false;
      if (x !== cx && z !== cz && !open(x, y, cz) && !open(cx, y, z)) return false;
      cx = x;
      cz = z;
    }
    return true;
  }

  /** The way to where one can strike another from: a place beside it, with no wall and no shut gate between. An empty way: it stands there. Null: there is none. */
  private wayAt(a: Mover, b: Mover, most: number): { path: number[] } | null {
    const goal: GoalFn = (x, y, z) =>
      Math.abs(x - b.x) <= 1 && Math.abs(z - b.z) <= 1 && Math.abs(y - b.y) <= 1 && !(x === b.x && z === b.z) &&
      this.canStrike(x + 0.5, y, z + 0.5, b.x + 0.5, b.y, b.z + 0.5) ? 1 : 0;
    return this.nav.find(a.x, a.y, a.z, goal, false, most, b.x, b.y, b.z);
  }

  /** A thrust goes home. They wear no armour: it takes what it takes - but for a troll, whose hide keeps out most of it. */
  private wound(t: Trader, dmg: number, by: number, far = false): void {
    if (t.dead > 0) return;
    if (t.troll) dmg = (dmg * (100 - WAR.troll.armour)) / 100;
    t.hp -= dmg;
    // (Less than a thousandth of a life is none.)
    if (t.hp < 1e-6) t.hp = 0;
    t.hurtT = this.time;
    // (A bolt is a moment in the air: what it did is told when it is there.)
    const from = far ? this.byId(by) : null;
    this.events.push({ type: 'hit', x: t.rx, y: t.ry, z: t.rz, n: dmg, who: 'foe', after: from ? Math.hypot(t.rx - from.rx, t.ry - from.ry, t.rz - from.rz) / GUARD.flies : 0 });
    if (t.hp > 0) {
      // It knows who did that. (A bolt from above is not somebody to go for.)
      if (t.foe === -1 && !far) t.foe = by;
      return;
    }
    t.hp = 0;
    t.dead = t.troll ? WAR.troll.lie : WAR.lie;
    // It lies where it fell, in nobody's way: whoever comes by steps over it.
    t.md = 0;
    t.mt = 0;
    t.pass = -1;
    t.path = [];
    t.pi = 0;
    this.unclaim(t);
    const at = cellKey(t.x, t.y, t.z);
    if (this.occ.get(at) === t) this.occ.delete(at);
    if (t.troll) this.reserve(t, false);
    t.foe = -1;
    t.say = '';
    t.sayT = 0;
    if (t.loot > 0) {
      this.layDown(t.x, t.y, t.z, R_GOLD, t.loot);
      t.loot = 0;
    }
    this.events.push({ type: 'fell', who: t.troll ? 3 : t.gob ? 2 : 1, king: false, x: t.x, y: t.y, z: t.z, ...(t.den !== undefined ? { den: true } : {}) });
    this.structVersion++;
  }

  /** Is this one of the band - or the king - armed and on its feet? */
  private fights(m: Mover | null): boolean {
    if (!m) return false;
    if (m === this.kingM) return this.kingArmed && this.kingDown <= 0;
    const d = m as Dwarf;
    return !m.tall && (d.armed === true || d.guard === true) && d.stun <= 0;
  }

  /**
   * A blow lands on one of the band: its armour takes most of it from in front, and half from the side or behind. Of one
   * who has no armour on - only the folk of the troll caves strike at those - it takes nothing. `by`: who struck it, if it is one of them.
   */
  private hurt(m: Mover, dmg: number, ax: number, az: number, by: Trader | null = null): void {
    const king = m === this.kingM;
    const clad = king ? this.kingArmed : (m as Dwarf).armed || (m as Dwarf).guard || (m as Dwarf).bow;
    if (by && by.den !== undefined) this.felledBy.set(m.id, by.den);
    const fx = king ? -Math.sin(this.king.face) : Math.sin(m.face), fz = king ? -Math.cos(this.king.face) : Math.cos(m.face);
    const dx = ax - m.rx, dz = az - m.rz, l = Math.hypot(dx, dz) || 1;
    // Behind a shield that is up, from in front; else what the armour keeps out by itself.
    const armour = !clad ? 0 : (this.wall && (dx * fx + dz * fz) / l >= WAR.frontCos ? WAR.front : WAR.side) * (by?.troll ? WAR.troll.pierce : 1);
    const got = dmg * (1 - armour / 100);
    this.events.push({ type: 'hit', x: m.rx, y: m.ry, z: m.rz, n: got, who: king ? 'king' : 'band', after: 0 });
    if (king) {
      this.kingHp -= got;
      this.kingHurt = this.time;
      if (this.kingHp > 0) return;
      this.kingHp = 0;
      this.kingDown = WAR.down;
      this.kingWay.length = 0;
      this.events.push({ type: 'fell', who: 0, king: true, x: m.x, y: m.y, z: m.z });
      return;
    }
    const d = m as Dwarf;
    d.hp -= got;
    d.hurtT = this.time;
    if (d.hp > 0) return;
    // Down - and up again in a while, with half its strength.
    d.hp = WAR.hp * 0.5;
    this.knock(d, WAR.down);
    this.events.push({ type: 'fell', who: 0, king: false, x: d.x, y: d.y, z: d.z });
  }

  /** What a blow of so much does to one of the band, from in front and from the side: for the checks. */
  blowOn(dmg: number, front: boolean): number {
    return dmg * (1 - (front && this.wall ? WAR.front : WAR.side) / 100);
  }

  /** One of the band - or the king - who stands in this one's way: near it, and between it and the gate. */
  private blocker(t: Trader): Mover | null {
    const gx = this.way.x + 0.5, gz = GATE_Z;
    const mine = Math.hypot(t.rx - gx, t.rz - gz);
    const toGate = t.state === 5 || t.state === 6;
    // (By its fire: whoever comes near the fire under arms.)
    const c = t.state === 11 || t.state === 12 ? this.campById(t.camp) : null;
    let best: Mover | null = null, bestD = toGate ? WAR.see : c ? CAMP.near + CAMP.ring + 2 : 3.5;
    const look = (m: Mover): void => {
      if (!this.fights(m) || Math.abs(m.ry - t.ry) > 3) return;
      const d = Math.hypot(m.rx - t.rx, m.rz - t.rz);
      if (d > bestD) return;
      // (With the gate shut between them there is no getting at each other.)
      if (!this.wayOpen && m.z < GATE_Z !== t.z < GATE_Z) return;
      if (toGate && Math.hypot(m.rx - gx, m.rz - gz) > mine + 1.5) return;
      if (c && Math.hypot(m.rx - c.x - 0.5, m.rz - c.z - 0.5) > CAMP.near) return;
      bestD = d;
      best = m;
    };
    look(this.kingM);
    for (const d of this.dwarfs) if (d.armed || d.guard) look(d);
    return best;
  }

  /** After a fight, on with what it came for. */
  private resume(t: Trader): void {
    if (t.den !== undefined) {
      this.go(t, [], false);
      return;
    }
    t.job = t.state === 6 ? 6 : 0;
    t.aim = -1;
    if (t.state === 5) {
      const at = t.gob ? this.gobPost(t.spot) : this.raidPost(t.spot);
      this.fit(t);
      const f = this.nav.pathTo(t.x, t.y, t.z, at[0], at[1], at[2], false, 30000);
      this.unfit();
      if (f) this.go(t, f.path);
      else this.raidOut(t);
    } else if (t.state === 7) {
      if (t.gob) {
        if (!this.gobIn(t)) this.raidOut(t);
      } else if (!this.raidIn(t)) this.atGate(t);
    } else if (t.state === 9) this.raidOut(t);
    else if (t.state === 13) this.leave(t);
    else if ((t.state === 11 || t.state === 12) && t.home >= 0) {
      // Back to its place by the fire.
      this.fit(t);
      const f = this.nav.pathTo(t.x, t.y, t.z, keyX(t.home), keyY(t.home), keyZ(t.home), true, 8000);
      this.unfit();
      this.go(t, f ? f.path : []);
    } else this.go(t, [], false);
  }

  /**
   * One who has come to rob, and the king's band: it goes for whoever of them stands between it and the
   * gate - or has drawn its blood - and strikes when it is near enough. True while it is at that.
   */
  private fray(t: Trader, dt: number): boolean {
    if (!this.kingArmed && !this.muster && this.guards === 0) {
      if (t.foe === -1) return false;
      t.foe = -1;
      this.resume(t);
      return false;
    }
    let m = t.foe !== -1 ? this.moverOf(t.foe) : null;
    if (m && (!this.fights(m) || Math.hypot(m.rx - t.rx, m.rz - t.rz) > WAR.see * 1.6)) m = null;
    if (!m && this.time >= t.calmT) m = this.blocker(t);
    if (!m) {
      if (t.foe === -1) return false;
      t.foe = -1;
      this.resume(t);
      return false;
    }
    t.foe = m === this.kingM ? KING_ID : m.id;
    return this.goAt(t, m, dt);
  }

  /** At somebody: up to them, and a blow at them when they are near enough. False when there is no getting at them. */
  private goAt(t: Trader, m: Mover, dt: number): boolean {
    const dist = Math.hypot(m.rx - t.rx, m.rz - t.rz);
    if (dist <= WAR.foeReach && Math.abs(m.ry - t.ry) < 1.6 && this.canStrike(t.rx, t.ry, t.rz, m.rx, m.ry, m.rz)) {
      if (t.pi < t.path.length) this.go(t, [], false);
      t.face = Math.atan2(m.rx - t.rx, m.rz - t.rz);
      t.job = 7;
      t.strikeT -= dt;
      if (t.strikeT <= 0) {
        const c = t.gob ? WAR.goblin : WAR.raider;
        t.strikeT = c.every * (0.85 + this.rng.next() * 0.3);
        t.hit = 0;
        this.hurt(m, c.hit, t.rx, t.rz, t);
        this.events.push({ type: 'blow', x: m.x, y: m.y + 1, z: m.z, what: 'shield' });
      } else t.hit += dt;
      return true;
    }
    t.job = 0;
    // Not near enough yet: up to it.
    if (t.pi >= t.path.length || this.time - t.frayT > 0.8) {
      t.frayT = this.time;
      this.fit(t);
      const f = this.wayAt(t, m, 6000);
      this.unfit();
      if (!f || f.path.length === 0) {
        // No way to it - there is a wall between them: it lets it be, and does not ask again at once.
        if (!f) {
          t.foe = -1;
          t.calmT = this.time + 2;
          this.resume(t);
          return false;
        }
        return true;
      }
      this.go(t, f.path, false);
    }
    if (t.pi < t.path.length) {
      const key = t.path[t.pi];
      const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
      if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz) || this.shutAt(tx, ty, tz)) {
        this.go(t, [], false);
        return true;
      }
      if (this.barred(t, tx, ty, tz)) return true;
      t.pi++;
      this.beginStep(t, tx, ty, tz, false);
    }
    return true;
  }

  // ---- the hoard -------------------------------------------------------------------------------------------
  //
  // Coins are not kept in a stockpile. They lie on the floor where they were struck or paid, until a chest is
  // set down somewhere under the mountain: then the dwarfs carry them there. What the chest has no room for
  // is heaped about it, in one pile that grows out and up, and lifts the chest with it. Chest and pile are
  // one: coins are brought to it, and taken from it, at whatever place of it one comes to first.

  /** Coins found in stockpiles when a game was read back, and laid beside them. */
  coinsMoved = 0;
  /** The hoards: where each was begun, how many coins are in it, and the places it lies on - the chest's two first, and then the nearest to it first. */
  hoards: Hoard[] = [];
  /** When the floor about it was last looked over. */
  private heapSeen = -1000;

  /** Why a hoard cannot be begun here - or nothing, if it can. */
  hoardWhy(x: number, y: number, z: number): string {
    if (!this.nav.stands(x, y, z) || CLIMB[this.world.get(x, y, z)]) return 'The chest stands on a floor.';
    if (this.world.gen.outdoors(x, y, z)) return 'The chest is kept under the mountain.';
    const k = cellKey(x, y, z);
    if (this.piles.has(k) || this.structAt.has(k) || this.inPlan(x, y, z)) return 'Something else has that place.';
    return '';
  }

  /** The cell beside one, a quarter turn at a time: +x, -x, +z, -z. */
  private static readonly BESIDE: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /** May a place of the chest be here? On a floor nothing else has - or where the hoard lies already, since it is taken up to be moved. */
  private chestFits(x: number, y: number, z: number): string {
    return this.piles.get(cellKey(x, y, z))?.gold ? '' : this.hoardWhy(x, y, z);
  }

  /** The second place of a treasury chest set down here with its length that way; or -1 if it has not the room. */
  chestSite(x: number, y: number, z: number, dir: number): number {
    if (this.chestFits(x, y, z)) return -1;
    const [dx, dz] = Game.BESIDE[dir & 3];
    return this.chestFits(x + dx, y, z + dz) ? -1 : cellKey(x + dx, y, z + dz);
  }

  /**
   * Set the treasury chest down on a floor under the mountain, its length the way `dir` says - or, if it has
   * not the room that way, whichever way it has. There is one: set down again, it is moved, and what lay in
   * it and about it lies loose until the dwarfs have carried it over. Says why not, if not.
   */
  placeHoard(x: number, y: number, z: number, dir = 0): string {
    const why = this.chestFits(x, y, z);
    if (why) return why;
    let second = -1;
    for (let k = 0; k < 4 && second < 0; k++) second = this.chestSite(x, y, z, (dir + k) & 3);
    if (second < 0) return 'The chest is two places long: it wants a floor of two side by side.';
    const moved = this.hoards.length > 0;
    for (const old of this.hoards.slice()) this.removeHoard(old, true);
    const h: Hoard = { x, y, z, n: 0, cells: [] };
    this.hoards.push(h);
    this.openHoard(h, cellKey(x, y, z));
    this.openHoard(h, second);
    this.events.push({ type: 'hoard', x, y, z, on: true, moved });
    this.ordered();
    return '';
  }

  private openHoard(h: Hoard, k: number): void {
    this.piles.set(k, { kind: R_GOLD, n: 0, closing: false, gold: true });
    this.nav.gold.add(k);
    this.yardCells.set(keyX(k), keyY(k), keyZ(k), true);
    this.stores.set(keyX(k), keyY(k), keyZ(k), true);
    h.cells.push(k);
    this.storeVersion++;
    this.workVersion++;
  }

  private closeHoard(k: number): void {
    const x = keyX(k), y = keyY(k), z = keyZ(k);
    this.piles.delete(k);
    this.nav.gold.delete(k);
    this.yardCells.set(x, y, z, false);
    this.stores.set(x, y, z, this.heaps.has(k));
  }

  /** The hoard with a place at this cell, if there is one. */
  hoardAt(k: number): Hoard | null {
    if (!this.nav.gold.has(k)) return null;
    return this.hoards.length === 1 ? this.hoards[0] : this.hoards.find((h) => h.cells.includes(k)) ?? null;
  }

  /** Is this one of the two places the treasury chest stands on? */
  inChest(k: number): boolean {
    const h = this.hoards[0];
    return h !== undefined && (k === h.cells[0] || (h.cells.length > 1 && k === h.cells[1]));
  }

  /** How high the gold lies at a place of the treasury, on the whole: of the two the chest stands on, how high it lies under the chest. */
  goldHigh(k: number): number {
    const h = this.hoards[0];
    if (!h?.heap || !this.nav.gold.has(k)) return 0;
    return this.inChest(k) ? h.heap.lift : h.heap.mean(keyX(k), keyZ(k));
  }

  /** How high the chest has been lifted by the gold under it. */
  get chestLift(): number {
    return this.hoards[0]?.heap?.lift ?? 0;
  }

  /**
   * The slope the gold about a chest lies in, for the floor as it is now: worked out anew when something
   * there has changed. It lies on the open floor about the chest, by the way one walks and not through a wall.
   * Places beside the works and before doors, and ways one or two cells wide, are kept clear as long as
   * there is anywhere else; and it stays under the roof, and under any lamp that hangs there.
   */
  private heapOf(h: Hoard): GoldHeap {
    if (h.heap && this.time >= this.heapSeen && this.time - this.heapSeen < 2) return h.heap;
    this.heapSeen = this.time;
    const w = this.world, nav = this.nav, y = h.y, W = HOARD.wide + 2, n = W * 2 + 1, x0 = h.x - W, z0 = h.z - W;
    const own = new Set(h.cells);
    const bare = (x: number, cy: number, z: number): boolean => {
      const id = w.get(x, cy, z);
      return isVoid(id) && (id & 0x7f) === AIR;
    };
    // What each cell about it is: rock; open, but not for gold; a work, or a shut gate; or floor for it, and so many cells high.
    const ROCK = 0, OPEN = 1, WORK = 2, FLOOR = 3;
    const is = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = x0 + i, z = z0 + j, k = cellKey(x, y, z);
      let v = ROCK;
      if (this.structAt.has(k) || w.get(x, y, z) === GATE_SHUT) v = WORK;
      else if (nav.fits(x, y, z)) {
        v = OPEN;
        const may = own.has(k) ? nav.stands(x, y, z) && !this.inPlan(x, y, z) : !this.hoardWhy(x, y, z) && !this.inGate(x, y, z);
        if (k === h.cells[0] || (may && bare(x, y, z))) {
          let high = 1;
          while (high < 9 && bare(x, y + high, z)) high++;
          v = FLOOR + high;
        }
      }
      is[j * n + i] = v;
    }
    const floor = h.cells.slice(0, 2).join() + ':' + String.fromCharCode(...is);
    if (h.heap && h.floor === floor) return h.heap;
    h.floor = floor;
    const at = (x: number, z: number): number => (x < x0 || z < z0 || x >= x0 + n || z >= z0 + n ? ROCK : is[(z - z0) * n + x - x0]);
    const open = (x: number, z: number): boolean => at(x, z) !== ROCK && at(x, z) !== WORK;
    /** How wide the way is at a place, across: 1, 2, or 3 for more. */
    const broad = (x: number, z: number, dx: number, dz: number): number => {
      let b = 1;
      for (const s of [-1, 1]) for (let i = 1; i < 3 && open(x + dx * s * i, z + dz * s * i); i++) b++;
      return Math.min(b, 3);
    };
    // (A way through: narrow here, and as narrow a step on and a step back. Between a pillar and a wall is not one.)
    const narrow = (x: number, z: number): boolean => {
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        if (broad(x, z, dx, dz) > 2) continue;
        let all = true;
        for (const s of [-1, 1]) if (open(x + dz * s, z + dx * s) && broad(x + dz * s, z + dx * s, dx, dz) > 2) all = false;
        if (all) return true;
      }
      return false;
    };
    const kept = (x: number, z: number): boolean => {
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (at(x + dx, z + dz) === WORK) return true;
      return narrow(x, z);
    };
    const c0 = h.cells[0], c1 = h.cells[1] ?? c0;
    const chest = { x0: Math.min(keyX(c0), keyX(c1)), z0: Math.min(keyZ(c0), keyZ(c1)), x1: Math.max(keyX(c0), keyX(c1)) + 1, z1: Math.max(keyZ(c0), keyZ(c1)) + 1 };
    const inside = (x: number, z: number): boolean => x >= chest.x0 && x < chest.x1 && z >= chest.z0 && z < chest.z1;
    const cells = heapFloor(chest, HOARD.wide, (x, z) => at(x, z) >= FLOOR, (x, z) => at(x, z) !== ROCK,
      // (Where the chest stands, no higher than leaves it room under the roof.)
      (x, z) => Math.max(0.1, at(x, z) - FLOOR - (inside(x, z) ? 1.2 - HEAP.sink : 0.3)), kept);
    h.heap = new GoldHeap(chest, cells, (x, z) => at(x, z) !== ROCK);
    return h.heap;
  }

  /**
   * So many coins are in the treasury now: the first of them in the chest, five hundred to each of its two
   * places, and the rest heaped about it as so many lie. How many lie at each place goes by how much of the
   * heap does.
   */
  private heapCoins(h: Hoard, total: number): void {
    h.n = Math.max(0, total);
    const heap = this.heapOf(h);
    const on = new Map<number, number>();
    let left = h.n;
    for (const k of h.cells.slice(0, 2)) {
      const n = Math.min(left, HOARD.cell);
      on.set(k, n);
      left -= n;
    }
    heap.fill((left * HOARD.up) / HOARD.cell);
    if (left > 0) {
      const at: { k: number; v: number }[] = [];
      let all = 0;
      for (const c of heap.cells) {
        const k = cellKey(c.x, h.y, c.z), under = on.has(k);
        const v = under ? heap.lift : heap.mean(c.x, c.z);
        if (v < (under ? 1e-9 : HEAP.least)) continue;
        at.push({ k, v });
        all += v;
      }
      // (A handful may lie too thin anywhere to be counted to a place: it is in the chest's, then.)
      if (at.length === 0) on.set(h.cells[0], on.get(h.cells[0])! + left);
      else {
        // Each place its part of them, in whole coins: what is over goes from the nearest outward.
        let given = 0, due = 0;
        for (const { k, v } of at) {
          due += (v / all) * left;
          const n = Math.min(left, Math.round(due)) - given;
          given += n;
          if (n > 0) on.set(k, (on.get(k) ?? 0) + n);
        }
        if (given < left) on.set(at[0].k, (on.get(at[0].k) ?? 0) + left - given);
      }
    }
    for (const c of h.cells) if (!on.has(c)) this.closeHoard(c);
    for (const c of on.keys()) if (!this.nav.gold.has(c)) this.openHoard(h, c);
    h.cells = [...on.keys()];
    for (const [c, n] of on) this.piles.get(c)!.n = n;
    this.storeVersion++;
    this.workVersion++;
  }

  /** Do away with a hoard: what lay in it lies there still, loose on the floor. */
  removeHoard(h: Hoard, quiet = false): void {
    const i = this.hoards.indexOf(h);
    if (i < 0) return;
    this.hoards.splice(i, 1);
    for (const k of h.cells) {
      const p = this.piles.get(k);
      const x = keyX(k), y = keyY(k), z = keyZ(k);
      this.closeHoard(k);
      if (p && p.n > 0) {
        this.total[R_GOLD] -= p.n;
        this.layDown(x, y, z, R_GOLD, p.n);
      }
    }
    this.storeVersion++;
    this.workVersion++;
    if (!quiet) this.events.push({ type: 'hoard', x: h.x, y: h.y, z: h.z, on: false });
  }

  /** The two places of the hoard that the chest itself stands on: where it was begun, and the one beside that; or nothing, if there is no hoard. */
  get chest(): { x: number; y: number; z: number; x2: number; z2: number } | null {
    const h = this.hoards[0];
    if (!h) return null;
    // (A hoard of a game saved before there was a chest may have no second place yet, or one cornerwise: the chest lies along x then.)
    let x2 = h.x + 1, z2 = h.z;
    for (const k of h.cells) {
      if (Math.abs(keyX(k) - h.x) + Math.abs(keyZ(k) - h.z) === 1) {
        x2 = keyX(k);
        z2 = keyZ(k);
        break;
      }
    }
    return { x: h.x, y: h.y, z: h.z, x2, z2 };
  }

  /** For reading a game back: the block as it stood out of doors. */
  restoreUnit(at: number, face: number, x = NaN, z = NaN, ang = NaN, wall = false, line = false): void {
    this.census();
    this.unitAt = at;
    // (A game saved before the block could face any way it liked has one of four: into the mountain, east, out, west.)
    const [fx, fz] = FACES[Math.max(0, Math.min(3, face | 0))];
    this.unitAng = ang === ang ? ang : Math.atan2(fx, fz);
    this.unitAim = this.unitAng;
    if (at >= 0) {
      this.unitX = x === x ? x : keyX(at) + 0.5;
      this.unitZ = z === z ? z : keyZ(at) + 0.5;
    }
    this.wall = wall && this.muster;
    this.line = line && this.wall;
    this.formed = this.muster && this.kingArmed && this.kingAbroad;
    this.ranks();
    if (!this.formed) for (const d of this.dwarfs) if (d.free) this.ground(d);
  }

  /** For reading a game back: one of the block where it stood, out of doors. */
  restoreFree(d: Dwarf, x: number, z: number): void {
    if (Math.floor(x) !== d.x || Math.floor(z) !== d.z) return;
    d.free = true;
    d.rx = d.ox = x;
    d.rz = d.oz = z;
  }

  /** For reading a game back: a hoard, with what lies in each place of it. */
  restoreHoard(x: number, y: number, z: number, cells: number[][]): void {
    const h: Hoard = { x, y, z, n: 0, cells: [] };
    this.hoards.push(h);
    let n = 0;
    for (const [k, m] of cells) {
      n += Math.max(0, m);
      if (k === cellKey(x, y, z) || Math.abs(keyX(k) - x) + Math.abs(keyZ(k) - z) !== 1 || h.cells.length > 1) continue;
      // The chest's second place: the first of those written down that lies beside the one it was begun on.
      if (h.cells.length === 0) this.openHoard(h, cellKey(x, y, z));
      this.openHoard(h, k);
    }
    if (h.cells.length === 0) {
      // (A hoard of a game saved before there was a chest may have no second place: it is given one, if it has the room.)
      this.openHoard(h, cellKey(x, y, z));
      const second = this.chestSite(x, y, z, 0);
      if (second >= 0) this.openHoard(h, second);
    }
    this.total[R_GOLD] += n;
    this.heapCoins(h, n);
  }

  /** How many coins lie open to be carried off: on the floor and in the hoards (not what is in the mint's chest). */
  get coinsOpen(): number {
    let n = 0;
    for (const p of this.piles.values()) if (p.kind === R_GOLD) n += p.n;
    for (const h of this.heaps.values()) n += h[R_GOLD];
    return n;
  }

  /** How many coins lie in the hoards, all told. */
  get hoarded(): number {
    let n = 0;
    for (const h of this.hoards) n += h.n;
    return n;
  }

  /** The pile about the chest is heaped anew when the floor about it is not what it was: a wall taken down, a work set up by it. */
  private tendHoards(): void {
    for (const h of this.hoards) {
      if (h.n <= HOARD.cell * CHEST.cells || this.time - this.heapSeen < 3) continue;
      const was = h.heap;
      if (this.heapOf(h) !== was) this.heapCoins(h, h.n);
    }
  }

  // ---- the small folk of the woods -----------------------------------------------------------------------
  //
  // They come for the gold: ten of them, out of the woods, when there is more than a little of it and the
  // way in stands open. Each stuffs its sack where the coins lie and makes off. A shut gate keeps them
  // out, and so does a shut door between them and the gold; and the king's band can stand in their way.

  /** When they may next come; how many of a band are still to come out of the woods, and when the next does; which bank they come from. */
  gobAt: number = GOBLIN.first;
  /** Word has come of them: when they will be here (or -1), and when the word came. */
  gobDue = -1;
  gobFrom = 0;
  private gobSide = 0;
  /** What this band has made off with so far, and what has been said of it. */
  private gobStole = 0;
  private gobSaid = 0;

  /** Does a way in stand open: no gate, or one that is not shut? */
  get wayOpen(): boolean {
    return this.gates.some((g) => g.level < 1 || !g.shut);
  }

  /** Where one who comes up to the gate stops before it, clear of whoever is there already. */
  private beforeGate(m: Mover): [number, number, number] | null {
    const { x, y } = this.way;
    if (y === GROUND) return this.freeNear(x, y, GATE_Z + 1, m, 5);
    return this.apron(40).find(([ax, ay, az]) => !this.taken(ax, ay, az, m) && !this.inWay(m, ax, ay, az)) ?? null;
  }

  /**
   * The places to stand before the gate, under the sky, the nearest to walk to first: for a gate high up in the
   * face of the mountain, with no more before it than somebody has built. (As high as `nav.head` has it.)
   */
  private apron(n: number): [number, number, number][] {
    const nav = this.nav, { x, y } = this.way, out: [number, number, number][] = [];
    if (!nav.stands(x, y, GATE_Z)) return out;
    out.push([x, y, GATE_Z]);
    const seen = new Set([cellKey(x, y, GATE_Z)]);
    for (let i = 0; i < out.length && out.length < n; i++) {
      const [cx, cy, cz] = out[i];
      for (let k = 0; k < 4; k++) {
        const tx = cx + SIDE_X[k], tz = cz + SIDE_Z[k];
        if (tz < GATE_Z) continue;
        for (const ty of [cy, cy + 1, cy - 1]) {
          const key = cellKey(tx, ty, tz);
          if (seen.has(key) || !nav.canStep(cx, cy, cz, tx, ty, tz)) continue;
          seen.add(key);
          out.push([tx, ty, tz]);
          break;
        }
      }
    }
    return out;
  }

  /** Where the `i`-th of a band stands before the gate: `at` if there is a floor there - and if not, as near as there is one. */
  private postAt(i: number, at: [number, number, number], head: number): [number, number, number] {
    const nav = this.nav;
    nav.head = head;
    let out = at;
    if (this.way.y !== GROUND || !nav.stands(at[0], at[1], at[2])) {
      const near = this.apron(i + 6);
      if (near.length > 0) out = near[Math.min(near.length - 1, i + 2)];
    }
    nav.head = 2;
    return out;
  }

  /**
   * The small folk of the woods smell gold: where there is more than a little of it, and the way in stands
   * open - or is shut with no more than a gate they can beat down - they make up their minds to come for
   * it. They do that at daybreak and at nightfall, and word of it comes at once: `after` seconds later
   * they are here, whatever has been shut against them by then. Says whether they are coming.
   */
  gobPlan(after: number = GOBLIN.after): boolean {
    if (this.gobDue >= 0 || this.campOf(true) || this.time < this.gobAt || this.traders.some((t) => t.gob && t.den === undefined)) return false;
    if (this.coinsOpen <= GOBLIN.gold || !(this.wayOpen || this.gateLevel <= GOBLIN.breaks)) return false;
    // There is no way to any of it, even through doors: there is nothing here for them.
    if (!this.coinsInReach()) return false;
    this.gobSide = this.rng.int(2);
    if (!this.pitch(true, this.time + after)) return false;
    this.gobFrom = this.time;
    this.gobDue = this.time + after;
    this.events.push({ type: 'word', of: 'goblins', secs: after, side: this.gobSide });
    return true;
  }

  /**
   * For whoever shows it: each band there is word of, or that is here. While it is on its way, how far
   * the wait for it has got (0 to 1) and the seconds that are left of it; once it is here, how many of it
   * are left - those still to come out of the woods counted with those who have.
   */
  threats(): Threat[] {
    const out: Threat[] = [];
    // (Those who wait by their fire are not here yet: until they set out, it is the wait that is shown.)
    let r = 0, g = 0, rOut = 0, gOut = 0;
    for (const t of this.traders) {
      if (!t.raid || t.dead > 0 || t.den !== undefined) continue;
      const out1 = t.state !== 12 && t.state !== 13 ? 1 : 0;
      if (t.gob) {
        g++;
        gOut += out1;
      } else {
        r++;
        rOut += out1;
      }
    }
    const rc = this.campOf(false), gc = this.campOf(true);
    const wait = (from: number, at: number): number => (at > from ? Math.max(0, Math.min(1, (this.time - from) / (at - from))) : 1);
    if (this.raidAt >= 0) out.push({ who: 'raiders', part: wait(this.raidFrom, this.raidAt), secs: Math.max(0, this.raidAt - this.time), left: 0, side: rc ? rc.side : -1, back: false });
    else if (r > 0) out.push({ who: 'raiders', part: 1, secs: 0, left: r, side: rc ? rc.side : -1, back: rOut === 0 });
    if (this.gobDue >= 0) out.push({ who: 'goblins', part: wait(this.gobFrom, this.gobDue), secs: Math.max(0, this.gobDue - this.time), left: 0, side: gc ? gc.side : -1, back: false });
    else if (g > 0) out.push({ who: 'goblins', part: 1, secs: 0, left: g, side: gc ? gc.side : -1, back: gOut === 0 });
    return out;
  }

  private sayGob(what: 'come' | 'shut' | 'in' | 'stole' | 'gone', bit: number, n: number): void {
    if (this.gobSaid & bit) return;
    this.gobSaid |= bit;
    this.events.push({ type: 'goblins', what, n });
  }

  /** Where one of them stands before the way in. */
  private gobPost(i: number): [number, number, number] {
    return this.postAt(i, [this.way.x + (i % 5) - 2, this.way.y, GATE_Z + 2 + ((i / 5) | 0)], 2);
  }

  // ---- camps in the woods ---------------------------------------------------------------------------------
  //
  // When word comes of a band - of those who rob the market, or of the small folk - it has lit a fire in
  // the woods on one bank of the valley, and sits about it. At its hour it sets out. It does not give up:
  // a gate that is shut it beats on, and a door within; what it came for it takes, and goes back to its
  // fire. When the day or the night it came in is over it breaks camp - wherever each of them is by then -
  // and leaves the land. Until then it can be gone after: and whoever comes near the fire under arms is
  // gone for.

  camps: Camp[] = [];
  private campSeq = 1;

  /** Seconds that are left of the day, or of the night, that it is. */
  get spanLeft(): number {
    return (this.night ? 1 - this.hour : DAY.light - this.hour) * DAY.len;
  }

  /** The camp of those who rob - or, with `gob`, of the small folk - if there is one. */
  campOf(gob: boolean): Camp | null {
    for (const c of this.camps) if (c.gob === gob) return c;
    return null;
  }

  private campById(id: number): Camp | null {
    for (const c of this.camps) if (c.id === id) return c;
    return null;
  }

  /** Could a fire be lit here: open ground under the sky that nothing else has, with room to stand on every side of it? */
  private firePlace(x: number, y: number, z: number): boolean {
    const w = this.world, nav = this.nav;
    if (x < 4 || z < 4 || x >= WX - 4 || (w.get(x, y, z) & 0x7f) !== AIR || !nav.stands(x, y, z) || !w.gen.outdoors(x, y, z)) return false;
    const k = cellKey(x, y, z);
    if (this.occ.has(k) || this.structAt.has(k) || this.piles.has(k) || this.heaps.has(k) || this.inPlan(x, y, z)) return false;
    // (Not on the road, where whoever comes along it would walk into it.)
    if (Math.abs(z - w.gen.roadZ(x)) <= 3) return false;
    for (const [dx, dz] of Game.BESIDE) if (!nav.stands(x + dx, y, z + dz) && !nav.stands(x + dx, y + 1, z + dz) && !nav.stands(x + dx, y - 1, z + dz)) return false;
    return true;
  }

  /**
   * A band lights its fire in the woods, and sits down about it, to set out at `at`. The one there is
   * already, if there is one; null where no place for a fire is to be found.
   */
  private pitch(gob: boolean, at: number, side = gob ? this.gobSide : this.raidSide): Camp | null {
    const old = this.campOf(gob);
    if (old) return old;
    const gen = this.world.gen;
    const wood = gob ? GOBLIN.wood : RAID.wood;
    const cx = GATE_X + (side ? 1 : -1) * wood.dx, cz = GATE_Z + wood.dz;
    let spot: [number, number, number] | null = null;
    for (let r = 0; r <= 9 && !spot; r++) {
      for (let dz = -r; dz <= r && !spot; dz++) for (let dx = -r; dx <= r && !spot; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const x = cx + dx, z = cz + dz, y = gen.heightAt(x, z);
        if (Math.hypot(x - GATE_X, z - GATE_Z) < CAMP.far) continue;
        if (this.dens.some((d) => Math.hypot(x - d.site.x, z - d.site.z) < 14)) continue;
        if (this.firePlace(x, y, z)) spot = [x, y, z];
      }
    }
    if (!spot) return null;
    const c: Camp = { id: this.campSeq++, gob, x: spot[0], y: spot[1], z: spot[2], side, at, until: Math.max(this.time + this.spanLeft, at + CAMP.least), state: 0, said: false };
    this.world.set(c.x, c.y, c.z, FIRE);
    this.camps.push(c);
    this.man(c);
    this.structVersion++;
    return c;
  }

  /** The band of a camp sits down about its fire: each at a place of its own. Says how many. */
  private man(c: Camp): number {
    const n = c.gob ? GOBLIN.n : RAID.n;
    let came = 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.5, r = CAMP.ring + (c.gob && i % 2 ? 1 : 0);
      const px = Math.round(c.x + Math.sin(a) * r), pz = Math.round(c.z + Math.cos(a) * r);
      let p: [number, number, number] | null = null;
      for (let d = 0; d <= 3 && !p; d++) {
        for (let dz = -d; dz <= d && !p; dz++) for (let dx = -d; dx <= d && !p; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== d) continue;
          for (const dy of [0, 1, -1]) {
            const x = px + dx, y = c.y + dy, z = pz + dz;
            if ((x === c.x && z === c.z) || !this.nav.stands(x, y, z) || this.occ.has(cellKey(x, y, z))) continue;
            p = [x, y, z];
            break;
          }
        }
      }
      if (!p) continue;
      this.campFolk(c, i, p);
      came++;
    }
    return came;
  }

  /** One of the band of a camp, at its place by the fire. */
  private campFolk(c: Camp, i: number, p: [number, number, number]): void {
    this.rogue(c.gob, c.id, i, p, Math.atan2(c.x - p[0], c.z - p[2]));
  }

  /** Somebody who means no good, at a place, facing a way: one of the small folk of the woods, or not. */
  private rogue(gob: boolean, camp: number, i: number, p: [number, number, number], face: number): Trader {
    const t: Trader = {
      id: this.nextId++, tall: true, place: -1, side: 0, bumpAt: -1, bumpT: 0, bumpN: 0, barT: -1, stepT: -1000, roundT: -1000, swapId: -1, swapT: -1000, astray: false, crowded: false, pass: -1, ex: 0, ez: 0, efx: 0, efz: 0, via: null, viaOf: null, noKey: -1, noT: -1, nox: 0, noz: 0, sx: 0, sz: 0, lx: 0, lz: 0, turn: 0, pushT: 0, pushed: 0, sorryAt: -1000, thinT: -1000,
      look: this.rng.int(1 << 30), spot: i, deal: 0, lone: false, away: 0, home: cellKey(p[0], p[1], p[2]), hp: gob ? WAR.goblin.hp : WAR.raider.hp, foe: -1, strikeT: 0, frayT: -1000, calmT: 0, hurtT: -1000, gob, loot: 0, dead: 0,
      state: 11, raid: true, late: false, bare: gob, say: '', sayT: 0, job: 0, aim: -1, hit: 0, t: 0, b1: -1, b2: -1, b3: -1, b4: -1, b5: -1, ramp: false, purse: MERCHANT.buys, wares: MERCHANT.sells, asked: new Array(TRADES.length).fill(0), got: new Array(TRADES.length).fill(0), coming: new Array(TRADES.length).fill(0), own: dealings(), camp, door: -1,
      wx: p[0] + 0.5, wy: p[1], wz: p[2] + 0.5, owx: p[0] + 0.5, owy: p[1], owz: p[2] + 0.5,
      x: p[0], y: p[1], z: p[2], fx: p[0], fy: p[1], fz: p[2], mt: 0, md: 0,
      rx: p[0] + 0.5, ry: p[1], rz: p[2] + 0.5, ox: p[0] + 0.5, oy: p[1], oz: p[2] + 0.5,
      face, path: [], pi: 0,
    };
    this.traders.push(t);
    this.go(t, []);
    this.occ.set(cellKey(t.x, t.y, t.z), t);
    return t;
  }

  /** From a save: a camp that stood. Its band is by its fire again - and, if they were out, they set out again at once. */
  restoreCamp(gob: boolean, x: number, y: number, z: number, side: number, at: number, until: number, state: number, alive = -1, loot = 0, back = false): void {
    if (this.campOf(gob)) return;
    // (One that was being broken up is gone: so is its fire.)
    if (state >= 2 || until <= this.time) {
      if ((this.world.get(x, y, z) & 0x7f) === FIRE) this.world.set(x, y, z, AIR);
      return;
    }
    if ((this.world.get(x, y, z) & 0x7f) !== FIRE) {
      if (!this.firePlace(x, y, z)) return;
      this.world.set(x, y, z, FIRE);
    }
    const c: Camp = { id: this.campSeq++, gob, x, y, z, side, at: state === 0 ? at : this.time, until, state: 0, said: false };
    this.camps.push(c);
    if (gob) this.gobSide = side;
    else this.raidSide = side;
    this.man(c);
    // (Those of them who were struck down stay so; and what they had carried off is with them still.)
    const folk = this.traders.filter((t) => t.camp === c.id);
    if (alive >= 0) {
      for (const t of folk.slice(Math.max(0, alive))) {
        this.occ.delete(cellKey(t.x, t.y, t.z));
        this.traders.splice(this.traders.indexOf(t), 1);
      }
      folk.length = Math.min(folk.length, Math.max(0, alive));
    }
    if (folk.length > 0) folk[0].loot = Math.max(0, loot);
    if (state === 1 && back) {
      // They had been, and were back by their fire: there they stay until their time is up.
      c.state = 1;
      c.said = true;
      for (const t of folk) t.state = 12;
    } else if (state === 1) {
      // (They had set out already: they do so again, at once.)
      if (gob) this.gobDue = this.time;
      else this.raidAt = this.time;
    }
  }

  /** For writing a game down: each camp - whose, where its fire is, on which bank, when they set out and give up, how far it has got, how many are left of it, what they have carried off, and whether they are back. */
  campsSaved(): number[][] {
    return this.camps.map((c) => {
      const folk = this.traders.filter((t) => t.camp === c.id && t.dead <= 0);
      return [c.gob ? 1 : 0, c.x, c.y, c.z, c.side, c.at, c.until, c.state, folk.length, folk.reduce((a, t) => a + t.loot, 0), c.state === 1 && folk.length > 0 && folk.every((t) => t.state === 12) ? 1 : 0];
    });
  }

  /** Their hour has come: they get up from the fire, one after another, and set out for the way in. */
  private setOut(c: Camp): void {
    c.state = 1;
    let i = 0;
    for (const t of this.traders) {
      if (t.camp !== c.id || t.dead > 0 || t.state !== 11) continue;
      t.hit = 0.2 + i++ * (c.gob ? GOBLIN.gap : RAID.gap);
    }
    if (c.gob) this.sayGob('come', 1, i);
    else this.sayRaid('come', 32);
  }

  /** The day or the night they came in is over: wherever each of them is, it leaves - and the fire goes out when the last has gone. */
  private breakCamp(c: Camp): void {
    c.state = 2;
    for (const t of this.traders) if (t.camp === c.id && t.dead <= 0 && t.state !== 13) this.leave(t);
    let n = 0;
    for (const t of this.traders) if (t.camp === c.id && t.dead <= 0) n += t.gob ? t.loot : 1;
    this.events.push({ type: 'camp', who: c.gob ? 'goblins' : 'raiders', what: 'left', n, side: c.side });
  }

  /** Off the land for good: to the edge of it on its own bank, and gone. */
  private leave(t: Trader): void {
    const c = this.campById(t.camp);
    const side = c ? c.side : t.gob ? this.gobSide : this.raidSide;
    t.state = 13;
    t.job = 0;
    t.aim = -1;
    t.door = -1;
    const ex = side ? WX - 4 : 3, ez = c ? c.z : Math.max(t.z, GATE_Z + 6);
    const to = this.nav.nearestStand(ex, this.world.gen.heightAt(ex, ez), ez, 6);
    this.fit(t);
    const f = to ? this.nav.pathTo(t.x, t.y, t.z, to[0], to[1], to[2], false, 90000) : null;
    this.unfit();
    if (f) this.go(t, f.path, false);
    else this.go(t, this.wayOut(t, side), false);
  }

  /** One who has left is gone: what it carried with it is lost, and of the last of its band it is said. */
  private left(t: Trader): void {
    const last = !this.traders.some((o) => o !== t && o.raid && o.gob === t.gob && o.dead <= 0 && o.den === undefined);
    if (t.gob) {
      this.gobStole += t.loot;
      t.loot = 0;
      if (last) {
        if (this.gobStole > 0) this.sayGob('stole', 8, this.gobStole);
        else this.sayGob('gone', 16, 0);
      }
    } else if (last) this.sayRaid('gone', 8);
  }

  /**
   * By the fire: waiting for its hour - and then getting up, when its turn comes - or back from what it
   * came for, until the camp is broken. (Whoever comes near under arms is seen to in `fray`.)
   */
  private atCamp(t: Trader, dt: number): boolean {
    const c = this.campById(t.camp);
    if (!c || c.state === 2) {
      this.leave(t);
      return true;
    }
    if (t.pi < t.path.length) {
      // On its way back to its place, after a fight.
      const key = t.path[t.pi];
      const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
      if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz)) {
        this.go(t, []);
        return true;
      }
      const o = this.barred(t, tx, ty, tz);
      if (o) {
        this.bump(t, o, key);
        return true;
      }
      t.pi++;
      this.beginStep(t, tx, ty, tz, false);
      return true;
    }
    t.face = Math.atan2(c.x - t.x, c.z - t.z);
    t.job = 0;
    if (t.state !== 11 || c.state !== 1) return true;
    // Its turn to get up: to its place before the way in.
    t.hit -= dt;
    if (t.hit > 0) return true;
    const at = c.gob ? this.gobPost(t.spot) : this.raidPost(t.spot);
    this.fit(t);
    const f = this.nav.pathTo(t.x, t.y, t.z, at[0], at[1], at[2], false, 60000);
    this.unfit();
    if (!f) {
      // (No way down from here: it looks again in a while.)
      t.hit = 6;
      return true;
    }
    t.state = 5;
    t.hit = c.gob ? 0 : 1 + t.spot * 0.4;
    this.go(t, f.path);
    return true;
  }

  /** On its way off the land: gone, when it gets to the edge of it. */
  private offLand(t: Trader, dt: number): boolean {
    if (t.pi >= t.path.length) {
      // Out under the sky it is gone. Under the mountain with no way out, it waits for one.
      if (t.z >= GATE_Z && this.world.gen.outdoors(t.x, t.y, t.z)) {
        this.left(t);
        return false;
      }
      t.t -= dt;
      if (t.t <= 0) {
        t.t = 3;
        this.leave(t);
      }
      return true;
    }
    const key = t.path[t.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz)) {
      this.go(t, [], false);
      t.t = 1;
      return true;
    }
    if (this.shutAt(tx, ty, tz)) {
      // Shut behind it: it opens it on its way out.
      this.setGate(false, 'raiders');
      this.gateWant = -1;
    }
    const o = this.barred(t, tx, ty, tz);
    if (o) {
      this.bump(t, o, key);
      return true;
    }
    t.pi++;
    this.beginStep(t, tx, ty, tz, false);
    return true;
  }

  /** Back by its fire: it sits down again, if the camp still stands - and it is said, once. False if it is to leave instead. */
  private backAtCamp(t: Trader): boolean {
    const c = this.campById(t.camp);
    if (!c || c.state === 2 || this.time >= c.until) return false;
    if (Math.hypot(t.x - c.x, t.z - c.z) > CAMP.ring + 4) return false;
    t.state = 12;
    t.job = 0;
    t.aim = -1;
    if (!c.said) {
      c.said = true;
      let n = 0;
      for (const o of this.traders) if (o.camp === c.id && o.dead <= 0) n += o.gob ? o.loot : 1;
      this.events.push({ type: 'camp', who: c.gob ? 'goblins' : 'raiders', what: 'back', n, side: c.side });
    }
    return true;
  }

  /** The camps, once a second: one is pitched where word has come and there is none; the hour is kept; and a fire nobody is left at goes out. */
  private tendCamps(): void {
    if (this.raidAt >= 0 && !this.campOf(false) && !this.pitch(false, this.raidAt)) this.raidAt = -1;
    if (this.gobDue >= 0 && !this.campOf(true) && !this.pitch(true, this.gobDue)) this.gobDue = -1;
    for (let i = this.camps.length - 1; i >= 0; i--) {
      const c = this.camps[i];
      if (this.traders.some((t) => t.camp === c.id)) {
        if (c.state < 2 && this.time >= c.until) this.breakCamp(c);
        continue;
      }
      // Nobody is left of it - struck down, every one, or gone: the fire is out.
      if ((this.world.get(c.x, c.y, c.z) & 0x7f) === FIRE) this.world.set(c.x, c.y, c.z, AIR);
      this.camps.splice(i, 1);
      if (c.state === 0) {
        if (c.gob) this.gobDue = -1;
        else this.raidAt = -1;
      }
      this.structVersion++;
    }
  }

  /**
   * One of a band beats on a door within that is shut in its way. A door of wood gives, in the end: then
   * it hangs open until it is mended. One of iron does not.
   */
  private beatDoor(t: Trader, s: Struct, dt: number): void {
    t.face = Math.atan2(s.x + s.sx / 2 - t.rx, s.z + s.sz / 2 - t.rz);
    t.job = 5;
    t.door = s.id;
    t.hit -= dt;
    if (t.hit > 0) return;
    t.hit = (t.gob ? WAR.goblin.every : RAID.bangEvery) * (0.8 + this.rng.next() * 0.4);
    this.events.push({ type: 'blow', x: s.x, y: s.y + 1, z: s.z, what: 'gate' });
    const n = s.kind === 'irongate' ? 0 : (t.gob ? WAR.goblin : WAR.raider).hit;
    this.events.push({ type: 'hit', x: s.x + s.sx / 2 + (this.rng.next() - 0.5) * 0.7, y: s.y - 0.6 + this.rng.next() * 0.7, z: s.z + s.sz / 2, n, who: 'gate', after: 0 });
    s.hurtAt = this.time;
    s.hurt += n;
    if (s.hurt < doorHp(s.kind) - 1e-6) return;
    s.hurt = 0;
    s.broken = true;
    s.on = false;
    this.hangDoor(s);
    this.structVersion++;
    this.events.push({ type: 'doorBroken', x: s.x, y: s.y, z: s.z, kind: s.kind, by: t.gob ? 'goblins' : 'raiders' });
  }

  // ---- troll caves ------------------------------------------------------------------------------------------
  //
  // Five hollows in the foot of the mountain (`dens.ts`), each with a way in from outside. Nobody knows of one until the
  // king comes near its mouth, or a dwarf does, or somebody digs into it: then it opens, and those who live in
  // it are there - a troll and a pack of goblins, about a fire in the hall. They want no gold: they are at home. They wake
  // when somebody comes near, and go for whoever it is, armed or not, a good way out of doors too; and when
  // there is nobody more to go for, they go home. Where rock is in the troll's way, and the way round is long, it
  // breaks the rock out with its club. Whoever they strike down with nobody left to stand by them is thrown out.
  // The dwarfs do no work in a cave, or before the mouth of it, while any of those are left.

  readonly dens: Den[];
  /** In which cave somebody was last struck: so that they are thrown out of that, if they go down. By number. */
  private readonly felledBy = new Map<number, number>();
  /** Those who have just been thrown out, and until when they are let be. */
  private readonly spared = new Map<number, number>();

  /** The troll cave a cell of hollow rock belongs to, if it is one of theirs. */
  denAt(x: number, y: number, z: number): Den | null {
    for (const d of this.dens) if (d.shape.get(x, y, z)) return d;
    return null;
  }

  /** Is a place in a cave where some of them are left, or right before its mouth? There no dwarf goes to work. */
  private wary(x: number, y: number, z: number): boolean {
    for (const d of this.dens) {
      if (!d.found || d.done) continue;
      const s = d.shape;
      if (x >= s.x0 && x < s.x0 + s.w && z >= s.z0 && z < s.z0 + s.d && y >= s.y0 - 2 && y < s.y0 + s.h + 2) return true;
      if (Math.abs(y - d.site.y) <= 6 && Math.hypot(x - d.site.x, z - d.site.z) <= 10) return true;
    }
    return false;
  }

  /** Somebody has come upon a cave: it opens to the eye, and to whoever goes in. */
  findDen(d: Den): void {
    if (d.found) return;
    d.found = true;
    d.at = this.time;
    const { x, y, z, dir } = d.site, w = this.world;
    for (let k = 0; k < 2; k++) for (let dy = 0; dy < 4; dy++) {
      const cx = x + IN_X[dir] * DEN.porch + (IN_Z[dir] !== 0 ? k : 0), cz = z + IN_Z[dir] * DEN.porch + (IN_X[dir] !== 0 ? k : 0);
      if ((w.real(cx, y + dy, cz) & 0x7f) === CAVERN) this.revealQ.push(cellKey(cx, y + dy, cz));
    }
    this.events.push({ type: 'den', what: 'found', x, y, z });
    this.structVersion++;
  }

  /** Once a second: who has come near a cave nobody knew of; and who is left in the others. */
  private tendDens(): void {
    for (const d of this.dens) {
      const { x, y, z } = d.site;
      if (!d.found) {
        const near = (m: Mover, r: number): boolean => Math.abs(m.ry - y) <= 4 && Math.hypot(m.rx - x - 0.5, m.rz - z - 0.5) <= r;
        if (near(this.kingM, DEN.near) || this.dwarfs.some((w) => !w.visitor && near(w, w.armed ? DEN.near : DEN.near / 2))) this.findDen(d);
        continue;
      }
      if (d.done) {
        // (Their fire burns down when nobody is left to feed it.)
        const [mx, my, mz] = d.shape.mid;
        if (this.time - d.at > 90 && (this.world.get(mx, my, mz) & 0x7f) === FIRE) this.world.set(mx, my, mz, AIR);
        continue;
      }
      if (!d.manned) {
        // (When the hollow has opened out, and not before.)
        if (this.revealHead >= this.revealQ.length && this.time - d.at > 0.4) this.manDen(d);
        continue;
      }
      if (this.traders.some((t) => t.den === d.n && t.dead <= 0)) continue;
      d.done = true;
      d.at = this.time;
      this.workVersion++;
      this.structVersion++;
      this.events.push({ type: 'den', what: 'cleared', x, y, z });
    }
  }

  /** Those who live in a cave, each at its place: the goblins about the fire and here and there in the hall, the troll beyond it. */
  private manDen(d: Den): void {
    d.manned = true;
    const [mx, my, mz] = d.shape.mid, w = this.world, nav = this.nav;
    if (d.goblins <= 0 && d.troll <= 0) return;
    if ((w.get(mx, my, mz) & 0x7f) === AIR && SOLID[w.get(mx, my - 1, mz)]) w.set(mx, my, mz, FIRE);
    const ix = IN_X[d.site.dir], iz = IN_Z[d.site.dir];
    if (d.troll > 0) {
      // (The nearest place to one a few steps beyond the fire where it has room.)
      let best: [number, number, number] | null = null, bestD = Infinity;
      const ax = mx + ix * 5, az = mz + iz * 5;
      for (let dz = -9; dz <= 9; dz++) for (let dx = -9; dx <= 9; dx++) for (const dy of [0, 1, -1]) {
        const px = ax + dx, pz = az + dz, dd = dx * dx + dz * dz + dy * dy;
        if (dd >= bestD || Math.hypot(px + 0.5 - mx, pz + 0.5 - mz) < 3) continue;
        let room = 0;
        for (let i = 0; i < 12; i++) if (this.trollCell(px + (i & 1), my + dy + (i >> 2), pz + ((i >> 1) & 1)) === 0) room++;
        for (let i = 0; i < 4; i++) if (SOLID[w.get(px + (i & 1), my + dy - 1, pz + (i >> 1))]) room++;
        if (room < 16) continue;
        bestD = dd;
        best = [px, my + dy, pz];
      }
      if (best) {
        const t = this.rogue(false, -1, 0, best, Math.atan2(mx - best[0] - 0.5, mz - best[2] - 0.5));
        t.troll = true;
        t.den = d.n;
        t.state = 14;
        t.hp = d.troll;
        t.rx = t.ox = best[0] + 1;
        t.rz = t.oz = best[2] + 1;
        this.reserve(t);
      }
    }
    for (let i = 0; i < d.goblins; i++) {
      // Six of them about the fire; the others further off.
      const a = (i / 6) * Math.PI * 2 + (i >= 6 ? 0.8 : 0.2), r = i < 6 ? 2 : 5.5;
      const px = Math.round(mx + Math.sin(a) * r), pz = Math.round(mz + Math.cos(a) * r);
      let p: [number, number, number] | null = null;
      for (let q = 0; q <= 5 && !p; q++) for (let dz = -q; dz <= q && !p; dz++) for (let dx = -q; dx <= q && !p; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== q || (px + dx === mx && pz + dz === mz)) continue;
        for (const dy of [0, 1, -1]) {
          if (!nav.stands(px + dx, my + dy, pz + dz) || this.occ.has(cellKey(px + dx, my + dy, pz + dz)) || !d.shape.get(px + dx, my + dy, pz + dz)) continue;
          p = [px + dx, my + dy, pz + dz];
          break;
        }
      }
      if (!p) continue;
      const t = this.rogue(true, -1, i, p, Math.atan2(mx - p[0], mz - p[2]));
      t.den = d.n;
      t.state = 14;
    }
  }

  /** How far a place is from a cave: from its mouth, or the middle of its hall. */
  private denFar(d: Den, x: number, z: number): number {
    return Math.min(Math.hypot(x - d.site.x - 0.5, z - d.site.z - 0.5), Math.hypot(x - d.shape.mid[0] - 0.5, z - d.shape.mid[2] - 0.5));
  }

  /** Is this somebody they go for: the king, or a dwarf of the hold, armed or not - on their feet, and not too far from the cave? */
  private preyOf(d: Den, m: Mover): boolean {
    if (m === this.kingM ? this.kingDown > 0 : m.tall || (m as Dwarf).visitor || (m as Dwarf).stun > 0) return false;
    if ((this.spared.get(m.id) ?? -1) > this.time) return false;
    return Math.abs(m.ry - d.site.y) <= 24 && this.denFar(d, m.rx, m.rz) <= DEN.leash;
  }

  /** The nearest of those whom one of them sees, or hears. */
  private prey(t: Trader, d: Den): Mover | null {
    let best: Mover | null = null, bestD = DEN.see * (t.state === 14 ? 1 : 1.5);
    const eyes = t.ry + (t.troll ? 2.3 : 1.5);
    const look = (m: Mover): void => {
      const far = Math.hypot(m.rx - t.rx, m.ry - t.ry, m.rz - t.rz);
      if (far > bestD || !this.preyOf(d, m)) return;
      if (far > DEN.hear && !this.sightLine(t.rx, eyes, t.rz, m.rx, m.ry + 1, m.rz)) return;
      bestD = far;
      best = m;
    };
    look(this.kingM);
    for (const w of this.dwarfs) look(w);
    return best;
  }

  /** One of those who live in a troll cave. */
  private updateDenFolk(t: Trader, dt: number): boolean {
    const d = this.dens[t.den!];
    let m = t.foe !== -1 ? this.moverOf(t.foe) : null;
    if (m && (!this.preyOf(d, m) || Math.hypot(m.rx - t.rx, m.rz - t.rz) > DEN.see * 2)) m = null;
    if (!m) t.foe = -1;
    if (!m && this.time >= t.calmT) {
      t.calmT = this.time + 0.3 + this.rng.next() * 0.3;
      m = this.prey(t, d);
    }
    if (m) {
      // One is awake, and all of them are.
      if (t.state === 14 || t.foe === -1) {
        for (const o of this.traders) {
          if (o.den !== t.den || o.dead > 0 || o.foe !== -1) continue;
          o.state = 15;
          o.foe = m.id;
          o.t = DEN.calm;
        }
      }
      t.state = 15;
      t.foe = m.id;
      t.t = DEN.calm;
      if (t.troll) this.trollAt(t, m, dt);
      else this.goAt(t, m, dt);
      return true;
    }
    if (t.state === 15) {
      // Nobody to go for: it looks about it for a while, and goes home.
      if (t.job !== 0 || t.pi < t.path.length) {
        t.job = 0;
        this.go(t, [], false);
      }
      t.t -= dt;
      if (t.t > 0) return true;
      t.state = 16;
      t.hit = 0;
      t.frayT = -1000;
    }
    if (t.state !== 16) return true;
    const hx = keyX(t.home), hy = keyY(t.home), hz = keyZ(t.home);
    if (t.x === hx && t.z === hz && Math.abs(t.y - hy) <= 1) {
      t.state = 14;
      t.job = 0;
      t.path = [];
      t.pi = 0;
      const [mx, , mz] = d.shape.mid;
      t.face = Math.atan2(mx + 0.5 - t.rx, mz + 0.5 - t.rz);
      return true;
    }
    if (t.troll) {
      this.trollGo(t, (x, y, z) => x === hx && z === hz && Math.abs(y - hy) <= 1, hx + 1, hz + 1, dt, 30);
      return true;
    }
    if (t.pi >= t.path.length) {
      if (this.time - t.frayT < 2.5) return true;
      t.frayT = this.time;
      this.fit(t);
      const f = this.nav.pathTo(t.x, t.y, t.z, hx, hy, hz, true, 20000);
      this.unfit();
      // (No way home, or one that leads nowhere time and again: it stays where it is, and that is home.)
      if (!f || ++t.hit > 8) t.home = cellKey(t.x, t.y, t.z);
      else if (f.path.length > 0) this.go(t, f.path);
      return true;
    }
    const key = t.path[t.pi], tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz) || this.shutAt(tx, ty, tz)) {
      this.go(t, [], false);
      return true;
    }
    const o = this.barred(t, tx, ty, tz);
    if (o) {
      this.bump(t, o, key);
      return true;
    }
    t.pi++;
    this.beginStep(t, tx, ty, tz, false);
    return true;
  }

  // (The troll. Its cell is that of its feet with the least x and z, of the four it stands in; it goes its own ways, which
  // are two cells wide, and a step at a time from four cells to the four beside them.)

  /** What a cell is to the troll: open, rock it can break, or neither. */
  private trollCell(x: number, y: number, z: number): number {
    const id = this.world.get(x, y, z);
    if (PASS[id] && (id & 0x7f) !== GATE_SHUT) return 0;
    return ((NATURAL[id] && DIGGABLE[id]) || id === RUBBLE || (id & 0x7f) === CAVERN) && !this.gateRock(x, y, z) ? 1 : 2;
  }

  /** On with the step it is taking. True while it takes it. */
  private trollStep(t: Trader, dt: number): boolean {
    if (t.md <= 0) return false;
    t.mt += dt;
    const f = Math.min(1, t.mt / t.md);
    t.rx = t.fx + 1 + (t.x - t.fx) * f;
    t.rz = t.fz + 1 + (t.z - t.fz) * f;
    t.ry = t.fy + (t.y - t.fy) * f;
    if (f < 1) return true;
    t.md = 0;
    return false;
  }

  /** The troll at somebody: up to them, through the rock if it must, and its club down on whoever is there. */
  private trollAt(t: Trader, m: Mover, dt: number): void {
    const T = WAR.troll;
    const reach = (x: number, y: number, z: number, most: number): boolean =>
      Math.hypot(m.rx - x, m.rz - z) <= most && Math.abs(m.ry - y) <= 2.2 && this.canStrike(x, y, z, m.rx, m.ry, m.rz);
    if (t.job === 7 || (t.job !== 5 && reach(t.rx, t.ry, t.rz, T.reach - 0.2))) {
      if (t.job !== 7) {
        // Up goes the club.
        t.job = 7;
        t.strikeT = Math.max(t.strikeT, T.every * 0.5);
        t.path = [];
        t.pi = 0;
      }
      // (It turns with them while the club goes up; once it comes down, it comes down where it was aimed.)
      if (t.strikeT > T.every * 0.2) t.face = Math.atan2(m.rx - t.rx, m.rz - t.rz);
      t.strikeT -= dt;
      if (t.strikeT > 0) return;
      t.strikeT = T.every * (0.9 + this.rng.next() * 0.2);
      this.trollBlow(t);
      if (!reach(t.rx, t.ry, t.rz, T.reach - 0.2)) t.job = 0;
      return;
    }
    if (t.strikeT > 0) t.strikeT -= dt;
    this.trollGo(t, (x, y, z) => reach(x + 1, y, z + 1, T.reach - 0.5), m.rx, m.rz, dt, 1.2);
  }

  /** The club comes down on everybody before it, as far as it reaches. */
  private trollBlow(t: Trader): void {
    const T = WAR.troll, fx = Math.sin(t.face), fz = Math.cos(t.face);
    this.events.push({ type: 'smash', x: t.rx + fx * 2, y: t.ry, z: t.rz + fz * 2 });
    this.events.push({ type: 'blow', x: t.rx + fx * 2, y: t.ry + 0.5, z: t.rz + fz * 2, what: 'crash' });
    const on = (m: Mover): void => {
      const dx = m.rx - t.rx, dz = m.rz - t.rz, l = Math.hypot(dx, dz) || 1;
      if (l > T.reach || Math.abs(m.ry - t.ry) > 2.4 || (dx * fx + dz * fz) / l < T.arc || !this.canStrike(t.rx, t.ry, t.rz, m.rx, m.ry, m.rz)) return;
      this.hurt(m, T.hit, t.rx, t.rz, t);
    };
    if (this.kingDown <= 0) on(this.kingM);
    for (const d of [...this.dwarfs]) if (!d.visitor && d.stun <= 0) on(d);
  }

  /** The troll on its way to a place: the next step of it - or a blow at the rock that is there. Looks for the way again every `again` seconds. */
  private trollGo(t: Trader, goal: (x: number, y: number, z: number) => boolean, ax: number, az: number, dt: number, again: number): void {
    const T = WAR.troll, w = this.world;
    if (t.job === 7) t.job = 0;
    if (t.job === 5) {
      t.hit -= dt;
      if (t.hit > 0) return;
      t.job = 0;
      const k = t.path[t.pi];
      if (t.pi < t.path.length) this.trollBreaks(t, keyX(k), keyY(k), keyZ(k));
    }
    if (t.pi >= t.path.length || this.time - t.frayT > again) {
      if (this.time - t.frayT < 0.5) return;
      t.frayT = this.time;
      const f = trollWay((x, y, z) => this.trollCell(x, y, z), (x, y, z) => SOLID[w.get(x, y, z)] === 1, t.x, t.y, t.z, goal, ax, az, T.rock, 5000);
      if (!f) {
        // No way at all: it lets it be for a while. (And where it cannot get home, home is here.)
        t.path = [];
        t.pi = 0;
        t.foe = -1;
        t.calmT = this.time + 3;
        if (t.state === 16) t.home = cellKey(t.x, t.y, t.z);
        return;
      }
      t.path = f;
      t.pi = 0;
    }
    if (t.pi >= t.path.length) return;
    const k = t.path[t.pi], nx = keyX(k), ny = keyY(k), nz = keyZ(k);
    let rock = 0;
    for (let i = 0; i < 12; i++) {
      const c = this.trollCell(nx + (i & 1), ny + (i >> 2), nz + ((i >> 1) & 1));
      if (c === 2) {
        t.path = [];
        return;
      }
      rock += c;
    }
    t.face = Math.atan2(nx - t.x, nz - t.z);
    if (rock > 0) {
      t.job = 5;
      t.hit = T.smash;
      return;
    }
    // Somebody of its own in the way: it gives them a moment to get out of it, and walks on.
    for (let i = 0; i < 4; i++) {
      const o = this.occ.get(cellKey(nx + (i & 1), ny, nz + (i >> 1)));
      if (!o || o === t) continue;
      if (t.barT < 0) t.barT = this.time;
      if (this.time - t.barT < 0.7) return;
    }
    t.barT = -1;
    t.pi++;
    const at = cellKey(t.x, t.y, t.z);
    if (this.occ.get(at) === t) this.occ.delete(at);
    t.fx = t.x;
    t.fy = t.y;
    t.fz = t.z;
    t.x = nx;
    t.y = ny;
    t.z = nz;
    t.mt = 0;
    t.md = (1 + Math.abs(t.y - t.fy) * 0.4) / T.walk;
    this.occ.set(k, t);
    this.reserve(t);
  }

  /** The club goes through the rock where it is about to step: all of it that is in its way there. */
  private trollBreaks(t: Trader, nx: number, ny: number, nz: number): void {
    const w = this.world;
    for (let i = 0; i < 12; i++) {
      const x = nx + (i & 1), y = ny + (i >> 2), z = nz + ((i >> 1) & 1);
      if (this.trollCell(x, y, z) !== 1) continue;
      const id = w.real(x, y, z);
      w.dig.set(x, y, z, false);
      if ((id & 0x7f) === CAVERN) {
        this.openCavern(x, y, z);
        continue;
      }
      // (Most of it goes to dust; what there was in it of coal or ore lies there. And the hollow it leaves is as one the mountain made.)
      const kind = YIELD[id];
      w.set(x, y, z, AIR);
      if (kind >= 0 && (isSeam(id) || this.rng.next() < 0.2)) this.layDown(t.x, t.y, t.z, kind, isSeam(id) ? SEAM_GIVES : 1);
    }
    this.events.push({ type: 'smash', x: nx + 1, y: ny + 1, z: nz + 1 });
    this.events.push({ type: 'blow', x: nx + 1, y: ny + 1, z: nz + 1, what: 'crash' });
  }

  /**
   * One who was struck down by the folk of a troll cave comes round. If one of the band is still on its feet near by, it
   * gets up where it is; else they have thrown it out: it is some way from the mouth, and let be for a little.
   */
  private thrownOut(m: Mover): void {
    const n = this.felledBy.get(m.id);
    if (n === undefined) return;
    this.felledBy.delete(m.id);
    const d = this.dens[n], king = m === this.kingM;
    if (!this.traders.some((t) => t.den === n && t.dead <= 0) || this.denFar(d, m.rx, m.rz) > DEN.leash) return;
    for (const o of [this.kingM, ...this.dwarfs]) if (o !== m && this.fights(o) && Math.hypot(o.rx - m.rx, o.rz - m.rz) <= DEN.see) return;
    const at = this.denOut(d, m);
    if (!at) return;
    this.spared.set(m.id, this.time + DEN.spare);
    if (king) {
      this.king.x = at[0] + 0.5;
      this.king.y = at[1];
      this.king.z = at[2] + 0.5;
      this.kingWay.length = 0;
      this.kingWi = 0;
    } else {
      const w = m as Dwarf;
      this.dropTask(w);
      this.putAt(w, at[0], at[1], at[2]);
      w.rx = w.ox = at[0] + 0.5;
      w.ry = w.oy = at[1];
      w.rz = w.oz = at[2] + 0.5;
      w.md = 0;
      w.free = false;
      this.go(w, []);
    }
    this.events.push({ type: 'thrown', king, name: king ? this.king.name : (m as Dwarf).name, x: at[0], y: at[1], z: at[2] });
  }

  /** A free place out of their sight before the mouth of a cave. */
  private denOut(d: Den, m: Mover): [number, number, number] | null {
    const { x, y, z, dir } = d.site, gen = this.world.gen;
    if (d.out < 0) {
      const f = this.nav.find(x - IN_X[dir], y, z - IN_Z[dir], (px, py, pz) => (gen.outdoors(px, py, pz) && Math.hypot(px - x, pz - z) >= DEN.out ? 1 : 0), false, 20000);
      if (f && f.path.length > 0) d.out = f.path[f.path.length - 1];
    }
    return d.out < 0 ? null : this.freeNear(keyX(d.out), keyY(d.out), keyZ(d.out), m, 6);
  }

  /** For writing a game down: where each cave lies, whether it has been found, and who is left in it. */
  densSaved(): number[][] {
    return this.dens.map((d) => {
      const s = d.site;
      const folk = this.traders.filter((t) => t.den === d.n && t.dead <= 0), troll = folk.find((t) => t.troll);
      const goblins = d.manned ? folk.length - (troll ? 1 : 0) : d.goblins, hp = d.manned ? (troll ? troll.hp : 0) : d.troll;
      return [s.x, s.y, s.z, s.dir, s.floor, s.seed, s.cut, s.size, d.found ? 1 : 0, goblins, Math.round(hp * 10) / 10, d.done ? 1 : 0];
    });
  }

  /** From a save: what had become of each of them. Those who are left are at home again, as soon as time goes on. */
  restoreDens(rows: number[][]): void {
    rows.forEach((r, i) => {
      const d = this.dens[i];
      if (!d) return;
      d.found = r[8] === 1;
      d.goblins = r[9];
      d.troll = r[10];
      d.done = r[11] === 1;
      d.manned = d.done;
      d.at = this.time;
    });
  }

  // ---- guards ----------------------------------------------------------------------------------------------
  //
  // While the dwarfs keep the gate, a dwarf is posted at every guard stand - it takes the armour and the
  // halberd off it, and stands by it - and at every crossbow stand: it takes the ring mail, the crossbow and
  // the quiver, and sits on the bench. With a guard on duty the gate stands open day and night. When one of
  // a band that has left its fire comes within sight of the way in, the alarm is given: the gate is shut - a
  // guard runs to it - and the guards hold it; every crossbow dwarf goes to a wall with battlements, if there
  // is one it can get to, and shoots from there: a bolt, and a while to span the bow again. Whoever of them
  // gets in under the mountain is gone for with the halberd. When it has been quiet for a little, the guards
  // open the gate again. By day and by night each of the watch leaves its post once for its cup of mead.

  /** How many guards are at their posts, with their arms on: and how many crossbow dwarfs. */
  guards = 0;
  bowmen = 0;
  /** Somebody of a band is in sight of the way in - or was, a moment ago. */
  alarm = false;
  private alarmAt = -1000;
  private perchSaid = false;

  /** Is there a guard on duty? Then the gate stands open day and night: it is the guards who shut it. */
  get guarded(): boolean {
    return this.guards > 0;
  }

  /** Is this one of a band somebody for the guards: out from its fire, and not on its way off the land under the sky? */
  private hostile(t: Trader): boolean {
    if (!t.raid || t.dead > 0 || t.state === 11 || t.state === 12) return false;
    // (Those of the troll caves only when they are after somebody, and that near the way in.)
    if (t.den !== undefined) return t.state === 15 && Math.hypot(t.rx - this.doorX, t.rz - GATE_Z) <= GUARD.see;
    return t.state !== 13 || t.z < GATE_Z;
  }

  /** Is this one of a band under the mountain: past the gate? */
  private within(t: Trader): boolean {
    if (t.den !== undefined) return !this.world.gen.outdoors(t.x, t.y, t.z);
    return t.z < GATE_Z - 1 || (t.z === GATE_Z - 1 && !this.world.gen.outdoors(t.x, t.y + 3, t.z));
  }

  /** The guards, once a second: who is posted where; whether anybody is coming; and the gate. */
  private tendGuards(): void {
    const want = this.gateKept && this.gateLevel > 0;
    let on = 0, bows = 0;
    for (const s of this.structs.values()) {
      if (!isPost(s.kind)) continue;
      let g = s.keeper >= 0 ? this.byId(s.keeper) : null;
      if (g && g.stand !== s.id) g = null;
      if (!g) s.keeper = -1;
      const live = s.built && !s.remove && want;
      if (g) {
        if (!live) {
          // Stood down: back to the stand with its arms, and a dwarf like another again.
          if (g.task && g.task.kind === 'guard') g.task.stage = 9;
          else if (g.stun <= 0) {
            this.dropTask(g);
            g.task = { kind: 'guard', cell: -1, need: null, stage: 9, who: s.id };
            this.go(g, []);
          }
          continue;
        }
        if (g.guard && g.stun <= 0) on++;
        if (g.bow && g.stun <= 0) bows++;
        // (Knocked down, or called off to the gate: it takes its post up again. So it does when it has had its cup -
        // or at once, if the alarm is given while it is gone for it.)
        const t = g.task;
        if (g.stun <= 0 && (!t || (t.kind !== 'guard' && t.kind !== 'gate' && !(t.kind === 'drink' && !this.alarm)))) {
          this.dropTask(g);
          if (g.load > 0) this.unload(g);
          g.task = { kind: 'guard', cell: -1, need: null, stage: g.guard || g.bow ? 1 : 0, who: s.id };
          g.wait = 0;
          this.go(g, []);
        }
        continue;
      }
      if (!live) {
        // (Its arms stand on it, whoever had them last.)
        if (s.built && s.arms[0] === 0 && !this.dwarfs.some((d) => d.stand === s.id)) {
          s.arms[0] = 1;
          this.structVersion++;
        }
        continue;
      }
      // The nearest dwarf who keeps nothing, and is not under arms: it has to be able to get there.
      let best: Dwarf | null = null, bestD = Infinity;
      for (const d of this.dwarfs) {
        if (d.armed || d.called || d.visitor || d.post >= 0 || d.stand >= 0 || d.stun > 0 || d.up !== 0 || d.mate >= 0 || this.calls.has(d.id) || this.time - d.feedFail < 20) continue;
        const t = d.task;
        if (t && (t.kind === 'lift' || t.kind === 'gate' || t.kind === 'arm' || t.kind === 'visit' || t.kind === 'leave')) continue;
        const score = Math.abs(d.x - s.x) + Math.abs(d.z - s.z) + 2 * Math.abs(d.y - s.y) + (t ? 25 : 0);
        if (score < bestD) {
          bestD = score;
          best = d;
        }
      }
      if (!best) continue;
      const way = this.nav.find(best.x, best.y, best.z, this.besideGoal(s, best), false, 12000, s.x, s.y, s.z);
      if (!way) {
        best.feedFail = this.time;
        continue;
      }
      this.dropTask(best);
      best.stand = s.id;
      s.keeper = best.id;
      best.task = { kind: 'guard', cell: -1, need: null, stage: 0, who: s.id };
      best.wait = 0;
      best.meetGo = false;
      best.rest = 0;
      this.go(best, way.path);
      this.workVersion++;
      this.structVersion++;
    }
    // (One whose stand is gone, or was given to another: it is nobody's guard.)
    for (const d of this.dwarfs) {
      if (d.stand < 0) continue;
      const s = this.structs.get(d.stand);
      if (s && isPost(s.kind) && s.keeper === d.id) continue;
      d.stand = -1;
      d.guard = false;
      d.bow = false;
      d.perch = -1;
      d.mark = -1;
      if (d.task && d.task.kind === 'guard') this.dropTask(d);
    }
    if (on !== this.guards) {
      // The first has taken its post: the gate that was shut for the night is opened. It is the guards' now.
      if (this.guards === 0 && on > 0 && this.gateShut && this.gateBy === 1 && !this.alarm) this.gateWant = 0;
      this.guards = on;
      this.structVersion++;
    }
    if (bows !== this.bowmen) {
      this.bowmen = bows;
      this.structVersion++;
    }
    // Whom they see: a guard gives the alarm, or a crossbow dwarf. (The gate is the guards' to shut and to open.)
    let seen = false, inside = false;
    if (on + bows > 0) {
      const gx = this.doorX, gz = GATE_Z;
      for (const t of this.traders) {
        if (!this.hostile(t)) continue;
        const inn = this.within(t);
        if (inn) inside = true;
        if (inn || Math.hypot(t.rx - gx, t.rz - gz) <= GUARD.see) seen = true;
      }
    }
    if (seen) this.alarmAt = this.time;
    const alarm = on + bows > 0 && this.time - this.alarmAt <= GUARD.calm;
    if (alarm !== this.alarm) {
      this.alarm = alarm;
      this.crenelsAt = -1000;
      this.events.push({ type: 'guard', what: alarm ? 'alarm' : 'clear', name: '' });
      // Quiet again: the gate the guards shut is opened.
      if (!alarm && this.gateShut && this.gateBy === 2 && !this.gateBroken) this.gateWant = 0;
    }
    // Somebody coming, and the gate open: shut it in their faces, while none of them is in yet.
    if (alarm && on > 0 && seen && !inside && !this.gateShut && this.gateLevel > 0 && !this.gateBroken && !this.gateDown && this.gateWant !== 1) this.gateWant = 1;
  }

  /** How far a crossbow dwarf shoots from where it stands: so many cells, and one more for every cell above the ground, up to so many more. */
  bowReach(y: number): number {
    return GUARD.range + Math.min(GUARD.rise, Math.max(0, y - GROUND));
  }

  private crenels: number[] = [];
  private crenelsAt = -1000;

  /** Every place to stand behind a battlement, anywhere about the gate: looked for afresh now and then. */
  private battlements(): number[] {
    if (this.time - this.crenelsAt < 10) return this.crenels;
    this.crenelsAt = this.time;
    const w = this.world, nav = this.nav, gx = Math.floor(this.doorX);
    const seen = new Set<number>();
    for (let y = GROUND; y <= this.way.y + GUARD.wallUp; y++) {
      for (let z = GATE_Z - 10; z <= GATE_Z + GUARD.wallOut; z++) {
        for (let x = Math.max(1, gx - GUARD.wallOut); x <= Math.min(WX - 2, gx + GUARD.wallOut); x++) {
          if (plain(w.get(x, y, z) & 0x7f) !== CRENEL) continue;
          for (let i = 0; i < 4; i++) {
            const px = x + SIDE_X[i], pz = z + SIDE_Z[i];
            if (nav.stands(px, y, pz)) seen.add(cellKey(px, y, pz));
          }
        }
      }
    }
    this.crenels = [...seen];
    return this.crenels;
  }

  /** Is there a clear line from one point to another: nothing in it but air - and battlements, which are looked over and shot over? */
  private sightLine(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    const w = this.world;
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / 0.35));
    for (let i = 1; i < n; i++) {
      const f = i / n;
      const id = w.get(Math.floor(x0 + dx * f), Math.floor(y0 + dy * f), Math.floor(z0 + dz * f));
      const b = id & 0x7f;
      if (b < 16) {
        if (b === GATE_SHUT) return false;
        continue;
      }
      if (plain(b) !== CRENEL) return false;
    }
    return true;
  }

  /**
   * Where a crossbow dwarf that stands in this cell shoots from, at something over there: its eye - leant
   * out over the edge of its ledge, or right over the battlement before it, towards what it shoots at. (Over
   * a battlement it sees down the face of the wall: whoever is at the foot of it is not safe there.)
   */
  private eyeAt(x: number, y: number, z: number, tx: number, tz: number): [number, number, number] {
    const ex = x + 0.5, ey = y + 1.15, ez = z + 0.5;
    const dx = tx - ex, dz = tz - ez, l = Math.hypot(dx, dz);
    if (l < 0.01) return [ex, ey, ez];
    // A battlement before it, on the side its mark is: it leans straight out over that, to just past its far
    // edge - and along it towards the mark, as far as its own place goes. From there it sees all the foot of the wall.
    const zFirst = Math.abs(dz) >= Math.abs(dx);
    for (let i = 0; i < 2; i++) {
      const alongZ = i === 0 ? zFirst : !zFirst;
      const s = Math.sign(alongZ ? dz : dx);
      if (s === 0) continue;
      const fb = this.world.get(x + (alongZ ? 0 : s), y, z + (alongZ ? s : 0)) & 0x7f;
      if (fb < 16 || plain(fb) !== CRENEL) continue;
      const side = Math.max(-0.45, Math.min(0.45, alongZ ? dx : dz));
      return alongZ ? [ex + side, ey, ez + s * 1.52] : [ex + s * 1.52, ey, ez + side];
    }
    // Out to the far edge of the next cell that way, if there is nothing there but air or a battlement.
    const sx = Math.abs(dx) > Math.abs(dz) * 0.5 ? Math.sign(dx) : 0, sz = Math.abs(dz) > Math.abs(dx) * 0.5 ? Math.sign(dz) : 0;
    const id = this.world.get(x + sx, y, z + sz), b = id & 0x7f;
    if (!(b < 16 ? b !== GATE_SHUT : plain(b) === CRENEL)) return [ex, ey, ez];
    const lean = b >= 16 ? 1.48 : 0.95;
    return [ex + (dx / l) * lean, ey, ez + (dz / l) * lean];
  }

  /** Can a guard standing in this cell shoot at that point? */
  private shotAt(x: number, y: number, z: number, tx: number, ty: number, tz: number): boolean {
    const e = this.eyeAt(x, y, z, tx, tz);
    return this.sightLine(e[0], e[1], e[2], tx, ty, tz);
  }

  /**
   * A place for a crossbow dwarf to shoot from: behind a battlement - on a balcony cut in the face of the
   * cliff, on the top of a wall - that it can get to and no other has; first of all one from which the
   * ground before the gate is seen, within its reach. Where there is no battlement anywhere, a bare ledge
   * over the gate that sees the ground before it will do. Or -1.
   */
  private findPerch(d: Dwarf): number {
    const nav = this.nav, gx = Math.floor(this.doorX), gy = this.way.y;
    const taken = new Set<number>();
    for (const o of this.dwarfs) if (o !== d && o.perch >= 0) taken.add(o.perch);
    const aims: [number, number, number][] = [[this.doorX, gy + 1, GATE_Z + 1.5], [this.doorX, GROUND + 1, GATE_Z + 5.5], [this.doorX - 3, GROUND + 1, GATE_Z + 4.5], [this.doorX + 3, GROUND + 1, GATE_Z + 4.5]];
    const found: { k: number; s: number }[] = [];
    const walls = this.battlements();
    for (const k of walls) {
      if (taken.has(k) || this.structAt.has(k)) continue;
      const x = keyX(k), y = keyY(k), z = keyZ(k), far = this.bowReach(y);
      let sees = 0;
      for (const a of aims) if (Math.hypot(a[0] - x - 0.5, a[2] - z - 0.5) <= far && this.shotAt(x, y, z, a[0], a[1], a[2])) sees++;
      found.push({ k, s: Math.abs(x + 0.5 - this.doorX) + Math.abs(y - gy) * 0.6 + Math.abs(z - GATE_Z) - sees * 12 });
    }
    if (walls.length === 0) {
      for (let y = gy + 2; y <= gy + GUARD.perch; y++) {
        for (let z = GATE_Z - 4; z <= GATE_Z + 3; z++) {
          for (let x = gx - 8; x <= gx + 8; x++) {
            if (!nav.stands(x, y, z)) continue;
            const k = cellKey(x, y, z);
            if (taken.has(k) || this.structAt.has(k)) continue;
            let sees = 0;
            for (const a of aims) if (this.shotAt(x, y, z, a[0], a[1], a[2])) sees++;
            if (sees === 0) continue;
            found.push({ k, s: Math.abs(x + 0.5 - this.doorX) + (y - gy) * 0.6 + Math.abs(z - GATE_Z) - sees * 2 });
          }
        }
      }
    }
    found.sort((a, b) => a.s - b.s);
    for (let i = 0; i < found.length && i < 6; i++) {
      const k = found[i].k;
      if (cellKey(d.x, d.y, d.z) === k) return k;
      const f = nav.pathTo(d.x, d.y, d.z, keyX(k), keyY(k), keyZ(k), false, 20000);
      this.searchNodes += nav.lastNodes;
      if (f) return k;
    }
    return -1;
  }

  /** A guard walks somewhere, looking for its way no oftener than it need. True when it is there. */
  private guardTo(d: Dwarf, x: number, y: number, z: number): boolean {
    if (d.x === x && d.y === y && d.z === z) return true;
    if (this.time - d.markT < 0.8) return false;
    d.markT = this.time;
    const f = this.nav.pathTo(d.x, d.y, d.z, x, y, z, false, 20000);
    this.searchNodes += this.nav.lastNodes;
    if (f && f.path.length > 0) this.go(d, f.path);
    return false;
  }

  /** A guard gives its arms back to its stand - or, where that is gone, lays them by - and is a dwarf like another again. */
  private standDown(d: Dwarf, s: Struct | null): void {
    d.guard = false;
    d.bow = false;
    d.stand = -1;
    d.perch = -1;
    d.mark = -1;
    if (s && isPost(s.kind)) {
      s.arms[0] = 1;
      if (s.keeper === d.id) s.keeper = -1;
    }
    this.dropTask(d);
    d.wait = 0.3;
    this.structVersion++;
    this.workVersion++;
  }

  /**
   * One of the watch at its work. 0: on its way to its stand, for its arms. 1: at its post - a guard on its
   * feet by its stand, a crossbow dwarf on its bench - but for the while it is gone for its cup of mead.
   * 2: somebody is coming. A guard: a blow at whoever is within reach of the halberd; after whoever is
   * under the mountain; and else behind the gate, to hold it. A crossbow dwarf: to its place behind a
   * battlement, and shooting - or, with none to go to, from where it stands. 9: stood down - back to the
   * stand, and its arms on it again.
   */
  private doGuard(d: Dwarf, t: Task, dt: number): void {
    const s = this.structs.get(t.who ?? -1) ?? null;
    d.act = A_IDLE;
    if (d.shotT > 0) d.shotT -= dt;
    if (d.strikeT > 0) d.strikeT -= dt;
    const stands = !!s && isPost(s.kind) && s.built;
    const bowman = !!s && s.kind === 'xbow';
    // (A crossbow dwarf has its place before the bench, to sit on it: or beside it, where that cannot be got to.)
    const place = !stands ? null : bowman && (t.left ?? 0) < 2 ? this.frontGoal(s!, d) : this.besideGoal(s!, d);
    const beside = !!place && place(d.x, d.y, d.z) === 1;
    const toStand = (): boolean => {
      if (beside) return true;
      if (this.time - d.markT < 1.2) return false;
      d.markT = this.time;
      const f = this.nav.find(d.x, d.y, d.z, place!, false, 20000, s!.x, s!.y, s!.z);
      this.searchNodes += this.nav.lastNodes;
      if (f && f.path.length > 0) this.go(d, f.path);
      else if (!f) t.left = (t.left ?? 0) + 1;
      return false;
    };
    if (!stands || s!.remove || t.stage === 9) {
      // Stood down. Back to the stand with its arms, if it wears them and the stand is there - and can be got to.
      if ((d.guard || d.bow) && stands && !beside && (t.left ?? 0) < 4 && !toStand()) return;
      this.standDown(d, s);
      return;
    }
    if (t.stage === 0) {
      if (!toStand()) {
        // (No way to it: somebody else is asked.)
        if ((t.left ?? 0) >= 4) {
          d.feedFail = this.time;
          this.standDown(d, null);
          s!.keeper = -1;
        }
        return;
      }
      if (d.load > 0) this.unload(d);
      d.guard = !bowman;
      d.bow = bowman;
      s!.arms[0] = 0;
      t.stage = 1;
      d.perchAt = -1000;
      this.structVersion++;
      this.events.push({ type: 'guard', what: 'posted', name: d.name, bow: bowman });
      return;
    }
    // (Where it stands to its stand: its back to it, looking out.)
    const out = (): number => Math.atan2(d.x + 0.5 - (s!.x + s!.sx / 2), d.z + 0.5 - (s!.z + s!.sz / 2));
    const turnTo = (want: number): boolean => {
      let turn = want - d.face;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      d.face += turn * Math.min(1, dt * 6);
      return Math.abs(turn) < 0.12;
    };
    if (t.stage === 1) {
      if (this.alarm) {
        t.stage = 2;
        d.markT = -1000;
        return;
      }
      d.mark = -1;
      // Its cup of mead, by day and by night: it leaves its post for that, and is back when it has drunk.
      if (this.time >= d.thirstAt && d.md <= 0 && this.drinkFirst(d)) return;
      if (!toStand()) return;
      // At its post: a guard on its feet; a crossbow dwarf on the bench, where it has got to the front of it.
      if (turnTo(out()) && bowman && (t.left ?? 0) < 2 && d.md <= 0) d.act = A_SIT;
      return;
    }
    // Somebody is coming.
    if (!this.alarm) {
      t.stage = 1;
      d.mark = -1;
      d.markT = -1000;
      return;
    }
    if (bowman) {
      this.doBow(d, t, toStand, out, turnTo);
      return;
    }
    // Whoever is within reach of the halberd has it.
    const near = this.foes > 0 ? this.foeNear(d.rx, d.ry, d.rz, GUARD.reach) : null;
    if (near) {
      d.face = Math.atan2(near.rx - d.rx, near.rz - d.rz);
      d.act = A_HEW;
      d.mark = near.id;
      if (d.strikeT <= 0) {
        d.strikeT = WAR.every * (0.85 + this.rng.next() * 0.3);
        d.thrust = this.time;
        this.wound(near, GUARD.halberd, d.id);
        this.events.push({ type: 'hew', x: near.x, y: near.y + 1, z: near.z });
      }
      return;
    }
    // Then whoever of them is under the mountain: after it.
    let inn: Trader | null = null, innD = Infinity;
    for (const o of this.traders) {
      if (!this.hostile(o) || !this.within(o)) continue;
      const dd = Math.abs(o.x - d.x) + Math.abs(o.z - d.z) + Math.abs(o.y - d.y) * 2;
      if (dd < innD) {
        innD = dd;
        inn = o;
      }
    }
    if (inn) {
      d.mark = inn.id;
      if (this.time - d.markT >= 0.8) {
        d.markT = this.time;
        const f = this.wayAt(d, inn, 20000);
        this.searchNodes += this.nav.lastNodes;
        if (f && f.path.length > 0) this.go(d, f.path);
      }
      return;
    }
    // Else behind the gate, to hold it.
    d.mark = -1;
    const at = this.freeNear(Math.floor(this.doorX), this.way.y, GATE_Z - 3, d, 2);
    if (at && this.guardTo(d, at[0], at[1], at[2])) d.face = 0;
  }

  /** A crossbow dwarf when somebody is coming: to its place behind a battlement - or, with none, by its stand - and a bolt at the nearest it sees within its reach. */
  private doBow(d: Dwarf, t: Task, toStand: () => boolean, out: () => number, turnTo: (want: number) => boolean): void {
    if (d.perch >= 0 && !this.nav.stands(keyX(d.perch), keyY(d.perch), keyZ(d.perch))) d.perch = -1;
    if (d.perch < 0 && this.time - d.perchAt > 8) {
      d.perchAt = this.time;
      d.perch = this.findPerch(d);
      if (d.perch < 0 && !this.perchSaid) {
        this.perchSaid = true;
        this.events.push({ type: 'guard', what: 'none', name: d.name });
      }
    }
    if (d.perch < 0) {
      // Nowhere to shoot from: it stands by its bench, and shoots at whoever comes in sight of that.
      if (!toStand()) return;
    } else if (!this.guardTo(d, keyX(d.perch), keyY(d.perch), keyZ(d.perch))) {
      // (No way up there any more: another place is looked for.)
      if (d.pi >= d.path.length && this.time - d.markT < 0.05) d.perch = -1;
      return;
    }
    if (d.md > 0) return;
    // At its place: the nearest it can see, within its reach.
    let mark: Trader | null = null, markD: number = this.bowReach(d.y);
    for (const o of this.traders) {
      if (!this.hostile(o)) continue;
      const dd = Math.hypot(o.rx - d.rx, o.rz - d.rz);
      if (dd > markD || !this.shotAt(d.x, d.y, d.z, o.rx, o.ry + 0.9, o.rz)) continue;
      markD = dd;
      mark = o;
    }
    if (!mark) {
      // Nobody to shoot at: it looks out, its bow levelled.
      d.mark = -1;
      if (turnTo(d.perch >= 0 ? 0 : out())) d.act = A_SHOOT;
      return;
    }
    d.face = Math.atan2(mark.rx - d.rx, mark.rz - d.rz);
    d.act = A_SHOOT;
    if (d.mark !== mark.id) {
      // A new mark: a moment to lay the bow on it.
      d.mark = mark.id;
      d.shotT = Math.max(d.shotT, 0.7);
    }
    if (d.shotT > 0) return;
    d.shotT = WAR.every * GUARD.reload;
    d.thrust = this.time;
    const e = this.eyeAt(d.x, d.y, d.z, mark.rx, mark.rz);
    this.events.push({ type: 'bolt', x: e[0], y: e[1], z: e[2], tx: mark.rx, ty: mark.ry + 0.9, tz: mark.rz, hit: true });
    this.wound(mark, GUARD.bolt, d.id, true);
  }

  /** The door that is shut in the way of one of a band at its next step, if it is one - and it is not on its way out. */
  private doorAhead(t: Trader, key: number): Struct | null {
    if (t.state === 9 || t.state === 13) return null;
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if ((this.world.get(tx, ty, tz) & 0x7f) !== GATE_SHUT || this.inGate(tx, ty, tz)) return null;
    const s = this.structAt.get(key);
    return s && isDoor(s.kind) && s.built ? s : null;
  }

  /** The cells of every gate of iron within that is shut: nobody beats those down, and no band looks for a way through them. */
  private ironShut(): Set<number> | null {
    let out: Set<number> | null = null;
    // (Of two ways in, the one that is shut is none while the other stands open.)
    if (this.gates.length > 1 && this.wayOpen) {
      for (const g of this.gates) {
        if (!g.shut) continue;
        out ??= new Set();
        const { x0, x1, h } = this.gateSpan(g.level, g.x);
        for (let x = x0; x <= x1; x++) for (let y = g.y; y < g.y + h; y++) out.add(cellKey(x, y, GATE_Z - 1));
      }
    }
    for (const s of this.structs.values()) {
      if (s.kind !== 'irongate' || !s.built || !s.on) continue;
      out ??= new Set();
      for (let y = s.y; y < s.y + s.h; y++) for (let z = s.z; z < s.z + s.sz; z++) for (let x = s.x; x < s.x + s.sx; x++) out.add(cellKey(x, y, z));
    }
    return out;
  }

  /** For the checks: a band is by its fire - lit for it now, if there was none - and sets out from it at once. */
  sendBand(gob: boolean, side = gob ? this.gobSide : this.raidSide): boolean {
    const c = this.pitch(gob, this.time, side);
    if (!c || c.state !== 0) return false;
    if (gob) {
      this.gobDue = -1;
      this.gobStole = 0;
      this.gobSaid = 0;
    } else {
      this.raidAt = -1;
      this.raidMode = 1;
      this.raidSaid = 0;
    }
    this.setOut(c);
    return true;
  }

  /** A day or a night is over: whoever camped through it gives it up, once they have had the least of their time. */
  private spanOver(): void {
    for (const c of this.camps) if (c.state < 2) c.until = Math.min(c.until, Math.max(this.time, c.at + CAMP.least));
  }

  /** Doors that were beaten down are hung again once nobody of a band is left about: for a quarter of the wood they were built of. */
  private mendDoors(): void {
    const foes = this.foes > 0;
    for (const s of this.structs.values()) {
      if (!isDoor(s.kind) || !s.built || (foes && s.broken)) continue;
      if (!s.broken) {
        // (Once a second: left alone, it comes back to itself.)
        if (s.hurt > 0 && this.time - s.hurtAt > GATE.settle) s.hurt = Math.max(0, s.hurt - doorHp(s.kind) * GATE.regain);
        continue;
      }
      let wood = 0;
      for (const [k, n] of STRUCTS[s.kind].cost) if (k === R_WOOD) wood += n;
      wood = Math.ceil(wood * DOORS.mend);
      if (this.spare(R_WOOD) < wood) continue;
      if (wood > 0) this.takeOut(R_WOOD, wood);
      s.broken = false;
      s.hurt = 0;
      this.structVersion++;
      this.events.push({ type: 'doorMended', wood, kind: s.kind });
    }
  }

  /** Where coins lie: every place of them, as cells. */
  coinCells(): number[] {
    const out: number[] = [];
    for (const [k, p] of this.piles) if (p.kind === R_GOLD && p.n > 0) out.push(k);
    for (const [k, h] of this.heaps) if (h[R_GOLD] > 0) out.push(k);
    return out;
  }

  /** When one of them that waits last found no way to the gold, and which doors were shut then. */
  private gobNoneT = -1000;
  private gobNoneShut = '';

  /** Which of the doors within are shut, in a word. */
  private doorsShut(): string {
    let out = '';
    for (const s of this.structs.values()) if (s.built && s.on && isDoor(s.kind)) out += s.id + ' ';
    return out;
  }

  /**
   * In at the open way, to a place of its own beside where the gold lies nearest. False if the way is
   * shut, there is no way to any of it - or every place by it has one of them at it already.
   */
  private gobIn(t: Trader, waiting = false): boolean {
    if (!this.wayOpen) return false;
    // Where there was no way a moment ago, and no door has been opened or shut since, those who wait do not
    // all look again each second: to find that there is none, everything that can be walked to is gone over.
    const shut = waiting ? this.doorsShut() : '';
    const before = waiting && shut === this.gobNoneShut && this.time - this.gobNoneT < 30;
    if (before && this.time - this.gobNoneT < GOBLIN.look) return false;
    // (Then the way through shut doors is looked for first: if there is none by that, there is none.)
    const through = before ? this.wayToCoins(t.x, t.y, t.z, t, true) : null;
    const f = before && !through ? null : this.wayToCoins(t.x, t.y, t.z, t) ?? through ?? this.wayToCoins(t.x, t.y, t.z, t, true);
    if (!f) {
      if (waiting) {
        this.gobNoneT = this.time;
        this.gobNoneShut = shut;
      }
      return false;
    }
    this.gobNoneT = -1000;
    t.state = 7;
    t.aim = f.aim;
    t.job = 0;
    this.go(t, f.path);
    this.sayGob('in', 4, 0);
    return true;
  }

  /**
   * The way from a place to the nearest gold that can be got at: to stand beside it, or on it. Every door
   * within that is shut is shut to whoever asks - which is what a vault is dug and a door hung for.
   */
  private wayToCoins(x: number, y: number, z: number, who: Mover | null, doors = false): { path: number[]; aim: number } | null {
    const cells = this.coinCells();
    if (cells.length === 0) return null;
    const set = new Set(cells);
    let near = cells[0], nd = Infinity;
    for (const k of cells) {
      const d = Math.abs(keyX(k) - x) + Math.abs(keyZ(k) - z) + Math.abs(keyY(k) - y);
      if (d < nd) {
        nd = d;
        near = k;
      }
    }
    const beside = (cx: number, cy: number, cz: number): number => {
      for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const k = cellKey(cx + dx, cy + dy, cz + dz);
        if (set.has(k)) return k;
      }
      return -1;
    };
    const goal = (cx: number, cy: number, cz: number): number => (beside(cx, cy, cz) >= 0 && !(who && this.taken(cx, cy, cz, who)) ? 1 : 0);
    const nav = this.nav;
    nav.head = 2;
    // (First by a way no door is shut on. Then through those that are: they will be beaten on - but not
    // through one of iron, which nobody beats down.)
    nav.doors = doors;
    nav.barred = doors ? this.ironShut() : null;
    // (No goblin works a lift - but the rope of one is a way up and down like any other, to them.)
    const rides = nav.rides;
    nav.rides = false;
    nav.ropes = true;
    const f = nav.find(x, y, z, goal, false, 30000, keyX(near), keyY(near), keyZ(near));
    nav.ropes = false;
    nav.rides = rides;
    nav.doors = true;
    nav.barred = null;
    if (!f) return null;
    const end = f.path.length > 0 ? f.path[f.path.length - 1] : cellKey(x, y, z);
    return { path: f.path, aim: beside(keyX(end), keyY(end), keyZ(end)) };
  }

  /** Is there gold that one who came in at the way in could get at? (Asked now and then, not every moment.) */
  private coinsInReach(): boolean {
    const at = this.nav.nearestStand(Math.floor(this.doorX), this.way.y, GATE_Z - 1, 3);
    return !!at && !!(this.wayToCoins(at[0], at[1], at[2], null) ?? this.wayToCoins(at[0], at[1], at[2], null, true));
  }

  /** It stuffs its sack from what lies within its reach. Says how much. */
  private grab(t: Trader): number {
    let want = GOBLIN.take - t.loot, got = 0;
    for (let dz = -1; dz <= 1 && want > 0; dz++) for (let dx = -1; dx <= 1 && want > 0; dx++) for (let dy = -1; dy <= 1 && want > 0; dy++) {
      const k = cellKey(t.x + dx, t.y + dy, t.z + dz);
      const p = this.piles.get(k);
      const h = p && p.gold ? this.hoardAt(k) : null;
      if (p && p.kind === R_GOLD && (h ? h.n : p.n) > 0) {
        const n = Math.min(want, h ? h.n : p.n);
        if (h) this.heapCoins(h, h.n - n);
        else p.n -= n;
        if (p.n === 0 && !p.gold) p.kind = -1;
        this.total[R_GOLD] -= n;
        want -= n;
        got += n;
      }
      const n = want > 0 ? this.pickUp(k, R_GOLD, want) : 0;
      want -= n;
      got += n;
    }
    if (got > 0) {
      this.storeVersion++;
      this.workVersion++;
    }
    return got;
  }

  /** Move one of them on. False when it has gone. */
  private updateGoblin(t: Trader, dt: number): boolean {
    if (t.pi >= t.path.length) {
      if (t.state === 5) {
        // Before the way in. Shut, they hang about before it; open, in they go - or wait their turn at the gold.
        if (!this.wayOpen) this.sayGob('shut', 2, 0);
        else if (this.gobIn(t)) return true;
        t.state = 6;
        t.t = GOBLIN.linger;
        t.hit = 0;
        t.job = 6;
        return true;
      }
      if (t.state === 6) {
        t.t -= dt;
        t.hit += dt;
        if (t.job === 6 && t.z >= GATE_Z) t.face = Math.PI;
        // Before a gate that is shut they do not hang about: they are at it, all of them - until it gives, if it is one that does.
        if (!this.wayOpen && t.z >= GATE_Z && t.z <= GATE_Z + 8 && Math.abs(t.x - this.doorX) < 8 && Math.abs(t.y - this.way.y) <= 3) {
          if (this.time - this.gateStruck > 0.45) {
            this.gateStruck = this.time;
            this.events.push({ type: 'blow', x: t.x, y: this.way.y + 1, z: GATE_Z - 1, what: 'gate' });
          }
          // (Each of them strikes at its own pace.)
          t.strikeT -= dt;
          if (t.strikeT <= 0) {
            t.strikeT = WAR.goblin.every * (0.85 + this.rng.next() * 0.3);
            this.batter(t);
          }
        }
        if (t.hit >= 1) {
          // (Once a second: is the way open now, and a place by the gold free?)
          t.hit = 0;
          if (this.wayOpen && this.gobIn(t, true)) return true;
        }
        // (They do not give up: they are here until the day, or the night, they came in is over.)
        return true;
      }
      if (t.state === 7) {
        // At the gold.
        t.state = 8;
        t.job = 3;
        t.hit = 0;
        t.t = GOBLIN.grab;
        if (t.aim >= 0) t.face = Math.atan2(keyX(t.aim) - t.x, keyZ(t.aim) - t.z);
        return true;
      }
      if (t.state === 8) {
        t.t -= dt;
        t.hit += dt;
        if (t.t <= 0) {
          t.loot += this.grab(t);
          t.job = 0;
          // Its sack is not full, and there is more elsewhere: on to that - or it waits its turn there.
          if (t.loot < GOBLIN.take && this.coinCells().length > 0) {
            if (this.gobIn(t)) return true;
            if (t.loot === 0) {
              t.state = 6;
              t.t = GOBLIN.linger;
              t.hit = 0;
              return true;
            }
          }
          this.raidOut(t);
        }
        return true;
      }
      // Off with it: back to the fire - and from there, when the camp is broken, off the land.
      if (t.z >= GATE_Z && this.world.gen.outdoors(t.x, t.y, t.z)) {
        if (!this.backAtCamp(t)) this.leave(t);
        return true;
      }
      t.t -= dt;
      if (t.t <= 0) {
        t.t = 3;
        this.raidOut(t);
      }
      return true;
    }
    const key = t.path[t.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    const shut = (this.world.get(tx, ty, tz) & 0x7f) === GATE_SHUT;
    // A door within that is shut in its way: it is beaten on. (On its way out with what it has, it gets through.)
    const door = this.doorAhead(t, key);
    if (door) {
      this.beatDoor(t, door, dt);
      return true;
    }
    if (t.door >= 0) {
      t.door = -1;
      if (t.job === 5) t.job = 0;
    }
    if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz) || (shut && t.state !== 9 && !(this.inGate(tx, ty, tz) && t.z < tz))) {
      // The way has changed under its feet, or was shut in its face.
      this.go(t, [], false);
      if (shut && this.inGate(tx, ty, tz) && t.state !== 9) {
        t.state = 6;
        t.t = GOBLIN.linger;
        t.hit = 0;
        t.job = 6;
        this.sayGob('shut', 2, 0);
      } else if (t.state === 5) this.resume(t);
      else if (t.state !== 7 || !this.gobIn(t)) {
        t.t = 3;
        this.raidOut(t);
      }
      return true;
    }
    if (shut) {
      // The gate, shut behind it: it opens it on its way out.
      this.setGate(false, 'raiders');
      this.gateWant = -1;
    }
    const o = this.barred(t, tx, ty, tz);
    if (o) {
      this.bump(t, o, key);
      return true;
    }
    t.pi++;
    this.beginStep(t, tx, ty, tz, false);
    return true;
  }

  // ---- newcomers ---------------------------------------------------------------------------------------

  /** Where the road leaves the land: at its west end or, with `side`, its east. Newcomers and traders come from there. */
  private roadEnd(side: number): [number, number, number] | null {
    const x = side ? WX - 3 : 2;
    return this.nav.nearestStand(x, GROUND, this.world.gen.roadZ(x), 6);
  }

  /**
   * The way along the road from one of its ends to where it passes before the gate: down the middle of
   * it, a cell at a time, so that whoever comes keeps to the road and does not cut across the fields.
   * Where the road has been built on or dug away, a way round that stretch is found.
   */
  private roadIn(side: number): { from: [number, number, number]; path: number[]; at: [number, number, number] } | null {
    const gen = this.world.gen, nav = this.nav;
    const from = this.roadEnd(side);
    if (!from) return null;
    const path: number[] = [];
    let x = from[0], y = from[1], z = from[2];
    const dir = side ? -1 : 1;
    const endZ = gen.roadZ(GATE_X);
    for (let guard = 0; x !== GATE_X || z !== endZ; guard++) {
      if (guard > 1200) return null;
      let tx = x, tz = z;
      const here = gen.roadZ(x);
      if (Math.abs(z - here) > 1 || x === GATE_X) tz = z + Math.sign(here - z);
      else {
        tx = x + dir;
        tz = z + Math.max(-1, Math.min(1, gen.roadZ(tx) - z));
      }
      if (nav.canStep(x, y, z, tx, y, tz) && nav.rungFor(x, y, z, tx, y, tz) < 0) {
        path.push(cellKey(tx, y, tz));
        x = tx;
        z = tz;
        continue;
      }
      // Something is in the way: round it, to where the road can be stood on again a little further on.
      let f: Found | null = null;
      for (let ahead = 3; ahead <= 24 && !f; ahead += 3) {
        const ax = side ? Math.max(GATE_X, x - ahead) : Math.min(GATE_X, x + ahead);
        const az = gen.roadZ(ax);
        if (nav.stands(ax, GROUND, az)) f = nav.pathTo(x, y, z, ax, GROUND, az, false, 4000);
        if (ax === GATE_X && !f) return null;
      }
      if (!f || f.path.length === 0) return null;
      for (const k of f.path) path.push(k);
      const last = f.path[f.path.length - 1];
      x = keyX(last);
      y = keyY(last);
      z = keyZ(last);
    }
    return { from, path, at: [x, y, z] };
  }

  /** The way in from an end of the road to a place: along the road, up to the gate, and on. Null if there is none. */
  private wayIn(side: number, x: number, y: number, z: number, tall: boolean): { from: [number, number, number]; path: number[] } | null {
    const nav = this.nav;
    nav.head = tall ? MARKET.head : 2;
    let out: { from: [number, number, number]; path: number[] } | null = null;
    const road = this.roadIn(side);
    if (road) {
      const f = nav.pathTo(road.at[0], road.at[1], road.at[2], x, y, z, false, 60000);
      if (f) out = { from: road.from, path: road.path.concat(f.path) };
    }
    nav.head = 2;
    return out;
  }

  /** The way out for one who is leaving: to where the road passes the gate, and along it to an end. Empty if there is none. */
  private wayOut(m: Mover, side: number): number[] {
    const nav = this.nav;
    this.fit(m);
    let out: number[] = [];
    const road = this.roadIn(side);
    // One who stands on the road already - the merchant who stopped on it - goes on along it from where it
    // stands, and not by way of where the road passes the gate.
    const on = road ? road.path.indexOf(cellKey(m.x, m.y, m.z)) : -1;
    if (road && on >= 0) {
      for (let i = on - 1; i >= 0; i--) out.push(road.path[i]);
      out.push(cellKey(road.from[0], road.from[1], road.from[2]));
    } else if (road) {
      const f = nav.pathTo(m.x, m.y, m.z, road.at[0], road.at[1], road.at[2], false, 60000);
      if (f) {
        out = f.path;
        const back: number[] = [];
        for (let i = road.path.length - 2; i >= 0; i--) back.push(road.path[i]);
        back.push(cellKey(road.from[0], road.from[1], road.from[2]));
        for (const k of back) out.push(k);
      }
    }
    this.unfit();
    return out;
  }

  /**
   * The road puts out a branch to the gate: trodden earth, three cells wide, from where it passes to the
   * sill. It does so when there is a market to come to.
   */
  private layBranch(): void {
    if (this.branch) return;
    this.branch = true;
    const w = this.world, gx = this.way.x;
    if (this.way.y !== GROUND) return;
    for (let z = GATE_Z; z <= w.gen.roadZ(gx) - 2; z++) {
      for (let x = gx - 1; x <= gx + 1; x++) {
        const y = w.gen.heightAt(x, z);
        if (w.get(x, y - 1, z) === GRASS) w.set(x, y - 1, z, PATH);
        const over = w.get(x, y, z);
        if (isVoid(over) && (over & 0x7f) === BUSH) w.set(x, y, z, AIR);
      }
    }
  }

  /**
   * Those who come to join: so many on each day, as `JOIN` has it. They come up the road together by daylight, and
   * ask at the gate. Who cannot come on the day - nobody joins a hold of ten that has no mead - comes later.
   */
  private tendJoins(dt: number): void {
    for (const v of [...this.visitors]) this.updateDwarf(v, dt);
    const today = this.days + 1;
    if (this.joinDay < today && this.hour >= JOIN.at) {
      for (let k = this.joinDay + 1; k <= today; k++) this.joinOwed += joinsOn(this.seed, k);
      this.joinDay = today;
      this.joinNext = this.time;
    }
    if (this.knocking) {
      this.knockLeft -= dt;
      if (this.knockLeft <= 0) this.answer(true);
      return;
    }
    if (this.joinSend > 0) {
      // One after another, out of the end of the road.
      if (this.time < this.joinNext) return;
      this.joinNext = this.time + 1.1;
      const sent = this.sendVisitor();
      if (sent === 'no') {
        // No way to the gate: those who are not on the road yet stay at home for now.
        this.joinOwed += this.joinSend;
        this.joinSend = 0;
        this.joinNext = this.time + JOIN.again;
      } else if (sent === 'yes') this.joinSend--;
      return;
    }
    if (this.visitors.length > 0) {
      if (this.visitors.every((v) => v.task?.kind === 'visit' && v.task.stage === 1)) {
        // All of them are at the gate.
        this.knocking = true;
        this.knockLeft = DWARF.knockWait;
        this.events.push({ type: 'knock' });
      }
      return;
    }
    if (this.joinOwed <= 0 || this.time < this.joinNext || this.hour < JOIN.at || this.hour > JOIN.until) return;
    this.joinNext = this.time + JOIN.again;
    const room = DWARF.max - this.dwarfs.length;
    if (room <= 0) {
      // The hold is full.
      this.joinOwed = 0;
      return;
    }
    if (this.dwarfs.length >= MEAD.need && this.meadLeft <= 0) {
      // Nobody joins a hold of ten that has no mead: said now and then, not every time.
      if (this.time - this.noJoinSaid > DAY.len * 0.8) {
        this.noJoinSaid = this.time;
        this.events.push({ type: 'mead', what: 'nobody' });
      }
      return;
    }
    this.joinSend = Math.min(room, this.joinOwed);
    this.joinOwed = 0;
    this.joinSide = this.rng.int(2);
    this.joinNext = this.time;
  }

  /** One of them sets out up the road, to ask at the gate whether there is room. `wait`: somebody is at the end of the road this moment. */
  private sendVisitor(): 'yes' | 'no' | 'wait' {
    const side = this.joinSide;
    const from = this.roadEnd(side);
    if (!from) return 'no';
    const v = this.makeDwarf(from[0], from[1], from[2]);
    v.visitor = true;
    const at = this.beforeGate(v) ?? [this.way.x, this.way.y, GATE_Z + (this.way.y === GROUND ? 1 : 0)];
    const way = this.wayIn(side, at[0], at[1], at[2], false);
    if (!way) return 'no';
    if (this.endTaken(way.from, way.path)) return 'wait';
    v.task = { kind: 'visit', cell: -1, need: null, stage: 0 };
    this.visitors.push(v);
    this.go(v, way.path);
    return 'yes';
  }

  private doVisit(v: Dwarf, t: Task): void {
    if (t.kind === 'leave') {
      // Gone down the road.
      this.gone(v);
      this.visitors = this.visitors.filter((o) => o !== v);
      return;
    }
    if (t.stage === 0) {
      // At the gate. (They knock when all of them are there.)
      t.stage = 1;
      v.face = Math.PI;
    }
  }

  /** Let those at the gate in, or send them away. */
  answer(accept: boolean): void {
    if (this.visitors.length === 0 || !this.knocking) return;
    this.knocking = false;
    const names: string[] = [];
    for (const v of accept ? [...this.visitors] : []) {
      if (this.dwarfs.length >= DWARF.max) break;
      v.visitor = false;
      v.task = null;
      this.go(v, []);
      v.wait = 0.5;
      this.visitors.splice(this.visitors.indexOf(v), 1);
      this.dwarfs.push(v);
      names.push(v.name);
    }
    if (names.length > 0) this.events.push({ type: 'join', name: sayAll(names), n: names.length });
    if (this.visitors.length === 0) return;
    this.events.push({ type: 'left', name: sayAll(this.visitors.map((v) => v.name)) });
    for (const v of this.visitors) {
      v.task = { kind: 'leave', cell: -1, need: null, stage: 0 };
      this.go(v, this.wayOut(v, this.joinSide), false);
    }
  }

  /** So many come to join, now if it is day and nothing keeps them: for the checks, and for scenes. */
  expect(n: number): void {
    this.joinOwed += n;
    this.joinNext = this.time;
  }

  /** For the save: how many are still to come, those on the road among them. */
  get joinsDue(): number {
    return this.joinOwed + this.joinSend + this.visitors.filter((v) => v.task?.kind === 'visit').length;
  }

  /** A mover is no more: its place is free, and nobody is where it was. */
  private gone(m: Mover): void {
    this.unclaim(m);
    const k = cellKey(m.x, m.y, m.z);
    if (this.occ.get(k) === m) this.occ.delete(k);
  }

  // ---- traders -----------------------------------------------------------------------------------------

  /**
   * For the save: when those who rob are due. If they were on their way, or at it, when the game was
   * saved, they are due at once - they are not kept themselves, and come up the road again.
   */
  get raidDue(): number {
    return this.raidAt;
  }

  set raidDue(at: number) {
    this.raidAt = at;
    if (at >= 0 && !this.raidMode) this.raidMode = 1;
    // (Where it is not said when word of them came: the usual wait before they were due.)
    if (at >= 0) this.raidFrom = at - RAID.after;
  }

  /** From a save: one of the valley folk at its table in the market, with so long still to stay. */
  restoreTrader(spot: number, stay: number, look: number, down = false, deal = spot % TRADES.length, more: readonly number[] = []): void {
    const m = this.market;
    if (!m || !m.open || spot < 0 || spot >= MARKET.spots) return;
    // (One who was struck down lies by what is left of its own stall.)
    if (down ? this.traders.some((t) => !t.raid && t.spot === spot) : this.spotTaken(spot)) return;
    const st = this.stall(m, spot);
    if (!this.nav.fits(st.x, m.y, st.z)) return;
    const x = st.x, y = m.y, z = st.z;
    const t: Trader = {
      id: this.nextId++, tall: true, place: -1, side: 0, bumpAt: -1, bumpT: 0, bumpN: 0, barT: -1, stepT: -1000, roundT: -1000, swapId: -1, swapT: -1000, astray: false, crowded: false, pass: -1, ex: 0, ez: 0, efx: 0, efz: 0, via: null, viaOf: null, noKey: -1, noT: -1, nox: 0, noz: 0, sx: 0, sz: 0, lx: 0, lz: 0, turn: 0, pushT: 0, pushed: 0, sorryAt: -1000, thinT: -1000,
      look, spot, deal, lone: false, away: 0, home: -1, hp: 100, foe: -1, strikeT: 0, frayT: -1000, calmT: 0, hurtT: -1000, gob: false, loot: 0, dead: 0, state: down ? 3 : 1, raid: false, late: false, bare: false, say: '', sayT: 0, job: 0, aim: -1, hit: down ? 5 : 0, t: Math.max(0, stay), b1: -1, b2: -1, b3: -1, b4: -1, b5: -1, ramp: false, purse: MERCHANT.buys, wares: MERCHANT.sells, asked: new Array(TRADES.length).fill(0), got: new Array(TRADES.length).fill(0), coming: new Array(TRADES.length).fill(0), own: dealings(), camp: -1, door: -1,
      wx: x + 0.5, wy: y, wz: z + 0.5, owx: x + 0.5, owy: y, owz: z + 0.5,
      x, y, z, fx: x, fy: y, fz: z, mt: 0, md: 0,
      rx: x + 0.5, ry: y, rz: z + 0.5, ox: x + 0.5, oy: y, oz: z + 0.5,
      face: st.face, path: [], pi: 0,
    };
    // What it has left to buy with and to sell; what is ordered of it; and what it has been handed.
    const n = TRADES.length;
    if (more.length >= 2 + 5 * n) {
      for (let i = 0; i < n; i++) {
        t.own.asked[i] = Math.max(0, more[2 + 2 * n + i]);
        t.own.got[i] = Math.max(0, more[2 + 3 * n + i]);
        t.own.due[i] = Math.max(0, more[2 + 4 * n + i]);
      }
    }
    if (more.length >= 2 + 2 * n) {
      t.purse = Math.max(0, more[0]);
      t.wares = Math.max(0, more[1]);
      for (let i = 0; i < n; i++) {
        t.asked[i] = Math.max(0, more[2 + i]);
        t.got[i] = Math.max(0, more[2 + n + i]);
      }
    }
    this.traders.push(t);
    this.wheel(t);
    t.owx = t.wx;
    t.owy = t.wy;
    t.owz = t.wz;
    this.structVersion++;
  }

  /** Is a place at the market somebody's - on its way there, at its table, or lying by it - or does a broken stall lie there? */
  private spotTaken(i: number, but: Trader | null = null): boolean {
    if (this.wrecks.has(i)) return true;
    return this.traders.some((t) => t !== but && !t.raid && !t.lone && t.spot === i && (t.state < 2 || t.state === 3 || t.state === 4));
  }

  /** One of the valley folk sets out along the road for a free place at the market. */
  private sendTrader(m: Struct): void {
    if (this.gateLevel < GATE.tall) {
      // They are too tall for it: none sets out. It is said again now and then, not often.
      if (this.time - this.lowSaid > 300) {
        this.lowSaid = this.time;
        this.events.push({ type: 'hint', what: 'lowgate' });
      }
      return;
    }
    if (!this.wayOpen) {
      // Nobody comes to a shut gate. (By night that is as it should be.)
      if (!this.night && this.time - this.lastHint > 90) {
        this.lastHint = this.time;
        this.events.push({ type: 'hint', what: 'gate' });
      }
      return;
    }
    let spot = -1;
    for (let k = 0; k < MARKET.spots; k++) {
      const i = (this.stallTurn + k) % MARKET.spots;
      if (!this.spotTaken(i)) {
        spot = i;
        break;
      }
    }
    if (spot < 0) return;
    const st = this.stall(m, spot);
    const side = this.nextId & 1;
    const way = this.wayIn(side, st.x, m.y, st.z, true);
    if (!way) {
      if (this.time - this.lastHint > 90) {
        this.lastHint = this.time;
        this.events.push({ type: 'hint', what: 'road' });
      }
      return;
    }
    // Somebody is at the end of the road - one going home, as likely as not: it waits until they are out of the way.
    if (this.endTaken(way.from, way.path)) {
      this.nextTrader = this.time + 3;
      return;
    }
    this.stallTurn = (spot + 1) % MARKET.spots;
    const at = way.from;
    const t: Trader = {
      id: this.nextId++, tall: true, place: -1, side: 0, bumpAt: -1, bumpT: 0, bumpN: 0, barT: -1, stepT: -1000, roundT: -1000, swapId: -1, swapT: -1000, astray: false, crowded: false, pass: -1, ex: 0, ez: 0, efx: 0, efz: 0, via: null, viaOf: null, noKey: -1, noT: -1, nox: 0, noz: 0, sx: 0, sz: 0, lx: 0, lz: 0, turn: 0, pushT: 0, pushed: 0, sorryAt: -1000, thinT: -1000,
      look: this.rng.int(1 << 30), spot, deal: this.dealTurn++ % TRADES.length, lone: false, away: 0, home: -1, hp: 100, foe: -1, strikeT: 0, frayT: -1000, calmT: 0, hurtT: -1000, gob: false, loot: 0, dead: 0, state: 0, raid: false, late: false, bare: false, say: '', sayT: 0, job: 0, aim: -1, hit: 0, t: 0, b1: -1, b2: -1, b3: -1, b4: -1, b5: -1, ramp: false, purse: MERCHANT.buys, wares: MERCHANT.sells, asked: new Array(TRADES.length).fill(0), got: new Array(TRADES.length).fill(0), coming: new Array(TRADES.length).fill(0), own: dealings(), camp: -1, door: -1,
      wx: at[0] + 0.5, wy: at[1], wz: at[2] + 0.5, owx: at[0] + 0.5, owy: at[1], owz: at[2] + 0.5,
      x: at[0], y: at[1], z: at[2], fx: at[0], fy: at[1], fz: at[2], mt: 0, md: 0,
      rx: at[0] + 0.5, ry: at[1], rz: at[2] + 0.5, ox: at[0] + 0.5, oy: at[1], oz: at[2] + 0.5,
      face: side ? -Math.PI / 2 : Math.PI / 2, path: [], pi: 0,
    };
    this.traders.push(t);
    this.go(t, way.path);
  }

  /**
   * Is the end of the road taken, for one who would set out from it? It is if anybody stands at it or on
   * the first of the way from it - and if one of the tall folk who is leaving is nearly there: that one
   * goes first, and is gone before the next appears where it was going.
   */
  private endTaken(from: readonly [number, number, number], path: readonly number[]): boolean {
    const occ = this.occ;
    if (occ.has(cellKey(from[0], from[1], from[2]))) return true;
    // (One who set out from there this moment is still in it, though its next cell is the one it is counted in.)
    if (this.stillIn(from[0], from[2], from[1], from[1])) return true;
    for (let i = 0; i < 3 && i < path.length; i++) if (occ.has(path[i])) return true;
    for (const t of this.traders) {
      if (t.state !== 2 && t.state !== 9) continue;
      const k = cellKey(t.x, t.y, t.z);
      for (let i = 0; i < 12 && i < path.length; i++) if (path[i] === k) return true;
    }
    return false;
  }

  /** Pack up and go back down the road - or, of one who travels alone, on along it. */
  private sendHome(t: Trader, way?: number[]): void {
    if (!t.raid) this.endTrades(t);
    t.state = 2;
    this.go(t, way ?? this.wayOut(t, t.lone ? t.away : t.id & 1), false);
  }

  /**
   * One of the valley folk is about to take up its barrow and go: the way it goes by, once that is clear of
   * the hold's folk for the length of the barrow. A dwarf who stands there - it has just handed something
   * over, likely - is asked to step out of the way first, and the barrow is not taken up until it has.
   * (Looked at twice a second.)
   */
  private wayToGo(t: Trader): number[] | null {
    if (this.time - (t.goT ?? -1000) < 0.5) return null;
    t.goT = this.time;
    const way = this.wayOut(t, t.lone ? t.away : t.id & 1);
    let clear = true;
    for (let i = 0; i < 2 && i < way.length; i++) {
      const k = way[i];
      const o = this.occ.get(k) ?? this.occ.get(k + 65536) ?? this.occ.get(k - 65536);
      if (!o || o === t || o.tall || o === this.kingM) continue;
      clear = false;
      const d = o as Dwarf;
      if (!this.movable(d)) continue;
      // (Off the way it is about to go by, not on along it.)
      const was = t.path, wasPi = t.pi;
      t.path = way;
      t.pi = 0;
      const went = this.stepAside(d, false, t, true) || this.stepAside(d, true, t);
      t.path = was;
      t.pi = wasPi;
      if (went) d.wait = Math.max(d.wait, 1.2);
    }
    return clear ? way : null;
  }

  /**
   * Where there is no market, one of the valley folk comes by along the road each day with a barrow, and
   * stops before the gate for a while: it takes one thing of the dwarfs, and a different one each day.
   * Says whether that is seen to for today.
   */
  private sendPedlar(): boolean {
    if (this.traders.some((t) => t.lone)) return true;
    const side = this.day & 1;
    // Past the way in, so that neither it nor its barrow stands before the gate.
    const x = GATE_X + (side ? -PEDLAR.off : PEDLAR.off);
    const stop = this.nav.nearestStand(x, GROUND, this.world.gen.roadZ(x), 3);
    const way = stop ? this.wayIn(side, stop[0], stop[1], stop[2], true) : null;
    // (The road is built on, or dug away: nobody comes by today.)
    if (!way) return true;
    if (this.endTaken(way.from, way.path)) return false;
    const at = way.from;
    const t: Trader = {
      id: this.nextId++, tall: true, place: -1, side: 0, bumpAt: -1, bumpT: 0, bumpN: 0, barT: -1, stepT: -1000, roundT: -1000, swapId: -1, swapT: -1000, astray: false, crowded: false, pass: -1, ex: 0, ez: 0, efx: 0, efz: 0, via: null, viaOf: null, noKey: -1, noT: -1, nox: 0, noz: 0, sx: 0, sz: 0, lx: 0, lz: 0, turn: 0, pushT: 0, pushed: 0, sorryAt: -1000, thinT: -1000,
      look: this.rng.int(1 << 30), spot: -1, deal: this.day % 4, lone: true, away: 1 - side, home: -1, hp: 100, foe: -1, strikeT: 0, frayT: -1000, calmT: 0, hurtT: -1000, gob: false, loot: 0, dead: 0, state: 0, raid: false, late: false, bare: false, say: '', sayT: 0, job: 0, aim: -1, hit: 0, t: 0, b1: -1, b2: -1, b3: -1, b4: -1, b5: -1, ramp: false, purse: MERCHANT.buys, wares: MERCHANT.sells, asked: new Array(TRADES.length).fill(0), got: new Array(TRADES.length).fill(0), coming: new Array(TRADES.length).fill(0), own: dealings(), camp: -1, door: -1,
      wx: at[0] + 0.5, wy: at[1], wz: at[2] + 0.5, owx: at[0] + 0.5, owy: at[1], owz: at[2] + 0.5,
      x: at[0], y: at[1], z: at[2], fx: at[0], fy: at[1], fz: at[2], mt: 0, md: 0,
      rx: at[0] + 0.5, ry: at[1], rz: at[2] + 0.5, ox: at[0] + 0.5, oy: at[1], oz: at[2] + 0.5,
      face: side ? -Math.PI / 2 : Math.PI / 2, path: [], pi: 0,
    };
    this.traders.push(t);
    this.go(t, way.path);
    return true;
  }

  /**
   * One who was going home finds the gate shut: back to its place at the market - or to another, if that
   * has been given away - to wait there until the gate is opened. False if there is nowhere to go back to.
   */
  private turnBack(t: Trader): boolean {
    const m = this.market;
    if (!m || !m.open) return false;
    let spot = -1;
    for (let k = 0; k < MARKET.spots && spot < 0; k++) {
      const i = (t.spot + k) % MARKET.spots;
      if (!this.spotTaken(i, t)) spot = i;
    }
    if (spot < 0) return false;
    const st = this.stall(m, spot);
    this.nav.head = MARKET.head;
    const f = this.nav.pathTo(t.x, t.y, t.z, st.x, m.y, st.z, false, 60000);
    this.nav.head = 2;
    if (!f) return false;
    t.spot = spot;
    t.state = 0;
    t.late = true;
    this.go(t, f.path);
    return true;
  }

  /** Is this cell one the leaves of the gate swing in? */
  private inGate(x: number, y: number, z: number): boolean {
    return this.gateAt(x, y, z) !== null;
  }

  /**
   * Would one who stands here hold the leaves of the gate open for itself: in the gateway, or right behind
   * it where they swing? (As `tick` has it, for one standing in the middle of its cell.)
   */
  private holdsGate(x: number, y: number, z: number): boolean {
    return (z === GATE_Z - 1 || z === GATE_Z - 2) && this.gates.some((g) => g.level > 0 && Math.abs(x + 1 - (g.x - 1 + GATES[g.level].w / 2)) < 2.2 && Math.abs(y - g.y) < 2.5);
  }

  // ---- those who come by night ---------------------------------------------------------------------------

  /** Say a thing about those who rob, once a night. */
  private sayRaid(what: 'come' | 'shut' | 'in' | 'robbed' | 'opened' | 'gone' | 'struck' | 'woke' | 'forced', bit: number): void {
    if (this.raidSaid & bit) return;
    this.raidSaid |= bit;
    this.events.push({ type: 'raid', what });
  }

  /** Where one of them stands before the gate, when it has come up to it. */
  private raidPost(i: number): [number, number, number] {
    return this.postAt(i, [this.way.x + i - 1, this.way.y, GATE_Z + 2], MARKET.head);
  }

  /** Are any of them about? */
  get raiding(): boolean {
    return this.traders.some((t) => t.raid && t.den === undefined);
  }

  /** In at the open gate, and to the market. False if there is no way there by the gate. */
  private raidIn(t: Trader): boolean {
    const m = this.market;
    if (!m || !m.open || !this.wayOpen) return false;
    const st = this.stall(m, (t.spot * 2 + 1) % MARKET.spots);
    this.nav.head = MARKET.head;
    const at = this.freeNear(st.x, m.y, st.z, t, 3) ?? [st.x, m.y, st.z];
    // (The gate stands open, or they would not be here. By a way no door within is shut on, if there is
    // one: and if there is none, through those that are - they will be beaten on.)
    const rides = this.nav.rides;
    this.nav.rides = false;
    this.nav.doors = false;
    let f = this.nav.pathTo(t.x, t.y, t.z, at[0], at[1], at[2], false, 60000);
    this.nav.doors = true;
    if (!f) {
      this.nav.barred = this.ironShut();
      f = this.nav.pathTo(t.x, t.y, t.z, at[0], at[1], at[2], false, 60000);
      this.nav.barred = null;
    }
    this.nav.rides = rides;
    this.nav.head = 2;
    // By the gate, or not at all: they know of no other way in.
    if (!f || !f.path.some((k) => this.inGate(keyX(k), keyY(k), keyZ(k)))) return false;
    t.state = 7;
    // (If it leans aside to slip past another, it leans so until it is clear of that one: see `stepping`.)
    this.go(t, f.path);
    this.sayRaid('in', 2);
    return true;
  }

  /** Off again: back to its place by the fire - or, where the camp has been broken, off the land. */
  private raidOut(t: Trader): void {
    const c = this.campById(t.camp);
    t.door = -1;
    if (!c || c.state === 2 || this.time >= c.until || t.home < 0) {
      this.leave(t);
      return;
    }
    t.state = 9;
    this.fit(t);
    const f = this.nav.pathTo(t.x, t.y, t.z, keyX(t.home), keyY(t.home), keyZ(t.home), true, 60000);
    this.unfit();
    if (f) this.go(t, f.path, false);
    else this.go(t, [], false);
  }

  /** The market is robbed: whoever was trading there packs up, and nobody comes the day after. */
  private rob(): void {
    if (this.robbed) return;
    this.robbed = true;
    // (One who was still on its way turns for home. One at its table stays there while they are about: it packs up when they are gone.)
    for (const t of this.traders) {
      if (t.raid) continue;
      if (t.state === 0) this.sendHome(t);
      else if (t.state === 1) t.t = Math.min(t.t, 0);
    }
    this.structVersion++;
    this.sayRaid('robbed', 4);
  }

  /** Is a dwarf going through the shut gate this moment - in the very doorway, the leaves pushed open for it? */
  private gatePassed(): boolean {
    for (const d of this.dwarfs) {
      if (d.visitor) continue;
      if (this.inGate(d.x, d.y, d.z) || (d.md > 0 && this.inGate(d.fx, d.fy, d.fz))) return true;
    }
    return false;
  }

  /** Is there anything for it beyond the gate: a market, and a gate high enough for one as tall as it is? */
  private raidWay(t: Trader): boolean {
    const m = this.market;
    if (!m || !m.open || this.gateLevel < GATE.tall) return false;
    return t.z >= GATE_Z;
  }

  /** Before the gate, and it is shut - or there is no way on from it: it stays a while, and makes itself heard. */
  private atGate(t: Trader): void {
    t.state = 6;
    t.t = RAID.linger;
    t.job = 6;
    t.aim = -1;
    t.hit = 0.5 + (t.spot % 3) * 0.4;
    this.go(t, []);
    if (this.gateShut) this.sayRaid('shut', 1);
  }

  /** One of the valley folk, by its number. */
  private traderOf(id: number): Trader | null {
    for (const t of this.traders) if (t.id === id) return t;
    return null;
  }

  /** Are any of those who rob still under the mountain - or still to come? */
  private raidersIn(): boolean {
    return this.traders.some((r) => r.raid && r.z < GATE_Z - 1 && r.den === undefined);
  }

  /**
   * At a shut gate: up to the leaves, if there is room at them, to beat on them; and every so often one
   * of them shouts something. False where it has a way to go first.
   */
  private besiege(t: Trader, dt: number): boolean {
    if (t.pi < t.path.length) return false;
    t.face = Math.PI;
    if (t.job === 6) {
      // A place at the gate itself, if no other of them has it.
      const { x0, x1 } = this.gateSpan(), y = this.way.y;
      const x = x0 + t.spot;
      if (x <= x1) {
        // Up to the leaves - a cell out from them: before the doorway, not in it. (On a ledge that is no wider, right at them.)
        this.nav.head = MARKET.head;
        const z = this.nav.stands(x, y, GATE_Z + 1) ? GATE_Z + 1 : GATE_Z;
        this.nav.head = 2;
        if (t.x === x && t.z === z && t.y === y) t.job = 5;
        else if (!this.inWay(t, x, y, z)) {
          this.nav.head = MARKET.head;
          const f = this.nav.pathTo(t.x, t.y, t.z, x, y, z, false, 4000);
          this.nav.head = 2;
          if (f && f.path.length > 0 && f.path.length <= 6) {
            this.go(t, f.path);
            return false;
          }
        }
      }
    }
    t.hit -= dt;
    if (t.hit <= 0) {
      t.hit = RAID.bangEvery * (0.8 + this.rng.next() * 0.4);
      if (t.job === 5) {
        this.gateStruck = this.time;
        this.events.push({ type: 'blow', x: t.x, y: this.way.y + 1, z: GATE_Z - 1, what: 'gate' });
        // A gate they are strong enough for gives in the end - the plank door at the tenth blow: then it hangs open, and they are in, if there is anything in there for them.
        if (this.batter(t)) this.sayRaid('forced', 64);
      }
    }
    if (this.time - this.raidShout >= RAID.shoutEvery && t.sayT <= 0 && this.rng.next() < dt * 1.5) {
      this.raidShout = this.time;
      t.say = TAUNTS[this.rng.int(TAUNTS.length)];
      t.sayT = 2.8;
    }
    return true;
  }

  /** The nearest of the valley folk still on its feet at a table, that no other of them is going for. */
  private raidTarget(t: Trader): Trader | null {
    let best: Trader | null = null, bestD = Infinity;
    for (const v of this.traders) {
      if (v.raid || v.lone || v.state !== 1) continue;
      if (this.traders.some((r) => r !== t && r.raid && r.aim === v.id)) continue;
      const d = Math.abs(v.x - t.x) + Math.abs(v.z - t.z);
      if (d < bestD) {
        best = v;
        bestD = d;
      }
    }
    return best;
  }

  /** Where to stand to get at one who is at its table: beside it, or at the end of its table. A way there, or null. */
  private wayToStrike(t: Trader, v: Trader, m: Struct): number[] | null {
    const st = this.stall(m, v.spot);
    const px = Math.round(Math.cos(st.face)), pz = -Math.round(Math.sin(st.face));
    const dx = st.tx - st.x, dz = st.tz - st.z;
    const nav = this.nav;
    for (const [x, z] of [[st.x - px, st.z - pz], [st.tx - px, st.tz - pz], [st.x - px - dx, st.z - pz - dz]]) {
      if (t.x === x && t.z === z && t.y === m.y) return [];
      nav.head = MARKET.head;
      const ok = nav.fits(x, m.y, z) && !this.inWay(t, x, m.y, z);
      const f = ok ? nav.pathTo(t.x, t.y, t.z, x, m.y, z, false, 20000) : null;
      nav.head = 2;
      if (f) return f.path;
    }
    return null;
  }

  /** One of the valley folk is struck down where it stands at its table. */
  private strike(v: Trader): void {
    this.endTrades(v);
    v.state = 3;
    v.hit = 0;
    v.t = 0;
    v.say = '';
    v.sayT = 0;
    v.late = false;
    this.reserve(v);
    this.structVersion++;
    this.events.push({ type: 'blow', x: v.x, y: v.y + 1, z: v.z, what: 'head' });
    this.sayRaid('struck', 64);
  }

  /**
   * In the market. Each of them goes for one of the valley folk at its table, strikes it down, and
   * breaks up its stall and its barrow; then for the next. When nobody is left standing they help
   * themselves a little longer, and make off together.
   */
  private raidWork(t: Trader, m: Struct, dt: number): void {
    if (t.job === 2 || t.job === 3) {
      const v = this.traderOf(t.aim);
      if (!v || (t.job === 2 && v.state !== 1)) {
        t.job = 0;
        t.aim = -1;
        return;
      }
      const st = this.stall(m, v.spot);
      if (t.job === 2) {
        t.face = Math.atan2(v.rx - t.rx, v.rz - t.rz);
        t.hit -= dt;
        if (t.hit <= 0) {
          this.strike(v);
          t.job = 3;
          t.hit = RAID.smash;
        }
        return;
      }
      // It lays about it at the table and the barrow.
      const px = Math.round(Math.cos(st.face)), pz = -Math.round(Math.sin(st.face));
      t.face = Math.atan2(st.tx + 0.5 + px * 0.5 - t.rx, st.tz + 0.5 + pz * 0.5 - t.rz);
      const before = Math.floor(t.hit / RAID.blowEvery);
      t.hit -= dt;
      if (t.hit > 0 && Math.floor(t.hit / RAID.blowEvery) !== before) this.events.push({ type: 'blow', x: st.tx, y: m.y, z: st.tz, what: 'wood' });
      if (t.hit <= 0) {
        this.wrecks.set(v.spot, v.look);
        this.structVersion++;
        this.events.push({ type: 'blow', x: st.tx, y: m.y, z: st.tz, what: 'crash' });
        t.job = 0;
        t.aim = -1;
        // There is not much left to stay for.
        t.t = Math.min(t.t, RAID.grab);
      }
      return;
    }
    const v = this.raidTarget(t);
    if (v) {
      const way = this.wayToStrike(t, v, m);
      if (way) {
        t.aim = v.id;
        if (way.length === 0) {
          t.job = 2;
          t.hit = RAID.strike;
        } else {
          t.job = 1;
          this.go(t, way);
        }
        return;
      }
    }
    // Nobody to go for: it helps itself, until the others have done.
    t.job = 4;
    t.t -= dt;
    if (t.t > 0 || this.traders.some((r) => r.raid && r.state === 8 && r.job >= 1 && r.job <= 3)) return;
    this.rob();
    this.raidOut(t);
  }

  /** Move one of those who rob on. False when it has gone. */
  private updateRaider(t: Trader, dt: number): boolean {
    t.ox = t.rx;
    t.oy = t.ry;
    t.oz = t.rz;
    if (t.dead > 0) {
      // Struck down: it lies where it fell, and then it is gone.
      t.dead -= dt;
      return t.dead > 0;
    }
    if (t.troll ? this.trollStep(t, dt) : this.stepping(t, dt)) return true;
    t.wx = t.owx = t.rx;
    t.wy = t.owy = t.ry;
    t.wz = t.owz = t.rz;
    if (t.den !== undefined) return this.updateDenFolk(t, dt);
    if (this.fray(t, dt)) return true;
    if (t.state === 11 || t.state === 12) return this.atCamp(t, dt);
    if (t.state === 13) return this.offLand(t, dt);
    if (t.gob) return this.updateGoblin(t, dt);
    const m = this.market;
    if (t.state === 6) {
      // Before the gate, and it is shut: if it opens while they are at it, in they go - whether it is
      // the king who opens it, or a dwarf who pushes it open for a moment to go through. (They do not
      // give up: they are at it until the night is over.)
      if (this.gateShut && t.z <= GATE_Z + 3 && this.raidWay(t) && this.gatePassed()) {
        this.setGate(false, 'raiders');
        this.gateWant = -1;
        this.sayRaid('forced', 64);
      }
      if (this.wayOpen && this.raidIn(t)) return true;
      if (this.wayOpen) {
        // Open, and no way on from it to any market: it only stands and looks.
        t.face = Math.PI;
        t.job = 6;
        if (t.pi >= t.path.length) return true;
      } else if (this.besiege(t, dt)) return true;
    }
    if (t.state === 8 && t.job !== 1) {
      if (!m || !m.open) this.raidOut(t);
      else this.raidWork(t, m, dt);
      return true;
    }
    if (t.pi >= t.path.length) {
      if (t.state === 9) {
        // Back by the fire - or, where the camp has been broken, off the land. Under the mountain with no
        // way out, it waits for one.
        if (t.z >= GATE_Z && this.world.gen.outdoors(t.x, t.y, t.z)) {
          if (!this.backAtCamp(t)) this.leave(t);
          return true;
        }
        t.t -= dt;
        if (t.t <= 0) {
          t.t = 3;
          this.raidOut(t);
        }
        return true;
      }
      if (t.state === 5) {
        // Before the gate.
        if (this.raidIn(t)) return true;
        this.atGate(t);
        return true;
      }
      if (t.state === 8) {
        // Beside the one it came for: up goes the cudgel.
        t.job = 2;
        t.hit = RAID.strike;
        return true;
      }
      if (t.state === 6) return true;
      // In the market: each looks for somebody to go for.
      t.state = 8;
      t.job = 0;
      t.aim = -1;
      t.t = RAID.rob;
      return true;
    }
    const key = t.path[t.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz)) {
      // The way has changed under its feet: on to where it was going by another, or off.
      if (t.state === 7 && this.raidIn(t)) return true;
      if (t.state === 8 || t.state === 6) {
        t.job = t.state === 8 ? 0 : 6;
        t.aim = -1;
        this.go(t, []);
        return true;
      }
      if (t.state === 5) {
        this.nav.head = MARKET.head;
        const at = this.raidPost(t.spot);
        this.nav.head = MARKET.head;
        const f = this.nav.pathTo(t.x, t.y, t.z, at[0], at[1], at[2], false, 20000);
        this.nav.head = 2;
        if (f) {
          this.go(t, f.path);
          return true;
        }
      }
      t.t = 3;
      this.raidOut(t);
      return true;
    }
    if (this.shutAt(tx, ty, tz)) {
      if (t.z > tz) {
        // Shut in its face.
        this.atGate(t);
        return true;
      }
      // Shut behind it: it opens it on its way out.
      this.setGate(false, 'raiders');
      this.gateWant = -1;
      this.sayRaid('opened', 16);
    }
    // A door within that is shut in its way: it is beaten on.
    const door = this.doorAhead(t, key);
    if (door) {
      this.beatDoor(t, door, dt);
      return true;
    }
    if (t.door >= 0) {
      t.door = -1;
      if (t.job === 5 && t.state !== 6) t.job = 0;
    }
    const o = this.barred(t, tx, ty, tz);
    if (o) {
      this.bump(t, o, key);
      return true;
    }
    t.pi++;
    this.beginStep(t, tx, ty, tz, false);
    return true;
  }

  /** The way has changed under a trader's feet, or is barred: another way to its place, or home. */
  private reroute(t: Trader): void {
    const m = this.market;
    if (t.state === 0 && m) {
      const st = this.stall(m, t.spot);
      this.nav.head = MARKET.head;
      const f = this.nav.pathTo(t.x, t.y, t.z, st.x, m.y, st.z, false, 60000);
      this.nav.head = 2;
      if (f) {
        this.go(t, f.path);
        return;
      }
    }
    this.sendHome(t);
  }

  /** Move a trader on. False when it has gone. */
  private updateTrader(t: Trader, dt: number): boolean {
    if (t.sayT > 0) t.sayT -= dt;
    if (t.raid) return this.updateRaider(t, dt);
    const m = this.market;
    t.ox = t.rx;
    t.oy = t.ry;
    t.oz = t.rz;
    t.owx = t.wx;
    t.owy = t.wy;
    t.owz = t.wz;
    const moving = this.stepping(t, dt);
    if (t.bare) {
      // No barrow goes before it.
      t.wx = t.owx = t.rx;
      t.wy = t.owy = t.ry;
      t.wz = t.owz = t.rz;
    } else this.wheel(t);
    if (moving) return true;
    if (t.state === 3) {
      // Struck down: it lies where it fell until those who did it are gone from under the mountain.
      t.hit += dt;
      if (t.hit > 2 && !this.raidersIn()) {
        t.state = 4;
        t.hit = 0;
        t.t = RAID.wake + (t.spot % 3) * 0.8;
        t.say = ROBBED[this.rng.int(ROBBED.length)];
        t.sayT = 3.4;
        this.sayRaid('woke', 128);
      }
      return true;
    }
    if (t.state === 4) {
      // Come round: it says what it thinks of it, and goes home on its own two feet.
      t.hit += dt;
      t.t -= dt;
      if (!t.late && t.t <= RAID.wake * 0.5) {
        t.late = true;
        t.say = BLAME[this.rng.int(BLAME.length)];
        t.sayT = 3.6;
      }
      // (It does not set out for home while any of them is still about.)
      if (t.t <= 0 && this.foes === 0) {
        t.late = false;
        t.bare = true;
        this.sendHome(t);
        this.reserve(t);
        this.events.push({ type: 'trader', came: false });
        this.structVersion++;
      }
      return true;
    }
    if (t.state === 1) {
      t.t -= dt;
      // Its time is up - but nobody goes out by a shut gate: it stays at its table until that is opened.
      // (One who stopped on the road goes on when its time is up, or when it gets dark.)
      // (While something it was asked for is on its way to it, it waits a little longer.)
      const owed = t.own.asked.some((n) => n > 0) || t.own.due.some((n) => n > 0);
      const busy = (owed || t.asked.some((n) => n > 0)) && t.t > -90;
      // With its gold spent and its goods sold it has nothing to stay for.
      const sold = t.purse <= 0 && t.wares <= 0 && !owed && !t.asked.some((n) => n > 0);
      // And nobody takes the road while a band is about - by its fire, or out from it: it stays until they are gone.
      const clear = this.foes === 0;
      if (t.lone ? clear && ((t.t <= 0 && !busy) || this.night || sold) : (clear && ((t.t <= 0 && !busy) || sold) ? this.wayOpen : false) || !m || !m.open) {
        const way = this.wayToGo(t);
        if (!way) return true;
        this.sendHome(t, way);
        this.events.push({ type: 'trader', came: false, sold });
        this.structVersion++;
      }
      return true;
    }
    if (t.pi >= t.path.length) {
      if (t.state === 2) return false;
      if (t.lone) {
        // Before the gate: it sets its barrow down, and stays a while.
        t.state = 1;
        t.t = PEDLAR.stay;
        this.reserve(t);
        this.events.push({ type: 'trader', came: true, lone: true, deal: t.deal });
        this.structVersion++;
        return true;
      }
      if (!m) return false;
      // At its place: up goes the table.
      t.state = 1;
      // (Where there is always another on its way, they do not all go at once.)
      t.t = t.late ? 0 : MARKET.stay * (m.level >= 3 ? 1 + (this.rng.next() * 2 - 1) * HALL.spread : 1);
      t.late = false;
      t.face = this.stall(m, t.spot).face;
      this.events.push({ type: 'trader', came: true });
      this.structVersion++;
      return true;
    }
    if (t.state === 2 && !t.lone && t.z < GATE_Z - 1 && this.foes > 0) {
      // It had set out for home, and is under the mountain still, when there is word of a band: it does not
      // go out to them. Back to its table - or, if it has none any more, it stands where it is until they are gone.
      if (!t.bare && this.time - (t.goT ?? -1000) > 2) {
        t.goT = this.time;
        this.turnBack(t);
      }
      return true;
    }
    const key = t.path[t.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if (!this.canGo(t, t.x, t.y, t.z, tx, ty, tz)) {
      this.reroute(t);
      return t.path.length > 0 || t.state !== 2;
    }
    if (this.shutAt(tx, ty, tz)) {
      // The gate is shut. One who was coming turns back; one who was going goes back to its table, to wait
      // - or, if it has no table any more, stands before the gate until that is opened.
      if (t.bare) return true;
      if (t.state === 0) this.sendHome(t);
      else this.turnBack(t);
      return true;
    }
    // Somebody is there: it does not walk into them. Nor does its barrow, which goes two cells before it.
    // (Nor into where another's barrow stands, whichever of the two has laid claim to that cell: of two who
    // meet head on, each has the other's barrow before it, and goes round it.)
    let o = this.barred(t, tx, ty, tz) ?? (t.bare ? null : this.barrowAt(t, key));
    for (let a = 1; a <= 2 && !o && !t.bare; a++) {
      const k = this.wayCell(t, t.pi + a);
      if (k < 0) break;
      const on = t.pi + a < t.path.length;
      o = this.inWay(t, keyX(k), keyY(k), keyZ(k)) ?? (a === 1 && on ? this.barrowAt(t, k) : null);
      if (o && !on) {
        // Past the end of its way only its barrow goes. A dwarf steps out from under that, and is waited
        // for; nothing else is - not one who cannot move, nor a stall that stands there.
        const d = o as Dwarf;
        if (o.tall || o === this.kingM) o = null;
        else if (d.md > 0) return true;
        else if (this.movable(d) && (this.stepAside(d, false, t, true) || this.stepAside(d, true, t))) {
          d.wait = Math.max(d.wait, 1.2);
          return true;
        } else o = null;
      }
    }
    if (o) {
      this.bump(t, o, key);
      return true;
    }
    t.pi++;
    this.beginStep(t, tx, ty, tz, false);
    this.reserve(t);
    return true;
  }

  /** Another of the tall folk whose barrow is over a cell just now, if there is one. */
  private barrowAt(t: Trader, k: number): Mover | null {
    for (const o of this.traders) {
      if (o === t || o.raid || o.bare || o.state === 1 || o.state === 3 || o.state === 4 || o.b1 !== k || this.passing(o, t)) continue;
      return o;
    }
    return null;
  }

  // ---- the king among his dwarfs -------------------------------------------------------------------------

  /** A dwarf the king comes near to has a word for him. */
  private hail(): void {
    if (!this.kingIn) return;
    const k = this.king;
    for (const d of this.dwarfs) {
      if (this.time - d.hailAt < DWARF.hailEvery || d.stun > 0) continue;
      if (Math.abs(d.ry - k.y) > 2.5 || Math.hypot(d.rx - k.x, d.rz - k.z) > DWARF.hailNear) continue;
      if (this.time - this.lastHail < 2.5) return;
      this.lastHail = this.time;
      d.hailAt = this.time;
      const t = d.task;
      const lines =
        d.guard ? HAIL_GUARD
        : d.bow ? HAIL_BOW
        : d.hails === 0 && this.rng.next() < 0.5 ? HAIL_FIRST
        : this.rng.next() < 0.45 ? HAIL
        : !t ? HAIL_IDLE
        : t.kind === 'dig' ? HAIL_DIG
        : t.kind === 'haul' ? HAIL_CARRY
        : t.kind === 'build' || t.kind === 'works' || t.kind === 'timber' || t.kind === 'hall' || t.kind === 'craft' ? HAIL_BUILD
        : HAIL;
      d.say = lines[this.rng.int(lines.length)].replace('{k}', k.name).replace('{n}', d.name);
      d.sayT = 4.5;
      d.hails++;
      // It turns to him, if it has its hands free.
      if (d.md <= 0 && d.work <= 0) d.face = Math.atan2(k.x - d.rx, k.z - d.rz);
      this.events.push({ type: 'hail', id: d.id, name: d.name, text: d.say });
    }
  }

  // ---- time --------------------------------------------------------------------------------------------

  /**
   * Which kinds of thing there is still room for in the stockpiles. Stone may lie on half the places and no
   * more, or there would soon be room for nothing else; what cannot be kept is left where it was cut.
   */
  private takeStock(): void {
    this.room.fill(0);
    let bare = 0, cells = 0, hoard = false;
    for (const p of this.piles.values()) {
      if (p.closing) continue;
      if (p.gold) {
        // The treasury: coins, and nothing else - and of those, all there are.
        hoard = true;
        continue;
      }
      cells++;
      if (p.n === 0) bare++;
      else if (p.n < this.pileCap(p.kind)) this.room[p.kind] = 1;
    }
    this.bareCells = bare;
    this.bareKeep = Game.keepBare(cells);
    if (bare > 0) {
      for (let k = 1; k < R_COUNT; k++) this.room[k] = 1;
      if (bare > this.bareKeep) this.room[R_ROCK] = 1;
    }
    // (Coins go to the chest only while there is a way to it.)
    this.room[R_GOLD] = hoard && !this.chestLost ? 1 : 0;
  }

  /** What lies about that a stockpile has room for: found out anew. */
  private sweep(): void {
    this.takeStock();
    for (const [key, h] of this.heaps) {
      let on = false;
      for (let k = 0; k < R_COUNT; k++) {
        if (h[k] > 0 && this.room[k]) {
          on = true;
          break;
        }
      }
      this.litter.set(keyX(key), keyY(key), keyZ(key), on);
    }
  }

  /**
   * Is there a way on foot between one of some places and the way in? Yes (1); no (-1) - everywhere that
   * can be walked to from them has been looked at, and the way in is not among it; or not known (0): it is
   * too far to say. The places are looked from, not to: what is shut in is soon looked through, and the
   * hold at large is not.
   */
  private wayHome(from: number[]): number {
    const home = this.homeAt;
    if (home < 0) return 0;
    if (from.length === 0) return -1;
    const gx = keyX(home), gy = keyY(home), gz = keyZ(home);
    const ring = new Set(from), seen = new Set<number>();
    let unknown = false, tries = 0;
    for (const c of from) {
      // (One that was walked over from another is in the same shut place: it is not looked from again.)
      if (seen.has(c)) continue;
      if (++tries > 6) {
        unknown = true;
        break;
      }
      const f = this.nav.find(keyX(c), keyY(c), keyZ(c), (x, y, z) => {
        const k = cellKey(x, y, z);
        if (ring.has(k)) seen.add(k);
        return x === gx && y === gy && z === gz ? 1 : 0;
      }, false, REACH_NODES, gx, gy, gz);
      if (f) return 1;
      if (this.nav.lastNodes > REACH_NODES) unknown = true;
    }
    return unknown ? 0 : -1;
  }

  /** The places a dwarf could stand in beside a box of cells: all round it, a level down, on the level, and a level up. */
  private standsBeside(x0: number, z0: number, x1: number, z1: number, y: number): number[] {
    const out: number[] = [];
    for (let z = z0 - 1; z <= z1 + 1; z++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x >= x0 && x <= x1 && z >= z0 && z <= z1) continue;
        for (const dy of [0, -1, 1]) if (this.nav.stands(x, y + dy, z)) out.push(cellKey(x, y + dy, z));
      }
    }
    return out;
  }

  /**
   * One of the works a second is looked at, and the treasury chest in its turn: is there a way to it on
   * foot from the way in? Where there is none it is marked, and said - a stockpile nobody can get to
   * holds nothing, however empty it stands.
   */
  private seeWays(): void {
    const at = this.nav.nearestStand(this.way.x, this.way.y, GATE_Z - 2, 4);
    this.homeAt = at ? cellKey(at[0], at[1], at[2]) : -1;
    if (this.homeAt < 0) return;
    const list: Struct[] = [];
    for (const s of this.structs.values()) if (s.built && !s.remove && s.kind !== 'market' && !isDoor(s.kind)) list.push(s);
    const chest = this.chest;
    const n = list.length + (chest ? 1 : 0);
    // (The marks are made up anew each time: what was taken down has none.)
    const marks: { id: number; x: number; y: number; z: number }[] = [];
    for (const s of list) if (s.lost) marks.push({ id: s.id, x: s.x + s.sx / 2, y: s.y + Math.min(s.h, 3) + 0.4, z: s.z + s.sz / 2 });
    if (chest && this.chestLost) marks.push({ id: -1, x: (chest.x + chest.x2) / 2 + 0.5, y: chest.y + 1.6, z: (chest.z + chest.z2) / 2 + 0.5 });
    this.lostMarks = marks;
    if (n === 0) {
      this.chestLost = false;
      return;
    }
    const i = this.reachTurn++ % n;
    const say = (name: string, x: number, y: number, z: number): void => {
      if (this.time - this.lostSaid < 60) return;
      this.lostSaid = this.time;
      this.events.push({ type: 'lost', name, x, y, z });
    };
    if (i < list.length) {
      const s = list[i];
      const way = this.wayHome(this.standsBeside(s.x, s.z, s.x + s.sx - 1, s.z + s.sz - 1, s.y));
      if (way === 0) return;
      const lost = way < 0;
      if (lost !== s.lost) {
        s.lost = lost;
        this.structVersion++;
        this.storeVersion++;
        this.workVersion++;
        if (lost) say(STRUCTS[s.kind].name, s.x, s.y, s.z);
      }
    } else if (chest) {
      const way = this.wayHome(this.standsBeside(Math.min(chest.x, chest.x2), Math.min(chest.z, chest.z2), Math.max(chest.x, chest.x2), Math.max(chest.z, chest.z2), chest.y));
      if (way === 0) return;
      const lost = way < 0;
      if (lost !== this.chestLost) {
        this.chestLost = lost;
        this.storeVersion++;
        this.workVersion++;
        if (lost) say('Treasury chest', chest.x, chest.y, chest.z);
      }
    }
  }

  /** Once a second: the furnaces, the benches, the lights, the market. */
  private services(): void {
    this.seeWays();
    this.tendWays();
    this.sweep();
    if (this.seamMarks.size > 0 || this.seamDrop.length > 0) this.sweepSeams();
    // Whoever of the band has been hurt mends, when there is nobody about to fight.
    if (this.foes === 0) {
      for (const d of this.dwarfs) if (d.hp < WAR.hp && d.stun <= 0) d.hp = Math.min(WAR.hp, d.hp + WAR.mend);
      if (this.kingDown <= 0 && this.kingHp < WAR.hp) this.kingHp = Math.min(WAR.hp, this.kingHp + WAR.mend);
    }
    this.tendHoards();
    this.chat();
    this.countTrades();
    // The small folk of the woods, of whom word came: now they are here, whatever has been shut against them since.
    this.tendCamps();
    this.tendDens();
    this.mendDoors();
    this.tendGuards();
    if (this.gobDue >= 0 && this.time >= this.gobDue) {
      this.gobDue = -1;
      const c = this.campOf(true);
      if (c && c.state === 0) {
        this.gobAt = this.time + GOBLIN.every;
        this.gobStole = 0;
        this.gobSaid = 0;
        this.setOut(c);
      }
    }
    // What is planned that wants something made; and coal for the lights: two fills for every one there
    // is, and one for every one that is planned.
    this.planned.fill(0);
    let kept = this.lights.size * 2;
    // And what of the plans could be done now, and what they wait for that the stores have none of.
    let doable = 0, lack = 0;
    for (const [key, plan] of this.builds) {
      if (plan.piece === 'torch') {
        this.planned[R_TORCH]++;
        kept++;
      } else if (plan.piece === 'lantern') {
        this.planned[R_LANTERN]++;
        kept++;
      } else if (plan.piece === 'ladder') this.planned[R_LADDER]++;
      if (!this.canPlace(plan, keyX(key), keyY(key), keyZ(key))) continue;
      let paid = true;
      for (const [kind, n] of pieceCost(plan.piece, plan.id)) {
        if (this.total[kind] >= n) continue;
        paid = false;
        lack |= 1 << kind;
      }
      if (paid) doable++;
    }
    for (const t of this.structs.values()) {
      if (t.built || t.kind === 'market') continue;
      let paid = true;
      for (const [kind, n] of STRUCTS[t.kind].cost) {
        if (this.total[kind] >= n - t.got[kind]) continue;
        paid = false;
        lack |= 1 << kind;
      }
      if (paid) doable++;
    }
    // The gate that is being built is brought a pack at a time: it waits for whatever the stores cannot cover the rest of.
    if (this.gatePlan) {
      for (const [kind, n] of GATES[this.gatePlan.level].cost) if (n - this.gatePlan.got[kind] > this.total[kind]) lack |= 1 << kind;
    }
    if (this.hallPlan) {
      for (const [kind, n] of HALLS[this.hallPlan.level].cost) if (n - this.hallPlan.got[kind] > this.total[kind]) lack |= 1 << kind;
    }
    // What is made at a workbench is not wanting while it can be made: then it is what it is made of that may be.
    if (lack && this.hasBench) {
      for (const r of RECIPES) {
        if (!(lack & (1 << r.out))) continue;
        lack &= ~(1 << r.out);
        for (const [kind, n] of r.cost) if (this.total[kind] < n) lack |= 1 << kind;
      }
    }
    this.doable = doable;
    this.lacking = lack;
    this.keptCoal = Math.min(30, kept);
    let wanted = false, short = false;
    for (let i = 0; i < RECIPES.length; i++) {
      if (this.craftWant(i) <= 0 || RECIPES[i].at === 'smithy') continue;
      wanted = true;
      if (this.planned[RECIPES[i].out] > 0 || RECIPES[i].out === R_LADDER) short = true;
    }
    // Who keeps which furnace, and the armourer's bench: before the fires are looked at, for none burns untended.
    this.tendPosts();
    // Arms are asked for, and there is no rack with room for them: the armourer waits. Said once.
    if (!this.saidRack && this.has('smithy') && this.smithWaits()) {
      this.saidRack = true;
      this.events.push({ type: 'hint', what: 'rack' });
    }
    let bench = false;
    this.coinCalls = 0;
    this.benchCalls = 0;
    for (const s of this.structs.values()) {
      if (!s.built || s.kind === 'market') continue;
      const def = SMELT[s.kind];
      if (def) {
        if (this.burning(s, def)) {
          // The fire is fed as it wants it: a coal pays for so many. (With more than one burning, there is to be enough for all of them.)
          const side = Math.min(def.batch ?? 1, s.held, def.plate - s.made);
          while (def.perCoal > 0 && s.coal > 0 && s.heat < side) {
            s.coal--;
            s.heat += def.perCoal;
          }
          s.t += 1;
          let made = 0;
          // Where many come of one - coins of a nugget - they come one at a time, as it is worked through.
          if (def.gives > 1 && s.t % (def.time / def.gives) === 0) {
            made = 1;
            this.events.push({ type: 'coin', x: s.x + (s.sx >> 1), y: s.y, z: s.z + (s.sz >> 1) });
          }
          if (s.t >= def.time) {
            s.t = 0;
            const n = def.perCoal > 0 ? Math.min(side, s.heat) : 1;
            s.held -= n;
            if (def.perCoal > 0) s.heat -= n;
            if (def.gives === 1) made = n;
            this.events.push({ type: 'smelt', kind: s.kind });
          }
          if (made > 0) {
            const was = s.made;
            s.made += made;
            // Full, and nowhere to take it: the king is told what is wanting.
            if (def.out === R_GOLD && s.made >= def.plate && this.hoards.length === 0) this.events.push({ type: 'hint', what: 'nochest' });
            this.total[def.out] += made;
            if (was === 0) {
              this.eachBase(s, (x, z) => this.stores.set(x, s.y, z, true));
              this.storeVersion++;
            }
            // Something is made: whoever wants it may come for it. (The mint's coins, a coin a second, nobody waits for.)
            if (def.gives === 1) {
              this.storeVersion++;
              this.structVersion++;
            }
          }
        }
        this.setLit(s, this.burning(s, def));
        if (this.coinWaits(s)) this.coinCalls++;
        this.siteCells(s, s.remove);
      } else if (s.kind === 'brazier') {
        // A bowl of fire burns its coal down, a piece at a time; with none left it goes out, until it is fed.
        if (s.lit) {
          s.t -= 1;
          if (s.t <= 0) {
            if (s.coal > 0) {
              s.coal--;
              s.t = LIGHT_CFG.bowlBurn;
            } else {
              this.setLit(s, false);
              this.events.push({ type: 'out', x: s.x, y: s.y, z: s.z });
            }
          }
        }
        this.siteCells(s, s.remove || this.bowlWants(s));
      } else if (s.kind === 'meet') {
        // An empty cask is brought a keg, when there is one.
        this.siteCells(s, s.remove || (this.caskWants(s) && this.total[R_MEAD] > 0));
      } else if (s.kind === 'bench') {
        bench = true;
        if (wanted && !s.remove && !this.claims.has(s.key)) this.benchCalls++;
        this.siteCells(s, s.remove || wanted);
      } else if (s.kind === 'smithy') {
        // (The armourer is sent to it: it calls for nobody.)
        this.siteCells(s, s.remove);
      } else if (isRack(s.kind)) {
        // The racks are seen to together, below.
      } else if (s.remove) {
        this.siteCells(s, true);
      }
    }
    this.tendRacks();
    this.mendGate(1); // (Once a second.)
    // Something is wanted that only a bench makes, and there is none - or no wood for ladders.
    if (short && this.time - this.lastHint > 120) {
      // Wood that is spoken for is wood on its way to the bench: only none at all is worth saying.
      const wood = this.total[R_WOOD] >= 2 || this.dwarfs.some((d) => d.pack[R_WOOD] >= 2);
      const what = !bench ? 'bench' : this.time - this.ladderWant < 3 && !wood && (this.total[R_LADDER] <= 0 || this.time - this.ladderMoreAt < 60) ? 'wood' : '';
      if (what) {
        this.lastHint = this.time;
        this.events.push({ type: 'hint', what });
      }
    }
    for (const [key, l] of this.lights) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      if (l.lit) {
        l.burn -= 1;
        if (l.burn <= 0) {
          if (l.fuel > 0) {
            l.fuel--;
            l.burn = l.kind === TORCH ? LIGHT_CFG.torchBurn : LIGHT_CFG.lanternBurn;
          } else {
            l.lit = false;
            const here = this.world.get(x, y, z);
            this.world.set(x, y, z, (l.kind === TORCH ? TORCH_OUT : LANTERN_OUT) | (here & DUG));
            this.events.push({ type: 'out', x, y, z });
          }
        }
      }
      if (this.lightWants(l) && !this.builds.has(key)) this.sites.set(x, y, z, true);
    }
    // The market is open while its wall stands, and then somebody comes up the road every so often.
    const m = this.market;
    if (m) {
      let open = true;
      for (const key of m.walls) {
        if (this.world.get(keyX(key), keyY(key), keyZ(key)) !== BLOCK) {
          open = false;
          break;
        }
      }
      if (open !== m.open) {
        m.open = open;
        if (open) {
          m.built = true;
          this.nextTrader = this.time + 4;
        }
        this.events.push({ type: 'market', open });
        this.structVersion++;
        this.lightMarket(open);
      }
      if (this.hallLoose) this.fitHall();
      // (A stand of a hall of stone is not broken up: when those who cleared it have gone, and whoever kept it, it is free again.)
      if (m.level >= 3 && this.wrecks.size > 0 && this.foes === 0) {
        for (const i of [...this.wrecks.keys()]) {
          if (this.traders.some((t) => !t.raid && !t.lone && t.spot === i && t.state !== 2)) continue;
          this.wrecks.delete(i);
          this.structVersion++;
        }
      }
      // They come by day, and not on the day after the market was robbed. But to a hall of stone somebody is
      // always on the way, day and night, for as long as there is a stand free - unless a band is about.
      const always = m.level >= 3;
      if (open && this.time >= this.nextTrader && (always ? this.foes === 0 : !this.night && !this.robbed)) {
        this.nextTrader = this.time + (always ? HALL.every : MARKET.every);
        this.sendTrader(m);
      }
    }
    // Where there is no market yet - or none that the tall folk can get to - one comes by along the road
    // each day, and stops before the gate.
    if (!(m && m.open && this.gateLevel >= GATE.tall) && this.hour >= PEDLAR.at && this.hour < DAY.light - 0.3 && this.pedlarDay !== this.day && this.sendPedlar()) this.pedlarDay = this.day;
    this.seeToGate();
    this.tidyRungs();
    // And by night, with a market to rob, those who would rob it.
    if (this.raidAt >= 0 && this.time >= this.raidAt && this.night) {
      this.raidAt = -1;
      const mk = this.market, c = this.campOf(false);
      if (c && c.state === 0) {
        // (The market is gone, or shut up: there is nothing for them. They sit the night out by their fire.)
        if (mk && mk.open) this.setOut(c);
      }
    }
  }

  /** Move everything on by one step of time. */
  tick(dt: number): void {
    this.time += dt;
    this.searchNodes = 0;
    const was = this.hour;
    this.hour += dt / DAY.len;
    if (this.hour >= 1) {
      this.hour -= 1;
      this.days++;
      this.dawn();
    } else if (was < DAY.light && this.hour >= DAY.light) this.dusk();
    this.census();
    // Hollows that have been broken into open out, a few thousand cells a step.
    if (this.revealHead < this.revealQ.length) {
      let n = 0;
      while (this.revealHead < this.revealQ.length && n < 1800) {
        const k = this.revealQ[this.revealHead++];
        const x = keyX(k), y = keyY(k), z = keyZ(k);
        if ((this.world.real(x, y, z) & 0x7f) === CAVERN) {
          this.world.set(x, y, z, AIR);
          n++;
        }
      }
      if (this.revealHead >= this.revealQ.length) {
        this.revealQ.length = 0;
        this.revealHead = 0;
      }
    }
    this.support.tick(this.time, dt);
    this.tendFallen(dt);
    if (this.kingDigAt >= 0) this.kingDigs(dt);
    if (this.kingCup > 0) this.kingCups(dt);
    this.foes = 0;
    for (const t of this.traders) if (t.raid && t.dead <= 0 && t.state !== 14) this.foes++;
    this.kingWalk(dt);
    // The gate swings: open when it is not shut, and for any dwarf of the hold who comes up to it on its
    // way somewhere - or stands in the very doorway. One who only stands about near it does not hold it open.
    for (const g of this.gates) {
      let want = g.shut ? 0 : 1;
      if (!want) {
        const gx = g.x - 1 + GATES[g.level].w / 2;
        for (const d of this.dwarfs) {
          if (Math.abs(d.rx + 0.5 - gx) < 2.2 && d.rz > GATE_Z - 3.4 && d.rz < GATE_Z + 2.6 && Math.abs(d.ry - g.y) < 2.5 && (d.md > 0 || d.pi < d.path.length || Math.abs(d.rz - (GATE_Z - 1)) < 0.8)) {
            want = 1;
            break;
          }
        }
      }
      if (g.swing !== want) g.swing = want > g.swing ? Math.min(1, g.swing + dt * 1.5) : Math.max(0, g.swing - dt * 1.1);
    }
    this.swingDoors(dt);
    this.second += dt;
    if (this.second >= 1) {
      this.second -= 1;
      this.services();
    }
    // Whoever was first last time is last this time, so that none goes short of its turn to look for work.
    const n = this.dwarfs.length;
    this.turn++;
    for (let i = 0; i < n; i++) this.updateDwarf(this.dwarfs[(i + this.turn) % n], dt);
    // (Those of the valley, and those who rob, work no lift: their ways are found without one.)
    this.nav.rides = false;
    for (let i = this.traders.length - 1; i >= 0; i--) {
      const t = this.traders[i];
      if (this.updateTrader(t, dt)) continue;
      this.gone(t);
      this.traders.splice(i, 1);
    }
    this.nav.rides = true;
    this.tickCages(dt);
    this.half += dt;
    if (this.half >= 0.5) {
      this.half -= 0.5;
      this.hail();
    }
    // Left standing where the one who plays left him, the king leans out of the way of whoever has to slip past.
    let leanX = 0, leanZ = 0;
    if (!this.kingIn) this.shoveKing();
    if (!this.kingIn) {
      const by = this.dwarfs.find((d) => d.pass === KING_ID) ?? this.traders.find((t) => t.pass === KING_ID);
      if (by) {
        const l = Math.hypot(by.sx, by.sz) || 1;
        leanX = (-by.sx / l) * DWARF.kingLean;
        leanZ = (-by.sz / l) * DWARF.kingLean;
      } else {
        // (Shoved off the middle of his cell by those who rob, he may stand nearer the corner somebody
        // walks round than they keep from each other: he leans from that line too, by as much as it wants.)
        const k = this.king;
        let most = 0;
        const look = (m: Mover): void => {
          if (m.md <= 0 || Math.abs(m.ry - k.y) > 1.5) return;
          const px = m.fx + 0.5 + m.efx, pz = m.fz + 0.5 + m.efz;
          const vx = m.x + 0.5 + m.ex - px, vz = m.z + 0.5 + m.ez - pz, vv = vx * vx + vz * vz;
          const f = vv > 0 ? Math.max(0, Math.min(1, ((k.x - px) * vx + (k.z - pz) * vz) / vv)) : 0;
          const ox = k.x - px - vx * f, oz = k.z - pz - vz * f, d = Math.hypot(ox, oz);
          const short = Math.min(DWARF.kingLean, STRAIGHT.apart + 0.1 - d);
          if (short <= most || d < 0.05) return;
          most = short;
          leanX = (ox / d) * short;
          leanZ = (oz / d) * short;
        };
        for (const d of this.dwarfs) look(d);
        for (const t of this.traders) if (!t.raid) look(t);
      }
    }
    const lean = Math.min(1, dt * 8);
    this.kingLx += (leanX - this.kingLx) * lean;
    this.kingLz += (leanZ - this.kingLz) * lean;
    // Someone new at the gate, every so often.
    this.tendJoins(dt);
  }

  /** Plans that could be carried out now: there is a place for them and the stores can pay for them. */
  private doable = 0;
  /** What the plans wait for that the stores are out of: a bit for every kind of thing. */
  lacking = 0;

  /**
   * Something new has been asked for: the dwarfs look again, and nobody has yet failed to find a way to it.
   */
  private ordered(): void {
    this.workVersion++;
    for (const d of this.dwarfs) d.fails = d.lost = 0;
  }

  /** How many dwarfs stand about with a full pack and nowhere to empty it. */
  get stuck(): number {
    let n = 0;
    for (const d of this.dwarfs) if (!d.task && d.load >= DWARF.pack) n++;
    return n;
  }

  /**
   * How many dwarfs have looked for a way to what is marked or planned, more than once, and found none.
   * What cannot be done whoever stands there - a torch with no wall left to hang on, a wall with no stone
   * to build it of - baffles nobody.
   */
  get baffled(): number {
    if (this.world.dig.total === 0 && this.doable === 0) return 0;
    let n = 0;
    for (const d of this.dwarfs) if (!d.task && d.lost >= 3) n++;
    return n;
  }

  /** Places in the stockpiles, and how many of them hold something. */
  get pileUse(): [number, number] {
    let used = 0;
    for (const p of this.piles.values()) if (p.n > 0) used++;
    return [used, this.piles.size];
  }

  /** Seconds the one at the gate will still wait. */
  get knockTime(): number {
    return this.knocking ? this.knockLeft : 0;
  }

  /** What a dwarf is about, in a few words. */
  describe(d: Dwarf): string {
    if (d.stun > 0) return 'Dazed';
    const t = d.task;
    if (!t) return 'Idle';
    switch (t.kind) {
      case 'dig':
        return t.lift ? (d.up ? 'Digging from shoulders' : 'Waiting for a lift') : d.act === A_DIG ? 'Digging' : 'Going to dig';
      case 'build':
      case 'works':
        return t.stage === 0 ? 'Fetching materials' : 'Building';
      case 'timber':
        return t.stage === 0 ? 'Fetching timber for the gate' : 'Building the gate';
      case 'hall':
        return t.stage === 0 ? 'Fetching for the market hall' : 'Building the market hall';
      case 'manage':
        return t.stage === 1 || t.stage === 2 ? 'Talking to a merchant' : t.stage >= 4 && t.stage < 8 ? 'Fetching what it has bought' : t.stage === 8 ? 'At its desk in the market' : 'Going to its desk in the market';
      case 'raze':
        return 'Taking down';
      case 'feed': {
        const s = this.structAt.get(t.cell);
        return s && s.kind === 'mint' ? 'Bringing nuggets to the mint' : s && isRack(s.kind) ? 'Carrying arms to a rack' : t.stage === 0 ? 'Fetching for the furnace' : 'Feeding the furnace';
      }
      case 'coins':
        return 'Fetching coin from the mint';
      case 'tend':
        return this.structAt.get(t.cell)?.kind === 'mint' ? 'Striking coin at the mint' : 'Tending the furnace';
      case 'arm':
        return d.armed ? 'Laying its arms by' : 'Taking up arms';
      case 'fuel':
        return 'Filling a light';
      case 'craft':
        return t.stage === 0 ? 'Fetching materials' : `${d.post >= 0 ? 'Forging' : 'Making'} ${RES_NAME[RECIPES[t.recipe ?? 0].out].toLowerCase()}`;
      case 'haul':
        return this.piles.size > 0 ? 'Carrying to the stockpile' : 'Setting its load down';
      case 'gather':
        return 'Gathering what lies about';
      case 'fell':
        return d.act === A_FELL ? 'Felling a tree' : 'Going to fell a tree';
      case 'ladders':
        return 'Fetching ladders';
      case 'lift':
        return t.stage === 0 ? 'Going to lift' : 'Lifting';
      case 'gate':
        return t.stage === 1 ? 'Running to shut the gate' : 'Going to open the gate';
      case 'trade': {
        const deal = TRADES[t.recipe ?? 0];
        if (d.pack[deal.get] > 0) return deal.get === R_GOLD ? 'Carrying coin to the treasury' : `Carrying ${RES_NAME[deal.get].toLowerCase()} home from the merchant`;
        return t.stage === 0 ? `Fetching ${RES_NAME[deal.give].toLowerCase()} for the merchant` : `Carrying ${RES_NAME[deal.give].toLowerCase()} to the merchant`;
      }
      case 'drink':
        return d.act === A_DRINK ? 'Drinking a cup of mead' : 'Going for a cup of mead';
      case 'guard':
        if (t.stage === 9) return 'Standing down';
        if (!d.guard && !d.bow) return this.structs.get(t.who ?? -1)?.kind === 'xbow' ? 'Going to its crossbow stand' : 'Going to stand guard';
        if (d.bow) return d.act === A_SHOOT && d.mark >= 0 ? 'Shooting' : d.act === A_SIT ? 'Keeping watch, its crossbow across its knees' : t.stage === 2 ? (d.perch >= 0 ? 'Watching from the wall' : 'Watching, its crossbow spanned') : 'Keeping watch';
        return d.act === A_HEW ? 'Fighting with its halberd' : t.stage === 2 ? 'Holding the gate' : 'Standing guard';
      default:
        return 'At the gate';
    }
  }

  /** Throw away every claim and promise: used after a game is read back. */
  resetClaims(): void {
    this.claims.clear();
    this.spots.clear();
    this.occ.clear();
    for (const d of this.dwarfs) {
      d.place = -1;
      d.bumpAt = -1;
    }
    this.calls.clear();
    this.reserved.fill(0);
  }

  /** For reading a game back: put a dwarf in. */
  restoreDwarf(name: string, look: number, x: number, y: number, z: number, pack: number[]): Dwarf {
    const d = this.makeDwarf(x, y, z);
    d.name = name;
    d.look = look;
    for (let k = 0; k < R_COUNT; k++) d.pack[k] = pack[k] ?? 0;
    this.weigh(d);
    this.dwarfs.push(d);
    return d;
  }

  /** For reading a game back: what lies on a place in a stockpile. The stockpile itself is put back first. */
  restorePile(key: number, kind: number, n: number, closing: boolean): void {
    if (kind === R_GOLD) {
      // Coins in a stockpile, from before there were hoards: the place is bare, and they lie beside it.
      this.piles.set(key, { kind: -1, n: 0, closing });
      this.stores.set(keyX(key), keyY(key), keyZ(key), true);
      this.layDown(keyX(key), keyY(key), keyZ(key), R_GOLD, n);
      this.coinsMoved += n;
      return;
    }
    this.piles.set(key, { kind, n, closing });
    this.stores.set(keyX(key), keyY(key), keyZ(key), true);
    if (n > 0) this.total[kind] += n;
    this.storeVersion++;
  }

  /** For reading a game back: a tree that is to be felled, and how far that has got. */
  restoreFell(key: number, done: number): void {
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    if (!this.treeAt(x, y, z)) return;
    this.fells.set(key, Math.max(0, Math.min(TREE_CFG.time - FELL_STROKE, done)));
    this.sites.set(x, y, z, true);
  }

  /** For reading a game back: what lies about on the floor in a cell. */
  restoreHeap(key: number, n: number[]): void {
    const h: number[] = new Array(R_COUNT).fill(0);
    let any = false;
    for (let k = 0; k < R_COUNT; k++) {
      h[k] = Math.max(0, n[k] ?? 0);
      this.total[k] += h[k];
      if (h[k] > 0) any = true;
    }
    if (!any) return;
    this.heaps.set(key, h);
    this.stores.set(keyX(key), keyY(key), keyZ(key), true);
    this.storeVersion++;
  }

  /** For reading a game back: a light and its fuel. */
  restoreLight(key: number, l: Light): void {
    this.lights.set(key, l);
  }

  /**
   * For reading a game back: something big, planned or standing. Its cells are in the world already.
   * `held` is what it holds of what goes in it, `made` what lies on its plate.
   */
  restoreStruct(kind: StructKind, x: number, y: number, z: number, dir: number, built: boolean, remove: boolean, held: number, coal: number, made: number, t: number, on: boolean, heat = 0, got: number[] | null = null): Struct {
    const s = this.newStruct(kind, x, y, z, dir);
    s.built = built;
    s.remove = remove;
    s.held = held;
    s.coal = coal;
    s.made = made;
    s.t = t;
    s.heat = heat;
    s.on = on;
    if (isDoor(kind)) s.swing = on ? 0 : 1;
    // (A guard stand has its arms on it until a dwarf is posted at it again.)
    if (isPost(kind) && built) s.arms[0] = 1;
    if (got && !built) for (let k = 0; k < R_COUNT; k++) s.got[k] = Math.max(0, got[k] ?? 0);
    if (kind === 'market') {
      this.planWalls(s);
    } else if (!built) {
      this.siteCells(s, true);
    } else if (kind === 'hoist') {
      // (One that was to come down has no cage: it is hung again if that is called off.)
      this.hoists.push(s);
      if (!remove) {
        this.hangCage(s);
        // (The king, if he was on its deck between two levels, is on it where it stands now.)
        const k = this.king, deck = s.cage!.deck;
        if (k.x >= s.x && k.x < s.x + 2 && k.z >= s.z && k.z < s.z + 2 && Math.abs(k.y - deck) < 1.01 && deck > s.y - s.cage!.depth) k.y = deck;
      }
    } else if (kind === 'yard') {
      this.eachBase(s, (px, pz) => {
        this.piles.set(cellKey(px, y, pz), { kind: -1, n: 0, closing: remove });
        this.stores.set(px, y, pz, true);
        if (!remove) this.yardCells.set(px, y, pz, true);
      });
    } else if (kind === 'brazier') {
      s.lit = (this.world.get(x, y + 1, z) & 0x7f) === WORKS_FIRE;
    } else if (SMELT[kind]) {
      const def = SMELT[kind]!;
      this.total[def.out] += made;
      if (made > 0) this.eachBase(s, (px, pz) => this.stores.set(px, y, pz, true));
      if (def.perCoal > 0) {
        const [gx, gy, gz] = this.glowCells(s)[0];
        s.lit = (this.world.get(gx, gy, gz) & 0x7f) === WORKS_LIT;
      } else s.lit = this.burning(s, def);
    }
    this.structVersion++;
    return s;
  }

  /** For reading a game back: the plans, as they were. */
  restorePlan(key: number, piece: PieceId, id: number): void {
    this.builds.set(key, { piece, id });
    this.sites.set(keyX(key), keyY(key), keyZ(key), true);
    this.planVersion++;
  }
}
