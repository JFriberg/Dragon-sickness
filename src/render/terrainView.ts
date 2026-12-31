// Keeps a picture of every chunk that exists, and remakes the ones that have changed - a few each frame,
// nearest the camera first, so that a great cave-in far below never makes the picture stutter.
import * as THREE from 'three';
import {
  AIR, BUSH, CRENEL, FIRE, LADDER, LANTERN, LANTERN_OUT, MAGMA, OPAQUE, PASS, PILLAR, SOLID, STAIRS, STONE, TORCH,
  TORCH_OUT, TREE, CUBE, isBigPillar, isFine, isStairs, plain, stairDir,
} from '../sim/blocks';
import { CS, CX, CY, CZ, WX, WY, WZ } from '../sim/config';
import { K_SKY } from '../sim/gen';
import { hash2 } from '../sim/rng';
import { SKY_MAX, coldOf, skyOf, warmOf, type Chunk, type World } from '../sim/world';
import type { PropGeo, PropLib } from '../art/props';
import { KIND, LAMP_BYTE, PAD, PAD3, SKY_BYTE, meshChunk } from './mesher';
import { OFF_SCALE, REF_SCALE, TONE_SCALE, meshRelief, tilesLib, type Tiles } from './relief';
import { modelMaterial, terrainMaterial } from './shaders';

const P2 = PAD * PAD;
const SPHERE = new THREE.Sphere(new THREE.Vector3(CS / 2, CS / 2, CS / 2), CS * 0.92);
/** Models may stand out of their chunk: a tree at its top does by its whole height. */
const SPHERE_PROPS = new THREE.Sphere(new THREE.Vector3(CS / 2, CS / 2 + 3, CS / 2), CS * 1.06);

// Six corners' worth of indices for each face: two triangles, the same for every chunk.
const IDX16 = new Uint16Array(16384 * 6);
for (let q = 0; q < 16384; q++) IDX16.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
let IDX32 = new Uint32Array(0);
function indexFor(quads: number): THREE.BufferAttribute {
  if (quads <= 16384) return new THREE.BufferAttribute(IDX16.subarray(0, quads * 6), 1);
  if (IDX32.length < quads * 6) {
    IDX32 = new Uint32Array(quads * 6);
    for (let q = 0; q < quads; q++) IDX32.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
  }
  return new THREE.BufferAttribute(IDX32.subarray(0, quads * 6), 1);
}

interface Entry {
  rock: THREE.Mesh | null;
  props: THREE.Mesh | null;
  /**
   * While the chunk is near: the same faces laid with tiles, drawn in place of the flat ones, and what lies on
   * its ground. Always of the cells as they are now, or not there at all.
   */
  fine: THREE.Mesh | null;
  strewn: THREE.Mesh | null;
  /** Whether it is near enough to be drawn so, and whether what there is to draw so has been made. */
  near: boolean;
  fineDone: boolean;
  version: number;
  cy: number;
}

/** A chunk that was near is still drawn in relief until it is this much further off than one that newly is. */
const FINE_KEEP = 24;

// Room to gather a chunk's models in before they are copied out at their true size.
let mPos = new Float32Array(1 << 14);
let mNor = new Int8Array(1 << 14);
let mCol = new Uint8Array(1 << 14);
let mLit = new Uint8Array(1 << 14);
function growModels(verts: number): void {
  if (verts * 4 <= mNor.length) return;
  let n = mNor.length;
  while (n < verts * 4) n *= 2;
  const a = new Float32Array((n / 4) * 3), b = new Int8Array(n), c = new Uint8Array(n), d = new Uint8Array(n);
  a.set(mPos);
  b.set(mNor);
  c.set(mCol);
  d.set(mLit);
  mPos = a;
  mNor = b;
  mCol = c;
  mLit = d;
}

const SIDE_X = [0, 1, 0, -1], SIDE_Z = [-1, 0, 1, 0];

export class TerrainView {
  readonly group = new THREE.Group();
  private readonly entries = new Map<number, Entry>();
  private readonly pb = new Uint8Array(PAD3);
  private readonly pl = new Uint16Array(PAD3);
  private readonly rockMat: THREE.RawShaderMaterial;
  private readonly propMat: THREE.RawShaderMaterial;
  /** The tiles the faces of near chunks are laid with, and what those are drawn with; nothing where all is drawn flat. */
  private readonly tiles: Tiles | null;
  private readonly reliefMat: THREE.RawShaderMaterial | null = null;
  private readonly strewnMat: THREE.RawShaderMaterial | null = null;
  private readonly fine: number;
  private readonly caps = new Map<number, THREE.Mesh>();
  private readonly capDirty = new Set<number>();
  private cut: number | null = null;
  /** Nothing further than this from the camera is drawn. */
  far = 460;
  quads = 0;
  drawn = 0;
  /** How many chunks are drawn in relief, and how many triangles that is. */
  fineChunks = 0;
  fineTris = 0;

  /** `fine` is how far from the eye the cells are drawn in relief (see `QualityDef.fine`); nought, or no models: nowhere. */
  constructor(private readonly world: World, private readonly lib: PropLib, detail: boolean, fine = 0) {
    this.rockMat = terrainMaterial(detail);
    this.propMat = modelMaterial({ baked: true });
    this.tiles = fine > 0 ? tilesLib() : null;
    this.fine = this.tiles ? fine : 0;
    if (this.tiles) {
      // Flat again a little short of where the flat chunks begin, so that nothing shows of where that is.
      this.reliefMat = terrainMaterial(detail, { ref: REF_SCALE, off: OFF_SCALE, tone: TONE_SCALE, from: fine * 0.5, to: fine - 3 });
      // Blades of grass are seen from both sides.
      this.strewnMat = modelMaterial({ baked: true });
      this.strewnMat.side = THREE.DoubleSide;
    }
    this.group.matrixAutoUpdate = false;
  }

  /** How many chunks are waiting for a new picture. */
  get pending(): number {
    return this.world.dirty.size;
  }

  // ---- gathering ---------------------------------------------------------------------------------------

  /** Copy a chunk's cells and light, and one cell of everything round it. */
  private gather(ch: Chunk): void {
    const w = this.world, pb = this.pb, pl = this.pl;
    const x0 = ch.cx * CS, y0 = ch.cy * CS, z0 = ch.cz * CS;
    for (let py = 0; py < PAD; py++) {
      const y = y0 + py - 1;
      for (let pz = 0; pz < PAD; pz++) {
        const z = z0 + pz - 1;
        const o = py * P2 + pz * PAD;
        if (y < 0 || y >= WY || z < 0 || z >= WZ) {
          const id = y < 0 ? MAGMA : y >= WY ? AIR : STONE;
          const l = y >= WY ? SKY_MAX : 0;
          for (let i = 0; i < PAD; i++) {
            pb[o + i] = id;
            pl[o + i] = l;
          }
          continue;
        }
        const ci = ((y >> 5) * CZ + (z >> 5)) * CX + ch.cx;
        const src = w.chunks[ci];
        if (src) {
          const s = ((y & 31) << 10) | ((z & 31) << 5);
          const b = src.blocks, l = src.light;
          for (let i = 0; i < CS; i++) {
            pb[o + 1 + i] = b[s + i];
            pl[o + 1 + i] = l[s + i];
          }
        } else {
          const sky = w.kind[ci] === K_SKY;
          const id = sky ? AIR : STONE, l = sky ? SKY_MAX : 0;
          for (let i = 0; i < CS; i++) {
            pb[o + 1 + i] = id;
            pl[o + 1 + i] = l;
          }
        }
        pb[o] = w.get(x0 - 1, y, z);
        pl[o] = w.lightAt(x0 - 1, y, z);
        pb[o + PAD - 1] = w.get(x0 + CS, y, z);
        pl[o + PAD - 1] = w.lightAt(x0 + CS, y, z);
      }
    }
  }

  // ---- models ----------------------------------------------------------------------------------------

  /** Which model stands in a cell, going by what the cell holds and what is round it. (wx, wz) is where the cell lies. */
  private modelFor(id: number, i: number, wx: number, wz: number): PropGeo | null {
    const pb = this.pb, lib = this.lib;
    const b = id & 0x7f;
    const wall = (): number => {
      for (let s = 0; s < 4; s++) if (CUBE[pb[i + SIDE_X[s] + SIDE_Z[s] * PAD]]) return s;
      for (let s = 0; s < 4; s++) if (SOLID[pb[i + SIDE_X[s] + SIDE_Z[s] * PAD]]) return s;
      return -1;
    };
    switch (b) {
      case LADDER: {
        const s = wall();
        return s < 0 ? lib.ladderFree : lib.ladder[s];
      }
      case TORCH:
      case TORCH_OUT: {
        const s = wall();
        const lit = b === TORCH;
        if (s < 0) return lit ? lib.torchFloor : lib.torchFloorOut;
        return (lit ? lib.torchWall : lib.torchWallOut)[s];
      }
      case LANTERN:
      case LANTERN_OUT: {
        const lit = b === LANTERN;
        if (SOLID[pb[i + P2]]) return lit ? lib.lanternHang : lib.lanternHangOut;
        const s = wall();
        if (s >= 0) return (lit ? lib.lanternWall : lib.lanternWallOut)[s];
        return lit ? lib.lanternPost : lib.lanternPostOut;
      }
      case FIRE:
        return lib.fire;
      // Of each thing that grows there are two, and the second is the rarer: the old tree, the one that leans.
      case TREE: {
        const f = this.world.gen.flora[wz * WX + wx];
        if (f < 1 || f >= 16) return null;
        const two = lib.tree[Math.min(lib.tree.length - 1, f - 1)];
        return two[hash2(wx, wz, 99) < 0.62 ? 0 : two.length - 1];
      }
      case BUSH: {
        const f = this.world.gen.flora[wz * WX + wx];
        if (f < 16) return null;
        const two = lib.bush[(f - 16) % lib.bush.length];
        return two[hash2(wx, wz, 99) < 0.55 ? 0 : two.length - 1];
      }
      default: {
        // What is built: of rock, or - the same piece, pale - of stone. A pillar is one from floor to roof whichever its levels are of.
        const fine = isFine(b);
        if (plain(b) === PILLAR) return (fine ? lib.pillarFine : lib.pillar)[plain(pb[i - P2]) === PILLAR ? 0 : 1][plain(pb[i + P2]) === PILLAR ? 0 : 1];
        if (isStairs(b)) return (fine ? lib.stairsFine : lib.stairs)[stairDir(b)];
        if (plain(b) === CRENEL) return fine ? lib.crenelFine : lib.crenel;
        // A quarter of a great pillar: its foot where no quarter of the same lies under it, its head where none lies over it.
        if (isBigPillar(b)) return (fine ? lib.pillarBigFine : lib.pillarBig)[b & 3][plain(pb[i - P2] & 0x7f) === plain(b) ? 0 : 1][plain(pb[i + P2] & 0x7f) === plain(b) ? 0 : 1];
        return null;
      }
    }
  }

  private meshModels(x0: number, z0: number): THREE.BufferGeometry | null {
    const pb = this.pb, pl = this.pl;
    let n = 0;
    for (let y = 0; y < CS; y++) {
      for (let z = 0; z < CS; z++) {
        let i = (y + 1) * P2 + (z + 1) * PAD + 1;
        for (let x = 0; x < CS; x++, i++) {
          const id = pb[i];
          if (id === AIR || CUBE[id] || (id & 0x7f) === 0 || (id & 0x7f) === 5) continue;
          const g = this.modelFor(id, i, x0 + x, z0 + z);
          if (!g) continue;
          growModels(n + g.n);
          const l = pl[i];
          const sky = skyOf(l) * SKY_BYTE, warm = Math.min(255, warmOf(l) * LAMP_BYTE), cold = Math.min(255, coldOf(l) * LAMP_BYTE);
          let ox = x + 0.5, oz = z + 0.5;
          // What grows stands a little off the middle of its cell, turned its own way, and no two the same size.
          let c = 1, sn = 0, k = 1;
          const b = id & 0x7f;
          if (b === TREE || b === BUSH) {
            const wx = x0 + x, wz = z0 + z;
            const a = hash2(wx, wz, 91) * Math.PI * 2;
            c = Math.cos(a);
            sn = Math.sin(a);
            k = 0.82 + 0.36 * hash2(wx, wz, 93);
            const off = b === TREE ? 0.18 : 0.3;
            ox += (hash2(wx, wz, 95) - 0.5) * 2 * off;
            oz += (hash2(wx, wz, 97) - 0.5) * 2 * off;
          }
          for (let v = 0; v < g.n; v++, n++) {
            const px = g.pos[v * 3], pz = g.pos[v * 3 + 2];
            const nx = g.nor[v * 3], nz = g.nor[v * 3 + 2];
            mPos[n * 3] = (px * c + pz * sn) * k + ox;
            mPos[n * 3 + 1] = g.pos[v * 3 + 1] * k + y;
            mPos[n * 3 + 2] = (pz * c - px * sn) * k + oz;
            mNor[n * 4] = (nx * c + nz * sn) * 127;
            mNor[n * 4 + 1] = g.nor[v * 3 + 1] * 127;
            mNor[n * 4 + 2] = (nz * c - nx * sn) * 127;
            mNor[n * 4 + 3] = g.metal[v] * 127;
            mCol[n * 4] = g.col[v * 3] * 255;
            mCol[n * 4 + 1] = g.col[v * 3 + 1] * 255;
            mCol[n * 4 + 2] = g.col[v * 3 + 2] * 255;
            mCol[n * 4 + 3] = Math.min(255, g.glow[v] * 63.75);
            mLit[n * 4] = sky;
            mLit[n * 4 + 1] = warm;
            mLit[n * 4 + 2] = cold;
            // What grows is marked as such: it is drawn seen through where it stands in the camera's way.
            mLit[n * 4 + 3] = b === TREE || b === BUSH ? 128 : 255;
          }
        }
      }
    }
    if (n === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(mPos.slice(0, n * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(mNor.slice(0, n * 4), 4, true));
    geo.setAttribute('color', new THREE.BufferAttribute(mCol.slice(0, n * 4), 4, true));
    geo.setAttribute('aLit', new THREE.BufferAttribute(mLit.slice(0, n * 4), 4, true));
    geo.boundingSphere = SPHERE_PROPS;
    return geo;
  }

  // ---- one chunk -------------------------------------------------------------------------------------

  private remesh(ch: Chunk): void {
    let e = this.entries.get(ch.index);
    if (!e) {
      e = { rock: null, props: null, fine: null, strewn: null, near: false, fineDone: false, version: 0, cy: ch.cy };
      this.entries.set(ch.index, e);
    }
    if (e.version === ch.version) return;
    e.version = ch.version;
    this.gather(ch);
    const x0 = ch.cx * CS, y0 = ch.cy * CS, z0 = ch.cz * CS;
    const f = meshChunk(this.pb, this.pl, x0, y0, z0, this.world.dig.count[ch.index] ? this.world.dig.bits[ch.index] : null);
    if (e.rock) {
      this.quads -= e.rock.userData.quads as number;
      e.rock.geometry.dispose();
      this.group.remove(e.rock);
      e.rock = null;
    }
    if (f.quads > 0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('aPos', new THREE.BufferAttribute(f.pos, 4));
      geo.setAttribute('aCol', new THREE.BufferAttribute(f.col, 4, true));
      geo.setAttribute('aLit', new THREE.BufferAttribute(f.lit, 4, true));
      geo.setIndex(indexFor(f.quads));
      geo.boundingSphere = SPHERE;
      const m = new THREE.Mesh(geo, this.rockMat);
      m.position.set(x0, y0, z0);
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      m.userData.quads = f.quads;
      this.quads += f.quads;
      this.group.add(m);
      e.rock = m;
    }
    if (e.props) {
      e.props.geometry.dispose();
      this.group.remove(e.props);
      e.props = null;
    }
    const pg = this.meshModels(x0, z0);
    if (pg) {
      const m = new THREE.Mesh(pg, this.propMat);
      m.position.set(x0, y0, z0);
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      this.group.add(m);
      e.props = m;
    }
    // What was drawn in relief is out of date with the rest: made anew at once where the chunk is near, so that
    // a cell that is dug is gone from both pictures in the same frame.
    this.dropFine(e);
    if (e.near) this.makeFine(ch, e);
    if (this.cut !== null && y0 <= this.cut && y0 + CS >= this.cut - 1) this.capDirty.add(ch.cz * CX + ch.cx);
  }

  private dropFine(e: Entry): void {
    if (e.fine) {
      this.fineTris -= e.fine.userData.tris as number;
      this.fineChunks--;
      e.fine.geometry.dispose();
      this.group.remove(e.fine);
      e.fine = null;
    }
    if (e.strewn) {
      e.strewn.geometry.dispose();
      this.group.remove(e.strewn);
      e.strewn = null;
    }
    e.fineDone = false;
  }

  /** The chunk's faces in relief, and what lies on its ground. Its cells have been gathered. */
  private makeFine(ch: Chunk, e: Entry): void {
    e.fineDone = true;
    if (!this.tiles || !e.rock) return;
    const x0 = ch.cx * CS, y0 = ch.cy * CS, z0 = ch.cz * CS;
    const r = meshRelief(this.pb, this.pl, x0, y0, z0, this.world.dig.count[ch.index] ? this.world.dig.bits[ch.index] : null, this.tiles, this.lib.scatter);
    if (r.tris === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('aPos', new THREE.BufferAttribute(r.pos, 4));
    geo.setAttribute('aOff', new THREE.BufferAttribute(r.off, 4));
    geo.setAttribute('aCol', new THREE.BufferAttribute(r.col, 4, true));
    geo.setAttribute('aLit', new THREE.BufferAttribute(r.lit, 4, true));
    geo.setIndex(new THREE.BufferAttribute(r.index, 1));
    geo.boundingSphere = SPHERE;
    const m = new THREE.Mesh(geo, this.reliefMat!);
    m.position.set(x0, y0, z0);
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    m.userData.tris = r.tris;
    this.fineTris += r.tris;
    this.fineChunks++;
    this.group.add(m);
    e.fine = m;
    if (r.sPos) {
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(r.sPos, 3));
      sg.setAttribute('normal', new THREE.BufferAttribute(r.sNor!, 4, true));
      sg.setAttribute('color', new THREE.BufferAttribute(r.sCol!, 4, true));
      sg.setAttribute('aLit', new THREE.BufferAttribute(r.sLit!, 4, true));
      sg.boundingSphere = SPHERE_PROPS;
      const s = new THREE.Mesh(sg, this.strewnMat!);
      s.position.set(x0, y0, z0);
      s.matrixAutoUpdate = false;
      s.updateMatrix();
      this.group.add(s);
      e.strewn = s;
    }
  }

  /** Remake every picture that is out of date, however long it takes. */
  flush(): void {
    for (const ci of this.world.dirty) {
      const ch = this.world.chunks[ci];
      if (ch) this.remesh(ch);
    }
    this.world.dirty.clear();
    this.flushCaps();
  }

  /** How many chunks near the eye are still to be made in relief. (As of the last time the pictures were remade.) */
  fineLeft = 0;

  /** Remake pictures for a few milliseconds, nearest the camera first. */
  update(cx: number, cy: number, cz: number, budgetMs: number): void {
    const dirty = this.world.dirty;
    const t0 = performance.now();
    if (dirty.size > 0) {
      const list = Array.from(dirty);
      const dist = new Float32Array(list.length);
      for (let i = 0; i < list.length; i++) {
        const ci = list[i];
        const x = (ci % CX) * CS + 16 - cx, z = (((ci / CX) | 0) % CZ) * CS + 16 - cz, y = ((ci / (CX * CZ)) | 0) * CS + 16 - cy;
        dist[i] = x * x + y * y + z * z;
      }
      let done = 0;
      while (done < list.length) {
        let best = -1, bd = Infinity;
        for (let i = 0; i < list.length; i++) {
          if (dist[i] < bd) {
            bd = dist[i];
            best = i;
          }
        }
        if (best < 0) break;
        dist[best] = Infinity;
        const ci = list[best];
        dirty.delete(ci);
        const ch = this.world.chunks[ci];
        if (ch) this.remesh(ch);
        done++;
        if (performance.now() - t0 > budgetMs) break;
      }
    }
    this.flushCaps();
    // What is too far to see, or wholly above the cut, is not drawn at all.
    const far2 = this.far * this.far;
    const cut = this.cut;
    const fine = this.fine, fine2 = fine * fine, keep2 = (fine + FINE_KEEP) * (fine + FINE_KEEP);
    let drawn = 0;
    // The nearest chunk that is to be drawn in relief and has not been made so yet.
    let next = -1, nd = Infinity, fineLeft = 0;
    for (const [ci, e] of this.entries) {
      const x = (ci % CX) * CS + 16 - cx, z = (((ci / CX) | 0) % CZ) * CS + 16 - cz, y = e.cy * CS + 16 - cy;
      const vis = x * x + y * y + z * z < far2 && (cut === null || e.cy * CS <= cut);
      if (fine > 0) {
        // How far the nearest of it is from the eye: within the reach of the relief, all of it is drawn so.
        const ax = Math.max(0, Math.abs(x) - 16), ay = Math.max(0, Math.abs(y) - 16), az = Math.max(0, Math.abs(z) - 16);
        const d2 = ax * ax + ay * ay + az * az;
        if (d2 < fine2 && vis) e.near = true;
        else if (d2 > keep2 || !vis) e.near = false;
        if (!e.near) {
          if (e.fineDone) this.dropFine(e);
        } else if (!e.fineDone && e.rock && !dirty.has(ci)) {
          fineLeft++;
          if (d2 < nd) {
            nd = d2;
            next = ci;
          }
        }
      }
      if (e.rock) {
        e.rock.visible = vis && !e.fine;
        if (vis) drawn++;
      }
      if (e.fine) e.fine.visible = vis;
      if (e.strewn) e.strewn.visible = vis;
      if (e.props) e.props.visible = vis;
    }
    this.drawn = drawn;
    this.fineLeft = fineLeft;
    // One more chunk in relief each frame there is time for it: as the eye moves, they come in one by one.
    if (next >= 0 && performance.now() - t0 < budgetMs) {
      const ch = this.world.chunks[next], e = this.entries.get(next);
      if (ch && e) {
        this.gather(ch);
        this.makeFine(ch, e);
        if (e.fine && e.rock) {
          e.fine.visible = e.rock.visible;
          if (e.strewn) e.strewn.visible = e.rock.visible;
          e.rock.visible = false;
        }
      }
    }
  }

  // ---- the cut ---------------------------------------------------------------------------------------
  // Seen from above with the mountain cut open at a level, the rock the cut passes through has to be
  // closed over, or one would look down into the inside of it.

  setCut(level: number | null): void {
    if (level === this.cut) return;
    this.cut = level;
    for (const m of this.caps.values()) {
      m.geometry.dispose();
      this.group.remove(m);
    }
    this.caps.clear();
    this.capDirty.clear();
    if (level !== null) for (let i = 0; i < CX * CZ; i++) this.capDirty.add(i);
  }

  private flushCaps(): void {
    if (this.capDirty.size === 0 || this.cut === null) return;
    const L = this.cut, w = this.world;
    const cyA = Math.min(CY - 1, Math.max(0, (L - 1) >> 5)), cyB = Math.min(CY - 1, L >> 5);
    for (const col of this.capDirty) {
      const cx = col % CX, cz = (col / CX) | 0;
      const old = this.caps.get(col);
      if (old) {
        old.geometry.dispose();
        this.group.remove(old);
        this.caps.delete(col);
      }
      const a = w.chunks[(cyA * CZ + cz) * CX + cx], b = w.chunks[(cyB * CZ + cz) * CX + cx];
      const runs: number[] = [];
      if (!a && !b) {
        if (w.kind[(cyA * CZ + cz) * CX + cx] !== K_SKY && w.kind[(cyB * CZ + cz) * CX + cx] !== K_SKY) runs.push(0, 0, CS, CS);
      } else {
        // Row by row, runs of cells that are rock both under the cut and over it; rows that match are joined.
        const x0 = cx * CS, z0 = cz * CS;
        let prev: number[] = [];
        let open: number[] = [];
        for (let z = 0; z <= CS; z++) {
          const row: number[] = [];
          if (z < CS) {
            let start = -1;
            for (let x = 0; x <= CS; x++) {
              const solid = x < CS && OPAQUE[w.get(x0 + x, L - 1, z0 + z)] === 1 && OPAQUE[w.get(x0 + x, L, z0 + z)] === 1;
              if (solid && start < 0) start = x;
              if (!solid && start >= 0) {
                row.push(start, x);
                start = -1;
              }
            }
          }
          const same = row.length === prev.length && row.every((v, i) => v === prev[i]);
          if (!same) {
            for (let i = 0; i < open.length; i += 3) runs.push(open[i], open[i + 2], open[i + 1], z);
            open = [];
            for (let i = 0; i < row.length; i += 2) open.push(row[i], row[i + 1], z);
            prev = row;
          }
        }
      }
      if (runs.length === 0) continue;
      const quads = runs.length / 4;
      const pos = new Uint8Array(quads * 16), colr = new Uint8Array(quads * 16), lit = new Uint8Array(quads * 16);
      for (let q = 0; q < quads; q++) {
        const xa = runs[q * 4], za = runs[q * 4 + 1], xb = runs[q * 4 + 2], zb = runs[q * 4 + 3];
        // Corners in the order of a top face: along z, then along x.
        const cs = [xa, za, xa, zb, xb, zb, xb, za];
        for (let c = 0; c < 4; c++) {
          const o = (q * 4 + c) * 4;
          pos[o] = cs[c * 2];
          pos[o + 1] = 0;
          pos[o + 2] = cs[c * 2 + 1];
          pos[o + 3] = 2;
          colr[o + 3] = KIND.cap;
          lit[o + 3] = 255;
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('aPos', new THREE.BufferAttribute(pos, 4));
      geo.setAttribute('aCol', new THREE.BufferAttribute(colr, 4, true));
      geo.setAttribute('aLit', new THREE.BufferAttribute(lit, 4, true));
      geo.setIndex(indexFor(quads));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(16, 0, 16), 23);
      const m = new THREE.Mesh(geo, this.rockMat);
      m.position.set(cx * CS, L, cz * CS);
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      this.group.add(m);
      this.caps.set(col, m);
    }
    this.capDirty.clear();
  }

  dispose(): void {
    for (const e of this.entries.values()) {
      e.rock?.geometry.dispose();
      e.props?.geometry.dispose();
      e.fine?.geometry.dispose();
      e.strewn?.geometry.dispose();
    }
    for (const m of this.caps.values()) m.geometry.dispose();
    this.entries.clear();
    this.caps.clear();
    this.group.clear();
    this.rockMat.dispose();
    this.propMat.dispose();
    this.reliefMat?.dispose();
    this.strewnMat?.dispose();
  }
}
