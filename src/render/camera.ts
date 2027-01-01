// The two ways of looking. Out of doors a camera goes free over the ground before the mountain, low
// down, so that the mountain stands over it. Under the mountain the one who plays is a dwarf like the
// others - the king - and sees with his eyes: he walks, climbs the stairs and ladders the dwarfs have
// made, and is stopped by rock.
import * as THREE from 'three';
import { CLIMB, GATE_SHUT, HOIST, PASS, SOLID, isStairs, stairDir } from '../sim/blocks';
import { CAGE, GATE_Z, GROUND, WX, WY, WZ } from '../sim/config';
import { DOOR_X, DOOR_Z, type Body, type King } from '../sim/game';
import type { World } from '../sim/world';
import type { Input } from '../ui/input';

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

/** How far the camera out of doors may stand off from what it looks at: a fifth of what it once could. */
export const ORBIT_MAX = 38;
/** With the mountain cut open to plan in, it may stand off further. */
export const ORBIT_MAX_CUT = 60;
export const ORBIT_MIN = 4;
/** The camera looks at the plain and its hills, and at no more of the mountain than its foot, this high over the gate. */
const FOOT = 5;
/** What it looks at keeps this far from ground it may not go on, so that the camera is never inside a wall beside it. */
const BERTH = 0.6;
/** Below this the camera does not sink: it tilts up to look at the heights instead. */
const PITCH_FLOOR = 0.13;
/** The camera keeps this far over the ground under it. */
const HEAD_ROOM = 1.6;

/** How far round a place the ground is smoothed, for what is looked at; and how far round the highest ground is sought, for the camera. */
const EVEN_R = 6;
const HIGH_R = 4;
/** How far ahead of itself the camera looks for ground to keep over, in seconds of its going; and in how many steps. */
const AHEAD = 0.4;
const AHEAD_STEPS = 6;

/** The sum of a field over a square about each cell, `r` cells each way. */
function blur(src: Float32Array, r: number): Float32Array {
  const mid = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let z = 0; z < WZ; z++) {
    const row = z * WX;
    let sum = 0;
    for (let x = 0; x <= r && x < WX; x++) sum += src[row + x];
    for (let x = 0; x < WX; x++) {
      mid[row + x] = sum;
      if (x + r + 1 < WX) sum += src[row + x + r + 1];
      if (x - r >= 0) sum -= src[row + x - r];
    }
  }
  for (let x = 0; x < WX; x++) {
    let sum = 0;
    for (let z = 0; z <= r && z < WZ; z++) sum += mid[z * WX + x];
    for (let z = 0; z < WZ; z++) {
      out[z * WX + x] = sum;
      if (z + r + 1 < WZ) sum += mid[(z + r + 1) * WX + x];
      if (z - r >= 0) sum -= mid[(z - r) * WX + x];
    }
  }
  return out;
}

/** A field over the ground, read between the middles of its cells, so that it has no steps in it. */
function between(f: Float32Array, x: number, z: number): number {
  const fx = clamp(x - 0.5, 0, WX - 1.001), fz = clamp(z - 0.5, 0, WZ - 1.001);
  const x0 = Math.floor(fx), z0 = Math.floor(fz);
  const tx = fx - x0, tz = fz - z0;
  const i = z0 * WX + x0;
  const a = f[i], b = f[i + 1], c = f[i + WX], d = f[i + WX + 1];
  return (a + (b - a) * tx) * (1 - tz) + (c + (d - c) * tx) * tz;
}

/**
 * Looks at a point on the ground from near by, and circles, pans and zooms about it - the camera of
 * Tidehold, with two things of its own: below a certain height it does not sink but tilts up, to look at
 * the mountain; and the mountain itself, which it cannot be over, brings it nearer.
 *
 * What it is asked for (`goal…`) and where it is are kept apart, and the one follows the other easily.
 * The ground does two things to it and no more. What it looks at lies on the ground - on the ground with
 * its bumps smoothed out of it, so that going over rough ground does not shake it. And the camera never
 * dips into a hillside: it is held up over the ground it stands above.
 */
export class OrbitRig {
  /** The ways in, by the middle of each and the level of its floor: the one everybody comes by first. */
  doors: { x: number; y: number }[] = [{ x: DOOR_X, y: GROUND }];
  readonly target = new THREE.Vector3(128, GROUND, 150);
  yaw = 0.42;
  /** How steeply it looks down; below nought it looks up. */
  pitch = 0.42;
  dist = 16;
  /** The camera is being pushed at the gateway: it wants in. */
  pushing = 0;
  private readonly goal = new THREE.Vector3(128, GROUND, 150);
  private goalYaw = 0.42;
  private goalPitch = 0.42;
  private goalDist = 16;
  /** How far off the camera can stand without being in the mountain: eased, so that it does not jump. */
  private clear = 16;
  private wantClear = 16;
  /** How far it is held up over a hillside it would otherwise be in: eased. */
  private raise = 0;
  /** Where the camera itself stood over the ground last, and the way it is going over it, in cells a second. */
  private bodyX = 0;
  private bodyZ = 0;
  private bodyKnown = false;
  private goX = 0;
  private goZ = 0;
  /** How far it must be held up where it stands now, leaving aside what lies ahead. */
  private must = 0;
  /** The land the two fields below were worked out for. */
  private land: unknown = null;
  /** The ground with its bumps smoothed out: what is looked at lies on this. */
  private even = new Float32Array(0);
  /** The highest ground round each place: the camera keeps over this. */
  private high = new Float32Array(0);
  /** How much of the ground round each place is the mountain proper: over a half, and the camera does not go there. */
  private rock = new Float32Array(0);
  /** How high the land stands round each place, the mountain with it. */
  private crest = new Float32Array(0);

  jump(x: number, y: number, z: number, dist = this.goalDist): void {
    this.goal.set(x, y, z);
    this.target.set(x, y, z);
    this.dist = this.goalDist = this.clear = this.wantClear = dist;
    this.raise = 0;
    this.bodyKnown = false;
  }

  /** Look this way, at once. */
  face(yaw: number, pitch: number): void {
    this.yaw = this.goalYaw = yaw;
    this.pitch = this.goalPitch = pitch;
  }

  /**
   * Work out the two fields the camera goes by, once for each land. Only the plain, its hills and the
   * mountain's foot are in them: the mountain proper is not ground the camera can be over.
   *
   * Both are smooth, and that is what keeps the camera steady over rough ground. What is looked at lies
   * on the ground with every bump and most of every hill smoothed out of it. What the camera keeps over
   * is the highest ground round each place, with its edges smoothed to ramps: it begins to rise well
   * before a hill is under it, and is never lower than the ground itself.
   */
  private survey(world: World): void {
    const gen = world.gen;
    if (this.land === gen) return;
    this.land = gen;
    const h = gen.height, m = gen.mount;
    const n = WX * WZ;
    // The mountain proper: where it stands higher than its foot - with the ragged edge of that smoothed
    // out, so that there is one clean line the camera does not cross, and no pockets along it.
    const bin = new Float32Array(n), one = new Float32Array(n).fill(1);
    for (let i = 0; i < n; i++) if (m[i] && h[i] > GROUND + FOOT) bin[i] = 1;
    const part = blur(bin, 2), of = blur(one, 2);
    this.rock = new Float32Array(n);
    for (let i = 0; i < n; i++) this.rock[i] = part[i] / of[i];
    // And how high it stands, round each place: the camera does not pass through it below that.
    const peak = new Float32Array(n);
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        let best = 0;
        for (let zz = Math.max(0, z - 1); zz <= Math.min(WZ - 1, z + 1); zz++) for (let xx = Math.max(0, x - 1); xx <= Math.min(WX - 1, x + 1); xx++) best = Math.max(best, h[zz * WX + xx] - GROUND);
        peak[z * WX + x] = best;
      }
    }
    const ps = blur(peak, 1), pc = blur(one, 1);
    this.crest = new Float32Array(n);
    for (let i = 0; i < n; i++) this.crest[i] = GROUND + ps[i] / pc[i];
    const low = new Float32Array(n), has = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (this.rock[i] >= 0.5) continue;
      low[i] = Math.min(h[i] - GROUND, FOOT + 3);
      has[i] = 1;
    }
    // The ground, smoothed twice over.
    const sum = blur(blur(low, EVEN_R), EVEN_R), cnt = blur(blur(has, EVEN_R), EVEN_R);
    this.even = new Float32Array(n);
    for (let i = 0; i < n; i++) this.even[i] = GROUND + (cnt[i] > 0 ? sum[i] / cnt[i] : FOOT);
    // The highest ground within a few cells, and then its edges eased.
    const top = new Float32Array(n), any = new Float32Array(n);
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        let best = -1;
        for (let zz = Math.max(0, z - HIGH_R); zz <= Math.min(WZ - 1, z + HIGH_R); zz++) {
          for (let xx = Math.max(0, x - HIGH_R); xx <= Math.min(WX - 1, x + HIGH_R); xx++) {
            const i = zz * WX + xx;
            if (has[i] && low[i] > best) best = low[i];
          }
        }
        if (best < 0) continue;
        top[z * WX + x] = best;
        any[z * WX + x] = 1;
      }
    }
    const ts = blur(top, HIGH_R - 1), tc = blur(any, HIGH_R - 1);
    this.high = new Float32Array(n);
    for (let i = 0; i < n; i++) this.high[i] = GROUND + (tc[i] > 0 ? ts[i] / tc[i] : 0);
  }

  /**
   * How far off the camera can stand, the way it now looks, without being in the mountain. Nothing else
   * brings it nearer: hills are looked over or stood on, and trees in the way are seen through.
   */
  private room(): number {
    const elev = Math.max(this.pitch, PITCH_FLOOR);
    const ce = Math.cos(elev), se = Math.sin(elev);
    const sx = Math.sin(this.yaw) * ce, sz = Math.cos(this.yaw) * ce;
    const t = this.target;
    // In small steps, against land that has no steps in it: what is found changes little by little as the
    // camera moves, and does not flicker along a ragged edge.
    for (let s = 0.5; s <= this.dist + 1.2; s += 0.25) {
      const x = t.x + sx * s, z = t.z + sz * s;
      if (x < 1 || z < 1 || x >= WX - 1 || z >= WZ - 1) continue;
      if (between(this.rock, x, z) > 0.5 && t.y + 0.6 + se * s < between(this.crest, x, z) + 1.2) return Math.max(1.2, s - 1.2);
    }
    return this.dist;
  }

  /**
   * How far the camera must be held up, where it would stand, to be clear of the ground under it - and of
   * the ground it will be over in a moment, the way it is going, so that it has begun to rise before a
   * hill is under it. `still`: it has just been put here, and is going nowhere.
   */
  private under(d: number, dt: number, still = false): number {
    const elev = Math.max(this.pitch, PITCH_FLOOR);
    const ce = Math.cos(elev);
    const t = this.target;
    const x = t.x + Math.sin(this.yaw) * ce * d, z = t.z + Math.cos(this.yaw) * ce * d;
    const y = t.y + 0.6 + Math.sin(elev) * d;
    let vx = 0, vz = 0;
    if (!still && dt > 0 && this.bodyKnown) {
      vx = (x - this.bodyX) / dt;
      vz = (z - this.bodyZ) / dt;
      const v = Math.hypot(vx, vz);
      if (v > 70) {
        vx *= 70 / v;
        vz *= 70 / v;
      }
      // The way it is going, eased: a single frame's start does not send it up.
      this.goX += (vx - this.goX) * Math.min(1, dt * 8);
      this.goZ += (vz - this.goZ) * Math.min(1, dt * 8);
    } else {
      this.goX = 0;
      this.goZ = 0;
    }
    this.bodyX = x;
    this.bodyZ = z;
    this.bodyKnown = true;
    let top = between(this.high, x, z);
    // What it must have here and now, whatever is coming.
    this.must = Math.max(0, top + HEAD_ROOM - y);
    for (let k = 1; k <= AHEAD_STEPS; k++) {
      const f = (AHEAD * k) / AHEAD_STEPS;
      top = Math.max(top, between(this.high, x + this.goX * f, z + this.goZ * f));
    }
    return Math.max(0, top + HEAD_ROOM - y);
  }

  /** May the camera look at the ground here? All of the plain and its hills, and the foot of the mountain. */
  private open(world: World, x: number, z: number): boolean {
    if (x < 2 || z < 2 || x > WX - 2 || z > WZ - 2) return false;
    this.survey(world);
    return between(this.rock, x, z) < 0.5;
  }

  /** The same, with room to spare on every side. */
  private lowGround(world: World, x: number, z: number): boolean {
    return this.open(world, x + BERTH, z) && this.open(world, x - BERTH, z) && this.open(world, x, z + BERTH) && this.open(world, x, z - BERTH);
  }

  /**
   * The ground the camera may look at that lies nearest to a place: the place itself if it is such
   * ground, else the nearest of the plain, its hills and the mountain's foot. Null if there is none.
   */
  nearest(world: World, x: number, z: number): { x: number; z: number } | null {
    if (this.lowGround(world, x, z)) return { x, z };
    let best: { x: number; z: number } | null = null, bestD = Infinity;
    const cx = Math.floor(x) + 0.5, cz = Math.floor(z) + 0.5;
    for (let r = 1; r <= 160; r++) {
      // Nothing on a ring further out can be nearer than what a ring further in has given.
      if (best && r - 1 > Math.sqrt(bestD)) break;
      for (let k = -r; k <= r; k++) {
        for (const [dx, dz] of [[k, -r], [k, r], [-r, k], [r, k]]) {
          const px = cx + dx, pz = cz + dz;
          if (!this.lowGround(world, px, pz)) continue;
          const d = (px - x) * (px - x) + (pz - z) * (pz - z);
          if (d < bestD) {
            bestD = d;
            best = { x: px, z: pz };
          }
        }
      }
    }
    return best;
  }

  /**
   * `arrows`: the arrow keys move it (they do not while they are choosing a depth). `toward`: the place on
   * the ground under the cursor, if there is one: zooming in goes towards it.
   */
  update(dt: number, input: Input, world: World, cut: number | null, wheelFree: boolean, arrows: boolean, toward: { x: number; z: number } | null = null): void {
    this.survey(world);
    const sp = (input.key('ShiftLeft', 'ShiftRight') ? 2.2 : 1) * (10 + this.goalDist * 0.62) * dt;
    let fx = 0, fz = 0;
    if (input.key('KeyW') || (arrows && input.key('ArrowUp'))) fz += 1;
    if (input.key('KeyS') || (arrows && input.key('ArrowDown'))) fz -= 1;
    if (input.key('KeyD') || input.key('ArrowRight')) fx += 1;
    if (input.key('KeyA') || input.key('ArrowLeft')) fx -= 1;
    const sy = Math.sin(this.goalYaw), cy = Math.cos(this.goalYaw);
    // Forward is from the camera towards what it looks at, along the ground.
    let mx = (-sy * fz + cy * fx) * sp, mz = (-cy * fz - sy * fx) * sp;
    // Q carries the camera round to the left of what it looks at, E to the right.
    if (input.key('KeyQ')) this.goalYaw -= dt * 1.5;
    if (input.key('KeyE')) this.goalYaw += dt * 1.5;
    const lowest = cut !== null ? 0.3 : -1.05;
    if (input.down[2]) {
      this.goalYaw -= input.dx * 0.0052 * input.sens;
      this.goalPitch += input.dy * 0.0042 * input.sens;
    }
    this.goalPitch = clamp(this.goalPitch, lowest, 1.45);
    if (input.down[1]) {
      // The middle button drags the ground under the cursor.
      const k = (this.dist * 0.0016) / Math.max(0.35, Math.sin(Math.max(this.pitch, PITCH_FLOOR)));
      mx += (-cy * input.dx - sy * input.dy) * k;
      mz += (sy * input.dx - cy * input.dy) * k;
    }
    const max = cut !== null ? ORBIT_MAX_CUT : ORBIT_MAX;
    if (wheelFree && input.wheel !== 0) {
      const before = this.goalDist;
      this.goalDist = clamp(this.goalDist * Math.exp(input.wheel * 0.17), ORBIT_MIN, max);
      if (toward && this.goalDist < before) {
        // Zooming in goes towards what the cursor is on.
        const k = (1 - this.goalDist / before) * 0.6;
        mx += (toward.x - this.goal.x) * k;
        mz += (toward.z - this.goal.z) * k;
      }
    }
    this.goalDist = clamp(this.goalDist, ORBIT_MIN, max);
    if (cut !== null) {
      this.goal.x = clamp(this.goal.x + mx, 2, WX - 2);
      this.goal.z = clamp(this.goal.z + mz, 2, WZ - 2);
      this.pushing = 0;
    } else {
      // One way at a time, so that it slides along the mountain's foot.
      const g = this.goal;
      let stopped = false;
      // What it cannot go the whole of, it goes a part of: it comes right up to what stops it.
      for (let part = 1; part > 0.2 && mx !== 0; part /= 2) {
        if (this.lowGround(world, g.x + mx * part, g.z)) {
          g.x += mx * part;
          break;
        }
        stopped = true;
      }
      for (let part = 1; part > 0.2 && mz !== 0; part /= 2) {
        if (this.lowGround(world, g.x, g.z + mz * part)) {
          g.z += mz * part;
          break;
        }
        stopped = true;
      }
      // Stopped at the gateway while making for it: it is being asked to go in.
      const atGate = this.doors.some((d) => Math.abs(g.x - d.x) < 1.7) && g.z < GATE_Z + 1.6 && mz < 0;
      this.pushing = stopped && atGate ? this.pushing + dt : 0;
      if (!this.lowGround(world, g.x, g.z)) {
        // It has been left on the mountain (by a cut that is closed again): back to the ground before the gate.
        g.x = this.doors[0].x;
        g.z = GATE_Z + 8;
      }
    }
    // The point looked at lies on the ground, or on the level the mountain is cut open at.
    this.goal.y = cut !== null ? cut - 1 : between(this.even, this.goal.x, this.goal.z);

    // Where it is follows what it is asked for: quickly, and without a jolt.
    const a = 1 - Math.exp(-dt * 11);
    this.target.x += (this.goal.x - this.target.x) * a;
    this.target.z += (this.goal.z - this.target.z) * a;
    this.target.y += (this.goal.y - this.target.y) * (1 - Math.exp(-dt * 3));
    this.yaw += (this.goalYaw - this.yaw) * a;
    this.pitch += (this.goalPitch - this.pitch) * a;
    this.dist += (this.goalDist - this.dist) * (1 - Math.exp(-dt * 9));

    if (cut !== null) {
      this.wantClear = this.dist;
      this.raise = 0;
    } else this.wantClear = this.room();
    // In quickly when the mountain comes between, out again gently.
    this.clear += (this.wantClear - this.clear) * (1 - Math.exp(-dt * (this.wantClear < this.clear ? 12 : 3)));
    if (this.clear > this.dist) this.clear = this.dist;
    if (cut === null) {
      // Never into a hillside. What it keeps over rises ahead of the ground, so it has time to follow
      // without a jolt: up readily, and down again in its own time.
      const need = this.under(Math.min(this.dist, this.clear), dt);
      this.raise += (need - this.raise) * (1 - Math.exp(-dt * (need > this.raise ? 7 : 2.5)));
      if (this.raise < this.must - 1) this.raise = this.must - 1;
    }
  }

  /** Where the camera stands and which way it looks, into `pos` and `quat`. */
  pose(cut: number | null, pos: THREE.Vector3, quat: THREE.Quaternion): void {
    const t = this.target;
    if (cut !== null) {
      const up = Math.max(this.pitch, 0.3);
      const cp = Math.cos(up);
      pos.set(t.x + Math.sin(this.yaw) * cp * this.dist, t.y + Math.sin(up) * this.dist, t.z + Math.cos(this.yaw) * cp * this.dist);
      V.set(-Math.sin(this.yaw) * cp, -Math.sin(up), -Math.cos(this.yaw) * cp);
    } else {
      const up = Math.max(this.pitch, PITCH_FLOOR);
      const cp = Math.cos(up);
      const d = Math.min(this.dist, this.clear);
      const flat = cp * d, tall = Math.sin(up) * d + this.raise;
      pos.set(t.x + Math.sin(this.yaw) * flat, t.y + 0.6 + tall, t.z + Math.cos(this.yaw) * flat);
      // It looks at what it circles, from wherever it has been put; and from the lowest it may go, up.
      const lp = Math.atan2(tall, flat) - Math.max(0, PITCH_FLOOR - this.pitch);
      V.set(-Math.sin(this.yaw) * Math.cos(lp), -Math.sin(lp), -Math.cos(this.yaw) * Math.cos(lp));
    }
    M.lookAt(ZERO, V, UP);
    quat.setFromRotationMatrix(M);
  }

  /** Stand where there is room at once, without easing to it: after a jump. */
  settle(world: World, cut: number | null): void {
    this.survey(world);
    this.goalYaw = this.yaw;
    this.goalPitch = this.pitch;
    if (cut !== null) {
      this.clear = this.wantClear = this.dist;
      this.raise = 0;
      return;
    }
    this.target.y = this.goal.y = between(this.even, this.goal.x, this.goal.z);
    this.clear = this.wantClear = this.room();
    this.raise = this.under(Math.min(this.dist, this.clear), 0, true);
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
export const KING_EYE = 1.28;
const WALK = 4.3;
const RUN = 7.6;
/** In armour he goes at this much of a walk, and does not run. */
const HEAVY = 0.8;
/** With his shield up, behind it: cells a second. */
const WALL_PACE = 1.1;
const GRAVITY = 24;

/** How high the tread of a flight of stairs is at a place: it rises a cell over the cell, the way the flight climbs. */
function rampAt(d: number, cx: number, cy: number, cz: number, x: number, z: number): number {
  const t = d === 0 ? x - cx : d === 1 ? cx + 1 - x : d === 2 ? z - cz : cz + 1 - z;
  return cy + clamp(t, 0, 1);
}

/**
 * The deck of a lift, as the king's feet know it: the corner of its shaft, how high its deck is at this
 * moment, and whether it is his to stand on - it stands, or it is going and takes him with it.
 */
export interface Deck {
  x: number;
  z: number;
  y: number;
  carry: boolean;
}

/** The king, walked by the one who plays: the mouse turns his head, the keys move his feet. */
export class KingRig {
  /** The ways in, by the middle of each and the level of its floor. */
  doors: { x: number; y: number }[] = [{ x: DOOR_X, y: GROUND }];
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
  /**
   * He has come to where a way that was dug runs out under the open sky - somewhere other than the gate -
   * and is making to go on out of it. There he stays: out of doors, the one who plays is not a dwarf.
   */
  atMouth = false;
  /** What stopped him last was the open sky, and not rock. */
  private sky = false;
  /** How far he has walked, and how fast he goes (0..1): for his stride, and for whoever draws him. */
  stride = 0;
  pace = 0;
  /**
   * Who is about him, to be walked into; the cells taken up by what does not give at all - a trader's
   * table, a barrow; and whom he has walked into this frame: for each, its number and the way he pushed.
   */
  crowd: Body[] = [];
  solid: Set<number> | null = null;
  /** The lifts there are: set, each frame, by whoever drives him. */
  readonly decks: Deck[] = [];
  /** On the deck of one, he wants it up (1) or down (-1): Space, and Ctrl. */
  ride = 0;
  /** He goes armed: in plate, he walks and does not run. */
  heavy = false;
  /** His shield is up: he goes as a wall goes, a step at a time. */
  walled = false;
  readonly bumps: number[] = [];

  /** Take up where the king stands. */
  take(k: King, world: World): void {
    this.pos.set(k.x, k.y, k.z);
    this.yaw = k.face;
    this.pitch = 0;
    this.vel.set(0, 0);
    this.vy = 0;
    this.lift = 0;
    this.atDoor = false;
    this.atMouth = false;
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

  /** The deck of a lift at a place, if it is within a short step up or down of where his feet are - and is his to stand on. */
  private deckAt(x: number, y: number, z: number): Deck | null {
    for (const d of this.decks) if (d.carry && x >= d.x && x < d.x + 2 && z >= d.z && z < d.z + 2 && Math.abs(d.y - y) < CAGE.reach) return d;
    return null;
  }

  /** Is there anything in the way of him, standing with his feet at (x, y, z)? */
  private blocked(world: World, x: number, y: number, z: number): boolean {
    const y0 = Math.floor(y + 0.02), y1 = Math.floor(y + KING_H);
    const x0 = Math.floor(x - KING_R), x1 = Math.floor(x + KING_R), z0 = Math.floor(z - KING_R), z1 = Math.floor(z + KING_R);
    const solid = this.solid && this.solid.size > 0 ? this.solid : null;
    for (let cy = y0; cy <= y1; cy++) {
      if (cy >= WY) continue;
      if (cy < 0) return true;
      for (let cz = z0; cz <= z1; cz++) {
        for (let cx = x0; cx <= x1; cx++) {
          if (cx < 0 || cz < 0 || cx >= WX || cz >= WZ) return true;
          // A table, or a barrow: not walked through, and not climbed on.
          if (solid && (solid.has(cx + (cz << 8) + cy * 65536) || solid.has(cx + (cz << 8) + (cy - 1) * 65536))) return true;
          const id = world.get(cx, cy, cz);
          // He keeps under the mountain: out of doors, the one who plays is not a dwarf.
          if (cy >= world.gen.heightAt(cx, cz)) {
            if (PASS[id]) this.sky = true;
            return true;
          }
          if (PASS[id]) {
            if ((id & 0x7f) === HOIST) {
              // The shaft of a lift: he steps into it only onto the deck of its cage - or at its foot, where there is a floor.
              if (cy === y0 && PASS[world.get(cx, cy - 1, cz)] && !this.deckAt(cx + 0.5, y, cz + 0.5)) return true;
              continue;
            }
            if ((id & 0x7f) !== GATE_SHUT) continue;
            // The gate, shut, stops him at its leaves.
            if (cz === GATE_Z - 1 && this.doors.some((d) => cy >= d.y && cy <= d.y + 6 && Math.abs(cx + 0.5 - d.x) <= 4)) {
              if (z + KING_R > GATE_Z - 0.12) return true;
              continue;
            }
            // A door within, shut, stops him at its leaf: which stands across the way, in the middle of its cell.
            const sideA = world.get(cx - 1, cy, cz), sideB = world.get(cx + 1, cy, cz);
            const across = (!PASS[sideA] || (sideA & 0x7f) === GATE_SHUT) && (!PASS[sideB] || (sideB & 0x7f) === GATE_SHUT);
            if (Math.abs((across ? z - cz : x - cx) - 0.5) < KING_R + 0.07) return true;
            continue;
          }
          // A flight of stairs is in the way only of one who would be under its treads.
          if (isStairs(id) && y + 0.4 >= rampAt(stairDir(id), cx, cy, cz, x, z)) continue;
          return true;
        }
      }
    }
    return false;
  }

  /**
   * He has walked into somebody. A dwarf, or one of the valley folk, stops him: he does not go through
   * them, and they are told that he pushed - which way - if he was making for them. One who robs stops
   * for nobody: it is the king who is pushed, out to arm's length of it and round to its side.
   */
  private jostle(world: World, wx: number, wz: number): void {
    const p = this.pos;
    for (const b of this.crowd) {
      // (One who has flattened itself against the wall for him is slipped past.)
      if (b.kind === 1) continue;
      if (b.y - p.y > 1.3 || p.y - b.y > (b.r > 0.33 ? 2.4 : 1.3)) continue;
      const dx = p.x - b.x, dz = p.z - b.z;
      const d = Math.hypot(dx, dz), r = KING_R + b.r;
      if (d >= r) continue;
      let ux = Math.sin(this.yaw), uz = Math.cos(this.yaw);
      if (d > 0.01) {
        ux = dx / d;
        uz = dz / d;
      }
      // Out to where they no more than touch, if the rock gives him room; else as far that way as it does.
      const tx = b.x + ux * r, tz = b.z + uz * r;
      if (!this.blocked(world, tx, p.y, tz)) {
        p.x = tx;
        p.z = tz;
      } else if (!this.blocked(world, tx, p.y, p.z)) p.x = tx;
      else if (!this.blocked(world, p.x, p.y, tz)) p.z = tz;
      else if (b.kind === 2) {
        // Shoved by one who robs, and a wall at his back: round to whichever side of it there is room on.
        for (const s of [1, -1]) {
          const sx = b.x - uz * r * s, sz = b.z + ux * r * s;
          if (this.blocked(world, sx, p.y, sz)) continue;
          p.x = sx;
          p.z = sz;
          break;
        }
      }
      // What he was going at it with is lost.
      const into = -(this.vel.x * ux + this.vel.y * uz);
      if (into > 0) {
        this.vel.x += ux * into;
        this.vel.y += uz * into;
      }
      if (b.kind === 0 && -(wx * ux + wz * uz) > 0.4) this.bumps.push(b.id, -ux, -uz);
    }
  }

  /** The floor under the middle of him, if there is one within a short step up or down; else null. */
  private floorUnder(world: World, x: number, y: number, z: number): number | null {
    const cx = Math.floor(x), cz = Math.floor(z);
    if (cx < 0 || cz < 0 || cx >= WX || cz >= WZ) return null;
    // The deck of a lift is a floor - one that goes up and down under him.
    const deck = this.deckAt(x, y, z);
    if (deck) return deck.y;
    for (let cy = Math.floor(y + 0.5); cy >= Math.floor(y - 0.62) && cy >= 0; cy--) {
      const id = world.get(cx, cy, cz);
      if (PASS[id]) continue;
      const top = isStairs(id) ? rampAt(stairDir(id), cx, cy, cz, x, z) : cy + 1;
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
      this.yaw -= input.dx * 0.0026 * input.sens;
      this.pitch = clamp(this.pitch - input.dy * 0.0026 * input.sens, -1.45, 1.45);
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
    // In plate, with a shield on his arm, he does not run.
    const speed = this.walled ? WALL_PACE : this.heavy ? WALK * HEAVY : input.key('ShiftLeft', 'ShiftRight') ? RUN : WALK;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const wx = (-sy * f + cy * s) * speed, wz = (-cy * f - sy * s) * speed;
    const k = Math.min(1, dt * (this.grounded ? 14 : 4));
    this.vel.x += (wx - this.vel.x) * k;
    this.vel.y += (wz - this.vel.y) * k;

    const p = this.pos;
    const ladder = this.onLadder(world);
    // On the deck of a lift the same keys take it up and down.
    this.ride = !ladder && this.grounded && this.deckAt(p.x, p.y, p.z) ? (input.key('Space') ? 1 : 0) - (input.key('ControlLeft', 'KeyC') ? 1 : 0) : 0;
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

    this.bumps.length = 0;
    // In small steps, one way at a time, so that he slides along a wall instead of sticking to it.
    const travel = Math.max(Math.hypot(this.vel.x, this.vel.y), Math.abs(this.vy)) * dt;
    const steps = Math.max(1, Math.ceil(travel / 0.12));
    const h = dt / steps;
    let went = 0;
    // Stopped by the open sky, while making for it.
    let out = false;
    for (let i = 0; i < steps; i++) {
      for (let axis = 0; axis < 2; axis++) {
        const nx = axis === 0 ? p.x + this.vel.x * h : p.x, nz = axis === 1 ? p.z + this.vel.y * h : p.z;
        if (nx === p.x && nz === p.z) continue;
        this.sky = false;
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
        } else {
          // (The sky, on the level or a step up: either way it is the way out that he is at.)
          if (this.sky && (axis === 0 ? Math.abs(wx) : Math.abs(wz)) > 0.5) out = true;
          if (axis === 0) this.vel.x = 0;
          else this.vel.y = 0;
        }
      }
      if (this.crowd.length > 0) this.jostle(world, wx, wz);
      if (ladder) {
        const ny = p.y + this.vy * h;
        this.sky = false;
        if (!this.blocked(world, p.x, ny, p.z)) p.y = ny;
        else if (this.sky && this.vy > 0) out = true;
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
    this.atDoor = p.z > GATE_Z - 0.36 && wz > 0.5 && this.doors.some((d) => Math.abs(p.x - d.x) < 1.6 && Math.abs(p.y - d.y) < 1.5);
    // Or at the mouth of some other way out.
    this.atMouth = out && !this.atDoor;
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

