// Everything that moves or is only meant, and everything bigger than a cell: the dwarfs, the traders and
// their barrows, rock on its way down, the works the dwarfs have built and what lies in the stockpiles,
// what has been planned and not yet built, and the shape being marked out.
import * as THREE from 'three';
import { ARMS_CARRY, BOW_STAND, CROSSBOW, CROSSBOW_FORE, HALBERD_GRIP, KING_RACK, RACK, SPEAR, armsLib } from '../art/arms';
import { GOBLIN_KINDS, GOBLIN_SKIN, JOINT_G, goblinParts } from '../art/goblin';
import { JOINT_T, denParts, trollParts, type TrollParts } from '../art/troll';
import { IN_X, IN_Z } from '../sim/dens';
import { CHEST_SHOWS, GEM_TINT, TREASURY, chestSlots, coinStep, hoardLib } from '../art/hoard';
import { CARRY, JOINT, LOAD, dwarfLook, dwarfParts } from '../art/dwarf';
import { LEAF_PIVOT, caveMouth, plankFrame, plankLeaf, scaffold, stilts, timberFrame, timberLeaf } from '../art/gate';
import { JAMB, doorLib } from '../art/door';
import { BOWL, CUP, MUG_HOLD, meetLib } from '../art/meet';
import { HOIST_BAIL, HOIST_DRUM, hoistLib } from '../art/hoist';
import { box, merge } from '../art/kit';
import { DRESSED } from '../art/stone';
import { FOLK_GEAR, flatOf, flatten, propLib, type PropGeo } from '../art/props';
import { MINT_ARM, MINT_PRESS, worksLib } from '../art/works';
import { JOINT_V, villagerLook, villagerParts } from '../art/villager';
import { BULK, COAL, GOLD, IRON, OPAQUE, PASS, PILLAR, R_ARMOUR, R_COAL, R_GOLD, R_GOLD_ORE, R_IRON, R_LADDER, R_LANTERN, R_MEAD, R_NUGGET, R_ORE, R_ROCK, R_SHIELD, R_SPEAR, R_STONE, R_TORCH, R_WOOD, SOLID, isBigPillar, isFine, plain, stairDir } from '../sim/blocks';
import { CHEST, DEN, FACES, FURNACE_CFG, GATES, GATE_X, GATE_Z, GROUND, GUARD, HOARD, MEAD, PILE, RAID, SMELT, TICK, WAR, WX, cellKey, isDoor, isRack, keyX, keyY, keyZ, type StructKind } from '../sim/config';
import { A_BUILD, A_CLIMB, A_DIG, A_DRINK, A_FELL, A_HEW, A_LIFT, A_RIG, A_SHOOT, A_SIT, A_TEND, A_WALK, type BuildPlan, type Dwarf, type Game, type Struct, type Trader } from '../sim/game';
import { LAMP_MAX, SKY_MAX, coldOf, skyOf, warmOf, type World } from '../sim/world';
import { flatMaterial, modelMaterial } from './shaders';
import { bear, borne, type Bearing, type Borne } from './bearing';
import { GoldPile, goldMaterial, lampsNear } from './gold';
import { HEAP } from '../sim/heap';

const WHITE = new THREE.Color(1, 1, 1);
/**
 * How what is not coin lies in the great pile, in the order `riches` holds it: how far down in it, and how far leant;
 * how far down when it lies on its side, if it ever does; how large it is, for coming to light; how far it goes with
 * the slope, 0..1; and how deep the gold must be there.
 */
const RICHES: readonly { sink: number; tilt: number; over?: number; size: number; to: number; deep: number }[] = [
  { sink: 0.03, tilt: 0.16, over: -0.09, size: 0.4, to: 0.6, deep: 0.25 }, // a cup
  { sink: 0.06, tilt: 0.3, over: -0.1, size: 0.5, to: 0.6, deep: 0.3 }, // a jug
  { sink: 0.0, tilt: 0.16, size: 0.28, to: 1, deep: 0.25 }, // a crown
  { sink: 0.0, tilt: 0.14, size: 0.4, to: 0.8, deep: 0.25 }, // a helm
  { sink: -0.07, tilt: 0.4, size: 0.4, to: 1, deep: 0.3 }, // a dish, propped up in it
  { sink: 0.03, tilt: 0.08, size: 0.3, to: 1, deep: 0.25 }, // bars
  { sink: -0.034, tilt: 0.02, size: 0.1, to: 1, deep: 0.22 }, // a string of pearls
  { sink: 0.12, tilt: 0.1, size: 0.6, to: 0.8, deep: 0.55 }, // a chest
  { sink: 0.34, tilt: 0.2, size: 1.2, to: 0.25, deep: 0.4 }, // a sword, by its point
];
const qG = new THREE.Quaternion(), qH = new THREE.Quaternion();
const mB = new THREE.Matrix4();
const mT = new THREE.Matrix4();
const mO = new THREE.Matrix4();
const vS = new THREE.Vector3();
const vP = new THREE.Vector3();
const vGX = new THREE.Vector3(), vGY = new THREE.Vector3(), vGZ = new THREE.Vector3(), vGA = new THREE.Vector3(), vGB = new THREE.Vector3();
/** How the two arms of a guard are laid on what it holds: the one at +x, and the other. */
const guardHold = { aRx: 0, aRy: 0, aLen: 1, bRx: 0, bRy: 0, bLen: 1 };
const smoothStep = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/**
 * A crossbow dwarf on its bench: how far behind where it stood it sits; how its thigh and its shin are turned;
 * and where its crossbow lies, in its own frame - across its knees, its butt by its right hip and its bow out
 * to the left - with where its two hands are on it.
 */
const SEAT = { back: 1 - BOW_STAND.seatZ + 0.02, thigh: 1.5, shin: 0.04, x: -0.03, y: 0.59, z: 0.43, turn: 0.85, a: [0.13, 0.64, 0.37], b: [-0.13, 0.635, 0.3] };
const eT = new THREE.Euler();
const cT = new THREE.Color();
const STAR = new THREE.Color(1, 1, 1);
const SIDES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/**
 * A way in through the face of the mountain as it is drawn: its leaves, each about its hinge (`side` -1 and 1), and what
 * does not move (`side` 0) - the stones and creepers of the bare hole, the frame of a wooden gate, the scaffold of
 * one that is being built. (`pz`: how far before the plane the gate hangs in this part turns - a wooden leaf turns on
 * its hinge pins.) `key`: which gate is hung, which is being built, and how much has been brought for that: when it
 * changes, the parts are changed.
 */
interface GateView {
  leaves: { mesh: THREE.Mesh; geo: PropGeo; lit: THREE.BufferAttribute; hx: number; side: number; pz: number }[];
  y: number;
  key: string;
  swing: number;
  shake: number;
  age: number;
}

/** Many copies of one model, each with its own place, colour and light. */
class Batch {
  readonly mesh: THREE.InstancedMesh;
  private lit: THREE.InstancedBufferAttribute;
  n = 0;

  constructor(private readonly src: THREE.BufferGeometry, private cap: number, private readonly mat: THREE.Material, private readonly parent: THREE.Object3D) {
    this.lit = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    this.mesh = this.make();
  }

  private make(): THREE.InstancedMesh {
    const g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color', 'surf']) g.setAttribute(name, this.src.getAttribute(name));
    this.lit.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iLit', this.lit);
    const m = new THREE.InstancedMesh(g, this.mat, this.cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    for (let i = 0; i < this.cap; i++) m.setColorAt(i, WHITE);
    this.parent.add(m);
    return m;
  }

  begin(): void {
    this.n = 0;
  }

  /** Room for `n` copies: the batch is made again, bigger, if it has to be. */
  reserve(n: number): void {
    if (n <= this.cap) return;
    this.parent.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.cap = Math.max(n, this.cap * 2);
    this.lit = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 3), 3);
    (this as { mesh: THREE.InstancedMesh }).mesh = this.make();
  }

  /** Twice as large, with what is in it: there is never somebody drawn without his legs for want of room. */
  private grow(): void {
    const was = this.mesh, lit = this.lit;
    this.reserve(this.cap * 2);
    (this.mesh.instanceMatrix.array as Float32Array).set(was.instanceMatrix.array as Float32Array);
    if (was.instanceColor && this.mesh.instanceColor) (this.mesh.instanceColor.array as Float32Array).set(was.instanceColor.array as Float32Array);
    (this.lit.array as Float32Array).set(lit.array as Float32Array);
  }

  add(m: THREE.Matrix4, sky: number, warm: number, cold: number, colour: THREE.Color = WHITE): void {
    if (this.n >= this.cap) this.grow();
    const i = this.n++;
    this.mesh.setMatrixAt(i, m);
    this.mesh.setColorAt(i, colour);
    this.lit.setXYZ(i, sky, warm, cold);
  }

  end(): void {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.lit.needsUpdate = true;
  }
}

/** Flat boxes of plain colour, for marks on the ground and in the air. */
class Boxes {
  readonly mesh: THREE.InstancedMesh;
  private readonly tint: THREE.InstancedBufferAttribute;
  n = 0;

  constructor(private readonly cap: number, mat: THREE.Material, parent: THREE.Object3D, order: number) {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0.5, 0.5, 0.5);
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
    this.tint.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iTint', this.tint);
    this.mesh = new THREE.InstancedMesh(g, mat, cap);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.renderOrder = order;
    parent.add(this.mesh);
  }

  begin(): void {
    this.n = 0;
  }

  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, r: number, g: number, b: number, a: number): void {
    if (this.n >= this.cap) return;
    const i = this.n++;
    mO.makeScale(sx, sy, sz).setPosition(x, y, z);
    this.mesh.setMatrixAt(i, mO);
    this.tint.setXYZW(i, r, g, b, a);
  }

  end(): void {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.tint.needsUpdate = true;
  }
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/**
 * Where one who goes armed has its shield and its spear when its hands are wanted for something else: the
 * shield on its back, and the spear upright behind that. (How it bears them otherwise is in bearing.ts.)
 */
const SLUNG = { shieldY: 0.7, shieldZ: -0.36, spearX: -0.2, spearY: 0.2, spearZ: -0.45 };
/** One lifted stands on the shoulders of the one who lifts: so high. */
const LIFT_H = 1.03;

/** How each load is carried: the dwarf's own loads, and after them the arms - a suit, a shield, two spears, four. */
const CARRIES = [...CARRY, ...ARMS_CARRY];
const LOAD_ARMS = CARRY.length;
/** In what order the four places of a rack are filled: the middle ones first. */
const RACK_ORDER = [1, 2, 0, 3];

/** What goes in the arms and not in the bag: each kind of it, and how it is carried when there is little of it, and much. */
const GOODS: readonly (readonly [number, number, number])[] = [
  [R_ROCK, LOAD.rock, LOAD.rock],
  [R_STONE, LOAD.stone, LOAD.stone],
  [R_COAL, LOAD.coal, LOAD.coalFull],
  [R_ORE, LOAD.ore, LOAD.oreFull],
  [R_GOLD_ORE, LOAD.gold, LOAD.goldFull],
  [R_NUGGET, LOAD.nugget, LOAD.nugget],
  [R_GOLD, LOAD.coins, LOAD.coins],
  [R_IRON, LOAD.iron, LOAD.iron],
  [R_WOOD, LOAD.wood, LOAD.wood],
  [R_MEAD, LOAD.mead, LOAD.mead],
  [R_ARMOUR, LOAD_ARMS, LOAD_ARMS],
  [R_SHIELD, LOAD_ARMS + 1, LOAD_ARMS + 1],
  [R_SPEAR, LOAD_ARMS + 2, LOAD_ARMS + 3],
];
/** What a dwarf has in its arms, going by its pack: the kind there is most of; -1 for nothing. */
function loadOf(pack: readonly number[]): number {
  let best = -1, most = 0;
  for (const [kind, few, many] of GOODS) {
    const n = pack[kind] ?? 0;
    if (n > most) {
      most = n;
      best = n > 3 ? many : few;
    }
  }
  return best;
}

/**
 * How one kind of the works is drawn: as it stands cold, as it stands at work, and - a furnace - as it stands
 * lit but with nothing to do (its coals red, no flame over them); and what shows in it by how much there is -
 * its coal, what goes into it, and what has come out.
 */
interface WorkLook {
  cold: Batch;
  hot: Batch;
  warm: Batch;
  coal: Batch[];
  inn: Batch[];
  out: Batch[];
}
const mPress = new THREE.Matrix4();

/** A shape to show while marking: a box given by its lowest corner and its size, in cells and parts of cells. */
export interface Slab {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  /** Its own colour and strength, if it is not to take those of the rest. */
  tint?: [number, number, number, number];
}

/** How far something that faces +z is turned to face the way a work's front does: 0..3 for +x, -x, +z, -z. */
const FRONT_TURN = [Math.PI / 2, -Math.PI / 2, 0, Math.PI];
const FRONT_X = [1, -1, 0, 0], FRONT_Z = [0, 0, 1, -1];
/** How full a place in a stockpile looks, 0..3: made things are counted singly, the rest by the heap. */
/** How far off what lies about on the floor is still drawn. */
const HEAP_FAR = 72;
/**
 * The king's draughts, seen with his own eyes: one `every` so many seconds, the cup going `up` and coming down in so
 * long and held at his mouth for so `long`, after a `wait`; the `first` comes sooner by so much. And how large it is
 * drawn, and how near in the same measure: nearer and smaller looks the same, and does not reach into a wall before him.
 */
const SIP = { every: 5, up: 0.75, long: 1.25, wait: 1.5, first: 0.6, size: 0.8 };
const vCup = new THREE.Vector3();

/** How full a bin of a furnace looks: 0 empty, 3 full. */
const binLevel = (n: number, cap: number): number => (n <= 0 ? 0 : n * 3 <= cap ? 1 : n * 3 <= cap * 2 ? 2 : 3);
/** Which of the five heaps on its slab stands for so many bars, or blocks: -1 for none. */
const slabLevel = (n: number, steps: readonly number[]): number => {
  let k = -1;
  for (let i = 0; i < steps.length; i++) if (n >= steps[i]) k = i;
  return k;
};
/** How much lies on a furnace's plate, or in the mint's chest, before the next of the five heaps is shown: by the kind of work. */
const OUT_STEPS: Partial<Record<StructKind, readonly number[]>> = { furnace: [1, 2, 3, 5, 9], kiln: [1, 2, 4, 7, 12], bigkiln: [1, 7, 14, 24, 36], goldforge: [1, 2, 4, 7, 10], mint: [1, 60, 150, 280, 400] };
/** What shows at a furnace or the mint, as one number: its coal (0..3), what it holds of what goes in it (0..3), and what it has made (0..5). */
function workShows(s: Struct): number {
  const def = SMELT[s.kind];
  if (!def) return 0;
  const coal = def.perCoal > 0 ? binLevel(s.coal, def.hopper ?? FURNACE_CFG.hopper) : 0;
  // (The mint has one nugget at a time on it: that is shown as one, and not as a full measure of them.)
  return coal + (def.hold === 1 ? (s.held > 0 ? 1 : 0) : binLevel(s.held, def.hold)) * 4 + (slabLevel(s.made, OUT_STEPS[s.kind]!) + 1) * 16;
}
function fullness(kind: number, n: number): number {
  // Arms are counted out one by one: each model shows as many as there are, as far as it goes.
  if (kind === R_ARMOUR) return Math.min(3, Math.max(0, n - 1));
  if (kind === R_SHIELD) return n <= 1 ? 0 : n <= 3 ? 1 : n <= 5 ? 2 : 3;
  if (kind === R_SPEAR) return n <= 1 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : 3;
  // Kegs too - each as great as the cask in the hall: one, two, three, and four or more.
  if (kind === R_MEAD) return Math.min(3, Math.max(0, n - 1));
  if (kind === R_TORCH || kind === R_LANTERN || kind === R_LADDER) return n <= 2 ? 0 : n <= 5 ? 1 : n <= 11 ? 2 : 3;
  return Math.min(3, Math.max(0, Math.ceil((n / (PILE * BULK[kind])) * 4) - 1));
}

export class ActorsView {
  readonly group = new THREE.Group();
  private readonly body: Batch;
  private readonly gear: Batch;
  private readonly head: Batch;
  private readonly hats: Batch[];
  private readonly beards: Batch[];
  private readonly arm: Batch;
  private readonly hand: Batch;
  private readonly thigh: Batch;
  private readonly shin: Batch;
  private readonly boot: Batch;
  private readonly pick: Batch;
  private readonly hammer: Batch;
  private readonly axe: Batch;
  private readonly pack: Batch;
  private readonly pickBack: Batch;
  private readonly ladderBack: Batch;
  private readonly loads: Batch[];
  private readonly lantern: Batch;
  private readonly hood: Batch;
  // What a dwarf under arms goes in, and has with it.
  private readonly helm: Batch;
  private readonly cuirass: Batch;
  private readonly armPlate: Batch;
  private readonly cuisse: Batch;
  private readonly greave: Batch;
  private readonly sabaton: Batch;
  private readonly shield: Batch;
  private readonly spear: Batch;
  /** The king's own helm. */
  private readonly kingHelm: Batch;
  // Gold on the floor: a place of coins by how many lie on it; and what lies in the great pile besides coin.
  private readonly coinB: Batch[] = [];
  /** The great pile about the treasury chest; and how high the chest was last drawn on it. */
  readonly goldPile: GoldPile;
  private chestLift = 0;
  private readonly riches: Batch[] = [];
  private readonly gemB: Batch;
  private readonly chestB: Batch;
  /** The coin in the chest: a batch of stacks of one, of two, and so on to ten. */
  private readonly pileB: Batch[] = [];
  private readonly chestAt = chestSlots();
  /** How far each armed dwarf is into its place in the wall of shields: eased. (The king is -1.) */
  private readonly wallAmt = new Map<number, number>();
  /** How much clear height each of them has over its head, as far as its spear goes by it: eased. */
  private readonly roomAmt = new Map<number, number>();
  /** How far the wall of shields is off the ground: 0 grounded, 1 on the march. Eased. */
  private wallLift = 0;
  /** Where the wall is in the step it takes on the move - all of it in time; where the block was a frame ago, and which way it faced; and for how long it has stood. */
  private wallBeat = 0;
  private readonly blockWas = [0, 0, 0];
  private blockStill = 1;
  private readonly bearing: Bearing = { tall: 1, broad: 1, wall: 0, tier: 1, pace: 0, ph: 0, lean: 0, bob: 0, breath: 0, out: 0, lift: 0, beat: 0, room: 9 };
  private readonly borne: Borne = borne();
  // What stands on the weapon racks.
  private readonly rackSuits: Batch;
  /** A guard's halberd; a crossbow dwarf's coat of mail, sleeves and hat, and its crossbow - unspanned, and spanned with a bolt on it - and the bolts in the air. */
  private readonly mail: Batch;
  private readonly mailSleeve: Batch;
  private readonly mailHat: Batch;
  /** What is on a crossbow stand while its dwarf is off duty. */
  private readonly bowGear: Batch;
  /** How far each crossbow dwarf is sat down on its bench: 0 on its feet, 1 seated. */
  private readonly sitAmt = new Map<number, number>();
  private readonly halberd: Batch;
  private readonly crossbow: Batch;
  private readonly crossbowSpanned: Batch;
  private readonly boltB: Batch;
  /** What stands on a guard stand besides its suit; and the cask on a trestle that has mead. */
  private readonly guardGear: Batch;
  private readonly meetKegs: Batch;
  private readonly rackShields: Batch;
  private readonly rackSpears: Batch;
  private readonly kingSuits: Batch;
  // What one has who stands about the cask: a mug in its fist, or a pipe in its teeth and the smoke of it.
  private readonly mug: Batch;
  private readonly pipe: Batch;
  private readonly puff: Batch;
  private readonly figures: Batch[];
  // The folk of the valley, their barrows and their tables.
  private readonly vBody: Batch;
  private readonly vTrim: Batch;
  private readonly vHead: Batch;
  private readonly vOvers: Batch[];
  private readonly vHairs: Batch[];
  private readonly vFaces: Batch[];
  private readonly vHats: Batch[];
  private readonly vArm: Batch;
  private readonly vHand: Batch;
  private readonly vLeg: Batch;
  private readonly vBoot: Batch;
  // And of those who come by night.
  private readonly rCloak: Batch;
  private readonly rCowl: Batch;
  private readonly rMask: Batch;
  private readonly rCudgel: Batch;
  private readonly rSack: Batch;
  // The small folk of the woods.
  // The goblins: one of three bodies, one of three heads, and one of three things in the fist, for each.
  private readonly gBody: Batch[];
  private readonly gHead: Batch[];
  private readonly gArm: Batch;
  private readonly gLeg: Batch;
  private readonly gWeapon: Batch[];
  private readonly gSack: Batch;
  // The trolls of the caves, and what stands before the mouths of those.
  private readonly troll: Record<keyof TrollParts, Batch>;
  private readonly denStakes: Batch[];
  private readonly denBones: Batch;
  private readonly denBlack: Batch;
  /** Where those stand, for each cave: looked for once. */
  private denSpots: { x: number; y: number; z: number; turn: number }[][] | null = null;
  /** How each troll holds itself, eased: what its joints are turned by. */
  private readonly trollPose = new Map<number, number[]>();
  private readonly stood = { x: 0, z: 0 };
  private readonly awnings: Batch;
  private readonly barrows: Batch;
  // The same after a robbery, and the stars over whoever was knocked down in it.
  private readonly tableWrecks: Batch;
  private readonly awningWrecks: Batch;
  private readonly barrowWrecks: Batch;
  private readonly stars: Batch;
  /** How much of a stride each of them is taking: its legs stop when it has to wait. */
  private readonly gait = new Map<number, number>();
  /** How far each goblin has taken hold of what it climbs: 0 on its feet, 1 on the rope. */
  private readonly hang = new Map<number, number>();
  private readonly tables: Batch[];
  /** How far each of those who beat on the gate has stepped in towards it: eased. */
  private readonly lunge = new Map<number, number>();
  private readonly folk: Batch[];
  // What the dwarfs have built that is bigger than a cell: how each kind of it is drawn.
  private readonly looks = new Map<StructKind, WorkLook>();
  private readonly workBatches: Batch[] = [];
  /** The same, as it is shown while it is only planned. */
  private readonly ghostGeo = new Map<StructKind, THREE.BufferGeometry>();
  private forgeSeen = 0;
  /** The arm of each mint's press, which swings: the mint, and the light that falls on it. */
  private readonly mintArms: Batch;
  /** The leaves of the doors within: of the door, and of the inner gate the one hung on the left and the one on the right. */
  private readonly doorLeaves: Batch[] = [];
  private readonly doorAt: { s: Struct; lit: [number, number, number] }[] = [];
  private readonly mintAt: { s: Struct; lit: [number, number, number] }[] = [];
  /** What goes of each lift, and what hangs in its shaft: the cages, the drums, the rope a metre at a time, the guides a level at a time. */
  private readonly hoistParts: Batch[] = [];
  private readonly hoistAt: Struct[] = [];
  private seenStruct = -1;
  private structAge = 0;
  /** The king is not drawn: the camera is in his head. */
  hideKing = false;
  /** Where the camera is and how it looks: what the king has in his own hand, seen with his eyes, is drawn before it. */
  readonly sight = new THREE.Matrix4();
  private readonly ownCup: Batch;
  private readonly ownSleeve: Batch;
  private readonly ownMead: Batch;
  /** How far up his cup is, how long he has had it, and how much is in it. */
  private cupUp = 0;
  private cupClock = 0;
  private cupLeft = 1;
  /** Which way each figure was last drawn facing, so that it turns and does not flip. */
  private readonly facing = new Map<number, number>();
  /** The ways in as they are drawn: see `GateView`. */
  private readonly gateViews = new Map<string, GateView>();
  private readonly gateParts = new Map<string, PropGeo>();
  private readonly gateLeaves: THREE.BufferGeometry[];
  private readonly leafMat: THREE.Material;
  private readonly rocks: Batch;
  private readonly piles: Batch[][] = [];
  private readonly marks: Boxes;
  private readonly preview: Boxes;
  private readonly capMarks: Boxes;
  /** The level the mountain is cut open at, or null: what is marked under the cut is shown on it. */
  cut: number | null = null;
  private capT = 0;
  private readonly capSeen = new Set<number>();
  private ghost: THREE.Mesh | null = null;
  private readonly ghostMat = modelMaterial({ ghost: 0.62 });
  private readonly blockGeo: PropGeo;
  private seenPlan = -1;
  private seenStore = -1;
  private pileAge = 0;
  /** Where the picture is looked at from: what lies about on the floor is drawn only near it. */
  readonly eye = new THREE.Vector3();
  private readonly heapAt = new THREE.Vector3();
  private readonly lit = [0, 0, 0];

  constructor(private readonly world: World) {
    const mat = modelMaterial({ instanced: true });
    const p = dwarfParts();
    const g = this.group;
    this.body = new Batch(p.body, 36, mat, g);
    this.gear = new Batch(p.gear, 36, mat, g);
    this.head = new Batch(p.head, 36, mat, g);
    this.hats = p.hats.map((h) => new Batch(h, 36, mat, g));
    this.beards = p.beards.map((b) => new Batch(b, 36, mat, g));
    this.arm = new Batch(p.arm, 72, mat, g);
    this.hand = new Batch(p.hand, 72, mat, g);
    this.thigh = new Batch(p.thigh, 72, mat, g);
    this.shin = new Batch(p.shin, 72, mat, g);
    this.boot = new Batch(p.boot, 72, mat, g);
    this.pick = new Batch(p.pick, 36, mat, g);
    this.hammer = new Batch(p.hammer, 36, mat, g);
    this.axe = new Batch(p.axe, 36, mat, g);
    this.pack = new Batch(p.pack, 36, mat, g);
    this.pickBack = new Batch(p.pickBack, 36, mat, g);
    this.ladderBack = new Batch(p.ladderBack, 72, mat, g);
    const al = armsLib();
    this.loads = [...p.loads, ...al.loads].map((l) => new Batch(l, 36, mat, g));
    this.lantern = new Batch(p.lantern, 36, mat, g);
    this.hood = new Batch(p.hood, 4, mat, g);
    this.helm = new Batch(al.helm, 36, mat, g);
    this.cuirass = new Batch(al.cuirass, 36, mat, g);
    this.armPlate = new Batch(al.arm, 72, mat, g);
    this.cuisse = new Batch(al.cuisse, 72, mat, g);
    this.greave = new Batch(al.greave, 72, mat, g);
    this.sabaton = new Batch(al.sabaton, 72, mat, g);
    this.shield = new Batch(al.shield, 36, mat, g);
    this.spear = new Batch(al.spear, 36, mat, g);
    this.kingHelm = new Batch(al.kingHelm, 2, mat, g);
    this.rackSuits = new Batch(al.rackSuit, 8, mat, g);
    this.rackShields = new Batch(al.shield, 8, mat, g);
    this.rackSpears = new Batch(al.spear, 8, mat, g);
    this.kingSuits = new Batch(al.kingRackSuit, 1, mat, g);
    this.halberd = new Batch(al.halberd, 8, mat, g);
    this.crossbow = new Batch(al.crossbow, 8, mat, g);
    this.crossbowSpanned = new Batch(al.crossbowSpanned, 8, mat, g);
    this.boltB = new Batch(al.bolt, 16, mat, g);
    this.guardGear = new Batch(al.guardGear, 4, mat, g);
    this.bowGear = new Batch(al.bowGear, 4, mat, g);
    this.mail = new Batch(al.mail, 8, mat, g);
    this.mailSleeve = new Batch(al.mailSleeve, 16, mat, g);
    this.mailHat = new Batch(al.mailHat, 8, mat, g);
    const ml = meetLib();
    this.meetKegs = new Batch(ml.keg, 4, mat, g);
    this.mug = new Batch(ml.mug, 36, mat, g);
    this.pipe = new Batch(ml.pipe, 36, mat, g);
    this.puff = new Batch(ml.puff, 108, mat, g);
    this.ownCup = new Batch(ml.cup, 1, mat, g);
    this.ownSleeve = new Batch(ml.cupSleeve, 1, mat, g);
    this.ownMead = new Batch(ml.cupMead, 1, mat, g);
    this.figures = [
      this.body, this.gear, this.head, ...this.hats, ...this.beards, this.arm, this.hand, this.thigh, this.shin, this.boot, this.pick, this.hammer, this.axe, this.pack, this.pickBack, this.ladderBack, ...this.loads, this.lantern, this.hood,
      this.helm, this.cuirass, this.armPlate, this.cuisse, this.greave, this.sabaton, this.shield, this.spear, this.kingHelm, this.mug, this.pipe, this.puff, this.ownCup, this.ownSleeve, this.ownMead,
      this.halberd, this.crossbow, this.crossbowSpanned, this.mail, this.mailSleeve, this.mailHat,
    ];
    const v = villagerParts();
    this.vBody = new Batch(v.body, 8, mat, g);
    this.vTrim = new Batch(v.trim, 8, mat, g);
    this.vHead = new Batch(v.head, 8, mat, g);
    this.vOvers = v.overs.map((t) => new Batch(t, 8, mat, g));
    this.vHairs = v.hairs.map((t) => new Batch(t, 8, mat, g));
    this.vFaces = v.faces.map((t) => new Batch(t, 8, mat, g));
    this.vHats = v.hats.map((t) => new Batch(t, 8, mat, g));
    this.vArm = new Batch(v.arm, 16, mat, g);
    this.vHand = new Batch(v.hand, 16, mat, g);
    this.vLeg = new Batch(v.leg, 16, mat, g);
    this.vBoot = new Batch(v.boot, 16, mat, g);
    this.rCloak = new Batch(v.cloak, 4, mat, g);
    this.rCowl = new Batch(v.cowl, 4, mat, g);
    this.rMask = new Batch(v.mask, 4, mat, g);
    this.rCudgel = new Batch(v.cudgel, 4, mat, g);
    this.rSack = new Batch(v.sack, 4, mat, g);
    const gp = goblinParts();
    this.gBody = gp.bodies.map((b) => new Batch(b, 24, mat, g));
    this.gHead = gp.heads.map((b) => new Batch(b, 24, mat, g));
    this.gArm = new Batch(gp.arm, 128, mat, g);
    this.gLeg = new Batch(gp.leg, 128, mat, g);
    this.gWeapon = gp.weapons.map((b) => new Batch(b, 24, mat, g));
    this.gSack = new Batch(gp.sack, 12, mat, g);
    const tp = trollParts();
    this.troll = Object.fromEntries((Object.keys(tp) as (keyof TrollParts)[]).map((k) => [k, new Batch(tp[k], k === 'arm' || k === 'thigh' || k === 'shin' ? 10 : 5, mat, g)])) as Record<keyof TrollParts, Batch>;
    const dp = denParts();
    this.denStakes = dp.stakes.map((s) => new Batch(s, 5, mat, g));
    this.denBones = new Batch(dp.bones, 5, mat, g);
    this.denBlack = new Batch(dp.black, 50, mat, g);
    const rock = box(1, 1, 1, { c: 0x6a6762, vary: 0.1 });
    rock.translate(0.5, 0.5, 0.5);
    this.rocks = new Batch(rock, 170, mat, g);
    const lib = propLib();
    this.barrows = new Batch(lib.barrow, 8, mat, g);
    this.tables = lib.tables.map((t) => new Batch(t, 8, mat, g));
    this.awnings = new Batch(lib.awning, 8, mat, g);
    this.tableWrecks = new Batch(lib.tableWreck, 8, mat, g);
    this.awningWrecks = new Batch(lib.awningWreck, 8, mat, g);
    this.barrowWrecks = new Batch(lib.barrowWreck, 8, mat, g);
    this.stars = new Batch(lib.star, 24, mat, g);
    this.folk = [
      this.vBody, this.vTrim, this.vHead, ...this.vOvers, ...this.vHairs, ...this.vFaces, ...this.vHats, this.vArm, this.vHand, this.vLeg, this.vBoot,
      this.rCloak, this.rCowl, this.rMask, this.rCudgel, this.rSack, ...this.gBody, ...this.gHead, this.gArm, this.gLeg, ...this.gWeapon, this.gSack,
      ...Object.values(this.troll), ...this.denStakes, this.denBones, this.denBlack,
      this.barrows, ...this.tables, this.awnings,
      this.tableWrecks, this.awningWrecks, this.barrowWrecks, this.stars,
    ];
    {
      const wl = worksLib(), fg = lib.forgeGoods;
      const mk = (geo: THREE.BufferGeometry): Batch => {
        const b = new Batch(geo, 4, mat, g);
        this.workBatches.push(b);
        return b;
      };
      const plain = (kind: StructKind, geo: THREE.BufferGeometry): void => {
        const b = mk(geo);
        this.looks.set(kind, { cold: b, hot: b, warm: b, coal: [], inn: [], out: [] });
        this.ghostGeo.set(kind, geo);
      };
      plain('bench', lib.bench);
      plain('yard', lib.yard);
      plain('smithy', al.smithy);
      plain('rack', al.rack);
      plain('kingrack', al.kingRack);
      // The trestle stands whether there is mead or not: the cask is set on it while there is. (Planned, it is shown with one.)
      plain('meet', ml.stand);
      this.ghostGeo.set('meet', merge([ml.stand.clone(), ml.keg.clone()]));
      // The guard stand: bare, as the racks are; what is on it is drawn over it.
      plain('guard', al.guardStand);
      this.ghostGeo.set('guard', merge([al.guardStand.clone(), al.guardGear.clone(), al.rackSuit.clone()]));
      // And the crossbow stand, likewise.
      plain('xbow', al.bowStand);
      this.ghostGeo.set('xbow', merge([al.bowStand.clone(), al.bowGear.clone()]));
      // The iron furnace and the stone furnace have the same bins before them: the coal in them is one model.
      const coal = fg.coal.map(mk);
      const forge = lib.forge.map(mk), kiln = wl.kiln.map(mk), gold = wl.goldForge.map(mk), mint = mk(wl.mint);
      this.looks.set('furnace', { cold: forge[0], hot: forge[1], warm: forge[2], coal, inn: fg.ore.map(mk), out: fg.bars.map(mk) });
      this.looks.set('kiln', { cold: kiln[0], hot: kiln[1], warm: kiln[2], coal, inn: fg.rock.map(mk), out: fg.blocks.map(mk) });
      const long = wl.bigKiln.map(mk), lg = wl.bigKilnGoods;
      this.looks.set('bigkiln', { cold: long[0], hot: long[1], warm: long[2], coal: lg.coal.map(mk), inn: lg.rock.map(mk), out: lg.blocks.map(mk) });
      this.ghostGeo.set('bigkiln', wl.bigKiln[0]);
      this.looks.set('goldforge', { cold: gold[0], hot: gold[1], warm: gold[2], coal: wl.goldForgeGoods.coal.map(mk), inn: wl.goldForgeGoods.ore.map(mk), out: wl.goldForgeGoods.nuggets.map(mk) });
      this.looks.set('mint', { cold: mint, hot: mint, warm: mint, coal: [], inn: wl.mintGoods.nuggets.map(mk), out: wl.mintGoods.coins.map(mk) });
      this.ghostGeo.set('furnace', lib.forge[0]).set('kiln', wl.kiln[0]).set('goldforge', wl.goldForge[0]).set('mint', wl.mint);
      // The fire bowl burns, or is out: there is nothing between.
      const bowl = wl.bowl.map(mk);
      this.looks.set('brazier', { cold: bowl[0], hot: bowl[1], warm: bowl[0], coal: [], inn: [], out: [] });
      this.ghostGeo.set('brazier', wl.bowl[0]);
      this.mintArms = new Batch(wl.mintArm, 2, mat, g);
      // A lift: its head frame stands still; the cage, the drum and the rope are drawn as they go. (Planned, it is shown with its cage up.)
      const hl = hoistLib();
      plain('hoist', hl.frame);
      this.ghostGeo.set('hoist', merge([hl.frame.clone(), hl.cage.clone(), hl.drum.clone().translate(0, HOIST_DRUM.y, HOIST_DRUM.z)]));
      this.hoistParts.push(new Batch(hl.cage, 2, mat, g), new Batch(hl.drum, 2, mat, g), new Batch(hl.rope, 8, mat, g), new Batch(hl.guide, 16, mat, g));
      // Doors: the frame stands still, as any of the works does; the leaves are hung in it as they swing.
      const dl = doorLib();
      plain('door', dl.doorFrame);
      plain('ingate', dl.gateFrame);
      plain('irongate', dl.gateFrame);
      this.doorLeaves.push(new Batch(dl.doorLeaf, 2, mat, g), new Batch(dl.gateLeaf[0], 2, mat, g), new Batch(dl.gateLeaf[1], 2, mat, g), new Batch(dl.ironLeaf[0], 2, mat, g), new Batch(dl.ironLeaf[1], 2, mat, g));
      // What is planned is shown shut, leaves and all.
      this.ghostGeo.set('door', merge([dl.doorFrame.clone(), dl.doorLeaf.clone().translate(-(0.5 - JAMB), 0, 0)]));
      this.ghostGeo.set('ingate', merge([dl.gateFrame.clone(), dl.gateLeaf[0].clone().translate(-(1 - JAMB), 0, 0), dl.gateLeaf[1].clone().translate(1 - JAMB, 0, 0)]));
      this.ghostGeo.set('irongate', merge([dl.gateFrame.clone(), dl.ironLeaf[0].clone().translate(-(1 - JAMB), 0, 0), dl.ironLeaf[1].clone().translate(1 - JAMB, 0, 0)]));
    }
    for (let k = 0; k < lib.piles.length; k++) this.piles.push(lib.piles[k].map((geo) => new Batch(geo, 16, mat, g)));
    {
      const hl = hoardLib();
      const shiny = goldMaterial();
      for (const geo of hl.coins) this.coinB.push(new Batch(geo, 8, shiny, g));
      for (const geo of [hl.goblet, hl.jug, hl.crown, hl.helm, hl.dish, hl.bar, hl.pearls, hl.chest, hl.sword]) this.riches.push(new Batch(geo, 8, shiny, g));
      this.gemB = new Batch(hl.gem, 16, shiny, g);
      this.chestB = new Batch(hl.treasury, 1, shiny, g);
      for (const geo of hl.piles) this.pileB.push(new Batch(geo, 8, shiny, g));
      this.goldPile = new GoldPile(world, hl.struck, hl.rimmed, hl.plain);
      g.add(this.goldPile.group);
    }
    this.marks = new Boxes(4096, flatMaterial([1, 1, 1, 1], { instanced: true, stripe: true }), g, 5);
    this.preview = new Boxes(512, flatMaterial([1, 1, 1, 1], { instanced: true, grid: true, depthTest: false }), g, 20);
    this.capMarks = new Boxes(8192, flatMaterial([1, 1, 1, 1], { instanced: true, stripe: true }), g, 6);
    const cube = box(0.98, 0.98, 0.98, { c: DRESSED, vary: 0.08 });
    cube.translate(0, 0.5, 0);
    this.blockGeo = flatten(cube);

    // The gate is hung when it is first drawn: which leaves, and what besides, depends on how much of a
    // gate the dwarfs have built. The light on it is worked out corner by corner, since one side of a
    // leaf is out of doors and the other under the mountain.
    this.leafMat = modelMaterial({ baked: true });
    this.gateLeaves = lib.gate;
  }

  /** One of the gate's parts, made when it is first wanted and kept. */
  private gatePart(name: string, make: () => THREE.BufferGeometry): PropGeo {
    let geo = this.gateParts.get(name);
    if (!geo) {
      geo = flatten(make());
      this.gateParts.set(name, geo);
    }
    return geo;
  }

  /**
   * Take down what hangs at the gate and hang what belongs there now: for no gate, the stones and the
   * creepers; for a wooden one, its frame and its two leaves; for the great gate, its leaves alone - the
   * frame of that is cut in the rock. And before any of them, the scaffold of the next, if it is being built.
   */
  private hangGate(view: GateView, x0: number, level: number, building: number, stock: number, sealed = false, down = 0): void {
    for (const L of view.leaves) {
      this.group.remove(L.mesh);
      L.mesh.geometry.dispose();
    }
    view.leaves.length = 0;
    if (level < 0 && !building) return;
    const wide = GATES[Math.max(0, level)].w;
    const hang = (geo: PropGeo, hx: number, side: number, pz = 0): void => {
      const bg = new THREE.BufferGeometry();
      const nor = new Float32Array(geo.n * 4), col = new Float32Array(geo.n * 4);
      for (let v = 0; v < geo.n; v++) {
        nor.set([geo.nor[v * 3], geo.nor[v * 3 + 1], geo.nor[v * 3 + 2], geo.metal[v]], v * 4);
        col.set([geo.col[v * 3], geo.col[v * 3 + 1], geo.col[v * 3 + 2], Math.min(1, geo.glow[v] / 4)], v * 4);
      }
      const lit = new THREE.BufferAttribute(new Float32Array(geo.n * 4), 4);
      lit.setUsage(THREE.DynamicDrawUsage);
      bg.setAttribute('position', new THREE.BufferAttribute(geo.pos, 3));
      bg.setAttribute('normal', new THREE.BufferAttribute(nor, 4));
      bg.setAttribute('color', new THREE.BufferAttribute(col, 4));
      bg.setAttribute('aLit', lit);
      const mesh = new THREE.Mesh(bg, this.leafMat);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      this.group.add(mesh);
      view.leaves.push({ mesh, geo, lit, hx, side, pz });
    };
    if (level < 0) {
      // A new way in, that is only being built: nothing but its scaffold.
    } else if (level === 0) {
      // The dwarfs clear the stones and the creepers away when they set about a door.
      // (And there is no mouth to hang them about until the cleft is cut: in the opening the cliff is whole.)
      if (!building && !sealed) hang(this.gatePart('mouth', () => caveMouth(wide)), x0, 0);
    } else if (building) {
      // The gate that stood is taken out before the next is built: the way stands open, under the scaffold.
    } else if (level === 1) {
      hang(this.gatePart('plankFrame', () => plankFrame(wide)), x0, 0);
      for (const side of [-1, 1]) hang(this.gatePart(`plankLeaf${side}`, () => plankLeaf(side)), side < 0 ? x0 : x0 + wide, side, LEAF_PIVOT);
    } else if (level === 2) {
      hang(this.gatePart('timberFrame', () => timberFrame(wide)), x0, 0);
      for (const side of [-1, 1]) hang(this.gatePart(`timberLeaf${side}`, () => timberLeaf(side)), side < 0 ? x0 : x0 + wide, side, LEAF_PIVOT);
    } else {
      // The great gate - or, past it, the iron gate and the gate of the king: leaves of the same size on the same hinges.
      const lib = propLib();
      const leaves = level >= 5 ? lib.gateKing : level === 4 ? lib.gateIron : this.gateLeaves;
      for (let i = 0; i < 2; i++) hang(this.gatePart(`greatLeaf${Math.min(level, 5)}:${i}`, () => leaves[i]), i === 0 ? x0 : x0 + wide, i === 0 ? -1 : 1);
    }
    if (building) {
      // The scaffold stands clear of what is there, and as wide and as high as what is to come.
      const next = GATES[building];
      const great = building >= 3;
      const sx0 = great ? -1.42 : -0.62, sx1 = great ? next.w + 1.42 : next.w + 0.62;
      const walk = great ? 4.26 : next.h + 0.45, high = great ? 6.3 : next.h + 1.25;
      hang(this.gatePart(`scaffold${building}:${stock}`, () => scaffold(sx0, sx1, high, walk, stock, great)), x0, 0);
      if (down > 0) hang(this.gatePart(`stilts${great ? 1 : next.w}:${down}`, () => stilts(sx0, sx1, down)), x0, 0);
    }
  }

  /** Hang the leaves of the gate as far open as they stand, and light them. */
  private drawGates(game: Game, dt: number): void {
    const plan = game.gatePlan;
    const done = game.gateDone;
    const stock = plan ? (done >= 0.66 ? 2 : done >= 0.3 ? 1 : 0) : 0;
    const seen = new Set<string>();
    let over = false;
    for (const g of game.gates) {
      const here = plan !== null && plan.x === g.x && plan.y === g.y;
      if (here) over = true;
      seen.add(`${g.x}:${g.y}`);
      this.drawGate(game, g, g.level, here ? plan.level : 0, stock, dt);
    }
    if (plan && !over) {
      seen.add(`${plan.x}:${plan.y}`);
      this.drawGate(game, { x: plan.x, y: plan.y, swing: 1, struck: -1000 }, -1, plan.level, stock, dt);
    }
    for (const [at, view] of this.gateViews) {
      if (seen.has(at)) continue;
      this.hangGate(view, 0, -1, 0, 0);
      this.gateViews.delete(at);
    }
  }

  private drawGate(game: Game, g: { x: number; y: number; swing: number; struck: number }, level: number, building: number, stock: number, dt: number): void {
    const at = `${g.x}:${g.y}`;
    let view = this.gateViews.get(at);
    if (!view) this.gateViews.set(at, (view = { leaves: [], y: g.y, key: '', swing: -1, shake: 0, age: 0 }));
    // (High up in the face, its scaffold stands on the ground below.)
    let down = 0;
    if (building) while (down < 20 && PASS[game.world.get(g.x, g.y - 1 - down, GATE_Z)]) down++;
    const key = `${level}:${building}:${stock}:${game.sealed ? 1 : 0}:${down}`;
    if (key !== view.key) {
      view.key = key;
      this.hangGate(view, g.x - 1, level, building, stock, game.sealed, down);
      view.swing = -1;
    }
    const swing = g.swing;
    view.age += dt;
    // Struck from outside, the leaves shake on their hinges for a moment.
    const since = game.time - g.struck;
    const shake = since >= 0 && since < 0.5 ? Math.exp(-since * 8) * Math.sin(since * 62) * 0.045 : 0;
    if (swing === view.swing && view.age < 0.5 && shake === 0 && view.shake === 0) return;
    view.shake = shake;
    view.swing = swing;
    view.age = 0;
    const w = this.world;
    // Eased, so that they start and stop gently; open, they stand out from the face like wings.
    const e = swing * swing * (3 - 2 * swing);
    for (const L of view.leaves) {
      const a = L.side * (e * 1.95 - shake * (1 - e));
      const ca = Math.cos(a), sa = Math.sin(a);
      const hz = GATE_Z + 0.08 + L.pz;
      L.mesh.matrix.makeRotationY(a).setPosition(L.hx, view.y, hz);
      L.mesh.matrixWorldNeedsUpdate = true;
      const g = L.geo, arr = L.lit.array as Float32Array;
      for (let v = 0; v < g.n; v++) {
        const x = g.pos[v * 3], y = g.pos[v * 3 + 1], z = g.pos[v * 3 + 2];
        const nx = g.nor[v * 3], ny = g.nor[v * 3 + 1], nz = g.nor[v * 3 + 2];
        // Where this corner is, and a good step out from it the way it faces: the light is read there.
        const wx = L.hx + x * ca + z * sa + (nx * ca + nz * sa) * 1.2;
        const wy = view.y + y + ny * 0.6;
        let wz = hz - x * sa + z * ca + (-nx * sa + nz * ca) * 1.2;
        // What stands still stands out of doors, against the cliff: its light is never read in the rock.
        if (L.side === 0) wz = Math.max(GATE_Z + 0.01, wz);
        const l = w.lightAt(Math.floor(wx), Math.max(view.y, Math.floor(wy)), Math.floor(wz));
        arr[v * 4] = skyOf(l) / SKY_MAX;
        arr[v * 4 + 1] = Math.min(1, warmOf(l) / LAMP_MAX);
        arr[v * 4 + 2] = Math.min(1, coldOf(l) / LAMP_MAX);
        arr[v * 4 + 3] = 1;
      }
      L.lit.needsUpdate = true;
    }
  }

  /** The light at a place, as three strengths of 0..1: the brighter of the feet and the head. */
  private lightAt(x: number, y: number, z: number): void {
    const a = this.world.lightAt(x, y, z), b = this.world.lightAt(x, y + 1, z);
    this.lit[0] = Math.max(skyOf(a), skyOf(b)) / SKY_MAX;
    this.lit[1] = Math.min(1, Math.max(warmOf(a), warmOf(b)) / LAMP_MAX);
    this.lit[2] = Math.min(1, Math.max(coldOf(a), coldOf(b)) / LAMP_MAX);
  }

  /** One piece of a figure: turned about its joint, and set on the figure where the joint is. */
  private part(b: Batch, jx: number, jy: number, jz: number, rx: number, colour: THREE.Color = WHITE, s = 1, ry = 0, rz = 0): void {
    if (ry !== 0 || rz !== 0) mT.makeRotationFromEuler(eT.set(rx, ry, rz, 'YXZ'));
    else mT.makeRotationX(rx);
    if (s !== 1) mT.scale(vS.set(s, s, s));
    mT.setPosition(jx, jy, jz);
    mO.multiplyMatrices(mB, mT);
    b.add(mO, this.lit[0], this.lit[1], this.lit[2], colour);
  }

  /**
   * A leg, the one at -x (`side` -1) or the one at +x: its thigh turned about the hip, its shin about the knee
   * and its boot about the ankle - by the same for a leg that is straight - and the whole of it turned out by
   * `splay`. One that goes armed has a plate over each.
   */
  private legOf(side: number, thigh: number, shin: number, foot: number, splay: number, armed: boolean): void {
    const ry = side * splay, sy = Math.sin(ry), cy = Math.cos(ry);
    const L1 = JOINT.knee, L2 = JOINT.ankle - JOINT.knee;
    // (What hangs so far below its joint, turned so, ends there.)
    const hx = side * JOINT.hipX;
    const k1 = -L1 * Math.sin(thigh), kx = hx + k1 * sy, ky = JOINT.hipY - L1 * Math.cos(thigh), kz = k1 * cy;
    const a1 = -L2 * Math.sin(shin), ax = kx + a1 * sy, ay = ky - L2 * Math.cos(shin), az = kz + a1 * cy;
    this.part(this.thigh, hx, JOINT.hipY, 0, thigh, WHITE, 1, ry);
    this.part(this.shin, kx, ky, kz, shin, WHITE, 1, ry);
    this.part(this.boot, ax, ay, az, foot, WHITE, 1, ry);
    if (armed) {
      this.part(this.cuisse, hx, JOINT.hipY, 0, thigh, WHITE, 1, ry);
      this.part(this.greave, kx, ky, kz, shin, WHITE, 1, ry);
      this.part(this.sabaton, ax, ay, az, foot, WHITE, 1, ry);
    }
  }

  /** How the arm at +x (`side` 1) or the other is turned to lay its fist on a point of the figure's own frame: into `guardHold`. */
  private reach(side: number, p: THREE.Vector3, which: number): void {
    const dx = p.x - side * JOINT.shoulderX, dy = p.y - JOINT.shoulderY, dz = p.z;
    const d = Math.hypot(dx, dy, dz) || 1;
    const rx = -Math.acos(Math.max(-1, Math.min(1, -dy / d))), ry = Math.atan2(dx, dz), len = Math.max(0.7, Math.min(1.07, d / 0.452));
    const G = guardHold;
    if (which === 0) {
      G.aRx = rx;
      G.aRy = ry;
      G.aLen = len;
    } else {
      G.bRx = rx;
      G.bRy = ry;
      G.bLen = len;
    }
  }

  /** A limb that is laid on what it holds: turned about its joint as `part` turns it, and showing `len` of its length. */
  private limb(b: Batch, jx: number, jy: number, jz: number, rx: number, ry: number, len: number, colour: THREE.Color = WHITE): void {
    mT.makeRotationFromEuler(eT.set(rx, ry, 0, 'YXZ'));
    if (len !== 1) mT.scale(vS.set(1, len, 1));
    mT.setPosition(jx, jy, jz);
    mO.multiplyMatrices(mB, mT);
    b.add(mO, this.lit[0], this.lit[1], this.lit[2], colour);
  }

  /** How much clear height one has over the floor it stands on, eased: its spear is borne by it. */
  private roomOf(id: number, x: number, y: number, z: number, dt: number): number {
    const fx = Math.floor(x), fy = Math.floor(y + 0.3), fz = Math.floor(z);
    let n = 0;
    while (n < 5 && !SOLID[this.world.get(fx, fy + n, fz)]) n++;
    const want = fy + n - y;
    const was = this.roomAmt.get(id);
    const now = was === undefined ? want : was + (want - was) * Math.min(1, dt * 5);
    this.roomAmt.set(id, now);
    return now;
  }

  /** The way a figure faces, turned towards where it means to face a little at a time. */
  private turned(id: number, want: number, dt: number): number {
    const had = this.facing.get(id);
    if (had === undefined) {
      this.facing.set(id, want);
      return want;
    }
    let d = want - had;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const step = Math.min(1, dt * 11);
    const now = had + d * step;
    this.facing.set(id, now);
    return now;
  }

  /**
   * A dwarf, as it stands at this moment. `ph` is where it is in its stride, `pace` how much of a stride
   * it is taking (0 standing, 1 walking), `tool` what it has in hand (0 nothing, 1 the pick, 2 the hammer, 3 the axe).
   * `carry` is what it has in its arms (see `LOAD`; -1 nothing), `ladders` how many it has on its back.
   * `armed` is for one that has taken up arms: it goes in plate and a helm, with its shield on its left arm
   * and its spear in its right hand while its hands are free, and both on its back while they are not.
   * `bare` is for work done with the bare hands, where there would be a hammer.
   * `wall` is how far it is into its place in the wall of shields (0 not at all, 1 set), `tier` which rank
   * of it (1 the front, 2 behind; 3 in the single line), and `jab` how far its spear is out in a thrust (0 drawn back, 1 at its full reach).
   * `crown` is for the king: his helm is his own.
   * `rest` is what it is at where the idle gather: 0 nothing, 1 talk, 2 a pipe, 3 a mug - and 4 a cup that is
   * being drunk now, at the cask. (-1, for one who tends a work: it is the press of the mint.)
   * `guard` is for one that stands guard: it goes in the same plate, with a halberd in both hands; `jab` is
   * then how far a blow of it has come down.
   * `bow` is for a crossbow dwarf: a coat of ring mail over its own clothes and a hat of iron, its crossbow
   * on its back - or, when it shoots, in its hands: `span` is then how long it is to its next bolt (1 just
   * loosed, 0 ready), and `jab` the kick of the bolt just gone. Seated (`A_SIT`), it is on the bench behind
   * it, the bow across its knees.
   */
  private drawFigure(
    id: number, look: number, px: number, py: number, pz: number, face: number, act: number, swing: number,
    ph: number, pace: number, holds: number, load: number, visitor: boolean, stun: boolean, time: number, dt: number, lifted = 0,
    carry = -1, ladders = 0, armed = false, bare = false, wall = 0, tier = 1, jab = 0, crown = false, rest = 0, guard = false, span = 0, bow = false,
  ): void {
    this.lightAt(Math.floor(px), Math.floor(py + 0.3), Math.floor(pz));
    const L = dwarfLook(look);
    // Where its feet are: what it bears is reckoned from there, however its stride lifts it.
    const fy = py;
    let hold: Borne | null = null;
    let legA = 0, armL = 0.06, armR = 0.06, lean = 0, roll = 0;
    let headYaw = 0, headPitch = 0, beardA = 0, lampA = 0;
    let tool = 0;
    let rollL = 0, rollR = 0, yawR = 0;
    // How it has what it carries: 0 not at all, 1 before it in both hands, 2 on a shoulder. It is never set
    // down: at work, as on a ladder, it goes up on a shoulder, out of the way of the hand that does the work.
    const C = carry >= 0 ? CARRIES[carry] : null;
    let held = 0;
    let inHand = false;
    let gHeld = false, gun = false, gLow = 0, gPitch = 0, gChop = 0;
    const sit = bow ? this.seated(id, act === A_SIT && !stun ? 1 : 0, dt) : 0;
    const going = act === A_WALK || act <= 0 || act === A_SIT;
    if (C && !stun && lifted < 0.5) held = going && !C.shoulder ? 1 : 2;
    const yaw = this.turned(id, face, dt);
    // Breath: it is never quite still.
    const breath = Math.sin(time * 1.7 + id * 2.3);
    if (stun) {
      mB.makeRotationY(yaw);
      mT.makeRotationX(-Math.PI / 2);
      mB.multiply(mT);
      py += 0.2;
    } else {
      if (act === A_WALK) {
        const s = Math.sin(ph) * pace;
        legA = s * 0.74;
        armL = 0.06 + s * 0.52;
        armR = 0.06 - s * 0.52;
        py += Math.abs(Math.cos(ph)) * 0.04 * pace;
        // Into its stride: leaning a little, more under a load; rolling from foot to foot.
        lean = (0.07 + 0.07 * Math.min(1, load / 6)) * pace;
        roll = Math.cos(ph) * 0.045 * pace;
        headPitch = -0.05 * pace + Math.sin(ph * 2) * 0.02 * pace;
        headYaw = Math.sin(time * 0.5 + id) * 0.18;
        beardA = Math.cos(ph * 2) * 0.06 * pace;
        lampA = Math.sin(ph) * 0.34 * pace;
      } else if (act === A_CLIMB) {
        const s = Math.sin(ph * 0.8);
        legA = s * 0.5;
        armL = -2.55 + s * 0.4;
        armR = -2.55 - s * 0.4;
        headPitch = -0.3;
        lampA = s * 0.15;
      } else if (act === A_DIG || act === A_FELL) {
        const c = (swing * (act === A_FELL ? 1.15 : 1.55)) % 1;
        const hit = c > 0.62 ? smooth((c - 0.62) / 0.38) : 0;
        armR = c < 0.62 ? -0.8 - 1.75 * smooth(c / 0.62) : -2.55 + 1.85 * hit;
        armL = -0.55 + (c > 0.62 ? 0.25 : 0);
        lean = c > 0.62 ? 0.18 * hit : 0.18 * (1 - smooth(c / 0.62));
        // The whole of it goes into the blow: the head follows the pick, the beard jumps when it lands.
        headPitch = c > 0.62 ? 0.2 * hit : -0.22 * smooth(c / 0.62);
        beardA = c > 0.9 ? -0.16 * (1 - (c - 0.9) / 0.1) : 0;
        legA = 0.12;
        lampA = c > 0.62 ? 0.2 * (1 - hit) : 0;
        tool = act === A_FELL ? 3 : 1;
      } else if (act === A_LIFT) {
        // Another stands on its shoulders: feet apart, both hands up to the other's ankles, head down under the weight.
        armL = -2.7 + breath * 0.02;
        armR = -2.7 - breath * 0.02;
        legA = 0.16;
        headPitch = 0.3;
        roll = Math.sin(time * 2.1 + id) * 0.012;
      } else if (act === A_BUILD || act === A_RIG) {
        const c = (swing * 2.4) % 1;
        armR = -1.25 + Math.sin(c * Math.PI * 2) * 0.5;
        armL = -0.95;
        lean = 0.08;
        headPitch = 0.12 + Math.sin(c * Math.PI * 2) * 0.05;
        tool = bare ? 0 : 2;
      } else if (act === A_TEND && rest === -1) {
        // At the press of the mint, in time with it: both hands on the bar and round with it as the die goes down,
        // the whole of him behind it; then back, and a fresh blank under the die with the left.
        const p = (time + 0.76) % 1;
        const down = p < 0.24 ? (p / 0.24) * (p / 0.24) : p < 0.32 ? 1 : 1 - smooth((p - 0.32) / 0.68);
        const lay = p > 0.5 && p < 0.9 ? Math.sin(((p - 0.5) / 0.4) * Math.PI) : 0;
        armR = -1.75 + down * 0.75;
        armL = -1.45 + down * 0.3 + lay * 0.3;
        yawR = 0.35 - down * 0.7;
        lean = 0.06 + down * 0.16;
        headPitch = 0.16 + down * 0.1;
        headYaw = 0.12 - down * 0.24;
        legA = 0.14;
        roll = (0.5 - down) * 0.05;
      } else if (act === A_TEND) {
        // At the fire: both hands in to it and out again, as with a rake; then a look at how it burns, a hand up against the heat.
        const c = (time * 0.42 + id * 0.31) % 1;
        const rake = c < 0.62 ? Math.sin((c / 0.62) * Math.PI * 2) * 0.5 + 0.5 : 0;
        const look = c >= 0.62 ? Math.sin(((c - 0.62) / 0.38) * Math.PI) : 0;
        armR = -1.0 - rake * 0.5 - look * 0.9;
        armL = -0.85 - rake * 0.42 + look * 0.75;
        yawR = -0.4 * look;
        lean = 0.1 + rake * 0.14 - look * 0.06;
        legA = 0.15;
        headPitch = 0.12 + rake * 0.06 - look * 0.16;
        headYaw = look * 0.3;
        lampA = rake * 0.12;
      } else {
        // Standing: it looks about it and shifts its weight.
        const w = time * 0.33 + id * 1.9;
        headYaw = Math.sin(w) * 0.5 + Math.sin(w * 2.7 + id) * 0.22;
        headPitch = Math.sin(w * 1.3 + 1) * 0.07;
        roll = Math.sin(time * 0.55 + id * 0.7) * 0.03;
        armL = 0.08 + breath * 0.025;
        armR = 0.08 - breath * 0.025;
        lampA = Math.sin(time * 1.1 + id) * 0.04;
        if (holds && held === 0) {
          tool = holds;
          armR = -0.35 + breath * 0.03;
        }
        if (rest > 0 && held === 0 && !armed && lifted < 0.5) {
          tool = 0;
          if (rest === 1) {
            // Talking: a hand that says as much as the mouth does, and a nod now and then.
            armR = -0.6 + Math.sin(time * 2.1 + id * 1.3) * 0.32 + Math.sin(time * 5.3 + id) * 0.07;
            yawR = -0.25;
            headYaw = Math.sin(time * 0.8 + id) * 0.2;
            headPitch = Math.sin(time * 2.6 + id * 0.7) * 0.07;
          } else if (rest === 2) {
            // A pipe in its teeth and a thumb in its belt: now and then a hand goes up to the bowl.
            armL = -0.28;
            const c = (time * 0.1 + id * 0.37) % 1;
            const up = c < 0.22 ? Math.sin((c / 0.22) * Math.PI) : 0;
            armR = 0.08 - up * 1.72;
            yawR = -0.5 * up;
            headYaw *= 0.35;
            headPitch = 0.02;
          } else {
            // A mug in its fist: held before it, and every so often lifted, tipped and lowered - and one that is
            // at its cup now lifts it as often as it has breath between.
            const c = rest === 4 ? (time * 0.34 + id * 0.41 + 0.93) % 1 : (time * 0.15 + id * 0.41) % 1;
            const long = rest === 4 ? 0.62 : 0.34;
            const sip = c < long ? Math.min(1, Math.sin((c / long) * Math.PI) * 1.6) : 0;
            armR = MUG_HOLD - 1.22 * sip;
            yawR = -0.62 * sip;
            headYaw *= 1 - sip;
            headPitch = headPitch * (1 - sip) - 0.14 * sip;
          }
        }
      }
      if ((guard || bow) && held === 0 && tool === 0 && lifted < 0.5) {
        // One of the watch. Where its two fists are, in its own frame - and so where what they hold is.
        gun = bow && act === A_SHOOT;
        if (sit > 0.01) {
          // On its bench: its hands come to the crossbow across its knees; it looks about it still.
          vGA.set(0.315 + (SEAT.a[0] - 0.315) * sit, 0.45 + (SEAT.a[1] - 0.45) * sit, 0.03 + (SEAT.a[2] - 0.03) * sit);
          vGB.set(-0.315 + (SEAT.b[0] + 0.315) * sit, 0.45 + (SEAT.b[1] - 0.45) * sit, 0.03 + (SEAT.b[2] - 0.03) * sit);
          lean += 0.06 * sit;
          roll *= 1 - sit;
        } else if (gun) {
          // The crossbow at its shoulder, levelled: lowered between bolts, to span it, and brought up again.
          gLow = smoothStep((span - 0.12) / 0.14) * smoothStep((0.94 - span) / 0.08);
          gPitch = 1.15 * gLow - 0.1 * jab * (1 - gLow);
          const hy = 0.93 - 0.3 * gLow, hz = 0.3 - 0.03 * jab * (1 - gLow);
          const cp = Math.cos(gPitch), sp = Math.sin(gPitch);
          vGA.set(0.06, hy - 0.05 * cp + 0.06 * sp, hz - 0.05 * sp - 0.06 * cp);
          vGB.set(0.03, hy - 0.05 * cp - 0.22 * sp, hz - 0.05 * sp + 0.22 * cp);
          vGX.set(0.06, hy, hz);
          headYaw = 0;
          headPitch = 0.05 + 0.3 * gLow;
          lean += 0.16 * gLow;
        } else if (guard) {
          // The halberd across its body, head up over the shoulder at +x: brought down before it in a blow.
          const q = act === A_HEW ? jab : 0;
          const sway = act === A_WALK ? Math.sin(ph) * 0.02 * pace : breath * 0.006;
          vGA.set(0.17 - 0.1 * q, 0.8 - 0.06 * q + sway, 0.3 + 0.22 * q);
          vGB.set(-0.14 + 0.08 * q, 0.5 + 0.12 * q - sway, 0.27 - 0.13 * q);
          lean += 0.2 * q;
          gChop = q;
        }
        if (guard || gun || sit > 0.01) {
          gHeld = true;
          this.reach(1, vGA, 0);
          this.reach(-1, vGB, 1);
        }
      }
      if (armed && !guard && held === 0 && tool === 0 && lifted < 0.5 && (act === A_WALK || act <= 0)) {
        // Its hands are free: the shield in the hand at +x - a figure that faces +z has its left there - and the
        // spear in the other. Where they are, and how it stands to them, is worked out in true measure; its arms
        // are laid on their grips.
        inHand = true;
        const B = this.bearing;
        B.tall = L.tall;
        B.broad = L.broad;
        B.wall = wall;
        B.tier = tier;
        B.pace = act === A_WALK ? pace : 0;
        B.ph = ph;
        B.lean = lean;
        B.bob = py - fy;
        B.breath = breath;
        B.out = jab;
        B.lift = this.wallLift;
        B.beat = this.wallBeat;
        B.room = this.roomOf(id, px, fy, pz, dt);
        hold = bear(B, this.borne);
        lean = hold.lean;
        // In the wall it looks the way the wall faces, over its shoulder: and it does not look about.
        headYaw = headYaw * (1 - wall * 0.85) + hold.turn;
        headPitch += (-0.05 - headPitch) * wall;
        roll *= 1 - wall;
        py = fy + B.bob * (1 - wall) - hold.squat;
      }
      if (held === 1 && C) {
        // Both hands to it: the arms do not swing, they give a little with each step.
        const give = act === A_WALK ? Math.sin(ph * 2) * 0.03 * pace : breath * 0.012;
        armL = C.hold + give;
        armR = C.hold + give;
        rollL = C.roll;
        rollR = -C.roll;
        lean += 0.05;
      } else if (held === 2 && C) {
        // A hand up to steady it: the right for what is carried there, the left for what is put up out of the way
        // to climb or to work. (The right hand has the tool while it works, and what lies on that shoulder lies there by itself.)
        if (C.shoulder) {
          if (going || act === A_CLIMB) armR = C.hold + breath * 0.012;
        } else if (act !== A_LIFT) armL = -2.35;
      }
      mB.makeRotationFromEuler(eT.set(lean, hold ? yaw - hold.turn : yaw, roll, 'YXZ'));
    }
    if (sit > 0) {
      // Down on the bench behind it: its thighs on the seat, whatever its size.
      py = fy - (JOINT.hipY * L.tall - BOW_STAND.seatY - 0.082 * L.broad) * sit;
      px -= Math.sin(yaw) * SEAT.back * sit;
      pz -= Math.cos(yaw) * SEAT.back * sit;
    }
    mB.scale(vS.set(L.broad, L.tall, L.broad));
    // One who is lifted stands on the shoulders of the one who lifts.
    const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
    if (hold) mB.setPosition(px + hold.bx * cosY + hold.bz * sinY, py, pz - hold.bx * sinY + hold.bz * cosY);
    else mB.setPosition(px, py + breath * 0.004 + lifted * LIFT_H, pz);
    const cloth = L.cloth, hair = L.hair;
    const chest = 1 + breath * 0.012;
    if (armed) this.part(this.cuirass, 0, 0, 0, 0, WHITE, chest);
    else {
      this.part(this.body, 0, 0, 0, 0, cloth, chest);
      // (A crossbow dwarf has its coat of mail over its clothes, and its belt over that.)
      this.part(bow ? this.mail : this.gear, 0, 0, 0, 0, WHITE, bow ? chest : 1);
    }
    const NY = JOINT.neckY * chest;
    this.part(this.head, 0, NY, 0, headPitch, WHITE, 1, headYaw);
    if (armed) this.part(crown ? this.kingHelm : this.helm, 0, NY, 0, headPitch, WHITE, 1, headYaw);
    else if (bow) this.part(this.mailHat, 0, NY, 0, headPitch, WHITE, 1, headYaw);
    else if (!visitor) this.part(this.hats[L.hat], 0, NY, 0, headPitch, L.hat === 1 ? cloth : WHITE, 1, headYaw);
    this.part(this.beards[L.beard], 0, NY, 0, headPitch + beardA, hair, 1, headYaw);
    const SY = JOINT.shoulderY * chest;
    if (hold) {
      // Each arm goes to what it holds: the one at +x to the grip of the shield, the other to the shaft of the spear.
      for (const b of [this.arm, this.hand, this.armPlate]) {
        const c = b === this.arm ? cloth : WHITE;
        this.limb(b, -JOINT.shoulderX, SY, 0, hold.pRx, hold.pRy, hold.pLen, c);
        this.limb(b, JOINT.shoulderX, SY, 0, hold.sRx, hold.sRy, hold.sLen, c);
      }
    } else if (gHeld) {
      // The arms of one of the watch, laid on its halberd or its crossbow.
      const G = guardHold;
      for (const b of [this.arm, this.hand, bow ? this.mailSleeve : this.armPlate]) {
        const c = b === this.arm ? cloth : WHITE;
        this.limb(b, JOINT.shoulderX, SY, 0, G.aRx, G.aRy, G.aLen, c);
        this.limb(b, -JOINT.shoulderX, SY, 0, G.bRx, G.bRy, G.bLen, c);
      }
    } else {
      this.part(this.arm, -JOINT.shoulderX, SY, 0, armL, cloth, 1, 0, rollL);
      this.part(this.arm, JOINT.shoulderX, SY, 0, armR, cloth, 1, yawR, rollR);
      this.part(this.hand, -JOINT.shoulderX, SY, 0, armL, WHITE, 1, 0, rollL);
      this.part(this.hand, JOINT.shoulderX, SY, 0, armR, WHITE, 1, yawR, rollR);
      if (armed) {
        // Plate over the sleeves: the dwarf's own colour still shows at the upper arm.
        this.part(this.armPlate, -JOINT.shoulderX, SY, 0, armL, WHITE, 1, 0, rollL);
        this.part(this.armPlate, JOINT.shoulderX, SY, 0, armR, WHITE, 1, 0, rollR);
      } else if (bow) {
        this.part(this.mailSleeve, -JOINT.shoulderX, SY, 0, armL, WHITE, 1, 0, rollL);
        this.part(this.mailSleeve, JOINT.shoulderX, SY, 0, armR, WHITE, 1, yawR, rollR);
      }
    }
    // Its legs: the one at -x and the one at +x. They swing all of a piece as it goes; one that bears arms in the
    // wall has them bent, to stand as it is set.
    if (hold) {
      this.legOf(-1, hold.legA, hold.shinA, hold.footA, hold.splay, armed);
      this.legOf(1, hold.legB, hold.shinB, hold.footB, hold.splay, armed);
    } else if (sit > 0.01) {
      // Seated: its thighs along the bench, its shins down before it, its feet flat and a little apart.
      for (const s of [-1, 1]) this.legOf(s, -s * legA * (1 - sit) - SEAT.thigh * sit, -s * legA * (1 - sit) - SEAT.shin * sit, -s * legA * (1 - sit), 0.16 * sit, false);
    } else {
      this.legOf(-1, legA, legA, legA, 0, armed);
      this.legOf(1, -legA, -legA, -legA, 0, armed);
    }
    if (tool === 1 && !stun) this.part(this.pick, JOINT.shoulderX, SY, 0, armR);
    else if (tool === 2 && !stun) this.part(this.hammer, JOINT.shoulderX, SY, 0, armR);
    else if (tool === 3 && !stun) this.part(this.axe, JOINT.shoulderX, SY, 0, armR);
    if (rest >= 3 && !stun && held === 0 && !armed && lifted < 0.5) this.part(this.mug, JOINT.shoulderX, SY, 0, armR, WHITE, 1, yawR, rollR);
    else if (rest === 2 && !stun) {
      this.part(this.pipe, 0, NY, 0, headPitch, WHITE, 1, headYaw);
      // Its smoke: three puffs, one after another, that rise from the bowl, swell, and thin away.
      const ch = Math.cos(headYaw), sh = Math.sin(headYaw);
      const bx = BOWL.x * ch + BOWL.z * sh, bz = -BOWL.x * sh + BOWL.z * ch;
      for (let k = 0; k < 3; k++) {
        const t = (time * 0.36 + id * 0.61 + k / 3) % 1;
        const s = (0.45 + t * 1.25) * (t > 0.7 ? (1 - t) / 0.3 : 1) * (t < 0.08 ? t / 0.08 : 1);
        this.part(this.puff, bx + Math.sin(t * 5 + k * 2.1 + id) * 0.035 * t, NY + BOWL.y + 0.03 + t * 0.5, bz + 0.02 + t * 0.06, 0, WHITE, Math.max(0.01, s));
      }
    }
    if (bow) {
      // A crossbow dwarf has left its bag with its tools: its crossbow is on its back, or in its hands, or across its knees.
      if (!stun) {
        const l0 = this.lit[0], l1 = this.lit[1], l2 = this.lit[2];
        if (gHeld && gun) {
          mT.makeRotationX(gPitch).setPosition(vGX.x, vGX.y, vGX.z);
          (span < 0.12 ? this.crossbowSpanned : this.crossbow).add(mO.multiplyMatrices(mB, mT), l0, l1, l2);
        } else if (sit > 0.5) {
          mT.makeRotationFromEuler(eT.set(0.08, SEAT.turn, 0, 'YXZ')).setPosition(SEAT.x, SEAT.y, SEAT.z);
          this.crossbow.add(mO.multiplyMatrices(mB, mT), l0, l1, l2);
        } else {
          // On its back: its bow across its shoulders, a little askew, as a thing is that hangs by a strap.
          mT.makeRotationFromEuler(eT.set(-Math.PI / 2, 0, 0.32, 'ZXY')).setPosition(0.03, 0.9 - CROSSBOW * CROSSBOW_FORE + 0.06, -0.3);
          this.crossbow.add(mO.multiplyMatrices(mB, mT), l0, l1, l2);
        }
      }
    } else if (!armed) {
      // The bag on its back is for tools: the pick is strapped to it whenever it is not in hand, and ladders stand behind it.
      // (One who goes in armour has left bag, pick and ladders behind.)
      this.part(this.pack, 0, 0, 0, 0);
      if (tool !== 1 && !stun) this.part(this.pickBack, 0, 0, 0, 0);
      for (let k = 0; k < ladders && k < 2; k++) this.part(this.ladderBack, k * 0.03, 0, -k * 0.065, 0, WHITE, 1, 0, k * 0.13 - 0.05);
    } else if (guard) {
      if (!stun) {
        if (gHeld) {
          // The halberd, from the lower fist to the upper: its blade forward - and, as a blow comes down, under it.
          vGY.subVectors(vGA, vGB).normalize();
          vGX.set(0, -gChop, 1 - gChop).normalize();
          vGX.addScaledVector(vGY, -vGX.dot(vGY)).normalize();
          vGZ.crossVectors(vGX, vGY);
          mT.makeBasis(vGX, vGY, vGZ).setPosition(vGB.x - vGY.x * HALBERD_GRIP[0], vGB.y - vGY.y * HALBERD_GRIP[0], vGB.z - vGY.z * HALBERD_GRIP[0]);
        } else mT.makeRotationFromEuler(eT.set(0.07, 0, 0.13, 'YXZ')).setPosition(-0.1, 0.06, -0.3);
        this.halberd.add(mO.multiplyMatrices(mB, mT), this.lit[0], this.lit[1], this.lit[2]);
      }
    } else if (!stun) {
      // Shield and spear are of one size, whoever bears them: they are set in the frame of its place, not of its body.
      mT.makeRotationY(yaw).setPosition(px, fy + lifted * LIFT_H, pz);
      if (hold) {
        this.shield.add(mO.multiplyMatrices(mT, hold.shield), this.lit[0], this.lit[1], this.lit[2]);
        this.spear.add(mO.multiplyMatrices(mT, hold.spear), this.lit[0], this.lit[1], this.lit[2]);
      } else {
        // Its hands are wanted: the shield is on its back, and the spear stands behind that.
        mO.makeRotationY(Math.PI).setPosition(0, SLUNG.shieldY, SLUNG.shieldZ).premultiply(mT);
        this.shield.add(mO, this.lit[0], this.lit[1], this.lit[2]);
        mO.makeRotationZ(0.05).setPosition(SLUNG.spearX, SLUNG.spearY, SLUNG.spearZ).premultiply(mT);
        this.spear.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      }
    }
    // What it carries, it carries in the open: before it, or on a shoulder.
    if (held === 1) this.part(this.loads[carry], 0, 0, 0, 0);
    else if (held === 2 && C) {
      if (C.shoulder) this.part(this.loads[carry], 0, 0, 0, 0);
      else this.part(this.loads[carry], -0.37, 1.0 - C.y, -C.z, 0);
    }
    // The lantern at its belt swings as it goes. (One that goes in armour has left it with its bag.)
    if (!armed && !bow) this.part(this.lantern, JOINT.lampX, JOINT.lampY, JOINT.lampZ, lampA, WHITE, 1, 0, roll * 2);
    if (visitor) this.part(this.hood, 0, 0, 0, 0);
  }

  /**
   * How far a spear is out, so long after its thrust began. In the wall the thrusts go by the drill: a beat
   * out and a beat back, and the spear is at its full reach between the two. Otherwise it is quick.
   */
  private static thrust(since: number, drilled: boolean): number {
    const span = drilled ? 2 * WAR.beat : 0.5;
    if (since < 0 || since >= span) return 0;
    const s = Math.sin((Math.PI * since) / span);
    return s * s * (3 - 2 * s);
  }

  /** How far a figure is into its place in the wall of shields: towards `want`, a little at a time. */
  /** How far a crossbow dwarf is sat down, eased: it steps back and sits, and gets up again, in a moment. */
  private seated(id: number, want: number, dt: number): number {
    const was = this.sitAmt.get(id) ?? 0;
    const now = was + (want - was) * Math.min(1, dt * 5);
    if (now > 0.003 || want > 0) this.sitAmt.set(id, now);
    else if (was > 0) this.sitAmt.delete(id);
    return now > 0.003 || want > 0 ? now : 0;
  }

  private walled(id: number, want: number, dt: number): number {
    const was = this.wallAmt.get(id) ?? 0;
    const now = was + (want - was) * Math.min(1, dt * 4.5);
    if (now > 0.003 || want > 0) this.wallAmt.set(id, now);
    else if (was > 0) this.wallAmt.delete(id);
    return now < 0.003 ? 0 : now;
  }

  private drawDwarf(game: Game, d: Dwarf, alpha: number, time: number, dt: number): void {
    let px = d.ox + (d.rx - d.ox) * alpha, pz = d.oz + (d.rz - d.oz) * alpha;
    let py = d.oy + (d.ry - d.oy) * alpha;
    // (Over the gold, if there is any: it gives a little under a boot.)
    py += this.goldPile.over(px, py, pz) * 0.85;
    const holds = !d.task ? 0 : d.task.kind === 'dig' ? 1 : d.task.kind === 'fell' ? 3 : 0;
    const kind = d.task ? d.task.kind : '';
    // In its place in the block, out of doors, with the shields up: one of a wall of them.
    const set = d.armed && d.rank > 0 && game.formed && game.wall && d.free && d.stun <= 0;
    const wall = this.walled(d.id, set ? 1 : 0, dt);
    this.drawFigure(
      d.id, d.look, px, py, pz, d.face + d.turn, d.act, d.swing, time * 9.5 + d.id * 1.7, 1, holds, d.load, d.visitor, d.stun > 0, time, dt, d.lifted,
      loadOf(d.pack), d.pack[R_LADDER] ?? 0, d.armed || d.guard, kind === 'arm' || kind === 'feed', wall, game.line ? 3 : d.rank === 2 ? 2 : 1, ActorsView.thrust(game.time - d.thrust, set),
      false, d.md <= 0 && !d.task ? d.rest : d.act === A_DRINK && !d.load ? 4 : d.act === A_TEND && game.structs.get(d.post)?.kind === 'mint' ? -1 : 0, d.guard, d.bow ? Math.max(0, Math.min(1, d.shotT / (WAR.every * GUARD.reload))) : 0, d.bow,
    );
  }

  /** One piece of a villager: as `part`, with the light and the frame that are set. */
  private vpart(b: Batch, jx: number, jy: number, jz: number, rx: number, colour: THREE.Color = WHITE, ry = 0): void {
    this.part(b, jx, jy, jz, rx, colour, 1, ry);
  }

  /** The swing of a cudgel that comes down when `f` reaches 0, `f` running from 1 just after the last blow: up over the head, and down. */
  private static blow(f: number): number {
    const up = -3.05, down = -1.15;
    if (f > 0.34) return down + (up - down) * Math.min(1, (1 - f) / 0.5);
    const d = 1 - f / 0.34;
    return up + (down - up) * d * d;
  }

  /**
   * One of the valley folk: on the road behind a barrow, or standing at a table with the barrow set down
   * beside it - or flat on its back behind it, or on its way home without it. And those who come by night.
   */
  /**
   * Seen with the king's own eyes, one who fights him is drawn a step off from them: a goblin that thrusts its head at
   * him from the next cell would have him look out through the back of its skull. Where it is to be drawn goes into `stood`.
   */
  private stand(t: Trader, x: number, y: number, z: number, room: number): void {
    const s = this.stood, e = this.eye;
    s.x = x;
    s.z = z;
    if (!this.hideKing || !t.raid || t.dead > 0 || Math.abs(e.y - y - 1.2) > 2) return;
    const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz);
    if (d >= room || d < 1e-3) return;
    s.x = e.x + (dx / d) * room;
    s.z = e.z + (dz / d) * room;
  }

  private drawTrader(game: Game, t: Trader, alpha: number, time: number, dt: number): void {
    if (t.troll) {
      this.drawTroll(t, alpha, time, dt);
      return;
    }
    if (t.gob) {
      // Hand over hand on the rope of a lift, or on a ladder: it is going straight up or down, or hangs in a shaft.
      const climbs = t.dead <= 0 && ((t.md > 0 && t.fx === t.x && t.fz === t.z && t.fy !== t.y) || game.nav.afloat(t.x, t.y, t.z));
      // (In the shaft of a lift, the rope is down the middle of it: it hangs from that, its face to it.)
      let ropeX = NaN, ropeZ = NaN;
      if (climbs) {
        for (const s of game.lifts) {
          if (t.x < s.x || t.x > s.x + 1 || t.z < s.z || t.z > s.z + 1) continue;
          ropeX = s.x + 1;
          ropeZ = s.z + 1;
          break;
        }
      }
      this.drawGoblin(t, alpha, time, dt, climbs, ropeX, ropeZ);
      return;
    }
    // One who beats on the gate stands a cell out from it, and steps in to reach it.
    const reach = t.raid && t.state === 6 && t.job === 5 && t.md <= 0 ? RAID.lean : 0;
    const was = this.lunge.get(t.id) ?? 0;
    const lunge = was + (reach - was) * Math.min(1, dt * 5);
    if (lunge > 0.001 || reach > 0) this.lunge.set(t.id, lunge);
    else if (was > 0) this.lunge.delete(t.id);
    const fy = t.oy + (t.ry - t.oy) * alpha;
    this.stand(t, t.ox + (t.rx - t.ox) * alpha, fy, t.oz + (t.rz - t.oz) * alpha - lunge, 1.3);
    const px = this.stood.x, pz = this.stood.z, py = fy + this.goldPile.over(px, fy, pz) * 0.85;
    this.lightAt(Math.floor(px), Math.floor(py + 0.3), Math.floor(pz));
    const raid = t.raid;
    const L = villagerLook(t.look, raid);
    const down = !raid && (t.state === 3 || t.state === 4);
    // (One who has been struck down by a spear: it lies where it fell.)
    const fallen = raid && t.dead > 0;
    const fray = raid && !fallen && t.job === 7;
    // (One who travels alone has no stall: it stands by its barrow, the shafts in its hands.)
    const walking = raid ? !fallen && !fray && ((t.state !== 6 && t.state !== 8 && t.state !== 10) || t.md > 0) : !down && (t.state !== 1 || t.lone);
    const bare = !raid && t.bare;
    // Where the wheel of its barrow is: on the way ahead of it, round the corner and down the step first.
    const wx = t.owx + (t.wx - t.owx) * alpha, wy = t.owy + (t.wy - t.owy) * alpha, wz = t.owz + (t.wz - t.owz) * alpha;
    const ahead = Math.hypot(wx - px, wz - pz);
    // It walks after its barrow, whichever way the step it is taking happens to lie.
    const yaw = this.turned(t.id, !raid && walking && ahead > 0.4 ? Math.atan2(wx - px, wz - pz) : t.face, dt);
    const ph = time * 6.2 + t.id * 1.3;
    const breath = Math.sin(time * 1.4 + t.id * 2.1);
    // Its legs go while it does, and stop when it has to wait.
    const stride = this.gait.get(t.id) ?? 0;
    const pace = stride + ((t.md > 0 ? 1 : 0) - stride) * Math.min(1, dt * 8);
    this.gait.set(t.id, pace);
    // Down a flight of stairs it leans back and holds the barrow in; up one, it puts its back into it.
    const fall = Math.max(-1.6, Math.min(1.6, wy - py));
    // How long it has been at what it is at, to the moment that is drawn.
    const since = t.hit - (1 - alpha) * TICK;
    let legA = 0, armL = 0.05, armR = 0.05, lean = 0, headYaw = 0, headPitch = 0;
    // Flat on its back: 0 on its feet, 1 on the floor.
    let lie = 0;
    const shouting = t.sayT > 0;
    if (raid) {
      // One who has come to rob has its hands free: they swing as it goes, and are busy in the market.
      const w = time * 0.5 + t.id * 1.7;
      if (fallen) {
        // Over backwards, and still.
        const a = Math.min(1, Math.max(0, WAR.lie - t.dead) / 0.45);
        lie = a * a;
        armR = 0.05 + (-2.6 - 0.05) * lie;
        armL = 0.05 + (-0.5 - 0.05) * lie;
        legA = 0.1 * lie;
        headYaw = 0.7 * lie;
      } else if (fray) {
        // At the shields: the cudgel comes down on them, again and again.
        const f = Math.max(0, Math.min(1, t.strikeT / WAR.raider.every));
        armR = ActorsView.blow(f);
        armL = -0.8 + Math.sin(time * 7 + t.id) * 0.25;
        lean = f < 0.34 ? 0.26 : 0.06;
        headPitch = 0.12;
      } else if (raid && (t.state === 11 || t.state === 12) && t.md <= 0) {
        // By their fire, waiting: stooped to it, their hands held out over it; now and then one looks round at the mountain.
        const look = Math.sin(w * 0.37 + t.id) > 0.82 ? 1 : 0;
        armL = -1.0 + Math.sin(w * 1.3) * 0.06;
        armR = -1.05 + Math.sin(w * 1.1 + 1) * 0.06;
        lean = 0.2;
        headPitch = 0.18 * (1 - look);
        headYaw = look * 1.1 + Math.sin(w * 0.6) * 0.12;
      } else if (raid && t.job === 5 && t.state !== 6 && t.md <= 0) {
        // At a door within: the cudgel on it, and a fist beside it.
        const f = Math.max(0, Math.min(1, t.hit / RAID.bangEvery));
        armR = ActorsView.blow(f);
        armL = -1.5 + Math.sin(time * 9 + t.id * 2) * 0.5;
        lean = f < 0.34 ? 0.22 : 0.04;
        headPitch = -0.05;
      } else if (walking) {
        legA = Math.sin(ph) * 0.55 * pace;
        armL = legA * 0.75;
        armR = -legA * 0.75;
        lean = 0.07 * pace;
        headYaw = Math.sin(w) * 0.25;
      } else if (t.state === 8 && t.job === 2) {
        // Up goes the cudgel, and down on a head.
        const f = Math.max(0, Math.min(1, t.hit / RAID.strike));
        armR = f > 0.28 ? -0.3 - 2.75 * Math.min(1, (1 - f) / 0.55) : -3.05 + 1.9 * (1 - f / 0.28) ** 2;
        armL = -0.5;
        lean = f > 0.28 ? -0.08 : 0.2;
        headPitch = 0.1;
      } else if (t.state === 8 && t.job === 3) {
        // It lays about it: blow after blow, each as it is heard.
        const f = ((t.hit / RAID.blowEvery) % 1 + 1) % 1;
        armR = ActorsView.blow(f);
        armL = -0.9 + Math.sin(time * 7 + t.id) * 0.3;
        lean = f < 0.34 ? 0.3 : 0.1;
        headPitch = 0.2;
      } else if (t.state === 8) {
        armR = -0.95 + Math.sin(time * 5.2 + t.id) * 0.32;
        armL = -0.7 + Math.sin(time * 4.4 + t.id * 2) * 0.3;
        lean = 0.24;
        headPitch = 0.22;
        headYaw = Math.sin(w * 2) * 0.3;
      } else if (t.job === 5) {
        // At the leaves of a shut gate: the cudgel on them, and a fist beside it.
        const f = Math.max(0, Math.min(1, t.hit / RAID.bangEvery));
        armR = ActorsView.blow(f);
        armL = -1.5 + Math.sin(time * 9 + t.id * 2) * 0.5;
        lean = f < 0.34 ? 0.22 : 0.04;
        headPitch = shouting ? -0.3 : -0.05;
      } else {
        // Before a shut gate with no place at it: it looks it up and down, and shakes its cudgel at it.
        headYaw = Math.sin(w) * 0.7 + Math.sin(w * 2.3) * 0.2;
        headPitch = -0.12 + Math.sin(w * 0.8) * 0.12;
        armL = 0.06 + breath * 0.02;
        armR = 0.06 - breath * 0.02;
        if (shouting) {
          headYaw *= 0.2;
          headPitch = -0.32;
          armR = -2.55 + Math.sin(time * 11 + t.id) * 0.3;
          armL = -0.4;
        }
      }
    } else if (down) {
      // Struck, it goes over backwards in half a second, and lies; come round, it gets up more slowly than it fell.
      const a = t.state === 3 ? Math.min(1, Math.max(0, since) / 0.5) : 1 - Math.min(1, Math.max(0, since) / 1.4);
      lie = t.state === 3 ? a * a : a * a * (3 - 2 * a);
      armR = 0.05 + (-2.8 - 0.05) * lie;
      armL = 0.05 + (-0.4 - 0.05) * lie;
      legA = 0.07 * lie;
      headYaw = 0.85 * lie;
      headPitch = -0.12 * lie;
      if (t.state === 4 && lie < 0.2) {
        // On its feet again, none too steady, and with a good deal to say: a fist goes with it.
        const w = time * 1.9 + t.id;
        lean = Math.sin(w) * 0.05;
        headYaw = Math.sin(time * 4.4 + t.id) * 0.34;
        headPitch = 0.04;
        armL = 0.1;
        armR = shouting ? -2.45 + Math.sin(time * 11 + t.id) * 0.26 : -0.25;
      }
    } else if (bare) {
      // Home on its own two feet, head down, and in a hurry.
      legA = Math.sin(ph) * 0.52 * pace;
      armL = legA * 0.7;
      armR = -legA * 0.7;
      lean = 0.13 * pace;
      headPitch = 0.24;
    } else if (walking) {
      legA = Math.sin(ph) * (0.5 - Math.min(0.2, Math.abs(fall) * 0.14)) * pace;
      // Both hands on the shafts.
      armL = armR = -0.62;
      lean = 0.1 + fall * (fall < 0 ? 0.13 : 0.1);
      headPitch = -0.04;
    } else {
      // Behind the table: it looks about for custom, and now and then lays a hand on its wares.
      const w = time * 0.3 + t.id * 1.7;
      headYaw = Math.sin(w) * 0.5 + Math.sin(w * 2.3) * 0.2;
      headPitch = 0.06 + Math.sin(w * 1.1) * 0.05;
      armR = -0.5 + Math.sin(w * 0.9) * 0.25;
      armL = 0.08 + breath * 0.02;
    }
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    // Going over, its feet go from under it towards its table, and it comes down on its back behind where it stood.
    mB.makeRotationFromEuler(eT.set(lean - lie * 1.53, yaw, 0, 'YXZ'));
    mB.scale(vS.set(L.broad, L.tall, L.broad));
    mB.setPosition(px + sy * lie * 0.36, py + (walking ? Math.abs(Math.cos(ph)) * 0.035 * pace : 0) + lie * 0.2 * L.broad, pz + cy * lie * 0.36);
    const J = JOINT_V;
    this.vpart(this.vBody, 0, 0, 0, 0, L.cloth);
    this.vpart(this.vTrim, 0, 0, 0, 0);
    this.vpart(this.vHead, 0, J.neckY, 0, headPitch, WHITE, headYaw);
    if (raid) {
      // Hooded and masked, in a cloak, a cudgel in its fist - and, once the market is robbed, a full sack on its back.
      this.vpart(this.vFaces[0], 0, J.neckY, 0, headPitch, L.hair, headYaw);
      this.vpart(this.rMask, 0, J.neckY, 0, headPitch, WHITE, headYaw);
      this.vpart(this.rCowl, 0, J.neckY, 0, headPitch, WHITE, headYaw);
      this.vpart(this.rCloak, 0, 0, 0, 0);
      this.vpart(this.rCudgel, J.shoulderX, J.shoulderY, 0, armR);
      if (t.state === 9 && game.robbed) this.vpart(this.rSack, 0, 0, 0, 0);
    } else {
      this.vpart(this.vHairs[L.locks], 0, J.neckY, 0, headPitch, L.hair, headYaw);
      this.vpart(this.vFaces[L.face], 0, J.neckY, 0, headPitch, L.hair, headYaw);
      // (Its hat is off its head as it goes over, and lies where it fell until its owner has gone.)
      if (L.hat >= 0 && lie < 0.25 && t.state !== 4 && !bare) this.vpart(this.vHats[L.hat], 0, J.neckY, 0, headPitch, WHITE, headYaw);
      if (L.over >= 0) this.vpart(this.vOvers[L.over], 0, 0, 0, 0);
    }
    this.vpart(this.vArm, -J.shoulderX, J.shoulderY, 0, armL, L.cloth);
    this.vpart(this.vArm, J.shoulderX, J.shoulderY, 0, armR, L.cloth);
    this.vpart(this.vHand, -J.shoulderX, J.shoulderY, 0, armL);
    this.vpart(this.vHand, J.shoulderX, J.shoulderY, 0, armR);
    this.vpart(this.vLeg, -J.hipX, J.hipY, 0, legA, L.legs);
    this.vpart(this.vLeg, J.hipX, J.hipY, 0, -legA, L.legs);
    this.vpart(this.vBoot, -J.hipX, J.hipY, 0, legA);
    this.vpart(this.vBoot, J.hipX, J.hipY, 0, -legA);
    if (raid) return;
    if (down && (t.state === 3 ? lie > 0.5 : since < 2.6)) {
      // Senseless, or only just not: stars go round its head.
      vP.set(0, J.neckY + 0.3, 0).applyMatrix4(mB);
      const n = t.state === 3 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a = time * 2.6 + t.id + (i * Math.PI * 2) / n;
        mO.makeRotationY(time * 3.1 + i * 2).setPosition(vP.x + Math.cos(a) * 0.3, vP.y + 0.34 + Math.sin(a * 2 + i) * 0.04, vP.z + Math.sin(a) * 0.3);
        this.stars.add(mO, 1, 1, 1, STAR);
      }
    }
    if (bare || raid) return;
    if (walking) {
      // The barrow goes before: its shafts in the trader's hands, its wheel on the ground where the wheel
      // is - nose down over a step, nose up onto one - and it rocks a little on that one wheel.
      // (All of it in the barrow's own measure: it is drawn `FOLK_GEAR` of the size it was modelled.)
      const k = FOLK_GEAR;
      const tip = Math.asin(Math.max(-0.95, Math.min(0.95, (0.6696 * k + py - wy) / (1.98 * k)))) - 0.405;
      const ct = Math.cos(tip), st = Math.sin(tip);
      const up = k * (0.02 + 0.7126 - (0.78 * ct + 1.1 * st)), fwd = k * (1.2 - 1.1448 - 0.78 * st + 1.1 * ct);
      mO.makeRotationFromEuler(eT.set(tip, yaw, Math.sin(ph) * 0.03 * pace, 'YXZ')).setPosition(px + sy * fwd, py + up, pz + cy * fwd);
      this.barrows.add(mO, this.lit[0], this.lit[1], this.lit[2]);
    } else if (game.market && !game.wrecks.has(t.spot)) {
      // Its stall before it, two cells wide, under an awning of its own colour: half of it before the trader,
      // and half before the barrow, which is set down at its elbow. (Broken up, it is drawn with the wrecks.)
      const st = game.stall(game.market, t.spot);
      const fs = Math.sin(st.face), fc = Math.cos(st.face);
      // Under the cudgels it jumps at every blow.
      const jolt = this.stallJolt(game, t, time);
      mO.makeRotationFromEuler(eT.set(jolt * 0.05, st.face, jolt * 0.035, 'YXZ')).setPosition(st.tx + 0.5 + fc * 0.5, game.market.y, st.tz + 0.5 - fs * 0.5);
      this.tables[t.deal & 3].add(mO, this.lit[0], this.lit[1], this.lit[2]);
      this.awnings.add(mO, this.lit[0], this.lit[1], this.lit[2], L.cloth);
      mO.makeRotationFromEuler(eT.set(0, st.face + 0.1, -jolt * 0.06, 'YXZ')).setPosition(st.x + 0.5 + fc - fs * 0.62, game.market.y, st.z + 0.5 - fs - fc * 0.62);
      this.barrows.add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
  }

  /**
   * One of the goblins of the woods: loping, bent over, its claws near the floor; hopping before a shut
   * gate; both hands in the gold; at the shields with what it has in its fist; hand over hand up a rope;
   * flat on its back - or off with a sack.
   */
  private drawGoblin(t: Trader, alpha: number, time: number, dt: number, climbs = false, ropeX = NaN, ropeZ = NaN): void {
    let py = t.oy + (t.ry - t.oy) * alpha;
    this.stand(t, t.ox + (t.rx - t.ox) * alpha, py, t.oz + (t.rz - t.oz) * alpha, 1.75);
    let px = this.stood.x, pz = this.stood.z;
    py += this.goldPile.over(px, py, pz) * 0.85;
    this.lightAt(Math.floor(px), Math.floor(py + 0.3), Math.floor(pz));
    // It takes hold, and lets go, in a moment - not all at once.
    const was = this.hang.get(t.id) ?? 0;
    const hang = was + ((climbs ? 1 : 0) - was) * Math.min(1, dt * 8);
    if (hang > 0.002 || climbs) this.hang.set(t.id, hang);
    else if (was > 0) this.hang.delete(t.id);
    let face = t.face;
    if (climbs && ropeX === ropeX) {
      // On the rope of a lift: in to the middle of the shaft, as near as four of them can hang at one height.
      const dx = ropeX - px, dz = ropeZ - pz, l = Math.hypot(dx, dz);
      if (l > 0.05) {
        face = Math.atan2(dx, dz);
        px += (dx / l) * Math.min(l, 0.36) * hang;
        pz += (dz / l) * Math.min(l, 0.36) * hang;
      }
    }
    const yaw = this.turned(t.id, face, dt);
    const stride = this.gait.get(t.id) ?? 0;
    const pace = stride + ((t.md > 0 ? 1 : 0) - stride) * Math.min(1, dt * 9);
    this.gait.set(t.id, pace);
    // (Longer legs than it had: fewer strides to the same ground.)
    const ph = time * 8.2 + t.id * 1.9;
    const J = JOINT_G;
    const tint = GOBLIN_SKIN[t.look % GOBLIN_SKIN.length];
    let legA = 0, armL = 0.25, armR = 0.25, lean = 0.3, headPitch = -0.2, headYaw = 0, lie = 0;
    const w = time * 0.9 + t.id * 1.3;
    if (t.dead > 0) {
      const a = Math.min(1, Math.max(0, WAR.lie - t.dead) / 0.35);
      lie = a * a;
      armL = 0.25 + (-2.4 - 0.25) * lie;
      armR = 0.25 + (-1.2 - 0.25) * lie;
      legA = 0.3 * lie;
    } else if (t.job === 7) {
      // At the shields: it hews down at them, and jumps back.
      const f = Math.max(0, Math.min(1, t.strikeT / WAR.goblin.every));
      armR = f > 0.3 ? -1.0 - 1.5 * (1 - f) : -2.5 + 1.9 * (f / 0.3);
      armL = -0.7;
      lean = f > 0.3 ? 0.2 : 0.5;
      py += f > 0.3 ? 0 : 0.1;
    } else if (pace > 0.05) {
      // It lopes: long bent legs, long arms swinging low.
      legA = Math.sin(ph) * 0.7 * pace;
      armL = 0.25 + legA * 0.6;
      armR = 0.25 - legA * 0.6;
      lean = 0.3 + 0.12 * pace;
      py += Math.abs(Math.cos(ph)) * 0.08 * pace;
      headYaw = Math.sin(w * 2) * 0.3;
    } else if (t.job === 5) {
      // At a door, or the gate: both fists on it by turns, and its whole weight after them.
      const s = Math.sin(time * 13 + t.id * 1.7);
      armL = -1.7 + s * 0.6;
      armR = -1.7 - s * 0.6;
      lean = 0.38 + Math.abs(s) * 0.14;
      py += Math.max(0, s) * 0.07;
      headPitch = -0.3;
    } else if (t.state === 11 || t.state === 12 || (t.state === 14 && t.spot < 6)) {
      // By their fire: squatting on their heels round it, long hands to the flames, heads never still.
      py -= 0.24;
      legA = 0.5;
      armL = -1.2 + Math.sin(w * 2.1) * 0.12;
      armR = -1.25 + Math.sin(w * 1.7 + 1) * 0.12;
      lean = 0.5;
      headYaw = Math.sin(w * 1.4) * 0.7;
      headPitch = -0.1;
    } else if (t.state === 8) {
      // Both hands in the gold, by turns.
      const s = Math.sin(time * 11 + t.id);
      armL = -0.9 + s * 0.5;
      armR = -0.9 - s * 0.5;
      lean = 0.62;
      headPitch = 0.1;
    } else if (t.state === 6) {
      // Kept out, or waiting its turn: it hops from foot to foot, looks about it, and shakes a fist.
      const hop = Math.max(0, Math.sin(time * 7 + t.id * 2.1));
      py += hop * 0.15;
      legA = Math.sin(time * 7 + t.id * 2.1) * 0.25;
      armR = -2.2 + Math.sin(time * 12 + t.id) * 0.35;
      headYaw = Math.sin(w * 1.7) * 0.6;
      headPitch = -0.35;
    } else {
      headYaw = Math.sin(w) * 0.6;
      armL = 0.25 + Math.sin(w * 1.3) * 0.06;
    }
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    mB.makeRotationFromEuler(eT.set(lean * (1 - lie) - lie * 1.5, yaw, 0, 'YXZ'));
    if (hang > 0.002 && t.dead <= 0) {
      // On a rope, or a ladder: upright against it, one long arm over the other, its knees drawn up by turns, and its face to where it is going.
      const s = Math.sin(time * 6.5 + t.id * 1.9);
      armL += (-2.75 + s * 0.45 - armL) * hang;
      armR += (-2.75 - s * 0.45 - armR) * hang;
      legA += (s * 0.55 - legA) * hang;
      lean += (0.06 - lean) * hang;
      headPitch += ((t.y > t.fy ? -0.55 : 0.3) - headPitch) * hang;
      headYaw *= 1 - hang;
    }
    // A head and more over a dwarf, bent as it is, and no broader: all arms and legs. Each is of a size of its
    // own, and is put together of a body, a head and a thing to kill with of its own.
    const size = 0.95 + ((t.look >> 4) % 5) * 0.02;
    const kb = (t.look >> 7) % GOBLIN_KINDS, kh = (t.look >> 10) % GOBLIN_KINDS, kw = (t.look >> 13) % GOBLIN_KINDS;
    mB.scale(vS.set(size, size, size));
    mB.setPosition(px + sy * lie * 0.5, py + lie * 0.3, pz + cy * lie * 0.5);
    this.part(this.gBody[kb], 0, 0, 0, 0, tint);
    this.part(this.gHead[kh], 0, J.neckY, 0.02, headPitch, tint, 1, headYaw);
    this.part(this.gArm, -J.shoulderX, J.shoulderY, 0, armL, tint);
    this.part(this.gArm, J.shoulderX, J.shoulderY, 0, armR, tint);
    this.part(this.gLeg, -J.hipX, J.hipY, 0, legA - lean * 0.6 * (1 - lie), tint);
    this.part(this.gLeg, J.hipX, J.hipY, 0, -legA - lean * 0.6 * (1 - lie), tint);
    if (t.dead <= 0 && t.state !== 8) this.part(this.gWeapon[kw], J.shoulderX, J.shoulderY, 0, armR);
    if (t.loot > 0 && t.dead <= 0) this.part(this.gSack, 0, 0, 0, -0.1);
  }

  /**
   * A cave troll: standing over its fire with its weight on one foot, the club on the floor; on its way, heavily, from side to side;
   * the club over its shoulder and down - on somebody, or on the rock in its way; flat on its back.
   */
  private drawTroll(t: Trader, alpha: number, time: number, dt: number): void {
    const J = JOINT_T, T = WAR.troll, P = this.troll;
    const py = t.oy + (t.ry - t.oy) * alpha;
    this.stand(t, t.ox + (t.rx - t.ox) * alpha, py, t.oz + (t.rz - t.oz) * alpha, 2.5);
    const px = this.stood.x, pz = this.stood.z;
    this.lightAt(Math.floor(px), Math.floor(py + 0.3), Math.floor(pz));
    const yaw = this.turned(t.id, t.face, dt * 0.55);
    const stride = this.gait.get(t.id) ?? 0;
    const pace = stride + ((t.md > 0 && t.dead <= 0 ? 1 : 0) - stride) * Math.min(1, dt * 6);
    this.gait.set(t.id, pace);
    const ph = time * 4.4 + t.id, w = time * 0.8 + t.id * 1.7;
    // What the joints are turned by: the trunk, the jaw, each arm and fore-arm, the wrist with the club, each thigh and shin, and the head to the side.
    const sway = Math.sin(w), step = Math.sin(ph) * pace;
    let lean = 0.1 + 0.03 * Math.sin(w * 2) + 0.08 * pace, jaw = 0.2 + 0.1 * Math.sin(w * 2.3), headYaw = sway * 0.5 * (1 - pace), headPitch = 0.08;
    let aL = -0.1 + 0.05 * sway - step * 0.35, bL = -0.35, aR = -0.3 + step * 0.35, bR = -0.75 + 0.35 * pace, wrist = 1.05, roll = 0.02 * sway + 0.07 * step;
    let uL = step * 0.42, vL = Math.max(0, -Math.cos(ph)) * 0.55 * pace, uR = -step * 0.42, vR = Math.max(0, Math.cos(ph)) * 0.55 * pace;
    let lie = 0, quick = 7;
    if (t.dead > 0) {
      const a = Math.min(1, Math.max(0, T.lie - t.dead) / 0.8);
      lie = a * a;
      // (One arm at its side, the other flung up past its head with the club at the end of it; one knee drawn up.)
      lean = 0;
      aL = 0.32 * lie;
      bL = -0.12;
      aR = -3.42 * lie;
      bR = -0.1;
      wrist = 1.05 + 0.9 * lie;
      uL = -0.5 * lie;
      vL = 1.0 * lie;
      uR = 0.3 * lie;
      vR = 0.05;
      jaw = 0.6;
      headPitch = -0.35 * lie;
      quick = 12;
    } else if (t.job === 7 || t.job === 5) {
      // Up over its shoulder goes the club, and hangs there a moment; and down it comes with the whole of it behind it.
      const f = Math.max(0, Math.min(1, t.job === 7 ? t.strikeT / T.every : t.hit / T.smash));
      const up = f > 0.16 ? Math.min(1, (1 - f) / 0.45) : f / 0.16;
      const e = up * up * (3 - 2 * up);
      lean = 0.5 - 0.62 * e;
      aR = -0.95 - 1.2 * e;
      bR = -0.15 - 1.0 * e;
      wrist = 0.95 - 0.35 * e;
      aL = -0.55 - 0.75 * e;
      bL = -0.5 - 0.4 * e;
      uL = -0.3 + 0.1 * e;
      vL = 0.3;
      uR = 0.25;
      vR = 0.1;
      jaw = 0.25 + 0.4 * e;
      headYaw = 0;
      headPitch = -0.1 + 0.15 * e;
      quick = f <= 0.16 || f > 0.93 ? 40 : 10;
    } else if (t.state === 15) {
      // Awake, and after somebody: its jaw open, its head thrust out.
      jaw = 0.5 + 0.08 * Math.sin(time * 5);
      headYaw *= 0.5;
      lean += 0.06;
    }
    const want = [lean, jaw, headYaw, headPitch, aL, bL, aR, bR, wrist, uL, vL, uR, vR, roll];
    let p = this.trollPose.get(t.id);
    if (!p) this.trollPose.set(t.id, (p = [...want]));
    const k = Math.min(1, dt * quick);
    for (let i = 0; i < want.length; i++) p[i] += (want[i] - p[i]) * k;
    [lean, jaw, headYaw, headPitch, aL, bL, aR, bR, wrist, uL, vL, uR, vR, roll] = p;
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    // (On its back it lies as far behind where it stood as it is long, by half: the middle of it stays where it was.)
    mB.makeRotationFromEuler(eT.set(-lie * 1.52, yaw, roll * (1 - lie), 'YXZ'));
    const bob = Math.abs(Math.cos(ph)) * 0.05 * pace;
    mB.setPosition(px + sy * lie * 1.2, py + bob + lie * 0.62, pz + cy * lie * 1.2);
    const sl = Math.sin(lean), cl = Math.cos(lean);
    // A place on the trunk, when that is bent over from the hips.
    const onY = (y: number, z: number): number => J.hipY + (y - J.hipY) * cl - z * sl;
    const onZ = (y: number, z: number): number => (y - J.hipY) * sl + z * cl;
    this.part(P.body, 0, onY(0, 0), onZ(0, 0), lean);
    const ny = onY(J.neckY, J.neckZ), nz = onZ(J.neckY, J.neckZ);
    this.part(P.head, 0, ny, nz, headPitch, WHITE, 1, headYaw);
    // (The jaw hangs from the head, and turns with it.)
    const jy = J.jawY * Math.cos(headPitch) - J.jawZ * Math.sin(headPitch), jz = J.jawY * Math.sin(headPitch) + J.jawZ * Math.cos(headPitch);
    this.part(P.jaw, Math.sin(headYaw) * jz, ny + jy, nz + Math.cos(headYaw) * jz, headPitch + jaw, WHITE, 1, headYaw);
    for (const side of [-1, 1]) {
      const a = lean + (side < 0 ? aL : aR), b = a + (side < 0 ? bL : bR);
      const ay = onY(J.shoulderY, J.shoulderZ), az = onZ(J.shoulderY, J.shoulderZ);
      this.part(P.arm, side * J.shoulderX, ay, az, a);
      const ey = ay + J.elbow * Math.cos(a), ez = az + J.elbow * Math.sin(a);
      this.part(side < 0 ? P.foreL : P.foreR, side * J.shoulderX, ey, ez, b);
      if (side > 0) {
        const h = J.hand - 0.1;
        this.part(P.club, side * J.shoulderX, ey + h * Math.cos(b) - 0.03 * Math.sin(b), ez + h * Math.sin(b) + 0.03 * Math.cos(b), b + wrist);
      }
      const u = side < 0 ? uL : uR, v = u + (side < 0 ? vL : vR);
      this.part(P.thigh, side * J.hipX, J.hipY, 0, u);
      this.part(P.shin, side * J.hipX, J.hipY + J.knee * Math.cos(u), J.knee * Math.sin(u), v);
    }
  }

  /** What stands before the troll caves: a stake to either side of each mouth, a midden before it - and the black of it, while nobody has looked in. */
  private drawDens(game: Game): void {
    const gen = game.world.gen;
    if (!this.denSpots) {
      this.denSpots = game.dens.map(({ site: s }) => {
        const ix = IN_X[s.dir], iz = IN_Z[s.dir], ax = iz !== 0 ? 1 : 0, az = ix !== 0 ? 1 : 0;
        const turn = Math.atan2(-ix, -iz);
        // The best of the places within so many cells of the mouth and so far to one side: level ground that nothing grows on, and that nobody walks by.
        const near = (o0: number, o1: number, sides: number[]): { x: number; y: number; z: number; turn: number } => {
          let best = { x: s.x, y: s.y, z: s.z, turn }, least = Infinity;
          for (let o = o0; o <= o1; o++) for (const q of sides) {
            const x = s.x - ix * o + ax * q, z = s.z - iz * o + az * q, c = z * WX + x, y = gen.heightAt(x, z);
            const cost = Math.abs(y - s.y) * 1.5 + (o - o0) * 0.4 + Math.abs(q - sides[0]) * 0.3 + (gen.flora[c] ? 6 : 0);
            if (cost >= least) continue;
            least = cost;
            best = { x: x + 0.5, y, z: z + 0.5, turn };
          }
          return best;
        };
        // (Seen from outside, the left of the mouth is to one side or the other, as it faces.)
        return [near(s.cut + 1, s.cut + 3, [-1, -2]), near(s.cut + 1, s.cut + 3, [2, 3]), near(s.cut + 2, s.cut + 6, [4, 3, -3, -4])];
      });
    }
    game.dens.forEach((d, i) => {
      this.denSpots![i].forEach((p, k) => {
        this.lightAt(Math.floor(p.x), p.y, Math.floor(p.z));
        mB.makeRotationY(p.turn + (k === 0 ? 0.2 : k === 1 ? -0.2 : 0.3)).setPosition(p.x, p.y, p.z);
        this.part(k < 2 ? this.denStakes[k] : this.denBones, 0, 0, 0, 0);
      });
      if (d.found) return;
      const s = d.site, ix = IN_X[s.dir], iz = IN_Z[s.dir], o = DEN.porch;
      this.lit.fill(0);
      for (let k = 0; k < 2; k++) for (let y = s.y; y < s.y + 5; y++) {
        const x = s.x + ix * (o - 1) + (iz !== 0 ? k : 0), z = s.z + iz * (o - 1) + (ix !== 0 ? k : 0);
        if (d.shape.get(x, y, z) !== 2) continue;
        mB.makeRotationY(Math.atan2(-ix, -iz)).setPosition(x + 0.5 + ix * 0.48, y, z + 0.5 + iz * 0.48);
        this.part(this.denBlack, 0, 0, 0, 0);
      }
    });
  }

  /** How hard the stall of one who lies struck down is being hit this moment: 0 when nobody is at it, and a jump that dies away after each blow. */
  private stallJolt(game: Game, t: Trader, time: number): number {
    if (t.state !== 3) return 0;
    for (const r of game.traders) {
      if (!r.raid || r.aim !== t.id || r.job !== 3) continue;
      const f = ((r.hit / RAID.blowEvery) % 1 + 1) % 1;
      const s = (1 - f) * RAID.blowEvery;
      return Math.exp(-s * 7) * Math.sin(s * 40 + time * 0.001);
    }
    return 0;
  }

  /** What is left of the stalls that were broken up: each where it stood, in the colours of whoever kept it. */
  private drawWrecks(game: Game): void {
    const m = game.market;
    if (!m || game.wrecks.size === 0) return;
    for (const [spot, look] of game.wrecks) {
      const st = game.stall(m, spot);
      const fs = Math.sin(st.face), fc = Math.cos(st.face);
      this.lightAt(st.tx, m.y, st.tz);
      mO.makeRotationY(st.face).setPosition(st.tx + 0.5 + fc * 0.5, m.y, st.tz + 0.5 - fs * 0.5);
      this.tableWrecks.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      this.awningWrecks.add(mO, this.lit[0], this.lit[1], this.lit[2], villagerLook(look, false).cloth);
      mO.makeRotationY(st.face + 0.1).setPosition(st.x + 0.5 + fc - fs * 0.62, m.y, st.z + 0.5 - fs - fc * 0.62);
      this.barrowWrecks.add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
  }

  /**
   * The cup in the king's own hand, as he sees it while he has it: brought up from below before his eyes, and
   * every so often to his mouth - which is a little under them - and tipped, further as there is less in it.
   */
  private drawOwnCup(game: Game, dt: number): void {
    const has = this.hideKing && game.kingCup > 0;
    if (!this.hideKing) this.cupUp = 0;
    this.cupUp += ((has ? 1 : 0) - this.cupUp) * Math.min(1, dt * (has ? 4 : 7));
    if (!has && this.cupUp < 0.02) {
      this.cupUp = 0;
      this.cupClock = 0;
      return;
    }
    if (has) {
      this.cupClock += dt;
      this.cupLeft = game.kingCup / MEAD.king;
    }
    // A draught: up, held, and down again; and a breath before the next.
    const t = (this.cupClock + SIP.first) % SIP.every;
    const q = has ? smoothStep((t - SIP.wait) / SIP.up) * (1 - smoothStep((t - SIP.wait - SIP.up - SIP.long) / SIP.up)) : 0;
    const breath = Math.sin(this.cupClock * 1.7) * 0.003;
    // Where the near side of its rim is, as his eyes see it (x to the right, y up, -z ahead): held before him, and at his mouth.
    const low = (1 - this.cupUp) * 0.3;
    const rx = 0.085 * (1 - q), ry = -0.1 + breath - 0.035 * q - low, rz = -0.36 + 0.165 * q;
    const tip = 0.16 + (0.8 + 0.42 * (1 - this.cupLeft)) * q, turn = -0.12 * (1 - q), lay = 0.05 * (1 - q);
    const s = SIP.size;
    mT.makeRotationFromEuler(eT.set(tip, turn, lay, 'YXZ'));
    // (It turns about that place on its rim.)
    vCup.set(0, CUP.rim, CUP.out).applyMatrix4(mT);
    mT.scale(vS.set(s, s, s)).setPosition((rx - vCup.x) * s, (ry - vCup.y) * s, (rz - vCup.z) * s);
    mO.multiplyMatrices(this.sight, mT);
    const k = game.king;
    this.lightAt(Math.floor(k.x), Math.floor(k.y + 0.01), Math.floor(k.z));
    this.ownCup.add(mO, this.lit[0], this.lit[1], this.lit[2]);
    this.ownSleeve.add(mO, this.lit[0], this.lit[1], this.lit[2], dwarfLook(k.look).cloth);
    // What is in it lies level, as far as the cup lets it: higher up the side that is down.
    const depth = CUP.floor + (CUP.full - CUP.floor) * (0.08 + 0.92 * this.cupLeft);
    let slope = Math.min(1.15, Math.tan(Math.min(1.3, tip)));
    const at = Math.min(depth, CUP.rim - 0.004 - CUP.r * slope);
    slope = Math.min(slope, Math.max(0, (at - CUP.floor) / CUP.r));
    mB.set(1, 0, 0, 0, 0, 1, slope, at, 0, 0, 1, 0, 0, 0, 0, 1);
    mB.premultiply(mO);
    this.ownMead.add(mB, this.lit[0], this.lit[1], this.lit[2]);
  }

  /** The king: a dwarf like the others, who goes where the one who plays walks him. */
  private drawKing(game: Game, time: number, dt: number): void {
    const k = game.king;
    const walking = k.pace > 0.08;
    const down = game.kingDown > 0;
    // Armed, and out of doors with the block, its shields up: he stands in the front of its wall - and goes in it, when it goes.
    const set = game.kingArmed && game.formed && game.wall && !down && game.kingAbroad;
    const wall = this.walled(-1, set ? 1 : 0, dt);
    // His look is where his eyes point; a figure faces the other way about from that.
    this.drawFigure(
      -1, k.look, k.x + game.kingLx, k.y, k.z + game.kingLz, k.face + Math.PI, walking ? A_WALK : game.kingAct, game.kingSwing, k.stride * 4.6, Math.min(1, k.pace * 1.2), 0, 0, false, down, time, dt, 0,
      -1, 0, game.kingArmed, false, wall, game.line ? 3 : 1, ActorsView.thrust(game.time - game.kingThrust, set), true, walking ? 0 : game.kingCup > 0 ? 4 : game.kingRest,
    );
  }

  /** Which model a planned piece will be, going by what stands round it. */
  private ghostOf(game: Game, plan: BuildPlan, x: number, y: number, z: number): PropGeo {
    const lib = propLib(), w = this.world;
    const wall = (): number => {
      for (let s = 0; s < 4; s++) if (SOLID[w.get(x + SIDES[s][0], y, z + SIDES[s][1])]) return s;
      return -1;
    };
    // Of rock a piece is rough, of stone dressed: the plan shows which it will be.
    const fine = isFine(plan.id);
    switch (plan.piece) {
      case 'block':
        return this.blockGeo;
      case 'pillar': {
        const below = plain(w.get(x, y - 1, z)) === PILLAR || game.builds.get(cellKey(x, y - 1, z))?.piece === 'pillar';
        const above = plain(w.get(x, y + 1, z)) === PILLAR || game.builds.get(cellKey(x, y + 1, z))?.piece === 'pillar';
        return (fine ? lib.pillarFine : lib.pillar)[below ? 0 : 1][above ? 0 : 1];
      }
      case 'stairs':
        return (fine ? lib.stairsFine : lib.stairs)[stairDir(plan.id)];
      case 'crenel':
        return fine ? lib.crenelFine : lib.crenel;
      case 'bigpillar': {
        const same = (yy: number): boolean => w.get(x, yy, z) === plan.id || game.builds.get(cellKey(x, yy, z))?.id === plan.id;
        return (fine ? lib.pillarBigFine : lib.pillarBig)[plan.id & 3][same(y - 1) ? 0 : 1][same(y + 1) ? 0 : 1];
      }
      case 'ladder': {
        // The sides as the library has them: -z, +x, +z, -x.
        const order = [[0, -1], [1, 0], [0, 1], [-1, 0]];
        for (let k = 0; k < 4; k++) if (SOLID[w.get(x + order[k][0], y, z + order[k][1])]) return lib.ladder[k];
        return lib.ladderFree;
      }
      case 'torch': {
        const s = wall();
        return s < 0 ? lib.torchFloor : lib.torchWall[s];
      }
      default: {
        if (SOLID[w.get(x, y + 1, z)]) return lib.lanternHang;
        const s = wall();
        return s < 0 ? lib.lanternPost : lib.lanternWall[s];
      }
    }
  }

  private rebuildPlans(game: Game): void {
    if (this.ghost) {
      this.group.remove(this.ghost);
      this.ghost.geometry.dispose();
      this.ghost = null;
    }
    // Each with where its own middle goes, and how many quarter turns it is turned.
    const list: { g: PropGeo; x: number; y: number; z: number; a: number }[] = [];
    let total = 0;
    for (const [key, plan] of game.builds) {
      if (list.length >= 1500) break;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const g = this.ghostOf(game, plan, x, y, z);
      list.push({ g, x: x + 0.5, y, z: z + 0.5, a: 0 });
      total += g.n;
    }
    const lib = propLib();
    for (const s of game.structs.values()) {
      const geo = this.ghostGeo.get(s.kind);
      if (s.built || !geo) continue;
      const g = flatOf(geo);
      list.push({ g, x: s.x + s.sx / 2, y: s.y, z: s.z + s.sz / 2, a: FRONT_TURN[s.dir] });
      total += g.n;
    }
    if (total > 0) {
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3), surf = new Float32Array(total * 3);
      let n = 0;
      for (const { g, x, y, z, a } of list) {
        const ca = Math.cos(a), sa = Math.sin(a);
        for (let v = 0; v < g.n; v++, n++) {
          const px = g.pos[v * 3], pz = g.pos[v * 3 + 2], nx = g.nor[v * 3], nz = g.nor[v * 3 + 2];
          pos[n * 3] = px * ca + pz * sa + x;
          pos[n * 3 + 1] = g.pos[v * 3 + 1] + y;
          pos[n * 3 + 2] = -px * sa + pz * ca + z;
          nor[n * 3] = nx * ca + nz * sa;
          nor[n * 3 + 1] = g.nor[v * 3 + 1];
          nor[n * 3 + 2] = -nx * sa + nz * ca;
          for (let k = 0; k < 3; k++) col[n * 3 + k] = g.col[v * 3 + k] * g.col[v * 3 + k];
          surf[n * 3 + 1] = g.metal[v];
          // Flames are left out of a plan: nothing burns there yet.
          surf[n * 3 + 2] = Math.min(1, g.glow[v]);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('surf', new THREE.BufferAttribute(surf, 3));
      this.ghost = new THREE.Mesh(geo, this.ghostMat);
      this.ghost.frustumCulled = false;
      this.ghost.renderOrder = 8;
      this.group.add(this.ghost);
    }
  }

  /** The works that stand: each where it is, turned the way its front faces, in the light that falls before it. */
  private rebuildStructs(game: Game): void {
    let n = 0, racks = 0, guards = 0;
    for (const s of game.structs.values()) {
      if (!s.built || !this.looks.has(s.kind)) continue;
      n++;
      if (isRack(s.kind)) racks++;
      else if (s.kind === 'guard') guards++;
    }
    // There are never many of them: every model has room for as many as there are works.
    for (const b of this.workBatches) {
      b.reserve(n);
      b.begin();
    }
    const onRacks = [this.rackSuits, this.rackShields, this.rackSpears, this.kingSuits, this.guardGear, this.bowGear, this.meetKegs];
    for (const b of onRacks) {
      b.reserve(b === this.guardGear || b === this.bowGear || b === this.meetKegs ? n : racks * RACK.cols.length + guards);
      b.begin();
    }
    this.forgeSeen = 0;
    this.mintAt.length = 0;
    this.doorAt.length = 0;
    this.hoistAt.length = 0;
    for (const s of game.structs.values()) {
      const look = this.looks.get(s.kind);
      if (!s.built || !look) continue;
      const cx = s.x + s.sx / 2, cz = s.z + s.sz / 2;
      const fire = s.lit && (SMELT[s.kind]?.perCoal ?? 0) > 0;
      if (s.kind === 'yard') this.lightAt(Math.floor(cx), s.y, Math.floor(cz));
      else {
        // The light that falls on its face: read a step out in front of it.
        const deep = (FRONT_X[s.dir] !== 0 ? s.sx : s.sz) / 2 + 0.5;
        this.lightAt(Math.floor(cx + FRONT_X[s.dir] * deep), s.y, Math.floor(cz + FRONT_Z[s.dir] * deep));
        // A furnace that burns is never dark to look at.
        if (fire) this.lit[1] = Math.max(this.lit[1], 0.75);
      }
      mO.makeRotationY(FRONT_TURN[s.dir]).setPosition(cx, s.y, cz);
      // A furnace says how it stands by its fire: black coals when it is banked, red ones when it is lit, and flames over them when it is at work.
      (s.lit ? look.hot : s.on ? look.warm : look.cold).add(mO, this.lit[0], this.lit[1], this.lit[2]);
      if (s.kind === 'mint') this.mintAt.push({ s, lit: [this.lit[0], this.lit[1], this.lit[2]] });
      if (s.kind === 'hoist') this.hoistAt.push(s);
      // A trestle with mead has its cask on it; a guard stand whose guard is off duty has its suit, its halberd and its crossbow.
      if (s.kind === 'meet' && s.held > 0) this.meetKegs.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      if (s.kind === 'guard' && s.arms[0] > 0) {
        this.guardGear.add(mO, this.lit[0], this.lit[1], this.lit[2]);
        this.rackSuits.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      }
      if (s.kind === 'xbow' && s.arms[0] > 0) this.bowGear.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      if (isDoor(s.kind)) {
        // A door is seen from both sides: it is lit by the brighter of them.
        const l0 = this.lit[0], l1 = this.lit[1], l2 = this.lit[2];
        this.lightAt(Math.floor(cx - FRONT_X[s.dir]), s.y, Math.floor(cz - FRONT_Z[s.dir]));
        this.doorAt.push({ s, lit: [Math.max(l0, this.lit[0]), Math.max(l1, this.lit[1]), Math.max(l2, this.lit[2])] });
      }
      if (isRack(s.kind)) {
        // What it holds. (A spear is modelled standing on its butt: `lean` lays it over, its head towards +x.)
        const put = (b: Batch, x: number, y: number, z: number, lean = 0): void => {
          mT.makeRotationZ(-lean).setPosition(x, y, z);
          mB.multiplyMatrices(mO, mT);
          b.add(mB, this.lit[0], this.lit[1], this.lit[2]);
        };
        if (s.kind === 'rack') {
          // A suit on each stump, a shield on the wall behind it, and the spears on their hooks under the coping.
          const slope = Math.asin(RACK.spearRise / SPEAR), half = SPEAR / 2;
          for (let i = 0; i < RACK.cols.length; i++) {
            const col = RACK_ORDER[i], x = RACK.cols[col];
            if (i < s.arms[0]) put(this.rackSuits, x, 0, 0);
            if (i < s.arms[1]) put(this.rackShields, x, RACK.shieldY, RACK.shieldZ + (col % 2) * RACK.lap);
            if (i < s.arms[2]) {
              // Head to butt, turn about: the odd ones point the other way, and lie a little before the even.
              const way = i % 2 === 0 ? 1 : -1, y = RACK.spearY + i * RACK.spearStep;
              put(this.rackSpears, -way * half * Math.cos(slope), y - half * Math.sin(slope), RACK.spearZ + (i % 2) * RACK.spearLap, way * (Math.PI / 2 - slope));
            }
          }
        } else {
          // The king's own: his suit, his shield over it, and his spear leaning behind them from corner to corner.
          if (s.arms[0] > 0) put(this.kingSuits, 0, 0, 0);
          if (s.arms[1] > 0) put(this.rackShields, 0, KING_RACK.shieldY, KING_RACK.shieldZ);
          if (s.arms[2] > 0) put(this.rackSpears, KING_RACK.spearX, KING_RACK.spearY, KING_RACK.spearZ, KING_RACK.spearLean);
        }
      }
      if (!SMELT[s.kind]) continue;
      // What lies in its bins and on its slab, in the light of its own mouth.
      const shows = workShows(s);
      this.forgeSeen = (this.forgeSeen * 31 + shows + 1) | 0;
      const coal = shows & 3, inn = (shows >> 2) & 3, out = shows >> 4;
      if (coal && look.coal.length) look.coal[coal - 1].add(mO, this.lit[0], this.lit[1], this.lit[2]);
      if (inn && look.inn.length) look.inn[inn - 1].add(mO, this.lit[0], this.lit[1], this.lit[2]);
      if (out && look.out.length) look.out[out - 1].add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
    for (const b of this.workBatches) b.end();
    for (const b of onRacks) b.end();
  }

  /** The leaves of the doors within, as far open as each stands: they open away from their front, back against the wall. */
  private drawDoors(): void {
    const [one, left, right, ironL, ironR] = this.doorLeaves;
    let doors = 0, gates = 0, irons = 0;
    for (const { s } of this.doorAt) {
      if (s.kind === 'door') doors++;
      else if (s.kind === 'irongate') irons++;
      else gates++;
    }
    one.reserve(doors);
    left.reserve(gates);
    right.reserve(gates);
    ironL.reserve(irons);
    ironR.reserve(irons);
    for (const b of this.doorLeaves) b.begin();
    for (const { s, lit } of this.doorAt) {
      const e = s.swing * s.swing * (3 - 2 * s.swing), a = e * 1.5;
      mO.makeRotationY(FRONT_TURN[s.dir]).setPosition(s.x + s.sx / 2, s.y, s.z + s.sz / 2);
      // One that has been beaten down hangs open off its top hinge, sagging, until it is mended.
      const sag = s.broken ? 1 : 0;
      const hang = (b: Batch, hx: number, turn: number, side: number): void => {
        mPress.makeRotationFromEuler(eT.set(sag * 0.09, turn, sag * side * 0.07, 'YXZ')).setPosition(hx, -sag * 0.05, 0);
        mB.multiplyMatrices(mO, mPress);
        b.add(mB, lit[0], lit[1], lit[2]);
      };
      if (s.kind === 'door') hang(one, -(0.5 - JAMB), a, 1);
      else {
        hang(s.kind === 'irongate' ? ironL : left, -(1 - JAMB), a, 1);
        hang(s.kind === 'irongate' ? ironR : right, 1 - JAMB, -a * (1 - sag * 0.25), -1);
      }
    }
    for (const b of this.doorLeaves) b.end();
  }

  /**
   * The lifts: each cage where it is in its shaft, the rope down to it from the drum, the drum turned as far
   * as the rope is paid out - and the guides in the corners of the shaft, as far down as it goes. Each in
   * the light of the level it is at: a shaft is dark at the foot.
   */
  private drawHoists(alpha: number): void {
    const [cages, drums, ropes, guides] = this.hoistParts;
    let levels = 0;
    for (const s of this.hoistAt) levels += s.cage ? s.cage.depth : 0;
    cages.reserve(this.hoistAt.length);
    drums.reserve(this.hoistAt.length);
    ropes.reserve(levels + this.hoistAt.length * 3);
    guides.reserve(levels);
    for (const b of this.hoistParts) b.begin();
    for (const s of this.hoistAt) {
      const c = s.cage;
      const cx = s.x + 1, cz = s.z + 1;
      const deck = c ? c.odeck + (c.deck - c.odeck) * alpha : s.y;
      mO.makeRotationY(FRONT_TURN[s.dir]).setPosition(cx, s.y, cz);
      // The drum: the rope leaves the front of it, so that it turns over towards the front as the cage goes down.
      this.lightAt(s.x, s.y + 1, s.z);
      mT.makeRotationX((s.y - deck) / HOIST_DRUM.r).setPosition(0, HOIST_DRUM.y, HOIST_DRUM.z);
      mB.multiplyMatrices(mO, mT);
      drums.add(mB, this.lit[0], this.lit[1], this.lit[2]);
      // The rope, a metre at a time, from the drum down to where it is made fast to the cage.
      const from = s.y + HOIST_DRUM.y, to = deck + HOIST_BAIL;
      for (let y = from; y > to + 0.01; y -= 1) {
        this.lightAt(s.x, Math.floor(y - 0.5), s.z);
        mT.makeScale(1, Math.min(1, y - to), 1).setPosition(cx, y, cz);
        ropes.add(mT, this.lit[0], this.lit[1], this.lit[2]);
      }
      // The cage.
      this.lightAt(s.x, Math.floor(deck + 0.5), s.z);
      mO.setPosition(cx, deck, cz);
      cages.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      // The guides, a level at a time under the frame.
      for (let k = 1; c && k <= c.depth; k++) {
        this.lightAt(s.x, s.y - k, s.z);
        mT.makeTranslation(cx, s.y - k + 1, cz);
        guides.add(mT, this.lit[0], this.lit[1], this.lit[2]);
      }
    }
    for (const b of this.hoistParts) b.end();
  }

  /** The press of each mint: a stroke a second while it works - the arm swung round, the die driven down - and back up. */
  private drawPresses(game: Game): void {
    const arms = this.mintArms;
    arms.reserve(this.mintAt.length);
    arms.begin();
    for (const { s, lit } of this.mintAt) {
      let swing = 0;
      if (s.lit) {
        // The die is down as the second turns, which is when the coin is counted.
        const p = (game.time + 0.76) % 1;
        swing = p < 0.24 ? (p / 0.24) * (p / 0.24) : p < 0.32 ? 1 : 1 - smooth((p - 0.32) / 0.68);
      }
      mO.makeRotationY(FRONT_TURN[s.dir]).setPosition(s.x + s.sx / 2, s.y, s.z + s.sz / 2);
      mPress.makeRotationY(-swing * 2.5).setPosition(MINT_PRESS.x, MINT_ARM.y - swing * MINT_ARM.drop, MINT_PRESS.z);
      mO.multiply(mPress);
      arms.add(mO, lit[0], lit[1], lit[2]);
    }
    arms.end();
  }

  /** With the mountain cut open, what is marked for digging just under the cut is drawn on the cut itself. */
  private rebuildCapMarks(game: Game): void {
    const m = this.capMarks, L = this.cut;
    m.begin();
    if (L !== null) {
      const w = game.world, seen = this.capSeen;
      seen.clear();
      w.dig.each((x, y, z) => {
        if (y >= L || y < L - 6) return;
        const col = x + z * 256;
        if (seen.has(col)) return;
        // Only where the cut is closed over: an open cell shows its marks by itself.
        if (!OPAQUE[w.get(x, L - 1, z)] || !OPAQUE[w.get(x, L, z)]) return;
        seen.add(col);
        m.add(x + 0.03, L + 0.012, z + 0.03, 0.94, 0.02, 0.94, 1, 0.78, 0.22, y === L - 1 ? 0.42 : 0.26);
      });
    }
    m.end();
  }

  /** What is to be taken away and is not a cube of rock: a faint red over it. */
  private rebuildMarks(game: Game): void {
    const m = this.marks;
    m.begin();
    for (const key of game.removals) m.add(keyX(key) + 0.04, keyY(key) + 0.04, keyZ(key) + 0.04, 0.92, 0.92, 0.92, 1, 0.3, 0.2, 0.16);
    // A tree that is to come down: a faint green about its stem, and a ring on the ground at its foot.
    for (const key of game.fells.keys()) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      m.add(x + 0.14, y + 0.02, z + 0.14, 0.72, 2.6, 0.72, 0.72, 0.95, 0.42, 0.11);
      m.add(x - 0.1, y + 0.01, z - 0.1, 1.2, 0.05, 1.2, 0.72, 0.95, 0.42, 0.3);
    }
    for (const s of game.structs.values()) if (s.remove && s.kind !== 'market') m.add(s.x + 0.03, s.y + 0.02, s.z + 0.03, s.sx - 0.06, s.h - 0.1, s.sz - 0.06, 1, 0.3, 0.2, 0.14);
    m.end();
  }

  /**
   * What lies about on the floor, as it is to be drawn: of each heap the three kinds there is most of,
   * side by side, each as big as there is of it. Only what is near enough to be seen is drawn at all.
   */
  private heapsNear(game: Game): { x: number; y: number; z: number; kind: number; stage: number; s: number; a: number; n: number }[] {
    const out: { x: number; y: number; z: number; kind: number; stage: number; s: number; a: number; n: number }[] = [];
    const e = this.eye, far = HEAP_FAR * HEAP_FAR;
    const top: number[] = [];
    for (const [key, h] of game.heaps) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const dx = x + 0.5 - e.x, dy = y - e.y, dz = z + 0.5 - e.z;
      if (dx * dx + dy * dy + dz * dz > far) continue;
      top.length = 0;
      for (let k = 0; k < h.length && k < this.piles.length; k++) if (h[k] > 0) top.push(k);
      top.sort((p, q) => h[q] - h[p]);
      const n = Math.min(3, top.length);
      // Turned its own way, so that no two heaps in a row look alike.
      const turn = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 628 / 100;
      for (let i = 0; i < n; i++) {
        const kind = top[i];
        const a = turn + (i * Math.PI * 2) / n;
        const off = n === 1 ? 0 : n === 2 ? 0.21 : 0.24;
        out.push({ x: x + 0.5 + Math.cos(a) * off, y, z: z + 0.5 + Math.sin(a) * off, kind, stage: fullness(kind, h[kind]), s: n === 1 ? 0.8 : n === 2 ? 0.56 : 0.5, a: turn + i, n: h[kind] });
      }
    }
    return out;
  }

  private rebuildPiles(game: Game): void {
    const count: number[][] = this.piles.map((row) => row.map(() => 0));
    for (const p of game.piles.values()) if (p.n > 0 && !p.gold && p.kind >= 0 && p.kind < count.length) count[p.kind][fullness(p.kind, p.n)]++;
    const all = this.heapsNear(game);
    // Coin that lies loose is drawn as coin on a hoard is: by how many there are of it.
    const heaps = all.filter((h) => h.kind !== R_GOLD), loose = all.filter((h) => h.kind === R_GOLD);
    for (const h of heaps) count[h.kind][h.stage]++;
    this.rebuildHoards(game, loose);
    this.heapAt.copy(this.eye);
    for (let k = 0; k < this.piles.length; k++) {
      for (let s = 0; s < 4; s++) {
        this.piles[k][s].reserve(count[k][s]);
        this.piles[k][s].begin();
      }
    }
    for (const [key, p] of game.piles) {
      if (p.n <= 0 || p.gold || p.kind < 0 || p.kind >= this.piles.length) continue;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      this.lightAt(x, y, z);
      // Within its fence the heaps are drawn a little closer together than the cells they lie on, so that
      // none of them lies in the wall.
      const yard = game.structAt.get(key);
      let px = x + 0.5, pz = z + 0.5;
      if (yard) {
        const cx = yard.x + yard.sx / 2, cz = yard.z + yard.sz / 2;
        px = cx + (px - cx) * 0.86;
        pz = cz + (pz - cz) * 0.86;
      }
      mO.makeScale(0.92, 0.92, 0.92).setPosition(px, y, pz);
      this.piles[p.kind][fullness(p.kind, p.n)].add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
    for (const h of heaps) {
      this.lightAt(Math.floor(h.x), h.y, Math.floor(h.z));
      mO.makeRotationY(h.a).scale(vS.set(h.s, h.s, h.s)).setPosition(h.x, h.y, h.z);
      this.piles[h.kind][h.stage].add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
    for (const row of this.piles) for (const b of row) b.end();
  }

  /**
   * The treasury, and what coin lies loose. What lies loose is drawn by how many lie there; the great pile about
   * the chest as the one slope it is (see `gold.ts`).
   */
  private rebuildHoards(game: Game, loose: readonly { x: number; y: number; z: number; s: number; a: number; n: number }[]): void {
    const steps = this.coinB.map(() => 0);
    for (const h of loose) steps[coinStep(h.n)]++;
    for (let i = 0; i < this.coinB.length; i++) {
      this.coinB[i].reserve(steps[i]);
      this.coinB[i].begin();
    }
    for (const h of loose) {
      this.lightAt(Math.floor(h.x), h.y, Math.floor(h.z));
      const s = h.s / 0.8;
      mO.makeRotationY(h.a).scale(vS.set(s, s, s)).setPosition(h.x, h.y, h.z);
      this.coinB[coinStep(h.n)].add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
    for (const b of this.coinB) b.end();
    const h = game.hoards[0];
    this.goldPile.set(h?.heap ?? null, h?.y ?? 0, this.chestTurn(game), h ? h.n - HOARD.cell * CHEST.cells : 0);
    if (h && !this.goldPile.group.visible) lampsNear(game.world, h.x + 0.5, h.y, h.z + 0.5);
    this.drawChest(game);
  }

  /** Which way the treasury chest faces: its back - where the lid stands open - to a wall, if it has one; its front to the open floor. */
  private chestTurn(game: Game): number {
    const c = game.chest, w = game.world;
    if (!c) return 0;
    const along = c.x2 !== c.x, fx = along ? 0 : 1, fz = along ? 1 : 0;
    const shut = (s: number): number => (SOLID[w.get(c.x + fx * s, c.y, c.z + fz * s)] ? 1 : 0) + (SOLID[w.get(c.x2 + fx * s, c.y, c.z2 + fz * s)] ? 1 : 0);
    return (along ? 0 : Math.PI / 2) + (shut(1) > shut(-1) ? Math.PI : 0);
  }

  /** The chest where it stands - on the gold, if there is so much about it - and what is in it; and on the slope about it, what is not coin. */
  private drawChest(game: Game): void {
    const chest = game.chest, lift = this.goldPile.lift;
    this.chestLift = lift;
    const hash = (k: number, salt: number): number => (((k * 2654435761) ^ (salt * 40503)) >>> 0) % 1000;
    // The chest, and what is in it: every coin of it, counted out - a stack of ten for every ten, on the floor
    // of the chest and then on one another, and one stack of what is over.
    this.chestB.reserve(chest ? 1 : 0);
    this.chestB.begin();
    const within = chest ? Math.min(game.hoarded, CHEST_SHOWS) : 0;
    const tens = Math.floor(within / 10), over = within % 10;
    for (let n = 1; n <= 10; n++) {
      this.pileB[n - 1].reserve(n === 10 ? tens : n === over ? 1 : 0);
      this.pileB[n - 1].begin();
    }
    if (chest) {
      const a = this.chestTurn(game);
      const cx = (chest.x + chest.x2) / 2 + 0.5, cz = (chest.z + chest.z2) / 2 + 0.5;
      const cy = chest.y + lift;
      this.lightAt(chest.x, chest.y + Math.floor(lift), chest.z);
      mO.makeRotationY(a).setPosition(cx, cy, cz);
      this.chestB.add(mO, this.lit[0], this.lit[1], this.lit[2]);
      const at = this.chestAt, ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < tens + (over ? 1 : 0); i++) {
        // Each where it stands in the chest, turned its own way and not quite on its mark.
        const lx = at[i * 3] + (hash(i, 41) / 1000 - 0.5) * 0.012, lz = at[i * 3 + 2] + TREASURY.z + (hash(i, 43) / 1000 - 0.5) * 0.012;
        mO.makeRotationY((hash(i, 47) / 1000) * 6.283).setPosition(cx + lx * ca + lz * sa, cy + TREASURY.floor + at[i * 3 + 1], cz - lx * sa + lz * ca);
        this.pileB[(i < tens ? 10 : over) - 1].add(mO, this.lit[0], this.lit[1], this.lit[2]);
      }
    }
    this.chestB.end();
    for (const b of this.pileB) b.end();
    // What is not coin: cups, crowns, bars, dishes, old swords, small chests and cut stones. They lie in it where they
    // lie, and come to light as the pile grows up about them - a first few in a fair one, and a great hoard is full of them.
    const heap = game.hoards[0]?.heap, top = heap ? lift + HEAP.sink : 0;
    const shows = heap && lift > 0 ? heap.cells.length : 0;
    for (const b of this.riches) {
      b.reserve(shows ? 40 : 0);
      b.begin();
    }
    this.gemB.reserve(shows ? 160 : 0);
    this.gemB.begin();
    for (let c = 0; c < shows; c++) {
      const cell = heap!.cells[c], k = cellKey(cell.x, chest!.y, cell.z);
      if (game.inChest(k)) continue;
      const pick = hash(k, 7);
      if (pick >= 640) continue;
      // How high the whole must stand before this one is there.
      const need = 1.05 + (hash(k, 9) / 1000) * 1.9, out = smoothStep((top - need) / 0.22);
      if (out <= 0) continue;
      const x = cell.x + 0.2 + (hash(k, 3) / 1000) * 0.6, z = cell.z + 0.2 + (hash(k, 5) / 1000) * 0.6, y = chest!.y;
      const pile = this.goldPile, up = pile.over(x, y, z);
      if (up < 0.22) continue;
      const turn = (hash(k, 1) / 1000) * 6.283;
      // How the gold slopes there: they lie to it, more or less.
      const e = 0.14, gx = (pile.over(x + e, y, z) - pile.over(x - e, y, z)) / (2 * e), gz = (pile.over(x, y, z + e) - pile.over(x, y, z - e)) / (2 * e);
      this.lightAt(cell.x, y + Math.floor(up), cell.z);
      const lay = (b: Batch, px: number, pz: number, sink: number, tilt: number, ry: number, size: number, to: number, scale = 1, tint = WHITE): void => {
        vGY.set(-gx * to, 1, -gz * to).normalize();
        vGX.set(0, 1, 0);
        qG.setFromUnitVectors(vGX, vGY);
        eT.set(tilt, ry, 0, 'YXZ');
        qH.setFromEuler(eT);
        vP.set(px, y + pile.over(px, y, pz), pz).addScaledVector(vGY, -sink - (1 - out) * size);
        mO.compose(vP, qG.multiply(qH), vS.set(scale, scale, scale));
        b.add(mO, this.lit[0], this.lit[1], this.lit[2], tint);
      };
      if (pick < 400) {
        // Each kind as often as the last, whatever the first was; cups and jugs lie over as often as they stand.
        const kind = (Math.floor(pick / 3) + cell.x * 2 + cell.z * 5 + 900) % RICHES.length, r = RICHES[kind];
        if (up < r.deep) continue;
        const over = r.over !== undefined && pick % 2 === 0;
        lay(this.riches[kind], x, z, over ? r.over! : r.sink, over ? 1.38 : r.tilt, turn * 2, r.size, r.to);
      } else {
        for (let i = 0; i < 4; i++) {
          const a = turn + i * 1.9, q = 0.06 + i * 0.07, s = 0.95 + 0.6 * (hash(k, 50 + i) / 1000);
          cT.setHex(GEM_TINT[(pick + i) % GEM_TINT.length]);
          lay(this.gemB, x + Math.cos(a) * q, z + Math.sin(a) * q, -0.03, 0.5 + i * 0.6, a * 3, 0.14, 1, s, cT);
        }
      }
    }
    for (const b of this.riches) b.end();
    this.gemB.end();
  }

  /** The shapes being marked out, in the colour of the tool; none to show nothing. */
  setPreview(shapes: readonly Slab[], r: number, g: number, b: number, a = 0.3): void {
    const p = this.preview;
    p.begin();
    for (const s of shapes) {
      if (s.tint) p.add(s.x, s.y, s.z, s.sx, s.sy, s.sz, s.tint[0], s.tint[1], s.tint[2], s.tint[3]);
      else p.add(s.x, s.y, s.z, s.sx, s.sy, s.sz, r, g, b, a);
    }
    p.end();
  }

  /** Bring the picture up to date. `alpha` is how far the present moment lies between two steps of the game. */
  /** Bolts in the air: where each was loosed and where it goes, and how far along it is (0 to 1). */
  private readonly bolts: { x: number; y: number; z: number; tx: number; ty: number; tz: number; t: number }[] = [];

  /** A crossbow is loosed: a bolt flies from there to there. */
  shoot(x: number, y: number, z: number, tx: number, ty: number, tz: number): void {
    this.bolts.push({ x, y, z, tx, ty, tz, t: 0 });
  }

  /** The bolts in the air: each flies flat and fast, drops a little, and is gone when it is home. */
  private drawBolts(dt: number): void {
    const b = this.boltB, all = this.bolts;
    for (let i = all.length - 1; i >= 0; i--) {
      const o = all[i];
      o.t += (dt * GUARD.flies) / Math.max(1, Math.hypot(o.tx - o.x, o.ty - o.y, o.tz - o.z));
      if (o.t >= 1) all.splice(i, 1);
    }
    b.reserve(all.length);
    b.begin();
    for (const o of all) {
      const dx = o.tx - o.x, dy = o.ty - o.y, dz = o.tz - o.z;
      const len = Math.hypot(dx, dy, dz) || 1;
      // A little above the straight line in the middle of its flight.
      const up = Math.sin(o.t * Math.PI) * len * 0.012;
      const x = o.x + dx * o.t, y = o.y + dy * o.t + up, z = o.z + dz * o.t;
      this.lightAt(Math.floor(x), Math.floor(y), Math.floor(z));
      mO.makeRotationFromEuler(eT.set(-Math.asin(Math.max(-1, Math.min(1, dy / len))) - Math.cos(o.t * Math.PI) * 0.04, Math.atan2(dx, dz), 0, 'YXZ')).setPosition(x, y, z);
      b.add(mO, Math.max(this.lit[0], 0.35), this.lit[1], this.lit[2]);
    }
    b.end();
  }

  update(game: Game, alpha: number, time: number, dt: number): void {
    this.capT -= dt;
    if (this.capT <= 0) {
      this.capT = 0.25;
      this.rebuildCapMarks(game);
    }
    const all = this.figures;
    for (const b of all) b.begin();
    // The wall of shields is borne off the ground while the block is on the move - going any way, or coming
    // round - and set down when it stands. And on the move everybody in it steps on the spot, in time.
    // (The game goes in steps longer than a frame: it has stood only when it has not stirred for a few of them.)
    const kg = game.king, was = this.blockWas;
    const turned = Math.atan2(Math.sin(game.unitAng - was[2]), Math.cos(game.unitAng - was[2]));
    this.blockStill = Math.hypot(kg.x - was[0], kg.z - was[1]) > 1e-5 || Math.abs(turned) > 1e-5 ? 0 : this.blockStill + dt;
    was[0] = kg.x;
    was[1] = kg.z;
    was[2] = game.unitAng;
    const marching = game.formed && game.wall && this.blockStill < 0.14;
    this.wallLift += ((marching ? 1 : 0) - this.wallLift) * Math.min(1, dt * 6);
    if (this.wallLift > 0.01) this.wallBeat += dt * 8.6;
    // (A step is ended with both feet down: the next time they set off, it is with the same foot.)
    else this.wallBeat = 0;
    for (const d of game.dwarfs) this.drawDwarf(game, d, alpha, time, dt);
    for (const v of game.visitors) this.drawDwarf(game, v, alpha, time, dt);
    if (!this.hideKing) this.drawKing(game, time, dt);
    else this.facing.set(-1, game.king.face + Math.PI);
    this.drawOwnCup(game, dt);
    for (const b of all) b.end();
    for (const b of this.folk) b.begin();
    for (const t of game.traders) this.drawTrader(game, t, alpha, time, dt);
    this.drawWrecks(game);
    this.drawDens(game);
    for (const b of this.folk) b.end();
    this.drawGates(game, dt);
    this.drawBolts(dt);

    const r = this.rocks;
    r.begin();
    for (const f of game.support.falling) {
      const y = f.oy + (f.y - f.oy) * alpha;
      this.lightAt(f.x, Math.floor(y), f.z);
      mO.makeTranslation(f.x, y, f.z);
      r.add(mO, this.lit[0], this.lit[1], this.lit[2], f.id === COAL ? ROCK_COAL : f.id === IRON ? ROCK_IRON : f.id === GOLD ? ROCK_GOLD : WHITE);
    }
    r.end();

    // Works are drawn again when one is built, lit or taken down - and every so often, since the light on
    // them changes as torches are set up and burn out.
    this.structAge += dt;
    const structs = game.structVersion !== this.seenStruct;
    if (game.planVersion !== this.seenPlan || structs) {
      this.seenPlan = game.planVersion;
      this.rebuildPlans(game);
      this.rebuildMarks(game);
    }
    // A furnace shows what is in it: again as soon as that looks different.
    let shows = 0;
    for (const s of game.structs.values()) if (s.built && SMELT[s.kind]) shows = (shows * 31 + workShows(s) + 1) | 0;
    if (structs || this.structAge > 2.5 || shows !== this.forgeSeen) {
      this.seenStruct = game.structVersion;
      this.structAge = 0;
      this.rebuildStructs(game);
    }
    this.drawPresses(game);
    this.drawDoors();
    this.drawHoists(alpha);
    this.pileAge += dt;
    // (And what lies about is drawn only near the eye: again when the eye has gone some way.)
    const moved = game.heaps.size > 0 && this.heapAt.distanceToSquared(this.eye) > 144;
    if (game.storeVersion !== this.seenStore || this.pileAge > 2.5 || moved) {
      this.seenStore = game.storeVersion;
      this.pileAge = 0;
      this.rebuildPiles(game);
    }
    this.goldPile.frame(this.eye, dt);
    if (Math.abs(this.goldPile.lift - this.chestLift) > 2e-4) this.drawChest(game);
  }
}

const ROCK_COAL = new THREE.Color(0.12, 0.12, 0.14);
const ROCK_IRON = new THREE.Color(0.85, 0.5, 0.36);
const ROCK_GOLD = new THREE.Color(1.6, 1.2, 0.4);
