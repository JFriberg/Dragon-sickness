# The gate of the hold (src/art/gate.ts) and the doors within it (src/art/door.ts). Writes gates.bin.
#
# The gate, as the dwarfs build it: first no gate at all - a hole in the foot of the cliff, propped with what
# lay to hand; then a door of planks on a frame of logs, pegged and lashed; then a gate of squared timber on
# iron hinges, under a hood of shingles. And the scaffold the next one is built from. Within the mountain: a
# door of oak, banded and studded, in jambs of dressed stone - one leaf for a way one cell wide, two for two.
#
# The measures the game leans on are kept exactly: each part of the gate is made about the foot of its left
# jamb (x across the way in, +z out of the mountain, the face of the cliff at FACE); a leaf of the gate is made
# about the pin of its hinge, which stands PIVOT before the middle of the leaf; a door's frame stands in its
# cells with its middle at the origin, and its leaf is made about its hinge at the face of the jamb.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402

from dskit import Piece, Skin, box, cyl, loft, part, rock, torus, tube  # noqa: E402

GROUP = 'gates'
PREVIEW = 'gates.preview'
X90 = math.pi / 2
TAU = math.tau

FACE = -0.08  # the face of the cliff, in the gate's own measure
PIVOT = 0.07  # LEAF_PIVOT in gate.ts
JAMB = 0.09  # JAMB in door.ts
WIDE = 2  # GATES[0..2].w: the hole, the plank door and the timber gate are all two cells wide

BARK, BARK_DARK = 0x5d4630, 0x4a3726
PLANK = [0x8a6a45, 0x7d5f3d, 0x94734c, 0x735637]
TIMBER, TIMBER_DARK = 0x7a5a3a, 0x5c432b
CUT = 0xb08d62
ROPE = 0xa89468
OCHRE = 0xd0a038
ROCK = [0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b]
GREEN = [0x3f5a2c, 0x4d6a33, 0x35502a]
VINE = 0x4a3f2a
POLE, POLE_DARK = 0xb39468, 0x97784f
OAK = [0x6b5338, 0x5f4a32, 0x74593c, 0x58442e]
GREY = 0x8d877d  # what wind and wet make of wood
SOOT = 0x2b2319

iron = Skin(0x3a3d44, metal=0.85, rough=0.42)
iron_l = Skin(0x565a63, metal=0.9, rough=0.35)
bright = Skin(0x8a909a, metal=0.9, rough=0.3, flat=True)  # the one bright thing: the heads of studs, a ring
dark = Skin(0x1f1a14, edge=0, ao=0)  # what is behind a gap
stone = Skin(0x8f8a82, rough=0.95, vary=0.07)
stone_d = Skin(0x6f6b65, rough=0.95, vary=0.07)


def wood(c, **kw):
    return Skin(c, rough=0.9, **kw)


def rk(i):
    return Skin(ROCK[i % 4], rough=0.95, vary=0.11, flat=True)


def rnd(seed):
    return np.random.default_rng(seed)


# ---- shapes ---------------------------------------------------------------------------------------------------------


def timber(w, h, d, sk, cols=1, cuts=2, cham=0.012, seed=0, caps='both', streak=0.13):
    """A squared timber standing on end about its middle: w across, h high, d through, its four edges planed off.
    Its two broad faces are in `cols` strips and it is cut in `cuts` lengths, and each line of points along it has
    its own tone: that is the grain, which runs the way the timber does."""
    a, c = w / 2, d / 2
    e = min(cham, a * 0.9, c * 0.9)
    ring = [(-a + e + (2 * a - 2 * e) * i / cols, c) for i in range(cols + 1)] + [(a, c - e), (a, -c + e)]
    ring += [(a - e - (2 * a - 2 * e) * i / cols, -c) for i in range(cols + 1)] + [(-a, -c + e), (-a, c - e)]
    n = len(ring)
    v = [(x, -h / 2 + h * k / cuts, z) for k in range(cuts + 1) for x, z in ring]
    f = []
    for k in range(cuts):
        for j in range(n):
            p, q = k * n + j, k * n + (j + 1) % n
            f.append((p, q, q + n, p + n))
    if caps in ('both', 'bottom'):
        f.append(tuple(reversed(range(n))))
    if caps in ('both', 'top'):
        f.append(tuple(range(cuts * n, (cuts + 1) * n)))
    p = Piece(v, f, sk).outward()
    r = rnd(1000 + seed)
    line = 1 + (r.random(n) - 0.5) * 2 * streak
    line[r.integers(0, n)] *= 0.8  # one dark line: a shake, or the edge of the heart
    tone = np.tile(line, cuts + 1) * (1 + (r.random(n * (cuts + 1)) - 0.5) * 0.09)
    p.col *= tone[:, None]
    return p


def beam(length, high, deep, sk, **kw):
    """The same lying along x."""
    return timber(high, length, deep, sk, **kw).rot('z', X90)


def log(length, r0, r1, sk, seg=8, cuts=3, bend=(0.0, 0.0), seed=0, cut=CUT):
    """A log standing on end about its middle, r0 at its foot and r1 at its head, a little crooked; in its bark, its
    two ends sawn across."""
    rings = []
    for k in range(cuts + 1):
        t = k / cuts
        s = math.sin(math.pi * t)
        rings.append((-length / 2 + length * t, r0 + (r1 - r0) * t, r0 + (r1 - r0) * t, bend[0] * s, bend[1] * s))
    p = loft(rings, sk, seg=seg, steps=1, caps='both').soft(50)
    r = rnd(2000 + seed)
    line = 1 + (r.random(seg) - 0.5) * 0.3
    p.col[: seg * (cuts + 1)] *= (np.tile(line, cuts + 1) * (1 + (r.random(seg * (cuts + 1)) - 0.5) * 0.12))[:, None]
    out = [p]
    for s, rr in ((-1, r0), (1, r1)):
        out.append(cyl(rr * 0.84, rr * 0.84, 0.012, Skin(cut, rough=0.9, edge=0.4), seg=seg).at(0, s * (length / 2 + 0.003), 0))
        out.append(cyl(rr * 0.3, rr * 0.3, 0.006, Skin(0x8a6a45, rough=0.9, edge=0), seg=5).at(0, s * (length / 2 + 0.008), 0))
    return out


def each(ps, fn):
    for p in ps:
        fn(p)
    return ps


def peg(x, y, z, r=0.021, c=CUT, back=False, proud=0.016):
    """The head of a peg, driven in from the front (or from the back)."""
    p = loft([(0, r, r), (proud, r * 0.9, r * 0.9)], Skin(c, rough=0.9), seg=6, steps=1, caps='top')
    return p.rot('x', -X90 if back else X90).at(x, y, z)


def stud(x, y, z, r=0.02, sk=bright, back=False, h=None):
    """The head of a forged nail: four faces drawn up to a blunt point."""
    h = r * 0.7 if h is None else h
    p = loft([(0, r, r), (h, r * 0.35, r * 0.35)], sk, seg=4, steps=1, caps='top')
    return p.rot('x', -X90 if back else X90).at(x, y, z)


def prism(outline, depth, sk):
    """A flat piece cut to an outline of (x, y), from z = 0 to `depth`."""
    n = len(outline)
    v = [(x, y, 0.0) for x, y in outline] + [(x, y, depth) for x, y in outline]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        f.append((i, j, j + n, i + n))
    return Piece(v, f, sk).outward()


def strap(length, hh, thick, sk=iron, tip=True):
    """A strap of iron lying along +x from the origin, on z = 0: drawn out to a spear's point at its far end."""
    if tip:
        o = [(0, -hh), (length - 0.17, -hh), (length - 0.115, -hh * 1.75), (length, 0), (length - 0.115, hh * 1.75), (length - 0.17, hh), (0, hh)]
    else:
        o = [(0, -hh), (length, -hh), (length, hh), (0, hh)]
    return prism(o, thick, sk)


def block(w, h, d, sk, seed=1, bevel=0.03, rough=0.012):
    """A stone roughly squared: a box, its corners knocked off, no face of it quite true."""
    p = box(w, h, d, sk.but(flat=True), bevel=bevel)
    p.v += (rnd(seed).random(p.v.shape) - 0.5) * 2 * rough
    return p


def rope(r, t=0.015, seg=8):
    p = torus(r, t, Skin(ROPE, rough=0.95), seg=seg, sides=3)
    return p.tint(0x6e5f3e, 0.5, lambda v: (np.arange(len(v)) % 2).astype(float))


def weather(p, amount=0.2, foot=None, reach=0.45):
    """Greyed by the weather; and, with `foot`, dark where it stands in the wet."""
    p.tint(GREY, amount)
    if foot is not None:
        p.tint(SOOT, 0.45, lambda v: 1 - (v[:, 1] - foot) / reach)
    return p


# ---- no gate: the mouth of the cave ----------------------------------------------------------------------------------


def ivy_leaf(x, y, z, size, k, turn):
    """One leaf, hanging point down: a fold along its rib."""
    s = size
    v = [(0, -1.0 * s, 0.1 * s), (0, 0.7 * s, 0), (-0.9 * s, 0.32 * s, 0), (0.9 * s, 0.32 * s, 0), (0, 0.1 * s, 0.3 * s)]
    f = [(0, 3, 4), (0, 4, 2), (1, 4, 3), (1, 2, 4), (0, 2, 1), (0, 1, 3)]
    p = Piece(v, f, Skin(GREEN[k % 3], rough=0.8, vary=0.16, flat=True, ao=0.6)).outward()
    return p.rot('x', 0.25 + (k % 3) * 0.2).rot('z', turn).at(x, y, z)


def cave_mouth(wide=WIDE):
    """A hole in the foot of the cliff, as the dwarfs found it and made it safe to go in by: the rock about it broken
    back, two props of unbarked log and a third laid over them to hold what is loose above; the stones that came
    out of it on either hand, close in under the cliff; and the green that has grown down over it."""
    ps = []
    # The stones: the big ones lean on the cliff, the small ones lie at their feet. (x, z, w, h, d, turn.)
    stones = [
        (-0.55, 0.06, 0.86, 0.74, 0.36, 0.12), (-1.3, 0.07, 0.56, 0.42, 0.34, -0.2), (-0.12, 0.13, 0.22, 0.16, 0.2, 2.0),
        (-1.86, 0.1, 0.3, 0.2, 0.26, 0.7), (-0.94, 0.2, 0.2, 0.13, 0.18, 1.2),
        (wide + 0.5, 0.06, 0.74, 0.58, 0.36, -0.1), (wide + 1.18, 0.07, 0.5, 0.34, 0.32, 0.25), (wide + 0.1, 0.14, 0.2, 0.14, 0.18, 1.5),
        (wide + 1.7, 0.1, 0.3, 0.2, 0.26, 2.2), (wide + 0.86, 0.21, 0.18, 0.12, 0.16, 0.4),
    ]
    for i, (x, z, w, h, d, turn) in enumerate(stones):
        g = rock(w, h, d, rk(i), seed=41 + i * 7, sub=2 if w > 0.45 else 1, rough=0.2 if w > 0.45 else 0.3).rot('y', turn).at(x, h * 0.44, z)
        if w > 0.45:
            # Moss on those that have lain longest: on what of them looks up.
            g.tint(GREEN[1], 0.75, lambda v, t=h * 0.44 + h * 0.2: (v[:, 1] - t) / (h * 0.2))
        ps.append(g.tint(SOOT, 0.4, lambda v: 1 - v[:, 1] / 0.25))
    # The rock about the hole, broken back and left rough: up either side of it and over its head.
    rim = [
        # x, y, w, h, d, seed
        (-0.2, 0.52, 0.5, 1.1, 0.36, 3), (-0.24, 1.5, 0.46, 0.95, 0.34, 4), (-0.14, 2.25, 0.62, 0.62, 0.4, 5),
        (0.55, 2.42, 0.86, 0.5, 0.38, 6), (1.36, 2.46, 0.9, 0.56, 0.42, 7), (wide + 0.16, 2.24, 0.6, 0.66, 0.4, 8),
        (wide + 0.23, 1.46, 0.44, 1.0, 0.34, 9), (wide + 0.21, 0.5, 0.5, 1.06, 0.38, 10),
    ]
    for i, (x, y, w, h, d, seed) in enumerate(rim):
        g = rock(w, h, d, rk(i + 1), seed=seed, sub=2, rough=0.17).at(x, y, FACE + 0.02)
        # Nothing of it stands in the way in, or lower than the head of the hole.
        g.v[:, 0] = np.where(g.v[:, 1] < 2.06, np.where(g.v[:, 0] < wide / 2, np.minimum(g.v[:, 0], -0.015), np.maximum(g.v[:, 0], wide + 0.015)), g.v[:, 0])
        inside = (g.v[:, 0] > -0.015) & (g.v[:, 0] < wide + 0.015)
        g.v[:, 1] = np.where(inside, np.maximum(g.v[:, 1], 2.19), np.maximum(g.v[:, 1], 0.0))
        ps.append(g.tint(0x3c3a38, 0.35, lambda v: (FACE + 0.06 - v[:, 2]) / 0.1))
    # The props: two logs in their bark, each with its foot out and its head in under the third.
    bark = wood(BARK)
    for s, px in ((-1, -0.1), (1, wide + 0.1)):
        ps += each(log(2.06, 0.08, 0.068, bark, seg=7, cuts=3, bend=(s * 0.02, 0.015), seed=3 + s), lambda g: g.rot('z', s * 0.035).rot('x', -0.04).at(px + s * 0.03, 1.03, 0.2))
        # A stone wedged against the foot of each, and a wedge of split wood driven in at its head.
        ps.append(rock(0.24, 0.16, 0.2, rk(2 + s), seed=20 + s, sub=1, rough=0.3).at(px + s * 0.15, 0.06, 0.24))
        ps.append(timber(0.05, 0.16, 0.05, wood(CUT), cuts=1, seed=s + 5).rot('z', s * 0.5).at(px + s * 0.075, 2.1, 0.17))
    ps += each(log(wide + 0.62, 0.085, 0.074, wood(BARK_DARK), seg=7, cuts=4, bend=(0.0, 0.0), seed=9), lambda g: g.rot('z', X90).rot('z', 0.012).at(wide / 2, 2.15, 0.17))
    # The stub of a branch on it, not yet trimmed.
    ps.append(cyl(0.018, 0.026, 0.13, wood(BARK_DARK), seg=5).rot('x', 0.9).at(wide * 0.68, 2.25, 0.2))
    # Ivy down the rock over the hole and to either side of it. Over the hole it hangs free, a fringe across the head
    # of it, out over the log: that is what picks the way in out of the grey of the cliff.
    r = rnd(77)
    stems = [
        (-0.95, 3.0, 2.1), (-0.42, 3.5, 1.35), (-0.08, 3.2, 1.0),
        (0.22, 3.6, 1.85), (0.58, 3.3, 1.45), (0.95, 3.7, 1.9), (1.3, 3.25, 1.4), (1.7, 3.55, 1.75),
        (wide + 0.1, 3.3, 1.2), (wide + 0.5, 3.6, 1.6), (wide + 1.0, 3.1, 2.3),
    ]
    n = 0
    for x, top, ln in stems:
        sway = (r.random() - 0.5) * 0.3
        path = []
        for k in range(5):
            y = top - ln * k / 4
            over = -0.15 < x < wide + 0.15
            # On the rock it lies close; it comes out over the rock at the head of the hole and the log, and hangs clear of them.
            z = FACE + 0.05 + (0.3 * min(1.0, max(0.0, (2.95 - y) / 0.45)) if over else 0.2 * min(1.0, max(0.0, (2.6 - y) / 0.6)) * (1 if abs(x - wide / 2) < wide / 2 + 0.6 else 0))
            path.append((x + sway * math.sin(k * 1.1) + (r.random() - 0.5) * 0.05, y, z + 0.012 * math.sin(k * 2.3)))
        ps.append(tube(path, lambda t: 0.02 * (1 - t * 0.6), Skin(VINE, rough=0.9), sides=3, steps=1))
        leaves = max(5, round(ln * 8))
        for k in range(leaves):
            t = (k + 0.5) / leaves
            i = min(3, int(t * 4))
            f = t * 4 - i
            px, py, pz = (path[i][c] + (path[i + 1][c] - path[i][c]) * f for c in range(3))
            ps.append(ivy_leaf(px + (0.08 if k % 2 else -0.08) + (r.random() - 0.5) * 0.05, py + (r.random() - 0.5) * 0.05, pz + 0.025, 0.078 + r.random() * 0.05, k + int(r.random() * 3), (r.random() - 0.5) * 2.2))
            n += 1
    # Where the stems come from: a mat of it on the rock above.
    for i in range(22):
        ps.append(ivy_leaf(-1.0 + r.random() * (wide + 2.1), 3.05 + r.random() * 0.8, FACE + 0.05, 0.08 + r.random() * 0.05, i, (r.random() - 0.5) * 2.2))
    return ps


# ---- the plank door ---------------------------------------------------------------------------------------------------


def plank_leaf(side):
    """One leaf of the plank door, a cell wide and two high, about the foot of its hinge line (its pins stand PIVOT
    before the middle of its boards): four boards as they came off the saw, no two of a width or a length, ledged
    and braced behind and pegged through; it hangs by two cleats on two pins of wood, and laps the hole all round."""
    ps = []
    widths, tops, feet = [0.285, 0.22, 0.27, 0.248], [2.06, 2.09, 2.045, 2.075], [0.03, 0.05, 0.03, 0.042]
    lean, out = [0.004, -0.006, 0.005, -0.003], [0.0, 0.003, -0.002, 0.002]
    x = -0.025
    for i in range(4):
        w, h = widths[i], tops[i] - feet[i]
        b = timber(w - 0.008, h, 0.058, wood(PLANK[(i + (2 if side > 0 else 0)) % 4]), cols=3, cuts=3, cham=0.009, seed=i * 3 + (side > 0) * 20, streak=0.16)
        b.rot('z', lean[i]).at(x + w / 2, feet[i] + h / 2, out[i])
        ps.append(weather(b, 0.22, foot=0.0))
        x += w
    # What is seen between two boards: the dark, and never the light.
    ps.append(box(0.99, 1.94, 0.02, dark).at(0.4865, 1.03, 0))
    # Two ledges across the back, and a brace from the foot of the hinge to the head of the latch.
    for k, y in enumerate((0.38, 1.52)):
        ps.append(beam(0.95, 0.11, 0.04, wood(TIMBER_DARK), cols=1, cuts=2, cham=0.01, seed=40 + k).at(0.5, y, -0.048))
        for px in (0.13, 0.37, 0.615, 0.86):
            ps.append(peg(px, y + (0.012 if px in (0.37, 0.86) else -0.012), 0.027))
            ps.append(peg(px, y, -0.066, r=0.017, back=True, proud=0.012))
        # It turns on two pins of wood, which stand before its face at the hinge; a cleat pegged across the boards
        # goes round each, and is bound to it.
        ps.append(cyl(0.03, 0.03, 0.24, wood(BARK_DARK), seg=7).at(0, y, PIVOT))
        ps.append(cyl(0.022, 0.022, 0.01, wood(CUT, edge=0.3), seg=7).at(0, y + 0.121, PIVOT))
        ps.append(weather(beam(0.215, 0.085, 0.04, wood(TIMBER_DARK), cuts=1, cham=0.01, seed=44 + k), 0.15).at(0.0775, y, 0.05))
        for dy in (-0.058, 0.058):
            ps.append(rope(0.036, 0.011, seg=7).at(0, y + dy, PIVOT))
    ps.append(beam(1.24, 0.1, 0.034, wood(TIMBER), cols=1, cuts=2, cham=0.008, seed=47).rot('z', 0.894).at(0.49, 0.95, -0.046))
    # A loop of rope to pull it to by, on a peg.
    ps.append(rope(0.07, 0.014, seg=9).rot('x', X90).at(0.86, 0.98, 0.046))
    ps.append(peg(0.86, 1.055, 0.027, r=0.025, c=BARK_DARK, proud=0.04))
    if side > 0:
        # One leaf has a slab nailed down its meeting edge, which laps the other when the two are shut.
        ps.append(weather(timber(0.085, 1.98, 0.022, wood(TIMBER_DARK), cuts=3, cham=0.006, seed=50), 0.2, foot=0.0).at(0.992, 1.04, 0.04))
        for y in (0.3, 0.95, 1.7):
            ps.append(peg(0.985, y, 0.05, r=0.014, proud=0.01))
        # And on the inside of it, the bar that holds the two shut - drawn back into its two keepers.
        ps.append(beam(0.56, 0.075, 0.045, wood(CUT), cuts=1, cham=0.01, seed=51).at(0.7, 1.04, -0.1))
        for bx in (0.52, 0.9):
            ps.append(timber(0.05, 0.13, 0.1, wood(TIMBER_DARK), cuts=1, cham=0.008, seed=52).at(bx, 1.04, -0.079))
    if side > 0:
        each(ps, lambda g: g.scale(-1, 1, 1))
    return ps


def plank_frame(wide=WIDE):
    """What the plank door hangs in: two posts of log, a log laid across them and lashed to them, and a sill."""
    ps = []
    bark = wood(BARK)
    for s, px in ((-1, -0.13), (1, wide + 0.13)):
        ps += each(log(2.12, 0.105, 0.0945, bark, seg=9, cuts=4, bend=(s * 0.012, 0.01), seed=s + 2), lambda g: g.at(px, 1.06, 0.03))
        # Lashed: three turns about the head of the post, two about the log on either side of it, and the rope
        # crossed between them before and behind.
        for k in range(3):
            ps.append(rope(0.101, 0.016).at(px, 1.946 + k * 0.034, 0.03))
        for dx in (-0.135, 0.135):
            ps.append(rope(0.118, 0.015).rot('z', X90).at(px + dx, 2.235, 0.03))
        for zz in (0.142, -0.082):
            ps.append(tube([(px - 0.135, 2.2, zz), (px, 2.0, zz - 0.005 * (1 if zz > 0 else -1)), (px + 0.135, 2.2, zz)], 0.014, Skin(ROPE, rough=0.95), sides=3, steps=1))
        # A stone wedged against the foot of each.
        ps.append(rock(0.27, 0.19, 0.23, rk(1 if s > 0 else 2), seed=13 + (5 if s > 0 else 0), sub=2, rough=0.2).at(px + s * 0.17, 0.07, 0.02))
        # What the pins of the leaf turn in: two blocks let into the post for each, above it and below.
        for y in (0.38, 1.52):
            for dy in (-0.146, 0.146):
                ps.append(timber(0.09, 0.05, 0.07, wood(BARK_DARK), cuts=1, cham=0.008, seed=7).at(px + s * -0.098, y + dy, PIVOT))
    # The lintel: a log longer than the door is wide, its ends standing out past the posts.
    ps += each(log(wide + 0.74, 0.118, 0.108, wood(BARK_DARK), seg=9, cuts=5, bend=(0.0, 0.012), seed=6), lambda g: g.rot('z', X90).at(wide / 2, 2.235, 0.03))
    ps.append(cyl(0.02, 0.028, 0.12, wood(BARK_DARK), seg=5).rot('x', 0.7).at(wide * 0.3, 2.34, 0.07))
    # The sill: half a log, flat side up, laid within the door, which shuts against it.
    ps.append(beam(wide + 0.02, 0.05, 0.075, wood(TIMBER_DARK), cols=1, cuts=4, cham=0.014, seed=8).at(wide / 2, 0.025, -0.0775))
    return each(ps, lambda g: g.tint(SOOT, 0.4, lambda v: 1 - v[:, 1] / 0.4))


# ---- the timber gate --------------------------------------------------------------------------------------------------

TH = 2.96
RAILS = (0.1, 1.5, TH - 0.08)


def timber_leaf(side):
    """One leaf of the timber gate, a cell wide and three high, about the foot of its hinge line: stiles and rails of
    squared timber, pegged; boarded within, with a brace across each panel before and behind - the two leaves
    together make a chevron of them, which is how the gate is known from afar. Three strap hinges of iron carry it,
    studded; a grip of turned wood on either side; and within, the hooks its bar lies in."""
    ps = []
    frame = wood(TIMBER)
    for k, sx in enumerate((0.06, 0.925)):
        ps.append(weather(timber(0.12, TH - 0.012, 0.1, frame, cols=1, cuts=5, cham=0.012, seed=60 + k), 0.2, foot=0.0).at(sx, TH / 2 + 0.006, 0))
    for k, y in enumerate(RAILS):
        g = beam(0.745, 0.15 if k else 0.135, 0.094, frame, cols=1, cuts=2, cham=0.012, seed=63 + k, caps='none').at(0.4925, y if k else y + 0.0075, 0)
        ps.append(weather(g, 0.2, foot=0.0))
    # The boards of each panel, set back in the frame; behind them, the dark.
    panels = ((0.175, 1.425), (1.575, TH - 0.155))
    for n, (y0, y1) in enumerate(panels):
        for i in range(4):
            w = 0.745 / 4
            g = timber(w - 0.006, y1 - y0, 0.044, wood(PLANK[(i + (1 if side > 0 else 0)) % 4]), cols=2, cuts=2, cham=0.006, seed=70 + n * 4 + i + (side > 0) * 9, caps='none', streak=0.2)
            ps.append(weather(g, 0.1, foot=0.0).at(0.12 + w * (i + 0.5), (y0 + y1) / 2, -0.002))
        ps.append(box(0.745, y1 - y0, 0.02, dark).at(0.4925, (y0 + y1) / 2, -0.002))
        # The brace: from the foot of the panel at the hinge to its head at the meeting edge.
        h = y1 - y0
        ln, a = math.hypot(0.745, h) - 0.17, math.atan2(h, 0.745)
        ps.append(weather(beam(ln, 0.11, 0.03, wood(TIMBER_DARK), cuts=2, cham=0.007, seed=80 + n), 0.15).rot('z', a).at(0.4925, (y0 + y1) / 2, 0.0275))
        ps.append(beam(ln, 0.09, 0.022, wood(TIMBER_DARK), cuts=2, cham=0.005, seed=82 + n).rot('z', a).at(0.4925, (y0 + y1) / 2, -0.032))
    # Pegs where rail meets stile: behind at both, before at the meeting stile (the straps lie over the others).
    for y in RAILS:
        for sx in (0.045, 0.94):
            ps.append(peg(sx, y, -0.049, r=0.022, back=True))
        ps.append(peg(0.94, y, 0.049, r=0.022))
    # Three strap hinges: the barrel of each stands on the hinge line, and its strap runs out along the rail.
    for y in RAILS:
        ps.append(cyl(0.03, 0.03, 0.18, iron, seg=8).at(0, y, PIVOT))
        ps.append(cyl(0.012, 0.012, 0.012, iron_l, seg=6).at(0, y + 0.094, PIVOT))
        ps.append(strap(0.71, 0.04, 0.018, iron).at(0, y, 0.046))
        ps.append(box(0.03, 0.08, 0.03, iron, bevel=0.004).at(0.006, y, 0.058))
        for sx in (0.07, 0.24, 0.41, 0.565):
            ps.append(stud(sx, y, 0.063, r=0.021))
    # Clenched nails down the meeting stile.
    for y in (0.45, 0.8, 1.72, 2.1, 2.48):
        ps.append(stud(0.925, y, 0.049, r=0.017, sk=iron_l.but(flat=True)))
    # A grip of turned wood on either side of the meeting stile.
    for z in (0.085, -0.085):
        ps.append(cyl(0.026, 0.026, 0.34, wood(CUT), seg=7, bevel=0.006).at(0.925, 1.2, z))
        for y in (1.06, 1.34):
            ps.append(box(0.042, 0.042, 0.052, wood(TIMBER_DARK), bevel=0.005).at(0.925, y, z * 0.76))
    # On the inside, the two hooks its bar lies in; and in those of one leaf, the bar itself, drawn back.
    hook = [(0, -0.08), (0.078, -0.08), (0.078, 0.015), (0.058, 0.015), (0.058, -0.05), (0.018, -0.05), (0.018, 0.085), (0, 0.085)]
    for bx in (0.3, 0.72):
        ps.append(prism(hook, 0.07, wood(BARK_DARK)).rot('y', X90).at(bx - 0.035, 1.5, -0.046))
    if side > 0:
        ps.append(beam(0.84, 0.085, 0.036, wood(TIMBER), cols=1, cuts=2, cham=0.008, seed=88).at(0.565, 1.4925, -0.084))
        # And a batten down its meeting edge, which laps the other when they are shut: no light between them.
        ps.append(weather(timber(0.07, TH - 0.02, 0.024, wood(TIMBER_DARK), cuts=4, cham=0.006, seed=89), 0.2, foot=0.0).at(1.0, TH / 2 + 0.002, 0.06))
    if side > 0:
        each(ps, lambda g: g.scale(-1, 1, 1))
    return ps


def timber_frame(wide=WIDE):
    """What the timber gate hangs in: squared posts on feet of stone, a lintel cut with lozenges, and a hood of
    shingles over all, on rafters that a knee from each post holds up."""
    ps = []
    tim = wood(TIMBER)
    for s, px in ((-1, -0.12), (1, wide + 0.12)):
        ps.append(weather(timber(0.2, 3.02, 0.22, tim, cols=2, cuts=6, cham=0.022, seed=100 + s), 0.18, foot=0.16).at(px, 0.16 + 1.51, 0.03))
        # A foot of stone under each, so that the timber does not stand in the wet - a little out from the way in,
        # clear of the leaf that turns beside it.
        ps.append(block(0.33, 0.2, 0.27, rk(0 if s < 0 else 1), seed=3 if s < 0 else 8, bevel=0.045, rough=0.014).at(px + s * 0.075, 0.095, 0.02))
        # The hood is carried on a rafter over each post, and a knee from the post holds the rafter up; both stand
        # to the outside of the post, clear of the head of the leaf when it stands open.
        ps.append(timber(0.1, 0.92, 0.1, tim, cuts=2, cham=0.012, seed=104 + s).rot('x', X90 + 0.5).at(px + s * 0.05, 3.62, 0.3))
        ps.append(timber(0.1, 0.86, 0.1, tim, cuts=2, cham=0.012, seed=106 + s).rot('x', 0.62).at(px + s * 0.05, 3.03, 0.36))
        ps.append(peg(px + s * 0.05, 2.76, 0.141, r=0.02))
        # The plates the hinges are spiked to, on the face of the post.
        for y in (0.3, 1.5, TH - 0.08):
            g = strap(0.155, 0.04, 0.012, iron, tip=False).at(-0.2, y, 0.137)
            ps.append(g if s < 0 else g.scale(-1, 1, 1).at(wide, 0, 0))
            for dx in (-0.16, -0.085):
                ps.append(stud(dx if s < 0 else wide - dx, y, 0.148, r=0.016))
    # Two more rafters between, each on a short post from the lintel.
    for x in (wide / 2 - 0.5, wide / 2 + 0.5):
        ps.append(timber(0.085, 0.92, 0.085, tim, cuts=2, cham=0.01, seed=110).rot('x', X90 + 0.5).at(x, 3.62, 0.3))
        ps.append(timber(0.08, 0.5, 0.08, tim, cuts=1, cham=0.01, seed=111).at(x, 3.5, 0.03))
    # The lintel.
    ps.append(weather(beam(wide + 0.9, 0.27, 0.25, wood(TIMBER_DARK), cols=2, cuts=5, cham=0.022, seed=112), 0.15).at(wide / 2, 3.135, 0.03))
    for px in (-0.12, wide + 0.12):
        for dy in (-0.06, 0.06):
            ps.append(peg(px + dy * 0.6, 3.135 + dy, 0.154, r=0.022))
    # What the leaves shut against: a bead up each jamb and under the lintel, and a threshold of stone - all of it
    # within the leaves, so that a shut gate lets no light by.
    stop = wood(TIMBER_DARK)
    ps.append(box(wide + 0.02, 0.06, 0.035, stop).at(wide / 2, 2.97, -0.0725))
    for px in (-0.003, wide + 0.003):
        ps.append(box(0.035, 2.94, 0.035, stop).at(px, 1.47, -0.0725))
    ps.append(block(wide + 0.02, 0.04, 0.07, Skin(ROCK[3], rough=0.95, vary=0.08), seed=5, bevel=0.008, rough=0.002).at(wide / 2, 0.02, -0.088))
    # Its face is cut with a row of lozenges, rubbed with ochre; a peg between each two.
    n = 5
    for i in range(n):
        g = loft([(0, 0.078, 0.078), (0.024, 0.012, 0.012)], Skin(OCHRE, rough=0.7, vary=0.08, flat=True), seg=4, steps=1, caps='top', turn=0.0)
        ps.append(g.rot('x', X90).at(wide / 2 + (i - (n - 1) / 2) * 0.4, 3.135, 0.153))
    for i in range(n - 1):
        ps.append(peg(wide / 2 + (i - (n - 2) / 2) * 0.4, 3.135, 0.154, r=0.02))
    # The hood: three courses of shingles on a board that slopes down and out from the rock.
    slope, c, s = 0.5, math.cos(0.5), math.sin(0.5)
    x0, x1 = -0.56, wide + 0.56
    ps.append(box(x1 - x0, 0.035, 0.84, wood(TIMBER_DARK)).rot('x', slope).at(wide / 2, 3.69, 0.3))
    r = rnd(5)
    tones = [0x7a5d3e, 0x6a5035, 0x866848]
    for course in range(3):
        # From the eaves up: each course laps the one below it, and breaks joint with it.
        d = 0.3 - course * 0.27
        count = 10
        w = (x1 - x0 + 0.06) / count
        odd = course % 2 == 1
        for i in range(count + (1 if odd else 0)):
            half = odd and i in (0, count)
            sw = w / 2 if half else w
            left = x0 - 0.03 + ((0 if i == 0 else (i - 0.5) * w) if odd else i * w)
            ln = 0.34 + (r.random() - 0.5) * 0.04
            g = timber(sw - 0.012, ln, 0.03, wood(tones[(i + course * 2 + int(r.random() * 2)) % 3]), cols=1, cuts=1, cham=0.006, seed=120 + course * 20 + i, streak=0.2)
            g.at(0, (ln - 0.34) / 2, 0).rot('x', X90 + slope + 0.07 + (r.random() - 0.5) * 0.03)
            ps.append(weather(g, 0.3).at(left + sw / 2, 3.69 + 0.035 + course * 0.012 - d * s, 0.3 + d * c))
    # A board along the rock where the hood meets it, to turn the wet.
    ps.append(beam(x1 - x0 + 0.04, 0.09, 0.07, wood(BARK_DARK), cuts=3, cham=0.01, seed=119).at(wide / 2, 3.69 + 0.42 * s + 0.07, FACE + 0.045))
    return ps


# ---- a gate being built --------------------------------------------------------------------------------------------------

# What the game asks for (render/actors.ts, hangGate): the scaffold of the plank door, of the timber gate and of
# the great gate - x0, x1, high, walk, iron - each with none, some or most of its stock brought.
SCAFFOLDS = {1: (-0.62, WIDE + 0.62, 3.25, 2.45, False), 2: (-0.62, WIDE + 0.62, 4.25, 3.45, False), 3: (-1.42, 3 + 1.42, 6.3, 4.26, True)}


def scaffold(x0, x1, high, walk, stock, iron_too):
    """Poles against the cliff on either hand, ledgers lashed across them, a walk of planks up where the lintel
    will be, and a ladder to it; the timber that has been brought stood against the rock and laid on the walk."""
    ps = []
    z = FACE + 0.075
    pole, pole_d = wood(POLE), wood(POLE_DARK)

    def stick(ln, r0, r1, sk, seed, seg=6, cuts=2, bend=(0, 0)):
        return log(ln, r0, r1, sk, seg=seg, cuts=cuts, bend=bend, seed=seed, cut=0xd2b88a)

    for k, px in enumerate((x0, x1)):
        ps += each(stick(high, 0.052, 0.041, pole, 30 + k, cuts=4, bend=(0.012 * (1 if k else -1), 0.0)), lambda g: g.at(px, high / 2, z))
    # Ledgers: one under the walk and one near the top - none lower, where it would bar the way in.
    for k, y in enumerate((walk - 0.09, high - 0.22)):
        ps += each(stick(x1 - x0 + 0.5, 0.037, 0.033, pole_d, 33 + k, cuts=3, bend=(0, 0.0)), lambda g: g.rot('z', X90).at((x0 + x1) / 2, y, z + 0.07))
        for px in (x0, x1):
            # Lashed where they cross: round the pole above and below the ledger, and round the two together.
            for dy in (-0.045, 0.045):
                ps.append(rope(0.056, 0.014, seg=7).at(px, y + dy, z))
            ps.append(rope(0.075, 0.014, seg=7).rot('z', 0.7).scale(1, 1, 1.25).at(px, y, z + 0.03))
    # A brace across, above the walk, from the foot of one bay to the head of the other.
    bx, by = x1 - x0, (high - 0.36) - (walk + 0.14)
    ps += each(stick(math.hypot(bx, by) + 0.3, 0.034, 0.03, pole_d, 39, cuts=3), lambda g: g.rot('z', -math.atan2(bx, by)).at((x0 + x1) / 2, (walk + 0.14 + high - 0.36) / 2, z + 0.085))
    for px, y in ((x0, walk + 0.14), (x1, high - 0.36)):
        ps.append(rope(0.07, 0.014, seg=7).rot('z', 0.7).scale(1, 1, 1.3).at(px, y, z + 0.035))
    # Putlogs out from the rock, and the planks of the walk on them.
    outs = max(2, round((x1 - x0) / 1.3) + 1)
    for i in range(outs):
        px = x0 + (x1 - x0) * i / (outs - 1)
        ps += each(stick(0.56, 0.035, 0.032, pole_d, 36 + i, cuts=1), lambda g: g.rot('x', X90).at(px, walk - 0.03, z + 0.2))
    for k in range(3):
        g = beam(x1 - x0 + 0.34 - k * 0.1, 0.15, 0.03, wood(PLANK[k % 4]), cols=2, cuts=4, cham=0.006, seed=40 + k, streak=0.16)
        ps.append(g.rot('x', X90).at((x0 + x1) / 2 + (k - 1) * 0.04, walk + 0.02, z + 0.06 + k * 0.158))
    # The ladder up to it, flat against the rock outside the right-hand pole.
    lx = x1 + 0.34
    for dx in (-0.13, 0.13):
        ps.append(timber(0.04, walk + 0.5, 0.04, pole_d, cuts=3, cham=0.006, seed=44).at(lx + dx, (walk + 0.5) / 2, z))
    y = 0.28
    while y < walk + 0.4:
        ps.append(cyl(0.018, 0.018, 0.27, pole, seg=5).rot('z', X90).at(lx, y, z + 0.012))
        y += 0.3
    # What has been brought: timber stood on end against the rock, outside the left-hand pole...
    r = rnd(31 + stock)
    stood = 0 if stock <= 0 else 4 if stock == 1 else 8
    for i in range(stood):
        h = 1.9 + r.random() * 0.9
        t = timber(0.085, h, 0.085, wood(PLANK[i % 4]), cuts=2, cham=0.008, seed=50 + i, streak=0.16)
        t.rot('z', (r.random() - 0.5) * 0.09).rot('x', -0.045)
        ps.append(t.at(x0 - 0.2 - i * 0.105 - (0.03 if i > 3 else 0), h / 2, z + 0.03 + (i % 2) * 0.012))
    # ...and, when most of it is there, baulks laid ready on the walk.
    if stock >= 2:
        for i in range(3):
            ps += each(log(1.3 - i * 0.12, 0.062, 0.058, wood(BARK if i == 1 else BARK_DARK), seg=7, cuts=2, seed=60 + i),
                       lambda g: g.rot('z', X90).at(x0 + 0.85 + i * 0.05, walk + 0.035 + 0.062 + (0.105 if i == 2 else 0), z + 0.1 + (0.06 if i == 2 else i * 0.125)))
    if iron_too and stock >= 1:
        # Bars of iron for the bands, in a bundle on the walk.
        bar = Skin(0x6f7682, metal=0.85, rough=0.45)
        for i in range(5 if stock >= 2 else 2):
            ps.append(box(0.5, 0.04, 0.07, bar, bevel=0.006).rot('y', (r.random() - 0.5) * 0.08).at(x1 - 0.75 + (i % 2) * 0.03, walk + 0.055 + (i // 2) * 0.042, z + 0.12 + (i % 2) * 0.09 + (0.045 if i == 4 else 0)))
    return each(ps, lambda g: g.tint(SOOT, 0.35, lambda v: 1 - v[:, 1] / 0.4))


# ---- the doors within --------------------------------------------------------------------------------------------------


def chisel(p, k=60):
    """The marks of the chisel, as far as a few points can carry them: one corner of a face a little darker than the next."""
    return p.tint(0x4a4743, 0.22, lambda v: np.abs((((v[:, 0] * 0.5 + v[:, 1] + v[:, 2] * 0.3) * k / TAU) % 1.0) * 2 - 1))


def door_frame(wide, high):
    """Jambs and a lintel of dressed stone for a way `wide` cells across and `high` up, facing +z, its middle at the
    origin: each jamb a foot, two long stones and a band between them; the lintel in two stones and a key."""
    ps = []
    half = wide / 2
    lin = 0.14
    top = high - lin
    for s in (-1, 1):
        x = s * (half - JAMB / 2)
        band = high * 0.52
        ps.append(chisel(box(JAMB, 0.16, 0.4, stone_d, bevel=0.012)).at(x, 0.08, 0))
        ps.append(chisel(box(JAMB, band - 0.11 - 0.16, 0.34, stone, bevel=0.012), 40).at(x, (band - 0.11 + 0.16) / 2, 0))
        ps.append(chisel(box(JAMB, 0.22, 0.38, stone_d, bevel=0.012)).at(x, band, 0))
        ps.append(chisel(box(JAMB, top - band - 0.11, 0.34, stone, bevel=0.012), 50).at(x, (top + band + 0.11) / 2, 0))
        # The lintel, to either side of its key.
        kw = (0.2 + wide * 0.05) / 2
        ps.append(chisel(box(half - kw, lin, 0.36, stone, bevel=0.012), 45).at(s * (half + kw) / 2, high - lin / 2, 0))
    ps.append(chisel(box(0.2 + wide * 0.05, lin, 0.4, stone_d, bevel=0.014)).at(0, high - lin / 2, 0))
    # A sill of the same stone, worn low: the leaf shuts over it.
    ps.append(box(wide - JAMB * 2, 0.012, 0.3, stone_d).at(0, 0.006, 0))
    return ps


def door_leaf(wide, high, bands, d, seed, meet=False):
    """A leaf `wide` across and `high` up, about its hinge - the corner of its back and the jamb - running towards +x
    (`d` 1) or -x. Boards of oak; `bands` of iron across its face, studded, each drawn out to a point; a ring in a
    plate to pull it by. Behind: the knuckles it turns on, each with its short strap, two ledges, and a pull."""
    ps = []
    n = max(3, round(wide / 0.21))
    clear = 0.004
    pw = (wide - clear * 2) / n
    z0, th = 0.012, 0.06  # its back stands this far before the hinge line, so that it can stand open flat against the wall
    zf = z0 + th
    y0, y1 = 0.02, high + 0.01
    for i in range(n):
        g = timber(pw - 0.004, y1 - y0, th, wood(OAK[(i + seed) % 4]), cols=1, cuts=2, cham=0.008, seed=200 + seed * 7 + i, caps='top', streak=0.14)
        ps.append(g.at(clear + pw * (i + 0.5), (y0 + y1) / 2, z0 + th / 2).tint(SOOT, 0.3, lambda v: 1 - v[:, 1] / 0.35))
    ps.append(box(wide - 0.03, y1 - y0 - 0.02, 0.016, dark).at(wide / 2, (y0 + y1) / 2, z0 + th / 2))
    ry = min(0.95, high * 0.5)
    for b in range(bands):
        y = high * ((b + 0.5) / bands) + 0.02
        # The band: a strap from the hinge edge, drawn out to a point short of the latch edge.
        ps.append(strap(wide * 0.86 + 0.09, 0.043, 0.014, iron).at(clear, y, zf - 0.002))
        for k in range(n):
            ps.append(stud(clear + pw * (k + 0.5) - (0.03 if k == n - 1 else 0), y, zf + 0.011, r=0.02, sk=bright))
        # The hinge it turns on: a knuckle on the hinge line, behind, and the strap that holds it to the leaf.
        ps.append(cyl(0.02, 0.02, 0.15, iron, seg=5).at(0, y, 0))
        ps.append(box(0.24, 0.07, 0.012, iron).at(0.12, y, z0 - 0.004))
    # The ring, in its plate, at the height of a dwarf's hand.
    rx = wide - 0.13
    ps.append(box(0.11, 0.15, 0.014, iron, bevel=0.004).at(rx, ry + 0.055, zf + 0.005))
    ps.append(box(0.03, 0.035, 0.03, iron_l).at(rx, ry + 0.068, zf + 0.02))
    ps.append(torus(0.058, 0.012, bright.but(flat=False), seg=8, sides=4).rot('x', X90).rot('x', -0.12).at(rx, ry + 0.012, zf + 0.03))
    # Behind, plainer: two ledges - short of the hinge edge, where the jamb is when it stands open - and a pull.
    for k, y in enumerate((high * 0.2, high * 0.8)):
        ps.append(beam(wide - 0.3, 0.1, 0.03, wood(0x4a3a28), cols=1, cuts=1, cham=0.007, seed=210 + k).at(0.26 + (wide - 0.3) / 2, y, z0 - 0.013))
    ps.append(box(0.03, 0.16, 0.03, iron_l, bevel=0.006).at(rx, ry + 0.03, z0 - 0.022))
    if meet:
        # Where two leaves meet, one carries a strip that laps the other: on the front of this one, on the back of that.
        g = timber(0.05, high - 0.04, 0.02, wood(0x4a3a28), cuts=1, cham=0.005, seed=220)
        ps.append(g.at(wide - clear, high / 2 + 0.02, zf + 0.008 if d > 0 else z0 - 0.008))
    if d < 0:
        each(ps, lambda g: g.scale(-1, 1, 1))
    return ps


def metal_leaf(wide, high, d, seed):
    """A leaf of the metal gate, in the wooden gate's frame and on its hinges: `wide` across and `high` up, about
    its hinge, running towards +x (`d` 1) or -x. A frame of flat bar; plate in the lower half, riveted; and above
    that a grille of upright bars, pointed - so that it is seen through, and known from the wooden one by that."""
    ps = []
    clear = 0.004
    z0, th = 0.014, 0.05
    zm = z0 + th / 2
    y0, y1 = 0.02, high + 0.01
    plate = Skin(0x3b4048, metal=0.88, rough=0.52, vary=0.07, flat=True)
    plate_l = Skin(0x4d535d, metal=0.88, rough=0.46, vary=0.06, flat=True)
    frame = Skin(0x2f333a, metal=0.88, rough=0.5, vary=0.05)
    rivet = Skin(0x8a919b, metal=0.9, rough=0.36)
    mid = high * 0.5
    # The frame: two stiles, and rails at foot, middle and head.
    for x in (clear + 0.035, wide - clear - 0.035):
        ps.append(box(0.07, y1 - y0, th, frame, bevel=0.008).at(x, (y0 + y1) / 2, zm))
    for y, h in ((y0 + 0.045, 0.09), (mid, 0.1), (y1 - 0.045, 0.09)):
        ps.append(box(wide - clear * 2, h, th + 0.008, frame, bevel=0.008).at(wide / 2, y, zm))
    # Plate below: two sheets, lapped, a rivet at each corner and down the lap.
    for i in range(2):
        w = (wide - 0.14) / 2
        ps.append(box(w + 0.012, mid - y0 - 0.1, 0.022, plate_l if (i + seed) % 2 else plate, bevel=0.005).at(0.07 + w * (i + 0.5), (y0 + mid) / 2, zm + (i - 0.5) * 0.006))
    for k in range(3):
        x = 0.1 + (wide - 0.2) * k / 2
        for j in range(4):
            y = y0 + 0.16 + (mid - y0 - 0.3) * j / 3
            for back in (False, True):
                ps.append(stud(x, y, zm + (-0.014 if back else 0.014), r=0.017, sk=rivet, back=back))
    # A brace across the plate, corner to corner: flat bar, proud of it.
    ln = math.hypot(wide - 0.16, mid - y0 - 0.14)
    ps.append(box(ln, 0.06, 0.018, frame).rot('z', math.atan2(mid - y0 - 0.14, wide - 0.16)).at(wide / 2, (y0 + mid) / 2 + 0.01, zm + 0.02))
    # The grille above: square bars set on the corner, each drawn out to a point under the head rail's shadow; a flat across them.
    n = max(4, round((wide - 0.14) / 0.13))
    for i in range(n):
        x = 0.07 + (wide - 0.14) * (i + 0.5) / n
        bar_ = box(0.032, y1 - mid - 0.1, 0.032, plate_l if i % 2 else plate).rot('y', 0.785)
        ps.append(bar_.at(x, (mid + y1) / 2, zm))
    ps.append(box(wide - 0.14, 0.05, 0.016, frame).at(wide / 2, mid + (y1 - mid) * 0.52, zm + 0.02))
    ps.append(box(wide - 0.14, 0.05, 0.016, frame).at(wide / 2, mid + (y1 - mid) * 0.52, zm - 0.02))
    # The knuckles it turns on, each with its strap; and a ring in a plate to pull it by.
    for y in (high * 0.17, high * 0.5, high * 0.83):
        ps.append(cyl(0.022, 0.022, 0.16, frame, seg=5).at(0, y, 0))
        ps.append(box(0.2, 0.07, 0.012, frame).at(0.1, y, z0 - 0.004))
    rx, ry = wide - 0.12, min(0.95, high * 0.36)
    ps.append(box(0.1, 0.14, 0.014, frame, bevel=0.004).at(rx, ry + 0.05, zm + 0.02))
    ps.append(torus(0.055, 0.012, rivet.but(flat=False), seg=8, sides=4).rot('x', X90).rot('x', -0.12).at(rx, ry + 0.01, zm + 0.04))
    ps.append(box(0.03, 0.16, 0.03, frame, bevel=0.006).at(rx, ry + 0.03, z0 - 0.02))
    if d < 0:
        each(ps, lambda g: g.scale(-1, 1, 1))
    return ps


# ---- all of it ------------------------------------------------------------------------------------------------------------


def P(name, pieces, **kw):
    return part('gates.' + name, pieces, group=GROUP, **kw)


def parts():
    """Every part, by name: how its pieces are made, and how it is put together."""
    hung = dict(joint=(0, 0, PIVOT), ao=(0.14, 0.5), edge=0.35)
    stands = dict(ao=(0.3, 0.6), edge=0.35, ground=0.0)
    out = {
        'caveMouth_w2': (lambda: cave_mouth(WIDE), dict(ao=(0.3, 0.6), edge=0.3, ground=0.0)),
        'plankFrame_w2': (lambda: plank_frame(WIDE), stands),
        'plankLeaf_l': (lambda: plank_leaf(-1), hung),
        'plankLeaf_r': (lambda: plank_leaf(1), hung),
        'timberFrame_w2': (lambda: timber_frame(WIDE), stands),
        'timberLeaf_l': (lambda: timber_leaf(-1), hung),
        'timberLeaf_r': (lambda: timber_leaf(1), hung),
        'doorFrame': (lambda: door_frame(1, 2), dict(ao=(0.12, 0.5), edge=0.4, ground=0.0)),
        'doorLeaf': (lambda: door_leaf(1 - JAMB * 2, 1.84, 2, 1, 0), dict(ao=(0.08, 0.45), edge=0.4)),
        'gateFrame': (lambda: door_frame(2, 3), dict(ao=(0.12, 0.5), edge=0.4, ground=0.0)),
        'gateLeaf_0': (lambda: door_leaf(1 - JAMB, 2.84, 3, 1, 1, True), dict(ao=(0.08, 0.45), edge=0.4)),
        'gateLeaf_1': (lambda: door_leaf(1 - JAMB, 2.84, 3, -1, 2, True), dict(ao=(0.08, 0.45), edge=0.4)),
        'ironLeaf_0': (lambda: metal_leaf(1 - JAMB, 2.84, 1, 0), dict(ao=(0.08, 0.45), edge=0.45)),
        'ironLeaf_1': (lambda: metal_leaf(1 - JAMB, 2.84, -1, 1), dict(ao=(0.08, 0.45), edge=0.45)),
    }
    for b, (x0, x1, high, walk, fe) in SCAFFOLDS.items():
        for stock in range(3):
            out['scaffold_%d_%d' % (b, stock)] = (lambda a=(x0, x1, high, walk, stock, fe): scaffold(*a), dict(ao=(0.25, 0.55), edge=0.3, ground=0.0))
    return out


def build(only=None):
    """Every part - or those whose names begin with one of `only`."""
    made = {}
    todo = parts()
    if only is None:
        dskit.clear(GROUP)
    for name, (fn, kw) in todo.items():
        if only is not None and not any(name.startswith(o) for o in only):
            continue
        ob = P(name, fn(), **kw)
        ob.data.calc_loop_triangles()
        made[name] = len(ob.data.loop_triangles)
    return made


def cliff(wide=WIDE, high=2, name='cliff', at=0.0):
    """For looking only: the face of the cliff, with the hole in it."""
    grey = Skin(0x55595c, rough=1.0, vary=0.03)
    ps = [
        box(2.2, 4.6, 1.0, grey).at(-1.1, 2.3, FACE - 0.5), box(2.2, 4.6, 1.0, grey).at(wide + 1.1, 2.3, FACE - 0.5),
        box(wide, 4.6 - high, 1.0, grey).at(wide / 2, high + (4.6 - high) / 2, FACE - 0.5),
        box(wide + 4.4, 0.1, 3.4, Skin(0x4b4a44, rough=1.0)).at(wide / 2, -0.05, 0.6),
        box(wide, high, 0.1, Skin(0x161616, rough=1.0)).at(wide / 2, high / 2, FACE - 1.05),
    ]
    return part('gates.pv.' + name, each(ps, lambda g: g.at(at, 0, 0)), group=PREVIEW, ao=None, edge=0)


def lineup(swing=(0.0, 0.5), gap=7.0):
    """Whole gates, where the game hangs them: for each wooden gate, shut and standing part open; and the doors."""
    dskit.clear(PREVIEW)
    st = lambda n, m, at, turn=(0, 0, 0): dskit.stand('gates.pv.' + n, 'gates.' + m, at, turn=turn, group=PREVIEW)  # noqa: E731
    names = {}
    x = 0.0
    cliff(WIDE, 2, 'cliff.mouth', x)
    st('mouth', 'caveMouth_w2', (x, 0, 0))
    names['mouth'] = ['gates.pv.cliff.mouth', 'gates.pv.mouth']
    for kind, high in (('plank', 2), ('timber', 3)):
        for e in swing:
            x += gap
            a = e * e * (3 - 2 * e) * 1.95
            key = '%s%d' % (kind, round(e * 100))
            cliff(WIDE, high, 'cliff.' + key, x)
            st(key + '.frame', kind + 'Frame_w2', (x, 0, 0))
            st(key + '.l', kind + 'Leaf_l', (x, 0, PIVOT), (0, -a, 0))
            st(key + '.r', kind + 'Leaf_r', (x + WIDE, 0, PIVOT), (0, a, 0))
            names[key] = ['gates.pv.cliff.' + key] + ['gates.pv.%s.%s' % (key, p) for p in ('frame', 'l', 'r')]
    for e in swing:
        a = e * e * (3 - 2 * e) * 1.5
        x += 4.0
        k = 'door%d' % round(e * 100)
        st(k + '.frame', 'doorFrame', (x, 0, 0))
        st(k + '.leaf', 'doorLeaf', (x - (0.5 - JAMB), 0, 0), (0, a, 0))
        names[k] = ['gates.pv.%s.%s' % (k, p) for p in ('frame', 'leaf')]
        x += 3.0
        k = 'ingate%d' % round(e * 100)
        st(k + '.frame', 'gateFrame', (x, 0, 0))
        st(k + '.l', 'gateLeaf_0', (x - (1 - JAMB), 0, 0), (0, a, 0))
        st(k + '.r', 'gateLeaf_1', (x + (1 - JAMB), 0, 0), (0, -a, 0))
        names[k] = ['gates.pv.%s.%s' % (k, p) for p in ('frame', 'l', 'r')]
    return names


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'gates.bin'), group=GROUP, strip='gates.')
