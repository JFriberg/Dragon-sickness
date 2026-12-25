// The two ways of looking. Out of doors a camera goes free over the ground before the mountain, low
// down, so that the mountain stands over it. Under the mountain the one who plays is a dwarf like the
// others - the king - and sees with his eyes: he walks, climbs the stairs and ladders the dwarfs have
// made, and is stopped by rock.
import * as THREE from 'three';
import { CLIMB, GATE_SHUT, PASS, SOLID, STAIRS } from '../sim/blocks';
import { GATE_Z, GROUND, WX, WY, WZ } from '../sim/config';
import { DOOR_X, DOOR_Z, type King } from '../sim/game';
import type { World } from '../sim/world';
import type { Input } from '../ui/input';

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

/** How far the camera out of doors may stand off from what it looks at: a tenth of what it once could. */
export const ORBIT_MAX = 19;
/** With the mountain cut open to plan in, it may stand off a little further. */
export const ORBIT_MAX_CUT = 30;
export const ORBIT_MIN = 4;
/** The ground the camera looks at is never higher over the gate than this: it does not go up the mountain. */
const LOW_GROUND = 13;
/** Below this the camera does not sink: it tilts up to look at the heights instead. */
const PITCH_FLOOR = 0.13;

/** Looks at a point on the ground from near by, and circles it. */
export class OrbitRig {
  readonly target = new THREE.Vector3(128, GROUND, 150);
  yaw = 0.42;
  /** How steeply it looks down; below nought it looks up. */
  pitch = 0.42;
  dist = 16;
  /** The camera is being pushed at the gateway: it wants in. */
  pushing = 0;
  private readonly goal = new THREE.Vector3(128, GROUND, 150);
  private goalDist = 16;
  /** How far off the camera can stand without being in a hillside, the mountain or a tree: eased, so that it does not jump. */
  private clear = 16;

  jump(x: number, y: number, z: number, dist = this.goalDist): void {
    this.goal.set(x, y, z);
    this.target.set(x, y, z);
    this.dist = this.goalDist = this.clear = dist;
  }

  /** How far the camera can stand off from what it looks at, the way it now looks, before something is in the way. */
  private room(world: World): number {
    const up = Math.max(this.pitch, PITCH_FLOOR);
    const cp = Math.cos(up);
    const dx = Math.sin(this.yaw) * cp, dy = Math.sin(up), dz = Math.cos(this.yaw) * cp;
    const t = this.target, flora = world.gen.flora;
    const step = 0.5;
    let ok = 0;
    for (let s = step; s <= this.dist + 0.001; s += step) {
      const x = t.x + dx * s, y = t.y + 0.6 + dy * s, z = t.z + dz * s;
      const cx = Math.floor(x), cz = Math.floor(z);
      if (cx < 1 || cz < 1 || cx >= WX - 1 || cz >= WZ - 1) {
        ok = s;
        continue;
      }
      const h = world.gen.heightAt(cx, cz);
      if (y < h + 0.3 || SOLID[world.get(cx, Math.floor(y), cz)]) break;
      // Not in the crown of a tree either: one stands in this column, or in one beside it.
      if (y < h + 8) {
        let tree = false;
        for (let k = 0; k < 9 && !tree; k++) {
          const f = flora[(cz + ((k / 3) | 0) - 1) * WX + cx + (k % 3) - 1];
          tree = f > 0 && f < 16;
        }
        if (tree) break;
      }
      ok = s;
    }
    return Math.max(1.2, ok);
  }

  /** May the camera look at the ground here? Out of doors it keeps to the low ground. */
  private lowGround(world: World, x: number, z: number): boolean {
    if (x < 2 || z < 2 || x > WX - 2 || z > WZ - 2) return false;
    return world.gen.heightAt(Math.floor(x), Math.floor(z)) <= GROUND + LOW_GROUND;
  }

  /** `arrows`: the arrow keys move it (they do not while they are choosing a depth). */
  update(dt: number, input: Input, world: World, cut: number | null, wheelFree: boolean, arrows: boolean): void {
    const sp = (input.key('ShiftLeft', 'ShiftRight') ? 2.2 : 1) * (9 + this.dist * 0.8) * dt;
    let fx = 0, fz = 0;
    if (input.key('KeyW') || (arrows && input.key('ArrowUp'))) fz += 1;
    if (input.key('KeyS') || (arrows && input.key('ArrowDown'))) fz -= 1;
    if (input.key('KeyD') || input.key('ArrowRight')) fx += 1;
    if (input.key('KeyA') || input.key('ArrowLeft')) fx -= 1;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    let mx = (-sy * fz + cy * fx) * sp, mz = (-cy * fz - sy * fx) * sp;
    if (input.key('KeyQ')) this.yaw += dt * 1.5;
    if (input.key('KeyE')) this.yaw -= dt * 1.5;
    if (input.down[2]) {
      this.yaw -= input.dx * 0.0055;
      this.pitch = clamp(this.pitch + input.dy * 0.0045, cut !== null ? 0.3 : -1.05, 1.45);
    }
    if (input.down[1]) {
      const k = this.dist * 0.0016;
      mx += (-cy * input.dx - sy * input.dy) * k;
      mz += (sy * input.dx - cy * input.dy) * k;
    }
    const max = cut !== null ? ORBIT_MAX_CUT : ORBIT_MAX;
    if (wheelFree && input.wheel !== 0) this.goalDist = this.goalDist * Math.pow(1.13, input.wheel);
    this.goalDist = clamp(this.goalDist, ORBIT_MIN, max);
    if (cut !== null) {
      this.pitch = Math.max(this.pitch, 0.3);
      this.goal.x = clamp(this.goal.x + mx, 2, WX - 2);
      this.goal.z = clamp(this.goal.z + mz, 2, WZ - 2);
      this.pushing = 0;
    } else {
      // One way at a time, so that it slides along the mountain's foot.
      const g = this.goal;
      let stopped = false;
      if (mx !== 0) {
        if (this.lowGround(world, g.x + mx, g.z)) g.x += mx;
        else stopped = true;
      }
      if (mz !== 0) {
        if (this.lowGround(world, g.x, g.z + mz)) g.z += mz;
        else stopped = true;
      }
      // Stopped at the gateway while making for it: it is being asked to go in.
      const atGate = Math.abs(g.x - DOOR_X) < 1.7 && g.z < GATE_Z + 1.6 && mz < 0;
      this.pushing = stopped && atGate ? this.pushing + dt : 0;
      if (!this.lowGround(world, g.x, g.z)) {
        // It has been left on the mountain (by a cut that is closed again): back to the ground before the gate.
        g.x = DOOR_X;
        g.z = GATE_Z + 8;
      }
    }
    // The point looked at lies on the ground, or on the level the mountain is cut open at.
    this.goal.y = cut !== null ? cut - 1 : world.gen.heightAt(Math.floor(this.goal.x), Math.floor(this.goal.z));
    const k = Math.min(1, dt * 10);
    this.target.x += (this.goal.x - this.target.x) * k;
    this.target.z += (this.goal.z - this.target.z) * k;
    this.target.y += (this.goal.y - this.target.y) * Math.min(1, dt * 5);
    this.dist += (this.goalDist - this.dist) * k;
    // In quickly when something comes between, out again gently.
    const room = cut !== null ? this.dist : this.room(world);
    this.clear += (room - this.clear) * Math.min(1, dt * (room < this.clear ? 16 : 2.5));
    if (this.clear > this.dist) this.clear = this.dist;
  }

  /** Where the camera stands and which way it looks, into `pos` and `quat`. */
  pose(cut: number | null, pos: THREE.Vector3, quat: THREE.Quaternion): void {
    const up = Math.max(this.pitch, cut !== null ? 0.3 : PITCH_FLOOR);
    const cp = Math.cos(up);
    const dx = Math.sin(this.yaw) * cp, dy = Math.sin(up), dz = Math.cos(this.yaw) * cp;
    const t = this.target;
    const d = cut !== null ? this.dist : Math.min(this.dist, this.clear);
    pos.set(t.x + dx * d, t.y + (cut === null ? 0.6 : 0) + dy * d, t.z + dz * d);
    // The way it looks: at what it circles, and from the lowest it may go, up.
    const lp = this.pitch;
    V.set(-Math.sin(this.yaw) * Math.cos(lp), -Math.sin(lp), -Math.cos(this.yaw) * Math.cos(lp));
    M.lookAt(ZERO, V, UP);
    quat.setFromRotationMatrix(M);
  }

  /** Stand where there is room at once, without easing to it: after a jump. */
  settle(world: World, cut: number | null): void {
    this.clear = cut !== null ? this.dist : this.room(world);
  }

  apply(cam: THREE.PerspectiveCamera, cut: number | null): void {
    this.pose(cut, cam.position, cam.quaternion);
    cam.near = 0.4;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
}

const V = new THREE.Vector3();
const ZERO = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const M = new THREE.Matrix4();
const E = new THREE.Euler();

/** The king's size: half his width, his height, and how high his eyes are. */
const KING_R = 0.27;
const KING_H = 1.3;
export const KING_EYE = 1.16;
const WALK = 4.3;
const RUN = 7.6;
const GRAVITY = 24;

/** How high the tread of a flight of stairs is at a place: it rises a cell over the cell, the way the flight climbs. */
function rampAt(d: number, cx: number, cy: number, cz: number, x: number, z: number): number {
  const t = d === 0 ? x - cx : d === 1 ? cx + 1 - x : d === 2 ? z - cz : cz + 1 - z;
  return cy + clamp(t, 0, 1);
}

/** The king, walked by the one who plays: the mouse turns his head, the keys move his feet. */
export class KingRig {
  yaw = 0;
  pitch = 0;
  /** Where his feet are. */
  readonly pos = new THREE.Vector3(DOOR_X, GROUND, DOOR_Z);
  /** How far his eyes lag behind his feet on a step, so that a ledge is a slope to the eye and not a jolt. */
  private lift = 0;
  private vy = 0;
  private readonly vel = new THREE.Vector2();
  private grounded = true;
  /** He has come to the door from within, making outwards. */
  atDoor = false;
  /** How far he has walked, and how fast he goes (0..1): for his stride, and for whoever draws him. */
  stride = 0;
  pace = 0;

  /** Take up where the king stands. */
  take(k: King, world: World): void {
    this.pos.set(k.x, k.y, k.z);
    this.yaw = k.face;
    this.pitch = 0;
    this.vel.set(0, 0);
    this.vy = 0;
    this.lift = 0;
    this.atDoor = false;
    this.grounded = true;
    if (this.blocked(world, this.pos.x, this.pos.y, this.pos.z)) this.place(world, this.pos.x, this.pos.y, this.pos.z);
  }

  /** Leave the king where he has been walked to. */
  leave(k: King): void {
    k.x = this.pos.x;
    k.y = this.pos.y;
    k.z = this.pos.z;
    k.face = this.yaw;
    k.stride = this.stride;
    k.pace = this.pace;
  }

  /** Is there anything in the way of him, standing with his feet at (x, y, z)? */
  private blocked(world: World, x: number, y: number, z: number): boolean {
    const y0 = Math.floor(y + 0.02), y1 = Math.floor(y + KING_H);
    const x0 = Math.floor(x - KING_R), x1 = Math.floor(x + KING_R), z0 = Math.floor(z - KING_R), z1 = Math.floor(z + KING_R);
    for (let cy = y0; cy <= y1; cy++) {
      if (cy >= WY) continue;
      if (cy < 0) return true;
      for (let cz = z0; cz <= z1; cz++) {
        for (let cx = x0; cx <= x1; cx++) {
          if (cx < 0 || cz < 0 || cx >= WX || cz >= WZ) return true;
          // He keeps under the mountain: out of doors, the one who plays is not a dwarf.
          if (cy >= world.gen.heightAt(cx, cz)) return true;
          const id = world.get(cx, cy, cz);
          if (PASS[id]) {
            // The gate, shut, stops him at its leaves.
            if ((id & 0x7f) === GATE_SHUT && z + KING_R > GATE_Z - 0.12) return true;
            continue;
          }
          // A flight of stairs is in the way only of one who would be under its treads.
          if ((id & 0x7c) === STAIRS && id < 128 && y + 0.4 >= rampAt(id - STAIRS, cx, cy, cz, x, z)) continue;
          return true;
        }
      }
    }
    return false;
  }

  /** The floor under the middle of him, if there is one within a short step up or down; else null. */
  private floorUnder(world: World, x: number, y: number, z: number): number | null {
    const cx = Math.floor(x), cz = Math.floor(z);
    if (cx < 0 || cz < 0 || cx >= WX || cz >= WZ) return null;
    for (let cy = Math.floor(y + 0.5); cy >= Math.floor(y - 0.62) && cy >= 0; cy--) {
      const id = world.get(cx, cy, cz);
      if (PASS[id]) continue;
      const top = (id & 0x7c) === STAIRS && id < 128 ? rampAt(id - STAIRS, cx, cy, cz, x, z) : cy + 1;
      return top >= y - 0.62 && top <= y + 0.56 ? top : null;
    }
    return null;
  }

  /** He stands in a cell with a ladder or scaffolding in it. */
  private onLadder(world: World): boolean {
    const p = this.pos;
    const cx = Math.floor(p.x), cz = Math.floor(p.z);
    return CLIMB[world.get(cx, Math.floor(p.y + 0.3), cz)] === 1 || CLIMB[world.get(cx, Math.floor(p.y + 1.0), cz)] === 1;
  }

  /** Put him in open space at or near a place. */
  place(world: World, x: number, y: number, z: number): void {
    for (let r = 0; r < 14; r++) {
      for (let dy = 0; dy <= r; dy++) {
        for (const sy of dy === 0 ? [0] : [dy, -dy]) {
          for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dz), dy) !== r) continue;
              const px = Math.floor(x) + dx + 0.5, py = Math.floor(y) + sy, pz = Math.floor(z) + dz + 0.5;
              if (py < 1 || this.blocked(world, px, py, pz)) continue;
              if (PASS[world.get(Math.floor(px), py - 1, Math.floor(pz))]) continue;
              this.pos.set(px, py, pz);
              this.vy = 0;
              this.lift = 0;
              return;
            }
          }
        }
      }
    }
    this.pos.set(x, y, z);
  }

  /**
   * `look`: the mouse turns his head. `arrows`: the up and down arrows walk him (they do not while they
   * are choosing a depth).
   */
  update(dt: number, input: Input, world: World, look: boolean, arrows: boolean): void {
    if (look && (input.locked || input.down[2])) {
      this.yaw -= input.dx * 0.0026;
      this.pitch = clamp(this.pitch - input.dy * 0.0026, -1.45, 1.45);
    }
    if (input.key('ArrowLeft')) this.yaw += dt * 2.0;
    if (input.key('ArrowRight')) this.yaw -= dt * 2.0;
    let f = 0, s = 0;
    if (input.key('KeyW') || (arrows && input.key('ArrowUp'))) f += 1;
    if (input.key('KeyS') || (arrows && input.key('ArrowDown'))) f -= 1;
    if (input.key('KeyD')) s += 1;
    if (input.key('KeyA')) s -= 1;
    const len = Math.hypot(f, s);
    if (len > 1) {
      f /= len;
      s /= len;
    }
    const speed = input.key('ShiftLeft', 'ShiftRight') ? RUN : WALK;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const wx = (-sy * f + cy * s) * speed, wz = (-cy * f - sy * s) * speed;
    const k = Math.min(1, dt * (this.grounded ? 14 : 4));
    this.vel.x += (wx - this.vel.x) * k;
    this.vel.y += (wz - this.vel.y) * k;

    const p = this.pos;
    const ladder = this.onLadder(world);
    if (ladder) {
      // On a ladder he goes up when he pushes at it, down when he looks down it; and the keys do as well.
      let climb = 0;
      if (input.key('Space')) climb += 1;
      if (input.key('ControlLeft', 'KeyC')) climb -= 1;
      if (f > 0) climb += this.pitch > -0.6 ? 1 : -1;
      this.vy = clamp(climb, -1, 1) * 3.2;
    } else if (!this.grounded) {
      this.vy = Math.max(-30, this.vy - GRAVITY * dt);
    }

    // In small steps, one way at a time, so that he slides along a wall instead of sticking to it.
    const travel = Math.max(Math.hypot(this.vel.x, this.vel.y), Math.abs(this.vy)) * dt;
    const steps = Math.max(1, Math.ceil(travel / 0.12));
    const h = dt / steps;
    let went = 0;
    for (let i = 0; i < steps; i++) {
      for (let axis = 0; axis < 2; axis++) {
        const nx = axis === 0 ? p.x + this.vel.x * h : p.x, nz = axis === 1 ? p.z + this.vel.y * h : p.z;
        if (nx === p.x && nz === p.z) continue;
        if (!this.blocked(world, nx, p.y, nz)) {
          went += Math.abs(nx - p.x) + Math.abs(nz - p.z);
          p.x = nx;
          p.z = nz;
        } else if ((this.grounded || ladder) && !this.blocked(world, nx, Math.floor(p.y + 0.02) + 1, nz) && !this.blocked(world, p.x, Math.floor(p.y + 0.02) + 1, p.z)) {
          // A ledge of one cell is stepped up onto.
          const top = Math.floor(p.y + 0.02) + 1;
          this.lift += top - p.y;
          went += Math.abs(nx - p.x) + Math.abs(nz - p.z);
          p.set(nx, top, nz);
        } else if (axis === 0) this.vel.x = 0;
        else this.vel.y = 0;
      }
      if (ladder) {
        const ny = p.y + this.vy * h;
        if (!this.blocked(world, p.x, ny, p.z)) p.y = ny;
        this.grounded = true;
        continue;
      }
      // What is underfoot: the floor, or the treads of a stair, followed up and down without leaving them.
      const fl = this.vy <= 0 ? this.floorUnder(world, p.x, p.y, p.z) : null;
      if (fl !== null && (this.grounded || p.y - fl < 0.08) && !this.blocked(world, p.x, fl, p.z)) {
        if (Math.abs(fl - p.y) > 0.2) this.lift += fl - p.y;
        p.y = fl;
        this.vy = 0;
        this.grounded = true;
        continue;
      }
      if (this.grounded) {
        // Nothing under the middle of him: he stands on the edge of something, or begins to fall.
        if (this.blocked(world, p.x, p.y - 0.06, p.z)) continue;
        this.grounded = false;
        this.vy = 0;
      }
      const ny = p.y + this.vy * h;
      if (!this.blocked(world, p.x, ny, p.z)) p.y = ny;
      else {
        if (this.vy < 0) {
          const rest = Math.floor(ny + 0.02) + 1;
          if (rest <= p.y + 0.001 && !this.blocked(world, p.x, rest, p.z)) p.y = rest;
          this.grounded = true;
        }
        this.vy = 0;
      }
    }
    // Rock has come down on him, or something was built where he stood: to the nearest room.
    if (this.blocked(world, p.x, p.y, p.z)) this.place(world, p.x, p.y, p.z);
    p.y = clamp(p.y, 1, WY + 4);
    // His eyes catch up with his feet.
    this.lift = clamp(this.lift, -1.6, 1.6) * Math.exp(-dt * 11);
    const going = went / Math.max(dt, 1e-4);
    this.pace += (Math.min(1, going / WALK) - this.pace) * Math.min(1, dt * 10);
    this.stride += went;
    // At the door, making outwards.
    this.atDoor = p.z > GATE_Z - 0.36 && Math.abs(p.x - DOOR_X) < 1.6 && p.y < GROUND + 1.5 && wz > 0.5;
  }

  /** Where his eyes are and which way they look, into `pos` and `quat`. */
  pose(pos: THREE.Vector3, quat: THREE.Quaternion): void {
    // A little bob as he walks.
    const bob = Math.sin(this.stride * 5.2) * 0.02 * this.pace;
    pos.set(this.pos.x, this.pos.y + KING_EYE - this.lift + bob, this.pos.z);
    quat.setFromEuler(E.set(this.pitch, this.yaw, 0, 'YXZ'));
  }

  apply(cam: THREE.PerspectiveCamera): void {
    this.pose(cam.position, cam.quaternion);
    cam.near = 0.1;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
}

/** Is a place under the mountain: with rock, not sky, over it? */
export function underRock(world: World, x: number, y: number, z: number): boolean {
  const cx = Math.floor(x), cz = Math.floor(z);
  if (cx < 0 || cz < 0 || cx >= WX || cz >= WZ) return false;
  return y < world.gen.heightAt(cx, cz) - 1;
}

