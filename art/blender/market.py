# The market hall as it is built up (`src/art/market.ts`). First of timber: posts on the low wall, two great ones in
# the middle, trusses, a roof frame over the whole of it, striped cloth over some of that and hung along the walls,
# and the desk of whoever keeps the market, before a banner. Then in stone: a floor of flags with a star in the middle
# of it, stone piers and two great pillars, walls of board, a roof of shingles, wheels of candles, and stands that stay.
# Writes src/art/models/market.bin.
#
# The hall is twenty metres by twenty and five high, and stands about its middle: x across, z out through its front,
# the floor at y = 0. Round it, in the outermost metre, goes the wall the dwarfs have laid, a metre high, with a way
# in four metres wide in the front of it and a pier two metres high - a lantern on that - at each corner, at either
# side of the way in, and half way along each side. What is made here stands on and within that. Where each piece
# goes is in `hall()` - the same places as `HALL` in `src/art/market.ts`.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import keg as kegs  # noqa: E402
import valley  # noqa: E402

from dskit import Piece, Skin, ball, box, cyl, join, loft, part, rock, torus, tube  # noqa: E402
from valley import bx, disc, flip, lay, log, sheet, under  # noqa: E402

TAU = math.tau
X90 = math.pi / 2
GROUP = 'market'

oak = Skin(0x6a5747, vary=0.09)
oakD = Skin(0x483a2e, vary=0.1)
oakL = Skin(0x7d6a56, vary=0.1)
board = Skin(0x5e4e41, vary=0.13)
boardD = Skin(0x4c3f34, vary=0.13)
peg = Skin(0xc4a374, vary=0.05)
iron = Skin(0x34373d, metal=0.8, rough=0.5, vary=0.05)
brass = Skin(0xc79a3c, metal=0.9, rough=0.34, vary=0.04)
cream = Skin(0xd3ccbd, vary=0.03, rough=0.97)
white = Skin(0xf2f2f2, vary=0.03, rough=0.97)
cord = Skin(0xb9a67c, rough=0.95)
pale = Skin(0x93918e, vary=0.06, rough=0.88)
paleD = Skin(0x7b7978, vary=0.07, rough=0.9)
dark = Skin(0x55524f, vary=0.08, rough=0.85)
wax = Skin(0xe9dcb4, rough=0.7, glow=0.25)
flame = Skin(0xffb648, glow=2.6)
SHINGLE = (0x4d433b, 0x584c43, 0x443b34, 0x5f5349, 0x524840)

# The line the middle of the rafters follows, from the ridge to the eaves.
EAVE, RIDGE = 9.86, 4.70


def slope(x):
    return RIDGE - abs(x) / EAVE * 1.3


PITCH = math.atan2(1.3, EAVE)
BAY = 4.86
SIDE = 9.72  # the line of the walls
ARCADE = 4.0  # the line of the two great posts, and the long beams they carry


def rnd(seed):
    return np.random.default_rng(seed)


def beam(a, b, w, h, sk, bevel=0.018):
    """A squared timber from one point to another: `w` broad, `h` deep."""
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    p = box(float(np.linalg.norm(d)), h, w, sk, bevel=bevel)
    p.rot('z', math.atan2(d[1], math.hypot(d[0], d[2]))).rot('y', math.atan2(-d[2], d[0]))
    m = (a + b) / 2
    return p.at(*m)


def brace(a, b, bow, w, h, sk, n=5):
    """A brace grown to its shape: from one point to another, bowed by so much (across its own plane)."""
    a, b, bow = np.array(a, float), np.array(b, float), np.array(bow, float)
    pts = [a + (b - a) * t + bow * math.sin(t * math.pi) for t in np.linspace(0, 1, n)]
    return join([beam(pts[i], pts[i + 1] + (pts[i + 1] - pts[i]) * 0.04, w, h, sk, bevel=0.0) for i in range(n - 1)])


def pegs(at, axis='x', n=2, gap=0.09, long=0.34):
    ps = []
    for i in range(n):
        p = cyl(0.017, 0.017, long, peg, seg=6)
        p.rot('z' if axis == 'x' else 'x', X90)
        ps.append(p.at(at[0], at[1] + (i - (n - 1) / 2) * gap, at[2]))
    return ps


def strap(x, y, z, w, h, d, t=0.012):
    """A band of iron round a squared timber."""
    return [box(w + t * 2, h, d + t * 2, iron, bevel=0.006).at(x, y, z)]


def octo(rows, sk, turn=math.pi / 8):
    """An eight-sided pillar, by (height, half its breadth)."""
    k = 1 / math.cos(math.pi / 8)
    return loft([(y, r * k, r * k) for y, r in rows], sk.but(flat=True), seg=8, steps=1, turn=turn)


def square(rows, sk):
    """A squared block of stone, by (height, half its breadth, half its depth)."""
    q = math.sqrt(2)
    return loft([(y, rx * q, rz * q) for y, rx, rz in rows], sk.but(flat=True), seg=4, steps=1, turn=math.pi / 4)


# ---- timber: the posts, the trusses, the frame of the roof ---------------------------------------------------------------


def post_pieces():
    """One of the posts along a wall, its back to the wall: on the masonry, up to the plate. It faces +z, into the hall."""
    ps = [bx(0.44, 0.12, 0.44, dark, 0, 1.05, 0.03, b=0.02)]
    ps.append(bx(0.28, 1.98, 0.28, oak, 0, 2.1, 0, b=0.03))
    ps += strap(0, 1.3, 0, 0.28, 0.07, 0.28) + strap(0, 2.72, 0, 0.28, 0.07, 0.28)
    # The head of it is broader, where the plate lies on it; and two braces go up to that.
    ps.append(bx(0.72, 0.13, 0.3, oakD, 0, 3.03, 0, b=0.03))
    for s in (-1, 1):
        ps.append(brace((s * 0.1, 2.28, 0), (s * 0.78, 3.08, 0), (s * 0.06, -0.07, 0), 0.1, 0.13, oakD))
    ps.append(brace((0, 2.28, 0.1), (0, 3.2, 0.86), (0, -0.07, 0.06), 0.1, 0.13, oakD))
    ps += pegs((0, 2.42, 0), 'x')
    return ps


def great_pieces():
    """One of the two great posts: four timbers bound into one on a stone foot, spreading into four boughs under the long beam."""
    ps = [square([(0, 0.78, 0.78), (0.12, 0.78, 0.78), (0.16, 0.72, 0.72), (0.3, 0.72, 0.72), (0.42, 0.5, 0.5)], dark)]
    for sx in (-1, 1):
        for sz in (-1, 1):
            ps.append(bx(0.235, 3.44, 0.235, oak if sx * sz > 0 else oakL.but(c=0x735f4d), sx * 0.13, 2.1, sz * 0.13, b=0.035))
    for y in (0.62, 1.55, 2.3):
        ps += strap(0, y, 0, 0.5, 0.09, 0.5, 0.016)
        for a in range(4):
            ps += [ball(0.022, iron, sub=1).at(math.cos(a * X90) * 0.27, y, math.sin(a * X90) * 0.27)]
    # The head.
    ps.append(square([(3.42, 0.28, 0.28), (3.56, 0.42, 0.42), (3.7, 0.46, 0.46), (3.81, 0.46, 0.46)], oakD))
    for k in range(4):
        a = k * X90
        c, s = math.cos(a), math.sin(a)
        # Along the long beam the boughs reach further than across it.
        far, top = (1.55, 3.86) if abs(s) > 0.5 else (1.05, 3.92)
        ps.append(brace((c * 0.2, 2.4, s * 0.2), (c * far, top, s * far), (c * 0.16, -0.16, s * 0.16), 0.17, 0.2, oakD, n=6))
    return ps


def truss_pieces(great=False):
    """Half of a truss, from the middle of the hall to a side wall (+x): the tie across, half the king post, the strut under the long beam."""
    ps = [beam((0, 3.3, 0), (SIDE + 0.12, 3.3, 0), 0.24, 0.28, oak)]
    ps.append(beam((0, slope(0) - 0.01, 0), (EAVE + 0.06, slope(EAVE + 0.06) - 0.01, 0), 0.17, 0.22, oakD))
    ps.append(bx(0.13, 1.06, 0.24, oakD, 0.065, 3.93, 0, b=0.0))
    if not great:
        ps.append(bx(0.24, 0.46, 0.22, oakD, ARCADE, 3.62, 0, b=0.02))
        ps += pegs((ARCADE, 3.36, 0), 'z', 1, long=0.3)
        for s in (-1, 1):
            ps.append(brace((ARCADE + s * 0.1, 3.44, 0), (ARCADE + s * 0.95, slope(ARCADE + s * 0.95) - 0.05, 0), (0, 0.02, 0), 0.1, 0.13, oakD, n=3))
    ps.append(brace((0.1, 3.46, 0), (1.55, slope(1.55) - 0.04, 0), (0, 0.03, 0), 0.11, 0.14, oakD, n=4))
    ps.append(beam((6.7, 3.44, 0), (6.7, slope(6.7) - 0.02, 0), 0.14, 0.16, oakD))
    # Iron where the tie takes the king post.
    ps += strap(0.1, 3.3, 0, 0.2, 0.34, 0.24)
    ps += strap(SIDE - 0.5, 3.3, 0, 0.09, 0.28, 0.24)
    return ps


def frame_in_pieces():
    """A bay of the roof's frame, the half of it by the ridge: half the ridge beam, the rafters, and the short timbers between them."""
    ps = [beam((0.06, slope(0) - 0.2, -BAY / 2), (0.06, slope(0) - 0.2, BAY / 2), 0.12, 0.26, oakD)]
    for i, z in enumerate((-1.62, 0, 1.62)):
        ps.append(beam((0, slope(0), z), (ARCADE + 0.05, slope(ARCADE + 0.05), z), 0.11, 0.17, oak if i % 2 else oakL))
    for i, x in enumerate((1.25, 2.65)):
        for j, z in enumerate((-2.03, -0.81, 0.81, 2.03)):
            if (i + j) % 2:
                continue
            w = 0.72 if abs(z) > 1.5 else 1.52
            ps.append(box(0.09, 0.12, w, oakL).rot('z', -PITCH).at(x, slope(x), z))
    return ps


def frame_out_pieces():
    """The half of it by the wall: the long beam the great posts carry, the rafters on to the eaves, and the plate on the wall."""
    ps = [beam((ARCADE, 3.95, -BAY / 2), (ARCADE, 3.95, BAY / 2), 0.27, 0.28, oakD), beam((SIDE, 3.21, -BAY / 2), (SIDE, 3.21, BAY / 2), 0.26, 0.23, oakD)]
    for i, z in enumerate((-1.62, 0, 1.62)):
        ps.append(beam((ARCADE, slope(ARCADE), z), (EAVE + 0.08, slope(EAVE + 0.08), z), 0.11, 0.17, oakL if i % 2 else oak))
    for i, x in enumerate((5.35, 6.8, 8.3)):
        for j, z in enumerate((-2.03, -0.81, 0.81, 2.03)):
            if (i + j) % 2:
                continue
            w = 0.72 if abs(z) > 1.5 else 1.52
            ps.append(box(0.09, 0.12, w, oakL).rot('z', -PITCH).at(x, slope(x), z))
    return ps


# ---- cloth ----------------------------------------------------------------------------------------------------------------

STRIPES = 10
RAFTERS = (-BAY / 2, -1.62, 0.0, 1.62, BAY / 2)


def roof_cloth(x0, x1, hang, which):
    """Cloth over a bay of the roof, every second stripe of it: it lies on the rafters, hangs in between them, and over the edge."""
    wide = BAY - 0.1

    def at(x, z):
        k = next(i for i in range(4) if z <= RAFTERS[i + 1] + 1e-6)
        t = (z - RAFTERS[k]) / (RAFTERS[k + 1] - RAFTERS[k])
        u = (x - x0) / (x1 - x0)
        sag = math.sin(max(0.0, min(1.0, t)) * math.pi) ** 1.3 * (0.09 + 0.05 * math.sin(u * 7 + k * 1.9)) * (0.35 + 0.65 * math.sin(max(0.0, min(1.0, u)) * math.pi))
        return (x, slope(x) + 0.105 - sag, z)

    xs = np.linspace(x0, x1, 8)
    ps = []
    for i in range(STRIPES):
        if i % 2 != which:
            continue
        z0 = -wide / 2 + wide * i / STRIPES
        zs = (z0, z0 + wide / STRIPES / 2, z0 + wide / STRIPES)
        sk = white if which else cream
        top = sheet([[at(x, z) for z in zs] for x in xs], sk, want=(0, 1, 0))
        ps += [top, under(top, (0, -0.016, 0), 0.74)]
        if hang:
            # Over the edge of it, to a round point.
            e = [at(x1, z) for z in zs]
            out = [e[0], (x1 + 0.03, e[0][1] - 0.13, zs[0] + 0.01), (x1 + 0.04, e[1][1] - 0.25, zs[1]), (x1 + 0.03, e[2][1] - 0.13, zs[2] - 0.01), e[2], e[1]]
            f = Piece(out, [tuple(range(6))], sk)
            if np.dot(np.cross(f.v[1] - f.v[0], f.v[3] - f.v[0]), (1, 0, 0)) < 0:
                flip(f)
            ps += [f, under(f, (-0.012, 0, 0), 0.74)]
    return ps


def drape_pieces(which, wide=4.5, drawn=1.0, seed=0):
    """Cloth hung along a wall between two posts, every second stripe of it: in folds, to the top of the masonry. It faces +z."""
    top, foot = 3.02, 1.03
    n = 4  # of the net to a stripe
    ps = []

    def at(s, t):
        # `drawn` less than one: it is drawn aside, and bound back half way down.
        w = 1.0
        if drawn < 1:
            w = 1 - (1 - drawn) * min(1.0, max(0.0, t) / 0.55) ** 1.4 if t <= 0.55 else drawn + (1 - drawn) * 0.28 * ((t - 0.55) / 0.45)
        x = -wide / 2 + s * wide * w
        fold = math.sin(s * STRIPES * TAU * 0.75 + seed) * (0.035 + 0.05 * t) / max(0.45, w)
        swell = 0.05 * math.sin(s * 5 + seed * 2) * t
        y = top + (foot - top) * t + 0.02 * math.sin(s * 17 + seed) * t - 0.045 * abs(math.sin(s * STRIPES * math.pi)) * (1 - t) ** 6
        return (x, y, 0.07 + fold + swell)

    ts = (0, 0.12, 0.3, 0.45, 0.55, 0.7, 0.86, 1.0)
    for i in range(STRIPES):
        if i % 2 != which:
            continue
        sk = white if which else cream
        ss = [(i + k / n) / STRIPES for k in range(n + 1)]
        f = sheet([[at(s, t) for s in ss] for t in ts], sk, want=(0, 0, 1))
        ps += [f, under(f, (0, 0, -0.014), 0.7)]
    if which == 0:
        # The pole it is on, its rings, and - bound back - the cord.
        ps.append(cyl(0.028, 0.028, wide + 0.2, oakD, seg=7).rot('z', X90).at(0, top + 0.045, 0.07))
        for i in range(STRIPES + 1):
            ps.append(torus(0.042, 0.008, brass, seg=8, sides=4).rot('y', X90).at(-wide / 2 + wide * i / STRIPES, top + 0.03, 0.07))
        if drawn < 1:
            c = -wide / 2 + wide * drawn / 2
            ps.append(torus(1, 0.05, brass, seg=14, sides=5).scale(wide * drawn / 2 + 0.05, 0.9, 0.16).at(c, top + (foot - top) * 0.55, 0.09))
    return ps


def scales_sign(r, sk, t=0.02):
    """A pair of scales over a coin, flat, facing +z, of the size of a round of radius r."""
    ps = [bx(0.07 * r, 1.15 * r, t, sk, 0, 0.06 * r, 0)]
    ps.append(box(1.25 * r, 0.075 * r, t, sk).at(0, 0.5 * r, 0))
    ps.append(ball(0.085 * r, sk, sub=1).scale(1, 1, 0.5).at(0, 0.66 * r, 0))
    ps.append(bx(0.5 * r, 0.085 * r, t, sk, 0, -0.53 * r, 0))
    for s in (-1, 1):
        x = s * 0.58 * r
        for d in (-1, 1):
            ps.append(beam((x, 0.48 * r, 0), (x + d * 0.24 * r, -0.02 * r, 0), t * 0.7, 0.03 * r, sk, 0))
        v = [(x + math.cos(a) * 0.29 * r, -0.02 * r + math.sin(a) * 0.19 * r) for a in np.linspace(math.pi, TAU, 7)]
        pan = Piece([(a, b, t / 2) for a, b in v] + [(a, b, -t / 2) for a, b in v], [tuple(range(7)), tuple(reversed(range(7, 14)))] + [(i, 7 + i, 7 + (i + 1) % 7, (i + 1) % 7) for i in range(7)], sk).outward()
        ps.append(pan)
    return ps


def banner_pieces():
    """The banner behind the desk: madder red, a border of gold, the scales; on a pole between two brackets. It faces +z."""
    ps = []
    red, redD = Skin(0x74231f, vary=0.03, rough=0.97), Skin(0x54181a, vary=0.03, rough=0.97)
    gold = Skin(0xc99a3a, vary=0.05, rough=0.55, metal=0.4)
    w, top, foot = 1.5, 3.0, 1.12

    def at(x, y):
        t = (top - y) / (top - foot)
        return (x, y, 0.1 + 0.03 * math.sin(x * 4.2) * t + 0.012 * math.sin(x * 11 + y * 2) * t)

    xs = np.linspace(-w, w, 15)
    cloth = sheet([[at(x, y) for x in xs] for y in np.linspace(top, foot + 0.3, 7)], red, want=(0, 0, 1))
    ps.append(cloth)
    # Its foot: seven tongues.
    for i in range(7):
        x0, x1 = -w + 2 * w * i / 7, -w + 2 * w * (i + 1) / 7
        y = foot + 0.3
        a, b, c = at(x0, y), at(x1, y), at((x0 + x1) / 2, foot)
        ps.append(Piece([a, c, b], [(0, 1, 2)], redD if i % 2 else red))
        ps.append(ball(0.035, gold, sub=1).at(c[0], c[1] - 0.02, c[2]))
    off = lambda x, y, d=0.012: (at(x, y)[0], at(x, y)[1], at(x, y)[2] + d)  # noqa: E731
    for y0, y1 in ((top - 0.06, top - 0.15), (foot + 0.43, foot + 0.34)):
        ps.append(sheet([[off(x, y0) for x in xs], [off(x, y1) for x in xs]], gold, want=(0, 0, 1)))
    for s in (-1, 1):
        ys = np.linspace(top - 0.06, foot + 0.34, 7)
        ps.append(sheet([[off(s * (w - 0.06), y), off(s * (w - 0.15), y)] for y in ys], gold, want=(0, 0, 1)))
    ps += [p.at(0, 2.16, 0.15) for p in scales_sign(0.62, gold)]
    for s in (-1, 1):
        ps.append(ball(0.075, brass, sub=2).at(s * (w + 0.16), top + 0.04, 0.1))
    ps.append(cyl(0.035, 0.035, 2 * w + 0.3, oakD, seg=8).rot('z', X90).at(0, top + 0.04, 0.1))
    return ps


def sign_pieces():
    """Over the way in: a round of oak bound with iron, the scales on it in brass. It faces +z."""
    r = 0.46
    ps = [cyl(r, r, 0.08, board, seg=20, bevel=0.01).rot('x', X90)]
    for x in (-0.23, 0, 0.23):
        ps.append(bx(0.012, 2 * math.sqrt(r * r - x * x) - 0.04, 0.085, boardD, x, 0, 0))
    ps.append(torus(r, 0.035, iron, seg=24, sides=6).rot('x', X90))
    ps += [p.at(0, -0.02, 0.055) for p in scales_sign(0.4, brass, 0.025)]
    ps.append(bx(0.07, 0.3, 0.07, iron, 0, r + 0.02, -0.02))
    return ps


def lamp_pieces():
    """A lantern on a chain, about the point it hangs from."""
    ps = [cyl(0.01, 0.01, 0.14, iron, seg=5).at(0, -0.07, 0), torus(0.03, 0.008, iron, seg=8, sides=4).rot('x', X90).at(0, -0.15, 0)]
    ps.append(loft([(-0.24, 0.13, 0.13), (-0.2, 0.1, 0.1), (-0.165, 0.03, 0.03)], iron, seg=6, steps=1))
    ps.append(loft([(-0.43, 0.075, 0.075), (-0.25, 0.092, 0.092)], Skin(0xffc060, glow=1.5), seg=6, steps=1, caps='none'))
    for i in range(6):
        a = i / 6 * TAU
        ps.append(beam((math.cos(a) * 0.08, -0.44, math.sin(a) * 0.08), (math.cos(a) * 0.098, -0.24, math.sin(a) * 0.098), 0.014, 0.014, iron, 0))
    ps.append(cyl(0.1, 0.08, 0.035, iron, seg=6).at(0, -0.45, 0))
    return ps


# ---- the desk of the one who keeps the market ---------------------------------------------------------------------------


def desk_pieces():
    """Two metres broad: panels, a top of one plank, and on it the book, the scales, an inkhorn, seals and coin. Its front is +z."""
    ps = []
    H = 0.7
    ps.append(bx(1.86, 0.09, 0.62, dark, 0, 0.045, 0, b=0.015))
    ps.append(bx(1.78, H - 0.16, 0.5, boardD, 0, 0.09 + (H - 0.16) / 2, 0))
    # The front: three panels between uprights, a round of brass on the middle one.
    for x in (-0.87, -0.3, 0.3, 0.87):
        ps.append(bx(0.09, H - 0.12, 0.07, oak, x, 0.08 + (H - 0.12) / 2, 0.25, b=0.012))
    for x, w in ((-0.585, 0.44), (0, 0.47), (0.585, 0.44)):
        ps.append(bx(w, 0.06, 0.05, oak, x, 0.13, 0.255))
        ps.append(bx(w, 0.06, 0.05, oak, x, H - 0.1, 0.255))
        ps.append(bx(w - 0.13, H - 0.36, 0.03, oakL, x, 0.35, 0.258, b=0.012))
    ps.append(cyl(0.125, 0.125, 0.03, brass, seg=18).rot('x', X90).at(0, 0.35, 0.28))
    ps += [p.at(0, 0.345, 0.3) for p in scales_sign(0.1, Skin(0x6b4a18, metal=0.6, rough=0.5), 0.008)]
    for s in (-1, 1):
        ps.append(bx(0.05, H - 0.14, 0.46, oak, s * 0.9, 0.09 + (H - 0.14) / 2, 0, b=0.01))
    top = bx(2.0, 0.065, 0.74, oakL, 0, H - 0.0, 0.01, b=0.018)
    ps.append(top)
    y = H + 0.033
    # The book, open on a slope towards whoever stands behind: its leaves written over.
    book = [bx(0.5, 0.02, 0.33, Skin(0x5a2320, vary=0.03), 0, 0.01, 0, b=0.006)]
    for s in (-1, 1):
        leaf = sheet([[(s * a, 0.028 + 0.028 * math.sin(min(1, a / 0.2) * math.pi * 0.85), z) for a in (0.004, 0.05, 0.11, 0.17, 0.23)] for z in (-0.145, 0.145)], Skin(0xe2d6b4, vary=0.02, rough=0.95), want=(0, 1, 0))
        book.append(leaf)
        for i in range(7):
            book.append(bx(0.15 - (i * 37 % 5) * 0.016, 0.002, 0.008, Skin(0x3a2c20), s * 0.12, 0.0555, -0.11 + i * 0.034))
    for p in book:
        ps.append(p.rot('x', 0.2).at(-0.02, y + 0.035, -0.1))
    ps.append(bx(0.46, 0.06, 0.05, oakD, -0.02, y + 0.03, 0.05))
    # The scales, of brass.
    sx = 0.62
    ps.append(cyl(0.05, 0.075, 0.03, brass, seg=10).at(sx, y + 0.015, 0.02))
    ps.append(cyl(0.011, 0.015, 0.36, brass, seg=6).at(sx, y + 0.2, 0.02))
    ps.append(ball(0.022, brass, sub=1).at(sx, y + 0.395, 0.02))
    ps.append(box(0.4, 0.016, 0.016, brass).rot('z', -0.1).at(sx, y + 0.37, 0.02))
    for s in (-1, 1):
        px, py = sx + s * 0.19, y + 0.37 - s * 0.019
        ps.append(loft([(0, 0.045, 0.045), (0.024, 0.076, 0.076)], brass, seg=10, steps=1).at(px, py - 0.21, 0.02))
        for i in range(3):
            a = i / 3 * TAU + 0.5
            ps.append(tube([(px, py, 0.02), (px + math.cos(a) * 0.07, py - 0.187, 0.02 + math.sin(a) * 0.07)], 0.0035, brass, sides=3, steps=1, caps='none'))
    coin = Skin(0xf6b21a, metal=0.9, rough=0.3, glow=0.12)
    for i, (x, z, n) in enumerate(((-0.62, 0.12, 6), (-0.53, 0.17, 3), (-0.55, 0.06, 4), (-0.7, 0.2, 2))):
        for j in range(n):
            ps.append(cyl(0.032, 0.032, 0.0125, coin, seg=9).at(x + (j * 7 % 3 - 1) * 0.003, y + 0.007 + j * 0.0135, z + (j * 5 % 3 - 1) * 0.003))
    # Ink in a horn, a quill in it; a candle; three rolls tied with a ribbon.
    ps.append(cyl(0.03, 0.036, 0.055, Skin(0x23262e, rough=0.4), seg=8).at(0.33, y + 0.028, -0.2))
    ps.append(tube([(0.33, y + 0.05, -0.2), (0.36, y + 0.17, -0.22), (0.42, y + 0.29, -0.24)], [0.004, 0.012, 0.002], Skin(0xe8e6de, rough=0.9), sides=4, steps=2, squash=0.3))
    ps.append(cyl(0.05, 0.055, 0.014, brass, seg=10).at(-0.38, y + 0.007, -0.22))
    ps.append(cyl(0.021, 0.024, 0.13, wax, seg=8).at(-0.38, y + 0.078, -0.22))
    ps.append(loft([(0, 0.007, 0.007), (0.014, 0.0135, 0.0135), (0.05, 0.002, 0.002)], flame, seg=6, steps=1).at(-0.38, y + 0.148, -0.22))
    for i, (dx, dy) in enumerate(((-0.03, 0), (0.035, 0), (0.002, 0.056))):
        ps.append(cyl(0.03, 0.03, 0.34, Skin(0xd8caa2, vary=0.04), seg=8).rot('x', X90).rot('y', 0.25).at(-0.78 + dx, y + 0.03 + dy, -0.08))
    return ps


# ---- stone: the floor, the piers, the pillars ----------------------------------------------------------------------------


def flag_pieces(k):
    """A metre of the floor: flags of one, two, three or four stones, their edges worn. Just proud of the rock under them."""
    cuts = (((-0.5, -0.5, 0.5, 0.5),), ((-0.5, -0.5, 0.5, 0.06), (-0.5, 0.06, 0.5, 0.5)), ((-0.5, -0.5, -0.08, 0.5), (-0.08, -0.5, 0.5, -0.04), (-0.08, -0.04, 0.5, 0.5)),
            ((-0.5, -0.5, 0.14, 0.02), (0.14, -0.5, 0.5, 0.2), (-0.5, 0.02, -0.06, 0.5), (-0.06, 0.02, 0.14, 0.5), (0.14, 0.2, 0.5, 0.5)))[k]
    rng = rnd(40 + k)
    ps = []
    for i, (x0, z0, x1, z1) in enumerate(cuts):
        g, e, h = 0.012, 0.03, 0.02 + rng.random() * 0.006
        a = [(x0 + g, z0 + g), (x1 - g, z0 + g), (x1 - g, z1 - g), (x0 + g, z1 - g)]
        b = [(x0 + g + e, z0 + g + e), (x1 - g - e, z0 + g + e), (x1 - g - e, z1 - g - e), (x0 + g + e, z1 - g - e)]
        v = [(x, 0.004, z) for x, z in a] + [(x, h + (rng.random() - 0.5) * 0.004, z) for x, z in b]
        f = [(4, 5, 6, 7)] + [(j, (j + 1) % 4, 4 + (j + 1) % 4, 4 + j) for j in range(4)]
        sk = Skin((0x93918e, 0x888684, 0x9c9a97, 0x807e7c)[(i + k) % 4], vary=0.0, rough=0.82)
        ps.append(Piece(v, f, sk).outward())
    # What shows between them.
    ps.append(Piece([(-0.5, 0.003, -0.5), (0.5, 0.003, -0.5), (0.5, 0.003, 0.5), (-0.5, 0.003, 0.5)], [(0, 3, 2, 1)], Skin(0x3b3936, rough=1, edge=0)))
    for p in ps:
        if np.cross(p.v[p.f[0][1]] - p.v[p.f[0][0]], p.v[p.f[0][2]] - p.v[p.f[0][0]])[1] < 0:
            p.f[0] = tuple(reversed(p.f[0]))
    return ps


def medal_pieces():
    """A quarter of the star in the middle of the floor: three metres from its middle to its rim, in the corner towards +x +z."""
    ps = []
    R = 2.96
    st = lambda c: Skin(c, rough=0.75, edge=0.6)  # noqa: E731
    brs = Skin(0xb98c34, metal=0.85, rough=0.36)

    def flat(pts, h, sk):
        v = [(x, h, z) for x, z in pts]
        p = Piece(v, [tuple(range(len(v)))], sk)
        if np.cross(p.v[1] - p.v[0], p.v[2] - p.v[0])[1] < 0:
            flip(p)
        return p

    def ring(r0, r1, h, sk, n=12):
        for i in range(n):
            a, b = i / n * X90, (i + 1) / n * X90
            ps.append(flat([(math.cos(a) * r0, math.sin(a) * r0), (math.cos(a) * r1, math.sin(a) * r1), (math.cos(b) * r1, math.sin(b) * r1), (math.cos(b) * r0, math.sin(b) * r0)], h, sk if not isinstance(sk, tuple) else sk[i % len(sk)]))

    # The corner outside the round, in two stones.
    cor = [(R, 0.0)] + [(math.cos(a) * R, math.sin(a) * R) for a in np.linspace(0, X90 / 2, 7)] + [(3.0, 3.0), (3.0, 0.0)]
    ps.append(flat(cor[1:], 0.02, st(0x888684)))
    ps.append(flat([(z, x) for x, z in cor[1:]], 0.02, st(0x93918e)))
    ring(2.62, R, 0.0225, (st(0x5b5854), st(0x66625d)), 10)
    ring(2.56, 2.62, 0.026, brs)
    ring(0, 2.56, 0.021, (st(0x9f9d99), st(0x959390)), 8)
    ring(1.36, 1.41, 0.0245, brs)
    # The star: eight long points, each of a light half and a dark one.
    for i in range(3):
        a = i * X90 / 2
        for s in (-1, 1):
            b = a + s * math.pi / 8
            if b < -1e-6 or b > X90 + 1e-6:
                continue
            tip, r = (2.46 if i % 2 == 0 else 1.95), 0.78
            ps.append(flat([(0, 0), (math.cos(a) * tip, math.sin(a) * tip), (math.cos(b) * r, math.sin(b) * r)], 0.028, st(0x3f4650 if s > 0 else 0x75281f)))
    ring(0, 0.3, 0.031, brs, 6)
    ring(0, 0.22, 0.033, st(0x2e3238), 6)
    return ps


def pier_pieces():
    """One of the stone piers along a wall, on the masonry, up to the plate. It faces +z."""
    ps = [square([(1.0, 0.33, 0.28), (1.16, 0.33, 0.28), (1.22, 0.27, 0.22)], paleD)]
    ps.append(square([(1.22, 0.24, 0.19), (2.62, 0.225, 0.18)], pale))
    ps.append(bx(0.2, 1.05, 0.03, paleD, 0, 1.92, 0.18, b=0.012))
    ps += [box(0.1, 0.1, 0.02, brass).rot('z', math.pi / 4).at(0, y, 0.198) for y in (1.6, 1.92, 2.24)]
    ps.append(square([(2.62, 0.25, 0.2), (2.68, 0.27, 0.22), (2.74, 0.25, 0.2)], paleD))
    ps.append(square([(2.74, 0.24, 0.19), (2.94, 0.36, 0.31), (3.095, 0.36, 0.31)], pale))
    return ps


def pillar_pieces():
    """One of the two great pillars: a stepped foot, eight sides, a belt of brass and a head cut in steps to the long beam."""
    ps = [square([(0, 0.95, 0.95), (0.16, 0.95, 0.95), (0.2, 0.91, 0.91)], dark), square([(0.2, 0.82, 0.82), (0.38, 0.82, 0.82), (0.46, 0.72, 0.72)], paleD)]
    ps.append(octo([(0.46, 0.68), (0.56, 0.68), (0.64, 0.58)], pale))
    ps.append(octo([(0.64, 0.545), (2.62, 0.5)], pale))
    # Each of its sides has a long sunk panel: shown by its frame.
    for i in range(8):
        a = i * TAU / 8
        r = 0.528
        g = [bx(0.2, 1.3, 0.02, paleD, 0, 1.62, r - 0.002, b=0.008), box(0.11, 0.11, 0.02, brass if i % 2 == 0 else dark).rot('z', math.pi / 4).at(0, 1.62, r + 0.012)]
        for p in g:
            p.v[:, 2] -= (p.v[:, 1] - 0.64) * 0.0227
            ps.append(p.rot('y', a))
    ps.append(octo([(0.74, 0.56), (0.8, 0.565), (0.86, 0.555)], brass))
    ps.append(octo([(2.5, 0.52), (2.56, 0.535), (2.62, 0.52)], brass))
    ps.append(octo([(2.62, 0.51), (2.72, 0.54), (2.92, 0.68), (2.98, 0.68)], paleD))
    ps.append(square([(2.98, 0.71, 0.71), (3.16, 0.71, 0.71), (3.21, 0.67, 0.67)], pale))
    # On that lies a bolster, cut in two steps, that takes the long beam: it reaches out under it.
    ps.append(square([(3.21, 0.42, 0.72), (3.27, 0.42, 0.9), (3.5, 0.42, 0.98)], paleD))
    ps.append(square([(3.5, 0.38, 1.12), (3.58, 0.38, 1.4), (3.82, 0.38, 1.48)], pale))
    for s in (-1, 1):
        ps.append(box(0.12, 0.12, 0.03, brass).rot('z', math.pi / 4).rot('y', s * X90).at(s * 0.713, 3.07, 0))
        ps.append(box(0.12, 0.12, 0.03, brass).rot('z', math.pi / 4).rot('y', 0 if s > 0 else math.pi).at(0, 3.07, s * 0.713))
        for z in (-0.5, 0, 0.5):
            ps.append(box(0.09, 0.09, 0.02, brass if z == 0 else dark).rot('z', math.pi / 4).rot('y', s * X90).at(s * 0.425, 3.39, z))
    return ps


# ---- board: the walls, the gables, the roof --------------------------------------------------------------------------------


def wall_pieces(k):
    """A bay of the wall, of boards between a sill and the plate: plain with a carved rail; or with shelves. It faces +z, its boards' faces at z = 0.06."""
    rng = rnd(70 + k)
    W = BAY - 0.3
    ps = [bx(W, 0.16, 0.2, oakD, 0, 1.08, 0, b=0.015)]
    x, i = -W / 2, 0
    while x < W / 2 - 0.01:
        w = min(W / 2 - x, 0.26 + rng.random() * 0.13)
        if W / 2 - (x + w) < 0.14:
            w = W / 2 - x
        ps.append(bx(w - 0.008, 2.0, 0.05, (board, boardD, Skin(0x66564a, vary=0.1), board)[int(rng.integers(4))], x + w / 2, 2.12, 0.02 + rng.random() * 0.012))
        x += w
        i += 1
    # A rail at the height of a hand, with a row of diamonds in it; and one under the plate.
    ps.append(bx(W, 0.2, 0.08, oak, 0, 2.02 if k == 0 else 1.36, 0.05, b=0.012))
    ps.append(bx(W, 0.1, 0.1, oak, 0, 2.99, 0.05, b=0.012))
    if k == 0:
        for j in range(13):
            ps.append(box(0.085, 0.085, 0.02, oakL if j % 2 else brass).rot('z', math.pi / 4).at(-W / 2 + W * (j + 0.5) / 13, 2.02, 0.092))
        for s in (-1, 1):
            ps.append(bx(0.13, 1.84, 0.09, oak, s * W / 6, 2.08, 0.045, b=0.012))
        return ps
    # Shelves, on brackets: jars, a small keg, rolls of cloth, a box.
    for y in (1.76, 2.34):
        ps.append(bx(W - 0.5, 0.045, 0.3, oakL, 0, y, 0.2, b=0.008))
        for x in (-1.75, -0.6, 0.6, 1.75):
            ps.append(beam((x, y - 0.24, 0.06), (x, y - 0.03, 0.29), 0.05, 0.05, oakD, 0))
    clay = (0x8a4f34, 0x5d6b66, 0xa98a5c, 0x45505c)
    cloths = (0x7a2c26, 0x2f4a3a, 0x2c3c5c, 0xc0a04e, 0x8a7a62)
    x = -1.92
    n = 0
    while x < 1.85:
        for y in (1.783, 2.363):
            j = int(rng.integers(5))
            c = Skin(clay[int(rng.integers(4))], rough=0.5, vary=0.02)
            if j <= 1:
                h = 0.17 + rng.random() * 0.12
                r = 0.06 + rng.random() * 0.03
                ps.append(loft([(0, r * 0.7, r * 0.7), (h * 0.4, r, r), (h * 0.78, r * 0.62, r * 0.62), (h * 0.86, r * 0.5, r * 0.5), (h, r * 0.66, r * 0.66)], c, seg=9, steps=1).at(x, y, 0.2))
            elif j == 2:
                for q in range(3):
                    ps.append(cyl(0.05, 0.05, 0.27, Skin(cloths[int(rng.integers(5))], rough=0.97), seg=8).rot('x', X90).at(x + (q % 2) * 0.105 - 0.05 + (0.05 if q == 2 else 0), y + 0.05 + (0.088 if q == 2 else 0), 0.2))
            elif j == 3:
                ps += [p.rot('y', 0.4).at(x, y, 0.2) for p in kegs.keg(0.24, 0.09, seg=10, n=8)]
            else:
                ps.append(bx(0.2, 0.15, 0.2, (oak, boardD)[n % 2], x, y + 0.075, 0.2, b=0.01))
                ps.append(bx(0.21, 0.025, 0.21, iron, x, y + 0.1, 0.2))
            n += 1
        x += 0.31 + rng.random() * 0.12
    return ps


def gable_pieces():
    """Half a gable, over the tie at an end of the hall, from its middle to the eaves (+x): boards cut to the slope. It faces +z."""
    rng = rnd(91)
    ps = []
    x = 0.0
    while x < 9.0:
        w = 0.28 + rng.random() * 0.12
        y0, h0, h1 = 3.4, slope(x) - 0.06, slope(x + w) - 0.06
        z = 0.02 + rng.random() * 0.012
        sk = (board, boardD, board)[int(rng.integers(3))]
        a, b = x + 0.004, x + w - 0.004
        v = [(a, y0, z + 0.03), (b, y0, z + 0.03), (b, h1, z + 0.03), (a, h0, z + 0.03), (a, y0, z - 0.03), (b, y0, z - 0.03), (b, h1, z - 0.03), (a, h0, z - 0.03)]
        ps.append(Piece(v, [(0, 1, 2, 3), (5, 4, 7, 6), (1, 5, 6, 2), (4, 0, 3, 7)], sk))
        x += w
    return ps


def gable_left():
    """The other half of it."""
    ps = []
    for p in gable_pieces():
        p.v[:, 0] *= -1
        ps.append(flip(p))
    return ps


def roof_pieces(x0, x1, ridge):
    """A bay of the roof from one line to another down the slope: close boards, seen from under; shingles over them, seen from over."""
    rng = rnd(int(x0 * 10) + 3)
    ps = []
    # From under: boards along the hall, one lapping the next.
    n = int(round((x1 - x0) / 0.33))
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        y = 0.095
        p = Piece([(a, slope(a) + y, -BAY / 2), (b, slope(b) + y, -BAY / 2), (b, slope(b) + y, BAY / 2), (a, slope(a) + y, BAY / 2)], [(0, 1, 2, 3)], (board, boardD, Skin(0x665548, vary=0.1))[int(rng.integers(3))])
        if np.cross(p.v[1] - p.v[0], p.v[2] - p.v[0])[1] > 0:
            flip(p)
        ps.append(p)
    # From over: the shingles, a row over the head of the one below it.
    rows = int(round((x1 - x0) / 0.36))
    for i in range(rows):
        b = x1 + (0.12 if x1 > 9 else 0.05) - (x1 - x0) * i / rows
        a = b - 0.46
        if a < x0 - 0.02:
            a = x0 - 0.02 if not ridge else max(0.0, a)
        z = -BAY / 2 - (rng.random() * 0.2 if i % 2 else 0)
        while z < BAY / 2 - 0.01:
            w = 0.2 + rng.random() * 0.16
            z0, z1 = max(-BAY / 2, z), min(BAY / 2, z + w)
            z += w
            if z1 - z0 < 0.03:
                continue
            j = (rng.random() - 0.5) * 0.05
            lo, hi = 0.16 + rng.random() * 0.012, 0.118
            g = 0.006
            v = [(a, slope(a) + hi, z0 + g), (a, slope(a) + hi, z1 - g), (b + j, slope(b + j) + lo, z1 - g), (b + j, slope(b + j) + lo, z0 + g), (b + j, slope(b + j) + lo - 0.045, z1 - g), (b + j, slope(b + j) + lo - 0.045, z0 + g)]
            p = Piece(v, [(0, 1, 2, 3), (3, 2, 4, 5)], Skin(SHINGLE[int(rng.integers(5))], vary=0.05, rough=0.95))
            if np.cross(p.v[1] - p.v[0], p.v[2] - p.v[0])[1] < 0:
                flip(p)
            ps.append(p)
    if x1 > 9:
        # Between the plate on the wall and the boards of the roof it is closed.
        ps.append(bx(0.04, 0.3, BAY, boardD, SIDE + 0.02, 3.42, 0))
    if ridge:
        for i in range(8):
            z = -BAY / 2 + BAY * (i + 0.5) / 8
            ps.append(box(0.34, 0.03, BAY / 8 + 0.05, Skin(SHINGLE[i % 5], vary=0.05)).rot('z', -PITCH).at(0.165, slope(0.165) + 0.185, z))
    return ps


def wheel_pieces():
    """A cartwheel hung level on three chains, eight candles on its rim: about the point the chains hang from, which is 1.3 up from it."""
    D, R = -1.3, 0.62
    ps = [torus(R, 0.045, oakD, seg=24, sides=6, squash=1.4).at(0, D, 0), torus(R, 0.05, iron, seg=24, sides=4, squash=0.5).at(0, D, 0)]
    ps.append(cyl(0.11, 0.11, 0.14, oakD, seg=10, bevel=0.01).at(0, D, 0))
    for i in range(8):
        a = i / 8 * TAU
        c, s = math.cos(a), math.sin(a)
        ps.append(beam((c * 0.09, D, s * 0.09), (c * R, D, s * R), 0.05, 0.05, oak, 0))
        a += TAU / 16
        c, s = math.cos(a), math.sin(a)
        ps.append(cyl(0.065, 0.045, 0.025, iron, seg=8).at(c * R, D + 0.065, s * R))
        h = 0.1 + (i * 37 % 5) * 0.011
        ps.append(cyl(0.024, 0.027, h, wax, seg=7).at(c * R, D + 0.075 + h / 2, s * R))
        ps.append(loft([(0, 0.008, 0.008), (0.018, 0.018, 0.018), (0.075, 0.002, 0.002)], flame, seg=6, steps=1).at(c * R, D + 0.085 + h, s * R))
    for i in range(3):
        a = i / 3 * TAU + 0.2
        ps.append(tube([(0, -0.25, 0), (math.cos(a) * R, D + 0.03, math.sin(a) * R)], 0.012, iron, sides=4, steps=1, caps='none'))
    ps.append(cyl(0.014, 0.014, 0.27, iron, seg=5).at(0, -0.125, 0))
    ps.append(torus(0.045, 0.014, iron, seg=10, sides=5).rot('x', X90).at(0, -0.26, 0))
    return ps


# ---- a stand that stays ------------------------------------------------------------------------------------------------------

TOP = 0.787  # the top of the boards, where the tables of the valley folk have theirs
CRATES = ((-0.62, 0.0), (0.0, 0.0), (0.62, 0.0))


def crate(w, h, d, sk, sk2, slats=3):
    """A box of slats, open at the top, about the middle of its floor."""
    ps = [bx(w - 0.02, 0.016, d - 0.02, sk2, 0, 0.012, 0)]
    for s in (-1, 1):
        for i in range(slats):
            y = h * (i + 0.5) / slats
            ps.append(bx(w, h / slats - 0.014, 0.018, sk, 0, y, s * (d / 2 - 0.009)))
            ps.append(bx(0.018, h / slats - 0.014, d - 0.036, sk, s * (w / 2 - 0.009), y, 0))
        for t in (-1, 1):
            ps.append(bx(0.035, h, 0.035, sk2, s * (w / 2 - 0.03), h / 2, t * (d / 2 - 0.03)))
    return ps


def tilted(ps, x):
    """One of the three crates before the counter, leant out to whoever comes by."""
    return [p.rot('x', 0.62).at(x, 0.27, 0.4) for p in ps]


def stand_pieces():
    """
    A merchant's stand of oak, built to stay: a counter of boards on stone feet, three crates leant before it, two shelves
    under, and four posts with the rails its awning hangs on. It is bare: what is sold is laid on it by whoever has it.
    """
    ps = []
    for i in range(4):
        ps.append(bx(2.0, 0.06, 0.205, oakL if i % 2 else oak, 0, TOP - 0.03, -0.31 + i * 0.207, b=0.01))
    for s in (-1, 1):
        for z in (-0.4, 0.34):
            ps.append(bx(0.19, 0.12, 0.19, pale, s * 0.92, 0.06, z, b=0.02))
        # The posts: those behind the taller.
        ps.append(bx(0.105, 2.14, 0.105, oakD, s * 0.94, 1.17, -0.42, b=0.018))
        ps.append(bx(0.105, 1.86, 0.105, oakD, s * 0.94, 1.03, 0.4, b=0.018))
        ps.append(beam((s * 0.94, 2.2, -0.56), (s * 0.94, 1.88, 0.66), 0.075, 0.1, oakD))
        ps.append(brace((s * 0.94, 1.5, 0.36), (s * 0.58, 1.86, 0.4), (-s * 0.03, -0.03, 0), 0.06, 0.07, oakD, n=4))
        ps.append(bx(0.05, TOP - 0.16, 0.7, board, s * 0.9, 0.12 + (TOP - 0.16) / 2, -0.02))
        ps += strap(s * 0.94, 0.95, 0.4, 0.105, 0.05, 0.105, 0.008)
    ps.append(beam((-1.06, 1.93, 0.42), (1.06, 1.93, 0.42), 0.07, 0.1, oakD))
    ps.append(beam((-1.06, 2.17, -0.42), (1.06, 2.17, -0.42), 0.07, 0.1, oakD))
    # The front of the counter, its boards upright, and a carved rail over them.
    for i in range(9):
        ps.append(bx(0.196, 0.5, 0.03, (board, boardD, Skin(0x66564a, vary=0.08))[i * 5 % 3], -0.8 + i * 0.2, 0.37, 0.3))
    ps.append(bx(1.84, 0.1, 0.05, oak, 0, 0.67, 0.33, b=0.01))
    for i in range(9):
        ps.append(box(0.05, 0.05, 0.012, brass if i % 2 == 0 else oakL).rot('z', math.pi / 4).at(-0.76 + i * 0.19, 0.67, 0.36))
    ps.append(bx(1.8, 0.03, 0.62, boardD, 0, 0.3, -0.05))
    # A rail for the crates to lean on, and the three of them.
    ps.append(bx(1.9, 0.05, 0.06, oakD, 0, 0.16, 0.44, b=0.008))
    for x, _ in CRATES:
        ps += tilted(crate(0.56, 0.17, 0.3, oakL, oakD), x)
    return ps


def stand_awning(which):
    """The awning of a stand, every second stripe of it: cloth on the two rails, sagging a little, with a scalloped edge to the front."""
    sk = white if which else cream
    n = 9
    wide = 2.3
    ps = []

    def at(x, t):
        z = -0.6 + 1.34 * t
        y = 2.285 - 0.335 * t - 0.055 * math.sin(t * math.pi) * (0.6 + 0.4 * math.cos(x * 2.6)) - 0.02 * abs(x)
        return (x, y, z)

    ts = np.linspace(0, 1, 7)
    for i in range(n):
        if i % 2 != which:
            continue
        x0 = -wide / 2 + wide * i / n
        xs = (x0, x0 + wide / n / 2, x0 + wide / n)
        top = sheet([[at(x, t) for x in xs] for t in ts], sk, want=(0, 1, 0))
        ps += [top, under(top, (0, -0.016, 0), 0.72)]
        for t, sgn in ((1, 1), (0, -1)):
            e = [at(x, t) for x in xs]
            z = e[0][2]
            out = [e[0], (xs[0], e[0][1] - 0.1, z + sgn * 0.02), (xs[1] - 0.06, e[1][1] - 0.175, z + sgn * 0.03), (xs[1] + 0.06, e[1][1] - 0.175, z + sgn * 0.03), (xs[2], e[2][1] - 0.1, z + sgn * 0.02), e[2], e[1]]
            f = Piece(out, [tuple(range(7))], sk)
            if np.dot(np.cross(f.v[1] - f.v[0], f.v[3] - f.v[0]), (0, 0, sgn)) < 0:
                flip(f)
            ps += [f, under(f, (0, 0, -sgn * 0.012), 0.72)]
    return ps


def wares_pieces(k):
    """What a merchant lays out on a stand: the cloth, the chest of coin and the scales, wood and mead on the counter; stone, coal and iron in the crates."""
    ps = valley.table_cloth()
    wood = Skin(0x645142, vary=0.1)
    coin = valley.coin
    ps.append(bx(0.3, 0.17, 0.2, wood, -0.66, 1.165, -0.1, b=0.015))
    for dx in (-0.09, 0.09):
        ps.append(bx(0.034, 0.176, 0.208, iron, -0.66 + dx, 1.165, -0.1))
    lid = [box(0.3, 0.03, 0.2, wood, bevel=0.008)] + [box(0.034, 0.038, 0.208, iron).at(dx, 0, 0) for dx in (-0.09, 0.09)]
    for p in lid:
        ps.append(p.rot('x', -1.1).at(-0.66, 1.3, -0.215))
    ps.append(bx(0.262, 0.02, 0.164, coin, -0.66, 1.25, -0.1))
    for i in range(7):
        c = cyl(0.036, 0.036, 0.014, coin, seg=5).rot('x', (valley.rr(i, 2) - 0.5) * 0.7).rot('z', (valley.rr(i, 3) - 0.5) * 0.7)
        ps.append(c.at(-0.75 + (i % 4) * 0.06, 1.268 + (i % 2) * 0.012, -0.13 + (i // 4) * 0.07))
    ps += valley.scales() + valley.wood_for_sale(k) + valley.mead_for_sale(k)
    for p in ps:
        p.v[:, 1] -= 1.03 * (1 - valley.FOLK)
    # In the crates.
    rng = rnd(120 + k)
    order = ((0, 1, 2), (1, 2, 0), (2, 0, 1), (0, 2, 1))[k]
    for c, kind in enumerate(order):
        fill = []
        if kind == 0:
            for i in range(6):
                g = box(0.15, 0.11, 0.12, Skin((0x959390, 0xa9a397, 0xc4beb2)[i % 3], vary=0.05, rough=0.9), bevel=0.012)
                fill.append(g.rot('y', (rng.random() - 0.5) * 0.5).at(-0.17 + (i % 3) * 0.17, 0.11 + 0.012 * (i % 2), -0.07 + (i // 3) * 0.14))
        elif kind == 1:
            for i in range(11):
                r = 0.1 + rng.random() * 0.05
                sk = Skin(0x2c2e36, metal=0.6, rough=0.25, flat=True, vary=0.2) if i % 4 == 0 else Skin(0x131418, rough=0.5, flat=True, vary=0.22)
                fill.append(rock(r, r * 0.85, r, sk, seed=i + k * 20 + 1, sub=1, rough=0.3).at(-0.2 + rng.random() * 0.4, 0.13 + rng.random() * 0.04, -0.09 + rng.random() * 0.18))
        else:
            for i in range(7):
                fill.append(valley.ingot(0.25, 0.05, 0.075, Skin(0x7a828e if i % 2 else 0x666d78, metal=0.85, rough=0.38)).rot('y', X90 + (rng.random() - 0.5) * 0.2).at(-0.2 + (i % 5) * 0.1, 0.12 + (0.052 if i > 4 else 0) + 0.008 * (i % 2), 0))
        ps += tilted(fill, CRATES[c][0])
    return ps


def board_pieces():
    """A board on two cords from the front rail of a stand: what is bought and sold there."""
    ps = [bx(0.9, 0.2, 0.03, board, 0, -0.2, 0, b=0.01), bx(0.84, 0.14, 0.034, oakL, 0, -0.2, 0)]
    for s in (-1, 1):
        ps.append(bx(0.012, 0.12, 0.012, cord, s * 0.36, -0.05, 0))
    ps.append(box(0.1, 0.1, 0.012, pale, bevel=0.004).at(-0.3, -0.2, 0.02))
    ps.append(rock(0.11, 0.1, 0.03, Skin(0x17181c, flat=True, rough=0.5), seed=4, sub=1).at(-0.15, -0.2, 0.02))
    ps.append(box(0.12, 0.05, 0.012, Skin(0x6a717c, metal=0.85, rough=0.4)).at(0, -0.2, 0.02))
    ps.append(cyl(0.05, 0.05, 0.012, Skin(0x6a4c30), seg=9).rot('x', X90).at(0.15, -0.2, 0.02))
    ps.append(loft([(-0.055, 0.035, 0.006), (0, 0.05, 0.008), (0.055, 0.035, 0.006)], Skin(0x8f6c48), seg=8, steps=1).at(0.3, -0.2, 0.018))
    return ps


# ---- what the one who keeps the market wears ------------------------------------------------------------------------------


velvet, velvetD = Skin(0x1f4a3a, rough=0.95, vary=0.03), Skin(0x16362b, rough=0.95, vary=0.03)
fur = Skin(0xd8cfb9, rough=1.0, vary=0.05)
gilt = Skin(0xe0aa35, metal=0.9, rough=0.3, glow=0.06)


def mantle_pieces():
    """A short mantle over the shoulders, about the feet of whoever wears it: velvet, fur at the neck and the hem, and the chain of the office on it."""
    ps = []
    # (Height, half its breadth, how far it goes to the back, and to the front.) It lies just clear of the dwarf's own.
    rows = ((0.665, 0.43, 0.27, 0.268), (0.72, 0.465, 0.288, 0.272), (0.8, 0.468, 0.284, 0.262), (0.875, 0.435, 0.25, 0.232), (0.94, 0.34, 0.2, 0.194), (0.962, 0.222, 0.168, 0.174))
    n = 28

    def at(k, i):
        y, rx, zb, zf = rows[k]
        a = i / n * TAU
        c, s = math.cos(a), math.sin(a)
        q = (abs(c) ** 2.4 + abs(s) ** 2.4) ** (-1 / 2.4)
        return (c * q * rx, y - 0.012 * (math.cos(a * 9) if k == 0 else 0), s * q * (zf if s > 0 else zb))

    v = [at(k, i) for k in range(len(rows)) for i in range(n)]
    f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(rows) - 1) for i in range(n)]
    ps.append(Piece(v, f, velvet).outward())
    for k, r in ((0, 0.034), (5, 0.042)):
        ring = [at(k, i) for i in range(n + 1)]
        ps.append(tube(ring, r, fur, sides=6, steps=1, caps='none'))
        # Ermine: the black tips in it.
        for i in range(1, n, 3 if k == 0 else 4):
            p = np.array(at(k, i))
            o = np.array([p[0], 0, p[2]])
            o = o / np.linalg.norm(o) * r
            ps.append(ball(0.011, Skin(0x1b1817), sub=1).scale(0.8, 1.7, 0.8).at(*(p + o * 0.95)))
    # The chain: links laid round on the slope of it, every fourth a stone in a setting; a round with the scales at either breast.
    for i in range(24):
        a = (i + 0.5) / 24 * n
        t = a - int(a)
        p = (1 - t) * (np.array(at(2, int(a) % n)) * 0.45 + np.array(at(3, int(a) % n)) * 0.55) + t * (np.array(at(2, (int(a) + 1) % n)) * 0.45 + np.array(at(3, (int(a) + 1) % n)) * 0.55)
        out = np.array([p[0], 0.06, p[2]])
        out /= np.linalg.norm(out)
        p = p + out * 0.012
        yaw = math.atan2(out[0], out[2])
        if i % 4 == 0:
            g = [cyl(0.03, 0.03, 0.014, gilt, seg=8).rot('x', X90), ball(0.017, Skin(0x8c1f2a, rough=0.2, glow=0.05), sub=1).at(0, 0, 0.01)]
        else:
            g = [torus(0.021, 0.0065, gilt, seg=8, sides=4).rot('x', X90).scale(1.25, 0.9, 1)]
        for q in g:
            ps.append(q.rot('x', -0.5).rot('y', yaw).at(*p))
    for s in (-1, 1):
        g = [cyl(0.05, 0.05, 0.014, gilt, seg=14).rot('x', X90)] + [q.at(0, 0, 0.012) for q in scales_sign(0.045, Skin(0x6b4a18, metal=0.6, rough=0.5), 0.005)]
        for q in g:
            ps.append(q.rot('x', -0.1).rot('y', s * 0.5).at(s * 0.235, 0.735, 0.264))
    return ps


def cap_pieces():
    """A broad soft hat of velvet, about the neck: a band of gold, a brooch, and a long feather that bends back over it."""
    ps = [loft([(0.1, 0.214, 0.226), (0.17, 0.212, 0.224)], gilt.but(c=0xb98a30, glow=0.0), seg=20, steps=1, caps='none')]
    crown = loft([(0.155, 0.212, 0.226), (0.185, 0.3, 0.3), (0.235, 0.335, 0.33), (0.29, 0.29, 0.285), (0.325, 0.17, 0.17), (0.335, 0.03, 0.03)], velvet, seg=22, steps=2)
    # It is soft: it falls to the left, in folds.
    crown.warp(lambda v: np.stack([v[:, 0] - 0.035, v[:, 1] + (-(v[:, 0]) * 0.24 + 0.02 * np.cos(np.arctan2(v[:, 2], v[:, 0]) * 7)) * np.clip((v[:, 1] - 0.16) * 9, 0, 1), v[:, 2] - 0.01], axis=1))
    ps.append(crown)
    ps.append(ball(0.03, velvetD, sub=1).scale(1, 0.5, 1).at(-0.035, 0.35, -0.01))
    ps += [cyl(0.034, 0.034, 0.014, gilt, seg=10).rot('x', X90).rot('y', 0.9).at(0.176, 0.145, 0.148), ball(0.018, Skin(0x8c1f2a, rough=0.2, glow=0.05), sub=1).at(0.184, 0.145, 0.154)]
    # The feather: a quill, and its vane on either side of that, barred near the end.
    path = [np.array(p) for p in ((0.17, 0.15, 0.13), (0.27, 0.34, 0.03), (0.285, 0.47, -0.13), (0.2, 0.52, -0.32), (0.08, 0.46, -0.47))]
    pts = []
    for i in range(len(path) - 1):
        p0, p1, p2, p3 = path[max(0, i - 1)], path[i], path[i + 1], path[min(len(path) - 1, i + 2)]
        for t in (0, 0.33, 0.67):
            pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts.append(path[-1])
    ps.append(tube(pts, [0.007 * (1 - i / len(pts)) + 0.002 for i in range(len(pts))], Skin(0xcfc4a4), sides=4, steps=1))
    wide = [0, 0.008, 0.03, 0.042, 0.048, 0.05, 0.05, 0.048, 0.044, 0.038, 0.028, 0.014, 0.0]
    side = np.array([0.75, 0.1, 0.62])
    side /= np.linalg.norm(side)
    for i in range(len(pts) - 1):
        for s in (-1, 1):
            a, b = pts[i], pts[i + 1]
            d = np.array([0, -0.02, -0.01])
            q = [a, b, b + side * s * wide[i + 1] + d, a + side * s * wide[i] + d]
            sk = Skin(0xefe9da if i not in (8, 10) else 0x8a2f24, rough=0.97, vary=0.03)
            p = Piece(q, [(0, 1, 2, 3)], sk)
            ps += [p, under(p, (0, 0, 0), 0.85)]
    return ps


# ---- all of it -----------------------------------------------------------------------------------------------------------------


def P(name, pieces, **kw):
    return part('market.' + name, pieces, group=GROUP, **kw)


def makers():
    a, c = (0.35, 0.55), (0.35, 0.4)
    m = {
        'post': lambda: P('post', post_pieces(), ao=a, edge=0.4),
        'great': lambda: P('great', great_pieces(), ao=a, edge=0.4, ground=0.0),
        'truss': lambda: P('truss', truss_pieces(), ao=a, edge=0.4),
        'trussMid': lambda: P('trussMid', truss_pieces(True), ao=a, edge=0.4),
        'frameIn': lambda: P('frameIn', frame_in_pieces(), ao=a, edge=0.4),
        'frameOut': lambda: P('frameOut', frame_out_pieces(), ao=a, edge=0.4),
        'banner': lambda: P('banner', banner_pieces(), ao=c, edge=0.25),
        'sign': lambda: P('sign', sign_pieces(), ao=a, edge=0.4),
        'lamp': lambda: P('lamp', lamp_pieces(), ao=None, edge=0.3),
        'desk': lambda: P('desk', desk_pieces(), ao=a, edge=0.4, ground=0.0),
        'medal': lambda: P('medal', medal_pieces(), ao=None, edge=0.2),
        'pier': lambda: P('pier', pier_pieces(), ao=a, edge=0.45),
        'pillar': lambda: P('pillar', pillar_pieces(), ao=a, edge=0.45, ground=0.0),
        'wall0': lambda: P('wall0', wall_pieces(0), ao=a, edge=0.4),
        'wall1': lambda: P('wall1', wall_pieces(1), ao=a, edge=0.4),
        'gable': lambda: P('gable', gable_pieces(), ao=None, edge=0.3),
        'gableL': lambda: P('gableL', gable_left(), ao=None, edge=0.3),
        'roofIn': lambda: P('roofIn', roof_pieces(0.0, ARCADE, True), ao=None, edge=0.3),
        'roofOut': lambda: P('roofOut', roof_pieces(ARCADE, EAVE, False), ao=None, edge=0.3),
        'wheel': lambda: P('wheel', wheel_pieces(), ao=None, edge=0.35),
        'mantle': lambda: P('mantle', mantle_pieces(), ao=(0.06, 0.4), edge=0.35),
        'cap': lambda: P('cap', cap_pieces(), ao=(0.06, 0.4), edge=0.35),
        'stand': lambda: P('stand', stand_pieces(), ao=(0.3, 0.6), edge=0.4, ground=0.0),
        'board': lambda: P('board', board_pieces(), ao=None, edge=0.35),
    }
    for i in range(4):
        m['flag%d' % i] = lambda i=i: P('flag%d' % i, flag_pieces(i), ao=None, edge=0.5)
        m['wares%d' % i] = lambda i=i: P('wares%d' % i, wares_pieces(i), ao=(0.25, 0.55), edge=0.35)
    for w in (0, 1):
        t = ('Cream', 'Dye')[w]
        m['clothIn' + t] = lambda w=w, t=t: P('clothIn' + t, roof_cloth(0.02, ARCADE - 0.02, False, w), ao=None, edge=0.2)
        m['clothOut' + t] = lambda w=w, t=t: P('clothOut' + t, roof_cloth(ARCADE - 0.02, EAVE - 0.12, True, w), ao=None, edge=0.2)
        m['drape' + t] = lambda w=w, t=t: P('drape' + t, drape_pieces(w), ao=c, edge=0.25)
        m['drapeTied' + t] = lambda w=w, t=t: P('drapeTied' + t, drape_pieces(w, 2.6, 0.34, 1.3), ao=c, edge=0.25)
        m['awning' + t] = lambda w=w, t=t: P('awning' + t, stand_awning(w), ao=None, edge=0.2)
    return m


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    """Every part (or those whose names start with one of `only`); gives the triangles of each."""
    m = makers()
    if only is None:
        dskit.clear(GROUP)
    return {n: tris(f()) for n, f in m.items() if only is None or any(n.startswith(o) for o in only)}


# The hall put together: (part, x, y, z, turn about the upright, how far stretched across, its dye).
DYES = ((0.56, 0.13, 0.11), (0.11, 0.27, 0.17), (0.12, 0.18, 0.38), (0.62, 0.42, 0.1))
Z = (-7.29, -2.43, 2.43, 7.29)  # the middles of the four bays
LINES = (-SIDE, -BAY, 0.0, BAY, SIDE)
W90 = math.pi / 2
TURN = {(1, 0): 0.0, (-1, 0): math.pi}


def hall(level):
    out = []
    put = lambda n, x=0.0, y=0.0, z=0.0, turn=0.0, sx=1.0, dye=None: out.append((n, x, y, z, turn, sx, dye))  # noqa: E731
    timber = level == 2
    up = 'post' if timber else 'pier'
    # Along the sides, the back, and the front on either hand of the way in.
    for s in (-1, 1):
        for z in LINES:
            put(up, s * SIDE, 0, z, -s * W90)
        put(up, s * BAY, 0, -SIDE, 0)
        for x in (6.1, 2.3):
            put(up, s * x, 0, SIDE, math.pi)
    for s in (-1, 1):
        put('great' if timber else 'pillar', s * ARCADE, 0, 0)
        turn = 0.0 if s > 0 else math.pi
        for z in LINES:
            put('trussMid' if z == 0 else 'truss', 0, 0, z, turn)
        for z in Z:
            put('frameIn', 0, 0, z, turn)
            put('frameOut', 0, 0, z, turn)
    put('banner', 0, 0, -SIDE + 0.2, 0)
    put('sign', 0, 3.86, SIDE + 0.17, 0)
    put('desk', 0, 0, -7.5)
    for x in (-1, 1):
        for z in (-1, 1):
            put('lamp', x * ARCADE, 3.16, z * BAY)
    if timber:
        # Cloth over some of the roof: a bay here and a bay there, each of its own colour.
        for part_, s, b, d in (('Out', -1, 0, 0), ('In', -1, 0, 0), ('Out', -1, 2, 1), ('Out', -1, 3, 2), ('In', -1, 2, 1), ('Out', 1, 0, 2), ('Out', 1, 1, 0), ('In', 1, 1, 0), ('Out', 1, 3, 1), ('In', 1, 3, 1), ('In', 1, 0, 2)):
            for t in ('Cream', 'Dye'):
                put('cloth' + part_ + t, 0, 0, Z[b], 0.0 if s > 0 else math.pi, 1, DYES[d] if t == 'Dye' else None)
        for s, b, d in ((-1, 0, 2), (-1, 1, 0), (-1, 3, 1), (1, 0, 1), (1, 2, 2), (1, 3, 0)):
            for t in ('Cream', 'Dye'):
                put('drape' + t, s * (SIDE - 0.1), 0, Z[b], -s * W90, 1, DYES[d] if t == 'Dye' else None)
        for x, d in ((-7.29, 1), (7.29, 0), (-3.1, 2), (3.1, 2)):
            for t in ('Cream', 'Dye'):
                put('drape' + t, x, 0, -SIDE + 0.1, 0, 1 if abs(x) > 5 else 0.62, DYES[d] if t == 'Dye' else None)
        for s in (-1, 1):
            for t in ('Cream', 'Dye'):
                put('drape' + t, s * 7.9, 0, SIDE - 0.1, math.pi, 0.72, DYES[0 if s > 0 else 2] if t == 'Dye' else None)
        return out
    for s in (-1, 1):
        for i, z in enumerate(Z):
            put('wall%d' % (i % 2 if s > 0 else (i + 1) % 2), s * SIDE, 0, z, -s * W90)
            turn = 0.0 if s > 0 else math.pi
            put('roofIn', 0, 0, z, turn)
            put('roofOut', 0, 0, z, turn)
        put('wall1', s * 7.29, 0, -SIDE)
        put('wall0', s * 2.35, 0, -SIDE, 0, 1.03)
        put('wall0', s * 7.92, 0, SIDE, math.pi, 0.745)
        put('wall1', s * 4.2, 0, SIDE, math.pi, 0.78)
    for z, t in ((-SIDE, 0.0), (SIDE, math.pi)):
        put('gable', 0, 0, z, t)
        put('gableL', 0, 0, z, t)
    for z in (-Z[2], Z[2]):
        put('wheel', 0, 4.35, z)
    for q in range(4):
        put('medal', 0, 0, 0, q * W90)
    for ix in range(18):
        for iz in range(18):
            x, z = ix - 8.5, iz - 8.5
            if abs(x) < 3 and abs(z) < 3:
                continue
            h = (ix * 7919 + iz * 104729 + ix * iz * 31) % 997
            edge = ix in (0, 17) or iz in (0, 17)
            put('flag%d' % (0 if edge else h % 4), x, 0, z, (h // 4 % 4) * W90, 1, (0.62, 0.61, 0.6) if edge else (0.94 + (h % 7) * 0.012,) * 3)
    return out


STALLS = ((3, 6, 1, 0), (3, 13, 1, 0), (7, 16, 0, -1), (12, 16, 0, -1), (16, 13, -1, 0), (16, 6, -1, 0))


def stalls():
    """Where the six stands stand: about the middle of each, and its turn."""
    out = []
    for u, v, du, dv in STALLS:
        # Across is +x, and in from the front is -z: as the game has it with its front towards +z.
        tx, tz = u + du - 10 + 0.5, 10 - (v + dv) - 0.5
        face = math.atan2(du, -dv)
        out.append((tx + math.cos(face) * 0.5, tz - math.sin(face) * 0.5, face))
    return out


def lineup(level, group='market.preview', full=True, at=(0, 0, 0)):
    """The hall as the game puts it together, with the dwarfs' masonry round it."""
    dskit.clear(group)
    n = [0]

    def st(name, x, y, z, turn=0.0, sx=1.0, dye=None):
        if 'market.' + name not in bpy.data.objects:
            return
        ob = dskit.stand('mp.%d' % n[0], 'market.' + name, (x + at[0], y + at[1], z + at[2]), dye=dye or (1, 1, 1), turn=(0, turn, 0), group=group)
        ob.scale = (sx, 1, 1)
        n[0] += 1

    for h in hall(level):
        st(*h)
    if full:
        part('mp.wall', masonry(), group=group, ao=None, edge=0.3).location = (at[0], -at[2], at[1])
    for i, (x, z, f) in enumerate(stalls()):
        if level == 3:
            st('stand', x, 0, z, f)
            st('awningCream', x, 0, z, f)
            st('awningDye', x, 0, z, f, 1, DYES[(i * 2 + i // 3) % 4])
            st('board', x + math.sin(f) * 0.42, 1.9, z + math.cos(f) * 0.42, f)
            if i != 3:
                st('wares%d' % (i % 4), x, 0, z, f)
    dskit.show(GROUP, False)


def masonry():
    """The low wall as the dwarfs lay it, and the floor: only to look at the rest in."""
    ps = []
    for u in range(20):
        for v in range(20):
            if 0 < u < 19 and 0 < v < 19:
                continue
            if v == 0 and 8 <= u <= 11:
                continue
            tall = (u, v) in ((0, 0), (19, 0), (0, 19), (19, 19), (7, 0), (12, 0), (0, 10), (19, 10))
            ps.append(bx(0.98, 1.98 if tall else 0.98, 0.98, Skin((0x6a6865, 0x5f5e5d, 0x625f5b)[(u * 3 + v) % 3]), u - 9.5, 1.0 if tall else 0.5, 9.5 - v, b=0.02))
    ps.append(bx(24, 0.1, 24, Skin(0x4a4744, edge=0), 0, -0.052, 0))
    return ps


import bpy  # noqa: E402


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'market.bin'), group=GROUP, strip='market.')
