# The goblins of the woods, who come for the gold: the same pieces, about the same joints, as
# `src/art/goblin.ts` names them - and at the size they are drawn, a head and more over a dwarf. Gaunt and
# bent, long in the arm, clawed; ash-grey of skin, with eyes like embers. No two of a band need be alike:
# there are three bodies (starved and bare, with a ridge of bone down its back; in scraps of black iron; in a
# ragged cloak), three heads (bare, scarred and crested; in an iron helm with a spike; under a horned beast's
# skull) and three things to kill with (a cleaver, a club full of nails, a hooked blade), and the game puts
# one of each together for every goblin. Writes src/art/models/goblin.bin.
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
from dwarf import ang, band, blade, tri  # noqa: E402

GROUP = 'goblin'
# Where the joints are, from the feet, in metres: it stands two metres and a hand when it stands up straight -
# which it never does.
J = dict(shoulderX=0.37, shoulderY=1.41, hipX=0.17, hipY=0.76, neckY=1.5)
KINDS = 3

# Its skin is the colour of ash on a cold hearth, with a little green in it; each takes a shade of its own over that.
skin = Skin(0x626b50, rough=0.8, edge=0.6)
skin_d = Skin(0x454c3a, rough=0.8, edge=0.6)
skin_p = Skin(0x7d8468, rough=0.8, edge=0.6)
# Where the bone shows through it.
gaunt = Skin(0x727a5e, rough=0.8, edge=0.6)
scar = Skin(0x8a6e62, rough=0.7, edge=0.3)
bone = Skin(0xd2c8aa, rough=0.6)
bone_d = Skin(0x9a8f74, rough=0.7)
hide = Skin(0x3c2b1e, rough=0.95)
hide_d = Skin(0x251a13, rough=0.95)
fur = Skin(0x2a2420, rough=1.0)
cloak = Skin(0x2c241c, rough=1.0)
rope = Skin(0x7c6e4c, rough=0.95)
claw = Skin(0x1f1d1a, rough=0.45)
tooth = Skin(0xd9d0b0, rough=0.5)
iron = Skin(0x2b2e33, metal=0.8, rough=0.55, vary=0.1)
rust = Skin(0x5a3a28, metal=0.5, rough=0.8, vary=0.1)
keen = Skin(0x8a9098, metal=0.9, rough=0.3)
wood = Skin(0x3a2a1c, rough=0.9, vary=0.08)
sackcloth = Skin(0x6a5f48, rough=0.95)
eye = Skin(0xff6a1e, glow=2.2, edge=0, ao=0)
blind = Skin(0xb9b6a4, rough=0.4, edge=0, ao=0)
dark = Skin(0x120d0a, edge=0, ao=0)
coin = Skin(0xf0c040, metal=0.9, rough=0.3, glow=0.12)
TAU = math.tau
X90 = math.pi / 2


def P(name, pieces, **kw):
    return part('goblin.' + name, pieces, group=GROUP, **kw)


# ---- the trunk ----------------------------------------------------------------------------------------------

def trunk():
    """What all three have under what they wear: narrow hips, a waist pinched in with hunger, a deep chest, and a hump of back behind the shoulders."""
    ps = []
    t = loft(
        [(0.66, 0.15, 0.125, 0, 0.0), (0.78, 0.2, 0.16, 0, 0.0), (0.95, 0.165, 0.135, 0, 0.02), (1.12, 0.235, 0.2, 0, 0.03),
         (1.28, 0.3, 0.215, 0, -0.01), (1.42, 0.3, 0.17, 0, -0.09), (1.52, 0.15, 0.12, 0, -0.06)],
        skin, seg=16, steps=3,
    )
    t.tint(0x7d8468, 0.6, lambda v: (v[:, 2] - 0.1) / 0.12 * (v[:, 1] < 1.2))
    t.tint(0x454c3a, 0.7, lambda v: (-0.08 - v[:, 2]) / 0.12)
    ps.append(t.grad(0.82, 1.0))
    ps.append(ball(0.21, skin_d, sub=2).scale(1.35, 0.8, 0.95).at(0, 1.4, -0.14))
    # The collar bones stand out under the skin.
    for s in (-1, 1):
        ps.append(tube([(s * 0.04, 1.405, 0.105), (s * 0.17, 1.435, 0.08), (s * 0.31, 1.445, 0.0)], [0.012, 0.016, 0.012], gaunt, sides=5, steps=2).soft(60))
        # The shoulders: knobs of bone for the arms to hang from.
        ps.append(ball(0.098, skin_d, sub=2).soft(70).scale(0.92, 0.86, 0.95).at(s * (J['shoulderX'] - 0.012), J['shoulderY'], -0.025))
    return ps


def ribs():
    """Every one of them to be counted, and the pit under them."""
    ps = []
    for i in range(4):
        y = 1.235 - i * 0.062
        w = 1 - i * 0.07
        for s in (-1, 1):
            ps.append(tube([(s * 0.03, y + 0.016, 0.234), (s * 0.13 * w, y - 0.014, 0.212), (s * 0.218 * w, y - 0.062, 0.132)], [0.01, 0.013, 0.008], gaunt, sides=5, steps=3).soft(60))
    ps.append(tube([(0, 1.3, 0.218), (0, 1.03, 0.232)], 0.011, gaunt, sides=5, steps=1).soft(60))
    ps.append(ball(0.07, Skin(0x3a4032, edge=0), sub=1).soft(70).scale(1.3, 1, 0.4).at(0, 0.97, 0.15))
    return ps


def spine(n=7, big=1.0, sk=bone_d):
    """A ridge of bone down the hump: each spur points up and back."""
    ps = []
    back = [(1.5, -0.2), (1.42, -0.27), (1.32, -0.255), (1.22, -0.215), (1.12, -0.18), (1.02, -0.145), (0.93, -0.125)]
    for i, (y, z) in enumerate(back[:n]):
        h = (0.13 - abs(i - 1.5) * 0.014) * big
        ps.append(cone(0.034 * big, h, sk, seg=5).rot('x', -1.05 - i * 0.07).at(0, y + h * 0.2, z - h * 0.32))
    return ps


def wrap(tone=hide):
    """Hide about its hips, ragged at the foot, and dark under it."""
    w = loft([(0.56, 0.215, 0.175, 0, 0.0), (0.7, 0.218, 0.178, 0, 0.0), (0.84, 0.205, 0.168, 0, 0.008), (0.93, 0.182, 0.15, 0, 0.018)], tone, seg=22, steps=2, caps='none')

    def rag(v):
        t = np.clip((0.76 - v[:, 1]) / 0.2, 0, 1)
        v[:, 1] -= (0.13 * tri(ang(v) * 7 + 0.5) - 0.03) * t
        k = 1 + 0.06 * (tri(ang(v) * 11) - 0.5) * t
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    ps = [w.warp(rag).grad(0.7, 1.0).tint(0x251a13, 0.6, lambda v: tri(ang(v) * 5 + 1.0) * 0.8)]
    ps.append(loft([(0.62, 0.19, 0.15, 0, 0.0), (0.64, 0.205, 0.165, 0, 0.0)], dark, seg=12, steps=1))
    return ps


def skull_trophy(x, y, z, r=0.062):
    """Somebody's, on a thong."""
    ps = [ball(r, bone, sub=2).scale(0.92, 1, 1.02).at(x, y, z)]
    ps.append(box(r * 1.1, r * 0.6, r * 0.9, bone_d, bevel=r * 0.15).at(x, y - r * 0.85, z + r * 0.12))
    for s in (-1, 1):
        ps.append(ball(r * 0.3, dark, sub=1).scale(1, 1, 0.6).at(x + s * r * 0.4, y - r * 0.1, z + r * 0.86))
    ps.append(box(r * 0.16, r * 0.3, r * 0.1, dark).at(x, y - r * 0.48, z + r * 0.92))
    return ps


def make_body0():
    """The starved one: nothing on it but a rag of hide and what it has taken off the dead."""
    ps = trunk() + ribs() + spine() + wrap()
    # A flap of hide hangs before it, torn to a point.
    flap = blade([(-0.1, 0.9, 0.008), (0.1, 0.9, 0.008), (0.085, 0.64, 0.008), (0.105, 0.52, 0.006), (0.035, 0.4, 0.004), (-0.02, 0.5, 0.006), (-0.085, 0.45, 0.004), (-0.075, 0.64, 0.008)], hide_d)
    ps.append(flap.rot('y', X90).at(0, 0, 0.185))
    ps.append(torus(0.2, 0.02, rope, seg=18, sides=5).scale(1, 1, 0.82).at(0, 0.9, 0.014))
    ps.append(ball(0.034, rope, sub=1).soft(70).at(0.12, 0.9, 0.155))
    # A skull at its hip, and a thigh bone thrust through the rope.
    ps.append(tube([(0.17, 0.9, 0.12), (0.185, 0.83, 0.135)], 0.008, rope, sides=4, steps=1))
    ps += skull_trophy(0.19, 0.76, 0.14)
    ends = ((-0.2, 0.78, 0.13), (-0.13, 0.98, 0.19))
    ps.append(tube(list(ends), 0.016, bone, sides=5, steps=1))
    for e in ends:
        for k in (-1, 1):
            ps.append(ball(0.024, bone, sub=1).soft(70).at(e[0] + k * 0.014, e[1], e[2] + k * 0.006))
    return P('body0', ps, ao=(0.4, 0.65), edge=0.3)


def make_body1():
    """The ironclad: scraps of black iron, strapped and riveted on - a spiked shoulder, a plate for its chest, and chain between."""
    ps = trunk() + spine(n=3, big=0.7, sk=skin_d)[1:] + wrap(hide_d)
    # The plate on its chest: beaten to the curve of it, dented, with a ridge down its middle.
    plate = box(0.36, 0.3, 0.026, iron, bevel=0.008, seg=4)
    plate.warp(lambda v: np.stack([v[:, 0], v[:, 1] - 0.05 * np.abs(v[:, 0]), v[:, 2] - 1.45 * v[:, 0] ** 2 + 0.012 * np.cos(v[:, 0] * 50) * (np.abs(v[:, 0]) < 0.03)], axis=1))
    ps.append(plate.rot('x', -0.06).at(0, 1.215, 0.268).tint(0x5a3a28, 0.5, lambda v: tri(v[:, 0] * 60 + v[:, 1] * 35) * (v[:, 1] < 1.14)))
    for sx in (-1, 1):
        for y in (1.1, 1.31):
            ps.append(ball(0.014, rust, sub=1).soft(70).at(sx * 0.14, y, 0.256))
    # A smaller one hangs below it on two rings.
    low = box(0.24, 0.17, 0.022, rust, bevel=0.006, seg=3)
    low.warp(lambda v: np.stack([v[:, 0], v[:, 1] - 0.09 * np.abs(v[:, 0]), v[:, 2] - 2.2 * v[:, 0] ** 2], axis=1))
    ps.append(low.rot('x', 0.1).at(0, 0.975, 0.2))
    for sx in (-1, 1):
        ps.append(torus(0.022, 0.006, iron, seg=8, sides=4).rot('z', X90).at(sx * 0.075, 1.065, 0.235))
    # Straps: round the chest, and over the shoulder.
    ps.append(band(1.09, 1.135, 0.244, 0.208, hide_d, cz=0.028, seg=20))
    ps.append(tube([(0.3, 1.38, 0.1), (0.33, 1.47, -0.02), (0.29, 1.4, -0.2), (0.2, 1.14, -0.19)], 0.03, hide_d, sides=4, steps=3, squash=0.4, up=(1, 0.4, 0)))
    ps.append(tube([(-0.3, 1.45, 0.02), (-0.24, 1.41, 0.12), (-0.15, 1.35, 0.215)], 0.026, hide_d, sides=4, steps=2, squash=0.4, up=(0, 0.4, 1)))
    # A lesser plate on its back, over the hump, on the same straps.
    back = box(0.3, 0.22, 0.024, rust, bevel=0.008, seg=3)
    back.warp(lambda v: np.stack([v[:, 0], v[:, 1] - 0.06 * np.abs(v[:, 0]), v[:, 2] + 1.3 * v[:, 0] ** 2], axis=1))
    ps.append(back.rot('x', 0.28).at(0, 1.33, -0.285))
    for sx in (-1, 1):
        ps.append(ball(0.014, iron, sub=1).soft(70).at(sx * 0.11, 1.38, -0.285))
    # The shoulder piece, on its left: a bowl of iron with a rim, and three spikes out of it.
    ps.append(ball(0.155, iron, sub=2).scale(1.15, 0.78, 1.12).at(0.4, 1.47, -0.03))
    ps.append(torus(0.16, 0.016, rust, seg=14, sides=4).scale(1.15, 1, 1.12).rot('z', -0.25).at(0.395, 1.41, -0.03))
    for a, tilt, h in ((0.0, -0.75, 0.17), (1.3, -0.5, 0.13), (-1.3, -0.5, 0.13)):
        sp = cone(0.032, h, iron, seg=5).at(0, h / 2, 0).rot('z', tilt).rot('y', a * 0.5)
        ps.append(sp.at(0.43 + 0.03 * math.cos(a), 1.55, -0.03 + 0.09 * math.sin(a)))
    # Chain from it to the plate.
    for i in range(6):
        t = i / 5
        x, y, z = 0.31 - t * 0.17, 1.4 - t * 0.06 - math.sin(t * math.pi) * 0.035, 0.1 + t * 0.14
        ps.append(torus(0.02, 0.006, rust if i % 2 else iron, seg=7, sides=4).rot('x', X90 if i % 2 else 0.3).rot('y', 0.6).at(x, y, z))
    # A belt, a plate of iron for its buckle with a spike in it; and strips of hide hung from it, studded.
    ps.append(band(0.86, 0.935, 0.207, 0.172, hide, cz=0.01, seg=20))
    ps.append(box(0.1, 0.1, 0.024, iron, bevel=0.008).at(0, 0.895, 0.188))
    ps.append(cone(0.022, 0.07, iron, seg=5).rot('x', X90).at(0, 0.895, 0.23))
    for i in range(9):
        a = i / 9 * TAU + 0.35
        x, z = math.cos(a) * 0.222, math.sin(a) * 0.184
        h = 0.26 + (i * 7 % 3) * 0.04
        strip = box(0.105, h, 0.018, hide if i % 2 else hide_d, bevel=0.004).at(0, -h / 2, 0)
        ps.append(strip.rot('x', 0.05).rot('y', X90 - a).at(x, 0.87, z))
        for k in (0.3, 0.7):
            ps.append(ball(0.012, iron, sub=1).soft(70).at(x * 1.06, 0.87 - h * k, z * 1.06))
    return P('body1', ps, ao=(0.4, 0.65), edge=0.3)


def make_body2():
    """The skulker: a cloak of black hide from its shoulders to its knees, in tatters, fur at the neck of it, and a string of teeth."""
    ps = trunk() + ribs() + wrap(hide)
    # The cloak: it hangs from the hump, clear of the back, and its hem is rags.
    c = loft(
        [(0.42, 0.3, 0.11, 0, -0.27), (0.62, 0.33, 0.13, 0, -0.25), (0.9, 0.35, 0.16, 0, -0.2), (1.2, 0.37, 0.2, 0, -0.14), (1.4, 0.37, 0.215, 0, -0.1), (1.5, 0.27, 0.17, 0, -0.08)],
        cloak, seg=24, steps=3,
    )

    def rag(v):
        t = np.clip((0.78 - v[:, 1]) / 0.3, 0, 1)
        v[:, 1] -= (0.24 * tri(ang(v) * 9 + 0.8) - 0.07) * t
        k = 1 + 0.07 * (tri(ang(v) * 13) - 0.5) * t
        v[:, 0] *= k
        return v

    ps.append(c.warp(rag).grad(0.62, 1.0).tint(0x3c2b1e, 0.7, lambda v: tri(ang(v) * 6 + 2.0) * 0.9))
    # Fur at the neck: a ruff of it, from shoulder to shoulder behind.
    rng = np.random.default_rng(11)
    for i in range(11):
        a = -0.45 + i / 10 * (math.pi + 0.9)
        x, z = math.cos(a) * 0.31, -0.06 - math.sin(a) * 0.2
        lump = ball(0.085 + rng.random() * 0.03, fur, sub=1).soft(40).scale(1.1, 0.8 + rng.random() * 0.3, 1.1)
        lump.v += (rng.random(lump.v.shape) - 0.5) * 0.025
        ps.append(lump.at(x, 1.47 + rng.random() * 0.03, z).tone(0.85 + rng.random() * 0.4))
    # A thong across its chest, and the teeth of what it has eaten hung on it.
    path = [(-0.24, 1.43, 0.09), (-0.13, 1.3, 0.2), (0, 1.25, 0.236), (0.13, 1.3, 0.2), (0.24, 1.43, 0.09)]
    ps.append(tube(path, 0.009, rope, sides=4, steps=3))
    for x, y, z, h in ((-0.15, 1.31, 0.19, 0.06), (-0.075, 1.265, 0.226, 0.075), (0, 1.245, 0.24, 0.1), (0.075, 1.265, 0.226, 0.075), (0.15, 1.31, 0.19, 0.06)):
        ps.append(cone(0.016, h, tooth, seg=5).rot('x', math.pi - 0.12).at(x, y - h / 2, z + 0.006))
    ps.append(torus(0.198, 0.018, rope, seg=18, sides=5).scale(1, 1, 0.82).at(0, 0.9, 0.014))
    # A pouch at its belt.
    ps.append(ball(0.07, hide_d, sub=2).scale(1, 1.1, 0.8).at(-0.15, 0.8, 0.15))
    ps.append(torus(0.03, 0.008, rope, seg=8, sides=4).at(-0.15, 0.865, 0.15))
    return P('body2', ps, ao=(0.4, 0.65), edge=0.3)


# ---- the head -------------------------------------------------------------------------------------------------

def jaw():
    """Under any of the three faces: a neck, a jaw thrust out past the mouth, and what stands up out of it."""
    ps = [tube([(0, -0.06, -0.05), (0, 0.13, 0.07)], 0.1, skin_d, sides=8, steps=1)]
    j = box(0.31, 0.11, 0.27, skin_d, bevel=0.04, seg=2)
    j.warp(lambda v: np.stack([v[:, 0] * (1 - 0.25 * np.clip((v[:, 2] - 0.02) / 0.12, 0, 1)), v[:, 1], v[:, 2]], axis=1))
    ps.append(j.at(0, 0.105, 0.3))
    ps.append(box(0.21, 0.034, 0.05, dark).at(0, 0.165, 0.408))
    for s in (-1, 1):
        # Two tusks, and lesser teeth between them - no two of a length.
        ps.append(cone(0.026, 0.12, tooth, seg=5).rot('z', -s * 0.16).at(s * 0.105, 0.2, 0.41))
        ps.append(cone(0.014, 0.05, tooth, seg=4).at(s * 0.055, 0.176, 0.428))
        ps.append(cone(0.012, 0.036, tooth, seg=4).at(s * 0.02, 0.17, 0.432))
    return ps


def ears(y=0.28, z=0.1, x=0.2, back=0.75, up=0.5, size=1.0):
    """Long, swept back, and torn at their edges: one more than the other."""
    ps = []
    for s in (-1, 1):
        out = [(0.0, -0.06, 0.03), (0.12, -0.085, 0.022), (0.24, -0.065, 0.014), (0.34, -0.015, 0.008), (0.42, 0.075, 0.004), (0.31, 0.055, 0.008)]
        if s > 0:
            out += [(0.27, 0.085, 0.009), (0.235, 0.035, 0.01), (0.2, 0.09, 0.011), (0.16, 0.045, 0.013)]
        else:
            out += [(0.2, 0.08, 0.011)]
        out += [(0.08, 0.075, 0.02), (0.0, 0.055, 0.03)]
        ear = blade(out, skin)
        inner = blade([(0.03, -0.04, 0.032), (0.12, -0.055, 0.024), (0.23, -0.04, 0.016), (0.32, 0.02, 0.01), (0.13, 0.03, 0.022), (0.03, 0.03, 0.032)], Skin(0x4e4236, edge=0.3))
        for e in (ear, inner):
            e.scale(size).rot('y', X90).rot('z', up).rot('y', -back)
            if s < 0:
                e.scale(-1, 1, 1)
            e.at(s * x, y, z)
            ps.append(e)
        ps.append(ball(0.055, skin_d, sub=1).soft(70).at(s * (x + 0.012), y - 0.005, z - 0.005))
    return ps


def face(blind_eye=False):
    """The skull and what is in the front of it: a brow drawn down to the middle, eyes deep under it, a flat nose, gaunt cheeks."""
    ps = []
    sk = ball(0.2, skin, sub=2).scale(1.12, 0.85, 1.2).at(0, 0.26, 0.15)
    sk.tint(0x454c3a, 0.55, lambda v: (0.2 - v[:, 1]) / 0.12)
    ps.append(sk)
    ps.append(tube([(-0.21, 0.325, 0.25), (-0.115, 0.352, 0.365), (0, 0.318, 0.395), (0.115, 0.352, 0.365), (0.21, 0.325, 0.25)], [0.03, 0.046, 0.04, 0.046, 0.03], skin_d, sides=6, steps=2))
    # The nose: short, flat, two slits.
    ps.append(tube([(0, 0.305, 0.39), (0, 0.262, 0.44), (0, 0.215, 0.44)], [0.034, 0.042, 0.03], skin, sides=6, steps=2))
    for s in (-1, 1):
        ps.append(box(0.012, 0.03, 0.012, dark).rot('z', s * 0.5).at(s * 0.02, 0.226, 0.468))
        ps.append(ball(0.052, skin_d, sub=1).soft(70).scale(1, 0.8, 1).at(s * 0.175, 0.235, 0.3))
        # Eyes like embers, far back under the brow, and slanted.
        ps.append(ball(0.052, Skin(0x1c2016, edge=0), sub=1).soft(70).scale(1.05, 0.75, 0.6).at(s * 0.1, 0.288, 0.36))
        lit = blind if blind_eye and s > 0 else eye
        ps.append(ball(0.027, lit, sub=2).scale(1.25, 0.55, 0.7).rot('z', s * 0.32).at(s * 0.1, 0.286, 0.385))
        if lit is eye:
            ps.append(box(0.008, 0.02, 0.01, Skin(0x2a0c04, edge=0, ao=0)).at(s * 0.1, 0.286, 0.404))
    return ps


def make_head0():
    """Bare: a crest of bone over its skull, one eye put out long ago and the scar of it down its face."""
    ps = jaw() + face(blind_eye=True) + ears()
    for i in range(6):
        a = -0.45 + i * 0.42
        h = 0.11 - abs(i - 1.5) * 0.013
        y, z = 0.26 + 0.17 * math.cos(a), 0.15 - 0.24 * math.sin(a)
        ps.append(cone(0.032, h, bone_d, seg=5).at(0, h * 0.42, 0).rot('x', -a - 0.25).at(0, y, z))
    ps.append(tube([(0.155, 0.39, 0.3), (0.115, 0.33, 0.385), (0.09, 0.255, 0.4), (0.075, 0.19, 0.395)], 0.011, scar, sides=4, steps=3))
    for x, y, z in ((-0.13, 0.4, 0.16), (-0.18, 0.2, 0.26), (0.06, 0.425, 0.1), (-0.05, 0.36, 0.33)):
        ps.append(ball(0.017, skin_p, sub=1).soft(70).at(x, y, z))
    return P('head0', ps, ao=(0.3, 0.6), edge=0.3)


def make_head1():
    """In a pot of black iron with a slit to see out of, a bar down its nose, and a spike on the top."""
    ps = jaw() + ears(y=0.19, z=0.08, x=0.215, back=0.8, up=0.28, size=0.9)
    cap = ball(0.215, iron, sub=2).scale(1.15, 0.82, 1.2).at(0, 0.3, 0.14)
    cap.tint(0x5a3a28, 0.55, lambda v: tri(v[:, 0] * 37 + v[:, 2] * 23) * (v[:, 1] < 0.26))
    ps.append(cap)
    # What of its face shows under the rim: gaunt cheeks, and the end of its nose.
    ps.append(ball(0.17, skin, sub=2).scale(1.2, 0.7, 1.2).at(0, 0.2, 0.19))
    ps.append(tube([(0, 0.25, 0.41), (0, 0.215, 0.44)], [0.04, 0.03], skin, sides=6, steps=1))
    # The rim, turned out; the slit, and the fire in it.
    ps.append(torus(0.222, 0.018, rust, seg=18, sides=4).scale(1.15, 1, 1.2).at(0, 0.215, 0.14))
    ps.append(box(0.36, 0.04, 0.06, dark).at(0, 0.292, 0.372))
    for s in (-1, 1):
        ps.append(ball(0.026, eye, sub=2).scale(1.3, 0.5, 0.6).rot('z', s * 0.3).at(s * 0.1, 0.292, 0.392))
        # Plates over its cheeks, hung from the rim.
        ch = box(0.02, 0.14, 0.14, iron, bevel=0.006).rot('z', s * 0.14)
        ps.append(ch.at(s * 0.222, 0.165, 0.27))
        ps.append(ball(0.013, rust, sub=1).soft(70).at(s * 0.236, 0.2, 0.28))
    ps.append(box(0.05, 0.2, 0.026, iron, bevel=0.006).rot('x', -0.1).at(0, 0.27, 0.402))
    # A ridge over the crown, riveted, and the spike - bent back, as it was bent when it was taken.
    ps.append(tube([(0, 0.335, 0.39), (0, 0.455, 0.27), (0, 0.478, 0.13), (0, 0.44, -0.04), (0, 0.36, -0.11)], 0.018, rust, sides=4, steps=3))
    ps.append(cone(0.04, 0.16, iron, seg=6).at(0, 0.08, 0).rot('x', -0.5).at(0, 0.46, 0.1))
    for s in (-1, 1):
        for zz in (0.0, 0.14, 0.28):
            ps.append(ball(0.013, rust, sub=1).soft(70).at(s * 0.05, 0.45 - abs(zz - 0.14) * 0.16, zz))
    return P('head1', ps, ao=(0.3, 0.6), edge=0.3)


def make_head2():
    """Under the skull of a horned beast, worn for a face, in a hood of hide: its own eyes burn in the sockets."""
    ps = jaw() + ears(y=0.22, z=0.02, x=0.2, back=1.0, up=0.2, size=0.85)
    # The hood: over the crown and down the back of the neck.
    hood = ball(0.225, hide, sub=2).scale(1.16, 0.9, 1.2).at(0, 0.27, 0.1)
    hood.tint(0x251a13, 0.6, lambda v: tri(v[:, 0] * 31 + v[:, 1] * 17))
    ps.append(hood)
    ps.append(loft([(-0.08, 0.2, 0.15, 0, -0.1), (0.05, 0.22, 0.17, 0, -0.06), (0.2, 0.24, 0.2, 0, 0.0)], hide, seg=12, steps=2, caps='none'))
    ps.append(ball(0.17, skin, sub=2).scale(1.2, 0.7, 1.2).at(0, 0.2, 0.19))
    # The skull: a brow of bone, a long muzzle, holes for the eyes and the nose, and its own teeth along the edge.
    ps.append(ball(0.17, bone, sub=2).scale(1.08, 0.72, 1.0).at(0, 0.315, 0.27).tint(0x9a8f74, 0.5, lambda v: (0.3 - v[:, 1]) / 0.1))
    mz = box(0.19, 0.105, 0.26, bone, bevel=0.03, seg=2)
    mz.warp(lambda v: np.stack([v[:, 0] * (1 - 0.4 * np.clip((v[:, 2] + 0.02) / 0.15, 0, 1)), v[:, 1] - 0.12 * np.clip(v[:, 2], 0, 1), v[:, 2]], axis=1))
    ps.append(mz.at(0, 0.27, 0.43))
    ps.append(box(0.05, 0.035, 0.03, dark).at(0, 0.265, 0.552))
    ps.append(tube([(0, 0.39, 0.33), (0, 0.33, 0.5)], 0.012, bone_d, sides=4, steps=1))
    for s in (-1, 1):
        ps.append(ball(0.056, dark, sub=1).soft(70).scale(1, 0.85, 0.7).at(s * 0.092, 0.31, 0.395))
        ps.append(ball(0.022, eye, sub=2).scale(1.2, 0.6, 0.6).rot('z', s * 0.3).at(s * 0.09, 0.305, 0.4))
        for i in range(4):
            ps.append(cone(0.013, 0.045 - i * 0.006, bone_d, seg=4).rot('x', math.pi).at(s * (0.045 + i * 0.016), 0.2 - i * 0.004, 0.52 - i * 0.055))
        # The horns: out from the temples, and swept back - not up: it has roofs to go under.
        path = [(s * 0.13, 0.37, 0.22), (s * 0.27, 0.44, 0.14), (s * 0.36, 0.5, 0.0), (s * 0.37, 0.545, -0.17)]
        ps.append(tube(path, [0.052, 0.045, 0.032, 0.008], bone_d, sides=6, steps=3))
        for t, r in ((0.16, 0.054), (0.3, 0.05), (0.44, 0.044)):
            a, b = path[0], path[1]
            if t > 0.33:
                a, b, t = path[1], path[2], (t - 0.33) * 3
            else:
                t *= 3
            ps.append(torus(r, 0.008, Skin(0x6e6450, rough=0.7), seg=8, sides=4).rot('z', s * (X90 - 0.5)).at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t))
    # The thongs that hold it on.
    for s in (-1, 1):
        ps.append(tube([(s * 0.15, 0.3, 0.33), (s * 0.255, 0.27, 0.16), (s * 0.24, 0.26, -0.02)], 0.01, rope, sides=4, steps=2))
    return P('head2', ps, ao=(0.3, 0.6), edge=0.3)


# ---- limbs -----------------------------------------------------------------------------------------------------

def make_arm():
    ps = []
    # Sinew and bone, and long enough to trail its claws on the floor.
    ps.append(tube([(0, 0.0, 0), (0, -0.13, -0.012), (0, -0.36, -0.018), (0, -0.55, 0)], [0.09, 0.086, 0.062, 0.056], skin, sides=8, steps=3).soft(60))
    ps.append(ball(0.074, skin_d, sub=1).soft(70).at(0, -0.56, -0.012))
    ps.append(cone(0.03, 0.09, bone_d, seg=5).rot('x', -2.0).at(0, -0.575, -0.085))
    ps.append(tube([(0, -0.56, 0), (0, -0.68, 0.02), (0, -0.86, 0.03), (0, -1.02, 0.036)], [0.056, 0.082, 0.07, 0.058], skin, sides=8, steps=3).soft(60))
    # A cord of sinew down the upper arm.
    ps.append(tube([(0.0, -0.06, 0.07), (0.0, -0.3, 0.048), (0.0, -0.5, 0.045)], [0.02, 0.024, 0.014], skin_d, sides=4, steps=2))
    # Thongs wound about the wrist, and a band of iron above them with teeth in it.
    for i in range(4):
        ps.append(torus(0.066, 0.011, hide if i % 2 else rope, seg=8, sides=4).at(0, -0.93 - i * 0.022, 0.034))
    ps.append(cyl(0.08, 0.083, 0.075, iron, seg=8).at(0, -0.8, 0.028))
    for a in (0.0, 2.1, 4.2):
        ps.append(cone(0.02, 0.07, iron, seg=4).rot('x', X90).rot('y', a + 2.1).at(math.sin(a + 2.1) * 0.108, -0.8, 0.028 + math.cos(a + 2.1) * 0.108))
    ps.append(ball(0.105, skin_d, sub=2).scale(1, 0.85, 1.15).at(0, -1.085, 0.05))
    for x in (-0.062, 0, 0.062):
        ps.append(tube([(x, -1.12, 0.1), (x * 1.15, -1.19, 0.165), (x * 1.15, -1.27, 0.175)], [0.032, 0.026, 0.02], skin, sides=5, steps=2))
        ps.append(cone(0.02, 0.12, claw, seg=4).rot('x', math.pi - 0.3).at(x * 1.15, -1.32, 0.192))
    ps.append(cone(0.018, 0.09, claw, seg=4).rot('x', X90).at(0.0, -1.07, 0.2))
    return P('arm', ps, ao=(0.14, 0.5), edge=0.3)


def make_leg():
    ps = []
    # Bent at the knee, all string and knuckle, on a long clawed foot.
    ps.append(tube([(0, 0.02, 0.0), (0, -0.1, 0.04), (0, -0.24, 0.092), (0, -0.37, 0.135)], [0.115, 0.118, 0.092, 0.07], skin, sides=8, steps=3).soft(60))
    ps.append(ball(0.084, skin_d, sub=1).soft(70).at(0, -0.37, 0.145))
    ps.append(cone(0.028, 0.07, bone_d, seg=5).rot('x', 1.2).at(0, -0.355, 0.225))
    ps.append(tube([(0, -0.37, 0.13), (0, -0.46, 0.09), (0, -0.57, 0.068), (0, -0.675, 0.052)], [0.066, 0.082, 0.062, 0.054], skin, sides=8, steps=3).soft(60))
    for i in range(2):
        ps.append(torus(0.062, 0.012, hide if i else rope, seg=8, sides=4).at(0, -0.6 - i * 0.026, 0.064 - i * 0.004))
    foot = loft([(-0.76, 0.075, 0.16, 0, 0.11, 3), (-0.735, 0.086, 0.172, 0, 0.11, 3), (-0.7, 0.076, 0.152, 0, 0.092, 2.6), (-0.662, 0.05, 0.08, 0, 0.05, 2.2)], skin_d, seg=10, steps=2)
    ps.append(foot)
    # A spur at the heel.
    ps.append(cone(0.02, 0.07, claw, seg=4).rot('x', -X90 - 0.3).at(0, -0.71, -0.07))
    for x in (-0.05, 0, 0.05):
        ps.append(ball(0.031, skin_d, sub=1).soft(70).scale(1, 0.8, 1.3).at(x, -0.733, 0.272))
        ps.append(cone(0.019, 0.085, claw, seg=4).rot('x', X90 + 0.2).at(x, -0.74, 0.332))
    return P('leg', ps, ao=(0.14, 0.5), edge=0.3)


# ---- what it kills with: about the shoulder of the arm that holds it, its grip in the fist ----------------------

HAND = -1.1


def grip(z0=-0.05, z1=0.17, r=0.024):
    ps = [cyl(r, r * 1.08, z1 - z0, hide_d, seg=6).rot('x', X90).at(0, HAND, (z0 + z1) / 2)]
    n = 5
    for i in range(n):
        ps.append(torus(r + 0.004, 0.007, rope if i % 2 else hide, seg=6, sides=4).rot('x', X90).at(0, HAND, z0 + 0.02 + i * (z1 - z0 - 0.04) / (n - 1)))
    return ps


def held(ps, up=0.42):
    """What is in the fist is carried with its end up from the line of the arm: so that it clears the ground as the arm hangs."""
    for p in ps:
        p.at(0, -HAND, -0.06).rot('x', -up).at(0, HAND, 0.06)
    return ps


def make_weapon0():
    """A cleaver: broad, black, heavier at its end than at the hand, with a beak to it and a notch out of its back."""
    y = HAND
    ps = grip()
    ps.append(box(0.11, 0.034, 0.03, iron, bevel=0.006).at(0, y, 0.19))
    out = [(0.2, y - 0.036, 0.012), (0.45, y - 0.06, 0.012), (0.7, y - 0.078, 0.01), (0.84, y - 0.03, 0.006), (0.89, y + 0.065, 0.003), (0.8, y + 0.105, 0.008),
           (0.72, y + 0.08, 0.01), (0.67, y + 0.118, 0.01), (0.61, y + 0.072, 0.011), (0.45, y + 0.062, 0.012), (0.2, y + 0.036, 0.012)]
    ps.append(blade(out, iron).tint(0x5a3a28, 0.5, lambda v: tri(v[:, 2] * 41 + v[:, 1] * 29) * (v[:, 1] > y)))
    edge = [(0.2, y - 0.036, 0.008), (0.45, y - 0.06, 0.008), (0.7, y - 0.078, 0.007), (0.84, y - 0.03, 0.004), (0.875, y - 0.02, 0.001), (0.72, y - 0.108, 0.001), (0.45, y - 0.09, 0.001), (0.2, y - 0.058, 0.001)]
    ps.append(blade(edge, keen))
    ps.append(ball(0.02, dark, sub=1).scale(0.4, 1, 1).at(0, y + 0.03, 0.74))
    return P('weapon0', held(ps), ao=None, edge=0.4)


def make_weapon1():
    """A club: a root with the knot left on it, bound with iron and driven full of nails."""
    y = HAND
    ps = grip(-0.08, 0.16, 0.026)
    ps.append(tube([(0, y, 0.14), (0, y + 0.01, 0.42), (0, y + 0.03, 0.62), (0, y + 0.035, 0.8)], [0.028, 0.04, 0.074, 0.06], wood, sides=7, steps=3))
    ps.append(ball(0.034, wood, sub=1).soft(70).at(0, y, -0.09))
    for z, r in ((0.5, 0.055), (0.74, 0.07)):
        ps.append(torus(r, 0.01, iron, seg=8, sides=4).rot('x', X90).at(0, y + 0.02 + (z - 0.5) * 0.06, z))
    rng = np.random.default_rng(3)
    for i in range(11):
        a = i * 2.4
        z = 0.54 + (i % 6) * 0.046
        h = 0.085 + rng.random() * 0.04
        sp = cone(0.016, h, iron if i % 3 else rust, seg=4).at(0, h / 2 + 0.05, 0).rot('z', a)
        ps.append(sp.rot('x', (rng.random() - 0.5) * 0.5).at(0, y + 0.03, z))
    ps.append(cone(0.03, 0.12, iron, seg=5).rot('x', X90).at(0, y + 0.036, 0.86))
    return P('weapon1', held(ps), ao=None, edge=0.4)


def make_weapon2():
    """A hooked blade: long, thin, and bent round at its end like a reaping hook, with a spike out of its back."""
    y = HAND
    ps = grip()
    ps.append(box(0.09, 0.03, 0.03, iron, bevel=0.006).at(0, y, 0.19))
    out = [(0.2, y - 0.03, 0.01), (0.5, y - 0.046, 0.01), (0.72, y - 0.02, 0.009), (0.87, y + 0.075, 0.008), (0.915, y + 0.2, 0.006), (0.85, y + 0.32, 0.002),
           (0.835, y + 0.2, 0.006), (0.78, y + 0.105, 0.008), (0.66, y + 0.046, 0.009), (0.5, y + 0.03, 0.01),
           (0.42, y + 0.03, 0.01), (0.38, y + 0.12, 0.003), (0.33, y + 0.03, 0.01), (0.2, y + 0.03, 0.01)]
    ps.append(blade(out, iron).tint(0x5a3a28, 0.45, lambda v: tri(v[:, 2] * 37 + v[:, 1] * 31) * (v[:, 2] < 0.6)))
    edge = [(0.5, y + 0.03, 0.005), (0.66, y + 0.046, 0.005), (0.78, y + 0.105, 0.004), (0.835, y + 0.2, 0.003), (0.85, y + 0.32, 0.001), (0.8, y + 0.2, 0.001), (0.75, y + 0.13, 0.001), (0.65, y + 0.075, 0.001), (0.5, y + 0.055, 0.001)]
    ps.append(blade(edge, keen))
    return P('weapon2', held(ps), ao=None, edge=0.4)


def make_sack():
    ps = []
    # Full, tied at the neck, and slung high on its back; coins show at the mouth of it.
    rng = np.random.default_rng(5)
    bag = ball(0.3, sackcloth, sub=2).scale(1, 1.1, 0.88)
    bag.v += (rng.random(bag.v.shape) - 0.5) * 0.03
    ps.append(bag.at(0, 1.36, -0.46).grad(0.8, 1.05))
    low = ball(0.2, sackcloth, sub=2)
    low.v += (rng.random(low.v.shape) - 0.5) * 0.024
    ps.append(low.at(0.03, 1.18, -0.48).tone(0.9))
    ps.append(loft([(1.6, 0.13, 0.13, 0, -0.42), (1.645, 0.075, 0.075, 0, -0.41), (1.705, 0.112, 0.112, 0, -0.41), (1.72, 0.105, 0.105, 0, -0.41)], sackcloth, seg=10, steps=2, caps='none'))
    ps.append(cyl(0.094, 0.094, 0.018, Skin(0xb8860b, metal=0.8, rough=0.4), seg=10).at(0, 1.71, -0.41))
    ps.append(torus(0.082, 0.018, rope, seg=10, sides=4).at(0, 1.645, -0.41))
    ps.append(tube([(0.09, 1.655, -0.35), (0.17, 1.62, -0.17), (0.18, 1.5, 0.03)], 0.018, rope, sides=5, steps=2))
    # A patch, sewn on.
    ps.append(box(0.15, 0.135, 0.03, Skin(0x4e4636, rough=0.95), bevel=0.008).rot('x', 0.1).rot('z', 0.2).at(-0.045, 1.38, -0.722))
    for i, (x, yy, z) in enumerate(((-0.03, 1.722, -0.41), (0.045, 1.72, -0.39), (0.0, 1.728, -0.45), (0.05, 1.72, -0.44), (-0.05, 1.72, -0.375))):
        ps.append(cyl(0.034, 0.034, 0.012, coin, seg=8).rot('x', 0.5 - i * 0.25).rot('z', i * 0.3 - 0.4).at(x, yy + 0.012, z))
    return P('sack', ps, ao=(0.4, 0.6), edge=0.3)


MAKERS = [make_body0, make_body1, make_body2, make_head0, make_head1, make_head2, make_arm, make_leg, make_weapon0, make_weapon1, make_weapon2, make_sack]


def build():
    dskit.clear(GROUP)
    return {ob.name: len(ob.data.polygons) for ob in (m() for m in MAKERS)}


# As the game stands one that is doing nothing: bent forward from the feet, its arms hung a little before it.
LEAN = 0.3


def figure(n, x, body, head, weapon, shade=0xffffff, sack=False, lean=LEAN, arm=(0.25, 0.25), group='preview'):
    """One goblin as the game puts it together and stands it: bent forward about its feet."""
    d = dwarf.rgb(shade)
    c, s = math.cos(lean), math.sin(lean)

    def at(px, py, pz):
        return (x + px, py * c - pz * s, py * s + pz * c)

    dskit.stand(n + 'body', 'goblin.body%d' % body, at(0, 0, 0), d, turn=(lean, 0, 0), group=group)
    dskit.stand(n + 'head', 'goblin.head%d' % head, at(0, J['neckY'], 0.02), d, turn=(lean - 0.2, 0, 0), group=group)
    for k, side in enumerate((-1, 1)):
        dskit.stand(n + 'arm%d' % side, 'goblin.arm', at(side * J['shoulderX'], J['shoulderY'], 0), d, turn=(lean + arm[k], 0, 0), group=group)
        dskit.stand(n + 'leg%d' % side, 'goblin.leg', at(side * J['hipX'], J['hipY'], 0), d, turn=(lean - lean * 0.6, 0, 0), group=group)
    dskit.stand(n + 'weapon', 'goblin.weapon%d' % weapon, at(J['shoulderX'], J['shoulderY'], 0), turn=(lean + arm[1], 0, 0), group=group)
    if sack:
        dskit.stand(n + 'sack', 'goblin.sack', at(0, 0, 0), turn=(lean - 0.1, 0, 0), group=group)


def lineup(x0=0.0, gap=1.5, group='preview'):
    """Three of a band side by side: one of each body, head and weapon, each in a shade of its own."""
    for k, sh in enumerate((0xffffff, 0xd8d0c0, 0xc6d2c0)):
        figure('g%d.' % k, x0 + k * gap, k, k, k, sh, sack=k == 2, group=group)
    dskit.show(GROUP, False)


def export():
    root = os.path.dirname(os.path.dirname(HERE))
    return dskit.export(os.path.join(root, 'src', 'art', 'models', 'goblin.bin'), group=GROUP, strip='goblin.')
