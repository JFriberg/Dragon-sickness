// Dragon-sickness: where everything is put together and set going.
import * as THREE from 'three';
import { loadModels } from './art/models';
import { propLib } from './art/props';
import { Sound } from './audio';
import { COVER, demo } from './demo';
import { Opening } from './opening';
import { ActorsView } from './render/actors';
import { WALLS } from './render/bearing';
import { KING_EYE, KingRig, OrbitRig, underRock } from './render/camera';
import { Stage, type Quality } from './render/stage';
import { U } from './render/shaders';
import { TerrainView } from './render/terrainView';
import { clearSave, loadGame, saveGame, savedAt, staleSave, type CameraState } from './save';
import { RES_NAME, R_GOLD, R_MEAD } from './sim/blocks';
import { DEN, GATE, GATES, GATE_IRON, GATE_X, GATE_Z, GROUND, HALLS, MEAD, MOUTH, SMELT, STRUCTS, TICK, TREE_CFG, WAR, WY, cellKey, isDoor } from './sim/config';
import { PEAK_TOP, PEAK_X, PEAK_Z } from './sim/gen';
import { A_FELL, DOOR_X, DOOR_Z, Game, doorHp, type Body, type GameEvent, type Trader } from './sim/game';
import { SKY_MAX, skyOf } from './sim/world';
import { Hud, type HudLink, type Saying } from './ui/hud';
import { Input } from './ui/input';
import { loading } from './ui/loading';
import { Marker, gateCost, hallCost, hallOf } from './ui/marker';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('view') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLElement;

// ---- what is remembered between visits, besides the game ---------------------------------------------
interface Prefs {
  quality: Quality;
  sound: boolean;
  lamp: boolean;
  /** How far the mouse turns the camera and the wheel counts, against how the game was made. */
  sens: number;
  scroll: number;
  /** Which button of the mouse marks and clicks, which drags the ground, and which turns the camera: 0 left, 1 middle, 2 right. */
  buttons: number[];
  /** How loud the music is, and everything else: nought to one. */
  music: number;
  volume: number;
  /** What the king is called, in every game; empty, and each game names its own. */
  kingName: string;
  /** From above, trees between the eye and what the mouse points at are seen through. */
  seeThrough: boolean;
  /** How many times it has been said that the roof is coming down: after ten it is not said again. */
  roofSaid: number;
}
/** How many times the one who plays is told what to do about a roof that comes down. */
const ROOF_SAYS = 10;
function readPrefs(): Prefs {
  const p: Prefs = { quality: 'medium', sound: true, lamp: true, sens: 1, scroll: 1, buttons: [0, 1, 2], music: 0.6, volume: 0.6, kingName: '', seeThrough: false, roofSaid: 0 };
  const within = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && v === v ? Math.min(hi, Math.max(lo, v)) : d);
  try {
    const s = JSON.parse(localStorage.getItem('dragon-sickness-prefs') ?? '{}') as Partial<Prefs>;
    if (s.quality === 'low' || s.quality === 'medium' || s.quality === 'high') p.quality = s.quality;
    if (typeof s.sound === 'boolean') p.sound = s.sound;
    if (typeof s.lamp === 'boolean') p.lamp = s.lamp;
    p.sens = within(s.sens, 0.2, 3, 1);
    p.scroll = within(s.scroll, 0.2, 3, 1);
    p.music = within(s.music, 0, 1, 0.6);
    p.volume = within(s.volume, 0, 1, 0.6);
    // Each of the three buttons, once.
    if (Array.isArray(s.buttons) && s.buttons.length === 3 && [0, 1, 2].every((b) => s.buttons!.includes(b))) p.buttons = [...s.buttons];
    if (typeof s.kingName === 'string') p.kingName = s.kingName.trim().slice(0, 24);
    if (typeof s.seeThrough === 'boolean') p.seeThrough = s.seeThrough;
    p.roofSaid = Math.floor(within(s.roofSaid, 0, ROOF_SAYS, 0));
  } catch {
    // Nothing kept, or nothing that can be read: the defaults will do.
  }
  const q = params.get('quality');
  if (q === 'low' || q === 'medium' || q === 'high') p.quality = q;
  return p;
}
const prefs = readPrefs();
function keepPrefs(): void {
  try {
    localStorage.setItem('dragon-sickness-prefs', JSON.stringify(prefs));
  } catch {
    // A browser that keeps nothing is no reason to stop.
  }
}

const stage = new Stage(canvas, prefs.quality);
const input = new Input(canvas);
input.sens = prefs.sens;
input.scroll = prefs.scroll;
input.bind(prefs.buttons);
const sound = new Sound();
sound.on = prefs.sound;
sound.music = prefs.music;
sound.volume = prefs.volume;
const orbit = new OrbitRig();
const king = new KingRig();
/** Tests and pictures are made without taking hold of the mouse. */
const noLock = params.has('nolock');

// How much of the bar that is shown while all this is read and built each piece of it has: the models
// that are fetched, the mountain that is made, what stands on it - and the rest is the land being drawn.
const LOAD = { models: 0.4, game: 0.5, dress: 0.6 };

// What is made in Blender is read before anything is drawn (`&models=0`: everything as it is built in code).
loading.set(0.02, 'Fetching the models');
if (params.get('models') !== '0') await loadModels((part) => loading.set(0.02 + part * (LOAD.models - 0.02), 'Fetching the models'));

loading.set(LOAD.models, 'Raising the mountain');
await loading.seen();
// A game begun by a visit begins with its opening, and so has the foot of the cliff whole still - they cut the
// cleft in that. One started from the address bar, to be looked at or tested, does not: unless `&opening` asks for it.
const opens = (!params.has('play') && !params.has('demo')) || params.has('opening');
let game = new Game(Number(params.get('seed') ?? 7), true, undefined, opens);
if (prefs.kingName) game.king.name = prefs.kingName;
loading.set(LOAD.game, 'Dressing the valley');
await loading.seen();
let view = new TerrainView(game.world, propLib(), stage.def.detail, stage.def.fine);
loading.set((LOAD.game + LOAD.dress) / 2, 'Dressing the valley');
await loading.seen();
let actors = new ActorsView(game.world);
actors.goldPile.prepare(stage.renderer, prefs.quality);
let marker = new Marker(game, actors, stage.camera, input, canvas);
stage.scene.add(view.group, actors.group);
loading.set(LOAD.dress, 'Drawing the land');

let lastSpeed = 1;
let fpsSlow = 0;
let autoDropped = false;

const link: HudLink = {
  game,
  marker,
  mode: 'orbit',
  cut: null,
  speed: 1,
  quality: prefs.quality,
  sound: prefs.sound,
  lamp: prefs.lamp,
  sens: prefs.sens,
  scroll: prefs.scroll,
  buttons: prefs.buttons,
  music: prefs.music,
  volume: prefs.volume,
  seeThrough: prefs.seeThrough,
  locked: false,
  canLock: !noLock,
  seenInside: false,
  fps: 60,
  setSpeed(n) {
    if (n > 0) lastSpeed = n;
    link.speed = n;
  },
  toggleCamera,
  toggleGate,
  toggleKeep,
  setCut,
  setQuality(q) {
    prefs.quality = link.quality = q;
    keepPrefs();
    stage.setQuality(q);
    remakeView();
  },
  setSound(on) {
    prefs.sound = link.sound = on;
    keepPrefs();
    sound.start();
    sound.setOn(on);
  },
  setLamp(on) {
    prefs.lamp = link.lamp = on;
    keepPrefs();
  },
  setSeeThrough(on) {
    prefs.seeThrough = link.seeThrough = on;
    keepPrefs();
  },
  setSens(v) {
    prefs.sens = link.sens = input.sens = v;
    keepPrefs();
  },
  setScroll(v) {
    prefs.scroll = link.scroll = input.scroll = v;
    keepPrefs();
  },
  setButton(what, button) {
    // Whatever had that button takes the one this gives up: each button does one thing.
    const b = prefs.buttons, other = b.indexOf(button);
    if (other === what) return;
    b[other] = b[what];
    b[what] = button;
    input.bind(b);
    keepPrefs();
  },
  setMusic(v) {
    prefs.music = link.music = v;
    keepPrefs();
    sound.setMusic(v);
  },
  setVolume(v) {
    prefs.volume = link.volume = v;
    keepPrefs();
    sound.setVolume(v);
  },
  takeDown(s) {
    game.pointRemoveOf(s);
  },
  setKingName(name) {
    const n = name.trim().slice(0, 24);
    prefs.kingName = n;
    keepPrefs();
    if (n) game.king.name = n;
  },
  save() {
    void save(true);
  },
  newGame() {
    void clearSave().then(async () => {
      // Another mountain is raised under the bar: and it begins as every new game does, with its opening.
      reading = true;
      loading.open('Raising the mountain');
      await loading.seen();
      setGame(new Game(Math.floor(Math.random() * 1e9), true, undefined, true), null);
      loading.set(LOAD.dress, 'Drawing the land');
      landMost = reliefMost = 0;
      reading = false;
      startOpening();
    });
  },
  press() {
    sound.start();
    sound.click();
  },
};
const hud = new Hud(ui, link);

/** Until when the count of the coins is shown over the treasury chest, and for how long after a click on it. */
let coinsShown = -1;
const COINS_SHOWN = 9000;

function wire(): void {
  // A click on the treasury chest: how many coins lie in it and about it is shown over it for a while.
  marker.onChest = () => {
    coinsShown = performance.now() + COINS_SHOWN;
    sound.click();
  };
  // A click on a tree has it chopped down: there is nothing to ask.
  marker.onTree = (x, y, z) => {
    if (game.markFell({ x0: x, y0: y - 1, z0: z, x1: x, y1: y - 1, z1: z }) > 0) sound.click();
  };
  marker.onApply = (n, tool, why) => {
    // Rock about the way in that was asked for is left standing: said, so that it is not wondered at.
    const spared = game.gateSpared, walled = game.waySpared;
    game.gateSpared = 0;
    game.waySpared = 0;
    if (n > 0) sound.click();
    if (n > 0 && tool === 'gate' && game.gatePlan) {
      // What has been ordered, what it wants, and - if the stores cannot cover it - where the rest is to come from.
      const def = GATES[game.gatePlan.level];
      const short = def.cost.filter(([k, c]) => game.total[k] < c).map(([k]) => RES_NAME[k].toLowerCase());
      hud.toast(
        `${def.name}: ${gateCost(def.level)}` +
          (short.length ? ` · short of ${short.join(', ')}` : '') +
          (game.gates.some((g) => game.wayDown(g)) ? ' · the old gate is down: the way is open to all until the new one hangs' : '') +
          (game.gates.some((g) => g.x === game.gatePlan!.x && g.y === game.gatePlan!.y) ? '' : ` · a new entrance, ${game.gatePlan.y - GROUND} above the road`),
        short.length ? '' : 'good', 11);
    } else if (n > 0 && hallOf(tool) && game.hallPlan) {
      const def = HALLS[game.hallPlan.level];
      const short = def.cost.filter(([k, c]) => game.total[k] < c).map(([k]) => RES_NAME[k].toLowerCase());
      hud.toast(`${def.name}: ${hallCost(def.level)}${short.length ? ` · short of ${short.join(', ')}` : ''} · the market goes on meanwhile`, short.length ? '' : 'good', 9);
    } else if (walled > 0 && tool !== 'cancel' && tool !== 'remove') {
      hud.toast('An entrance is not walled up while it is in use: build another (Build, Gates), then take this one down.', 'bad', 9);
    } else if (spared > 0 && tool !== 'cancel' && tool !== 'remove') {
      hud.toast('The rock at the way in stays: the gate is set in it.', n > 0 ? '' : 'bad', 8);
    } else if (n > 0) {
      // Nothing to say: the mark on the rock says it.
    } else if (why) hud.toast(why + '.', 'bad', 4);
    else if (tool !== 'none' && tool !== 'cancel' && tool !== 'remove') hud.toast('Nothing to do there.', '', 3);
  };
}
wire();

/** The shields: up as the wall (two ranks), or as the single line - and down again, if that is how they are up already. */
function shields(line: boolean): void {
  const why = game.wall && game.line === line ? game.setWall(false) : game.setWall(true, line);
  if (why) hud.toast(why, 'bad', 5);
}

/** The king is sent somewhere on foot, by a click with nothing in hand. */
function wireOrders(): void {
  // With the shields up the space bar is the word for the spears: one thrust, and held, one after another.
  marker.onThrust = (on) => {
    if (on) game.thrust(true);
    else game.thrustEnd();
  };
  hud.onShields = shields;
  marker.onOrder = (x, y, z, ang, gx, gz) => {
    const why = game.kingGo(x, y, z, ang, gx, gz);
    if (why) {
      if (why !== 'in') hud.toast(why, 'bad', 5);
      return;
    }
    sound.click();
    mouth = null;
    const band = game.muster ? game.bandOf().length : 0;
    if (band > 0 && !saidBlock) {
      saidBlock = true;
      hud.toast('Press and pull to say which way the block faces.', '', 11);
    } else if (!saidOrder && band === 0) {
      saidOrder = true;
      hud.toast('Click the way in to bring the king home.', '', 8);
    }
  };
}
wireOrders();

function remakeView(): void {
  stage.scene.remove(view.group);
  view.dispose();
  view = new TerrainView(game.world, propLib(), stage.def.detail, stage.def.fine);
  view.setCut(link.cut);
  stage.scene.add(view.group);
  actors.goldPile.prepare(stage.renderer, prefs.quality);
  for (const ch of game.world.chunks) if (ch) game.world.dirty.add(ch.index);
}

/**
 * Where the camera out of doors begins: over the road before the gate, where the dwarfs have stopped, looking
 * up the valley at the face - from far enough off that the green shoulders to either side of the gate show.
 */
function startView(): void {
  orbit.jump(GATE_X + 0.5, GROUND, GATE_Z + 10, 21);
  orbit.face(0.24, 0.26);
  orbit.settle(game.world, null);
}

/** Put a game on the table: a new one, or one that was read back. */
function setGame(g: Game, cam: CameraState | null): void {
  stage.scene.remove(view.group, actors.group);
  view.dispose();
  game = g;
  if (prefs.kingName) g.king.name = prefs.kingName;
  view = new TerrainView(g.world, propLib(), stage.def.detail, stage.def.fine);
  actors = new ActorsView(g.world);
  actors.goldPile.prepare(stage.renderer, link.quality);
  marker = new Marker(g, actors, stage.camera, input, canvas);
  stage.scene.add(view.group, actors.group);
  stage.lamps.setWorld(g.world);
  stage.setLand(g.world.gen);
  link.game = g;
  link.marker = marker;
  wire();
  wireOrders();
  for (const ch of g.world.chunks) if (ch) g.world.dirty.add(ch.index);
  blend = null;
  input.lock(false);
  hud.closePanel();
  hud.clearWords();
  link.mode = 'orbit';
  link.seenInside = false;
  mouth = null;
  setCut(null);
  startView();
  king.take(g.king, g.world);
  if (cam) {
    link.seenInside = cam.seenInside;
    const o = cam.orbit;
    orbit.jump(o[0], o[1], o[2], o[5]);
    orbit.face(o[3], o[4]);
    king.pitch = cam.pitch;
    if (cam.mode === 'king' && g.unlocked) link.mode = 'king';
    else {
      setCut(cam.cut);
      if (cam.mouth && cam.mouth.length === 2) mouth = { x: cam.mouth[0], z: cam.mouth[1] };
    }
  }
}

function cameraState(): CameraState {
  return {
    mode: link.mode,
    cut: link.cut,
    orbit: [orbit.target.x, orbit.target.y, orbit.target.z, orbit.yaw, orbit.pitch, orbit.dist],
    pitch: king.pitch,
    seenInside: link.seenInside,
    mouth: mouth && link.mode === 'orbit' ? [mouth.x, mouth.z] : null,
  };
}

// A game started from the address bar, for looking at or testing, is not kept: it would replace the real one.
const kept = !params.has('play') && !params.has('demo');
let saveFailed = false;
async function save(say: boolean): Promise<void> {
  if (!kept && !say) return;
  // (Nor is one whose opening is still being played: there is nothing of it to keep yet.)
  if (opening || game.sealed) return;
  const ok = await saveGame(game, cameraState());
  if (ok && say) hud.toast('Saved.', 'good', 2.5);
  if (!ok && (say || !saveFailed)) hud.toast('Could not save.', 'bad');
  saveFailed = !ok;
}

function setCut(level: number | null): void {
  const l = level === null ? null : Math.max(3, Math.min(WY, Math.round(level)));
  link.cut = l;
  marker.cut = l;
  actors.cut = l;
  view.setCut(l);
}

// ---- from the one way of looking to the other -----------------------------------------------------------
/** The camera on its way from where it was to where it is to be. */
interface Blend {
  t: number;
  dur: number;
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  then: (() => void) | null;
}
let blend: Blend | null = null;
/** After stepping out of the gate the camera is not drawn straight back in. */
let snapRest = 0;
/** The king has walked in under the mountain on his own feet: the camera is to go in after him. */
let walkedIn = false;
/** It has been said, once, what happens at the mouth of a tunnel. */
let saidMouth = false;
/**
 * The king has walked out of a way of his own digging, and stands in the mouth of it: this is the ground
 * outside it that the camera went on to. It is the king again only where it is brought back up close to
 * that - he is not at the gate, and is not fetched there.
 */
let mouth: { x: number; z: number } | null = null;
/** When it was last said that he is not where the camera looks for him. */
let saidAway = -100;
/** It has been said, once, how the king is sent about out of doors; and how the block is turned. */
let saidOrder = false, saidBlock = false, saidJab = false;

/** Is the camera up close to the mouth the king stands in? `inAt`: close enough to go in of itself. */
function byMouth(inAt: boolean): boolean {
  if (!mouth) return true;
  const t = orbit.target, k = game.king;
  const far = Math.min(Math.hypot(t.x - mouth.x, t.z - mouth.z), Math.hypot(t.x - k.x, t.z - k.z));
  return inAt ? far < MOUTH.near && orbit.dist < MOUTH.zoom : far < MOUTH.tab;
}

/** The king is somewhere else than the camera would go in: say so, but not over and over. */
function sayAway(text: string): void {
  const now = performance.now() / 1000;
  if (now - saidAway < 6) return;
  saidAway = now;
  hud.toast(text, '', 7);
}
const toPos = new THREE.Vector3();
const toQuat = new THREE.Quaternion();
const crowd: Body[] = [];
const vLook = new THREE.Vector3();

function startBlend(dur: number, then: (() => void) | null = null): void {
  const cam = stage.camera;
  blend = { t: 0, dur, pos: cam.position.clone(), quat: cam.quaternion.clone(), then };
}

const shade = document.createElement('div');
shade.id = 'shade';
ui.append(shade);
/** Through the dark, for a change of place that cannot be flown. */
function throughDark(change: () => void): void {
  shade.classList.add('on');
  window.setTimeout(() => {
    change();
    shade.classList.remove('on');
  }, 170);
}

/** The opening, while it is played: how they came to the mountain, and how they are told to dig. */
let opening: Opening | null = null;
/** A new game begins: with its opening, if the foot of its cliff is whole still. */
function startOpening(): void {
  if (!game.sealed || opening) return;
  marker.cancel();
  hud.closePanel();
  hud.closeMenu();
  input.lock(false);
  link.mode = 'orbit';
  setCut(null);
  blend = null;
  opening = new Opening({
    ui,
    canvas,
    camera: stage.camera,
    game,
    actors,
    marker,
    pick: () => sound.pick(0.85),
    click: () => sound.click(),
    dark: throughDark,
    done: () => {
      // The game begins where it always began: seen from the road before the way in.
      opening = null;
      blend = null;
      startView();
    },
  });
}

function kingByDoor(): boolean {
  const k = game.king;
  return game.gates.some((g) => Math.hypot(k.x - g.x - 0.5, k.z - DOOR_Z) < 3.5 && Math.abs(k.y - g.y) < 1.5);
}

/** The entrance that lies nearest a place along the face of the mountain. */
function doorBy(x: number): { x: number; y: number } {
  const g = game.gates.reduce((a, b) => (Math.abs(b.x + 0.5 - x) < Math.abs(a.x + 0.5 - x) ? b : a));
  return { x: g.x + 0.5, y: g.y };
}

/**
 * Become the king. `atDoor`: the camera has come to the gate from outside, and he stands there to meet it.
 * `walked`: he has walked in under the mountain on his own feet, and the camera goes to him where he is.
 */
function enterKing(atDoor: boolean, walked = false): void {
  if (!game.unlocked || link.mode === 'king' || blend) return;
  const w = game.world, k = game.king;
  if (!walked && game.kingAbroad && !kingByDoor()) {
    // He is out on the land before the mountain: he is the king again where he comes in, not where he stands.
    if (atDoor) return;
    const why = game.kingGoal === cellKey(Math.floor(game.doorX), game.way.y, GATE_Z - 1) ? '' : game.kingHome();
    sayAway(why && why !== 'in' ? why : 'The king is walking back in.');
    return;
  }
  if (mouth && !walked) {
    // He waits in the mouth of his own tunnel: the way back to him is there.
    if (atDoor) {
      sayAway('The king waits at his tunnel: bring the camera close.');
      return;
    }
    if (!byMouth(false)) {
      sayAway('The king waits at his tunnel: bring the camera close.');
      return;
    }
  }
  marker.cancel();
  hud.closePanel();
  const door = !walked && (atDoor || (link.cut === null && kingByDoor()));
  const go = (): void => {
    if (door) {
      const d = doorBy(atDoor ? orbit.target.x : k.x);
      k.x = d.x;
      k.y = d.y;
      k.z = DOOR_Z;
      k.face = 0;
    }
    king.take(k, w);
    link.mode = 'king';
    link.seenInside = true;
    mouth = null;
  };
  // Where he stands in plain sight - at the mouth of a way he has had dug, say - the camera flies to him.
  const c = stage.camera.position;
  const sx = k.x - c.x, sy = k.y + KING_EYE - c.y, sz = k.z - c.z;
  const far = Math.hypot(sx, sy, sz);
  const seen = !door && link.cut === null && far > 0.6 && far < 70 && !w.raycast(c.x, c.y, c.z, sx / far, sy / far, sz / far, far - 0.7);
  if (door) {
    go();
    startBlend(0.95);
  } else if (walked && link.cut === null) {
    // In after him, the way he went.
    go();
    startBlend(Math.max(0.9, Math.min(1.6, 0.6 + far / 40)));
  } else if (seen) {
    go();
    startBlend(Math.max(0.8, Math.min(1.6, 0.6 + far / 40)));
  } else if (link.cut !== null && k.y + KING_EYE < link.cut) {
    // Down out of the cut: the roof is put back when the camera is under it.
    go();
    startBlend(0.6, () => setCut(null));
  } else {
    throughDark(() => {
      go();
      setCut(null);
    });
  }
  if (!noLock) input.lock(true);
}

/**
 * Leave the king where he stands. `byDoor`: he has walked to the gate, and the camera goes on out.
 * `byMouth`: he has walked to the end of some other way that runs out under the sky, and it goes on out of that.
 * `flung`: he has been thrown out on to the mountainside, and lies there under the open sky.
 */
function leaveKing(byDoor: boolean, byMouth = false, flung = false): void {
  if (link.mode !== 'king' || blend) return;
  const w = game.world, k = game.king;
  king.leave(k);
  input.lock(false);
  marker.cancel();
  hud.closePanel();
  link.mode = 'orbit';
  if (flung) {
    const at = orbit.nearest(w, k.x, k.z) ?? { x: doorBy(k.x).x, z: GATE_Z + 8 };
    throughDark(() => {
      // (From over him, back at the hole he came flying out of.)
      const from = game.dens.reduce((a, b) => (Math.hypot(b.site.x - k.x, b.site.z - k.z) < Math.hypot(a.site.x - k.x, a.site.z - k.z) ? b : a)).site;
      orbit.face(Math.atan2(k.x - from.x - 0.5, k.z - from.z - 0.5), 0.7);
      orbit.jump(at.x, GROUND, at.z, 20);
      orbit.settle(w, null);
      setCut(null);
    });
  } else if (byMouth) {
    // On out the way he was going, to the nearest ground the camera may be over; from there it looks
    // back at the mountain, and at him standing in the mouth of his tunnel.
    const fx = -Math.sin(king.yaw), fz = -Math.cos(king.yaw);
    const at = orbit.nearest(w, k.x + fx * 4, k.z + fz * 4) ?? { x: doorBy(k.x).x, z: GATE_Z + 8 };
    let ox = at.x - k.x, oz = at.z - k.z;
    const far = Math.hypot(ox, oz);
    if (far < 2.5) {
      ox = fx;
      oz = fz;
    } else {
      ox /= far;
      oz /= far;
    }
    // A mouth high on the mountainside is looked up at.
    const rise = k.y - GROUND;
    orbit.face(Math.atan2(ox, oz), rise > 8 ? Math.max(-0.9, 0.2 - Math.atan2(rise, far + 12)) : 0.32);
    orbit.jump(at.x, GROUND, at.z, 12);
    orbit.settle(w, null);
    setCut(null);
    snapRest = 1.6;
    mouth = { x: at.x, z: at.z };
    startBlend(Math.min(2.2, 1 + far / 50));
    if (!saidMouth) {
      saidMouth = true;
      hud.toast('The king waits here: bring the camera close to be him again.', '', 8);
    }
  } else if (byDoor || kingByDoor()) {
    // On out of the gate the way he was looking, and up: the land before the mountain opens out.
    let yaw = king.yaw - Math.PI;
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    yaw = Math.PI + Math.max(-0.75, Math.min(0.75, yaw));
    const fx = -Math.sin(yaw), d = doorBy(k.x);
    orbit.face(yaw, 0.3);
    orbit.jump(Math.max(d.x - 5, Math.min(d.x + 5, d.x + fx * 8)), GROUND, GATE_Z + 8.6, 8);
    setCut(null);
    snapRest = 1.6;
    startBlend(1.0);
  } else if (underRock(w, k.x, k.y, k.z)) {
    // Up out of the mountain, which is cut open just over his head to look down into.
    orbit.jump(k.x, k.y, k.z, 20);
    orbit.face(orbit.yaw, Math.max(orbit.pitch, 0.95));
    setCut(Math.floor(k.y) + 3);
    startBlend(0.6);
  } else {
    throughDark(() => {
      startView();
      setCut(null);
    });
  }
}

function toggleCamera(): void {
  if (!game.unlocked) return;
  if (link.mode === 'orbit') enterKing(false);
  else leaveKing(false);
}

/** The king puts his hand to the gate - where he is near enough to. */
function toggleGate(): void {
  // Beside a door within, it is that door which is meant - the king's hand is on it.
  if (link.mode === 'king') {
    const door = game.doorNear(king.pos.x, king.pos.y, king.pos.z, 2.2);
    if (door) {
      game.toggleDoor(door);
      return;
    }
  }
  if (game.gateLevel === 0) {
    hud.toast('No gate yet: Build (3), Entrance gate (5).', 'bad', 7);
    return;
  }
  if (game.gateDown) {
    hud.toast(`The old gate is down while the ${GATES[game.gatePlan!.level].name.toLowerCase()} is built: the way stands open until it hangs.`, 'bad', 7);
    return;
  }
  if (game.gateBroken && game.kingAtGate) {
    hud.toast(`The gate is broken: it is mended for ${game.gateMendCost} wood, once those who broke it are gone.`, 'bad', 7);
    return;
  }
  if (game.workGate()) return;
  hud.toast(
    link.mode === 'king'
      ? 'The king must be at the gate - or have the dwarfs keep it (K).'
      : 'The king must be at the gate - or have the dwarfs keep it (K).',
    'bad', 7);
}

/** Have the dwarfs keep the gate - shut at nightfall, open at daybreak - or not. */
function toggleKeep(): void {
  if (game.gateLevel === 0) {
    hud.toast('No gate yet: Build (3), Entrance gate (5).', 'bad', 7);
    return;
  }
  game.keepGate(!game.gateKept);
  hud.toast(
    game.gateKept
      ? 'The dwarfs keep the gate by night.'
      : 'Nobody keeps the gate.',
    '', 7);
}

// ---- keys and the mouse ------------------------------------------------------------------------------
/** The blows that have landed of late: a number for each, which rises from whoever had it, for so long. */
const BLOW_MS = 1100;
/** The king has been thrown out of a cave, and the camera has yet to be told. */
let flung = false;
let blowId = 1;
const blows: { id: number; x: number; y: number; z: number; text: string; who: string; at: number; side: number }[] = [];
const hitList: { id: number; x: number; y: number; text: string; who: string; age: number }[] = [];
/** So much, in words: a whole number - or, of a blow the shield took nearly all of, the part of one that came through. */
/** How much life one of them had to begin with. */
const fullOf = (t: Trader): number => (t.troll ? WAR.troll.hp : t.gob ? WAR.goblin.hp : WAR.raider.hp);
const hitText = (n: number): string => (n >= 1 ? String(Math.round(n)) : n > 0 ? n.toFixed(1) : '0');

/** A panel is opened: the mouse is let go, so that it can be used in it. */
function freeMouse(): void {
  input.lock(false);
}

/**
 * A click with nothing in hand, on something that answers to it: a furnace is banked or lit at once, a
 * workbench shows what is to be made, a trader trades. True if it was on such a thing.
 */
function useThing(): boolean {
  const th = marker.thing;
  if (!th) return false;
  if (th.trader) {
    if (th.trader.state === 1) {
      hud.openTrade(th.trader);
      freeMouse();
    } else {
      const s = th.trader.state;
      hud.toast(
        s === 0 ? (th.trader.lone ? 'Still on the road.' : 'Still on the road.')
          : s === 3 ? 'Out cold.'
            : s === 4 || th.trader.bare ? 'Robbed: nothing to trade.'
              : 'Going home.', '', 3);
    }
    sound.click();
    return true;
  }
  const s = th.struct;
  if (!s) return false;
  if (!s.built || s.remove) return false;
  // (It is not taken down from here: that is done with the group of tools open that it was built from.)
  if (SMELT[s.kind]) {
    // A furnace is lit or banked where it stands, the mint set going or stopped: no panel, and the mouse stays as it is.
    game.toggleFurnace(s);
    sound.click();
    return true;
  } else if (s.kind === 'meet') {
    // The king takes a cup where he stands by the cask: no panel, and the mouse stays as it is.
    const why = game.kingSip(s);
    if (why) hud.toast(`${why}.`, 'bad', 5);
    else sound.click();
    return true;
  } else if (s.kind === 'hoist') {
    // The lift comes to the king, whoever is on it: no panel, and the mouse stays as it is.
    const why = game.callLift(s);
    hud.toast(why ? `${why}.` : s.cage && s.cage.kingAt === s.cage.deck ? 'The lift is here: there is room for you.' : 'The lift is coming to you.', why ? 'bad' : '', 4);
    sound.click();
    return true;
  } else if (s.kind === 'bench' || s.kind === 'smithy') hud.openBench(s.kind);
  else if (s.kind === 'rack' || s.kind === 'kingrack') hud.openRack(s);
  else if (s.kind === 'market') {
    // The manager of the market, at his desk or on his way about.
    hud.openBoss();
    freeMouse();
    sound.click();
    return true;
  } else if (isDoor(s.kind)) {
    // A door is worked where it hangs: no panel, and the mouse stays as it is.
    game.toggleDoor(s);
    return true;
  } else return false;
  hud.panelFor(s);
  freeMouse();
  sound.click();
  return true;
}

/**
 * Esc. What is open is put away: a choice, a panel, the menu. Else, with something in hand or a group of
 * tools open, all of that - the whole way back. Else the main menu is opened.
 */
let escAt = -1000;
function escape(): void {
  // (Where the browser tells of the key as well as taking the mouse back, it is one press and not two.)
  const now = performance.now();
  if (now - escAt < 200) return;
  escAt = now;
  if (hud.titleOpen) return;
  if (opening) {
    opening.key('Escape');
    return;
  }
  if (hud.closeChoice() || hud.closePanel() || hud.closeMenu()) return;
  if (marker.allBack()) return;
  hud.openMenu();
  freeMouse();
}
// Esc while the mouse is held: the browser takes the mouse back and says nothing of the key.
input.onUnlock = escape;

input.onPress = (b) => {
  sound.start();
  hud.closeChoice();
  if (hud.titleOpen || opening) return;
  // A press on the picture behind the menu puts the menu away, and does no more - but as the king it takes hold of the mouse again.
  if (hud.closeMenu() && link.mode !== 'king') return;
  // As the king, the first press takes hold of the mouse: it is his head that it turns.
  if (link.mode === 'king' && !input.locked && !noLock && !input.lockFailed && b === 0 && marker.phase === 0) {
    hud.closePanel();
    input.lock(true);
    return;
  }
  if (b === 0 && marker.tool === 'none' && useThing()) return;
  marker.press(b);
};
input.onRelease = (b) => {
  if (!hud.titleOpen && !opening) marker.release(b);
};
input.onKey = (raw, e) => {
  if (hud.titleOpen) return;
  sound.start();
  // (The key that takes one step back is the one left of the 1: § where the keyboard has it there, and § wherever else it is.)
  const code = raw === 'NumpadEnter' ? 'Enter' : e.key === '§' ? 'Backquote' : raw;
  if (code === 'Escape') {
    escape();
    return;
  }
  // While the opening is played the keys are its own: Enter and the space bar go on.
  if (opening) {
    opening.key(code);
    return;
  }
  // A message that stands on the screen is closed with Enter, before Enter is anything else.
  if (code === 'Enter' && hud.closeWord()) return;
  if (hud.menuOpen) return;
  if (marker.key(code)) return;
  const step = e.shiftKey ? 10 : 1;
  switch (code) {
    case 'Enter':
      // Whoever knocks is let in.
      if (game.knocking) game.answer(true);
      break;
    case 'Tab':
      toggleCamera();
      break;
    case 'KeyX':
      if (link.mode === 'orbit') setCut(link.cut === null ? GROUND + 3 : null);
      break;
    case 'PageUp':
    case 'BracketRight':
      if (link.mode === 'orbit') setCut((link.cut ?? GROUND + 3) + step);
      break;
    case 'PageDown':
    case 'BracketLeft':
      if (link.mode === 'orbit') setCut((link.cut ?? GROUND + 3) - step);
      break;
    case 'KeyP':
      link.setSpeed(link.speed === 0 ? lastSpeed : 0);
      break;
    case 'Minus':
    case 'NumpadSubtract':
      link.setSpeed(link.speed >= 4 ? 2 : 1);
      break;
    case 'Equal':
    case 'NumpadAdd':
      link.setSpeed(link.speed <= 1 ? 2 : 4);
      break;
    case 'KeyG':
      toggleGate();
      break;
    case 'KeyK':
      toggleKeep();
      break;
    case 'KeyL':
      link.setLamp(!link.lamp);
      break;
    case 'Digit1':
    case 'Numpad1':
    case 'KeyV':
    case 'Digit2':
    case 'Numpad2':
      // Under arms: the shields. 1 is the wall, in two ranks; 2 the single line, bent like a bow. The same again puts them down.
      if (game.kingArmed) shields(code === 'Digit2' || code === 'Numpad2');
      break;
    default:
      break;
  }
};

// ---- what happens in the game, said and sounded --------------------------------------------------------
let lastFallSaid = -100, lastOutSaid = -100;
function nearness(x: number, y: number, z: number): number {
  const c = link.mode === 'king' ? king.pos : orbit.target;
  const d = Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y, z + 0.5 - c.z) + (link.mode === 'orbit' ? orbit.dist * 0.35 : 0);
  return Math.max(0, 1 - d / 46);
}
function hear(e: GameEvent): void {
  switch (e.type) {
    case 'dig':
      sound.pick(nearness(e.x, e.y, e.z));
      break;
    case 'built':
      sound.place(nearness(e.x, e.y, e.z));
      break;
    case 'fall':
      if (e.first) {
        sound.rumble(nearness(e.x, e.y, e.z));
        // (Said the first ten times it happens, and then no more: by then it is known.)
        if (prefs.roofSaid < ROOF_SAYS && game.time - lastFallSaid > 12) {
          lastFallSaid = game.time;
          prefs.roofSaid++;
          keepPrefs();
          hud.toast('The roof is coming down! Leave walls, or build pillars.', 'bad', 9);
        }
      }
      break;
    case 'land':
      sound.thud(nearness(e.x, e.y, e.z));
      break;
    case 'cavern':
      sound.chime();
      hud.toast('A cavern!', 'good');
      break;
    case 'knock':
      sound.knock();
      break;
    case 'join':
      sound.chime();
      hud.toast(e.n > 1 ? `${e.n} dwarfs joined: ${e.name}.` : `${e.name} joined.`, 'good');
      break;
    case 'left':
      hud.toast(`${e.name} left.`);
      break;
    case 'unlock':
      sound.chime();
      hud.toast('You can go inside: Tab.', 'good', 10);
      break;
    case 'timber':
      // A load of what the gate wants is set down at it.
      sound.place(Math.max(0.3, nearness(game.way.x, game.way.y, GATE_Z)));
      break;
    case 'gateBuilt':
      sound.chime();
      hud.toast(
        e.moved
          ? `${GATES[e.level].name} built: a second entrance.`
          : e.level === 1
          ? `${GATES[1].name} built. Too low for traders.`
          : e.level === 2
            ? `${GATES[2].name} built: traders can come in.`
            : e.level >= GATE_IRON
              ? `${GATES[e.level].name} built: nobody beats it down.`
              : `${GATES[e.level].name} built.`,
        'good', 12);
      break;
    case 'gateMove':
      // While there are two entrances: whether the new one will do for everybody.
      if (e.why) hud.toast(`Not everybody can use the new entrance yet: ${e.why}. The old one stays.`, 'bad', 12);
      else {
        sound.chime();
        hud.toast(`Everybody comes in by the new entrance now.${game.gates.length > 1 ? ' The old one can be taken down: open Build (3) and click it.' : ''}`, 'good', 14);
      }
      break;
    case 'gateGone':
      sound.thud(0.6);
      hud.toast('The old entrance is given up: the hole can be walled up with blocks.', 'good', 12);
      break;
    case 'gateBroken':
      sound.warn();
      hud.toast(e.by === 'goblins' ? 'The goblins have beaten the gate down!' : 'The bandits have beaten the gate down!', 'bad', 10);
      break;
    case 'gateMended':
      sound.thud(nearness(game.way.x, game.way.y, GATE_Z) * 0.9 + 0.1);
      hud.toast(`The gate is mended: ${e.wood} wood.`, 'good', 7);
      break;
    case 'gate':
      sound.thud(nearness(game.way.x, game.way.y, GATE_Z) * 0.9 + 0.1);
      if (e.by === 'raiders' || e.by === 'goblins' || e.by === 'builders') break;
      if (e.by) hud.toast(e.shut ? `${e.by} shut the gate.` : `${e.by} opened the gate.`, '', 5);
      else hud.toast(e.shut ? '' : '', '', 4);
      break;
    case 'dusk':
      if (e.market) {
        sound.warn();
        hud.toast(
          game.gateShut
            ? 'Night: keep the gate shut.'
            : e.kept
              ? 'Night: a dwarf is shutting the gate.'
              : 'Night: shut the gate (G) against bandits.',
          game.gateShut ? '' : 'bad', 10);
      } else hud.toast('', '', 4);
      break;
    case 'dawn':
      hud.toast(e.robbed ? 'No traders today: word of the robbery is out.' : '', e.robbed ? 'bad' : '', e.robbed ? 9 : 4);
      break;
    case 'raid':
      if (e.what === 'come') {
        sound.warn();
        hud.toast(game.gateShut ? 'Bandits! The gate is shut.' : 'Bandits - and the gate is open!', 'bad', 9);
      } else if (e.what === 'shut') hud.toast('', '', 6);
      else if (e.what === 'in') {
        sound.warn();
        hud.toast('Bandits are inside!', 'bad', 8);
      } else if (e.what === 'struck') {
        sound.warn();
        hud.toast('Bandits are wrecking the market!', 'bad', 8);
      } else if (e.what === 'robbed') hud.toast('Market robbed: no trade tomorrow.', 'bad', 9);
      else if (e.what === 'woke') hud.toast('', 'bad', 11);
      else if (e.what === 'opened') hud.toast('The bandits threw the gate open.', 'bad', 7);
      else if (e.what === 'forced') {
        sound.warn();
        hud.toast('Bandits forced the gate!', 'bad', 8);
      }
      else hud.toast('The bandits left empty-handed.', 'good', 7);
      break;
    case 'blow': {
      // Under the mountain a blow carries; at the gate it is heard from the hall behind it.
      const near = Math.max(e.what === 'gate' ? 0.3 : 0.12, nearness(e.x, e.y, e.z));
      if (e.what === 'gate') sound.bang(near);
      else if (e.what === 'shield') sound.clang(Math.max(0.2, nearness(e.x, e.y, e.z)));
      else if (e.what === 'head') sound.bonk(near);
      else if (e.what === 'wood') sound.chop(near);
      else sound.crash(near);
      break;
    }
    case 'smelt':
      sound.hiss(0.35);
      break;
    case 'coin':
      sound.coin(nearness(e.x, e.y, e.z));
      break;
    case 'works': {
      sound.place(Math.max(0.4, nearness(e.x, e.y, e.z)));
      const said: Record<string, string> = {
        door: 'Door hung: click it, or G beside it.',
        ingate: 'Inner gate hung: click it, or G beside it.',
        yard: 'Stockpile ready.',
        bench: 'Workbench built: click it to order.',
        furnace: 'Iron furnace built.',
        kiln: 'Stone furnace built.',
        bigkiln: 'Large stone furnace built.',
        goldforge: 'Gold furnace built.',
        mint: 'Mint built.',
        smithy: "Armourer's bench built: click it to order.",
        rack: 'Weapon rack built.',
        meet: 'Mead barrel built.',
        brazier: 'Fire bowl lit: the dwarfs keep it in coal.',
        hoist: 'Lift built: the dwarfs ride it. On its deck yourself, Space takes it up and Ctrl down.',
      };
      if (said[e.kind]) hud.toast(said[e.kind], 'good', 8);
      break;
    }
    case 'door':
      sound.door(Math.max(0.35, nearness(e.x, e.y, e.z)), e.shut);
      break;
    case 'doorBroken':
      sound.warn();
      hud.toast(`The ${e.by === 'goblins' ? 'goblins' : 'bandits'} have beaten a ${STRUCTS[e.kind].name.toLowerCase()} down!`, 'bad', 9);
      break;
    case 'doorMended':
      sound.thud(0.5);
      hud.toast(`A ${STRUCTS[e.kind].name.toLowerCase()} is mended${e.wood > 0 ? `: ${e.wood} wood` : ''}.`, 'good', 6);
      break;
    case 'camp': {
      const who = e.who === 'goblins' ? 'goblins' : 'bandits';
      const where = e.side ? 'east' : 'west';
      if (e.what === 'back') {
        hud.toast(
          e.who === 'goblins' && e.n > 0
            ? `The goblins are back by their fire, ${where} of the gate, with ${e.n} coins. They are gone when the ${game.night ? 'night' : 'day'} is over: go and get it back.`
            : `The ${who} are back by their fire, ${where} of the gate, until the ${game.night ? 'night' : 'day'} is over.`,
          e.n > 0 && e.who === 'goblins' ? 'bad' : '', 12);
      } else if (e.n > 0) hud.toast(`The ${who} break camp and leave.`, '', 7);
      break;
    }
    case 'hit':
      blows.push({ id: blowId++, x: e.x, y: e.y, z: e.z, text: hitText(e.n), who: e.who, at: performance.now() + (e.after * 1000) / Math.max(1, link.speed), side: ((blowId * 37) % 9) - 4 });
      if (blows.length > 60) blows.shift();
      break;
    case 'bolt':
      sound.bolt(Math.max(0.25, nearness(e.x, e.y, e.z)));
      actors.shoot(e.x, e.y, e.z, e.tx, e.ty, e.tz);
      break;
    case 'hew':
      sound.stab(Math.max(0.25, nearness(e.x, e.y, e.z)));
      break;
    case 'guard':
      if (e.what === 'posted') hud.toast(e.bow ? `${e.name} takes up the crossbow.` : `${e.name} stands guard.`, '', 5);
      else if (e.what === 'alarm') {
        sound.warn();
        hud.toast(game.guards > 0 ? 'The watch has seen them coming: the guards shut the gate!' : 'The watch has seen them coming!', 'bad', 7);
      } else if (e.what === 'clear') hud.toast(game.guards > 0 ? 'All quiet: the guards open the gate again.' : 'All quiet again.', 'good', 6);
      else hud.toast('The crossbow dwarfs have no battlement to shoot from: build battlements on a wall or a ledge that looks out over the gate, with a way up to them.', '', 14);
      break;
    case 'mead':
      if (e.what === 'tapped') {
        sound.chime();
        hud.toast('A keg of mead is tapped: 200 cups.', 'good', 6);
      } else if (e.what === 'dry') hud.toast('A cask has run dry: a keg is fetched from the stores.', '', 6);
      else if (e.what === 'none') hud.toast(game.dwarfs.length >= MEAD.need ? 'There is no mead, and the dwarfs grumble. A merchant sells it: 2 kegs for 1 gold.' : 'There is no mead. A merchant sells it: 2 kegs for 1 gold.', 'bad', 10);
      else hud.toast(`Nobody new comes to a hold of ${MEAD.need} with no mead: buy kegs of a merchant, and build a mead barrel (3).`, 'bad', 12);
      break;
    case 'cup':
      if (e.what === 'taken') hud.toast(e.n > 0 ? `The king takes a cup. ${e.n === 1 ? 'One near by comes' : `${e.n} near by come`} to have theirs with him.` : 'The king takes a cup.', '', 6);
      else if (e.what === 'down') hud.toast('The king puts his cup down.', '', 4);
      break;
    case 'razed':
      hud.toast(`${STRUCTS[e.kind].name} taken down.`, '', 4);
      break;
    case 'furnace':
      sound.hiss(Math.max(0.3, nearness(e.x, e.y, e.z)));
      if (e.kind === 'mint') hud.toast(e.on ? '' : '', '', 4);
      else {
        const name = STRUCTS[e.kind].name.toLowerCase();
        hud.toast(e.on ? '' : '', '', 4);
      }
      break;
    case 'craft':
      sound.place(0.25);
      break;
    case 'armed':
      sound.clank(Math.max(0.25, nearness(e.x, e.y, e.z)));
      break;
    case 'muster':
      // (Said again while they are under arms, it is how many go with him that has changed: no horn for that.)
      if (e.on && !e.again) sound.horn();
      hud.toast(
        !e.on ? 'At ease.'
          : e.alone ? (e.again ? 'The king goes on alone.' : 'The king arms alone.')
          : e.again ? (e.band >= WAR.all ? 'All who can go with the king.' : `${e.band} to go with the king.`)
          : 'To arms!', '', e.again ? 4 : 9);
      break;
    case 'word':
      // Word of a band on its way: a message that stays until it is read, and a count in the corner.
      sound.warn();
      hud.say(e.of, e.secs, e.side);
      break;
    case 'thrust':
      sound.stab(Math.max(0.2, nearness(e.x, e.y, e.z)));
      break;
    case 'drill':
      sound.heave(Math.max(0.25, nearness(e.x, e.y, e.z)), e.rank === 2);
      break;
    case 'hammer':
      sound.hammer(nearness(e.x, e.y, e.z));
      break;
    case 'wall':
      sound.wall(e.on);
      // The first time the shields go up: how the spears are told to thrust.
      if (e.on && !saidJab) {
        saidJab = true;
        hud.toast('Space to thrust: hold, and they go on. Right-click sends them - any way, as they stand; press and pull to turn them, left-click to take it back.', '', 12);
      }
      break;
    case 'kingin':
      // He has walked in under the mountain: the one who plays is him again.
      walkedIn = true;
      break;
    case 'den':
      if (e.what === 'found') {
        sound.warn();
        sound.growl();
        hud.toast(`A troll cave! A cave troll sits in it with ${DEN.goblins} goblins about its fire. They stay at home unless somebody comes near, and no dwarf works close to it: go in with the king and a band at arms.`, 'bad', 16);
      } else {
        sound.chime();
        hud.toast('The troll cave is cleared. Nothing keeps the dwarfs out of it now.', 'good', 10);
      }
      break;
    case 'thrown':
      hud.toast(e.king ? 'The king was thrown out of the cave. Nothing of his is lost: come back with a band at arms.' : `${e.name} was thrown out of the cave.`, 'bad', e.king ? 10 : 6);
      if (e.king && link.mode === 'king') {
        // (Where he lies now is the game's word, and not the camera's.)
        king.pos.set(game.king.x, game.king.y, game.king.z);
        flung = true;
      }
      break;
    case 'smash':
      sound.crash(Math.max(0.2, nearness(e.x, e.y, e.z)));
      break;
    case 'fell':
      sound.thud(Math.max(0.3, nearness(e.x, e.y, e.z)));
      if (e.who === 0) hud.toast(e.king ? 'The king is down!' : 'A dwarf is down.', 'bad', 6);
      else if (e.who === 3) {
        sound.growl();
        hud.toast('The cave troll is down!', 'good', 7);
      } else if (e.den) {
        // One of a cave's own: nothing is said of each of them.
      }
      // (Counted here: the game counts them at the start of a tick, and this one fell in the middle of it.)
      else if (!game.traders.some((t) => t.raid && t.den === undefined && t.dead <= 0)) hud.toast(e.who === 2 ? 'The goblins are beaten.' : 'The bandits are beaten.', 'good', 6);
      break;
    case 'goblins':
      if (e.what === 'come') {
        sound.warn();
        sound.chitter();
        hud.toast(`${e.n} goblins are coming for the gold!`, 'bad', 10);
      } else if (e.what === 'shut') hud.toast('', '', 6);
      else if (e.what === 'in') {
        sound.chitter();
        hud.toast('Goblins are inside!', 'bad', 8);
      } else if (e.what === 'stole') hud.toast(`Goblins stole ${e.n} coins.`, 'bad', 9);
      else hud.toast('The goblins left with nothing.', 'good', 7);
      break;
    case 'hoard':
      if (e.on) {
        sound.chime();
        hud.toast(e.moved ? 'The treasury chest is moved: the coins follow.' : 'Treasury chest set down.', 'good', 6);
      } else hud.toast('Treasury chest taken up.', '', 5);
      break;
    case 'market':
      if (e.open) {
        sound.chime();
        if (game.gateLevel >= GATE.tall) hud.toast('Market open: click a trader to trade.', 'good', 10);
        else hud.toast(`Market built - but traders need the ${GATES[GATE.tall].name.toLowerCase()} (3, 5, 1).`, 'bad', 12);
      } else hud.toast('Market removed.', '', 4);
      break;
    case 'hall':
      if (!e.done) {
        if (game.market) sound.place(nearness(game.market.x + 10, game.market.y, game.market.z + 10));
        break;
      }
      sound.chime();
      hud.toast(e.level >= 3 ? 'The stone hall stands: its stands are fixed, and when a merchant packs up another sets out.' : 'The timber hall stands. Click its manager, or his desk, to leave larger orders with him.', 'good', 12);
      break;
    case 'trader':
      // The first to come is news; after that they come and go.
      if (e.came && e.lone) hud.toast('A merchant at the gate: it buys stone, coal and iron, and sells wood and mead. Click it to say what to trade.', 'good', 10);
      else if (e.came && game.traders.filter((t) => t.state < 2).length <= 1) hud.toast('A trader has come.', '', 5);
      else if (!e.came && e.sold) hud.toast('A merchant has nothing left to buy with or to sell, and goes home.', '', 6);
      break;
    case 'trade': {
      sound.chime();
        // Said as it is: so much sold for so much gold, or so much bought for it.
        const what = (k: number, n: number): string => (k === R_MEAD ? `${n} ${n === 1 ? 'keg' : 'kegs'} of mead` : k === R_GOLD ? `${n} gold` : `${n} ${RES_NAME[k].toLowerCase()}`);
        hud.toast(e.get === R_GOLD ? `${what(e.give, e.n)} sold for ${what(e.get, e.m)}` : `${what(e.get, e.m)} bought for ${what(e.give, e.n)}`, 'good', 4);
      break;
    }
    case 'hint':
      if (e.what === 'bench') hud.toast('No workbench: Build (3), Workbench (1).', 'bad', 10);
      else if (e.what === 'wood') hud.toast('No wood for ladders: click a tree to chop it down.', 'bad', 10);
      else if (e.what === 'yard') hud.toast('No stockpile: Build (3), Stockpile (4).', '', 10);
      else if (e.what === 'gate') hud.toast('A trader found the gate shut.', 'bad', 8);
      else if (e.what === 'coins') hud.toast('Coins want a treasury chest: Build (3).', '', 12);
      else if (e.what === 'hoard') hud.toast('Coins want a treasury chest: Build (3).', '', 11);
      else if (e.what === 'rack') hud.toast('Arms want a rack: Arms (4), Weapon rack (2).', '', 10);
      else if (e.what === 'arms') hud.toast("The king's arms are ready: click his rack.", 'good', 10);
      else if (e.what === 'blockway') hud.toast('The block is stopped: send it round.', '', 7);
      else if (e.what === 'lift') hud.toast('On the lift: Space takes it up, Ctrl takes it down.', '', 8);
      else if (e.what === 'nochest') hud.toast(game.hoards.length === 0 ? 'Gold wants a treasury chest to be kept in: Build (3).' : 'No way on foot leads to the treasury chest: the gold stays where it is.', 'bad', 10);
      else if (e.what === 'furnaces') hud.toast('Rock is burnt in a Stone furnace now: Build (3), 6.', '', 14);
      else if (e.what === 'lowgate') hud.toast(`Traders need the ${GATES[GATE.tall].name.toLowerCase()} (3, 5, 1).`, 'bad', 12);
      else hud.toast('Traders need a way three cells high to the market.', 'bad', 10);
      break;
    case 'chop':
      sound.chop(nearness(e.x, e.y, e.z));
      break;
    case 'swing':
      sound.pick(0.8);
      break;
    case 'felled':
      sound.thud(Math.max(0.25, nearness(e.x, e.y, e.z)));
      if (game.felled === 1) hud.toast(`+${TREE_CFG.wood} wood`, 'good', 6);
      break;
    case 'out':
      if (game.time - lastOutSaid > 40) {
        lastOutSaid = game.time;
        hud.toast('A light is out of coal.', 'bad');
      }
      break;
    case 'full':
      sound.warn();
      hud.toast(
        e.what === 'rock' ? 'The stockpiles take no more rock - they keep a few places free for other things. Build another (3, 4), or burn rock into stone.'
          : e.what === 'way' ? 'A dwarf with a full pack finds no way to a stockpile with room. One that cannot be got to is marked with a red !.'
            : 'Stockpiles full: build another (3, 4).',
        'bad', 9);
      break;
    case 'lost':
      sound.warn();
      hud.toast(`No way on foot leads to the ${e.name.toLowerCase()}: nobody can use it. It is marked with a red !.`, 'bad', 9);
      break;
    case 'depth':
      sound.chime();
      hud.toast(`Depth ${e.depth}`, 'good');
      break;
  }
}

// ---- the turning of the wheel --------------------------------------------------------------------------
let last = performance.now();
let acc = 0;
let sinceSave = 0;
let fpsAvg = 60;
/** While the bar is up: how long of each frame goes to drawing the land, in milliseconds. */
const LAND_MS = 60;
/** The most of the land there was still to draw, and to make in relief, since the bar came up; and whether a kept game is being read, the land not yet its own. */
let landMost = 0, reliefMost = 0;
let reading = false;
/** How much of the land was still to draw when it was last counted, and since when that has not changed. */
let landLeft = -1, landSince = 0;
/** The bar does not wait for ever on land that will not be drawn: so long with nothing done, in milliseconds, and it goes. */
const LAND_STUCK = 3000;
/** How much of the drawing of the land is the making of it flat: the rest is the relief near the eye. */
const LAND_FLAT = 0.8;

/** The bar that is shown while the game is built: how much of the land has been drawn. With all of it drawn, the bar goes. */
function landDrawn(): void {
  const flat = game.world.dirty.size, relief = view.fineLeft;
  landMost = Math.max(landMost, flat);
  reliefMost = Math.max(reliefMost, relief);
  const now = performance.now();
  if (flat + relief !== landLeft) {
    landLeft = flat + relief;
    landSince = now;
  }
  if ((flat === 0 && relief === 0) || now - landSince > LAND_STUCK) {
    landMost = reliefMost = 0;
    landLeft = -1;
    loading.done();
    return;
  }
  const part = flat > 0 ? LAND_FLAT * (1 - flat / landMost) : LAND_FLAT + (1 - LAND_FLAT) * (1 - relief / reliefMost);
  loading.set(LOAD.dress + (1 - LOAD.dress) * part * 0.99, 'Drawing the land');
}

/** The game that was kept is read back, under the bar. */
async function resume(): Promise<void> {
  reading = true;
  loading.open('Reading the kept game');
  await loading.seen();
  const s = await loadGame(() => {
    loading.set(0.2, 'Raising the mountain');
    return loading.seen();
  });
  if (s) {
    loading.set(0.45, 'Dressing the valley');
    await loading.seen();
    setGame(s.game, s.camera);
    loading.set(LOAD.dress, 'Drawing the land');
    landMost = reliefMost = 0;
    reading = false;
  } else {
    reading = false;
    loading.done();
    hud.toast('Save unreadable: this is a new game.', 'bad');
    startOpening();
  }
}

function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
  last = now;
  // (Under the bar the frames are long on purpose - the land is being drawn in them: they say nothing of how fast the game runs.)
  if (!loading.up) fpsAvg += (1 / dt - fpsAvg) * 0.05;
  link.fps = fpsAvg;
  // (Under the bar nothing goes on: the game waits, as it does behind its title - and under its opening,
  // which is played over it and not lived by it.)
  const staged = opening !== null && !hud.titleOpen;
  const titled = hud.titleOpen || loading.up || opening !== null;
  const w = game.world;
  // (It does not begin under the bar: but the bar draws the land where its first picture is taken from.)
  if (staged && !loading.up) opening!.update(dt);

  // The dwarfs greet their king when he is among them: when the one who plays is.
  game.kingIn = !titled && link.mode === 'king';
  if (!game.kingIn) game.kingRide = 0;
  // Under arms there is no work to mark: whatever tool was in hand is put down.
  if (marker.armed !== game.kingArmed) {
    marker.armed = game.kingArmed;
    if (marker.armed) marker.openGroup(-1);
  }
  // He has walked in at the gate on his own feet: in after him.
  if (walkedIn) {
    if (titled || link.mode === 'king' || game.kingAbroad || game.kingWalking) walkedIn = false;
    else if (!blend) {
      walkedIn = false;
      enterKing(false, true);
    }
  }
  // From above, with the mountain whole: the king goes where the ground is clicked - if he is out of doors, or at his door.
  marker.canOrder = !titled && link.mode === 'orbit' && !blend && link.cut === null && (game.kingAbroad || kingByDoor() || mouth !== null || game.kingWalking);
  if (!titled) {
    acc += dt * link.speed;
    let n = 0;
    while (acc >= TICK && n < 10) {
      game.tick(TICK);
      acc -= TICK;
      n++;
      if (game.events.length) {
        for (const e of game.events) hear(e);
        game.events.length = 0;
      }
    }
    // More than can be done in a frame: let it go, and do not try to catch up.
    if (acc > TICK * 2) acc = 0;
    sinceSave += dt;
    if (sinceSave > 60) {
      sinceSave = 0;
      void save(false);
    }
  }
  const alpha = Math.min(1, acc / TICK);

  let sky = 1;
  const cam = stage.camera;
  if (snapRest > 0) snapRest -= dt;
  if (staged) {
    opening!.pose(toPos, toQuat);
    cam.near = 0.2;
  } else if (titled) {
    // Before a game is begun: the mountain, from low down in front of it.
    const a = now / 1000 * 0.02;
    toPos.set(PEAK_X + Math.sin(a) * 34, GROUND + 7, 226 + Math.cos(a) * 10);
    vLook.set(PEAK_X, GROUND + PEAK_TOP * 0.47, PEAK_Z + 40);
    mLook.lookAt(toPos, vLook, UP);
    toQuat.setFromRotationMatrix(mLook);
    cam.near = 0.4;
  } else if (link.mode === 'orbit') {
    if (!blend) {
      const h = marker.hover;
      // Zooming in goes towards what the cursor is on, as long as it is ground and not the mountain's face.
      zoomTo.x = h ? h.x + 0.5 : 0;
      zoomTo.z = h ? h.z + 0.5 : 0;
      orbit.doors = game.gates.map((g) => ({ x: g.x + 0.5, y: g.y }));
      orbit.update(dt, input, w, link.cut, !marker.busy, !marker.choosingDepth, h && input.over && (link.cut !== null || h.y < GROUND + 9) ? zoomTo : null);
      // Brought up close to the gate, as if to look in: it goes in, and is the king.
      if (link.cut === null && game.unlocked && snapRest <= 0 && !marker.busy) {
        const t = orbit.target;
        const near = game.gates.some((g) => Math.abs(t.x - g.x - 0.5) < 2.8) && t.z < GATE_Z + 3.4;
        const facing = Math.cos(orbit.yaw) > 0.35 && cam.position.z > GATE_Z + 0.5;
        // (Not while he is out on the land with his dwarfs: there the camera may come as close to the gate as it likes.)
        const home = !game.kingAbroad || kingByDoor();
        if (home && ((near && facing && orbit.dist < 6.2) || orbit.pushing > 0.28)) enterKing(true);
        // Or up close to the mouth of the tunnel he walked out of, where he waits.
        else if (mouth && byMouth(true)) enterKing(false);
      }
    }
    orbit.pose(link.cut, toPos, toQuat);
    cam.near = 0.4;
    if (link.cut !== null) sky = 0;
  }
  if (!titled && link.mode === 'king') {
    if (!blend) {
      // Whoever is about him is walked into, not through.
      king.crowd = game.bodies(crowd);
      king.solid = game.solid;
      king.heavy = game.kingArmed;
      king.walled = game.kingArmed && game.wall;
      // The decks of the lifts, where each is at this moment between two steps of the game.
      king.decks.length = 0;
      for (const s of game.lifts) {
        const c = s.cage;
        if (c) king.decks.push({ x: s.x, z: s.z, y: c.odeck + (c.deck - c.odeck) * alpha, carry: c.dir === 0 || c.king });
      }
      king.doors = game.gates.map((g) => ({ x: g.x + 0.5, y: g.y }));
      king.update(dt, input, w, true, !marker.choosingDepth);
      king.leave(game.king);
      game.kingRide = king.ride;
      for (let i = 0; i < king.bumps.length; i += 3) game.kingBumps(king.bumps[i], king.bumps[i + 1], king.bumps[i + 2], dt);
      // He has walked to the door: there he stays, and the camera goes on out.
      if (flung) {
        // (Once whatever the camera was about is over.)
        if (!blend) {
          flung = false;
          leaveKing(false, false, true);
        }
      } else if (king.atDoor) leaveKing(true);
      // Or to the end of any other way out that has been dug: the same.
      else if (king.atMouth) leaveKing(false, true);
    }
    if (link.mode === 'king') {
      king.pose(toPos, toQuat);
      cam.near = 0.1;
      const x = Math.floor(toPos.x), y = Math.floor(toPos.y), z = Math.floor(toPos.z);
      sky = w.inWorld(x, y, z) ? skyOf(w.lightAt(x, y, z)) / SKY_MAX : 1;
    } else {
      orbit.pose(link.cut, toPos, toQuat);
      cam.near = 0.2;
    }
  }
  if (blend && !titled) {
    blend.t += dt / blend.dur;
    const k = Math.min(1, blend.t);
    const e = k * k * (3 - 2 * k);
    cam.position.lerpVectors(blend.pos, toPos, e);
    cam.quaternion.slerpQuaternions(blend.quat, toQuat, e);
    cam.near = 0.1;
    if (blend.t >= 1) {
      const then = blend.then;
      blend = null;
      then?.();
    }
  } else {
    if (titled) blend = null;
    cam.position.copy(toPos);
    cam.quaternion.copy(toQuat);
  }
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  // The king is not drawn while the camera is in his head.
  const k = game.king;
  actors.hideKing = !titled && Math.hypot(cam.position.x - k.x, cam.position.y - (k.y + KING_EYE), cam.position.z - k.z) < 0.8;
  link.locked = input.locked;
  // Looking on from above, the left and the right button change places: the left turns the camera, the right marks and sends.
  input.swap = link.mode === 'orbit';
  // Out of doors, what grows right against the eye is thinned, so that the camera is never shut in a tree.
  // And where it is asked for, trees between the eye and what the mouse points at are seen through: a window that goes with the mouse.
  if (link.mode === 'orbit' && link.cut === null) {
    U.uSee.value.set(cam.position.x, cam.position.y, cam.position.z - 1, 0.01);
    if (!titled && link.seeThrough && input.over) {
      const r = canvas.getBoundingClientRect();
      vSee.set((input.x / Math.max(1, r.width)) * 2 - 1, -(input.y / Math.max(1, r.height)) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize();
      const hit = w.raycast(cam.position.x, cam.position.y, cam.position.z, vSee.x, vSee.y, vSee.z, 400);
      const far = hit ? hit.t : 120;
      U.uSee.value.set(cam.position.x + vSee.x * far, cam.position.y + vSee.y * far, cam.position.z + vSee.z * far, 2.2 + far * 0.09);
    }
  } else U.uSee.value.w = 0;
  if (!titled) marker.update();
  speak(titled, alpha);
  markKing(!titled && !!mouth && link.mode === 'orbit' && !blend);
  // The king's own lantern goes with him; seen from outside he is lit like any other dwarf.
  const own = link.mode === 'king' && !blend;
  stage.dayPhase = game.hour;
  stage.frame(now / 1000, dt, sky, link.cut, link.lamp && own ? cam.position : null);
  stage.lamps.update(game, cam, link.mode === 'king' ? null : orbit.target, own, alpha, dt);
  const d = stage.def;
  view.far = link.cut !== null ? d.farOut : d.farIn + (d.farOut - d.farIn) * stage.open;
  if (loading.up) {
    // While the bar is up nobody is waiting on the mouse: the land is drawn as fast as it can be - by the
    // clock, and not a little each frame, so that it takes no longer where frames come slowly.
    const t0 = performance.now();
    do view.update(cam.position.x, cam.position.y, cam.position.z, LAND_MS);
    while (performance.now() - t0 < LAND_MS && (w.dirty.size > 0 || view.fineLeft > 0));
  } else view.update(cam.position.x, cam.position.y, cam.position.z, d.meshMs);
  actors.eye.copy(cam.position);
  actors.sight.copy(cam.matrixWorld);
  actors.update(game, alpha, now / 1000, dt);
  stage.render();
  if (loading.up && !reading) landDrawn();
  hud.update(dt);
  sound.ambience(1 - stage.open);
  input.endFrame();

  // A machine that cannot keep up is given less to draw, once, and told so.
  if (!titled && !autoDropped && link.quality !== 'low') {
    fpsSlow = fpsAvg < 24 ? fpsSlow + dt : 0;
    if (fpsSlow > 6) {
      autoDropped = true;
      link.setQuality(link.quality === 'high' ? 'medium' : 'low');
      hud.toast('Picture quality lowered: the menu (Esc) changes it back.', '', 9);
    }
  }
}

/**
 * Where the king waits, while he stands in the mouth of a tunnel of his own and the camera is abroad: a
 * small mark over him, or at the edge of the picture on the side he is on.
 */
const kingMark = document.createElement('div');
kingMark.id = 'kingmark';
kingMark.innerHTML = '<i></i><span></span>';
ui.append(kingMark);
const kingMarkText = kingMark.querySelector('span')!;
let kingMarkOff: boolean | null = null;
const vMark = new THREE.Vector3();
/** How far in from the picture's edges the mark of where the king waits stays: clear of the tools on the left, and of the bars. */
const MARK_FREE = { left: 320, right: 95, top: 100, bottom: 74 };
function markKing(show: boolean): void {
  kingMark.classList.toggle('on', show);
  if (!show) return;
  const cam = stage.camera, k = game.king;
  const wd = canvas.clientWidth, ht = canvas.clientHeight;
  vMark.set(k.x, k.y + 1.9, k.z).project(cam);
  let nx = vMark.x, ny = vMark.y;
  // Behind the camera it comes out mirrored: it is put right, and sent to the edge.
  const behind = vMark.z > 1;
  if (behind) {
    nx = -nx;
    ny = -ny;
  }
  // It is kept in the part of the picture that the tools and the bars leave free, so that it never lies on them.
  const l = Math.min(MARK_FREE.left, wd * 0.3), r = wd - MARK_FREE.right, t = MARK_FREE.top, b = ht - MARK_FREE.bottom;
  const cx = (l + r) / 2, cy = (t + b) / 2;
  let dx = (nx * 0.5 + 0.5) * wd - cx, dy = (-ny * 0.5 + 0.5) * ht - cy;
  const over = Math.max(Math.abs(dx) / ((r - l) / 2), Math.abs(dy) / ((b - t) / 2));
  const off = behind || over > 1;
  if (off) {
    const s = over > 1e-6 ? 1 / over : 1;
    dx *= s;
    dy *= s;
  }
  if (off !== kingMarkOff) {
    kingMarkOff = off;
    kingMark.classList.toggle('off', off);
    kingMarkText.textContent = 'The king';
  }
  kingMark.classList.toggle('near', byMouth(false));
  kingMark.style.transform = `translate(${(cx + dx).toFixed(1)}px, ${(cy + dy).toFixed(1)}px)`;
  kingMark.style.setProperty('--turn', `${Math.atan2(dy, dx).toFixed(3)}rad`);
}

/** The way the mouse points, from the eye. */
const vSee = new THREE.Vector3();
/** What the dwarfs are saying to their king, put over their heads. */
const zoomTo = { x: 0, z: 0 };
const vSay = new THREE.Vector3();
function speak(titled: boolean, alpha: number): void {
  const list: Saying[] = [];
  if (!titled) {
    const cam = stage.camera;
    const wd = canvas.clientWidth, ht = canvas.clientHeight;
    for (const d of game.dwarfs) {
      if (d.sayT <= 0 || !d.say) continue;
      vSay.set(d.ox + (d.rx - d.ox) * alpha, d.oy + (d.ry - d.oy) * alpha + 1.62 + d.lifted, d.oz + (d.rz - d.oz) * alpha);
      if (vSay.distanceToSquared(cam.position) > 30 * 30) continue;
      vSay.project(cam);
      if (vSay.z > 1 || vSay.z < -1) continue;
      const x = (vSay.x * 0.5 + 0.5) * wd, y = (-vSay.y * 0.5 + 0.5) * ht;
      if (x < 40 || x > wd - 40 || y < 50 || y > ht - 20) continue;
      list.push({ id: d.id, text: d.say, x, y });
    }
    // The tall folk say their piece over their own heads: those who were robbed, and those who did it.
    for (const t of game.traders) {
      if (t.sayT <= 0 || !t.say) continue;
      vSay.set(t.ox + (t.rx - t.ox) * alpha, t.oy + (t.ry - t.oy) * alpha + (t.troll ? 3.6 : 2.3), t.oz + (t.rz - t.oz) * alpha);
      if (vSay.distanceToSquared(cam.position) > 70 * 70) continue;
      vSay.project(cam);
      if (vSay.z > 1 || vSay.z < -1) continue;
      const x = (vSay.x * 0.5 + 0.5) * wd, y = (-vSay.y * 0.5 + 0.5) * ht;
      if (x < 40 || x > wd - 40 || y < 50 || y > ht - 20) continue;
      list.push({ id: t.id, text: t.say, x, y });
    }
  }
  // The coins, over the treasury chest: for a while after it has been clicked.
  const chest = game.chest;
  if (!titled && chest && performance.now() < coinsShown) {
    const cam = stage.camera;
    vSay.set((chest.x + chest.x2) / 2 + 0.5, chest.y + game.chestLift + 1.45, (chest.z + chest.z2) / 2 + 0.5).project(cam);
    if (vSay.z < 1 && vSay.z > -1) {
      const x = (vSay.x * 0.5 + 0.5) * canvas.clientWidth, y = (-vSay.y * 0.5 + 0.5) * canvas.clientHeight;
      list.push({ id: -5000000, text: game.hoarded.toLocaleString('en-US'), x: Math.max(50, Math.min(canvas.clientWidth - 50, x)), y: Math.max(60, Math.min(canvas.clientHeight - 30, y)), kind: 'coins' });
    }
  }
  hud.sayings(list);

  // What the blows did: each number rises from whoever had it, over its head. (The king's own, seen with his eyes, stand before him.)
  if (blows.length > 0 || hitList.length > 0) {
    const now = performance.now(), cam = stage.camera;
    hitList.length = 0;
    for (let i = blows.length - 1; i >= 0; i--) if (titled || now - blows[i].at > BLOW_MS) blows.splice(i, 1);
    for (const b of blows) {
      const age = (now - b.at) / BLOW_MS;
      if (age < 0) continue;
      if (b.who === 'king' && link.mode === 'king') {
        hitList.push({ id: b.id, x: canvas.clientWidth / 2 + b.side * 9, y: canvas.clientHeight * (0.66 - 0.08 * age), text: b.text, who: b.who, age });
        continue;
      }
      vSay.set(b.x, b.y + 1.75 + age * 0.9, b.z).project(cam);
      if (vSay.z > 1 || vSay.z < -1) continue;
      hitList.push({ id: b.id, x: (vSay.x * 0.5 + 0.5) * canvas.clientWidth + b.side * 3, y: (-vSay.y * 0.5 + 0.5) * canvas.clientHeight, text: b.text, who: b.who, age });
    }
    hud.hits(hitList);
  }

  // How far each tree is on its way down: a small bar at the tree, and one over the dwarf who is at it.
  const bars: { id: number; x: number; y: number; part: number; kind?: string; text?: string }[] = [];
  // (The gate, and any door within, that has been beaten on.)
  const beaten = !titled && (game.gates.some((g) => game.struckNow(g)) || [...game.structs.values()].some((s) => isDoor(s.kind) && s.built && (s.hurt > 0 || game.time - s.hurtAt <= GATE.settle)));
  const fight = beaten || game.foes > 0 || game.kingHp < WAR.hp || game.kingDown > 0 || game.traders.some((t) => t.raid && t.hp < fullOf(t));
  // (A piece on the armourer's bench: how far it has got.)
  const smithing = game.smithing;
  if (!titled && game.kingDigAt >= 0) {
    // The rock the king's own pick is in: from nothing to the whole of it, while the button is held.
    const k = game.kingDigAt, cam = stage.camera;
    vSay.set((k & 255) + 0.5, (k >> 16) + 0.5, ((k >> 8) & 255) + 0.5).project(cam);
    if (vSay.z < 1 && vSay.z > -1) bars.push({ id: -6000000, x: (vSay.x * 0.5 + 0.5) * canvas.clientWidth, y: (-vSay.y * 0.5 + 0.5) * canvas.clientHeight - 26, part: game.kingDigT / game.kingDigOf, kind: 'dig' });
  }
  if (!titled && game.kingCup > 0) {
    // The king's cup: how much of it he has drunk, over the cask it is of.
    const s = game.structs.get(game.kingCupOf), cam = stage.camera;
    if (s) {
      vSay.set(s.x + 0.5, s.y + 1.45, s.z + 0.5).project(cam);
      if (vSay.z < 1 && vSay.z > -1) bars.push({ id: -6000001, x: (vSay.x * 0.5 + 0.5) * canvas.clientWidth, y: (-vSay.y * 0.5 + 0.5) * canvas.clientHeight, part: 1 - game.kingCup / MEAD.king, kind: 'dig' });
    }
  }
  if (!titled && (game.fells.size > 0 || game.gatePlan || fight || smithing.length > 0 || game.lostMarks.length > 0)) {
    const cam = stage.camera, c = cam.position, w = game.world;
    const wd = canvas.clientWidth, ht = canvas.clientHeight;
    const put = (id: number, x: number, y: number, z: number, part: number, kind?: string, text?: string): void => {
      vSay.set(x, y, z);
      const far = vSay.distanceTo(c);
      if (far > 90 || far < 0.5) return;
      // Not through the mountain - but through what of it the view is cut open above.
      if (w.raycast(c.x, c.y, c.z, (x - c.x) / far, (y - c.y) / far, (z - c.z) / far, far - 0.6, false, link.cut ?? Infinity)) return;
      vSay.project(cam);
      if (vSay.z > 1 || vSay.z < -1) return;
      const sx = (vSay.x * 0.5 + 0.5) * wd, sy = (-vSay.y * 0.5 + 0.5) * ht;
      if (sx < 30 || sx > wd - 30 || sy < 40 || sy > ht - 20) return;
      bars.push({ id, x: sx, y: sy, part, kind, text });
    };
    if (fight) {
      // A gate, or a door, that is beaten on: its life, whether the blows do anything to it or not.
      game.gates.forEach((g, i) => {
        if (!game.struckNow(g)) return;
        const { hp, full } = game.lifeOf(g), def = GATES[g.level];
        put(-5000000 - i * 500000, g.x - 1 + def.w / 2, g.y + def.h + 0.55, GATE_Z + 0.35, hp / full, 'gate', `${Math.ceil(hp)} / ${full}`);
      });
      for (const s of game.structs.values()) {
        if (!isDoor(s.kind) || !s.built || (s.hurt <= 0 && game.time - s.hurtAt > GATE.settle)) continue;
        const full = doorHp(s.kind), hp = s.broken ? 0 : Math.max(0, full - s.hurt), c = stage.camera.position;
        // (On the side of it one looks from: it hangs in a wall.)
        const ox = s.sx < s.sz ? Math.sign(c.x - s.x - 0.5) * 0.75 : 0, oz = s.sx < s.sz ? 0 : Math.sign(c.z - s.z - 0.5) * 0.75;
        put(-5000001 - s.id, s.x + s.sx / 2 + ox, s.y + s.h - 0.35, s.z + s.sz / 2 + oz, hp / full, 'gate', `${Math.ceil(hp)} / ${full}`);
      }
      // Whoever has been hurt: how much is left in it.
      for (const d of game.dwarfs) {
        if (!d.armed || d.hp >= WAR.hp) continue;
        put(-2000000 - d.id, d.ox + (d.rx - d.ox) * alpha, d.oy + (d.ry - d.oy) * alpha + 1.8, d.oz + (d.rz - d.oz) * alpha, d.hp / WAR.hp, 'hp');
      }
      if (game.kingHp < WAR.hp && link.mode !== 'king') put(-2999999, game.king.x, game.king.y + 1.9, game.king.z, game.kingHp / WAR.hp, 'hp');
      for (const t of game.traders) {
        if (!t.raid || t.dead > 0) continue;
        const full = fullOf(t);
        if (t.hp >= full) continue;
        put(-3000000 - t.id, t.ox + (t.rx - t.ox) * alpha, t.oy + (t.ry - t.oy) * alpha + (t.troll ? 3.35 : t.gob ? 2.2 : 2.15), t.oz + (t.rz - t.oz) * alpha, t.hp / full, 'foe');
      }
    }
    for (const [key, done] of game.fells) {
      const f = game.felling(key);
      if (done <= 0 && !(f.who && f.who.act === A_FELL)) continue;
      const x = key & 255, z = (key >> 8) & 255, y = Math.floor(key / 65536);
      // (Over the tree, and nowhere else: not over the one who fells it as well.)
      put(key, x + 0.5, y + 2.5, z + 0.5, f.part);
    }
    // What nobody can get to: a red mark over it.
    for (const m of game.lostMarks) put(-7000000 - m.id, m.x, m.y, m.z, 1, 'lost');
    // What is being made at an armourer's bench: a bar over the bench, as over a tree that is being felled.
    for (const s of smithing) put(-4000000 - s.id, s.x + s.sx / 2, s.y + 2.15, s.z + s.sz / 2, s.part);
    // And how much of what the gate being built wants has been brought: a bar before the way in.
    const plan = game.gatePlan;
    if (plan) put(-1000000, plan.x - 1 + GATES[plan.level].w / 2, plan.y + 1.5, GATE_Z + 0.9, game.gateDone);
  }
  hud.bars(bars);
}

window.addEventListener('resize', () => stage.resize());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !hud.titleOpen) void save(false);
});

// ---- beginning -----------------------------------------------------------------------------------------
const mLook = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);
startView();
stage.lamps.setWorld(game.world);
stage.setLand(game.world.gen);

function begin(): void {
  const name = params.get('demo');
  // ?gate=2: which gate stands; ?gateplan: the next is being built, with so much of what it wants brought (0..1).
  const gate = params.has('gate') ? Number(params.get('gate')) : -1;
  if (name) demo(game, name, Number(params.get('run') ?? 0), gate);
  else if (gate > 0) game.raiseGate(gate);
  if (params.has('gateplan') && !game.planGate() && game.gatePlan) {
    const part = Number(params.get('gateplan'));
    for (const [k, n] of GATES[game.gatePlan.level].cost) game.gatePlan.got[k] = Math.floor(n * part);
  }
  if (params.has('day')) game.hour = Number(params.get('day'));
  if (params.has('yaw') || params.has('pitch')) orbit.face(Number(params.get('yaw') ?? orbit.yaw), Number(params.get('pitch') ?? orbit.pitch));
  if (params.has('dist') || params.has('x') || params.has('z')) {
    const x = Number(params.get('x') ?? GATE_X + 0.5), z = Number(params.get('z') ?? GATE_Z + 9.5);
    orbit.jump(x, GROUND, z, Number(params.get('dist') ?? 17));
    orbit.settle(game.world, null);
  }
  if (params.has('cut')) setCut(Number(params.get('cut')));
  if (params.has('speed')) link.setSpeed(Number(params.get('speed')));
  if (params.get('view') === 'king') {
    // Straight in, as the king; and put somewhere, if a place is given.
    game.unlocked = true;
    const k = game.king;
    if (params.has('kx')) {
      k.x = Number(params.get('kx'));
      k.y = Number(params.get('ky'));
      k.z = Number(params.get('kz'));
    }
    if (params.has('kyaw')) k.face = Number(params.get('kyaw'));
    else k.face = 0;
    king.take(k, game.world);
    king.pitch = Number(params.get('kpitch') ?? 0);
    link.mode = 'king';
    link.seenInside = true;
    setCut(null);
  }
  if (name === 'cover') {
    // The picture of the game, as it is taken for the page that lists the games: nothing over it, and the camera behind the king.
    const num = (k: string, v: number): number => Number(params.get(k) ?? v);
    const at = new THREE.Vector3(num('cx', COVER.at[0]), num('cy', COVER.at[1]), num('cz', COVER.at[2])), to = new THREE.Vector3(num('tx', COVER.to[0]), num('ty', COVER.to[1]), num('tz', COVER.to[2]));
    const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(at, to, new THREE.Vector3(0, 1, 0)));
    orbit.pose = (_cut, pos, q): void => {
      pos.copy(at);
      q.copy(quat);
    };
    document.getElementById('ui')!.style.visibility = 'hidden';
    link.setSpeed(0);
  }
}

if (params.has('play') || params.has('demo')) {
  begin();
  startOpening();
} else {
  void Promise.all([savedAt(), staleSave()]).then(([when, stale]) => {
    hud.showTitle(when, stale, (again) => {
      sound.start();
      if (again) void resume();
      else startOpening();
    });
  });
}
requestAnimationFrame(frame);

// A handle for looking at things from the console, and for tests.
(window as unknown as Record<string, unknown>).dbg = {
  loading,
  get game() {
    return game;
  },
  get marker() {
    return marker;
  },
  get view() {
    return view;
  },
  get actors() {
    return actors;
  },
  get opening() {
    return opening;
  },
  stage,
  orbit,
  king,
  link,
  hud,
  input,
  walls: WALLS,
  setCut,
  toggleCamera,
  toggleGate,
  enterKing,
  leaveKing,
};
