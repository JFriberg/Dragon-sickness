# The small folk of the woods, who come for the gold: the same pieces, about the same joints, as
# `src/art/goblin.ts` names them. Bent over, long in the arm, with a great flat head and ears that stand out
# to either side of it - the outline they are known by - and eyes that shine. Writes src/art/models/goblin.bin.
import math
import os
import sys
import importlib

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import dwarf  # noqa: E402

from dskit import Skin, ball, box, cone, cyl, loft, part, rock, torus, tube  # noqa: E402
from dwarf import ang, band, blade, tri  # noqa: E402

GROUP = 'goblin'
J = dict(shoulderX=0.21, shoulderY=0.56, hipX=0.1, hipY=0.3, neckY=0.6)

# Its skin is the colour of lichen on a stone; each takes a shade of its own over that.
skin = Skin(0x7f8c58, rough=0.8, edge=0.6)
skin_d = Skin(0x5f6b43, rough=0.8, edge=0.6)
skin_p = Skin(0x97a36c, rough=0.8, edge=0.6)
hide = Skin(0x4a3524, rough=0.95)
hide_d = Skin(0x33241a, rough=0.95)
rope = Skin(0x9a8a5e, rough=0.95)
claw = Skin(0x2c2a26, rough=0.5)
tooth = Skin(0xe6dfc4, rough=0.5)
iron = Skin(0x3c4046, metal=0.8, rough=0.5)
cloth = Skin(0x8f8160, rough=0.95)
eye = Skin(0xffd95a, glow=1.6, edge=0, ao=0)
coin = Skin(0xf0c040, metal=0.9, rough=0.3, glow=0.12)
TAU = math.tau


def P(name, pieces, **kw):
    return part('goblin.' + name, pieces, group=GROUP, **kw)


def make_body():
    ps = []
    # The trunk: bent forward from the hips, a hump of back behind the shoulders and a round belly before.
    trunk = loft(
        [(0.2, 0.12, 0.11, 0, 0.0), (0.28, 0.185, 0.165, 0, 0.012), (0.4, 0.2, 0.205, 0, 0.03), (0.5, 0.2, 0.185, 0, 0.0), (0.58, 0.215, 0.15, 0, -0.045), (0.635, 0.13, 0.1, 0, -0.06)],
        skin, seg=14, steps=3,
    )
    trunk.tint(0x9aa56e, 0.7, lambda v: (v[:, 2] - 0.08) / 0.12 * (v[:, 1] < 0.52))
    ps.append(trunk.grad(0.85, 1.0))
    ps.append(ball(0.15, skin_d, sub=2).scale(1.3, 0.82, 0.95).at(0, 0.585, -0.085))
    # The knobs of its spine stand out along the hump.
    for i in range(5):
        t = i / 4
        ps.append(ball(0.026 - t * 0.006, skin_d, sub=1).soft(70).at(0, 0.66 - t * 0.27, -0.19 - math.sin(t * math.pi) * 0.035 + t * 0.03))
    ps.append(ball(0.012, Skin(0x4c5636, edge=0), sub=1).at(0, 0.37, 0.228))
    # Hide about its middle, ragged at the foot; a rope to hold it, knotted, its end hanging.
    wrap = loft([(0.165, 0.2, 0.185, 0, 0.012), (0.24, 0.205, 0.19, 0, 0.014), (0.33, 0.212, 0.205, 0, 0.022), (0.41, 0.206, 0.205, 0, 0.026)], hide, seg=22, steps=2, caps='none')

    def rag(v):
        t = np.clip((0.3 - v[:, 1]) / 0.13, 0, 1)
        v[:, 1] -= (0.07 * tri(ang(v) * 7 + 0.5) - 0.02) * t
        k = 1 + 0.05 * (tri(ang(v) * 11) - 0.5) * t
        v[:, 0] *= k
        v[:, 2] *= k
        return v

    ps.append(wrap.warp(rag).grad(0.7, 1.0).tint(0x33241a, 0.6, lambda v: tri(ang(v) * 5 + 1.0) * 0.8))
    ps.append(loft([(0.15, 0.17, 0.16, 0, 0.012), (0.158, 0.19, 0.176, 0, 0.012)], Skin(0x1a120c, edge=0, ao=0), seg=12, steps=1))
    ps.append(torus(0.207, 0.017, rope, seg=18, sides=5).scale(1, 1, 0.99).at(0, 0.405, 0.026))
    ps.append(ball(0.03, rope, sub=1).soft(70).at(0.11, 0.4, 0.2))
    ps.append(tube([(0.11, 0.4, 0.2), (0.125, 0.35, 0.215), (0.118, 0.29, 0.21)], 0.012, rope, sides=5, steps=2))
    # A bone thrust through the rope.
    ps.append(tube([(-0.15, 0.36, 0.17), (-0.115, 0.43, 0.2)], 0.012, tooth, sides=5, steps=1))
    for e in ((-0.15, 0.36, 0.17), (-0.115, 0.43, 0.2)):
        ps.append(ball(0.018, tooth, sub=1).soft(70).at(*e))
    # The shoulders: knobs for the arms to hang from.
    for s in (-1, 1):
        ps.append(ball(0.074, skin_d, sub=2).at(s * J['shoulderX'], J['shoulderY'], -0.02))
    return P('body', ps, ao=(0.25, 0.65), edge=0.3)


def make_head():
    ps = []
    # About the neck, carried low and forward: broad and flat, with a long jaw.
    ps.append(ball(0.165, skin, sub=2).scale(1.2, 0.8, 1.04).at(0, 0.1, 0.09).tint(0x5f6b43, 0.5, lambda v: (0.06 - v[:, 1]) / 0.1))
    ps.append(tube([(0, 0.0, -0.02), (0, 0.04, 0.03)], 0.075, skin_d, sides=8, steps=1))
    # The jaw: thrust out under the mouth.
    ps.append(box(0.2, 0.065, 0.17, skin_d, bevel=0.028, seg=2).at(0, 0.008, 0.155))
    ps.append(box(0.16, 0.016, 0.03, Skin(0x1d1410, edge=0, ao=0)).at(0, 0.042, 0.232))
    # The brow: a heavy ridge over the eyes.
    ps.append(tube([(-0.15, 0.15, 0.15), (-0.08, 0.172, 0.215), (0, 0.166, 0.232), (0.08, 0.172, 0.215), (0.15, 0.15, 0.15)], [0.024, 0.034, 0.03, 0.034, 0.024], skin_d, sides=6, steps=2))
    # The nose: long, and hooked down.
    ps.append(tube([(0, 0.14, 0.22), (0, 0.12, 0.31), (0, 0.07, 0.355), (0, 0.025, 0.345)], [0.04, 0.04, 0.03, 0.01], skin, sides=6, steps=3).tint(0x6b7447, 0.6, lambda v: (v[:, 2] - 0.3) / 0.05))
    for s in (-1, 1):
        ps.append(ball(0.022, skin_d, sub=1).soft(70).at(s * 0.026, 0.085, 0.3))
        # Eyes that shine, deep under the brow.
        ps.append(ball(0.04, Skin(0x2c3220, edge=0), sub=1).soft(70).scale(1, 0.8, 0.6).at(s * 0.072, 0.126, 0.208))
        ps.append(ball(0.027, eye, sub=2).scale(1, 0.85, 0.7).at(s * 0.072, 0.126, 0.226))
        ps.append(box(0.008, 0.03, 0.01, Skin(0x2a1c08, edge=0, ao=0)).at(s * 0.072, 0.126, 0.246))
        # Two teeth that stand up out of the jaw, and smaller ones beside them.
        ps.append(cone(0.014, 0.055, tooth, seg=5).at(s * 0.055, 0.066, 0.236))
        ps.append(cone(0.008, 0.026, tooth, seg=4).at(s * 0.022, 0.053, 0.242))
        # The ears: long blades, out to the side and a little up and back. Nothing else has them.
        out = [(0.0, -0.055, 0.024), (0.1, -0.08, 0.018), (0.2, -0.062, 0.012), (0.3, -0.018, 0.008), (0.37, 0.05, 0.004), (0.26, 0.052, 0.008)]
        if s > 0:
            # One of them has been bitten.
            out += [(0.21, 0.058, 0.01), (0.19, 0.03, 0.01), (0.165, 0.062, 0.012)]
        out += [(0.08, 0.07, 0.018), (0.0, 0.05, 0.024)]
        ear = blade(out, skin)
        inner = blade([(0.03, -0.035, 0.026), (0.11, -0.05, 0.02), (0.2, -0.035, 0.014), (0.29, 0.02, 0.009), (0.12, 0.035, 0.02), (0.03, 0.03, 0.026)], Skin(0x6a5a44, edge=0.3))
        for e in (ear, inner):
            # Laid out along z: turned to stand out sideways, then up and back.
            e.rot('y', math.pi / 2).rot('z', 0.33).rot('y', -0.28)
            if s < 0:
                e.scale(-1, 1, 1)
            e.at(s * 0.165, 0.12, 0.05)
            ps.append(e)
        ps.append(ball(0.05, skin_d, sub=1).soft(70).at(s * 0.18, 0.115, 0.045))
    # Warts.
    for x, y, z in ((0.1, 0.2, 0.13), (-0.13, 0.07, 0.2), (0.04, 0.215, 0.1)):
        ps.append(ball(0.014, skin_p, sub=1).soft(70).at(x, y, z))
    return P('head', ps, ao=(0.2, 0.6), edge=0.3)


def make_arm():
    ps = []
    # Thin, and long enough to trail its knuckles on the floor.
    ps.append(tube([(0, 0.0, 0), (0, -0.13, -0.004), (0, -0.25, 0)], [0.05, 0.043, 0.036], skin, sides=7, steps=2))
    ps.append(ball(0.05, skin_d, sub=1).soft(70).at(0, -0.255, -0.004))
    ps.append(tube([(0, -0.255, 0), (0, -0.37, 0.012), (0, -0.48, 0.016)], [0.036, 0.048, 0.04], skin, sides=7, steps=2))
    # A thong wound about the wrist.
    for i in range(3):
        ps.append(torus(0.043, 0.008, hide if i % 2 else rope, seg=8, sides=4).at(0, -0.435 - i * 0.014, 0.014))
    ps.append(ball(0.064, skin_d, sub=2).scale(1, 0.85, 1.15).at(0, -0.5, 0.022))
    for x in (-0.038, 0, 0.038):
        ps.append(tube([(x, -0.52, 0.05), (x * 1.1, -0.55, 0.085), (x * 1.1, -0.59, 0.09)], [0.02, 0.016, 0.012], skin, sides=5, steps=2))
        ps.append(cone(0.012, 0.05, claw, seg=4).rot('x', math.pi - 0.3).at(x * 1.1, -0.61, 0.097))
    ps.append(cone(0.011, 0.04, claw, seg=4).rot('x', math.pi / 2).at(0.0, -0.49, 0.105))
    return P('arm', ps, ao=(0.08, 0.5), edge=0.3)


def make_leg():
    ps = []
    # Short, bent at the knee, on a long flat foot.
    ps.append(tube([(0, 0.01, 0.0), (0, -0.07, 0.03), (0, -0.145, 0.052)], [0.07, 0.066, 0.05], skin, sides=7, steps=2))
    ps.append(ball(0.055, skin_d, sub=1).soft(70).at(0, -0.145, 0.056))
    ps.append(tube([(0, -0.145, 0.05), (0, -0.21, 0.03), (0, -0.265, 0.02)], [0.046, 0.044, 0.038], skin, sides=7, steps=2))
    ps.append(torus(0.042, 0.009, hide, seg=8, sides=4).at(0, -0.24, 0.024))
    foot = loft([(-0.3, 0.05, 0.1, 0, 0.065, 3), (-0.285, 0.056, 0.108, 0, 0.065, 3), (-0.262, 0.05, 0.095, 0, 0.055, 2.6), (-0.245, 0.03, 0.05, 0, 0.03, 2.2)], skin_d, seg=10, steps=2)
    ps.append(foot)
    for x in (-0.032, 0, 0.032):
        ps.append(ball(0.02, skin_d, sub=1).soft(70).scale(1, 0.8, 1.3).at(x, -0.283, 0.165))
        ps.append(cone(0.011, 0.045, claw, seg=4).rot('x', math.pi / 2 + 0.2).at(x, -0.287, 0.198))
    return P('leg', ps, ao=(0.08, 0.5), edge=0.3)


def make_knife():
    ps = []
    # A crooked blade of black iron, hilt in the fist.
    y = -0.5
    ps.append(cyl(0.017, 0.019, 0.09, hide_d, seg=6).rot('x', math.pi / 2).at(0, y, 0.06))
    for i in range(4):
        ps.append(torus(0.02, 0.006, rope if i % 2 else hide, seg=6, sides=4).rot('x', math.pi / 2).at(0, y, 0.03 + i * 0.02))
    ps.append(box(0.075, 0.02, 0.022, iron, bevel=0.005).at(0, y, 0.108))
    out = [(0.115, y - 0.024, 0.008), (0.2, y - 0.03, 0.008), (0.29, y - 0.012, 0.007), (0.35, y + 0.04, 0.003), (0.375, y + 0.085, 0.001), (0.31, y + 0.05, 0.006), (0.25, y + 0.03, 0.007), (0.2, y + 0.03, 0.008), (0.115, y + 0.022, 0.008)]
    ps.append(blade(out, iron))
    edge = [(0.115, y - 0.024, 0.006), (0.2, y - 0.03, 0.006), (0.29, y - 0.012, 0.005), (0.35, y + 0.04, 0.002), (0.375, y + 0.085, 0.001), (0.36, y + 0.03, 0.001), (0.3, y - 0.026, 0.001), (0.2, y - 0.044, 0.001), (0.115, y - 0.036, 0.001)]
    ps.append(blade(edge, Skin(0x8a9098, metal=0.9, rough=0.3)))
    return P('knife', ps, ao=None, edge=0.4)


def make_sack():
    ps = []
    # Full, tied at the neck, and slung high on its back; coins show at the mouth of it.
    rng = np.random.default_rng(5)
    bag = ball(0.2, cloth, sub=2).scale(1, 1.1, 0.88)
    bag.v += (rng.random(bag.v.shape) - 0.5) * 0.02
    ps.append(bag.at(0, 0.56, -0.27).grad(0.8, 1.05))
    low = ball(0.135, cloth, sub=2)
    low.v += (rng.random(low.v.shape) - 0.5) * 0.016
    ps.append(low.at(0.02, 0.44, -0.285).tone(0.9))
    ps.append(loft([(0.72, 0.085, 0.085, 0, -0.245), (0.75, 0.05, 0.05, 0, -0.24), (0.79, 0.075, 0.075, 0, -0.24), (0.8, 0.07, 0.07, 0, -0.24)], cloth, seg=10, steps=2, caps='none'))
    ps.append(cyl(0.062, 0.062, 0.012, Skin(0xb8860b, metal=0.8, rough=0.4), seg=10).at(0, 0.794, -0.24))
    ps.append(torus(0.055, 0.012, rope, seg=10, sides=4).at(0, 0.75, -0.24))
    ps.append(tube([(0.06, 0.755, -0.2), (0.1, 0.72, -0.1), (0.105, 0.64, 0.02)], 0.012, rope, sides=5, steps=2))
    # A patch, sewn on.
    ps.append(box(0.1, 0.09, 0.02, Skin(0x6e6248, rough=0.95), bevel=0.005).rot('x', 0.1).rot('z', 0.2).at(-0.03, 0.57, -0.446))
    for i, (x, yy, z) in enumerate(((-0.02, 0.802, -0.24), (0.03, 0.8, -0.225), (0.0, 0.806, -0.265), (0.035, 0.8, -0.26), (-0.035, 0.8, -0.215))):
        ps.append(cyl(0.022, 0.022, 0.008, coin, seg=8).rot('x', 0.5 - i * 0.25).rot('z', i * 0.3 - 0.4).at(x, yy + 0.008, z))
    return P('sack', ps, ao=(0.25, 0.6), edge=0.3)


MAKERS = [make_body, make_head, make_arm, make_leg, make_knife, make_sack]


def build():
    dskit.clear(GROUP)
    return {ob.name: len(ob.data.polygons) for ob in (m() for m in MAKERS)}


def lineup(x0=0.0, shades=(0xffffff, 0xd9f0c8, 0xf2e2c2), gap=0.8, group='preview'):
    """Goblins side by side, as the game puts them together (not yet grown to their size)."""
    for k, sh in enumerate(shades):
        x = x0 + k * gap
        d = dwarf.rgb(sh)
        n = 'g%d.' % k
        dskit.stand(n + 'body', 'goblin.body', (x, 0, 0), d, group=group)
        dskit.stand(n + 'head', 'goblin.head', (x, J['neckY'], 0), d, group=group)
        for s in (-1, 1):
            dskit.stand(n + 'arm%d' % s, 'goblin.arm', (x + s * J['shoulderX'], J['shoulderY'], 0), d, group=group)
            dskit.stand(n + 'leg%d' % s, 'goblin.leg', (x + s * J['hipX'], J['hipY'], 0), d, group=group)
        dskit.stand(n + 'knife', 'goblin.knife', (x + J['shoulderX'], J['shoulderY'], 0), group=group)
        if k:
            dskit.stand(n + 'sack', 'goblin.sack', (x, 0, 0), group=group)
    dskit.show(GROUP, False)


def export():
    root = os.path.dirname(os.path.dirname(HERE))
    return dskit.export(os.path.join(root, 'src', 'art', 'models', 'goblin.bin'), group=GROUP, strip='goblin.')
