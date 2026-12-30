// The opening: how a king and the five who would not leave him came up the valley to this mountain, chose
// it, and put their picks to it - played before a new game begins. It ends in a lesson: a mouse, shown on
// the picture, opens Dig and marks four blocks of the rock, and the dwarfs dig them. Then the game begins
// where it always began: the cleft cut, the dwarfs on the road before it, the king in its mouth.
//
// Nothing in it is lived by the game - the game stands still under it, as it does behind its title. The
// figures are the game's own dwarfs, put where the scene has them for as long as it runs and put back at
// the end; the cleft is the game's own, cut a cell at a time (`Game.openCleft`).
import * as THREE from 'three';
import type { ActorsView, Slab } from './render/actors';
import { GATE_X, GATE_Z, GROUND } from './sim/config';
import { A_DIG, A_IDLE, A_WALK, Game, type Dwarf } from './sim/game';
import type { Marker } from './ui/marker';

/** What the scene needs of the rest: where to put its page, the camera it is seen through, and what it may ask for. */
export interface OpeningStage {
  ui: HTMLElement;
  canvas: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  game: Game;
  actors: ActorsView;
  marker: Marker;
  /** A pick lands on the rock, at a place. */
  pick(x: number, y: number, z: number): void;
  /** A click of the mouse that is shown. */
  click(): void;
  /** Through the dark: the change is made while nothing is seen. */
  dark(change: () => void): void;
  /** It is over: the game begins. */
  done(): void;
}

const G = GROUND;
/** The middle of the cleft, across it; and the face of the cliff. */
const CX = GATE_X, FACE = GATE_Z;
/** How fast they walk, cells a second. */
const WALK = 2.9;
/** The colour a dig is marked in. */
const AMBER: [number, number, number] = [1.0, 0.66, 0.2];
const smooth = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The times of it, in seconds: when they are seen from near, halt, when the king walks on alone, speaks, when they go up to the rock, begin on it, and when the lesson begins. */
const T = { near: 5.0, halt: 8.4, alone: 8.7, speak: 11.3, toRock: 13.4, dig: 15.2, show: 21.2 };
/** When each of the first four blocks is out. */
const FIRST = [16.5, 17.7, 18.9, 20.1];
/** The lesson, in seconds from where it begins: the mouse comes, clicks Dig, clicks Flat, presses on the rock, lets go, clicks; they go in; each block is out; the tool is put down. */
const L = { mouse: 1.5, dig: 2.6, flat: 4.0, press: 5.9, drop: 7.3, set: 8.3, go: 8.7, out: [10.9, 12.0, 13.1, 14.2], end: 14.7 };

/** Where the five walk behind the king, coming up the valley: so far to his side, and so far behind. */
const FILE = [[-1.05, 1.7], [1.1, 2.0], [-0.35, 3.4], [1.0, 4.1], [-1.25, 5.2]];
/** Where the king halts, on the road; and how much nearer to him they close up as they come to a stand behind him. */
const HALT_Z = 155.6, CLOSE = 0.72;
/** Where they stand at the rock: two to dig beside the king, and three to look on. */
const AT_ROCK = [[127.5, FACE + 0.72], [125.5, 147.7], [126.3, 149.2], [124.8, 149.4], [129.4, 151.6]];
/** And for the lesson: two stand by, one to each side of what was cut; the others, and the king, to the right of it. */
const STAND_BY = [[126.3, FACE + 0.85], [129.6, FACE + 0.85], [131.1, 147.5], [131.9, 148.5], [131.2, 149.5]];
const KING_BY = [130.3, 147.1];

interface Kept {
  rx: number; ry: number; rz: number; ox: number; oy: number; oz: number; face: number; act: number; swing: number; turn: number; rest: number;
}

export class Opening {
  /** Seconds it has run; and whether the lesson has begun, and since when. */
  private t = 0;
  private shown = -1;
  private over = false;
  /** On its way through the dark, to the lesson: nothing more is asked of it until it is there. */
  private leaving = false;
  /** How many cells of the cleft are cut. */
  private cut = 0;
  private readonly kept: Kept[] = [];
  private readonly keptKing: { x: number; y: number; z: number; face: number; stride: number; pace: number };
  private readonly fov: number;
  /** The page of it: the two dark bands, the line of words, the way past it, the lesson and the mouse. */
  private readonly root: HTMLElement;
  private readonly cap: HTMLElement;
  private readonly card: HTMLElement;
  private readonly mouse: HTMLElement;
  private readonly steps: HTMLElement[] = [];
  private readonly begin: HTMLButtonElement;
  private said = '';
  /** Where the mouse that is shown is, on the screen; whether its button is down; and what it has done of its part. */
  private mx = 0;
  private my = 0;
  private did = 0;
  /** The camera, where a shot gives way to the next without a cut: where it was, and how far it has come. */
  private readonly fromPos = new THREE.Vector3();
  private readonly fromQuat = new THREE.Quaternion();
  private blend = 1;
  private readonly pos = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly quat = new THREE.Quaternion();
  private readonly m = new THREE.Matrix4();
  private readonly v = new THREE.Vector3();
  /** How many blows each pick has landed: a blow sounds as it lands. */
  private readonly blows = new Map<number, number>();

  constructor(private readonly s: OpeningStage) {
    const g = s.game, k = g.king;
    for (const d of g.dwarfs) this.kept.push({ rx: d.rx, ry: d.ry, rz: d.rz, ox: d.ox, oy: d.oy, oz: d.oz, face: d.face, act: d.act, swing: d.swing, turn: d.turn, rest: d.rest });
    this.keptKing = { x: k.x, y: k.y, z: k.z, face: k.face, stride: k.stride, pace: k.pace };
    this.fov = s.camera.fov;

    const el = (tag: string, cls = '', text = ''): HTMLElement => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    };
    const root = (this.root = el('div'));
    root.id = 'opening';
    this.cap = el('div', 'cap');
    const skip = el('button', 'skip');
    skip.innerHTML = 'Skip <kbd>Esc</kbd>';
    skip.onclick = () => this.skip();
    const card = (this.card = el('div', 'card p off'));
    card.append(el('h2', '', 'They dig where you say'));
    const list = el('ol');
    const lines = ['Open <b>Dig</b> <kbd>1</kbd> and take <b>Flat</b> <kbd>1</kbd>', 'Press on the rock, and <b>drag</b> across it', 'Let go, <b>scroll</b> to go deeper, and <b>click</b>', 'The dwarfs come and dig what is marked'];
    for (const line of lines) {
      const li = el('li');
      li.innerHTML = line;
      this.steps.push(li);
      list.append(li);
    }
    card.append(list);
    const begin = (this.begin = el('button', 'on') as HTMLButtonElement);
    begin.innerHTML = 'Begin <kbd>Enter</kbd>';
    begin.onclick = () => this.finish();
    const row = el('div', 'row');
    row.append(begin);
    card.append(row);
    const mouse = (this.mouse = el('div', 'mouse off'));
    mouse.innerHTML = '<i></i><svg viewBox="0 0 24 24" width="36" height="36"><path d="M4 2.5v17.2l4.6-4.3 3.1 6.9 2.7-1.2-3.1-6.8 6.4-.4z" fill="#fff" stroke="#15120e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    root.append(el('div', 'band top'), el('div', 'band bot'), this.cap, card, mouse, skip);
    s.ui.append(root);
    s.ui.classList.add('staged');
    // (They are set where the scene begins before it is first seen.)
    this.update(0);
  }

  // ---- the figures --------------------------------------------------------------------------------------

  private put(d: Dwarf, x: number, z: number): void {
    d.rx = d.ox = x;
    d.rz = d.oz = z;
    d.ry = d.oy = G;
    d.turn = 0;
  }

  /** One of them goes towards a place, a frame's worth: true when it stands there. */
  private go(d: Dwarf, x: number, z: number, dt: number, speed = WALK): boolean {
    const dx = x - d.rx, dz = z - d.rz, far = Math.hypot(dx, dz), step = speed * dt;
    if (far <= Math.max(step, 0.02)) {
      this.put(d, x, z);
      d.act = A_IDLE;
      return true;
    }
    this.put(d, d.rx + (dx / far) * step, d.rz + (dz / far) * step);
    d.face = Math.atan2(dx, dz);
    d.act = A_WALK;
    return false;
  }

  /** And the king, the same. (He looks the other way about from the way a dwarf is said to face.) */
  private kingGo(x: number, z: number, dt: number, speed = WALK): boolean {
    const k = this.s.game.king;
    const dx = x - k.x, dz = z - k.z, far = Math.hypot(dx, dz), step = speed * dt;
    const still = far <= Math.max(step, 0.02);
    if (still) {
      k.x = x;
      k.z = z;
    } else {
      k.x += (dx / far) * step;
      k.z += (dz / far) * step;
      k.face = Math.atan2(dx, dz) + Math.PI;
      k.stride += step;
    }
    k.y = G;
    k.pace += ((still ? 0 : 1) - k.pace) * Math.min(1, dt * 9);
    return still;
  }

  private kingLooks(x: number, z: number): void {
    const k = this.s.game.king;
    k.face = Math.atan2(x - k.x, z - k.z) + Math.PI;
  }

  /** At the rock with its pick: a blow sounds as it lands. */
  private swing(id: number, was: number, now: number, x: number, y: number, z: number): void {
    const n = Math.floor(now * 1.55);
    if (n > Math.floor(was * 1.55) && n !== this.blows.get(id)) {
      this.blows.set(id, n);
      this.s.pick(x, y, z);
    }
  }

  private digs(d: Dwarf, dt: number, z: number): void {
    d.act = A_DIG;
    d.face = Math.PI;
    const was = d.swing;
    d.swing += dt;
    this.swing(d.id, was, d.swing, d.rx, G + 1, z);
  }

  /** So many cells of the cleft are to be cut by now. */
  private cutTo(n: number): void {
    if (n <= this.cut) return;
    this.s.game.openCleft(n - this.cut);
    this.cut = n;
  }

  // ---- once a frame ---------------------------------------------------------------------------------------

  update(dt: number): void {
    if (this.over) return;
    this.t += dt;
    const t = this.t, g = this.s.game, k = g.king, ds = g.dwarfs;
    g.kingAct = -1;
    g.kingRest = 0;
    if (this.shown < 0 && t >= T.show) this.show();
    if (this.shown >= 0) {
      this.lesson(dt);
      return;
    }
    if (t < T.halt) {
      // Up the valley, the king before them: seen first far off, and then where the road passes the foot of the cliff.
      // (The stretch they are first seen on is one with no tree in their way, nor in the camera's.)
      const z = t < T.near ? 197 - t * WALK : Math.max(HALT_Z, HALT_Z + (T.halt - 0.4 - t) * WALK);
      const walking = z > HALT_Z;
      k.x = CX;
      k.z = z;
      k.y = G;
      k.face = 0;
      if (walking) k.stride += WALK * dt;
      k.pace += ((walking ? 1 : 0) - k.pace) * Math.min(1, dt * 9);
      // (They close up on him as he comes to a stand, and spread a little: to see past him.)
      const way = smooth((z - HALT_Z) / 6);
      ds.forEach((d, i) => {
        const [fx, fz] = FILE[i % FILE.length];
        this.put(d, CX + fx * mix(1.2, 1, way), z + fz * mix(CLOSE, 1, way));
        d.face = walking ? Math.PI : Math.atan2(CX - d.rx, FACE - d.rz);
        d.act = walking ? A_WALK : A_IDLE;
      });
      this.say(t > 0.7 && t < T.halt - 0.6 ? 'A king without a hall, and five who would not leave him, came up the valley.' : '');
      return;
    }
    if (t < T.toRock) {
      // He goes on alone, to the foot of it; looks up; and turns to them.
      if (t >= T.alone) {
        const there = this.kingGo(CX + 0.1, 151.2, dt);
        if (there && t < T.speak) k.face = 0;
        if (t >= T.speak) {
          this.kingLooks(CX + 0.2, 157);
          g.kingRest = 1;
        }
      } else k.pace += (0 - k.pace) * Math.min(1, dt * 9);
      for (const d of ds) {
        d.act = A_IDLE;
        d.face = Math.atan2(k.x - d.rx, k.z - d.rz);
      }
      this.say(t > T.speak + 0.2 && t < T.toRock - 0.2 ? '“Here,” said the king. “Under this mountain we make our home.”' : '');
      return;
    }
    // Up to the rock: the king and one of them to dig, the others to look on - and the first four blocks of it.
    const kingThere = this.kingGo(CX + 0.5, FACE + 0.72, dt);
    const digging = t >= T.dig;
    if (kingThere) {
      k.face = 0;
      if (digging) {
        g.kingAct = A_DIG;
        const was = g.kingSwing;
        g.kingSwing += dt;
        this.swing(-1, was, g.kingSwing, k.x, G + 1, FACE - 0.5);
      }
    }
    ds.forEach((d, i) => {
      const at = AT_ROCK[i % AT_ROCK.length];
      // (Not all at once: each sets off a moment after the one before.)
      if (t < T.toRock + i * 0.22) return;
      if (!this.go(d, at[0], at[1], dt)) return;
      if (i === 0 && digging) this.digs(d, dt, FACE - 0.5);
      else d.face = Math.atan2(CX - d.rx, FACE - 1 - d.rz);
    });
    for (let i = 0; i < FIRST.length; i++) if (t >= FIRST[i]) this.cutTo(i + 1);
    this.say(t > T.toRock + 0.6 && t < T.show - 0.5 ? 'And they put their picks to the rock.' : '');
  }

  /** The lesson begins: where the story ends, the camera coming round to it - or, the story skipped, at a cut. */
  private show(far = false): void {
    if (this.shown >= 0) return;
    this.shown = this.t;
    this.cutTo(4);
    this.say('');
    this.fromPos.copy(this.pos);
    this.fromQuat.copy(this.quat);
    this.blend = far ? 1 : 0;
    const g = this.s.game;
    if (far) {
      // (They are set where they stand for it.)
      g.dwarfs.forEach((d, i) => {
        const at = STAND_BY[i % STAND_BY.length];
        this.put(d, at[0], at[1]);
        d.act = A_IDLE;
      });
      g.king.x = KING_BY[0];
      g.king.z = KING_BY[1];
      g.king.y = G;
      g.king.pace = 0;
    }
    this.root.classList.add('show');
    this.card.classList.remove('off');
    this.s.ui.classList.remove('staged');
    const r = this.s.canvas.getBoundingClientRect();
    this.mx = r.width * 0.56;
    this.my = r.height * 0.8;
  }

  /** Where on the screen a place in the world is. */
  private onScreen(x: number, y: number, z: number): [number, number] {
    const r = this.s.canvas.getBoundingClientRect();
    this.v.set(x, y, z).project(this.s.camera);
    return [(this.v.x * 0.5 + 0.5) * r.width, (-this.v.y * 0.5 + 0.5) * r.height];
  }

  /** The middle of a button of the tools that says so, on the screen - or nothing, if there is none. */
  private button(text: string): [number, number] | null {
    for (const b of this.s.ui.querySelectorAll('#tools button')) {
      if (!(b.textContent ?? '').includes(text)) continue;
      const r = b.getBoundingClientRect(), c = this.s.canvas.getBoundingClientRect();
      if (r.width === 0) continue;
      return [r.left - c.left + Math.min(r.width * 0.5, 60), r.top - c.top + r.height * 0.55];
    }
    return null;
  }

  /** The mouse that is shown goes from where it is towards a place, so far of the way as is left by `part` (0..1 of the time it has). */
  private mouseTo(to: [number, number] | null, t0: number, t1: number, ts: number, dt: number): void {
    if (!to || ts < t0) return;
    const left = Math.max(1e-3, t1 - ts);
    const f = ts >= t1 ? 1 : Math.min(1, (dt / left) * 2.2);
    this.mx += (to[0] - this.mx) * f;
    this.my += (to[1] - this.my) * f;
  }

  private press(): void {
    this.s.click();
    this.mouse.classList.remove('tap');
    // (Begun again from the start, each time.)
    void this.mouse.offsetWidth;
    this.mouse.classList.add('tap');
  }

  private lesson(dt: number): void {
    const ts = this.t - this.shown, g = this.s.game, ds = g.dwarfs, mk = this.s.marker;
    this.blend = Math.min(1, this.blend + dt / 1.3);
    // The four that are still rock, behind the four that were cut: their faces, as the mouse will find them.
    const x0 = CX - 1, y0 = G, zf = FACE - 1;
    const from = this.onScreen(x0 + 0.5, y0 + 1.5, zf), to = this.onScreen(x0 + 1.5, y0 + 0.5, zf);

    // ---- the mouse, and what it does
    const step = ts < L.mouse ? -1 : ts < L.flat + 0.5 ? 0 : ts < L.drop ? 1 : ts < L.go ? 2 : 3;
    this.steps.forEach((li, i) => li.classList.toggle('on', i === step && ts < L.end));
    this.steps.forEach((li, i) => li.classList.toggle('did', i < step || ts >= L.end));
    this.mouse.classList.toggle('off', ts < L.mouse || ts > L.set + 1.4);
    if (ts >= L.mouse && ts < L.dig) this.mouseTo(this.button('Dig'), L.mouse, L.dig - 0.25, ts, dt);
    if (ts >= L.dig && this.did < 1) {
      this.did = 1;
      this.press();
      mk.openGroup(0);
    }
    if (ts >= L.dig + 0.3 && ts < L.flat) this.mouseTo(this.button('Flat'), L.dig + 0.3, L.flat - 0.25, ts, dt);
    if (ts >= L.flat && this.did < 2) {
      this.did = 2;
      this.press();
      mk.setTool('dig');
    }
    if (ts >= L.flat + 0.35 && ts < L.press) this.mouseTo(from, L.flat + 0.35, L.press - 0.3, ts, dt);
    if (ts >= L.press && this.did < 3) {
      this.did = 3;
      this.press();
      this.mouse.classList.add('down');
    }
    if (ts >= L.press + 0.25 && ts < L.drop) this.mouseTo(to, L.press + 0.25, L.drop - 0.3, ts, dt);
    if (ts >= L.drop && this.did < 4) {
      this.did = 4;
      this.mouse.classList.remove('down');
    }
    if (ts >= L.set && this.did < 5) {
      this.did = 5;
      this.press();
    }
    if (ts > L.set + 0.3) this.mouseTo([this.mx + 60, this.my + 90], L.set + 0.3, L.set + 1.4, ts, dt);
    this.mouse.style.transform = `translate(${this.mx.toFixed(1)}px, ${this.my.toFixed(1)}px)`;

    // ---- what is marked: as much of the four as the mouse has been dragged across, and then those that are still rock
    const shapes: Slab[] = [];
    if (this.did >= 3) {
      const span = this.did >= 4 ? 1 : Math.min(1, Math.max(0, (this.mx - from[0]) / Math.max(1, to[0] - from[0])));
      const drop = this.did >= 4 ? 1 : Math.min(1, Math.max(0, (this.my - from[1]) / Math.max(1, to[1] - from[1])));
      const wide = span > 0.5 ? 2 : 1, high = drop > 0.5 ? 2 : 1;
      Game.cleft().slice(4).forEach(([x, y, z], i) => {
        // (Not what is dug already; and no more of the rest than the mouse has been dragged across.)
        if (i < this.cut - 4 || x - x0 >= wide || y0 + 1 - y >= high) return;
        shapes.push({ x, y, z: z + 1 + 0.004, sx: 1, sy: 1, sz: 0.012 });
      });
    }
    this.s.actors.setPreview(shapes, AMBER[0], AMBER[1], AMBER[2], this.did >= 5 ? 0.42 : 0.3);

    // ---- the figures: the king and three look on; two stand by, and go in when the rock is marked
    const kingThere = this.kingGo(KING_BY[0], KING_BY[1], dt);
    if (kingThere) this.kingLooks(CX, FACE - 1);
    ds.forEach((d, i) => {
      const by = STAND_BY[i % STAND_BY.length];
      if (i < 2 && ts >= L.go && ts < L.end) {
        // Into the cleft, side by side, to the rock at the back of it.
        if (this.go(d, x0 + 0.5 + i, FACE - 0.42, dt)) this.digs(d, dt, FACE - 1.5);
        return;
      }
      if (this.go(d, by[0], by[1], dt)) d.face = Math.atan2(CX - d.rx, FACE - 1 - d.rz);
    });
    for (let i = 0; i < L.out.length; i++) if (ts >= L.out[i]) this.cutTo(5 + i);
    if (ts >= L.end && this.did < 6) {
      this.did = 6;
      mk.openGroup(-1);
      this.begin.classList.add('ready');
    }
  }

  private say(text: string): void {
    if (text === this.said) return;
    this.said = text;
    if (text) this.cap.textContent = text;
    this.cap.classList.toggle('on', text !== '');
  }

  // ---- the camera -------------------------------------------------------------------------------------------

  /** Where the camera is, and how it is turned. */
  pose(pos: THREE.Vector3, quat: THREE.Quaternion): void {
    const t = this.t, k = this.s.game.king, p = this.pos, l = this.look;
    let fov = 40;
    if (this.shown >= 0) {
      // The lesson: square on to the rock, which stands to the right of the middle - the words are on the left.
      p.set(CX - 1.0, G + 1.55, FACE + 6.5);
      l.set(CX - 1.0, G + 1.05, FACE - 1);
      fov = 46;
    } else if (t < T.near) {
      // From behind them, low: and up, to the height of what they have found.
      const e = smooth((t - 1.7) / 2.8);
      p.set(CX + 1.2, G + 1.6, k.z + 9.4);
      l.set(CX - 0.3, G + 1.9 + e * 102, k.z - 16 - e * 62);
      fov = 50;
    } else if (t < T.halt) {
      // And from before them, going back as they come on: their faces, and the valley they came up.
      p.set(k.x - 2.5, G + 0.95, k.z - 5.4);
      l.set(k.x + 0.25, G + 1.02, k.z + 1.6);
      fov = 36;
    } else if (t < T.speak) {
      // From behind them, as he goes on alone to the foot of it.
      const e = smooth((t - T.halt) / (T.speak - T.halt));
      p.set(CX + 2.7 - e * 0.3, G + 2.25, 164.0 - e * 0.6);
      l.set(CX - 0.2, G + 1.15 + e * 1.5, 150);
      fov = 44;
    } else if (t < T.toRock) {
      // From among them: the king, turned to them, the rock behind him.
      const e = (t - T.speak) / (T.toRock - T.speak);
      p.set(CX - 1.9 + e * 0.15, G + 1.22, 155.3 - e * 0.5);
      l.set(CX + 0.15, G + 1.12, 151.2);
      fov = 34;
    } else {
      // At the rock: from one side, near.
      const e = smooth((t - T.toRock) / (T.show - T.toRock));
      p.set(CX + 4.5 - e * 0.9, G + 2.0 - e * 0.3, 151.9 - e * 1.1);
      l.set(CX - 0.1, G + 0.95, FACE + 0.3);
      fov = 40;
    }
    this.m.lookAt(p, l, UP);
    this.quat.setFromRotationMatrix(this.m);
    if (this.blend < 1) {
      const e = smooth(this.blend);
      pos.lerpVectors(this.fromPos, p, e);
      quat.slerpQuaternions(this.fromQuat, this.quat, e);
      fov = mix(40, fov, e);
    } else {
      pos.copy(p);
      quat.copy(this.quat);
    }
    if (this.blend >= 1) {
      // (What a shot that comes after this one sets out from.)
      this.fromPos.copy(pos);
      this.fromQuat.copy(quat);
    }
    this.s.camera.fov = fov;
  }

  // ---- the keys, and the end ---------------------------------------------------------------------------------

  /** A key: Esc, Enter and the space bar all go on - past the story to the lesson, and from the lesson to the game. */
  key(code: string): void {
    if (code === 'Escape' || code === 'Enter' || code === 'Space') this.skip();
  }

  /** On: past the story - through the dark - to the lesson, which nobody is hurried past; and from the lesson to the game. */
  skip(): void {
    if (this.over || this.leaving) return;
    if (this.shown >= 0) {
      this.finish();
      return;
    }
    this.leaving = true;
    this.s.dark(() => {
      this.leaving = false;
      if (!this.over) this.show(true);
    });
  }

  /** The end of it: through the dark, to where the game begins. */
  finish(): void {
    if (this.over) return;
    this.over = true;
    this.s.dark(() => {
      const g = this.s.game, k = g.king;
      g.openCleft();
      g.dwarfs.forEach((d, i) => Object.assign(d, this.kept[i]));
      Object.assign(k, this.keptKing);
      g.kingAct = -1;
      g.kingRest = 0;
      g.kingSwing = 0;
      this.s.marker.openGroup(-1);
      this.s.actors.setPreview([], 0, 0, 0);
      this.s.camera.fov = this.fov;
      this.root.remove();
      this.s.ui.classList.remove('staged');
      this.s.done();
    });
  }
}

const UP = new THREE.Vector3(0, 1, 0);
