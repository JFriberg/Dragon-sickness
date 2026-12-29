// How one who goes armed bears its shield and its spear: on the march, at rest, and in the wall of shields.
// Everything here is worked out in the frame of the bearer's place - its feet at the origin, x to its
// left, z the way it faces - and in true measure: a shield is as large in the hand of a tall dwarf as of
// a short one. The arms are then laid on what they hold: each is aimed from its shoulder at the grip, and
// shows as much of its length as lies between the two, as an arm that bends would.
import * as THREE from 'three';
import { JOINT } from '../art/dwarf';
import { SHIELD, SPEAR } from '../art/arms';
import { WAR } from '../sim/config';

/** From the shoulder to the middle of the fist, in the measure the figure is modelled in. */
const ARM = 0.452;
/** How little and how much of its length an arm may show. */
const SHORT = 0.7, LONG = 1.07;

/**
 * The wall: one face, two shields high. `foot` is where the foot of a front-rank shield stands, from its
 * bearer's place - a hair in the ground - and how far the whole wall leans back on those who hold it. A
 * shield of the rear rank stands on the tops of two of those, over the joint between them and in the same
 * face: a second course, laid as stone is. A shield is as wide as a place in the line, so neither course
 * has a gap in it; the one opening is the cut in the top of each shield of the lower course, and there
 * the spears go out - the front rank's on its sill, the rear rank's `over` that.
 * `front` and `rear` are how the bearers stand: how far from their places, turned how far (the left
 * shoulder forward), leaning and sunk on their legs how much; how far behind the place where its shaft
 * rests the hand has the spear, how far from the butt, and how the spear lies. A thrust carries the spear
 * `thrust` forward: `reach` of that with the hand, the rest through it.
 */
export const WALLS = {
  foot: { x: -0.12, y: -0.035, z: 0.46, tilt: 0.14 },
  /** Marching, the whole wall is borne this far off the ground. */
  lift: 0.1,
  front: { bx: 0.13, bz: -0.24, turn: 0.4, lean: 0.12, squat: 0.15, hand: 0.36, grip: 0.6, pitch: -0.03 },
  rear: { bx: -0.08, bz: 0.14, turn: 0.3, lean: 0.24, squat: 0, legs: 0.34, hand: 0.82, grip: 0.72, pitch: -0.05, over: 0.085 },
  thrust: 0.75,
  reach: 0.22,
};

/** What is asked: who bears them, and what it is at. */
export interface Bearing {
  tall: number;
  broad: number;
  /** How far it is into its place in the wall (0 not at all, 1 set), and in which rank of it (1 the front, 2 behind). */
  wall: number;
  tier: number;
  /** How much of a stride it is taking (0 standing, 1 walking), and where in it. */
  pace: number;
  ph: number;
  /** How it leans into its walk, and how far the step it is in lifts it. */
  lean: number;
  bob: number;
  breath: number;
  /** How far its spear is out in a thrust: 0 drawn back, 1 at its full reach. */
  out: number;
  /** How far off the ground the wall is borne: 0 grounded, 1 on the march. */
  lift: number;
  /** How much clear height there is over the floor it stands on. */
  room: number;
}

/** What comes of it. */
export interface Borne {
  /** The body: where it stands from its place, how far it is turned about, how it leans, and how far it is sunk on its legs. */
  bx: number;
  bz: number;
  turn: number;
  lean: number;
  squat: number;
  /** Its legs: the one at -x and the one at +x. */
  legA: number;
  legB: number;
  /** The arm at +x, which has the shield: raised, turned, and how much of its length shows. And the arm at -x, which has the spear. */
  sRx: number;
  sRy: number;
  sLen: number;
  pRx: number;
  pRy: number;
  pLen: number;
  /** The shield and the spear, in the frame of its place. */
  shield: THREE.Matrix4;
  spear: THREE.Matrix4;
}

export function borne(): Borne {
  return { bx: 0, bz: 0, turn: 0, lean: 0, squat: 0, legA: 0, legB: 0, sRx: 0, sRy: 0, sLen: 1, pRx: 0, pRy: 0, pLen: 1, shield: new THREE.Matrix4(), spear: new THREE.Matrix4() };
}

const mBody = new THREE.Matrix4(), mInv = new THREE.Matrix4(), mA = new THREE.Matrix4(), mR = new THREE.Matrix4();
const eu = new THREE.Euler();
const vS = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3();
const smooth = (t: number): number => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

/** The body in the frame of its place. */
function body(bx: number, by: number, bz: number, lean: number, turn: number, tall: number, broad: number): THREE.Matrix4 {
  // (Turned with the left shoulder forward: a figure's left is at +x.)
  mBody.makeRotationFromEuler(eu.set(lean, -turn, 0, 'YXZ'));
  mBody.scale(vS.set(broad, tall, broad));
  mBody.setPosition(bx, by, bz);
  return mBody;
}

/** Where the fist of an arm is, in the frame of the place, when the arm at `side` (1 for +x) is raised by `rx` and turned by `ry`. `mBody` is set. */
function fist(side: number, rx: number, ry: number, out: THREE.Vector3): THREE.Vector3 {
  const h = -Math.sin(rx) * ARM;
  out.set(side * JOINT.shoulderX + h * Math.sin(ry), JOINT.shoulderY - Math.cos(rx) * ARM, h * Math.cos(ry));
  return out.applyMatrix4(mBody);
}

const aimed = { rx: 0, ry: 0, len: 1 };
/**
 * Lay the arm at `side` on what it holds: a grip that runs from `a` to `b` (in the frame of the place).
 * The hand takes it where it is nearest an arm's length off - by `t0` of the way along, where that is
 * all one. `mInv` is set.
 */
function aim(side: number, a: THREE.Vector3, b: THREE.Vector3, t0: number): typeof aimed {
  a.applyMatrix4(mInv);
  b.applyMatrix4(mInv);
  const sx = side * JOINT.shoulderX, sy = JOINT.shoulderY;
  let best = 1e9, bx = 0, by = -1, bz = 0, bd = 1;
  for (let n = 0; n <= 12; n++) {
    const t = n / 12;
    const dx = a.x + (b.x - a.x) * t - sx, dy = a.y + (b.y - a.y) * t - sy, dz = a.z + (b.z - a.z) * t;
    const d = Math.hypot(dx, dy, dz);
    const score = Math.abs(d - ARM) + Math.abs(t - t0) * 0.03;
    if (score < best) {
      best = score;
      bx = dx;
      by = dy;
      bz = dz;
      bd = d;
    }
  }
  aimed.rx = -Math.acos(clamp(-by / Math.max(1e-6, bd), -1, 1));
  aimed.ry = Math.hypot(bx, bz) < 1e-4 ? 0 : Math.atan2(bx, bz);
  aimed.len = clamp(bd / ARM, SHORT, LONG);
  return aimed;
}

/** How one bears its shield and spear. */
export function bear(i: Bearing, o: Borne): Borne {
  const S = SHIELD, W = WALLS;
  const k = smooth(clamp(i.wall, 0, 1));
  const give = i.pace > 0 ? Math.sin(i.ph * 2) * 0.03 * i.pace : i.breath * 0.012;
  const stride = Math.sin(i.ph) * i.pace;

  // ---- borne at its side: the shield on the left arm, its face turned half forward; the spear in the right hand, upright
  // where there is room for it over its head, and sloped forward under a roof.
  // (A thrust from there: the spear comes down level before it, and goes out.)
  const jab = i.out * (1 - k);
  body(0, i.bob, 0, i.lean, 0, i.tall, i.broad);
  const sF = fist(1, -0.2 - 0.06 * i.pace - give, 0.45, vA);
  const cYaw = 0.5;
  // A walking dwarf bears them a hand's breadth off the floor; one that stands, grounds them.
  const off = i.pace * (0.1 + 0.02 * Math.sin(i.ph * 2));
  const lo = S.h / 2 + S.gripLo, hi = S.h / 2 + S.gripHi;
  const cGrip = clamp(sF.y - off, lo, hi);
  const cFootX = sF.x - (S.gripX * Math.cos(cYaw) + S.gripZ * Math.sin(cYaw));
  const cFootY = sF.y - cGrip;
  const cFootZ = sF.z - (-S.gripX * Math.sin(cYaw) + S.gripZ * Math.cos(cYaw));
  const pF = fist(-1, mix(-0.34 + give, -1.5, jab), -0.12, vB);
  const upright = i.room >= SPEAR + 0.25;
  const slope = upright ? Math.PI / 2 - 0.06 - 0.02 * stride : Math.asin(clamp((i.room - 0.16) / SPEAR, 0.2, 0.99));
  const cPitch = mix(slope, -0.02, jab);
  const cHold = mix(clamp((pF.y - 0.02 - off) / Math.sin(slope), 0.3, 1.5), 1.1 - (W.thrust - W.reach) * jab, jab);
  const cHandX = pF.x, cHandY = pF.y, cHandZ = pF.z;

  // ---- in the wall
  const rear = i.tier === 2;
  const T = rear ? W.rear : W.front;
  const up = W.lift * i.lift;
  // The lower course: its foot in the ground before the front rank, its top where the spears lie. Every
  // shield of the wall lies in one face: so far up it, a point is so high and so far forward.
  const c1 = Math.cos(W.foot.tilt), s1 = Math.sin(W.foot.tilt);
  const wTilt = W.foot.tilt;
  let wFootX = W.foot.x, wFootY = W.foot.y + up, wFootZ = W.foot.z;
  // Where the shaft rests - on the sill of the cut - and the way it lies from there.
  const sill = S.h - S.notch + 0.034;
  let restX = W.foot.x, restY = W.foot.y + up + sill * c1, restZ = W.foot.z - sill * s1;
  if (rear) {
    // The upper course: each stands on the tops of two of the lower, over the joint between them, in
    // the same face. (Its bearer stands a rank behind, and half a place along: that is the bond.)
    wFootY = W.foot.y + up + S.h * c1;
    wFootZ = WAR.depth + W.foot.z - S.h * s1;
    // Its spear goes out through the cut in the shield to its right: over the spear that lies there.
    restX = W.foot.x - WAR.space / 2;
    restY = W.foot.y + up + (sill + W.rear.over) * c1;
    restZ = WAR.depth + W.foot.z - (sill + W.rear.over) * s1;
  }
  const wPitch = T.pitch;
  const reach = W.reach * i.out;
  const wHandX = restX, wHandY = restY - Math.sin(wPitch) * (T.hand - reach), wHandZ = restZ - Math.cos(wPitch) * (T.hand - reach);
  const wHold = T.grip - (W.thrust - W.reach) * i.out;

  // ---- between the two
  o.bx = T.bx * k;
  o.bz = T.bz * k;
  o.turn = T.turn * k;
  o.lean = mix(i.lean, T.lean + 0.05 * i.out, k);
  o.squat = T.squat * k;
  const by = i.bob * (1 - k) - o.squat;
  // On its legs: a foot forward and a foot back, as far as it is sunk between them - and they shuffle as the wall goes.
  const hip = JOINT.hipY * i.tall;
  const sunk = Math.acos(clamp((hip * Math.cos(o.lean) - o.squat) / hip, 0.3, 1));
  const spread = Math.max(sunk, rear ? W.rear.legs : 0.2) + (i.lift > 0 ? Math.sin(i.ph) * 0.12 * i.lift : 0);
  o.legA = mix(stride * 0.74, spread - o.lean, k);
  o.legB = mix(-stride * 0.74, -spread - o.lean, k);

  const footX = mix(cFootX, wFootX, k), footY = mix(cFootY, wFootY, k), footZ = mix(cFootZ, wFootZ, k);
  const yaw = cYaw * (1 - k), tilt = wTilt * k;
  mA.makeRotationFromEuler(eu.set(-tilt, yaw, 0, 'YXZ'));
  o.shield.makeTranslation(0, S.h / 2, 0).premultiply(mA).premultiply(mR.makeTranslation(footX, footY, footZ));

  const pitch = mix(cPitch, wPitch, k);
  const handX = mix(cHandX, wHandX, k), handY = mix(cHandY, wHandY, k), handZ = mix(cHandZ, wHandZ, k);
  const hold = mix(cHold, wHold, k);
  mA.makeRotationX(Math.PI / 2 - pitch);
  o.spear.makeTranslation(0, -hold, 0).premultiply(mA).premultiply(mR.makeTranslation(handX, handY, handZ));

  // ---- the arms, laid on them
  mInv.copy(body(o.bx, by, o.bz, o.lean, o.turn, i.tall, i.broad)).invert();
  vA.set(S.gripX, S.gripLo, S.gripZ).applyMatrix4(o.shield);
  vB.set(S.gripX, S.gripHi, S.gripZ).applyMatrix4(o.shield);
  // (At its side it has the grip where its hand hangs; in the wall, low for the upper course and at the middle for the lower.)
  const t0 = mix((cGrip - lo) / (hi - lo), rear ? 0.1 : 0.55, k);
  let a = aim(1, vA, vB, t0);
  o.sRx = a.rx;
  o.sRy = a.ry;
  o.sLen = a.len;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  vA.set(handX, handY - sp * 0.1, handZ - cp * 0.1);
  vB.set(handX, handY + sp * 0.1, handZ + cp * 0.1);
  a = aim(-1, vA, vB, 0.5);
  o.pRx = a.rx;
  o.pRy = a.ry;
  o.pLen = a.len;
  return o;
}
