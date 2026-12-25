// The game itself: the mountain, the dwarfs, what they have been told to do, and what they have laid by.
// Nothing in here knows about the screen; it can be run headless (scripts/simtest.ts).
import {
  AIR, BLOCK, BUSH, CAVERN, CLIMB, DIGGABLE, DUG, FIRE, FURNACE, GATEWORK, GATE_SHUT, HARD, LADDER, LANTERN, LANTERN_OUT, NATURAL, OPAQUE, PASS,
  PILLAR, RUBBLE, RUNE, R_COAL, R_COUNT, R_GOLD, R_IRON, R_ORE, R_STONE, SCAFFOLD, SOLID, STAIRS, STAIR_DX, STAIR_DZ, TORCH, TORCH_OUT, TREE, YIELD,
  base, isDug, isVoid,
} from './blocks';
import {
  CAMP_X, CAMP_Z, DWARF, FURNACE_CFG, GATE_X, GATE_Z, GROUND, LIGHT_CFG, MARK_MAX, PIECES, PILE, START_STORES, WX, WY, WZ, cellKey, keyX, keyY,
  keyZ, type PieceId,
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

export type TaskKind = 'dig' | 'build' | 'feed' | 'fuel' | 'haul' | 'visit' | 'leave';

export interface Task {
  kind: TaskKind;
  /** The cell worked on. */
  cell: number;
  /** What must be in the pack before the work can be done, by kind of thing. */
  need: number[] | null;
  /** 0 fetching, 1 on the way, 2 at work. */
  stage: number;
}

export interface Dwarf {
  id: number;
  name: string;
  /** A number its looks are made from. */
  look: number;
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
  /** How things stood when it last looked in vain, and when that was. */
  seen: number;
  seenAt: number;
  stun: number;
  /** A count that runs while it works, for the swing of the pick. */
  swing: number;
  visitor: boolean;
}

export interface BuildPlan {
  piece: PieceId;
  /** The block that goes there. */
  id: number;
}

export interface Furnace {
  ore: number;
  coal: number;
  /** Bars lying on the plate. */
  iron: number;
  t: number;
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
  | { type: 'fall'; x: number; y: number; z: number; first: boolean }
  | { type: 'land'; x: number; y: number; z: number }
  | { type: 'cavern'; x: number; y: number; z: number }
  | { type: 'knock' }
  | { type: 'join'; name: string }
  | { type: 'left'; name: string }
  | { type: 'unlock' }
  | { type: 'gate'; shut: boolean }
  | { type: 'smelt' }
  | { type: 'out'; x: number; y: number; z: number }
  | { type: 'full' }
  | { type: 'depth'; depth: number };

const NAMES = [
  'Borrik', 'Dagna', 'Hroth', 'Kelda', 'Ulfa', 'Torvald', 'Brynja', 'Eikin', 'Grettir', 'Halla', 'Ingmar', 'Jorunn', 'Ketil', 'Lofn', 'Mundi',
  'Nanna', 'Orm', 'Ragna', 'Skadi', 'Tova', 'Ulrik', 'Vigdis', 'Yngvar', 'Asta', 'Bodil', 'Dyri', 'Embla', 'Gudrun', 'Hakon', 'Idunn', 'Sindri',
  'Thrand', 'Runa', 'Svala', 'Geir', 'Alfhild', 'Brand', 'Eydis', 'Frodi', 'Gisla',
];

/** The cells a dwarf can reach with a pick from where it stands, the handiest first: dx, dy, dz. */
const REACH: number[] = [];
for (const dy of [1, 0, 2, 3, -1]) {
  const ring: number[][] = [];
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (!(dy <= 1 && dx === 0 && dz === 0)) ring.push([dx, dy, dz]);
  ring.sort((a, b) => Math.abs(a[0]) + Math.abs(a[2]) - Math.abs(b[0]) - Math.abs(b[2]));
  for (const r of ring) REACH.push(r[0], r[1], r[2]);
}
// The rock under its own feet comes last of all, and only where there is no other way to get at it.
REACH.push(0, -1, 0);
const SIDE_X = [1, -1, 0, 0];
const SIDE_Z = [0, 0, 1, -1];
/** Places a search may look at in one step of time, over all dwarfs. */
const SEARCH_BUDGET = 9000;
const NB = [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1];

const near = (key: number, d: { x: number; y: number; z: number }): number => Math.abs(keyX(key) - d.x) + Math.abs(keyZ(key) - d.z) + Math.abs(keyY(key) - d.y) * 1.5;
const isLight = (b: number): boolean => b === TORCH || b === LANTERN || b === TORCH_OUT || b === LANTERN_OUT;
const isRig = (b: number): boolean => b === LADDER || b === SCAFFOLD;
/** Nothing stands in it that would be in the way of what is built or laid there: open air, or low growth. */
const isBare = (id: number): boolean => (id & 0x7f) === AIR || (id & 0x7f) === BUSH;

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
const removable = (id: number): boolean => DIGGABLE[id] === 1 || (isVoid(id) && (isLight(id & 0x7f) || isRig(id & 0x7f)));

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

export class Game {
  readonly world: World;
  readonly nav: Nav;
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
  /** Places a dwarf is wanted at: things to build, furnaces to feed, lights to fill. */
  readonly sites = new MarkSet(() => this.workVersion++);
  /** Marked for taking away, and not a cube of rock (so the mark has to be drawn some other way). */
  readonly removals = new Set<number>();

  // What there is.
  readonly piles = new Map<number, Pile>();
  /** Where things can be fetched from: stockpile cells, and furnaces with bars on the plate. */
  readonly stores = new MarkSet(() => this.workVersion++);
  readonly total = new Int32Array(R_COUNT);
  readonly reserved = new Int32Array(R_COUNT);
  readonly furnaces = new Map<number, Furnace>();
  readonly lights = new Map<number, Light>();
  private readonly scaffolds = new Map<number, number>();

  private readonly claims = new Map<number, number>();
  private readonly spots = new Map<number, number>();
  events: GameEvent[] = [];
  /** The camera may go inside. */
  unlocked = false;
  /** The gate is shut: the dwarfs push through it, daylight and the king do not. */
  gateShut = false;
  /** How far the leaves stand open, 0..1: they swing to for the one who shuts them, and open for a dwarf who comes up to them. */
  gateSwing = 1;
  king: King = { name: '', look: 0, x: DOOR_X, y: GROUND, z: DOOR_Z, face: Math.PI, stride: 0, pace: 0 };
  /** Coal kept back from the furnaces, so that smelting never puts the lights out. */
  keptCoal = 0;
  /** The lowest level dug to, in levels below the gate. */
  deepest = 0;
  /** How far in from the gate the digging has got, in cells: ten of them open the mountain to the camera. */
  reach = 0;
  dug = 0;
  /** Counts up whenever plans or stores change, for whoever draws them. */
  planVersion = 0;
  storeVersion = 0;

  private nextId = 1;
  /** Which kinds of thing the stockpiles still have room for. */
  private readonly room = new Uint8Array(R_COUNT).fill(1);
  /** Counts up whenever anything changes that could make work for an idle dwarf. */
  private workVersion = 0;
  private turn = 0;
  private stoneCells = 0;
  private stoneMax = 3;
  /** Set by a search that passed work it could not take because someone else was at it. */
  private sawBusy = false;
  /** For each kind of search: how many, places looked at, and how many found nothing. */
  readonly searchLog: Record<string, number[]> = {};
  private readonly revealQ: number[] = [];
  private revealHead = 0;
  private second = 0;
  private lastFull = -100;
  private searchNodes = 0;

  // What the search goals look at.
  private seeker!: Dwarf;
  private seekNeed: number[] = [];
  private hit = 0;
  private readonly goalJob: GoalFn;
  private readonly goalSource: GoalFn;
  private readonly goalDrop: GoalFn;

  constructor(readonly seed: number, fresh = true) {
    this.world = new World(seed);
    this.nav = new Nav(this.world);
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
    if (fresh) this.settle();
  }

  // ---- the beginning -----------------------------------------------------------------------------------

  /** The gate in the cliff, the fire before it, a few stores and five dwarfs. */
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
    // The camp.
    w.set(CAMP_X, y0, CAMP_Z, FIRE);
    for (let z = CAMP_Z - 1; z <= CAMP_Z + 1; z++) for (let x = CAMP_X + 3; x <= CAMP_X + 5; x++) this.addPile(x, y0, z);
    this.takeStock();
    let i = 0;
    for (const [kind, n] of START_STORES) {
      const p = this.piles.get(cellKey(CAMP_X + 3 + i, y0, CAMP_Z - 1))!;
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
      wait: this.rng.next() * 0.6, fails: 0, seen: -1, seenAt: 0, stun: 0, swing: 0, visitor: false,
    };
  }

  // ---- when the world changes --------------------------------------------------------------------------

  private changed(x: number, y: number, z: number, was: number, now: number): void {
    const key = cellKey(x, y, z);
    this.workVersion++;
    if (!OPAQUE[now] && OPAQUE[was]) {
      // Opening a cell may break into a hollow nobody knew of.
      for (let i = 0; i < 18; i += 3) {
        const nx = x + NB[i], ny = y + NB[i + 1], nz = z + NB[i + 2];
        if ((this.world.get(nx, ny, nz) & 0x7f) === CAVERN) this.openCavern(nx, ny, nz);
      }
    }
    const wasSolid = SOLID[was] === 1, nowSolid = SOLID[now] === 1;
    if (wasSolid !== nowSolid) this.support.disturb(x, y, z);
    if (!nowSolid) {
      if (wasSolid) {
        this.dropPile(cellKey(x, y + 1, z));
        // What grew on it goes with it.
        const up = this.world.get(x, y + 1, z) & 0x7f;
        if (up === TREE || up === BUSH) this.world.set(x, y + 1, z, AIR);
      }
      if ((now & 0x7f) === AIR) {
        this.world.dig.set(x, y, z, false);
        this.removals.delete(key);
      }
      if (isDug(now) && !isDug(was)) this.noteDug(x, y, z);
    } else {
      this.dropPile(key);
    }
    if (was === FURNACE && now !== FURNACE) {
      const f = this.furnaces.get(key);
      if (f) this.total[R_IRON] -= f.iron;
      this.furnaces.delete(key);
      this.sites.set(x, y, z, false);
      this.stores.set(x, y, z, false);
      this.storeVersion++;
    } else if (now === FURNACE && was !== FURNACE) {
      this.furnaces.set(key, { ore: 0, coal: 0, iron: 0, t: 0 });
    }
    if (isVoid(was) && isLight(was & 0x7f) && !(isVoid(now) && isLight(now & 0x7f))) {
      this.lights.delete(key);
      this.sites.set(x, y, z, false);
    }
    if (isVoid(was) && (was & 0x7f) === SCAFFOLD && (now & 0x7f) !== SCAFFOLD) this.scaffolds.delete(key);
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

  private addPile(x: number, y: number, z: number): boolean {
    const key = cellKey(x, y, z);
    const id = this.world.get(x, y, z);
    if (this.piles.has(key) || !PASS[id] || !isBare(id) || !SOLID[this.world.get(x, y - 1, z)]) return false;
    if ((id & 0x7f) === BUSH) this.world.set(x, y, z, AIR);
    this.piles.set(key, { kind: -1, n: 0, closing: false });
    this.stores.set(x, y, z, true);
    this.storeVersion++;
    return true;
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
        if (this.world.dig.set(x, y, z, true)) n++;
      }
    });
    if (n) this.workVersion++;
    return n;
  }

  /** Mark what the dwarfs made - masonry, ladders, lights - to be taken away; and close stockpiles. */
  markRemove(b: Box): number {
    let n = 0;
    this.eachCell(b, (x, y, z) => {
      const id = this.world.get(x, y, z);
      const key = cellKey(x, y, z);
      const p = this.piles.get(key);
      if (p) {
        if (p.n === 0) this.dropPile(key);
        else p.closing = true;
        n++;
      }
      if (NATURAL[id] || id === RUBBLE || !removable(id)) return;
      if (this.world.dig.set(x, y, z, true)) {
        n++;
        if (id !== BLOCK) this.removals.add(key);
      }
    });
    if (n) {
      this.planVersion++;
      this.workVersion++;
    }
    return n;
  }

  /** Take back whatever has been asked for in a box: digging, building, taking away. */
  cancel(b: Box): number {
    let n = 0;
    this.eachCell(b, (x, y, z) => {
      const key = cellKey(x, y, z);
      if (this.world.dig.set(x, y, z, false)) {
        n++;
        this.removals.delete(key);
        this.carve.delete(key);
      }
      if (this.builds.delete(key)) {
        this.sites.set(x, y, z, false);
        n++;
      }
      const p = this.piles.get(key);
      if (p?.closing) p.closing = false;
    });
    if (n) {
      this.planVersion++;
      this.workVersion++;
    }
    return n;
  }

  /** Plan a piece in each open cell of a box. `dir` is the way stairs climb. */
  planBuild(piece: PieceId, b: Box, dir = 0): number {
    let n = 0;
    const id = piece === 'block' ? BLOCK : piece === 'pillar' ? PILLAR : piece === 'stairs' ? STAIRS + dir : piece === 'furnace' ? FURNACE : piece === 'torch' ? TORCH : LANTERN;
    this.eachCell(b, (x, y, z) => {
      const here = this.world.get(x, y, z);
      const key = cellKey(x, y, z);
      // An open cell, or one that will be open once it has been dug.
      const open = PASS[here] && (here & 0x7f) === AIR;
      if (!open && !this.world.dig.has(x, y, z)) return;
      if (this.piles.has(key)) return;
      this.builds.set(key, { piece, id });
      this.sites.set(x, y, z, true);
      n++;
    });
    if (n) {
      this.planVersion++;
      this.workVersion++;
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
          if (SOLID[here] || (here & 0x7f) === CAVERN) {
            if (DIGGABLE[here] || (here & 0x7f) === CAVERN) {
              this.world.dig.set(sx, sy, sz, true);
              this.carve.set(key, L.stairs);
              count++;
            }
          } else if (((here & 0x7f) === AIR || (here & 0x7f) === BUSH) && !this.piles.has(key)) {
            this.builds.set(key, { piece: 'stairs', id: L.stairs });
            this.sites.set(sx, sy, sz, true);
            count++;
            // A step in the open has to stand on something: masonry under it, down to the ground.
            for (let k = 1; k <= 16; k++) {
              const under = this.world.get(sx, sy - k, sz);
              if ((under & 0x7f) !== AIR || !PASS[under] || sy - k < 2) break;
              const uk = cellKey(sx, sy - k, sz);
              if (this.piles.has(uk)) break;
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
      this.workVersion++;
    }
    return count;
  }

  /** Make every floor cell in a box a place to lay things by. */
  addStockpile(b: Box): number {
    let n = 0;
    this.eachCell(b, (x, y, z) => {
      if (!this.builds.has(cellKey(x, y, z)) && this.addPile(x, y, z)) n++;
    });
    return n;
  }

  /** Can a piece be set in this cell as things stand? */
  canPlace(plan: BuildPlan, x: number, y: number, z: number): boolean {
    const w = this.world;
    const here = w.get(x, y, z);
    if (!PASS[here] || !isBare(here)) return false;
    if (SOLID[w.get(x, y - 1, z)]) return true;
    if (plan.piece === 'pillar' || plan.piece === 'furnace' || plan.piece === 'stairs') return false;
    for (let i = 0; i < 18; i += 3) if (SOLID[w.get(x + NB[i], y + NB[i + 1], z + NB[i + 2])]) return true;
    return false;
  }

  // ---- finding work ------------------------------------------------------------------------------------

  private someoneOn(x: number, y: number, z: number, but: Dwarf): boolean {
    for (const d of this.dwarfs) if (d !== but && d.x === x && d.z === z && d.y === y + 1) return true;
    return false;
  }

  private someoneIn(x: number, y: number, z: number, but: Dwarf | null): boolean {
    for (const d of this.dwarfs) if (d !== but && d.x === x && d.z === z && (d.y === y || d.y + 1 === y)) return true;
    const v = this.visitor;
    return !!v && v.x === x && v.z === z && (v.y === y || v.y + 1 === y);
  }

  /** May this dwarf dig this cell now? */
  private digOk(x: number, y: number, z: number, d: Dwarf): boolean {
    const w = this.world;
    if (!w.dig.has(x, y, z)) return false;
    const id = w.get(x, y, z);
    if (!removable(id)) return false;
    const c = this.claims.get(cellKey(x, y, z));
    if (c !== undefined && c !== d.id) {
      this.sawBusy = true;
      return false;
    }
    if (isVoid(id)) return true;
    // Some side of it has to be open to get a pick at.
    let open = false;
    for (let i = 0; i < 18; i += 3) {
      if (PASS[w.get(x + NB[i], y + NB[i + 1], z + NB[i + 2])]) {
        open = true;
        break;
      }
    }
    if (!open) return false;
    if (this.someoneOn(x, y, z, d)) {
      this.sawBusy = true;
      return false;
    }
    return true;
  }

  /**
   * May a dwarf standing at (x, y, z) cut the rock from under its own feet? Only where that leaves it
   * something to stand on or hang from, or in a shaft, where there is no getting at it from the side.
   */
  private underOk(x: number, y: number, z: number): boolean {
    const w = this.world;
    if (this.carve.has(cellKey(x, y - 1, z)) || CLIMB[w.get(x, y, z)]) return true;
    for (let i = 0; i < 4; i++) if (PASS[w.get(x + SIDE_X[i], y, z + SIDE_Z[i])]) return false;
    return true;
  }

  /** The handiest cell to dig from a place, as a cell key, or -1. */
  private digFrom(x: number, y: number, z: number, d: Dwarf): number {
    if (!this.world.dig.near(x - 1, y - 1, z - 1, x + 1, y + 3, z + 1)) return -1;
    const last = REACH.length - 3;
    for (let i = 0; i < last; i += 3) {
      const tx = x + REACH[i], ty = y + REACH[i + 1], tz = z + REACH[i + 2];
      if (this.digOk(tx, ty, tz, d)) return cellKey(tx, ty, tz);
    }
    if (this.digOk(x, y - 1, z, d) && this.underOk(x, y, z)) return cellKey(x, y - 1, z);
    return -1;
  }

  /** Is there something that wants doing at this cell, that this dwarf can do? 0 no, 2 build, 3 feed, 4 fuel. */
  private siteOk(x: number, y: number, z: number, d: Dwarf): number {
    if (!this.sites.has(x, y, z)) return 0;
    const key = cellKey(x, y, z);
    const c = this.claims.get(key);
    if (c !== undefined && c !== d.id) {
      this.sawBusy = true;
      return 0;
    }
    const plan = this.builds.get(key);
    if (plan) {
      if (!this.canPlace(plan, x, y, z)) return 0;
      for (const [kind, n] of PIECES[plan.piece].cost) if (d.pack[kind] + this.avail(kind) < n) return 0;
      return 2;
    }
    const f = this.furnaces.get(key);
    if (f) {
      // It is fed when either side runs low - but only if there is, or will be, both ore and coal to burn.
      const ore = d.pack[R_ORE] + this.avail(R_ORE), coal = d.pack[R_COAL] + this.spareCoal();
      if (f.ore + ore <= 0 || f.coal + coal <= 0 || f.iron >= FURNACE_CFG.plate) return 0;
      return (f.ore <= FURNACE_CFG.feedAt && ore > 0) || (f.coal <= FURNACE_CFG.feedAt && coal > 0) ? 3 : 0;
    }
    const l = this.lights.get(key);
    if (l && this.lightWants(l) && d.pack[R_COAL] + this.avail(R_COAL) > 0) return 4;
    return 0;
  }

  /** The goal of a dwarf looking for work: is there any to be done from here? */
  private jobAt(x: number, y: number, z: number): number {
    const d = this.seeker;
    const o = this.spots.get(cellKey(x, y, z));
    if (o !== undefined && o !== d.id) {
      if (this.world.dig.near(x - 1, y - 1, z - 1, x + 1, y + 3, z + 1) || this.sites.near(x - 1, y - 1, z - 1, x + 1, y + 3, z + 1)) this.sawBusy = true;
      return 0;
    }
    const t = this.digFrom(x, y, z, d);
    if (t >= 0) {
      this.hit = t;
      return 1;
    }
    if (this.sites.near(x - 1, y - 1, z - 1, x + 1, y + 3, z + 1)) {
      for (let i = 0; i < REACH.length - 3; i += 3) {
        const tx = x + REACH[i], ty = y + REACH[i + 1], tz = z + REACH[i + 2];
        const k = this.siteOk(tx, ty, tz, d);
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
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!this.stores.has(x + dx, y + dy, z + dz)) continue;
      const key = cellKey(x + dx, y + dy, z + dz);
      const p = this.piles.get(key);
      if (p) {
        if (p.n > 0 && need[p.kind] > d.pack[p.kind]) {
          this.hit = key;
          return 1;
        }
        continue;
      }
      const f = this.furnaces.get(key);
      if (f && f.iron > 0 && need[R_IRON] > d.pack[R_IRON]) {
        this.hit = key;
        return 1;
      }
    }
    return 0;
  }

  /** The goal of a dwarf with a full pack: is there a pile next to here that will take some of it? */
  private dropAt(x: number, y: number, z: number): number {
    if (!this.stores.near(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1)) return 0;
    const d = this.seeker;
    let empty = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const key = cellKey(x + dx, y + dy, z + dz);
      const p = this.piles.get(key);
      if (!p || p.closing) continue;
      if (p.n > 0 && p.n < PILE && d.pack[p.kind] > 0) {
        this.hit = key;
        return 1;
      }
      if (p.n === 0 && !empty) empty = key;
    }
    // A bare cell takes anything worth keeping - and stone only while stone has less than its half of them.
    if (empty && (d.load > d.pack[R_STONE] || (d.pack[R_STONE] > 0 && this.stoneCells < this.stoneMax))) {
      this.hit = empty;
      return 1;
    }
    return 0;
  }

  private dropTask(d: Dwarf): void {
    const t = d.task;
    if (t && t.cell >= 0 && this.claims.get(t.cell) === d.id) this.claims.delete(t.cell);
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
    if (d.task) this.workVersion++;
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

  /**
   * The way to somewhere the goal accepts: first by what lies close to the straight way, then by any way
   * on foot, and last by ladder and scaffold. `busy` says that looking further is no use just now.
   */
  private wayTo(d: Dwarf, goal: GoalFn, what: string, a: MarkSet, b: MarkSet | null, skip: number, wide: boolean): Found | null {
    this.sawBusy = false;
    let f = wide ? this.seek(d, goal, false, 10000, what, false, null) : this.seek(d, goal, false, 5000, what, true, a, b, skip);
    if (f || this.sawBusy) return f;
    if (!wide) {
      f = this.seek(d, goal, false, 10000, what, false, a, b, skip);
      if (f || this.sawBusy) return f;
    }
    return this.seek(d, goal, true, 5000, what, false, a, b, skip);
  }

  private takeSpot(d: Dwarf, path: number[]): void {
    if (d.spot >= 0 && this.spots.get(d.spot) === d.id) this.spots.delete(d.spot);
    d.spot = path.length ? path[path.length - 1] : cellKey(d.x, d.y, d.z);
    this.spots.set(d.spot, d.id);
  }

  private findWork(d: Dwarf): void {
    if (d.load >= DWARF.pack) {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return;
    }
    const w = this.world;
    if (w.dig.total > 0 || this.sites.total > 0) {
      // Enough looking has been done for this step of time: next time, then.
      if (this.searchNodes >= SEARCH_BUDGET) return;
      this.seeker = d;
      // Every fourth try it looks all round, in case what is nearest as the crow flies cannot be got at.
      const f = this.wayTo(d, this.goalJob, 'job', w.dig, this.sites, d.fails % 3, d.fails % 4 === 3);
      if (f) {
        d.fails = 0;
        const cell = this.hit;
        this.claims.set(cell, d.id);
        d.path = f.path;
        d.pi = 0;
        this.takeSpot(d, f.path);
        if (f.token === 1) {
          d.task = { kind: 'dig', cell, need: null, stage: 1 };
          return;
        }
        const need = new Array(R_COUNT).fill(0);
        let kind: TaskKind = 'build';
        if (f.token === 2) {
          for (const [k, n] of PIECES[this.builds.get(cell)!.piece].cost) need[k] = n;
        } else if (f.token === 3) {
          kind = 'feed';
          const fu = this.furnaces.get(cell)!;
          if (fu.ore <= FURNACE_CFG.feedAt) need[R_ORE] = Math.min(4, FURNACE_CFG.hopper - fu.ore, d.pack[R_ORE] + this.avail(R_ORE));
          if (fu.coal <= FURNACE_CFG.feedAt) need[R_COAL] = Math.min(4, FURNACE_CFG.hopper - fu.coal, d.pack[R_COAL] + this.spareCoal());
        } else {
          kind = 'fuel';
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
        d.task = { kind, cell, need, stage: missing ? 0 : 1 };
        if (missing) {
          d.path = [];
          d.pi = 0;
        }
        return;
      }
      d.fails++;
    }
    d.seen = this.workVersion;
    d.seenAt = this.time;
    if (d.load > 0) {
      d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
      return;
    }
    d.wait = Math.min(6, 1 + d.fails * 0.7) + this.rng.next();
    // With nothing to do, it does not stand in the way of work that is planned.
    const k = cellKey(d.x, d.y, d.z);
    if (this.builds.has(k) || this.builds.has(k + 65536) || w.dig.has(d.x, d.y - 1, d.z)) this.stepAside(d);
  }

  /** Step off to a place that is not in the way of anything, if there is one next to it. */
  private stepAside(d: Dwarf): void {
    const nav = this.nav;
    const n = nav.steps(d.x, d.y, d.z, false);
    let pick = -1, seenFree = 0;
    for (let i = 0; i < n; i++) {
      const x = nav.nx[i], y = nav.ny[i], z = nav.nz[i];
      const k = cellKey(x, y, z);
      if (this.builds.has(k) || this.builds.has(k + 65536) || this.world.dig.has(x, y - 1, z)) continue;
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
    return Math.abs(x - d.x) <= 1 && Math.abs(z - d.z) <= 1 && y - d.y >= DWARF.reachDown && y - d.y <= DWARF.reachUp;
  }

  private faceTo(d: Dwarf, x: number, z: number): void {
    if (x !== d.x || z !== d.z) d.face = Math.atan2(x - d.x, z - d.z);
  }

  private startRig(d: Dwarf, x: number, y: number, z: number): void {
    d.act = A_RIG;
    d.work = DWARF.rig;
    d.workCell = cellKey(x, y, z);
  }

  private doDig(d: Dwarf, t: Task): void {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    if (!this.inReach(d, x, y, z) || !this.digOk(x, y, z, d)) {
      this.dropTask(d);
      return;
    }
    // Cutting the rock from under its own feet, it hangs on to something first.
    if (x === d.x && z === d.z && y === d.y - 1 && !CLIMB[this.world.get(d.x, d.y, d.z)] && !this.carve.has(t.cell)) {
      if (this.nav.bareAt(d.x, d.y, d.z)) this.startRig(d, d.x, d.y, d.z);
      else this.dropTask(d);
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
      const b = id & 0x7f;
      if (b === TORCH || b === TORCH_OUT) this.give(d, R_IRON, 1);
      else if (b === LANTERN || b === LANTERN_OUT) this.give(d, R_IRON, 2);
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
      if (kind >= 0 && (kind !== R_STONE || this.room[R_STONE])) this.give(d, kind, id === FURNACE ? 4 : id === PILLAR ? 2 : 1);
      w.set(x, y, z, AIR | DUG);
    }
    this.dug++;
    this.events.push({ type: 'dig', x, y, z, id });
  }

  /** Take from a pile or a furnace's plate what the dwarf still needs, and a little over if it is building. */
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
        if (p.closing) this.dropPile(key);
        else p.kind = -1;
      }
      this.storeVersion++;
      this.workVersion++;
      return;
    }
    const f = this.furnaces.get(key);
    if (f && f.iron > 0) {
      const n = Math.min(need[R_IRON] - d.pack[R_IRON], f.iron);
      if (n <= 0) return;
      f.iron -= n;
      this.total[R_IRON] -= n;
      this.give(d, R_IRON, n);
      const r = Math.min(d.res[R_IRON], n);
      d.res[R_IRON] -= r;
      this.reserved[R_IRON] -= r;
      if (f.iron === 0) this.stores.set(keyX(key), keyY(key), keyZ(key), false);
      this.storeVersion++;
    }
  }

  private doSupply(d: Dwarf, t: Task): void {
    const x = keyX(t.cell), y = keyY(t.cell), z = keyZ(t.cell);
    const need = t.need!;
    if (t.stage === 0) {
      let missing = false;
      for (let k = 0; k < R_COUNT; k++) if (need[k] > d.pack[k]) missing = true;
      if (!missing) {
        if (this.searchNodes >= SEARCH_BUDGET) return;
        const f = this.nav.pathTo(d.x, d.y, d.z, x, y, z, true, 9000);
        this.searchNodes += this.nav.lastNodes;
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
      const f = this.wayTo(d, this.goalSource, 'fetch', this.stores, null, 0, d.fails % 2 === 1);
      if (!f) {
        this.dropTask(d);
        d.fails++;
        d.wait = 3;
        return;
      }
      d.path = f.path;
      d.pi = 0;
      return;
    }
    if (t.stage === 1) {
      if (!this.inReach(d, x, y, z) || !this.siteOk(x, y, z, d)) {
        this.dropTask(d);
        return;
      }
      this.faceTo(d, x, z);
      d.act = A_BUILD;
      d.workCell = t.cell;
      d.work = t.kind === 'build' ? PIECES[this.builds.get(t.cell)!.piece].work : 0.8;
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
        // Somebody is standing where it goes: wait for them to move on.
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
        this.lights.set(key, { kind: plan.id, fuel: 0, burn: plan.id === TORCH ? LIGHT_CFG.torchBurn : LIGHT_CFG.lanternBurn, lit: true });
      }
      this.planVersion++;
      this.events.push({ type: 'built', x, y, z, piece: plan.piece });
    } else if (t.kind === 'feed') {
      const f = this.furnaces.get(key);
      if (f) {
        const ore = Math.min(d.pack[R_ORE], need[R_ORE], FURNACE_CFG.hopper - f.ore);
        const coal = Math.min(d.pack[R_COAL], need[R_COAL], FURNACE_CFG.hopper - f.coal);
        f.ore += ore;
        f.coal += coal;
        d.pack[R_ORE] -= ore;
        d.pack[R_COAL] -= coal;
        d.load -= ore + coal;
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
      // Whatever it takes: more of what lies there already, or anything at all on a bare cell.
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
    const f = room ? this.wayTo(d, this.goalDrop, 'drop', this.stores, null, 0, d.fails % 2 === 1) : null;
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
    d.wait = d.load >= DWARF.pack ? 6 : 0.2;
  }

  private finishWork(d: Dwarf): void {
    const t = d.task;
    if (d.act === A_RIG) {
      const x = keyX(d.workCell), y = keyY(d.workCell), z = keyZ(d.workCell);
      const here = this.world.get(x, y, z);
      if ((here & 0x7f) === AIR && PASS[here]) {
        const rig = this.nav.rigFor(x, y, z);
        this.world.set(x, y, z, rig | (here & DUG));
        if (rig === SCAFFOLD) this.scaffolds.set(d.workCell, this.time);
      }
      d.act = A_IDLE;
      return;
    }
    if (!t) {
      d.act = A_IDLE;
      return;
    }
    if (d.act === A_DIG) {
      this.digCell(d, t.cell);
      d.act = A_IDLE;
      if (d.load >= DWARF.pack) {
        this.dropTask(d);
        d.task = { kind: 'haul', cell: -1, need: null, stage: 0 };
        return;
      }
      // The next cell within reach, without taking a step.
      const next = this.nav.stands(d.x, d.y, d.z) ? this.digFrom(d.x, d.y, d.z, d) : -1;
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

  /** Begin the next step of the way, putting up a rung first if one is wanted. */
  private startStep(d: Dwarf): void {
    const key = d.path[d.pi];
    const tx = keyX(key), ty = keyY(key), tz = keyZ(key);
    const nav = this.nav, w = this.world;
    if (!nav.canStep(d.x, d.y, d.z, tx, ty, tz)) {
      // The way is not there any more.
      const t = d.task;
      if (t && (t.kind === 'visit' || t.kind === 'leave')) {
        d.path = [];
        return;
      }
      this.dropTask(d);
      d.wait = 0.3 + this.rng.next() * 0.5;
      return;
    }
    const vertical = tx === d.x && tz === d.z;
    if (vertical) {
      const here = w.get(d.x, d.y, d.z);
      if (!CLIMB[here] && (here & 0x7f) === AIR && (ty > d.y || !nav.floor(d.x, d.y, d.z))) {
        this.startRig(d, d.x, d.y, d.z);
        return;
      }
    }
    const there = w.get(tx, ty, tz);
    if (!CLIMB[there] && !nav.floor(tx, ty, tz)) {
      if ((there & 0x7f) !== AIR) {
        this.dropTask(d);
        return;
      }
      this.startRig(d, tx, ty, tz);
      return;
    }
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
      d.md = (block & 0x7c) === STAIRS ? DWARF.stairs : DWARF.step;
      d.act = A_WALK;
    } else {
      const dist = tx !== d.fx && tz !== d.fz ? 1.414 : 1;
      d.md = dist / (d.load > 0 ? DWARF.loaded : DWARF.walk);
      d.act = A_WALK;
    }
    if (!vertical) d.face = Math.atan2(tx - d.fx, tz - d.fz);
    const sk = cellKey(tx, ty, tz);
    if (this.scaffolds.has(sk)) this.scaffolds.set(sk, this.time);
  }

  private updateDwarf(d: Dwarf, dt: number): void {
    d.ox = d.rx;
    d.oy = d.ry;
    d.oz = d.rz;
    if (d.stun > 0) {
      d.stun -= dt;
      if (d.stun <= 0) d.act = A_IDLE;
      return;
    }
    if (d.md > 0) {
      d.mt += dt;
      const s = Math.min(1, d.mt / d.md);
      d.rx = d.fx + 0.5 + (d.x - d.fx) * s;
      d.rz = d.fz + 0.5 + (d.z - d.fz) * s;
      // A step up or down is taken in the first or the last half of the move, as a foot would.
      const rise = d.y - d.fy;
      d.ry = d.x === d.fx && d.z === d.fz ? d.fy + rise * s : d.fy + rise * (rise > 0 ? Math.min(1, s * 1.8) : Math.max(0, s * 1.8 - 0.8));
      if (s < 1) return;
      d.md = 0;
      d.rx = d.x + 0.5;
      d.ry = d.y;
      d.rz = d.z + 0.5;
    }
    // Nothing underfoot any more: down it goes, to the first floor or the first ladder.
    if (!this.nav.stands(d.x, d.y, d.z)) {
      const w = this.world;
      let y = d.y, fell = 0;
      if (PASS[w.get(d.x, y, d.z)] && PASS[w.get(d.x, y + 1, d.z)]) {
        while (y > 1 && !CLIMB[w.get(d.x, y, d.z)] && PASS[w.get(d.x, y - 1, d.z)] && (w.get(d.x, y - 1, d.z) & 0x7f) !== SCAFFOLD) {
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

  // ---- time --------------------------------------------------------------------------------------------

  /**
   * Which kinds of thing there is still room for in the stockpiles. Stone may lie on half the cells and no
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

  /** Once a second: the furnaces, the lights, the scaffolding. */
  private services(): void {
    this.takeStock();
    for (const [key, f] of this.furnaces) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      if (f.ore > 0 && f.coal > 0 && f.iron < FURNACE_CFG.plate) {
        f.t += 1;
        if (f.t >= FURNACE_CFG.smelt) {
          f.t = 0;
          f.ore--;
          f.coal--;
          f.iron++;
          this.total[R_IRON]++;
          this.stores.set(x, y, z, true);
          this.storeVersion++;
          this.events.push({ type: 'smelt' });
        }
      }
      this.sites.set(x, y, z, f.ore <= FURNACE_CFG.feedAt || f.coal <= FURNACE_CFG.feedAt);
    }
    // Two fills for every light there is, and one for every light that is planned.
    let kept = this.lights.size * 2;
    for (const plan of this.builds.values()) if (plan.piece === 'torch' || plan.piece === 'lantern') kept++;
    this.keptCoal = Math.min(30, kept);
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
    // Scaffolding nobody has used for a while is struck, from the top down.
    if (this.scaffolds.size > 0 && Math.floor(this.time) % 5 === 0) {
      for (const [key, used] of this.scaffolds) {
        if (this.time - used < 70) continue;
        const x = keyX(key), y = keyY(key), z = keyZ(key);
        const here = this.world.get(x, y, z);
        if ((here & 0x7f) !== SCAFFOLD) {
          this.scaffolds.delete(key);
          continue;
        }
        if ((this.world.get(x, y + 1, z) & 0x7f) === SCAFFOLD || this.someoneIn(x, y, z, null) || this.someoneIn(x, y + 1, z, null)) continue;
        this.world.set(x, y, z, AIR | (here & DUG));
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

  /** How many dwarfs stand about with a full pack and nowhere to empty it. */
  get stuck(): number {
    let n = 0;
    for (const d of this.dwarfs) if (!d.task && d.load >= DWARF.pack) n++;
    return n;
  }

  /** Stockpile cells, and how many of them hold something. */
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
        return d.act === A_DIG ? 'Digging' : 'Going to dig';
      case 'build':
        return t.stage === 0 ? 'Fetching materials' : 'Building';
      case 'feed':
        return 'Feeding the furnace';
      case 'fuel':
        return 'Filling a light';
      case 'haul':
        return 'Carrying to the stores';
      default:
        return 'At the gate';
    }
  }

  /** Throw away every claim and promise: used after a game is read back. */
  resetClaims(): void {
    this.claims.clear();
    this.spots.clear();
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

  /** For reading a game back: a stockpile cell and what lies on it. */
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

  restoreFurnace(key: number, f: Furnace): void {
    this.furnaces.set(key, f);
    this.total[R_IRON] += f.iron;
    if (f.iron > 0) this.stores.set(keyX(key), keyY(key), keyZ(key), true);
  }

  restoreScaffold(key: number): void {
    this.scaffolds.set(key, this.time);
  }

  scaffoldKeys(): number[] {
    return [...this.scaffolds.keys()];
  }

  /** For reading a game back: the plans, as they were. */
  restorePlan(key: number, piece: PieceId, id: number): void {
    this.builds.set(key, { piece, id });
    this.sites.set(keyX(key), keyY(key), keyZ(key), true);
    this.planVersion++;
  }
}
