// The lift: a head frame of timber over the mouth of a shaft two cells by two, a winding drum on top of it
// between two iron wheels, a cage hung from the drum by a rope, and guides down the corners of the shaft.
// Everything is about the middle of the shaft, on the level of the floor at its mouth: the top of the cage's
// deck is that floor when the cage is up. Made in Blender (art/blender/hoist.py); what is built here stands
// in for any part that has not come.
import { box, cyl, model, type Geo, type Skin } from './kit';
import { made } from './models';

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

const timber: Skin = { c: 0x6a5238, vary: 0.12 };
const timberD: Skin = { c: 0x4f3d2a, vary: 0.1 };
const plank: Skin = { c: 0x7a6244, vary: 0.14 };
const iron: Skin = { c: 0x33363c, metal: 0.85, rough: 0.5 };
const hemp: Skin = { c: 0xc4ad7c, vary: 0.05 };

/** The drum: how high its axle is, how far behind the middle of the shaft, and how thick it is - the rope leaves the front of it, over the middle. */
export const HOIST_DRUM = { y: 2.56, z: -0.17, r: 0.17 };
/** How high over its deck the rope is made fast to the cage. */
export const HOIST_BAIL = 2.19;

export interface HoistLib {
  /** The head frame: a sill, four posts and the plates on them. It stands still. */
  frame: Geo;
  /** What turns as the cage goes: the drum and its two wheels, about its axle. */
  drum: Geo;
  /** The cage: its deck at the origin. */
  cage: Geo;
  /** A metre of rope, hanging from the origin down: drawn as long as it is paid out. */
  rope: Geo;
  /** A cell's height of the four guides, from the origin down. */
  guide: Geo;
}

let lib: HoistLib | null = null;

export function hoistLib(): HoistLib {
  if (lib) return lib;
  const POST = 0.9, TOP = 2.62;
  const frame = (): Geo => {
    const ps: Geo[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ps.push(at(box(0.14, TOP, 0.14, timber, 0.012), sx * POST, TOP / 2, sz * POST));
    for (const s of [-1, 1]) {
      ps.push(at(box(0.16, 0.16, 2 * POST + 0.14, timber, 0.012), s * POST, TOP + 0.08, 0));
      ps.push(at(box(2 * POST + 0.14, 0.12, 0.14, timber, 0.012), 0, TOP + 0.06, s * POST));
      ps.push(at(box(2 * POST - 0.14, 0.05, 0.12, timberD), 0, 0.025, s * (POST + 0.01)));
      ps.push(at(box(0.12, 0.05, 2 * POST - 0.14, timberD), s * (POST + 0.01), 0.025, 0));
    }
    return model(ps, { dist: 0.45, strength: 0.6 });
  };
  const drum = (): Geo => {
    const ps: Geo[] = [cyl(0.17, 0.17, 0.86, 10, hemp).rotateZ(Math.PI / 2)];
    for (const s of [-1, 1]) ps.push(at(cyl(0.36, 0.36, 0.05, 14, iron).rotateZ(Math.PI / 2), s * 0.6, 0, 0));
    return model(ps, false);
  };
  const cage = (): Geo => {
    const ps: Geo[] = [at(box(1.68, 0.05, 1.68, plank, 0.006), 0, -0.025, 0)];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ps.push(at(box(0.09, 2, 0.09, timber, 0.008), sx * 0.78, 1, sz * 0.78));
    for (const s of [-1, 1]) {
      ps.push(at(box(1.65, 0.045, 0.03, iron), 0, 1.97, s * 0.78));
      ps.push(at(box(0.03, 0.045, 1.65, iron), s * 0.78, 1.97, 0));
    }
    ps.push(at(box(0.13, 0.05, 0.13, iron), 0, HOIST_BAIL - 0.06, 0));
    return model(ps, { dist: 0.35, strength: 0.5, ground: null });
  };
  const rope = (): Geo => model([at(cyl(0.021, 0.021, 1, 6, hemp), 0, -0.5, 0)], false);
  const guide = (): Geo => {
    const ps: Geo[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ps.push(at(box(0.1, 1, 0.1, timberD, 0.008), sx * (POST + 0.01), -0.5, sz * (POST + 0.01)));
    return model(ps, false);
  };
  lib = { frame: made('hoist', 'frame', frame), drum: made('hoist', 'drum', drum), cage: made('hoist', 'cage', cage), rope: made('hoist', 'rope', rope), guide: made('hoist', 'guide', guide) };
  return lib;
}
