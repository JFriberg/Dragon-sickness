// Doors under the mountain: a door of plank for a way one cell wide, and an inner gate of two leaves for
// a way two wide and three high. Dwarf work, and meant to be seen to be: heavy boards, banded and studded
// with iron, each leaf with a ring to pull it by, hung in jambs of dressed stone under a lintel. The frame
// stands in its cells, facing +z, its middle at the origin; a leaf is made about its hinge.
import { box, cyl, model, torus, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

const OAK = [0x6b5338, 0x5f4a32, 0x74593c, 0x58442e];
const stone: Skin = { c: 0x8f8a82, vary: 0.1 };
const stoneD: Skin = { c: 0x6f6b65, vary: 0.1 };
const iron: Skin = { c: 0x3a3d44, metal: 0.85, rough: 0.42 };
const ironL: Skin = { c: 0x565a63, metal: 0.9, rough: 0.35 };

/** How thick a jamb is, and so how much narrower than its way a leaf is on that side. */
export const JAMB = 0.09;

export interface DoorLib {
  /** The frame of the door: two jambs and a lintel, in a cell a wide and two high. */
  doorFrame: Geo;
  /** Its leaf, about the hinge: it runs from there towards +x. */
  doorLeaf: Geo;
  /** The frame of the inner gate: two cells wide, three high. */
  gateFrame: Geo;
  /** A leaf of it, about its hinge: `[0]` runs towards +x, `[1]` towards -x. */
  gateLeaf: [Geo, Geo];
  /** The leaves of the metal gate, which hangs in the same frame: plate below, a grille above. */
  ironLeaf: [Geo, Geo];
}

/** Jambs and a lintel for a way `wide` cells across and `high` up. */
function frame(wide: number, high: number): Geo {
  const parts: Geo[] = [];
  const half = wide / 2;
  for (const s of [-1, 1]) {
    // A jamb of three stones, the middle one set a little proud, on a foot.
    parts.push(at(box(JAMB, high - 0.14, 0.34, stone, 0.012), s * (half - JAMB / 2), (high - 0.14) / 2, 0));
    parts.push(at(box(JAMB + 0.03, 0.16, 0.4, stoneD, 0.012), s * (half - JAMB / 2), 0.08, 0));
    parts.push(at(box(JAMB + 0.02, 0.22, 0.38, stoneD, 0.012), s * (half - JAMB / 2), high * 0.52, 0));
  }
  // The lintel: one stone across, with a keystone in the middle of it.
  parts.push(at(box(wide, 0.14, 0.36, stone, 0.012), 0, high - 0.07, 0));
  parts.push(at(box(0.2 + wide * 0.05, 0.2, 0.4, stoneD, 0.014), 0, high - 0.1, 0));
  return model(parts, { dist: 0.12, strength: 0.5, ground: 0 });
}

/**
 * A leaf `wide` across and `high` up, about its hinge at the origin, running towards +x (`dir` 1) or -x.
 * `bands` of iron across it, studded; a ring on the latch side.
 */
function leaf(wide: number, high: number, bands: number, dir: number, seed: number, meet = false): Geo {
  const parts: Geo[] = [];
  const n = Math.max(3, Math.round(wide / 0.21));
  const pw = wide / n;
  for (let i = 0; i < n; i++) {
    // Boards of uneven height at the head, as they were sawn - under the lintel it does not show, and no two are one colour.
    parts.push(at(box(pw, high, 0.07, { c: OAK[(i + seed) % OAK.length], vary: 0.1 }, 0.01), dir * (pw * (i + 0.5)), high / 2 + 0.02, 0));
  }
  for (let b = 0; b < bands; b++) {
    const y = high * ((b + 0.5) / bands) + 0.02;
    // The band: a strap from the hinge, drawn out to a point short of the latch edge.
    parts.push(at(box(wide * 0.86, 0.085, 0.022, iron, 0.006), dir * wide * 0.43, y, 0.04));
    parts.push(at(box(0.1, 0.05, 0.022, iron, 0.006), dir * (wide * 0.86 + 0.04), y, 0.04));
    for (let k = 0; k < n; k++) parts.push(at(cyl(0.017, 0.022, 0.02, 6, ironL).rotateX(Math.PI / 2), dir * (pw * (k + 0.5)), y, 0.058));
    // The hinge it turns on: a knuckle on the jamb side.
    parts.push(at(cyl(0.035, 0.035, 0.16, 7, iron), dir * 0.005, y, 0.03));
  }
  // The ring, in its plate, at the height of a dwarf's hand.
  const ry = Math.min(0.95, high * 0.5);
  parts.push(at(box(0.11, 0.14, 0.02, iron, 0.006), dir * (wide - 0.13), ry + 0.06, 0.042));
  parts.push(at(torus(0.06, 0.013, 10, 5, ironL).rotateX(Math.PI / 2), dir * (wide - 0.13), ry, 0.062));
  // Where two leaves meet, one carries a strip that laps the other: on the front of this one, on the back of that.
  if (meet) parts.push(at(box(0.05, high - 0.04, 0.02, { c: 0x4a3a28, vary: 0.08 }, 0.006), dir * wide, high / 2 + 0.02, dir > 0 ? 0.045 : -0.045));
  // The same on the back, plainer: two ledges, so that from within it is a door too.
  for (const y of [high * 0.2, high * 0.8]) parts.push(at(box(wide * 0.94, 0.1, 0.03, { c: 0x4a3a28, vary: 0.08 }, 0.008), dir * wide * 0.5, y, -0.045));
  return model(parts, { dist: 0.08, strength: 0.4 });
}

/** A leaf of the metal gate, as `leaf` is of the wooden one: a frame of flat bar, plate in its lower half, upright bars above. */
function metalLeaf(wide: number, high: number, dir: number): Geo {
  const parts: Geo[] = [];
  const plate: Skin = { c: 0x474c55, metal: 0.88, rough: 0.5, vary: 0.07 };
  const bar: Skin = { c: 0x2f333a, metal: 0.88, rough: 0.5, vary: 0.05 };
  const mid = high * 0.5, z = 0.04;
  for (const x of [0.035, wide - 0.035]) parts.push(at(box(0.07, high, 0.05, bar, 0.008), dir * x, high / 2 + 0.015, z));
  for (const y of [0.065, mid, high - 0.035]) parts.push(at(box(wide, 0.09, 0.058, bar, 0.008), dir * wide * 0.5, y, z));
  parts.push(at(box(wide - 0.14, mid - 0.12, 0.022, plate, 0.005), dir * wide * 0.5, mid / 2 + 0.03, z));
  const n = Math.max(4, Math.round((wide - 0.14) / 0.13));
  for (let i = 0; i < n; i++) parts.push(at(box(0.032, high - mid - 0.1, 0.032, plate).rotateY(0.785), dir * (0.07 + ((wide - 0.14) * (i + 0.5)) / n), (mid + high) / 2, z));
  parts.push(at(torus(0.055, 0.012, 10, 5, ironL).rotateX(Math.PI / 2), dir * (wide - 0.12), Math.min(0.95, high * 0.36), z + 0.04));
  return model(parts, { dist: 0.08, strength: 0.4 });
}

export function doorLib(): DoorLib {
  return {
    ironLeaf: [made('gates', 'ironLeaf_0', () => metalLeaf(1 - JAMB, 2.84, 1)), made('gates', 'ironLeaf_1', () => metalLeaf(1 - JAMB, 2.84, -1))],
    doorFrame: made('gates', 'doorFrame', () => frame(1, 2)),
    doorLeaf: made('gates', 'doorLeaf', () => leaf(1 - JAMB * 2, 1.84, 2, 1, 0)),
    gateFrame: made('gates', 'gateFrame', () => frame(2, 3)),
    gateLeaf: [made('gates', 'gateLeaf_0', () => leaf(1 - JAMB, 2.84, 3, 1, 1, true)), made('gates', 'gateLeaf_1', () => leaf(1 - JAMB, 2.84, 3, -1, 2, true))],
  };
}
