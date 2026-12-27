// Dragon-sickness: where everything is put together and set going.
import * as THREE from 'three';
import { propLib } from './art/props';
import { Sound } from './audio';
import { demo } from './demo';
import { ActorsView } from './render/actors';
import { KING_EYE, KingRig, OrbitRig, underRock } from './render/camera';
import { Stage, type Quality } from './render/stage';
import { U } from './render/shaders';
import { TerrainView } from './render/terrainView';
import { clearSave, loadGame, saveGame, savedAt, staleSave, type CameraState } from './save';
import { RES_NAME } from './sim/blocks';
import { GATE, GATES, GATE_X, GATE_Z, GROUND, MOUTH, SMELT, STRUCTS, TICK, TRADES, TREE_CFG, WAR, WY, cellKey, isDoor } from './sim/config';
import { PEAK_TOP, PEAK_X, PEAK_Z } from './sim/gen';
import { A_FELL, DOOR_X, DOOR_Z, Game, type Body, type GameEvent } from './sim/game';
import { SKY_MAX, skyOf } from './sim/world';
import { Hud, type HudLink } from './ui/hud';
import { Input } from './ui/input';
import { Marker, gateCost } from './ui/marker';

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
const king = new KingRig();
/** Tests and pictures are made without taking hold of the mouse. */
const noLock = params.has('nolock');

let game = new Game(Number(params.get('seed') ?? 7));
let view = new TerrainView(game.world, propLib(), stage.def.detail);
let actors = new ActorsView(game.world);
let marker = new Marker(game, actors, stage.camera, input, canvas);
stage.scene.add(view.group, actors.group);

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
  marker.onApply = (n, tool, why) => {
    // Rock about the way in that was asked for is left standing: said, so that it is not wondered at.
    const spared = game.gateSpared;
    game.gateSpared = 0;
    if (n > 0) sound.click();
    if (n > 0 && tool === 'gate' && game.gatePlan) {
      // What has been ordered, what it wants, and - if the stores cannot cover it - where the rest is to come from.
      const def = GATES[game.gatePlan.level];
      const short = def.cost.filter(([k, c]) => game.total[k] < c).map(([k]) => RES_NAME[k].toLowerCase());
      hud.toast(
        `The ${def.name.toLowerCase()} is to be built: the dwarfs bring ${gateCost(def.level)} to the way in.` +
          (short.length ? ` There is not ${short.join(' or ')} enough yet${short.includes('wood') ? ' - Gather (6) fells trees' : ''}${short.includes('iron') ? ' - a furnace makes iron of ore and coal' : ''}.` : ''),
        short.length ? '' : 'good', 9);
    } else if (spared > 0 && tool !== 'cancel' && tool !== 'remove') {
      hud.toast('The rock about the way in is left standing: the gate is set in it, and the next is cut out of it - Construct (3), then Entrance gate (5).', n > 0 ? '' : 'bad', 8);
    } else if (n > 0) {
      // Nothing to say: the mark on the rock says it.
    } else if (why) hud.toast(why + '.', 'bad', 4);
    else if (tool !== 'none') hud.toast(tool === 'cancel' ? 'Nothing there to take back.' : 'Nothing there that this can be done to.', '', 3);
  };
}
wire();

/** The king is sent somewhere on foot, by a click with nothing in hand. */
function wireOrders(): void {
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
      hud.toast('The king goes, and those under arms with him: where he stops out of doors they close up into a block, two deep, shields before them. Press, pull and let go to say which way it faces.', '', 11);
    } else if (!saidOrder && band === 0) {
      saidOrder = true;
      hud.toast('Out of doors the king goes where you click, with nothing in hand. Click the way in to bring him home.', '', 8);
    }
  };
}
wireOrders();

function remakeView(): void {
  stage.scene.remove(view.group);
  view.dispose();
  view = new TerrainView(game.world, propLib(), stage.def.detail);
  view.setCut(link.cut);
  stage.scene.add(view.group);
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
  view = new TerrainView(g.world, propLib(), stage.def.detail);
  actors = new ActorsView(g.world);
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
let saidOrder = false, saidBlock = false;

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

function kingByDoor(): boolean {
  const k = game.king;
  return Math.hypot(k.x - DOOR_X, k.z - DOOR_Z) < 3.5 && Math.abs(k.y - GROUND) < 1.5;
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
    const why = game.kingGoal === cellKey(Math.floor(game.doorX), GROUND, GATE_Z - 1) ? '' : game.kingHome();
    sayAway(why && why !== 'in' ? why : 'The king is out of doors: he walks back to the way in, and there you are him again.');
    return;
  }
  if (mouth && !walked) {
    // He waits in the mouth of his own tunnel: the way back to him is there.
    if (atDoor) {
      sayAway('The king is not at the gate. He waits in the mouth of the tunnel he walked out of: bring the camera up close to it.');
      return;
    }
    if (!byMouth(false)) {
      sayAway('The king waits in the mouth of the tunnel he walked out of. Bring the camera up close to it to be him again.');
      return;
    }
  }
  marker.cancel();
  hud.closePanel();
  const door = !walked && (atDoor || (link.cut === null && kingByDoor()));
  const go = (): void => {
    if (door) {
      k.x = DOOR_X;
      k.y = GROUND;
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
 */
function leaveKing(byDoor: boolean, byMouth = false): void {
  if (link.mode !== 'king' || blend) return;
  const w = game.world, k = game.king;
  king.leave(k);
  input.lock(false);
  marker.cancel();
  hud.closePanel();
  link.mode = 'orbit';
  if (byMouth) {
    // On out the way he was going, to the nearest ground the camera may be over; from there it looks
    // back at the mountain, and at him standing in the mouth of his tunnel.
    const fx = -Math.sin(king.yaw), fz = -Math.cos(king.yaw);
    const at = orbit.nearest(w, k.x + fx * 4, k.z + fz * 4) ?? { x: DOOR_X, z: GATE_Z + 8 };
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
      hud.toast('Out of doors the king stays where he is, and the camera goes on. Bring it back up close to him to be him again.', '', 8);
    }
  } else if (byDoor || kingByDoor()) {
    // On out of the gate the way he was looking, and up: the land before the mountain opens out.
    let yaw = king.yaw - Math.PI;
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    yaw = Math.PI + Math.max(-0.75, Math.min(0.75, yaw));
    const fx = -Math.sin(yaw);
    orbit.face(yaw, 0.3);
    orbit.jump(Math.max(DOOR_X - 5, Math.min(DOOR_X + 5, DOOR_X + fx * 8)), GROUND, GATE_Z + 8.6, 8);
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
    hud.toast(`There is no gate to shut: the way in is a hole in the rock. Construct (3), then Entrance gate (5), has a ${GATES[1].name.toLowerCase()} built.`, 'bad', 7);
    return;
  }
  if (game.workGate()) return;
  hud.toast(
    link.mode === 'king'
      ? 'The king is not at the gate. He has to go there to shut it or open it - or have the dwarfs keep it (K).'
      : 'The king stands too far from the gate to shut it or open it. Be the king (Tab) and go there - or have the dwarfs keep it (K).',
    'bad', 7);
}

/** Have the dwarfs keep the gate - shut at nightfall, open at daybreak - or not. */
function toggleKeep(): void {
  if (game.gateLevel === 0) {
    hud.toast(`There is no gate to keep: the way in is a hole in the rock. Construct (3), then Entrance gate (5), has a ${GATES[1].name.toLowerCase()} built.`, 'bad', 7);
    return;
  }
  game.keepGate(!game.gateKept);
  hud.toast(
    game.gateKept
      ? 'The dwarfs keep the gate: at nightfall the nearest of them runs to shut it, and one opens it at daybreak.'
      : 'Nobody keeps the gate: it is as the king leaves it.',
    '', 7);
}

// ---- keys and the mouse ------------------------------------------------------------------------------
/** A panel is opened: the mouse is let go, so that it can be used in it. */
function freeMouse(): void {
  input.lock(false);
}

/**
 * A click with nothing in hand, on something that answers to it: a furnace is banked or lit, a workbench
 * shows what is to be made, a trader trades. True if it was on such a thing.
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
        s === 0 ? (th.trader.lone ? 'That merchant is still on the road. It stops before the gate.' : 'That trader is still on the way to a table.')
          : s === 3 ? 'That trader is out cold. It will come round when the raiders are gone.'
            : s === 4 || th.trader.bare ? 'That trader has been robbed, and has nothing left to trade.'
              : 'That trader has packed up and is going home.', '', 3);
    }
    sound.click();
    return true;
  }
  const s = th.struct;
  if (!s) return false;
  if (!s.built) return false;
  if (SMELT[s.kind]) hud.openFurnace(s);
  else if (s.kind === 'bench' || s.kind === 'smithy') hud.openBench(s.kind);
  else if (s.kind === 'rack' || s.kind === 'kingrack') hud.openRack(s);
  else if (isDoor(s.kind)) {
    // A door is worked where it hangs: no panel, and the mouse stays as it is.
    game.toggleDoor(s);
    return true;
  } else return false;
  freeMouse();
  sound.click();
  return true;
}

input.onPress = (b) => {
  sound.start();
  if (hud.titleOpen) return;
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
  if (!hud.titleOpen) marker.release(b);
};
input.onKey = (raw, e) => {
  if (hud.titleOpen) return;
  sound.start();
  const code = raw === 'NumpadEnter' ? 'Enter' : raw;
  if (code === 'Escape' && hud.closePanel()) return;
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
      // Under arms: the shields, up or down.
      if (game.kingArmed) {
        const why = game.setWall(!game.wall);
        if (why) hud.toast(why, 'bad', 5);
      }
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
      hud.toast('Ten cells in: you can go inside. Bring the camera up close to the way in, or press Tab.', 'good', 10);
      break;
    case 'timber':
      // A load of what the gate wants is set down at it.
      sound.place(Math.max(0.3, nearness(GATE_X, GROUND, GATE_Z)));
      break;
    case 'gateBuilt':
      sound.chime();
      hud.toast(
        e.level === 1
          ? `The ${GATES[1].name.toLowerCase()} stands. The king shuts and opens it (G, at the door) - or the dwarfs keep it by night (K). It is too low for the folk of the valley: no trader comes in by it.`
          : e.level === 2
            ? `The ${GATES[2].name.toLowerCase()} stands, three cells high: the folk of the valley can come in by it with their barrows - and so can those who rob markets by night.`
            : `The ${GATES[3].name.toLowerCase()} stands: oak bound with iron, in a frame of carved stone.`,
        'good', 12);
      break;
    case 'gate':
      sound.thud(nearness(GATE_X, GROUND, GATE_Z) * 0.9 + 0.1);
      if (e.by === 'raiders') break;
      if (e.by) hud.toast(e.shut ? `${e.by} has shut the gate for the night.` : `${e.by} has opened the gate: it is day.`, '', 5);
      else hud.toast(e.shut ? 'The gate is shut. The dwarfs still push through it; nobody else comes in or goes out.' : 'The gate stands open.', '', 4);
      break;
    case 'dusk':
      if (e.market) {
        sound.warn();
        hud.toast(
          game.gateShut
            ? 'Night falls. There are those who rob markets by night: the gate is shut, and should stay so until morning.'
            : e.kept
              ? 'Night falls, and there are those who rob markets by night. A dwarf is running to shut the gate.'
              : 'Night falls, and there are those who rob markets by night. Shut the gate (G, at the gate) - or have the dwarfs keep it (K).',
          game.gateShut ? '' : 'bad', 10);
      } else hud.toast('Night falls.', '', 4);
      break;
    case 'dawn':
      hud.toast(e.robbed ? 'Day breaks. No trader will come today: word of the robbery has gone down the valley.' : 'Day breaks.', e.robbed ? 'bad' : '', e.robbed ? 9 : 4);
      break;
    case 'raid':
      if (e.what === 'come') {
        sound.warn();
        hud.toast(game.gateShut ? 'Raiders are coming out of the woods. The gate is shut.' : 'Raiders are coming out of the woods - and the gate stands open!', 'bad', 9);
      } else if (e.what === 'shut') hud.toast('The raiders stand before a shut gate.', '', 6);
      else if (e.what === 'in') {
        sound.warn();
        hud.toast('The raiders are in at the gate, and making for the market!', 'bad', 8);
      } else if (e.what === 'struck') {
        sound.warn();
        hud.toast('The raiders are beating the traders down, and breaking up their stalls!', 'bad', 8);
      } else if (e.what === 'robbed') hud.toast('The market has been robbed, and none will come to trade tomorrow.', 'bad', 9);
      else if (e.what === 'woke') hud.toast('The traders come round, robbed and beaten. They are going home without their barrows - and they will tell the valley why.', 'bad', 11);
      else if (e.what === 'opened') hud.toast('The raiders have thrown the gate open on their way out.', 'bad', 7);
      else if (e.what === 'forced') {
        sound.warn();
        hud.toast('The gate was opened with raiders at it - and they have their feet in it!', 'bad', 8);
      }
      else hud.toast('The raiders have gone off empty-handed.', 'good', 7);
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
        door: 'The door is hung, and shut. Click it with nothing in hand - or press G beside it - to open it or shut it. Your own folk go through it either way.',
        ingate: 'The inner gate is hung, and shut. Click it with nothing in hand - or press G beside it - to open it or shut it. Your own folk go through it either way.',
        yard: 'A stockpile is fenced and ready: what lies about is carried into it.',
        bench: 'The workbench is built. Click it, with nothing in hand, to order torches, lanterns and ladders.',
        furnace: 'The iron furnace is built. It burns by itself when it has ore and coal; click it to bank it.',
        kiln: 'The stone furnace is built. It burns rock into stone when it has rock and coal; click it to bank it.',
        goldforge: 'The gold furnace is built. It melts gold ore into nuggets when it has ore and coal; click it to bank it.',
        mint: 'The mint is built. It strikes each nugget of gold into four hundred coins, by itself; click it to stop it.',
        smithy: "The armourer's bench is built. Click it, with nothing in hand, to order suits of armour, great shields and spears.",
        rack: 'A weapon rack stands. What arms there are will be carried to it; click it to have the dwarfs take them up.',
        meet: 'The gathering place stands: a cask, under a sign. Dwarfs with nothing to do come to it - to talk, smoke and drink - and leave it when there is work.',
      };
      if (said[e.kind]) hud.toast(said[e.kind], 'good', 8);
      break;
    }
    case 'door':
      sound.door(Math.max(0.35, nearness(e.x, e.y, e.z)), e.shut);
      break;
    case 'razed':
      hud.toast(`The ${STRUCTS[e.kind].name.toLowerCase()} has been taken down.`, '', 4);
      break;
    case 'furnace':
      sound.hiss(Math.max(0.3, nearness(e.x, e.y, e.z)));
      if (e.kind === 'mint') hud.toast(e.on ? 'The mint is set to work: it strikes coins while it has nuggets.' : 'The mint is stopped: nothing is struck until it is set to work again.', '', 4);
      else {
        const name = STRUCTS[e.kind].name.toLowerCase();
        hud.toast(e.on ? `The ${name} is lit: it burns when it has ${RES_NAME[SMELT[e.kind]!.in].toLowerCase()} and coal.` : `The ${name} is banked: it burns nothing until it is lit again.`, '', 4);
      }
      break;
    case 'craft':
      sound.place(0.25);
      break;
    case 'armed':
      sound.clank(Math.max(0.25, nearness(e.x, e.y, e.z)));
      break;
    case 'muster':
      if (e.on) sound.horn();
      hud.toast(
        e.on ? 'The king goes armed, and his dwarfs with him: each there is a set for takes armour, shield and spear from the racks. Under arms they do no work - they follow the king.'
          : 'At ease: the king lays his arms by, and the dwarfs carry theirs back to the racks and go to their work.', '', 9);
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
      hud.toast(
        e.on ? 'Shields up: they stand and go as a wall. It is slow - but a blow from in front does next to nothing, and the ranks thrust in their turn at whoever comes within reach of the spears.'
          : 'Shields down: they march. Quick on their feet, and half as safe.', '', 7);
      break;
    case 'kingin':
      // He has walked in under the mountain: the one who plays is him again.
      walkedIn = true;
      break;
    case 'fell':
      sound.thud(Math.max(0.3, nearness(e.x, e.y, e.z)));
      if (e.who === 0) hud.toast(e.king ? 'The king is down! He will be on his feet again in a moment - if they leave him be.' : 'A dwarf of the block is down. It will be on its feet again in a moment.', 'bad', 6);
      // (Counted here: the game counts them at the start of a tick, and this one fell in the middle of it.)
      else if (!game.traders.some((t) => t.raid && t.dead <= 0)) hud.toast(e.who === 2 ? 'The last of the goblins lies on the ground.' : 'The last of the raiders lies on the ground.', 'good', 6);
      break;
    case 'goblins':
      if (e.what === 'come') {
        sound.warn();
        sound.chitter();
        hud.toast(`Goblins! ${e.n} of them are coming out of the woods: they have smelt the gold, and the way in stands open.`, 'bad', 10);
      } else if (e.what === 'shut') hud.toast('The goblins find the way in shut against them.', '', 6);
      else if (e.what === 'in') {
        sound.chitter();
        hud.toast('The goblins are in, and running for the gold!', 'bad', 8);
      } else if (e.what === 'stole') hud.toast(`The goblins are off into the woods with ${e.n} coins.`, 'bad', 9);
      else hud.toast('The goblins are gone, and have taken nothing.', 'good', 7);
      break;
    case 'hoard':
      if (e.on) {
        sound.chime();
        hud.toast('A hoard is begun: the dwarfs heap the coins there, and when the place is full the heap spreads over the floor round it.', 'good', 8);
      } else hud.toast('The hoard is no more: its coins lie loose where they were heaped.', '', 5);
      break;
    case 'market':
      if (e.open) {
        sound.chime();
        if (game.gateLevel >= GATE.tall) hud.toast('The market wall stands. Traders will come along the road and in by the gate: click one, with nothing in hand, to trade.', 'good', 10);
        else hud.toast(`The market wall stands - but no trader will come to it: the folk of the valley stand a head and more over a dwarf, and will not stoop in at so low a way with their barrows. Build the ${GATES[GATE.tall].name.toLowerCase()}: Construct (3), then Entrance gate (5).`, 'bad', 12);
      } else hud.toast('The market is no more.', '', 4);
      break;
    case 'trader':
      // The first to come is news; after that they come and go.
      if (e.came && e.lone) {
        const d = TRADES[e.deal ?? 0];
        hud.toast(`A travelling merchant has stopped on the road before the gate. Today it takes ${RES_NAME[d.give].toLowerCase()}: ${d.n} for ${d.m} gold. Click it to trade.`, 'good', 9);
      } else if (e.came && game.traders.filter((t) => t.state < 2).length <= 1) hud.toast('A trader has come along the road with a barrow.', '', 5);
      break;
    case 'trade':
      sound.chime();
      hud.toast(`${e.n} ${RES_NAME[e.give].toLowerCase()} for ${e.m} ${RES_NAME[e.get].toLowerCase()}.`, 'good', 3);
      break;
    case 'hint':
      if (e.what === 'bench') hud.toast('Torches, lanterns and ladders are made at a workbench, and there is none: Construct (3), then Workbench (1).', 'bad', 10);
      else if (e.what === 'wood') hud.toast('The dwarfs want ladders, and there is no wood to make them of. Fell trees for it (6), or buy it of the traders at a market.', 'bad', 10);
      else if (e.what === 'yard') hud.toast('There is no stockpile: what is dug is set down where the dwarfs stand. A Stockpile under the mountain (3, then 4) gathers it.', '', 10);
      else if (e.what === 'gate') hud.toast('A trader found the gate shut and turned back. None comes in while it is shut.', 'bad', 8);
      else if (e.what === 'coins') hud.toast('Coins are not kept in a stockpile any more: they lie beside it. Begin a hoard for them - Hold (8), then Hoard (1).', '', 12);
      else if (e.what === 'hoard') hud.toast('Coins lie on the floor where they were set down, and there is no hoard to heap them in: Hold (8), then Hoard (1) - on a floor under the mountain.', '', 11);
      else if (e.what === 'rack') hud.toast("Arms are made, and there is no rack to keep them on: Arms (7), then Weapon rack (2) for the dwarfs' - and King's rack (3) for his own.", '', 10);
      else if (e.what === 'arms') hud.toast("The king's armour, shield and spear stand on his rack. Click the king's rack to call to arms.", 'good', 10);
      else if (e.what === 'blockway') hud.toast('Somebody stands in the way of the block, and it does not march through them. Send it round, or wait for them to pass.', '', 7);
      else if (e.what === 'furnaces') hud.toast('The furnace smelts iron now, and nothing else: rock is burnt into stone in a Stone furnace - Construct (3), then 6. What rock and stone was in it lies beside it.', '', 14);
      else if (e.what === 'lowgate') hud.toast(`No trader will come to the market: the folk of the valley stand a head and more over a dwarf, and will not stoop in at so low a way with their barrows. Build the ${GATES[GATE.tall].name.toLowerCase()}: Construct (3), then Entrance gate (5).`, 'bad', 12);
      else hud.toast('The traders find no way to the market. They stand a head and more over a dwarf, and push loaded barrows: they want a way three cells high from the gate to its way in.', 'bad', 10);
      break;
    case 'chop':
      sound.chop(nearness(e.x, e.y, e.z));
      break;
    case 'swing':
      sound.pick(0.8);
      break;
    case 'felled':
      sound.thud(Math.max(0.25, nearness(e.x, e.y, e.z)));
      if (game.felled === 1) hud.toast(`A tree is down: ${TREE_CFG.wood} wood lies where it stood.`, 'good', 6);
      break;
    case 'out':
      if (game.time - lastOutSaid > 40) {
        lastOutSaid = game.time;
        hud.toast('A light has burned out for want of coal.', 'bad');
      }
      break;
    case 'full':
      sound.warn();
      hud.toast('The stockpiles are full: what is dug is set down on the floor until there is room. Another Stockpile (3, then 4) makes some.', 'bad', 8);
      break;
    case 'depth':
      sound.chime();
      hud.toast(`${e.depth} levels under the way in.`, 'good');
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

  // The dwarfs greet their king when he is among them: when the one who plays is.
  game.kingIn = !titled && link.mode === 'king';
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
  if (titled) {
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
      orbit.update(dt, input, w, link.cut, !marker.busy, !marker.choosingDepth, h && input.over && (link.cut !== null || h.y < GROUND + 9) ? zoomTo : null);
      // Brought up close to the gate, as if to look in: it goes in, and is the king.
      if (link.cut === null && game.unlocked && snapRest <= 0 && !marker.busy) {
        const t = orbit.target;
        const near = Math.abs(t.x - DOOR_X) < 2.8 && t.z < GATE_Z + 3.4;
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
      king.update(dt, input, w, true, !marker.choosingDepth);
      king.leave(game.king);
      for (let i = 0; i < king.bumps.length; i += 3) game.kingBumps(king.bumps[i], king.bumps[i + 1], king.bumps[i + 2], dt);
      // He has walked to the door: there he stays, and the camera goes on out.
      if (king.atDoor) leaveKing(true);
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
  // Out of doors, trees in the way of what is looked at are seen through: the further off, the wider the way.
  if (link.mode === 'orbit' && link.cut === null) {
    if (titled) U.uSee.value.set(cam.position.x, cam.position.y, cam.position.z - 1, 0.01);
    else U.uSee.value.set(orbit.target.x, orbit.target.y + 1, orbit.target.z, 2.2 + orbit.dist * 0.09);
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
  view.update(cam.position.x, cam.position.y, cam.position.z, d.meshMs);
  actors.eye.copy(cam.position);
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
    kingMarkText.textContent = off ? 'The king waits that way' : 'The king waits here';
  }
  kingMark.classList.toggle('near', byMouth(false));
  kingMark.style.transform = `translate(${(cx + dx).toFixed(1)}px, ${(cy + dy).toFixed(1)}px)`;
  kingMark.style.setProperty('--turn', `${Math.atan2(dy, dx).toFixed(3)}rad`);
}

/** What the dwarfs are saying to their king, put over their heads. */
const zoomTo = { x: 0, z: 0 };
const vSay = new THREE.Vector3();
function speak(titled: boolean, alpha: number): void {
  const list: { id: number; text: string; x: number; y: number }[] = [];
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
      vSay.set(t.ox + (t.rx - t.ox) * alpha, t.oy + (t.ry - t.oy) * alpha + (t.gob ? 1.75 : 2.3), t.oz + (t.rz - t.oz) * alpha);
      if (vSay.distanceToSquared(cam.position) > 70 * 70) continue;
      vSay.project(cam);
      if (vSay.z > 1 || vSay.z < -1) continue;
      const x = (vSay.x * 0.5 + 0.5) * wd, y = (-vSay.y * 0.5 + 0.5) * ht;
      if (x < 40 || x > wd - 40 || y < 50 || y > ht - 20) continue;
      list.push({ id: t.id, text: t.say, x, y });
    }
  }
  hud.sayings(list);

  // How far each tree is on its way down: a small bar at the tree, and one over the dwarf who is at it.
  const bars: { id: number; x: number; y: number; part: number; kind?: string }[] = [];
  const fight = game.foes > 0 || game.kingHp < WAR.hp || game.kingDown > 0 || game.traders.some((t) => t.raid && t.hp < (t.gob ? WAR.goblin.hp : WAR.raider.hp));
  // (A piece on the armourer's bench: how far it has got.)
  const smithing = game.smithing;
  if (!titled && (game.fells.size > 0 || game.gatePlan || fight || smithing.length > 0)) {
    const cam = stage.camera, c = cam.position, w = game.world;
    const wd = canvas.clientWidth, ht = canvas.clientHeight;
    const put = (id: number, x: number, y: number, z: number, part: number, kind?: string): void => {
      vSay.set(x, y, z);
      const far = vSay.distanceTo(c);
      if (far > 90 || far < 0.5) return;
      // Not through the mountain.
      if (w.raycast(c.x, c.y, c.z, (x - c.x) / far, (y - c.y) / far, (z - c.z) / far, far - 0.6)) return;
      vSay.project(cam);
      if (vSay.z > 1 || vSay.z < -1) return;
      const sx = (vSay.x * 0.5 + 0.5) * wd, sy = (-vSay.y * 0.5 + 0.5) * ht;
      if (sx < 30 || sx > wd - 30 || sy < 40 || sy > ht - 20) return;
      bars.push({ id, x: sx, y: sy, part, kind });
    };
    if (fight) {
      // Whoever has been hurt: how much is left in it.
      for (const d of game.dwarfs) {
        if (!d.armed || d.hp >= WAR.hp) continue;
        put(-2000000 - d.id, d.ox + (d.rx - d.ox) * alpha, d.oy + (d.ry - d.oy) * alpha + 1.8, d.oz + (d.rz - d.oz) * alpha, d.hp / WAR.hp, 'hp');
      }
      if (game.kingHp < WAR.hp && link.mode !== 'king') put(-2999999, game.king.x, game.king.y + 1.9, game.king.z, game.kingHp / WAR.hp, 'hp');
      for (const t of game.traders) {
        if (!t.raid || t.dead > 0) continue;
        const full = t.gob ? WAR.goblin.hp : WAR.raider.hp;
        if (t.hp >= full) continue;
        put(-3000000 - t.id, t.ox + (t.rx - t.ox) * alpha, t.oy + (t.ry - t.oy) * alpha + (t.gob ? 1.6 : 2.15), t.oz + (t.rz - t.oz) * alpha, t.hp / full, 'foe');
      }
    }
    for (const [key, done] of game.fells) {
      const f = game.felling(key);
      if (done <= 0 && !(f.who && f.who.act === A_FELL)) continue;
      const x = key & 255, z = (key >> 8) & 255, y = Math.floor(key / 65536);
      put(key, x + 0.5, y + 2.5, z + 0.5, f.part);
      const d = f.who;
      if (d && d.act === A_FELL) put(-1 - d.id, d.ox + (d.rx - d.ox) * alpha, d.oy + (d.ry - d.oy) * alpha + 1.68, d.oz + (d.rz - d.oz) * alpha, f.part);
    }
    // What is being made at an armourer's bench: a bar over the bench, as over a tree that is being felled.
    for (const s of smithing) put(-4000000 - s.id, s.x + s.sx / 2, s.y + 2.15, s.z + s.sz / 2, s.part);
    // And how much of what the gate being built wants has been brought: a bar before the way in.
    const plan = game.gatePlan;
    if (plan) put(-1000000, GATE_X - 1 + GATES[plan.level].w / 2, GROUND + 1.5, GATE_Z + 0.9, game.gateDone);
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
}

if (params.has('play') || params.has('demo')) {
  begin();
} else {
  void Promise.all([savedAt(), staleSave()]).then(([when, stale]) => {
    hud.showTitle(when, stale, (resume) => {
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
  get actors() {
    return actors;
  },
  stage,
  orbit,
  king,
  link,
  hud,
  input,
  setCut,
  toggleCamera,
  toggleGate,
  enterKing,
  leaveKing,
};
