// The gathering place: a cask on a trestle under a hanging sign, where those with nothing to do stand
// about - and what they have in hand there: a mug, a pipe, and the smoke of it. The cask stands in its
// cell facing +z, its middle at the origin, on the floor. The mug is made to be held in a dwarf's fist
// (about the shoulder of the arm that holds it), the pipe to be held in its teeth (about its neck).
import { ball, box, cyl, lathe, model, torus, tube, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

const stave: Skin = { c: 0x7a5a36, vary: 0.16 };
const staveD: Skin = { c: 0x5c4228, vary: 0.12 };
const timber: Skin = { c: 0x6a5238, vary: 0.12 };
const timberD: Skin = { c: 0x4f3d2a, vary: 0.1 };
const hoop: Skin = { c: 0x3a3d44, metal: 0.85, rough: 0.45 };
const brass: Skin = { c: 0xb08a3c, metal: 0.9, rough: 0.35, vary: 0.05 };
const foam: Skin = { c: 0xf2ead6, vary: 0.03 };
const paint: Skin = { c: 0xe2c66a, vary: 0.04, glow: 0.12 };
const clay: Skin = { c: 0xcbb89a, vary: 0.05 };
const briar: Skin = { c: 0x4a2f1e, vary: 0.08 };
const ember: Skin = { c: 0xff9a3c, glow: 1.5, vary: 0 };
const smoke: Skin = { c: 0xbdb8ae, vary: 0, glow: 0.08 };

export interface MeetLib {
  /** The trestle, with a pail before it and the sign over it: as it stands with nothing on it. */
  stand: Geo;
  /** The cask that is set on it while there is mead: on its side, tapped, a mug upside down on it. */
  keg: Geo;
  /** A mug, as held in the fist of an arm that is held out a little way before it. */
  mug: Geo;
  /** A pipe, in the teeth: about the neck of the one who smokes it. */
  pipe: Geo;
  /** A puff of its smoke, about its own middle. */
  puff: Geo;
  /** The king's own cup, as he sees it: upright on the origin, +z towards his eyes, his fist at its handle from +x. */
  cup: Geo;
  /** His sleeve behind that fist (to be dyed), and what is in the cup: a lid of mead and foam, at the origin. */
  cupSleeve: Geo;
  cupMead: Geo;
}

/** How wide the king's cup is within, from its middle to its side; how high its rim is, and how far out. */
export const CUP = { r: 0.0475, rim: 0.134, out: 0.055, floor: 0.014, full: 0.118 };

/** Where the bowl of the pipe is, from the neck: its smoke rises from there. */
export const BOWL = { x: 0.085, y: 0.05, z: 0.33 };
/** How the arm is held that has a mug in its fist and is not drinking: the mug stands upright in it then. */
export const MUG_HOLD = -0.5;

/** A mug of staves, banded, with a handle at -z and a head of foam: it stands on the origin. */
function tankard(): Geo[] {
  return [
    at(cyl(0.05, 0.056, 0.12, 8, stave), 0, 0.06, 0),
    at(cyl(0.058, 0.058, 0.016, 8, hoop), 0, 0.024, 0),
    at(cyl(0.053, 0.053, 0.016, 8, hoop), 0, 0.1, 0),
    at(cyl(0.043, 0.043, 0.02, 8, foam), 0, 0.122, 0),
    // The handle: a loop of wood at the back of it.
    at(box(0.022, 0.018, 0.05, staveD, 0.004), 0, 0.095, -0.07),
    at(box(0.022, 0.018, 0.05, staveD, 0.004), 0, 0.03, -0.07),
    at(box(0.022, 0.083, 0.018, staveD, 0.004), 0, 0.0625, -0.09),
  ];
}

let lib: MeetLib | null = null;

export function meetLib(): MeetLib {
  if (lib) return lib;

  // ---- the cask: on its side, its head with the tap to the front ----
  const R = 0.265, LEN = 0.64, CY = 0.6;
  let parts: Geo[] = [];
  const lie = (g: Geo, z: number): Geo => at(g.rotateX(Math.PI / 2), 0, CY, z);
  // The staves: a barrel's belly, turned on a lathe.
  parts.push(lie(lathe([[0.2, 0], [0.235, 0.09], [R, 0.24], [R, 0.4], [0.235, 0.55], [0.2, LEN]], 12, stave, 'none'), -LEN / 2));
  // Its heads, set in a little way; and four hoops of iron.
  for (const s of [-1, 1]) parts.push(lie(cyl(0.2, 0.2, 0.02, 12, staveD), s * (LEN / 2 - 0.03)));
  for (const [z, r] of [[-0.27, 0.215], [-0.13, 0.258], [0.13, 0.258], [0.27, 0.215]] as const) parts.push(lie(cyl(r + 0.008, r + 0.008, 0.04, 12, hoop, true), z));
  // The bung, on top.
  parts.push(at(cyl(0.03, 0.035, 0.035, 6, timberD), 0, CY + R + 0.008, 0.02));
  // The tap: low on the front head - a spout of brass, a key to turn, and its mouth turned down.
  const tapY = CY - 0.11, tapZ = LEN / 2 - 0.02;
  parts.push(at(cyl(0.02, 0.022, 0.11, 6, brass).rotateX(Math.PI / 2), 0, tapY, tapZ + 0.05));
  parts.push(at(cyl(0.016, 0.014, 0.05, 6, brass), 0, tapY - 0.03, tapZ + 0.095));
  parts.push(at(box(0.075, 0.014, 0.022, brass, 0.004), 0, tapY + 0.032, tapZ + 0.06));
  parts.push(at(cyl(0.008, 0.008, 0.03, 5, brass), 0, tapY + 0.018, tapZ + 0.06));

  // (All of that is the cask; what follows stands whether there is one on it or not.)
  const caskParts = parts;
  parts = [];

  // ---- the trestle: two cradles across, on four splayed legs, with a rail along each side ----
  for (const z of [-0.2, 0.2]) {
    // A cradle: a beam across, cut to the round of the cask - two cheeks and a low middle.
    parts.push(at(box(0.62, 0.07, 0.08, timber, 0.012), 0, CY - R - 0.005, z));
    for (const s of [-1, 1]) {
      parts.push(at(box(0.11, 0.11, 0.08, timber, 0.012).rotateZ(-s * 0.6), s * 0.235, CY - R + 0.07, z));
      // A leg, splayed outwards.
      parts.push(at(box(0.07, 0.36, 0.07, timberD, 0.012).rotateZ(s * 0.2), s * 0.275, 0.165, z));
    }
  }
  for (const s of [-1, 1]) parts.push(at(box(0.045, 0.045, 0.46, timberD, 0.008), s * 0.292, 0.13, 0));

  // ---- a pail under the tap, and a mug upside down on the cask ----
  parts.push(at(lathe([[0.062, 0], [0.078, 0.11]], 8, staveD, 'bottom'), 0, 0, tapZ + 0.1));
  parts.push(at(cyl(0.081, 0.081, 0.014, 8, hoop, true), 0, 0.09, tapZ + 0.1));
  parts.push(at(cyl(0.066, 0.066, 0.012, 8, hoop, true), 0, 0.022, tapZ + 0.1));
  const spare = model(tankard(), false);
  spare.rotateX(Math.PI).rotateY(0.7);
  caskParts.push(at(spare, 0.03, CY + R + 0.115, -0.17));

  // ---- the sign: a post at the back, an arm out over the cask, and a board hung from it with a mug painted on it ----
  const px = -0.4, pz = -0.4, top = 1.78;
  parts.push(at(box(0.075, top, 0.075, timberD, 0.012), px, top / 2, pz));
  parts.push(at(box(0.11, 0.05, 0.11, timber, 0.01), px, 0.025, pz));
  parts.push(at(box(0.46, 0.055, 0.055, timberD, 0.01), px + 0.2, top - 0.1, pz));
  // (A brace under the arm.)
  parts.push(at(box(0.2, 0.04, 0.04, timberD, 0.008).rotateZ(-0.78), px + 0.085, top - 0.2, pz));
  for (const dx of [-0.085, 0.085]) parts.push(at(cyl(0.006, 0.006, 0.08, 4, hoop), px + 0.26 + dx, top - 0.165, pz));
  const bx = px + 0.26, by = top - 0.345;
  parts.push(at(box(0.3, 0.28, 0.03, timber, 0.008), bx, by, pz));
  parts.push(at(box(0.32, 0.03, 0.04, hoop, 0.006), bx, by + 0.14, pz));
  for (const f of [-1, 1]) {
    // On each side of the board: a mug, with its head of foam and its handle.
    const z = pz + f * 0.019;
    parts.push(at(box(0.11, 0.13, 0.012, paint), bx - 0.012, by - 0.025, z));
    parts.push(at(box(0.125, 0.035, 0.014, foam), bx - 0.012, by + 0.058, z));
    parts.push(at(box(0.035, 0.07, 0.012, paint), bx + 0.066, by - 0.02, z));
  }
  const stand = model(parts, { dist: 0.45, strength: 0.55 });
  const keg = model(caskParts, { dist: 0.3, strength: 0.5, ground: null });

  // ---- the mug in the fist: upright when the arm is held out at `MUG_HOLD` ----
  // (The fist is at the end of the arm, which hangs from the shoulder; the mug is before it, its handle in it.)
  const held = model(tankard(), false);
  held.translate(0, -0.062, 0.098);
  held.rotateX(-MUG_HOLD);
  held.translate(0, -0.445, 0.012);

  // ---- the pipe: a stem from the corner of the mouth, and a bowl with an ember in it ----
  const pipe = model(
    [
      tube([[0.035, 0.05, 0.13], [0.06, 0.02, 0.23], [BOWL.x, 0.0, BOWL.z - 0.03]], 0.009, 5, clay),
      at(cyl(0.03, 0.022, 0.055, 6, briar), BOWL.x, 0.02, BOWL.z),
      at(cyl(0.021, 0.021, 0.008, 6, ember), BOWL.x, 0.046, BOWL.z),
    ],
    false,
  );

  const puff = model([ball(0.05, smoke, 6, 5)], false);

  // ---- the king's cup, as he sees it ----
  const hide: Skin = { c: 0x4a3423, rough: 0.7 }, palm: Skin = { c: 0xc98f6b, rough: 0.75 }, gold: Skin = { c: 0xd8a640, metal: 0.9, rough: 0.32 };
  const fingers: Geo[] = [];
  for (let i = 0; i < 4; i++) fingers.push(tube([[0.137, 0.095 - i * 0.0215, -0.012], [0.13, 0.095 - i * 0.0215, -0.046], [0.092, 0.093 - i * 0.0215, -0.042], [0.081, 0.093 - i * 0.0215, -0.018]], 0.012, 6, palm));
  const cup = model(
    [
      lathe([[0.0, 0.0], [0.06, 0.0], [0.0615, 0.012], [0.0575, 0.065], [0.0545, 0.134], [0.0485, 0.134], [0.0485, 0.012], [0.0, 0.012]], 16, stave, 'none'),
      at(cyl(0.063, 0.0635, 0.018, 16, gold), 0, 0.019, 0),
      tube([[0.05, 0.108, 0], [0.1, 0.1, 0], [0.106, 0.068, 0], [0.098, 0.036, 0], [0.055, 0.02, 0]], 0.0095, 6, staveD),
      at(box(0.036, 0.088, 0.078, palm, 0.014), 0.133, 0.064, 0.012),
      ...fingers,
      tube([[0.136, 0.098, 0.034], [0.122, 0.118, 0.02], [0.093, 0.1265, -0.014]], 0.0135, 6, palm),
      tube([[0.137, 0.058, 0.036], [0.158, 0.023, 0.088]], 0.036, 8, palm),
      tube([[0.152, 0.033, 0.073], [0.2, -0.045, 0.19]], 0.05, 10, hide),
    ],
    false,
  );
  const cupSleeve = model([tube([[0.184, -0.018, 0.15], [0.3, -0.21, 0.436]], 0.08, 12, { c: 0xf2f2f2, vary: 0.05 })], false);
  const cupMead = model([at(cyl(CUP.r, CUP.r, 0.004, 16, { c: 0xc9791a, rough: 0.25, glow: 0.1 }), 0, -0.002, 0), at(torus(0.04, 0.007, 14, 5, foam), 0, 0, 0)], false);

  // Made in Blender (art/blender/carry.py); what is built above stands in for any part that has not come.
  const m = (name: string, g: Geo): Geo => made('meet', name, g);
  lib = { stand: m('stand', stand), keg: m('keg', keg), mug: m('mug', held), pipe: m('pipe', pipe), puff: m('puff', puff), cup: m('cup', cup), cupSleeve: m('cupSleeve', cupSleeve), cupMead: m('cupMead', cupMead) };
  return lib;
}

