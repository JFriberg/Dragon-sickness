# The land itself (`src/render/terrainView.ts`, `src/render/relief.ts`, `src/art/props.ts`): what grows on it -
# pines, broad trees, birches turned gold, bushes, grass, flowers, ferns, mossed stones - what lies on it near
# to (the fringe of a bank of turf, the sward of a meadow, pebbles, scree, the rim of a snowfield), and the
# faces of the cells it is made of: rock in the weather, rock that has been cut, turf, soil, the road, snow.
# Writes src/art/models/land.bin.
#
# What grows is in the measures of the cell it stands in: its foot at the origin, on the floor. A face of a
# cell is modelled as a panel that looks towards +z, a metre square about the origin, its edge on the plane
# z = 0 and everything else of it behind that plane: the game lays it on every side of a cell (see `tiles`).
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402

from dskit import Piece, Skin, join, loft, part, rock, tube  # noqa: E402

TAU = math.tau
X90 = math.pi / 2
GROUP = 'land'

BARK = 0x5d4630
BARK_DARK = 0x46331f
BIRCH = 0xcbc2ae
BIRCH_MARK = 0x2c2520


# ---- small shapes ----------------------------------------------------------------------------------------------------


def flip(p):
    p.f = [tuple(reversed(q)) for q in p.f]
    return p


def grade(p, lo, hi, y0=None, y1=None):
    """Its colour from `lo` at its foot to `hi` at its head."""
    y = p.v[:, 1]
    y0 = y.min() if y0 is None else y0
    y1 = y.max() if y1 is None else y1
    t = np.clip((y - y0) / max(1e-6, y1 - y0), 0, 1)
    p.col = dskit.hexc(lo)[None, :] * (1 - t[:, None]) + dskit.hexc(hi)[None, :] * t[:, None]
    return p


def mix_to(p, h, w):
    """Towards another colour, each point by its own share."""
    w = np.clip(np.asarray(w, dtype=float), 0, 1)[:, None]
    p.col = p.col * (1 - w) + dskit.hexc(h)[None, :] * w
    return p


def leafy(vary=0.1):
    return Skin(0x3d7240, rough=0.9, flat=True, vary=vary, edge=0.5)


def looks(p, want):
    """A sheet turned so that its faces look the way of `want`."""
    q = p.f[len(p.f) // 2]
    if np.dot(np.cross(p.v[q[1]] - p.v[q[0]], p.v[q[2]] - p.v[q[0]]), want) < 0:
        flip(p)
    return p


def octa(r, sk):
    v = [(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)]
    return Piece(v, [(0, 2, 4), (4, 2, 1), (1, 2, 5), (5, 2, 0), (4, 3, 0), (1, 3, 4), (5, 3, 1), (0, 3, 5)], sk).outward()


# ---- the stem of a tree ------------------------------------------------------------------------------------------------


def stem(h, r, sk, lean=(0.0, 0.0), seg=6, flare=1.7, top=0.3, seed=1, sway=0.0):
    """
    A stem from the ground to `h`: wide where it takes hold of the ground, uneven there, and leaning as it rises
    (`lean` is how far its head stands from over its foot). `sway` bends it once on the way.
    """
    rng = np.random.default_rng(seed)
    rings = []
    for y, k in ((0.0, flare), (0.13, 1.26), (0.46, 1.0), (h * 0.45, 0.8), (h * 0.74, 0.6), (h, top)):
        t = y / h
        s = math.sin(t * math.pi) * sway
        rings.append((y, r * k, r * k, lean[0] * t * t + s, lean[1] * t * t - s * 0.6))
    p = loft(rings, sk, seg=seg, steps=1, caps='none')
    foot = p.v[:, 1] < 0.01
    k = 1 + (rng.random(int(foot.sum())) - 0.3) * 0.34
    p.v[foot, 0] *= k
    p.v[foot, 2] *= k
    return p.grad(0.66, 1.0)


def roots(r, sk, n, seed, reach=2.2):
    """Where it holds the ground: toes that run out from its foot and go under."""
    rng = np.random.default_rng(seed)
    out = []
    for i in range(n):
        a = (i + rng.random() * 0.6) / n * TAU
        d = np.array((math.cos(a), 0.0, math.sin(a)))
        far = r * reach * (0.8 + rng.random() * 0.4)
        path = [d * r * 0.5 + (0, 0.34, 0), d * far * 0.6 + (0, 0.085, 0), d * far + (0, -0.05, 0)]
        out.append(tube(path, [r * 0.44, r * 0.3, r * 0.1], sk, sides=4, steps=1, caps='none').grad(0.62, 0.9))
    return out


def limb(path, radii, sk, sides=4):
    return tube(path, radii, sk, sides=sides, steps=1, caps='none')


# ---- a pine ------------------------------------------------------------------------------------------------------------


def boughs(r, h, y0, c, seed, n=6, lop=None, tip=0x6c9a48):
    """
    One round of a pine's boughs: steep at the stem, spread at the foot, each bough to a point that droops, the
    new growth at the points paler. `lop` is a way (an angle) in which they have come to little.
    """
    rng = np.random.default_rng(seed)
    a0 = seed * 1.7
    reach = []
    for i in range(n):
        k = 1.0 + rng.random() * 0.2
        if lop is not None:
            k *= 0.5 + 0.5 * (0.5 - 0.5 * math.cos(a0 + i / n * TAU - lop))
        reach.append(k)
    v = [((rng.random() - 0.5) * 0.05, y0 + h, (rng.random() - 0.5) * 0.05)]
    for i in range(n):
        a = a0 + i / n * TAU
        m = r * (0.4 + rng.random() * 0.08) * (0.55 + 0.45 * reach[i])
        v.append((math.cos(a) * m, y0 + h * (0.42 + rng.random() * 0.08), math.sin(a) * m))
    for i in range(n):
        a = a0 + i / n * TAU + (rng.random() - 0.5) * 0.24
        m = r * reach[i]
        v.append((math.cos(a) * m, y0 - h * (0.04 + rng.random() * 0.11), math.sin(a) * m))
        a = a0 + (i + 0.5) / n * TAU
        m = r * (0.6 + rng.random() * 0.08) * 0.5 * (reach[i] + reach[(i + 1) % n])
        v.append((math.cos(a) * m, y0 + h * 0.12, math.sin(a) * m))
    mid = lambda i: 1 + i % n  # noqa: E731
    tipi = lambda i: 1 + n + 2 * (i % n)  # noqa: E731
    notch = lambda i: 2 + n + 2 * (i % n)  # noqa: E731
    f = []
    for i in range(n):
        f += [(0, mid(i), mid(i + 1)), (mid(i), tipi(i), notch(i)), (mid(i), notch(i), mid(i + 1)), (mid(i + 1), notch(i), tipi(i + 1))]
    p = grade(Piece(v, f, leafy()), c[0], c[1]).outward()
    w = np.zeros(len(p.v))
    w[[tipi(i) for i in range(n)]] = 0.5
    mix_to(p, tip, w)
    # Its under side: darker, and looking down.
    u = [p.v[tipi(i)] if k == 0 else p.v[notch(i)] for i in range(n) for k in (0, 1)] + [np.array((0.0, y0 + h * 0.3, 0.0))]
    q = Piece(u, [(2 * n, (j + 1) % (2 * n), j) for j in range(2 * n)], leafy(0.05).but(edge=0, ao=0))
    q.col[:] = dskit.hexc(c[0]) * 0.5
    nrm = np.cross(q.v[q.f[0][1]] - q.v[q.f[0][0]], q.v[q.f[0][2]] - q.v[q.f[0][0]])
    if nrm[1] > 0:
        flip(q)
    return [p, q]


def pine_pieces(size, var=0):
    """
    A pine, small, middling or tall. The first of each is in its prime, boughs to the ground; the second is an old
    one: a bare stem for a third of its height, a dead bough or two, and less on the side the weather comes from.
    """
    h = 4.4 + size * 1.5
    rng = np.random.default_rng(100 + size * 10 + var)
    bark = Skin(BARK if var == 0 else BARK_DARK, vary=0.1, flat=True, rough=0.95)
    r0 = 0.15 + size * 0.03
    lean = ((rng.random() - 0.5) * 0.3, (rng.random() - 0.5) * 0.3) if var else (0.06, -0.04)
    over = lambda y: (lean[0] * (y / h) ** 2, lean[1] * (y / h) ** 2)  # noqa: E731
    ps = [stem(h * 0.97, r0, bark, lean, top=0.14, seed=size + var * 3)]
    ps += roots(r0, bark, 3 + (1 if size else 0), 7 + size + var)
    first = h * (0.15 if var == 0 else 0.33)
    tiers = (5 + size) if var == 0 else (4 + size)
    base = (1.14 + size * 0.2) * (1.0 if var == 0 else 0.9)
    gap = (h * 0.87 - first) / tiers
    lop = None if var == 0 else rng.random() * TAU
    for i in range(tiers):
        t = i / (tiers - 1)
        y = first + i * gap
        r = base * (1 - 0.8 * t ** 1.08)
        th = gap * (1.72 if i < tiers - 1 else 1.5)
        c = (0x1f4a2c, 0x3d7240) if i % 2 else (0x1b4329, 0x366a3b)
        n = 7 if t < 0.34 else 6 if t < 0.75 else 5
        cx, cz = over(y + th * 0.3)
        for q in boughs(r, th, y, c, size * 7 + var * 31 + i + 1, n=n, lop=lop if t < 0.7 else None):
            ps.append(q.at(cx + (rng.random() - 0.5) * 0.06, 0, cz + (rng.random() - 0.5) * 0.06))
    # The leader: the one shoot that goes on up.
    cx, cz = over(h)
    lead = loft([(h * 0.86, 0.13, 0.13), (h * 0.95, 0.06, 0.06), (h + 0.12, 0.004, 0.004)], leafy(), seg=4, steps=1, caps='none')
    ps.append(grade(lead, 0x2c5c34, 0x6c9a48).at(cx, 0, cz))
    if var:
        # Dead boughs on the bare stem: grey, and broken off short.
        dead = Skin(0x6b6257, vary=0.08, flat=True, rough=0.95)
        for k in range(2):
            a = (lop or 0) + math.pi + (k - 0.5) * 1.5
            y = first * (0.5 + 0.32 * k)
            cx, cz = over(y)
            d = np.array((math.cos(a), 0.0, math.sin(a)))
            ps.append(limb([d * r0 * 0.4 + (cx, y, cz), d * (0.42 + 0.16 * k) + (cx, y + 0.1, cz), d * (0.72 + 0.2 * k) + (cx, y + 0.04, cz)], [0.045, 0.03, 0.012], dead))
    return ps


# ---- a broad tree --------------------------------------------------------------------------------------------------------


def cluster(r, seed, n=6, sy=0.82, rows=(46, 6, -40), jit=0.12, floor=False):
    """A mass of leaves: faceted, each round of points turned half a step from the last. With `floor` it has no under side."""
    rng = np.random.default_rng(seed)
    v = [(0.0, r * sy, 0.0)]
    for k, el in enumerate(rows):
        e = math.radians(el)
        for i in range(n):
            a = (i + 0.5 * (k % 2)) / n * TAU + seed * 0.7
            m = r * math.cos(e) * (1 + (rng.random() - 0.5) * 2 * jit)
            v.append((math.cos(a) * m, r * sy * math.sin(e) * (1 + (rng.random() - 0.5) * jit), math.sin(a) * m))
    ring = lambda k, i: 1 + k * n + i % n  # noqa: E731
    f = [(0, ring(0, i), ring(0, i + 1)) for i in range(n)]
    for k in range(len(rows) - 1):
        for i in range(n):
            if k % 2 == 0:
                f += [(ring(k, i), ring(k + 1, i), ring(k, i + 1)), (ring(k, i + 1), ring(k + 1, i), ring(k + 1, i + 1))]
            else:
                f += [(ring(k, i), ring(k + 1, i), ring(k + 1, i + 1)), (ring(k, i), ring(k + 1, i + 1), ring(k, i + 1))]
    if not floor:
        v.append((0.0, -r * sy * 0.86, 0.0))
        last = len(rows) - 1
        f += [(len(v) - 1, ring(last, i + 1), ring(last, i)) for i in range(n)]
    return Piece(v, f, leafy(0.12)).outward()


def crown(ps, masses, c, seed, y0=None, y1=None, hue=0.06):
    """Masses of leaves as one crown: dark where it is under itself, light where the sky is on it, no two masses quite one green."""
    rng = np.random.default_rng(seed)
    lo = min(y - r * 0.8 for _, y, _, r, *_ in masses) if y0 is None else y0
    hi = max(y + r * 0.8 for _, y, _, r, *_ in masses) if y1 is None else y1
    for i, m in enumerate(masses):
        x, y, z, r = m[:4]
        n = m[4] if len(m) > 4 else 6
        rows = m[5] if len(m) > 5 else (46, 6, -40)
        sy = m[6] if len(m) > 6 else 0.82
        g = cluster(r, seed * 13 + i, n=n, sy=sy, rows=rows).at(x, y, z)
        grade(g, c[0], c[1], lo, hi)
        g.col *= 1 + (rng.random() - 0.5) * 2 * hue
        # A little of the third colour on the side the sun is on.
        if len(c) > 2:
            mix_to(g, c[2], np.clip((g.v[:, 1] - y) / (r * 0.8), 0, 1) * 0.4)
        ps.append(g)


def broad_pieces(size, var=0):
    """A broad tree: a short thick stem that forks, limbs out to a wide crown of rounded masses. The second of each leans, and carries its crown to one side."""
    h = 3.3 + size * 0.95
    rng = np.random.default_rng(200 + size * 10 + var)
    bark = Skin(BARK, vary=0.1, flat=True, rough=0.95)
    r1 = 0.19 + size * 0.035
    turn = rng.random() * TAU if var else 0.0
    lean = (math.cos(turn) * 0.34, math.sin(turn) * 0.34) if var else (0.05, 0.03)
    ps = [stem(h * 0.7, r1, bark, lean, top=0.4, seed=size + 20 + var, sway=0.05 if var else 0.0)]
    ps += roots(r1, bark, 4, 11 + size + var)
    r0 = 0.95 + size * 0.2
    s = 1 + size * 0.14
    lx, lz = lean
    masses = [
        (lx, h * 0.77, lz, r0, 7, (58, 22, -12, -48)),
        (-0.72 * s, h * 0.62, 0.22, r0 * 0.7),
        (0.66 * s, h * 0.65, -0.28, r0 * 0.74),
        (0.14, h * 0.6, 0.72 * s, r0 * 0.64),
        (-0.2, h * 0.64, -0.74 * s, r0 * 0.6),
        (-0.2 + lx, h * 0.97, -0.14 + lz, r0 * 0.55, 5),
        (0.52 * s, h * 0.87, 0.4, r0 * 0.42, 5),
        (-0.6 * s, h * 0.85, -0.34, r0 * 0.4, 5),
    ]
    if var:
        # Turned about, and drawn over to the side it leans to.
        c, sn = math.cos(turn + 0.9), math.sin(turn + 0.9)
        out = []
        for i, m in enumerate(masses):
            x, y, z = m[0] - lx, m[1], m[2] - lz
            x, z = x * c + z * sn, -x * sn + z * c
            k = 1.0 + 0.16 * (rng.random() - 0.5)
            out.append((x * k + lx * 1.5, y + (rng.random() - 0.5) * 0.16, z * k + lz * 1.5, m[3] * (0.94 + rng.random() * 0.14)) + tuple(m[4:]))
        masses = out[:7] if size == 0 else out
    elif size == 0:
        masses = masses[:7]
    green = (0x29602d, 0x62a044, 0x8cba50)
    crown(ps, masses, green, 3 + size * 5 + var * 17)
    # Limbs from the fork out into the masses that stand off from the stem.
    fork = h * 0.4
    fx, fz = lean[0] * 0.33, lean[1] * 0.33
    for i, m in enumerate(masses[1:5]):
        x, y, z, r = m[:4]
        ps.append(limb([(fx, fork + i * 0.09, fz), (x * 0.5 + fx, (fork + y) * 0.5 + 0.12, z * 0.5 + fz), (x * 0.94, y - r * 0.18, z * 0.94)], [0.1 + size * 0.012, 0.07, 0.035], bark).grad(0.8, 1.0))
    return ps


# ---- a birch, turned gold ---------------------------------------------------------------------------------------------------


def birch_pieces(size, var=0):
    """
    A birch in its autumn gold: a slender pale stem with dark marks on it, forking high, and a tall light crown of
    many small masses. Taller and narrower than a broad tree, so that the two are told apart a long way off.
    """
    h = 3.9 + size * 1.0
    rng = np.random.default_rng(300 + size * 10 + var)
    bark = Skin(BIRCH, vary=0.06, flat=True, rough=0.8)
    r1 = 0.115 + size * 0.018
    turn = rng.random() * TAU
    lean = (math.cos(turn) * (0.22 + 0.2 * var), math.sin(turn) * (0.22 + 0.2 * var))
    st = stem(h * 0.86, r1, bark, lean, seg=6, flare=1.5, top=0.3, seed=size + 40 + var, sway=0.09 if var else 0.05)
    # The marks of a birch: dark bands, each part way round it, and a dark foot.
    ang = np.arctan2(st.v[:, 2], st.v[:, 0])
    st.col[:] = dskit.hexc(BIRCH)
    st.grad(0.82, 1.0)
    mix_to(st, BIRCH_MARK, np.clip(1 - st.v[:, 1] / 0.3, 0, 1) * 0.75)
    ps = [st]
    over = lambda y: (lean[0] * (y / (h * 0.86)) ** 2 + math.sin(y / (h * 0.86) * math.pi) * (0.09 if var else 0.05), lean[1] * (y / (h * 0.86)) ** 2)  # noqa: E731
    mark = Skin(BIRCH_MARK, vary=0.05, flat=True, rough=0.9, edge=0, ao=0.3)
    for k in range(4 + size):
        y = 0.5 + k * (h * 0.5 / (4 + size)) + rng.random() * 0.2
        a = rng.random() * TAU
        cx, cz = over(y)
        rr = r1 * (1.0 - 0.3 * y / h) * 1.04
        w = 0.5 + rng.random() * 0.5
        v = []
        for j in range(4):
            b = a + (j / 3 - 0.5) * w * 2
            v += [(cx + math.cos(b) * rr, y - 0.03, cz + math.sin(b) * rr), (cx + math.cos(b) * rr, y + 0.035 - 0.02 * abs(j - 1.5), cz + math.sin(b) * rr)]
        m = Piece(v, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(3)], mark)
        looks(m, (math.cos(a), 0, math.sin(a)))
        ps.append(m)
    ps += roots(r1, bark.but(c=0x8f8674), 3, 21 + size + var, reach=2.0)
    r0 = 0.6 + size * 0.075
    hx, hz = lean
    tall = (56, 14, -34)
    # The body of the crown: one tall mass about the upper stem...
    cx, cz = over(h * 0.74)
    core = (cx, h * 0.74, cz, r0 * 1.0, 7, (62, 26, -12, -50), 1.45)
    # ... and smaller ones grown out of it all round, the lowest of them hanging; then the head of it.
    masses = []
    k = 6 + size
    for i in range(k):
        t = i / (k - 1)
        y = h * (0.5 + 0.38 * t)
        a = turn + i * 2.3 + var
        d = r0 * (0.8 - 0.25 * t)
        cx, cz = over(min(y, h * 0.86))
        masses.append((cx + math.cos(a) * d, y, cz + math.sin(a) * d, r0 * (0.66 - 0.16 * t) * (0.92 + rng.random() * 0.2), 6 if t < 0.6 else 5, tall, 1.18))
    masses.append(core)
    masses.append((hx * 1.0 + 0.06, h * 0.95, hz * 1.0 - 0.05, r0 * 0.7, 6, tall, 1.3))
    gold = (0x9c561c, 0xe6ac30, 0xf8dc60)
    crown(ps, masses, gold, 5 + size * 3 + var * 11, hue=0.07)
    fork = h * 0.4
    for i, m in enumerate(masses[: 3 + size]):
        x, y, z, r = m[:4]
        fx, fz = over(fork + i * 0.3)
        ps.append(limb([(fx, fork + i * 0.3, fz), ((x + fx) * 0.5, (fork + i * 0.3 + y) * 0.5 + 0.1, (z + fz) * 0.5), (x, y - r * 0.2, z)], [0.055, 0.04, 0.02], bark).grad(0.85, 1.0))
    return ps


# ---- what grows low ------------------------------------------------------------------------------------------------------------


def blade(x, z, h, lean, turn, c, w=0.05, bend=0.3):
    """A blade of grass: three sides, bent over towards its point."""
    v = []
    for t, k, m in ((0.0, 1.0, 0.0), (0.55, 0.6, bend)):
        for i in range(3):
            a = i / 3 * TAU
            v.append((math.cos(a) * w * k + math.sin(lean) * h * m, h * t, math.sin(a) * w * k))
    v.append((math.sin(lean) * h * (0.9 + bend), h * math.cos(lean), 0.0))
    f = []
    for i in range(3):
        k = (i + 1) % 3
        f += [(i, k, k + 3, i + 3), (i + 3, k + 3, 6)]
    p = grade(Piece(v, f, Skin(c[1], rough=0.9, flat=True, edge=0.4)).outward(), c[0], c[1])
    return p.rot('y', turn).at(x, 0, z)


def leaf(x, z, h, lean, turn, c, w=0.07):
    """A flat blade seen from both sides: cheaper than a blade, for where there are many."""
    s, cs = math.sin(lean), math.cos(lean)
    v = [(-w / 2, 0, 0), (w / 2, 0, 0), (w * 0.32 + s * h * 0.34, h * 0.6, 0.02), (-w * 0.32 + s * h * 0.34, h * 0.6, 0.02), (s * h, h * cs, 0.0)]
    f = [(0, 1, 2, 3), (3, 2, 4)]
    sk = Skin(c[1], rough=0.9, flat=True, edge=0.3, ao=0.6)
    a = grade(Piece(v, f, sk), c[0], c[1])
    looks(a, (0, 0, 1))
    b = flip(a.copy()).tone(0.82)
    return join([a, b]).rot('y', turn).at(x, 0, z)


def tuft(ps, n, spread, h, c, seed=0, w=0.05):
    for i in range(n):
        a, r = i * 2.4 + seed, spread * (0.25 + 0.75 * ((i * 7 + seed) % 5) / 4)
        ps.append(blade(math.cos(a) * r, math.sin(a) * r, h * (0.62 + 0.38 * ((i * 3 + seed) % 4) / 3), 0.16 + 0.13 * ((i + seed) % 3), -a, c, w=w))


def stalk(x, z, h, lean=0.0, turn=0.0, c=0x4c7a36, r=0.011):
    v = [(math.cos(i / 3 * TAU) * r + (math.sin(lean) * h if y else 0), y * h * math.cos(lean), math.sin(i / 3 * TAU) * r) for y in (0, 1) for i in range(3)]
    p = Piece(v, [(i, (i + 1) % 3, (i + 1) % 3 + 3, i + 3) for i in range(3)], Skin(c, rough=0.9, flat=True)).outward()
    return p.rot('y', turn).at(x, 0, z)


def daisy(ps, x, z, h, c, heart, lean=0.12, turn=0.0, r=0.07):
    """A flower with its face to the sky: six petals about a heart."""
    ps.append(stalk(x, z, h, lean, turn))
    v = [(0.0, 0.016, 0.0)]
    for i in range(12):
        a = i / 12 * TAU
        m = r if i % 2 == 0 else r * 0.42
        v.append((math.cos(a) * m, 0.0 if i % 2 == 0 else 0.006, math.sin(a) * m))
    f = [(0, 1 + (i + 1) % 12, 1 + i) for i in range(12)]
    top = Piece(v, f, Skin(c, rough=0.8, flat=True, vary=0.08, edge=0.2, ao=0.4))
    looks(top, (0, 1, 0))
    mix_to(top, heart, np.array([1.0] + [0.0] * 12))
    bot = flip(top.copy()).tone(0.72)
    bot.v[:, 1] -= 0.006
    hd = join([top, bot]).rot('x', 0.3).rot('y', turn + x * 7)
    ox = math.sin(lean) * h
    ps.append(hd.at(x + math.cos(-turn) * ox, h * math.cos(lean) + 0.005, z + math.sin(-turn) * ox * -1))


def bell(ps, x, z, h, c, lean=0.2, turn=0.0, r=0.045):
    """A flower that is a cup: four sides, open upwards, a darker throat."""
    ps.append(stalk(x, z, h, lean, turn))
    cup = loft([(0, r * 0.3, r * 0.3), (r * 1.5, r, r)], Skin(c, rough=0.8, flat=True, vary=0.1, edge=0.3, ao=0.5), seg=4, steps=1, caps='none')
    inner = flip(cup.copy()).tone(0.55)
    ox = math.sin(lean) * h
    hd = join([cup, inner]).rot('x', 0.35).rot('y', turn + z * 5)
    ps.append(hd.at(x + math.cos(-turn) * ox, h * math.cos(lean) - 0.01, z - math.sin(-turn) * ox))


def frond(c, n=3, length=0.62, rise=0.34, w=0.1):
    """A frond of fern: it rises from the middle, arches out and droops at its point, its edge cut into teeth."""
    top = []
    for i in range(n + 1):
        t = i / n
        x = length * t
        y = rise * math.sin(t * 2.3) * (1 - 0.25 * t)
        ww = w * math.sin(min(1.0, t * 1.5 + 0.12) * math.pi) ** 0.7 * (1.0 if i % 2 else 0.74)
        top.append(((x, y, -ww), (x, y + 0.012, 0.0), (x, y, ww)))
    v = [p for row in top for p in row]
    f = []
    for i in range(n):
        a = i * 3
        f += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
    p = Piece(v, f, Skin(c[1], rough=0.9, flat=True, vary=0.08, edge=0.3, ao=0.6))
    looks(p, (0, 1, 0))
    t = np.clip(p.v[:, 0] / length, 0, 1)
    p.col = dskit.hexc(c[0])[None, :] * (1 - t[:, None]) + dskit.hexc(c[1])[None, :] * t[:, None]
    q = flip(p.copy()).tone(0.6)
    q.v[:, 1] -= 0.01
    return [p, q]


def bush_mass(r, c, seed, n=6, sy=0.9, squash=(1.0, 1.0)):
    g = cluster(r, seed, n=n, sy=sy, rows=(50, 12, -24), floor=True).scale(squash[0], 1, squash[1])
    return g


def growth_pieces(kind, var=0):
    """What grows low, eight kinds of it, two of each: bushes, tufts of grass, flowers, a fern, a mossed stone."""
    ps = []
    rng = np.random.default_rng(400 + kind * 10 + var)
    if kind in (0, 1):
        # A bush: three masses grown into one, twigs out of the top of it; the second kind carries berries.
        r = 0.36 + kind * 0.07
        c = (0x285a2c, 0x4f8a3c, 0x78a84a) if kind else (0x2f6230, 0x5d963f, 0x8cb850)
        turn = var * 2.1
        spots = [(0.0, r * 0.5, 0.0, r, 6, (1.15, 1.05)), (r * 0.78, r * 0.34, -r * 0.3, r * 0.64, 5, (1.0, 1.0)), (-r * 0.6, r * 0.3, r * 0.46, r * 0.56, 5, (1.0, 1.0))]
        if var:
            spots.append((r * 0.1, r * 0.3, -r * 0.82, r * 0.5, 5, (1.0, 1.0)))
        top = r * 1.35
        for i, (x, y, z, rr, n, sq) in enumerate(spots):
            g = bush_mass(rr, c, kind * 7 + var * 3 + i + 3, n=n, squash=sq).at(x, y, z).rot('y', turn)
            g.v[:, 1] = np.maximum(g.v[:, 1], 0.0)
            grade(g, c[0], c[1], 0.0, top)
            mix_to(g, c[2], np.clip((g.v[:, 1] - y) / rr, 0, 1) * 0.45)
            ps.append(g)
        twig = Skin(0x5a4630, flat=True, rough=0.9)
        for i in range(3):
            a = i * 2.2 + var
            x, z = math.cos(a) * r * 0.42, math.sin(a) * r * 0.42
            ps.append(limb([(x * 0.6, r * 0.7, z * 0.6), (x * 1.5, r * 1.45 + 0.05 * i, z * 1.5)], [0.016, 0.006], twig, sides=3))
            ps.append(leaf(x * 1.5, z * 1.5, 0.13, 0.5, -a, (c[1], c[2]), w=0.09).at(0, r * 1.38 + 0.05 * i, 0))
        if kind:
            berry = Skin(0xc8362a, rough=0.5, flat=True, edge=0, ao=0.25, glow=0.04)
            for i in range(9):
                a = i * 2.4 + var
                y = r * (0.42 + 0.5 * ((i * 5) % 7) / 6)
                m = r * (1.12 - 0.42 * (y / r - 0.42)) * (1.0 if i % 3 else 0.84)
                ps.append(octa(0.05, berry).rot('y', i).at(math.cos(a) * m * 1.08, y, math.sin(a) * m))
    elif kind == 2:
        # Tall grass, gone to seed.
        c = (0x3a7432, 0x8aba50)
        tuft(ps, 9, 0.27, 0.5, c, seed=var * 3)
        ear = Skin(0xc9b46a, rough=0.9, flat=True, vary=0.1)
        for i in range(3):
            a = i * 2.1 + var
            x, z = math.cos(a) * 0.1, math.sin(a) * 0.1
            hh = 0.56 + 0.08 * i
            ps.append(stalk(x, z, hh, 0.16, a, c=0x8fae52, r=0.008))
            e = loft([(0, 0.006, 0.006), (0.05, 0.024, 0.024), (0.13, 0.004, 0.004)], ear, seg=4, steps=1, caps='none')
            ps.append(e.rot('z', -0.3).rot('y', -a).at(x + math.cos(a) * math.sin(0.16) * hh, hh * math.cos(0.16) - 0.01, z + math.sin(a) * math.sin(0.16) * hh))
    elif kind == 3:
        # Short grass, broad in the blade.
        tuft(ps, 8, 0.31, 0.3, (0x45803a, 0x9cc45a), seed=var * 5, w=0.062)
    elif kind == 4:
        # Daisies.
        tuft(ps, 4, 0.22, 0.2, (0x3f7a34, 0x7fb04a), seed=var)
        for i in range(5):
            a = i * 1.7 + var * 0.9
            d = 0.12 + 0.15 * ((i * 3) % 4) / 3
            daisy(ps, math.cos(a) * d, math.sin(a) * d, 0.2 + 0.08 * (i % 3), 0xf6f2e6, 0xf2c436, lean=0.1 + 0.06 * (i % 2), turn=a)
    elif kind == 5:
        # Buttercups and bellflowers.
        tuft(ps, 4, 0.2, 0.2, (0x3f7a34, 0x7fb04a), seed=var + 2)
        for i in range(6):
            a = i * 1.4 + 1 + var * 0.7
            d = 0.1 + 0.18 * ((i * 5) % 4) / 3
            bell(ps, math.cos(a) * d, math.sin(a) * d, 0.2 + 0.09 * (i % 3), 0xf4c838 if i % 2 else 0x9368dc, lean=0.14 + 0.08 * (i % 2), turn=a)
    elif kind == 6:
        # A fern: fronds that arch out from the middle, the young ones in the heart of it standing.
        c = (0x2a6230, 0x69a64c)
        for i in range(7):
            s = 0.8 + 0.34 * ((i * 3 + var) % 4) / 3
            for p in frond(c):
                ps.append(p.scale(s, s * (0.9 + 0.2 * (i % 2)), s).rot('y', i * (TAU / 7) + var * 0.4))
        for i in range(2):
            for p in frond((0x3c7a38, 0x8cc058), n=2, length=0.3, rise=0.36, w=0.06):
                ps.append(p.rot('y', i * 2.6 + 0.7 + var))
    else:
        # Stones the moss has taken, grass come up between them.
        grey = Skin(0x8d8a80, vary=0.1, flat=True, rough=0.95)
        for i, (x, z, w, hh, d, s) in enumerate(((0.0, 0.0, 0.64, 0.42, 0.52, 23), (0.34, 0.22, 0.3, 0.2, 0.26, 31)) if var == 0 else ((-0.05, 0.05, 0.5, 0.5, 0.44, 27), (0.3, -0.2, 0.36, 0.26, 0.3, 37), (-0.3, -0.26, 0.22, 0.14, 0.2, 41))):
            g = rock(w, hh, d, grey.but(c=0x8d8a80 if i == 0 else 0x7e7b73), seed=s, sub=1, rough=0.22).rot('y', i * 1.3 + var).at(x, hh * 0.36, z)
            g.v[:, 1] = np.maximum(g.v[:, 1], 0.0)
            g.grad(0.78, 1.0)
            top = g.v[:, 1].max()
            mix_to(g, 0x5f8f3c, np.clip((g.v[:, 1] - top * 0.5) / (top * 0.32), 0, 1) * 0.85)
            ps.append(g)
        tuft(ps, 4, 0.4, 0.2, (0x3f7a34, 0x7fb04a), seed=var)
    return ps


# ---- what lies on the ground near to -------------------------------------------------------------------------------------------
# These are laid by the picture, not by the game: nothing in the world knows of them. Each is modelled about the
# middle of the top of the cell it lies on, in the green of a meadow or the grey of rock, and takes the colour of
# its own cell when it is laid.

TURF = 0x4a7c38
TURF_DEEP = 0x2f5526
TURF_LIGHT = 0x7fae4a
GREY = 0x8a8884


def fringe_pieces(var):
    """
    The edge of a bank of turf, along the side of its cell that lies towards +z: grass that comes over the edge and
    hangs down it in points. It ends the same at either hand whichever of them it is, so that one runs on into the next.
    """
    rng = np.random.default_rng(500 + var)
    xs = [-0.5, -0.22 + (rng.random() - 0.5) * 0.1, 0.05 + (rng.random() - 0.5) * 0.1, 0.29 + (rng.random() - 0.5) * 0.08, 0.5]
    n = len(xs)
    v = []
    for i, x in enumerate(xs):
        end = i in (0, n - 1)
        j = 0.0 if end else (rng.random() - 0.5)
        v.append((x, 0.012, 0.36))
        v.append((x, 0.004 if end else 0.004 + 0.02 * rng.random(), 0.53 + (0 if end else 0.012 * j)))
        v.append((x, -0.12 + (0 if end else 0.05 * j), 0.556 + (0 if end else 0.016 * rng.random())))
    for i in range(n - 1):
        xm = (xs[i] + xs[i + 1]) / 2 + (rng.random() - 0.5) * 0.08
        v.append((xm, -0.21 - 0.13 * rng.random(), 0.54))
    f = []
    for i in range(n - 1):
        a, b = i * 3, (i + 1) * 3
        f += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1), (a + 2, n * 3 + i, b + 2)]
    p = Piece(v, f, Skin(TURF, rough=0.9, flat=True, vary=0.07, edge=0.3, ao=0.5))
    looks(p, (0, 0.4, 1))
    y = p.v[:, 1]
    p.col[:] = dskit.hexc(TURF)
    mix_to(p, TURF_LIGHT, np.clip((y + 0.02) / 0.03, 0, 1) * (p.v[:, 2] > 0.5) * 0.4)
    mix_to(p, TURF_DEEP, np.clip((-y - 0.05) / 0.22, 0, 1) * 0.85)
    return [p]


def fringe_corner_pieces():
    """Where two edges of a bank meet in a corner that stands out (towards +x and +z): the grass goes round it."""
    q = math.sqrt(0.5)
    K = (0.5, 0.004, 0.5)
    v = [K, (0.5, 0.004, 0.53), (0.5 + 0.03 * q, 0.004, 0.5 + 0.03 * q), (0.53, 0.004, 0.5),
         (0.5, -0.12, 0.556), (0.5 + 0.056 * q, -0.13, 0.5 + 0.056 * q), (0.556, -0.12, 0.5),
         (0.5 + 0.03, -0.3, 0.5 + 0.03), (0.36, 0.012, 0.36), (0.5, 0.012, 0.36), (0.36, 0.012, 0.5)]
    f = [(0, 1, 2), (0, 2, 3), (1, 4, 5, 2), (2, 5, 6, 3), (4, 7, 5), (5, 7, 6), (8, 10, 0, 9), (9, 0, 3), (10, 1, 0)]
    p = Piece(v, f, Skin(TURF, rough=0.9, flat=True, vary=0.07, edge=0.3, ao=0.5))
    # Each face its own way out: by the middle of the cell's top.
    c = np.array((0.3, 0.3, 0.3))
    out = []
    for g in p.f:
        a = p.v[list(g)]
        nrm = np.cross(a[1] - a[0], a[2] - a[0])
        out.append(g if np.dot(nrm, a.mean(0) - c * (1, -1, 1)) > 0 else tuple(reversed(g)))
    p.f = out
    y = p.v[:, 1]
    p.col[:] = dskit.hexc(TURF)
    mix_to(p, TURF_DEEP, np.clip((-y - 0.05) / 0.22, 0, 1) * 0.85)
    return [p]


def drift_pieces(var):
    """The rim of a snowfield, as the fringe is that of turf: rounded, thick, hanging a little over the edge."""
    rng = np.random.default_rng(520 + var)
    xs = [-0.5, -0.2 + (rng.random() - 0.5) * 0.1, 0.06 + (rng.random() - 0.5) * 0.1, 0.3 + (rng.random() - 0.5) * 0.08, 0.5]
    n = len(xs)
    v = []
    for i, x in enumerate(xs):
        end = i in (0, n - 1)
        j = 0.0 if end else rng.random()
        v.append((x, 0.01, 0.3))
        v.append((x, 0.035 + 0.02 * j, 0.47))
        v.append((x, -0.03 - 0.02 * j, 0.57 + 0.02 * j))
        v.append((x, -0.13 - 0.05 * j, 0.52))
    f = []
    for i in range(n - 1):
        a, b = i * 4, (i + 1) * 4
        f += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1), (a + 2, a + 3, b + 3, b + 2)]
    p = Piece(v, f, Skin(0xe9eef4, rough=0.7, flat=False, vary=0.0, edge=0.3, ao=0.5)).soft(80)
    looks(p, (0, 0.4, 1))
    mix_to(p, 0xb4c4dc, np.clip((-p.v[:, 1]) / 0.12, 0, 1) * 0.9)
    return [p]


def drift_corner_pieces():
    q = math.sqrt(0.5)
    v = [(0.5, 0.035, 0.47), (0.47, 0.035, 0.47), (0.47, 0.035, 0.5),
         (0.5, -0.03, 0.57), (0.5 + 0.07 * q, -0.03, 0.5 + 0.07 * q), (0.57, -0.03, 0.5),
         (0.5, -0.13, 0.52), (0.52, -0.14, 0.52), (0.52, -0.13, 0.5), (0.3, 0.01, 0.3), (0.5, 0.01, 0.3), (0.3, 0.01, 0.5)]
    f = [(1, 0, 3, 4), (1, 4, 5, 2), (3, 6, 7, 4), (4, 7, 8, 5), (9, 11, 2, 1), (9, 1, 0, 10)]
    p = Piece(v, f, Skin(0xe9eef4, rough=0.7, flat=False, edge=0.3, ao=0.5)).soft(80)
    c = np.array((0.3, -0.3, 0.3))
    out = []
    for g in p.f:
        a = p.v[list(g)]
        nrm = np.cross(a[1] - a[0], a[2] - a[0])
        out.append(g if np.dot(nrm, a.mean(0) - c) > 0 else tuple(reversed(g)))
    p.f = out
    mix_to(p, 0xb4c4dc, np.clip((-p.v[:, 1]) / 0.12, 0, 1) * 0.9)
    return [p]


def spear(x, z, h, lean, turn, c, w=0.06):
    """A blade of the sward: flat, seen from either side (the picture draws both), bent over at its point."""
    s, cs = math.sin(lean), math.cos(lean)
    v = [(-w / 2, 0, 0), (w / 2, 0, 0), (w * 0.3 + s * h * 0.3, h * 0.62, 0.012), (-w * 0.3 + s * h * 0.3, h * 0.62, 0.012), (s * h, h * cs, 0.0)]
    p = grade(Piece(v, [(0, 1, 2, 3), (3, 2, 4)], Skin(c[1], rough=0.9, flat=True, edge=0.2, ao=0.5)), c[0], c[1])
    looks(p, (0, 0, 1))
    return p.rot('y', turn).at(x, 0, z)


def sward_pieces(var):
    """A little of the grass of a meadow standing up out of it: five blades, or four and a flower no bigger than a nail."""
    rng = np.random.default_rng(540 + var)
    ps = []
    n = 5 if var < 3 else 4
    for i in range(n):
        a = i * 2.4 + var
        r = 0.05 + 0.13 * rng.random()
        ps.append(spear(math.cos(a) * r, math.sin(a) * r, 0.11 + 0.11 * rng.random() + (0.05 if var == 1 else 0), 0.2 + 0.3 * rng.random(), -a + (rng.random() - 0.5), (TURF, TURF_LIGHT), w=0.05 + 0.02 * rng.random()))
    if var >= 3:
        petal = Skin(0xf6f2e6 if var == 3 else 0xf4c838, rough=0.8, flat=True, edge=0, ao=0.2)
        for i in range(3):
            a = i * 2.2 + var
            x, z, hh = math.cos(a) * 0.1, math.sin(a) * 0.1, 0.09 + 0.04 * i
            ps.append(stalk(x, z, hh, c=0x4c7a36, r=0.007))
            d = Piece([(0.03, 0, 0), (0, 0, 0.03), (-0.03, 0, 0), (0, 0, -0.03), (0, 0.012, 0)], [(4, 1, 0), (4, 2, 1), (4, 3, 2), (4, 0, 3)], petal)
            ps.append(looks(d, (0, 1, 0)).rot('x', 0.3).rot('y', a).at(x, hh, z))
    return ps


def chip(w, h, d, sk, seed, n=4):
    """A small stone lying: a foot of n sides and a smaller top, no under side."""
    rng = np.random.default_rng(seed)
    v = []
    for k, (rr, y) in enumerate(((1.0, 0.0), (0.58, 1.0))):
        for i in range(n):
            a = (i + 0.5 * k * 0.4) / n * TAU + seed
            m = rr * (0.8 + 0.4 * rng.random())
            v.append((math.cos(a) * m * w / 2, y * h * (0.8 + 0.4 * rng.random()), math.sin(a) * m * d / 2))
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))]
    p = Piece(v, f, sk).outward()
    # The top looks up whatever the rest does.
    q = p.f[-1]
    if np.cross(p.v[q[1]] - p.v[q[0]], p.v[q[2]] - p.v[q[0]])[1] < 0:
        p.f[-1] = tuple(reversed(q))
    return p.grad(0.72, 1.0)


def pebble_pieces(var):
    rng = np.random.default_rng(560 + var)
    ps = []
    for i in range(2 + (var % 2)):
        a = i * 2.3 + var
        r = 0.1 + 0.16 * rng.random() if i else 0.0
        s = (1.0 if i == 0 else 0.6) * (0.8 + 0.5 * rng.random())
        sk = Skin(GREY, vary=0.12, flat=True, rough=0.95)
        ps.append(chip(0.17 * s, 0.075 * s, 0.13 * s, sk, var * 7 + i, n=4 if i else 5).rot('y', a).at(math.cos(a) * r, 0, math.sin(a) * r))
    return ps


def scree_pieces(var):
    """What has come down from a cliff and lies at its foot: a few angular pieces, the biggest against the wall (towards +z)."""
    rng = np.random.default_rng(580 + var)
    ps = []
    spots = ((0.02, 0.3, 0.34, 0.24, 0.26), (-0.26, 0.12, 0.2, 0.13, 0.17), (0.27, 0.06, 0.16, 0.1, 0.14)) if var == 0 else ((-0.1, 0.32, 0.26, 0.3, 0.22), (0.22, 0.2, 0.24, 0.15, 0.2), (-0.3, -0.02, 0.13, 0.08, 0.12), (0.08, -0.08, 0.1, 0.06, 0.1))
    for i, (x, z, w, hh, d) in enumerate(spots):
        sk = Skin(GREY, vary=0.12, flat=True, rough=0.95)
        g = rock(w, hh * 1.5, d, sk, seed=var * 11 + i + 3, sub=1, rough=0.26).rot('y', rng.random() * 3).rot('x', (rng.random() - 0.5) * 0.5).at(x, hh * 0.4, z)
        g.v[:, 1] = np.maximum(g.v[:, 1], 0.0)
        ps.append(g.grad(0.7, 1.0))
    return ps


# ---- the faces of the cells ----------------------------------------------------------------------------------------------------
# A cell of the world shows a face wherever it lies against the open. Near to, the picture does not draw that face
# flat: it lays a tile on it - a few triangles, modelled here - and pulls the tile's edge in where the cell has an
# edge of its own, so that rock has cracks between its blocks and corners that have broken away.
#
# A tile is a panel a metre square that looks towards +z. Its edge is always the same eight points, on z = 0: the
# four corners and the middle of each side. That is what lets any tile lie beside any other without a gap. All the
# rest of it lies behind z = 0: nothing of a tile ever stands out of its cell, so nothing set against a wall or
# on a floor is ever in it. What it is painted with is its shade alone (pale where it stands out, dark where it
# is cut in): its colour is that of the cell it is laid on.

BORDER = [(0, 0), (0.5, 0), (1, 0), (1, 0.5), (1, 1), (0.5, 1), (0, 1), (0, 0.5)]
#: The grey a tile is painted with where it is neither lightened nor shaded (`relief.ts` divides by it).
TILE_GREY = 0xcccccc


def tile(inner, creases=()):
    """A tile from the points within its edge - (across, up, how far in) - and the pairs of them that an edge must join."""
    from mathutils import Vector
    from mathutils.geometry import delaunay_2d_cdt

    pts = [Vector(p) for p in BORDER] + [Vector((u, v)) for u, v, _ in inner]
    depth = [0.0] * 8 + [-abs(d) for _, _, d in inner]
    edges = [(i, (i + 1) % 8) for i in range(8)] + [(a + 8, b + 8) for a, b in creases]
    res = delaunay_2d_cdt(pts, edges, [], 0, 1e-6)
    vs, fs, orig = res[0], res[2], res[3]
    v = []
    for i, p in enumerate(vs):
        src = orig[i][0] if orig[i] else min(range(len(pts)), key=lambda k: (pts[k] - p).length)
        v.append((p.x - 0.5, p.y - 0.5, depth[src]))
    p = Piece(v, [tuple(f) for f in fs], Skin(TILE_GREY, rough=0.9, flat=True, vary=0.0, edge=1.0, ao=1.0))
    out = []
    for g in p.f:
        a = p.v[list(g)]
        out.append(g if np.cross(a[1] - a[0], a[2] - a[0])[2] > 0 else tuple(reversed(g)))
    p.f = out
    return p


def ring(inset, depth, rng, wob=0.05, deep=0.0):
    """Eight points round a tile, a little way in from its edge: what makes a face a block with a shoulder to it."""
    out = []
    for u, v in BORDER:
        x = inset + (1 - 2 * inset) * u + (rng.random() - 0.5) * wob
        y = inset + (1 - 2 * inset) * v + (rng.random() - 0.5) * wob
        out.append((x, y, depth * (0.4 + 1.2 * rng.random()) + deep * rng.random()))
    return out


def tile_points(kind, var):
    rng = np.random.default_rng(700 + var + sum(ord(c) for c in kind) * 7)
    j = lambda a: (rng.random() - 0.5) * 2 * a  # noqa: E731
    cre = []
    if kind == 'crag':
        if var == 0:
            # One block, its face broken into a few planes.
            pts = ring(0.2, 0.012, rng) + [(0.42 + j(0.06), 0.56 + j(0.06), 0.0), (0.66 + j(0.04), 0.34 + j(0.04), 0.03)]
        elif var in (1, 4):
            # A bed lying on a bed: the upper stands out over the lower along a line that goes from the middle of one
            # side to the middle of the other - so that it runs on into the next face, where that is one of these too.
            deep = 0.05 if var == 1 else 0.07
            pts = [(0.2, 0.515 + j(0.012), 0.0), (0.5, 0.52 + j(0.015), 0.0), (0.8, 0.515 + j(0.012), 0.0),
                   (0.17, 0.455 + j(0.01), deep), (0.5, 0.45 + j(0.012), deep * 1.1), (0.83, 0.455 + j(0.01), deep),
                   (0.3 + j(0.05), 0.2 + j(0.03), 0.018), (0.7 + j(0.05), 0.22 + j(0.03), 0.01),
                   (0.3 + j(0.05), 0.8 + j(0.03), 0.01), (0.7 + j(0.05), 0.78 + j(0.03), 0.022)]
            cre = [(0, 1), (1, 2), (3, 4), (4, 5)]
        elif var == 2:
            # Split aslant: what lies under the split stands back from what lies over it.
            pts = []
            for k, t in enumerate((0.16, 0.5, 0.84)):
                x, y = 0.14 + 0.72 * t, 0.2 + 0.6 * t + j(0.03)
                pts += [(x - 0.035, y + 0.035, 0.004), (x + 0.035, y - 0.035, 0.075)]
            pts += [(0.22 + j(0.04), 0.72 + j(0.04), 0.012), (0.74 + j(0.04), 0.22 + j(0.04), 0.06), (0.5, 0.2, 0.07), (0.84, 0.52, 0.065)]
            cre = [(0, 2), (2, 4), (1, 3), (3, 5)]
        else:
            # Shattered: many small planes at all depths.
            pts = [(0.2 + 0.3 * (k % 3) + j(0.07), 0.2 + 0.3 * (k // 3) + j(0.07), 0.008 + 0.075 * rng.random()) for k in range(9)]
    elif kind == 'cragTop':
        if var == 0:
            pts = ring(0.2, 0.008, rng) + [(0.5 + j(0.08), 0.5 + j(0.08), 0.0)]
        elif var == 1:
            # A crack across it.
            pts = []
            for t in (0.18, 0.5, 0.82):
                y = 0.42 + 0.14 * t + j(0.03)
                pts += [(t, y + 0.035, 0.004), (t, y, 0.045), (t, y - 0.035, 0.006)]
            pts += [(0.3, 0.82, 0.008), (0.72, 0.8, 0.0), (0.3, 0.16, 0.004), (0.7, 0.18, 0.012)]
            cre = [(1, 4), (4, 7), (0, 3), (3, 6), (2, 5), (5, 8)]
        else:
            pts = [(0.22 + 0.28 * (k % 3) + j(0.06), 0.22 + 0.28 * (k // 3) + j(0.06), 0.03 * rng.random()) for k in range(9)]
    elif kind == 'rock':
        if var < 2:
            # Cut with the pick: furrows that run aslant, one way or the other.
            pts = []
            for k, o in enumerate((-0.34, -0.17, 0.0, 0.17, 0.34)):
                for t in (0.24, 0.5, 0.76):
                    x, y = t + o * 0.9, t - o * 0.9
                    if 0.1 < x < 0.9 and 0.1 < y < 0.9:
                        pts.append((x if var == 0 else 1 - x, y + j(0.012), 0.004 if k % 2 == 0 else 0.03))
        else:
            # Dressed nearly flat, and pecked.
            pts = ring(0.16, 0.006, rng, wob=0.03) + [(0.36 + j(0.05), 0.62 + j(0.05), 0.026), (0.64 + j(0.05), 0.4 + j(0.05), 0.02), (0.5, 0.5, 0.0)]
    elif kind == 'floor':
        pts = ring(0.18, 0.004, rng, wob=0.04) + ([(0.5 + j(0.1), 0.5 + j(0.1), 0.0)] if var == 0 else [(0.38 + j(0.05), 0.4 + j(0.05), 0.012), (0.64 + j(0.05), 0.62 + j(0.05), 0.002)])
    elif kind == 'soil':
        # Clods: lumps of earth, none of them much like the next.
        pts = [(0.2 + 0.3 * (k % 3) + j(0.08), 0.2 + 0.3 * (k // 3) + j(0.08), 0.006 + 0.05 * rng.random()) for k in range(9)]
        if var == 2:
            pts = pts[:4] + pts[5:]
    elif kind == 'turf':
        pts = ring(0.22, 0.004, rng, wob=0.05) + [(0.5 + j(0.08), 0.5 + j(0.08), 0.0)]
    elif kind == 'path':
        # Trodden: two shallow ruts, and the middle left standing between them.
        pts = []
        for t in (0.2, 0.5, 0.8):
            pts += [(0.25 + j(0.03), t, 0.022), (0.5 + j(0.03), t + j(0.03), 0.002), (0.75 + j(0.03), t, 0.02 + 0.008 * var)]
    elif kind == 'snow':
        pts = ring(0.22, 0.006, rng, wob=0.05) + [(0.5 + j(0.1), 0.5 + j(0.1), 0.0 if var == 0 else 0.016)]
    else:
        pts = []
    return pts, cre


TILES = (('crag', 5), ('cragTop', 3), ('rock', 3), ('floor', 2), ('soil', 3), ('turf', 2), ('path', 2), ('snow', 2), ('calm', 1))


def tile_part(kind, var):
    pts, cre = tile_points(kind, var)
    p = tile(pts, cre)
    # Its neighbours all round shade its edge as they would in a wall: the same tile again, on every side of it.
    around = [p.copy().at(dx, dy, 0) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
    name = 'tile.%s%d' % (kind, var)
    return P(name, [p], ao=(0.16, 0.85), edge=0.9, occluders=around)


# ---- all of it ---------------------------------------------------------------------------------------------------------------------


def P(name, pieces, **kw):
    return part('land.' + name, pieces, group=GROUP, **kw)


def makers():
    m = {}
    for kind, n in TILES:
        for v in range(n):
            m['tile.%s%d' % (kind, v)] = lambda kind=kind, v=v: tile_part(kind, v)
    for v in range(3):
        m['fringe%d' % v] = lambda v=v: P('fringe%d' % v, fringe_pieces(v), ao=(0.2, 0.4), edge=0.2)
    m['fringeCorner'] = lambda: P('fringeCorner', fringe_corner_pieces(), ao=(0.2, 0.4), edge=0.2)
    for v in range(2):
        m['drift%d' % v] = lambda v=v: P('drift%d' % v, drift_pieces(v), ao=(0.2, 0.3), edge=0.2)
        m['scree%d' % v] = lambda v=v: P('scree%d' % v, scree_pieces(v), ao=(0.2, 0.5), edge=0.3, ground=0.0)
    m['driftCorner'] = lambda: P('driftCorner', drift_corner_pieces(), ao=(0.2, 0.3), edge=0.2)
    for v in range(5):
        m['sward%d' % v] = lambda v=v: P('sward%d' % v, sward_pieces(v), ao=(0.12, 0.4), edge=0.15, ground=0.0)
    for v in range(3):
        m['pebble%d' % v] = lambda v=v: P('pebble%d' % v, pebble_pieces(v), ao=(0.1, 0.5), edge=0.3, ground=0.0)
    for n in range(3):
        for v in range(2):
            m['pine%d%s' % (n, 'ab'[v])] = lambda n=n, v=v: P('pine%d%s' % (n, 'ab'[v]), pine_pieces(n, v), ao=(0.9, 0.42), edge=0.25)
            m['broad%d%s' % (n, 'ab'[v])] = lambda n=n, v=v: P('broad%d%s' % (n, 'ab'[v]), broad_pieces(n, v), ao=(0.9, 0.5), edge=0.25)
            m['gold%d%s' % (n, 'ab'[v])] = lambda n=n, v=v: P('gold%d%s' % (n, 'ab'[v]), birch_pieces(n, v), ao=(0.8, 0.42), edge=0.25)
    for k in range(8):
        for v in range(2):
            m['bush%d%s' % (k, 'ab'[v])] = lambda k=k, v=v: P('bush%d%s' % (k, 'ab'[v]), growth_pieces(k, v), ao=(0.3, 0.42), edge=0.25, ground=0.0)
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


def lineup(group='land.preview'):
    """What grows, side by side."""
    dskit.clear(group)
    st = lambda n, at, turn=(0, 0, 0): dskit.stand('lp.%s' % n, 'land.' + n, at, turn=turn, group=group)  # noqa: E731
    for n in range(3):
        for v in range(2):
            x = (n * 2 + v) * 3.3
            st('pine%d%s' % (n, 'ab'[v]), (x, 0, 0))
            st('broad%d%s' % (n, 'ab'[v]), (x, 0, 5))
            st('gold%d%s' % (n, 'ab'[v]), (x, 0, 10))
    for k in range(8):
        for v in range(2):
            st('bush%d%s' % (k, 'ab'[v]), ((k * 2 + v) * 1.25, 0, 13.5))
    dskit.show(GROUP, False)


def ground(group='land.ground'):
    """
    A piece of ground to judge the rest on: a bank of turf with its fringe, sward on it, a road with pebbles, a
    wall of rock in the weather with scree at its foot, a wall of cut rock, a snowfield with its rim. The tiles lie
    as they are modelled: the game besides pulls their edges in where cells have edges (`relief.ts`).
    """
    dskit.clear(group)
    n = [0]

    def st(name, at, turn=(0, 0, 0), dye=(1, 1, 1)):
        n[0] += 1
        return dskit.stand('lg.%d.%s' % (n[0], name), 'land.' + name, at, turn=turn, dye=dye, group=group)

    def pick(kind, count, i, k):
        return 'tile.%s%d' % (kind, (i * 7 + k * 13 + i * k) % count)

    green, brown, grey, cut, road, white = (0.36, 0.56, 0.26), (0.5, 0.38, 0.27), (0.5, 0.48, 0.45), (0.46, 0.45, 0.44), (0.56, 0.47, 0.36), (0.93, 0.95, 0.98)
    # A wall of weathered rock, six wide and four high, with turf at its foot and scree on the turf.
    for i in range(6):
        for k in range(4):
            st('tile.crag%d' % (1 + 3 * (i % 2)) if k == 2 else pick('crag', 4, i, k).replace('crag1', 'crag0'), (i + 0.5, k + 0.5, 0), dye=grey)
        st(pick('cragTop', 3, i, 0), (i + 0.5, 4, -0.5), turn=(-X90, 0, 0), dye=grey)
        for z in range(3):
            st('tile.turf%d' % ((i + z) % 2) if z == 2 else 'tile.calm0', (i + 0.5, 0, z + 0.5), turn=(-X90, 0, 0), dye=green)
        st('tile.soil%d' % (i % 3), (i + 0.5, -0.5, 3), dye=brown)
        st('fringe%d' % (i % 3), (i + 0.5, 0, 2.5), dye=(1, 1, 1))
        if i % 2 == 0:
            st('scree%d' % ((i // 2) % 2), (i + 0.5, 0, 0.5), turn=(0, math.pi, 0), dye=grey)
        for z in range(3):
            if (i * 3 + z) % 2 == 0:
                st('sward%d' % ((i + z * 2) % 5), (i + 0.3 + 0.4 * ((i * 7 + z) % 3) / 2, 0, z + 0.3 + 0.4 * ((i + z * 5) % 3) / 2))
    # A wall of cut rock and its floor; a road; a snowfield.
    for i in range(4):
        for k in range(3):
            st(pick('rock', 3, i, k), (8 + i + 0.5, k + 0.5, 0), dye=cut)
        for z in range(2):
            st('tile.floor%d' % ((i + z) % 2), (8 + i + 0.5, 0, z + 0.5), turn=(-X90, 0, 0), dye=cut)
            st('tile.path%d' % ((i + z) % 2), (13.5 + i, 0, z + 0.5), turn=(-X90, 0, 0), dye=road)
            st('tile.snow%d' % ((i + z) % 2), (18.5 + i, 0, z + 0.5), turn=(-X90, 0, 0), dye=white)
        st('pebble%d' % (i % 3), (13.5 + i, 0, 0.6 + 0.6 * (i % 2)))
        st('drift%d' % (i % 2), (18.5 + i, 0, 1.5))
        st('tile.crag%d' % i, (18.5 + i, -0.5, 2), dye=grey)
    dskit.show(GROUP, False)


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'land.bin'), group=GROUP, strip='land.')
