# The cave troll, who sits in a hole in the mountain with a pack of goblins about it: two cells wide and three
# high. Of the same brood as the goblins - the jaw thrust out, the tusks, the eyes like embers - and grown past all
# measure in the dark: a belly and a back like a boulder, arms to its knees, feet like stumps. The mountain has grown
# into it: slabs of rock lie over its shoulders, its back, its fore-arms and its thighs like plates of armour, which is
# why so little hurts it. It wears a rope of dwarf helms. In its fist is half a tree with a boulder bound in
# the fork of it, and that is what it opens its way with.
#
# In pieces about their joints, at the size it is drawn, each joint at the origin of the piece that turns on it
# (`src/art/troll.ts` names them): the trunk; the head, and the jaw on that; the upper arm, and on the elbow the
# fore-arm with its hand (a right and a left); the thigh, and on the knee the shin with its foot; and the club, about
# the hand. Writes src/art/models/troll.bin.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import dwarf  # noqa: E402

from dskit import Skin, ball, box, cone, cyl, loft, part, rock, torus, tube  # noqa: E402
from dwarf import ang, blade, tri  # noqa: E402
from mathutils import Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402

GROUP = 'troll'
# Where the joints are, from the feet, in metres, as it stands: bent, its head before its shoulders and not over them.
J = dict(shoulderX=0.7, shoulderY=2.12, shoulderZ=-0.06, hipX=0.34, hipY=1.08, neckY=2.12, neckZ=0.34, jawY=-0.034, jawZ=0.112,
         elbow=-0.66, knee=-0.5, hand=-0.74)

# The colour of wet rock, paler and sick where the sun has never been: the belly, the throat, the insides of its arms.
skin = Skin(0x5d655f, rough=0.85, edge=0.5, vary=0.03)
skin_d = Skin(0x3f4643, rough=0.88, edge=0.5, vary=0.03)
pale = Skin(0x8f8a72, rough=0.8, edge=0.4)
crust = Skin(0x4a4d50, rough=0.95, edge=0.9, vary=0.1, flat=True)
crust_d = Skin(0x34373a, rough=0.95, edge=0.9, vary=0.1, flat=True)
crust_l = Skin(0x676a6a, rough=0.95, edge=0.9, vary=0.1, flat=True)
moss = Skin(0x4b5a34, rough=1.0, edge=0.2, vary=0.15)
scar = Skin(0x8f6257, rough=0.7, edge=0.3)
gum = Skin(0x5a2420, rough=0.6, edge=0.1)
maw = Skin(0x1a0908, rough=0.9, edge=0, ao=0)
tooth = Skin(0xcfc295, rough=0.5)
tooth_d = Skin(0x9c8a5c, rough=0.6)
nail = Skin(0x2b2823, rough=0.5)
hide = Skin(0x3a291c, rough=0.95)
hide_d = Skin(0x241a13, rough=0.95)
rope = Skin(0x75664a, rough=0.95)
iron = Skin(0x2e3136, metal=0.8, rough=0.55, vary=0.1)
rust = Skin(0x5e3b27, metal=0.5, rough=0.8, vary=0.1)
steel = Skin(0x6f7781, metal=0.85, rough=0.4, vary=0.06)
brass = Skin(0x9a7434, metal=0.85, rough=0.45)
wood = Skin(0x40301f, rough=0.95, vary=0.1)
wood_d = Skin(0x2a1f15, rough=0.95, vary=0.1)
bone = Skin(0xcfc5a8, rough=0.6)
eye = Skin(0xff6a1e, glow=2.4, edge=0, ao=0)
dark = Skin(0x120d0a, edge=0, ao=0)
TAU = math.tau
X90 = math.pi / 2


def P(name, pieces, **kw):
    return part('troll.' + name, pieces, group=GROUP, **kw)


# How much greater its head is made than it is modelled.
HEAD = 1.13


def grime(v):
    """Where the dirt of the cave has stuck: in streaks and blots, thicker below."""
    n = np.sin(v[:, 0] * 23 + 2 * np.sin(v[:, 1] * 9)) + np.sin(v[:, 1] * 17 + 3 * np.sin(v[:, 0] * 11 + 1)) + np.sin(v[:, 0] * 41 - v[:, 1] * 7)
    return np.clip(n * 0.45 - 0.1, 0, 1) * np.clip((1.95 - v[:, 1]) / 0.6, 0.2, 1)


def shard(x, y, z, h, r, out, sk=crust_d, seg=5):
    """A spike of rock, as they stand up from the floor of a cave."""
    ox, oy, oz = out
    c = cone(r, h, sk, seg=seg).at(0, h * 0.32, 0)
    c.warp(lambda v: np.stack([v[:, 0] + 0.1 * h * np.clip(v[:, 1] / h, 0, 1) ** 2, v[:, 1], v[:, 2] * 0.8], axis=1))
    lean = math.atan2(math.hypot(ox, oz), oy)
    return c.rot('x', lean).rot('y', math.atan2(ox, oz)).at(x, y, z)


class Hull:
    """The outside of some pieces, to set things down on: a ray in towards them says where they are met, and which way is out there."""

    def __init__(self, pieces):
        v, f = [], []
        for p in pieces:
            f += [tuple(i + len(v) for i in q) for q in p.f]
            v += [tuple(q) for q in p.v]
        self.tree = BVHTree.FromPolygons(v, f)

    def hit(self, frm, to):
        a, b = Vector(frm), Vector(to)
        at, n, _, _ = self.tree.ray_cast(a, (b - a).normalized())
        if at is None:
            return None
        if n.dot(b - a) > 0:
            n = -n
        return at, n


def scute(r, t, seed, sk, long=1.0):
    """One plate of stone: many-sided, no side of it like another, broken off flat on top. Lies in the xy plane, its top to +z."""
    rng = np.random.default_rng(seed)
    n = int(rng.integers(5, 8))
    a = (np.arange(n) + rng.random(n) * 0.55) / n * TAU
    rad = r * (0.82 + rng.random(n) * 0.36)
    v = []
    for k, z in ((0.95, -t * 0.9), (1.0, t * 0.3), (0.74, t)):
        for i in range(n):
            v.append((math.cos(a[i]) * rad[i] * k, math.sin(a[i]) * rad[i] * k * long, z + (rng.random() - 0.5) * t * 0.35 * (z > 0)))
    v.append((r * 0.14 * (rng.random() - 0.5), r * 0.14 * (rng.random() - 0.5), t * (1.1 + rng.random() * 0.35)))
    f = []
    for k in (0, n):
        for i in range(n):
            j = (i + 1) % n
            f.append((k + i, k + j, k + n + j, k + n + i))
    for i in range(n):
        f.append((2 * n + i, 2 * n + (i + 1) % n, 3 * n))
    p = dskit.Piece(v, f, sk)
    return p.tone(0.82 + rng.random() * 0.36)


def lay(hull, frm, to, r, t, seed, sk=crust, sink=0.25, tilt=0.2, long=1.0):
    """A plate where the ray from `frm` to `to` meets the hide: flat to it, its lower edge lifted over the next one down."""
    h = hull.hit(frm, to)
    if h is None:
        return None
    at, n = h
    p = scute(r, t, seed, sk, long).rot('x', tilt)
    yaw, pitch = math.atan2(n.x, n.z), -math.atan2(n.y, math.hypot(n.x, n.z))
    return p.at(0, 0, -t * sink).rot('x', pitch).rot('y', yaw).at(*at)


def hoop(hull, z, w, t, sk, n=16):
    """A band of iron beaten tight round what is there, about the z axis."""
    ring = []
    for i in range(n):
        a = i / n * TAU
        h = hull.hit((math.cos(a) * 3, math.sin(a) * 3, z), (0, 0, z))
        ring.append(math.hypot(h[0].x, h[0].y))
    ring = [max(ring[i], (ring[i - 1] + ring[(i + 1) % n]) / 2) + t * 0.5 for i in range(n)]
    v, f = [], []
    for i in range(n):
        a = i / n * TAU
        for dr, dz in ((-t, -w), (t, -w), (t, w), (-t, w)):
            v.append((math.cos(a) * (ring[i] + dr), math.sin(a) * (ring[i] + dr), z + dz))
    for i in range(n):
        j = (i + 1) % n
        for k in range(4):
            m = (k + 1) % 4
            f.append((i * 4 + k, j * 4 + k, j * 4 + m, i * 4 + m))
    return dskit.Piece(v, f, sk), ring


def warts(hull, rays, seed, sk=skin_d):
    rng = np.random.default_rng(seed)
    ps = []
    for frm, to in rays:
        h = hull.hit(frm, to)
        if h:
            r = 0.012 + rng.random() * 0.016
            ps.append(ball(r, sk, sub=1).soft(70).at(*(h[0] - h[1] * r * 0.3)))
    return ps


# ---- the trunk -----------------------------------------------------------------------------------------------------

def make_body():
    ps = []
    t = loft(
        [(0.86, 0.33, 0.3, 0, 0.0), (1.0, 0.47, 0.42, 0, 0.03), (1.2, 0.56, 0.54, 0, 0.1), (1.42, 0.575, 0.56, 0, 0.11), (1.64, 0.555, 0.48, 0, 0.05),
         (1.86, 0.62, 0.46, 0, -0.02), (2.08, 0.66, 0.45, 0, -0.09), (2.28, 0.54, 0.4, 0, -0.14), (2.42, 0.3, 0.27, 0, -0.15)],
        skin, seg=36, steps=5,
    )

    def sag(v):
        # The belly hangs over the belt, and there is a fold under the chest.
        f = np.clip(v[:, 2] / 0.5, 0, 1)
        v[:, 1] -= 0.07 * f * np.exp(-((v[:, 1] - 1.22) / 0.16) ** 2)
        v[:, 2] -= 0.05 * f * np.exp(-((v[:, 1] - 1.7) / 0.045) ** 2)
        # Folds across it, deeper to the sides; a seam down the middle; and every rib of its flanks.
        for y, w, d in ((1.56, 0.022, 0.05), (1.43, 0.018, 0.026), (1.13, 0.02, 0.04)):
            bend = y + 0.1 * np.abs(v[:, 0]) ** 1.5
            v[:, 2] -= d * f * np.exp(-((v[:, 1] - bend) / w) ** 2)
        v[:, 2] -= 0.022 * f * np.exp(-(v[:, 0] / 0.03) ** 2) * np.clip((v[:, 1] - 1.3) / 0.1, 0, 1)
        side = np.clip((np.abs(v[:, 0]) - 0.32) / 0.15, 0, 1) * np.exp(-((v[:, 1] - 1.66) / 0.16) ** 2)
        v[:, 0] -= np.sign(v[:, 0]) * 0.022 * side * (0.5 + 0.5 * np.cos((v[:, 1] - 0.35 * v[:, 2]) * 62))
        return v

    t.warp(sag)
    t.tint(0x8f8a72, 0.85, lambda v: np.clip((v[:, 2] - 0.16) / 0.2, 0, 1) * np.clip((2.0 - v[:, 1]) / 0.3, 0, 1))
    t.tint(0x3f4643, 0.8, lambda v: (-0.05 - v[:, 2]) / 0.2)
    t.tint(0x4a4030, 0.5, grime)
    ps.append(t.grad(0.72, 1.0))
    for s in (-1, 1):
        # Slabs of chest, sagging; and the knots the arms hang from.
        ps.append(ball(0.27, pale, sub=2).scale(1.1, 0.72, 0.62).rot('z', s * 0.22).at(s * 0.25, 1.86, 0.3).tint(0x5d655f, 0.9, lambda v: (v[:, 1] - 1.86) / 0.14))
        ps.append(ball(0.29, skin, sub=2).scale(0.98, 0.95, 1.0).at(s * 0.58, 2.1, -0.07).tint(0x3f4643, 0.7, lambda v: (-0.1 - v[:, 2]) / 0.15))
        # Rolls of fat over the hips.
        ps.append(ball(0.2, skin, sub=2).scale(0.8, 0.6, 1.1).at(s * 0.44, 1.14, 0.02))
        ps.append(ball(0.03, skin_d, sub=1).soft(70).scale(1, 1, 0.5).at(s * 0.26, 1.8, 0.463))
    ps.append(ball(0.045, skin_d, sub=1).soft(70).scale(1, 0.8, 0.5).at(0.0, 1.27, 0.655))
    # The hump, behind and over the head.
    ps.append(ball(0.48, skin_d, sub=2).scale(1.15, 0.72, 0.8).at(0, 2.22, -0.25))
    # Old wounds: somebody has tried before.
    for path in ([(-0.33, 1.52, 0.5), (-0.16, 1.43, 0.63), (0.02, 1.4, 0.665)], [(-0.3, 1.44, 0.53), (-0.15, 1.36, 0.645), (-0.02, 1.34, 0.67)], [(0.3, 1.24, 0.53), (0.38, 1.4, 0.48)]):
        ps.append(tube(path, [0.006, 0.014, 0.006], scar, sides=5, steps=3))

    # The mountain grown into it: plates of stone over the shoulders and down the back, lying on one another like
    # tiles - great ones on the hump, less and less to the edges, till they are scabs in the hide.
    hull = Hull(ps)
    rng = np.random.default_rng(4)
    for row, (y, half, n) in enumerate(((1.28, 0.9, 5), (1.42, 1.1, 6), (1.57, 1.25, 6), (1.72, 1.4, 6), (1.88, 1.5, 6), (2.04, 1.55, 6), (2.2, 1.5, 6), (2.36, 1.3, 5))):
        for i in range(n):
            a = (i + (0.5 if row % 2 else 0.1) + rng.random() * 0.25) / n * 2 - 1
            big = (0.085 + 0.1 * (1 - abs(a)) ** 0.7) * (0.55 + 0.1 * row)
            ps.append(lay(hull, (math.sin(a * half) * 2, y + 0.25, -math.cos(a * half) * 2), (0, y, -0.05), min(0.2, big), 0.035 + big * 0.28, 100 + row * 10 + i, (crust, crust_d, crust, crust_l)[(row * 3 + i) % 4]))
    for i, (x, z, r) in enumerate(((0.0, -0.3, 0.19), (0.24, -0.16, 0.16), (-0.24, -0.18, 0.17), (0.02, -0.06, 0.13), (0.46, -0.1, 0.17), (-0.46, -0.08, 0.17), (0.66, -0.12, 0.15), (-0.66, -0.1, 0.16), (0.6, 0.06, 0.11), (-0.62, 0.08, 0.1),
                                   (0.44, 0.1, 0.09), (-0.42, 0.11, 0.1), (0.76, 0.0, 0.1), (-0.77, 0.02, 0.1), (0.74, -0.24, 0.12), (-0.75, -0.22, 0.13), (0.3, 0.06, 0.07), (-0.28, 0.07, 0.08))):
        ps.append(lay(hull, (x * 1.3, 3.5, z), (x, 2.0, z), r, 0.035 + r * 0.32, 300 + i, (crust, crust_d, crust_l)[i % 3], tilt=-0.15))
    # Scabs of it lower down, at the edges of the belly and on the breast.
    for i, (x, y, z) in enumerate(((0.9, 1.9, 0.5), (-0.9, 1.84, 0.5), (0.9, 1.5, 0.35), (-0.9, 1.45, 0.3), (0.95, 1.3, 0.1), (-0.95, 1.34, 0.12), (0.7, 1.98, 0.9), (-0.66, 2.02, 0.9), (0.9, 1.7, 0.1), (-0.9, 1.66, 0.1))):
        ps.append(lay(hull, (x, y, z), (0, y - 0.03, 0), 0.05 + (i * 7 % 5) * 0.008, 0.02, 400 + i, (crust_d, crust)[i % 2]))
    ps += warts(hull, [((math.sin(a) * 2, y, math.cos(a) * 2), (0, y, 0)) for a, y in zip(rng.random(26) * 2.6 - 1.3, 1.1 + rng.random(26) * 0.85)], 5)
    # And shards standing out of them, the tallest over the spine.
    for x, y, z, h, r, out in (
        (0.02, 2.62, -0.34, 0.34, 0.085, (0.05, 1, -0.75)), (0.26, 2.52, -0.4, 0.25, 0.07, (0.35, 1, -0.7)), (-0.24, 2.5, -0.42, 0.28, 0.075, (-0.35, 1, -0.75)),
        (0.06, 2.3, -0.66, 0.26, 0.075, (0.05, 0.5, -1)), (-0.08, 1.98, -0.66, 0.2, 0.06, (-0.1, 0.25, -1)), (0.6, 2.48, -0.14, 0.24, 0.07, (0.7, 1, -0.2)),
        (-0.62, 2.46, -0.08, 0.2, 0.065, (-0.8, 1, 0.0)), (0.46, 2.5, 0.02, 0.15, 0.05, (0.4, 1, 0.3)), (-0.44, 2.48, -0.3, 0.16, 0.05, (-0.4, 1, -0.5)),
    ):
        ps.append(shard(x, y, z, h, r, out, crust_d if h > 0.2 else crust))
    # Moss in the cracks of it.
    for x, y, z, r in ((0.16, 2.6, -0.2, 0.1), (-0.3, 2.5, -0.2, 0.09), (-0.05, 2.18, -0.64, 0.09), (0.44, 2.44, -0.28, 0.08)):
        ps.append(ball(r, moss, sub=1).soft(60).scale(1.3, 0.35, 1.0).at(x, y, z))

    # Hide about its hips, whole skins of it, ragged at the foot, on a rope as thick as a wrist.
    w = loft([(0.62, 0.5, 0.44, 0, 0.03), (0.8, 0.52, 0.46, 0, 0.03), (1.0, 0.5, 0.45, 0, 0.03), (1.08, 0.49, 0.45, 0, 0.04)], hide, seg=28, steps=2, caps='none')

    def rag(v):
        k = np.clip((0.86 - v[:, 1]) / 0.24, 0, 1)
        v[:, 1] -= (0.17 * tri(ang(v) * 6 + 0.5) - 0.04) * k
        g = 1 + 0.07 * (tri(ang(v) * 10) - 0.5) * k
        v[:, 0] *= g
        v[:, 2] *= g
        return v

    ps.append(w.warp(rag).grad(0.7, 1.0).tint(0x241a13, 0.6, lambda v: tri(ang(v) * 5 + 1.0) * 0.8))
    ps.append(loft([(0.72, 0.42, 0.37, 0, 0.03), (0.75, 0.47, 0.41, 0, 0.03)], dark, seg=16, steps=1))
    flap = blade([(-0.2, 1.06, 0.014), (0.2, 1.06, 0.014), (0.17, 0.74, 0.014), (0.21, 0.58, 0.01), (0.08, 0.43, 0.006), (-0.03, 0.56, 0.01), (-0.15, 0.47, 0.006), (-0.19, 0.7, 0.014)], hide_d)
    ps.append(flap.rot('y', X90).at(0, 0, 0.5))
    for dy in (0.0, 0.045):
        ps.append(torus(0.495, 0.03, rope, seg=28, sides=6).scale(1, 1, 0.93).at(0, 1.02 + dy, 0.035))
    ps.append(ball(0.07, rope, sub=1).soft(70).at(0.2, 1.05, 0.49))
    for dx in (-0.02, 0.05):
        ps.append(tube([(0.2, 1.04, 0.51), (0.2 + dx, 0.9, 0.54), (0.21 + dx * 1.6, 0.76, 0.52)], 0.02, rope, sides=5, steps=2))

    # What it wears: a rope about its neck, and on that the helms of the dwarfs it has had - and one skull.
    line = [(-0.52, 2.22, 0.2), (-0.38, 1.98, 0.44), (-0.16, 1.8, 0.56), (0.1, 1.77, 0.575), (0.34, 1.92, 0.48), (0.5, 2.2, 0.24)]
    ps.append(tube(line, 0.02, rope, sides=5, steps=4))
    for x, y, z, turn, tip, sk in ((-0.3, 1.8, 0.56, -0.5, 0.25, steel), (0.03, 1.67, 0.64, 0.05, -0.15, iron), (0.33, 1.79, 0.55, 0.55, -0.3, steel)):
        cap = [ball(0.105, sk, sub=2).warp(lambda v: np.stack([v[:, 0], np.maximum(v[:, 1], -0.02), v[:, 2]], axis=1)), torus(0.104, 0.014, brass if sk is steel else rust, seg=14, sides=4).at(0, -0.016, 0),
               box(0.022, 0.1, 0.012, brass if sk is steel else rust, bevel=0.003).at(0, -0.02, 0.108), cone(0.016, 0.06, sk, seg=5).at(0, 0.125, 0), cyl(0.085, 0.085, 0.008, dark, seg=12).at(0, -0.03, 0)]
        ps += [c.rot('z', tip).rot('y', turn).at(x, y, z) for c in cap]
        ps.append(tube([(x * 0.98, y + 0.09, z - 0.02), (x, y + 0.17, z - 0.03)], 0.01, rope, sides=4, steps=1))
    r = 0.062
    for g in [ball(r, bone, sub=2).scale(0.92, 1, 1.02), box(r * 1.1, r * 0.6, r * 0.9, bone, bevel=r * 0.15).at(0, -r * 0.85, r * 0.12)] + [ball(r * 0.3, dark, sub=1).scale(1, 1, 0.6).at(s * r * 0.4, -r * 0.1, r * 0.86) for s in (-1, 1)]:
        ps.append(g.at(-0.14, 1.69, 0.63))
    return P('body', ps, ao=(0.6, 0.7), edge=0.35)


# ---- the head ------------------------------------------------------------------------------------------------------

def make_head():
    """Small for what carries it, broad and low: no brow but a shelf of rock, and two sparks under it."""
    ps = [tube([(0, -0.02, -0.3), (0, 0.0, -0.08), (0, 0.06, 0.08)], [0.3, 0.27, 0.22], skin, sides=12, steps=2)]
    sk = ball(0.27, skin, sub=3).scale(1.06, 0.86, 1.12).at(0, 0.13, 0.17)
    sk.tint(0x3f4643, 0.7, lambda v: (v[:, 1] - 0.22) / 0.12)
    sk.tint(0x8f8a72, 0.5, lambda v: (0.08 - v[:, 1]) / 0.12)
    ps.append(sk)
    # The upper jaw, and the gum and teeth along the edge of it.
    up = box(0.4, 0.15, 0.3, skin, bevel=0.055, seg=2)
    up.warp(lambda v: np.stack([v[:, 0] * (1 - 0.22 * np.clip((v[:, 2] - 0.02) / 0.14, 0, 1)), v[:, 1], v[:, 2]], axis=1))
    ps.append(up.at(0, 0.055, 0.35))
    ps.append(box(0.31, 0.035, 0.24, gum, bevel=0.01).at(0, -0.022, 0.355))
    for i, x in enumerate((-0.115, -0.07, -0.02, 0.035, 0.08, 0.12)):
        h = (0.05, 0.035, 0.045, 0.03, 0.05, 0.035)[i]
        ps.append(cone(0.019, h + 0.02, tooth if i % 2 else tooth_d, seg=4).rot('x', math.pi).at(x, -0.04 - h * 0.4, 0.468 - abs(x) * 0.25))
    # The brow: one shelf of stone, cracked across, drawn down in the middle.
    ps.append(tube([(-0.28, 0.17, 0.27), (-0.15, 0.245, 0.43), (0, 0.19, 0.475), (0.15, 0.245, 0.43), (0.28, 0.17, 0.27)], [0.045, 0.066, 0.058, 0.066, 0.045], skin_d, sides=7, steps=3))
    hull = Hull(ps)
    for i, (x, z, r) in enumerate(((0.13, 0.36, 0.1), (-0.13, 0.35, 0.1), (0.0, 0.3, 0.085), (0.0, 0.16, 0.13), (0.2, 0.22, 0.095), (-0.2, 0.2, 0.1), (0.13, 0.06, 0.11), (-0.12, 0.05, 0.11), (0.02, -0.06, 0.13), (0.24, 0.08, 0.08), (-0.24, 0.07, 0.085), (0.18, -0.08, 0.11), (-0.17, -0.09, 0.11), (0.25, 0.32, 0.05), (-0.25, 0.31, 0.05))):
        ps.append(lay(hull, (x * 1.2, 1.5, z), (x, 0.1, z), r, 0.025 + r * 0.3, 900 + i, (crust, crust_d, crust_l)[i % 3], tilt=-0.1))
    ps += warts(hull, [((s * x, y, z), (0, 0.1, 0.2)) for s, x, y, z in ((1, 0.5, 0.1, 0.7), (1, 0.6, 0.0, 0.5), (-1, 0.55, 0.14, 0.6), (-1, 0.5, 0.02, 0.6), (1, 0.6, 0.2, 0.5), (1, 0.12, 0.2, 1.2), (-1, 0.1, 0.16, 1.2))], 6)
    for x, y, z, h, rr, out in ((0.0, 0.41, 0.17, 0.15, 0.045, (0.05, 1, -0.25)), (0.13, 0.385, 0.08, 0.11, 0.036, (0.5, 1, -0.3)), (-0.14, 0.38, 0.1, 0.12, 0.038, (-0.5, 1, -0.3)), (0.02, 0.37, -0.06, 0.13, 0.042, (0, 1, -0.7))):
        ps.append(shard(x, y, z, h, rr, out))
    # The nose: broad and flat, its nostrils torn open.
    ps.append(tube([(0, 0.17, 0.455), (0, 0.12, 0.515), (0, 0.075, 0.515)], [0.05, 0.072, 0.056], skin, sides=8, steps=2).soft(60))
    for s in (-1, 1):
        ps.append(ball(0.04, skin, sub=1).soft(70).at(s * 0.055, 0.082, 0.5))
        ps.append(ball(0.021, dark, sub=1).scale(0.8, 1.1, 0.7).at(s * 0.045, 0.07, 0.548))
        # Small eyes, and deep.
        ps.append(ball(0.06, Skin(0x191b18, edge=0), sub=1).soft(70).scale(1.1, 0.7, 0.6).at(s * 0.128, 0.165, 0.405))
        ps.append(ball(0.026, eye, sub=2).scale(1.25, 0.62, 0.7).rot('z', s * 0.28).at(s * 0.128, 0.163, 0.437))
        ps.append(box(0.008, 0.02, 0.01, Skin(0x2a0c04, edge=0, ao=0)).at(s * 0.128, 0.163, 0.455))
        # Cheeks, and folds of hide from them to the throat.
        ps.append(ball(0.085, skin, sub=2).scale(1, 0.85, 1.0).at(s * 0.19, 0.07, 0.33))
        ps.append(tube([(s * 0.09, 0.11, 0.49), (s * 0.15, 0.03, 0.47), (s * 0.19, -0.05, 0.39)], [0.01, 0.017, 0.01], skin_d, sides=5, steps=2))
        # The ears: little, thick, and chewed.
        out = [(0.0, -0.06, 0.04), (0.1, -0.07, 0.028), (0.19, -0.03, 0.014), (0.22, 0.035, 0.008), (0.15, 0.03, 0.012), (0.13, 0.085, 0.012), (0.07, 0.06, 0.022), (0.0, 0.055, 0.035)]
        e = blade(out, skin).rot('y', X90).rot('z', 0.25).rot('y', -0.75)
        if s < 0:
            e.scale(-1, 1, 1)
        ps.append(e.at(s * 0.255, 0.14, 0.12))
    # A cut through the brow and down the cheek that has healed badly.
    ps.append(tube([(-0.2, 0.27, 0.38), (-0.17, 0.16, 0.43), (-0.2, 0.07, 0.42), (-0.17, -0.0, 0.43)], [0.007, 0.014, 0.015, 0.007], scar, sides=5, steps=3))
    for p in ps:
        if p is not None:
            p.scale(HEAD)
    return P('head', ps, ao=(0.35, 0.65), edge=0.35)


def make_jaw():
    """About the hinge of it, back under the ears: as broad as the head, and the tusks stand up out of it past the cheeks."""
    ps = []
    j = box(0.47, 0.17, 0.42, skin, bevel=0.065, seg=2)
    j.warp(lambda v: np.stack([v[:, 0] * (1 - 0.16 * np.clip((v[:, 2] - 0.02) / 0.2, 0, 1)), v[:, 1] + 0.05 * np.clip(v[:, 2] / 0.2, 0, 1), v[:, 2]], axis=1))
    j.tint(0x8f8a72, 0.7, lambda v: (0.0 - v[:, 1]) / 0.07)
    ps.append(j.at(0, -0.1, 0.22))
    # The chin, with a beard of stone on it.
    ps.append(ball(0.12, skin_d, sub=2).scale(1.35, 0.7, 0.8).at(0, -0.095, 0.4))
    for x, h in ((-0.1, 0.1), (-0.03, 0.15), (0.045, 0.12), (0.11, 0.08)):
        ps.append(shard(x, -0.15, 0.42, h, 0.03, (x * 1.5, -1, 0.3), crust_d))
    ps.append(box(0.33, 0.04, 0.3, maw, bevel=0.01).at(0, -0.02, 0.24))
    ps.append(tube([(-0.17, -0.005, 0.2), (-0.13, 0.008, 0.37), (0, 0.012, 0.42), (0.13, 0.008, 0.37), (0.17, -0.005, 0.2)], 0.026, gum, sides=6, steps=2))
    ps.append(ball(0.09, Skin(0x6e332c, rough=0.5, edge=0.1), sub=2).scale(0.9, 0.3, 1.5).at(0, 0.0, 0.25))
    for s in (-1, 1):
        # One tusk is whole. The other was broken off, and not lately.
        if s > 0:
            ps.append(tube([(0.155, -0.02, 0.355), (0.185, 0.09, 0.395), (0.18, 0.2, 0.385), (0.165, 0.27, 0.35)], [0.05, 0.043, 0.028, 0.004], tooth, sides=7, steps=3))
        else:
            ps.append(tube([(-0.155, -0.02, 0.355), (-0.18, 0.07, 0.39), (-0.185, 0.12, 0.395)], [0.05, 0.044, 0.038], tooth, sides=7, steps=2))
            ps.append(cone(0.03, 0.04, tooth_d, seg=5).at(-0.18, 0.135, 0.39))
        ps.append(torus(0.05, 0.016, gum, seg=9, sides=5).at(s * 0.157, 0.0, 0.36))
        for x, z, h in ((0.1, 0.405, 0.075), (0.05, 0.425, 0.05), (0.175, 0.27, 0.055), (0.175, 0.2, 0.045)):
            ps.append(cone(0.022, h, tooth if z > 0.3 else tooth_d, seg=5).rot('z', s * 0.12).at(s * x, 0.012 + h * 0.45, z))
    for p in ps:
        p.scale(HEAD)
    return P('jaw', ps, ao=(0.22, 0.6), edge=0.3)


# ---- limbs ---------------------------------------------------------------------------------------------------------

def girdle(ps, rows, seed, sks=(crust, crust_d, crust_l), long=1.15):
    """Plates round a limb: for each row its height, where round it is its middle, how far to either side, how many, and how great."""
    hull = Hull(ps)
    out = []
    k = 0
    for y, mid, half, n, r in rows:
        for i in range(n):
            a = mid + ((i + 0.5) / n * 2 - 1) * half + (0.12 if k % 2 else -0.08)
            out.append(lay(hull, (math.sin(a) * 2, y + 0.12, math.cos(a) * 2), (0, y, 0), r * (0.85 + (k * 7 % 5) * 0.08), 0.03 + r * 0.25, seed + k, sks[(k * 5 + n) % len(sks)], long=long))
            k += 1
    return out


def make_arm():
    """From the shoulder to the elbow, and as thick as a dwarf."""
    e = J['elbow']
    ps = [loft([(e - 0.05, 0.14, 0.15, 0, 0.0), (e + 0.1, 0.15, 0.165, 0, 0.0), (-0.36, 0.18, 0.2, 0, 0.0), (-0.14, 0.215, 0.235, 0, 0.0), (0.06, 0.2, 0.22, 0, -0.01), (0.15, 0.1, 0.12, 0, -0.01)], skin, seg=16, steps=3)]
    # The great muscles of it, lying side by side: the cap of the shoulder, before, and behind.
    ps.append(ball(0.2, skin, sub=3).scale(0.95, 1.55, 0.78).rot('x', 0.06).at(0.0, -0.37, 0.085))
    ps.append(ball(0.2, skin, sub=3).scale(0.95, 1.7, 0.75).at(0.0, -0.33, -0.1))
    ps.append(ball(0.25, skin, sub=3).scale(0.98, 1.12, 1.02).at(0.0, -0.08, 0.0))
    for p in ps:
        p.tint(0x8f8a72, 0.35, lambda v: (v[:, 2] - 0.1) / 0.15).tint(0x3f4643, 0.6, lambda v: (-0.05 - v[:, 2]) / 0.12)
    ps.append(ball(0.155, skin_d, sub=2).at(0, e, -0.02))
    ps.append(tube([(0.03, -0.16, 0.235), (-0.03, -0.3, 0.245), (0.02, -0.44, 0.235), (-0.02, -0.57, 0.17)], [0.008, 0.013, 0.012, 0.008], skin_d, sides=5, steps=3))
    ps += girdle(ps, ((-0.02, math.pi, 1.9, 7, 0.1), (-0.17, math.pi, 1.5, 5, 0.115), (-0.32, math.pi, 1.2, 4, 0.11), (-0.46, math.pi, 1.0, 4, 0.09), (e + 0.02, math.pi, 0.8, 3, 0.09)), 500)
    ps.append(shard(0, e, -0.17, 0.2, 0.05, (0, 0.2, -1)))
    return P('arm', ps, ao=(0.25, 0.6), edge=0.35)


def make_fore(side):
    """From the elbow to the knuckles, and heavier at the wrist than above: plates of rock down the outside of it, and a hand that closes round a dwarf."""
    h = J['hand']
    ps = [loft([(h + 0.1, 0.15, 0.165, 0, 0.02), (h + 0.22, 0.185, 0.2, 0, 0.02), (-0.3, 0.22, 0.235, 0, 0.02), (-0.12, 0.19, 0.2, 0, 0.01), (0.04, 0.14, 0.15, 0, 0.0)], skin, seg=14, steps=3)
          .tint(0x8f8a72, 0.4, lambda v: (-side * v[:, 0] - 0.05) / 0.12)]
    for p in (ball(0.19, skin, sub=3).scale(0.85, 1.35, 0.8).at(-side * 0.06, -0.24, 0.1), ball(0.17, skin, sub=3).scale(0.9, 1.5, 0.8).at(side * 0.05, -0.25, -0.1)):
        ps.append(p.tint(0x8f8a72, 0.4, lambda v: (-side * v[:, 0] - 0.05) / 0.12))
    ps.append(tube([(-side * 0.1, -0.1, 0.23), (-side * 0.06, -0.26, 0.26), (-side * 0.1, -0.42, 0.235), (-side * 0.04, -0.58, 0.2)], [0.008, 0.014, 0.013, 0.008], skin_d, sides=5, steps=3))
    b = side * X90 * 1.15
    ps += girdle(ps, ((-0.1, b, 1.25, 5, 0.095), (-0.24, b, 1.25, 5, 0.11), (-0.38, b, 1.15, 5, 0.1), (-0.51 if side > 0 else -0.4, b, 1.0, 4, 0.085), (-0.62, b, 0.8, 3, 0.07)), 600)
    ps.append(shard(side * 0.25, -0.2, -0.07, 0.22, 0.05, (side, 0.5, -0.3)))
    ps.append(shard(side * 0.24, -0.38, -0.04, 0.15, 0.04, (side, 0.6, -0.2)))
    # The palm, and three fingers and a thumb, closed on what it holds.
    ps.append(ball(0.17, skin, sub=2).scale(0.85, 0.82, 1.12).at(0, h + 0.02, 0.05).tint(0x3f4643, 0.5, lambda v: (v[:, 1] - h - 0.06) / 0.1))
    for i, z in enumerate((-0.08, 0.03, 0.14)):
        ps.append(tube([(side * 0.09, h - 0.02, z + 0.02), (side * 0.105, h - 0.14, z + 0.03), (side * 0.01, h - 0.205, z + 0.03), (-side * 0.085, h - 0.15, z + 0.03)], [0.062, 0.06, 0.055, 0.045], skin, sides=8, steps=2).soft(60))
        ps.append(ball(0.05, crust_d, sub=1).scale(0.8, 0.9, 1).at(side * 0.15, h - 0.1, z + 0.03))
        ps.append(cone(0.036, 0.075, nail, seg=5).rot('z', side * -0.35).at(-side * 0.098, h - 0.1, z + 0.03))
    ps.append(tube([(-side * 0.06, h + 0.03, 0.12), (-side * 0.14, h - 0.04, 0.2), (-side * 0.1, h - 0.12, 0.24)], [0.062, 0.056, 0.042], skin, sides=8, steps=2).soft(60))
    ps.append(cone(0.034, 0.07, nail, seg=5).rot('x', 2.5).at(-side * 0.08, h - 0.155, 0.26))
    if side < 0:
        # Somebody had it on a chain once: the iron is still on its wrist, and what is left of the links.
        ps.append(cyl(0.205, 0.2, 0.11, rust, seg=14, bevel=0.01).at(0, -0.5, 0.02))
        for a in range(5):
            ps.append(ball(0.02, iron, sub=1).soft(70).at(0.2 * math.sin(a * TAU / 5), -0.5, 0.02 + 0.2 * math.cos(a * TAU / 5)))
        for i in range(4):
            ps.append(torus(0.045, 0.014, iron if i % 2 else rust, seg=9, sides=5).scale(0.75, 1, 1).rot('x', X90).rot('y', X90 if i % 2 else 0.2).at(0.02, -0.58 - i * 0.075, 0.24 - i * 0.004))
    return P('foreL' if side < 0 else 'foreR', ps, ao=(0.25, 0.55), edge=0.35)


def make_thigh():
    k = J['knee']
    ps = [loft([(k - 0.06, 0.19, 0.2, 0, 0.05), (k + 0.1, 0.22, 0.235, 0, 0.045), (-0.2, 0.28, 0.3, 0, 0.02), (0.0, 0.27, 0.29, 0, 0.0), (0.12, 0.16, 0.18, 0, -0.02)], skin, seg=14, steps=3).tint(0x3f4643, 0.6, lambda v: (-0.05 - v[:, 2]) / 0.15)]
    ps.append(ball(0.21, skin, sub=3).scale(0.95, 1.5, 0.75).at(0, -0.2, 0.13))
    ps += girdle(ps, ((-0.04, 0, 2.4, 9, 0.1), (-0.18, 0, 2.2, 8, 0.11), (-0.32, 0, 1.8, 7, 0.1), (k + 0.03, 0, 1.0, 4, 0.1)), 700, long=1.0)
    return P('thigh', ps, ao=(0.25, 0.55), edge=0.35)


def make_shin():
    """Under the knee: a stump, with folds of hide down it, on a foot as broad as it is long."""
    g = J['knee'] + J['hipY']  # how far it is from the knee to the ground
    ps = [loft([(-g + 0.1, 0.225, 0.25, 0, 0.03), (-g + 0.2, 0.2, 0.215, 0, 0.0), (-g + 0.36, 0.215, 0.225, 0, 0.0), (-0.08, 0.215, 0.215, 0, 0.03), (0.06, 0.16, 0.17, 0, 0.04)], skin, seg=14, steps=3).tint(0x3f4643, 0.6, lambda v: (-0.05 - v[:, 2]) / 0.15)]
    for i in range(3):
        ps.append(torus(0.205 + i * 0.006, 0.022, skin_d, seg=16, sides=5).scale(1, 0.9, 1.06).rot('x', 0.12 - i * 0.05).at(0, -g + 0.17 + i * 0.07, 0.0))
    foot = loft([(-g, 0.235, 0.33, 0, 0.1, 2.6), (-g + 0.06, 0.25, 0.345, 0, 0.1, 2.6), (-g + 0.13, 0.225, 0.29, 0, 0.07, 2.4), (-g + 0.2, 0.17, 0.2, 0, 0.02, 2.2)], skin_d, seg=16, steps=2)
    ps.append(foot)
    for x in (-0.15, 0, 0.15):
        ps.append(ball(0.088, skin, sub=2).scale(0.95, 0.8, 1.1).at(x, -g + 0.065, 0.39 - abs(x) * 0.35))
        ps.append(box(0.1, 0.075, 0.06, nail, bevel=0.02).rot('x', -0.35).at(x, -g + 0.065, 0.475 - abs(x) * 0.35))
    ps += girdle(ps, ((-0.12, 0, 1.3, 5, 0.085), (-0.23, 0, 1.0, 4, 0.07)), 800, long=1.0)
    for p in ps[:5]:
        p.tint(0x4a3c2a, 0.55, lambda v: (-g + 0.2 - v[:, 1]) / 0.2)
    return P('shin', ps, ao=(0.25, 0.55), edge=0.35, ground=-g)


def make_club():
    """Half a tree, torn up and not cut: its bark still on, a boulder bound into the roots of it with bands of iron, and spikes driven through those. About the hand; its head away along z."""
    ps = []
    ps.append(tube([(0, 0, -0.42), (0.005, 0.0, -0.1), (0, 0.005, 0.25), (-0.01, 0.01, 0.65), (0, 0.0, 1.05)], [0.062, 0.058, 0.066, 0.085, 0.13], wood, sides=9, steps=3))
    ps.append(ball(0.085, wood_d, sub=1).scale(1, 1, 0.8).at(0, 0, -0.43))
    for i in range(6):
        ps.append(torus(0.066, 0.012, hide if i % 2 else rope, seg=10, sides=4).rot('x', X90).at(0, 0, -0.16 + i * 0.055))
    # A branch broken off short, and a knot.
    ps.append(tube([(0.05, 0.03, 0.56), (0.13, 0.1, 0.64)], [0.035, 0.022], wood_d, sides=6, steps=1))
    ps.append(ball(0.05, wood_d, sub=1).soft(60).at(-0.06, -0.02, 0.4))
    # The boulder in the fork of its roots.
    b = rock(0.68, 0.64, 0.66, crust, seed=33, sub=2, rough=0.13).at(0, 0, 1.3)
    ps.append(b.tint(0x676a6a, 0.6, lambda v: (v[:, 1] - 0.12) / 0.15))
    for a in (0.5, 2.4, 3.9, 5.5):
        ca, sa = math.cos(a), math.sin(a)
        ps.append(tube([(ca * 0.08, sa * 0.08, 0.92), (ca * 0.27, sa * 0.26, 1.06), (ca * 0.335, sa * 0.315, 1.26), (ca * 0.25, sa * 0.24, 1.47)], [0.06, 0.052, 0.04, 0.016], wood, sides=6, steps=3))
    hull = Hull(ps)
    bands = [hoop(hull, z, 0.035, 0.014, iron) for z in (1.16, 1.4)]
    ps += [p for p, _ in bands]
    for i in range(10):
        a = i * TAU / 10 + 0.15
        ring = bands[i % 2][1]
        sp = cone(0.045, 0.2, iron if i % 3 else rust, seg=5).at(0, ring[int(a / TAU * 16 + 0.5) % 16] + 0.07, 0).rot('z', a - X90)
        ps.append(sp.at(0, 0, 1.4 if i % 2 else 1.16))
    for x, y in ((0.0, 0.05), (0.16, -0.1), (-0.15, -0.06)):
        ps.append(cone(0.045, 0.17, iron, seg=5).rot('x', X90).at(x, y, 1.62 - abs(x) * 0.3))
    # What it was last used on.
    ps.append(ball(0.1, Skin(0x3d1411, rough=0.7, edge=0.1), sub=1).scale(1.2, 0.5, 1).at(0.12, 0.25, 1.33))
    return P('club', ps, ao=(0.3, 0.55), edge=0.4)


MAKERS = [make_body, make_head, make_jaw, make_arm, lambda: make_fore(1), lambda: make_fore(-1), make_thigh, make_shin, make_club]


def build():
    dskit.clear(GROUP)
    return {ob.name: len(ob.data.polygons) for ob in (m() for m in MAKERS)}


def _turn(p, a):
    """Turned about x by `a`, as the game turns what hangs from a joint."""
    c, s = math.cos(a), math.sin(a)
    return (p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c)


def figure(n, x, z=0.0, shade=0xffffff, lean=0.1, jaw=0.28, arms=((-0.1, -0.35), (-0.3, -0.75)), legs=((0.0, 0.0), (0.0, 0.0)), group='preview'):
    """One troll as the game puts it together: `arms` and `legs` are what its joints are turned by, left and right - the upper half, and the lower on top of that."""
    d = dwarf.rgb(shade)

    def on(p):
        q = _turn((p[0], p[1] - J['hipY'], p[2]), lean)
        return (x + q[0], q[1] + J['hipY'], z + q[2])

    dskit.stand(n + 'body', 'troll.body', on((0, 0, 0)), d, turn=(lean, 0, 0), group=group)
    neck = on((0, J['neckY'], J['neckZ']))
    dskit.stand(n + 'head', 'troll.head', neck, d, turn=(0.08, 0, 0), group=group)
    q = _turn((0, J['jawY'], J['jawZ']), 0.08)
    dskit.stand(n + 'jaw', 'troll.jaw', (neck[0], neck[1] + q[1], neck[2] + q[2]), d, turn=(0.08 + jaw, 0, 0), group=group)
    for k, side in enumerate((-1, 1)):
        a, b = arms[k]
        sh = on((side * J['shoulderX'], J['shoulderY'], J['shoulderZ']))
        dskit.stand(n + 'arm%d' % side, 'troll.arm', sh, d, turn=(lean + a, 0, 0), group=group)
        e = _turn((0, J['elbow'], 0), lean + a)
        el = (sh[0], sh[1] + e[1], sh[2] + e[2])
        dskit.stand(n + 'fore%d' % side, 'troll.foreR' if side > 0 else 'troll.foreL', el, d, turn=(lean + a + b, 0, 0), group=group)
        if side > 0:
            h = _turn((0, J['hand'] - 0.1, 0.03), lean + a + b)
            dskit.stand(n + 'club', 'troll.club', (el[0], el[1] + h[1], el[2] + h[2]), turn=(lean + a + b + 1.05, 0, 0), group=group)
        u, v = legs[k]
        hp = (x + side * J['hipX'], J['hipY'], z)
        dskit.stand(n + 'thigh%d' % side, 'troll.thigh', hp, d, turn=(u, 0, 0), group=group)
        kn = _turn((0, J['knee'], 0), u)
        dskit.stand(n + 'shin%d' % side, 'troll.shin', (hp[0], hp[1] + kn[1], hp[2] + kn[2]), d, turn=(u + v, 0, 0), group=group)


def lineup(group='preview'):
    """The troll, with a goblin and a dwarf's height of post beside it to measure it by."""
    figure('t.', 0.0, group=group)
    dskit.show(GROUP, False)


def export():
    root = os.path.dirname(os.path.dirname(HERE))
    return dskit.export(os.path.join(root, 'src', 'art', 'models', 'troll.bin'), group=GROUP, strip='troll.')
