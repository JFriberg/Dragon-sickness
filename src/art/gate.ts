// The gate, which the dwarfs build. To begin with there is none: a hole in the foot of the cliff, with
// the stones that fell out of it lying about and green things hanging over it. Then a plank door on a
// frame of logs; then a timber gate under a hood of shingles; and at last the great gate, whose leaves
// are in `props.ts` and whose frame is cut in the rock itself.
//
// Each is modelled about the foot of its left jamb: x goes across the way in, y up, and +z out of the
// mountain. The leaves hang at z = 0, a hand's breadth out from the face of the cliff. Whatever stands
// at the foot of the cliff keeps close in under it: a dwarf walks by a cell out from the rock, and is
// not to walk through what lies there.
import * as THREE from 'three';
import { boulder, box, cone, cyl, dress, ico, model, rnd, taper, torus, tube, type Geo, type Skin } from './kit';
import { made } from './models';

/** The face of the cliff, in the gate's own measure. */
const FACE = -0.08;

/**
 * A wooden leaf turns on a line that lies before its outer face, at its edge - where the pin of a strap
 * hinge is - and not on the middle of its own thickness: turned on that, a leaf that stands wide open
 * would stand in the post it hangs on. This is how far before the middle of the leaf that line lies; a
 * leaf is modelled about it, and hung that much further out.
 */
export const LEAF_PIVOT = 0.07;

const at = (g: Geo, x: number, y: number, z: number): Geo => g.translate(x, y, z);

const BARK = 0x5d4630;
const BARK_DARK = 0x4a3726;
/** Planks, as they come off the saw: no two quite of a colour. */
const PLANK = [0x8a6a45, 0x7d5f3d, 0x94734c, 0x735637];
const TIMBER = 0x7a5a3a;
const TIMBER_DARK = 0x5c432b;
/** Wood where it has been cut across, or newly split. */
const CUT = 0xb08d62;
const ROPE = 0xa89468;
/** The one colour the timber gate is given: the lozenges cut in its lintel are rubbed with ochre. */
const OCHRE = 0xd0a038;
const ROCK = [0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b];
const GREEN = [0x3f5a2c, 0x4d6a33, 0x35502a];
const VINE = 0x4a3f2a;
/** Poles new from the wood, for a scaffold. */
const POLE = 0xb39468;
const POLE_DARK = 0x97784f;

const rock = (i: number): Skin => ({ c: ROCK[i % ROCK.length], vary: 0.09 });

/**
 * A squared timber standing on end, its four edges planed off - and cut in lengths along its height, so
 * that its shade is worked out all the way up it and not at its two ends alone: a post whose foot stands
 * in a stone and whose head is under a lintel would else be dark from end to end.
 */
function post(w: number, h: number, d: number, s: Skin, cuts: number, cham = 0.022): Geo {
  const a = w / 2, c = d / 2, e = Math.min(cham, a * 0.9, c * 0.9);
  const ring: [number, number][] = [[a - e, c], [a, c - e], [a, -c + e], [a - e, -c], [-a + e, -c], [-a, -c + e], [-a, c - e], [-a + e, c]];
  const pos: number[] = [];
  // Every triangle is wound outwards: the timber is convex, and stands on the origin.
  const tri = (p: number[], q: number[], t: number[], ox: number, oy: number, oz: number): void => {
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = t[0] - p[0], vy = t[1] - p[1], vz = t[2] - p[2];
    const out = (uy * vz - uz * vy) * ox + (uz * vx - ux * vz) * oy + (ux * vy - uy * vx) * oz;
    if (out >= 0) pos.push(...p, ...q, ...t);
    else pos.push(...p, ...t, ...q);
  };
  for (let i = 0; i < cuts; i++) {
    const y0 = -h / 2 + (h * i) / cuts, y1 = -h / 2 + (h * (i + 1)) / cuts;
    for (let k = 0; k < 8; k++) {
      const [x0, z0] = ring[k], [x1, z1] = ring[(k + 1) % 8];
      const ox = x0 + x1, oz = z0 + z1;
      tri([x0, y0, z0], [x0, y1, z0], [x1, y1, z1], ox, 0, oz);
      tri([x0, y0, z0], [x1, y1, z1], [x1, y0, z1], ox, 0, oz);
    }
  }
  for (const y of [-h / 2, h / 2]) for (let k = 1; k < 7; k++) tri([ring[0][0], y, ring[0][1]], [ring[k][0], y, ring[k][1]], [ring[k + 1][0], y, ring[k + 1][1]], 0, y, 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return dress(g, s);
}

/** A log lying along x, its two ends sawn across. */
function logX(len: number, r: number, c: number): Geo[] {
  const g = cyl(r, r * 0.93, len, 8, { c, vary: 0.1 });
  g.rotateZ(Math.PI / 2);
  const ends: Geo[] = [g];
  for (const s of [-1, 1]) {
    const e = cyl(r * (s < 0 ? 0.8 : 0.86), r * (s < 0 ? 0.8 : 0.86), 0.012, 8, { c: CUT, vary: 0.05 });
    e.rotateZ(Math.PI / 2);
    ends.push(at(e, s * (len / 2 + 0.004), 0, 0));
  }
  return ends;
}

/** The head of a peg, driven in from the front or from the back. */
function peg(r: number, c = CUT): Geo {
  const g = cyl(r, r, 0.03, 6, { c, vary: 0.05 });
  g.rotateX(Math.PI / 2);
  return g;
}

/** Rope wound round something upright, so many turns of it. */
function lashing(r: number, turns: number): Geo[] {
  const out: Geo[] = [];
  for (let i = 0; i < turns; i++) out.push(at(torus(r, 0.017, 9, 5, { c: ROPE, vary: 0.06 }), 0, (i - (turns - 1) / 2) * 0.034, 0));
  return out;
}

// ---- no gate: the mouth of the cave -------------------------------------------------------------------

/**
 * What lies about the hole the dwarfs found: stones that came out of it, close in under the cliff on
 * either hand, and green things that have grown down over the rock above it. `wide` is how wide the hole is.
 */
export function caveMouth(wide: number): Geo {
  const parts: Geo[] = [];
  const stones: [number, number, number, number, number, number][] = [
    // x, z, w, h, d, turn - the big ones lean on the cliff, the small ones lie at their feet.
    [-0.55, 0.06, 0.86, 0.74, 0.36, 0.12],
    [-1.3, 0.07, 0.56, 0.42, 0.34, -0.2],
    [-0.12, 0.13, 0.22, 0.16, 0.2, 2.0],
    [-1.86, 0.1, 0.3, 0.2, 0.26, 0.7],
    [-0.94, 0.2, 0.2, 0.13, 0.18, 1.2],
    [wide + 0.5, 0.06, 0.74, 0.58, 0.36, -0.1],
    [wide + 1.18, 0.07, 0.5, 0.34, 0.32, 0.25],
    [wide + 0.1, 0.14, 0.2, 0.14, 0.18, 1.5],
    [wide + 1.7, 0.1, 0.3, 0.2, 0.26, 2.2],
    [wide + 0.86, 0.21, 0.18, 0.12, 0.16, 0.4],
  ];
  stones.forEach(([x, z, w, h, d, turn], i) => {
    const g = boulder(w, h, d, 7, 41 + i * 7, rock(i));
    g.rotateY(turn);
    parts.push(at(g, x, h * 0.44, z));
  });
  // Moss on the two that have lain longest.
  for (const [x, y, z, r] of [[-0.55, 0.7, 0.05, 0.27], [wide + 0.5, 0.55, 0.05, 0.23], [-1.3, 0.4, 0.06, 0.17]] as const) {
    const m = boulder(r * 2, 0.08, r * 1.2, 5, 9 + Math.round(x * 10), { c: GREEN[1], vary: 0.12 });
    parts.push(at(m, x, y, z));
  }
  // Ivy down the rock over the hole and to either side of it. Over the hole itself it hangs free, a
  // fringe across the top of it: that is what picks the way in out of the grey of the cliff.
  const r = rnd(77);
  const leaf = (px: number, py: number, pz: number, size: number, k: number): void => {
    const g = ico(size, 0, { c: GREEN[k % 3], vary: 0.16 });
    g.scale(1, 1.2, 0.3);
    g.rotateZ((r() - 0.5) * 1.2);
    parts.push(at(g, px, py, pz));
  };
  const stems: [number, number, number][] = [
    // x, where it begins, how far down it comes.
    [-0.95, 3.0, 2.1], [-0.42, 3.5, 1.35], [-0.08, 3.2, 1.0],
    [0.22, 3.6, 1.85], [0.58, 3.3, 1.45], [0.95, 3.7, 1.9], [1.3, 3.25, 1.4], [1.7, 3.55, 1.75],
    [wide + 0.1, 3.3, 1.2], [wide + 0.5, 3.6, 1.6], [wide + 1.0, 3.1, 2.3],
  ];
  for (const [x, top, len] of stems) {
    const sway = (r() - 0.5) * 0.3;
    const path: [number, number, number][] = [];
    for (let k = 0; k <= 4; k++) {
      const y = top - (len * k) / 4;
      // Where the rock stops, at the head of the hole, it hangs clear of it.
      const free = y < 2.0 && x > 0 && x < wide;
      path.push([x + sway * Math.sin(k * 1.1) + (r() - 0.5) * 0.05, y, FACE + (free ? 0.06 : 0.035) + 0.012 * Math.sin(k * 2.3)]);
    }
    parts.push(tube(path, (t) => 0.02 * (1 - t * 0.6), 4, { c: VINE, vary: 0.08 }, 6));
    const leaves = Math.max(5, Math.round(len * 9));
    for (let k = 0; k < leaves; k++) {
      const t = (k + 0.5) / leaves;
      const i = Math.min(3, Math.floor(t * 4)), f = t * 4 - i;
      const px = path[i][0] + (path[i + 1][0] - path[i][0]) * f, py = path[i][1] + (path[i + 1][1] - path[i][1]) * f, pz = path[i][2] + (path[i + 1][2] - path[i][2]) * f;
      leaf(px + (k % 2 ? 0.075 : -0.075) + (r() - 0.5) * 0.05, py + (r() - 0.5) * 0.05, pz + 0.02, 0.07 + r() * 0.035, k + Math.floor(r() * 3));
    }
  }
  // Where the stems come from: a mat of it on the rock above.
  for (let i = 0; i < 26; i++) {
    const px = -1.0 + r() * (wide + 2.1), py = 3.05 + r() * 0.8;
    leaf(px, py, FACE + 0.045, 0.075 + r() * 0.045, i);
  }
  return made('gates', `caveMouth_w${wide}`, () => model(parts, { ground: 0, strength: 0.7 }));
}

// ---- the plank door -----------------------------------------------------------------------------------

/** One leaf of the plank door, a cell wide and two high, about its hinge: ledged and braced on the inside. */
export function plankLeaf(side: number): Geo {
  const dir = -side;
  const parts: Geo[] = [];
  // It is hung on the outside of the hole and laps it: a hand over its head and a little past its edge
  // at the hinge, so that no light comes round it from within.
  const widths = [0.285, 0.22, 0.27, 0.248], tops = [2.06, 2.09, 2.045, 2.075];
  let x = -0.025;
  for (let i = 0; i < 4; i++) {
    const w = widths[i], h = tops[i] - 0.03;
    // (Edge to edge: the groove between two planks is what their bevels cut, and no light comes through it.)
    parts.push(at(box(w, h, 0.06, { c: PLANK[(i + (side > 0 ? 2 : 0)) % 4], vary: 0.1 }, 0.012), dir * (x + w / 2), 0.03 + h / 2, 0));
    x += w;
  }
  // Two ledges across the back, and a brace from the foot of the hinge to the head of the latch.
  for (const y of [0.38, 1.52]) parts.push(at(box(0.95, 0.11, 0.04, { c: TIMBER_DARK, vary: 0.08 }, 0.01), dir * 0.5, y, -0.048));
  const brace = box(1.24, 0.1, 0.034, { c: TIMBER, vary: 0.08 }, 0.008);
  brace.rotateZ(dir * 0.894);
  parts.push(at(brace, dir * 0.49, 0.95, -0.046));
  // Pegged through from the front.
  for (const y of [0.38, 1.52]) for (const px of [0.13, 0.37, 0.615, 0.86]) parts.push(at(peg(0.021), dir * px, y, 0.034));
  // It turns on two pins of wood, which stand before its face at the hinge and are let into the post.
  for (const y of [0.38, 1.52]) parts.push(at(cyl(0.04, 0.04, 0.24, 7, { c: BARK_DARK, vary: 0.06 }), 0, y, LEAF_PIVOT));
  // A loop of rope to pull it to by.
  const pull = torus(0.07, 0.016, 10, 5, { c: ROPE, vary: 0.06 });
  pull.rotateX(Math.PI / 2);
  parts.push(at(pull, dir * 0.86, 0.98, 0.048));
  parts.push(at(peg(0.025, BARK_DARK), dir * 0.86, 1.055, 0.04));
  if (side > 0) {
    // One leaf has a slab nailed down its meeting edge, which laps the other when the two are shut.
    parts.push(at(box(0.085, 1.98, 0.02, { c: TIMBER_DARK, vary: 0.08 }, 0.006), dir * 0.992, 1.04, 0.041));
    // And on the inside of one leaf, the bar that holds the two shut.
    parts.push(at(box(0.56, 0.075, 0.045, { c: CUT, vary: 0.06 }, 0.01), dir * 0.82, 1.04, -0.1));
    for (const bx of [0.62, 0.92]) parts.push(at(box(0.05, 0.13, 0.07, { c: TIMBER_DARK, vary: 0.06 }), dir * bx, 1.04, -0.092));
  }
  return made('gates', side < 0 ? 'plankLeaf_l' : 'plankLeaf_r', () => model(parts, false).translate(0, 0, -LEAF_PIVOT));
}

/** What the plank door hangs in: two posts of log, a log laid across them and lashed, and a sill. */
export function plankFrame(wide: number): Geo {
  const parts: Geo[] = [];
  for (const px of [-0.13, wide + 0.13]) {
    parts.push(at(taper(cyl(0.105, 0.105, 2.12, 8, { c: BARK, vary: 0.1 }), 0.9), px, 1.06, 0.03));
    parts.push(...lashing(0.108, 3).map((g) => at(g, px, 1.98, 0.03)));
    // A stone wedged against the foot of each.
    const s = px < 0 ? -1 : 1;
    const wedge = boulder(0.26, 0.17, 0.22, 5, 13 + (s > 0 ? 5 : 0), rock(s > 0 ? 1 : 2));
    parts.push(at(wedge, px + s * 0.17, 0.07, 0.02));
  }
  // The lintel: a log longer than the door is wide, its ends standing out past the posts.
  for (const g of logX(wide + 0.74, 0.115, BARK_DARK)) parts.push(at(g, wide / 2, 2.235, 0.03));
  // The sill: half a log, flat side up, laid within the door, which shuts against it - low enough to be
  // stepped over without a thought.
  parts.push(at(box(wide + 0.02, 0.05, 0.075, { c: TIMBER_DARK, vary: 0.08 }, 0.012), wide / 2, 0.025, -0.0775));
  return made('gates', `plankFrame_w${wide}`, () => model(parts, { ground: 0, strength: 0.7 }));
}

// ---- the timber gate ----------------------------------------------------------------------------------

/**
 * One leaf of the timber gate, a cell wide and three high: a frame of squared timber, boarded, with a
 * brace across each panel - the two leaves together make a chevron of them, which is how the gate is
 * known from afar.
 */
export function timberLeaf(side: number): Geo {
  const dir = -side;
  const parts: Geo[] = [];
  const H = 2.96;
  const frame = { c: TIMBER, vary: 0.08 };
  // Stiles and rails.
  for (const sx of [0.06, 0.925]) parts.push(at(box(0.12, H, 0.1, frame, 0.012), dir * sx, H / 2, 0));
  const rails = [0.1, 1.5, H - 0.08];
  for (const y of rails) parts.push(at(box(0.75, 0.15, 0.1, frame, 0.012), dir * 0.4925, y, 0));
  // The boards of each panel, set back in the frame.
  const panels: [number, number][] = [[0.175, 1.425], [1.575, H - 0.155]];
  for (const [y0, y1] of panels) {
    for (let i = 0; i < 4; i++) {
      const w = 0.745 / 4;
      parts.push(at(box(w, y1 - y0, 0.045, { c: PLANK[(i + (side > 0 ? 1 : 0)) % 4], vary: 0.09 }, 0.005), dir * (0.12 + w * (i + 0.5)), (y0 + y1) / 2, -0.002));
    }
    // The brace: from the foot of the panel at the hinge to its head at the meeting edge.
    const h = y1 - y0, len = Math.hypot(0.745, h) + 0.02;
    const brace = box(len, 0.11, 0.03, { c: TIMBER_DARK, vary: 0.07 }, 0.006);
    brace.rotateZ(dir * Math.atan2(h, 0.745));
    parts.push(at(brace, dir * 0.4925, (y0 + y1) / 2, 0.027));
    const back = box(len, 0.09, 0.022, { c: TIMBER_DARK, vary: 0.07 });
    back.rotateZ(dir * Math.atan2(h, 0.745));
    parts.push(at(back, dir * 0.4925, (y0 + y1) / 2, -0.031));
  }
  // Pegs where rail meets stile, front and back.
  for (const y of rails) for (const sx of [0.06, 0.925]) for (const z of [0.05, -0.05]) parts.push(at(peg(0.024), dir * sx, y, z));
  // Three straps of dark wood carry it, each on its pin.
  for (const y of rails) {
    parts.push(at(cyl(0.048, 0.048, 0.26, 8, { c: BARK_DARK, vary: 0.06 }), 0, y, LEAF_PIVOT));
    parts.push(at(box(0.5, 0.062, 0.022, { c: BARK_DARK, vary: 0.06 }, 0.006), dir * 0.27, y, 0.058));
    const tip = cone(0.05, 0.1, 4, { c: BARK_DARK, vary: 0.06 });
    tip.scale(1, 1, 0.24);
    tip.rotateZ(-dir * Math.PI / 2);
    parts.push(at(tip, dir * 0.565, y, 0.058));
  }
  // A grip of turned wood on either side of the meeting stile.
  for (const z of [0.085, -0.085]) {
    parts.push(at(cyl(0.028, 0.028, 0.34, 7, { c: CUT, vary: 0.05 }), dir * 0.925, 1.2, z));
    for (const y of [1.06, 1.34]) parts.push(at(box(0.04, 0.04, 0.05, { c: TIMBER_DARK, vary: 0.05 }), dir * 0.925, y, z * 0.75));
  }
  // On the inside, the two hooks its bar drops into.
  for (const bx of [0.3, 0.72]) parts.push(at(box(0.07, 0.16, 0.07, { c: BARK_DARK, vary: 0.06 }), dir * bx, 1.5, -0.085));
  // One leaf carries a batten down its meeting edge, which laps the other when they are shut: no light between them.
  if (side > 0) parts.push(at(box(0.07, H, 0.022, { c: TIMBER_DARK, vary: 0.06 }, 0.006), dir * 1.0, H / 2, 0.061));
  return made('gates', side < 0 ? 'timberLeaf_l' : 'timberLeaf_r', () => model(parts, false).translate(0, 0, -LEAF_PIVOT));
}

/** What the timber gate hangs in: squared posts on feet of stone, a carved lintel, and a hood of shingles over all. */
export function timberFrame(wide: number): Geo {
  const parts: Geo[] = [];
  const timber = { c: TIMBER, vary: 0.08 };
  for (const px of [-0.12, wide + 0.12]) {
    parts.push(at(post(0.2, 3.02, 0.22, timber, 7), px, 0.16 + 1.51, 0.03));
    // A foot of rough stone under each, so that the timber does not stand in the wet.
    // (It lies a little out from the way in, clear of the leaf that turns beside it.)
    parts.push(at(boulder(0.34, 0.2, 0.3, 4, px < 0 ? 3 : 8, rock(px < 0 ? 0 : 1)), px + (px < 0 ? -0.06 : 0.06), 0.09, 0.03));
    // The hood is carried on a rafter over each post, and a knee from the post holds the rafter up.
    const rafter = post(0.1, 0.92, 0.1, { c: TIMBER, vary: 0.07 }, 3, 0.012);
    rafter.rotateX(Math.PI / 2 + 0.5);
    parts.push(at(rafter, px, 3.62, 0.3));
    const knee = post(0.1, 0.86, 0.1, { c: TIMBER, vary: 0.07 }, 3, 0.012);
    knee.rotateX(0.62);
    parts.push(at(knee, px, 3.03, 0.36));
  }
  // The lintel.
  parts.push(at(box(wide + 0.9, 0.27, 0.25, { c: TIMBER_DARK, vary: 0.08 }, 0.022), wide / 2, 3.135, 0.03));
  // What the leaves shut against: a bead up each jamb and under the lintel, and a threshold of stone -
  // all of it within the leaves, so that a shut gate lets no light by.
  const stop = { c: TIMBER_DARK, vary: 0.07 };
  parts.push(at(box(wide + 0.02, 0.06, 0.035, stop), wide / 2, 2.97, -0.0725));
  for (const px of [-0.003, wide + 0.003]) parts.push(at(box(0.035, 2.94, 0.035, stop), px, 1.47, -0.0725));
  parts.push(at(box(wide + 0.02, 0.04, 0.07, rock(3), 0.008), wide / 2, 0.02, -0.088));
  // Its face is cut with a row of lozenges, rubbed with ochre.
  const n = 5;
  for (let i = 0; i < n; i++) {
    const g = box(0.105, 0.105, 0.02, { c: OCHRE, vary: 0.06, rough: 0.7 });
    g.rotateZ(Math.PI / 4);
    parts.push(at(g, wide / 2 + (i - (n - 1) / 2) * 0.4, 3.135, 0.158));
  }
  for (let i = 0; i < n - 1; i++) parts.push(at(peg(0.02), wide / 2 + (i - (n - 2) / 2) * 0.4, 3.135, 0.155));
  // The hood: three courses of shingles on a board that slopes down and out from the rock.
  const slope = 0.5, c = Math.cos(slope), s = Math.sin(slope);
  const x0 = -0.56, x1 = wide + 0.56;
  const deck = box(x1 - x0, 0.035, 0.84, { c: TIMBER_DARK, vary: 0.07 });
  deck.rotateX(slope);
  parts.push(at(deck, wide / 2, 3.69, 0.3));
  const r = rnd(5);
  const tones = [0x7a5d3e, 0x6a5035, 0x866848];
  for (let course = 0; course < 3; course++) {
    // From the eaves up: each course laps the one below it, and breaks joint with it.
    const d = 0.3 - course * 0.27;
    const count = 10;
    const w = (x1 - x0 + 0.06) / count;
    const odd = course % 2 === 1;
    for (let i = 0; i < count + (odd ? 1 : 0); i++) {
      // An odd course begins and ends with half a shingle.
      const half = odd && (i === 0 || i === count);
      const sw = half ? w / 2 : w;
      const left = x0 - 0.03 + (odd ? (i === 0 ? 0 : (i - 0.5) * w) : i * w);
      const sh = box(sw - 0.012, 0.03, 0.34, { c: tones[(i + course * 2 + Math.floor(r() * 2)) % 3], vary: 0.1 }, 0.006);
      sh.rotateX(slope + 0.07);
      parts.push(at(sh, left + sw / 2, 3.69 + 0.035 + course * 0.012 - d * s, 0.3 + d * c));
    }
  }
  // A board along the rock where the hood meets it, to turn the wet.
  parts.push(at(box(x1 - x0 + 0.04, 0.09, 0.07, { c: BARK_DARK, vary: 0.07 }, 0.01), wide / 2, 3.69 + 0.42 * s + 0.07, FACE + 0.045));
  return made('gates', `timberFrame_w${wide}`, () => model(parts, { ground: 0, strength: 0.75 }));
}

// ---- a gate being built -------------------------------------------------------------------------------

/**
 * What a scaffold stands on that is raised before a way in high up in the face: its two poles carried on down to the
 * ground, ledgers and a brace between them, and the ladder up it. `down`: how far it is to the ground.
 */
export function stilts(x0: number, x1: number, down: number): Geo {
  const parts: Geo[] = [];
  const z = FACE + 0.075, wide = x1 - x0;
  const pole = (len: number, r: number, c: number): Geo => cyl(r, r, len, 6, { c, vary: 0.09 });
  for (const px of [x0, x1]) parts.push(at(pole(down + 0.1, 0.055, POLE), px, -down / 2, z));
  const stages = Math.max(1, Math.round(down / 2.6)), tall = down / stages;
  for (let i = 0; i < stages; i++) {
    const y = -i * tall - 0.06;
    const led = pole(wide + 0.5, 0.036, POLE_DARK);
    led.rotateZ(Math.PI / 2);
    parts.push(at(led, (x0 + x1) / 2, y, z + 0.07));
    for (const px of [x0, x1]) parts.push(...lashing(0.065, 2).map((g) => at(g, px, y, z)));
    const brace = pole(Math.hypot(wide, tall) - 0.1, 0.03, POLE_DARK);
    brace.rotateZ((i % 2 ? 1 : -1) * Math.atan2(wide, tall));
    parts.push(at(brace, (x0 + x1) / 2, y - tall / 2, z + 0.045));
  }
  const lx = x1 + 0.34;
  for (const dx of [-0.13, 0.13]) parts.push(at(box(0.04, down, 0.04, { c: POLE_DARK, vary: 0.08 }), lx + dx, -down / 2, z));
  for (let y = -0.02; y > -down + 0.1; y -= 0.3) {
    const rung = pole(0.27, 0.018, POLE);
    rung.rotateZ(Math.PI / 2);
    parts.push(at(rung, lx, y, z + 0.012));
  }
  return model(parts, { ground: -down, strength: 0.6 });
}

/**
 * The scaffold that stands before the gate while the next is built: poles against the cliff on either
 * hand, ledgers lashed across them, a walk of planks up where the lintel will be, and a ladder to it.
 * `x0`, `x1` are where the poles stand, `high` how high they go and `walk` how high the planks lie;
 * `stock` is how much of what the gate wants has been brought - none, some, most - which shows as the
 * timber stood against the rock and laid on the walk, and `iron` adds the bars for the great gate.
 */
export function scaffold(x0: number, x1: number, high: number, walk: number, stock: number, iron: boolean): Geo {
  const parts: Geo[] = [];
  const pole = (h: number, r: number): Geo => taper(cyl(r, r, h, 6, { c: POLE, vary: 0.09 }), 0.82);
  const z = FACE + 0.075;
  for (const px of [x0, x1]) parts.push(at(pole(high, 0.05), px, high / 2, z));
  // Ledgers: one under the walk and one near the top - none lower, where it would bar the way in.
  for (const y of [walk - 0.09, high - 0.22]) {
    const led = cyl(0.036, 0.036, x1 - x0 + 0.5, 6, { c: POLE_DARK, vary: 0.09 });
    led.rotateZ(Math.PI / 2);
    parts.push(at(led, (x0 + x1) / 2, y, z + 0.07));
    for (const px of [x0, x1]) parts.push(...lashing(0.062, 2).map((g) => at(g, px, y, z)));
  }
  // Putlogs out from the rock, and the planks of the walk on them.
  const outs = Math.max(2, Math.round((x1 - x0) / 1.3) + 1);
  for (let i = 0; i < outs; i++) {
    const px = x0 + ((x1 - x0) * i) / (outs - 1);
    const put = cyl(0.034, 0.034, 0.56, 6, { c: POLE_DARK, vary: 0.09 });
    put.rotateX(Math.PI / 2);
    parts.push(at(put, px, walk - 0.03, z + 0.2));
  }
  for (let k = 0; k < 3; k++) {
    parts.push(at(box(x1 - x0 + 0.34 - k * 0.1, 0.03, 0.15, { c: PLANK[k % 4], vary: 0.1 }, 0.006), (x0 + x1) / 2 + (k - 1) * 0.04, walk + 0.02, z + 0.06 + k * 0.158));
  }
  // The ladder up to it, flat against the rock outside the right-hand pole.
  const lx = x1 + 0.34;
  for (const dx of [-0.13, 0.13]) parts.push(at(box(0.04, walk + 0.5, 0.04, { c: POLE_DARK, vary: 0.08 }), lx + dx, (walk + 0.5) / 2, z));
  for (let y = 0.28; y < walk + 0.4; y += 0.3) {
    const rung = cyl(0.018, 0.018, 0.27, 5, { c: POLE, vary: 0.08 });
    rung.rotateZ(Math.PI / 2);
    parts.push(at(rung, lx, y, z + 0.012));
  }
  // What has been brought: timber stood on end against the rock, outside the left-hand pole...
  const r = rnd(31 + stock);
  const stood = stock <= 0 ? 0 : stock === 1 ? 4 : 8;
  for (let i = 0; i < stood; i++) {
    const h = 1.9 + r() * 0.9;
    const t = box(0.085, h, 0.085, { c: PLANK[i % 4], vary: 0.1 }, 0.008);
    t.rotateZ((r() - 0.5) * 0.09);
    t.rotateX(-0.045);
    parts.push(at(t, x0 - 0.2 - i * 0.105 - (i > 3 ? 0.03 : 0), h / 2, z + 0.03 + (i % 2) * 0.012));
  }
  // ...and, when most of it is there, baulks laid ready on the walk.
  if (stock >= 2) {
    for (let i = 0; i < 3; i++) {
      for (const g of logX(1.3 - i * 0.12, 0.062, i === 1 ? BARK : BARK_DARK)) parts.push(at(g, x0 + 0.85 + i * 0.05, walk + 0.035 + 0.062 + (i === 2 ? 0.105 : 0), z + 0.1 + (i === 2 ? 0.06 : i * 0.125)));
    }
  }
  if (iron && stock >= 1) {
    // Bars of iron for the bands, in a bundle on the walk.
    for (let i = 0; i < (stock >= 2 ? 5 : 2); i++) {
      parts.push(at(box(0.5, 0.04, 0.07, { c: 0x6f7682, metal: 0.85, rough: 0.45, vary: 0.05 }, 0.006), x1 - 0.75 + (i % 2) * 0.03, walk + 0.055 + Math.floor(i / 2) * 0.042, z + 0.12 + (i % 2) * 0.09 + (i === 4 ? 0.045 : 0)));
    }
  }
  // Made in Blender for the three scaffolds the game raises (of the plank door, the timber gate and the great gate); any other is built here.
  const which = !iron && x0 === -0.62 && x1 === 2.62 && walk === 2.45 && high === 3.25 ? 1 : !iron && x0 === -0.62 && x1 === 2.62 && walk === 3.45 && high === 4.25 ? 2 : iron && x0 === -1.42 && x1 === 4.42 && walk === 4.26 && high === 6.3 ? 3 : 0;
  return made('gates', `scaffold_${which}_${stock}`, () => model(parts, { ground: 0, strength: 0.6 }));
}
