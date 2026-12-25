// The light the dwarfs carry with them.
//
// A torch on a wall never moves, so its light is worked out once and baked into the rock (see World).
// A lantern at a dwarf's belt moves with every step. Its light is kept in a block of cells round the
// camera, worked out again many times a second by letting it flood out from each dwarf through whatever
// is open - it does not pass through rock - and handed to the graphics card as one small picture in
// three dimensions. Every corner that is drawn looks up how much of it falls there: one look, however
// many dwarfs there are.
import * as THREE from 'three';
import { DARK } from '../sim/blocks';
import { CS, CS_BITS, CS_MASK, CX, CZ, WX, WY, WZ } from '../sim/config';
import { K_SKY } from '../sim/gen';
import type { Game } from '../sim/game';
import type { World } from '../sim/world';
import { LAMP_VOL, U } from './shaders';

const NX = LAMP_VOL.x, NY = LAMP_VOL.y, NZ = LAMP_VOL.z;
const N = NX * NY * NZ;
const SY = NX, SZ = NX * NY;
/** Light is counted in eighths of a cell, so that it moves smoothly with whoever carries it. */
const UNIT = 8;
/** How many cells a dwarf's lantern reaches. A torch on a wall reaches 24, a lantern hung up 30. */
export const CARRIED = 21;
/** The block is moved in steps of this many cells. */
const SNAP = 8;
/** How high over the feet a lantern hangs. */
const HANG = 0.7;
const Q = 1 << 19;
const QM = Q - 1;

export class Lamps {
  readonly tex: THREE.Data3DTexture;
  private readonly lv = new Uint8Array(N);
  /** 1 where light does not pass. */
  private readonly occ = new Uint8Array(N);
  private readonly q = new Int32Array(Q);
  private world: World | null = null;
  private ox = 0;
  private oy = 0;
  private oz = 0;
  private placed = false;
  private live = -1;
  private wait = 0;
  /** How long the last working out took, in milliseconds: for whoever wants to know. */
  cost = 0;
  /** How many cells the light last reached. */
  reached = 0;

  constructor() {
    this.tex = new THREE.Data3DTexture(this.lv, NX, NY, NZ);
    this.tex.format = THREE.RedFormat;
    this.tex.type = THREE.UnsignedByteType;
    this.tex.minFilter = THREE.LinearFilter;
    this.tex.magFilter = THREE.LinearFilter;
    this.tex.wrapS = this.tex.wrapT = this.tex.wrapR = THREE.ClampToEdgeWrapping;
    this.tex.unpackAlignment = 1;
    this.tex.generateMipmaps = false;
    this.tex.needsUpdate = true;
    U.uLampVol.value = this.tex;
  }

  setWorld(world: World): void {
    this.world = world;
    this.placed = false;
    // A cell that is dug, or built in, lets light by or stops it from then on.
    world.onChange((x, y, z, _was, now) => {
      if (world !== this.world || !this.placed) return;
      const lx = x - this.ox, ly = y - this.oy, lz = z - this.oz;
      if (lx < 0 || ly < 0 || lz < 0 || lx >= NX || ly >= NY || lz >= NZ) return;
      this.occ[lx + ly * SY + lz * SZ] = DARK[now];
    });
  }

  /** Read what is rock and what is open, for the whole block. */
  private survey(): void {
    const w = this.world!, occ = this.occ;
    for (let z = 0; z < NZ; z++) {
      const wz = this.oz + z;
      for (let y = 0; y < NY; y++) {
        const wy = this.oy + y;
        let i = y * SY + z * SZ;
        if (wy >= WY) {
          occ.fill(0, i, i + NX);
          continue;
        }
        if (wy < 0 || wz < 0 || wz >= WZ) {
          occ.fill(1, i, i + NX);
          continue;
        }
        const row = ((wy & CS_MASK) << 10) | ((wz & CS_MASK) << 5);
        const crow = ((wy >> CS_BITS) * CZ + (wz >> CS_BITS)) * CX;
        let x = 0;
        while (x < NX) {
          const wx = this.ox + x;
          if (wx < 0 || wx >= WX) {
            occ[i++] = 1;
            x++;
            continue;
          }
          const run = Math.min(NX - x, CS - (wx & CS_MASK), WX - wx);
          const ci = crow + (wx >> CS_BITS);
          const ch = w.chunks[ci];
          if (!ch) occ.fill(w.kind[ci] === K_SKY ? 0 : 1, i, i + run);
          else {
            const b = ch.blocks, base = row | (wx & CS_MASK);
            for (let k = 0; k < run; k++) occ[i + k] = DARK[b[base + k]];
          }
          i += run;
          x += run;
        }
      }
    }
    this.live = w.live;
  }

  private qHead = 0;
  private qTail = 0;

  /** A lantern at a place: it lights the cells round it, less for each part of a cell they are off. */
  private seed(x: number, y: number, z: number, cells: number): void {
    const lv = this.lv, occ = this.occ, q = this.q;
    const fx = x - this.ox - 0.5, fy = y - this.oy - 0.5, fz = z - this.oz - 0.5;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    for (let dz = 0; dz < 2; dz++) {
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const cx = ix + dx, cy = iy + dy, cz = iz + dz;
          if (cx < 1 || cy < 1 || cz < 1 || cx >= NX - 1 || cy >= NY - 1 || cz >= NZ - 1) continue;
          const i = cx + cy * SY + cz * SZ;
          if (occ[i]) continue;
          const d = Math.hypot(fx - cx, fy - cy, fz - cz);
          const v = Math.round((cells - d) * UNIT);
          if (v > lv[i]) {
            lv[i] = v;
            q[this.qTail++ & QM] = i;
          }
        }
      }
    }
  }

  /** Let the light out from where it was put, through whatever is open. */
  private flood(): void {
    const lv = this.lv, occ = this.occ, q = this.q;
    let head = this.qHead, tail = this.qTail, n = 0;
    while (head !== tail) {
      const i = q[head++ & QM];
      const v = lv[i];
      n++;
      const x = i % NX, y = ((i / NX) | 0) % NY, z = (i / SZ) | 0;
      // The outermost cells of the block are left dark, so that the light has no edge to it.
      if (x < 1 || y < 1 || z < 1 || x >= NX - 1 || y >= NY - 1 || z >= NZ - 1) continue;
      const nv = v - UNIT;
      for (let s = 0; s < 6; s++) {
        const j = i + (s === 0 ? 1 : s === 1 ? -1 : s === 2 ? SY : s === 3 ? -SY : s === 4 ? SZ : -SZ);
        if (occ[j]) {
          // The rock takes the light of the air against it: a wall is as bright as the room.
          if (lv[j] < v) lv[j] = v;
        } else if (nv > 0 && lv[j] < nv) {
          lv[j] = nv;
          q[tail++ & QM] = j;
        }
      }
    }
    this.qHead = this.qTail = 0;
    this.reached = n;
  }

  /**
   * Once a frame. `focus` is what the camera out of doors looks at (null when it is the king's eyes);
   * `own`: the king's lantern is drawn by other means, being the camera's own. `alpha` is how far the
   * present moment lies between two steps of the game.
   */
  update(game: Game, cam: THREE.PerspectiveCamera, focus: THREE.Vector3 | null, own: boolean, alpha: number, dt: number): void {
    const w = this.world;
    if (!w) return;
    // The block lies round what is looked at: as the king, somewhat ahead of him.
    let cx: number, cy: number, cz: number;
    if (focus) {
      cx = focus.x;
      cy = focus.y + 6;
      cz = focus.z;
    } else {
      cam.getWorldDirection(DIR);
      cx = cam.position.x + DIR.x * 16;
      cy = cam.position.y + DIR.y * 8 + 2;
      cz = cam.position.z + DIR.z * 16;
    }
    const ox = Math.round((cx - NX / 2) / SNAP) * SNAP, oy = Math.round((cy - NY / 2) / SNAP) * SNAP, oz = Math.round((cz - NZ / 2) / SNAP) * SNAP;
    // Not moved for a step of one: only when what is looked at has gone well off the middle.
    const moved = !this.placed || Math.abs(ox - this.ox) > SNAP || Math.abs(oy - this.oy) > SNAP || Math.abs(oz - this.oz) > SNAP;
    if (moved) {
      this.ox = ox;
      this.oy = oy;
      this.oz = oz;
      this.placed = true;
      this.survey();
      this.wait = 0;
    } else if (w.live !== this.live) {
      // More of the mountain has been worked out: there may be caverns where there was taken to be rock.
      this.survey();
    }
    // Thirty times a second is as often as a walking dwarf's light needs it (each time is a texture sent to
    // the graphics card); when it is dear, it is worked out less often, never less than ten times a second.
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait = this.cost > 2.5 ? 0.1 : this.cost > 1.2 ? 0.05 : 0.03;
    const t0 = performance.now();
    this.lv.fill(0);
    for (const d of game.dwarfs) this.seed(d.ox + (d.rx - d.ox) * alpha, d.oy + (d.ry - d.oy) * alpha + HANG, d.oz + (d.rz - d.oz) * alpha, CARRIED);
    const v = game.visitor;
    if (v) this.seed(v.ox + (v.rx - v.ox) * alpha, v.oy + (v.ry - v.oy) * alpha + HANG, v.oz + (v.rz - v.oz) * alpha, CARRIED);
    if (!own) this.seed(game.king.x, game.king.y + HANG, game.king.z, CARRIED);
    this.flood();
    this.cost += (performance.now() - t0 - this.cost) * 0.2;
    U.uLampOrg.value.set(this.ox, this.oy, this.oz);
    this.tex.needsUpdate = true;
  }

  /** How much carried light there is at a place, in cells of reach left: for tests. */
  at(x: number, y: number, z: number): number {
    const lx = Math.floor(x) - this.ox, ly = Math.floor(y) - this.oy, lz = Math.floor(z) - this.oz;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= NX || ly >= NY || lz >= NZ) return 0;
    return this.lv[lx + ly * SY + lz * SZ] / UNIT;
  }
}

const DIR = new THREE.Vector3();
