// Everything that moves or is only meant: the dwarfs, rock on its way down, what lies in the stockpiles,
// what has been planned and not yet built, and the box being marked out.
import * as THREE from 'three';
import { JOINT, dwarfLook, dwarfParts } from '../art/dwarf';
import { box } from '../art/kit';
import { flatten, propLib, type PropGeo } from '../art/props';
import { COAL, GOLD, IRON, OPAQUE, PILLAR, SOLID, STAIRS } from '../sim/blocks';
import { CAMP_X, CAMP_Z, GATE_X, GATE_Z, GROUND, PILE, cellKey, keyX, keyY, keyZ } from '../sim/config';
import { A_BUILD, A_CLIMB, A_DIG, A_RIG, A_WALK, type BuildPlan, type Box, type Dwarf, type Game } from '../sim/game';
import { LAMP_MAX, SKY_MAX, coldOf, skyOf, warmOf, type World } from '../sim/world';
import { flatMaterial, modelMaterial } from './shaders';

const WHITE = new THREE.Color(1, 1, 1);
const mB = new THREE.Matrix4();
const mT = new THREE.Matrix4();
const mO = new THREE.Matrix4();
const vS = new THREE.Vector3();
const eT = new THREE.Euler();
const SIDES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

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

  add(m: THREE.Matrix4, sky: number, warm: number, cold: number, colour: THREE.Color = WHITE): void {
    if (this.n >= this.cap) return;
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

export class ActorsView {
  readonly group = new THREE.Group();
  private readonly body: Batch;
  private readonly gear: Batch;
  private readonly head: Batch;
  private readonly hats: Batch[];
  private readonly beards: Batch[];
  private readonly arm: Batch;
  private readonly hand: Batch;
  private readonly leg: Batch;
  private readonly pick: Batch;
  private readonly hammer: Batch;
  private readonly pack: Batch;
  private readonly lantern: Batch;
  private readonly hood: Batch;
  private readonly figures: Batch[];
  /** The king is not drawn: the camera is in his head. */
  hideKing = false;
  /** Which way each figure was last drawn facing, so that it turns and does not flip. */
  private readonly facing = new Map<number, number>();
  private readonly leaves: { mesh: THREE.Mesh; geo: PropGeo; lit: THREE.BufferAttribute; hx: number; side: number }[] = [];
  private leafSwing = -1;
  private leafAge = 0;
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
    this.leg = new Batch(p.leg, 72, mat, g);
    this.pick = new Batch(p.pick, 36, mat, g);
    this.hammer = new Batch(p.hammer, 36, mat, g);
    this.pack = new Batch(p.pack, 36, mat, g);
    this.lantern = new Batch(p.lantern, 36, mat, g);
    this.hood = new Batch(p.hood, 4, mat, g);
    this.figures = [this.body, this.gear, this.head, ...this.hats, ...this.beards, this.arm, this.hand, this.leg, this.pick, this.hammer, this.pack, this.lantern, this.hood];
    const rock = box(1, 1, 1, { c: 0x6a6762, vary: 0.1 });
    rock.translate(0.5, 0.5, 0.5);
    this.rocks = new Batch(rock, 170, mat, g);
    const lib = propLib();
    for (let k = 0; k < lib.piles.length; k++) this.piles.push(lib.piles[k].map((geo) => new Batch(geo, 16, mat, g)));
    this.marks = new Boxes(4096, flatMaterial([1, 1, 1, 1], { instanced: true, stripe: true }), g, 5);
    this.preview = new Boxes(512, flatMaterial([1, 1, 1, 1], { instanced: true, grid: true, depthTest: false }), g, 20);
    this.capMarks = new Boxes(8192, flatMaterial([1, 1, 1, 1], { instanced: true, stripe: true }), g, 6);
    const cube = box(0.98, 0.98, 0.98, { c: 0xb2ac9e, vary: 0.08 });
    cube.translate(0, 0.5, 0);
    this.blockGeo = flatten(cube);

    // The two leaves of the gate, each hung on its own jamb. Their light is worked out corner by corner,
    // since one side of them is out of doors and the other under the mountain.
    const leafMat = modelMaterial({ baked: true });
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const geo = flatten(lib.gate[i]);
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
      const mesh = new THREE.Mesh(bg, leafMat);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      g.add(mesh);
      this.leaves.push({ mesh, geo, lit, hx: side < 0 ? GATE_X - 1 : GATE_X + 2, side });
    }
  }

  /** Hang the leaves of the gate as far open as they stand, and light them. */
  private drawGate(game: Game, dt: number): void {
    const swing = game.gateSwing;
    this.leafAge += dt;
    if (swing === this.leafSwing && this.leafAge < 0.5) return;
    this.leafSwing = swing;
    this.leafAge = 0;
    const w = this.world;
    // Eased, so that they start and stop gently; open, they stand out from the face like wings.
    const e = swing * swing * (3 - 2 * swing);
    for (const L of this.leaves) {
      const a = L.side * e * 1.95;
      const ca = Math.cos(a), sa = Math.sin(a);
      const hz = GATE_Z + 0.08;
      L.mesh.matrix.makeRotationY(a).setPosition(L.hx, GROUND, hz);
      L.mesh.matrixWorldNeedsUpdate = true;
      const g = L.geo, arr = L.lit.array as Float32Array;
      for (let v = 0; v < g.n; v++) {
        const x = g.pos[v * 3], y = g.pos[v * 3 + 1], z = g.pos[v * 3 + 2];
        const nx = g.nor[v * 3], ny = g.nor[v * 3 + 1], nz = g.nor[v * 3 + 2];
        // Where this corner is, and a good step out from it the way it faces: the light is read there.
        const wx = L.hx + x * ca + z * sa + (nx * ca + nz * sa) * 1.2;
        const wy = GROUND + y + ny * 0.6;
        const wz = hz - x * sa + z * ca + (-nx * sa + nz * ca) * 1.2;
        const l = w.lightAt(Math.floor(wx), Math.max(GROUND, Math.floor(wy)), Math.floor(wz));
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
   * it is taking (0 standing, 1 walking), `tool` what it has in hand (0 nothing, 1 the pick, 2 the hammer).
   */
  private drawFigure(
    id: number, look: number, px: number, py: number, pz: number, face: number, act: number, swing: number,
    ph: number, pace: number, holds: number, load: number, visitor: boolean, stun: boolean, time: number, dt: number,
  ): void {
    this.lightAt(Math.floor(px), Math.floor(py + 0.3), Math.floor(pz));
    const L = dwarfLook(look);
    let legA = 0, armL = 0.06, armR = 0.06, lean = 0, roll = 0;
    let headYaw = 0, headPitch = 0, beardA = 0, lampA = 0;
    let tool = 0;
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
      } else if (act === A_DIG) {
        const c = (swing * 1.55) % 1;
        const hit = c > 0.62 ? smooth((c - 0.62) / 0.38) : 0;
        armR = c < 0.62 ? -0.8 - 1.75 * smooth(c / 0.62) : -2.55 + 1.85 * hit;
        armL = -0.55 + (c > 0.62 ? 0.25 : 0);
        lean = c > 0.62 ? 0.18 * hit : 0.18 * (1 - smooth(c / 0.62));
        // The whole of it goes into the blow: the head follows the pick, the beard jumps when it lands.
        headPitch = c > 0.62 ? 0.2 * hit : -0.22 * smooth(c / 0.62);
        beardA = c > 0.9 ? -0.16 * (1 - (c - 0.9) / 0.1) : 0;
        legA = 0.12;
        lampA = c > 0.62 ? 0.2 * (1 - hit) : 0;
        tool = 1;
      } else if (act === A_BUILD || act === A_RIG) {
        const c = (swing * 2.4) % 1;
        armR = -1.25 + Math.sin(c * Math.PI * 2) * 0.5;
        armL = -0.95;
        lean = 0.08;
        headPitch = 0.12 + Math.sin(c * Math.PI * 2) * 0.05;
        tool = 2;
      } else {
        // Standing: it looks about it, shifts its weight, and by the fire holds out its hands.
        const w = time * 0.33 + id * 1.9;
        headYaw = Math.sin(w) * 0.5 + Math.sin(w * 2.7 + id) * 0.22;
        headPitch = Math.sin(w * 1.3 + 1) * 0.07;
        roll = Math.sin(time * 0.55 + id * 0.7) * 0.03;
        armL = 0.08 + breath * 0.025;
        armR = 0.08 - breath * 0.025;
        lampA = Math.sin(time * 1.1 + id) * 0.04;
        if (holds === 1) {
          tool = 1;
          armR = -0.35 + breath * 0.03;
        }
        const fx = CAMP_X + 0.5 - px, fz = CAMP_Z + 0.5 - pz;
        const fd = Math.hypot(fx, fz);
        if (fd < 3.6 && fd > 0.6 && Math.abs(py - GROUND) < 1.5 && tool === 0) {
          let to = Math.atan2(fx, fz) - yaw;
          to = Math.atan2(Math.sin(to), Math.cos(to));
          if (Math.abs(to) < 1.0) {
            armL = -1.05 + breath * 0.05;
            armR = -1.02 - breath * 0.05;
            headPitch = 0.14;
            headYaw = to * 0.6;
          } else headYaw = Math.max(-1.1, Math.min(1.1, to));
        }
      }
      mB.makeRotationFromEuler(eT.set(lean, yaw, roll, 'YXZ'));
    }
    mB.scale(vS.set(L.broad, L.tall, L.broad));
    mB.setPosition(px, py + breath * 0.004, pz);
    const cloth = L.cloth, hair = L.hair;
    const chest = 1 + breath * 0.012;
    this.part(this.body, 0, 0, 0, 0, cloth, chest);
    this.part(this.gear, 0, 0, 0, 0);
    const NY = JOINT.neckY * chest;
    this.part(this.head, 0, NY, 0, headPitch, WHITE, 1, headYaw);
    if (!visitor) this.part(this.hats[L.hat], 0, NY, 0, headPitch, L.hat === 1 ? cloth : WHITE, 1, headYaw);
    this.part(this.beards[L.beard], 0, NY, 0, headPitch + beardA, hair, 1, headYaw);
    const SY = JOINT.shoulderY * chest;
    this.part(this.arm, -JOINT.shoulderX, SY, 0, armL, cloth);
    this.part(this.arm, JOINT.shoulderX, SY, 0, armR, cloth);
    this.part(this.hand, -JOINT.shoulderX, SY, 0, armL);
    this.part(this.hand, JOINT.shoulderX, SY, 0, armR);
    this.part(this.leg, -JOINT.hipX, JOINT.hipY, 0, legA);
    this.part(this.leg, JOINT.hipX, JOINT.hipY, 0, -legA);
    if (tool === 1 && !stun) this.part(this.pick, JOINT.shoulderX, SY, 0, armR);
    else if (tool === 2 && !stun) this.part(this.hammer, JOINT.shoulderX, SY, 0, armR);
    if (load > 0) this.part(this.pack, 0, 0, 0, 0, WHITE, 0.82 + 0.18 * Math.min(1, load / 8));
    // The lantern at its belt swings as it goes.
    this.part(this.lantern, JOINT.lampX, JOINT.lampY, JOINT.lampZ, lampA, WHITE, 1, 0, roll * 2);
    if (visitor) this.part(this.hood, 0, 0, 0, 0);
  }

  private drawDwarf(d: Dwarf, alpha: number, time: number, dt: number): void {
    const px = d.ox + (d.rx - d.ox) * alpha, pz = d.oz + (d.rz - d.oz) * alpha, py = d.oy + (d.ry - d.oy) * alpha;
    const holds = d.task && d.task.kind === 'dig' ? 1 : 0;
    this.drawFigure(d.id, d.look, px, py, pz, d.face, d.act, d.swing, time * 9.5 + d.id * 1.7, 1, holds, d.load, d.visitor, d.stun > 0, time, dt);
  }

  /** The king: a dwarf like the others, who goes where the one who plays walks him. */
  private drawKing(game: Game, time: number, dt: number): void {
    const k = game.king;
    const walking = k.pace > 0.08;
    // His look is where his eyes point; a figure faces the other way about from that.
    this.drawFigure(-1, k.look, k.x, k.y, k.z, k.face + Math.PI, walking ? A_WALK : -1, 0, k.stride * 4.6, Math.min(1, k.pace * 1.2), 0, 0, false, false, time, dt);
  }

  /** Which model a planned piece will be, going by what stands round it. */
  private ghostOf(game: Game, plan: BuildPlan, x: number, y: number, z: number): PropGeo {
    const lib = propLib(), w = this.world;
    const wall = (): number => {
      for (let s = 0; s < 4; s++) if (SOLID[w.get(x + SIDES[s][0], y, z + SIDES[s][1])]) return s;
      return -1;
    };
    switch (plan.piece) {
      case 'block':
        return this.blockGeo;
      case 'pillar': {
        const below = w.get(x, y - 1, z) === PILLAR || game.builds.get(cellKey(x, y - 1, z))?.piece === 'pillar';
        const above = w.get(x, y + 1, z) === PILLAR || game.builds.get(cellKey(x, y + 1, z))?.piece === 'pillar';
        return lib.pillar[below ? 0 : 1][above ? 0 : 1];
      }
      case 'stairs':
        return lib.stairs[plan.id - STAIRS];
      case 'furnace':
        return lib.furnace[0];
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
    const list: { g: PropGeo; x: number; y: number; z: number }[] = [];
    let total = 0;
    for (const [key, plan] of game.builds) {
      if (list.length >= 1500) break;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      const g = this.ghostOf(game, plan, x, y, z);
      list.push({ g, x, y, z });
      total += g.n;
    }
    if (total > 0) {
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3), surf = new Float32Array(total * 3);
      let n = 0;
      for (const { g, x, y, z } of list) {
        for (let v = 0; v < g.n; v++, n++) {
          pos[n * 3] = g.pos[v * 3] + x + 0.5;
          pos[n * 3 + 1] = g.pos[v * 3 + 1] + y;
          pos[n * 3 + 2] = g.pos[v * 3 + 2] + z + 0.5;
          for (let k = 0; k < 3; k++) {
            nor[n * 3 + k] = g.nor[v * 3 + k];
            col[n * 3 + k] = g.col[v * 3 + k] * g.col[v * 3 + k];
          }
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

  private rebuildMarks(game: Game): void {
    const m = this.marks;
    m.begin();
    for (const [key, p] of game.piles) {
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      if (p.closing) m.add(x + 0.06, y + 0.012, z + 0.06, 0.88, 0.02, 0.88, 0.5, 0.5, 0.5, 0.3);
      else m.add(x + 0.06, y + 0.012, z + 0.06, 0.88, 0.02, 0.88, 0.95, 0.66, 0.2, 0.3);
    }
    for (const key of game.removals) m.add(keyX(key) + 0.04, keyY(key) + 0.04, keyZ(key) + 0.04, 0.92, 0.92, 0.92, 1, 0.25, 0.15, 0.3);
    m.end();
  }

  private rebuildPiles(game: Game): void {
    const count: number[][] = this.piles.map((row) => row.map(() => 0));
    for (const p of game.piles.values()) if (p.n > 0) count[p.kind][Math.min(3, Math.ceil((p.n / PILE) * 4) - 1)]++;
    for (let k = 0; k < this.piles.length; k++) {
      for (let s = 0; s < 4; s++) {
        this.piles[k][s].reserve(count[k][s]);
        this.piles[k][s].begin();
      }
    }
    for (const [key, p] of game.piles) {
      if (p.n <= 0) continue;
      const x = keyX(key), y = keyY(key), z = keyZ(key);
      this.lightAt(x, y, z);
      mO.makeTranslation(x + 0.5, y, z + 0.5);
      this.piles[p.kind][Math.min(3, Math.ceil((p.n / PILE) * 4) - 1)].add(mO, this.lit[0], this.lit[1], this.lit[2]);
    }
    for (const row of this.piles) for (const b of row) b.end();
  }

  /** The boxes being marked out, in the colour of the tool; none to show nothing. */
  setPreview(boxes: readonly Box[], r: number, g: number, b: number, a = 0.3): void {
    const p = this.preview;
    p.begin();
    for (const bx of boxes) {
      const x0 = Math.min(bx.x0, bx.x1), y0 = Math.min(bx.y0, bx.y1), z0 = Math.min(bx.z0, bx.z1);
      p.add(x0, y0, z0, Math.abs(bx.x1 - bx.x0) + 1, Math.abs(bx.y1 - bx.y0) + 1, Math.abs(bx.z1 - bx.z0) + 1, r, g, b, a);
    }
    p.end();
  }

  /** Bring the picture up to date. `alpha` is how far the present moment lies between two steps of the game. */
  update(game: Game, alpha: number, time: number, dt: number): void {
    this.capT -= dt;
    if (this.capT <= 0) {
      this.capT = 0.25;
      this.rebuildCapMarks(game);
    }
    const all = this.figures;
    for (const b of all) b.begin();
    for (const d of game.dwarfs) this.drawDwarf(d, alpha, time, dt);
    if (game.visitor) this.drawDwarf(game.visitor, alpha, time, dt);
    if (!this.hideKing) this.drawKing(game, time, dt);
    else this.facing.set(-1, game.king.face + Math.PI);
    for (const b of all) b.end();
    this.drawGate(game, dt);

    const r = this.rocks;
    r.begin();
    for (const f of game.support.falling) {
      const y = f.oy + (f.y - f.oy) * alpha;
      this.lightAt(f.x, Math.floor(y), f.z);
      mO.makeTranslation(f.x, y, f.z);
      r.add(mO, this.lit[0], this.lit[1], this.lit[2], f.id === COAL ? ROCK_COAL : f.id === IRON ? ROCK_IRON : f.id === GOLD ? ROCK_GOLD : WHITE);
    }
    r.end();

    if (game.planVersion !== this.seenPlan) {
      this.seenPlan = game.planVersion;
      this.rebuildPlans(game);
      this.rebuildMarks(game);
    }
    this.pileAge += dt;
    if (game.storeVersion !== this.seenStore || this.pileAge > 2.5) {
      if (game.storeVersion !== this.seenStore) this.rebuildMarks(game);
      this.seenStore = game.storeVersion;
      this.pileAge = 0;
      this.rebuildPiles(game);
    }
  }
}

const ROCK_COAL = new THREE.Color(0.12, 0.12, 0.14);
const ROCK_IRON = new THREE.Color(0.85, 0.5, 0.36);
const ROCK_GOLD = new THREE.Color(1.6, 1.2, 0.4);
