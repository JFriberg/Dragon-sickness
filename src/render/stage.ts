// The picture as a whole: the renderer, the sky, the hour of the day, and the weather of wherever the
// camera happens to be - open daylight, or the dark under the mountain.
import * as THREE from 'three';
import { GROUND, WX, WZ } from '../sim/config';
import { KIND } from './mesher';
import { SKY, U, skyMaterial, terrainMaterial } from './shaders';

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
  dust: number;
}

export const QUALITY: Record<Quality, QualityDef> = {
  low: { maxRatio: 1, scale: 0.75, detail: false, farOut: 340, farIn: 130, fogIn: 0.021, meshMs: 3, dust: 0 },
  medium: { maxRatio: 1.25, scale: 1, detail: true, farOut: 460, farIn: 220, fogIn: 0.0125, meshMs: 5, dust: 220 },
  high: { maxRatio: 2, scale: 1, detail: true, farOut: 560, farIn: 320, fogIn: 0.0085, meshMs: 7, dust: 500 },
};

/** A day and a night, in seconds; and how much of it is day. */
const DAY_LEN = 1500;
const DAY_PART = 0.72;

const cTmp = new THREE.Color();
const mix3 = (out: THREE.Color, a: readonly number[], b: readonly number[], t: number): THREE.Color => out.setRGB(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(55, 1, 0.12, 1400);
  readonly sky: THREE.Mesh;
  private readonly skirt = new THREE.Group();
  quality: Quality;
  def: QualityDef;
  /** How open to the sky the camera is, 0..1, eased. */
  open = 1;
  /** Hours into the day, 0..1 (0 is sunrise). */
  dayPhase = 0.12;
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
    this.resize();
  }

  setQuality(q: Quality): void {
    this.quality = q;
    this.def = QUALITY[q];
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
   * the world is cut open at, or null; `lamp` whether a light goes with the camera.
   */
  frame(time: number, dt: number, sky: number, cut: number | null, lamp: boolean): void {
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
    // By night the light is the moon's, from the other side of the sky.
    if (el > -0.02) U.uSunDir.value.copy(sun);
    else U.uSunDir.value.copy(sun).multiplyScalar(-1);
    if (U.uSunDir.value.y < 0.12) U.uSunDir.value.setY(0.12).normalize();
    mix3(U.uSun.value, [0.085, 0.12, 0.21], [0.98, 0.9, 0.76], dayK);
    U.uSun.value.lerp(cTmp.setRGB(1.25, 0.62, 0.3), dusk * 0.7);
    mix3(U.uSkyAmb.value, [0.04, 0.055, 0.1], [0.24, 0.31, 0.46], dayK);
    mix3(SKY.uZenith.value, [0.006, 0.01, 0.03], [0.085, 0.2, 0.47], dayK);
    mix3(SKY.uHorizon.value, [0.03, 0.045, 0.085], [0.4, 0.53, 0.66], dayK);
    SKY.uHorizon.value.lerp(cTmp.setRGB(0.95, 0.5, 0.3), dusk * 0.75);
    SKY.uZenith.value.lerp(cTmp.setRGB(0.22, 0.2, 0.42), dusk * 0.5);
    SKY.uSunCol.value.setRGB(1.0, 0.86 - dusk * 0.3, 0.62 - dusk * 0.35);
    SKY.uNight.value = 1 - dayK;
    mix3(SKY.uRidge.value, [0.012, 0.018, 0.035], [0.16, 0.22, 0.32], dayK);

    // Fog: the haze of distance in the open, the dark under the mountain.
    const d = this.def;
    cTmp.copy(SKY.uHorizon.value);
    U.uFogCol.value.setRGB(0.0025, 0.003, 0.005).lerp(cTmp, open);
    U.uFogDen.value = cut !== null ? 0.0012 : d.fogIn + (0.0013 - d.fogIn) * open;
    this.camera.far = 1400;
    // What there is to see by where no light reaches: next to nothing, unless the mountain is cut open to look in.
    if (cut !== null) U.uAmbient.value.setRGB(0.085, 0.092, 0.115);
    else U.uAmbient.value.setRGB(0.011, 0.013, 0.019);
    U.uCut.value = cut === null ? 1e9 : cut;
    this.skirt.visible = cut === null || cut >= GROUND;
    this.sky.visible = cut === null;
    if (cut !== null) this.renderer.setClearColor(0x020203, 1);
    // The light that goes with the camera, under the mountain.
    const c = this.camera.position;
    U.uWisp.value.set(c.x, c.y, c.z, lamp ? 15 * (1 - open * 0.85) : 0);
    this.sky.position.copy(c);
    this.sky.scale.setScalar(900);
    this.sky.updateMatrixWorld();
  }

  /** Move the hour on. */
  advance(dt: number): void {
    this.dayPhase = (this.dayPhase + dt / DAY_LEN) % 1;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
