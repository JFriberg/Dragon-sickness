// Dragon-sickness: where everything is put together and set going.
import { propLib } from './art/props';
import { Sound } from './audio';
import { demo } from './demo';
import { ActorsView } from './render/actors';
import { FlyRig, OrbitRig } from './render/camera';
import { Stage, type Quality } from './render/stage';
import { TerrainView } from './render/terrainView';
import { clearSave, loadGame, saveGame, savedAt, type CameraState } from './save';
import { GATE_X, GATE_Z, GROUND, TICK, WY } from './sim/config';
import { Game, type GameEvent } from './sim/game';
import { Hud, type HudLink } from './ui/hud';
import { Input } from './ui/input';
import { Marker } from './ui/marker';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('view') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLElement;

// ---- what is remembered between visits, besides the game ---------------------------------------------
interface Prefs {
  quality: Quality;
  sound: boolean;
  lamp: boolean;
}
function readPrefs(): Prefs {
  const p: Prefs = { quality: 'medium', sound: true, lamp: true };
  try {
    const s = JSON.parse(localStorage.getItem('dragon-sickness-prefs') ?? '{}') as Partial<Prefs>;
    if (s.quality === 'low' || s.quality === 'medium' || s.quality === 'high') p.quality = s.quality;
    if (typeof s.sound === 'boolean') p.sound = s.sound;
    if (typeof s.lamp === 'boolean') p.lamp = s.lamp;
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
const sound = new Sound();
sound.on = prefs.sound;
const orbit = new OrbitRig();
const fly = new FlyRig();

let game = new Game(Number(params.get('seed') ?? 7));
let view = new TerrainView(game.world, propLib(), stage.def.detail);
let actors = new ActorsView(game.world);
let marker = new Marker(game, actors, stage.camera, input, canvas);
stage.scene.add(view.group, actors.group);

let flyPlaced = false;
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
  locked: false,
  seenInside: false,
  fps: 60,
  setSpeed(n) {
    if (n > 0) lastSpeed = n;
    link.speed = n;
  },
  toggleCamera,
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
  save() {
    void save(true);
  },
  newGame() {
    void clearSave().then(() => {
      setGame(new Game(Math.floor(Math.random() * 1e9)), null);
      hud.toast('A new mountain.', 'good');
    });
  },
  press() {
    sound.start();
    sound.click();
  },
};
const hud = new Hud(ui, link);

function wire(): void {
  marker.onApply = (n, tool) => {
    if (n > 0) sound.click();
    else if (tool !== 'none') hud.toast(tool === 'cancel' ? 'Nothing there to take back.' : 'Nothing there that this can be done to.', '', 3);
  };
}
wire();

function remakeView(): void {
  stage.scene.remove(view.group);
  view.dispose();
  view = new TerrainView(game.world, propLib(), stage.def.detail);
  view.setCut(link.cut);
  stage.scene.add(view.group);
  for (const ch of game.world.chunks) if (ch) game.world.dirty.add(ch.index);
}

/** Put a game on the table: a new one, or one that was read back. */
function setGame(g: Game, cam: CameraState | null): void {
  stage.scene.remove(view.group, actors.group);
  view.dispose();
  game = g;
  view = new TerrainView(g.world, propLib(), stage.def.detail);
  actors = new ActorsView(g.world);
  marker = new Marker(g, actors, stage.camera, input, canvas);
  stage.scene.add(view.group, actors.group);
  link.game = g;
  link.marker = marker;
  wire();
  for (const ch of g.world.chunks) if (ch) g.world.dirty.add(ch.index);
  flyPlaced = false;
  link.mode = 'orbit';
  link.seenInside = false;
  setCut(null);
  orbit.jump(GATE_X, GROUND, GATE_Z + 6, 40);
  orbit.yaw = 0.42;
  orbit.pitch = 0.62;
  if (cam) {
    link.seenInside = cam.seenInside;
    stage.dayPhase = cam.day;
    const o = cam.orbit, f = cam.fly;
    orbit.jump(o[0], o[1], o[2], o[5]);
    orbit.yaw = o[3];
    orbit.pitch = o[4];
    fly.pos.set(f[0], f[1], f[2]);
    fly.yaw = f[3];
    fly.pitch = f[4];
    flyPlaced = true;
    if (cam.mode === 'fly' && g.unlocked) link.mode = 'fly';
    else setCut(cam.cut);
  }
}

function cameraState(): CameraState {
  return {
    mode: link.mode,
    cut: link.cut,
    orbit: [orbit.target.x, orbit.target.y, orbit.target.z, orbit.yaw, orbit.pitch, orbit.dist],
    fly: [fly.pos.x, fly.pos.y, fly.pos.z, fly.yaw, fly.pitch],
    day: stage.dayPhase,
    seenInside: link.seenInside,
  };
}

// A game started from the address bar, for looking at or testing, is not kept: it would replace the real one.
const kept = !params.has('play') && !params.has('demo');
let saveFailed = false;
async function save(say: boolean): Promise<void> {
  if (!kept && !say) return;
  const ok = await saveGame(game, cameraState());
  if (ok && say) hud.toast('Saved.', 'good', 2.5);
  if (!ok && (say || !saveFailed)) hud.toast('This browser would not keep the game.', 'bad');
  saveFailed = !ok;
}

function setCut(level: number | null): void {
  const l = level === null ? null : Math.max(3, Math.min(WY, Math.round(level)));
  link.cut = l;
  marker.cut = l;
  actors.cut = l;
  view.setCut(l);
}

function toggleCamera(): void {
  if (!game.unlocked) return;
  const w = game.world;
  marker.cancel();
  if (link.mode === 'orbit') {
    link.mode = 'fly';
    link.seenInside = true;
    if (!flyPlaced) {
      fly.place(w, GATE_X + 0.5, GROUND + 1.6, GATE_Z - 4.5);
      fly.yaw = 0;
      fly.pitch = 0;
      flyPlaced = true;
    }
    setCut(null);
  } else {
    link.mode = 'orbit';
    input.lock(false);
    const p = fly.pos;
    const x = Math.floor(p.x), y = Math.floor(p.y), z = Math.floor(p.z);
    orbit.jump(p.x, p.y, p.z, 34);
    // Under the mountain, it is cut open just over where the camera was.
    const under = w.inWorld(x, y, z) && (w.lightAt(x, y, z) & 15) < 15 && y < w.gen.heightAt(x, z) - 1;
    setCut(under ? y + 2 : null);
  }
}

// ---- keys and the mouse ------------------------------------------------------------------------------
input.onPress = (b) => {
  sound.start();
  if (hud.titleOpen) return;
  marker.press(b);
};
input.onRelease = (b) => {
  if (!hud.titleOpen) marker.release(b);
};
input.onKey = (code, e) => {
  if (hud.titleOpen) return;
  sound.start();
  if (marker.key(code)) return;
  const step = e.shiftKey ? 10 : 1;
  switch (code) {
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
    case 'KeyF':
      if (link.mode === 'fly') input.lock(!input.locked);
      break;
    case 'KeyL':
      link.setLamp(!link.lamp);
      break;
    default:
      break;
  }
};

// ---- what happens in the game, said and sounded --------------------------------------------------------
let lastFallSaid = -100, lastOutSaid = -100;
function nearness(x: number, y: number, z: number): number {
  const c = link.mode === 'fly' ? fly.pos : orbit.target;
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
        if (game.time - lastFallSaid > 12) {
          lastFallSaid = game.time;
          hud.toast('The roof is coming down! Rock needs something under it within four cells: leave walls, or build pillars.', 'bad', 9);
        }
      }
      break;
    case 'land':
      sound.thud(nearness(e.x, e.y, e.z));
      break;
    case 'cavern':
      sound.chime();
      hud.toast('The dwarfs have broken through into a cavern.', 'good');
      break;
    case 'knock':
      sound.knock();
      break;
    case 'join':
      sound.chime();
      hud.toast(`${e.name} has joined you.`, 'good');
      break;
    case 'left':
      hud.toast(`${e.name} has gone back down the road.`);
      break;
    case 'unlock':
      sound.chime();
      hud.toast('Ten cells in: the way inside is open. Press Tab.', 'good', 9);
      break;
    case 'smelt':
      sound.hiss(0.35);
      break;
    case 'out':
      if (game.time - lastOutSaid > 40) {
        lastOutSaid = game.time;
        hud.toast('A light has burned out for want of coal.', 'bad');
      }
      break;
    case 'full':
      sound.warn();
      break;
    case 'depth':
      sound.chime();
      hud.toast(`${e.depth} levels under the gate.`, 'good');
      break;
  }
}

// ---- the turning of the wheel --------------------------------------------------------------------------
let last = performance.now();
let acc = 0;
let sinceSave = 0;
let fpsAvg = 60;
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
  last = now;
  fpsAvg += (1 / dt - fpsAvg) * 0.05;
  link.fps = fpsAvg;
  const titled = hud.titleOpen;
  const w = game.world;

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
    stage.advance(dt * link.speed);
    sinceSave += dt;
    if (sinceSave > 60) {
      sinceSave = 0;
      void save(false);
    }
  }
  const alpha = Math.min(1, acc / TICK);

  let sky = 1;
  const cam = stage.camera;
  if (link.mode === 'orbit') {
    if (titled) orbit.yaw += dt * 0.03;
    else orbit.update(dt, input, w, link.cut, !marker.busy);
    orbit.apply(cam, w, link.cut);
    if (link.cut !== null) sky = 0;
  } else {
    fly.update(dt, input, w, !marker.choosingDepth);
    fly.apply(cam);
    const x = Math.floor(fly.pos.x), y = Math.floor(fly.pos.y), z = Math.floor(fly.pos.z);
    sky = w.inWorld(x, y, z) ? (w.lightAt(x, y, z) & 15) / 15 : 1;
  }
  link.locked = input.locked;
  if (!titled) marker.update();
  stage.frame(now / 1000, dt, sky, link.cut, link.lamp && link.mode === 'fly');
  const d = stage.def;
  view.far = link.cut !== null ? d.farOut : d.farIn + (d.farOut - d.farIn) * stage.open;
  view.update(cam.position.x, cam.position.y, cam.position.z, d.meshMs);
  actors.update(game, alpha, now / 1000, dt);
  stage.render();
  hud.update(dt);
  sound.ambience(1 - stage.open);
  input.endFrame();

  // A machine that cannot keep up is given less to draw, once, and told so.
  if (!titled && !autoDropped && link.quality !== 'low') {
    fpsSlow = fpsAvg < 24 ? fpsSlow + dt : 0;
    if (fpsSlow > 6) {
      autoDropped = true;
      link.setQuality(link.quality === 'high' ? 'medium' : 'low');
      hud.toast('The picture has been made plainer to keep it smooth. It can be changed back under ☰.', '', 9);
    }
  }
}

window.addEventListener('resize', () => stage.resize());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !hud.titleOpen) void save(false);
});

// ---- beginning -----------------------------------------------------------------------------------------
orbit.jump(GATE_X, GROUND, GATE_Z + 6, 40);
if (params.has('day')) stage.dayPhase = Number(params.get('day'));

function begin(): void {
  const name = params.get('demo');
  if (name) demo(game, name, Number(params.get('run') ?? 0));
  if (params.get('view') === 'fly') {
    game.unlocked = true;
    toggleCamera();
    if (params.has('fx')) fly.pos.set(Number(params.get('fx')), Number(params.get('fy')), Number(params.get('fz')));
    if (params.has('fyaw')) fly.yaw = Number(params.get('fyaw'));
    if (params.has('fpitch')) fly.pitch = Number(params.get('fpitch'));
  }
  if (params.has('yaw')) orbit.yaw = Number(params.get('yaw'));
  if (params.has('pitch')) orbit.pitch = Number(params.get('pitch'));
  if (params.has('dist')) orbit.jump(Number(params.get('x') ?? GATE_X), GROUND, Number(params.get('z') ?? GATE_Z + 6), Number(params.get('dist')));
  if (params.has('cut')) setCut(Number(params.get('cut')));
  if (params.has('speed')) link.setSpeed(Number(params.get('speed')));
}

if (params.has('play') || params.has('demo')) {
  begin();
} else {
  void savedAt().then((when) => {
    hud.showTitle(when, (resume) => {
      sound.start();
      if (!resume) return;
      void loadGame().then((s) => {
        if (s) setGame(s.game, s.camera);
        else hud.toast('The saved game could not be read. This is a new one.', 'bad');
      });
    });
  });
}
requestAnimationFrame(frame);

// A handle for looking at things from the console, and for tests.
(window as unknown as Record<string, unknown>).dbg = {
  get game() {
    return game;
  },
  get marker() {
    return marker;
  },
  get view() {
    return view;
  },
  stage,
  orbit,
  fly,
  link,
  hud,
  setCut,
  toggleCamera,
};
