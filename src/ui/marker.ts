// Telling the dwarfs what to do, by marking it out on the rock: press on a wall, a floor or a roof and
// drag for the outline, let go, then turn the wheel (or press the up and down arrows) for how deep it is
// to go, and click. The same from above and from inside.
import * as THREE from 'three';
import type { ActorsView } from '../render/actors';
import { BLOCK_NAME, CAVERN, LADDER, LANTERN, LANTERN_OUT, SCAFFOLD, SOLID, STAIR_DX, STAIR_DZ, TORCH, TORCH_OUT, isVoid } from '../sim/blocks';
import { GROUND, MARK_SIDE, WX, WY, WZ, cellKey, type PieceId } from '../sim/config';
import { slopeLayers, type Box, type Game } from '../sim/game';
import type { Hit } from '../sim/world';
import type { Input } from './input';

export type ToolId = 'none' | 'dig' | 'slope' | 'block' | 'pillar' | 'furnace' | 'torch' | 'lantern' | 'stockpile' | 'remove' | 'cancel';

export interface ToolDef {
  id: ToolId;
  name: string;
  key: string;
  /** What to do with it, in a line. */
  hint: string;
  /** What it costs, if it is something built. */
  piece?: PieceId;
  colour: [number, number, number];
  /** How it is marked: a box into the rock, a box out from it, a way on the slant, one cell, or a patch of floor. */
  how: 'in' | 'out' | 'both' | 'slope' | 'cell' | 'floor';
}

const AMBER: [number, number, number] = [1.0, 0.62, 0.12];
const CYAN: [number, number, number] = [0.3, 0.85, 1.0];

export const TOOLS: ToolDef[] = [
  { id: 'dig', name: 'Dig', key: '1', hint: 'Drag across rock and let go. Scroll, or press the up and down arrows, for depth; then click.', colour: AMBER, how: 'in' },
  { id: 'slope', name: 'Dig up/down', key: '2', hint: 'Drag across a wall as for Dig and let go. Scroll up for a flight of steps climbing in, down for one going down.', colour: [0.78, 0.74, 1.0], how: 'slope' },
  { id: 'block', name: 'Stone block', key: '3', hint: 'Drag across a wall or floor and let go. Scroll, or press the arrows, for how far out it is built.', piece: 'block', colour: CYAN, how: 'out' },
  { id: 'pillar', name: 'Pillar', key: '4', hint: 'Click a floor: a pillar is planned up to the roof.', piece: 'pillar', colour: CYAN, how: 'cell' },
  { id: 'furnace', name: 'Furnace', key: '5', hint: 'Click a floor. It smelts ore and coal into iron by itself.', piece: 'furnace', colour: CYAN, how: 'cell' },
  { id: 'torch', name: 'Torch', key: '6', hint: 'Click a wall or a floor. Burns coal; the dwarfs keep it fed.', piece: 'torch', colour: [1.0, 0.8, 0.4], how: 'cell' },
  { id: 'lantern', name: 'Lantern', key: '7', hint: 'Click a wall, a floor or a roof. Brighter, and burns half the coal.', piece: 'lantern', colour: [1.0, 0.8, 0.4], how: 'cell' },
  { id: 'stockpile', name: 'Stockpile', key: '8', hint: 'Drag across a floor. What is dug is carried here.', colour: [0.95, 0.75, 0.2], how: 'floor' },
  { id: 'remove', name: 'Remove', key: '9', hint: 'Drag across what was built or placed, to have it taken away.', colour: [1.0, 0.3, 0.2], how: 'in' },
  { id: 'cancel', name: 'Cancel', key: '0', hint: 'Drag across anything marked or planned, to take the order back.', colour: [0.85, 0.85, 0.9], how: 'both' },
];

const toolOf = (id: ToolId): ToolDef | null => TOOLS.find((t) => t.id === id) ?? null;

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

export class Marker {
  tool: ToolId = 'none';
  /** 0 nothing in hand, 1 dragging the outline, 2 choosing the depth. */
  phase = 0;
  /** What is under the cursor. */
  hover: Hit | null = null;
  /** A line about what is being marked, for the screen. */
  label = '';
  /** Called when something has been marked: how many cells, and with what. */
  onApply: ((n: number, tool: ToolId) => void) | null = null;
  /** The level the world is cut open at, if it is. */
  cut: number | null = null;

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
  private frontOnly = false;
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

  setTool(id: ToolId): void {
    this.cancel();
    this.tool = this.tool === id ? 'none' : id;
  }

  cancel(): void {
    this.phase = 0;
    this.anchor = null;
    this.label = '';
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
    return this.game.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 500, this.tool === 'remove' || this.tool === 'cancel', this.cut ?? Infinity);
  }

  press(button: number): void {
    if (this.tool === 'none') return;
    if (button === 2) {
      if (this.phase > 0) this.cancel();
      return;
    }
    if (button !== 0) return;
    if (this.phase === 2) {
      this.apply();
      return;
    }
    const hit = this.pick();
    if (!hit) return;
    if (!this.begins(hit)) return;
    this.anchor = hit;
    this.cx = hit.x;
    this.cy = hit.y;
    this.cz = hit.z;
    this.depth = 1;
    this.wheel = 0;
    if (this.tool === 'slope') {
      // On a floor the flight runs away from the eye.
      this.ray();
      this.runDir = Math.abs(this.dir.x) >= Math.abs(this.dir.z) ? (this.dir.x >= 0 ? 0 : 1) : this.dir.z >= 0 ? 2 : 3;
    }
    this.phase = 1;
  }

  /** May the tool in hand begin on this face? */
  private begins(hit: Hit): boolean {
    const def = toolOf(this.tool)!;
    if ((def.how === 'floor' || this.tool === 'pillar' || this.tool === 'furnace') && hit.ny !== 1) return false;
    // A way on the slant is begun on a wall, or on a floor to go down through it.
    if (def.how === 'slope' && hit.ny === -1) return false;
    return true;
  }

  release(button: number): void {
    if (button !== 0 || this.phase !== 1 || !this.anchor) return;
    const def = toolOf(this.tool)!;
    if (def.how === 'cell' || def.how === 'floor') {
      this.apply();
      return;
    }
    // Taking away what stands in front of a face (a torch, a ladder, a stockpile) comes before the face itself.
    this.frontOnly = false;
    if (this.tool === 'remove') {
      const a = this.anchor;
      if (isVoid(a.id)) this.frontOnly = true;
      else {
        const g = this.game;
        this.eachFront((x, y, z) => {
          const b = g.world.get(x, y, z) & 0x7f;
          if (g.piles.has(cellKey(x, y, z)) || b === TORCH || b === TORCH_OUT || b === LANTERN || b === LANTERN_OUT || b === LADDER || b === SCAFFOLD) this.frontOnly = true;
        });
      }
      if (this.frontOnly) {
        this.apply();
        return;
      }
    }
    this.phase = 2;
    this.wheel = 0;
    // Looked down on through a cut, what is marked is a room: three high, to begin with.
    this.depth = (this.tool === 'dig' || this.tool === 'cancel') && this.cut !== null && this.anchor.ny === 1 && this.anchor.y === this.cut - 1 ? 3 : 1;
    if (this.tool === 'slope') this.depth = 0;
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
   * A way on the slant, as it is marked: where its first layer begins, how wide and high it is, the level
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
    if (this.tool === 'slope') {
      const sl = this.slope();
      // Through a floor the way can only go down.
      const n = this.phase === 2 ? (a.ny !== 0 ? Math.min(0, d) : d) : 0;
      for (const L of slopeLayers(sl.ax, sl.az, sl.width, sl.y0, sl.h, sl.dir, n)) {
        out.push(L.step ? { ...L.open, y0: L.step.y0 } : L.open);
      }
      const size = `${sl.width} wide × ${sl.h} high`;
      if (this.phase !== 2) this.label = `Dig up/down · ${size}`;
      else if (n === 0) this.label = `Dig up/down · ${size} · scroll ${a.ny !== 0 ? 'down for steps going down' : 'up for steps climbing, down for steps going down'}`;
      else this.label = `Dig ${n > 0 ? 'up' : 'down'} · ${Math.abs(n)} step${Math.abs(n) === 1 ? '' : 's'} · ${size}`;
    } else if (this.tool === 'pillar') {
      // Up to the roof, wherever that is; three high under the open sky.
      const g = this.game.world;
      let n = 0;
      this.eachFront((x, y, z) => {
        let top = y;
        while (top - y < 12 && top < WY - 2 && !SOLID[g.get(x, top + 1, z)] && (g.get(x, top + 1, z) & 0x7f) !== CAVERN) top++;
        if (top - y >= 12) top = y + 2;
        out.push({ x0: x, y0: y, z0: z, x1: x, y1: top, z1: z });
        n += top - y + 1;
      });
      this.label = `Pillar · ${n} high`;
    } else if (def.how === 'cell' || def.how === 'floor' || this.frontOnly) {
      // What stands in a cell is marked where it stands; anything else, in front of the face pressed on.
      out.push(this.frontOnly && isVoid(a.id) ? base : shift(base, 1, 1));
      this.label = def.how === 'floor' ? `${def.name} ${sides}` : def.name;
    } else if (def.how === 'in') {
      out.push(order(shift(base, 0, -(d - 1))));
      this.label = `${def.name} ${sides} × ${d} deep · ${(x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) * d} cells`;
    } else if (def.how === 'out') {
      out.push(order(shift(base, 1, d)));
      this.label = `${def.name} ${sides} × ${d} · ${(x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) * d} blocks`;
    } else {
      // Both ways: what is in front of the face and the face itself, and as far in - or out - as is pulled.
      out.push(order(d >= 0 ? shift(base, 1, -(d - 1)) : shift(base, 0, -d + 1)));
      this.label = `${def.name} ${sides} × ${Math.abs(d) + 1}`;
    }
    this.boxes = out;
  }

  private apply(): void {
    if (!this.anchor) return;
    this.work();
    const g = this.game;
    let n = 0;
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
      case 'stockpile':
        for (const b of this.boxes) n += g.addStockpile(b);
        break;
      case 'slope': {
        const sl = this.slope();
        const steps = this.phase === 2 ? (this.anchor.ny !== 0 ? Math.min(0, this.depth) : this.depth) : 0;
        n = g.planSlope(sl.ax, sl.az, sl.width, sl.y0, sl.h, sl.dir, steps);
        break;
      }
      case 'block':
      case 'pillar':
      case 'furnace':
      case 'torch':
      case 'lantern':
        for (const b of this.boxes) n += g.planBuild(this.tool, b);
        break;
      default:
        break;
    }
    this.onApply?.(n, this.tool);
    this.cancel();
  }

  /** A key the tools answer to. True if it was taken. */
  key(code: string): boolean {
    if (code === 'Escape') {
      if (this.phase > 0) this.cancel();
      else if (this.tool !== 'none') this.tool = 'none';
      else return false;
      return true;
    }
    if (this.phase === 2 && (code === 'ArrowUp' || code === 'ArrowDown')) {
      // Up is further: deeper into the rock, further out from it, or a step higher.
      this.wheel += (code === 'ArrowUp' ? 1 : -1) * (this.input.key('ShiftLeft', 'ShiftRight') ? 5 : 1);
      return true;
    }
    if (code === 'Enter' && this.phase === 2) {
      this.apply();
      return true;
    }
    for (const t of TOOLS) {
      if (code === 'Digit' + t.key || code === 'Numpad' + t.key) {
        this.setTool(t.id);
        return true;
      }
    }
    return false;
  }

  /** Once a frame: follow the cursor, and show what is marked. */
  update(): void {
    const def = toolOf(this.tool);
    if (!def) {
      this.actors.setPreview([], 0, 0, 0);
      this.hover = this.input.over || this.input.locked ? this.pick() : null;
      return;
    }
    const [r, g, b] = def.colour;
    if (this.phase === 0) {
      const hit = this.input.over || this.input.locked ? this.pick() : null;
      this.hover = hit;
      this.label = '';
      if (!hit) {
        this.actors.setPreview([], 0, 0, 0);
        return;
      }
      // What a press here would begin with.
      const front = def.how === 'out' || def.how === 'cell' || def.how === 'floor';
      const ok = this.begins(hit);
      const x = hit.x + (front ? hit.nx : 0), y = hit.y + (front ? hit.ny : 0), z = hit.z + (front ? hit.nz : 0);
      this.actors.setPreview([{ x0: x, y0: y, z0: z, x1: x, y1: y, z1: z }], ok ? r : 0.5, ok ? g : 0.5, ok ? b : 0.5, ok ? 0.22 : 0.1);
      return;
    }
    if (this.phase === 1) {
      if (!this.input.down[0]) {
        // The button came up somewhere it was not seen to.
        this.release(0);
        if ((this.phase as number) === 0) return;
      } else {
        this.dragTo();
      }
    }
    if (this.phase === 2 && this.anchor) {
      const a = this.anchor;
      // How deep is set by the wheel and by the arrows, never by where the mouse is: a click of the wheel
      // away from the hand is one cell further.
      this.wheel -= this.input.notch * (this.input.key('ShiftLeft', 'ShiftRight') ? 5 : 1);
      const turns = this.wheel < 0 ? Math.ceil(this.wheel - 0.001) : Math.floor(this.wheel + 0.001);
      // A room looked down on through a cut begins three high.
      const start = (this.tool === 'dig' || this.tool === 'cancel') && this.cut !== null && a.ny === 1 && a.y === this.cut - 1 ? 3 : 1;
      let d: number;
      if (def.how === 'slope') d = clamp(turns, -MARK_SIDE, a.ny !== 0 ? 0 : MARK_SIDE);
      else if (def.how === 'both') d = clamp(start + turns, -MARK_SIDE, MARK_SIDE);
      else d = clamp(start + turns, 1, MARK_SIDE);
      // What was turned past the end is forgotten, so that turning back answers at once.
      const lo = def.how === 'slope' || def.how === 'both' ? -MARK_SIDE : 1, hi = def.how === 'slope' && a.ny !== 0 ? 0 : MARK_SIDE;
      const base = def.how === 'slope' ? 0 : start;
      if (base + turns < lo) this.wheel = lo - base;
      if (base + turns > hi) this.wheel = hi - base;
      this.depth = d;
    }
    if (!this.anchor) return;
    this.work();
    this.actors.setPreview(this.boxes, r, g, b, this.phase === 2 ? 0.34 : 0.26);
  }

  /** What lies under the cursor, in words. */
  describe(): string {
    const h = this.hover;
    if (!h) return '';
    const id = h.id;
    const name = BLOCK_NAME[id & 0x7f] ?? (isVoid(id) ? '' : 'Rock');
    const depth = GROUND - h.y;
    const where = depth > 0 ? `${depth} below the gate` : depth < 0 ? `${-depth} above the gate` : 'level with the gate';
    const mark = this.game.world.dig.has(h.x, h.y, h.z) ? ' · marked' : '';
    return `${name || 'Open'} · ${where}${mark}`;
  }
}
