# What a dwarf has in its arms (`loads` in src/art/dwarf.ts, by LOAD), and the gathering place with what is
# held there (src/art/meet.ts): a cask on a trestle under a hanging sign, a mug, a pipe, a puff of its smoke.
# Writes src/art/models/carry.bin and meet.bin.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import dwarf  # noqa: E402
import keg as kegs  # noqa: E402

from dskit import Skin, ball, box, cone, cyl, loft, part, rock, torus, tube  # noqa: E402
from dwarf import ang, band, stud, tri  # noqa: E402

TAU = math.tau
iron_dark = Skin(0x3d424a, metal=0.85, rough=0.45)
hoop = Skin(0x3a3d44, metal=0.85, rough=0.45)
brass = Skin(0xb08a3c, metal=0.9, rough=0.35)


def rr(i, k):
    return ((i * 7919 + k * 104729) % 1000) / 1000


# ---- lumps: of coal, of ore, of gold ore, of gold ----------------------------------------------------------------------


def coal_lump(i, size=1.0):
    sk = Skin(0x2c2e36, metal=0.6, rough=0.25, flat=True, vary=0.2) if i % 4 == 0 else Skin(0x15161a if i % 2 else 0x0c0d10, rough=0.5, flat=True, vary=0.25)
    r = (0.125 + rr(i, 5) * 0.045) * size
    return rock(r, r * 0.85, r, sk, seed=i + 1, sub=1, rough=0.3)


def ore_lump(i, size=1.0):
    c = (0x6a6660, 0x93502e, 0x7a4228)[i % 3]
    g = rock((0.14 + rr(i, 5) * 0.04) * size, (0.11 + rr(i, 6) * 0.03) * size, (0.12 + rr(i, 7) * 0.04) * size, Skin(c, rough=0.9, flat=True, vary=0.16), seed=i + 3, sub=1, rough=0.28)
    if i % 3 == 0:
        g.tint(0x9aa0aa, 0.5, lambda v: (v[:, 1] - v[:, 1].min()) / max(1e-6, v[:, 1].max() - v[:, 1].min()))
    return g


def gold_lump(i, size=1.0):
    c = (0x5a5650, 0x6e6248, 0x4e4a44)[i % 3]
    g = rock((0.14 + rr(i, 5) * 0.04) * size, (0.11 + rr(i, 6) * 0.03) * size, (0.12 + rr(i, 7) * 0.04) * size, Skin(c, rough=0.9, flat=True, vary=0.14), seed=i + 51, sub=1, rough=0.28)
    if i % 2 == 0:
        g.tint(0xf2b62c, 0.8, lambda v: ((v[:, 1] - v[:, 1].min()) / max(1e-6, v[:, 1].max() - v[:, 1].min())) ** 1.6)
    return g


def nugget(i, size=1.0, w=0.15, h=0.085, d=0.12):
    sk = Skin(0xf6b21a if i % 2 else 0xe09a12, metal=0.92, rough=0.3, glow=0.2, flat=True, vary=0.1)
    return rock((w + rr(i, 5) * 0.04) * size, (h + rr(i, 6) * 0.03) * size, (d + rr(i, 7) * 0.04) * size, sk, seed=i + 71, sub=1, rough=0.25)


# ---- a basket ---------------------------------------------------------------------------------------------------------

BASKET_Y, BASKET_Z = 0.47, 0.37


def basket():
    """Wide and woven, with a loop at either side to hold it by: it stands on the origin."""
    wicker, dark = Skin(0xb08a4e, rough=0.95), Skin(0x8a6838, rough=0.95)
    ps = []
    wall = loft([(0, 0.15, 0.15), (0.09, 0.19, 0.19), (0.18, 0.213, 0.213), (0.26, 0.225, 0.225)], wicker, seg=20, steps=3, caps='bottom')
    inner = loft([(0.16, 0.2, 0.2), (0.262, 0.218, 0.218)], Skin(0x6e5230, rough=0.95, edge=0), seg=20, steps=1, caps='none')
    inner.f = [tuple(q[::-1]) for q in inner.f]
    ps.append(inner)
    # The weave: withies over and under, in rows.
    wall.tint(0x7c5c30, 0.75, lambda v: tri(ang(v) * 10 + np.floor(v[:, 1] / 0.026) * math.pi) * (tri(v[:, 1] / 0.026 * TAU) * 0.5 + 0.5))
    ps.append(wall.grad(0.8, 1.0))
    ps.append(torus(0.226, 0.024, dark, seg=20, sides=6).at(0, 0.262, 0).tint(0xb08a4e, 0.6, lambda v: tri(ang(v) * 16)))
    ps.append(torus(0.158, 0.014, dark, seg=16, sides=5).at(0, 0.012, 0))
    # What is in it lies on a dark floor, so that the inside is never seen through.
    ps.append(cyl(0.205, 0.205, 0.012, Skin(0x2a2018, edge=0, ao=0), seg=16).at(0, 0.17, 0))
    for sx in (-1, 1):
        ps.append(torus(0.05, 0.014, dark, seg=10, sides=5).rot('x', math.pi / 2).rot('y', math.pi / 2).at(sx * 0.25, 0.27, 0))
    return ps


def basket_of(full, lump):
    g = basket()
    n = 12 if full else 6
    for i in range(n):
        ring = 0 if i < 6 else 1 if i < 10 else 2
        count, k = (6, 4, 2)[ring], i - (0, 6, 10)[ring]
        a = k / count * TAU + ring * 0.6
        rad = (0.115, 0.085, 0.035)[ring]
        y = (0.255 if full else 0.2) + ring * 0.062
        g.append(lump(i).rot('y', rr(i, 3) * 6).rot('x', rr(i, 4) * 3).at(math.cos(a) * rad, y, math.sin(a) * rad))
    if full:
        g.append(lump(13).at(0, 0.26, 0))
    for p in g:
        p.scale(1, 1, 0.84).at(0, BASKET_Y, BASKET_Z)
    return g


def P(name, pieces, **kw):
    return part('carry.' + name, pieces, group='carry', **kw)


def make_loads():
    out = []
    kinds = [(False, coal_lump), (True, coal_lump), (False, ore_lump), (True, ore_lump), (False, gold_lump), (True, gold_lump)]
    for k, (full, lump) in enumerate(kinds):
        out.append(P('load%d' % k, basket_of(full, lump), ao=(0.14, 0.55), edge=0.3))
    # Iron: one great ingot, laid across both forearms: cast in a mould, narrower at the top, with the mark of the mould along it.
    cast = Skin(0x4d5663, metal=0.9, rough=0.34)
    ingot = [
        loft([(-0.075, 0.22, 0.1, 0, 0, 7), (-0.06, 0.224, 0.104, 0, 0, 7), (0.062, 0.182, 0.068, 0, 0, 7), (0.075, 0.172, 0.06, 0, 0, 7)], cast, seg=16, steps=1).grad(0.85, 1.08).at(0, 0.61, 0.34),
        box(0.25, 0.012, 0.055, Skin(0x2f353e, metal=0.9, rough=0.5), bevel=0.004).at(0, 0.686, 0.34),
        box(0.05, 0.014, 0.03, Skin(0x7c8794, metal=0.9, rough=0.3), bevel=0.004).at(0, 0.69, 0.34),
    ]
    out.append(P('load6', ingot, ao=None, edge=0.5))
    # Rock: a rough piece of it, as much as the arms will go round.
    rough = Skin(0x5f5e5d, rough=0.95, flat=True, vary=0.13)
    out.append(P('load7', [rock(0.42, 0.31, 0.33, rough, seed=77, sub=2, rough=0.2).at(0, 0.625, 0.33), rock(0.2, 0.15, 0.2, rough.but(c=0x6a6865), seed=12, sub=1, rough=0.25).at(0.07, 0.82, 0.3)], ao=(0.1, 0.5), edge=0.4))
    # Stone: a dressed block, pale, the marks of the chisel across its faces.
    fine = Skin(0xbdb7ab, rough=0.9)
    block = box(0.36, 0.25, 0.27, fine, bevel=0.018).at(0, 0.615, 0.33)
    block.tint(0x9f998c, 0.5, lambda v: tri((v[:, 0] + v[:, 1] * 0.6) * 120) * 0.8)
    out.append(P('load8', [block], ao=None, edge=0.5))
    # Wood: three logs on the right shoulder, bound with a cord, their cut ends pale.
    logs = []
    for i, (x, y, rad) in enumerate(((0.245, 1.07, 0.064), (0.375, 1.068, 0.062), (0.31, 1.176, 0.058))):
        z = -0.03 + i * 0.03
        bark = cyl(rad, rad * 1.04, 0.86, Skin(0x5c4129 if i % 2 == 0 else 0x6e4f33, rough=0.95), seg=9).rot('x', math.pi / 2)
        bark.tint(0x3e2c1c, 0.6, lambda v: tri(np.arctan2(v[:, 1], v[:, 0]) * 5 + v[:, 2] * 9))
        logs.append(bark.at(x, y, z))
        for e in (-1, 1):
            logs.append(cyl(rad * 0.86, rad * 0.86, 0.008, Skin(0xc9a66f, rough=0.9, edge=0), seg=9).rot('x', math.pi / 2).at(x, y, z + e * 0.431))
            logs.append(torus(rad * 0.45, 0.004, Skin(0x9c7c4a, edge=0, ao=0), seg=9, sides=3).rot('x', math.pi / 2).at(x, y, z + e * 0.436))
        # The stub of a branch.
        logs.append(cyl(0.014, 0.018, 0.04, Skin(0x5c4129, rough=0.95), seg=5).rot('z', 0.6 + i).at(x + 0.02, y + rad, z + 0.15 - i * 0.2))
    for z in (-0.2, 0.22):
        logs.append(torus(0.135, 0.012, Skin(0x8a7a54, rough=0.95), seg=12, sides=4).rot('x', math.pi / 2).at(0.31, 1.1, z))
    out.append(P('load9', logs, ao=(0.12, 0.45), edge=0.35))
    # A nugget of gold: as much as both hands will hold, with a smaller one on it.
    au = lambda i: Skin(0xf6b21a if i % 2 else 0xe09a12, metal=0.92, rough=0.3, glow=0.2, flat=True, vary=0.1)  # noqa: E731
    out.append(P('load10', [rock(0.25, 0.16, 0.19, au(0), seed=73, sub=2, rough=0.2).at(-0.02, 0.61, 0.34), rock(0.15, 0.1, 0.13, au(1), seed=75, sub=1, rough=0.22).at(0.07, 0.715, 0.335)], ao=(0.1, 0.5), edge=0.4))
    # Coin: a small bag of it, as a merchant counts it out - of soft leather, drawn shut with a cord, so full that
    # the neck will not close over the coins; held in both hands.
    hide = Skin(0x8f6d45, rough=0.95, vary=0.06)
    bag = loft([(0, 0.07, 0.065), (0.035, 0.13, 0.115), (0.115, 0.152, 0.132), (0.19, 0.128, 0.112), (0.238, 0.062, 0.058), (0.252, 0.052, 0.05), (0.3, 0.09, 0.085)], hide, seg=10, steps=1).soft(60)
    # (It sags over the hands, and its folds run up to the neck.)
    bag.tint(0x5e4428, 0.55, lambda v: tri(np.arctan2(v[:, 2], v[:, 0]) * 2.5) * np.clip(v[:, 1] / 0.25, 0, 1))
    coins = [bag.at(0, 0.5, 0.33)]
    coins.append(torus(0.058, 0.011, Skin(0x3a2a18, rough=0.9), seg=10, sides=4).at(0, 0.745, 0.33))
    for s in (-1, 1):
        coins.append(tube([(s * 0.05, 0.745, 0.375), (s * 0.075, 0.7, 0.42), (s * 0.06, 0.64, 0.445)], 0.007, Skin(0x3a2a18, rough=0.9), sides=4, steps=2))
    coins.append(cyl(0.07, 0.07, 0.012, Skin(0xdd9a10, metal=0.9, rough=0.33, glow=0.2), seg=10).at(0, 0.79, 0.33))
    for i in range(6):
        c = cyl(0.032, 0.032, 0.01, Skin((0xffd04a, 0xf6b21a, 0xe9a418)[i % 3], metal=0.95, rough=0.26, glow=0.26), seg=8)
        c.rot('x', (rr(i, 2) - 0.5) * 1.1).rot('z', (rr(i, 3) - 0.5) * 1.1)
        coins.append(c.at(math.cos(i * 1.05) * 0.036, 0.805 + (i % 2) * 0.012, 0.33 + math.sin(i * 1.05) * 0.036))
    # The mark of what is in it, stamped on its front: a coin.
    coins.append(cyl(0.04, 0.04, 0.006, Skin(0xc98a14, metal=0.6, rough=0.5, glow=0.08), seg=8).rot('x', math.pi / 2).rot('x', -0.08).at(0, 0.62, 0.463))
    out.append(P('load11', coins, ao=(0.12, 0.45), edge=0.35))
    # Mead: a keg on the shoulder, its bung up - as great as the cask on the trestle, which it is to be.
    out.append(P('load12', each(kegs.lying(), lambda g: g.at(0.45, 0.975, 0)), ao=(0.12, 0.45), edge=0.35))
    return out


def each(ps, fn):
    for p in ps:
        fn(p)
    return ps


# ---- the gathering place --------------------------------------------------------------------------------------------------

stave = Skin(0x7a5a36, rough=0.9)
stave_d = Skin(0x5c4228, rough=0.9)
timber = Skin(0x6a5238, rough=0.9)
timber_d = Skin(0x4f3d2a, rough=0.9)
foam = Skin(0xf2ead6, rough=0.8)
paint = Skin(0xe2c66a, glow=0.12)


def staves(p, n, axis=1):
    """Paint a round thing as staves: one tone to each, a dark line between."""
    def w(v):
        a = np.arctan2(v[:, 2], v[:, 0]) if axis == 1 else np.arctan2(v[:, 1], v[:, 0])
        return np.clip(1 - np.abs(((a / TAU * n) % 1) - 0.5) * 2, 0, 1) ** 6
    p.tint(0x3a2a18, 0.8, w)
    return p


def tankard():
    """A mug of staves, banded, with a handle at -z and a head of foam: it stands on the origin."""
    ps = [staves(cyl(0.05, 0.056, 0.12, stave, seg=12), 8).at(0, 0.06, 0)]
    ps.append(band(0.014, 0.034, 0.059, 0.059, hoop, n=2, seg=12, lip=0.004))
    ps.append(band(0.09, 0.108, 0.054, 0.054, hoop, n=2, seg=12, lip=0.004))
    f = ball(0.046, foam, sub=2).scale(1, 0.42, 1).at(0, 0.122, 0)
    ps.append(f)
    for i in range(5):
        ps.append(ball(0.016, foam, sub=1).soft(70).at(math.cos(i * 1.3) * 0.03, 0.13, math.sin(i * 1.3) * 0.03))
    ps.append(tube([(0, 0.098, -0.05), (0, 0.1, -0.085), (0, 0.062, -0.098), (0, 0.026, -0.085), (0, 0.03, -0.052)], 0.011, stave_d, sides=6, steps=3))
    return ps


def make_meet():
    out = []
    R, LEN, CY = 0.265, 0.64, 0.6
    ps = []
    stand = []

    def lie(p, z):
        return p.rot('x', math.pi / 2).at(0, CY, z)

    # The cask: on its side, its head with the tap to the front.
    belly = loft([(0, 0.2, 0.2), (0.09, 0.235, 0.235), (0.24, R, R), (0.4, R, R), (0.55, 0.235, 0.235), (LEN, 0.2, 0.2)], stave, seg=20, steps=3, caps='none')
    ps.append(lie(staves(belly, 14), -LEN / 2))
    for s in (-1, 1):
        head = cyl(0.2, 0.2, 0.02, stave_d, seg=20).tint(0x3a2a18, 0.8, lambda v: np.clip(1 - np.abs(((v[:, 0] / 0.085) % 1) - 0.5) * 2, 0, 1) ** 6)
        ps.append(lie(head, s * (LEN / 2 - 0.03)))
        ps.append(lie(torus(0.2, 0.012, stave, seg=20, sides=4), s * (LEN / 2 - 0.006)))
    for z, r in ((-0.27, 0.215), (-0.13, 0.258), (0.13, 0.258), (0.27, 0.215)):
        ps.append(lie(band(-0.02, 0.02, r + 0.009, r + 0.009, hoop, n=2, seg=20, lip=0.005), z))
        ps.append(stud(0.06, CY + r + 0.008, z, 0.008, Skin(0x6a707a, metal=0.85, rough=0.4)))
    # The bung, on top.
    ps.append(cyl(0.03, 0.035, 0.04, timber_d, seg=8, bevel=0.006).at(0, CY + R + 0.008, 0.02))
    # The tap: low on the front head - a spout of brass, a key to turn, and its mouth turned down.
    tap_y, tap_z = CY - 0.11, LEN / 2 - 0.02
    ps.append(tube([(0, tap_y, tap_z - 0.01), (0, tap_y, tap_z + 0.08), (0, tap_y - 0.02, tap_z + 0.1), (0, tap_y - 0.06, tap_z + 0.1)], [0.022, 0.02, 0.018, 0.015], brass, sides=8, steps=3).soft(60))
    ps.append(cyl(0.008, 0.008, 0.04, brass, seg=6).at(0, tap_y + 0.025, tap_z + 0.06))
    ps.append(box(0.08, 0.016, 0.024, brass, bevel=0.006).at(0, tap_y + 0.045, tap_z + 0.06))
    ps.append(torus(0.03, 0.008, brass, seg=10, sides=4).rot('x', math.pi / 2).at(0, tap_y, tap_z + 0.004))

    # (All of that is the cask. What follows stands whether there is one on it or not.)
    cask, ps = ps, stand
    # The trestle: two cradles across, on four splayed legs, with a rail along each side.
    for z in (-0.2, 0.2):
        ps.append(box(0.62, 0.07, 0.08, timber, bevel=0.012).at(0, CY - R - 0.005, z))
        for s in (-1, 1):
            ps.append(box(0.11, 0.11, 0.08, timber, bevel=0.012).rot('z', -s * 0.6).at(s * 0.235, CY - R + 0.07, z))
            ps.append(box(0.07, 0.36, 0.07, timber_d, bevel=0.012).rot('z', s * 0.2).at(s * 0.275, 0.165, z))
            # Pegged.
            ps.append(cyl(0.012, 0.012, 0.09, Skin(0xc9a66f, rough=0.9), seg=6).rot('x', math.pi / 2).at(s * 0.245, CY - R - 0.005, z))
    for s in (-1, 1):
        ps.append(box(0.045, 0.045, 0.46, timber_d, bevel=0.008).at(s * 0.292, 0.13, 0))

    # A pail under the tap, and a mug upside down on the cask.
    pz = tap_z + 0.1
    pail = loft([(0, 0.062, 0.062), (0.11, 0.078, 0.078)], stave_d, seg=14, steps=1, caps='bottom')
    ps.append(staves(pail, 9).at(0, 0, pz))
    ps.append(cyl(0.07, 0.07, 0.006, Skin(0x2a1c10, edge=0, ao=0), seg=14).at(0, 0.108, pz))
    ps.append(band(0.082, 0.098, 0.081, 0.081, hoop, n=2, seg=14, lip=0.004).at(0, 0, pz))
    ps.append(band(0.016, 0.03, 0.068, 0.068, hoop, n=2, seg=14, lip=0.004).at(0, 0, pz))
    ps.append(tube([(-0.078, 0.1, pz), (-0.06, 0.16, pz + 0.02), (0, 0.185, pz + 0.03), (0.06, 0.16, pz + 0.02), (0.078, 0.1, pz)], 0.005, hoop, sides=4, steps=3))
    for p in tankard():
        cask.append(p.rot('x', math.pi).rot('y', 0.7).at(0.03, CY + R + 0.115, -0.17))

    # The sign: a post at the back, an arm out over the cask, and a board hung from it with a mug painted on it.
    px, pz, top = -0.4, -0.4, 1.78
    post = box(0.075, top, 0.075, timber_d, bevel=0.012).at(px, top / 2, pz)
    ps.append(post.tint(0x3a2a18, 0.5, lambda v: tri(v[:, 1] * 31) * 0.6))
    ps.append(box(0.12, 0.05, 0.12, timber, bevel=0.012).at(px, 0.025, pz))
    ps.append(box(0.095, 0.03, 0.095, timber, bevel=0.01).at(px, top + 0.01, pz))
    ps.append(box(0.46, 0.055, 0.055, timber_d, bevel=0.01).at(px + 0.2, top - 0.1, pz))
    ps.append(box(0.2, 0.04, 0.04, timber_d, bevel=0.008).rot('z', -0.78).at(px + 0.085, top - 0.2, pz))
    bx, by = px + 0.26, top - 0.345
    for dx in (-0.085, 0.085):
        for k in range(3):
            ps.append(torus(0.011, 0.0035, hoop, seg=6, sides=3).rot('x', math.pi / 2).rot('y', k * math.pi / 2).at(bx + dx, top - 0.135 - k * 0.022, pz))
    board = box(0.3, 0.28, 0.03, timber, bevel=0.01).at(bx, by, pz)
    ps.append(board.tint(0x3a2a18, 0.7, lambda v: np.clip(1 - np.abs((((v[:, 0] - bx) / 0.1) % 1) - 0.5) * 2, 0, 1) ** 8))
    ps.append(box(0.32, 0.03, 0.04, hoop, bevel=0.006).at(bx, by + 0.14, pz))
    ps.append(box(0.32, 0.02, 0.036, hoop, bevel=0.005).at(bx, by - 0.135, pz))
    for f in (-1, 1):
        z = pz + f * 0.019
        ps.append(box(0.11, 0.13, 0.012, paint, bevel=0.004).at(bx - 0.012, by - 0.025, z))
        ps.append(box(0.125, 0.04, 0.014, foam, bevel=0.005).at(bx - 0.012, by + 0.058, z))
        ps.append(torus(0.03, 0.009, paint, seg=8, sides=3).rot('x', math.pi / 2).scale(1, 1.2, 0.5).at(bx + 0.06, by - 0.02, z))
        for yy in (-0.06, 0.012):
            ps.append(box(0.112, 0.012, 0.014, Skin(0x8a6a2a, glow=0.05)).at(bx - 0.012, by + yy, z))
    # The trestle with nothing on it; and the cask by itself, to set on that.
    out.append(part('meet.stand', stand, group='meet', ao=(0.4, 0.55), edge=0.35, ground=0.0))
    out.append(part('meet.keg', cask, group='meet', ao=(0.3, 0.5), edge=0.35))

    # The mug in the fist: upright when the arm is held out at MUG_HOLD (-0.5).
    held = tankard()
    for p in held:
        p.at(0, -0.062, 0.098).rot('x', 0.5).at(0, -0.445, 0.012)
    out.append(part('meet.mug', held, group='meet', ao=None, edge=0.35))

    # The pipe: a stem from the corner of the mouth, and a bowl with an ember in it.
    BX, BZ = 0.085, 0.33
    clay, briar = Skin(0xcbb89a, rough=0.6), Skin(0x4a2f1e, rough=0.6)
    pipe = [
        tube([(0.035, 0.05, 0.13), (0.06, 0.02, 0.23), (BX, 0.0, BZ - 0.02)], [0.008, 0.009, 0.011], clay, sides=6, steps=3).soft(60),
        loft([(-0.012, 0.012, 0.012), (0.0, 0.024, 0.024), (0.03, 0.031, 0.031), (0.047, 0.03, 0.03)], briar, seg=10, steps=2).at(BX, 0, BZ),
        torus(0.028, 0.005, brass, seg=10, sides=4).at(BX, 0.046, BZ),
        cyl(0.022, 0.022, 0.008, Skin(0xff9a3c, glow=1.5, edge=0, ao=0), seg=8).at(BX, 0.046, BZ),
    ]
    out.append(part('meet.pipe', pipe, group='meet', ao=None, edge=0.35))
    rng = np.random.default_rng(2)
    puff = ball(0.05, Skin(0xbdb8ae, glow=0.08, edge=0.3), sub=2)
    puff.v *= 1 + (rng.random((len(puff.v), 1)) - 0.5) * 0.3
    out.append(part('meet.puff', [puff.soft(80)], group='meet', ao=None, edge=0.2))
    return out


def build():
    dskit.clear('carry')
    dskit.clear('meet')
    out = {}
    for ob in make_loads() + make_meet():
        out[ob.name] = len(ob.data.polygons)
    return out


def lineup(group='preview'):
    """Every load side by side, where a dwarf would hold it; and the gathering place."""
    for k in range(13):
        dskit.stand('ld%d' % k, 'carry.load%d' % k, ((k % 7) * 0.7, 0, (k // 7) * -1.2), group=group)
    dskit.stand('mt.stand', 'meet.stand', (5.6, 0, 0), group=group)
    dskit.stand('mt.keg', 'meet.keg', (5.6, 0, 0), group=group)
    dskit.stand('mt.stand0', 'meet.stand', (5.6, 0, -1.4), group=group)
    dskit.stand('mt.mug', 'meet.mug', (6.2, 0.9, 0), group=group)
    dskit.stand('mt.pipe', 'meet.pipe', (6.6, 0.5, 0), group=group)
    dskit.stand('mt.puff', 'meet.puff', (6.9, 0.5, 0), group=group)
    dskit.show('carry', False)
    dskit.show('meet', False)


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    a = dskit.export(os.path.join(root, 'carry.bin'), group='carry', strip='carry.')
    b = dskit.export(os.path.join(root, 'meet.bin'), group='meet', strip='meet.')
    return {**a, **b}
