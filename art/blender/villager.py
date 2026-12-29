# The folk of the valley, come up to trade - and those of them who come by night to rob: the same pieces, about
# the same joints, as `src/art/villager.ts` names them. Twice the height of a dwarf as they are modelled, lean
# where a dwarf is broad. Writes src/art/models/villager.bin.
#
# Tunic and sleeves take the villager's colour, hair and what grows on the face the colour of the hair, the
# legs the colour of the breeches: all modelled in white and greys.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import dwarf  # noqa: E402

from dskit import Skin, ball, box, cone, cyl, loft, part, torus, tube  # noqa: E402
from dwarf import ang, band, blade, lock, stud, tri  # noqa: E402

GROUP = 'villager'
SX, SY, HX, HY, NK = 0.37, 2.0, 0.14, 1.22, 2.12
TAU = math.tau

cloth = Skin(0xf2f2f2, rough=0.9)
cloth_mid = Skin(0xd2d2d2, rough=0.9)
cloth_dark = Skin(0xb2b2b2, rough=0.9)
leather = Skin(0x4a3423, rough=0.7)
leather_dark = Skin(0x2e2118, rough=0.75)
leather_pale = Skin(0x7a5636, rough=0.7)
skin = Skin(0xd3a17e, rough=0.75, edge=0.5)
skin_dark = Skin(0xc18c6b, rough=0.75, edge=0.5)
hair = Skin(0xf0f0f0, rough=0.9)
hair_dark = Skin(0xb4b4b4, rough=0.9)
brass = Skin(0xd8a640, metal=0.9, rough=0.35)
linen = Skin(0xd9cfb0, rough=0.9)
linen_dark = Skin(0xb5a885, rough=0.9)
red = Skin(0xb8452c, rough=0.85)
Z = 0.68


def P(name, pieces, **kw):
    return part('villager.' + name, pieces, group=GROUP, **kw)


def keep(p, test):
    """Only the faces of a piece whose every point passes."""
    p.f = [q for q in p.f if all(test(p.v[i]) for i in q)]
    return p


def torso_rings():
    return [(1.3, 0.262, 0.172, 0, 0, 2.6), (1.45, 0.262, 0.165, 0, 0.004, 2.6), (1.7, 0.29, 0.17, 0, 0.006, 2.6), (1.9, 0.318, 0.162, 0, 0, 2.5), (2.0, 0.26, 0.14, 0, 0, 2.3), (2.07, 0.15, 0.115, 0, 0, 2.0), (2.13, 0.112, 0.105, 0, 0, 2.0)]


def front(y, x=0.0):
    """How far forward the tunic stands at a height, x from the middle."""
    r = torso_rings()
    for a, b in zip(r, r[1:]):
        if a[0] <= y <= b[0]:
            t = (y - a[0]) / (b[0] - a[0])
            rx, rz, cz = a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[4] + (b[4] - a[4]) * t
            return cz + rz * max(0.05, 1 - (abs(x) / rx) ** 2.6) ** (1 / 2.6)
    return r[0][2]


def make_body():
    ps = []
    ps.append(loft(torso_rings(), cloth, seg=18, steps=2).grad(0.9, 1.0))
    # The skirt of the tunic hangs to the knee, in folds.
    skirt = loft([(0.84, 0.375, 0.375 * Z), (1.04, 0.35, 0.35 * Z), (1.26, 0.3, 0.3 * Z), (1.36, 0.262, 0.262 * Z)], cloth, seg=36, steps=2)

    def fold(v):
        t = np.clip((1.3 - v[:, 1]) / 0.42, 0, 1)
        k = 1 + 0.05 * (tri(ang(v) * 9) - 0.5) * t
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    skirt.tint(0x8c8c8c, 0.9, lambda v: (v[:, 1] < 0.93) * 1.0)
    ps.append(skirt.warp(fold).grad(0.78, 1.0))
    ps.append(loft([(0.83, 0.35, 0.35 * Z), (0.836, 0.37, 0.37 * Z)], Skin(0x555555, rough=0.95, ao=0, edge=0), seg=18, steps=1))
    # A yoke over the shoulders, stitched along its edge.
    yoke = loft([(1.9, 0.405, 0.225), (1.96, 0.39, 0.215), (2.04, 0.25, 0.16), (2.09, 0.16, 0.125)], cloth_mid, seg=28, steps=2, caps='none')
    yoke.tint(0x858585, 0.9, lambda v: (v[:, 1] < 1.925) * 1.0)
    ps.append(yoke.grad(0.88, 1.0))
    ps.append(torus(0.125, 0.026, cloth_dark, seg=16, sides=6).scale(1, 0.8, 0.9).at(0, 2.11, 0))
    # The slit at the throat, and its lace.
    ps.append(box(0.04, 0.22, 0.02, Skin(0x8a8a8a, rough=0.9), bevel=0.005).at(0, 1.8, front(1.8) + 0.004))
    for i in range(3):
        y = 1.73 + i * 0.065
        ps.append(tube([(-0.05, y - 0.02, front(y, 0.05) + 0.008), (0, y, front(y) + 0.02), (0.05, y + 0.02, front(y, 0.05) + 0.008)], 0.007, cloth_dark, sides=4, steps=2))
        ps.append(tube([(-0.05, y + 0.02, front(y, 0.05) + 0.008), (0, y, front(y) + 0.02), (0.05, y - 0.02, front(y, 0.05) + 0.008)], 0.007, cloth_dark, sides=4, steps=2))
    return P('body', ps, ao=(0.4, 0.7), edge=0.25)


def make_trim():
    ps = []
    ps.append(band(1.275, 1.365, 0.276, 0.186, leather, n=2.6, seg=22).grad(0.9, 1.05))
    ps.append(torus(0.075, 0.015, brass, seg=4, sides=5).rot('y', math.pi / 4).rot('x', math.pi / 2).at(0, 1.32, 0.198))
    ps.append(box(0.085, 0.016, 0.014, brass, bevel=0.004).at(0.012, 1.32, 0.204))
    ps.append(tube([(0.07, 1.31, 0.196), (0.11, 1.27, 0.2), (0.115, 1.19, 0.2)], [0.038, 0.036, 0.02], leather, sides=6, steps=2, squash=0.22))
    # A purse at one hip, and a knife in its sheath at the other.
    ps.append(box(0.15, 0.17, 0.1, leather_pale, bevel=0.035, seg=2).at(-0.24, 1.2, 0.15).grad(0.85, 1.0))
    ps.append(box(0.16, 0.075, 0.108, leather, bevel=0.025, seg=2).at(-0.24, 1.262, 0.152))
    ps.append(stud(-0.24, 1.235, 0.208, 0.012))
    sheath = loft([(-0.11, 0.008, 0.006), (-0.06, 0.022, 0.014), (0.1, 0.03, 0.02)], leather_dark, seg=8, steps=2)
    ps.append(sheath.rot('z', 0.14).at(0.23, 1.2, 0.172))
    ps.append(cyl(0.017, 0.02, 0.09, Skin(0x8a6844, rough=0.8), seg=7, bevel=0.005).rot('z', 0.14).at(0.21, 1.345, 0.174))
    ps.append(box(0.06, 0.012, 0.034, brass, bevel=0.004).rot('z', 0.14).at(0.217, 1.3, 0.174))
    # The neckcloth: the one bright thing about it.
    ps.append(torus(0.135, 0.036, red, seg=14, sides=6).scale(1, 0.9, 0.92).at(0, 2.1, 0.008))
    ps.append(ball(0.04, red, sub=1).soft(70).at(0, 2.075, 0.142))
    for s in (-1, 1):
        ps.append(lock([(s * 0.01, 2.07, 0.145), (s * 0.04, 2.0, 0.165), (s * 0.055, 1.93, 0.172)], 0.04, red, squash=0.4, tip=0.5))
    return P('trim', ps, ao=(0.25, 0.5), edge=0.35)


def make_apron():
    ps = []
    # An apron of linen: a bib, and a panel down to the knee, on a tape round the neck and one round the waist.
    bib = box(0.3, 0.4, 0.016, linen, bevel=0.006).at(0, 1.6, 0.0)
    bib.v[:, 2] += np.array([front(y, x) for x, y in zip(bib.v[:, 0], bib.v[:, 1])]) + 0.03
    ps.append(bib)
    panel = loft([(0.84, 0.19, 0.012, 0, 0.268, 6), (1.0, 0.19, 0.012, 0, 0.25, 6), (1.2, 0.185, 0.012, 0, 0.215, 6), (1.36, 0.17, 0.012, 0, 0.19, 6)], linen, seg=12, steps=2)
    ps.append(panel.grad(0.88, 1.0))
    ps.append(band(1.37, 1.41, 0.282, 0.192, linen_dark, n=2.6, seg=20, lip=0.006))
    for s in (-1, 1):
        ps.append(tube([(s * 0.14, 1.79, front(1.79, 0.14) + 0.012), (s * 0.12, 1.95, front(1.95, 0.12) + 0.014), (s * 0.1, 2.07, 0.11), (s * 0.08, 2.11, 0.0)], 0.016, linen_dark, sides=5, steps=2, squash=0.4))
    ps.append(box(0.16, 0.13, 0.016, linen_dark, bevel=0.005).rot('x', -0.147).at(0.07, 1.1, 0.246))
    # The bow of its tape, behind.
    for s in (-1, 1):
        ps.append(torus(0.04, 0.01, linen_dark, seg=8, sides=4).rot('x', math.pi / 2).scale(1.2, 0.7, 1).at(s * 0.045, 1.39, -0.2))
        ps.append(tube([(0, 1.39, -0.2), (s * 0.03, 1.3, -0.21), (s * 0.04, 1.22, -0.2)], 0.012, linen_dark, sides=4, steps=2, squash=0.4, up=(0, 0, -1)))
    return P('over0', ps, ao=(0.25, 0.5), edge=0.3)


def make_jerkin():
    ps = []
    hide = Skin(0x6b4a30, rough=0.85)
    fleece = Skin(0xd8ccb0, rough=1.0, flat=True, vary=0.1)
    r = [(1.4, 0.282, 0.19, 0, 0.002, 2.6), (1.5, 0.285, 0.186, 0, 0.004, 2.6), (1.7, 0.308, 0.188, 0, 0.006, 2.6), (1.88, 0.33, 0.18, 0, 0, 2.5)]
    j = loft(r, hide, seg=20, steps=2).grad(0.85, 1.0)
    ps.append(j.tint(0x553a26, 0.5, lambda v: tri(ang(v) * 7) * 0.7))
    rng = np.random.default_rng(3)
    for y, rx, rz in ((1.4, 0.288, 0.196), (1.885, 0.33, 0.182)):
        roll = torus(0.3, 0.03, fleece, seg=26, sides=5).scale(rx / 0.3, 1, rz / 0.3)
        roll.v += (rng.random(roll.v.shape) - 0.5) * 0.022
        ps.append(roll.at(0, y, 0.003))
    ps.append(box(0.03, 0.46, 0.012, leather_dark).at(0, 1.64, front(1.64) + 0.022))
    for y in (1.5, 1.6, 1.7, 1.8):
        ps.append(tube([(-0.05, y, front(y, 0.05) + 0.022), (0, y, front(y) + 0.034), (0.05, y, front(y, 0.05) + 0.022)], 0.008, Skin(0xd9c9a0), sides=4, steps=2))
    # Fleece where the arms come through.
    for s in (-1, 1):
        t = torus(0.11, 0.03, fleece, seg=12, sides=5).rot('z', math.pi / 2)
        t.v += (rng.random(t.v.shape) - 0.5) * 0.02
        ps.append(t.scale(1, 1.0, 1.0).at(s * 0.325, 1.85, 0))
    return P('over1', ps, ao=(0.25, 0.5), edge=0.3)


def make_satchel():
    ps = []
    # A satchel on a strap across the chest, the bag of it behind one hip.
    for side in (1, -1):
        path = []
        for i in range(8):
            t = i / 7
            y = 1.3 + t * 0.74
            x = 0.26 - t * 0.5
            path.append((x, y, (front(min(y, 2.04), x) + 0.014) * side))
        ps.append(tube(path, 0.034, leather, sides=6, steps=2, squash=0.2, up=(0, 0, side)))
    ps.append(torus(0.04, 0.009, brass, seg=4, sides=4).rot('y', math.pi / 4).rot('x', math.pi / 2).rot('z', 0.6).at(0.02, 1.66, front(1.66) + 0.024))
    ps.append(box(0.29, 0.26, 0.13, leather_pale, bevel=0.04, seg=2).at(0.25, 1.2, -0.23).grad(0.85, 1.0))
    ps.append(box(0.3, 0.14, 0.142, leather, bevel=0.03, seg=2).at(0.25, 1.275, -0.232))
    ps.append(box(0.04, 0.09, 0.02, leather_dark, bevel=0.005).at(0.25, 1.2, -0.303))
    ps.append(box(0.05, 0.04, 0.02, brass, bevel=0.005).at(0.25, 1.19, -0.31))
    return P('over2', ps, ao=(0.25, 0.5), edge=0.3)


# ---- the head, about the neck: every measure below is from the neck -------------------------------------------------


def make_head():
    ps = []
    ps.append(cyl(0.085, 0.1, 0.19, skin, seg=10).at(0, 0.03, 0))
    skull = loft([(0.06, 0.1, 0.1, 0, 0.03), (0.12, 0.165, 0.17, 0, 0.022), (0.2, 0.196, 0.205, 0, 0.004), (0.3, 0.202, 0.21, 0, 0), (0.4, 0.185, 0.195, 0, -0.004), (0.47, 0.13, 0.14, 0, -0.008), (0.498, 0.05, 0.055, 0, -0.01)], skin, seg=16, steps=3)
    ps.append(skull)
    # A jaw and a chin, so that the face is not a ball.
    ps.append(box(0.2, 0.1, 0.16, skin, bevel=0.04, seg=2).at(0, 0.105, 0.085))
    ps.append(ball(0.045, skin, sub=2).scale(1.2, 0.7, 0.5).at(0, 0.085, 0.15))
    # The nose, and its wings.
    ps.append(tube([(0, 0.32, 0.196), (0, 0.27, 0.215), (0, 0.228, 0.232)], [0.022, 0.028, 0.036], skin_dark, sides=6, steps=2))
    ps.append(ball(0.036, skin_dark, sub=1).soft(70).scale(1.15, 0.85, 1).at(0, 0.222, 0.222))
    for s in (-1, 1):
        ps.append(ball(0.055, skin, sub=2).scale(1, 0.85, 0.45).at(s * 0.1, 0.215, 0.158).tint(0xc98a6c, 0.45))
        ps.append(tube([(s * 0.02, 0.338, 0.196), (s * 0.08, 0.346, 0.19), (s * 0.15, 0.325, 0.14)], [0.018, 0.022, 0.014], skin, sides=5, steps=2))
        ps.append(ball(0.052, skin_dark, sub=2).scale(0.42, 1.0, 0.72).rot('y', s * 0.3).at(s * 0.2, 0.26, -0.01))
        ps.append(ball(0.028, Skin(0x9a6650, edge=0), sub=1).scale(0.4, 1, 0.7).rot('y', s * 0.3).at(s * 0.212, 0.258, -0.002))
        ps.append(ball(0.032, Skin(0x1c1613, rough=0.3, edge=0, ao=0), sub=2).scale(1, 0.75, 0.5).at(s * 0.078, 0.3, 0.184))
        ps.append(ball(0.008, Skin(0xfff4d8, glow=0.6, edge=0, ao=0), sub=1).at(s * 0.078 + 0.009, 0.308, 0.2))
        ps.append(tube([(s * 0.04, 0.31, 0.19), (s * 0.078, 0.324, 0.194), (s * 0.118, 0.306, 0.174)], 0.01, skin, sides=5, steps=2))
    # The mouth.
    ps.append(tube([(-0.05, 0.158, 0.182), (0, 0.15, 0.196), (0.05, 0.158, 0.182)], 0.011, Skin(0x8a5446, edge=0), sides=5, steps=2))
    return P('head', ps, ao=(0.2, 0.65), edge=0.3)


def cap():
    """The cap of hair: it sits back on the head, so that the brow shows."""
    g = loft([(0.0, 0.214, 0.222), (0.1, 0.222, 0.23), (0.2, 0.19, 0.198), (0.258, 0.1, 0.105), (0.272, 0.02, 0.02)], hair, seg=16, steps=3, caps='none')
    # Combed: darker lines run back over it.
    g.tint(0xb4b4b4, 0.8, lambda v: tri(np.arctan2(v[:, 0], v[:, 1] + 0.2) * 14) * 0.9)
    return g.rot('x', -0.36).at(0, 0.292, -0.012)


def nape():
    return [lock([(x, 0.3, -0.19), (x * 1.05, 0.2, -0.215), (x * 0.95, 0.1, -0.19)], 0.075, hair if i % 2 else hair_dark, squash=0.6, tip=0.5, up=(0, 0, -1)) for i, x in enumerate((-0.13, -0.045, 0.045, 0.13))]


def make_hairs():
    out = []
    out.append(P('hair0', [cap()] + nape(), ao=(0.2, 0.5), edge=0.3))
    # Tied back: a tail of it down between the shoulders, with a cord round it.
    tail = tube([(0, 0.3, -0.2), (0, 0.16, -0.26), (0, 0, -0.245), (0, -0.14, -0.215)], lambda t: 0.064 - t * 0.036, hair, sides=7, steps=3)
    out.append(P('hair1', [cap(), tail, cyl(0.052, 0.052, 0.035, Skin(0x7a3a2a), seg=8, bevel=0.006).rot('x', 0.3).at(0, 0.165, -0.258)] + nape(), ao=(0.2, 0.5), edge=0.3))
    # Thin on top: what is left of it, round the back and over the ears.
    ring = loft([(0.12, 0.19, 0.2, 0, -0.01), (0.2, 0.212, 0.222, 0, -0.008), (0.3, 0.215, 0.224, 0, -0.008), (0.37, 0.19, 0.2, 0, -0.01)], hair, seg=18, steps=2, caps='none')
    keep(ring, lambda p: p[2] < 0.06 + (0.3 - p[1]) * 0.3)
    out.append(P('hair2', [ring.tint(0xb4b4b4, 0.7, lambda v: tri(ang(v) * 16) * 0.9)], ao=(0.2, 0.5), edge=0.3))
    # Put up in a bun.
    bun = ball(0.09, hair, sub=2).at(0, 0.4, -0.2).tint(0xb4b4b4, 0.7, lambda v: tri(np.arctan2(v[:, 1] - 0.4, v[:, 0]) * 6) * 0.9)
    out.append(P('hair3', [cap(), bun, torus(0.062, 0.016, hair_dark, seg=10, sides=4).rot('x', math.pi / 2).at(0, 0.4, -0.15)] + nape(), ao=(0.2, 0.5), edge=0.3))
    # A braid, down the back to the waist: two strands wound round one another, and a ribbon at its end.
    ps = [cap()] + nape()
    for k in (0, 1):
        path = []
        for i in range(17):
            t = i / 16
            a = t * TAU * 3 + k * math.pi
            w = 0.03 - t * 0.01
            path.append((math.cos(a) * w, 0.24 - t * 0.56, -0.24 + t * 0.03 + math.sin(a) * w * 0.7))
        ps.append(tube(path, lambda t: 0.046 - t * 0.016, hair if k else hair_dark, sides=6, steps=2).soft(60))
    ps.append(cyl(0.036, 0.036, 0.04, red, seg=8, bevel=0.006).at(0, -0.335, -0.21))
    ps.append(lock([(0, -0.35, -0.21), (0, -0.4, -0.205), (0, -0.45, -0.2)], 0.04, tip=0.2))
    out.append(P('hair4', ps, ao=(0.2, 0.5), edge=0.3))
    return out


def brows():
    return [lock([(s * 0.02, 0.338, 0.2), (s * 0.08, 0.354, 0.196), (s * 0.145, 0.336, 0.15)], 0.02, squash=0.8) for s in (-1, 1)]


def tache():
    return [lock([(s * 0.004, 0.19, 0.212), (s * 0.06, 0.18, 0.208), (s * 0.115, 0.15, 0.185)], 0.034, squash=0.8, sides=7) for s in (-1, 1)]


def make_faces():
    out = [P('face0', brows(), ao=None, edge=0.3), P('face1', brows() + tache(), ao=None, edge=0.3)]
    ps = brows() + tache()
    # A beard round the jaw: short locks, one beside another.
    ps.append(loft([(0.0, 0.08, 0.07, 0, 0.1), (0.07, 0.15, 0.115, 0, 0.075), (0.15, 0.185, 0.13, 0, 0.06), (0.2, 0.14, 0.08, 0, 0.09)], hair_dark, seg=12, steps=2))
    for i in range(7):
        u = i / 6 * 2 - 1
        x = u * 0.16
        z = 0.2 - abs(u) * 0.13
        ps.append(lock([(x * 0.9, 0.2, z - 0.03), (x, 0.11, z + 0.01), (x * 0.9, 0.0 + abs(u) * 0.05, z - 0.01)], 0.05, squash=0.7, tip=0.4))
    for s in (-1, 1):
        ps.append(loft([(0.12, 0.03, 0.06, s * 0.19, 0.03), (0.2, 0.04, 0.08, s * 0.197, 0.03), (0.3, 0.02, 0.04, s * 0.205, 0.03)], hair_dark, seg=8, steps=2))
    out.append(P('face2', ps, ao=(0.15, 0.5), edge=0.3))
    return out


def make_hats():
    out = []
    # A straw hat with a wide brim: worn back on the head, its brim a little out of true.
    straw = Skin(0xd9bd72, rough=0.95)
    rng = np.random.default_rng(5)
    brim = loft([(0.39, 0.5, 0.5), (0.405, 0.49, 0.49), (0.42, 0.47, 0.47)], straw, seg=28, steps=1)
    brim.warp(lambda v: v + np.stack([0 * v[:, 0], 0.02 * np.sin(ang(v) * 3 + 1) * (np.hypot(v[:, 0], v[:, 2]) / 0.5), 0 * v[:, 0]], axis=1))
    brim.tint(0xb89a52, 0.7, lambda v: tri(np.hypot(v[:, 0], v[:, 2]) * 90) * 0.8)
    crown = loft([(0.405, 0.224, 0.224), (0.5, 0.21, 0.21), (0.575, 0.135, 0.135), (0.597, 0.03, 0.03)], straw, seg=18, steps=3)
    crown.tint(0xb89a52, 0.6, lambda v: tri(v[:, 1] * 110) * 0.8)
    ribbon = band(0.42, 0.468, 0.228, 0.228, Skin(0x6a3a2a, rough=0.85), n=2, seg=18)
    tails = [tube([(-0.04, 0.44, -0.228), (-0.07 - k * 0.03, 0.4, -0.27), (-0.08 - k * 0.04, 0.34, -0.3)], 0.022, Skin(0x6a3a2a, rough=0.85), sides=5, steps=2, squash=0.3, up=(0, 0, -1)) for k in (0, 1)]
    hat = [brim, crown, ribbon] + tails
    for g in hat:
        g.at(0, -0.4, 0).rot('x', -0.14).at(0, 0.4, -0.01)
    out.append(P('hat0', hat, ao=(0.3, 0.6), edge=0.3))
    # A cap of felt, soft, with a rolled edge and a cock's feather in it.
    felt = Skin(0x5a6248, rough=0.95)
    crown = loft([(0.37, 0.224, 0.224), (0.42, 0.24, 0.24), (0.5, 0.216, 0.222, 0.02, -0.02), (0.556, 0.12, 0.13, 0.05, -0.04), (0.566, 0.03, 0.03, 0.06, -0.05)], felt, seg=16, steps=3)
    roll = torus(0.228, 0.028, Skin(0x485038, rough=0.95), seg=18, sides=6).at(0, 0.376, 0)
    quill = tube([(0.19, 0.4, -0.05), (0.23, 0.55, -0.1), (0.29, 0.7, -0.17)], 0.006, Skin(0xe8dcc0), sides=4, steps=2)
    vane = blade([(0.0, -0.02, 0.004), (0.1, -0.05, 0.004), (0.24, -0.045, 0.003), (0.33, 0.0, 0.002), (0.24, 0.04, 0.003), (0.1, 0.045, 0.004), (0.0, 0.02, 0.004)], Skin(0xb5552e, rough=0.9))
    vane.rot('x', -math.pi / 2 + 0.25).rot('z', -0.33).at(0.2, 0.43, -0.06)
    vane.tint(0x7a3018, 0.7, lambda v: tri(v[:, 1] * 80) * 0.9)
    hat = [crown, roll, quill, vane]
    for g in hat:
        g.at(0, -0.37, 0).rot('x', -0.2).at(0, 0.375, -0.012)
    out.append(P('hat1', hat, ao=(0.3, 0.6), edge=0.3))
    # A kerchief of linen over the hair, knotted at the nape.
    top = loft([(0.3, 0.226, 0.232), (0.37, 0.236, 0.242), (0.47, 0.205, 0.212), (0.535, 0.1, 0.105), (0.547, 0.02, 0.02)], linen, seg=16, steps=3, caps='none')
    top.at(0, -0.3, 0).rot('x', -0.3).at(0, 0.3, -0.012)
    fall = loft([(0.14, 0.212, 0.218), (0.22, 0.222, 0.228), (0.31, 0.228, 0.234)], linen, seg=18, steps=2, caps='none')
    keep(fall, lambda p: p[2] < 0.1)
    ps = [top, fall.grad(0.85, 1.0), ball(0.05, linen_dark, sub=1).soft(70).at(0, 0.17, -0.225)]
    for s in (-1, 1):
        ps.append(lock([(s * 0.01, 0.17, -0.225), (s * 0.045, 0.1, -0.24), (s * 0.07, 0.02, -0.235)], 0.045, linen_dark, squash=0.35, tip=0.5, up=(0, 0, -1)))
    # A line of darker thread along its edge.
    ps.append(tube([(0.226 * math.cos(a), 0.305 + 0.07 * math.sin(a) * 0.9, 0.232 * math.sin(a) - 0.02) for a in np.linspace(0.25, math.pi - 0.25, 9)], 0.011, linen_dark, sides=4, steps=2))
    out.append(P('hat2', ps, ao=(0.3, 0.6), edge=0.3))
    return out


# ---- limbs ----------------------------------------------------------------------------------------------------------


def make_arm():
    sleeve = loft([(0.08, 0.04, 0.04), (0.04, 0.1, 0.1), (-0.04, 0.112, 0.112), (-0.25, 0.094, 0.096), (-0.4, 0.1, 0.102), (-0.44, 0.09, 0.092)], cloth, seg=12, steps=3)

    def crease(v):
        t = np.clip((-0.15 - v[:, 1]) / 0.25, 0, 1)
        k = 1 + 0.06 * (tri(ang(v) * 5) - 0.5) * t
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    # The sleeve is rolled to the elbow.
    rolls = [torus(0.094, 0.022, cloth_dark, seg=12, sides=6).at(0, -0.445 - i * 0.03, 0) for i in range(2)]
    return P('arm', [sleeve.warp(crease).grad(0.84, 1.0)] + rolls, ao=(0.12, 0.5), edge=0.25)


def make_hand():
    ps = []
    # The forearm below the sleeve is bare, and bent a little forward.
    ps.append(tube([(0, -0.46, 0.0), (0, -0.66, 0.024), (0, -0.85, 0.048)], [0.074, 0.068, 0.054], skin, sides=8, steps=2).soft(60))
    ps.append(box(0.11, 0.13, 0.085, skin, bevel=0.035, seg=2).at(0, -0.9, 0.052))
    for i in range(4):
        ps.append(ball(0.03, skin, sub=1).soft(70).scale(1.5, 1.2, 0.62).at(0, -0.955, 0.018 + i * 0.026))
    ps.append(tube([(0.0, -0.88, 0.09), (0.03, -0.92, 0.115), (0.02, -0.955, 0.12)], [0.022, 0.021, 0.017], skin_dark, sides=6, steps=2))
    return P('hand', ps, ao=(0.08, 0.5), edge=0.35)


def make_leg():
    wool = Skin(0xf0f0f0, rough=0.95)
    ps = []
    leg = loft([(0.05, 0.11, 0.115), (-0.1, 0.13, 0.132), (-0.45, 0.112, 0.114), (-0.55, 0.108, 0.112), (-0.92, 0.088, 0.09)], wool, seg=12, steps=2)

    def crease(v):
        t = np.clip(np.abs(v[:, 1] + 0.53) / 0.1, 0, 1)
        k = 1 + 0.04 * (tri(ang(v) * 5) - 0.5) * (1 - t)
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    ps.append(leg.warp(crease).grad(0.82, 1.0))
    # A patch on the knee, stitched.
    ps.append(box(0.14, 0.12, 0.02, Skin(0xb8b8b8, rough=0.95), bevel=0.006).at(0, -0.53, 0.108))
    for sx in (-1, 1):
        for sy in (-1, 1):
            ps.append(box(0.012, 0.012, 0.008, Skin(0x7c7c7c)).at(sx * 0.055, -0.53 + sy * 0.045, 0.12))
    return P('leg', ps, ao=(0.1, 0.5), edge=0.3)


def make_boot():
    ps = []
    ps.append(loft([(-1.12, 0.094, 0.1, 0, 0, 2.3), (-1.0, 0.1, 0.104), (-0.86, 0.106, 0.108)], leather, seg=12, steps=1).grad(0.9, 1.05))
    ps.append(band(-0.905, -0.835, 0.113, 0.115, leather_pale, n=2, seg=12, lip=0.01))
    foot = loft([(-1.206, 0.1, 0.185, 0, 0.07, 2.8), (-1.17, 0.102, 0.188, 0, 0.07, 2.8), (-1.11, 0.096, 0.16, 0, 0.055, 2.6), (-1.06, 0.09, 0.11, 0, 0.012, 2.3)], leather, seg=12, steps=2)
    ps.append(foot)
    ps.append(loft([(-1.22, 0.102, 0.19, 0, 0.07, 2.8), (-1.212, 0.108, 0.196, 0, 0.07, 2.8), (-1.19, 0.108, 0.196, 0, 0.07, 2.8), (-1.184, 0.102, 0.19, 0, 0.07, 2.8)], Skin(0x1e1610, rough=0.9), seg=12, steps=1))
    # Laced up the front.
    for i in range(4):
        y = -1.08 + i * 0.05
        ps.append(tube([(-0.04, y, 0.1 - i * 0.004), (0, y + 0.01, 0.112 - i * 0.004), (0.04, y, 0.1 - i * 0.004)], 0.007, Skin(0xc9b68a), sides=4, steps=2))
    return P('boot', ps, ao=(0.12, 0.55), edge=0.35)


# ---- those who come to rob -------------------------------------------------------------------------------------------

night = Skin(0x2c2c33, rough=0.95)
night_dark = Skin(0x1f1f25, rough=0.95)


def make_cloak():
    ps = []
    # A cloak, dark, down the back to the knee, its hem in rags; and a mantle of the same over both shoulders.
    fall = loft([(0.76, 0.45, 0.45 * 0.64), (1.2, 0.42, 0.42 * 0.64), (1.7, 0.39, 0.39 * 0.64), (2.02, 0.365, 0.365 * 0.64)], night, seg=30, steps=3, caps='none')
    keep(fall, lambda p: p[2] < -0.02 - abs(p[0]) * 0.0 and abs(math.atan2(p[0], -p[2])) < 0.95)

    def rag(v):
        t = np.clip((1.1 - v[:, 1]) / 0.34, 0, 1)
        v[:, 1] -= (0.1 * tri(ang(v) * 13) - 0.03) * t
        k = 1 + 0.07 * (tri(ang(v) * 9 + 1) - 0.5) * np.clip((2.0 - v[:, 1]) / 1.2, 0, 1)
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    ps.append(fall.warp(rag).grad(0.7, 1.0))
    mantle = loft([(1.82, 0.47, 0.285), (1.9, 0.455, 0.275), (2.02, 0.3, 0.185), (2.09, 0.19, 0.13)], night, seg=28, steps=2, caps='none')
    mantle.warp(lambda v: v + np.stack([0 * v[:, 0], -0.035 * tri(ang(v) * 9) * (v[:, 1] < 1.86), 0 * v[:, 0]], axis=1))
    ps.append(mantle.grad(0.8, 1.0))
    # The clasp at the throat.
    ps.append(torus(0.035, 0.012, Skin(0x8a8f98, metal=0.8, rough=0.4), seg=8, sides=5).rot('x', math.pi / 2).at(0, 2.03, 0.135))
    return P('cloak', ps, ao=(0.4, 0.7), edge=0.25)


def make_cowl():
    ps = []
    # The hood, up: deep, with a point that falls behind, and open only about the eyes.
    hood = loft([(-0.07, 0.236, 0.236), (0.1, 0.262, 0.264), (0.3, 0.264, 0.266), (0.4, 0.25, 0.255), (0.5, 0.19, 0.2, 0, -0.01), (0.57, 0.09, 0.1, 0, -0.03), (0.59, 0.02, 0.02, 0, -0.04)], night, seg=20, steps=3)
    keep(hood, lambda p: not (p[2] > 0.13 and p[1] < 0.385))
    for p_ in [hood]:
        p_.at(0, 0, -0.02)
    ps.append(hood.grad(0.85, 1.0))
    ps.append(ball(0.236, Skin(0x0e0e12, rough=1, edge=0, ao=0), sub=2).scale(1, 1.1, 0.8).at(0, 0.27, -0.07))
    # The edge of it, over the brow and down either side of the face.
    ps.append(tube([(-0.2, -0.05, 0.14), (-0.245, 0.15, 0.15), (-0.2, 0.34, 0.165), (0, 0.41, 0.18), (0.2, 0.34, 0.165), (0.245, 0.15, 0.15), (0.2, -0.05, 0.14)], 0.03, night_dark, sides=6, steps=3))
    ps.append(tube([(0, 0.56, -0.07), (0, 0.5, -0.22), (0, 0.33, -0.32), (0, 0.16, -0.33)], [0.1, 0.085, 0.055, 0.02], night_dark, sides=7, steps=3))
    return P('cowl', ps, ao=(0.3, 0.65), edge=0.25)


def make_mask():
    # The cloth over nose and mouth: the one thing about it that has a colour.
    r = Skin(0x8e2f24, rough=0.9)
    m = loft([(0.05, 0.196, 0.2), (0.15, 0.218, 0.226), (0.272, 0.214, 0.222)], r, seg=18, steps=2, caps='none')
    m.warp(lambda v: v + np.stack([0 * v[:, 0], 0 * v[:, 0], 0.03 * np.exp(-(v[:, 0] / 0.07) ** 2) * (v[:, 2] > 0) * np.exp(-((v[:, 1] - 0.22) / 0.07) ** 2)], axis=1))
    m.tint(0x6e2018, 0.7, lambda v: tri(v[:, 1] * 60) * 0.7)
    knot = [ball(0.04, r, sub=1).soft(70).at(0, 0.2, -0.235)] + [lock([(s * 0.01, 0.2, -0.235), (s * 0.05, 0.13, -0.25), (s * 0.07, 0.06, -0.24)], 0.04, r, squash=0.35, tip=0.5, up=(0, 0, -1)) for s in (-1, 1)]
    return P('mask', [m] + knot, ao=None, edge=0.3)


def make_cudgel():
    ps = []
    # A length of ash, thick at the end, with iron driven into it.
    club = loft([(0.0, 0.028, 0.028), (0.3, 0.033, 0.033), (0.56, 0.06, 0.06), (0.76, 0.088, 0.088), (0.87, 0.08, 0.08), (0.915, 0.03, 0.03)], Skin(0x8a6a46, rough=0.85), seg=9, steps=3)
    club.tint(0x664a2e, 0.6, lambda v: tri(v[:, 1] * 40 + ang(v) * 2) * 0.8)
    ps.append(club)
    for i in range(4):
        ps.append(torus(0.033, 0.007, leather_dark if i % 2 else leather, seg=8, sides=4).at(0, 0.06 + i * 0.03, 0))
    ps.append(band(0.6, 0.64, 0.071, 0.071, Skin(0x4a4f58, metal=0.85, rough=0.45), n=2, seg=9, lip=0.006))
    for i in range(8):
        a = i / 8 * TAU
        y = 0.71 + (i % 2) * 0.1
        ps.append(cone(0.02, 0.05, Skin(0x6a707a, metal=0.85, rough=0.4), seg=4).rot('z', -math.pi / 2).rot('y', -a).at(math.cos(a) * 0.1, y, math.sin(a) * 0.1))
    for g in ps:
        g.rot('x', 1.3).at(0, -0.915 - 0.027, 0.055 - 0.096)
    return P('cudgel', ps, ao=None, edge=0.4)


def make_sack():
    ps = []
    # On its back, on a cord across the chest, and so full that what is in it shows at the neck of it.
    sackcloth = Skin(0x7c6e56, rough=0.95)
    gold = Skin(0xf2b21a, metal=0.9, rough=0.3, glow=0.18)
    rng = np.random.default_rng(11)
    bag = ball(0.3, sackcloth, sub=2).scale(1, 1.2, 0.8)
    bag.v += (rng.random(bag.v.shape) - 0.5) * 0.03
    ps.append(bag.at(0, 1.62, -0.4).grad(0.78, 1.05))
    ps.append(box(0.2, 0.18, 0.02, Skin(0x5f5444, rough=0.95), bevel=0.005).rot('z', 0.2).at(0.06, 1.56, -0.642))
    ps.append(loft([(1.93, 0.15, 0.15, 0, -0.4), (1.97, 0.085, 0.085, 0, -0.4), (2.05, 0.12, 0.12, 0, -0.4), (2.07, 0.115, 0.115, 0, -0.4)], sackcloth, seg=10, steps=2, caps='none'))
    ps.append(cyl(0.1, 0.1, 0.02, Skin(0xb8860b, metal=0.8, rough=0.4), seg=10).at(0, 2.055, -0.4))
    ps.append(torus(0.09, 0.018, Skin(0x5a4a34), seg=10, sides=4).at(0, 1.97, -0.4))
    ps.append(box(0.08, 0.05, 0.08, gold, bevel=0.012).rot('y', 0.4).at(-0.03, 2.085, -0.4))
    ps.append(box(0.07, 0.06, 0.05, gold, bevel=0.01).rot('z', 0.5).at(0.05, 2.08, -0.38))
    ps.append(cyl(0.03, 0.03, 0.01, gold, seg=8).rot('x', 0.7).at(0.0, 2.1, -0.44))
    path = []
    for i in range(8):
        t = i / 7
        y = 1.3 + t * 0.74
        x = -0.26 + t * 0.5
        path.append((x, y, front(min(y, 2.04), x) + 0.014))
    ps.append(tube(path, 0.026, Skin(0x5a4a34), sides=5, steps=2, squash=0.3))
    return P('sack', ps, ao=(0.3, 0.55), edge=0.3)


def build():
    dskit.clear(GROUP)
    out = {}
    for m in (make_body, make_trim, make_apron, make_jerkin, make_satchel, make_head, make_hairs, make_faces, make_hats, make_arm, make_hand, make_leg, make_boot, make_cloak, make_cowl, make_mask, make_cudgel, make_sack):
        r = m()
        for ob in (r if isinstance(r, list) else [r]):
            out[ob.name] = len(ob.data.polygons)
    return out


HOMESPUN = [0x8a7a5a, 0x5e6e4a, 0x7a5540, 0x4e6074, 0x9a8a6a, 0x74504a, 0x60685a, 0x8a6a3a]
LOCKS = [0x5a3a22, 0x2a2420, 0x8a5a2c, 0x9a9a98, 0x7a5230, 0xc49a54]


def figure(x, n, cloth_c, hair_c, legs_c, locks, face, hat, over, raid=False, group='preview'):
    c, h, lg = dwarf.rgb(cloth_c), dwarf.rgb(hair_c), dwarf.rgb(legs_c)
    st = lambda nm, m, at, d=(1, 1, 1): dskit.stand(n + nm, 'villager.' + m, at, d, group=group)  # noqa: E731
    st('body', 'body', (x, 0, 0), c)
    st('trim', 'trim', (x, 0, 0))
    st('head', 'head', (x, NK, 0))
    if raid:
        st('cloak', 'cloak', (x, 0, 0))
        st('cowl', 'cowl', (x, NK, 0))
        st('mask', 'mask', (x, NK, 0))
        st('cudgel', 'cudgel', (x + SX, SY, 0))
        st('sack', 'sack', (x, 0, 0))
    else:
        st('hair', 'hair%d' % locks, (x, NK, 0), h)
        st('face', 'face%d' % face, (x, NK, 0), h)
        if hat >= 0:
            st('hat', 'hat%d' % hat, (x, NK, 0))
        if over >= 0:
            st('over', 'over%d' % over, (x, 0, 0))
    for s in (-1, 1):
        st('arm%d' % s, 'arm', (x + s * SX, SY, 0), c)
        st('hand%d' % s, 'hand', (x + s * SX, SY, 0))
        st('leg%d' % s, 'leg', (x + s * HX, HY, 0), lg)
        st('boot%d' % s, 'boot', (x + s * HX, HY, 0))


def lineup(x0=0.0, gap=1.25):
    figs = [(0, 0, 0x4a4038, 0, 2, 0, 1), (1, 2, 0x5a4a3a, 1, 1, 1, 2), (2, 5, 0x3e4440, 4, 0, 2, 0), (3, 3, 0x54463c, 2, 0, -1, -1), (4, 4, 0x4a4038, 3, 0, -1, 0)]
    for k, (c, h, lg, locks, face, hat, over) in enumerate(figs):
        figure(x0 + k * gap, 'v%d.' % k, HOMESPUN[c], LOCKS[h], [0x4a4038, 0x5a4a3a, 0x3e4440, 0x54463c][k % 4], locks, face, hat, over)
    figure(x0 + len(figs) * gap, 'vr.', 0x3b3836, 0x2a2420, 0x2a2826, 0, 0, -1, -1, raid=True)
    dskit.show(GROUP, False)


def export():
    root = os.path.dirname(os.path.dirname(HERE))
    return dskit.export(os.path.join(root, 'src', 'art', 'models', 'villager.bin'), group=GROUP, strip='villager.')
