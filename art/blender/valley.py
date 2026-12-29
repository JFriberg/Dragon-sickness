# The valley before the gate (`src/art/props.ts`): the fence of a stockpile, the stalls of the valley folk with
# their awnings and barrows, the same after a robbery, the star over one knocked senseless, the leaves of the
# great gate - and what grows: pines, broad trees, trees turned gold, and what grows low.
# Writes src/art/models/valley.bin.
#
# Everything here is in the measures of the code it stands in for: the same origin, the same footprint, the
# same heights. What the valley folk bring is drawn at FOLK_GEAR of the size it was first drawn (see `lowered`
# and the barrow), and that is worked into the models here, as it is into the ones built in code.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402

from dskit import Piece, Skin, ball, box, cyl, join, loft, part, rock, torus, tube  # noqa: E402

TAU = math.tau
X90 = math.pi / 2
GROUP = 'valley'
FOLK = 0.735

wood = Skin(0x7d5c3d, vary=0.1)
woodD = Skin(0x5a4029, vary=0.1)
pale = Skin(0x9a7650, vary=0.1)
brown = Skin(0x8f6c48, vary=0.1)
post = Skin(0x6a4c30, vary=0.1)
peg = Skin(0xbf9c6c, vary=0.05)
iron = Skin(0x3c4048, metal=0.8, rough=0.5, vary=0.05)
bar = Skin(0x6f7682, metal=0.8, rough=0.4)
split = Skin(0xbf9c6c, vary=0.07)
red = Skin(0x7a2c26, vary=0.06, rough=0.95)
hem = Skin(0xc9a24a, vary=0.06, rough=0.9)
sack = Skin(0x9a8a66, vary=0.06, rough=0.95)
cord = Skin(0xc8b890, rough=0.95)
coin = Skin(0xf6b21a, metal=0.9, rough=0.3, glow=0.14)
RAW = [0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b, 0x57595c]
STONE = [0x5f5e5d, 0x5a5958, 0x686766, 0x4f4e4d]


def rr(i, k):
    return ((i * 7919 + k * 104729) % 1000) / 1000


# ---- small shapes ----------------------------------------------------------------------------------------------------


def bx(w, h, d, sk, x=0.0, y=0.0, z=0.0, b=0.0):
    return box(w, h, d, sk, bevel=b).at(x, y, z)


def lay(p, x, y, z, yaw=0.0, pitch=0.0, roll=0.0):
    """A piece laid down: rolled about z, pitched about x, turned about y, and set in its place."""
    if roll:
        p.rot('z', roll)
    if pitch:
        p.rot('x', pitch)
    if yaw:
        p.rot('y', yaw)
    return p.at(x, y, z)


def taper(p, sx, sz=None):
    sz = sx if sz is None else sz
    y = p.v[:, 1]
    t = (y - y.min()) / max(1e-9, y.max() - y.min())
    p.v[:, 0] *= 1 + (sx - 1) * t
    p.v[:, 2] *= 1 + (sz - 1) * t
    return p


def flip(p):
    p.f = [tuple(reversed(q)) for q in p.f]
    return p


def disc(r, n, sk, up=True):
    """A flat face of n sides, lying, looking up (or down)."""
    v = [(math.cos(i / n * TAU) * r, 0.0, math.sin(i / n * TAU) * r) for i in range(n)]
    return Piece(v, [tuple(range(n)) if not up else tuple(reversed(range(n)))], sk)


def spike(r, h, sk, n=3):
    """A splinter: a point with no floor to it, about its middle, its point up."""
    v = [(math.cos(i / n * TAU) * r, -h / 2, math.sin(i / n * TAU) * r) for i in range(n)] + [(0.0, h / 2, 0.0)]
    return Piece(v, [(i, n, (i + 1) % n) for i in range(n)], sk).outward()


def log(r, length, sk, n=8, cut=0xa5855f):
    """A log stood on end about its middle, its cut ends pale."""
    side = loft([(-length / 2, r, r), (length / 2, r, r)], sk, seg=n, steps=1, caps='none')
    side.tint(0x3a2a18, 0.35, lambda v: (np.sin(np.arctan2(v[:, 2], v[:, 0]) * 3 + v[:, 1] * 4) > 0.3).astype(float))
    end = Skin(cut, vary=0.06, edge=0)
    a = disc(r * 0.985, n, end).rot('y', math.pi / n).at(0, length / 2, 0)
    b = disc(r * 0.985, n, end, up=False).rot('y', math.pi / n).at(0, -length / 2, 0)
    return join([side, a, b])


def snapped(length, thick, sk, end=1):
    """A timber lying along x, broken off at one end (or both): the break pale and ragged."""
    ps = [box(length, thick, thick, sk)]
    for e in range(end):
        k = 1 if e == 0 else -1
        ps.append(spike(thick * 0.62, thick * 2.2, split, 4).rot('z', -k * X90).scale(1, 0.75, 0.6).at(k * (length / 2 + thick * 0.7), thick * 0.1, thick * 0.12))
        ps.append(spike(thick * 0.4, thick * 1.5, split, 3).rot('z', -k * X90).at(k * (length / 2 + thick * 0.4), -thick * 0.16, -thick * 0.2))
    return join(ps)


def sheet(rows, sk, want=(0, 1, 0)):
    """Cloth: a net of points, row by row, its faces looking the way of `want`."""
    n = len(rows[0])
    v = [p for r in rows for p in r]
    f = []
    for j in range(len(rows) - 1):
        for i in range(n - 1):
            a = j * n + i
            f.append((a, a + 1, a + n + 1, a + n))
    p = Piece(v, f, sk)
    q = f[len(f) // 2]
    if np.dot(np.cross(p.v[q[1]] - p.v[q[0]], p.v[q[3]] - p.v[q[0]]), want) < 0:
        flip(p)
    return p


def under(p, off=(0, -0.012, 0), tone=0.72):
    """The other side of a cloth: the same, turned about, a little way off and darker."""
    q = flip(p.copy())
    q.v += off
    return q.tone(tone)


def lathe(prof, seg, sk):
    """A closed outline of (radius, y) turned about the upright."""
    m = len(prof)
    v, f = [], []
    for i in range(seg):
        a = i / seg * TAU
        for r, y in prof:
            v.append((math.cos(a) * r, y, math.sin(a) * r))
    for i in range(seg):
        for j in range(m):
            f.append((i * m + j, i * m + (j + 1) % m, ((i + 1) % seg) * m + (j + 1) % m, ((i + 1) % seg) * m + j))
    return Piece(v, f, sk).outward()


def mound(rx, h, rz, sk, seed=1, seg=7):
    """A low heap on the floor: cloth in a heap, a sack run out."""
    rng = np.random.default_rng(seed)
    p = loft([(0, rx, rz), (h * 0.62, rx * 0.74, rz * 0.74), (h, rx * 0.3, rz * 0.3)], sk.but(flat=True), seg=seg, steps=1, caps='top')
    p.v[:, [0, 2]] *= 1 + (rng.random((len(p.v), 1)) - 0.5) * 0.3
    p.v[:, 1] *= 1 + (rng.random(len(p.v)) - 0.5) * 0.3
    return p


def ingot(length, h, w, sk):
    """A bar of iron as it came out of the mould: narrower at the top."""
    q = math.sqrt(2)
    rings = [(-h / 2, length / 2 * q * 0.97, w / 2 * q * 0.93), (-h / 2 + h * 0.2, length / 2 * q, w / 2 * q), (h / 2, length / 2 * q * 0.9, w / 2 * q * 0.72)]
    return loft(rings, sk, seg=4, steps=1, turn=math.pi / 4)


# ---- the fence of a stockpile ----------------------------------------------------------------------------------------


def field_stone(length, h, d, seed, cope):
    rng = np.random.default_rng(seed)
    j = lambda a: (rng.random() - 0.5) * 2 * a  # noqa: E731
    v = []
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        v.append((sx * length / 2 + j(0.008), 0.0, sz * (d / 2 + j(0.02))))
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        v.append((sx * (length / 2 - 0.035 - abs(j(0.03))), h + j(0.022), sz * (d / 2 - 0.035 - abs(j(0.03)))))
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    if cope:
        v.append((j(length * 0.2), h + 0.035 + abs(j(0.03)), j(0.04)))
        f += [(4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)]
    else:
        f.append((4, 5, 6, 7))
    return Piece(v, f, Skin(STONE[seed % 4], vary=0.13, flat=True, rough=0.95)).outward()


def fence_pieces():
    ps = []
    R = 1.86
    seed = [11]

    def course(x0, x1, zc, turn):
        for layer in range(2):
            x = x0 + (0.17 if layer else 0)
            while x < x1 - 0.14:
                s = seed[0]
                length = min(x1 - x, 0.4 + ((s * 7) % 5) * 0.06)
                if x1 - (x + length) < 0.22:
                    length = x1 - x
                h = 0.2 + ((s * 3) % 4) * 0.02
                g = field_stone(length - 0.016, h, 0.25 + ((s * 5) % 3) * 0.025, s, layer == 1).rot('y', (((s * 13) % 7) - 3) * 0.022).at(x + length / 2, layer * 0.2, zc + (((s * 11) % 5) - 2) * 0.008)
                if turn:
                    g.rot('y', X90)
                ps.append(g)
                x += length
                seed[0] += 1

    course(-R, R, -R, False)
    course(-R, R, -R, True)
    course(-R, R, R, True)
    course(-R, -0.62, R, False)
    course(0.62, R, R, False)
    rough = Skin(0x5f5e5d, vary=0.1, rough=0.95)
    cap = Skin(0x686766, vary=0.06, rough=0.95)
    for x, z in ((-R, -R), (R, -R), (-R, R), (R, R), (-0.62, R), (0.62, R)):
        ps.append(taper(bx(0.34, 0.72, 0.34, rough), 0.92).at(x, 0.36, z))
        ps.append(taper(bx(0.38, 0.1, 0.38, cap), 0.62).at(x, 0.77, z))
    return ps


# ---- a stall -----------------------------------------------------------------------------------------------------------


def lowered(ps):
    """A stall brought down to those who keep it: what is on the table comes down with it, what is tall is made lower."""
    drop = 1.03 * (1 - FOLK)
    for p in ps:
        lo, hi = p.v[:, 1].min(), p.v[:, 1].max()
        mid, h = (lo + hi) / 2, hi - lo
        if mid >= 1.9 or h > 0.8:
            p.v[:, 1] *= FOLK
        elif mid >= 0.65:
            p.v[:, 1] -= drop
    return ps


def table_cloth():
    xs = np.linspace(-0.92, -0.02, 9)
    fold = [0, 1, 0, -1, 0, 1, 0, -1, 0]
    prof = [(-0.42, 1.03, 0), (-0.412, 1.069, 0), (0.404, 1.069, 0), (0.425, 1.054, 0.15), (0.432, 0.93, 0.8), (0.434, 0.8, 1.0)]
    rows = [[(x, y, z + fold[i] * 0.017 * amp) for i, x in enumerate(xs)] for z, y, amp in prof]
    main = sheet(rows, red, want=(0, 1, 0))
    edge = sheet([[(x, 0.8, 0.434 + fold[i] * 0.017) for i, x in enumerate(xs)], [(x, 0.742 - abs(fold[i]) * 0.012, 0.436 + fold[i] * 0.019) for i, x in enumerate(xs)]], hem, want=(0, 0, 1))
    hang = sheet(rows[3:], red, want=(0, 0, 1))
    return [main, edge, under(hang, (0, 0, -0.008), 0.6), under(edge, (0, 0, -0.008), 0.6)]


def scales():
    ps = [cyl(0.05, 0.065, 0.03, iron, seg=8).at(-0.3, 1.095, 0.08), cyl(0.011, 0.014, 0.42, iron, seg=5).at(-0.3, 1.3, 0.08)]
    ps.append(ball(0.022, bar, sub=1).soft(70).at(-0.3, 1.52, 0.08))
    tilt = 0.1
    ps.append(box(0.4, 0.016, 0.016, iron).rot('z', tilt).at(-0.3, 1.5, 0.08))
    for k in (-1, 1):
        x, top = -0.3 + k * 0.19 * math.cos(tilt), 1.5 + k * 0.19 * math.sin(tilt)
        y = top - 0.165
        ps.append(loft([(0, 0.048, 0.048), (0.026, 0.078, 0.078)], bar, seg=8, steps=1).at(x, y, 0.08))
        for i in range(3):
            a = i / 3 * TAU + 0.5
            ps.append(tube([(x, top, 0.08), (x + math.cos(a) * 0.07, y + 0.026, 0.08 + math.sin(a) * 0.07)], 0.004, iron, sides=3, steps=1, caps='none'))
    return ps


def stall_pieces(ware):
    ps = []
    # The boards of the top, and a batten under them at either end.
    for i in range(4):
        ps.append(bx(1.9, 0.06, 0.196, pale if i % 2 else brown, (0.012, -0.012, 0.008, -0.016)[i], 1.03, -0.3 + i * 0.2, b=0.012))
    for x in (-0.84, 0.84):
        ps.append(bx(0.07, 0.05, 0.74, woodD, x, 0.975, 0))
    # Three trestles: two legs apart at the floor and together under the top, a bar pegged across them.
    for x in (-0.8, 0, 0.8):
        for k in (-1, 1):
            ps.append(box(0.07, 1.04, 0.07, woodD).rot('x', -k * 0.25).at(x, 0.5, k * 0.15))
            ps.append(cyl(0.014, 0.014, 0.1, peg, seg=4).rot('z', X90).at(x, 0.36, k * 0.158))
        ps.append(bx(0.05, 0.06, 0.5, woodD, x, 0.36, 0))
    ps.append(bx(1.66, 0.05, 0.05, woodD, 0, 0.62, 0))
    # The frame of the awning: four posts, the two behind the taller, a rail from post to post, a brace in each corner.
    for x in (-0.94, 0.94):
        ps.append(bx(0.065, 2.86, 0.065, post, x, 1.43, -0.43))
        ps.append(bx(0.065, 2.5, 0.065, post, x, 1.25, 0.43, b=0.01))
        ps.append(box(0.05, 0.05, 0.94, post).rot('x', 0.395).at(x, 2.655, 0))
    for s in (-1, 1):
        for y, z in ((2.83, -0.43), (2.47, 0.43)):
            ps.append(box(0.36, 0.04, 0.04, post).rot('z', -s * 0.785).at(s * 0.82, y - 0.125, z))
    ps.append(bx(2.0, 0.05, 0.05, post, 0, 2.83, -0.43))
    ps.append(bx(2.0, 0.05, 0.05, post, 0, 2.47, 0.43))
    # A cloth over the trader's end of the table, hanging down the front, with a border to it.
    ps += table_cloth()
    # On it: a chest of coin, its lid back, and a pair of scales.
    ps.append(bx(0.3, 0.17, 0.2, wood, -0.66, 1.165, -0.1, b=0.015))
    for dx in (-0.09, 0.09):
        ps.append(bx(0.034, 0.176, 0.208, iron, -0.66 + dx, 1.165, -0.1))
    lid = [box(0.3, 0.03, 0.2, wood, bevel=0.008)] + [box(0.034, 0.038, 0.208, iron).at(dx, 0, 0) for dx in (-0.09, 0.09)]
    for p in lid:
        ps.append(p.rot('x', -1.1).at(-0.66, 1.3, -0.215))
    ps.append(bx(0.262, 0.02, 0.164, coin, -0.66, 1.25, -0.1))
    for i in range(7):
        c = cyl(0.036, 0.036, 0.014, coin, seg=5).rot('x', (rr(i, 2) - 0.5) * 0.7).rot('z', (rr(i, 3) - 0.5) * 0.7)
        ps.append(c.at(-0.75 + (i % 4) * 0.06, 1.268 + (i % 2) * 0.012, -0.13 + (i // 4) * 0.07))
    ps.append(cyl(0.036, 0.036, 0.04, coin, seg=6).at(-0.47, 1.09, 0.22))
    ps.append(cyl(0.036, 0.036, 0.014, coin, seg=6).at(-0.4, 1.077, 0.27))
    ps += scales()
    # The crate under the table, and a sack beside it.
    for k in (-1, 1):
        ps.append(bx(0.5, 0.36, 0.035, wood, 0.42, 0.19, k * 0.2))
        ps.append(bx(0.035, 0.36, 0.38, wood, 0.42 + k * 0.235, 0.19, 0))
        for kz in (-1, 1):
            ps.append(bx(0.05, 0.385, 0.05, woodD, 0.42 + k * 0.24, 0.1925, kz * 0.205))
    ps.append(bx(0.5, 0.03, 0.42, woodD, 0.42, 0.02, 0))
    bag = loft([(0, 0.13, 0.13), (0.06, 0.195, 0.195), (0.2, 0.21, 0.21), (0.34, 0.165, 0.165), (0.425, 0.06, 0.06), (0.45, 0.05, 0.05), (0.51, 0.09, 0.09)], sack, seg=8, steps=1).soft(60)
    bag.tint(0x5a4a30, 0.8, lambda v: 1 - np.abs(v[:, 1] - 0.44) / 0.025)
    bag.warp(lambda v: v + np.stack([v[:, 1] * 0.08, 0 * v[:, 1], -v[:, 1] * 0.05], axis=1))
    ps.append(bag.scale(1, 1, 0.9).at(-0.4, 0, -0.05))
    # The board on two cords from the front rail.
    ps.append(bx(0.36, 0.26, 0.03, pale, 0.47, 2.22, 0.43, b=0.01))
    for k in (-1, 1):
        ps.append(bx(0.012, 0.13, 0.012, cord, 0.47 + k * 0.14, 2.4, 0.43))
    if ware == 3:
        # What it sells is wood: a pile of logs, and sawn boards beside it.
        for i, (z, row) in enumerate(((-0.16, 0), (0, 0), (0.16, 0), (-0.08, 1), (0.08, 1), (0, 2))):
            g = log(0.078, 0.62 + (rr(i, 1) - 0.5) * 0.05, Skin(0x7a5a3a if i % 2 else 0x6a4c30, vary=0.1), n=8).rot('y', i * 1.1).rot('z', X90)
            ps.append(g.at(0.58 + (rr(i, 2) - 0.5) * 0.03, 1.14 + row * 0.136, z - 0.02))
        for i in range(6):
            ps.append(bx(0.15, 0.045, 0.6, Skin(0xa98658 if i % 2 else 0x97764c, vary=0.1)).rot('y', (rr(i, 4) - 0.5) * 0.09).at(0.1 + (i % 2) * 0.012, 1.083 + i * 0.046, 0))
        for i in range(3):
            ps.append(log(0.07, 0.44, Skin(0x6a4c30, vary=0.1), n=6).rot('z', 0.3 - i * 0.3).at(0.32 + i * 0.1, 0.36, -0.06 + i * 0.06))
        # A tree, cut into the board.
        ps.append(Piece([(0.385, 2.175, 0.446), (0.555, 2.175, 0.446), (0.47, 2.325, 0.446), (0.47, 2.2, 0.456)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], Skin(0x3e5a36, vary=0.06)))
        ps.append(bx(0.03, 0.07, 0.012, woodD, 0.47, 2.15, 0.447))
    elif ware == 0:
        # It takes rock: what it has had of the dwarfs today lies in a heap on the boards, and in the crate.
        heap = ((0.3, 0, -0.14, 1.0), (0.62, 0, -0.1, 1.15), (0.44, 0, 0.16, 0.95), (0.74, 0, 0.17, 0.85), (0.16, 0, 0.12, 0.7), (0.46, 0.17, 0.0, 0.9), (0.62, 0.16, 0.06, 0.7))
        for i, (x, y, z, s) in enumerate(heap):
            sk = Skin(RAW[i % 5], vary=0.1, flat=True, rough=0.95)
            g = rock(0.29 * s, 0.2 * s, 0.25 * s, sk, seed=i + 31, sub=2 if s >= 1.0 else 1, rough=0.2 if s >= 1.0 else 0.26)
            ps.append(g.rot('y', i * 1.3).at(x, 1.06 + 0.095 * s + y, z))
        for i in range(4):
            g = rock(0.22, 0.17, 0.2, Skin(RAW[(i + 2) % 5], vary=0.1, flat=True, rough=0.95), seed=i + 41, sub=1, rough=0.26)
            ps.append(g.rot('y', i * 2.1).at(0.3 + (i % 2) * 0.22, 0.36 + (0.07 if i > 1 else 0), -0.08 + (0.14 if i > 1 else 0)))
        # A block of rock, cut into the board.
        ps.append(rock(0.2, 0.15, 0.03, Skin(0x77736b, vary=0.1, flat=True), seed=9, sub=1, rough=0.2).at(0.47, 2.215, 0.447))
    elif ware == 1:
        # It takes coal: a shallow tray of it on the boards, heaped, and more in the crate.
        ps.append(bx(0.74, 0.03, 0.56, woodD, 0.47, 1.075, 0))
        for k in (-1, 1):
            ps.append(bx(0.74, 0.09, 0.03, wood, 0.47, 1.12, k * 0.28))
            ps.append(bx(0.03, 0.09, 0.56, wood, 0.47 + k * 0.37, 1.12, 0))
        black = Skin(0x0c0d10, rough=0.5, flat=True, vary=0.2)
        ps.append(loft([(0, 0.35, 0.26), (0.07, 0.25, 0.19), (0.125, 0.1, 0.08)], black, seg=8, steps=1, caps='top').at(0.47, 1.09, 0))

        def lump(i, size):
            sk = Skin(0x2c2e36, metal=0.6, rough=0.25, flat=True, vary=0.2) if i % 5 == 0 else Skin(0x15161a if i % 2 else 0x0c0d10, rough=0.5, flat=True, vary=0.22)
            r = (0.124 + rr(i, 5) * 0.072) * size
            return rock(r, r * 0.85, r, sk, seed=i + 1, sub=1, rough=0.3)

        for i in range(13):
            a, d = i * 2.4, math.sqrt((i + 0.5) / 13) * 0.28
            ps.append(lump(i, 1.1).at(0.47 + math.cos(a) * d * 1.08, 1.135 + (0.3 - d) * 0.4, math.sin(a) * d * 0.8))
        for i in range(6):
            ps.append(lump(i + 3, 1.3).at(0.28 + (i % 3) * 0.14, 0.37 + (0.06 if i > 2 else 0), -0.1 + ((i * 3) % 4) * 0.07))
        # A black lump, cut into the board.
        ps.append(rock(0.2, 0.18, 0.032, Skin(0x17181c, vary=0.1, rough=0.5, flat=True), seed=4, sub=1, rough=0.2).at(0.47, 2.215, 0.447))
    else:
        # It takes iron: the bars are stacked crosswise on the boards, and there are more in the crate.
        bsk = lambda i: Skin(0x7a828e if i % 2 else 0x6a717c, metal=0.85, rough=0.38, vary=0.04)  # noqa: E731
        for row in range(3):
            for i in range(3 - (1 if row > 1 else 0)):
                g = ingot(0.5, 0.07, 0.112, bsk(i + row))
                if row % 2:
                    g.rot('y', X90)
                o = (i - (0.5 if row > 1 else 1)) * 0.15
                ps.append(g.at(0.47 + (o if row % 2 else 0), 1.095 + row * 0.072, 0 if row % 2 else o))
        for i in range(3):
            ps.append(ingot(0.42, 0.07, 0.11, bsk(i)).rot('z', 0.5).at(0.3 + i * 0.12, 0.33, -0.08 + i * 0.07))
        # A bar, cut into the board.
        ps.append(ingot(0.085, 0.24, 0.03, Skin(0x6a717c, metal=0.85, rough=0.38)).rot('z', X90).at(0.47, 2.21, 0.447))
    return lowered(ps)


def awning_pieces():
    """The cloth over a stall: striped, sagging between the rails that carry it, a scalloped edge to the front."""
    a, b = Skin(0xf4f4f4, vary=0.04, rough=0.95), Skin(0xa6a6a6, vary=0.04, rough=0.95)
    sn, cs = math.sin(0.359), math.cos(0.359)

    def at(x, s):
        z, y = 0.06 + s * cs, 2.672 + 0.045 - s * sn
        u = max(0.0, 1 - (z / 0.43) ** 2)
        w = max(0.0, 1 - (x / 0.85) ** 2)
        y -= 0.11 * u * w
        if abs(x) > 0.94:
            y -= (abs(x) - 0.94) * 0.4
        return (x, y, z)

    ss = (-0.6, -0.523, -0.3, -0.064, 0.18, 0.395, 0.6)
    ps = []
    for i in range(6):
        sk = b if i % 2 else a
        x0 = -1.02 + i * 0.34
        top = sheet([[at(x, s) for x in (x0, x0 + 0.17, x0 + 0.34)] for s in ss], sk, want=(0, 1, 0))
        ps += [top, under(top, (0, -0.02, 0), 0.7)]
        # The edge of it hangs down at the front, each stripe to a round point.
        l, r = at(x0, 0.6), at(x0 + 0.34, 0.6)
        zf = l[2]
        out = [l, (x0, l[1] - 0.06, zf + 0.004), (x0 + 0.075, l[1] - 0.155, zf + 0.01), (x0 + 0.17, (l[1] + r[1]) / 2 - 0.2, zf + 0.014), (x0 + 0.265, r[1] - 0.155, zf + 0.01), (x0 + 0.34, r[1] - 0.06, zf + 0.004), r]
        flap = Piece(out, [tuple(range(7))], sk)
        if np.dot(np.cross(flap.v[1] - flap.v[0], flap.v[3] - flap.v[0]), (0, 0, 1)) < 0:
            flip(flap)
        ps += [flap, under(flap, (0, 0, -0.012), 0.7)]
    for p in ps:
        p.v[:, 1] *= FOLK
    return ps


# ---- the same, broken ------------------------------------------------------------------------------------------------------


def stall_wreck_pieces():
    ps = []
    # The top, broken across the middle: each half lies down at the break, its far end up on what is left of a trestle.
    for k in (-1, 1):
        half = []
        for i in range(4):
            length = 0.7 + ((i * 3 + (1 if k > 0 else 2)) % 4) * 0.075
            zc = -0.3 + i * 0.2
            half.append(box(length, 0.06, 0.192, pale if i % 2 else brown).at(length / 2, 0, zc))
            half.append(spike(0.085, 0.22, split, 4).rot('z', -X90).scale(1, 0.34, 1).at(length + 0.085, 0.004, zc + 0.02))
            half.append(spike(0.05, 0.13, split, 3).rot('z', -X90).scale(1, 0.5, 1).at(length + 0.05, -0.012, zc - 0.05))
        half.append(box(0.07, 0.05, 0.74, woodD).at(0.11, -0.055, 0))
        for g in half:
            ps.append(g.rot('z', -0.36).rot('y', math.pi - 0.16 if k > 0 else 0.11).at(k * 0.95, 0.375, 0.06 if k > 0 else -0.03))
        # Under its far end: the legs of the trestle, broken and lying across each other.
        ps.append(lay(snapped(0.52, 0.07, woodD), k * 0.8, 0.045, 0.1, 1.25 * k))
        ps.append(lay(snapped(0.5, 0.07, woodD), k * 0.83, 0.115, -0.08, -0.7 * k, 0, 0.08))
        ps.append(lay(snapped(0.44, 0.07, woodD), k * 0.74, 0.185, 0.04, 2.2 * k, 0, -0.1))
        ps.append(lay(box(0.055, 0.06, 0.46, woodD), k * 0.9, 0.25, 0, 0.3 * k, 0, 0.2 * k))
        ps.append(lay(snapped(0.5, 0.07, woodD, 2), k * 0.62, 0.04, -0.33 * k, 0.4 + k))
    # The trestle that stood in the middle, flat on the floor; and the rail that ran under the top, in two.
    ps.append(lay(box(1.04, 0.07, 0.07, woodD), 0.05, 0.04, -0.38, 0.5))
    ps.append(lay(snapped(0.86, 0.07, woodD), -0.12, 0.04, 0.44, -0.35))
    ps.append(lay(snapped(0.78, 0.05, woodD), 0.42, 0.035, -0.3, 0.2))
    ps.append(lay(snapped(0.7, 0.05, woodD), -0.5, 0.035, 0.33, -1.0))
    # The posts of the awning, snapped off short: four stumps, each with a ragged top...
    for x, z, h, tilt in ((-0.94, -0.43, 0.5, 0.1), (0.94, -0.43, 0.36, -0.14), (-0.94, 0.43, 0.3, -0.1), (0.94, 0.43, 0.44, 0.12)):
        st = join([box(0.065, h, 0.065, post).at(0, h / 2, 0), spike(0.036, 0.11, split, 4).at(0.012, h + 0.045, -0.01), spike(0.026, 0.07, split, 3).at(-0.018, h + 0.03, 0.018)])
        ps.append(lay(st, x, 0, z, 0, tilt, tilt * 0.8))
    # ... and what was above them, down across the wreck: the long ones lie over the broken top.
    ps.append(lay(snapped(1.9, 0.065, post), -0.02, 0.3, 0.2, 0.42, 0, 0.13))
    ps.append(lay(snapped(1.5, 0.065, post), 0.3, 0.045, 0.74, -0.2))
    ps.append(lay(snapped(1.25, 0.065, post, 2), -0.52, 0.05, 0.8, 0.5))
    ps.append(lay(snapped(1.3, 0.05, post), 0.5, 0.04, -0.47, -0.06))
    # The cloth of the table, in a heap where it slid off, its border still showing.
    ps.append(mound(0.3, 0.135, 0.2, red, 3).at(-0.52, 0, 0.5))
    ps.append(mound(0.19, 0.165, 0.176, red, 5).at(-0.3, 0, 0.62))
    ps.append(lay(box(0.5, 0.02, 0.3, red), -0.66, 0.05, 0.3, 0.5, 0.15, 0.1))
    ps.append(lay(box(0.42, 0.03, 0.03, hem), -0.44, 0.125, 0.7, 0.35, 0, 0.05))
    # The chest, on its side and empty, its lid torn back; one coin they did not see.
    ps.append(lay(box(0.3, 0.17, 0.2, wood, bevel=0.015), -0.86, 0.105, 0.7, 0.6, 1.57, 0))
    for dx in (-0.09, 0.09):
        ps.append(lay(box(0.034, 0.176, 0.208, iron).at(dx, 0, 0), -0.86, 0.105, 0.7, 0.6, 1.57, 0))
    ps.append(lay(box(0.31, 0.03, 0.2, wood), -0.98, 0.03, 0.95, 0.6))
    ps.append(lay(box(0.26, 0.16, 0.012, Skin(0x241a12, edge=0)).at(0, 0.088, 0), -0.86, 0.105, 0.7, 0.6, 1.57, 0))
    ps.append(cyl(0.036, 0.036, 0.014, coin.but(glow=0.16), seg=6).at(-0.6, 0.012, 0.9))
    # The scales: the post bent over, the beam off it, a pan here and a pan there.
    ps.append(cyl(0.05, 0.065, 0.03, iron, seg=8).at(-0.22, 0.02, 0.86))
    ps.append(lay(cyl(0.013, 0.013, 0.42, iron, seg=5), -0.1, 0.03, 0.9, 0.3, 0, 1.45))
    ps.append(lay(box(0.4, 0.016, 0.016, iron), 0.12, 0.02, 0.98, -0.5))
    ps.append(loft([(0, 0.048, 0.048), (0.026, 0.078, 0.078)], bar, seg=8, steps=1).at(0.34, 0.005, 0.84))
    ps.append(lay(loft([(-0.013, 0.048, 0.048), (0.013, 0.078, 0.078)], bar, seg=8, steps=1), -0.34, 0.06, 0.94, 0, 1.2, 0))
    # What it sold: logs rolled away over the floor, and the sawn boards with them - some of them in two.
    for i, (x, z, yaw) in enumerate(((0.62, 0.3, 0.3), (0.98, 0.52, -1.1), (0.3, 0.62, 1.9), (1.1, -0.1, 0.9), (0.7, -0.22, -0.4), (0.86, 0.86, 0.15))):
        g = log(0.078, 0.62, Skin(0x7a5a3a if i % 2 else 0x6a4c30, vary=0.1), n=8).rot('y', i * 1.1).rot('z', X90)
        ps.append(lay(g, x, 0.08 + (0.13 if i == 5 else 0), z, yaw))
    for i, (x, z, yaw, length) in enumerate(((0.16, 0.03, 0.6, 0.6), (0.34, -0.04, 1.3, 0.6), (-0.02, 0.22, -0.3, 0.34), (0.5, 0.1, 2.0, 0.3), (0.2, -0.44, 0.9, 0.6), (1.08, 0.3, 0.2, 0.27))):
        sk = Skin(0xa98658 if i % 2 else 0x97764c, vary=0.1)
        g = snapped(length, 0.045, sk).scale(1, 1, 3.3) if length < 0.5 else box(length, 0.045, 0.15, sk)
        ps.append(lay(g, x, 0.03 + (i % 3) * 0.046 + (0.14 if i == 2 else 0), z, yaw, 0, 0.3 if i == 2 else 0))
    # The crate, stove in: its sides flat on the floor, and what was in it among them.
    ps.append(lay(box(0.5, 0.035, 0.36, wood), 0.36, 0.02, -0.6, 0.3))
    ps.append(lay(box(0.38, 0.035, 0.36, wood), 0.72, 0.03, -0.72, -0.5, 0, 0.12))
    ps.append(lay(snapped(0.3, 0.035, wood).scale(1, 1, 8), 0.12, 0.05, -0.76, 1.1, 0, -0.1))
    for i in range(3):
        ps.append(lay(log(0.07, 0.44, Skin(0x6a4c30, vary=0.1), n=6).rot('z', X90), 0.3 + i * 0.22, 0.09, -0.52 - i * 0.1, 0.4 + i * 0.9))
    # The sack, slit open: flat, with what was in it run out over the floor.
    ps.append(mound(0.25, 0.11, 0.19, sack, 7).at(-0.42, 0, -0.36))
    grain = Skin(0xd9c58c, vary=0.08, flat=True)
    ps.append(mound(0.34, 0.035, 0.24, grain, 9, seg=9).at(-0.2, 0, -0.28))
    for i in range(5):
        ps.append(spike(0.04, 0.03, grain, 4).at(-0.02 + (i % 3) * 0.09, 0.015, -0.1 - i * 0.07))
    # Its board, down from the rail and split along the tree that was cut into it.
    ps.append(lay(box(0.17, 0.03, 0.26, pale), 0.5, 0.02, 1.02, 0.2))
    ps.append(lay(box(0.17, 0.03, 0.26, pale), 0.71, 0.02, 1.0, -0.25))
    tree = Piece([(-0.085, 0, 0.075), (0.085, 0, 0.075), (0, 0, -0.075), (0, 0.01, 0.03)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], Skin(0x3e5a36, vary=0.06)).outward()
    ps.append(lay(tree, 0.52, 0.036, 1.03, 0.2))
    return ps


def rag(w, length, sk, seed, n=3, amp=0.02):
    """A strip of cloth lying: `w` wide along x, `length` along z, rumpled, with an under side."""
    rng = np.random.default_rng(seed)
    rows = [[(x, (rng.random() - 0.5) * 2 * amp, -length / 2 + length * j / n) for x in (-w / 2, w / 2)] for j in range(n + 1)]
    top = sheet(rows, sk, want=(0, 1, 0))
    return join([top, under(top, (0, -0.014, 0), 0.7)])


def awning_wreck_pieces():
    a, b = Skin(0xf4f4f4, vary=0.04, rough=0.95), Skin(0xa6a6a6, vary=0.04, rough=0.95)
    ps = []
    # Over the half of the top that lies towards the barrow: three stripes, sagging between the timbers.
    for i in range(3):
        s = b if i % 2 else a
        x, y = 0.3 + i * 0.3, 0.12 + i * 0.105
        ps.append(lay(rag(0.31, 0.62, s, i + 1, 3, 0.03), x, y + 0.07, 0.02, -0.16, 0.06 - i * 0.04, 0.36))
        # The end of it hangs down behind the wreck, to the floor.
        ps.append(lay(rag(0.31, 0.4, s, i + 4, 2, 0.02), x + 0.05, y - 0.01, -0.42, -0.16, -0.5, 0.3))
    # On the floor before the stall: three stripes more, rumpled, their points to the front.
    for i in range(3):
        s = a if i % 2 else b
        x = -0.92 + i * 0.33
        ps.append(lay(rag(0.33, 0.78, s, i + 7, 4, 0.022), x, 0.045 + (i % 2) * 0.03, 0.9, 0.18, (i - 1) * 0.07, 0.1 if i % 2 else -0.06))
        flap = Piece([(-0.165, 0, -0.1), (0.165, 0, -0.1), (0.09, 0, 0.03), (0, 0, 0.08), (-0.09, 0, 0.03)], [(4, 3, 2, 1, 0)], s)
        ps.append(lay(join([flap, under(flap, (0, -0.012, 0), 0.7)]), x + 0.085, 0.035, 1.36, 0.18))
    # And a strip of it caught on the stump at the back, hanging to the floor.
    ps.append(lay(rag(0.2, 0.5, a, 11, 3, 0.02), -0.94, 0.3, -0.62, 0.1, -0.95, 0))
    ps.append(lay(rag(0.2, 0.34, b, 12, 2, 0.015), -0.92, 0.045, -0.94, 0.3, 0.05, 0.08))
    return ps


# ---- the barrow --------------------------------------------------------------------------------------------------------------


def wheel(R=0.3):
    """A wheel about its middle, its axle along x: a rim of wood shod with iron, eight spokes and a nave."""
    out = [lathe([(R - 0.012, -0.035), (R - 0.012, 0.035), (R - 0.075, 0.028), (R - 0.075, -0.028)], 12, woodD).rot('z', X90)]
    out.append(lathe([(R - 0.014, -0.023), (R, -0.02), (R, 0.02), (R - 0.014, 0.023)], 12, iron).rot('z', X90))
    for i in range(4):
        out.append(box(0.036, 2 * (R - 0.07), 0.032, wood).rot('x', i * math.pi / 4))
    out.append(cyl(0.06, 0.06, 0.13, woodD, seg=8).rot('z', X90))
    out.append(cyl(0.03, 0.03, 0.16, iron, seg=6).rot('z', X90))
    return out


def barrow_pieces():
    """Pushed towards +z: one wheel before, two shafts behind, and a load of cut wood under a rope."""
    ps = [p.at(0, 0.3, 0.72) for p in wheel()]
    ps.append(cyl(0.022, 0.022, 0.66, iron, seg=6).rot('z', X90).at(0, 0.3, 0.72))
    for k in (-1, 1):
        ps.append(bx(0.034, 0.2, 0.05, iron, k * 0.3, 0.345, 0.715))
    # The tray, wider at the top than at the bottom.
    ps.append(bx(0.62, 0.05, 0.9, pale, 0, 0.52, 0.1, b=0.01))
    for k in (-1, 1):
        ps.append(box(0.05, 0.3, 0.92, wood, bevel=0.012).rot('z', k * -0.22).at(k * 0.34, 0.68, 0.1))
    ps.append(box(0.7, 0.3, 0.05, wood, bevel=0.012).rot('x', -0.25).at(0, 0.68, 0.56))
    # Shafts, from the wheel back to the hands; and the legs it rests on.
    for k in (-1, 1):
        ps.append(box(0.05, 0.05, 1.85, woodD).rot('x', 0.2).at(k * 0.3, 0.6, -0.2))
        ps.append(cyl(0.031, 0.031, 0.2, Skin(0x3f2c1c, vary=0.06), seg=6).rot('x', X90).at(0, 0, -0.83).rot('x', 0.2).at(k * 0.3, 0.6, -0.2))
        ps.append(bx(0.05, 0.62, 0.05, woodD, k * 0.3, 0.31, -0.3))
    ps.append(bx(0.6, 0.04, 0.04, woodD, 0, 0.2, -0.3))
    # The load.
    for i in range(6):
        g = log(0.085, 0.8 + (rr(i, 1) - 0.5) * 0.06, Skin(0x7a5a3a if i % 2 else 0x6a4c30, vary=0.1), n=7).rot('y', i * 0.9).rot('x', X90)
        ps.append(g.at(-0.17 + (i % 3) * 0.17, 0.66 + (i // 3) * 0.15, 0.08 + (rr(i, 2) - 0.5) * 0.04))
    ps.append(tube([(-0.295, 0.7, 0.08), (-0.25, 0.87, 0.08), (0, 0.915, 0.08), (0.25, 0.87, 0.08), (0.295, 0.7, 0.08)], 0.016, cord, sides=4, steps=1))
    for p in ps:
        p.scale(FOLK)
    return ps


def barrow_wreck_pieces():
    """Its wheel off, its tray stove in, its shafts snapped, its load all about."""
    ps = [p.rot('z', X90).at(0.2, 0.04, 0.7) for p in wheel()]
    ps.append(lay(cyl(0.022, 0.022, 0.5, iron, seg=6).rot('z', X90), -0.22, 0.03, 0.82, 0.7))
    # The tray: its floor broken across, its sides fallen outwards, its front flat before it.
    a = join([box(0.62, 0.05, 0.42, pale), spike(0.09, 0.2, split, 4).rot('x', X90).scale(2.2, 0.3, 1).at(0.1, 0, 0.27), spike(0.06, 0.16, split, 3).rot('x', X90).scale(1.6, 0.4, 1).at(-0.17, 0, 0.25)])
    ps.append(lay(a, 0.02, 0.1, -0.16, 0.12, -0.2, 0))
    c = join([box(0.62, 0.05, 0.4, pale), spike(0.08, 0.18, split, 4).rot('x', -X90).scale(2, 0.3, 1).at(-0.12, 0, -0.26)])
    ps.append(lay(c, -0.03, 0.09, 0.3, -0.16, 0.2, 0.05))
    for k in (-1, 1):
        ps.append(lay(box(0.05, 0.3, 0.92, wood, bevel=0.012), k * 0.42, 0.05, 0.08 + k * 0.05, k * 0.14, 0, k * -1.42))
    ps.append(lay(box(0.7, 0.3, 0.05, wood, bevel=0.012), 0.05, 0.03, 0.56, -0.1, -1.5, 0))
    # The shafts: one whole, one in two; and the legs it stood on, kicked away.
    ps.append(lay(box(0.05, 0.05, 1.85, woodD), -0.33, 0.035, -0.5, 0.16))
    ps.append(lay(snapped(1.0, 0.05, woodD).rot('y', X90), 0.3, 0.035, -0.82, -0.3))
    ps.append(lay(snapped(0.7, 0.05, woodD).rot('y', -X90), 0.38, 0.14, -0.1, 0.5, 0.22, 0))
    ps.append(lay(snapped(0.44, 0.05, woodD), 0.0, 0.035, -1.05, 0.3))
    ps.append(lay(snapped(0.44, 0.05, woodD), -0.1, 0.04, -0.62, -1.0))
    # The load, rolled out of it; and the rope that held it.
    for i, (x, z, yaw, y) in enumerate(((-0.1, 0.12, 0.2, 0.25), (0.26, 0.3, -0.5, 0.2), (0.02, -0.42, 1.2, 0.08), (0.34, -0.5, 0.3, 0.08), (-0.3, -0.2, -0.2, 0.08), (0.1, 0.02, 1.5, 0.3))):
        g = log(0.085, 0.8, Skin(0x7a5a3a if i % 2 else 0x6a4c30, vary=0.1), n=7).rot('y', i * 0.9).rot('z', X90)
        ps.append(lay(g, x, y + 0.01, z, yaw + X90, 0, 0.12 if i in (0, 5) else 0))
    ps.append(tube([(0.05, 0.016, 0.02), (0.2, 0.016, 0.16), (0.36, 0.016, 0.2), (0.5, 0.016, 0.36)], 0.016, cord, sides=4, steps=1))
    ps.append(tube([(-0.04, 0.016, 0.47), (0.12, 0.016, 0.42), (0.27, 0.016, 0.37)], 0.016, cord, sides=4, steps=1))
    for p in ps:
        p.scale(FOLK)
    return ps


def star_pieces():
    """What goes round the head of one who has been knocked senseless: four points, standing, its face to the front."""
    sk = Skin(0xffe9a0, glow=1.5, edge=0, ao=0)
    v = []
    for i in range(8):
        a = i / 8 * TAU
        r = 0.1 if i % 2 == 0 else 0.03
        v.append((math.sin(a) * r, math.cos(a) * r, 0.0))
    v += [(0, 0, 0.02), (0, 0, -0.02)]
    f = []
    for i in range(8):
        f += [(i, (i + 1) % 8, 8), ((i + 1) % 8, i, 9)]
    return [Piece(v, f, sk).outward()]


# ---- the leaves of the great gate ------------------------------------------------------------------------------------------------


def stud(x, y, z, s, out, sk):
    v = [(x - s, y - s, z), (x + s, y - s, z), (x + s, y + s, z), (x - s, y + s, z), (x, y, z + out)]
    return Piece(v, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], sk).outward()


def gate_pieces(side):
    """A cell and a half wide and four tall, shut, about its hinge: `side` -1 reaches from its hinge towards +x."""
    ps = []
    d = -side
    steel = Skin(0x6f7682, metal=0.9, rough=0.4)
    # Oak planks, bound in iron.
    for i in range(5):
        ps.append(bx(0.292, 3.92, 0.13, Skin(0x54402c if i % 2 else 0x614a33, vary=0.08), d * (0.154 + i * 0.298), 1.97, 0, b=0.016))
    for y in (0.42, 1.97, 3.5):
        ps.append(bx(1.44, 0.17, 0.18, iron, d * 0.75, y, 0, b=0.014))
        for i in range(5):
            for z in (-1, 1):
                ps.append(stud(d * (0.16 + i * 0.3), y, z * 0.09, 0.036, z * 0.034, steel))
    # The frame of the leaf, and the hinges it hangs by.
    ps.append(bx(0.09, 3.96, 0.2, iron, d * 0.045, 1.98, 0))
    ps.append(bx(0.07, 3.96, 0.19, iron, d * 1.465, 1.98, 0))
    for y in (0.42, 1.97, 3.5):
        ps.append(cyl(0.075, 0.075, 0.34, iron, seg=8).at(0, y, 0))
    # A ring to pull it to by, inside and out.
    for z in (-1, 1):
        ps.append(torus(0.11, 0.02, steel, seg=8, sides=4).rot('x', X90).rot('x', -z * 0.12).at(d * 1.18, 1.45, z * 0.118))
        ps.append(bx(0.05, 0.05, 0.05, iron, d * 1.18, 1.565, z * 0.1))
    # Runes down the meeting edge, that show in the dark.
    rune = Skin(0x4ff0e0, glow=1.2, edge=0, ao=0)
    for z in (-0.07, 0.07):
        ps.append(bx(0.05, 0.62, 0.02, rune, d * 1.3, 2.62, z))
        ps.append(box(0.2, 0.05, 0.02, rune).rot('z', -d * 0.5).at(d * 1.225, 2.8, z))
        ps.append(box(0.15, 0.05, 0.02, rune).rot('z', -d * 0.5).at(d * 1.245, 2.55, z))
    return ps


# ---- what grows ----------------------------------------------------------------------------------------------------------------

BARK = 0x5d4630
BARK_PALE = 0x7a6248


def grade(p, lo, hi, y0=None, y1=None):
    """Its colour from `lo` at its foot to `hi` at its head, as the code paints what grows."""
    y = p.v[:, 1]
    y0 = y.min() if y0 is None else y0
    y1 = y.max() if y1 is None else y1
    t = np.clip((y - y0) / max(1e-6, y1 - y0), 0, 1)
    p.col = dskit.hexc(lo)[None, :] * (1 - t[:, None]) + dskit.hexc(hi)[None, :] * t[:, None]
    return p


def leafy(vary=0.1):
    return Skin(0x3d7240, rough=0.9, flat=True, vary=vary, edge=0.5)


def tier(r, h, y0, c, seed, n=6, cap=True):
    """One round of a pine's boughs: steep at the stem, spread at the foot, each bough to a point that droops."""
    rng = np.random.default_rng(seed)
    a0 = seed * 1.7
    v = [((rng.random() - 0.5) * 0.06, y0 + h, (rng.random() - 0.5) * 0.06)]
    for i in range(n):
        a = a0 + i / n * TAU
        m = r * (0.44 + rng.random() * 0.08)
        v.append((math.cos(a) * m, y0 + h * (0.4 + rng.random() * 0.08), math.sin(a) * m))
    for i in range(n):
        a = a0 + i / n * TAU + (rng.random() - 0.5) * 0.2
        m = r * (1.0 + rng.random() * 0.16)
        v.append((math.cos(a) * m, y0 - h * (0.03 + rng.random() * 0.09), math.sin(a) * m))
        a = a0 + (i + 0.5) / n * TAU
        m = r * (0.66 + rng.random() * 0.08)
        v.append((math.cos(a) * m, y0 + h * 0.1, math.sin(a) * m))
    mid = lambda i: 1 + i % n  # noqa: E731
    tip = lambda i: 1 + n + 2 * (i % n)  # noqa: E731
    notch = lambda i: 2 + n + 2 * (i % n)  # noqa: E731
    f = []
    for i in range(n):
        f += [(0, mid(i), mid(i + 1)), (mid(i), tip(i), notch(i)), (mid(i), notch(i), mid(i + 1)), (mid(i + 1), notch(i), tip(i + 1))]
    p = grade(Piece(v, f, leafy()), c[0], c[1]).outward()
    if not cap:
        return [p]
    w = [p.v[tip(i)] if k == 0 else p.v[notch(i)] for i in range(n) for k in (0, 1)] + [np.array((0.0, y0 + h * 0.3, 0.0))]
    q = Piece(w, [(2 * n, (j + 1) % (2 * n), j) for j in range(2 * n)], leafy(0.05).but(edge=0, ao=0))
    q.col[:] = dskit.hexc(c[0]) * 0.55
    # Its faces look down.
    nrm = np.cross(q.v[q.f[0][1]] - q.v[q.f[0][0]], q.v[q.f[0][2]] - q.v[q.f[0][0]])
    if nrm[1] > 0:
        flip(q)
    return [p, q]


def pine_pieces(size):
    h = 4.4 + size * 1.5
    bark = Skin(BARK, vary=0.1, flat=True, rough=0.95)
    r0 = 0.17 + size * 0.03
    ps = [loft([(0, r0 * 1.5, r0 * 1.5), (0.3, r0, r0), (h * 0.5, 0.07, 0.07)], bark, seg=5, steps=1, caps='none').grad(0.8, 1.0)]
    tiers = 3 + size
    base = 1.0 + size * 0.18
    for i in range(tiers):
        t = i / tiers
        r = base * (1 - t * 0.74)
        th = (h * 0.86) / tiers + 0.55
        c = (0x1f4a2c, 0x3d7240) if i % 2 else (0x1c4429, 0x376a3c)
        ps += tier(r, th, h * 0.14 + t * h * 0.8, c, size * 7 + i + 1, cap=i == 0)
    return ps


def lump(r, c, seed, n=6, sy=0.82, jit=0.1, floor=None):
    """A mass of leaves: faceted, wider than it is high. With `floor`, it stands on the ground and has no under side."""
    rng = np.random.default_rng(seed)
    rows = [(42, 0.0), (-6, 0.5), (-50, 0.0)]
    v = [(0.0, r * sy, 0.0)]
    for el, tw in rows:
        e = math.radians(el)
        for i in range(n):
            a = (i + tw) / n * TAU + seed
            m = r * math.cos(e) * (1 + (rng.random() - 0.5) * 2 * jit)
            v.append((math.cos(a) * m, r * sy * math.sin(e) * (1 + (rng.random() - 0.5) * jit), math.sin(a) * m))
    A = lambda i: 1 + i % n  # noqa: E731
    B = lambda i: 1 + n + i % n  # noqa: E731
    Cc = lambda i: 1 + 2 * n + i % n  # noqa: E731
    f = []
    for i in range(n):
        f += [(0, A(i), A(i + 1)), (A(i), B(i), A(i + 1)), (A(i + 1), B(i), B(i + 1)), (B(i), Cc(i + 1), B(i + 1)), (B(i), Cc(i), Cc(i + 1))]
    if floor is None:
        v.append((0.0, -r * sy * 0.93, 0.0))
        f += [(1 + 3 * n, Cc(i + 1), Cc(i)) for i in range(n)]
    p = Piece(v, f, leafy(0.12))
    # Turned the right way out: by a face of its crown.
    q = p.f[0]
    if np.cross(p.v[q[1]] - p.v[q[0]], p.v[q[2]] - p.v[q[0]])[1] < 0:
        flip(p)
    return grade(p, c[0], c[1])


def broad_pieces(size, gold):
    h = 3.3 + size * 0.95
    bark = Skin(BARK_PALE if gold else BARK, vary=0.1, flat=True, rough=0.95)
    r1 = 0.2 + size * 0.03
    ps = [loft([(0, r1 * 1.45, r1 * 1.45), (0.32, r1, r1), (h * 0.56, 0.11, 0.11)], bark, seg=5, steps=1, caps='none').grad(0.8, 1.0)]
    leaf = ((0xa86424, 0xe0aa32), (0x9a5820, 0xd49a2c), (0xb47428, 0xecbc44)) if gold else ((0x2f6a30, 0x5c9a42), (0x2a6230, 0x4f8c3c), (0x377434, 0x69a648))
    r0 = 0.95 + size * 0.2
    lumps = [(0, h * 0.74, 0, r0), (-0.62 - size * 0.1, h * 0.62, 0.2, r0 * 0.72), (0.58 + size * 0.1, h * 0.64, -0.25, r0 * 0.76), (0.1, h * 0.6, 0.62 + size * 0.08, r0 * 0.66)]
    if size > 0:
        lumps.append((-0.15, h * 0.92, -0.2, r0 * 0.6))
    for i, (x, y, z, r) in enumerate(lumps):
        ps.append(lump(r, leaf[i % 3], i + size * 5 + (40 if gold else 0)).at(x, y, z))
        if 1 <= i <= 3:
            # A bough from the stem into it.
            ps.append(tube([(0, h * (0.22 + i * 0.05), 0), (x * 0.9, y - r * 0.3, z * 0.9)], [0.09, 0.05], bark, sides=4, steps=1, caps='none'))
    return ps


def octa(r, sk):
    v = [(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)]
    return Piece(v, [(0, 2, 4), (4, 2, 1), (1, 2, 5), (5, 2, 0), (4, 3, 0), (1, 3, 4), (5, 3, 1), (0, 3, 5)], sk).outward()


def blade(x, z, h, lean, turn, c, w=0.05):
    """A blade of grass: three sides, bent over."""
    v = []
    for j, (t, k, m) in enumerate(((0, 1.0, 0.0), (0.55, 0.62, 0.35))):
        for i in range(3):
            a = i / 3 * TAU
            v.append((math.cos(a) * w * k + math.sin(lean) * h * m, h * t, math.sin(a) * w * k))
    v.append((math.sin(lean) * h * 1.25, h * math.cos(lean), 0.0))
    f = []
    for i in range(3):
        k = (i + 1) % 3
        f += [(i, k, k + 3, i + 3), (i + 3, k + 3, 6)]
    p = grade(Piece(v, f, Skin(c[1], rough=0.9, flat=True, edge=0.4)).outward(), c[0], c[1])
    return p.rot('y', turn).at(x, 0, z)


def tuft(ps, n, spread, h, c):
    for i in range(n):
        a, r = i * 2.4, spread * (0.3 + 0.7 * ((i * 7) % 5) / 4)
        ps.append(blade(math.cos(a) * r, math.sin(a) * r, h * (0.7 + 0.3 * ((i * 3) % 4) / 3), 0.2 + 0.12 * (i % 3), -a, c))


def bloom(ps, x, z, h, c, heart=None):
    stem = Skin(0x4c7a36, rough=0.9, flat=True)
    v = [(math.cos(i / 3 * TAU) * 0.011, y, math.sin(i / 3 * TAU) * 0.011) for y in (0, h) for i in range(3)]
    ps.append(Piece(v, [(i, (i + 1) % 3, (i + 1) % 3 + 3, i + 3) for i in range(3)], stem).outward().at(x, 0, z))
    v = [(math.cos(i / 5 * TAU) * 0.062, 0.0, math.sin(i / 5 * TAU) * 0.062) for i in range(5)] + [(0, 0.03, 0), (0, -0.035, 0)]
    f = []
    for i in range(5):
        f += [(5, (i + 1) % 5, i), (6, i, (i + 1) % 5)]
    head = Piece(v, f, Skin(c, rough=0.8, flat=True, vary=0.1, edge=0.3)).outward()
    if heart is not None:
        head.tint(heart, 1.0, lambda q: (q[:, 1] > 0.02).astype(float))
    ps.append(head.rot('x', 0.35).rot('y', x * 9 + z * 5).at(x, h + 0.03, z))


def frond(c):
    """A frond of fern: it rises from the middle, arches out and droops at its point."""
    v = [(0.0, 0.0, 0.0), (0.2, 0.25, -0.085), (0.2, 0.25, 0.085), (0.4, 0.31, -0.06), (0.4, 0.31, 0.06), (0.57, 0.19, 0.0)]
    f = [(0, 1, 2), (1, 3, 4, 2), (3, 5, 4)]
    top = grade(Piece(v, f, Skin(c[1], rough=0.9, flat=True, vary=0.08, edge=0.3)), c[0], c[1], 0.0, 0.3)
    if np.cross(top.v[1] - top.v[0], top.v[2] - top.v[0])[1] < 0:
        flip(top)
    return [top, under(top, (0, -0.008, 0), 0.6)]


def growth_pieces(kind):
    ps = []
    if kind in (0, 1):
        # A bush; the second kind carries berries.
        r = 0.36 + kind * 0.07
        c = (0x2c5c2e, 0x4f8a3c) if kind else (0x33642f, 0x5d963f)
        g = lump(r, c, kind + 3, n=6, sy=0.9, floor=0).scale(1.15, 1, 1.05).at(0, r * 0.62, 0)
        g.v[:, 1] = np.maximum(g.v[:, 1], 0.0)
        ps.append(g)
        g2 = lump(r * 0.62, (0x2f5f2e, 0x58903c), kind + 9, n=5, sy=0.95, floor=0).at(r * 0.75, r * 0.42, -r * 0.3)
        g2.v[:, 1] = np.maximum(g2.v[:, 1], 0.0)
        ps.append(g2)
        if kind:
            berry = Skin(0xc23a2c, rough=0.6, flat=True, edge=0, ao=0.3)
            for i in range(5):
                a = i * 1.9
                y = r * (0.55 + 0.3 * (i % 2))
                m = r * (1.02 if i % 2 == 0 else 0.86)
                ps.append(octa(0.052, berry).at(math.cos(a) * m * 1.1, y, math.sin(a) * m))
    elif kind == 2:
        tuft(ps, 6, 0.26, 0.42, (0x3f7a34, 0x86b84e))
    elif kind == 3:
        tuft(ps, 5, 0.3, 0.3, (0x4a8036, 0x9cc45a))
    elif kind == 4:
        # White flowers.
        tuft(ps, 3, 0.2, 0.24, (0x3f7a34, 0x7fb04a))
        for i in range(4):
            bloom(ps, math.cos(i * 1.7) * 0.24, math.sin(i * 1.7) * 0.24, 0.2 + 0.07 * (i % 3), 0xf4f0e2, 0xf2c436)
    elif kind == 5:
        # Yellow and violet ones.
        tuft(ps, 3, 0.2, 0.22, (0x3f7a34, 0x7fb04a))
        for i in range(5):
            bloom(ps, math.cos(i * 1.4 + 1) * 0.26, math.sin(i * 1.4 + 1) * 0.26, 0.18 + 0.08 * (i % 3), 0xf2c436 if i % 2 else 0x9a6ad8)
    elif kind == 6:
        # A fern: fronds that arch out from the middle.
        for i in range(6):
            fr = frond((0x2f6a34, 0x64a04a))
            s = 0.85 + 0.3 * ((i * 3) % 4) / 3
            for p in fr:
                ps.append(p.scale(s).rot('y', i * 1.05))
    else:
        # A stone the moss has taken.
        g = rock(0.62, 0.4, 0.52, Skin(0x8d8a80, vary=0.1, flat=True, rough=0.95), seed=23, sub=1, rough=0.22).at(0, 0.16, 0)
        g.tint(0x5f8f3c, 0.8, lambda v: np.clip((v[:, 1] - 0.08) / 0.14, 0, 1))
        ps.append(g)
        tuft(ps, 3, 0.36, 0.2, (0x3f7a34, 0x7fb04a))
    return ps


# ---- all of it ---------------------------------------------------------------------------------------------------------------------


def P(name, pieces, **kw):
    return part('valley.' + name, pieces, group=GROUP, **kw)


def makers():
    m = {}
    m['yard'] = lambda: P('yard', fence_pieces(), ao=(0.3, 0.6), edge=0.35, ground=0.0)
    for w in range(4):
        m['table%d' % w] = lambda w=w: P('table%d' % w, stall_pieces(w), ao=(0.3, 0.6), edge=0.35, ground=0.0)
    m['awning'] = lambda: P('awning', awning_pieces(), ao=(0.3, 0.45), edge=0.25)
    m['tableWreck'] = lambda: P('tableWreck', stall_wreck_pieces(), ao=(0.3, 0.6), edge=0.35, ground=0.0)
    m['awningWreck'] = lambda: P('awningWreck', awning_wreck_pieces(), ao=(0.3, 0.45), edge=0.25, ground=0.0)
    m['barrow'] = lambda: P('barrow', barrow_pieces(), ao=(0.22, 0.6), edge=0.35, ground=0.0)
    m['barrowWreck'] = lambda: P('barrowWreck', barrow_wreck_pieces(), ao=(0.22, 0.6), edge=0.35, ground=0.0)
    m['star'] = lambda: P('star', star_pieces(), ao=None, edge=0)
    for i, side in enumerate((-1, 1)):
        m['gate%d' % i] = lambda i=i, side=side: P('gate%d' % i, gate_pieces(side), ao=(0.25, 0.5), edge=0.4)
    for n in range(3):
        m['pine%d' % n] = lambda n=n: P('pine%d' % n, pine_pieces(n), ao=(0.9, 0.4), edge=0.25)
        m['broad%d' % n] = lambda n=n: P('broad%d' % n, broad_pieces(n, False), ao=(0.9, 0.45), edge=0.25)
        m['gold%d' % n] = lambda n=n: P('gold%d' % n, broad_pieces(n, True), ao=(0.9, 0.4), edge=0.25)
    for k in range(8):
        m['bush%d' % k] = lambda k=k: P('bush%d' % k, growth_pieces(k), ao=(0.3, 0.4), edge=0.25, ground=0.0)
    return m


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    """Every part (or those whose names start with one of `only`); gives the triangles of each."""
    m = makers()
    if only is None:
        dskit.clear(GROUP)
    out = {}
    for name, make in m.items():
        if only is None or any(name.startswith(o) for o in only):
            out[name] = tris(make())
    return out


def lineup(group='valley.preview'):
    """Everything side by side."""
    dskit.clear(group)
    st = lambda n, at, turn=(0, 0, 0), dye=(1, 1, 1): dskit.stand('vp.%s.%d' % (n, int(at[0] * 10)), 'valley.' + n, at, dye=dye, turn=turn, group=group)  # noqa: E731
    dyes = ((0.62, 0.3, 0.26), (0.3, 0.42, 0.6), (0.72, 0.6, 0.3), (0.36, 0.5, 0.32))
    for w in range(4):
        st('table%d' % w, (w * 3.4, 0, 0))
        st('awning', (w * 3.4, 0, 0), dye=dyes[w])
        st('barrow', (w * 3.4 + 1.2, 0, -0.9), turn=(0, 0.1, 0))
    st('tableWreck', (14.2, 0, 0))
    st('awningWreck', (14.2, 0, 0), dye=dyes[0])
    st('barrowWreck', (15.4, 0, -0.9))
    st('yard', (19.5, 0, 0))
    st('gate0', (23.5, 0, 0))
    st('gate1', (26.5, 0, 0))
    for n in range(3):
        st('pine%d' % n, (n * 3.0, 0, -7))
        st('broad%d' % n, (9 + n * 3.4, 0, -7))
        st('gold%d' % n, (19.5 + n * 3.4, 0, -7))
    for k in range(8):
        st('bush%d' % k, (k * 1.2, 0, -3.5))
    st('star', (10.5, 0.5, -3.5))
    dskit.show(GROUP, False)


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'valley.bin'), group=GROUP, strip='valley.')
