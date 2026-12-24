// The two ways of looking: from above, as over a table, and from inside, flying free through whatever
// has been dug.
import * as THREE from 'three';
import { PASS } from '../sim/blocks';
import { GROUND, WX, WY, WZ } from '../sim/config';
import type { World } from '../sim/world';
import type { Input } from '../ui/input';

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

/** Looks down at a point on the ground and circles it. */
export class OrbitRig {
  readonly target = new THREE.Vector3(128, GROUND, 150);
  yaw = 0.42;
  pitch = 0.62;
  dist = 40;
  private readonly goal = new THREE.Vector3(128, GROUND, 150);
  private goalDist = 40;

  jump(x: number, y: number, z: number, dist = this.goalDist): void {
    this.goal.set(x, y, z);
    this.target.set(x, y, z);
    this.dist = this.goalDist = dist;
  }

  update(dt: number, input: Input, world: World, cut: number | null, wheelFree: boolean): void {
    const sp = (input.key('ShiftLeft', 'ShiftRight') ? 2.2 : 1) * (10 + this.dist * 0.75) * dt;
    let fx = 0, fz = 0;
    if (input.key('KeyW', 'ArrowUp')) fz += 1;
    if (input.key('KeyS', 'ArrowDown')) fz -= 1;
    if (input.key('KeyD', 'ArrowRight')) fx += 1;
    if (input.key('KeyA', 'ArrowLeft')) fx -= 1;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    this.goal.x += (-sy * fz + cy * fx) * sp;
    this.goal.z += (-cy * fz - sy * fx) * sp;
    if (input.key('KeyQ')) this.yaw += dt * 1.5;
    if (input.key('KeyE')) this.yaw -= dt * 1.5;
    if (input.down[2]) {
      this.yaw -= input.dx * 0.0055;
      this.pitch = clamp(this.pitch + input.dy * 0.0045, 0.16, 1.5);
    }
    if (input.down[1]) {
      const k = this.dist * 0.0016;
      this.goal.x += (-cy * input.dx - sy * input.dy) * k;
      this.goal.z += (sy * input.dx - cy * input.dy) * k;
    }
    if (wheelFree && input.wheel !== 0) this.goalDist = clamp(this.goalDist * Math.pow(1.13, input.wheel), 6, 190);
    this.goal.x = clamp(this.goal.x, 2, WX - 2);
    this.goal.z = clamp(this.goal.z, 2, WZ - 2);
    // The point looked at lies on the ground, or on the level the mountain is cut open at.
    this.goal.y = cut !== null ? cut - 1 : world.gen.heightAt(Math.floor(this.goal.x), Math.floor(this.goal.z));
    const k = Math.min(1, dt * 10);
    this.target.x += (this.goal.x - this.target.x) * k;
    this.target.z += (this.goal.z - this.target.z) * k;
    this.target.y += (this.goal.y - this.target.y) * Math.min(1, dt * 5);
    this.dist += (this.goalDist - this.dist) * k;
  }

  apply(cam: THREE.PerspectiveCamera, world: World, cut: number | null): void {
    const cp = Math.cos(this.pitch);
    const x = this.target.x + Math.sin(this.yaw) * cp * this.dist;
    let y = this.target.y + Math.sin(this.pitch) * this.dist;
    const z = this.target.z + Math.cos(this.yaw) * cp * this.dist;
    // Never down into a hillside.
    if (cut === null) {
      const h = world.gen.heightAt(Math.floor(clamp(x, 0, WX - 1)), Math.floor(clamp(z, 0, WZ - 1)));
      if (y < h + 2) y = h + 2;
    }
    cam.near = 0.5;
    cam.position.set(x, y, z);
    cam.lookAt(this.target);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
}

/** Flies wherever there is room to: through tunnels, up shafts, out of the gate. Rock stops it. */
export class FlyRig {
  readonly pos = new THREE.Vector3(128.5, GROUND + 1.6, 147.5);
  yaw = 0;
  pitch = 0;
  private readonly vel = new THREE.Vector3();

  private blocked(world: World, x: number, y: number, z: number): boolean {
    const r = 0.27;
    for (let dy = -1; dy <= 1; dy += 2) {
      for (let dz = -1; dz <= 1; dz += 2) {
        for (let dx = -1; dx <= 1; dx += 2) {
          const cx = Math.floor(x + dx * r), cy = Math.floor(y + dy * r), cz = Math.floor(z + dz * r);
          if (cy >= WY) continue;
          if (cx < 0 || cz < 0 || cx >= WX || cz >= WZ || cy < 0) return true;
          if (!PASS[world.get(cx, cy, cz)]) return true;
        }
      }
    }
    return false;
  }

  /** Put the camera in open space at or near a place. */
  place(world: World, x: number, y: number, z: number): void {
    for (let r = 0; r < 12; r++) {
      for (let dy = 0; dy <= r; dy++) {
        for (let dz = -r; dz <= r; dz++) {
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dz), dy) !== r) continue;
            const px = Math.floor(x) + dx + 0.5, py = Math.floor(y) + dy + 0.6, pz = Math.floor(z) + dz + 0.5;
            if (!this.blocked(world, px, py, pz)) {
              this.pos.set(px, py, pz);
              this.vel.set(0, 0, 0);
              return;
            }
          }
        }
      }
    }
    this.pos.set(x, y, z);
  }

  update(dt: number, input: Input, world: World, look = true): void {
    if (look && (input.down[2] || input.locked)) {
      this.yaw -= input.dx * 0.0042;
      this.pitch = clamp(this.pitch - input.dy * 0.0042, -1.5, 1.5);
    }
    if (input.key('ArrowLeft')) this.yaw += dt * 1.9;
    if (input.key('ArrowRight')) this.yaw -= dt * 1.9;
    if (input.key('ArrowUp')) this.pitch = clamp(this.pitch + dt * 1.3, -1.5, 1.5);
    if (input.key('ArrowDown')) this.pitch = clamp(this.pitch - dt * 1.3, -1.5, 1.5);
    let f = 0, s = 0, u = 0;
    if (input.key('KeyW')) f += 1;
    if (input.key('KeyS')) f -= 1;
    if (input.key('KeyD')) s += 1;
    if (input.key('KeyA')) s -= 1;
    if (input.key('Space', 'KeyE')) u += 1;
    if (input.key('ControlLeft', 'KeyQ', 'KeyC')) u -= 1;
    const speed = input.key('ShiftLeft', 'ShiftRight') ? 19 : 7.5;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch), sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    // Forward is the way the camera looks; sideways and up are level and plumb.
    const wx = (-sy * cp * f + cy * s) * speed, wy = (sp * f + u) * speed, wz = (-cy * cp * f - sy * s) * speed;
    const k = Math.min(1, dt * 12);
    this.vel.x += (wx - this.vel.x) * k;
    this.vel.y += (wy - this.vel.y) * k;
    this.vel.z += (wz - this.vel.z) * k;
    // One axis at a time, in small steps, so that the camera slides along a wall instead of sticking to it.
    const steps = Math.max(1, Math.ceil((this.vel.length() * dt) / 0.2));
    const h = dt / steps;
    const p = this.pos;
    for (let i = 0; i < steps; i++) {
      const nx = p.x + this.vel.x * h;
      if (!this.blocked(world, nx, p.y, p.z)) p.x = nx;
      else this.vel.x = 0;
      const ny = p.y + this.vel.y * h;
      if (!this.blocked(world, p.x, ny, p.z)) p.y = ny;
      else this.vel.y = 0;
      const nz = p.z + this.vel.z * h;
      if (!this.blocked(world, p.x, p.y, nz)) p.z = nz;
      else this.vel.z = 0;
    }
    p.y = Math.min(p.y, WY + 40);
    // If rock has come down on the camera, find the nearest room.
    if (this.blocked(world, p.x, p.y, p.z)) this.place(world, p.x, p.y, p.z);
  }

  apply(cam: THREE.PerspectiveCamera): void {
    cam.near = 0.12;
    cam.position.copy(this.pos);
    cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
}
