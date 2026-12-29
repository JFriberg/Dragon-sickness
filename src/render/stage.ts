// The picture as a whole: the renderer, the sky, the hour of the day, and the weather of wherever the
// camera happens to be - open daylight, or the dark under the mountain.
import * as THREE from 'three';
import { DAY, GROUND, WX, WZ } from '../sim/config';
import { FALLS, PEAK_TOP, PEAK_X, PEAK_Z, type Gen } from '../sim/gen';
import { hash2 } from '../sim/rng';
import { Lamps } from './lamps';
import { KIND } from './mesher';
import { SKY, U, cloudMaterial, fallMaterial, modelMaterial, skyMaterial, terrainMaterial } from './shaders';

export type Quality = 'low' | 'medium' | 'high';

export interface QualityDef {
  /** The most device pixels drawn per CSS pixel, and a further scale on that. */
  maxRatio: number;
  scale: number;
  detail: boolean;
  /** How far is drawn in the open and under the mountain, and how thick the dark is. */
  farOut: number;
  farIn: number;
  fogIn: number;
  /** Milliseconds a frame spent remaking chunk pictures. */
  meshMs: number;
  /**
   * How far from the eye the cells are drawn in relief, with what lies on the ground (see `relief.ts`); beyond
   * it their faces are flat, as they are everywhere where this is nought.
   */
  fine: number;
  dust: number;
  /** How many puffs of cloud. */
  clouds: number;
}

export const QUALITY: Record<Quality, QualityDef> = {
  low: { maxRatio: 1, scale: 0.75, detail: false, farOut: 360, farIn: 130, fogIn: 0.021, meshMs: 3, fine: 0, dust: 0, clouds: 34 },
  medium: { maxRatio: 1.25, scale: 1, detail: true, farOut: 460, farIn: 220, fogIn: 0.0125, meshMs: 5, fine: 84, dust: 220, clouds: 64 },
  high: { maxRatio: 2, scale: 1, detail: true, farOut: 560, farIn: 320, fogIn: 0.0085, meshMs: 7, fine: 116, dust: 500, clouds: 96 },
};

/** How much of a day and a night is day: the game keeps the hour, and says when night falls. */
const DAY_PART = DAY.light;

const cTmp = new THREE.Color();
const mix3 = (out: THREE.Color, a: readonly number[], b: readonly number[], t: number): THREE.Color => out.setRGB(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(55, 1, 0.12, 1400);
  readonly sky: THREE.Mesh;
  private readonly skirt = new THREE.Group();
  private readonly clouds: THREE.InstancedMesh;
  private falls: THREE.Mesh | null = null;
  private readonly fallMat = fallMaterial();
  /** The light the dwarfs carry. */
  readonly lamps = new Lamps();
  quality: Quality;
  def: QualityDef;
  /** How open to the sky the camera is, 0..1, eased. */
  open = 1;
  /** Hours into the day, 0..1 (0 is sunrise): the game's own hour, given anew every frame. */
  dayPhase = DAY.start;
  /** How much daylight there is, 0..1: for whoever wants to know if it is night. */
  daylight = 1;

  constructor(readonly canvas: HTMLCanvasElement, quality: Quality) {
    this.quality = quality;
    this.def = QUALITY[quality];
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'high-performance', alpha: false, stencil: false });
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.autoClear = true;
    this.renderer.sortObjects = true;
    this.scene.matrixAutoUpdate = false;

    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), skyMaterial());
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // The plain beyond the edge of the world: four great sheets of turf round it.
    const mat = terrainMaterial(false);
    const far = 2600;
    const sheet = (x: number, z: number, sx: number, sz: number): void => {
      const geo = new THREE.BufferGeometry();
      // One face, pointing up: corners along z, then along x.
      geo.setAttribute('aPos', new THREE.BufferAttribute(new Uint8Array([0, 0, 0, 2, 0, 0, 1, 2, 1, 0, 1, 2, 1, 0, 0, 2]), 4));
      const col = new Uint8Array(16), lit = new Uint8Array(16);
      for (let i = 0; i < 4; i++) {
        col.set([0x56, 0x7a, 0x40, KIND.grass], i * 4);
        lit.set([255, 0, 0, 255], i * 4);
      }
      geo.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true));
      geo.setAttribute('aLit', new THREE.BufferAttribute(lit, 4, true));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, GROUND, z);
      m.scale.set(sx, 1, sz);
      m.frustumCulled = false;
      this.skirt.add(m);
    };
    sheet(-far, -far, far, far * 2 + WZ);
    sheet(WX, -far, far, far * 2 + WZ);
    sheet(0, -far, WX, far);
    sheet(0, WZ, WX, far);
    this.scene.add(this.skirt);
    this.farHills();
    this.clouds = this.makeClouds();
    this.scene.add(this.clouds);
    this.resize();
  }

  /** Green hills beyond the edge of the world, to either side and before the mountain: they give it its size. */
  private farHills(): void {
    const mat = modelMaterial();
    const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
    const RINGS = 7, SEG = 22;
    const hill = (cx: number, cz: number, rad: number, high: number, seed: number): void => {
      const base = pos.length / 3;
      const lean = (hash2(seed, 3, 5) - 0.5) * 0.5;
      for (let r = 0; r <= RINGS; r++) {
        const t = r / RINGS;
        // A bump with a wide foot.
        const y = high * Math.pow(Math.cos((t * Math.PI) / 2), 1.6);
        for (let k = 0; k < SEG; k++) {
          const a = (k / SEG) * Math.PI * 2;
          const wob = 0.82 + 0.36 * hash2(seed * 7 + k, r, 9) * t;
          const px = Math.cos(a) * rad * t * wob * (1 + lean), pz = Math.sin(a) * rad * t * wob;
          pos.push(cx + px, GROUND - 0.5 + y, cz + pz);
          const sl = (high / rad) * 1.6 * Math.sin((t * Math.PI) / 2);
          const nl = Math.hypot(sl, 1);
          nor.push((Math.cos(a) * sl) / nl, 1 / nl, (Math.sin(a) * sl) / nl);
          // Meadow, with woods lying dark on it.
          const wood = hash2(seed * 13 + ((k / 2) | 0), (r / 2) | 0, 11) < 0.42 ? 0.62 : 1;
          const v = (0.86 + 0.24 * hash2(seed * 3 + k, r, 13)) * wood;
          col.push(0.13 * v, 0.27 * v, 0.085 * v);
        }
      }
      for (let r = 0; r < RINGS; r++) {
        for (let k = 0; k < SEG; k++) {
          const a = base + r * SEG + k, b = base + r * SEG + ((k + 1) % SEG), c = a + SEG, d = b + SEG;
          idx.push(a, b, c, b, d, c);
        }
      }
    };
    // None stands as high as a fifth of the mountain, and none between the camp and the peak.
    let n = 0;
    for (let i = 0; i < 46; i++) {
      const a = hash2(i, 1, 21) * Math.PI * 2;
      const dist = 150 + 520 * hash2(i, 2, 21);
      const cx = WX / 2 + Math.cos(a) * (WX / 2 + dist), cz = WZ / 2 + Math.sin(a) * (WZ / 2 + dist) * 0.9 + 60;
      const rad = 70 + 150 * hash2(i, 3, 21);
      if (cx > -rad && cx < WX + rad && cz > -rad && cz < WZ + rad) continue;
      hill(cx, cz, rad, 12 + 30 * hash2(i, 4, 21), i + 1);
      n++;
    }
    if (n === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('surf', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    this.skirt.add(m);
  }

  /**
   * Water coming down the mountain to either side of the gate's face, the pools it falls into and the
   * mist over them. Each cell's width of it lies on the rock it runs over, step by step, and drops where
   * the rock does.
   */
  setLand(gen: Gen): void {
    if (this.falls) {
      this.scene.remove(this.falls);
      this.falls.geometry.dispose();
    }
    const pos: number[] = [], flow: number[] = [], idx: number[] = [];
    const puff = this.clouds.geometry.getAttribute('iPuff') as THREE.InstancedBufferAttribute;
    const look = this.clouds.geometry.getAttribute('iLook') as THREE.InstancedBufferAttribute;
    const LIFT = 0.05;
    FALLS.forEach((f, fi) => {
      let land = 0;
      for (let i = 0; i < f.w; i++) {
        const x = f.x + i;
        const u0 = -1 + (2 * i) / f.w, u1 = -1 + (2 * (i + 1)) / f.w;
        // Across the top of each column to its edge, and down its face to the next.
        let z = f.z, h = gen.heightAt(x, z);
        const pts: number[] = [z, h];
        for (let k = 0; k < 80 && h > GROUND && z < WZ - 2; k++) {
          pts.push(z + 1, h);
          // Water does not climb: where the rock rises in its way it goes under, and comes out beyond.
          const hn = Math.max(GROUND, Math.min(h, gen.heightAt(x, z + 1)));
          if (hn < h) pts.push(z + 1, hn);
          z++;
          h = hn;
        }
        land += z;
        let v = 0;
        const base = pos.length / 3;
        for (let j = 0; j < pts.length; j += 2) {
          if (j > 0) v += Math.abs(pts[j] - pts[j - 2]) + Math.abs(pts[j + 1] - pts[j - 1]);
          const well = Math.min(1, v / 3);
          pos.push(x, pts[j + 1] + LIFT, pts[j] + LIFT, x + 1, pts[j + 1] + LIFT, pts[j] + LIFT);
          flow.push(u0, v, 0, well, u1, v, 0, well);
          if (j > 0) {
            const a = base + j - 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          }
        }
      }
      land /= f.w;
      // The pool: an oval of water lying on the ground, with the fall coming down near its far edge.
      const cx = f.x + f.w / 2, cz = land + 2.0, rx = 5.4, rz = 3.7, y = GROUND + 0.07;
      const b = pos.length / 3;
      pos.push(cx - rx, y, cz - rz, cx + rx, y, cz - rz, cx + rx, y, cz + rz, cx - rx, y, cz + rz);
      flow.push(-1, -1, 1, 1, 1, -1, 1, 1, 1, 1, 1, 1, -1, 1, 1, 1);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      // Mist standing over where it comes down.
      for (let j = 0; j < 3; j++) {
        const i = fi * 3 + j;
        puff.setXYZW(i, cx + (j - 1) * 1.7, GROUND + 2.0 + 1.5 * j, land + 0.9 + 0.4 * j, 5.5 + 1.2 * j);
        look.setXYZW(i, 3.1 + i * 1.7, 0.8, 0.46 - 0.07 * j, i * 2.1);
      }
    });
    puff.needsUpdate = true;
    look.needsUpdate = true;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aFlow', new THREE.Float32BufferAttribute(flow, 4));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    this.falls = new THREE.Mesh(geo, this.fallMat);
    this.falls.renderOrder = 20;
    this.scene.add(this.falls);
  }

  /** Cloud lying round the mountain's shoulders, loose cloud further off, and mist in the low ground. */
  private makeClouds(): THREE.InstancedMesh {
    const MAX = 96, MIST = FALLS.length * 3;
    const quad = new THREE.BufferGeometry();
    quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    quad.setIndex([0, 1, 2, 0, 2, 3]);
    const puff = new Float32Array(MAX * 4), look = new Float32Array(MAX * 4);
    for (let i = 0; i < MAX; i++) {
      const h1 = hash2(i, 1, 33), h2 = hash2(i, 2, 33), h3 = hash2(i, 3, 33), h4 = hash2(i, 4, 33);
      const a = h1 * Math.PI * 2;
      let x: number, y: number, z: number, size: number, tall: number, thick: number;
      // The first few are the mist over the falls, and are put there when the land is known.
      const kind = i < MIST ? -1 : (i - MIST) % 8;
      if (kind < 0) {
        x = z = 0;
        y = -1000;
        size = 1;
        tall = thick = 0;
      } else if (kind < 5) {
        // A ring of it round the mountain, a little under half way up: the peak stands out of it.
        const up = 78 + 62 * h2;
        const rad = 30 + (1 - up / PEAK_TOP) * 62 + 30 * h3;
        x = PEAK_X + Math.cos(a) * rad * 1.15;
        z = PEAK_Z + Math.sin(a) * rad * (Math.sin(a) > 0 ? 1.25 : 0.8);
        y = GROUND + up;
        size = 26 + 30 * h4;
        tall = 0.36 + 0.2 * h3;
        thick = 0.5 + 0.3 * h2;
      } else if (kind < 7) {
        // Loose cloud, further off and higher.
        const rad = 150 + 260 * h3;
        x = PEAK_X + Math.cos(a) * rad;
        z = PEAK_Z + 40 + Math.sin(a) * rad;
        y = GROUND + 120 + 120 * h2;
        size = 50 + 60 * h4;
        tall = 0.3 + 0.16 * h2;
        thick = 0.45 + 0.3 * h4;
      } else {
        // Mist, low in the land before the mountain and along its foot.
        const rad = 95 + 150 * h3;
        x = PEAK_X + Math.cos(a) * rad * 1.2;
        z = PEAK_Z + 60 + Math.abs(Math.sin(a)) * rad;
        y = GROUND + 5 + 9 * h2;
        size = 36 + 40 * h4;
        tall = 0.16 + 0.08 * h2;
        thick = 0.2 + 0.14 * h4;
      }
      puff.set([x, y, z, size], i * 4);
      look.set([h1 * 10 + i, tall, thick, h2 * 6.283], i * 4);
    }
    quad.setAttribute('iPuff', new THREE.InstancedBufferAttribute(puff, 4));
    quad.setAttribute('iLook', new THREE.InstancedBufferAttribute(look, 4));
    const m = new THREE.InstancedMesh(quad, cloudMaterial(), MAX);
    m.frustumCulled = false;
    m.renderOrder = 30;
    m.count = this.def.clouds;
    return m;
  }

  setQuality(q: Quality): void {
    this.quality = q;
    this.def = QUALITY[q];
    this.clouds.count = this.def.clouds;
    this.resize();
  }

  resize(): void {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, this.def.maxRatio) * this.def.scale;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  }

  /**
   * Set the hour and the weather. `sky` is how much daylight reaches the camera (0..1); `cut` the level
   * the world is cut open at, or null; `lamp` where the lantern of the one who looks is, if it is lit.
   */
  frame(time: number, dt: number, sky: number, cut: number | null, lamp: THREE.Vector3 | null): void {
    U.uTime.value = time;
    this.open += (sky - this.open) * Math.min(1, dt * 3);
    const open = this.open;

    // The sun goes over from east to west by way of the south, so that it shines on the gate.
    const p = this.dayPhase;
    const day = p < DAY_PART;
    const a = day ? (p / DAY_PART) * Math.PI : Math.PI + ((p - DAY_PART) / (1 - DAY_PART)) * Math.PI;
    const sun = SKY.uSkySun.value.set(Math.cos(a) * 0.82, Math.sin(a) * 0.86, Math.sin(a) * 0.42 + 0.3).normalize();
    const el = sun.y;
    const dayK = THREE.MathUtils.smoothstep(el, -0.1, 0.22);
    const dusk = THREE.MathUtils.smoothstep(el, -0.25, 0.05) * (1 - THREE.MathUtils.smoothstep(el, 0.1, 0.5));
    this.daylight = dayK;
    U.uDay.value = dayK;
    // By night the light is the moon's, from the other side of the sky.
    if (el > -0.02) U.uSunDir.value.copy(sun);
    else U.uSunDir.value.copy(sun).multiplyScalar(-1);
    if (U.uSunDir.value.y < 0.12) U.uSunDir.value.setY(0.12).normalize();
    // A golden sun and a soft blue shade: the land is green and the air has a haze in it.
    mix3(U.uSun.value, [0.085, 0.12, 0.21], [1.06, 0.93, 0.7], dayK);
    U.uSun.value.lerp(cTmp.setRGB(1.3, 0.62, 0.3), dusk * 0.7);
    mix3(U.uSkyAmb.value, [0.04, 0.055, 0.1], [0.27, 0.34, 0.45], dayK);
    mix3(SKY.uZenith.value, [0.006, 0.01, 0.03], [0.1, 0.24, 0.5], dayK);
    mix3(SKY.uHorizon.value, [0.03, 0.045, 0.085], [0.5, 0.62, 0.68], dayK);
    SKY.uHorizon.value.lerp(cTmp.setRGB(0.98, 0.54, 0.32), dusk * 0.75);
    SKY.uZenith.value.lerp(cTmp.setRGB(0.24, 0.2, 0.42), dusk * 0.5);
    SKY.uSunCol.value.setRGB(1.0, 0.86 - dusk * 0.3, 0.62 - dusk * 0.35);
    SKY.uNight.value = 1 - dayK;
    mix3(SKY.uRidge.value, [0.012, 0.018, 0.035], [0.17, 0.27, 0.3], dayK);

    // Fog: the haze of distance in the open, the dark under the mountain.
    const d = this.def;
    cTmp.copy(SKY.uHorizon.value);
    U.uFogCol.value.setRGB(0.0025, 0.003, 0.005).lerp(cTmp, open);
    U.uFogDen.value = cut !== null ? 0.0012 : d.fogIn + (0.00135 - d.fogIn) * open;
    this.camera.far = 1400;
    // What there is to see by where no light reaches: next to nothing, unless the mountain is cut open to look in.
    if (cut !== null) U.uAmbient.value.setRGB(0.085, 0.092, 0.115);
    else U.uAmbient.value.setRGB(0.011, 0.013, 0.019);
    U.uCut.value = cut === null ? 1e9 : cut;
    this.skirt.visible = cut === null || cut >= GROUND;
    this.sky.visible = cut === null;
    this.clouds.visible = cut === null && open > 0.02;
    if (cut !== null) this.renderer.setClearColor(0x020203, 1);
    // The lantern of the one who looks: warm, and it reaches a good way down a tunnel.
    const c = this.camera.position;
    if (lamp) U.uWisp.value.set(lamp.x, lamp.y, lamp.z, 26 * (1 - open * dayK * 0.9));
    else U.uWisp.value.set(c.x, c.y, c.z, 0);
    U.uWispCol.value.setRGB(1.25, 0.74, 0.34);
    this.sky.position.copy(c);
    this.sky.scale.setScalar(900);
    this.sky.updateMatrixWorld();
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
