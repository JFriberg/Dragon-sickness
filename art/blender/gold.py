# The gold of the hoard: the coin it is made of, and what lies in it besides. Writes src/art/models/gold.bin.
#
# The great pile about the treasury chest is not a model. It is one slope of coin, as high and as wide as there
# are coins in it (src/sim/heap.ts), and the game lays these coins on that slope by the thousand
# (src/render/gold.ts). So the coin is made three times over: as it is seen from an arm's length, struck on its
# face; as it is seen across a room; and as it is seen across a hall. And the same coin, near, is what the
# picture of closely packed coin is taken of that shows between them.
#
# Two faces are struck: the king's crown, and the anvil. A coin lies on the origin, its face up; the underside is
# plain. Everything else stands or lies on the origin as it would on a floor.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import stores  # noqa: E402

from dskit import Piece, Skin, ball, box, cone, cyl, loft, part, torus, tube  # noqa: E402

GROUP = 'gold'
PRE = 'gold.preview'
TAU = math.tau
R, H = 0.058, 0.016  # as COIN_R, COIN_H in stores.py and hoard.ts

# Old gold: deep and warm, the light left to do the shining.
GOLD = Skin(0xf2b32c, metal=1.0, rough=0.26, glow=0.0)
WORN = Skin(0xe2a01f, metal=1.0, rough=0.36, glow=0.0)
DARK = 0x8a5a0c


def ring(r, y, seg, turn=0.0):
    return [(math.cos(turn + k / seg * TAU) * r, y, math.sin(turn + k / seg * TAU) * r) for k in range(seg)]


def turned(prof, seg, skin, turn=0.0, close_top=True, close_bottom=True):
    """A round thing by its outline, (radius, height) from the middle of its underside round to the middle of its top."""
    v, f = [], []
    for r, y in prof:
        v += ring(r, y, seg, turn)
    for i in range(len(prof) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            f.append((a, a + seg, b + seg, b))
    if close_bottom:
        f.append(tuple(range(seg)))
    if close_top:
        f.append(tuple(reversed(range((len(prof) - 1) * seg, len(prof) * seg))))
    return Piece(v, f, skin)


def raised(outline, y, up, skin, spread=0.0022):
    """A shape struck on the face of a coin: its outline (x, z), standing `up` above y, its sides sloped."""
    n = len(outline)
    pts = np.array(outline, dtype=float)
    # Each corner moved out a little, along the middle of its two sides' outward ways.
    area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    s = 1 if area > 0 else -1
    out = []
    for i in range(n):
        a, b, c = pts[i - 1], pts[i], pts[(i + 1) % n]
        n1 = np.array([(b - a)[1], -(b - a)[0]]) * s
        n2 = np.array([(c - b)[1], -(c - b)[0]]) * s
        m = n1 / max(1e-9, np.linalg.norm(n1)) + n2 / max(1e-9, np.linalg.norm(n2))
        out.append(b + m / max(0.6, np.linalg.norm(m)) * spread)
    v = [(p[0], y, p[1]) for p in out] + [(p[0], y + up, p[1]) for p in pts]
    top = tuple(range(n, 2 * n))
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    if s > 0:
        f = [tuple(reversed(q)) for q in f]
        top = tuple(reversed(top))
    p = Piece(v, f + [top], skin)
    p.sharp = 25
    p.col[n:] *= 1.12
    return p


CROWN = [(-0.021, 0.014), (0.021, 0.014), (0.0215, 0.006), (0.028, -0.014), (0.0125, -0.003), (0.0, -0.021), (-0.0125, -0.003), (-0.028, -0.014), (-0.0215, 0.006)]
ANVIL = [(-0.029, -0.013), (0.021, -0.013), (0.021, -0.004), (0.010, 0.0), (0.008, 0.008), (0.017, 0.016), (-0.015, 0.016), (-0.007, 0.008), (-0.009, 0.0), (-0.02, -0.005)]


def struck(kind, worn=False, seg=24):
    """A coin at arm's length: milled at the edge, a rim round its sunken field, and what was struck on it standing up from that."""
    skin = WORN if worn else GOLD
    b, rim, deep = 0.0016, 0.0072, 0.0030
    prof = [(R - b, 0), (R, b), (R, H - b), (R - b * 1.2, H), (R - rim, H), (R - rim - 0.0022, H - deep)]
    body = turned(prof, seg, skin)
    body.sharp = 30
    # Milled: each little face of the edge a shade lighter or darker than the next; the field dark where the light does not get in beside the rim.
    for i in (1, 2):
        for k in range(seg):
            body.col[i * seg + k] *= 1.1 if k % 2 else 0.62
    body.col[0:seg] *= 0.6
    body.col[4 * seg:5 * seg] *= 1.08
    body.col[5 * seg:] *= 0.66
    y = H - deep
    ps = [body]
    # The field inside its dark edge.
    field = turned([(R - rim - 0.0022, y + 0.0001), (R - rim - 0.0085, y + 0.0002)], seg, skin, close_bottom=False)
    field.col[:seg] *= 0.66
    field.col[seg:] *= 0.94
    ps.append(field)
    up = deep * (0.62 if worn else 0.95)
    for shape in ({'crown': [CROWN], 'anvil': [ANVIL]}[kind]):
        ps.append(raised(shape, y + 0.0002, up, skin))
    if kind == 'crown':
        # The band of the crown, and a ball on each point.
        ps.append(raised([(-0.021, 0.0235), (0.021, 0.0235), (0.021, 0.0185), (-0.021, 0.0185)], y + 0.0002, up * 0.9, skin, 0.0015))
        for x, z in ((-0.0295, -0.0185), (0, -0.0265), (0.0295, -0.0185)):
            ps.append(raised([(x + math.cos(k / 5 * TAU) * 0.0028, z + math.sin(k / 5 * TAU) * 0.0028) for k in range(5)], y + 0.0002, up, skin, 0.0012))
    else:
        # A hammer over the anvil.
        ps.append(raised([(-0.0125, -0.0295), (0.0035, -0.0295), (0.0035, -0.0195), (-0.0125, -0.0195)], y + 0.0002, up, skin, 0.0016))
        ps.append(raised([(0.005, -0.0265), (0.0265, -0.0235), (0.0262, -0.0205), (0.005, -0.0225)], y + 0.0002, up * 0.8, skin, 0.0012))
    # A ring of beads within the rim, here and there between what is struck.
    if not worn:
        for k in range(14):
            a = (k + 0.5) / 14 * TAU
            x, z = math.cos(a) * 0.0425, math.sin(a) * 0.0425
            ps.append(raised([(x + math.cos(a + j / 4 * TAU) * 0.0018, z + math.sin(a + j / 4 * TAU) * 0.0018) for j in range(4)], y + 0.0002, up * 0.7, skin, 0.0012))
    return ps


def plain(seg=10):
    """A coin across a room: its rim, its sunken field, and the crown on it no more than a lighter patch. (There are thousands of these: nothing is in it that does not show.)"""
    rim = 0.0085
    p = turned([(R, 0), (R, H), (R - rim, H), (R - rim - 0.003, H - 0.003)], seg, GOLD)
    # (Every face of it flat: rounded off into one another they would make a bowl of it, and it would shine like one.)
    p.sharp = 4
    p.col[0:seg] *= 0.5
    for k in range(seg):
        p.col[seg + k] *= 1.06 if k % 2 else 0.8
    p.col[3 * seg:] *= 0.78
    y = H - 0.0028
    mark = Piece([(x * 1.2, y, z * 1.2) for x, z in (CROWN[0], CROWN[1], CROWN[3], CROWN[4], CROWN[5], CROWN[6], CROWN[7])], [(0, 1, 2, 3, 4, 5, 6)], GOLD)
    stores.face_dir(mark, (0, 1, 0))
    mark.col[:] *= 1.08
    return [p, mark]


def far(seg=8):
    """A coin across a hall."""
    p = turned([(R, 0), (R, H)], seg, GOLD)
    p.sharp = 4
    p.col[0:seg] *= 0.5
    # (No brighter, face for face, than one with its rim and its darker field.)
    p.col[seg:] *= 0.86
    return [p]


# ---- what lies in it besides ----------------------------------------------------------------------------------------
#
# Each is seen from across a hall, among ten thousand coins of its own colour: so they are large, no two have the
# same outline, and half of them are not of gold - silver, pearl, red cloth, cut stones.

SILVER = Skin(0xd3d8e0, metal=1.0, rough=0.2)
SILVER_D = Skin(0x8f97a3, metal=1.0, rough=0.34)
GOLD_D = Skin(0xc98a1c, metal=1.0, rough=0.36)
VELVET = Skin(0x7c1220, rough=0.95, vary=0.1, edge=0.2)
PEARL = Skin(0xf1e9da, rough=0.22, glow=0.35, edge=0.0)
RUBY, SAPPHIRE, EMERALD = 0xe0243a, 0x2f6fe0, 0x22b574


def stone(c, r, squash=0.62):
    """A stone in its setting, facing up y: a collar of gold, and the cut stone standing out of it."""
    return [cyl(r * 1.12, r * 1.3, r * 0.5, GOLD_D, seg=8).at(0, r * 0.1, 0), ball(r, Skin(c, metal=0.2, rough=0.06, glow=0.85, flat=True, edge=0), sub=1).scale(1, squash, 1).at(0, r * 0.4, 0)]


def around(make, n, r, y, turn=0.0, lean=0.0):
    """Things set about the upright, each facing out."""
    out = []
    for k in range(n):
        a = turn + k / n * TAU
        for q in make(k):
            out.append(q.rot('x', math.pi / 2 - lean).rot('y', math.pi / 2 - a).at(math.cos(a) * r, y, math.sin(a) * r))
    return out


def hollow(prof, seg, skin):
    """The inside of a vessel, by its outline from the lip down to the middle of its floor."""
    return stores.flip(stores.lathe(prof, seg, skin, math.pi / seg).outward()).soft(50)


def chalice():
    """A king's cup: a broad foot, a stem with a great knop, a deep bowl banded with stones."""
    n = 16
    prof = [(0.118, 0), (0.12, 0.012), (0.1, 0.026), (0.062, 0.042), (0.032, 0.066), (0.024, 0.1), (0.046, 0.122), (0.05, 0.14), (0.03, 0.16), (0.03, 0.178), (0.086, 0.208), (0.118, 0.262), (0.124, 0.322), (0.132, 0.382)]
    ps = [loft([(y, r, r) for r, y in prof], GOLD, seg=n, steps=1, caps='bottom').soft(48)]
    ps.append(hollow([(0.126, 0.382), (0.116, 0.322), (0.106, 0.262), (0.07, 0.216), (0, 0.206)], n, GOLD_D))
    ps.append(torus(0.129, 0.0075, GOLD, seg=n, sides=5).at(0, 0.382, 0))
    ps.append(torus(0.122, 0.006, GOLD_D, seg=n, sides=4).at(0, 0.336, 0))
    ps.append(torus(0.119, 0.006, GOLD_D, seg=n, sides=4).at(0, 0.272, 0))
    ps += around(lambda k: stone((RUBY, SAPPHIRE)[k % 2], 0.021), 6, 0.119, 0.304)
    ps += around(lambda k: stone(EMERALD, 0.012), 4, 0.047, 0.131)
    # Petals up the bowl from the stem.
    for k in range(8):
        a = (k + 0.5) / 8 * TAU
        ps.append(tube([(math.cos(a) * r, y, math.sin(a) * r) for r, y in ((0.034, 0.182), (0.09, 0.208), (0.121, 0.258))], [0.006, 0.014, 0.003], GOLD_D, sides=4, steps=2))
    return ps


def ewer():
    """A wine jug of silver, bound with gold: a round belly, a long neck, a lip to pour by, and a high handle."""
    n = 16
    rows = [(0, 0.082, 0.082), (0.014, 0.084, 0.084), (0.03, 0.05, 0.05), (0.052, 0.046, 0.046), (0.1, 0.112, 0.112), (0.17, 0.142, 0.142), (0.235, 0.124, 0.124), (0.29, 0.072, 0.072), (0.345, 0.048, 0.048), (0.4, 0.052, 0.05, 0.004, 0), (0.445, 0.082, 0.06, 0.03, 0)]
    ps = [loft(rows, SILVER, seg=n, steps=2, caps='bottom').soft(48)]
    ps.append(stores.face_dir(stores.disc(0.05, 0.415, 10, SILVER_D), (0, 1, 0)).at(0.012, 0, 0))
    for y, r in ((0.17, 0.143), (0.29, 0.073), (0.03, 0.052)):
        ps.append(torus(r, 0.0085, GOLD, seg=n, sides=5).at(0, y, 0))
    ps.append(tube([(-0.04, 0.425, 0), (-0.12, 0.47, 0), (-0.185, 0.39, 0), (-0.18, 0.27, 0), (-0.125, 0.2, 0)], [0.012, 0.013, 0.015, 0.013, 0.01], GOLD, sides=6, steps=3))
    ps.append(ball(0.02, GOLD, sub=1).soft(70).at(-0.12, 0.478, 0))
    ps += around(lambda k: stone((SAPPHIRE, RUBY)[k % 2], 0.02), 4, 0.136, 0.2, turn=TAU / 8, lean=-0.25)
    return ps


def crown():
    """The crown of some older king: a broad band set with stones, tall leaves and pearls upon it, and its cap of red cloth."""
    n = 18
    ps = [loft([(0, 0.13, 0.13), (0.012, 0.137, 0.137), (0.028, 0.13, 0.13), (0.07, 0.133, 0.133), (0.084, 0.14, 0.14), (0.094, 0.135, 0.135)], GOLD, seg=n, steps=1, caps='none').soft(40)]
    ps.append(hollow([(0.126, 0.094), (0.122, 0.0)], n, GOLD_D))
    ps.append(stores.face_dir(stores.lathe([(0.135, 0.094), (0.126, 0.094)], n, GOLD, math.pi / n), (0, 1, 0)))
    ps.append(loft([(0.05, 0.123, 0.123), (0.12, 0.118, 0.118), (0.162, 0.085, 0.085), (0.178, 0.03, 0.03)], VELVET, seg=12, steps=2, caps='top').soft(70))
    for k in range(6):
        a = k / 6 * TAU
        # A leaf: three points from one stem, bent a little outwards.
        leaf = Piece([(-0.018, 0, 0.005), (0.018, 0, 0.005), (0.018, 0, -0.005), (-0.018, 0, -0.005)] +
                     [(x, y, z) for z in (0.006, -0.006) for x, y in ((-0.016, 0.035), (-0.05, 0.062), (-0.034, 0.088), (-0.017, 0.078), (0.0, 0.135), (0.017, 0.078), (0.034, 0.088), (0.05, 0.062), (0.016, 0.035))],
                     [tuple(range(4, 13)), tuple(reversed(range(13, 22))), (0, 1, 12, 4), (2, 3, 13, 21)] + [(4 + i, 13 + i, 14 + i, 5 + i) for i in range(8)] + [(3, 0, 4, 13), (1, 2, 21, 12)], GOLD).outward()
        leaf.sharp = 30
        ps.append(leaf.rot('x', 0.16).rot('y', math.pi / 2 - a).at(math.cos(a) * 0.134, 0.09, math.sin(a) * 0.134))
        ps.append(ball(0.016, PEARL, sub=1).soft(70).at(math.cos(a) * 0.158, 0.232, math.sin(a) * 0.158))
        b = a + TAU / 12
        ps.append(cone(0.018, 0.045, GOLD, seg=5).at(math.cos(b) * 0.134, 0.114, math.sin(b) * 0.134))
        ps.append(ball(0.0125, PEARL, sub=1).soft(70).at(math.cos(b) * 0.134, 0.145, math.sin(b) * 0.134))
    ps += around(lambda k: stone((RUBY, SAPPHIRE, EMERALD)[k % 3], 0.024), 6, 0.131, 0.05)
    ps += around(lambda k: [ball(0.0115, PEARL, sub=1).soft(70)], 6, 0.137, 0.05, turn=TAU / 12)
    return ps


def platter():
    """A great silver dish with a golden rim, a sun beaten into the middle of it."""
    n = 22
    ps = [loft([(0, 0.1, 0.1), (0.012, 0.2, 0.2), (0.04, 0.24, 0.24), (0.05, 0.3, 0.3)], SILVER_D, seg=n, steps=1, caps='bottom').soft(45)]
    ps.append(stores.face_dir(stores.lathe([(0.3, 0.053), (0.24, 0.045), (0.2, 0.018), (0.13, 0.014), (0, 0.014)], n, SILVER, math.pi / n), (0, 1, 0)).soft(45))
    ps.append(torus(0.3, 0.0115, GOLD, seg=n, sides=5).at(0, 0.052, 0))
    ps.append(torus(0.2, 0.006, GOLD, seg=n, sides=4, squash=0.6).at(0, 0.02, 0))
    ps.append(stores.face_dir(stores.lathe([(0.052, 0.014), (0.042, 0.03), (0, 0.04)], 12, GOLD), (0, 1, 0)).soft(60))
    for k in range(12):
        a, r = k / 12 * TAU, 0.15 if k % 2 == 0 else 0.115
        c, s2 = math.cos(a), math.sin(a)
        ray = Piece([(c * 0.055 - s2 * 0.012, 0.015, s2 * 0.055 + c * 0.012), (c * 0.055 + s2 * 0.012, 0.015, s2 * 0.055 - c * 0.012), (c * r, 0.016, s2 * r), (c * 0.058, 0.023, s2 * 0.058)], [(0, 3, 2), (1, 2, 3)], GOLD)
        for i, q in enumerate(ray.f):
            if stores._normal(ray.v[list(q)])[1] < 0:
                ray.f[i] = tuple(reversed(q))
        ps.append(ray)
    return ps


def helm():
    """The helm of an old king, steel under gold: a high round skull, a ridge over it, brows, a guard for the nose, and plates for the cheeks."""
    steel = Skin(0x9aa4b2, metal=1.0, rough=0.3)
    n = 16
    ps = [loft([(0.12, 0.145, 0.165), (0.18, 0.147, 0.168), (0.25, 0.13, 0.15), (0.305, 0.085, 0.1), (0.33, 0.02, 0.024)], steel, seg=n, steps=2, caps='top').soft(55)]
    ps.append(stores.flip(loft([(0.12, 0.13, 0.15), (0.24, 0.11, 0.13), (0.3, 0.02, 0.02)], Skin(0x17130f, rough=0.95, edge=0), seg=10, steps=1, caps='top')))
    # The band about the brow, and the two that cross over the top.
    ps.append(loft([(0.112, 0.15, 0.17), (0.118, 0.157, 0.177), (0.152, 0.158, 0.178), (0.158, 0.15, 0.171)], GOLD, seg=n, steps=1, caps='none').soft(40))
    ps.append(tube([(0, 0.15, 0.176), (0, 0.24, 0.156), (0, 0.315, 0.092), (0, 0.345, 0), (0, 0.315, -0.092), (0, 0.24, -0.156), (0, 0.15, -0.176)], [0.016, 0.018, 0.021, 0.024, 0.021, 0.018, 0.016], GOLD, sides=5, steps=2, up=(1, 0, 0)))
    for sgn in (-1, 1):
        ps.append(tube([(sgn * 0.155, 0.155, 0), (sgn * 0.138, 0.24, 0), (sgn * 0.085, 0.31, 0), (0, 0.338, 0)], [0.013, 0.013, 0.013, 0.01], GOLD, sides=4, steps=2))
        # A brow over each eye, and under it the plate of the cheek.
        ps.append(tube([(sgn * 0.016, 0.118, 0.182), (sgn * 0.07, 0.142, 0.17), (sgn * 0.125, 0.122, 0.118)], [0.011, 0.015, 0.008], GOLD, sides=5, steps=2))
        cheek = Piece([(sgn * 0.153, 0.14, -0.03), (sgn * 0.146, 0.14, 0.085), (sgn * 0.1, 0.035, 0.142), (sgn * 0.09, -0.035, 0.125), (sgn * 0.125, -0.045, 0.06), (sgn * 0.15, 0.02, -0.03)], [(0, 1, 2, 5), (5, 2, 3, 4)], steel)
        inner = Piece([(x - sgn * 0.01, y, z - 0.006) for x, y, z in [tuple(q) for q in cheek.v]], [(0, 1, 2, 5), (5, 2, 3, 4)], SILVER_D)
        stores.face_dir(cheek, (sgn, 0, 0.5))
        stores.face_dir(inner, (-sgn, 0, -0.5))
        ps += [cheek, inner]
        ps.append(tube([(sgn * 0.149, 0.135, 0.085), (sgn * 0.102, 0.035, 0.146), (sgn * 0.092, -0.037, 0.128), (sgn * 0.127, -0.048, 0.06), (sgn * 0.153, 0.02, -0.03), (sgn * 0.156, 0.13, -0.03)], 0.0075, GOLD, sides=4, steps=1))
        ps.append(ball(0.02, GOLD, sub=1).soft(70).scale(0.6, 1, 1).at(sgn * 0.158, 0.135, 0.0))
    ps.append(box(0.026, 0.12, 0.016, GOLD, bevel=0.004).at(0, 0.072, 0.182))
    ps += each_at(stone(RUBY, 0.024), 0, 0.15, 0.178)
    # The neck, behind.
    ps.append(loft([(0.02, 0.15, 0.172, 0, -0.03), (0.118, 0.148, 0.166)], steel, seg=n, steps=1, caps='none').soft(50))
    back = ps.pop()
    keep = [q for q in back.f if max(back.v[i][2] for i in q) < 0.0]
    back.f = keep
    ps.append(back)
    lining = Piece([(x * 0.94, y, z * 0.95) for x, y, z in [tuple(q) for q in back.v]], [tuple(reversed(q)) for q in keep], SILVER_D)
    ps.append(lining)
    return ps


def each_at(ps, x, y, z):
    """A stone set in something that faces +z."""
    for q in ps:
        q.rot('x', math.pi / 2).at(x, y, z)
    return ps


def pearls():
    """A string of pearls thrown down in a loose loop, and the great stone that hangs on it."""
    ps = []
    n = 30
    for k in range(n):
        a = k / n * TAU
        r = 0.17 + 0.035 * math.sin(2 * a + 0.6) + 0.022 * math.sin(3 * a + 2.0)
        size = 0.0135 + 0.006 * (0.5 + 0.5 * math.cos(a - math.pi / 2))
        ps.append(ball(size, PEARL, sub=1).soft(80).at(math.cos(a) * r * 1.25, size * 0.9, math.sin(a) * r * 0.85))
    r = 0.17 + 0.035 * math.sin(math.pi + 0.6) + 0.022 * math.sin(1.5 * math.pi + 2.0)
    for q in stone(EMERALD, 0.036, 0.55):
        ps.append(q.scale(1, 1, 1.25).at(0, 0.004, r * 0.85 + 0.062))
    return ps


def bars():
    """Bars of gold as they come from the mould: two, and one across them."""
    ps = []
    for x, y, z, t in ((0.0, 0.0, -0.085, 0.06), (0.01, 0.0, 0.085, -0.05), (0.0, 0.094, 0.0, 1.35)):
        g = box(0.4, 0.094, 0.15, GOLD, bevel=0.008)
        k = (g.v[:, 1] + 0.047) / 0.094
        g.v[:, 0] *= 1 - 0.1 * k
        g.v[:, 2] *= 1 - 0.25 * k
        mark = box(0.12, 0.005, 0.05, GOLD_D).at(0, 0.0478, 0)
        for q in (g, mark):
            ps.append(q.rot('y', t).at(x, y + 0.047, z))
    return ps


def sword():
    """A sword of the old kings, standing by its point."""
    ps = [loft([(0, 0.002, 0.001), (0.12, 0.034, 0.0085), (0.84, 0.038, 0.009)], Skin(0xb9c2ce, metal=1.0, rough=0.16, flat=True), seg=4, steps=1, turn=0.0)]
    ps.append(box(0.014, 0.6, 0.0195, SILVER_D).at(0, 0.52, 0))
    ps.append(tube([(-0.19, 0.89, 0), (-0.1, 0.856, 0), (0, 0.85, 0), (0.1, 0.856, 0), (0.19, 0.89, 0)], [0.017, 0.02, 0.028, 0.02, 0.017], GOLD, sides=6, steps=2))
    for x in (-0.195, 0.195):
        ps.append(ball(0.03, GOLD, sub=1).soft(70).at(x, 0.893, 0))
    ps.append(cyl(0.021, 0.025, 0.2, VELVET, seg=8).at(0, 0.965, 0))
    for y in (0.895, 0.95, 1.005, 1.06):
        ps.append(cyl(0.027, 0.027, 0.011, GOLD, seg=8).at(0, y, 0))
    ps.append(ball(0.044, GOLD, sub=2).soft(70).scale(1, 1, 0.7).at(0, 1.1, 0))
    for sgn in (-1, 1):
        ps += [q.rot('x', sgn * math.pi / 2).at(0, 1.1, sgn * 0.026) for q in stone(RUBY, 0.022)]
        ps += [q.rot('x', sgn * math.pi / 2).at(0, 0.853, sgn * 0.022) for q in stone(SAPPHIRE, 0.016)]
    return ps


TREASURES = {'chalice': chalice, 'ewer': ewer, 'kingscrown': crown, 'platter': platter, 'helm': helm, 'pearls': pearls, 'bars': bars, 'oldsword': sword}

PARTS = {
    'coinA': lambda: struck('crown'),
    'coinB': lambda: struck('anvil'),
    'coinC': lambda: struck('crown', True),
    'coinMid': plain,
    'coinFar': far,
}


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    if only is None:
        dskit.clear(GROUP)
    out = {}
    for name, fn in PARTS.items():
        if only is not None and name not in only:
            continue
        out[name] = tris(part('gold.' + name, fn(), group=GROUP, ao=None, edge=0.0))
    for name, fn in TREASURES.items():
        if only is not None and name not in only:
            continue
        out[name] = tris(part('gold.' + name, fn(), group=GROUP, ao=(0.05, 0.45), edge=0.3))
    return out


def export():
    return dskit.export(os.path.join(HERE, '..', '..', 'src', 'art', 'models', 'gold.bin'), GROUP, 'gold.')


def lineup(x=20.0, z=-3.0):
    """What lies in the hoard, side by side, to be looked at."""
    dskit.clear(PRE)
    for i, name in enumerate(TREASURES):
        dskit.stand(PRE + '.' + name, 'gold.' + name, at=(x + (i % 4) * 0.75, 0, z + (i // 4) * 0.95), group=PRE)
