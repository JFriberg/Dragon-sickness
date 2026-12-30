# The dwarf, made in Blender: the same pieces, about the same joints, as `src/art/dwarf.ts` names them.
# Run in Blender (see README.md beside this file); writes src/art/models/dwarf.bin.
#
# What takes the dwarf's own colour (tunic, mantle, sleeves, the cloth hood) and what takes the colour of its
# hair (beards) is modelled in white and greys: the game dyes it.
import math
import os
import sys
import importlib

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.environ.get('DS_ART', '')
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402

importlib.reload(dskit)
from dskit import Skin, ball, box, cone, cyl, join, loft, part, rock, torus, tube  # noqa: E402

# Where the joints are, from the feet: as JOINT in dwarf.ts.
SX, SY = 0.315, 0.9
HX, HY = 0.115, 0.42
# A leg is three pieces, each about its own joint: the thigh from the hip, the shin from the knee, the boot from
# the ankle - so far below the hip. Straight, they stand as one leg; in a squat each turns where it should.
KNEE, ANKLE = 0.2, 0.345
NK = 0.95
LAMP = (-0.33, 0.56, 0.07)

cloth = Skin(0xf2f2f2, rough=0.9)
cloth_mid = Skin(0xd2d2d2, rough=0.9)
cloth_dark = Skin(0xaeaeae, rough=0.9)
leather = Skin(0x4a3423, rough=0.7)
leather_dark = Skin(0x2e2118, rough=0.75)
leather_pale = Skin(0x6b4a2e, rough=0.7)
skin = Skin(0xc98f6b, rough=0.75, edge=0.5)
iron = Skin(0x596069, metal=0.85, rough=0.4)
iron_dark = Skin(0x3d424a, metal=0.85, rough=0.45)
steel = Skin(0x8a929c, metal=0.9, rough=0.3)
brass = Skin(0xd8a640, metal=0.9, rough=0.35)
hair = Skin(0xf0f0f0, rough=0.9)
hair_dark = Skin(0xa8a8a8, rough=0.9)
wood = Skin(0x7d5c3d)
canvas = Skin(0x5c4630, rough=0.9)
canvas_pale = Skin(0x7a6444, rough=0.9)

TAU = math.tau


def ang(v):
    """How far round the figure each point is: 0 at its left hand, a quarter turn at its front."""
    return np.arctan2(v[:, 2], v[:, 0])


def tri(x):
    """A zigzag between 0 and 1."""
    return np.abs(((x / TAU) % 1.0) * 2 - 1)


def band(y0, y1, rx, rz, sk, n=2.6, cz=0.0, seg=20, lip=0.008, cx=0.0):
    """A belt round something: from y0 to y1, its edges turned in a little."""
    return loft([(y0, rx - lip, rz - lip, cx, cz, n), (y0 + lip, rx, rz, cx, cz, n), (y1 - lip, rx, rz, cx, cz, n), (y1, rx - lip, rz - lip, cx, cz, n)], sk, seg=seg, steps=1)


def stud(x, y, z, r=0.012, sk=brass):
    return ball(r, sk, sub=1).soft(70).scale(1, 1, 0.7).at(x, y, z)


# ---- the trunk -------------------------------------------------------------------------------------------------


def torso_rings():
    return [
        (0.50, 0.266, 0.178, 0, 0.004, 2.7),
        (0.60, 0.284, 0.196, 0, 0.012, 2.6),
        (0.72, 0.292, 0.192, 0, 0.008, 2.6),
        (0.82, 0.280, 0.172, 0, 0.0, 2.5),
        (0.90, 0.215, 0.14, 0, 0.0, 2.3),
        (0.955, 0.125, 0.105, 0, 0.0, 2.0),
        (0.985, 0.105, 0.095, 0, 0.0, 2.0),
    ]


def make_body():
    torso = loft(torso_rings(), cloth, seg=18, steps=2).grad(0.9, 1.0)
    # The skirt of the tunic: it stands out from the belt in pleats, deeper towards the hem.
    skirt = loft([(0.295, 0.31, 0.222, 0, 0.004, 2.5), (0.36, 0.3, 0.212, 0, 0.004, 2.5), (0.45, 0.28, 0.194, 0, 0.004, 2.6), (0.53, 0.262, 0.176, 0, 0.004, 2.7)], cloth, seg=36, steps=2)

    def pleat(v):
        t = np.clip((0.5 - v[:, 1]) / 0.2, 0, 1)
        k = 1 + (0.045 * (tri(ang(v) * 9) - 0.5)) * t
        v[:, 0] *= k
        v[:, 2] = (v[:, 2] - 0.004) * k + 0.004
        return v

    skirt.warp(pleat).grad(0.78, 1.0)
    # A band of darker stuff along the hem.
    skirt.tint(0x8c8c8c, 0.9, lambda v: (v[:, 1] < 0.345) * 1.0)
    under = loft([(0.288, 0.29, 0.205, 0, 0.004, 2.5), (0.292, 0.3, 0.214, 0, 0.004, 2.5)], Skin(0x555555, rough=0.95, ao=0, edge=0), seg=18, steps=1)

    # The mantle over the shoulders: its edge cut in points, a darker line worked along it.
    mantle = loft(
        [(0.775, 0.392, 0.248, 0, -0.008, 2.3), (0.82, 0.384, 0.24, 0, -0.008, 2.3), (0.9, 0.3, 0.19, 0, -0.006, 2.2), (0.95, 0.19, 0.14, 0, 0, 2.0), (0.975, 0.135, 0.115, 0, 0, 2.0)],
        cloth_mid, seg=32, steps=3, caps='none',
    )

    def dag(v):
        t = np.clip((0.86 - v[:, 1]) / 0.085, 0, 1)
        v[:, 1] -= 0.04 * tri(ang(v) * 8 + math.pi) * t
        return v

    mantle.tint(0x808080, 0.9, lambda v: (v[:, 1] < 0.795) * 1.0)
    mantle.warp(dag).grad(0.86, 1.0)
    # A collar, rolled.
    collar = torus(0.128, 0.03, cloth_dark, seg=18, sides=6).scale(1.0, 0.8, 0.86).at(0, 0.972, 0)
    # The tunic is laced down the front: a placket, and three toggles of horn across it.
    placket = box(0.05, 0.27, 0.02, cloth_dark, bevel=0.006).at(0, 0.655, 0.2)
    toggles = []
    for i in range(3):
        y = 0.575 + i * 0.075
        toggles.append(cyl(0.011, 0.011, 0.058, Skin(0x6e6e6e, rough=0.6), seg=6, bevel=0.004).rot('z', math.pi / 2).at(0, y, 0.212))
        toggles.append(tube([(-0.045, y, 0.2), (-0.02, y + 0.004, 0.214), (0.0, y, 0.218)], 0.006, Skin(0x8a8a8a), sides=4, steps=1))
    return part('body', [torso, skirt, under, mantle, collar, placket] + toggles, ao=(0.3, 0.75), edge=0.25)


def torso_front(y):
    """How far forward the tunic's front stands at a height, near the middle."""
    r = torso_rings()
    for a, b in zip(r, r[1:]):
        if a[0] <= y <= b[0]:
            t = (y - a[0]) / (b[0] - a[0])
            return a[2] + (b[2] - a[2]) * t + a[4] + (b[4] - a[4]) * t
    return r[0][2]


def make_gear():
    ps = []
    # The belt: broad, with a keeper, a great buckle of brass and its end hanging.
    ps.append(band(0.472, 0.558, 0.285, 0.196, leather_dark, n=2.7, cz=0.004, seg=24).grad(0.9, 1.05))
    ps.append(band(0.482, 0.492, 0.288, 0.199, leather, n=2.7, cz=0.004, seg=24, lip=0.003))
    ps.append(band(0.538, 0.548, 0.288, 0.199, leather, n=2.7, cz=0.004, seg=24, lip=0.003))
    frame = torus(0.074, 0.015, brass, seg=4, sides=5).rot('y', math.pi / 4).rot('x', math.pi / 2).scale(1.0, 1.05, 1).at(0, 0.515, 0.208)
    ps.append(frame)
    ps.append(box(0.085, 0.016, 0.014, brass, bevel=0.004).at(0.012, 0.515, 0.214))
    ps.append(box(0.03, 0.1, 0.02, leather, bevel=0.005).at(-0.105, 0.515, 0.2))
    ps.append(tube([(0.07, 0.5, 0.206), (0.1, 0.47, 0.212), (0.108, 0.41, 0.214), (0.1, 0.36, 0.212)], [0.036, 0.036, 0.034, 0.02], leather_dark, sides=6, steps=2, squash=0.22))
    ps.append(stud(0.104, 0.385, 0.221, 0.008))
    # A pouch at the right hip, with its flap and a stud to shut it.
    px, py, pz = 0.245, 0.435, 0.125
    ps.append(box(0.135, 0.14, 0.09, leather, bevel=0.028, seg=2).at(px, py, pz).grad(0.85, 1.0))
    ps.append(box(0.145, 0.075, 0.1, leather_pale, bevel=0.022, seg=2).at(px, py + 0.04, pz + 0.002))
    ps.append(stud(px, py + 0.012, pz + 0.054, 0.011))
    for dx in (-0.04, 0.04):
        ps.append(box(0.022, 0.07, 0.016, leather_dark, bevel=0.004).at(px + dx, 0.51, pz + 0.028))
    # The strap of the pack: from the left hip up over the right shoulder, front and back, with its buckle.
    for side in (1, -1):
        path = []
        for i in range(7):
            t = i / 6
            y = 0.535 + t * 0.3
            x = (-0.2 + t * 0.4) * side
            # On the tunic, which is rounder towards the sides.
            z = torso_front(y) * max(0.05, 1 - (abs(x) / 0.30) ** 2.6) ** (1 / 2.6) + 0.013
            path.append((x, y, z * side))
        ps.append(tube(path, 0.038, leather, sides=6, steps=2, squash=0.2, up=(0, 0, side)))
        if side > 0:
            bx, by = 0.0, 0.535 + 0.5 * 0.3
            bz = torso_front(by) + 0.02
            ps.append(torus(0.045, 0.01, brass, seg=4, sides=4).rot('y', math.pi / 4).rot('x', math.pi / 2).rot('z', -0.93).at(bx, by, bz + 0.004))
            ps.append(stud(-0.07, 0.62, torso_front(0.62) + 0.018, 0.008, iron))
            ps.append(stud(0.07, 0.75, torso_front(0.75) + 0.014, 0.008, iron))
    # The ring the lantern hangs by.
    ps.append(torus(0.03, 0.009, iron_dark, seg=10, sides=5).rot('x', math.pi / 2).at(LAMP[0] + 0.03, LAMP[1] + 0.02, LAMP[2]))
    ps.append(box(0.03, 0.05, 0.04, leather, bevel=0.006).at(LAMP[0] + 0.045, 0.53, LAMP[2]))
    return part('gear', ps, ao=(0.12, 0.5), edge=0.35)


# ---- the head ----------------------------------------------------------------------------------------------------


def make_head():
    ps = []
    skull = loft(
        [(0.925, 0.07, 0.07, 0, 0.01), (0.96, 0.135, 0.13, 0, 0.012), (1.02, 0.166, 0.16, 0, 0.006), (1.09, 0.172, 0.166, 0, 0), (1.17, 0.156, 0.154, 0, -0.004), (1.225, 0.105, 0.105, 0, -0.006), (1.246, 0.04, 0.04, 0, -0.006)],
        skin, seg=16, steps=3,
    )
    ps.append(skull)
    # A great nose, its tip redder, and its wings.
    red = 0xb56a4e
    ps.append(ball(0.062, skin, sub=2).scale(1.0, 0.92, 1.12).at(0, 1.04, 0.172).tint(red, 0.75, lambda v: (v[:, 2] - 0.15) / 0.08))
    for s in (-1, 1):
        ps.append(ball(0.03, skin, sub=1).scale(1, 0.8, 1).at(s * 0.045, 1.026, 0.165).tint(red, 0.5))
    ps.append(tube([(0, 1.06, 0.17), (0, 1.1, 0.158), (0, 1.125, 0.15)], [0.034, 0.028, 0.03], skin, sides=6, steps=2))
    # Cheeks, ruddy; the brow, heavy over the eyes.
    for s in (-1, 1):
        ps.append(ball(0.052, skin, sub=2).scale(1, 0.85, 0.8).at(s * 0.092, 1.03, 0.118).tint(0xc27a5e, 0.6))
        ps.append(tube([(s * 0.012, 1.124, 0.154), (s * 0.07, 1.13, 0.15), (s * 0.135, 1.112, 0.105)], [0.026, 0.03, 0.02], skin, sides=6, steps=2))
        # The ear: a shell, darker within.
        ps.append(ball(0.05, skin, sub=2).scale(0.42, 1.0, 0.72).rot('y', s * 0.35).at(s * 0.168, 1.068, -0.004).tint(0xb67a5c, 0.5))
        ps.append(ball(0.028, Skin(0x8e5a44, rough=0.8, edge=0), sub=1).scale(0.4, 1.0, 0.7).rot('y', s * 0.35).at(s * 0.181, 1.066, 0.004))
        # The eye, deep under the brow: dark, with a point of light.
        ps.append(ball(0.034, Skin(0x1a1512, rough=0.3, edge=0, ao=0), sub=2).scale(1.0, 0.78, 0.5).at(s * 0.068, 1.086, 0.149))
        ps.append(ball(0.0085, Skin(0xfff4d8, glow=0.6, edge=0, ao=0), sub=1).at(s * 0.068 + 0.009, 1.094, 0.166))
        # The lid over it.
        ps.append(tube([(s * 0.03, 1.094, 0.156), (s * 0.068, 1.111, 0.16), (s * 0.108, 1.092, 0.14)], 0.011, skin, sides=5, steps=2))
    # The lower lip, when the beard leaves it to be seen.
    ps.append(ball(0.03, Skin(0xa8644e, rough=0.7), sub=1).scale(1.5, 0.5, 0.7).at(0, 0.985, 0.142))
    return part('head', ps, joint=(0, NK, 0), ao=(0.14, 0.7), edge=0.3)


# ---- what is worn on the head ----------------------------------------------------------------------------------------


def make_iron_cap():
    ps = []
    ps.append(loft([(1.125, 0.196, 0.196), (1.17, 0.192, 0.192), (1.235, 0.16, 0.16), (1.282, 0.098, 0.098), (1.302, 0.03, 0.03)], iron, seg=18, steps=3).grad(0.85, 1.1))
    # The rim: a broader band, riveted.
    ps.append(band(1.118, 1.162, 0.204, 0.204, iron_dark, n=2, seg=18, lip=0.008))
    for i in range(10):
        a = (i + 0.5) / 10 * TAU
        ps.append(stud(math.cos(a) * 0.206, 1.14, math.sin(a) * 0.206, 0.0105, steel))
    # A comb from the brow over the crown to the nape, and two bands across.
    comb = [(0, 1.125 + 0.186 * math.sin(t), 0.208 * math.cos(t)) for t in np.linspace(0.12, math.pi - 0.12, 9)]
    ps.append(tube(comb, 0.03, iron_dark, sides=6, steps=2, squash=0.5, up=(1, 0, 0)))
    side = [(0.2 * math.cos(t), 1.125 + 0.176 * math.sin(t), 0) for t in np.linspace(0.14, math.pi - 0.14, 9)]
    ps.append(tube(side, 0.018, iron_dark, sides=6, steps=2, spread=0.5, up=(0, 0, 1)))
    # The stone in its brow, in a setting of brass: it is by this that they are seen in the dark.
    ps.append(torus(0.04, 0.012, brass, seg=8, sides=5).rot('x', math.pi / 2 - 0.2).at(0, 1.198, 0.184))
    ps.append(rock(0.066, 0.066, 0.05, Skin(0x7ff5ea, glow=1.3, rough=0.2, edge=0, ao=0), seed=3, sub=1, rough=0.08).at(0, 1.198, 0.19))
    # A guard of leather over the nape.
    nape = loft([(1.0, 0.19, 0.19), (1.05, 0.2, 0.2), (1.125, 0.2, 0.2)], leather_dark, seg=18, steps=1, caps='none')
    keep = [q for q in nape.f if all(nape.v[i][2] < -0.02 for i in q)]
    nape.f = keep
    ps.append(nape)
    return part('hat0', ps, joint=(0, NK, 0), ao=(0.1, 0.6), edge=0.4)


def make_cloth_hood():
    ps = []
    dome = loft([(1.075, 0.205, 0.206, 0, -0.012), (1.14, 0.204, 0.204, 0, -0.014), (1.21, 0.172, 0.176, 0, -0.022), (1.265, 0.11, 0.115, 0, -0.04), (1.295, 0.04, 0.045, 0, -0.065)], cloth, seg=18, steps=3)
    # Open before the face, from the brow down.
    dome.f = [q for q in dome.f if not all(dome.v[i][2] > 0.03 and dome.v[i][1] < 1.105 + 0.36 * dome.v[i][2] for i in q)]
    ps.append(dome.grad(0.9, 1.0))
    ps.append(ball(0.196, Skin(0x3c3c3c, rough=1.0, edge=0, ao=0), sub=2).scale(1, 1.0, 0.82).at(0, 1.1, -0.06))
    # Its edge, rolled back from the face: over the brow, and down past the ears.
    ps.append(torus(0.204, 0.024, cloth_dark, seg=20, sides=6).rot('x', -0.36).at(0, 1.1, -0.004))
    # The point of it, hanging down behind, with a knot at its end.
    tail = [(0, 1.25, -0.04), (0, 1.29, -0.13), (0.01, 1.25, -0.225), (0.02, 1.13, -0.27), (0.02, 1.02, -0.268)]
    ps.append(tube(tail, [0.06, 0.052, 0.04, 0.028, 0.02], cloth, sides=8, steps=3))
    ps.append(ball(0.035, cloth_dark, sub=1).at(0.02, 1.0, -0.268))
    # And the cowl of it round the neck and over the shoulders.
    cowl = loft([(0.955, 0.275, 0.21, 0, -0.02, 2.2), (0.99, 0.25, 0.2, 0, -0.02, 2.2), (1.05, 0.208, 0.196, 0, -0.016), (1.085, 0.2, 0.2, 0, -0.012)], cloth, seg=24, steps=2, caps='none')

    def wave(v):
        t = np.clip((1.03 - v[:, 1]) / 0.075, 0, 1)
        v[:, 1] -= 0.018 * tri(ang(v) * 6) * t
        return v

    cowl.warp(wave).grad(0.82, 1.0)
    # Open before the face: the beard comes out of it.
    cowl.f = [q for q in cowl.f if not all(cowl.v[i][2] > 0.1 and abs(cowl.v[i][0]) < 0.16 for i in q)]
    ps.append(cowl)
    return part('hat1', ps, joint=(0, NK, 0), ao=(0.14, 0.6), edge=0.25)


def make_leather_cap():
    ps = []
    cap = loft([(1.125, 0.192, 0.192), (1.185, 0.182, 0.182), (1.25, 0.135, 0.135), (1.288, 0.06, 0.06), (1.298, 0.02, 0.02)], leather, seg=16, steps=3)
    ps.append(cap.grad(0.85, 1.08))
    # Sewn of six pieces: the seams stand up.
    for i in range(6):
        a = i / 6 * TAU + 0.26
        seam = [(math.cos(a) * 0.19 * math.cos(t), 1.125 + 0.176 * math.sin(t), math.sin(a) * 0.19 * math.cos(t)) for t in np.linspace(0.1, math.pi / 2, 6)]
        ps.append(tube(seam, 0.008, leather_dark, sides=4, steps=2))
    ps.append(ball(0.03, leather_dark, sub=1).soft(70).scale(1, 0.7, 1).at(0, 1.3, 0))
    # A rim of fur, in tufts.
    fur = Skin(0x9c8a70, rough=1.0, flat=True, vary=0.12)
    rng = np.random.default_rng(7)
    roll = torus(0.2, 0.04, fur, seg=22, sides=6).scale(1, 0.9, 1)
    roll.v += (rng.random(roll.v.shape) - 0.5) * 0.026
    ps.append(roll.at(0, 1.15, 0))
    # Flaps over the ears, each with its thong.
    for s in (-1, 1):
        flap = box(0.035, 0.16, 0.14, leather, bevel=0.03, seg=2).at(s * 0.19, 1.03, -0.012)
        ps.append(flap.grad(0.85, 1.0))
        ps.append(band(0.95, 0.975, 0.022, 0.066, fur, n=3, seg=8, cx=s * 0.192, cz=-0.012))
        ps.append(tube([(s * 0.196, 0.96, 0.0), (s * 0.19, 0.92, 0.03), (s * 0.17, 0.885, 0.07)], 0.007, leather_dark, sides=4, steps=2))
    return part('hat2', ps, joint=(0, NK, 0), ao=(0.1, 0.55), edge=0.35)


# ---- beards ------------------------------------------------------------------------------------------------------


def lock(path, r, sk=hair, squash=0.6, sides=6, tip=0.25, up=(0, 0, 1)):
    """A lock of hair: thickest a third of the way along, drawn out to a point."""
    return tube(path, lambda t: r * (tip + (1 - tip) * math.sin(min(1.0, t * 1.5 + 0.25) * math.pi / 2) * (1 - max(0.0, t - 0.55) / 0.45) ** 0.8 + 0.0), sk, sides=sides, steps=3, squash=squash, up=up)


def face_hair():
    """What every beard has: the brows, the whiskers along the jaw, and a moustache swept out to either side."""
    ps = []
    for s in (-1, 1):
        ps.append(lock([(s * 0.014, 1.12, 0.168), (s * 0.06, 1.135, 0.17), (s * 0.118, 1.128, 0.146), (s * 0.156, 1.108, 0.104)], 0.023, squash=0.8, sides=6))
        ps.append(lock([(s * 0.004, 1.01, 0.19), (s * 0.06, 1.0, 0.2), (s * 0.135, 0.975, 0.185), (s * 0.2, 0.985, 0.15), (s * 0.235, 1.01, 0.13)], 0.046, squash=0.8, sides=7))
        # Along the jaw to the ear.
        ps.append(loft([(0.93, 0.03, 0.05, s * 0.14, 0.07), (0.975, 0.052, 0.1, s * 0.148, 0.045), (1.03, 0.045, 0.09, s * 0.156, 0.03), (1.075, 0.02, 0.04, s * 0.166, 0.03)], hair_dark, seg=8, steps=2))
    # The hair of the head, down the back of it to the collar.
    ps.append(loft([(0.94, 0.12, 0.06, 0, -0.095), (0.99, 0.166, 0.088, 0, -0.088), (1.07, 0.178, 0.098, 0, -0.08), (1.14, 0.168, 0.094, 0, -0.074), (1.17, 0.12, 0.07, 0, -0.07)], hair_dark, seg=12, steps=2).grad(0.8, 1.0))
    # And over the chin.
    ps.append(loft([(0.9, 0.11, 0.07, 0, 0.1), (0.95, 0.16, 0.1, 0, 0.09), (1.0, 0.165, 0.1, 0, 0.085), (1.02, 0.11, 0.06, 0, 0.1)], hair_dark, seg=12, steps=2))
    return ps


def make_beard_long():
    ps = face_hair()
    # One great fall of it to the belt, in locks, bound with a band near its end.
    spread = [(-0.105, 0.72, 0.045), (-0.055, 0.64, 0.06), (0.0, 0.575, 0.07), (0.055, 0.64, 0.06), (0.105, 0.72, 0.045)]
    for x, y1, r in spread:
        ps.append(lock([(x * 1.15, 1.0, 0.13), (x * 1.3, 0.92, 0.2 - abs(x) * 0.3), (x * 1.0, 0.8, 0.245 - abs(x) * 0.3), (x * 0.5, y1 + 0.02, 0.25 - abs(x) * 0.2), (x * 0.3, y1 - 0.05, 0.245)], r * 1.25, squash=0.7, sides=7, tip=0.5))
    ps.append(loft([(0.66, 0.05, 0.04, 0, 0.215), (0.75, 0.1, 0.06, 0, 0.2), (0.88, 0.15, 0.075, 0, 0.165), (0.98, 0.15, 0.07, 0, 0.12)], hair_dark, seg=10, steps=2))
    ps.append(band(0.628, 0.672, 0.074, 0.052, Skin(0x8c8c8c, rough=0.5, metal=0.3), n=2, cz=0.243, seg=10))
    ps.append(lock([(0, 0.63, 0.243), (0, 0.57, 0.25), (0, 0.5, 0.245)], 0.05, squash=0.8, tip=0.2))
    return part('beard0', ps, joint=(0, NK, 0), ao=(0.1, 0.6), edge=0.3)


def make_beard_forked():
    ps = face_hair()
    ps.append(loft([(0.86, 0.1, 0.05, 0, 0.17), (0.92, 0.16, 0.075, 0, 0.16), (0.99, 0.155, 0.07, 0, 0.125)], hair_dark, seg=10, steps=2))
    # Two braids, each plaited and bound, with a tuft below the band.
    for s in (-1, 1):
        # Two strands wound round one another.
        for k in (0, 1):
            path = []
            for i in range(15):
                t = i / 14
                a = t * TAU * 2.25 + k * math.pi
                w = 0.03 - t * 0.012
                path.append((s * (0.075 + t * 0.047) + math.cos(a) * w, 0.93 - t * 0.31, 0.21 + math.sin(t * math.pi) * 0.03 + math.sin(a) * w * 0.8))
            ps.append(tube(path, lambda t: 0.043 - t * 0.014, hair if k else hair.but(c=0xdcdcdc), sides=6, steps=2).soft(60))
        ps.append(band(0.585, 0.622, 0.04, 0.036, Skin(0x8c8c8c, rough=0.5, metal=0.3), n=2, cx=s * 0.122, cz=0.215, seg=8))
        ps.append(lock([(s * 0.122, 0.59, 0.215), (s * 0.128, 0.54, 0.22), (s * 0.132, 0.48, 0.215)], 0.04, tip=0.2))
    return part('beard1', ps, joint=(0, NK, 0), ao=(0.1, 0.6), edge=0.3)


def make_beard_broad():
    ps = face_hair()
    # Broad and bushy over the whole chest: rows of locks, one over another like shingles.
    ps.append(loft([(0.69, 0.07, 0.04, 0, 0.2), (0.76, 0.19, 0.075, 0, 0.19), (0.88, 0.235, 0.09, 0, 0.16), (0.99, 0.2, 0.08, 0, 0.115)], hair_dark, seg=12, steps=2))
    rows = [(0.99, 0.80, 7, 0.215, 0.058), (0.92, 0.72, 6, 0.19, 0.06), (0.84, 0.655, 3, 0.1, 0.06)]
    for k, (y0, y1, n, wide, r) in enumerate(rows):
        for i in range(n):
            u = (i / (n - 1) * 2 - 1) if n > 1 else 0
            x = u * wide
            z0 = 0.15 + k * 0.035 - abs(u) * 0.05
            ps.append(lock([(x * 0.8, y0, z0 - 0.03), (x, (y0 + y1) / 2 + 0.02, z0 + 0.06), (x * 1.08, y1 + 0.03, z0 + 0.07), (x * 1.05, y1 - 0.02, z0 + 0.045)], r, squash=0.75, sides=6, tip=0.45))
    return part('beard2', ps, joint=(0, NK, 0), ao=(0.1, 0.6), edge=0.3)


# ---- limbs ----------------------------------------------------------------------------------------------------------


def make_arm():
    ps = []
    sleeve = loft([(0.07, 0.035, 0.035), (0.04, 0.09, 0.09), (-0.03, 0.104, 0.104), (-0.13, 0.09, 0.092), (-0.215, 0.098, 0.1), (-0.258, 0.08, 0.082)], cloth, seg=12, steps=3)
    # Gathered into the cuff: folds, deeper towards it.

    def gather(v):
        t = np.clip((-0.1 - v[:, 1]) / 0.15, 0, 1)
        k = 1 + 0.07 * (tri(ang(v) * 6) - 0.5) * t
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    ps.append(sleeve.warp(gather).grad(0.84, 1.0))
    ps.append(band(-0.288, -0.246, 0.083, 0.085, cloth_dark, n=2, seg=12))
    return part('arm', ps, ao=(0.1, 0.5), edge=0.25)


def make_hand():
    ps = []
    # The bracer: leather, laced under two straps.
    ps.append(loft([(-0.275, 0.079, 0.081), (-0.3, 0.08, 0.082), (-0.38, 0.07, 0.072), (-0.405, 0.066, 0.068)], leather, seg=12, steps=1).grad(0.9, 1.05))
    for y, r in ((-0.305, 0.083), (-0.375, 0.074)):
        ps.append(band(y - 0.014, y + 0.014, r, r + 0.002, leather_dark, n=2, seg=12, lip=0.004))
        ps.append(stud(0, y, r + 0.003, 0.009))
        ps.append(stud(r + 0.001, y, 0, 0.009).scale(1, 1, 1))
        ps.append(stud(-r - 0.001, y, 0, 0.009))
    # The hand, shut: four fingers one before another round what it holds, and the thumb laid over them.
    ps.append(box(0.118, 0.07, 0.11, skin, bevel=0.03, seg=2).at(0, -0.428, -0.005))
    for i in range(4):
        z = -0.047 + i * 0.031
        ps.append(ball(0.036, skin, sub=1).soft(70).scale(1.45, 1.15, 0.62).at(0, -0.462, z))
    ps.append(tube([(0.0, -0.425, 0.035), (0.03, -0.445, 0.065), (0.02, -0.475, 0.07)], [0.024, 0.023, 0.019], skin, sides=6, steps=2))
    return part('hand', ps, ao=(0.08, 0.6), edge=0.35)


hose = Skin(0x4a3c2e, rough=0.9)
boot_sk = Skin(0x2b2019, rough=0.6)
boot_pale = Skin(0x3f2e22, rough=0.65)


def make_thigh():
    """From the hip to the knee: the hose, and the knee round under it - so that the leg is whole however it bends."""
    leg = loft([(0.04, 0.085, 0.09), (-0.05, 0.104, 0.108), (-0.15, 0.1, 0.104), (-KNEE, 0.096, 0.1)], hose, seg=10, steps=2, caps='top')
    knee = ball(0.1, hose, sub=2).scale(0.97, 0.94, 1.0).at(0, -KNEE, 0)
    return part('thigh', [leg.grad(0.8, 1.0), knee.tone(0.86)], joint=(0, 0, 0), ao=(0.1, 0.55), edge=0.35)


def make_shin():
    """About the knee: the shaft of the boot, turned down at its top; round at the ankle, as the thigh is at the knee."""
    shin = ANKLE - KNEE
    ps = [
        loft([(-shin, 0.092, 0.097, 0, 0.0, 2.3), (-0.1, 0.094, 0.1, 0, 0.0, 2.2), (-0.015, 0.1, 0.104, 0, 0, 2)], boot_sk, seg=10, steps=1).grad(0.9, 1.05),
        band(-0.062, 0.0, 0.107, 0.111, boot_pale, n=2, seg=10, lip=0.01),
        ball(0.095, boot_sk, sub=2).scale(0.98, 0.9, 1.02).at(0, -shin, 0),
    ]
    return part('shin', ps, joint=(0, 0, 0), ao=(0.1, 0.55), edge=0.35)


def make_boot():
    """About the ankle: a foot broad in the toe, a thick sole, iron over the toe."""
    A = ANKLE
    ps = []
    foot = loft([(A - 0.412, 0.092, 0.142, 0, 0.04, 2.8), (A - 0.385, 0.094, 0.145, 0, 0.04, 2.8), (A - 0.345, 0.09, 0.128, 0, 0.03, 2.6), (A - 0.31, 0.085, 0.1, 0, 0.008, 2.3)], boot_sk, seg=12, steps=2)
    ps.append(foot)
    ps.append(loft([(A - 0.42, 0.094, 0.146, 0, 0.04, 2.8), (A - 0.412, 0.099, 0.151, 0, 0.04, 2.8), (A - 0.396, 0.099, 0.151, 0, 0.04, 2.8), (A - 0.39, 0.094, 0.146, 0, 0.04, 2.8)], Skin(0x17110d, rough=0.9), seg=12, steps=1))
    ps.append(ball(0.09, Skin(0x4d4f55, metal=0.7, rough=0.5), sub=2).scale(1.02, 0.55, 0.75).at(0, A - 0.372, 0.132))
    # A strap over the instep, buckled on the outer side.
    ps.append(tube([(-0.094, A - 0.35, 0.02), (-0.07, A - 0.318, 0.075), (0, A - 0.305, 0.098), (0.07, A - 0.318, 0.075), (0.094, A - 0.35, 0.02)], 0.02, boot_pale, sides=6, steps=2, squash=0.3, up=(0, 1, 0)))
    ps.append(box(0.012, 0.034, 0.034, brass, bevel=0.004).at(0.096, A - 0.34, 0.03))
    ps.append(box(0.012, 0.034, 0.034, brass, bevel=0.004).at(-0.096, A - 0.34, 0.03))
    return part('boot', ps, joint=(0, 0, 0), ao=(0.1, 0.55), edge=0.35)


# ---- on its back ------------------------------------------------------------------------------------------------------


def make_pack():
    ps = []
    z0 = -0.275
    ps.append(box(0.37, 0.36, 0.19, canvas, bevel=0.05, seg=3).at(0, 0.71, z0).grad(0.8, 1.0))
    # The flap, buckled down by two straps.
    ps.append(box(0.385, 0.17, 0.205, canvas_pale, bevel=0.05, seg=3).at(0, 0.815, z0 - 0.002))
    for s in (-1, 1):
        x = s * 0.1
        ps.append(tube([(x, 0.9, z0 - 0.075), (x, 0.86, z0 - 0.107), (x, 0.7, z0 - 0.103), (x, 0.6, z0 - 0.099)], 0.026, leather, sides=6, steps=2, squash=0.25, up=(0, 0, -1)))
        ps.append(torus(0.03, 0.008, brass, seg=4, sides=4).rot('y', math.pi / 4).rot('x', math.pi / 2).at(x, 0.7, z0 - 0.108))
        # A pocket at either side.
        ps.append(box(0.07, 0.17, 0.13, canvas_pale, bevel=0.03, seg=2).at(s * 0.2, 0.64, z0).grad(0.85, 1.0))
        ps.append(box(0.078, 0.06, 0.138, leather, bevel=0.02, seg=2).at(s * 0.2, 0.705, z0))
        ps.append(stud(s * 0.238, 0.69, z0, 0.009))
    # A blanket rolled on top, tied with two thongs: its end shows the roll.
    roll = Skin(0x6a5a3c, rough=0.95)
    ps.append(cyl(0.078, 0.078, 0.4, roll, seg=12, bevel=0.02).rot('z', math.pi / 2).at(0, 0.965, z0 + 0.0))
    for s in (-1, 1):
        ps.append(torus(0.08, 0.011, leather_dark, seg=12, sides=4).rot('z', math.pi / 2).at(s * 0.11, 0.965, z0))
        ps.append(torus(0.042, 0.012, Skin(0x4e4129, rough=0.95), seg=10, sides=4).rot('z', math.pi / 2).at(s * 0.201, 0.965, z0))
    # A tin cup hung from the side.
    tin = Skin(0x8a8f96, metal=0.8, rough=0.45)
    ps.append(loft([(0.0, 0.03, 0.03), (0.062, 0.036, 0.036)], tin, seg=10, steps=1).at(-0.245, 0.5, z0 - 0.03))
    ps.append(torus(0.02, 0.005, tin, seg=8, sides=4).rot('x', math.pi / 2).at(-0.283, 0.535, z0 - 0.03))
    return part('pack', ps, ao=(0.12, 0.6), edge=0.35)


# ---- what it works with ------------------------------------------------------------------------------------------------

GRIP_Y = -0.43  # the fist, below the shoulder: what is held runs forward through it


def blade(outline, sk):
    """A flat piece of iron cut to an outline of (z, y, half its thickness there), standing in the plane of the haft."""
    n = len(outline)
    v = [(t, y, z) for z, y, t in outline] + [(-t, y, z) for z, y, t in outline]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    for i in range(n):
        j = (i + 1) % n
        f.append((i, i + n, j + n, j))
    return dskit.Piece(v, f, sk).outward()


def haft(z0, z1, r=0.021, wrap=True):
    """A haft of ash from z0 to z1 through the fist: shaved eight-sided, bound with leather where it is held, shod at its end."""
    ps = []
    h = cyl(r * 0.92, r * 1.08, z1 - z0, wood, seg=8, bevel=0.004).rot('x', math.pi / 2).at(0, GRIP_Y, (z0 + z1) / 2)
    ps.append(h.tint(0x5e422a, 0.5, lambda v: tri(v[:, 2] * 60) * 0.6))
    if wrap:
        for i in range(5):
            ps.append(torus(r * 1.12, 0.007, leather_dark if i % 2 else leather, seg=8, sides=4).rot('x', math.pi / 2).at(0, GRIP_Y, -0.05 + i * 0.026))
    ps.append(cyl(r * 1.25, r * 1.25, 0.022, iron_dark, seg=8, bevel=0.004).rot('x', math.pi / 2).at(0, GRIP_Y, z0 + 0.008))
    return ps


def pick_pieces():
    ps = haft(-0.13, 0.52)
    # The head: one bar of iron drawn out to a point at either end, curved back a little, with an eye for the haft.
    arc = [(0, GRIP_Y + 0.25 * math.sin(a), 0.5 - 0.055 * (1 - math.cos(a)) ) for a in np.linspace(-math.pi / 2, math.pi / 2, 9)]
    ps.append(tube(arc, lambda t: 0.008 + 0.03 * (1 - abs(t * 2 - 1) ** 1.3), iron, sides=4, steps=2, spread=0.8, up=(1, 0, 0)).grad(0.92, 1.05))
    ps.append(box(0.064, 0.074, 0.074, iron_dark, bevel=0.012).at(0, GRIP_Y, 0.5))
    ps.append(cyl(0.026, 0.026, 0.016, steel, seg=8, bevel=0.004).rot('x', math.pi / 2).at(0, GRIP_Y, 0.543))
    for sgn in (-1, 1):
        ps.append(stud(sgn * 0.033, GRIP_Y, 0.5, 0.008, steel))
    return ps


def make_pick():
    return part('pick', pick_pieces(), ao=None, edge=0.4)


def make_pick_back():
    # The same pick, put away: its haft slants across the bag, and its head stands over the right shoulder.
    ps = []
    for p in pick_pieces():
        p.at(0, -GRIP_Y, -0.2).rot('x', -math.pi / 2).rot('y', math.pi / 2).rot('z', -0.5).at(0, 0.72, -0.4)
        ps.append(p)
    return part('pickBack', ps, ao=None, edge=0.4)


def make_hammer():
    ps = haft(-0.09, 0.36)
    # A mason's hammer: a square head, its faces bright with use, banded where the haft goes through.
    ps.append(box(0.092, 0.17, 0.092, iron, bevel=0.016).at(0, GRIP_Y, 0.33).grad(0.9, 1.05))
    for sgn in (-1, 1):
        ps.append(box(0.08, 0.012, 0.08, steel, bevel=0.01).at(0, GRIP_Y + sgn * 0.086, 0.33))
        ps.append(box(0.1, 0.018, 0.1, iron_dark, bevel=0.005).at(0, GRIP_Y + sgn * 0.04, 0.33))
    ps.append(cyl(0.026, 0.026, 0.014, steel, seg=8, bevel=0.004).rot('x', math.pi / 2).at(0, GRIP_Y, 0.383))
    return part('hammer', ps, ao=None, edge=0.4)


def make_axe():
    ps = haft(-0.12, 0.49)
    # A felling axe: a bearded bit below the haft's end, thick at the eye and ground to a bright edge.
    y = GRIP_Y
    out = [(0.385, y + 0.03, 0.024), (0.455, y + 0.03, 0.024), (0.47, y - 0.03, 0.022), (0.515, y - 0.15, 0.006), (0.47, y - 0.172, 0.006), (0.4, y - 0.176, 0.006), (0.335, y - 0.16, 0.006), (0.372, y - 0.06, 0.02)]
    ps.append(blade(out, iron).grad(1.05, 0.9))
    edge = [(0.515, y - 0.15, 0.005), (0.47, y - 0.172, 0.005), (0.4, y - 0.176, 0.005), (0.335, y - 0.16, 0.005), (0.34, y - 0.176, 0.001), (0.4, y - 0.196, 0.001), (0.475, y - 0.19, 0.001), (0.526, y - 0.162, 0.001)]
    ps.append(blade(edge, Skin(0xc2c8cf, metal=0.9, rough=0.25)))
    ps.append(box(0.058, 0.07, 0.08, iron_dark, bevel=0.012).at(0, y, 0.42))
    ps.append(cyl(0.026, 0.026, 0.014, steel, seg=8, bevel=0.004).rot('x', math.pi / 2).at(0, y, 0.497))
    return part('axe', ps, ao=None, edge=0.4)


def make_ladder_back():
    # A ladder on its back: as long as the dwarf is tall, so that it stands over its head.
    ps = []
    rail = Skin(0x7d5c3d, rough=0.9)
    rung = Skin(0x5a4029, rough=0.9)
    for s in (-1, 1):
        ps.append(box(0.046, 1.0, 0.052, rail, bevel=0.012).at(s * 0.17, 0.8, -0.44).tint(0x5e422a, 0.4, lambda v: tri(v[:, 1] * 37) * 0.7))
    for k in range(4):
        y = 0.43 + k * 0.25
        ps.append(cyl(0.018, 0.018, 0.4, rung, seg=6).rot('z', math.pi / 2).at(0, y, -0.44))
        for s in (-1, 1):
            ps.append(cyl(0.012, 0.012, 0.012, Skin(0xc9a66f, rough=0.9), seg=6).rot('z', math.pi / 2).at(s * 0.2, y, -0.44))
    return part('ladderBack', ps, ao=(0.08, 0.5), edge=0.4)


def make_lantern():
    # The lantern at its belt: an iron frame with panes of horn, and a flame in it. It hangs from the origin.
    ps = []
    glass = Skin(0xffc45e, glow=1.25, rough=0.3, edge=0, ao=0)
    ps.append(torus(0.014, 0.004, iron_dark, seg=8, sides=4).rot('x', math.pi / 2).at(0, -0.016, 0))
    ps.append(cyl(0.012, 0.016, 0.014, iron_dark, seg=6).at(0, -0.036, 0))
    ps.append(loft([(-0.082, 0.068, 0.068, 0, 0, 6), (-0.068, 0.05, 0.05, 0, 0, 6), (-0.046, 0.016, 0.016, 0, 0, 4)], iron_dark, seg=4, steps=1, turn=math.pi / 4))
    ps.append(box(0.118, 0.012, 0.118, iron, bevel=0.004).at(0, -0.086, 0))
    ps.append(box(0.112, 0.018, 0.112, iron_dark, bevel=0.005).at(0, -0.186, 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            ps.append(box(0.015, 0.1, 0.015, iron_dark, bevel=0.003).at(sx * 0.045, -0.135, sz * 0.045))
            ps.append(ball(0.008, iron, sub=1).soft(70).at(sx * 0.045, -0.2, sz * 0.045))
    ps.append(box(0.08, 0.094, 0.08, glass).at(0, -0.134, 0))
    # A bar across each pane.
    for a in range(4):
        ps.append(box(0.092, 0.007, 0.006, iron_dark).at(0, -0.134, 0.0445).rot('y', a * math.pi / 2))
    ps.append(loft([(-0.165, 0.016, 0.016), (-0.14, 0.022, 0.022), (-0.1, 0.004, 0.004)], Skin(0xfff0b0, glow=2.6, edge=0, ao=0), seg=6, steps=2))
    return part('lantern', ps, ao=None, edge=0.4)


# ---- one who has come up the road ----------------------------------------------------------------------------------------


def make_hood():
    ps = []
    cl = Skin(0x4b4458, rough=0.95)
    cloak = loft([(0.5, 0.39, 0.34, 0, -0.01, 2.2), (0.62, 0.375, 0.325, 0, -0.01, 2.2), (0.8, 0.345, 0.27, 0, -0.01, 2.2), (0.93, 0.26, 0.2, 0, -0.01), (0.99, 0.2, 0.18, 0, -0.01)], cl, seg=30, steps=3, caps='none')

    def fold(v):
        t = np.clip((0.95 - v[:, 1]) / 0.4, 0, 1)
        k = 1 + 0.06 * (tri(ang(v) * 7) - 0.5) * t
        v[:, 0] *= k
        v[:, 2] *= k
        v[:, 1] -= 0.03 * tri(ang(v) * 7 + 1.0) * (v[:, 1] < 0.56)
        return v

    ps.append(cloak.warp(fold).grad(0.7, 1.0))
    hood = loft([(0.985, 0.215, 0.215, 0, -0.02), (1.06, 0.228, 0.228, 0, -0.02), (1.16, 0.218, 0.222, 0, -0.025), (1.26, 0.17, 0.18, 0, -0.04), (1.33, 0.1, 0.11, 0, -0.07), (1.37, 0.03, 0.035, 0, -0.1)], cl, seg=18, steps=3)
    # Open before the face; within, it is dark.
    hood.f = [q for q in hood.f if not all(hood.v[i][2] > 0.085 and hood.v[i][1] < 1.3 for i in q)]
    ps.append(hood.grad(0.85, 1.0))
    ps.append(ball(0.208, Skin(0x1b1822, rough=1.0, edge=0, ao=0), sub=2).scale(1, 1.1, 0.8).at(0, 1.1, -0.07))
    # The edge of the hood stands forward of the face, and shades it.
    ps.append(torus(0.2, 0.03, cl.but(c=0x3a3446), seg=18, sides=6).scale(1, 1.12, 1).rot('x', math.pi / 2 - 0.12).at(0, 1.13, 0.1))
    ps.append(torus(0.03, 0.012, brass, seg=8, sides=5).rot('x', math.pi / 2).at(0, 0.975, 0.185))
    return part('hood', ps, ao=(0.3, 0.7), edge=0.25)


MAKERS = [
    make_body, make_gear, make_head, make_iron_cap, make_cloth_hood, make_leather_cap, make_beard_long, make_beard_forked, make_beard_broad,
    make_arm, make_hand, make_thigh, make_shin, make_boot, make_pack, make_hood, make_pick, make_pick_back, make_hammer, make_axe, make_ladder_back, make_lantern,
]


def build(only=None):
    out = {}
    for m in MAKERS:
        if only and m.__name__ not in only:
            continue
        ob = m()
        out[ob.name] = len(ob.data.polygons)
    return out


CLOTH = [0x7a2c26, 0x2f5a3a, 0x34507a, 0x8a6a24, 0x5c3566, 0x2a6468, 0x7a4424, 0x4c5560, 0x6a2a4a, 0x3c4a2a]
HAIR = [0x5a3a22, 0x2a2420, 0xb0601c, 0x9a9a98, 0xd8d0c0, 0x7a5230, 0x3c2c20, 0xc48a3c]


def rgb(h):
    return (((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255)


def lineup(figures=((0, 0, 2, 2), (1, 1, 0, 4), (2, 2, 5, 0)), gap=0.95, pack=True):
    """Whole dwarfs side by side, as the game puts them together: (hat, beard, cloth, hair) for each."""
    dskit.clear('preview')
    for k, (hat, beard, c, h) in enumerate(figures):
        x = (k - (len(figures) - 1) / 2) * gap
        cl, hr = rgb(CLOTH[c]), rgb(HAIR[h])
        n = 'f%d.' % k
        dskit.stand(n + 'body', 'body', (x, 0, 0), cl)
        dskit.stand(n + 'gear', 'gear', (x, 0, 0))
        dskit.stand(n + 'head', 'head', (x, NK, 0))
        dskit.stand(n + 'hat', 'hat%d' % hat, (x, NK, 0), cl if hat == 1 else (1, 1, 1))
        dskit.stand(n + 'beard', 'beard%d' % beard, (x, NK, 0), hr)
        for s in (-1, 1):
            dskit.stand(n + 'arm%d' % s, 'arm', (x + s * SX, SY, 0), cl)
            dskit.stand(n + 'hand%d' % s, 'hand', (x + s * SX, SY, 0))
            dskit.stand(n + 'thigh%d' % s, 'thigh', (x + s * HX, HY, 0))
            dskit.stand(n + 'shin%d' % s, 'shin', (x + s * HX, HY - KNEE, 0))
            dskit.stand(n + 'boot%d' % s, 'boot', (x + s * HX, HY - ANKLE, 0))
        if pack:
            dskit.stand(n + 'pack', 'pack', (x, 0, 0))
            dskit.stand(n + 'tool', ('pick', 'hammer', 'axe')[k % 3], (x + SX, SY, 0))
            dskit.stand(n + 'lamp', 'lantern', (x + LAMP[0], LAMP[1], LAMP[2]))
            if k % 3:
                dskit.stand(n + 'pickBack', 'pickBack', (x, 0, 0))
            if k == 2:
                dskit.stand(n + 'ladder', 'ladderBack', (x, 0, 0))
    dskit.show('parts', False)
    dskit.show('preview', True)


def visitor(x):
    """One who has come up the road, hooded, stood at x."""
    c, h = rgb(CLOTH[7]), rgb(HAIR[1])
    for n, m, at, d in (('body', 'body', (x, 0, 0), c), ('gear', 'gear', (x, 0, 0), (1, 1, 1)), ('head', 'head', (x, NK, 0), (1, 1, 1)), ('beard', 'beard0', (x, NK, 0), h), ('hood', 'hood', (x, 0, 0), (1, 1, 1))):
        dskit.stand('v.' + n, m, at, d)
    for s in (-1, 1):
        dskit.stand('v.arm%d' % s, 'arm', (x + s * SX, SY, 0), c)
        dskit.stand('v.hand%d' % s, 'hand', (x + s * SX, SY, 0))
        dskit.stand('v.thigh%d' % s, 'thigh', (x + s * HX, HY, 0))
        dskit.stand('v.shin%d' % s, 'shin', (x + s * HX, HY - KNEE, 0))
        dskit.stand('v.boot%d' % s, 'boot', (x + s * HX, HY - ANKLE, 0))


def export():
    root = os.path.dirname(os.path.dirname(HERE))
    return dskit.export(os.path.join(root, 'src', 'art', 'models', 'dwarf.bin'))


if __name__ == '__main__':
    dskit.studio()
    build()
    print(export())
