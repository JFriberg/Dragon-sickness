// Telling the dwarfs what to do, by marking it out on the rock.
//
// The tools are kept in a menu: a number opens a group of them, and a number within the group takes one
// in hand - or opens a smaller menu of the kind, and a number within that takes one. With a group open
// and nothing in hand, a click takes back an order of that group or takes down what was built from it.
// What a tool would begin on is shown flat, on the face under the cursor, and
// the outline that is dragged is flat too; only once the outline is let go, and the wheel (or the up and
// down arrows) says how deep it is to go, is it shown in the round. The same from above and from inside.
import * as THREE from 'three';
import type { ActorsView, Slab } from '../render/actors';
import { AIR, BLOCK_NAME, CAVERN, CRENEL, FINE, LADDER, LANTERN, LANTERN_OUT, NATURAL, PASS, RES_KEY, RES_NAME, RUBBLE, R_GOLD, SOLID, STAIR_DX, STAIR_DZ, TORCH, TORCH_OUT, WORKS, WORKS_FIRE, WORKS_LIT, isVoid } from '../sim/blocks';
import { CHEST, FACES, GATE, GATES, GATE_X, GATE_Z, GROUND, HALLS, HOARD, MARK_SIDE, MARKET, SMELT, STRUCTS, TRADES, TREE_CFG, WAR, WX, WY, WZ, cellKey, isDoor, type PieceId, type StructKind } from '../sim/config';
import { blockSpot, slopeLayers, type Box, type Game, type Struct, type StructSite, type Trader, type Way } from '../sim/game';
import { FACE_HALF } from '../sim/gen';
import type { Hit } from '../sim/world';
import type { Input } from './input';

export type ToolId =
  | 'none' | 'dig' | 'up' | 'down' | 'hand' | 'block' | 'pillar' | 'bigpillar' | 'stairs' | 'bench' | 'furnace' | 'market' | 'yard' | 'gate' | 'kiln' | 'bigkiln' | 'goldforge' | 'mint' | 'smithy' | 'rack' | 'kingrack'
  | 'torch' | 'lantern' | 'brazier' | 'meet' | 'remove' | 'oldgate' | 'cancel' | 'fell' | 'hoard' | 'door' | 'ingate' | 'irongate' | 'crenel' | 'guard' | 'xbow' | 'hoist' | 'hall2' | 'hall3';

export interface ToolDef {
  id: ToolId;
  name: string;
  /** What to do with it, in a line. */
  hint: string;
  /** What it costs, if it is a piece that is built. */
  piece?: PieceId;
  /** Or what it is, if it is one of the bigger works. */
  struct?: StructKind;
  colour: [number, number, number];
  /**
   * How it is marked: a box into the rock, a box out from it, either, a flight of steps, a cell before the
   * face, a pillar up from a floor, one of the works on its floor, along a wall, a stretch of ground, a
   * flight of steps built up from a floor, or the market that stands, wherever that is.
   */
  how: 'in' | 'out' | 'both' | 'steps' | 'cell' | 'pillar' | 'works' | 'wall' | 'area' | 'flight' | 'gate' | 'hand' | 'spot' | 'door' | 'hall';
}

/** A smaller menu within a group: tools of a kind, under one name. */
export interface ToolSub {
  /** What it is called by, where a picture is looked up for it. */
  sub: string;
  name: string;
  hint: string;
  tools: ToolDef[];
}

export type ToolEntry = ToolDef | ToolSub;
export const isSub = (e: ToolEntry): e is ToolSub => 'sub' in e;

export interface ToolGroup {
  name: string;
  hint: string;
  tools: ToolEntry[];
  /** Its pieces are built of rock or of stone: the number after the last of its tools changes which. */
  material?: boolean;
}

const AMBER: [number, number, number] = [1.0, 0.66, 0.2];
const LILAC: [number, number, number] = [0.78, 0.74, 1.0];
const CYAN: [number, number, number] = [0.36, 0.86, 1.0];
const WARM: [number, number, number] = [1.0, 0.8, 0.4];
const GREEN: [number, number, number] = [0.42, 0.95, 0.5];
const RED: [number, number, number] = [1.0, 0.32, 0.22];
const PALE: [number, number, number] = [0.85, 0.85, 0.9];
const LEAF: [number, number, number] = [0.72, 0.95, 0.42];
const STEEL: [number, number, number] = [0.7, 0.82, 0.95];
const GOLDEN: [number, number, number] = [1.0, 0.82, 0.28];

const DEPTH = 'Scroll, or press the up and down arrows, for how far; then click.';

/** What a gate costs, in words: "60 wood · 10 iron". */
export function gateCost(level: number): string {
  return GATES[level].cost.map(([k, n]) => `${n} ${RES_KEY[k]}`).join(' · ');
}

/** What the next level of the market costs, in words: "100 wood". */
export function hallCost(level: number): string {
  return HALLS[level].cost.map(([k, n]) => `${n} ${RES_KEY[k]}`).join(' · ');
}

/** Which level of the market a tool builds it up to; 0 if it is none of those. */
export const hallOf = (id: ToolId): number => (id === 'hall2' ? 2 : id === 'hall3' ? 3 : 0);

/** The menu: a number opens a group, a number within it takes a tool in hand - or opens a smaller menu, and a number within that takes one. */
export const GROUPS: ToolGroup[] = [
  {
    name: 'Dig',
    hint: 'Cut into the rock: on the level, or a flight of steps up or down. As the king, a click on rock within his reach digs it with his own pick.',
    tools: [
      { id: 'dig', name: 'Flat', hint: `Drag across rock and let go. ${DEPTH}`, colour: AMBER, how: 'in' },
      { id: 'up', name: 'Up stairs', hint: 'Drag across a wall (or a floor) and let go. Scroll up for more steps climbing; then click.', colour: LILAC, how: 'steps' },
      { id: 'down', name: 'Down stairs', hint: 'Drag across a wall or a floor and let go. Scroll down for more steps going down; then click.', colour: LILAC, how: 'steps' },
    ],
  },
  {
    name: 'Blocks',
    hint: 'Blocks, pillars to hold the roof, stairs, and battlements for the top of a wall: of rock as it was dug, dark and rough - or of stone, which is rock burnt pale in the furnace and dressed smooth.',
    material: true,
    tools: [
      { id: 'block', name: 'Block', hint: `Drag across a wall or a floor and let go. ${DEPTH}`, piece: 'block', colour: CYAN, how: 'out' },
      { id: 'pillar', name: 'Pillar', hint: 'Click a floor: one pillar is planned there, up to the roof.', piece: 'pillar', colour: CYAN, how: 'pillar' },
      { id: 'bigpillar', name: 'Great pillar', hint: 'Click a floor: one pillar two cells by two is planned up to the roof. It holds the roof twice as far out.', piece: 'bigpillar', colour: CYAN, how: 'pillar' },
      { id: 'stairs', name: 'Stairs', hint: 'Drag across a floor and let go: a flight is built that climbs away from you - or point at a ledge, and it climbs up to it. Scroll up for more steps; then click.', piece: 'stairs', colour: CYAN, how: 'flight' },
      { id: 'crenel', name: 'Battlement', hint: 'Drag along the edge of a ledge, or the top of a wall, and let go: a battlement in each cell - a low sill with a tooth on it. Over the gate, dig a balcony first; then point at its edge from out of doors, or from within. Nobody walks through it; a dwarf sees over it, and a crossbow dwarf shoots over it: at the alarm they go to stand behind them.', piece: 'crenel', colour: CYAN, how: 'cell' },
    ],
  },
  {
    name: 'Build',
    hint: 'The works under the mountain, gates, furnaces, lights, and the treasury.',
    tools: [
      { id: 'bench', name: 'Workbench', hint: 'Click a floor under the mountain (R turns it). Torches, lanterns and ladders are made at it.', struct: 'bench', colour: GREEN, how: 'works' },
      {
        sub: 'furnace', name: 'Furnace', hint: 'Furnaces: for stone to build with, for iron, and for gold.',
        tools: [
          { id: 'kiln', name: 'Stone furnace', hint: 'Click a floor under the mountain (R turns it). It burns rock into pale stone to build with: one in 20 seconds, four to a coal.', struct: 'kiln', colour: GREEN, how: 'works' },
          { id: 'bigkiln', name: 'Large stone furnace', hint: 'Click a floor under the mountain - it wants six cells by two, and three high (R turns it). It burns rock into pale stone as fast as three stone furnaces, and one dwarf keeps it.', struct: 'bigkiln', colour: GREEN, how: 'works' },
          { id: 'furnace', name: 'Iron furnace', hint: 'Click a floor under the mountain (R turns it). It makes a bar of iron of one ore and one coal, in a minute.', struct: 'furnace', colour: GREEN, how: 'works' },
          { id: 'goldforge', name: 'Gold furnace', hint: 'Click a floor under the mountain - it wants four cells by four, and eight high (R turns it). It melts gold ore into nuggets: one of one ore and one coal, in a minute.', struct: 'goldforge', colour: GREEN, how: 'works' },
        ],
      },
      {
        sub: 'market', name: 'Market', hint: 'The market, and what it is built up into: a hall of timber with a manager, and then a hall of stone with stands that are never long empty.',
        tools: [
          { id: 'market', name: 'Market', hint: 'Click the floor of a hall dug for it under the mountain - 20 by 20, and 5 high (R turns it). Traders come in by the gate once its wall stands.', struct: 'market', colour: GREEN, how: 'works' },
          { id: 'hall2', name: 'Timber hall', hint: 'Click to have the market built up: posts and a roof frame of timber over all of it, with striped cloth for roof and walls. It has a desk for a manager, who keeps nothing else: click him to leave larger orders with him.', colour: GREEN, how: 'hall' },
          { id: 'hall3', name: 'Stone hall', hint: 'Click to have the timber hall built up: floor and pillars of stone, walls and roof of wood. The stands are fixed, and when a merchant packs up another sets out to take the place.', colour: GREEN, how: 'hall' },
        ],
      },
      { id: 'yard', name: 'Stockpile', hint: 'Click a floor under the mountain (R turns it). What lies about is carried here.', struct: 'yard', colour: GREEN, how: 'works' },
      {
        sub: 'gates', name: 'Gates', hint: 'Gates: the one in the way in, and gates of wood and of iron to hang in a way through under the mountain.',
        tools: [
          { id: 'gate', name: 'Entrance', hint: `Click the entrance to have the next gate built in it - or the face of the mountain, up to ${GATE.rise} above the road, for a new entrance there with a gate like the one you have. The gates: ${GATES.slice(1).map((d) => `a ${d.name.toLowerCase()} (${gateCost(d.level)})`).join(', then ')}. The valley folk are tall: they come in by nothing lower than the ${GATES[2].name.toLowerCase()}. An old entrance can be taken down - click it with no tool in hand - once everybody can come in by the new one.`, colour: GREEN, how: 'gate' },
          { id: 'ingate', name: 'Wooden gate', hint: 'Click the floor of a way through under the mountain that is two cells wide and three high: two leaves of timber are hung there, and the tall folk of the valley get through. Shut, it stops all but your own folk - until it is beaten down: a band is not long about that. Click it with nothing in hand, or press G beside it, to shut or open it.', struct: 'ingate', colour: GOLDEN, how: 'door' },
          { id: 'irongate', name: 'Metal gate', hint: 'Click the floor of a way through under the mountain that is two cells wide and three high: two leaves of iron plate are hung there. Nobody beats it down. Click it with nothing in hand, or press G beside it, to shut or open it.', struct: 'irongate', colour: STEEL, how: 'door' },
        ],
      },
      {
        sub: 'light', name: 'Light', hint: 'Lights: a torch, a lantern, and a bowl of fire that stands on the floor.',
        tools: [
          { id: 'torch', name: 'Torch', hint: 'Click a wall or a floor. Burns coal; the dwarfs keep it fed.', piece: 'torch', colour: WARM, how: 'cell' },
          { id: 'lantern', name: 'Lantern', hint: 'Click a wall, a floor or a roof. Brighter, and burns half the coal.', piece: 'lantern', colour: WARM, how: 'cell' },
          { id: 'brazier', name: 'Fire bowl', hint: 'Click a floor under the mountain - it wants two cells by two. A wide bowl of black iron on a foot, with a fire of coal in it: the brightest light there is, seen thirty-six cells off. The dwarfs keep it fed.', struct: 'brazier', colour: WARM, how: 'works' },
        ],
      },
      {
        sub: 'treasury', name: 'Treasury', hint: 'The treasury: a mint to strike the coins, and a chest to keep them in.',
        tools: [
          { id: 'mint', name: 'Mint', hint: 'Click a floor under the mountain - it wants six cells along a wall, two deep and two high (R turns it). A dwarf works it, and only while he stands at the press is coin struck: 400 of one nugget, one a second. Another carries the coin to the treasury chest; with 400 in it, it waits for that.', struct: 'mint', colour: GREEN, how: 'works' },
          { id: 'hoard', name: 'Treasury chest', hint: `Click a floor under the mountain: the chest is set down there, two cells long (R turns it). The dwarfs bring the coins to it, and ${HOARD.cell * CHEST.cells} fill it - what comes after that they heap about it, in a pile that grows out and up. There is one chest: set it down somewhere else and it is moved, and the coins after it.`, colour: GOLDEN, how: 'spot' },
        ],
      },
      { id: 'meet', name: 'Mead barrel', hint: 'Click a floor under the mountain (R turns it): a cask is set up there under a sign. Dwarfs with nothing to do come to it - to talk, smoke a pipe and draw a mug - and leave it when there is work.', struct: 'meet', colour: WARM, how: 'works' },
      { id: 'hoist', name: 'Lift', hint: 'Click the floor at the edge of a hole two cells by two - dig the hole first, as deep as the lift is to go. A head frame is set over it, and a cage goes up and down the hole on a rope, as far as it is dug: it takes four, and the dwarfs ride it wherever that is quicker than their legs. Click the lift and it comes to you, with a place on it kept free. On its deck yourself, Space takes it up and Ctrl down.', struct: 'hoist', colour: GREEN, how: 'works' },
    ],
  },
  {
    name: 'Arms',
    hint: 'Heavy armour, great shields and spears: a bench to make them at, and racks of stone to keep them on. From the racks the dwarfs take them up.',
    tools: [
      { id: 'smithy', name: "Armourer's bench", hint: 'Click a floor under the mountain - it wants three cells along a wall (R turns it). Suits of armour, great shields and spears are made at it, of iron and wood.', struct: 'smithy', colour: STEEL, how: 'works' },
      { id: 'rack', name: 'Weapon rack', hint: 'Click a floor under the mountain - it wants three cells along a wall (R turns it). It keeps four suits of armour, four shields and four spears; for the dwarfs who are called to arms.', struct: 'rack', colour: STEEL, how: 'works' },
      { id: 'kingrack', name: "King's rack", hint: "Click a floor under the mountain - it wants two cells along a wall, three high (R turns it). It keeps the king's own armour, shield and spear, and there is only ever one. Here, and nowhere else, the call to arms is given: click it.", struct: 'kingrack', colour: STEEL, how: 'works' },
      { id: 'guard', name: 'Guard stand', hint: 'Click a floor under the mountain (R turns it): a stand with heavy armour and a halberd on it. While the dwarfs keep the gate (K), one of them is posted at it. With a guard on duty the gate stands open day and night: the guard gives the alarm and shuts it when a band comes in sight, opens it again when all is quiet, and goes for whoever gets in with the halberd. Build one near the gate - and as many as you like.', struct: 'guard', colour: STEEL, how: 'works' },
      { id: 'xbow', name: 'Crossbow stand', hint: 'Click a floor under the mountain (R turns it; leave the cell before it free): a bench of stone with a coat of ring mail, a crossbow and a quiver by it. While the dwarfs keep the gate (K), one of them sits here with the crossbow. At the alarm it goes to a wall with battlements and shoots at whoever comes for the gate: 20 cells, and one more for every cell it stands above the ground - to 40. Build battlements where they look out over the gate, and a way up to them.', struct: 'xbow', colour: STEEL, how: 'works' },
    ],
  },
];

/** Every tool of a group: those in its smaller menus with the rest. */
const toolsOf = (g: ToolGroup): ToolDef[] => g.tools.flatMap((e) => (isSub(e) ? e.tools : [e]));
const toolOf = (id: ToolId): ToolDef | null => {
  for (const g of GROUPS) for (const t of toolsOf(g)) if (t.id === id) return t;
  return null;
};
/** Where a tool is in the menu: its group, and the smaller menu within that (-1 if it is in none). */
const placeOf = (id: ToolId): [number, number] => {
  for (let i = 0; i < GROUPS.length; i++) {
    const es = GROUPS[i].tools;
    for (let j = 0; j < es.length; j++) {
      const e = es[j];
      if (isSub(e) ? e.tools.some((t) => t.id === id) : e.id === id) return [i, isSub(e) ? j : -1];
    }
  }
  return [-1, -1];
};
/** The keys that take a tool in hand, from the top of the menu: its group's, its smaller menu's if it is in one, and its own. */
export function toolKeys(id: ToolId): number[] {
  const [gi, si] = placeOf(id);
  if (gi < 0) return [];
  const es = GROUPS[gi].tools;
  if (si < 0) return [gi + 1, es.findIndex((e) => !isSub(e) && e.id === id) + 1];
  return [gi + 1, si + 1, (es[si] as ToolSub).tools.findIndex((t) => t.id === id) + 1];
}

/**
 * The group a thing is built from - and so the one group it is taken back in, or taken down. Rock that is
 * marked is the diggers'; a ladder is in no menu (the dwarfs set those up themselves), and goes with the lights.
 */
const DIG_GROUP = placeOf('dig')[0], BLOCKS_GROUP = placeOf('block')[0], BUILD_GROUP = placeOf('bench')[0];
// (A door from a game of before there were gates in the menu is the builders', like a gate.)
const groupOfStruct = (k: StructKind): number => (k === 'door' ? BUILD_GROUP : GROUPS.findIndex((g) => toolsOf(g).some((t) => t.struct === k)));
const groupOfPiece = (p: PieceId): number => {
  const i = GROUPS.findIndex((g) => toolsOf(g).some((t) => t.piece === p));
  return i >= 0 ? i : BUILD_GROUP;
};
/** Of a cell that holds something built, or rock: a void holds a light or a ladder, a solid that the mountain did not make is a piece. */
const groupOfCell = (id: number): number => ((id & 0x7f) < 16 ? BUILD_GROUP : NATURAL[id] || (id & 0x7f) === RUBBLE ? DIG_GROUP : BLOCKS_GROUP);

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

/** How far the market may be moved from the cell pointed at to where it fits, in cells. */
const MARKET_REACH = 6;
/** How tall a tree is taken to be, and how wide, when it is pointed at or shown as marked. */
const TREE_TALL = 3.6, TREE_WIDE = 0.8;
/** How near one must be to point at a lift by its shaft, and not by its frame. */
const LIFT_NEAR = 6;
/** How high the treasury chest stands on its two places, for a click to find it: its box, and the lid that stands open. */
const CHEST_TALL = 1.3;

/**
 * With nothing in hand, what a click would do to what is pointed at, where it is not a trader or one of the
 * works that answers to a click itself: take back an order (`task`), have a tree chopped down, have
 * something built taken away (`thing`), count the coins in the chest, or - as the king - put his own pick
 * to the rock. An order is taken back, and what stands is taken down, only with the group open that it
 * was built from: digging in Dig, blocks in Blocks, the works in Build, and so on. With no group open a
 * click works things - a door, a furnace, the chest - and takes nothing away.
 */
export interface Aim {
  what: 'task' | 'tree' | 'thing' | 'rock' | 'chest' | 'way';
  x: number;
  y: number;
  z: number;
  /** Of the chest, with the group open that it is built from: it is taken up, and not counted. */
  take?: boolean;
  /** Of an order: digging or taking away, a piece planned, one of the works, or a tree to be felled. */
  kind?: 'mark' | 'plan' | 'struct' | 'fell' | 'hall';
}

/** How many cells of one order are followed, at the most, when the whole of it is taken back. */
const ORDER_MAX = 40000;

/** What a click with nothing in hand would be on. */
export interface Thing {
  trader: Trader | null;
  struct: Struct | null;
}

/** How thick what is drawn flat on a face is, and how far it stands off the face. */
const THIN = 0.012, OFF = 0.004;
/** The four ways a front can face, in the order they come round: +x, +z, -x, -z; and where each is in that order. */
const ROUND = [0, 2, 1, 3], ROUND_AT = [0, 2, 1, 3];

/** A flat shape on the outer side of a layer of cells: the side `n` points out of. */
function onFace(nx: number, ny: number, nz: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Slab {
  const s: Slab = { x: x0, y: y0, z: z0, sx: x1 - x0 + 1, sy: y1 - y0 + 1, sz: z1 - z0 + 1 };
  if (nx !== 0) {
    s.x = nx > 0 ? x1 + 1 + OFF : x0 - OFF - THIN;
    s.sx = THIN;
  } else if (ny !== 0) {
    s.y = ny > 0 ? y1 + 1 + OFF : y0 - OFF - THIN;
    s.sy = THIN;
  } else {
    s.z = nz > 0 ? z1 + 1 + OFF : z0 - OFF - THIN;
    s.sz = THIN;
  }
  return s;
}

/** A battlement to be: its sill, and the tooth on that. */
const tooth = (x: number, y: number, z: number): Slab[] => [{ x: x + 0.01, y, z: z + 0.01, sx: 0.98, sy: 0.46, sz: 0.98 }, { x: x + 0.18, y: y + 0.46, z: z + 0.18, sx: 0.64, sy: 0.52, sz: 0.64 }];
const slabOf = (b: Box): Slab => ({ x: b.x0, y: b.y0, z: b.z0, sx: b.x1 - b.x0 + 1, sy: b.y1 - b.y0 + 1, sz: b.z1 - b.z0 + 1 });

export class Marker {
  tool: ToolId = 'none';
  /** The king goes armed: there is no work to mark, so no tool is taken in hand and no group is opened. */
  armed = false;
  /** The group of tools that is open; -1 for none. */
  group = -1;
  /** The smaller menu that is open within it: where it is among the group's tools; -1 for none. */
  sub = -1;
  /** 0 nothing begun, 1 dragging the outline, 2 choosing the depth (or, of one of the works, which way it faces). */
  phase = 0;
  /** What is under the cursor. */
  hover: Hit | null = null;
  /** With nothing in hand: what a click would be on, if it would be on anything. */
  thing: Thing | null = null;
  /** With nothing in hand: what a click would do, where it is not on such a thing. */
  aim: Aim | null = null;
  /** A tree has been clicked, with nothing in hand: it is to be chopped down. */
  onTree: ((x: number, y: number, z: number) => void) | null = null;
  /** The treasury chest has been clicked, or the heap about it: how many coins lie there is shown. */
  onChest: (() => void) | null = null;
  /** The button is held down on rock within the king's reach: his pick is at it for as long as it is held. */
  private digging = false;
  /** A line about what is being marked, for the screen; and one about what to do next with it. */
  label = '';
  tip = '';
  /** Called when something has been marked: how many cells, with what, and why not if it could not be. */
  onApply: ((n: number, tool: ToolId, why: string) => void) | null = null;
  /** The level the world is cut open at, if it is. */
  cut: number | null = null;
  /** What blocks, pillars and stairs are built of: rock as it was dug, or - true - stone from the furnace. */
  fine = false;

  private anchor: Hit | null = null;
  /** The other corner of the outline, as a cell in the anchor's layer. */
  private cx = 0;
  private cy = 0;
  private cz = 0;
  private depth = 1;
  /** Clicks of the wheel, and presses of the arrows, since the outline was let go: up counts one way, down the other. */
  private wheel = 0;
  /** The way a flight of steps runs when it is marked on a floor: away from the eye. */
  private runDir = 0;
  /** A flight that is built up to a ledge: it was begun by pointing at the wall, and ends against it. The way out from that wall. */
  private toWall = false;
  private ledgeX = 0;
  private ledgeZ = 0;
  private frontOnly = false;
  /** One of the works, or the chest: quarter turns it has been given (R). */
  private turn = 0;
  /** The way out from the wall that was pointed at, when what is in hand stands on a floor; or nothing. */
  private wallX = 0;
  private wallZ = 0;
  /** With the axe in hand: the tree the cursor is on. */
  private tree: { x: number; y: number; z: number; t: number } | null = null;
  /** Where the right button went down, and when: a click of it takes a step back, a drag of it does not. */
  private rx = 0;
  private ry = 0;
  private rt = -1;
  /** Where the left button went down on a stretch of ground, and whether the cursor has since left that spot: a click is not a drag. */
  private px = 0;
  private py = 0;
  private dragged = false;
  /**
   * With nothing in hand, from above: the king is being sent somewhere on foot. The ground the button went
   * down on, where on the screen, and which way the block is to face there (-1 until it has been pulled).
   */
  /** The king is being sent somewhere: the cell, the very place on the ground, where the cursor went down, and the way to face (not a number until the cursor is pulled). */
  private ord: { x: number; y: number; z: number; gx: number; gz: number; px: number; py: number; ang: number } | null = null;
  /** May he be sent by a click just now? Said by whoever knows where the camera and the king are. */
  canOrder = false;
  /** He is sent: to this ground, the block to face this way there (0..3, or -1 for the way he goes). */
  onOrder: ((x: number, y: number, z: number, ang: number, gx: number, gz: number) => void) | null = null;
  /**
   * With the shields up, the word for the spears: given (and held) with the space bar, and let go with it.
   * (The mouse is left for where they go: from above the right button sends the block, pressed and pulled
   * to say which way it faces - and the left button takes that back.)
   */
  onThrust: ((on: boolean) => void) | null = null;
  private jabbing = false;
  private readonly pdir = new THREE.Vector3();
  private readonly origin = new THREE.Vector3();
  private readonly dir = new THREE.Vector3();
  private boxes: Box[] = [];

  constructor(
    private readonly game: Game,
    private readonly actors: ActorsView,
    private readonly cam: THREE.PerspectiveCamera,
    private readonly input: Input,
    private readonly canvas: HTMLElement,
  ) {}

  /** A gesture is under way: the wheel belongs to it, and in its second half so do the up and down arrows. */
  get busy(): boolean {
    return this.phase > 0;
  }

  get choosingDepth(): boolean {
    return this.phase === 2;
  }

  get def(): ToolDef | null {
    return toolOf(this.tool);
  }

  /** Take a tool in hand - or, if it is in hand already, put it down. Its group is opened with it, and the smaller menu it is in. */
  setTool(id: ToolId): void {
    if (this.armed) return;
    this.cancel();
    this.tool = this.tool === id ? 'none' : id;
    this.turn = 0;
    if (this.tool !== 'none') [this.group, this.sub] = placeOf(id);
  }

  openGroup(i: number): void {
    if (this.armed && i >= 0) return;
    this.cancel();
    this.tool = 'none';
    this.group = i >= 0 && i < GROUPS.length ? i : -1;
    this.sub = -1;
  }

  /** Open one of the smaller menus of the open group, by where it is among the group's tools - or, with -1, shut the one that is open. */
  openSub(i: number): void {
    if (this.armed || this.group < 0) return;
    this.cancel();
    this.tool = 'none';
    const es = GROUPS[this.group].tools;
    this.sub = i >= 0 && i < es.length && isSub(es[i]) ? i : -1;
  }

  /** What there is to choose between just now: the tools of the open group, or of the smaller menu that is open in it. */
  get entries(): readonly ToolEntry[] {
    if (this.group < 0) return [];
    const es = GROUPS[this.group].tools, e = this.sub >= 0 ? es[this.sub] : null;
    return e && isSub(e) ? e.tools : es;
  }

  /** Give up what is being marked. */
  cancel(): void {
    this.phase = 0;
    this.ord = null;
    this.anchor = null;
    this.label = '';
    this.tip = '';
  }

  /** One step back: out of what is being marked, else put the tool down, else shut the smaller menu, else the group. False if there was nothing to go back from. */
  back(): boolean {
    if (this.phase > 0) this.cancel();
    else if (this.tool !== 'none') this.tool = 'none';
    else if (this.sub >= 0) this.sub = -1;
    else if (this.group >= 0) this.group = -1;
    else return false;
    return true;
  }

  /** All the way back: what is being marked given up, the tool put down, the group shut. False if there was nothing to go back from. */
  allBack(): boolean {
    if (this.phase === 0 && this.tool === 'none' && this.group < 0) return false;
    this.openGroup(-1);
    return true;
  }

  private ray(): void {
    const r = this.canvas.getBoundingClientRect();
    const nx = this.input.locked ? 0 : (this.input.x / Math.max(1, r.width)) * 2 - 1;
    const ny = this.input.locked ? 0 : -(this.input.y / Math.max(1, r.height)) * 2 + 1;
    this.origin.copy(this.cam.position);
    this.dir.set(nx, ny, 0.5).unproject(this.cam).sub(this.origin).normalize();
  }

  private pick(): Hit | null {
    this.ray();
    const o = this.origin, d = this.dir;
    const w = this.game.world;
    let hit = w.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 500, this.tool === 'remove' || this.tool === 'cancel', this.cut ?? Infinity);
    if (this.tool === 'remove' || this.tool === 'cancel') {
      // A door, open or only planned, is nothing the ray stops at: it is pointed at through the way it hangs in.
      for (const s of this.game.structs.values()) {
        if (!isDoor(s.kind) || s.remove) continue;
        const t = this.through(s);
        if (t < 0 || (hit && t >= hit.t)) continue;
        const across = s.dir >= 2;
        const x = across ? Math.floor(o.x + d.x * t) : s.x, z = across ? s.z : Math.floor(o.z + d.z * t), y = Math.max(s.y, Math.min(s.y + s.h - 1, Math.floor(o.y + d.y * t)));
        hit = { x, y, z, nx: across ? 0 : d.x > 0 ? -1 : 1, ny: 0, nz: across ? (d.z > 0 ? -1 : 1) : 0, t, id: w.get(x, y, z) };
      }
    }
    // What stands on a floor is set down at the foot of a wall that is pointed at.
    const how = toolOf(this.tool)?.how;
    this.wallX = this.wallZ = 0;
    this.tree = null;
    if (how === 'area') {
      // The axe is put to a tree by pointing at any of it, crown and all: the ground it stands on is what is marked.
      const tr = this.treeUnder(hit ? hit.t : 160);
      if (tr) {
        this.tree = tr;
        return { x: tr.x, y: tr.y - 1, z: tr.z, nx: 0, ny: 1, nz: 0, t: tr.t, id: w.get(tr.x, tr.y - 1, tr.z) };
      }
    } else if (this.tool === 'cancel' && this.game.fells.size > 0 && this.cut === null) {
      // A tree that is marked is let off by pointing at any of it.
      const tr = this.treeUnder(hit ? hit.t : 160, true);
      if (tr) return { x: tr.x, y: tr.y, z: tr.z, nx: 0, ny: 1, nz: 0, t: tr.t, id: w.get(tr.x, tr.y, tr.z) };
    }
    if (hit && hit.ny === 0 && (how === 'works' || how === 'pillar' || how === 'flight')) {
      const foot = this.footOf(hit);
      if (foot) {
        this.wallX = hit.nx;
        this.wallZ = hit.nz;
        return foot;
      }
    }
    // A battlement stands on the edge of a ledge, which from below is never seen: it is found from what is.
    if (hit && hit.ny !== 1 && this.tool === 'crenel') return this.brinkOf(hit) ?? hit;
    // On a slope out of doors it is as often the side of a step that is pointed at as the top of one: the
    // ground at its foot is meant.
    if (hit && hit.ny === 0 && how === 'area' && w.gen.outdoors(hit.x + hit.nx, hit.y, hit.z + hit.nz)) return this.footOf(hit) ?? hit;
    return hit;
  }

  /** The ground at the foot of an upright face that is pointed at: the top of what the cell before it stands over. */
  private footOf(hit: Hit): Hit | null {
    const w = this.game.world;
    const x = hit.x + hit.nx, z = hit.z + hit.nz;
    let y = hit.y + hit.ny;
    while (y > hit.y - 8 && y > 2 && !SOLID[w.get(x, y - 1, z)]) y--;
    if (!SOLID[w.get(x, y - 1, z)]) return null;
    return { x, y: y - 1, z, nx: 0, ny: 1, nz: 0, t: hit.t, id: w.get(x, y - 1, z) };
  }

  /**
   * The ledge, or the top of a wall, that is meant by pointing at the side of it, at the wall behind it or at the
   * roof over it: the top of the last cell of its floor before the drop. From out of doors nothing else can be
   * seen of a balcony over the gate. Null, if there is none there.
   */
  private brinkOf(hit: Hit): Hit | null {
    const w = this.game.world;
    const open = (x: number, y: number, z: number): boolean => PASS[w.get(x, y, z)] === 1;
    const toothed = (x: number, y: number, z: number): boolean => (w.get(x, y, z) & 0x7f & ~FINE) === CRENEL;
    const on = (x: number, y: number, z: number): Hit => {
      // The way it looks out: along that it is not dragged, but only across.
      this.wallX = hit.nx;
      this.wallZ = hit.nz;
      return { x, y, z, nx: 0, ny: 1, nz: 0, t: hit.t, id: w.get(x, y, z) };
    };
    let { x, y, z } = hit;
    let ox = hit.nx, oz = hit.nz;
    if (hit.ny === 0) {
      // The side of it: up to the top, if that is not far.
      for (let k = 0; k <= 6 && SOLID[w.get(x, y + k, z)]; k++) {
        if (!open(x, y + k + 1, z)) continue;
        return toothed(x, y + k, z) ? null : on(x, y + k, z);
      }
      x += ox;
      z += oz;
    } else {
      // The roof over it: what lies between there and the eye.
      const d = this.dir;
      if (Math.abs(d.x) >= Math.abs(d.z)) ox = d.x > 0 ? -1 : 1;
      else oz = d.z > 0 ? -1 : 1;
      y--;
    }
    // Down to its floor, and out along that to the edge of it.
    for (let k = 0; k < 5 && open(x, y - 1, z); k++) y--;
    if (!SOLID[w.get(x, y - 1, z)]) return null;
    for (let k = 0; k < 8; k++) {
      const nx = x + ox, nz = z + oz;
      if (toothed(nx, y, nz)) return null;
      if (!open(nx, y, nz)) break;
      if (!SOLID[w.get(nx, y - 1, nz)]) {
        const at = on(x, y - 1, z);
        this.wallX = ox;
        this.wallZ = oz;
        return at;
      }
      x = nx;
      z = nz;
    }
    return null;
  }

  /** The tree that the cursor's ray passes through first, if it passes through one before it has gone `far`. */
  private treeUnder(far: number, marked = false): { x: number; y: number; z: number; t: number } | null {
    const g = this.game, gen = g.world.gen;
    const o = this.origin, d = this.dir;
    let best: { x: number; y: number; z: number; t: number } | null = null;
    let lx = -1, lz = -1;
    const end = Math.min(far, 220);
    for (let t = 0; t <= end; t += 0.5) {
      const cx = Math.floor(o.x + d.x * t), cz = Math.floor(o.z + d.z * t);
      if (cx === lx && cz === lz) continue;
      lx = cx;
      lz = cz;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx, z = cz + dz;
          if (x < 1 || z < 1 || x >= WX - 1 || z >= WZ - 1) continue;
          const y = gen.heightAt(x, z);
          if (!g.treeAt(x, y, z) || (marked && !g.fells.has(cellKey(x, y, z)))) continue;
          const [off, at] = this.pass(x + 0.5, y, y + TREE_TALL, z + 0.5);
          if (off < TREE_WIDE && at <= end && (!best || at < best.t)) best = { x, y, z, t: at };
        }
      }
      // Nothing further off can come before one that has been found.
      if (best && t > best.t + 2) break;
    }
    return best;
  }

  /** The trees that stand on a stretch of ground, as boxes to show; and how many there are. */
  private trees(x0: number, z0: number, x1: number, z1: number): Slab[] {
    const g = this.game, gen = g.world.gen;
    const out: Slab[] = [];
    for (let z = Math.max(1, z0); z <= Math.min(WZ - 2, z1); z++) {
      for (let x = Math.max(1, x0); x <= Math.min(WX - 2, x1); x++) {
        const y = gen.heightAt(x, z);
        if (!g.treeAt(x, y, z) || g.fells.has(cellKey(x, y, z))) continue;
        if (out.length < 400) out.push({ x: x + 0.5 - TREE_WIDE / 2, y, z: z + 0.5 - TREE_WIDE / 2, sx: TREE_WIDE, sy: TREE_TALL, sz: TREE_WIDE });
      }
    }
    return out;
  }

  /**
   * Where one of the works would stand, set down at the cell pointed at. At the foot of a wall that was
   * pointed at it is moved out from the wall until it stands clear: its back is against the wall then.
   * The market, which fills the hall that was dug for it, goes wherever in reach of the cursor it fits.
   */
  private setDown(kind: StructKind, hit: Hit, dir: number): { site: StructSite; x: number; z: number } {
    const g = this.game;
    if (kind === 'market') return g.fitStruct(kind, hit.x, hit.y + 1, hit.z, dir, MARKET_REACH);
    // A lift stands over the hole beside the floor that is pointed at: the nearest two by two of it.
    if (kind === 'hoist') return g.fitStruct(kind, hit.x, hit.y + 1, hit.z, dir, 2);
    const site = g.checkStruct(kind, hit.x, hit.y + 1, hit.z, dir);
    if (site.why && (this.wallX !== 0 || this.wallZ !== 0)) {
      const def = STRUCTS[kind];
      for (let k = 1; k < Math.max(def.w, def.d); k++) {
        const x = hit.x + this.wallX * k, z = hit.z + this.wallZ * k;
        const out = g.checkStruct(kind, x, hit.y + 1, z, dir);
        if (!out.why) return { site: out, x, z };
      }
    }
    return { site, x: hit.x, z: hit.z };
  }

  /**
   * Where a door would hang, at the floor pointed at: across the way through there, whichever way that
   * runs, its front turned to the one who looks. If it fits nowhere, the first place tried says why.
   */
  private doorSite(kind: StructKind, hit: Hit): { site: StructSite; dir: number; x: number; z: number } {
    const g = this.game, w = STRUCTS[kind].w, y = hit.y + 1, o = this.origin;
    const dirs = [o.z >= hit.z + 0.5 ? 2 : 3, o.x >= hit.x + 0.5 ? 0 : 1];
    let first: { site: StructSite; dir: number; x: number; z: number } | null = null;
    for (const dir of dirs) {
      for (let off = 0; off < w; off++) {
        const x = dir >= 2 ? hit.x - off : hit.x, z = dir >= 2 ? hit.z : hit.z - off;
        const site = g.checkStruct(kind, x, y, z, dir);
        if (!site.why && site.bad.length === 0) return { site, dir, x, z };
        first ??= { site, dir, x, z };
      }
    }
    return first!;
  }

  /** How far along the ray it goes through the way a door hangs in, or -1 if it does not. */
  private through(s: Struct): number {
    const o = this.origin, d = this.dir;
    const across = s.dir >= 2;
    const plane = across ? s.z + 0.5 : s.x + 0.5;
    const along = across ? d.z : d.x;
    if (Math.abs(along) < 1e-5) return -1;
    const t = (plane - (across ? o.z : o.x)) / along;
    if (t <= 0.05) return -1;
    const y = o.y + d.y * t, u = across ? o.x + d.x * t : o.z + d.z * t;
    const u0 = across ? s.x : s.z, u1 = u0 + (across ? s.sx : s.sz);
    return y >= s.y && y <= s.y + s.h && u >= u0 && u <= u1 ? t : -1;
  }

  /** How far along the ray, short of `far`, it goes into a box - 0, if the eye is in it - or -1. */
  private boxAt(far: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number {
    const o = this.origin, d = this.dir;
    const from = [o.x, o.y, o.z], way = [d.x, d.y, d.z], lo = [x0, y0, z0], hi = [x1, y1, z1];
    let t0 = 0, t1 = far;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(way[i]) < 1e-6) {
        if (from[i] < lo[i] || from[i] > hi[i]) return -1;
        continue;
      }
      const a = (lo[i] - from[i]) / way[i], b = (hi[i] - from[i]) / way[i];
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
      if (t0 > t1) return -1;
    }
    return t0;
  }

  /**
   * The lift that is pointed at, short of `far`: by its frame from anywhere, and by its shaft - its guides and
   * its rope, at any level - from near by. (Not by one who is on it.)
   */
  private liftUnder(far: number): Struct | null {
    let best: Struct | null = null, least = far;
    for (const s of this.game.lifts) {
      const c = s.cage;
      if (!c || s.remove) continue;
      const top = this.cut !== null ? Math.min(this.cut, s.y + 3) : s.y + 3;
      const t = this.boxAt(far, s.x, s.y - c.depth, s.z, s.x + 2, top, s.z + 2);
      if (t <= 0 || t >= least) continue;
      if (this.origin.y + this.dir.y * t < s.y - 0.1 && t > LIFT_NEAR) continue;
      best = s;
      least = t;
    }
    return best;
  }

  /**
   * How far along the ray the treasury chest itself is, short of `far`, or -1: the two places it stands
   * on, as high as it stands. (The chest is no block: a level ray goes through it to the wall behind.)
   */
  private chestUnder(far: number): number {
    const c = this.game.chest;
    if (!c || (this.cut !== null && c.y >= this.cut)) return -1;
    const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number => this.boxAt(far, x0, y0, z0, x1, y1, z1);
    let best = box(Math.min(c.x, c.x2), c.y, Math.min(c.z, c.z2), Math.max(c.x, c.x2) + 1, c.y + this.game.chestLift + CHEST_TALL, Math.max(c.z, c.z2) + 1);
    // (The pile about it is the treasury as much as the chest is.)
    for (const k of this.game.nav.gold) {
      const high = this.game.goldHigh(k);
      if (high <= 0 || this.game.inChest(k)) continue;
      const x = k & 255, y = k >> 16, z = (k >> 8) & 255;
      const t = box(x, y, z, x + 1, y + high, z + 1);
      if (t >= 0 && (best < 0 || t < best)) best = t;
    }
    return best;
  }

  /** How near the ray passes an upright line, and how far along the ray that is. */
  private pass(x: number, y0: number, y1: number, z: number): [number, number] {
    const o = this.origin, d = this.dir;
    const hh = d.x * d.x + d.z * d.z;
    const t = hh > 1e-6 ? Math.max(0, ((x - o.x) * d.x + (z - o.z) * d.z) / hh) : 0;
    const py = o.y + d.y * t;
    return [Math.hypot(o.x + d.x * t - x, py - clamp(py, y0, y1), o.z + d.z * t - z), t];
  }

  /**
   * The first cell along the cursor's ray, short of `far`, where something is planned that is not there yet
   * - a piece, or one of the works - and that the open group is the one to take back.
   */
  private planUnder(far: number): { x: number; y: number; z: number; struct: boolean } | null {
    const g = this.game, o = this.origin, d = this.dir;
    if (this.group < 0 || (g.builds.size === 0 && g.structs.size === 0)) return null;
    let last = -1;
    for (let t = 0; t <= Math.min(far, 200); t += 0.2) {
      const x = Math.floor(o.x + d.x * t), y = Math.floor(o.y + d.y * t), z = Math.floor(o.z + d.z * t);
      if (x < 0 || y < 0 || z < 0 || x >= WX || y >= WY || z >= WZ) continue;
      if (this.cut !== null && y >= this.cut) continue;
      const key = cellKey(x, y, z);
      if (key === last) continue;
      last = key;
      const plan = g.builds.get(key);
      if (plan && (g.marketCell(key) ? groupOfStruct('market') : groupOfPiece(plan.piece)) === this.group) return { x, y, z, struct: false };
      const s = g.structAt.get(key);
      if (s && (!s.built || s.remove) && groupOfStruct(s.kind) === this.group) return { x, y, z, struct: true };
    }
    return null;
  }

  /** With the doors' group open: the door the cursor's ray goes through, short of `far` - hung, or only planned. */
  private doorUnder(far: number): Struct | null {
    let best: Struct | null = null, bestT = far;
    for (const s of this.game.structs.values()) {
      if (!isDoor(s.kind) || groupOfStruct(s.kind) !== this.group) continue;
      const t = this.through(s);
      if (t >= 0 && t < bestT) {
        best = s;
        bestT = t;
      }
    }
    return best;
  }

  /**
   * The entrance that is pointed at, by the face of the mountain it is in: one that stands or is being built - `at` is the
   * gate that stands there - or where a new one would be. Null if it is not the face that is pointed at.
   */
  private gateSpot(): { x: number; y: number; at: Way | null; t: number } | null {
    const g = this.game, o = this.origin, d = this.dir;
    this.ray();
    if (Math.abs(d.z) < 1e-5) return null;
    // (From within, the face is pointed at from behind.)
    const out = o.z > GATE_Z - 1;
    const t = ((out ? GATE_Z : GATE_Z - 2) - o.z) / d.z;
    if (t <= 0.05 || t > 400) return null;
    const px = o.x + d.x * t, py = o.y + d.y * t;
    if (Math.abs(px - GATE_X - 0.5) > FACE_HALF || py < GROUND - 1.5 || py > GROUND + GATE.rise + 6) return null;
    if (!out) {
      const hit = g.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 500, false, this.cut ?? Infinity);
      if (hit && hit.t < t - 2) return null;
    }
    const plan = g.gatePlan;
    const all = g.gates.map((w) => ({ x: w.x, y: w.y, level: w.level, at: w as Way | null }));
    if (plan && !all.some((w) => w.x === plan.x && w.y === plan.y)) all.push({ x: plan.x, y: plan.y, level: plan.level, at: null });
    for (const w of all) {
      const { x0, x1, h } = g.gateSpan(w.level, w.x);
      if (px >= x0 - 0.7 && px <= x1 + 1.7 && py >= w.y - 1.5 && py <= w.y + h + 0.8) return { x: w.x, y: w.y, at: w.at, t };
    }
    const wide = GATES[Math.max(1, g.gateLevel)].w;
    const x = wide % 2 ? Math.floor(px) : Math.round(px);
    return { x, y: g.gateFloor(x, clamp(Math.floor(py), GROUND, GROUND + GATE.rise)), at: null, t };
  }

  /** With nothing in hand: what a click would do to what is under the cursor (see `Aim`). */
  private aimAt(hover: Hit | null): Aim | null {
    const g = this.game, w = g.world;
    this.ray();
    const o = this.origin, d = this.dir;
    // What stands in the open - a torch, a ladder - is pointed at too.
    const hit = w.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 500, true, this.cut ?? Infinity);
    const far = hit ? hit.t : 200;
    if (this.cut === null) {
      const tr = this.treeUnder(hover ? hover.t : 160);
      if (tr) return g.fells.has(cellKey(tr.x, tr.y, tr.z)) ? { what: 'task', kind: 'fell', x: tr.x, y: tr.y, z: tr.z } : { what: 'tree', x: tr.x, y: tr.y, z: tr.z };
    }
    // What follows is taken back, or taken down, only with the group open that it was built from.
    const here = this.group;
    // A door is nothing the ray stops at: it is pointed at through the way it hangs in.
    const door = this.doorUnder(far);
    if (door) return { what: door.built && !door.remove ? 'thing' : 'task', kind: 'struct', x: door.x, y: door.y, z: door.z };
    // Nor is an entrance: one that is being built is given up, and of two the one that nobody needs any longer is taken down.
    if (here === placeOf('gate')[0]) {
      const spot = this.gateSpot();
      const gp = g.gatePlan;
      if (spot && spot.t < far + 2) {
        if (gp && spot.x === gp.x && spot.y === gp.y) return { what: 'task', kind: 'struct', x: gp.x, y: gp.y, z: GATE_Z - 1 };
        if (spot.at && g.gates.length > 1) return { what: 'way', x: spot.x, y: spot.y, z: GATE_Z - 1 };
      }
    }
    const plan = this.planUnder(far);
    if (plan) return { what: 'task', kind: plan.struct ? 'struct' : 'plan', x: plan.x, y: plan.y, z: plan.z };
    // A hall that is being built up is given up anywhere on the market - while the market's own menu is open.
    if (g.hallPlan && g.market && hit && here === placeOf('hall2')[0] && this.sub === placeOf('hall2')[1]) {
      const m = g.market, hx = hit.x + hit.nx, hy = hit.y + hit.ny, hz = hit.z + hit.nz;
      if (hx >= m.x && hx < m.x + m.sx && hz >= m.z && hz < m.z + m.sz && hy >= m.y && hy < m.y + m.h) return { what: 'task', kind: 'hall', x: hx, y: hy, z: hz };
    }
    // The treasury chest itself, whatever lies behind it. It is counted; with its own group open it is taken up.
    if (this.chestUnder(far) >= 0) {
      const c = g.chest!;
      return { what: 'chest', x: c.x, y: c.y, z: c.z, take: here === placeOf('hoard')[0] };
    }
    if (!hit) return null;
    const { x, y, z } = hit, key = cellKey(x, y, z);
    if (w.dig.has(x, y, z) && groupOfCell(hit.id) === here) return { what: 'task', kind: 'mark', x, y, z };
    // The treasury chest and the heap about it - by the floor they lie on, too. It is counted; with its own group open it is taken up.
    const chest = g.hoardAt(key) ? key : hit.ny === 1 && g.hoardAt(cellKey(x, y + 1, z)) ? cellKey(x, y + 1, z) : -1;
    if (chest >= 0) return { what: 'chest', x, y: chest >> 16, z, take: here === placeOf('hoard')[0] };
    // One of the works that stands: in its own group it is taken down; in any other it is left to answer the click itself.
    const s = g.structAt.get(key);
    if (s) return s.built && !s.remove && groupOfStruct(s.kind) === here ? { what: 'thing', x, y, z } : null;
    if (g.removableAt(x, y, z) && (g.marketCell(key) ? groupOfStruct('market') : groupOfCell(hit.id)) === here) return { what: 'thing', x, y, z };
    if (g.kingIn && hover && !g.kingDigWhy(hover.x, hover.y, hover.z)) return { what: 'rock', x: hover.x, y: hover.y, z: hover.z };
    return null;
  }

  /** The cells of one order, followed from one of them through those beside it: what is marked to be dug or taken away, or pieces that are planned. */
  private orderOf(x: number, y: number, z: number, plan: boolean): number[] {
    const g = this.game;
    const has = (k: number): boolean => (plan ? g.builds.has(k) : g.world.dig.has(k & 255, k >> 16, (k >> 8) & 255));
    const first = cellKey(x, y, z);
    const seen = new Set<number>([first]), out = [first];
    for (let i = 0; i < out.length && out.length < ORDER_MAX; i++) {
      const k = out[i];
      const cx = k & 255, cz = (k >> 8) & 255, cy = k >> 16;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const nx = cx + dx, ny = cy + dy, nz = cz + dz;
        if (nx < 0 || ny < 0 || nz < 0 || nx >= WX || ny >= WY || nz >= WZ) continue;
        const nk = cellKey(nx, ny, nz);
        if (seen.has(nk) || !has(nk)) continue;
        seen.add(nk);
        out.push(nk);
      }
    }
    return out;
  }

  /**
   * A click with nothing in hand, on what is aimed at. An order is taken back - the one cell of it, or with
   * `whole` every cell of it that hangs together; a tree is asked about; something built is to be taken
   * away; rock within the king's reach is dug. False if there was nothing of the kind there.
   */
  private act(whole: boolean): boolean {
    const a = this.aim, g = this.game;
    if (!a) return false;
    const one = (x: number, y: number, z: number): Box => ({ x0: x, y0: y, z0: z, x1: x, y1: y, z1: z });
    if (a.what === 'tree') {
      this.onTree?.(a.x, a.y, a.z);
      return true;
    }
    if (a.what === 'rock') {
      this.digging = true;
      this.strike(true);
      return true;
    }
    if (a.what === 'chest') {
      // The chest is counted by a click; with its own group open it is taken up - the coins lie loose where they were.
      if (a.take) this.onApply?.(g.pointRemove(a.x, a.y, a.z), 'remove', '');
      else this.onChest?.();
      return true;
    }
    if (a.what === 'thing') {
      this.onApply?.(g.pointRemove(a.x, a.y, a.z), 'remove', '');
      return true;
    }
    if (a.what === 'way') {
      const way = g.gates.find((w) => w.x === a.x && w.y === a.y);
      if (!way) return false;
      const why = way.remove ? '' : g.leaveGate(way);
      if (way.remove && why === '' && this.wasLeaving) g.keepWay(way);
      this.onApply?.(why ? 0 : 1, 'oldgate', why);
      return true;
    }
    let n = 0;
    if (whole && (a.kind === 'mark' || a.kind === 'plan')) {
      // Runs of them along x, a box each.
      const cells = this.orderOf(a.x, a.y, a.z, a.kind === 'plan').sort((p, q) => p - q);
      for (let i = 0; i < cells.length; ) {
        let j = i;
        while (j + 1 < cells.length && cells[j + 1] === cells[j] + 1 && (cells[j] & 255) !== 255) j++;
        const k = cells[i];
        n += g.cancel({ x0: k & 255, y0: k >> 16, z0: (k >> 8) & 255, x1: cells[j] & 255, y1: k >> 16, z1: (k >> 8) & 255 });
        i = j + 1;
      }
    } else n = g.cancel(one(a.x, a.y, a.z));
    this.onApply?.(n, 'cancel', '');
    return true;
  }

  /** With nothing in hand: the trader or the work that is under the cursor. */
  private find(hit: Hit | null): Thing | null {
    const g = this.game;
    const far = hit ? hit.t + 0.6 : 500;
    let best: Trader | null = null, bestT = far;
    for (const t of g.traders) {
      if (t.raid) continue;
      // The trader itself, and its table when it has one set up.
      // (One who lies struck down is found where it stood, and on the floor behind that.)
      let [d, at] = this.pass(t.rx, t.ry + 0.2, t.ry + (t.state === 3 ? 0.7 : 2.5), t.rz);
      let near = d < (t.state === 3 ? 1.1 : 0.6);
      if (!near && t.state === 1 && !t.lone && g.market) {
        const st = g.stall(g.market, t.spot);
        [d, at] = this.pass(st.tx + 0.5, g.market.y + 0.2, g.market.y + 1.3, st.tz + 0.5);
        near = d < 0.8;
      }
      if (near && at < bestT) {
        best = t;
        bestT = at;
      }
    }
    // The manager of the market is spoken to wherever he is - and at his desk, whether he is at it or not.
    let boss = false;
    if (g.market && g.market.level > 1) {
      const m = g.market, at = g.deskAt(m), k = g.keeperOf(m);
      const near = [this.pass(at.x, m.y + 0.1, m.y + 1.1, at.z)[0] < 0.85 ? this.pass(at.x, m.y + 0.1, m.y + 1.1, at.z)[1] : Infinity];
      if (k) {
        const [d, t] = this.pass(k.rx, k.ry + 0.2, k.ry + 1.3, k.rz);
        if (d < 0.5) near.push(t);
      }
      const t = Math.min(...near);
      if (t < bestT && (this.cut === null || m.y < this.cut)) {
        boss = true;
        bestT = t;
        best = null;
      }
    }
    // A door is pointed at through the way it hangs in - shut, before whatever is behind it; open, only
    // from near by, and only if nothing else is pointed at through it.
    let door: Struct | null = null, doorT = far;
    for (const s of g.structs.values()) {
      if (!s.built || s.remove || !isDoor(s.kind)) continue;
      const t = this.through(s);
      if (t >= 0 && t < doorT && (s.on || t < 9)) {
        door = s;
        doorT = t;
      }
    }
    if (door && door.on && doorT < bestT) return { trader: null, struct: door };
    if (best) return { trader: best, struct: null };
    if (boss) return { trader: null, struct: g.market };
    const s = hit ? g.structAt.get(cellKey(hit.x, hit.y, hit.z)) : undefined;
    if (s && s.built) return { trader: null, struct: s };
    const lift = this.liftUnder(far);
    if (lift) return { trader: null, struct: lift };
    return door ? { trader: null, struct: door } : null;
  }

  /** The way the front of something set down here would face: towards the eye, and turned from there as it has been turned. */
  private frontDir(): number {
    const d = this.dir;
    const eye = Math.abs(d.x) >= Math.abs(d.z) ? (d.x > 0 ? 1 : 0) : d.z > 0 ? 3 : 2;
    return ROUND[(ROUND_AT[eye] + this.turn) & 3];
  }

  /** The four cells a great pillar would stand on: those round the corner of the cell nearest to where the floor was struck. */
  private quad(hit: Hit): { x: number; z: number } {
    const o = this.origin, d = this.dir;
    const px = o.x + d.x * hit.t, pz = o.z + d.z * hit.t;
    return { x: px - hit.x >= 0.5 ? hit.x : hit.x - 1, z: pz - hit.z >= 0.5 ? hit.z : hit.z - 1 };
  }

  /** Is there a level floor, two cells by two and clear, for a great pillar to stand on? `y` is the level it would stand at. */
  private quadOk(qx: number, y: number, qz: number): boolean {
    const g = this.game, w = g.world;
    for (let k = 0; k < 4; k++) {
      const x = qx + (k & 1), z = qz + (k >> 1);
      const here = w.get(x, y, z);
      const clear = (isVoid(here) && (here & 0x7f) === 0) || w.dig.has(x, y, z);
      if (!clear || !SOLID[w.get(x, y - 1, z)] || g.structAt.has(cellKey(x, y, z))) return false;
    }
    return true;
  }

  /** How high a pillar on this floor would be: up to the roof, wherever that is; three high under the open sky. */
  private roofOver(x: number, y: number, z: number): number {
    const g = this.game.world;
    let top = y;
    while (top - y < 12 && top < WY - 2 && !SOLID[g.get(x, top + 1, z)] && (g.get(x, top + 1, z) & 0x7f) !== CAVERN) top++;
    return top - y >= 12 ? y + 2 : top;
  }

  press(button: number): void {
    if (button === 2) {
      if (this.ord) {
        // He is being sent somewhere, the other button held and pulled: this one takes it back, at once.
        this.ord = null;
        this.rt = -1;
        return;
      }
      // Under the mountain the right button takes a step back at once. Out of doors it also turns the
      // camera, so there it is taken for a step back only if it comes up again where it went down.
      if (this.input.locked) this.back();
      else {
        this.rx = this.input.x;
        this.ry = this.input.y;
        this.rt = performance.now();
      }
      return;
    }
    if (button !== 0) return;
    if (this.tool === 'none') {
      // Nothing in hand: an order is taken back, a tree asked about, something built taken away, rock dug by the king.
      if (!this.armed && this.act(this.input.key('ShiftLeft', 'ShiftRight'))) return;
      // Looking on from above: the king is sent to the ground that is pressed on.
      if (!this.canOrder || this.input.locked) return;
      let hit = this.pick();
      // The very place that is pressed on - where it is the top of the ground, and not the side of a step.
      let gx = NaN, gz = NaN;
      if (hit && hit.ny === 1) {
        gx = this.origin.x + this.dir.x * hit.t;
        gz = this.origin.z + this.dir.z * hit.t;
      }
      // (On a slope the side of a step is pressed on as often as the top of one: the ground at its foot is meant.)
      // (And into the mouth of a cave it is its walls and its roof that are seen, and hardly its floor: that is meant, where they are pointed at.)
      if (hit && (hit.ny === 0 ? this.game.world.gen.outdoors(hit.x + hit.nx, hit.y, hit.z + hit.nz) || this.game.nearDen(hit.x, hit.y, hit.z) : hit.ny < 0 && this.game.nearDen(hit.x, hit.y, hit.z))) hit = this.footOf(hit);
      if (!hit || hit.ny !== 1 || !this.game.nav.stands(hit.x, hit.y + 1, hit.z)) return;
      if (!(Math.floor(gx) === hit.x && Math.floor(gz) === hit.z)) {
        gx = hit.x + 0.5;
        gz = hit.z + 0.5;
      }
      this.ord = { x: hit.x, y: hit.y + 1, z: hit.z, gx, gz, px: this.input.x, py: this.input.y, ang: NaN };
      return;
    }
    if (this.tool === 'hoard') {
      const hit = this.pick();
      if (!hit || hit.ny !== 1) return;
      const why = this.game.placeHoard(hit.x, hit.y + 1, hit.z, this.chestDir());
      this.onApply?.(why ? 0 : 1, 'hoard', why.replace(/\.$/, ''));
      if (!why) this.tool = 'none';
      return;
    }
    if (toolOf(this.tool)?.how === 'door') {
      const hit = this.pick();
      if (!hit || hit.ny !== 1) return;
      const kind = toolOf(this.tool)!.struct!;
      const { site, dir, x, z } = this.doorSite(kind, hit);
      const why = site.why || this.game.planStruct(kind, x, hit.y + 1, z, dir);
      this.onApply?.(why ? 0 : 1, this.tool, why);
      return;
    }
    if (this.tool === 'gate') {
      this.orderGate();
      return;
    }
    if (hallOf(this.tool)) {
      this.orderHall();
      return;
    }
    if (this.phase === 2) {
      this.apply();
      return;
    }
    const hit = this.pick();
    if (!hit) return;
    if (!this.begins(hit)) {
      if (this.tool === 'crenel') this.onApply?.(0, this.tool, 'There is no ledge there for a battlement: dig a balcony into the rock first, and point at the edge of it');
      return;
    }
    const def = toolOf(this.tool)!;
    this.anchor = hit;
    this.cx = hit.x;
    this.cy = hit.y;
    this.cz = hit.z;
    this.depth = 1;
    this.wheel = 0;
    this.px = this.input.x;
    this.py = this.input.y;
    this.pdir.copy(this.dir);
    this.dragged = false;
    if (def.how === 'works') {
      // Planned where it is pointed at, the way it is shown, if there is room: one click, and it is done.
      const dir = this.frontDir();
      const { site, x, z } = this.setDown(def.struct!, hit, dir);
      const why = site.why || this.game.planStruct(def.struct!, x, hit.y + 1, z, dir);
      this.onApply?.(why ? 0 : 1, this.tool, why);
      this.anchor = null;
      return;
    }
    if (this.tool === 'bigpillar') {
      const q = this.quad(hit);
      this.cx = q.x;
      this.cz = q.z;
    }
    if (this.tool === 'crenel') {
      this.ledgeX = this.wallX;
      this.ledgeZ = this.wallZ;
    }
    if (def.how === 'steps' || def.how === 'flight') {
      // On a floor the flight runs away from the eye.
      this.runDir = Math.abs(this.dir.x) >= Math.abs(this.dir.z) ? (this.dir.x >= 0 ? 0 : 1) : this.dir.z >= 0 ? 2 : 3;
      // Built up to a ledge that was pointed at: it climbs towards that wall, and its last step stands against it.
      this.toWall = def.how === 'flight' && (this.wallX !== 0 || this.wallZ !== 0);
      this.ledgeX = this.wallX;
      this.ledgeZ = this.wallZ;
      if (this.toWall) this.runDir = this.wallX !== 0 ? (this.wallX > 0 ? 1 : 0) : this.wallZ > 0 ? 3 : 2;
    }
    this.phase = 1;
  }

  /**
   * The king's own pick is put to the block pointed at. `say`: why not, if not - a press says it; a
   * button held down, going from block to block, does not.
   */
  private strike(say: boolean): void {
    const g = this.game;
    if (!g.kingIn) {
      if (say) this.onApply?.(0, 'hand', 'be the king first (Tab), under the mountain');
      return;
    }
    const hit = this.pick();
    if (!hit) return;
    const why = g.kingDig(hit.x, hit.y, hit.z);
    if (why && say) this.onApply?.(0, 'hand', why);
  }

  /** May the tool in hand begin on this face? */
  private begins(hit: Hit): boolean {
    const def = toolOf(this.tool)!;
    const b = hit.id & 0x7f;
    const works = isVoid(hit.id) && (b === WORKS || b === WORKS_LIT || b === WORKS_FIRE);
    if (works && this.tool !== 'remove' && this.tool !== 'cancel') return false;
    if ((def.how === 'works' || def.how === 'pillar' || def.how === 'flight' || this.tool === 'crenel') && hit.ny !== 1) return false;
    // Trees are marked on the ground they stand on, under the sky.
    if (def.how === 'area' && (hit.ny !== 1 || !this.game.world.gen.outdoors(hit.x, hit.y + 1, hit.z))) return false;
    // A flight of steps is begun on a wall, or on a floor.
    if (def.how === 'steps' && hit.ny === -1) return false;
    if (def.how === 'wall' && hit.ny !== 0) return false;
    return true;
  }

  /** Which way the chest's length runs, set down from here: across the way it is looked at, and turned from there as it has been turned. (+x, -x, +z, -z.) */
  private chestDir(): number {
    const d = this.dir;
    const across = Math.abs(d.x) >= Math.abs(d.z) ? (d.x > 0 ? 2 : 3) : d.z > 0 ? 1 : 0;
    // A quarter turn at a time: +x, +z, -x, -z.
    const round = [0, 2, 1, 3];
    return round[(round.indexOf(across) + this.turn) & 3];
  }

  /** The word for the spears is held no longer. */
  private jabEnd(): void {
    if (!this.jabbing) return;
    this.jabbing = false;
    this.onThrust?.(false);
  }
  private readonly spot = { side: 0, back: 0, turn: 0 };

  release(button: number): void {
    if (button === 0) this.digging = false;
    if (button === 2) {
      if (this.ord) {
        // The right button, while he is being sent: it is taken back.
        this.ord = null;
        this.rt = -1;
        return;
      }
      if (this.rt >= 0 && performance.now() - this.rt < 400 && Math.hypot(this.input.x - this.rx, this.input.y - this.ry) < 5) this.back();
      this.rt = -1;
      return;
    }
    if (button === 0 && this.ord) {
      const o = this.ord;
      this.ord = null;
      this.onOrder?.(o.x, o.y, o.z, o.ang, o.gx, o.gz);
      return;
    }
    if (button !== 0 || this.phase !== 1 || !this.anchor) return;
    const def = toolOf(this.tool)!;
    if (def.how === 'cell' || def.how === 'pillar' || def.how === 'wall' || def.how === 'area') {
      this.apply();
      return;
    }
    // Taking away what stands in front of a face (a torch, a ladder, a stockpile) comes before the face itself.
    this.frontOnly = false;
    if (this.tool === 'remove' || this.tool === 'cancel') {
      const a = this.anchor;
      if (isVoid(a.id)) this.frontOnly = true;
      else if (this.tool === 'remove') {
        const g = this.game;
        this.eachFront((x, y, z) => {
          const b = g.world.get(x, y, z) & 0x7f;
          if (g.structAt.has(cellKey(x, y, z)) || g.hoardAt(cellKey(x, y, z)) || b === TORCH || b === TORCH_OUT || b === LANTERN || b === LANTERN_OUT || b === LADDER) this.frontOnly = true;
        });
      }
      if (this.frontOnly) {
        this.apply();
        return;
      }
    }
    this.phase = 2;
    this.wheel = 0;
    this.depth = this.startDepth();
  }

  /** How deep a box begins: one cell - or, looked down on through a cut, a room three high; a flight built up to a ledge, as many steps as the ledge is high. */
  private startDepth(): number {
    const a = this.anchor!;
    if (this.tool === 'stairs' && this.toWall) return this.ledge();
    return (this.tool === 'dig' || this.tool === 'cancel') && this.cut !== null && a.ny === 1 && a.y === this.cut - 1 ? 3 : 1;
  }

  /** How high the wall is that a flight is built up to: to the first place on it where one could stand. One, if there is none within reach. */
  private ledge(): number {
    const a = this.anchor!;
    const w = this.game.world;
    const x = a.x - this.ledgeX, z = a.z - this.ledgeZ;
    for (let n = 1; n <= 10; n++) {
      if (SOLID[w.get(x, a.y + n, z)] && !SOLID[w.get(x, a.y + n + 1, z)] && !SOLID[w.get(x, a.y + n + 2, z)]) return n;
    }
    return 1;
  }

  /** A flight that is built, as it is marked: where its first step stands, how wide it is, the way it climbs, and how many steps. */
  private flight(): { ax: number; az: number; width: number; y0: number; dir: number; n: number } {
    const a = this.anchor!;
    const x0 = Math.min(a.x, this.cx), x1 = Math.max(a.x, this.cx);
    const z0 = Math.min(a.z, this.cz), z1 = Math.max(a.z, this.cz);
    const dir = this.runDir;
    const dx = STAIR_DX[dir], dz = STAIR_DZ[dir];
    // To the right of the way it runs.
    const px = -dz, pz = dx;
    const n = this.phase === 2 ? Math.max(1, this.depth) : 1;
    // Its first step is the row of cells nearest the eye - or, built up to a ledge, as far out from the wall as it has steps.
    let ax = dx !== 0 ? (this.toWall ? a.x : dx > 0 ? x0 : x1) : px > 0 ? x0 : x1;
    let az = dz !== 0 ? (this.toWall ? a.z : dz > 0 ? z0 : z1) : pz > 0 ? z0 : z1;
    if (this.toWall) {
      ax -= dx * (n - 1);
      az -= dz * (n - 1);
    }
    return { ax, az, width: dx !== 0 ? z1 - z0 + 1 : x1 - x0 + 1, y0: a.y + 1, dir, n };
  }

  private eachFront(fn: (x: number, y: number, z: number) => void): void {
    const a = this.anchor!;
    const x0 = Math.min(a.x, this.cx) + a.nx, x1 = Math.max(a.x, this.cx) + a.nx;
    const y0 = Math.min(a.y, this.cy) + a.ny, y1 = Math.max(a.y, this.cy) + a.ny;
    const z0 = Math.min(a.z, this.cz) + a.nz, z1 = Math.max(a.z, this.cz) + a.nz;
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) fn(x, y, z);
  }

  /** Where the cursor's ray meets the plane of the face that was pressed on, as a cell in the anchor's layer. */
  private dragTo(): void {
    const a = this.anchor!;
    this.ray();
    const o = this.origin, d = this.dir;
    if (this.tool === 'crenel' && (this.ledgeX !== 0 || this.ledgeZ !== 0)) {
      // Along the edge of a ledge that is looked up at: how far along its face, and never in or out of it.
      const lx = this.ledgeX !== 0, out = lx ? this.ledgeX : this.ledgeZ;
      const dn = lx ? d.x : d.z;
      if (Math.abs(dn) < 1e-4) return;
      const t = ((lx ? a.x : a.z) + (out > 0 ? 1 : 0) - (lx ? o.x : o.z)) / dn;
      if (t <= 0 || t > 600) return;
      const lim = MARK_SIDE - 1;
      if (lx) this.cz = clamp(Math.floor(o.z + d.z * t), Math.max(0, a.z - lim), Math.min(WZ - 1, a.z + lim));
      else this.cx = clamp(Math.floor(o.x + d.x * t), Math.max(0, a.x - lim), Math.min(WX - 1, a.x + lim));
      return;
    }
    // The plane lies on the outer side of the anchor cell.
    const pn = a.nx !== 0 ? a.x + (a.nx > 0 ? 1 : 0) : a.ny !== 0 ? a.y + (a.ny > 0 ? 1 : 0) : a.z + (a.nz > 0 ? 1 : 0);
    const dn = a.nx !== 0 ? d.x : a.ny !== 0 ? d.y : d.z;
    const on = a.nx !== 0 ? o.x : a.ny !== 0 ? o.y : o.z;
    if (Math.abs(dn) < 1e-4) return;
    const t = (pn - on) / dn;
    if (t <= 0 || t > 600) return;
    const px = o.x + d.x * t, py = o.y + d.y * t, pz = o.z + d.z * t;
    const lim = MARK_SIDE - 1;
    if (a.nx === 0) this.cx = clamp(Math.floor(px), Math.max(0, a.x - lim), Math.min(WX - 1, a.x + lim));
    if (a.ny === 0) this.cy = clamp(Math.floor(py), Math.max(1, a.y - lim), Math.min(WY - 2, a.y + lim));
    if (a.nz === 0) this.cz = clamp(Math.floor(pz), Math.max(0, a.z - lim), Math.min(WZ - 1, a.z + lim));
  }

  /**
   * Out of doors the ground is seldom level: the far corner of a stretch of it is the ground under the
   * cursor - or the tree - and not a point on the level of where the drag began.
   */
  private dragArea(): void {
    const a = this.anchor!;
    const hit = this.pick();
    if (!hit) {
      this.dragTo();
      return;
    }
    const lim = MARK_SIDE - 1;
    this.cx = clamp(hit.x, Math.max(0, a.x - lim), Math.min(WX - 1, a.x + lim));
    this.cz = clamp(hit.z, Math.max(0, a.z - lim), Math.min(WZ - 1, a.z + lim));
  }

  /**
   * A stretch of ground out of doors as it lies, to show: where it is level, one thin slab; where it is
   * not, a slab for each run of cells of one height in each row - all of it if that is not more than
   * `most`, else its edge alone.
   */
  private ground(x0: number, z0: number, x1: number, z1: number, most: number): Slab[] {
    const gen = this.game.world.gen;
    const y0 = gen.heightAt(x0, z0);
    let level = true;
    for (let z = z0; z <= z1 && level; z++) for (let x = x0; x <= x1; x++) if (gen.heightAt(x, z) !== y0) {
      level = false;
      break;
    }
    if (level) return [onFace(0, 1, 0, x0, y0 - 1, z0, x1, y0 - 1, z1)];
    const rows = (edge: boolean): Slab[] | null => {
      const out: Slab[] = [];
      for (let z = z0; z <= z1; z++) {
        if (edge && z !== z0 && z !== z1) {
          // Of a row between the first and the last, its two ends.
          out.push(onFace(0, 1, 0, x0, gen.heightAt(x0, z) - 1, z, x0, gen.heightAt(x0, z) - 1, z));
          if (x1 > x0) out.push(onFace(0, 1, 0, x1, gen.heightAt(x1, z) - 1, z, x1, gen.heightAt(x1, z) - 1, z));
        } else {
          let from = x0, y = gen.heightAt(x0, z);
          for (let x = x0 + 1; x <= x1 + 1; x++) {
            const h = x <= x1 ? gen.heightAt(x, z) : -1;
            if (h === y) continue;
            out.push(onFace(0, 1, 0, from, y - 1, z, x - 1, y - 1, z));
            from = x;
            y = h;
          }
        }
        if (out.length > most) return null;
      }
      return out;
    };
    return rows(false) ?? rows(true) ?? [onFace(0, 1, 0, x0, y0 - 1, z0, x1, y0 - 1, z1)];
  }

  /**
   * A flight of steps, as it is marked: where its first layer begins, how wide and high it is, the level
   * walked in on, and the way it runs. On a wall it runs into the wall; on a floor, away from the eye,
   * from the near edge of what was marked.
   */
  private slope(): { ax: number; az: number; width: number; y0: number; h: number; dir: number } {
    const a = this.anchor!;
    const x0 = Math.min(a.x, this.cx), x1 = Math.max(a.x, this.cx);
    const y0 = Math.min(a.y, this.cy), y1 = Math.max(a.y, this.cy);
    const z0 = Math.min(a.z, this.cz), z1 = Math.max(a.z, this.cz);
    const floor = a.ny !== 0;
    const dir = floor ? this.runDir : a.nx !== 0 ? (a.nx > 0 ? 1 : 0) : a.nz > 0 ? 3 : 2;
    const dx = STAIR_DX[dir], dz = STAIR_DZ[dir];
    // To the right of the way it runs.
    const px = -dz, pz = dx;
    // The first layer is the wall itself; on a floor, the row of cells nearest the eye.
    const nearX = dx > 0 ? x0 : dx < 0 ? x1 : 0, nearZ = dz > 0 ? z0 : dz < 0 ? z1 : 0;
    const ax = dx !== 0 ? (floor ? nearX : a.x) : px > 0 ? x0 : x1;
    const az = dz !== 0 ? (floor ? nearZ : a.z) : pz > 0 ? z0 : z1;
    const width = dx !== 0 ? z1 - z0 + 1 : x1 - x0 + 1;
    return { ax, az, width, y0: floor ? a.y + 1 : y0, h: floor ? 2 : Math.max(2, y1 - y0 + 1), dir };
  }

  /** The boxes that are marked as things stand, and a line saying how big they are. */
  private work(): void {
    const a = this.anchor!;
    const def = toolOf(this.tool)!;
    const out: Box[] = [];
    const x0 = Math.min(a.x, this.cx), x1 = Math.max(a.x, this.cx);
    const y0 = Math.min(a.y, this.cy), y1 = Math.max(a.y, this.cy);
    const z0 = Math.min(a.z, this.cz), z1 = Math.max(a.z, this.cz);
    const d = this.depth;
    const shift = (b: Box, k0: number, k1: number): Box => ({
      x0: b.x0 + a.nx * Math.min(k0, k1), x1: b.x1 + a.nx * Math.max(k0, k1),
      y0: b.y0 + a.ny * Math.min(k0, k1), y1: b.y1 + a.ny * Math.max(k0, k1),
      z0: b.z0 + a.nz * Math.min(k0, k1), z1: b.z1 + a.nz * Math.max(k0, k1),
    });
    const order = (b: Box): Box => ({ x0: Math.min(b.x0, b.x1), x1: Math.max(b.x0, b.x1), y0: Math.min(b.y0, b.y1), y1: Math.max(b.y0, b.y1), z0: Math.min(b.z0, b.z1), z1: Math.max(b.z0, b.z1) });
    const base: Box = { x0, y0, z0, x1, y1, z1 };
    const sides = a.ny !== 0 ? `${x1 - x0 + 1} × ${z1 - z0 + 1}` : `${a.nx !== 0 ? z1 - z0 + 1 : x1 - x0 + 1} × ${y1 - y0 + 1}`;
    const cells = (x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1);
    this.tip = this.phase === 2 ? 'Scroll for depth · click' : '';
    if (def.how === 'steps') {
      const sl = this.slope();
      const n = this.phase === 2 ? (this.tool === 'up' ? d : -d) : 0;
      for (const L of slopeLayers(sl.ax, sl.az, sl.width, sl.y0, sl.h, sl.dir, n)) out.push(L.step ? { ...L.open, y0: L.step.y0 } : L.open);
      const size = `${sl.width} wide × ${sl.h} high`;
      if (this.phase !== 2) this.label = `${def.name} · ${size}`;
      else {
        this.label = `${def.name} · ${d} step${d === 1 ? '' : 's'} · ${size}`;
        this.tip = `Scroll ${this.tool === 'up' ? 'up' : 'down'} for steps · click`;
      }
    } else if (def.how === 'flight') {
      // Each step, and the masonry it stands on.
      const f = this.flight();
      const dx = STAIR_DX[f.dir], dz = STAIR_DZ[f.dir];
      const ex = -dz * (f.width - 1), ez = dx * (f.width - 1);
      for (let i = 0; i < f.n; i++) {
        const x = f.ax + dx * i, z = f.az + dz * i;
        out.push({ x0: Math.min(x, x + ex), y0: f.y0, z0: Math.min(z, z + ez), x1: Math.max(x, x + ex), y1: f.y0 + i, z1: Math.max(z, z + ez) });
      }
      const of = this.fine ? 'stone' : 'rock';
      if (this.phase !== 2) this.label = `Stairs of ${of} · ${f.width} wide`;
      else {
        this.label = `Stairs of ${of} · ${f.n} step${f.n === 1 ? '' : 's'} · ${f.width} wide`;
        this.tip = 'Scroll up for steps · click';
      }
    } else if (def.how === 'area') {
      const n = this.trees(x0, z0, x1, z1).length;
      out.push({ x0, y0: a.y + 1, z0, x1, y1: a.y + 1, z1 });
      this.label = n === 0 ? `${def.name} · no tree stands there` : `${def.name} · ${n} ${n === 1 ? 'tree' : 'trees'} · ${n * TREE_CFG.wood} wood`;
    } else if (this.tool === 'pillar') {
      let n = 0;
      this.eachFront((x, y, z) => {
        const top = this.roofOver(x, y, z);
        out.push({ x0: x, y0: y, z0: z, x1: x, y1: top, z1: z });
        n += top - y + 1;
      });
      this.label = `Pillar of ${this.fine ? 'stone' : 'rock'} · ${n} high`;
    } else if (this.tool === 'bigpillar') {
      // Four quarters, all to the height of the lowest roof over them.
      const qx = this.cx, qz = this.cz, y = a.y + 1;
      let top = Infinity;
      for (let k = 0; k < 4; k++) top = Math.min(top, this.roofOver(qx + (k & 1), y, qz + (k >> 1)));
      out.push({ x0: qx, y0: y, z0: qz, x1: qx + 1, y1: top, z1: qz + 1 });
      this.label = `Great pillar of ${this.fine ? 'stone' : 'rock'} · ${top - y + 1} high`;
    } else if (def.how === 'wall' && !this.frontOnly) {
      // Ladders: in front of the wall, and from what was marked down to the floor - or to a ladder that
      // is there already. One that hangs in the air takes nobody anywhere.
      const b = order(shift(base, 1, 1));
      const g = this.game, w = g.world;
      const hangs = (x: number, y: number, z: number): boolean => {
        const id = w.get(x, y, z);
        return isVoid(id) && (id & 0x7f) === AIR && !g.builds.has(cellKey(x, y, z)) && !g.structAt.has(cellKey(x, y, z));
      };
      let n = 0;
      for (let x = b.x0; x <= b.x1; x++) {
        for (let z = b.z0; z <= b.z1; z++) {
          let y = b.y0;
          while (y > b.y0 - 12 && y > 2 && hangs(x, y - 1, z)) y--;
          out.push({ x0: x, y0: y, z0: z, x1: x, y1: b.y1, z1: z });
          n += b.y1 - y + 1;
        }
      }
      this.label = n > 1 ? `${def.name} × ${n}` : def.name;
    } else if (def.how === 'cell' || def.how === 'wall' || this.frontOnly) {
      // What stands in a cell is marked where it stands; anything else, in front of the face pressed on.
      out.push(this.frontOnly && isVoid(a.id) ? base : shift(base, 1, 1));
      this.label = def.name;
    } else if (def.how === 'in') {
      out.push(order(shift(base, 0, -(d - 1))));
      this.label = this.phase === 2 ? `${def.name === 'Flat' ? 'Dig' : def.name} ${sides} × ${d} deep · ${cells * d} cells` : `${def.name === 'Flat' ? 'Dig' : def.name} ${sides}`;
    } else if (def.how === 'out') {
      out.push(order(shift(base, 1, d)));
      const what = `${def.name} of ${this.fine ? 'stone' : 'rock'}`;
      this.label = this.phase === 2 ? `${what} ${sides} × ${d} · ${cells * d} blocks` : `${what} ${sides}`;
    } else {
      // Both ways: what is in front of the face and the face itself, and as far in - or out - as is pulled.
      out.push(order(d >= 0 ? shift(base, 1, -(d - 1)) : shift(base, 0, -d + 1)));
      this.label = this.phase === 2 ? `${def.name} ${sides} × ${Math.abs(d) + 1}` : `${def.name} ${sides}`;
    }
    this.boxes = out;
  }

  /** The old entrance that is pointed at is to be taken down already. */
  private wasLeaving = false;
  /** Have the next gate built where it is pointed at - or hear why not. The tool is put down again. */
  private orderGate(): void {
    const spot = this.gateSpot();
    const why = spot ? this.game.planGate(spot.x, spot.y) : this.game.planGate();
    this.onApply?.(why ? 0 : 1, 'gate', why.replace(/\.$/, ''));
    this.cancel();
    if (!why) this.tool = 'none';
  }

  /** Have the market built up a level - or hear why not. There is but the one market: it need not be pointed at. */
  private orderHall(): void {
    const tool = this.tool, why = this.game.planHall(hallOf(tool));
    this.onApply?.(why ? 0 : 1, tool, why.replace(/\.$/, ''));
    this.cancel();
    if (!why) this.tool = 'none';
  }

  private apply(): void {
    if (!this.anchor) return;
    const g = this.game;
    const def = toolOf(this.tool)!;
    let n = 0, why = '';
    if (this.tool === 'bigpillar' && !this.quadOk(this.cx, this.anchor.y + 1, this.cz)) {
      why = 'A great pillar wants a clear, level floor two cells by two';
    } else {
      this.work();
      switch (this.tool) {
        case 'dig':
          for (const b of this.boxes) n += g.markDig(b);
          break;
        case 'remove':
          for (const b of this.boxes) n += g.markRemove(b);
          break;
        case 'cancel':
          for (const b of this.boxes) n += g.cancel(b);
          break;
        case 'fell':
          for (const b of this.boxes) n += g.markFell(b);
          if (n === 0) why = 'No tree stands there that is not marked already';
          break;
        case 'up':
        case 'down': {
          const sl = this.slope();
          n = g.planSlope(sl.ax, sl.az, sl.width, sl.y0, sl.h, sl.dir, this.tool === 'up' ? this.depth : -this.depth);
          break;
        }
        case 'stairs': {
          const f = this.flight();
          n = g.planFlight(f.ax, f.az, f.width, f.y0, f.dir, f.n, this.fine);
          if (n === 0) why = 'There is no room for a step there';
          break;
        }
        case 'crenel':
          for (const b of this.boxes) n += g.planBuild(this.tool, b, 0, this.fine);
          if (n === 0) why = 'A battlement stands on the edge of a ledge or the top of a wall, where nothing else is in the way';
          break;
        case 'block':
        case 'pillar':
        case 'bigpillar':
          for (const b of this.boxes) n += g.planBuild(this.tool, b, 0, this.fine);
          break;
        case 'torch':
        case 'lantern':
          for (const b of this.boxes) n += g.planBuild(this.tool, b);
          break;
        default:
          break;
      }
    }
    this.onApply?.(n, this.tool, why);
    this.cancel();
  }

  /** A key the tools answer to. True if it was taken. */
  key(code: string): boolean {
    if (code === 'Space' && this.armed && this.game.wall && this.game.formed) {
      // Under arms with the shields up, the space bar is the word for the spears: one thrust - and held, one after another.
      if (!this.jabbing) {
        this.jabbing = true;
        this.onThrust?.(true);
      }
      return true;
    }
    if (this.phase === 2 && (code === 'ArrowUp' || code === 'ArrowDown')) {
      // Up is further: deeper into the rock, further out from it, or a step higher.
      this.wheel += (code === 'ArrowUp' ? 1 : -1) * (this.input.key('ShiftLeft', 'ShiftRight') ? 5 : 1);
      return true;
    }
    if (code === 'Enter' && this.tool === 'gate') {
      this.orderGate();
      return true;
    }
    if (code === 'Enter' && hallOf(this.tool)) {
      this.orderHall();
      return true;
    }
    if (code === 'Enter' && this.phase === 2) {
      this.apply();
      return true;
    }
    if (code === 'KeyR' && (this.def?.how === 'works' || this.tool === 'hoard') && this.phase === 0) {
      this.turn = (this.turn + (this.input.key('ShiftLeft', 'ShiftRight') ? 3 : 1)) & 3;
      return true;
    }
    // One step back: the key left of the 1 (§ on a Swedish keyboard), or the backspace.
    if (code === 'Backquote' || code === 'Backspace') return this.back();
    // Back to the groups, from wherever.
    if (code === 'Digit0' || code === 'Numpad0') return this.allBack();
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    if (!m || this.armed) return false;
    const k = Number(m[1]) - 1;
    if (this.group < 0) {
      if (k >= GROUPS.length) return false;
      this.openGroup(k);
      return true;
    }
    const tools = this.entries, e = k < tools.length ? tools[k] : null;
    // A smaller menu is opened; a tool is taken in hand.
    if (e && isSub(e)) this.openSub(k);
    else if (e && this.tool !== e.id) this.setTool(e.id);
    // The number after the last tool of a group whose pieces come of rock and of stone: the other of the two.
    else if (k === tools.length && this.sub < 0 && GROUPS[this.group].material && this.phase === 0) this.fine = !this.fine;
    return true;
  }

  /** The foot of one of the works, flat on its floor, and its front; or the whole of it in the round. */
  private worksShapes(site: StructSite, dir: number, kind: StructKind, round: boolean, tint: [number, number, number]): Slab[] {
    const out: Slab[] = [];
    const h = round ? site.h : THIN, y = round ? site.y : site.y + OFF;
    const bad = site.bad;
    // Where only some of its floor is in the way, the whole is shown pale and those cells red: so that it
    // can be seen which way to move it.
    const part = bad.length > 0 && bad.length < site.sx * site.sz * 2;
    if (part) out.push({ x: site.x, y, z: site.z, sx: site.sx, sy: h, sz: site.sz, tint: [AMBER[0], AMBER[1], AMBER[2], round ? 0.08 : 0.14] });
    else out.push({ x: site.x, y, z: site.z, sx: site.sx, sy: h, sz: site.sz, tint: [tint[0], tint[1], tint[2], round ? 0.13 : 0.24] });
    if (part) {
      // Runs of them along x, a slab each.
      let i = 0;
      while (i < bad.length && out.length < 300) {
        const x0 = bad[i], z0 = bad[i + 1];
        let n = 1;
        while (i + n * 2 < bad.length && bad[i + n * 2 + 1] === z0 && bad[i + n * 2] === x0 + n) n++;
        out.push({ x: x0, y: site.y + OFF * 3, z: z0, sx: n, sy: THIN, sz: 1, tint: [RED[0], RED[1], RED[2], 0.5] });
        i += n * 2;
      }
    }
    // The front: the whole of that side - or, of what is walled or fenced, the way in.
    const wide = dir >= 2 ? site.sx : site.sz;
    const gap = kind === 'market' ? MARKET.gap : kind === 'yard' ? 1.24 : wide;
    const from = (wide - gap) / 2;
    const edge = 0.16;
    const fy = site.y + OFF * 2, fh = round ? Math.min(site.h, 2) : THIN;
    const strong: [number, number, number, number] = [Math.min(1, tint[0] + 0.3), Math.min(1, tint[1] + 0.3), Math.min(1, tint[2] + 0.3), 0.55];
    if (dir === 0) out.push({ x: site.x + site.sx - edge, y: fy, z: site.z + from, sx: edge, sy: fh, sz: gap, tint: strong });
    else if (dir === 1) out.push({ x: site.x, y: fy, z: site.z + from, sx: edge, sy: fh, sz: gap, tint: strong });
    else if (dir === 2) out.push({ x: site.x + from, y: fy, z: site.z + site.sz - edge, sx: gap, sy: fh, sz: edge, tint: strong });
    else out.push({ x: site.x + from, y: fy, z: site.z, sx: gap, sy: fh, sz: edge, tint: strong });
    return out;
  }

  /**
   * The king is being sent somewhere: the ground the block would stand on is shown, each place of it, and
   * an arrow for the way it would face. Pulling the cursor away from where it went down turns it.
   */
  private ordering(): void {
    const o = this.ord!;
    if (!this.input.down[0]) {
      this.release(0);
      this.actors.setPreview([], 0, 0, 0);
      return;
    }
    const g = this.game;
    if (Math.hypot(this.input.x - o.px, this.input.y - o.py) > 14) {
      // The way the cursor has been pulled, over the ground: whichever way that is.
      this.ray();
      const d = this.dir, c = this.origin;
      if (Math.abs(d.y) > 1e-4) {
        const t = (o.y - c.y) / d.y;
        const dx = c.x + d.x * t - o.gx, dz = c.z + d.z * t - o.gz;
        if (t > 0 && Math.hypot(dx, dz) > 0.6) o.ang = Math.atan2(dx, dz);
      }
    }
    let ang = o.ang;
    if (ang !== ang) {
      // Not said: the way he goes to get there - or, where he is there already, the way they face now.
      // (With the shields up they go as they stand, whichever way it is: the way they face now.)
      const k = g.king, dx = o.gx - k.x, dz = o.gz - k.z;
      ang = (g.wall && g.formed) || Math.hypot(dx, dz) < 1.5 ? g.unitAng : Math.atan2(dx, dz);
    }
    const fx = Math.sin(ang), fz = Math.cos(ang);
    const band = g.muster ? g.bandOf().length : 0;
    const front = Math.ceil(band / 2), rear = band - front, places = front + 1, mine = (places - 1) >> 1;
    const shapes: Slab[] = [];
    const strong: [number, number, number, number] = [1, 0.86, 0.4, 0.5];
    const gen = g.world.gen, open = gen.outdoors(o.x, o.y, o.z);
    /** A mark on the ground at a place: so far to the side of the king's, and so far behind it. */
    const dot = (side: number, back: number, size: number, tint?: [number, number, number, number]): void => {
      const x = o.gx + fz * side - fx * back, z = o.gz - fx * side - fz * back;
      // (Out of doors each place lies on its own ground: a block on a slope stands in steps.)
      const cx = Math.floor(x), cz = Math.floor(z);
      const fy = open && Math.abs(gen.heightAt(cx, cz) - o.y) <= 3 ? gen.heightAt(cx, cz) : o.y;
      const sl: Slab = { x: x - size / 2, y: fy + OFF, z: z - size / 2, sx: size, sy: THIN, sz: size };
      if (tint) sl.tint = tint;
      shapes.push(sl);
    };
    const sp = this.spot;
    if (g.wall && g.line) {
      // The single line: everybody in one rank, on its bow.
      const all = band + 1, me = (all - 1) >> 1;
      for (let i = 0; i < all; i++) {
        blockSpot(true, 1, i - me, sp);
        dot(sp.side, sp.back, 0.5, i === me ? strong : undefined);
      }
    } else {
      for (let i = 0; i < places; i++) dot((i - mine) * WAR.space, 0, 0.5, i === mine ? strong : undefined);
      for (let i = 0; i < rear; i++) {
        // (From the king outwards, a side at a time: as they stand.)
        const gaps: number[] = [];
        for (let j = 0; j < places - 1; j++) gaps.push(j + 0.5 - mine);
        gaps.sort((p, q) => Math.abs(p) - Math.abs(q) || p - q);
        dot(gaps[i] * WAR.space, WAR.depth, 0.44);
      }
    }
    // The arrow: a row of marks on the ground before the king's place, and a head to it.
    for (let a = 0.7; a < 1.55; a += 0.2) dot(0, -a, 0.12, strong);
    dot(0, -1.8, 0.16, strong);
    dot(0.17, -1.62, 0.14, strong);
    dot(-0.17, -1.62, 0.14, strong);
    dot(0.33, -1.45, 0.12, strong);
    dot(-0.33, -1.45, 0.12, strong);
    this.label = band > 0 ? `The king + ${band} · ${places} abreast${rear > 0 ? `, ${rear} behind` : ''}` : 'Send the king';
    this.tip = o.ang !== o.ang ? 'Pull to face · let go' : 'Let go to send';
    this.actors.setPreview(shapes, 0.62, 0.8, 1.0, 0.24);
  }

  /** The whole of what stands in a cell, as a box to show: one of the works, or the one cell. */
  private wholeOf(x: number, y: number, z: number, tint: [number, number, number, number]): Slab {
    const s = this.game.structAt.get(cellKey(x, y, z));
    if (s) return { x: s.x - 0.02, y: s.y, z: s.z - 0.02, sx: s.sx + 0.04, sy: s.h + 0.02, sz: s.sz + 0.04, tint };
    return { x: x - 0.02, y: y - 0.02, z: z - 0.02, sx: 1.04, sy: 1.04, sz: 1.04, tint };
  }

  /** With nothing in hand: what is about to be taken away is shown, and what a click would do to what is pointed at. */
  private idle(): void {
    const g = this.game, a = this.aim;
    const shapes: Slab[] = [];
    // The king's pick is at the rock for as long as the button is held on it: let go, and he stops.
    const held = this.digging && this.input.down[0];
    if (!held && g.kingDigAt >= 0) g.kingDigStop();
    if (g.kingDigAt >= 0) {
      // The block the king's pick is in: brighter as he goes at it.
      const k = g.kingDigAt;
      const done = Math.min(1, g.kingDigT / g.kingDigOf);
      this.label = `The king digs · ${Math.round(done * 100)}%`;
      this.tip = 'Hold the button down';
      shapes.push({ x: (k & 255) - 0.01, y: (k >> 16) - 0.01, z: ((k >> 8) & 255) - 0.01, sx: 1.02, sy: 1.02, sz: 1.02, tint: [WARM[0], WARM[1], WARM[2], 0.16 + 0.3 * done] });
    }
    if (a) {
      if (a.what === 'rock') {
        const h = this.hover!;
        if (g.kingDigAt < 0) {
          this.label = "King's pick";
          this.tip = 'Press and hold to dig';
          shapes.push({ ...onFace(h.nx, h.ny, h.nz, h.x, h.y, h.z, h.x, h.y, h.z), tint: [WARM[0], WARM[1], WARM[2], 0.3] });
        }
        // The button held down: on to the next, as each is done - and to whichever is pointed at, if the hand moves.
        if (held) this.strike(false);
      } else if (a.what === 'chest') {
        this.label = a.take ? 'Take up the chest' : 'Treasury';
        this.tip = a.take ? 'Click: the coins lie loose where they were' : 'Click: count the coins';
        // (It is marked only where a click would take it up: then it is the chest, both the places it stands on, as high as it stands.)
        const c = g.chest, tint: [number, number, number, number] = [RED[0], RED[1], RED[2], 0.16];
        if (a.take) shapes.push(c ? { x: Math.min(c.x, c.x2) - 0.02, y: c.y, z: Math.min(c.z, c.z2) - 0.02, sx: Math.abs(c.x2 - c.x) + 1.04, sy: g.chestLift + CHEST_TALL, sz: Math.abs(c.z2 - c.z) + 1.04, tint } : this.wholeOf(a.x, a.y, a.z, tint));
      } else if (a.what === 'tree') {
        this.tip = 'Click to chop it down';
        this.label = `Tree · ${TREE_CFG.wood} wood`;
        for (const s of this.trees(a.x, a.z, a.x, a.z)) shapes.push({ ...s, tint: [LEAF[0], LEAF[1], LEAF[2], 0.2] });
      } else if (a.what === 'way') {
        const way = g.gates.find((w) => w.x === a.x && w.y === a.y), other = g.gates.find((w) => w !== way);
        if (way && other) {
          this.wasLeaving = way.remove;
          this.label = way.remove ? 'Keep this entrance after all' : other.why ? 'Take down: not yet' : 'Take down this entrance';
          this.tip = way.remove || !other.why || other.why === '-' ? '' : `The other one will not do yet: ${other.why}`;
          const sp = g.gateSpan(way.level, way.x), c = way.remove ? PALE : RED;
          shapes.push({ x: sp.x0 - 0.05, y: way.y, z: GATE_Z - 0.4, sx: sp.x1 - sp.x0 + 1.1, sy: sp.h + 0.05, sz: 0.6, tint: [c[0], c[1], c[2], other.why && !way.remove ? 0.08 : 0.2] });
        }
      } else if (a.what === 'thing') {
        this.label = 'Take down';
        shapes.push(this.wholeOf(a.x, a.y, a.z, [RED[0], RED[1], RED[2], 0.16]));
      } else {
        this.label = 'Cancel';
        this.tip = a.kind === 'mark' || a.kind === 'plan' ? 'Shift-click: the whole order' : '';
        if (a.kind === 'fell') shapes.push({ x: a.x + 0.5 - TREE_WIDE / 2, y: a.y, z: a.z + 0.5 - TREE_WIDE / 2, sx: TREE_WIDE, sy: TREE_TALL, sz: TREE_WIDE, tint: [PALE[0], PALE[1], PALE[2], 0.24] });
        else if (a.z === GATE_Z - 1 && g.gatePlan && a.kind === 'struct' && a.x === g.gatePlan.x && a.y === g.gatePlan.y && !g.structAt.has(cellKey(a.x, a.y, a.z))) {
          const sp = g.gateSpan(g.gatePlan.level, a.x);
          shapes.push({ x: sp.x0 - 0.02, y: a.y, z: GATE_Z - 0.98, sx: sp.x1 - sp.x0 + 1.04, sy: sp.h + 0.02, sz: 1, tint: [PALE[0], PALE[1], PALE[2], 0.24] });
        } else if (a.kind === 'hall' && g.market && g.hallPlan) {
          const m = g.market;
          this.label = `Cancel: ${HALLS[g.hallPlan.level].name.toLowerCase()} · ${Math.round(g.hallDone * 100)}% built`;
          this.tip = 'What was brought for it is laid down in the market';
          shapes.push({ x: m.x - 0.02, y: m.y, z: m.z - 0.02, sx: m.sx + 0.04, sy: m.h - 0.02, sz: m.sz + 0.04, tint: [PALE[0], PALE[1], PALE[2], 0.1] });
        } else shapes.push(this.wholeOf(a.x, a.y, a.z, [PALE[0], PALE[1], PALE[2], 0.24]));
      }
    }
    if (!this.input.down[0]) this.digging = false;
    this.actors.setPreview(shapes, 1, 1, 1, 0.24);
  }

  /** Once a frame: follow the cursor, and show what is marked. */
  update(): void {
    // The word for the spears is held as long as the space bar is - and no longer than the shields are up.
    if (this.jabbing && !(this.input.key('Space') && this.armed && this.game.wall && this.game.formed)) this.jabEnd();
    const def = toolOf(this.tool);
    const seeing = this.input.over || this.input.locked;
    if (!def) {
      this.hover = seeing ? this.pick() : null;
      this.thing = seeing ? this.find(this.hover) : null;
      this.aim = seeing && !this.ord && !this.armed ? this.aimAt(this.hover) : null;
      if (this.aim && this.thing) {
        // In the group it was built from, a click takes one of the works back or down, and does not work it.
        // (A trader who stands before it is still a trader; and anything else gives way to what answers a click.)
        const a = this.aim;
        if (!this.thing.trader && (a.what === 'thing' || (a.what === 'task' && a.kind !== 'fell') || (a.what === 'chest' && a.take))) this.thing = null;
        else this.aim = null;
      }
      this.label = '';
      this.tip = '';
      if (this.ord) this.ordering();
      else this.idle();
      return;
    }
    this.aim = null;
    // (A tool taken in hand while the king's pick was at the rock: he lets it be.)
    if (this.digging && this.game.kingDigAt >= 0) this.game.kingDigStop();
    this.digging = false;
    this.ord = null;
    this.thing = null;
    const [r, g, b] = def.colour;
    if (def.how === 'gate') {
      // What it would be is shown where it would stand: the opening of the next gate, on the face of the cliff.
      // (Pointing at the face away from any entrance: a new one, there. Pointing at neither: the one everybody comes by.)
      this.hover = null;
      const gm = this.game, spot = seeing ? this.gateSpot() : null;
      const at = spot ? spot.at : gm.way, x = spot ? spot.x : gm.way.x, y = spot ? spot.y : gm.way.y;
      this.tip = '';
      if (gm.gatePlan) {
        this.label = `${GATES[gm.gatePlan.level].name} · building`;
        this.actors.setPreview([], 0, 0, 0);
        return;
      }
      const level = at ? at.level + 1 : Math.max(1, gm.gateLevel);
      if (level >= GATES.length) {
        this.label = 'The greatest gate stands here already';
        this.actors.setPreview([], 0, 0, 0);
        return;
      }
      const next = GATES[level], sp = gm.gateSpan(level, x), why = at ? '' : gm.gateWhy(x, y);
      if (at) this.label = `${next.name} · ${next.w} wide × ${next.h} high · ${gateCost(level)}`;
      else this.label = why ? `New entrance · ${why}` : `New entrance · ${y - GROUND} above the road · ${next.name} · ${gateCost(level)}`;
      if (!why) this.tip = at ? 'Click to build' : 'Click to build · the old one stays until everybody can use this one';
      const c = why ? [0.5, 0.5, 0.5] : [r, g, b];
      this.actors.setPreview([onFace(0, 0, 1, sp.x0, y, GATE_Z - 1, sp.x1, y + sp.h - 1, GATE_Z - 1)], c[0], c[1], c[2], why ? 0.14 : 0.26);
      return;
    }
    if (def.how === 'hall') {
      // The whole of the market is marked, as high as the hall will be.
      this.hover = null;
      this.tip = '';
      const gm = this.game, level = hallOf(def.id), m = gm.market, why = gm.hallWhy(level);
      if (gm.hallPlan && gm.hallPlan.level === level) this.label = `${def.name} · ${Math.round(gm.hallDone * 100)}% built`;
      else this.label = why ? `${def.name} · ${why}` : `${HALLS[level].name} · ${hallCost(level)}`;
      if (!why) this.tip = 'Click to build · the market goes on meanwhile';
      if (!m || (why && !gm.hallPlan)) this.actors.setPreview([], 0, 0, 0);
      else this.actors.setPreview([{ x: m.x - 0.02, y: m.y, z: m.z - 0.02, sx: m.sx + 0.04, sy: m.h - 0.02, sz: m.sz + 0.04 }], r, g, b, why ? 0.08 : 0.16);
      return;
    }
    if (def.how === 'spot') {
      // The floor the hoard would be begun on.
      const hit = seeing ? this.pick() : null;
      this.hover = hit;
      this.label = '';
      this.tip = '';
      if (!hit || hit.ny !== 1) {
        this.actors.setPreview([], 0, 0, 0);
        return;
      }
      const gm = this.game, y = hit.y + 1;
      let dir = this.chestDir(), second = -1;
      for (let k = 0; k < 4 && second < 0; k++) {
        second = gm.chestSite(hit.x, y, hit.z, (dir + k) & 3);
        if (second >= 0) dir = (dir + k) & 3;
      }
      const why = second >= 0 ? '' : gm.hoardWhy(hit.x, y, hit.z) || 'it wants a floor of two side by side';
      this.label = why ? `${def.name} · ${why.replace(/\.$/, '')}` : gm.hoards.length > 0 ? `${def.name} · move it here` : def.name;
      this.tip = why ? '' : 'Click to place · R turns';
      const x2 = second >= 0 ? second & 255 : hit.x, z2 = second >= 0 ? (second >> 8) & 255 : hit.z;
      this.actors.setPreview([onFace(0, 1, 0, Math.min(hit.x, x2), hit.y, Math.min(hit.z, z2), Math.max(hit.x, x2), hit.y, Math.max(hit.z, z2))], why ? 0.5 : r, why ? 0.5 : g, why ? 0.5 : b, why ? 0.12 : 0.3);
      return;
    }
    if (def.how === 'door') {
      // The way through it would shut: an upright sheet across it, where it would hang.
      const hit = seeing ? this.pick() : null;
      this.hover = hit;
      this.label = '';
      this.tip = '';
      if (!hit || hit.ny !== 1) {
        this.actors.setPreview([], 0, 0, 0);
        return;
      }
      const sd = STRUCTS[def.struct!];
      const { site, dir } = this.doorSite(def.struct!, hit);
      const ok = !site.why;
      this.label = ok ? `${def.name} · ${sd.w} wide × ${sd.h} high · ${sd.cost.map(([k, n]) => `${n} ${RES_KEY[k]}`).join(' · ')}` : `${def.name} · ${site.why}`;
      this.tip = ok ? 'Click to place' : '';
      const across = dir >= 2;
      const sheet: Slab = across ? { x: site.x, y: site.y, z: site.z + 0.44, sx: site.sx, sy: site.h, sz: 0.12 } : { x: site.x + 0.44, y: site.y, z: site.z, sx: 0.12, sy: site.h, sz: site.sz };
      this.actors.setPreview(ok ? [sheet] : [onFace(0, 1, 0, hit.x, hit.y, hit.z, hit.x, hit.y, hit.z)], ok ? r : 0.5, ok ? g : 0.5, ok ? b : 0.5, ok ? 0.3 : 0.12);
      return;
    }
    if (this.phase === 0) {
      const hit = seeing ? this.pick() : null;
      this.hover = hit;
      this.label = '';
      this.tip = '';
      if (!hit) {
        this.actors.setPreview([], 0, 0, 0);
        return;
      }
      // What a press here would begin with: shown flat, on the face.
      if (this.tool === 'crenel') {
        // In the round, where it would stand: from below, the top of a ledge is not to be seen.
        const ok = this.begins(hit) && this.game.bearsCrenel(hit.x, hit.y + 1, hit.z);
        this.label = ok ? `Battlement of ${this.fine ? 'stone' : 'rock'}` : this.begins(hit) ? 'Battlement · something is in the way' : 'Battlement · no ledge there: dig a balcony first';
        this.tip = ok ? 'Drag along the edge' : '';
        this.actors.setPreview(ok ? tooth(hit.x, hit.y + 1, hit.z) : [onFace(hit.nx, hit.ny, hit.nz, hit.x, hit.y, hit.z, hit.x, hit.y, hit.z)], ok ? r : RED[0], ok ? g : RED[1], ok ? b : RED[2], ok ? 0.34 : 0.2);
        return;
      }
      if (!this.begins(hit)) {
        this.actors.setPreview([onFace(hit.nx, hit.ny, hit.nz, hit.x, hit.y, hit.z, hit.x, hit.y, hit.z)], 0.5, 0.5, 0.5, 0.12);
        return;
      }
      if (def.how === 'works') {
        const dir = this.frontDir();
        const { site } = this.setDown(def.struct!, hit, dir);
        const sd = STRUCTS[def.struct!];
        this.label = site.why ? `${def.name} · ${site.why}` : `${def.name} · ${sd.w} wide × ${sd.d} deep × ${sd.h} high`;
        this.tip = site.why ? 'R turns it' : 'R turns it · click to build';
        // In the round, and faintly: as it would stand.
        this.actors.setPreview(this.worksShapes(site, dir, def.struct!, true, site.why ? RED : GREEN), r, g, b, 0.2);
        return;
      }
      if (def.how === 'area') {
        // A tree that is pointed at is shown whole; else the ground a drag would begin on.
        const tr = this.tree;
        if (tr && !this.game.fells.has(cellKey(tr.x, tr.y, tr.z))) {
          this.label = `${def.name} · ${TREE_CFG.wood} wood`;
          this.tip = 'Click a tree · or drag across many';
          this.actors.setPreview(this.trees(tr.x, tr.z, tr.x, tr.z), r, g, b, 0.2);
        } else {
          if (tr) this.label = `${def.name} · marked`;
          this.actors.setPreview([onFace(0, 1, 0, hit.x, hit.y, hit.z, hit.x, hit.y, hit.z)], r, g, b, 0.26);
        }
        return;
      }
      if (this.tool === 'bigpillar') {
        const q = this.quad(hit);
        const ok = this.quadOk(q.x, hit.y + 1, q.z);
        if (!ok) this.label = 'Great pillar · needs a clear, level 2 × 2 floor';
        this.actors.setPreview([onFace(0, 1, 0, q.x, hit.y, q.z, q.x + 1, hit.y, q.z + 1)], ok ? r : RED[0], ok ? g : RED[1], ok ? b : RED[2], 0.26);
        return;
      }
      this.actors.setPreview([onFace(hit.nx, hit.ny, hit.nz, hit.x, hit.y, hit.z, hit.x, hit.y, hit.z)], r, g, b, 0.26);
      return;
    }
    const a = this.anchor;
    if (!a) return;
    if (this.phase === 1) {
      if (!this.input.down[0]) {
        // The button came up somewhere it was not seen to.
        this.release(0);
        if ((this.phase as number) === 0) return;
      } else if (def.how === 'area') {
        // A tree is clicked by its crown, which the ground behind lies far beyond: nothing is dragged out
        // until the cursor has been moved.
        // (As the king, it is his head that is turned, and the cursor stays where it is.)
        if (!this.dragged) {
          this.ray();
          if (Math.hypot(this.input.x - this.px, this.input.y - this.py) > 6 || this.dir.angleTo(this.pdir) > 0.012) this.dragged = true;
        }
        if (this.dragged) this.dragArea();
      } else if (def.how !== 'pillar') {
        // (A pillar is set one at a click: nothing is dragged out with one in hand.)
        this.dragTo();
      }
    }
    if (this.phase === 1) {
      // The outline, flat on the face it is dragged across.
      this.work();
      const x0 = Math.min(a.x, this.cx), x1 = Math.max(a.x, this.cx);
      const y0 = Math.min(a.y, this.cy), y1 = Math.max(a.y, this.cy);
      const z0 = Math.min(a.z, this.cz), z1 = Math.max(a.z, this.cz);
      const flat = this.tool === 'bigpillar' ? onFace(0, 1, 0, this.cx, a.y, this.cz, this.cx + 1, a.y, this.cz + 1) : onFace(a.nx, a.ny, a.nz, x0, y0, z0, x1, y1, z1);
      if (def.how === 'area') {
        // Every tree on the stretch of ground that would be marked, and the ground itself, faintly, as it lies.
        const shapes: Slab[] = this.trees(x0, z0, x1, z1);
        for (const t of this.ground(x0, z0, x1, z1, 500 - shapes.length)) shapes.push({ ...t, tint: [r, g, b, 0.14] });
        this.actors.setPreview(shapes, r, g, b, 0.22);
        return;
      }
      if (this.tool === 'crenel') {
        const teeth: Slab[] = [];
        this.eachFront((x, y, z) => {
          if (this.game.bearsCrenel(x, y, z)) teeth.push(...tooth(x, y, z));
        });
        this.label = `Battlement of ${this.fine ? 'stone' : 'rock'}${teeth.length <= 2 ? '' : ` × ${teeth.length / 2}`}`;
        this.tip = teeth.length ? 'Let go to build' : '';
        this.actors.setPreview(teeth.length ? teeth : [flat], teeth.length ? r : RED[0], teeth.length ? g : RED[1], teeth.length ? b : RED[2], teeth.length ? 0.34 : 0.3);
        return;
      }
      this.actors.setPreview([flat], r, g, b, 0.3);
      return;
    }
    // How far is set by the wheel and by the arrows, never by where the mouse is: a click of the wheel
    // away from the hand is one further.
    this.wheel -= this.input.notch * (this.input.key('ShiftLeft', 'ShiftRight') ? 5 : 1);
    const turns = this.wheel < 0 ? Math.ceil(this.wheel - 0.001) : Math.floor(this.wheel + 0.001);
    const start = this.startDepth();
    // Steps down are counted by turning the wheel down.
    const sign = this.tool === 'down' ? -1 : 1;
    const lo = def.how === 'both' ? -MARK_SIDE : 1, hi = MARK_SIDE;
    const want = start + turns * sign;
    this.depth = clamp(want, lo, hi);
    // What was turned past the end is forgotten, so that turning back answers at once.
    if (want < lo) this.wheel = (lo - start) * sign;
    if (want > hi) this.wheel = (hi - start) * sign;
    this.work();
    // In the round now, and faintly: it is to be looked through at the rock.
    this.actors.setPreview(this.boxes.map(slabOf), r, g, b, 0.17);
  }

  /** What lies under the cursor, in words. */
  describe(): string {
    const th = this.thing;
    if (th?.trader) {
      const s = th.trader.state;
      if (s === 1) {
        const buys = this.game.tradeLeft(th.trader, true), sells = this.game.tradeLeft(th.trader, false);
        return `${th.trader.lone ? 'Merchant' : 'Trader'} · buys for ${buys} gold · sells for ${sells} gold · click to trade`;
      }
      if (s === 3) return 'Trader · out cold';
      if (s === 4 || th.trader.bare) return 'Trader · robbed';
      return 'Trader · on the road';
    }
    if (th?.struct) {
      const s = th.struct;
      const def = SMELT[s.kind];
      if (!s.built) {
        // What has been brought of what it is built of.
        const parts = STRUCTS[s.kind].cost.map(([k, n]) => `${Math.min(n, s.got[k])}/${n} ${RES_NAME[k].toLowerCase()}`);
        return `${STRUCTS[s.kind].name} · ${parts.join(' · ')}`;
      }
      if (def) {
        const mint = def.perCoal === 0;
        const inn = RES_NAME[def.in].toLowerCase(), out = RES_NAME[def.out].toLowerCase();
        // (The mint has coin in it that waits for a chest, or is full; or a nugget ready, and nobody at the press.)
        const halted = mint && s.on && !s.lit && s.made >= def.plate ? 'full: the coin is to be carried to the treasury chest' : mint && s.on && !s.lit && s.held > 0 ? 'waiting for the dwarf who works it' : '';
        const state = halted ? halted : s.lit ? (mint ? 'striking coins' : `burning ${inn}`) : s.on ? `${mint ? 'ready' : 'lit'}, and waiting for ${mint ? inn : `${inn} and coal`}` : mint ? 'stopped' : 'banked';
        const holds = `${s.held} ${inn}${mint ? '' : `, ${s.coal} coal`}, ${s.made} ${out}`;
        return `${STRUCTS[s.kind].name} · ${state} · ${holds}`;
      }
      if (s.kind === 'bench') return 'Workbench';
      if (s.kind === 'market') {
        const k = this.game.keeperOf(s);
        return `Market manager · ${!s.on ? 'off duty' : k ? this.game.describe(k).toLowerCase() : 'nobody is free to be one'} · click to leave orders`;
      }
      if (s.kind === 'hoist') {
        const c = s.cage;
        if (!c) return 'Lift · to be taken down';
        const down = Math.round(s.y - c.deck);
        const at = down <= 0 ? 'up' : down >= c.depth ? 'at the foot' : `${down} down`;
        return `Lift · ${c.depth} deep · the cage ${at} · ${!c.kingFirst ? 'click: it comes to the king' : c.dir === 0 && c.deck === c.kingAt ? 'waiting for the king' : 'on its way to the king'}`;
      }
      if (s.kind === 'brazier') return s.lit ? `Fire bowl · burning · ${s.coal} coal in it` : 'Fire bowl · out: it wants coal';
      if (isDoor(s.kind)) return `${STRUCTS[s.kind].name} · ${s.on ? 'shut' : 'open'}`;
      if (s.kind === 'smithy') return "Armourer's bench";
      if (s.kind === 'meet') {
        const n = this.game.gatheredAt(s);
        if (this.game.meetRoom(s) === 0) return 'Mead barrel · no open floor beside it';
        if (this.game.kingCup > 0 && this.game.kingCupOf === s.id) return `Mead barrel · ${n} · the king has his cup`;
        return this.game.kingCupWhy(s) ? `Mead barrel · ${n}` : `Mead barrel · ${n} · click: the king takes a cup`;
      }
      if (s.kind === 'rack') return `Weapon rack · ${s.arms[0]} armour · ${s.arms[1]} shields · ${s.arms[2]} spears`;
      if (s.kind === 'kingrack') {
        const g = this.game;
        if (g.muster) return g.alone ? "King's rack · the king under arms, alone" : "King's rack · under arms";
        const lacks = ['armour', 'shield', 'spear'].filter((_, i) => s.arms[i] < 1);
        const said = lacks.length === 3 ? 'armour, shield and spear' : lacks.join(' and ');
        return lacks.length === 0 ? "King's rack · ready" : `King's rack · wants ${said}`;
      }
      return 'Stockpile';
    }
    // (Of bare rock and turf nothing is said: what it is can be seen.)
    return '';
  }
}
