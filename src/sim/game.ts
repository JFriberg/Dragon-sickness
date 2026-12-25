// The game itself: the mountain, the dwarfs, what they have been told to do, and what they have laid by.
// Nothing in here knows about the screen; it can be run headless (scripts/simtest.ts).
import {
  AIR, BLOCK, BUSH, CAVERN, CLIMB, DIGGABLE, DUG, FIRE, GATEWORK, GATE_SHUT, HARD, LADDER, LANTERN, LANTERN_OUT, NATURAL, OPAQUE, PASS, PILLAR,
  PILLAR_BIG, RES_NAME, RUBBLE, RUNE, R_COAL, R_COUNT, R_IRON, R_LADDER, R_LANTERN, R_ORE, R_STONE, R_TORCH, R_WOOD, SOLID, STAIRS, STAIR_DX,
  STAIR_DZ, TORCH, TORCH_OUT, TREE, WORKS, WORKS_LIT, YIELD, isBigPillar, isDug, isVoid,
} from './blocks';
import {
  CAMP_X, CAMP_Z, DWARF, FURNACE_CFG, GATE_X, GATE_Z, GROUND, LIGHT_CFG, MARKET, MARK_MAX, PIECES, PILE, RECIPES, START_STORES, STRUCTS, TRADES,
  WX, WY, WZ, cellKey, keyX, keyY, keyZ, type PieceId, type StructKind,
} from './config';
import { Nav, type Found, type GoalFn } from './nav';
import { RNG } from './rng';
import { Support } from './support';
import { MarkSet, World } from './world';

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

export type TaskKind = 'dig' | 'build' | 'works' | 'raze' | 'feed' | 'fuel' | 'craft' | 'haul' | 'ladders' | 'lift' | 'visit' | 'leave';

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
}

/** Whatever walks: where it is, and the step it is taking. */
export interface Mover {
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
  /** The place it has taken to work from. */
  spot: number;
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
  /** How the stores stood, and when, as it last found nowhere to empty its pack. */
  haulSeen: number;
  haulAt: number;
}

/** One of the folk from the valley, come to trade: twice a dwarf's height, with a barrow. */
export interface Trader extends Mover {
  id: number;
  look: number;
  /** Which of the market's places it has. */
  spot: number;
  /** 0 on the way, 1 at its table, 2 going home. */
  state: number;
  /** Seconds it still stays. */
  t: number;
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
  // A furnace: what is in it, bars on its plate, how far the bar in hand has got, and whether it is lit.
  ore: number;
  coal: number;
  iron: number;
  t: number;
  on: boolean;
  /** Burning now. */
  lit: boolean;
  /** A market: the cells of its wall, and whether the wall stands. A bench: when it was last worked at. */
  walls: number[];
  open: boolean;
  used: number;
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
  /** No more is put here; it goes when it is empty. */
  closing: boolean;
}

export type GameEvent =
  | { type: 'dig'; x: number; y: number; z: number; id: number }
  | { type: 'built'; x: number; y: number; z: number; piece: PieceId }
  | { type: 'works'; x: number; y: number; z: number; kind: StructKind }
  | { type: 'razed'; kind: StructKind }
  | { type: 'fall'; x: number; y: number; z: number; first: boolean }
  | { type: 'land'; x: number; y: number; z: number }
  | { type: 'cavern'; x: number; y: number; z: number }
  | { type: 'knock' }
  | { type: 'join'; name: string }
  | { type: 'left'; name: string }
  | { type: 'unlock' }
  | { type: 'gate'; shut: boolean }
  | { type: 'smelt' }
  | { type: 'furnace'; on: boolean; x: number; y: number; z: number }
  | { type: 'craft'; out: number }
  | { type: 'market'; open: boolean }
  | { type: 'trader'; came: boolean }
  | { type: 'trade'; give: number; n: number; get: number; m: number }
  | { type: 'hail'; id: number; name: string; text: string }
  | { type: 'hint'; what: 'bench' | 'wood' | 'road' }
  | { type: 'out'; x: number; y: number; z: number }
  | { type: 'full' }
  | { type: 'depth'; depth: number };

const NAMES = [
  'Borrik', 'Dagna', 'Hroth', 'Kelda', 'Ulfa', 'Torvald', 'Brynja', 'Eikin', 'Grettir', 'Halla', 'Ingmar', 'Jorunn', 'Ketil', 'Lofn', 'Mundi',
  'Nanna', 'Orm', 'Ragna', 'Skadi', 'Tova', 'Ulrik', 'Vigdis', 'Yngvar', 'Asta', 'Bodil', 'Dyri', 'Embla', 'Gudrun', 'Hakon', 'Idunn', 'Sindri',
  'Thrand', 'Runa', 'Svala', 'Geir', 'Alfhild', 'Brand', 'Eydis', 'Frodi', 'Gisla',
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
/** Places a search may look at in one step of time, over all dwarfs. */
const SEARCH_BUDGET = 9000;
/** Marked rock this far above a cell keeps it from being dug: it may be wanted to stand on. */
const HOLD_HIGH = 32;
/** How often a cell is left alone for the sake of rock that would fall, before it is dug all the same. */
const PATIENCE = 5;
const NB = [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1];

const near = (key: number, d: { x: number; y: number; z: number }): number => Math.abs(keyX(key) - d.x) + Math.abs(keyZ(key) - d.z) + Math.abs(keyY(key) - d.y) * 1.5;
const isLight = (b: number): boolean => b === TORCH || b === LANTERN || b === TORCH_OUT || b === LANTERN_OUT;
/** Nothing stands in it that would be in the way of what is built or laid there: open air, or low growth. */
const isBare = (id: number): boolean => (id & 0x7f) === AIR || (id & 0x7f) === BUSH;
const isWorks = (id: number): boolean => id < 16 || id >= 128 ? (id & 0x7f) === WORKS || (id & 0x7f) === WORKS_LIT : false;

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
export const DOOR_X = GATE_X + 0.5;
export const DOOR_Z = GATE_Z - 0.45;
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

/** The places for a trader's table within the market wall: across, in from the front, and the way the table lies from the trader. */
const STALLS: readonly (readonly [number, number, number, number])[] = [
  [3, 6, 1, 0], [3, 13, 1, 0], [7, 16, 0, -1], [12, 16, 0, -1], [16, 13, -1, 0], [16, 6, -1, 0],
];

/** One who waits to be lifted: where, since when, and who has said it will come. */
interface Call {
  x: number;
  y: number;
  z: number;
  at: number;
  helper: number;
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
  visitor: Dwarf | null = null;
  /** True while the visitor stands at the gate waiting for an answer. */
  knocking = false;
  private knockLeft = 0;
  nextKnock: number = DWARF.knockEvery;
  time = 0;

  // What has been asked for.
  readonly builds = new Map<number, BuildPlan>();
  /** Rock that is to be left as stairs when it is cut. */
  readonly carve = new Map<number, number>();
  /** Places a dwarf is wanted at: things to build, furnaces to feed, lights to fill, benches to work at. */
  readonly sites = new MarkSet(() => this.workVersion++);
  /** Marked for taking away, and not a cube of rock (so the mark has to be drawn some other way). */
  readonly removals = new Set<number>();
  /** Things to make at the bench that the player has asked for, over and above what is planned. */
  readonly orders = new Int32Array(R_COUNT);

  // What there is.
  readonly structs = new Map<number, Struct>();
  /** Every cell of a stockpile, a bench or a furnace - planned or standing. */
  readonly structAt = new Map<number, Struct>();
  market: Struct | null = null;
  readonly traders: Trader[] = [];
  nextTrader = 0;
  stallTurn = 0;
  readonly piles = new Map<number, Pile>();
  /** Where things can be fetched from: stockpiles, and furnaces with bars on the plate. */
  readonly stores = new MarkSet(() => this.workVersion++);
  readonly total = new Int32Array(R_COUNT);
  readonly reserved = new Int32Array(R_COUNT);
  readonly lights = new Map<number, Light>();

  private readonly claims = new Map<number, number>();
  private readonly spots = new Map<number, number>();
  private readonly calls = new Map<number, Call>();
  /** Cells that may not be dug just now - it would cut somebody off - and until when; and how often each has been refused. */
  private readonly keep = new Map<number, number>();
  private readonly keepN = new Map<number, number>();
  events: GameEvent[] = [];
  /** The camera may go inside. */
  unlocked = false;
  /** The gate is shut: the dwarfs push through it, daylight and the king do not. */
  gateShut = false;
  /** How far the leaves stand open, 0..1: they swing to for the one who shuts them, and open for a dwarf who comes up to them. */
  gateSwing = 1;
  king: King = { name: '', look: 0, x: DOOR_X, y: GROUND, z: DOOR_Z, face: Math.PI, stride: 0, pace: 0 };
  /** The king is about, under the mountain: the dwarfs greet him as he passes. */
  kingIn = false;
  /** Coal kept back from the furnaces, so that smelting never puts the lights out. */
  keptCoal = 0;
  /** The lowest level dug to, in levels below the gate. */
  deepest = 0;
  /** How far in from the gate the digging has got, in cells: ten of them open the mountain to the camera. */
  reach = 0;
  dug = 0;
  /** Count up whenever plans, stores or works change, for whoever draws them. */
  planVersion = 0;
  storeVersion = 0;
  structVersion = 0;

  private nextId = 1;
  /** Which kinds of thing the stockpiles still have room for. */
  private readonly room = new Uint8Array(R_COUNT).fill(1);
  /** Pieces planned that want something made at the bench, by kind of thing. */
  private readonly planned = new Int32Array(R_COUNT);
  /** When a dwarf last wanted a ladder and there was none. */
  private ladderWant = -1000;
  private lastHint = -1000;
  private lastHail = -1000;
  /** Counts up whenever anything changes that could make work for an idle dwarf. */
  private workVersion = 0;
  private turn = 0;
  private stoneCells = 0;
  private stoneMax = 3;
  /** Set by a search that passed work it could not take because someone else was at it. */
  private sawBusy = false;
  /** Set by a search for work that found it by a way that wants ladders put up. */
  /** What `held` said of a cell, until anything is dug, built or marked. */
  private readonly heldMemo = new Map<number, boolean>();
  private readonly dropMemo = new Map<number, boolean>();
  private readonly stepMemo = new Map<number, boolean>();
  private viaRig = false;
  /** The dig last found wants a ladder hung first, and the dwarf has none: there are some in the stores. */
  private wantLadder = false;
  /** For each kind of search: how many, places looked at, and how many found nothing. */
  readonly searchLog: Record<string, number[]> = {};
  private readonly revealQ: number[] = [];
  private revealHead = 0;
  private second = 0;
  private half = 0;
  private lastFull = -100;
  private searchNodes = 0;

  // What the search goals look at.
  private seeker!: Dwarf;
  private seekNeed: number[] = [];
  private seekLift = false;
  private hit = 0;
  private readonly goalJob: GoalFn;
  private readonly goalSource: GoalFn;
  private readonly goalDrop: GoalFn;
  // What the asking "what if this were gone?" looks for.
  private readonly cutX = new Int32Array(24);
  private readonly cutY = new Int32Array(24);
  private readonly cutZ = new Int32Array(24);
  private readonly cutGot = new Uint8Array(24);
  private cutN = 0;
  private cutLeft = 0;
  private readonly goalCut: GoalFn;

  constructor(readonly seed: number, fresh = true) {
    this.world = new World(seed);
    this.nav = new Nav(this.world);
    this.probe = new Nav(this.world);
    this.rng = new RNG(seed ^ 0x5bd1e995);
    this.support = new Support(this.world, {
      onFall: (x, y, z, first) => this.events.push({ type: 'fall', x, y, z, first }),
      onLand: (x, y, z, id, wasDug) => this.landed(x, y, z, id, wasDug),
      random: () => this.rng.next(),
    });
    this.world.onChange((x, y, z, was, now) => this.changed(x, y, z, was, now));
    this.goalJob = (x, y, z) => this.jobAt(x, y, z);
    this.goalSource = (x, y, z) => this.sourceAt(x, y, z);
    this.goalDrop = (x, y, z) => this.dropAt(x, y, z);
    this.goalCut = (x, y, z) => {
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

  /** The gate in the cliff, the fire before it, a stockpile with a few stores and five dwarfs. */
  private settle(): void {
    const w = this.world;
    const gx = GATE_X, gz = GATE_Z - 1, y0 = GROUND;
    // The gateway: three wide, four high, two deep - and solid rock behind it.
    for (let z = gz; z >= gz - 1; z--) {
      for (let x = gx - 1; x <= gx + 1; x++) {
        for (let y = y0; y < y0 + 4; y++) w.set(x, y, z, AIR | DUG);
        w.set(x, y0 - 1, z, GATEWORK);
      }
    }
    for (let y = y0; y <= y0 + 4; y++) {
      for (const x of [gx - 2, gx + 2]) w.set(x, y, gz, y === y0 + 2 ? RUNE : GATEWORK);
    }
    for (let x = gx - 2; x <= gx + 2; x++) w.set(x, y0 + 4, gz, GATEWORK);
    for (let x = gx - 1; x <= gx + 1; x++) w.set(x, y0 + 5, gz, x === gx ? RUNE : GATEWORK);
    // The camp: a fire, and a stockpile in its fence beside it.
    w.set(CAMP_X, y0, CAMP_Z, FIRE);
    const yard = this.newStruct('yard', CAMP_X + 3, y0, CAMP_Z - 2, 1);
    this.clearGround(yard);
    this.raise(yard);
    this.takeStock();
    let i = 0;
    for (const [kind, n] of START_STORES) {
      const p = this.piles.get(cellKey(yard.x + (i & 3), y0, yard.z + (i >> 2)))!;
      p.kind = kind;
      p.n = n;
      this.total[kind] += n;
      i++;
    }
    const spots = [[-2, -1], [-1, 2], [2, 2], [1, -2], [-2, 1], [2, -1]];
    for (let k = 0; k < DWARF.start; k++) {
      const [dx, dz] = spots[k % spots.length];
      const d = this.makeDwarf(CAMP_X + dx, y0, CAMP_Z + dz);
      d.face = Math.atan2(-dx, -dz);
      this.dwarfs.push(d);
    }
    // The king: one of them, who has not come out to the fire.
    const used = new Set(this.dwarfs.map((d) => d.name));
    const free = NAMES.filter((n) => !used.has(n));
    this.king.name = free[this.rng.int(free.length)];
    this.king.look = this.rng.int(1 << 30);
    this.events.length = 0;
  }

  /** Shut the gate, or open it. */
  setGate(shut: boolean): void {
    if (shut === this.gateShut) return;
    this.gateShut = shut;
    const id = (shut ? GATE_SHUT : AIR) | DUG;
    for (let x = GATE_X - 1; x <= GATE_X + 1; x++) {
      for (let y = GROUND; y < GROUND + 4; y++) {
        const here = this.world.get(x, y, GATE_Z - 1);
        // Only the open way is barred: whatever has been built in it stays as it is.
        if (isVoid(here) && ((here & 0x7f) === AIR || (here & 0x7f) === GATE_SHUT)) this.world.set(x, y, GATE_Z - 1, id);
      }
    }
    this.events.push({ type: 'gate', shut });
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
      pack: new Array(R_COUNT).fill(0), load: 0, res: new Array(R_COUNT).fill(0), spot: -1,
      wait: this.rng.next() * 0.6, fails: 0, lost: 0, seen: -1, seenAt: 0, stun: 0, swing: 0, visitor: false,
      up: 0, lifted: 0, mate: -1, say: '', sayT: 0, hailAt: -1000, hails: 0, ladderFail: -1000, haulSeen: -1, haulAt: -1000,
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
    const wasSolid = SOLID[was] === 1, nowSolid = SOLID[now] === 1;
    if (wasSolid !== nowSolid) this.support.disturb(x, y, z);
    if (!nowSolid) {
      if (wasSolid) {
        // What grew on it goes with it.
        const up = w.get(x, y + 1, z) & 0x7f;
        if (up === TREE || up === BUSH) w.set(x, y + 1, z, AIR);
        // And a ladder that was made fast to it, and has no other wall, comes down and goes back to the stores.
        for (let i = 0; i < 4; i++) {
          const lx = x + SIDE_X[i], lz = z + SIDE_Z[i];
          const id = w.get(lx, y, lz);
          if (isVoid(id) && (id & 0x7f) === LADDER && !this.wallBeside(lx, y, lz)) {
            w.set(lx, y, lz, AIR | (id & DUG));
            this.stock(R_LADDER, 1);
          }
        }
      }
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
    }
    if (isVoid(was) && isLight(was & 0x7f) && !(isVoid(now) && isLight(now & 0x7f))) {
      this.lights.delete(key);
      this.sites.set(x, y, z, false);
    }
    // A great pillar is drawn whole from one of its quarters: that one's picture is out of date too.
    const big = !isVoid(was) && isBigPillar(was) ? was : !isVoid(now) && isBigPillar(now) ? now : 0;
    if (big) {
      const q = big - PILLAR_BIG;
      for (let dy = -1; dy <= 1; dy++) w.redraw(x - (q & 1), y + dy, z - (q >> 1));
    }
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
    if (this.revealHead >= this.revealQ.length) this.events.push({ type: 'cavern', x, y, z });
    this.revealQ.push(cellKey(x, y, z));
  }

  private landed(x: number, y: number, z: number, _id: number, wasDug: boolean): void {
    this.events.push({ type: 'land', x, y, z });
    // Rock that has come down in a place the dwarfs made is in the way, and is cleared.
    if (wasDug) this.world.dig.set(x, y, z, true);
    for (const d of this.dwarfs) {
      if (d.x === x && d.z === z && (d.y === y || d.y + 1 === y)) this.knock(d, 5);
    }
  }

  /** Knock a dwarf off its feet and off its work, and find it somewhere to be. */
  private knock(d: Dwarf, seconds: number): void {
    this.dropTask(d);
    d.stun = Math.max(d.stun, seconds);
    d.act = A_STUN;
    d.md = 0;
    const at = this.nav.stands(d.x, d.y, d.z) ? null : (this.nav.nearestStand(d.x, d.y, d.z, 6) ?? this.nav.nearestStand(d.x, d.y, d.z, 24));
    if (at) {
      d.x = at[0];
      d.y = at[1];
      d.z = at[2];
    }
    d.rx = d.x + 0.5;
    d.ry = d.y;
    d.rz = d.z + 0.5;
  }

  // ---- stores ------------------------------------------------------------------------------------------

  avail(kind: number): number {
    return this.total[kind] - this.reserved[kind];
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

  /** How much of a kind lies in the stockpiles. */
  inPiles(kind: number): number {
    let n = 0;
    for (const p of this.piles.values()) if (p.kind === kind) n += p.n;
    return n;
  }

  /** How much of a kind can be traded away at once: what lies in the stockpiles and is promised to nobody. */
  spare(kind: number): number {
    return Math.max(0, Math.min(this.avail(kind), this.inPiles(kind)));
  }

  /** How much more of a kind the stockpiles would take. */
  roomFor(kind: number): number {
    let n = 0, bare = 0, stone = 0, cells = 0;
    for (const p of this.piles.values()) {
      if (p.closing) continue;
      cells++;
      if (p.n === 0) bare++;
      else {
        if (p.kind === R_STONE) stone++;
        if (p.kind === kind) n += PILE - p.n;
      }
    }
    if (kind === R_STONE) bare = Math.max(0, Math.min(bare, Math.ceil(cells / 2) - stone));
    return n + bare * PILE;
  }

  /** Put things straight into the stockpiles. Says how many found room. */
  stock(kind: number, n: number): number {
    let left = n;
    for (const p of this.piles.values()) {
      if (left <= 0) break;
      if (p.closing || p.n === 0 || p.kind !== kind || p.n >= PILE) continue;
      const k = Math.min(left, PILE - p.n);
      p.n += k;
      left -= k;
    }
    if (left > 0) {
      for (const p of this.piles.values()) {
        if (left <= 0) break;
        if (p.closing || p.n > 0) continue;
        if (kind === R_STONE) {
          if (this.stoneCells >= this.stoneMax) break;
          this.stoneCells++;
        }
        p.kind = kind;
        p.n = Math.min(left, PILE);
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

  /** Take things straight out of the stockpiles. Says how many there were to take. */
  takeOut(kind: number, n: number): number {
    let left = n;
    for (const p of this.piles.values()) {
      if (left <= 0) break;
      if (p.kind !== kind || p.n <= 0) continue;
      const k = Math.min(left, p.n);
      p.n -= k;
      left -= k;
      if (p.n === 0) {
        if (kind === R_STONE) this.stoneCells--;
        p.kind = -1;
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
    d.load += n;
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
    this.eachCell(b, (x, y, z) => {
      const id = this.world.get(x, y, z);
      const key = cellKey(x, y, z);
      const s = this.structAt.get(key);
      if (s) {
        hit.add(s);
        return;
      }
      if (this.marketWalls.has(key)) {
        market = true;
        return;
      }
      if (NATURAL[id] || id === RUBBLE || !removable(id)) return;
      if (this.world.dig.set(x, y, z, true)) {
        n++;
        if (id !== BLOCK) this.removals.add(key);
      }
    });
    for (const s of hit) {
      n++;
      if (!s.built) this.dropStruct(s);
      else if (!s.remove) {
        s.remove = true;
        if (s.kind === 'yard') this.eachBase(s, (x, z) => (this.piles.get(cellKey(x, s.y, z))!.closing = true));
        this.siteCells(s, s.kind !== 'yard' || this.yardEmpty(s));
        this.structVersion++;
      }
    }
    if (market) {
      n++;
      this.dropMarket(true);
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
      }
      if (this.builds.delete(key)) {
        this.sites.set(x, y, z, false);
        n++;
        if (this.marketWalls.has(key)) market = true;
      }
    });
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
    if (n) {
      this.planVersion++;
      this.ordered();
      this.heldMemo.clear();
      this.dropMemo.clear();
      this.stepMemo.clear();
    }
    return n;
  }

  /**
   * Plan a piece in each open cell of a box. `dir` is the way stairs climb. Great pillars are planned by
   * the quarter: a box two cells by two (or four by four, and so on) makes whole ones.
   */
  planBuild(piece: PieceId, b: Box, dir = 0): number {
    let n = 0;
    const bx = Math.min(b.x0, b.x1), bz = Math.min(b.z0, b.z1);
    const base = piece === 'block' ? BLOCK : piece === 'pillar' ? PILLAR : piece === 'stairs' ? STAIRS + dir : piece === 'torch' ? TORCH : piece === 'lantern' ? LANTERN : piece === 'ladder' ? LADDER : PILLAR_BIG;
    this.eachCell(b, (x, y, z) => {
      const here = this.world.get(x, y, z);
      const key = cellKey(x, y, z);
      // An open cell, or one that will be open once it has been dug.
      const open = PASS[here] && (here & 0x7f) === AIR;
      if (!open && !this.world.dig.has(x, y, z)) return;
      if (this.structAt.has(key)) return;
      const id = piece === 'bigpillar' ? PILLAR_BIG + ((x - bx) & 1) + (((z - bz) & 1) << 1) : base;
      this.builds.set(key, { piece, id });
      this.sites.set(x, y, z, true);
      n++;
    });
    if (n) {
      this.planVersion++;
      this.ordered();
    }
    return n;
  }

  /**
   * A way dug on the slant: a flight of steps that climbs into the rock, or goes down into it, one cell
   * up or down for each cell in. See `slopeLayers` for what is given. Rock is cut into steps where there
   * is rock, and steps are built where there is none. `n` is how many steps: above nought they climb,
   * below it they go down, and at nought the first layer alone is dug, on the level.
   */
  planSlope(ax: number, az: number, width: number, y0: number, h: number, dir: number, n: number): number {
    let count = 0;
    for (const L of slopeLayers(ax, az, width, y0, h, dir, n)) {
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
    if (plan.piece === 'pillar' || plan.piece === 'bigpillar' || plan.piece === 'stairs') return false;
    for (let i = 0; i < 18; i += 3) if (SOLID[w.get(x + NB[i], y + NB[i + 1], z + NB[i + 2])]) return true;
    return false;
  }

  // ---- works: stockpiles, benches, furnaces, the market -------------------------------------------------

  private readonly marketWalls = new Set<number>();

  /** Every cell of the floor of something, as x and z. */
  private eachBase(s: Struct, fn: (x: number, z: number) => void): void {
    for (let z = s.z; z < s.z + s.sz; z++) for (let x = s.x; x < s.x + s.sx; x++) fn(x, z);
  }

  /** Is a cell within the market's wall, or part of it? */
  private marketHas(x: number, y: number, z: number): boolean {
    const m = this.market;
    return !!m && x >= m.x && x < m.x + m.sx && z >= m.z && z < m.z + m.sz && y >= m.y && y < m.y + m.h;
  }

  /**
   * Where something of a kind would stand if the cell pointed at is (x, y, z) and its front faces `dir`:
   * that cell is in its front row, as near the middle as may be, and the rest runs back from there.
   * `why` says what is against it, if anything is.
   */
  checkStruct(kind: StructKind, x: number, y: number, z: number, dir: number): StructSite {
    const def = STRUCTS[kind];
    const across = dir >= 2;
    const sx = across ? def.w : def.d, sz = across ? def.d : def.w;
    const x0 = across ? x - ((def.w - 1) >> 1) : dir === 0 ? x - (def.d - 1) : x;
    const z0 = across ? (dir === 2 ? z - (def.d - 1) : z) : z - ((def.w - 1) >> 1);
    const site: StructSite = { x: x0, y, z: z0, sx, sz, h: def.h, why: '', bad: [] };
    const w = this.world;
    if (x0 < 2 || z0 < 2 || x0 + sx > WX - 2 || z0 + sz > WZ - 2 || y < 2 || y + def.h > WY - 2) {
      site.why = 'Too near the edge of the world';
      return site;
    }
    if (kind === 'market' && this.market) {
      site.why = 'There is a market already';
      return site;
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
    const noRoom = market ? `The ground rises there: it wants level ground, ${def.w} by ${def.d}` : `No room: it wants ${def.w} wide, ${def.d} deep and ${def.h} high`;
    for (let cz = z0; cz < z0 + sz; cz++) {
      for (let cx = x0; cx < x0 + sx; cx++) {
        let bad = false;
        if (market && w.gen.mount[cz * WX + cx] && w.gen.heightAt(cx, cz) > y + def.h) {
          // Under the mountain: the people of the valley do not go in there.
          say(0, 'The market is held out of doors');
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
        if (!bad) {
          const under = w.get(cx, y - 1, cz);
          if (!SOLID[under] || (under < 128 && (under & 0x7c) === STAIRS)) {
            say(3, 'The ground is not level there');
            bad = true;
          } else if (w.dig.has(cx, y - 1, cz)) {
            say(4, 'The floor there is to be dug');
            bad = true;
          }
        }
        if (bad) site.bad.push(cx, cz);
      }
    }
    return site;
  }

  /** Plan a stockpile, a bench, a furnace or the market. Says what is against it, or nothing if it is planned. */
  planStruct(kind: StructKind, x: number, y: number, z: number, dir: number): string {
    const site = this.checkStruct(kind, x, y, z, dir);
    if (site.why) return site.why;
    const s = this.newStruct(kind, site.x, site.y, site.z, dir);
    this.clearGround(s);
    if (kind === 'market') this.planWalls(s);
    else this.siteCells(s, true);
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
      built: false, remove: false, ore: 0, coal: 0, iron: 0, t: 0, on: true, lit: false, walls: [], open: false, used: -1000,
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

  private yardEmpty(s: Struct): boolean {
    let empty = true;
    this.eachBase(s, (x, z) => {
      if ((this.piles.get(cellKey(x, s.y, z))?.n ?? 0) > 0) empty = false;
    });
    return empty;
  }

  /** It is built: its cells are taken up, and it begins to be what it is. */
  private raise(s: Struct): void {
    const w = this.world;
    s.built = true;
    for (let cy = s.y; cy < s.y + s.h; cy++) {
      this.eachBase(s, (cx, cz) => {
        const was = w.get(cx, cy, cz);
        w.set(cx, cy, cz, WORKS | (was & DUG));
      });
    }
    this.siteCells(s, false);
    if (s.kind === 'yard') {
      this.eachBase(s, (x, z) => {
        this.piles.set(cellKey(x, s.y, z), { kind: -1, n: 0, closing: false });
        this.stores.set(x, s.y, z, true);
      });
    }
    this.structVersion++;
    this.storeVersion++;
    this.planVersion++;
    this.workVersion++;
  }

  /** It is taken down, with whatever was in it. */
  private raze(s: Struct): void {
    const w = this.world;
    if (s.kind === 'yard') this.eachBase(s, (x, z) => this.dropPile(cellKey(x, s.y, z)));
    if (s.kind === 'furnace') this.total[R_IRON] -= s.iron;
    for (let cy = s.y; cy < s.y + s.h; cy++) {
      this.eachBase(s, (cx, cz) => {
        const was = w.get(cx, cy, cz);
        if (isWorks(was)) w.set(cx, cy, cz, AIR | (was & DUG));
      });
    }
    this.dropStruct(s);
    this.events.push({ type: 'razed', kind: s.kind });
  }

  /** Forget something: a plan given up, or what has just been taken down. */
  private dropStruct(s: Struct): void {
    for (let cy = s.y; cy < s.y + s.h; cy++) this.eachBase(s, (cx, cz) => this.structAt.delete(cellKey(cx, cy, cz)));
    this.eachBase(s, (x, z) => {
      this.sites.set(x, s.y, z, false);
      this.stores.set(x, s.y, z, false);
    });
    this.structs.delete(s.id);
    this.claims.delete(s.key);
    this.structVersion++;
    this.storeVersion++;
    this.planVersion++;
    this.workVersion++;
  }

  /** A furnace is lit or is not: one cell of it glows. */
  private setLit(s: Struct, lit: boolean): void {
    if (s.lit === lit) return;
    s.lit = lit;
    const id = this.world.get(s.x, s.y + 1, s.z);
    if (isWorks(id)) this.world.set(s.x, s.y + 1, s.z, (lit ? WORKS_LIT : WORKS) | (id & DUG));
    this.structVersion++;
  }

  /** Bank a furnace's fire, or light it again. */
  toggleFurnace(s: Struct): void {
    if (s.kind !== 'furnace' || !s.built) return;
    s.on = !s.on;
    if (!s.on) this.setLit(s, false);
    this.siteCells(s, s.remove || (s.on && (s.ore <= FURNACE_CFG.feedAt || s.coal <= FURNACE_CFG.feedAt)));
    this.events.push({ type: 'furnace', on: s.on, x: s.x, y: s.y, z: s.z });
    this.structVersion++;
    this.workVersion++;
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
    return Math.max(0, want) + this.orders[r.out];
  }

  /** The first thing wanted at the bench that this dwarf could get the makings of, or -1. */
  private pickRecipe(d: Dwarf): number {
    for (let i = 0; i < RECIPES.length; i++) {
      if (this.craftWant(i) <= 0) continue;
      let ok = true;
      for (const [k, n] of RECIPES[i].cost) if (d.pack[k] + this.avail(k) < n) ok = false;
      if (ok) return i;
    }
    return -1;
  }

  /** Is there a bench standing? */
  get hasBench(): boolean {
    for (const s of this.structs.values()) if (s.kind === 'bench' && s.built) return true;
    return false;
  }

  // The market. Its wall is plain masonry, planned a block at a time; it is open when the wall stands.

  /** A cell of the market by how far across it lies and how far in from the front. */
  private local(m: Struct, u: number, v: number): [number, number] {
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
    };
    for (let u = 0; u < W; u++) {
      if (u < g0 || u > g1) add(u, 0, 0);
      add(u, D - 1, 0);
    }
    for (let v = 1; v < D - 1; v++) {
      add(0, v, 0);
      add(W - 1, v, 0);
    }
    for (const [u, v] of [[0, 0], [W - 1, 0], [0, D - 1], [W - 1, D - 1], [g0 - 1, 0], [g1 + 1, 0], [0, D >> 1], [W - 1, D >> 1]]) add(u, v, 1);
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
    if (m.open) this.events.push({ type: 'market', open: false });
    this.marketWalls.clear();
    this.structs.delete(m.id);
    this.market = null;
    this.structVersion++;
    this.planVersion++;
    this.workVersion++;
  }

  /**
   * Trade with whoever is at the market: the deal numbered `i`, so many times over - or as often as the
   * stores allow, if that is fewer. Says how many times it was done, and why not more.
   */
  trade(i: number, times: number): { done: number; why: string } {
    const m = this.market;
    if (!m || !m.open || !this.traders.some((t) => t.state === 1)) return { done: 0, why: 'There is no trader at the market just now' };
    const t = TRADES[i];
    const can = Math.min(times, Math.floor(this.spare(t.give) / t.n));
    if (can <= 0) return { done: 0, why: `Not enough ${RES_NAME[t.give].toLowerCase()}: ${t.n} for ${t.m} ${RES_NAME[t.get].toLowerCase()}` };
    const n = Math.min(can, Math.floor(this.roomFor(t.get) / t.m));
    if (n <= 0) return { done: 0, why: 'There is no room in the stockpiles for it' };
    this.takeOut(t.give, t.n * n);
    this.stock(t.get, t.m * n);
    this.events.push({ type: 'trade', give: t.give, n: t.n * n, get: t.get, m: t.m * n });
    return { done: n, why: n < times ? 'That is all the stores allow' : '' };
  }

  // ---- finding work ------------------------------------------------------------------------------------

  /** Who stands on a cell, if anybody but the one asking. */
  private someoneOn(x: number, y: number, z: number, but: Dwarf): Dwarf | null {
    for (const d of this.dwarfs) if (d !== but && d.x === x && d.z === z && d.y === y + 1) return d;
    return null;
  }

  private someoneIn(x: number, y: number, z: number, but: Dwarf | null): boolean {
    for (const d of this.dwarfs) if (d !== but && d.x === x && d.z === z && (d.y === y || d.y + 1 === y)) return true;
    const v = this.visitor;
    return !!v && v.x === x && v.z === z && (v.y === y || v.y + 1 === y);
  }

  /** Is anybody standing where something is about to be raised? */
  private someoneInside(s: Struct): boolean {
    const inside = (m: Mover): boolean => m.x >= s.x && m.x < s.x + s.sx && m.z >= s.z && m.z < s.z + s.sz && m.y + 1 >= s.y && m.y < s.y + s.h;
    for (const d of this.dwarfs) if (inside(d)) return true;
    return !!this.visitor && inside(this.visitor);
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
   * Is this cell wanted to stand on? It is, while marked rock stands three or more levels above it, in
   * its own column or the eight round it: whoever digs that will need something under their feet. So a
   * dig begins with its top layer, and the blocks the dwarfs climbed by are the last to go.
   */
  private held(x: number, y: number, z: number): boolean {
    const key = cellKey(x, y, z);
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
   * Would digging this cell bring marked rock down - over it, or beside it? Looked at only when a dig
   * is begun and ended: it is the cave-in rule itself that is asked. Rock that is not to be dug may
   * fall as it will: how wide a hall can be is for the king to learn.
   */
  private loosens(x: number, y: number, z: number): boolean {
    const w = this.world;
    if (!SOLID[w.get(x, y, z)]) return false;
    const was = w.swap(x, y, z, AIR | DUG);
    let bad = false;
    for (let L = y; L <= y + 1 && !bad; L++) {
      this.support.unheld(x, L, z, (ux, uz) => {
        if (w.dig.has(ux, L, uz)) bad = true;
      });
    }
    w.swap(x, y, z, was);
    return bad;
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
    if (root < 0) return true;
    if (others > 0) {
      this.cutLeft = others;
      const f = nav.find(this.cutX[root], this.cutY[root], this.cutZ[root], this.goalCut, false, 1500);
      this.searchNodes += nav.lastNodes;
      if (!f) return true;
    }
    // And each dead end must be one that nobody is on and nothing is wanted from.
    const king = this.kingIn ? cellKey(Math.floor(this.king.x), Math.floor(this.king.y + 0.01), Math.floor(this.king.z)) : -1;
    for (let gi = 0; gi < sets.length; gi++) {
      if (big[gi]) continue;
      const set = sets[gi];
      if (set.has(king)) return true;
      for (const d of this.dwarfs) if (set.has(cellKey(d.x, d.y, d.z))) return true;
      for (const k of set) {
        const sx = keyX(k), sy = keyY(k), sz = keyZ(k);
        if (this.sites.near(sx - 1, sy - 1, sz - 1, sx + 1, sy + 2, sz + 1) || this.stores.near(sx - 1, sy - 1, sz - 1, sx + 1, sy + 1, sz + 1)) return true;
        // Whatever is still to be dug from here has to be within reach of some place outside.
        for (let i = 0; i < REACH.length; i += 3) {
          const mx = sx + REACH[i], my = sy + REACH[i + 1], mz = sz + REACH[i + 2];
          if ((mx === x && my === y && mz === z) || !w.dig.has(mx, my, mz)) continue;
          let other = false;
          look: for (let dy = -1; dy <= 2; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dz === 0 && (dy === 0 || dy === 1)) continue;
                const px = mx + dx, py = my - dy, pz = mz + dz;
                if (!set.has(cellKey(px, py, pz)) && nav.stands(px, py, pz)) {
                  other = true;
                  break look;
                }
              }
            }
          }
          if (!other) return true;
        }
      }
    }
    return false;
  }

  /** Leave a cell alone for a while: longer each time it is refused. */
  private keepFor(key: number, seconds = 0): void {
    const n = (this.keepN.get(key) ?? 0) + 1;
    this.keepN.set(key, n);
    this.keep.set(key, this.time + (seconds || Math.min(30, 3 * 2 ** (n - 1))));
  }

  private kept(key: number): boolean {
    const until = this.keep.get(key);
    if (until === undefined) return false;
    if (until > this.time) return true;
    this.keep.delete(key);
    return false;
  }

  /** May a cell that can be dug at all be dug now, by one who stands at (sx, sy, sz)? */
  private mayDig(sx: number, sy: number, sz: number, x: number, y: number, z: number): boolean {
    const key = cellKey(x, y, z);
    if (this.kept(key)) return false;
    if (isVoid(this.world.get(x, y, z)) || this.carve.has(key)) return true;
    // Nothing is dug from under rock that is still to be dug and wants it to stand on, or that would come
    // down if it were - but for what makes a step up towards it.
    if (!this.stepCut(sx, sy, sz, x, y, z)) {
      if (this.wouldDrop(x, y, z) && (this.keepN.get(key) ?? 0) < PATIENCE) {
        this.keepFor(key);
        return false;
      }
      if (this.held(x, y, z) && !this.overhead(sx, sy, sz, x, y, z)) return false;
    }
    if (this.cuts(x, y, z, false)) {
      this.keepFor(key);
      return false;
    }
    return true;
  }

  /**
   * May a dwarf standing at (x, y, z) cut the rock from under its own feet? Where it is being cut into
   * a stair; where it hangs on a ladder, or carries one to hang on; and where it will drop a cell and
   * can still get back to where it could go before.
   */
  private underOk(x: number, y: number, z: number, d: Dwarf): boolean {
    const key = cellKey(x, y - 1, z);
    if (this.carve.has(key)) return true;
    if (this.kept(key) || this.held(x, y - 1, z)) return false;
    if (CLIMB[this.world.get(x, y, z)]) return true;
    if (!this.cuts(x, y - 1, z, true)) return true;
    // It would be cut off down there: it has to hang a ladder first.
    if (this.nav.canRig(x, y, z)) {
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
    if (lift) {
      const ty = y + DWARF.reachUp + DWARF.lift;
      if (!this.world.dig.near(x - 1, ty, z - 1, x + 1, ty, z + 1)) return -1;
      for (let i = 0; i < REACH_LIFT.length; i += 3) {
        const tx = x + REACH_LIFT[i], tz = z + REACH_LIFT[i + 2];
        if (this.digOk(tx, ty, tz, d) && this.mayDig(x, y, z, tx, ty, tz)) return cellKey(tx, ty, tz);
      }
      return -1;
    }
    if (!this.world.dig.near(x - 1, y - 1, z - 1, x + 1, y + DWARF.reachUp, z + 1)) return -1;
    const last = REACH.length - 3;
    for (let i = 0; i < last; i += 3) {
      const tx = x + REACH[i], ty = y + REACH[i + 1], tz = z + REACH[i + 2];
      if (this.digOk(tx, ty, tz, d) && this.mayDig(x, y, z, tx, ty, tz)) return cellKey(tx, ty, tz);
    }
    if (this.digOk(x, y - 1, z, d) && this.underOk(x, y, z, d)) return cellKey(x, y - 1, z);
    return -1;
  }

  /**
   * Is there something that wants doing at this cell, that this dwarf can do from (sx, sy, sz)?
   * 0 no, 2 set a piece, 3 feed a furnace, 4 fill a light, 5 build something big, 7 take it down, 8 work at the bench.
   */
  private siteOk(x: number, y: number, z: number, d: Dwarf, sx: number, sy: number, sz: number): number {
    if (!this.sites.has(x, y, z)) return 0;
    const key = cellKey(x, y, z);
    const s = this.structAt.get(key);
    const c = this.claims.get(s ? s.key : key);
    if (c !== undefined && c !== d.id) {
      this.sawBusy = true;
      return 0;
    }
    if (s) {
      // Whoever works at it stands outside it.
      if (this.structAt.get(cellKey(sx, sy, sz)) === s) return 0;
      if (!s.built) {
        for (const [kind, n] of STRUCTS[s.kind].cost) if (d.pack[kind] + this.avail(kind) < n) return 0;
        return 5;
      }
      if (s.remove) return s.kind === 'yard' && !this.yardEmpty(s) ? 0 : 7;
      if (s.kind === 'furnace') {
        if (!s.on) return 0;
        // It is fed when either side runs low - but only if there is, or will be, both ore and coal to burn.
        const ore = d.pack[R_ORE] + this.avail(R_ORE), coal = d.pack[R_COAL] + this.spareCoal();
        if (s.ore + ore <= 0 || s.coal + coal <= 0 || s.iron >= FURNACE_CFG.plate) return 0;
        return (s.ore <= FURNACE_CFG.feedAt && ore > 0) || (s.coal <= FURNACE_CFG.feedAt && coal > 0) ? 3 : 0;
      }
      if (s.kind === 'bench') return this.pickRecipe(d) >= 0 ? 8 : 0;
      return 0;
    }
    const plan = this.builds.get(key);
    if (plan) {
      if (!this.canPlace(plan, x, y, z)) return 0;
      for (const [kind, n] of PIECES[plan.piece].cost) if (d.pack[kind] + this.avail(kind) < n) return 0;
      return 2;
    }
    const l = this.lights.get(key);
    if (l && this.lightWants(l) && d.pack[R_COAL] + this.avail(R_COAL) > 0) return 4;
    return 0;
  }

  /** The goal of a dwarf looking for work: is there any to be done from here? */
  private jobAt(x: number, y: number, z: number): number {
    const d = this.seeker;
    const top = y + DWARF.reachUp + (this.seekLift ? DWARF.lift : 0);
    const o = this.spots.get(cellKey(x, y, z));
    if (o !== undefined && o !== d.id) {
      if (this.world.dig.near(x - 1, y - 1, z - 1, x + 1, top, z + 1) || this.sites.near(x - 1, y - 1, z - 1, x + 1, top, z + 1)) this.sawBusy = true;
      return 0;
    }
    if (this.seekLift) {
      // Room overhead for the one who is lifted.
      if (!PASS[this.world.get(x, y + 2, z)]) return 0;
      const t = this.digFrom(x, y, z, d, true);
      if (t < 0) return 0;
      this.hit = t;
      return 6;
    }
    const t = this.digFrom(x, y, z, d, false);
    if (t >= 0) {
      this.hit = t;
      return 1;
    }
    if (this.sites.near(x - 1, y - 1, z - 1, x + 1, top, z + 1)) {
      for (let i = 0; i < REACH.length - 3; i += 3) {
        const tx = x + REACH[i], ty = y + REACH[i + 1], tz = z + REACH[i + 2];
        const k = this.siteOk(tx, ty, tz, d, x, y, z);
        if (k) {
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
    let seen: Struct | null = null;
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!this.stores.has(x + dx, y + dy, z + dz)) continue;
      const s = this.structAt.get(cellKey(x + dx, y + dy, z + dz));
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
      } else if (s.kind === 'furnace' && s.iron > 0 && need[R_IRON] > d.pack[R_IRON]) {
        this.hit = s.key;
        return 1;
      }
    }
    return 0;
  }

  /** The goal of a dwarf with a full pack: is there a stockpile next to here that will take some of it? */
  private dropAt(x: number, y: number, z: number): number {
    if (!this.stores.near(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1)) return 0;
    const d = this.seeker;
    let seen: Struct | null = null;
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!this.stores.has(x + dx, y + dy, z + dz)) continue;
      const s = this.structAt.get(cellKey(x + dx, y + dy, z + dz));
      if (!s || s === seen || !s.built || s.kind !== 'yard' || s.remove) continue;
      seen = s;
      let empty = 0;
      for (let pz = s.z; pz < s.z + s.sz; pz++) {
        for (let px = s.x; px < s.x + s.sx; px++) {
          const k = cellKey(px, s.y, pz);
          const p = this.piles.get(k);
          if (!p || p.closing) continue;
          if (p.n > 0 && p.n < PILE && d.pack[p.kind] > 0) {
            this.hit = k;
            return 1;
          }
          if (p.n === 0 && !empty) empty = k;
        }
      }
      // A bare place takes anything worth keeping - and stone only while stone has less than its half of them.
      if (empty && (d.load > d.pack[R_STONE] || (d.pack[R_STONE] > 0 && this.stoneCells < this.stoneMax))) {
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
    if (d.spot >= 0) {
      if (this.spots.get(d.spot) === d.id) this.spots.delete(d.spot);
      d.spot = -1;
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
        h.path = [];
        h.pi = 0;
        h.work = 0;
        h.wait = 0.2;
        if (h.act !== A_STUN) h.act = A_IDLE;
      }
    }
    d.up = 0;
    d.mate = -1;
    // Something it had laid claim to is free again: the others may look once more.
    if (t && (t.cell >= 0 || t.kind === 'lift')) this.workVersion++;
    d.task = null;
    d.path = [];
    d.pi = 0;
    d.work = 0;
    if (d.act !== A_STUN) d.act = A_IDLE;
  }

  /**
   * Look for the nearest place the goal accepts, leaning towards the nearest thing in `a` or `b` - or,
   * with `skip`, towards the next nearest lot of them.
   */
  private seek(d: Dwarf, goal: GoalFn, rig: boolean, max: number, what: string, tight: boolean, a: MarkSet | null, b: MarkSet | null = null, skip = 0): Found | null {
    let aim = a ? a.nearest(d.x, d.y, d.z, skip) : -1;
    if (b) {
      const other = b.nearest(d.x, d.y, d.z, skip);
      if (other >= 0 && (aim < 0 || near(other, d) < near(aim, d))) aim = other;
    }
    const f = aim >= 0 ? this.nav.find(d.x, d.y, d.z, goal, rig, max, keyX(aim), keyY(aim), keyZ(aim), tight) : this.nav.find(d.x, d.y, d.z, goal, rig, max);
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
    if (jobs && this.dwarfs.length > 1 && this.world.dig.total > 0 && this.searchNodes < SEARCH_BUDGET) {
      this.seekLift = true;
      f = this.seek(d, goal, false, 6000, 'lift', false, a, null, skip);
      this.seekLift = false;
      if (f) return f;
    }
    this.sawBusy = busy || this.sawBusy;
    if (this.sawBusy) return null;
    if (d.pack[R_LADDER] <= 0 && (!jobs || this.avail(R_LADDER) <= 0 || this.time - d.ladderFail < 40)) {
      if (jobs && this.avail(R_LADDER) <= 0) this.ladderWant = this.time;
      return null;
    }
    f = this.seek(d, goal, true, 5000, what, false, a, b, skip);
    if (f) this.viaRig = this.wantsRungs(d, f.path);
    return f;
  }

  private takeSpot(d: Dwarf, path: number[]): void {
    if (d.spot >= 0 && this.spots.get(d.spot) === d.id) this.spots.delete(d.spot);
    d.spot = path.length ? path[path.length - 1] : cellKey(d.x, d.y, d.z);
    this.spots.set(d.spot, d.id);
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
    d.path = f.path;
    d.pi = 0;
    return true;
  }

  private findWork(d: Dwarf): void {
    if (d.load >= DWARF.pack) {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return;
    }
    if (this.calls.size > 0 && this.answerCall(d)) return;
    const w = this.world;
    if (w.dig.total > 0 || this.sites.total > 0) {
      // Enough looking has been done for this step of time: next time, then.
      if (this.searchNodes >= SEARCH_BUDGET) return;
      this.seeker = d;
      // Every fourth try it looks all round, in case what is nearest as the crow flies cannot be got at.
      const f = this.wayTo(d, this.goalJob, 'job', w.dig, this.sites, d.fails % 3, d.fails % 4 === 3, true);
      if (f && (this.viaRig || (f.token === 1 && this.wantLadder)) && d.pack[R_LADDER] <= 0) {
        // The way wants ladders, and it has none: it goes for some, and looks again.
        const n = Math.min(DWARF.ladders, this.avail(R_LADDER));
        const need = new Array(R_COUNT).fill(0);
        need[R_LADDER] = n;
        d.res[R_LADDER] = n;
        this.reserved[R_LADDER] += n;
        d.task = { kind: 'ladders', cell: -1, need, stage: 0 };
        return;
      }
      if (f) {
        d.fails = 0;
        d.lost = 0;
        const cell = this.hit;
        this.claims.set(this.claimKey(cell), d.id);
        d.path = f.path;
        d.pi = 0;
        this.takeSpot(d, f.path);
        if (f.token === 1 || f.token === 6) {
          d.task = { kind: 'dig', cell, need: null, stage: 1, lift: f.token === 6 };
          return;
        }
        const need = new Array(R_COUNT).fill(0);
        const task: Task = { kind: 'build', cell, need, stage: 0 };
        if (f.token === 2) {
          for (const [k, n] of PIECES[this.builds.get(cell)!.piece].cost) need[k] = n;
        } else if (f.token === 5) {
          task.kind = 'works';
          for (const [k, n] of STRUCTS[this.structAt.get(cell)!.kind].cost) need[k] = n;
        } else if (f.token === 7) {
          task.kind = 'raze';
        } else if (f.token === 3) {
          task.kind = 'feed';
          const fu = this.structAt.get(cell)!;
          if (fu.ore <= FURNACE_CFG.feedAt) need[R_ORE] = Math.min(FURNACE_CFG.bring, FURNACE_CFG.hopper - fu.ore, d.pack[R_ORE] + this.avail(R_ORE));
          if (fu.coal <= FURNACE_CFG.feedAt) need[R_COAL] = Math.min(FURNACE_CFG.bring, FURNACE_CFG.hopper - fu.coal, d.pack[R_COAL] + this.spareCoal());
        } else if (f.token === 8) {
          task.kind = 'craft';
          const ri = Math.max(0, this.pickRecipe(d));
          const r = RECIPES[ri];
          let count = Math.min(r.batch, Math.max(1, this.craftWant(ri)));
          for (const [k, n] of r.cost) count = Math.min(count, Math.floor((d.pack[k] + this.avail(k)) / n), Math.floor(DWARF.pack / n));
          count = Math.max(1, count);
          for (const [k, n] of r.cost) need[k] = n * count;
          task.recipe = ri;
          task.left = count;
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
        if (missing) {
          d.path = [];
          d.pi = 0;
        }
        return;
      }
      d.fails++;
      // Work that another dwarf has in hand is not work that cannot be got at.
      d.lost = this.sawBusy ? 0 : d.lost + 1;
    }
    d.seen = this.workVersion;
    d.seenAt = this.time;
    if (d.load > 0 && (d.haulSeen !== this.storeVersion || this.time - d.haulAt > 30)) {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return;
    }
    d.wait = Math.min(6, 1 + d.fails * 0.7) + this.rng.next();
    // With nothing to do, it does not stand in the way of work that is planned.
    const k = cellKey(d.x, d.y, d.z);
    if (this.builds.has(k) || this.builds.has(k + 65536) || w.dig.has(d.x, d.y - 1, d.z) || this.structAt.has(k)) this.stepAside(d);
  }

  /** Step off to a place that is not in the way of anything, if there is one next to it. */
  private stepAside(d: Dwarf): void {
    const nav = this.nav;
    const n = nav.steps(d.x, d.y, d.z, false);
    let pick = -1, seenFree = 0;
    for (let i = 0; i < n; i++) {
      const x = nav.nx[i], y = nav.ny[i], z = nav.nz[i];
      const k = cellKey(x, y, z);
      if (this.builds.has(k) || this.builds.has(k + 65536) || this.world.dig.has(x, y - 1, z) || this.structAt.has(k)) continue;
      if (this.rng.int(++seenFree) === 0) pick = i;
    }
    if (pick < 0 && n > 0) pick = this.rng.int(n);
    if (pick < 0) return;
    d.path = [cellKey(nav.nx[pick], nav.ny[pick], nav.nz[pick])];
    d.pi = 0;
    this.workVersion++;
  }

  // ---- doing it ----------------------------------------------------------------------------------------

  private inReach(d: Dwarf, x: number, y: number, z: number): boolean {
    return Math.abs(x - d.x) <= 1 && Math.abs(z - d.z) <= 1 && y - d.y >= DWARF.reachDown && y - d.y <= DWARF.reachUp + d.up * DWARF.lift;
  }

  private faceTo(d: Dwarf, x: number, z: number): void {
    if (x !== d.x || z !== d.z) d.face = Math.atan2(x - d.x, z - d.z);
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
      // Where dropping with the rock would cut it off, it makes a ladder fast and hangs on to that.
      if (!this.carve.has(t.cell) && !CLIMB[this.world.get(d.x, d.y, d.z)] && this.cuts(x, y, z, true)) {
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
    if (!this.carve.has(t.cell) && (this.keepN.get(t.cell) ?? 0) < PATIENCE && !this.stepCut(d.x, d.y, d.z, x, y, z) && this.loosens(x, y, z)) {
      // Rock that is still to be dug would come down with it: that goes first - unless it has been left
      // a good while and nobody could get at it. Then down it comes.
      this.keepFor(t.cell);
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

  private digCell(d: Dwarf, key: number): void {
    const w = this.world;
    const x = keyX(key), y = keyY(key), z = keyZ(key);
    const id = w.real(x, y, z);
    w.dig.set(x, y, z, false);
    this.removals.delete(key);
    if (this.claims.get(key) === d.id) this.claims.delete(key);
    if ((id & 0x7f) === CAVERN) {
      this.openCavern(x, y, z);
      return;
    }
    if (isVoid(id)) {
      // What was hung or made fast there comes down whole, and goes back to the stores.
      const b = id & 0x7f;
      if (b === TORCH || b === TORCH_OUT) this.give(d, R_TORCH, 1);
      else if (b === LANTERN || b === LANTERN_OUT) this.give(d, R_LANTERN, 1);
      else if (b === LADDER) this.give(d, R_LADDER, 1);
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
      if (kind >= 0 && (kind !== R_STONE || this.room[R_STONE])) this.give(d, kind, id === PILLAR || isBigPillar(id) ? 2 : 1);
      const own = x === d.x && z === d.z && y === d.y - 1;
      w.set(x, y, z, AIR | DUG);
      // The rock it stood on is gone: down it steps with it, unless it hangs on a ladder.
      if (own && !CLIMB[w.get(d.x, d.y, d.z)] && this.nav.floor(x, y, z)) {
        d.fx = d.x;
        d.fy = d.y;
        d.fz = d.z;
        d.y -= 1;
        d.mt = 0;
        d.md = 0.25;
        this.takeSpot(d, []);
      }
    }
    this.dug++;
    this.events.push({ type: 'dig', x, y, z, id });
  }

  /** Take from a stockpile or a furnace's plate what the dwarf still needs, and a little over if it is building. */
  private takeFrom(d: Dwarf, key: number, need: number[], extra: number): void {
    const p = this.piles.get(key);
    if (p) {
      const k = p.kind;
      let want = need[k] - d.pack[k];
      if (want <= 0) return;
      if (k === R_STONE) want += Math.max(0, Math.min(extra, DWARF.pack - d.load - want, this.avail(k)));
      const n = Math.min(want, p.n);
      p.n -= n;
      this.total[k] -= n;
      this.give(d, k, n);
      const r = Math.min(d.res[k], n);
      d.res[k] -= r;
      this.reserved[k] -= r;
      if (p.n === 0) {
        if (k === R_STONE) this.stoneCells--;
        p.kind = -1;
      }
      this.storeVersion++;
      this.workVersion++;
      return;
    }
    const f = this.structAt.get(key);
    if (f && f.kind === 'furnace' && f.iron > 0) {
      const n = Math.min(need[R_IRON] - d.pack[R_IRON], f.iron);
      if (n <= 0) return;
      f.iron -= n;
      this.total[R_IRON] -= n;
      this.give(d, R_IRON, n);
      const r = Math.min(d.res[R_IRON], n);
      d.res[R_IRON] -= r;
      this.reserved[R_IRON] -= r;
      if (f.iron === 0) this.eachBase(f, (px, pz) => this.stores.set(px, f.y, pz, false));
      this.storeVersion++;
      this.structVersion++;
    }
  }

  /** A way to a place the task's cell can be worked at from: within reach of it, and outside what is being built. */
  private wayToSite(d: Dwarf, t: Task): Found | null {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    const s = this.structAt.get(t.cell);
    const goal: GoalFn = (px, py, pz) =>
      Math.abs(px - x) <= 1 && Math.abs(pz - z) <= 1 && y - py >= DWARF.reachDown && y - py <= DWARF.reachUp && !(px === x && pz === z && (y === py || y === py + 1)) &&
      (!s || this.structAt.get(cellKey(px, py, pz)) !== s)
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
          return;
        }
        if (this.searchNodes >= SEARCH_BUDGET) return;
        const f = this.wayToSite(d, t);
        if (!f) {
          this.dropTask(d);
          d.wait = 2;
          return;
        }
        d.path = f.path;
        d.pi = 0;
        this.takeSpot(d, f.path);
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
        if (t.kind === 'ladders') d.ladderFail = this.time;
        this.dropTask(d);
        d.fails++;
        d.lost++;
        d.wait = 3;
        return;
      }
      d.path = f.path;
      d.pi = 0;
      return;
    }
    if (t.stage === 1) {
      if (!this.inReach(d, x, y, z) || !this.siteOk(x, y, z, d, d.x, d.y, d.z)) {
        this.dropTask(d);
        return;
      }
      this.faceTo(d, x, z);
      d.act = A_BUILD;
      d.workCell = t.cell;
      d.work =
        t.kind === 'build' ? PIECES[this.builds.get(t.cell)!.piece].work
        : t.kind === 'works' ? STRUCTS[this.structAt.get(t.cell)!.kind].work
        : t.kind === 'craft' ? RECIPES[t.recipe ?? 0].work
        : t.kind === 'raze' ? 2.5
        : 0.8;
      t.stage = 2;
    }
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
        // Somebody is standing where it goes: wait for them to move on - but not for ever, in case they
        // are waiting for this one in the same way.
        t.left = (t.left ?? 0) + 1;
        if (t.left > 5) {
          this.dropTask(d);
          this.stepAside(d);
          d.wait = 1 + this.rng.next() * 2;
          return;
        }
        d.act = A_BUILD;
        d.work = 0.5;
        return;
      }
      for (const [k, n] of PIECES[plan.piece].cost) {
        if (d.pack[k] < n) {
          this.dropTask(d);
          return;
        }
      }
      for (const [k, n] of PIECES[plan.piece].cost) {
        d.pack[k] -= n;
        d.load -= n;
      }
      this.builds.delete(key);
      this.sites.set(x, y, z, false);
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
      const cost = STRUCTS[s.kind].cost;
      for (const [k, n] of cost) {
        if (d.pack[k] < n) {
          this.dropTask(d);
          return;
        }
      }
      for (const [k, n] of cost) {
        d.pack[k] -= n;
        d.load -= n;
      }
      this.dropTask(d);
      this.raise(s);
      this.events.push({ type: 'works', x: s.x, y: s.y, z: s.z, kind: s.kind });
      return;
    } else if (t.kind === 'raze') {
      const s = this.structAt.get(key);
      this.dropTask(d);
      if (s && s.built && s.remove && (s.kind !== 'yard' || this.yardEmpty(s))) {
        // The stone of it is carried off, and whatever lay on a furnace's plate.
        let stone = 0;
        for (const [k, n] of STRUCTS[s.kind].cost) if (k === R_STONE) stone = n;
        this.give(d, R_STONE, Math.max(0, Math.min(stone, DWARF.pack - d.load)));
        const bars = Math.max(0, Math.min(s.iron, DWARF.pack - d.load));
        if (bars > 0) this.give(d, R_IRON, bars);
        this.raze(s);
      }
      return;
    } else if (t.kind === 'feed') {
      const f = this.structAt.get(key);
      if (f && f.kind === 'furnace') {
        const ore = Math.max(0, Math.min(d.pack[R_ORE], need[R_ORE], FURNACE_CFG.hopper - f.ore));
        const coal = Math.max(0, Math.min(d.pack[R_COAL], need[R_COAL], FURNACE_CFG.hopper - f.coal));
        f.ore += ore;
        f.coal += coal;
        d.pack[R_ORE] -= ore;
        d.pack[R_COAL] -= coal;
        d.load -= ore + coal;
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
    } else if (t.kind === 'craft') {
      const s = this.structAt.get(key);
      const r = RECIPES[t.recipe ?? 0];
      let ok = !!s && s.built && s.kind === 'bench';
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
      if (p.n === 0) {
        k = -1;
        for (let i = R_COUNT - 1; i >= 1; i--) if (d.pack[i] > 0 && (k < 0 || d.pack[i] > d.pack[k])) k = i;
        if (k < 0) {
          if (this.stoneCells >= this.stoneMax) {
            this.tipOut(d);
            return;
          }
          k = R_STONE;
          this.stoneCells++;
        }
        p.kind = k;
      }
      const n = Math.min(d.pack[k], PILE - p.n);
      p.n += n;
      this.total[k] += n;
      d.pack[k] -= n;
      d.load -= n;
      this.storeVersion++;
      this.workVersion++;
      if (d.load <= 0) this.dropTask(d);
      return;
    }
    // Is there room anywhere for any of what it carries? If not, there is no use looking.
    let room = false;
    for (let k = 0; k < R_COUNT; k++) if (d.pack[k] > 0 && this.room[k]) room = true;
    if (room && this.searchNodes >= SEARCH_BUDGET) return;
    const f = room ? this.wayTo(d, this.goalDrop, 'drop', this.stores, null, 0, d.fails % 2 === 1, false) : null;
    if (f && f.path.length > 0) {
      d.path = f.path;
      d.pi = 0;
      return;
    }
    // Nowhere to put it. Stone is tipped out; what is worth keeping is kept in the pack.
    this.tipOut(d);
    if (d.load > 0 && this.time - this.lastFull > 45) {
      this.lastFull = this.time;
      this.events.push({ type: 'full' });
    }
    this.dropTask(d);
    d.fails = Math.max(d.fails, 2);
    d.haulSeen = this.storeVersion;
    d.haulAt = this.time;
    d.wait = d.load >= DWARF.pack ? 6 : 0.2;
    // With nowhere to go, it at least does not stand on what is to be dug or built on.
    const k = cellKey(d.x, d.y, d.z);
    if (this.builds.has(k) || this.builds.has(k + 65536) || this.world.dig.has(d.x, d.y - 1, d.z) || this.structAt.has(k)) this.stepAside(d);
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
      if (d.pack[R_LADDER] > 0 && this.nav.canRig(x, y, z)) {
        const here = this.world.get(x, y, z);
        d.pack[R_LADDER]--;
        d.load--;
        this.world.set(x, y, z, LADDER | (here & DUG));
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
        !(own ? this.underOk(d.x, d.y, d.z, d) && !this.wantLadder : this.mayDig(d.x, d.y, d.z, cx, cy, cz)) ||
        (!this.carve.has(t.cell) && (this.keepN.get(t.cell) ?? 0) < PATIENCE && !this.stepCut(d.x, d.y, d.z, cx, cy, cz) && this.loosens(cx, cy, cz))
      ) {
        d.act = A_IDLE;
        this.dropTask(d);
        d.wait = 0.3 + this.rng.next() * 0.4;
        return;
      }
      this.digCell(d, t.cell);
      d.act = A_IDLE;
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
    if (d.act === A_BUILD) {
      d.act = A_IDLE;
      this.finishSupply(d, t);
    }
  }

  /** Carry on with a step under way. True while it is still being taken. */
  private stepping(m: Mover, dt: number): boolean {
    if (m.md <= 0) return false;
    m.mt += dt;
    const s = Math.min(1, m.mt / m.md);
    m.rx = m.fx + 0.5 + (m.x - m.fx) * s;
    m.rz = m.fz + 0.5 + (m.z - m.fz) * s;
    // A step up or down is taken in the first or the last half of the move, as a foot would.
    const rise = m.y - m.fy;
    m.ry = m.x === m.fx && m.z === m.fz ? m.fy + rise * s : m.fy + rise * (rise > 0 ? Math.min(1, s * 1.8) : Math.max(0, s * 1.8 - 0.8));
    if (s < 1) return true;
    m.md = 0;
    m.rx = m.x + 0.5;
    m.ry = m.y;
    m.rz = m.z + 0.5;
    return false;
  }

  /** Begin the next step of the way, making a ladder fast first if one is wanted. */
  private startStep(d: Dwarf): void {
    const key = d.path[d.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    const nav = this.nav, w = this.world;
    const lost = (): void => {
      // The way is not there any more.
      const t = d.task;
      if (t && (t.kind === 'visit' || t.kind === 'leave')) {
        d.path = [];
        return;
      }
      this.dropTask(d);
      d.wait = 0.3 + this.rng.next() * 0.5;
    };
    if (!nav.canStep(d.x, d.y, d.z, tx, ty, tz)) {
      lost();
      return;
    }
    const rung = nav.rungFor(d.x, d.y, d.z, tx, ty, tz);
    if (rung >= 0) {
      if (d.pack[R_LADDER] > 0 && !d.visitor && nav.canRig(keyX(rung), keyY(rung), keyZ(rung))) this.startRig(d, rung);
      else lost();
      return;
    }
    const vertical = tx === d.x && tz === d.z;
    d.fx = d.x;
    d.fy = d.y;
    d.fz = d.z;
    d.x = tx;
    d.y = ty;
    d.z = tz;
    d.pi++;
    d.mt = 0;
    if (vertical) {
      d.md = DWARF.rung;
      d.act = A_CLIMB;
    } else if (ty !== d.fy) {
      const block = w.get(ty > d.fy ? tx : d.fx, Math.max(ty, d.fy) - 1, ty > d.fy ? tz : d.fz);
      d.md = (block & 0x7c) === STAIRS && block < 128 ? DWARF.stairs : DWARF.step;
      d.act = A_WALK;
    } else {
      const dist = tx !== d.fx && tz !== d.fz ? 1.414 : 1;
      d.md = dist / (d.load > 0 ? DWARF.loaded : DWARF.walk);
      d.act = A_WALK;
    }
    if (!vertical) d.face = Math.atan2(tx - d.fx, tz - d.fz);
  }

  private updateDwarf(d: Dwarf, dt: number): void {
    d.ox = d.rx;
    d.oy = d.ry;
    d.oz = d.rz;
    d.lifted += (d.up - d.lifted) * Math.min(1, dt * 7);
    if (d.sayT > 0) d.sayT -= dt;
    if (d.stun > 0) {
      d.stun -= dt;
      if (d.stun <= 0) d.act = A_IDLE;
      return;
    }
    if (this.stepping(d, dt)) return;
    // Nothing underfoot any more: down it goes, to the first floor or the first ladder.
    if (!this.nav.stands(d.x, d.y, d.z)) {
      const w = this.world;
      let y = d.y, fell = 0;
      if (PASS[w.get(d.x, y, d.z)] && PASS[w.get(d.x, y + 1, d.z)]) {
        while (y > 1 && !CLIMB[w.get(d.x, y, d.z)] && PASS[w.get(d.x, y - 1, d.z)] && !CLIMB[w.get(d.x, y - 1, d.z)]) {
          y--;
          fell++;
        }
      }
      d.y = y;
      this.knock(d, fell >= 3 ? 4 : fell > 0 ? 1.2 : 2);
      return;
    }
    if (d.work > 0) {
      d.work -= dt;
      d.swing += dt;
      if (d.work <= 0) {
        d.work = 0;
        this.finishWork(d);
      }
      return;
    }
    if (d.pi < d.path.length) {
      this.startStep(d);
      return;
    }
    const t = d.task;
    if (t) {
      if (t.kind === 'dig') this.doDig(d, t);
      else if (t.kind === 'haul') this.doHaul(d);
      else if (t.kind === 'lift') this.doLift(d, t);
      else if (t.kind === 'visit' || t.kind === 'leave') this.doVisit(d, t);
      else this.doSupply(d, t);
      return;
    }
    d.act = A_IDLE;
    if (d.visitor) return;
    d.wait -= dt;
    if (d.wait > 0) return;
    // Nothing has changed since it last looked in vain: no use looking again, yet.
    if (d.seen === this.workVersion && this.time - d.seenAt < 20) {
      d.wait = 0.5;
      return;
    }
    this.findWork(d);
  }

  // ---- newcomers ---------------------------------------------------------------------------------------

  /** Where newcomers come from: the far end of the road. */
  private roadEnd(): [number, number, number] | null {
    return this.nav.nearestStand(GATE_X, GROUND, WZ - 4, 8);
  }

  private sendVisitor(): void {
    const at = this.roadEnd();
    if (!at) return;
    const v = this.makeDwarf(at[0], at[1], at[2]);
    v.visitor = true;
    v.task = { kind: 'visit', cell: -1, need: null, stage: 0 };
    const f = this.nav.pathTo(v.x, v.y, v.z, GATE_X, GROUND, GATE_Z + 1, false, 40000);
    if (!f) return;
    v.path = f.path;
    this.visitor = v;
  }

  private doVisit(v: Dwarf, t: Task): void {
    if (t.kind === 'leave') {
      this.visitor = null;
      return;
    }
    if (t.stage === 0) {
      // At the gate.
      t.stage = 1;
      v.face = Math.PI;
      this.knocking = true;
      this.knockLeft = DWARF.knockWait;
      this.events.push({ type: 'knock' });
    }
  }

  /** Let the one at the gate in, or send them away. */
  answer(accept: boolean): void {
    const v = this.visitor;
    if (!v || !this.knocking) return;
    this.knocking = false;
    if (accept && this.dwarfs.length < DWARF.max) {
      v.visitor = false;
      v.task = null;
      v.path = [];
      v.wait = 0.5;
      this.visitor = null;
      this.dwarfs.push(v);
      this.events.push({ type: 'join', name: v.name });
      return;
    }
    this.events.push({ type: 'left', name: v.name });
    v.task = { kind: 'leave', cell: -1, need: null, stage: 0 };
    const at = this.roadEnd();
    const f = at ? this.nav.pathTo(v.x, v.y, v.z, at[0], at[1], at[2], false, 40000) : null;
    v.path = f ? f.path : [];
    v.pi = 0;
  }

  // ---- traders -----------------------------------------------------------------------------------------

  /** One of the valley folk sets out up the road for a free place at the market. */
  private sendTrader(m: Struct): void {
    const at = this.roadEnd();
    if (!at) return;
    let spot = -1;
    for (let k = 0; k < MARKET.spots; k++) {
      const i = (this.stallTurn + k) % MARKET.spots;
      if (!this.traders.some((t) => t.spot === i && t.state < 2)) {
        spot = i;
        break;
      }
    }
    if (spot < 0) return;
    const st = this.stall(m, spot);
    const f = this.nav.pathTo(at[0], at[1], at[2], st.x, m.y, st.z, false, 60000);
    if (!f) {
      if (this.time - this.lastHint > 90) {
        this.lastHint = this.time;
        this.events.push({ type: 'hint', what: 'road' });
      }
      return;
    }
    this.stallTurn = (spot + 1) % MARKET.spots;
    this.traders.push({
      id: this.nextId++, look: this.rng.int(1 << 30), spot, state: 0, t: 0,
      x: at[0], y: at[1], z: at[2], fx: at[0], fy: at[1], fz: at[2], mt: 0, md: 0,
      rx: at[0] + 0.5, ry: at[1], rz: at[2] + 0.5, ox: at[0] + 0.5, oy: at[1], oz: at[2] + 0.5,
      face: Math.PI, path: f.path, pi: 0,
    });
  }

  /** Pack up and go back down the road. */
  private sendHome(t: Trader): void {
    t.state = 2;
    const at = this.roadEnd();
    const f = at ? this.nav.pathTo(t.x, t.y, t.z, at[0], at[1], at[2], false, 60000) : null;
    t.path = f ? f.path : [];
    t.pi = 0;
  }

  /** Move a trader on. False when it has gone. */
  private updateTrader(t: Trader, dt: number): boolean {
    const m = this.market;
    t.ox = t.rx;
    t.oy = t.ry;
    t.oz = t.rz;
    if (this.stepping(t, dt)) return true;
    if (t.state === 1) {
      t.t -= dt;
      if (t.t <= 0 || !m || !m.open) {
        this.sendHome(t);
        this.events.push({ type: 'trader', came: false });
        this.structVersion++;
      }
      return true;
    }
    if (t.pi >= t.path.length) {
      if (t.state === 2 || !m) return false;
      // At its place: up goes the table.
      t.state = 1;
      t.t = MARKET.stay;
      t.face = this.stall(m, t.spot).face;
      this.events.push({ type: 'trader', came: true });
      this.structVersion++;
      return true;
    }
    const key = t.path[t.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    if (!this.nav.canStep(t.x, t.y, t.z, tx, ty, tz) || this.nav.rungFor(t.x, t.y, t.z, tx, ty, tz) >= 0) {
      // The way has changed under its feet: another, or home.
      if (t.state === 0 && m) {
        const st = this.stall(m, t.spot);
        const f = this.nav.pathTo(t.x, t.y, t.z, st.x, m.y, st.z, false, 60000);
        if (f) {
          t.path = f.path;
          t.pi = 0;
          return true;
        }
      }
      this.sendHome(t);
      return t.path.length > 0;
    }
    t.fx = t.x;
    t.fy = t.y;
    t.fz = t.z;
    t.x = tx;
    t.y = ty;
    t.z = tz;
    t.pi++;
    t.mt = 0;
    t.md = (ty !== t.fy ? 1.3 : tx !== t.fx && tz !== t.fz ? 1.414 : 1) / MARKET.walk;
    t.face = Math.atan2(tx - t.fx, tz - t.fz);
    return true;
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
        d.hails === 0 && this.rng.next() < 0.5 ? HAIL_FIRST
        : this.rng.next() < 0.45 ? HAIL
        : !t ? HAIL_IDLE
        : t.kind === 'dig' ? HAIL_DIG
        : t.kind === 'haul' ? HAIL_CARRY
        : t.kind === 'build' || t.kind === 'works' || t.kind === 'craft' ? HAIL_BUILD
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
    let bare = false, cells = 0, stone = 0;
    for (const p of this.piles.values()) {
      if (p.closing) continue;
      cells++;
      if (p.n === 0) bare = true;
      else {
        if (p.kind === R_STONE) stone++;
        if (p.n < PILE) this.room[p.kind] = 1;
      }
    }
    this.stoneCells = stone;
    this.stoneMax = Math.ceil(cells / 2);
    if (bare) {
      for (let k = 1; k < R_COUNT; k++) this.room[k] = 1;
      if (stone < this.stoneMax) this.room[R_STONE] = 1;
    }
  }

  private tipOut(d: Dwarf): void {
    d.load -= d.pack[R_STONE];
    d.pack[R_STONE] = 0;
  }

  /** Once a second: the furnaces, the benches, the lights, the market. */
  private services(): void {
    this.takeStock();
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
      for (const [kind, n] of PIECES[plan.piece].cost) {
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
        if (this.total[kind] >= n) continue;
        paid = false;
        lack |= 1 << kind;
      }
      if (paid) doable++;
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
      if (this.craftWant(i) <= 0) continue;
      wanted = true;
      if (this.planned[RECIPES[i].out] > 0 || RECIPES[i].out === R_LADDER) short = true;
    }
    let bench = false;
    for (const s of this.structs.values()) {
      if (!s.built || s.kind === 'market') continue;
      if (s.kind === 'furnace') {
        if (s.on && s.ore > 0 && s.coal > 0 && s.iron < FURNACE_CFG.plate) {
          s.t += 1;
          if (s.t >= FURNACE_CFG.smelt) {
            s.t = 0;
            s.ore--;
            s.coal--;
            s.iron++;
            this.total[R_IRON]++;
            this.eachBase(s, (x, z) => this.stores.set(x, s.y, z, true));
            this.storeVersion++;
            this.structVersion++;
            this.events.push({ type: 'smelt' });
          }
        }
        this.setLit(s, s.on && s.ore > 0 && s.coal > 0 && s.iron < FURNACE_CFG.plate);
        this.siteCells(s, s.remove || (s.on && (s.ore <= FURNACE_CFG.feedAt || s.coal <= FURNACE_CFG.feedAt)));
      } else if (s.kind === 'bench') {
        bench = true;
        this.siteCells(s, s.remove || wanted);
      } else if (s.remove) {
        this.siteCells(s, this.yardEmpty(s));
      }
    }
    // Something is wanted that only a bench makes, and there is none - or no wood for ladders.
    if (short && this.time - this.lastHint > 120) {
      // Wood that is spoken for is wood on its way to the bench: only none at all is worth saying.
      const wood = this.total[R_WOOD] >= 2 || this.dwarfs.some((d) => d.pack[R_WOOD] >= 2);
      const what = !bench ? 'bench' : this.time - this.ladderWant < 3 && !wood && this.total[R_LADDER] <= 0 ? 'wood' : '';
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
      }
      if (open && this.time >= this.nextTrader) {
        this.nextTrader = this.time + MARKET.every;
        this.sendTrader(m);
      }
    }
  }

  /** Move everything on by one step of time. */
  tick(dt: number): void {
    this.time += dt;
    this.searchNodes = 0;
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
    // The gate swings: open when it is not shut, and for any dwarf of the hold who comes up to it.
    let want = this.gateShut ? 0 : 1;
    if (!want) {
      for (const d of this.dwarfs) {
        if (Math.abs(d.rx - DOOR_X) < 2.2 && d.rz > GATE_Z - 3.4 && d.rz < GATE_Z + 2.6 && Math.abs(d.ry - GROUND) < 2.5) {
          want = 1;
          break;
        }
      }
    }
    if (this.gateSwing !== want) this.gateSwing = want > this.gateSwing ? Math.min(1, this.gateSwing + dt * 1.5) : Math.max(0, this.gateSwing - dt * 1.1);
    this.second += dt;
    if (this.second >= 1) {
      this.second -= 1;
      this.services();
    }
    // Whoever was first last time is last this time, so that none goes short of its turn to look for work.
    const n = this.dwarfs.length;
    this.turn++;
    for (let i = 0; i < n; i++) this.updateDwarf(this.dwarfs[(i + this.turn) % n], dt);
    for (let i = this.traders.length - 1; i >= 0; i--) if (!this.updateTrader(this.traders[i], dt)) this.traders.splice(i, 1);
    this.half += dt;
    if (this.half >= 0.5) {
      this.half -= 0.5;
      this.hail();
    }
    // Someone new at the gate, every so often.
    const v = this.visitor;
    if (v) {
      this.updateDwarf(v, dt);
      if (this.knocking) {
        this.knockLeft -= dt;
        if (this.knockLeft <= 0) this.answer(false);
      }
    } else if (this.time >= this.nextKnock) {
      this.nextKnock = this.time + DWARF.knockEvery;
      if (this.dwarfs.length < DWARF.max) this.sendVisitor();
    }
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
    if (!t) return d.load >= DWARF.pack ? 'Pack full, nowhere to put it' : 'Idle';
    switch (t.kind) {
      case 'dig':
        return t.lift ? (d.up ? 'Digging from shoulders' : 'Waiting for a lift') : d.act === A_DIG ? 'Digging' : 'Going to dig';
      case 'build':
      case 'works':
        return t.stage === 0 ? 'Fetching materials' : 'Building';
      case 'raze':
        return 'Taking down';
      case 'feed':
        return 'Feeding the furnace';
      case 'fuel':
        return 'Filling a light';
      case 'craft':
        return t.stage === 0 ? 'Fetching materials' : `Making ${RES_NAME[RECIPES[t.recipe ?? 0].out].toLowerCase()}`;
      case 'haul':
        return 'Carrying to the stores';
      case 'ladders':
        return 'Fetching ladders';
      case 'lift':
        return t.stage === 0 ? 'Going to lift' : 'Lifting';
      default:
        return 'At the gate';
    }
  }

  /** Throw away every claim and promise: used after a game is read back. */
  resetClaims(): void {
    this.claims.clear();
    this.spots.clear();
    this.calls.clear();
    this.reserved.fill(0);
  }

  /** For reading a game back: put a dwarf in. */
  restoreDwarf(name: string, look: number, x: number, y: number, z: number, pack: number[]): Dwarf {
    const d = this.makeDwarf(x, y, z);
    d.name = name;
    d.look = look;
    for (let k = 0; k < R_COUNT; k++) {
      d.pack[k] = pack[k] ?? 0;
      d.load += d.pack[k];
    }
    this.dwarfs.push(d);
    return d;
  }

  /** For reading a game back: what lies on a place in a stockpile. The stockpile itself is put back first. */
  restorePile(key: number, kind: number, n: number, closing: boolean): void {
    this.piles.set(key, { kind, n, closing });
    this.stores.set(keyX(key), keyY(key), keyZ(key), true);
    if (n > 0) this.total[kind] += n;
    this.storeVersion++;
  }

  /** For reading a game back: a light and its fuel. */
  restoreLight(key: number, l: Light): void {
    this.lights.set(key, l);
  }

  /** For reading a game back: something big, planned or standing. Its cells are in the world already. */
  restoreStruct(kind: StructKind, x: number, y: number, z: number, dir: number, built: boolean, remove: boolean, ore: number, coal: number, iron: number, t: number, on: boolean): Struct {
    const s = this.newStruct(kind, x, y, z, dir);
    s.built = built;
    s.remove = remove;
    s.ore = ore;
    s.coal = coal;
    s.iron = iron;
    s.t = t;
    s.on = on;
    if (kind === 'market') {
      this.planWalls(s);
    } else if (!built) {
      this.siteCells(s, true);
    } else if (kind === 'yard') {
      this.eachBase(s, (px, pz) => {
        this.piles.set(cellKey(px, y, pz), { kind: -1, n: 0, closing: remove });
        this.stores.set(px, y, pz, true);
      });
    } else if (kind === 'furnace') {
      this.total[R_IRON] += iron;
      if (iron > 0) this.eachBase(s, (px, pz) => this.stores.set(px, y, pz, true));
      s.lit = (this.world.get(x, y + 1, z) & 0x7f) === WORKS_LIT;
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
