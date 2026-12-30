// How one who goes armed bears its shield and its spear: on the march, at rest, and in the wall of shields.
// Everything here is worked out in the frame of the bearer's place - its feet at the origin, x to its
// left, z the way it faces - and in true measure: a shield is as large in the hand of a tall dwarf as of
// a short one. The arms are then laid on what they hold: each is aimed from its shoulder at the grip, and
// shows as much of its length as lies between the two, as an arm that bends would.
import * as THREE from 'three';
import { DWARF_SIZE, JOINT } from '../art/dwarf';
import { SHIELD, SPEAR } from '../art/arms';
import { WAR } from '../sim/config';

/** From the shoulder to the middle of the fist, in the measure the figure is modelled in. */
const ARM = 0.452;
/** How little and how much of its length an arm may show. */
const SHORT = 0.7, LONG = 1.07;

/**
 * The wall: one face, two shields high. `foot` is where the point of a front-rank shield stands, from its
 * bearer's place - driven a hand's breadth into the ground - and how far the whole wall leans back on those
 * who hold it. A shield of the rear rank stands over the joint between two of those, lapped over their tops
 * by its pointed foot (see `SHIELD`): a second course, as slates lie on a roof. A shield is as wide as a
 * place in the line, so neither course has a gap in it; the one opening is the cut in the top of each
 * shield, and there its bearer's spear goes out - the front rank's through the port the upper course leaves
 * over it, the rear rank's over the top of the wall.
 *
 * `front`, `rear` and `line` are how the bearers stand: how far from their places, turned how far (the left
 * shoulder forward), leaning how much - forward, and along the wall to the left - and sunk on their legs how
 * much (one of the common height: a taller sinks further by as much, and a shorter less, so that the heads
 * of a rank are level); how far before its hips each foot stands (the
 * one at the spear side, and the one at the shield side) and how far the knees are turned out; how far
 * behind the place where its shaft rests the hand has the spear, how far from the butt, and how the spear
 * lies; where on its grip the hand has the shield (0 its foot, 1 its head); how far a thrust carries the
 * spear forward, and how much of that the hand goes with it - the rest it goes through the hand; and how
 * little of its length the spear arm may show, drawn back.
 *
 * (Both ranks have their spears by the binding of dark leather - the front rank by the fore end of it, the
 * rear rank, which stands a pace further back, by the hind end: so the points of both stand as far out
 * before the wall, at rest and in the thrust. The shafts of the front rank run back between those who
 * stand behind, who are half a place along.)
 *
 * Each stands straight behind its own shield, which it has by a grip in the middle of it - and so its
 * spear, which goes out through the cut in the middle of the top, lies where its head would be. In the
 * wall it leans along the wall, to its left, by `side`, and has the shaft by its right ear: the front
 * rank over its shoulder, the rear rank past its helm. In the line, which shows its heads over the shields,
 * nobody leans: each has its spear by the hind end of the binding, the butt set against its breast.
 *
 * The front rank sits on its heels behind the lower course, its feet flat and its knees out: so that the
 * rear rank, standing a pace behind, reaches forward over it to the upper course - and is not in it.
 * `line` is the other order, a single rank: each stands behind its own shield, which is stood upright on
 * its point before it.
 */
export const WALLS = {
  foot: { x: 0, y: -0.08, z: 0.5, tilt: 0.3 },
  /** Marching, the whole wall is borne this far off the ground. */
  lift: 0.1,
  /**
   * And on the move - going any way, or coming round - nobody in it stands still on its feet: each steps on
   * the spot, all in time, one foot and then the other: lifted so far, and set down so far before where it
   * stood and behind it; and the body rises so far between two steps.
   */
  step: { up: 0.085, fore: 0.035, bob: 0.014 },
  front: { bx: -0.03, bz: -0.19, turn: 0.35, lean: 0.12, side: 0.14, squat: 0.29, feet: [0.03, 0.1], splay: 0.34, hand: 0.25, grip: 1.12, pitch: 0.02, grasp: 0.5, thrust: 0.6, reach: 0.14, short: 0.42 },
  rear: { bx: -0.03, bz: 0.1, turn: 1.0, lean: 0.05, side: 0.2, squat: 0.05, feet: [-0.17, 0.13], splay: 0.1, hand: 0.65, grip: 0.508, pitch: 0.15, grasp: 0.1, thrust: 0.6, reach: 0.2, short: SHORT },
  line: { bx: 0, bz: -0.14, turn: 0.1, lean: 0.14, side: 0, squat: 0.1, feet: [-0.14, 0.15], splay: 0.14, hand: 0.07, grip: 0.42, pitch: 0.04, grasp: 0.5, thrust: 0.38, reach: 0.03, short: 0.5, footZ: 0.42, tilt: 0.1 },
};

/** What is asked: who bears them, and what it is at. */
export interface Bearing {
  tall: number;
  broad: number;
  /** How far it is into its place in the wall (0 not at all, 1 set), and in which rank of it: 1 the front, 2 behind; 3 in the single line. */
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
  /** How far off the ground the wall is borne: 0 grounded, 1 on the march. And where the wall is in the step it takes on the spot, all of it in time. */
  lift: number;
  beat: number;
  /** How much clear height there is over the floor it stands on. */
  room: number;
}

/** What comes of it. */
export interface Borne {
  /**
   * The body: where it stands from its place, how far it is turned about, how it leans - forward, and to its
   * own left - and how far it is sunk on its legs. `side` is how far it leans along the wall, to the left.
   */
  bx: number;
  bz: number;
  turn: number;
  lean: number;
  roll: number;
  side: number;
  squat: number;
  /**
   * Its legs, the one at -x and the one at +x: how the thigh is turned about the hip, the shin about the knee
   * and the boot about the ankle - all one for a leg that is straight - and how far the knees are turned out.
   */
  legA: number;
  legB: number;
  shinA: number;
  shinB: number;
  footA: number;
  footB: number;
  splay: number;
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
  return { bx: 0, bz: 0, turn: 0, lean: 0, roll: 0, side: 0, squat: 0, legA: 0, legB: 0, shinA: 0, shinB: 0, footA: 0, footB: 0, splay: 0, sRx: 0, sRy: 0, sLen: 1, pRx: 0, pRy: 0, pLen: 1, shield: new THREE.Matrix4(), spear: new THREE.Matrix4() };
}

const mBody = new THREE.Matrix4(), mInv = new THREE.Matrix4(), mA = new THREE.Matrix4(), mR = new THREE.Matrix4();
const eu = new THREE.Euler();
const vS = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3();
const smooth = (t: number): number => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

/** The body in the frame of its place. */
function body(bx: number, by: number, bz: number, lean: number, turn: number, roll: number, tall: number, broad: number): THREE.Matrix4 {
  // (Turned with the left shoulder forward: a figure's left is at +x. And leaning by `roll` to that side.)
  mBody.makeRotationFromEuler(eu.set(lean, -turn, -roll, 'YXZ'));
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
function aim(side: number, a: THREE.Vector3, b: THREE.Vector3, t0: number, short = SHORT): typeof aimed {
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
  aimed.len = clamp(bd / ARM, short, LONG);
  return aimed;
}

const bent = { thigh: 0, shin: 0 };
/**
 * A leg that stands on the ground with its foot flat: how its thigh and its shin are turned, when the body is
 * sunk to `by` and leans by `lean`, and the foot is to stand `f` before the hip (and `up` off the ground). The
 * knee goes forward, in a plane turned out by `splay`.
 */
function leg(by: number, lean: number, tall: number, broad: number, f: number, up: number, splay: number): typeof bent {
  const L1 = JOINT.knee, L2 = JOINT.ankle - JOINT.knee;
  const cl = Math.cos(lean), sl = Math.sin(lean);
  // Where the ankle is to be, from the feet of the body as it stands, and in the measure it is modelled in.
  const ay = (JOINT.hipY - JOINT.ankle) * tall + up - by, az = tall * JOINT.hipY * sl + f;
  let dn = JOINT.hipY - (ay * cl + az * sl) / tall, fw = (-ay * sl + az * cl) / broad / Math.cos(splay);
  const far = Math.hypot(dn, fw), d = clamp(far, Math.abs(L1 - L2) + 0.005, L1 + L2 - 0.0005);
  dn *= d / far;
  fw *= d / far;
  const t = Math.atan2(fw, dn) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  bent.thigh = -t;
  bent.shin = -Math.atan2(fw - L1 * Math.sin(t), dn - L1 * Math.cos(t));
  return bent;
}

/** How one bears its shield and spear. */
export function bear(i: Bearing, o: Borne): Borne {
  const S = SHIELD, W = WALLS;
  const k = smooth(clamp(i.wall, 0, 1));
  const give = i.pace > 0 ? Math.sin(i.ph * 2) * 0.03 * i.pace : i.breath * 0.012;
  const stride = Math.sin(i.ph) * i.pace;

  // ---- borne at its side: the shield on the left arm, its face turned half forward - the grip is in the middle of
  // it, so the arm comes across before the body to it; the spear in the right hand, upright where there is room
  // for it over its head, and sloped forward under a roof.
  // (A thrust from there: the spear comes down level before it, and goes out.)
  const jab = i.out * (1 - k);
  body(0, i.bob, 0, i.lean, 0, 0, i.tall, i.broad);
  const sF = fist(1, -0.66 - 0.06 * i.pace - give, -0.75, vA);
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
  const cHold = mix(clamp((pF.y - 0.02 - off) / Math.sin(slope), 0.3, 1.5), 1.1 - 0.53 * jab, jab);
  const cHandX = pF.x, cHandY = pF.y, cHandZ = pF.z;

  // ---- in the wall
  const rear = i.tier === 2, single = i.tier === 3;
  const T = rear ? W.rear : single ? W.line : W.front;
  const up = W.lift * i.lift;
  // The lower course: the point of its foot in the ground before the front rank. Every shield of the wall lies
  // in one face: so far up it, a point is so high and so far forward. (In the single line each stands nearer upright.)
  const wTilt = single ? W.line.tilt : W.foot.tilt;
  const c1 = Math.cos(wTilt), s1 = Math.sin(wTilt);
  const wFootX = W.foot.x;
  let wFootY = W.foot.y + up, wFootZ = single ? W.line.footZ : W.foot.z;
  if (rear) {
    // The upper course: each over the joint between two of the lower, its pointed foot lapped over their tops
    // and standing proud of them. (Its bearer stands a rank behind, and half a place along: that is the bond.)
    const s0 = S.h - S.foot + S.lap;
    wFootY += s0 * c1 + S.off * s1;
    wFootZ = WAR.depth + W.foot.z - s0 * s1 + S.off * c1;
  }
  // Where the shaft rests - on the sill of the cut in its bearer's own shield - and the way it lies from there.
  const sill = S.h - S.notch + 0.027;
  const restX = wFootX, restY = wFootY + sill * c1, restZ = wFootZ - sill * s1;
  const wPitch = T.pitch;
  const reach = T.reach * i.out;
  const wHandX = restX, wHandY = restY - Math.sin(wPitch) * (T.hand - reach), wHandZ = restZ - Math.cos(wPitch) * (T.hand - reach);
  const wHold = T.grip - (T.thrust - T.reach) * i.out;

  // ---- between the two
  o.bx = T.bx * k;
  o.bz = T.bz * k;
  o.turn = T.turn * k;
  // Behind its own shield, the shaft of its spear lies where its head would be: it leans along the wall, to
  // its left, and has the shaft by its right ear. (Turned as it is, that is partly a lean back, and partly
  // one to its own left.)
  o.side = T.side * k;
  o.lean = mix(i.lean, T.lean + 0.05 * i.out, k) - o.side * Math.sin(o.turn);
  o.roll = o.side * Math.cos(o.turn);
  // (In the wall, on the move: it steps on the spot, and rises a little between two steps.)
  const step = i.lift > 0 ? Math.sin(i.beat) * i.lift : 0;
  // (The heads of a rank are level: a taller one sinks further on its legs, a shorter one less.)
  const even = (i.tall - DWARF_SIZE.tall) * JOINT.neckY;
  o.squat = Math.max(0, T.squat + even - (1 - Math.abs(step)) * W.step.bob * i.lift) * k;
  const by = i.bob * (1 - k) - o.squat;
  // On its legs. At its side they swing as it strides, each all of a piece. In the wall each foot is set flat on
  // the ground where it is to stand, and the leg bent to it - and on the move each in turn is lifted and set down.
  const swing = stride * 0.74;
  o.legA = o.shinA = o.footA = swing;
  o.legB = o.shinB = o.footB = -swing;
  o.splay = T.splay * k;
  if (k > 0) {
    const flat = -Math.atan((i.broad / i.tall) * Math.tan(o.lean));
    // (Leaning to its left, the hip at that side is lower and the other higher: each leg is bent to what is left under it.)
    const dip = JOINT.hipX * i.broad * Math.sin(o.roll);
    let b = leg(by, o.lean, i.tall, i.broad, T.feet[0] + step * W.step.fore, Math.max(0, step) * W.step.up - dip, o.splay);
    o.legA = mix(swing, b.thigh, k);
    o.shinA = mix(swing, b.shin, k);
    o.footA = mix(swing, flat, k);
    b = leg(by, o.lean, i.tall, i.broad, T.feet[1] - step * W.step.fore, Math.max(0, -step) * W.step.up + dip, o.splay);
    o.legB = mix(-swing, b.thigh, k);
    o.shinB = mix(-swing, b.shin, k);
    o.footB = mix(-swing, flat, k);
  }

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
  mInv.copy(body(o.bx, by, o.bz, o.lean, o.turn, o.roll, i.tall, i.broad)).invert();
  vA.set(S.gripX, S.gripLo, S.gripZ).applyMatrix4(o.shield);
  vB.set(S.gripX, S.gripHi, S.gripZ).applyMatrix4(o.shield);
  // (At its side it has the grip where its hand hangs; in the wall, low for the upper course and at the middle for the lower.)
  const t0 = mix((cGrip - lo) / (hi - lo), T.grasp, k);
  let a = aim(1, vA, vB, t0);
  o.sRx = a.rx;
  o.sRy = a.ry;
  o.sLen = a.len;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  vA.set(handX, handY - sp * 0.1, handZ - cp * 0.1);
  vB.set(handX, handY + sp * 0.1, handZ + cp * 0.1);
  a = aim(-1, vA, vB, 0.5, mix(SHORT, T.short, k));
  o.pRx = a.rx;
  o.pRy = a.ry;
  o.pLen = a.len;
  return o;
}
