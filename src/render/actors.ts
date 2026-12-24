// Everything that moves or is only meant: the dwarfs, rock on its way down, what lies in the stockpiles,
// what has been planned and not yet built, and the box being marked out.
import * as THREE from 'three';
import { CLOTH, HAIR, JOINT, dwarfParts } from '../art/dwarf';
import { box } from '../art/kit';
import { flatten, propLib, type PropGeo } from '../art/props';
import { COAL, GOLD, IRON, OPAQUE, PILLAR, SOLID, STAIRS } from '../sim/blocks';
import { PILE, cellKey, keyX, keyY, keyZ } from '../sim/config';
import { A_BUILD, A_CLIMB, A_DIG, A_RIG, A_STUN, A_WALK, type BuildPlan, type Box, type Dwarf, type Game } from '../sim/game';
import type { World } from '../sim/world';
import { flatMaterial, modelMaterial } from './shaders';

const WHITE = new THREE.Color(1, 1, 1);
const mB = new THREE.Matrix4();
const mT = new THREE.Matrix4();
const mO = new THREE.Matrix4();
const vS = new THREE.Vector3();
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
  private readonly head: Batch;
  private readonly beard: Batch;
  private readonly arm: Batch;
  private readonly leg: Batch;
  private readonly pick: Batch;
  private readonly hammer: Batch;
  private readonly pack: Batch;
  private readonly hood: Batch;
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
    this.body = new Batch(p.body, 34, mat, g);
    this.head = new Batch(p.head, 34, mat, g);
    this.beard = new Batch(p.beard, 34, mat, g);
    this.arm = new Batch(p.arm, 68, mat, g);
    this.leg = new Batch(p.leg, 68, mat, g);
    this.pick = new Batch(p.pick, 34, mat, g);
    this.hammer = new Batch(p.hammer, 34, mat, g);
    this.pack = new Batch(p.pack, 34, mat, g);
    this.hood = new Batch(p.hood, 4, mat, g);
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
  }

  /** The light at a place, as three strengths of 0..1: the brighter of the feet and the head. */
  private lightAt(x: number, y: number, z: number): void {
    const a = this.world.lightAt(x, y, z), b = this.world.lightAt(x, y + 1, z);
    this.lit[0] = Math.max(a & 15, b & 15) / 15;
    this.lit[1] = Math.max((a >> 4) & 15, (b >> 4) & 15) / 15;
    this.lit[2] = Math.max((a >> 8) & 15, (b >> 8) & 15) / 15;
  }

  private part(b: Batch, jx: number, jy: number, jz: number, rx: number, colour: THREE.Color = WHITE, s = 1): void {
    mT.makeRotationX(rx);
    if (s !== 1) mT.scale(vS.set(s, s, s));
    mT.setPosition(jx, jy, jz);
    mO.multiplyMatrices(mB, mT);
    b.add(mO, this.lit[0], this.lit[1], this.lit[2], colour);
  }

  private drawDwarf(d: Dwarf, alpha: number, time: number): void {
    const px = d.ox + (d.rx - d.ox) * alpha, pz = d.oz + (d.rz - d.oz) * alpha;
    let py = d.oy + (d.ry - d.oy) * alpha;
    this.lightAt(Math.floor(px), Math.floor(py + 0.3), Math.floor(pz));
    const ph = time * 9.5 + d.id * 1.7;
    let legA = 0, armL = 0.06, armR = 0.06, lean = 0;
    let tool = 0;
    const stun = d.stun > 0;
    if (stun) {
      mB.makeRotationY(d.face);
      mT.makeRotationX(-Math.PI / 2);
      mB.multiply(mT);
      py += 0.2;
    } else {
      if (d.act === A_WALK) {
        const s = Math.sin(ph);
        legA = s * 0.72;
        armL = s * 0.5;
        armR = -s * 0.5;
        py += Math.abs(Math.cos(ph)) * 0.035;
      } else if (d.act === A_CLIMB) {
        const s = Math.sin(ph * 0.8);
        legA = s * 0.5;
        armL = -2.55 + s * 0.4;
        armR = -2.55 - s * 0.4;
      } else if (d.act === A_DIG) {
        const c = (d.swing * 1.55) % 1;
        armR = c < 0.62 ? -0.8 - 1.75 * smooth(c / 0.62) : -2.55 + 1.85 * smooth((c - 0.62) / 0.38);
        armL = -0.55 + (c > 0.62 ? 0.25 : 0);
        lean = c > 0.62 ? 0.16 * smooth((c - 0.62) / 0.38) : 0.16 * (1 - smooth(c / 0.62));
        tool = 1;
      } else if (d.act === A_BUILD || d.act === A_RIG) {
        const c = (d.swing * 2.4) % 1;
        armR = -1.25 + Math.sin(c * Math.PI * 2) * 0.5;
        armL = -0.95;
        lean = 0.08;
        tool = 2;
      } else if (d.task && d.task.kind === 'dig') {
        tool = 1;
        armR = -0.35;
      }
      mB.makeRotationY(d.face);
      if (lean) {
        mT.makeRotationX(lean);
        mB.multiply(mT);
      }
    }
    mB.setPosition(px, py, pz);
    const cloth = CLOTH[d.look % CLOTH.length], hair = HAIR[(d.look >> 8) % HAIR.length];
    this.part(this.body, 0, 0, 0, 0, cloth);
    this.part(this.head, 0, 0, 0, 0);
    this.part(this.beard, 0, 0, 0, 0, hair);
    this.part(this.arm, -JOINT.shoulderX, JOINT.shoulderY, 0, armL, cloth);
    this.part(this.arm, JOINT.shoulderX, JOINT.shoulderY, 0, armR, cloth);
    this.part(this.leg, -JOINT.hipX, JOINT.hipY, 0, legA);
    this.part(this.leg, JOINT.hipX, JOINT.hipY, 0, -legA);
    if (tool === 1 && !stun) this.part(this.pick, JOINT.shoulderX, JOINT.shoulderY, 0, armR);
    else if (tool === 2 && !stun) this.part(this.hammer, JOINT.shoulderX, JOINT.shoulderY, 0, armR);
    if (d.load > 0) this.part(this.pack, 0, 0, 0, 0, WHITE, 0.82 + 0.18 * Math.min(1, d.load / 8));
    if (d.visitor) this.part(this.hood, 0, 0, 0, 0);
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
    const all = [this.body, this.head, this.beard, this.arm, this.leg, this.pick, this.hammer, this.pack, this.hood];
    for (const b of all) b.begin();
    for (const d of game.dwarfs) this.drawDwarf(d, alpha, time);
    if (game.visitor) this.drawDwarf(game.visitor, alpha, time);
    for (const b of all) b.end();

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
