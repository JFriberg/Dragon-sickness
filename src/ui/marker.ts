// Telling the dwarfs what to do, by marking it out on the rock: press on a wall, a floor or a roof and
// drag for the outline, let go, then move the mouse (or turn the wheel) for how deep it is to go, and
// click. The same from above and from inside.
import * as THREE from 'three';
import type { ActorsView } from '../render/actors';
import { BLOCK_NAME, CAVERN, LADDER, LANTERN, LANTERN_OUT, SCAFFOLD, SOLID, STAIR_DX, STAIR_DZ, TORCH, TORCH_OUT, isVoid } from '../sim/blocks';
import { GROUND, MARK_SIDE, WX, WY, WZ, cellKey, type PieceId } from '../sim/config';
import type { Box, Game } from '../sim/game';
import type { Hit } from '../sim/world';
import type { Input } from './input';

export type ToolId = 'none' | 'dig' | 'stairs' | 'block' | 'pillar' | 'furnace' | 'torch' | 'lantern' | 'stockpile' | 'remove' | 'cancel';

export interface ToolDef {
  id: ToolId;
  name: string;
  key: string;
  /** What to do with it, in a line. */
  hint: string;
  /** What it costs, if it is something built. */
  piece?: PieceId;
  colour: [number, number, number];
  /** How it is marked: a box into the rock, a box out from it, a run along the floor, one cell, or a patch of floor. */
  how: 'in' | 'out' | 'both' | 'run' | 'cell' | 'floor';
}

const AMBER: [number, number, number] = [1.0, 0.62, 0.12];
const CYAN: [number, number, number] = [0.3, 0.85, 1.0];

export const TOOLS: ToolDef[] = [
  { id: 'dig', name: 'Dig', key: '1', hint: 'Drag across rock, let go, then pull for depth and click.', colour: AMBER, how: 'in' },
  { id: 'stairs', name: 'Stairway', key: '2', hint: 'Drag along a floor the way it should run. R turns it up or down.', piece: 'stairs', colour: [0.75, 0.75, 1.0], how: 'run' },
  { id: 'block', name: 'Stone block', key: '3', hint: 'Drag across a wall or floor, let go, then pull for how far out it is built.', piece: 'block', colour: CYAN, how: 'out' },
  { id: 'pillar', name: 'Pillar', key: '4', hint: 'Click a floor: a pillar is planned up to the roof.', piece: 'pillar', colour: CYAN, how: 'cell' },
  { id: 'furnace', name: 'Furnace', key: '5', hint: 'Click a floor. It smelts ore and coal into iron by itself.', piece: 'furnace', colour: CYAN, how: 'cell' },
  { id: 'torch', name: 'Torch', key: '6', hint: 'Click a wall or a floor. Burns coal; the dwarfs keep it fed.', piece: 'torch', colour: [1.0, 0.8, 0.4], how: 'cell' },
  { id: 'lantern', name: 'Lantern', key: '7', hint: 'Click a wall, a floor or a roof. Brighter, and burns half the coal.', piece: 'lantern', colour: [1.0, 0.8, 0.4], how: 'cell' },
  { id: 'stockpile', name: 'Stockpile', key: '8', hint: 'Drag across a floor. What is dug is carried here.', colour: [0.95, 0.75, 0.2], how: 'floor' },
  { id: 'remove', name: 'Remove', key: '9', hint: 'Drag across what was built or placed, to have it taken away.', colour: [1.0, 0.3, 0.2], how: 'in' },
  { id: 'cancel', name: 'Cancel', key: '0', hint: 'Drag across anything marked or planned, to take the order back.', colour: [0.85, 0.85, 0.9], how: 'both' },
];

const toolOf = (id: ToolId): ToolDef | null => TOOLS.find((t) => t.id === id) ?? null;

const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
const vS = new THREE.Vector3();
const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

export class Marker {
  tool: ToolId = 'none';
  /** A stairway goes up, not down. */
  stairUp = false;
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
  private wheel = 0;
  private mx = 0;
  private my = 0;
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

  /** A gesture is under way: the wheel belongs to it, and in its second half so does the mouse. */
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
    const def = toolOf(this.tool)!;
    if ((def.how === 'floor' || def.how === 'run' || this.tool === 'pillar' || this.tool === 'furnace') && hit.ny !== 1) return;
    this.anchor = hit;
    this.cx = hit.x;
    this.cy = hit.y;
    this.cz = hit.z;
    this.depth = 1;
    this.wheel = 0;
    this.phase = 1;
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
    this.mx = 0;
    this.my = 0;
    this.wheel = 0;
    // Looked down on through a cut, what is marked is a room: three high, to begin with.
    this.depth = (this.tool === 'dig' || this.tool === 'cancel') && this.cut !== null && this.anchor.ny === 1 && this.anchor.y === this.cut - 1 ? 3 : 1;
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
   * How many cells the mouse has been pulled along a level or plumb direction in the world.
   *
   * Up and down in the world are up and down the screen. A level direction seen from the side is followed
   * as it lies on the screen; seen end on it has no length there, and then up the screen is away from the eye.
   */
  private pulled(wx: number, wy: number, wz: number): number {
    const a = this.anchor!;
    const r = this.canvas.getBoundingClientRect();
    vA.set((a.x + this.cx) / 2 + 0.5, (a.y + this.cy) / 2 + 0.5, (a.z + this.cz) / 2 + 0.5);
    // How big a cell is on the screen there, within reason.
    const dist = Math.max(1, vA.distanceTo(this.cam.position));
    const px = clamp(r.height / (2 * Math.tan((this.cam.fov * Math.PI) / 360) * dist), 7, 34);
    if (wy !== 0) return (-this.my / px) * Math.sign(wy);
    vB.copy(vA).sub(this.cam.position).normalize();
    const facing = vB.x * wx + vB.z * wz;
    if (Math.abs(facing) > 0.72) return (-this.my / Math.max(px, 12)) * Math.sign(facing);
    vB.copy(vA).add(vS.set(wx, 0, wz));
    vA.project(this.cam);
    vB.project(this.cam);
    let sx = ((vB.x - vA.x) * r.width) / 2, sy = (-(vB.y - vA.y) * r.height) / 2;
    const len = Math.hypot(sx, sy);
    if (len < 1e-3) return -this.my / px;
    // Never finer than the least a hand can steer.
    const want = Math.max(len, 7);
    sx *= want / len;
    sy *= want / len;
    return (this.mx * sx + this.my * sy) / (want * want);
  }

  private stairRun(): { x: number; y: number; z: number; dir: number; len: number; width: number } {
    const a = this.anchor!;
    const dx = this.cx - a.x, dz = this.cz - a.z;
    let dir: number;
    if (dx === 0 && dz === 0) {
      // No drag: away from the eye.
      this.ray();
      dir = Math.abs(this.dir.x) >= Math.abs(this.dir.z) ? (this.dir.x >= 0 ? 0 : 1) : this.dir.z >= 0 ? 2 : 3;
    } else if (Math.abs(dx) >= Math.abs(dz)) dir = dx >= 0 ? 0 : 1;
    else dir = dz >= 0 ? 2 : 3;
    const along = dir < 2 ? Math.abs(dx) : Math.abs(dz);
    const across = dir < 2 ? dz : dx;
    // To the right of the way it runs is (-dz, dx).
    const rx = -STAIR_DZ[dir], rz = STAIR_DX[dir];
    const side = across * (dir < 2 ? rz : rx);
    const width = clamp(Math.abs(across) + 1, 1, 4);
    const shift = side < 0 ? -(width - 1) : 0;
    return { x: a.x + rx * shift, y: a.y + 1, z: a.z + rz * shift, dir, len: Math.max(1, along), width };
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
    if (this.tool === 'stairs') {
      const s = this.stairRun();
      const steps = clamp(this.phase === 2 ? this.depth : s.len, 1, MARK_SIDE);
      const sx = STAIR_DX[s.dir], sz = STAIR_DZ[s.dir];
      const rx = -sz, rz = sx;
      for (let i = 1; i <= steps; i++) {
        const y = this.stairUp ? s.y + i - 1 : s.y - i;
        const ax = s.x + sx * i, az = s.z + sz * i;
        out.push(order({ x0: ax, y0: y, z0: az, x1: ax + rx * (s.width - 1), y1: y + 3, z1: az + rz * (s.width - 1) }));
      }
      this.label = `Stairway ${this.stairUp ? 'up' : 'down'} · ${steps} step${steps === 1 ? '' : 's'}${s.width > 1 ? ' · ' + s.width + ' wide' : ''} · R to turn it ${this.stairUp ? 'down' : 'up'}`;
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
      case 'stairs': {
        const s = this.stairRun();
        n = g.planStairway(s.x, s.y, s.z, s.dir, clamp(this.phase === 2 ? this.depth : s.len, 1, MARK_SIDE), this.stairUp, s.width);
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
    if (code === 'KeyR' && this.tool === 'stairs') {
      this.stairUp = !this.stairUp;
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
      const ok = !((def.how === 'floor' || def.how === 'run' || this.tool === 'pillar' || this.tool === 'furnace') && hit.ny !== 1);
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
      this.mx += this.input.dx;
      this.my += this.input.dy;
      this.wheel -= this.input.wheel * (this.input.key('ShiftLeft', 'ShiftRight') ? 5 : 1);
      let pull: number;
      if (this.tool === 'stairs') {
        const s = this.stairRun();
        pull = s.len + this.pulled(STAIR_DX[s.dir], 0, STAIR_DZ[s.dir]);
      } else if (def.how === 'out') pull = 1 + this.pulled(a.nx, a.ny, a.nz);
      else pull = 1 - this.pulled(a.nx, a.ny, a.nz);
      // A room looked down on through a cut begins three high.
      const start = (this.tool === 'dig' || this.tool === 'cancel') && this.cut !== null && a.ny === 1 && a.y === this.cut - 1 ? 2 : 0;
      let d = Math.round(pull + start + this.wheel);
      if (def.how === 'both') d = clamp(d, -MARK_SIDE, MARK_SIDE);
      else d = clamp(d, 1, MARK_SIDE);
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
