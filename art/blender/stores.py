# What lies in the stores, and the gold. The heaps of a stockpile (`piles` in src/art/props.ts): every kind of
# thing as it lies on one place, at four stages of fullness. And gold on the floor (src/art/hoard.ts): a place of
# coins from one coin to five hundred, the sea of gold a hoard becomes, the slope it stands on, and what lies on a
# great hoard besides its coin. Writes src/art/models/stores.bin.
#
# Everything is modelled about the middle of its place's floor, y = 0 the floor, and keeps within its place as
# the shapes built in code do. The looks of the coins say their count, as hoard.ts tells it: up to ten every coin
# is there; from twenty to a hundred a stack of ten for every ten; from two hundred a heap, with a stack at its
# foot for every hundred. In the treasury chest every coin is there whatever their number: see `pile`.
#
# These are drawn by the hundred, the gold by the thousand: what can never be seen (from above the floor, however
# the thing is turned about the upright) is taken out of each part before it is written - see `cull`.
import math
import os
import sys

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import carry  # noqa: E402

from dskit import Piece, Skin, ball, box, cone, cyl, loft, part, torus, tube  # noqa: E402

GROUP = 'stores'
PRE = 'stores.preview'
TAU = math.tau
X90 = math.pi / 2


def rr(i, k):
    """As `r` in props.ts."""
    return ((i * 7919 + k * 104729) % 1000) / 1000


def rh(i, k):
    """As `r` in hoard.ts."""
    return ((i * 7919 + k * 104729 + 17) % 1000) / 1000


# ---- shapes the kit has not ----------------------------------------------------------------------------------------


def flip(p):
    p.f = [tuple(reversed(q)) for q in p.f]
    return p


def _normal(pts):
    n = np.zeros(3)
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        n += np.cross(a, b)
    return n


def face_dir(p, d):
    """Turn an open piece (a disc, a ring lying flat, a dish) to look along `d`."""
    tot = np.zeros(3)
    for q in p.f:
        tot += _normal(p.v[list(q)])
    if np.dot(tot, d) < 0:
        flip(p)
    return p


def lathe(prof, seg, skin, turn=0.0, wob=None):
    """A profile of (radius, y) turned about the upright, without caps; a radius of nothing at an end is a point."""
    v, f, rows = [], [], []
    for r, y in prof:
        if r <= 1e-6:
            rows.append([len(v)])
            v.append((0.0, y, 0.0))
        else:
            ids = []
            for j in range(seg):
                a = turn + j / seg * TAU
                k = 1.0 if wob is None else wob(a, y)
                ids.append(len(v))
                v.append((math.cos(a) * r * k, y, math.sin(a) * r * k))
            rows.append(ids)
    for A, B in zip(rows, rows[1:]):
        for j in range(seg):
            j2 = (j + 1) % seg
            if len(A) == 1 and len(B) == 1:
                continue
            if len(A) == 1:
                f.append((A[0], B[j], B[j2]))
            elif len(B) == 1:
                f.append((A[j], B[0], A[j2]))
            else:
                f.append((A[j], B[j], B[j2], A[j2]))
    return Piece(v, f, skin)


def disc(r, y, seg, skin, turn=0.0, up=1):
    p = Piece([(math.cos(turn + j / seg * TAU) * r, y, math.sin(turn + j / seg * TAU) * r) for j in range(seg)], [tuple(range(seg))], skin)
    return face_dir(p, (0, up, 0))


def each(ps, fn):
    for p in ps:
        fn(p)
    return ps


def shear(ps, kx, kz, bow=0.0):
    """Slide every height of it sideways by so much a metre: what is stacked leans so, each thing in it still lying flat."""
    for p in ps:
        y = p.v[:, 1].copy()
        p.v[:, 0] += y * kx + y * y * bow * kx
        p.v[:, 2] += y * kz + y * y * bow * kz
    return ps


def tris_of(pieces):
    return sum(len(q) - 2 for p in pieces for q in p.f)


# ---- what is never seen is not drawn -----------------------------------------------------------------------------------

_DIRS = None


def _dirs():
    global _DIRS
    if _DIRS is None:
        out = [Vector((0, 1, 0))]
        for el, n, ph in ((70, 6, 0.0), (48, 8, 0.3), (28, 10, 0.1), (13, 10, 0.4)):
            e = math.radians(el)
            for k in range(n):
                a = k / n * TAU + ph
                out.append(Vector((math.cos(e) * math.cos(a), math.sin(e), math.cos(e) * math.sin(a))))
        _DIRS = out
    return _DIRS


def cull(pieces, all_round=False):
    """
    The same pieces without the faces no eye can reach: those turned to the floor, and those that lie against or
    within another piece. The eye is taken to be anywhere above the floor, a little over level or higher (the heaps
    are turned about the upright, never tipped); with `all_round`, anywhere at all - for what is tipped over.
    """
    V, F, n = [], [], 0
    for p in pieces:
        V.append(p.v)
        F += [tuple(i + n for i in q) for q in p.f]
        n += len(p.v)
    tree = BVHTree.FromPolygons(np.concatenate(V).tolist(), F)
    dirs = list(_dirs())
    if all_round:
        dirs += [Vector((d.x, -d.y, d.z)) for d in dirs]
    out = []
    for p in pieces:
        keep = []
        for q in p.f:
            pts = p.v[list(q)]
            nrm = _normal(pts)
            ln = np.linalg.norm(nrm)
            if ln < 1e-14:
                continue
            nrm /= ln
            nv = Vector(nrm)
            ds = [d for d in dirs if d.dot(nv) > 0.03]
            if not ds:
                continue
            c = pts.mean(0)
            m = len(pts)
            samples = [c]
            for i in range(m):
                e = (pts[i] + pts[(i + 1) % m]) / 2
                samples += [c + (pts[i] - c) * 0.6, c + (pts[i] - c) * 0.9, c + (pts[i] - c) * 0.975, c + (e - c) * 0.93]
            off = nrm * 0.0015
            seen = False
            for s in samples:
                o = Vector(s + off)
                for d in ds:
                    if tree.ray_cast(o, d, 8.0)[0] is None:
                        seen = True
                        break
                if seen:
                    break
            if seen:
                keep.append(q)
        if not keep:
            continue
        used = sorted({i for q in keep for i in q})
        at = {old: new for new, old in enumerate(used)}
        g = Piece(p.v[used], [tuple(at[i] for i in q) for q in keep], p.skin)
        g.col = p.col[used].copy()
        g.sharp = p.sharp
        out.append(g)
    return out


def P(name, pieces, ao=(0.16, 0.6), edge=0.35, ground=0.0, cut=True, all_round=False):
    pieces = [p for p in pieces if p is not None]
    seen = cull(pieces, all_round) if cut else pieces
    return part('stores.' + name, seen, group=GROUP, ao=ao, edge=edge, occluders=pieces if cut and ao else (), ground=ground)


# ---- heaps of lumps ------------------------------------------------------------------------------------------------------

RAW = (0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b, 0x57595c)


def rock_piece(i, size=1.0):
    """Rock as it was dug: a broken piece, all corners."""
    size *= (1.12, 0.78, 0.95, 0.66, 1.0)[i % 5]
    w, h, d = (0.22 + rr(i, 5) * 0.08) * size, (0.16 + rr(i, 6) * 0.06) * size * (0.62 if i % 4 == 1 else 1), (0.2 + rr(i, 7) * 0.07) * size
    p = box(w, h, d, Skin(RAW[i % 5], rough=0.95, flat=True, vary=0.1), bevel=min(w, h, d) * (0.1 + rr(i, 8) * 0.12))
    rng = np.random.default_rng(i + 31)
    p.v += (rng.random(p.v.shape) - 0.5) * (w, h, d) * 0.26
    # Out of square: broken along its own bed.
    k = (rng.random(2) - 0.5) * 0.5
    p.v[:, 0] += p.v[:, 1] * k[0]
    p.v[:, 2] += p.v[:, 1] * k[1]
    return p.tone(0.92 + rr(i, 9) * 0.16)


def pour(n, make, R, D, seed=0.0, tight=0.8, sink=0.1, tumble=1.0):
    """
    A heap of `n` lumps, each about `D` across, on a foot of radius `R`: laid in rings that draw in as it rises, the
    lowest with its middle filled; and each lump comes to rest on the floor or on those that lie there already.
    """
    touch = lambda c: 0.0 if c <= 1 else D * 0.96 / (2 * math.sin(math.pi / c))  # noqa: E731

    def most(r):
        """How many lie in a ring of radius r."""
        m = 1
        while touch(m + 1) <= r:
            m += 1
        return m

    def plan(r):
        rings = [(most(r), r, 0.0, 0)]
        if r - D * 0.8 >= 0:
            m = most(r - D * 0.8)
            rings.append((m, touch(m), 0.5, 0))
        j = 1
        while True:
            r -= D * 0.42
            if r < 0:
                break
            m = most(r)
            rings.append((m, touch(m) if m < 3 else r, j * 0.7, j))
            j += 1
        return rings

    # As small a foot as will hold them all: a little of a thing is a little heap, not a thin one.
    foot = 0.5 * D
    while foot < R and sum(c for c, _, _, _ in plan(foot)) < n:
        foot += 0.01
    rings, left = [], n
    for c, r, turn, layer in plan(foot):
        if left > 0:
            rings.append((min(c, left), r, turn, layer))
            left -= min(c, left)
    if left > 0:
        rings.append((left, 0.0, 0.0, rings[-1][3] + 1))
    placed, out, k = [], [], 0
    for c, r, turn, layer in rings:
        for i in range(c):
            a = (i + (rr(k, 2) - 0.5) * 0.22) / c * TAU + turn + seed
            d = r * (0.92 + rr(k, 1) * 0.12)
            g = make(k)
            g.rot('y', rr(k, 3) * 6).rot('x', (rr(k, 4) - 0.5) * 1.3 * tumble).rot('z', (rr(k, 9) - 0.5) * 0.9 * tumble)
            lo, hi = g.v.min(0), g.v.max(0)
            m = (lo + hi) / 2
            g.at(-m[0], -m[1], -m[2])
            rad, rv = (hi[0] - lo[0] + hi[2] - lo[2]) / 4, (hi[1] - lo[1]) / 2
            x, z = math.cos(a) * d, math.sin(a) * d
            y = rv * (1 - 2 * sink)
            for px, py, pz, pr, pv, pl in placed:
                if pl >= layer:
                    continue
                dd, s = math.hypot(x - px, z - pz), (rad + pr) * tight
                # (One that only touches another at its side lies beside it, not on it.)
                if dd < s * 0.8:
                    y = max(y, py + (rv + pv) * tight * math.sqrt(1 - (dd / s) ** 2))
            placed.append((x, y, z, rad, rv, layer))
            g.at(x, y, z)
            # What lies on the floor lies on a flat of its own.
            g.v[:, 1] = np.maximum(g.v[:, 1], 0.0)
            out.append(g)
            k += 1
    return out


def lump_heap(stage, N, make, R, D, seed, chips=3, chip=0.42, **kw):
    n = max(1, math.ceil(N * (stage + 1) / 4))
    ps = pour(n, make, R, D, seed, **kw)
    foot = max(math.hypot(p.v[:, 0].mean(), p.v[:, 2].mean()) for p in ps) + D * 0.5
    # What has broken off, and lies at its foot.
    for j in range(chips + stage):
        a = j * 2.1 + seed * 3 + stage
        d = min(0.44, foot + 0.04 + rr(j + stage, 2) * 0.05)
        g = make(40 + j + stage * 7).scale(chip + rr(j, 3) * 0.14)
        g.rot('y', j * 1.7).rot('x', j * 0.9)
        g.at(math.cos(a) * d, -g.v[:, 1].min() - 0.006, math.sin(a) * d)
        g.v[:, 1] = np.maximum(g.v[:, 1], 0.0)
        ps.append(g)
    # All of it within its own place.
    for p in ps:
        far = np.hypot(p.v[:, 0], p.v[:, 2])
        i = int(far.argmax())
        if far[i] > 0.47:
            k = (far[i] - 0.47) / far[i]
            p.at(-p.v[i, 0] * k, 0, -p.v[i, 2] * k)
    return ps


def rock_pile(s):
    return lump_heap(s, 22, lambda i: rock_piece(i, 0.85), 0.31, 0.2, 0.4, chips=2, chip=0.4, tight=0.68, tumble=0.5)


def coal_pile(s):
    return lump_heap(s, 26, lambda i: carry.coal_lump(i, 1.5), 0.33, 0.2, 1.1, chips=4, chip=0.4)


def ore_pile(s):
    return lump_heap(s, 26, lambda i: carry.ore_lump(i, 1.42), 0.33, 0.21, 2.3, chips=3)


def goldore_pile(s):
    return lump_heap(s, 24, lambda i: carry.gold_lump(i, 1.42), 0.33, 0.21, 0.9, chips=3)


def nugget_pile(s):
    return lump_heap(s, 18, lambda i: carry.nugget(i, 1.0), 0.3, 0.16, 1.7, chips=3, chip=0.5)


# ---- stone, dressed --------------------------------------------------------------------------------------------------------

DRESSED_TONES = (0x5a5958, 0x686766, 0x4f4e4d)


def stone_pile(s):
    """Blocks laid in courses that break joint. They are in the grey of rock here: the game turns them pale."""
    n = max(1, math.ceil(14 * (s + 1) / 4))
    ps = []
    for layer in range(3):
        m = 3 - layer
        for a in range(m):
            for b in range(m):
                i = len(ps)
                if i >= n:
                    return ps
                g = box(0.25, 0.19, 0.25, Skin(DRESSED_TONES[i % 3], rough=0.9, vary=0.06), bevel=0.011)
                g.tone(0.93 + rr(i, 2) * 0.14).rot('y', (rr(i, 1) - 0.5) * (0.12 + layer * 0.1))
                ps.append(g.at((a - (m - 1) / 2) * 0.265 + (rr(i, 3) - 0.5) * 0.012, 0.095 + layer * 0.19, (b - (m - 1) / 2) * 0.265 + (rr(i, 4) - 0.5) * 0.012))
    return ps


# ---- iron ------------------------------------------------------------------------------------------------------------------


def iron_bar(i, c):
    """A bar as it comes from the mould: narrower at the top, the mark of the mould along it."""
    g = box(0.6, 0.075, 0.125, Skin(c, metal=0.85, rough=0.38), bevel=0.009)

    def taper(v):
        t = (v[:, 1] + 0.0375) / 0.075
        v[:, 0] *= 1 - 0.14 * t
        v[:, 2] *= 1 - 0.28 * t
        return v

    g.warp(taper).grad(0.86, 1.06).at(0, 0.0375, 0)
    mark = box(0.4, 0.008, 0.034, Skin(0x3f4650, metal=0.85, rough=0.5, edge=0.3)).at(0, 0.075, 0)
    return [g, mark]


def iron_pile(s):
    n = 5 * (s + 1)
    ps = []
    for layer in range(5):
        for k in range(4):
            i = layer * 4 + k
            if i >= n:
                return ps
            bar = iron_bar(i, 0x7a828e if (layer + k) % 2 else 0x6a717c)
            for g in bar:
                g.rot('y', (rr(i, 1) - 0.5) * 0.05).at((rr(i, 2) - 0.5) * 0.03, layer * 0.075, (k - 1.5) * 0.15)
                if layer % 2:
                    g.rot('y', X90)
            ps += bar
    return ps


# ---- wood ------------------------------------------------------------------------------------------------------------------


def log(i, rad, L=0.74, seg=8):
    """A log lying along z, about its middle: bark, and a pale cut end with the bark standing round it."""
    bark = Skin(0x6e4f33 if i % 2 else 0x5c4129, rough=0.95, vary=0.13)
    cut = Skin(0xc9a66f, rough=0.9, vary=0.05, edge=0.2)
    turn = rr(i, 1) * TAU
    r0, r1 = rad * (1.0 + rr(i, 2) * 0.05), rad * (0.94 + rr(i, 3) * 0.05)
    ps = [loft([(-L / 2 + 0.012, r0, r0), (L / 2 - 0.012, r1, r1)], bark, seg=seg, steps=1, caps='none', turn=turn)]
    for sgn, r in ((-1, r0), (1, r1)):
        y = sgn * L / 2
        ps.append(face_dir(lathe([(r, y - sgn * 0.012), (r * 0.84, y)], seg, bark, turn), (0, sgn, 0)).tone(0.75))
        ps.append(disc(r * 0.84, y, seg, cut, turn, sgn).tone(0.9 + rr(i, 4) * 0.2))
    return each(ps, lambda g: g.scale(1, 1, 0.94).rot('x', X90))


def wood_pile(s):
    """Logs in a stack between four stakes."""
    n = (4, 9, 14, 18)[s]
    stake = Skin(0x5a4029, rough=0.9, vary=0.1)
    ps = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            st = loft([(0, 0.027, 0.027), (0.5, 0.024, 0.024), (0.56, 0.009, 0.009)], stake, seg=5, steps=1, turn=sx + sz)
            ps.append(st.rot('z', -sx * 0.03).at(sx * 0.345, 0.001, sz * 0.3))
    i = 0
    for layer in range(4):
        m = 4 if layer % 2 else 5
        order = (2, 1, 3, 0, 4) if m == 5 else (1, 2, 0, 3)
        for k in order:
            if i >= n:
                return ps
            rad = 0.062 + rr(layer * 5 + k, 8) * 0.008
            ex, ey = (k - (m - 1) / 2) * 0.127, 0.068 + layer * 0.111
            lg = log(layer * 5 + k, rad)
            each(lg, lambda g: g.rot('y', (rr(i, 5) - 0.5) * 0.05).at(ex, ey, (rr(i, 6) - 0.5) * 0.04))
            ps += lg
            if (layer * 5 + k) % 4 == 1:
                # The stub of a branch.
                ps.append(cyl(0.012, 0.017, 0.045, Skin(0x5c4129, rough=0.95), seg=5).rot('z', 0.5 - k * 0.3).at(ex + 0.01, ey + rad * 0.9, 0.2 - (i % 3) * 0.2))
            i += 1
    return ps


# ---- torches, lanterns, ladders ---------------------------------------------------------------------------------------------

iron = Skin(0x3c4048, metal=0.8, rough=0.5, vary=0.05)


def hoop(y0, y1, r0, r1, sk, seg=12, turn=0.0):
    """A band of iron round a tub: it stands proud of the staves."""
    return loft([(y0, r0 - 0.003, r0 - 0.003), (y0, r0 + 0.008, r0 + 0.008), (y1, r1 + 0.008, r1 + 0.008), (y1, r1 - 0.003, r1 - 0.003)], sk, seg=seg, steps=1, caps='none', turn=turn)


def torch_pile(s):
    """Torches stood on end in a tub, leaning out against its rim."""
    n = (2, 5, 8, 12)[s]
    stave = Skin(0x5c4129, rough=0.9, vary=0.14, flat=True)
    ps = [loft([(0, 0.26, 0.26), (0.34, 0.3, 0.3)], stave, seg=12, steps=1, caps='none')]
    inner = loft([(0.03, 0.247, 0.247), (0.34, 0.284, 0.284)], stave.but(c=0x4a3320), seg=12, steps=1, caps='none')
    ps.append(flip(inner))
    ps.append(face_dir(lathe([(0.3, 0.34), (0.284, 0.34)], 12, stave.but(c=0x6e4f33), math.pi / 12), (0, 1, 0)))
    ps.append(disc(0.25, 0.03, 12, Skin(0x2a2018, rough=0.95, edge=0), math.pi / 12))
    ps.append(hoop(0.25, 0.285, 0.29, 0.294, iron, turn=math.pi / 12))
    ps.append(hoop(0.05, 0.085, 0.266, 0.27, iron, turn=math.pi / 12))
    for i in range(n):
        a, rad = i * 2.4, 0.06 + (i % 3) * 0.065
        lean = 0.09 + (i % 3) * 0.045 + rr(i, 3) * 0.04
        shaft = cyl(0.023, 0.019, 0.6, Skin(0x5a4029, rough=0.9, vary=0.1), seg=5).at(0, 0.3, 0)
        rag = Skin(0x2a1c12 if i % 2 else 0x3a2616, rough=0.95, vary=0.2, flat=True)
        head = loft([(0.555, 0.027, 0.027), (0.585, 0.047, 0.047), (0.65, 0.045, 0.045), (0.685, 0.026, 0.026)], rag, seg=6, steps=1, turn=i * 0.7)
        cord = cyl(0.03, 0.03, 0.014, Skin(0x8a7a54, rough=0.95), seg=6).at(0, 0.556, 0)
        for g in (shaft, head, cord):
            ps.append(g.rot('z', -lean).rot('y', -a).at(math.cos(a) * rad, 0.032, math.sin(a) * rad))
    return ps


def lantern():
    """A lantern set down, dark: its foot on the origin."""
    glass = Skin(0x3a3428, rough=0.3, metal=0.2)
    ps = [box(0.2, 0.03, 0.2, iron).at(0, 0.015, 0), box(0.2, 0.03, 0.2, iron).at(0, 0.285, 0)]
    for x in (-0.09, 0.09):
        for z in (-0.09, 0.09):
            ps.append(box(0.025, 0.25, 0.025, iron).at(x, 0.15, z))
    ps.append(box(0.15, 0.24, 0.15, glass).at(0, 0.15, 0))
    ps.append(loft([(0.3, 0.13, 0.13), (0.38, 0.03, 0.03), (0.4, 0.03, 0.03)], iron, seg=4, steps=1, turn=math.pi / 4))
    # The bail it is carried by, fallen to one side.
    ps.append(tube([(-0.085, 0.31, 0), (-0.075, 0.39, 0.03), (0, 0.44, 0.05), (0.075, 0.39, 0.03), (0.085, 0.31, 0)], 0.008, iron, sides=3, steps=1))
    return ps


def lamp_pile(s):
    """Lanterns set down in rows on a board."""
    n = (1, 3, 6, 9)[s]
    ps = []
    for k in range(4):
        ps.append(box(0.196, 0.04, 0.8, Skin(0x9a7650, rough=0.9, vary=0.06), bevel=0.006).tone(0.9 + rr(k, 1) * 0.2).at((k - 1.5) * 0.2, 0.02, 0))
    for i in range(n):
        x, z = ((i % 3) - 1) * 0.25, (i // 3 - 1) * 0.25
        ps += each(lantern(), lambda g: g.rot('y', (rr(i, 2) - 0.5) * 0.5 + (i % 2) * X90).at(x, 0.04, z))
    return ps


def ladder_pile(s):
    """Ladders laid flat, one on another, each a little askew."""
    n = (1, 2, 4, 6)[s]
    ps = []
    for i in range(n):
        turn, y = (1 if i % 2 else -1) * (0.05 + rr(i, 9) * 0.13), i * 0.062
        one = []
        for x in (-0.19, 0.19):
            one.append(box(0.056, 0.062, 0.84, Skin(0x7d5c3d if i % 2 else 0x73553a, rough=0.9, vary=0.07), bevel=0.008).tone(0.92 + rr(i, 3) * 0.16).at(x, 0.031, 0))
        for k in range(4):
            one.append(cyl(0.02, 0.02, 0.36, Skin(0x5a4029, rough=0.9, vary=0.1), seg=5).rot('z', X90).at(0, 0.031, -0.3 + k * 0.2))
        ps += each(one, lambda g: g.at((rr(i, 4) - 0.5) * 0.07, y, (rr(i, 5) - 0.5) * 0.05).rot('y', turn))
    return ps


# ---- coin --------------------------------------------------------------------------------------------------------------------

GOLD = (0xffd04a, 0xf6b21a, 0xe9a418, 0xffc233)
EDGE = 0xa87410
COIN_R, COIN_H = 0.058, 0.016
COIN_STEPS = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500)


def coin_skin(i):
    return Skin(GOLD[i % 4], metal=0.95, rough=0.26, glow=0.2)


# The body of a heap: every face of it its own gold, so that it is seen to be made of many pieces.
deep = Skin(0xc9952a, metal=0.95, rough=0.3, glow=0.08, vary=0.34, flat=True)


def band(i, r=COIN_R, h=COIN_H, seg=7, turn=0.0):
    """The milled edge of a coin (or of a few that lie true on one another): bright at its upper rim, dark at its lower."""
    p = loft([(0, r, r), (h, r, r)], coin_skin(i), seg=seg, steps=1, caps='none', turn=turn)
    return p.tint(EDGE, 0.8, lambda v: (v[:, 1] < h * 0.5).astype(float))


def face(i, r, y, seg, turn=0.0, rim=True):
    """The face of a coin, at height y: with `rim`, a rim that stands up round its field and catches the light."""
    v = [(math.cos(turn + j / seg * TAU) * r, y, math.sin(turn + j / seg * TAU) * r) for j in range(seg)]
    if rim:
        v += [(x * 0.7, y - 0.003, z * 0.7) for x, _, z in v]
        f = [(j, (j + 1) % seg, seg + (j + 1) % seg, seg + j) for j in range(seg)] + [tuple(range(seg, 2 * seg))]
    else:
        f = [tuple(range(seg))]
    p = face_dir(Piece(v, f, coin_skin(i)), (0, 1, 0))
    if rim:
        p.col[:seg] *= 1.2
        p.col[seg:] *= 0.88
    return p


def coin(i, seg=8, rim=True, r=COIN_R, h=COIN_H, turn=0.0):
    """One coin, lying on the origin: a little thick, so that it is seen at all from across a hall."""
    return [band(i, r, h, seg, turn), face(i, r, h, seg, turn, rim)]


def stack(n, i, lean=0.05, r=COIN_R, h=COIN_H, seg=7, per=1, rim=True, slip=1.0):
    """
    A stack of `n` coins standing on the origin, every coin of it to be seen by its edge. Here and there one has
    slipped on the one under it; the top one has slipped further; and the whole of it leans - the coins sliding,
    each still lying flat. With `per`, so many coins to each edge that is drawn (for tall stacks seen from far);
    with `slip`, how far they slip, as a part of what they do on the floor.
    """
    ps = []
    turn, ox, oz = rh(i, 6) * TAU, 0.0, 0.0
    body = n - 1 if n >= 3 else n
    y, k, g = 0.0, 0, 0
    while k < body:
        m = min(per, body - k)
        if g and (g + i) % 3 == 0:
            ps.append(face(i + g - 1, r, y, seg, turn, False).at(ox, 0, oz))
            ox += (rh(i + g, 7) - 0.5) * 0.012 * slip
            oz += (rh(i + g, 8) - 0.5) * 0.012 * slip
            turn += 0.4 + rh(i + g, 9)
        ps.append(band(i + g, r, h * m, seg, turn).at(ox, y, oz))
        y += h * m
        k += m
        g += 1
    if n >= 3:
        ps.append(face(i + g - 1, r, y, seg, turn, False).at(ox, 0, oz))
        ps += each(coin(i + 1, seg, rim, r, h, turn + 0.7), lambda q: q.at(ox + (rh(i, 4) - 0.5) * 0.02 * slip, y, oz + (rh(i, 5) - 0.5) * 0.02 * slip))
    else:
        ps.append(face(i + g - 1, r, y, seg, turn, rim).at(ox, 0, oz))
    a, t = rh(i, 1) * TAU, lean * (0.35 + rh(i, 2) * 0.65)
    return shear(ps, math.cos(a) * t, math.sin(a) * t, 1.5)


def few(n):
    """One to ten: a stack of up to five, and whatever is over that lying by it - flat, or leant on the stack."""
    ps = []
    m = min(n, 5)
    for k in range(m):
        x, z = (0.0, 0.0) if m == 1 else ((rh(k, 1) - 0.5) * 0.022, (rh(k, 2) - 0.5) * 0.022)
        ps += each(coin(k, 8, True, turn=rh(k, 3) * TAU), lambda q: q.at(x, COIN_H * k, z))
    for k in range(5, n):
        a, d = ((k - 5) / 5) * TAU + 0.6, 0.15 + rh(k, 3) * 0.05
        c = coin(k, 8, True, turn=rh(k, 3) * TAU)
        if k in (6, 9):
            # Leant against the stack: its foot on the floor, its rim on the rim of the top coin.
            th = math.asin(min(0.9, (m * COIN_H - 0.006) / (2 * COIN_R)))
            d = COIN_R + 0.012 + COIN_R * math.cos(th)
            each(c, lambda q: q.at(0, -COIN_H / 2, 0).rot('z', -th).at(0, COIN_R * math.sin(th) + COIN_H / 2 * math.cos(th), 0))
        each(c, lambda q: q.rot('y', -a).at(math.cos(a) * d, 0, math.sin(a) * d))
        ps += c
    return ps


# Where the stacks of a place stand: the first in the middle, the rest round it, a second ring outside the first.
STACK_AT = ((0, 0), (0.135, 0.01), (-0.07, 0.118), (-0.068, -0.116), (0.066, 0.12), (0.07, -0.118), (-0.137, 0.004), (0.2, 0.13), (-0.2, -0.125), (0.005, -0.235))


def free_spot(a, d, taken, r, lo, hi, step=0.3):
    """Somewhere near (a, d) round the origin where a coin of radius r lies clear of all that is `taken` (x, z, radius)."""
    for t in range(40):
        aa = a + ((t + 1) // 2) * step * (1 if t % 2 else -1)
        for dd in (d, hi, lo, (lo + hi) / 2):
            x, z = math.cos(aa) * dd, math.sin(aa) * dd
            if all(math.hypot(x - px, z - pz) >= r + pr + 0.004 for px, pz, pr in taken):
                return x, z
    return None


def tens(n):
    """Twenty to a hundred: a stack of ten for every ten, close together, and a coin or two that has fallen off."""
    ps = []
    stacks = n // 10
    taken = []
    for s in range(stacks):
        x, z = STACK_AT[s]
        ps += each(stack(10, s * 3 + n), lambda q: q.at(x, 0, z))
        taken.append((x, z, COIN_R + 0.006))
    for k in range(1 + stacks // 3):
        a, d = k * 2.3 + stacks, 0.3 + rh(k + n, 6) * 0.05
        at = free_spot(a, d, taken, COIN_R, 0.2, 0.36)
        if at:
            ps += each(coin(k + n, 8, True, turn=k * 1.1), lambda q: q.at(at[0], 0, at[1]))
            taken.append((at[0], at[1], COIN_R))
    return ps


def mound(rad, h, n, seed, seg=10, coin_seg=7, size=1.0, proud=5, wob=0.0, more=1.3):
    """
    Coins poured out: a mound of them, `rad` across the foot and `h` high. The body of it is one piece, and on that
    lie coins - `n` of them, each flat to the slope where it lies, and one in every `proud` standing up out of it on
    its edge - so that it is seen to be a heap of coin and not a lump of gold.
    """
    prof = [(rad, 0), (rad * 0.93, h * 0.2), (rad * 0.74, h * 0.52), (rad * 0.46, h * 0.82), (rad * 0.16, h * 0.97), (0, h)]
    body = lathe(prof, seg, deep, seed, (lambda a, y: 1 + wob * math.sin(a * 3 + seed) * (1 - y / h)) if wob else None).outward()
    tree = BVHTree.FromPolygons(body.v.tolist(), body.f)
    ps = [body.tone(0.82)]
    # (More of them than are told of, by so much: the body of the heap is to be seen between them, not instead of them.)
    n = round(n * more)

    def high(d):
        t = min(1, d / rad)
        return h * (1 - t * t * (1.6 - 0.6 * t))

    def on(x, z):
        hit = tree.ray_cast(Vector((x, 5, z)), Vector((0, -1, 0)))
        return hit[0].y if hit[0] is not None else 0.0

    R = COIN_R * size
    for k in range(n):
        # Spread evenly over its area, with a little turn to each ring.
        d, a = rad * math.sqrt((k + 0.5) / n) * 0.97, k * 2.399963 + seed
        x, z = math.cos(a) * d, math.sin(a) * d
        slope = math.atan2(high(max(0, d - 0.03)) - high(d + 0.03), 0.06)
        up = proud and k % proud == proud - 2 and d < rad * 0.86
        c = coin(k + seed, coin_seg, up or k % 7 == 0, R, COIN_H, rh(k, 11) * TAU)
        # Flat to the slope, and then some of them cocked up a little further.
        tilt = slope + 0.75 + rh(k, 12) * 0.3 if up else slope + (rh(k + seed, 8) - 0.35) * 0.4
        y = on(x, z) + (R * 0.5 if up else 0.004 + R * 0.5 * abs(math.sin(tilt - slope)))
        each(c, lambda q: q.at(0, -COIN_H / 2, 0).rot('z', -tilt).rot('y', -a).at(x, y + COIN_H / 2, z))
        # None of it under the floor the heap lies on.
        low = min(q.v[:, 1].min() for q in c)
        if low < 0.001:
            each(c, lambda q: q.at(0, 0.001 - low, 0))
        ps += c
    return ps


def heap(n):
    """Two hundred to five hundred: a heap that fills more of its place with every hundred, and a stack at its foot for each."""
    hundreds = n // 100
    rad, h = 0.2 + hundreds * 0.058, 0.1 + hundreds * 0.052
    ps = mound(rad, h, 16 + hundreds * 7, n, seg=11, wob=0.035)
    taken = []
    # The stacks at its foot: counted, before they were poured on with the rest.
    for s in range(hundreds):
        a, d = 0.5 + (s / hundreds) * TAU, min(0.43, rad + 0.05)
        x, z = math.cos(a) * d, math.sin(a) * d
        ps += each(stack(6 + ((s * 3) % 5), s + n, 0.08), lambda q: q.at(x, 0, z))
        taken.append((x, z, COIN_R + 0.008))
    # And what has run down from it.
    for k in range(4 + hundreds):
        a, d = k * 1.9 + n, min(0.46, rad + 0.04 + rh(k + n, 9) * 0.05)
        at = free_spot(a, d, taken, COIN_R, min(0.46, rad + 0.03), min(0.46, rad + 0.09), 0.22)
        if at:
            ps += each(coin(k, 7, True, turn=k * 0.9), lambda q: q.at(at[0], 0, at[1]))
            taken.append((at[0], at[1], COIN_R))
    return ps


def sea():
    """A place in the middle of a hoard that has spread: a low swell that runs out past the edges of its place."""
    return mound(0.8, 0.2, 30, 3, seg=12, coin_seg=6, size=1.25, proud=6, more=1.7)


COURSE = 0.34  # how high five hundred coins lie on one place of the pile: as `HOARD.up` in src/sim/config.ts


def bank():
    """
    One course of the great pile, as it is heaped about the chest: what five hundred coins more raise a place by. The
    game lays as many of them on one another as the place is high, each turned its own way, and a crest on the last.
    Its side runs up steeply from a foot that stands a little out over the place, and is all coin: laid on the slope
    in rows, each half over the next, with one here and there that stands up out of it or has slid down to the foot.
    """
    prof = [(0.78, 0), (0.745, 0.07), (0.66, 0.2), (0.53, COURSE)]
    seg = 13
    body = lathe(prof, seg, deep, 0.3, lambda a, y: 1 + 0.035 * math.sin(a * 3 + 1) + 0.03 * math.sin(a * 5 + y * 9)).outward()
    tree = BVHTree.FromPolygons(body.v.tolist(), body.f)
    ps = [body.tone(0.8)]
    R = COIN_R * 1.22
    i = 0
    for row, (y0, n) in enumerate(((0.03, 21), (0.11, 20), (0.19, 18), (0.265, 16), (0.325, 13))):
        for k in range(n):
            a = (k + 0.5 * (row % 2) + (rh(i, 4) - 0.5) * 0.5) / n * TAU
            y = y0 + (rh(i, 5) - 0.5) * 0.035
            dx, dz = math.cos(a), math.sin(a)
            hit = tree.ray_cast(Vector((dx * 2, max(0.004, y), dz * 2)), Vector((-dx, 0, -dz)))
            i += 1
            if hit[0] is None:
                continue
            nx = Vector((hit[1].x, 0, hit[1].z)).length
            slope = math.atan2(nx, hit[1].y)
            up = i % 6 == 2
            # Flat to the slope, or cocked up a little from it; and one in six stands out of it, on its edge.
            tilt = slope - 0.75 - rh(i, 12) * 0.35 if up else slope - 0.12 - rh(i, 8) * 0.38
            c = coin(i, 6, up or i % 5 == 0, R, COIN_H, rh(i, 14) * 6)
            off = R * (0.42 if up else 0.5 * abs(math.sin(slope - tilt))) + 0.004
            p = hit[0] + hit[1] * off
            each(c, lambda q: q.at(0, -COIN_H / 2, 0).rot('z', -tilt).rot('y', -a).at(p.x, p.y, p.z))
            low = min(q.v[:, 1].min() for q in c)
            if low < 0.001:
                each(c, lambda q: q.at(0, 0.001 - low, 0))
            ps += c
    return ps


def crest():
    """The top of a place of the pile with lower places beside it: a round crown of coin that closes the last course of it."""
    return mound(0.74, 0.13, 30, 11, seg=11, coin_seg=6, size=1.2, proud=6, wob=0.05, more=1.7)


def gold_pile(s):
    """Coin in a stockpile: counted into stacks - a few at first, a ring of low ones, then a hoard of them that rises to its middle, with loose coin between."""
    count = (3, 7, 12, 17)[s]
    R = 0.052
    spots = [(0.0, 0.0)]
    spots += [(math.cos(k * 1.047 + 0.3) * 0.15, math.sin(k * 1.047 + 0.3) * 0.15) for k in range(6)]
    spots += [(math.cos(k * 0.628 + 0.1) * 0.29, math.sin(k * 0.628 + 0.1) * 0.29) for k in range(10)]
    # Outermost first, so that a small hoard is a ring of low stacks and a great one is a heap that rises to its middle.
    order = (16, 11, 8, 13, 3, 9, 5, 15, 1, 12, 7, 14, 2, 10, 4, 6, 0)[:count]
    taken = [(spots[si][0], spots[si][1], R + 0.004) for si in order]
    ps = []
    for n, si in enumerate(order):
        x, z = spots[si]
        ring = 0 if si == 0 else 1 if si < 7 else 2
        hgt = (0.34, 0.25, 0.13)[ring] * (0.8 + rr(n, 3) * 0.4)
        ps += each(stack(max(3, round(hgt / COIN_H)), n, 0.045, R, COIN_H, 6, 2, False), lambda q: q.at(x, 0, z))
        # And a coin lying loose by it.
        a, d = rr(n, 6) * 6.28, 0.108 + rr(n, 7) * 0.03
        cx, cz = max(-0.4, min(0.4, x + math.cos(a) * d)), max(-0.4, min(0.4, z + math.sin(a) * d))
        if all(math.hypot(cx - px, cz - pz) >= 0.05 + pr + 0.003 for px, pz, pr in taken):
            ps += each(coin(n + 1, 7, False, 0.05, 0.012, n * 0.8), lambda q: q.at(cx, 0, cz))
            taken.append((cx, cz, 0.05))
    return ps


# ---- what lies on a great hoard besides its coin -------------------------------------------------------------------------------

gold = Skin(0xf4bd3a, metal=0.95, rough=0.24, glow=0.22)
goldD = Skin(0xb8801a, metal=0.9, rough=0.38, glow=0.1)
steel = Skin(0xcfd6dd, metal=0.95, rough=0.2, glow=0.05)
chest_wood = Skin(0x8a5a30, rough=0.85, vary=0.1)
brass = Skin(0xc79a34, metal=0.9, rough=0.35, glow=0.08)


def jewel(c, r, glow=0.7):
    return ball(r, Skin(c, glow=glow, metal=0.4, rough=0.1, flat=True, vary=0.18, edge=0.5, ao=0.3), sub=1)


def goblet():
    """A cup of gold: foot, stem with a knop, and a bowl - with a ring of small stones under its lip."""
    prof = [(0.075, 0), (0.07, 0.012), (0.03, 0.03), (0.018, 0.06), (0.03, 0.085), (0.018, 0.11), (0.02, 0.13), (0.06, 0.16), (0.082, 0.22), (0.086, 0.27)]
    ps = [loft([(y, r, r) for r, y in prof], gold, seg=10, steps=1, caps='bottom').soft(50)]
    ps.append(flip(lathe([(0.08, 0.27), (0.075, 0.22), (0.052, 0.172), (0, 0.162)], 10, goldD, math.pi / 10).outward()).soft(50))
    ps.append(face_dir(lathe([(0.086, 0.27), (0.08, 0.27)], 10, gold, math.pi / 10), (0, 1, 0)))
    ps.append(torus(0.085, 0.008, goldD, seg=10, sides=4).at(0, 0.235, 0))
    ps.append(torus(0.031, 0.007, goldD, seg=8, sides=3).at(0, 0.085, 0))
    for k in range(4):
        ps.append(jewel(0xff4a55 if k % 2 else 0x4d8dff, 0.015).at(math.cos(k * 1.571) * 0.088, 0.235, math.sin(k * 1.571) * 0.088))
    return ps


def crown():
    """A crown: a band, eight points on it - four tall, four short - a pearl on each tall one and a stone under it."""
    ps = [loft([(0, 0.1, 0.1), (0.02, 0.104, 0.104), (0.06, 0.1, 0.1)], gold, seg=12, steps=1, caps='none').soft(50)]
    ps.append(flip(lathe([(0.092, 0), (0.092, 0.06)], 12, goldD, math.pi / 12).outward()).soft(50))
    ps.append(face_dir(lathe([(0.1, 0.06), (0.092, 0.06)], 12, gold, math.pi / 12), (0, 1, 0)))
    for k in range(8):
        a, tall = (k / 8) * TAU, k % 2 == 0
        r, h = (0.026, 0.078) if tall else (0.02, 0.042)
        pt = cone(r, h, gold, seg=4).scale(1, 1, 0.42).rot('y', X90 - a)
        ps.append(pt.at(math.cos(a) * 0.096, 0.058 + h / 2, math.sin(a) * 0.096))
        if tall:
            ps.append(ball(0.0125, gold, sub=1).soft(70).at(math.cos(a) * 0.096, 0.142, math.sin(a) * 0.096))
            ps.append(jewel(0xff4a55 if k % 4 == 0 else 0x3fd28a, 0.017).at(math.cos(a) * 0.105, 0.031, math.sin(a) * 0.105))
        else:
            ps.append(ball(0.009, Skin(0xf2ead6, rough=0.3, glow=0.15), sub=1).soft(70).at(math.cos(a) * 0.104, 0.031, math.sin(a) * 0.104))
    return ps


def gem():
    """A cut stone, white, to be given its colour: a table, a crown of facets, a girdle, and a pavilion down to its point."""
    sk = Skin(0xffffff, metal=0.4, rough=0.08, glow=0.75, flat=True, vary=0.1, edge=0)
    n = 8
    v = [(0.0, -0.01, 0.0)]
    v += [(math.cos(j / n * TAU) * 0.06, 0.04, math.sin(j / n * TAU) * 0.06) for j in range(n)]
    v += [(math.cos((j + 0.5) / n * TAU) * 0.036, 0.07, math.sin((j + 0.5) / n * TAU) * 0.036) for j in range(n)]
    f = []
    for j in range(n):
        j2 = (j + 1) % n
        f.append((0, 1 + j, 1 + j2))
        f.append((1 + j, 1 + n + j, 1 + j2))
        f.append((1 + j2, 1 + n + j, 1 + n + j2))
    f.append(tuple(range(1 + n, 1 + 2 * n)))
    return [Piece(v, f, sk).outward().tone(0.93)]


def gold_bar():
    """A bar of gold as it comes from the mould: wider at the foot, the maker's mark struck in it."""
    g = box(0.3, 0.075, 0.12, gold, bevel=0.008)

    def taper(v):
        t = (v[:, 1] + 0.0375) / 0.075
        v[:, 0] *= 1 - 0.1 * t
        v[:, 2] *= 1 - 0.25 * t
        return v

    g.warp(taper).tint(0xb8801a, 0.8, lambda v: 1 - (v[:, 1] + 0.0375) / 0.075).at(0, 0.0375, 0)
    return [g, box(0.09, 0.006, 0.04, goldD.but(edge=0.3)).at(0, 0.075, 0)]


def arch(r0, r1, x0, x1, a0, a1, seg, skin):
    """A length of a hoop or of a barrel lid, along x: from angle a0 to a1 about the x axis (0 is +z, a quarter turn is up), r1 thick to r0."""
    v, f = [], []
    for i in range(seg + 1):
        a = a0 + (a1 - a0) * i / seg
        c, s = math.cos(a), math.sin(a)
        for x in (x0, x1):
            v += [(x, s * r0, c * r0), (x, s * r1, c * r1)]
    for i in range(seg):
        a, b = i * 4, (i + 1) * 4
        f += [(a, a + 2, b + 2, b), (a + 1, b + 1, b + 3, a + 3), (a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2)]
    f += [(0, 1, 3, 2), (seg * 4, seg * 4 + 2, seg * 4 + 3, seg * 4 + 1)]
    return Piece(v, f, skin).outward()


def chest():
    """A chest, its lid thrown back, heaped over the brim."""
    ps = [box(0.62, 0.3, 0.4, chest_wood, bevel=0.012).at(0, 0.15, 0)]
    ps.append(box(0.64, 0.04, 0.42, brass, bevel=0.006).at(0, 0.02, 0))
    ps.append(box(0.64, 0.035, 0.42, brass, bevel=0.006).at(0, 0.2875, 0))
    for x in (-0.24, 0.24):
        ps.append(box(0.05, 0.3, 0.425, brass).at(x, 0.15, 0))
    ps.append(box(0.07, 0.09, 0.02, goldD, bevel=0.005).at(0, 0.2, 0.21))
    ps.append(ball(0.014, Skin(0x2a1c10, edge=0), sub=1).scale(1, 1.5, 0.5).at(0, 0.19, 0.221))
    # The lid, back on its hinges: half a barrel, hooped, its hollow to the front.
    lid = [arch(0.2, 0.18, -0.31, 0.31, 0, math.pi, 6, chest_wood)]
    lid.append(arch(0.181, 0.17, -0.3, 0.3, 0, math.pi, 6, chest_wood.but(c=0x4a2f18)))
    for x in (-0.24, 0.24):
        lid.append(arch(0.207, 0.176, x - 0.025, x + 0.025, 0, math.pi, 6, brass))
    ps += each(lid, lambda g: g.at(0, 0, 0.2).rot('x', -2.0).at(0, 0.305, -0.2))
    # What is in it: coin over the brim, and stones.
    ps.append(box(0.58, 0.02, 0.36, deep).at(0, 0.3, 0))
    ps += each(mound(0.2, 0.11, 12, 5, seg=8, coin_seg=6, proud=4), lambda g: g.scale(1.35, 1, 0.85).at(0, 0.3, 0))
    ps.append(jewel(0xff4a55, 0.03, 0.8).at(0.14, 0.375, 0.06))
    ps.append(jewel(0x4d8dff, 0.026, 0.8).at(-0.1, 0.385, -0.02))
    ps.append(jewel(0x3fd28a, 0.024, 0.8).at(0.02, 0.405, 0.08))
    return ps


# ---- the treasury chest -----------------------------------------------------------------------------------------------
#
# The one chest the hoard is begun in: two places long. It is modelled about the middle of the two, its length
# along x and its front to +z, the floor at y = 0. Its lid stands open at the back. What is in it is not a part
# of it: the game stands the coin in it, counted out - see `pile` and `chest_slots`.
#
# It is closed whichever way it is looked into: the king stands over it and looks down into it and up into its
# lid, so nothing of it is left out for being seen only from below (`all_round`).

TR_L, TR_D, TR_H = 1.72, 0.7, 0.56  # long, deep, and high to the brim
TR_Z = 0.11  # how far forward of the middle it stands, to leave the open lid its room behind
TR_WALL = 0.05
# The floor inside it, above the ground: a chest with a deep foot. Two stacks of ten on one another come to just
# under its brim, so that it is seen to be full when it is.
TR_FLOOR = 0.2
oak = Skin(0x6b4424, rough=0.88, vary=0.16)
oak_in = Skin(0x3a2616, rough=0.95, vary=0.08, edge=0.3)
tr_iron = Skin(0x34373d, metal=0.8, rough=0.5, vary=0.05)
stud = Skin(0xd0a23a, metal=0.9, rough=0.3, glow=0.1)


def treasury():
    """The chest itself: planked oak in iron bands, on four feet, a great lock at the front and a ring at each end."""
    ps = []
    hl, hd = TR_L / 2, TR_D / 2
    # The walls, of planks laid along it: three to the height, each a little its own tone.
    for k in range(3):
        y0 = 0.06 + k * (TR_H - 0.06) / 3
        ph = (TR_H - 0.06) / 3
        for z in (hd - TR_WALL / 2, -hd + TR_WALL / 2):
            ps.append(box(TR_L, ph - 0.006, TR_WALL, oak, bevel=0.007).tone(0.9 + rr(k, 41 if z > 0 else 43) * 0.2).at(0, y0 + ph / 2, z))
        for x in (hl - TR_WALL / 2, -hl + TR_WALL / 2):
            ps.append(box(TR_WALL, ph - 0.006, TR_D - TR_WALL * 2, oak, bevel=0.007).tone(0.88 + rr(k, 47 if x > 0 else 53) * 0.2).at(x, y0 + ph / 2, 0))
    # Its floor, and the dark within.
    ps.append(box(TR_L - TR_WALL * 2, 0.03, TR_D - TR_WALL * 2, oak_in).at(0, TR_FLOOR - 0.015, 0))
    for z in (hd - TR_WALL - 0.002, -hd + TR_WALL + 0.002):
        ps.append(box(TR_L - TR_WALL * 2, TR_H - TR_FLOOR - 0.01, 0.004, oak_in).at(0, (TR_H + TR_FLOOR) / 2, z))
    for x in (hl - TR_WALL - 0.002, -hl + TR_WALL + 0.002):
        ps.append(box(0.004, TR_H - TR_FLOOR - 0.01, TR_D - TR_WALL * 2, oak_in).at(x, (TR_H + TR_FLOOR) / 2, 0))
    # A foot of iron round it, and a rim at the brim.
    ps.append(box(TR_L + 0.03, 0.07, TR_D + 0.03, tr_iron, bevel=0.012).at(0, 0.075, 0))
    for z in (hd + 0.004, -hd - 0.004):
        ps.append(box(TR_L + 0.02, 0.045, 0.012, tr_iron, bevel=0.004).at(0, TR_H - 0.0225, z))
    for x in (hl + 0.004, -hl - 0.004):
        ps.append(box(0.012, 0.045, TR_D + 0.02, tr_iron, bevel=0.004).at(x, TR_H - 0.0225, 0))
    # Four feet under it.
    for x in (-hl + 0.1, hl - 0.1):
        for z in (-hd + 0.09, hd - 0.09):
            ps.append(box(0.16, 0.05, 0.14, tr_iron, bevel=0.012).at(x, 0.025, z))
    # The bands that go up its front and back, studded; and the corners shod.
    straps = (-0.62, -0.22, 0.22, 0.62)
    for x in straps:
        for z, s in ((hd + 0.008, 1), (-hd - 0.008, -1)):
            ps.append(box(0.085, TR_H - 0.1, 0.016, tr_iron, bevel=0.004).at(x, 0.06 + (TR_H - 0.1) / 2, z))
            if s > 0:
                for y in (0.19, 0.33, 0.47):
                    ps.append(ball(0.017, stud, sub=1).soft(70).scale(1, 1, 0.6).at(x, y, z + 0.008))
    for x in (-hl, hl):
        for z in (-hd, hd):
            ps.append(box(0.07, TR_H - 0.07, 0.07, tr_iron, bevel=0.012).at(x * 0.994, 0.06 + (TR_H - 0.07) / 2, z * 0.985))
    # The lock: a plate of brass, the hasp down over it, and the hole for the key.
    ps.append(box(0.2, 0.22, 0.02, brass, bevel=0.02).at(0, 0.36, hd + 0.014))
    ps.append(box(0.07, 0.1, 0.014, goldD, bevel=0.006).at(0, 0.44, hd + 0.03))
    ps.append(ball(0.02, Skin(0x1c130b, edge=0), sub=1).scale(1, 1.6, 0.4).at(0, 0.315, hd + 0.025))
    # A ring at each end, to carry it by.
    for s in (-1, 1):
        ps.append(box(0.014, 0.07, 0.16, tr_iron, bevel=0.004).at(s * (hl + 0.01), 0.37, 0))
        ps.append(torus(0.075, 0.014, tr_iron, seg=10, sides=5).rot('z', X90).rot('x', X90).rot('z', -s * 0.25).at(s * (hl + 0.04), 0.3, 0))
    # The lid, open and back on its hinges: a low barrel of the same planks, banded, its hollow to the front.
    r = hd + 0.012
    lid = []
    n = 6
    for k in range(n):
        a0, a1 = math.pi * k / n, math.pi * (k + 1) / n
        lid.append(arch(r, r - 0.045, -hl - 0.01, hl + 0.01, a0 + 0.008, a1 - 0.008, 1, oak).tone(0.88 + rr(k, 59) * 0.22))
    # (Its hollow, dark: the inner face of a lining that lies against the planks.)
    lid.append(arch(r - 0.044, r - 0.05, -hl, hl, 0, math.pi, n, oak_in))
    for x in straps:
        lid.append(arch(r + 0.012, r - 0.02, x - 0.0425, x + 0.0425, 0, math.pi, n, tr_iron))
    # (Its ends, closed.)
    for x in (-hl - 0.008, hl + 0.008):
        lid.append(arch(r - 0.004, 0.002, x - 0.022, x + 0.022, 0, math.pi, n, oak).tone(0.9))
        lid.append(arch(r + 0.012, r - 0.03, x - 0.03, x + 0.03, 0, math.pi, n, tr_iron))
    each(lid, lambda g: g.scale(1, 0.62, 1))
    # The rim of the lid, as the brim of the chest has.
    lid.append(box(TR_L + 0.02, 0.04, 0.014, tr_iron, bevel=0.004).at(0, 0.02, r))
    lid.append(box(0.06, 0.09, 0.016, goldD, bevel=0.006).at(0, -0.01, r + 0.012))
    ps += each(lid, lambda g: g.at(0, 0, r).rot('x', -1.66).at(0, TR_H + 0.012, -r))
    # Its hinges.
    for x in (-0.62, 0.62):
        ps.append(cyl(0.022, 0.022, 0.12, tr_iron, seg=7).rot('z', X90).at(x, TR_H + 0.01, -hd - 0.014))
    # The chains that hold the lid from falling back.
    for s in (-1, 1):
        ps.append(tube([(s * (hl - 0.07), TR_H - 0.02, -hd + 0.2), (s * (hl - 0.07), TR_H + 0.12, -hd + 0.11), (s * (hl - 0.07), TR_H + 0.34, -hd + 0.04)], 0.008, tr_iron, sides=4, steps=2))
    return each(ps, lambda g: g.at(0, 0, TR_Z))


# ---- the coin in the chest ---------------------------------------------------------------------------------------------
#
# What lies in the chest is counted out, as the coin on the floor is: a stack of ten for every ten, and one stack
# of what is over. Every coin of it is there, and not one besides. The stacks stand in rows on the floor of the
# chest, then on one another; `pile{n}` is a stack of n, made to stand true on another.

PILE_COLS, PILE_ROWS = 12, 4  # the stacks of one layer: so many along the chest, so many across it
PILE_DX, PILE_DZ = 0.132, 0.14  # and how far apart they stand
PILE_UP = 10 * COIN_H  # a stack of ten, high
CHEST_HOLDS = 1000


def pile(n):
    """A stack of n coins, one to ten, to stand in the chest: upright (it may have another on it), its coins slipped only a little."""
    return stack(n, n * 3 + 1, lean=0.0, slip=0.6)


def chest_slots():
    """
    Where the stacks of ten stand in the chest, in the order they are put there: (x, y, z) about the middle of the
    chest's floor, y above it. A layer spreads out from the middle; the next is begun on it before its corners are
    full, so that what is in the chest is always a little heaped - and at a thousand coins it is two layers from
    wall to wall, just under the brim, and four stacks more that stand over it in the middle.
    (The same as `chestSlots` in src/art/hoard.ts: it is the game that stands them.)
    """
    slots = []
    for level in range(3):
        for row in range(PILE_ROWS):
            for col in range(PILE_COLS):
                x, z = (col - (PILE_COLS - 1) / 2) * PILE_DX, (row - (PILE_ROWS - 1) / 2) * PILE_DZ
                far = math.sqrt((x / 0.75) * (x / 0.75) + (z / 0.25) * (z / 0.25))
                slots.append((level + far * 0.9, x, level * PILE_UP, z))
    slots.sort(key=lambda s: s[0])
    return [(x, y, z) for _, x, y, z in slots[: CHEST_HOLDS // 10]]


def chest_with(n, at=(0.0, 0.0, 0.0), tag='a'):
    """For looking at: the chest with n coins in it, as the game stands them. Gives the names of what it put up."""
    names = [dskit.stand('stores.pre.%s.treasury' % tag, 'stores.treasury', at, group=PRE).name]
    slots = chest_slots()
    n = min(n, CHEST_HOLDS)
    tens_, over = divmod(n, 10)
    for i in range(tens_ + (1 if over else 0)):
        x, y, z = slots[i]
        k = 10 if i < tens_ else over
        turn = rr(i, 3) * TAU
        jx, jz = (rr(i, 5) - 0.5) * 0.012, (rr(i, 7) - 0.5) * 0.012
        names.append(dskit.stand('stores.pre.%s.p%d' % (tag, i), 'stores.pile%d' % k, (at[0] + x + jx, at[1] + TR_FLOOR + y, at[2] + z + jz + TR_Z), turn=(0, turn, 0), group=PRE).name)
    return names


def sword():
    """A sword of the old kings, standing by its point: a blade with a ridge and a fuller, cross, grip and a pommel with a stone."""
    ps = [loft([(0, 0.002, 0.001), (0.11, 0.03, 0.0075), (0.78, 0.031, 0.0075)], steel.but(flat=True), seg=4, steps=1, turn=0.0)]
    ps.append(box(0.013, 0.56, 0.0165, Skin(0x9aa3ad, metal=0.9, rough=0.3)).at(0, 0.48, 0))
    ps.append(box(0.3, 0.04, 0.04, gold, bevel=0.01).at(0, 0.8, 0))
    ps.append(box(0.07, 0.06, 0.05, goldD, bevel=0.012).at(0, 0.795, 0))
    for x in (-0.15, 0.15):
        ps.append(ball(0.026, gold, sub=1).soft(70).at(x, 0.8, 0))
    ps.append(cyl(0.02, 0.022, 0.17, Skin(0x4a2c1c, rough=0.8, vary=0.12, flat=True), seg=7).at(0, 0.905, 0))
    for y in (0.835, 0.905, 0.975):
        ps.append(cyl(0.024, 0.024, 0.012, goldD, seg=7).at(0, y, 0))
    ps.append(ball(0.036, gold, sub=2).soft(70).at(0, 1.01, 0))
    for sgn in (-1, 1):
        ps.append(jewel(0xff4a55, 0.02, 0.8).scale(1, 1, 0.6).at(0, 1.01, sgn * 0.027))
    return ps


def dish():
    """A great dish of gold: shallow, with a rolled rim and a boss in the middle of it."""
    ps = [loft([(0, 0.05, 0.05), (0.012, 0.13, 0.13), (0.04, 0.2, 0.2), (0.05, 0.215, 0.215)], gold, seg=14, steps=1, caps='bottom').soft(50)]
    ps.append(face_dir(lathe([(0.212, 0.052), (0.195, 0.044), (0.127, 0.018), (0.05, 0.007), (0, 0.007)], 14, gold, math.pi / 14), (0, 1, 0)).soft(50))
    ps.append(torus(0.214, 0.009, goldD, seg=14, sides=4).at(0, 0.051, 0))
    ps.append(face_dir(lathe([(0.042, 0.007), (0.032, 0.021), (0, 0.028)], 8, goldD), (0, 1, 0)).soft(60))
    return ps


def glint():
    """A point of light: three thin blades crossed, bright."""
    spark = Skin(0xfff3c4, glow=1.0, metal=0.0, rough=1.0, edge=0, ao=0)
    one = lambda: lathe([(0, -0.055), (0.0075, 0), (0, 0.055)], 4, spark).outward()  # noqa: E731
    return [one(), one().rot('z', X90), one().rot('x', X90)]


# ---- all of it ------------------------------------------------------------------------------------------------------------------

def mead_pile(s):
    """Kegs of mead, each as great as the cask in the hall: one on its side on two bearers, chocked; then two stood
    on end, corner to corner; then a third laid across the two; and for more than that, a fourth stood on it."""
    import keg as kegs
    L, r = kegs.KEG
    bearer = Skin(0x5a4029, rough=0.9, vary=0.1)
    if s == 0:
        ps = [box(0.7, 0.045, 0.07, bearer, bevel=0.01).at(0, 0.0225, z) for z in (-0.17, 0.17)]
        ps += each(kegs.lying(L, r, turn=0.5), lambda g: g.at(0, 0.04, 0))
        for sx in (-1, 1):
            for z in (-0.17, 0.17):
                ps.append(kegs.chock(sx * r * 0.82, z, sx, bearer).at(0, 0.045, 0))
        return ps
    d = 0.2
    ps = each(kegs.keg(L, r), lambda g: g.rot('y', 0.7).at(-d, 0, -d))
    ps += each(kegs.keg(L, r), lambda g: g.rot('y', 2.4).at(d, 0, d))
    if s >= 2:
        # Across the two, along the line from the one to the other: it lies in the dip between their chimes.
        ps += each(kegs.lying(L, r, turn=-0.6), lambda g: g.rot('y', math.pi / 4).at(0, L - 0.012, 0))
        for k in (-1, 1):
            ps.append(box(0.06, 0.045, 0.12, bearer, bevel=0.008).rot('y', math.pi / 4).at(k * 0.13, L + 0.02, -k * 0.13))
    if s >= 3:
        ps += each(kegs.keg(0.3, 0.125, seg=10, n=8), lambda g: g.rot('y', 1.3).at(0.02, L + 2 * r - 0.02, 0.0))
    return ps


PILES = (('rock', rock_pile), ('coal', coal_pile), ('ore', ore_pile), ('iron', iron_pile), ('gold', gold_pile), ('wood', wood_pile), ('torch', torch_pile), ('lamp', lamp_pile), ('ladder', ladder_pile), ('stone', stone_pile), ('goldore', goldore_pile), ('nugget', nugget_pile), ('mead', mead_pile))
RICHES = ('goblet', 'crown', 'goldbar', 'dish', 'sword', 'chest')


def parts():
    """Every part by name: what makes its pieces, and how they are put together."""
    d = {}
    for kind, fn in PILES:
        for s in range(4):
            d['%s%d' % (kind, s)] = (lambda fn=fn, s=s: fn(s), dict(ao=(0.16, 0.6), edge=0.4 if kind in ('gold', 'iron', 'stone') else 0.35))
    for n in COIN_STEPS:
        if n <= 10:
            d['coins%d' % n] = (lambda n=n: few(n), dict(ao=(0.08, 0.5), edge=0.4))
        elif n <= 100:
            d['coins%d' % n] = (lambda n=n: tens(n), dict(ao=(0.1, 0.55), edge=0.4))
        else:
            d['coins%d' % n] = (lambda n=n: heap(n), dict(ao=(0.14, 0.5), edge=0.4))
    d['sea'] = (sea, dict(ao=(0.14, 0.35), edge=0.4))
    d['bank'] = (bank, dict(ao=(0.12, 0.4), edge=0.4, ground=None))
    d['crest'] = (crest, dict(ao=(0.14, 0.35), edge=0.4, ground=None))
    d['goblet'] = (goblet, dict(ao=(0.06, 0.4), edge=0.4, ground=None, all_round=True))
    d['crown'] = (crown, dict(ao=(0.05, 0.4), edge=0.4, ground=None))
    d['gem'] = (gem, dict(ao=None, edge=0, ground=None, cut=False))
    d['goldbar'] = (gold_bar, dict(ao=(0.05, 0.4), edge=0.45, ground=None))
    d['chest'] = (chest, dict(ao=(0.12, 0.5), edge=0.4, ground=None))
    d['treasury'] = (treasury, dict(ao=(0.2, 0.55), edge=0.4, all_round=True))
    for n in range(1, 11):
        d['pile%d' % n] = (lambda n=n: pile(n), dict(ao=(0.05, 0.4), edge=0.4, ground=None))
    d['sword'] = (sword, dict(ao=(0.05, 0.4), edge=0.45, ground=None, all_round=True))
    d['dish'] = (dish, dict(ao=(0.05, 0.35), edge=0.4, ground=None, all_round=True))
    d['glint'] = (glint, dict(ao=None, edge=0, ground=None, cut=False))
    return d


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    """Every part, or those whose names begin with one of `only`. Gives the triangles of each."""
    if only is None:
        dskit.clear(GROUP)
    out = {}
    for name, (fn, kw) in parts().items():
        if only is not None and not any(name.startswith(o) for o in only):
            continue
        out[name] = tris(P(name, fn(), **kw))
    dskit.show(GROUP, False)
    return out


def lineup():
    """Everything on a floor of its own, side by side: kinds along x, stages towards the front; the coin behind, by count."""
    dskit.clear(PRE)
    part('stores.pre.tile', [box(0.98, 0.02, 0.98, Skin(0x3b3b3e, rough=0.95), bevel=0.004).at(0, -0.0101, 0)], group=PRE, ao=None, edge=0.2)
    have = {o.name for o in dskit._collection(GROUP).objects}

    def put(name, x, z, y=0.0, tile=True, scale=None):
        if 'stores.' + name not in have:
            return
        ob = dskit.stand('stores.pre.' + name, 'stores.' + name, (x, y, z), group=PRE)
        if scale:
            ob.scale = (scale[0], scale[2], scale[1])
        if tile:
            dskit.stand('stores.pre.' + name + '.t', 'stores.pre.tile', (x, 0, z), group=PRE)

    for k, (kind, _) in enumerate(PILES):
        for s in range(4):
            put('%s%d' % (kind, s), k * 1.15, s * 1.15)
    for i, n in enumerate(COIN_STEPS):
        put('coins%d' % n, (i % 10) * 1.15, -2.0 - (i // 10) * 1.15)
    for i, name in enumerate(RICHES + ('gem', 'glint')):
        put(name, i * 1.15, -6.0)
    # A hill of gold as the game builds it: course on course, and a crest on the last.
    hill(11.5, -4.5)


def hill(x0=0.0, z0=0.0, chest=True):
    """For looking at: the chest in its pile, some twenty-six thousand coins, as the game stands it. Gives the names of what it put up."""
    names = []
    up = {}
    for x in range(-3, 5):
        for z in range(-3, 4):
            d = math.hypot(max(0, -x, x - 1), z)
            n = 2 if d == 0 else max(0, int((3.3 - d) / 0.45 + rr(x * 7 + z, 3) * 0.9))
            if n:
                up[x, z] = n

    def stand(name, i, x, y, z, turn):
        names.append(dskit.stand('stores.pre.hill.%s%d' % (name, i), 'stores.' + name, (x0 + x, y, z0 + z), turn=(0, turn, 0), group=PRE).name)

    i = 0
    for (x, z), n in up.items():
        by = [up.get((x + a, z + b), 0) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        for c in range(min(by + [n - 1]), n):
            stand('bank', i, x, c * COURSE, z, rr(i, 5) * TAU)
            i += 1
        if (x, z) not in ((0, 0), (1, 0)):
            stand('crest' if min(by) < n else 'sea', i, x + (rr(i, 7) - 0.5) * 0.2, n * COURSE - 0.05 + rr(i, 8) * 0.05, z + (rr(i, 9) - 0.5) * 0.2, rr(i, 6) * TAU)
            i += 1
    if chest:
        names += chest_with(1000, (x0 + 0.5, 2 * COURSE, z0), 'hill')
    return names


def look(prefixes, path, view=(0.3, 0.75, 1.0), size=1000, zoom=1.0):
    """A picture of what stands in the line-up under names that begin so, each on its floor."""
    names = [o.name for o in dskit._collection(PRE).objects if any(o.name.startswith('stores.pre.' + p) for p in prefixes)]
    return dskit.shot(names, path, view=view, size=size, zoom=zoom)


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'stores.bin'), group=GROUP, strip='stores.')


def table(names, path, cols=4, view=(0.25, 0.7, 1.0), size=1000, zoom=1.0, tile=True, pitch=1.15):
    """A picture of the named parts alone, set out in rows on floors of their own (it takes the line-up down)."""
    dskit.clear(PRE)
    part('stores.pre.tile', [box(0.98, 0.02, 0.98, Skin(0x3b3b3e, rough=0.95), bevel=0.004).at(0, -0.0101, 0)], group=PRE, ao=None, edge=0.2)
    shown = []
    for i, name in enumerate(names):
        x, z = (i % cols) * pitch, (i // cols) * pitch
        shown.append(dskit.stand('stores.pre.' + name, 'stores.' + name, (x, 0, z), group=PRE).name)
        if tile:
            shown.append(dskit.stand('stores.pre.' + name + '.t', 'stores.pre.tile', (x, 0, z), group=PRE).name)
    return dskit.shot(shown, path, view=view, size=size, zoom=zoom)
