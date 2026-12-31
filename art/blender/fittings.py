# What stands in a cell (src/art/props.ts): the ladder, torches and lanterns lit and out, the camp fire, pillars
# and great pillars of dressed stone and of rock as it was dug, the two flights of stairs, the battlement of
# either, and the workbench.
# Writes src/art/models/fittings.bin.
#
# Every one is modelled about the middle of the floor of its cell, in the measures of the code it replaces:
# a pillar fills its cell so that one level stands on the next, the treads of a flight are where dwarfs walk,
# what hangs on a wall hangs on the wall at -z.
import math
import os
import random
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402

from dskit import Piece, Skin, ball, box, cone, cyl, hexc, loft, part, rock, torus, tube  # noqa: E402

GROUP = 'fittings'
PREVIEW = 'fittings.preview'
TAU = math.tau
X90 = math.pi / 2
R2 = math.sqrt(2)

# The colours of props.ts (`C`) and stone.ts.
DRESSED, FINE_STONE = 0x5f5e5d, 0xbdb7ab
RAW = [0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b, 0x57595c]
C_FLAME, C_CORE, C_GLASS, C_EMBER, C_RUNE = 0xff7a1a, 0xffd66e, 0xffc45e, 0xff5a14, 0x4ff0e0

wood = Skin(0x7d5c3d, rough=0.85)
wood_d = Skin(0x5a4029, rough=0.85)
oak = Skin(0x8a6642, rough=0.9)
oak_d = Skin(0x5c4129, rough=0.9)
iron = Skin(0x3c4048, metal=0.8, rough=0.5)
iron_l = Skin(0x555a64, metal=0.8, rough=0.45)
steel = Skin(0x6f7682, metal=0.85, rough=0.4)
stone = Skin(DRESSED, rough=0.85, vary=0.05)
stone_f = Skin(DRESSED, rough=0.85, vary=0.05, flat=True)
bench_stone = Skin(DRESSED, rough=0.85, vary=0.1)


def raw_skin(i):
    return Skin(RAW[i % len(RAW)], rough=0.85, vary=0.09, flat=True)


def tri(x):
    return np.abs(((x / TAU) % 1.0) * 2 - 1)


def ang(v):
    return np.arctan2(v[:, 2], v[:, 0])


def height(v):
    y = v[:, 1]
    return (y - y.min()) / max(1e-9, y.max() - y.min())


def each(ps, fn):
    for p in ps:
        fn(p)
    return ps


def grain(p, axis=0, k=40, amount=0.45):
    return p.tint(0x3a2a18, amount, lambda v: tri(v[:, axis] * k + v[:, (axis + 1) % 3] * 3) * 0.8)


def chisel(p, k=70):
    return p.tint(0x3f4043, 0.28, lambda v: tri((v[:, 0] * 0.5 + v[:, 1]) * k))


def sq(rows, skin, caps='both', cx=0.0, cz=0.0):
    """A square thing stood up: rows of (y, half its width), its faces to the four sides."""
    return loft([(y, hw * R2, hw * R2, cx, cz) for y, hw in rows], skin, seg=4, steps=1, caps=caps)


def lathe(rows, skin, seg=8, caps='both'):
    """Turned, a corner to the front: rows of (y, radius)."""
    return loft([(r[0], r[1], r[1], 0, 0, r[2] if len(r) > 2 else 2) for r in rows], skin, seg=seg, steps=1, caps=caps, turn=0.0)


def prism(outline, depth, sk):
    """A flat piece cut to an outline of (x, y), from z = 0 to `depth`."""
    n = len(outline)
    v = [(x, y, 0.0) for x, y in outline] + [(x, y, depth) for x, y in outline]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        f.append((i, j, j + n, i + n))
    return Piece(v, f, sk).outward()


def nail(x, y, z, r=0.012, sk=iron_l):
    """The head of a nail, looking to +z."""
    return cone(r, r * 0.8, sk, seg=4).rot('x', X90).at(x, y, z)


# ---- a stone, cut ----------------------------------------------------------------------------------------------------


class Convex:
    """A solid with flat faces, that planes are cut from: what `Convex` in kit.ts is."""

    def __init__(self, faces):
        self.faces = [np.array(f, dtype=float) for f in faces]

    @staticmethod
    def box(w, h, d):
        a, b, c = w / 2, h / 2, d / 2
        v = lambda x, y, z: (x * a, y * b, z * c)  # noqa: E731
        return Convex([
            [v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), v(1, -1, 1)],
            [v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), v(-1, -1, -1)],
            [v(-1, 1, -1), v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1)],
            [v(-1, -1, 1), v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1)],
            [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)],
            [v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1)],
        ])

    @staticmethod
    def between(x0, x1, y0, y1, z0, z1):
        return Convex.box(x1 - x0, y1 - y0, z1 - z0).move((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)

    def move(self, x, y, z):
        for f in self.faces:
            f += (x, y, z)
        return self

    def reach(self, n):
        return max(float((f @ n).max()) for f in self.faces)

    def cut(self, nx, ny, nz, d):
        """Cut away what lies beyond a plane: keeps the part where n . p <= d."""
        n = np.array((nx, ny, nz), dtype=float)
        n /= np.linalg.norm(n) or 1
        out, any_out = [], False
        for f in self.faces:
            sd = f @ n - d
            sd[np.abs(sd) < 1e-7] = 0
            if (sd <= 0).all():
                out.append(f)
                continue
            any_out = True
            if (sd >= 0).all():
                continue
            poly, m = [], len(f)
            for i in range(m):
                a, b, sa, sb = f[i], f[(i + 1) % m], sd[i], sd[(i + 1) % m]
                if sa <= 0:
                    poly.append(a)
                if sa * sb < 0:
                    poly.append(a + (b - a) * (sa / (sa - sb)))
            if len(poly) >= 3:
                out.append(np.array(poly))
        if not any_out:
            return self
        pts = []
        for f in out:
            for p in f:
                if abs(p @ n - d) < 1e-6 and not any(np.abs(p - q).max() < 1e-6 for q in pts):
                    pts.append(p)
        if len(pts) >= 3:
            c = np.mean(pts, axis=0)
            u = np.cross(n, (1.0, 0, 0) if abs(n[0]) < 0.9 else (0, 1.0, 0))
            u /= np.linalg.norm(u)
            w = np.cross(n, u)
            pts.sort(key=lambda p: math.atan2((p - c) @ w, (p - c) @ u))
            out.append(np.array(pts))
        self.faces = out
        return self

    def knock(self, nx, ny, nz, deep):
        """Take an edge or a corner off: a cut made that way, so much in from where the stone ends that way."""
        n = np.array((nx, ny, nz), dtype=float)
        n /= np.linalg.norm(n) or 1
        return self.cut(n[0], n[1], n[2], self.reach(n) - deep)

    def piece(self, skin, drop=None):
        """As a piece; `drop` takes a face's normal and middle and says whether it is never seen."""
        mid = np.mean([p for f in self.faces for p in f], axis=0)
        v, f, seen = [], [], {}
        for face in self.faces:
            nrm = np.zeros(3)
            for k in range(1, len(face) - 1):
                nrm += np.cross(face[k] - face[0], face[k + 1] - face[0])
            ln = np.linalg.norm(nrm)
            if ln < 1e-12:
                continue
            nrm /= ln
            fm = face.mean(0)
            if nrm @ (fm - mid) < 0:
                face, nrm = face[::-1], -nrm
            if drop and drop(nrm, fm):
                continue
            q = []
            for p in face:
                key = tuple(np.round(p, 5))
                if key not in seen:
                    seen[key] = len(v)
                    v.append(p)
                if seen[key] not in q:
                    q.append(seen[key])
            if len(q) >= 3:
                f.append(tuple(q))
        return Piece(v, f, skin)


# ---- climbing --------------------------------------------------------------------------------------------------------

LADDER_Z = -0.42


def ladder_pieces():
    """Against the wall at -z: two rails the height of the cell, so that one ladder stands on the next, and three
    rungs through them where the hands and feet go."""
    ps = []
    for sx in (-1, 1):
        rail = loft([(y, 0.036, 0.031, sx * 0.23, LADDER_Z, 4) for y in (0, 0.34, 0.67, 1.0)], wood, seg=8, steps=1)
        ps.append(rail.tint(0x4e3620, 0.5, lambda v: tri(v[:, 1] * 19 + v[:, 0] * 40 + v[:, 2] * 60) * 0.8))
    for i, y in enumerate((0.17, 0.5, 0.83)):
        # A rung goes through both rails and stands out beyond them; its middle is worn pale.
        rung = loft([(-0.285, 0.021, 0.021), (-0.2, 0.026, 0.026), (0.2, 0.026, 0.026), (0.285, 0.021, 0.021)], wood_d, seg=5, steps=1).rot('z', X90)
        rung.tint(0x9a7650, 0.55, lambda v: 1 - np.abs(v[:, 0]) / 0.2 * 0.7 - (np.abs(v[:, 0]) > 0.25))
        ps.append(rung.rot('x', i * 1.3).at(0, y, LADDER_Z))
    return ps


# ---- light -----------------------------------------------------------------------------------------------------------

core_skin = Skin(C_CORE, glow=3.2, edge=0, ao=0)
flame_skin = Skin(C_FLAME, glow=2.3, edge=0, ao=0)


def flame(x, y, z, s=1.0, lean=0.0, seg=6, licks=2, turn=0.0, fine=True):
    """A flame standing on (x, y, z): a hot heart, and a tongue drawn up from it to a point."""
    lx = lambda t: lean * t * t  # noqa: E731
    lo = loft([(0.0, 0.03, 0.03), (0.035, 0.074, 0.074, lx(0.15), 0), (0.1, 0.086, 0.082, lx(0.4), 0)], core_skin, seg=seg, steps=1, caps='bottom')
    lo.tint(C_FLAME, 0.55, height)
    up = [(0.1, 0.086, 0.082, lx(0.4), 0), (0.165, 0.062, 0.058, lx(0.62), 0), (0.22, 0.032, 0.03, lx(0.82), 0), (0.275, 0.002, 0.002, lx(1.0), 0)]
    if not fine:
        up = [up[0], (0.18, 0.055, 0.052, lx(0.66), 0), up[3]]
    hi = loft(up, flame_skin, seg=seg, steps=1, caps='none')
    hi.tint(C_CORE, 0.3, lambda v: 1 - height(v)).tint(0xff3c0c, 0.6, lambda v: height(v) ** 1.5)
    ps = [lo.soft(80), hi.soft(80)]
    for k in range(licks):
        a = 0.9 + k * 2.6
        dx, dz = math.cos(a) * 0.062, math.sin(a) * 0.062
        lick = loft([(0.0, 0.02, 0.02), (0.05, 0.034, 0.034, dx * 0.3, dz * 0.3), (0.13 + k * 0.03, 0.002, 0.002, dx * 0.9, dz * 0.9)], flame_skin, seg=4, steps=1, caps='none')
        ps.append(lick.tint(0xff3c0c, 0.5, height).soft(80).at(dx, 0.02, dz))
    # As tall as the flame it stands for: 0.26 to its point.
    return each(ps, lambda p: p.rot('y', turn).scale(s, s * 0.945, s).at(x, y, z))


def torch_head(lit, seg=7, s=1.0):
    """The head of a torch about its own middle, standing up: rags bound round the stick and soaked in pitch."""
    c = 0x2a1c12 if lit else 0x16110d
    body = loft([(-0.055, 0.034, 0.034), (-0.032, 0.054, 0.054), (0.004, 0.06, 0.06), (0.034, 0.052, 0.052)], Skin(c, rough=0.95), seg=seg, steps=1, caps='bottom')
    body.tint(0x6b5238 if lit else 0x3a322a, 0.5, lambda v: tri(v[:, 1] * 150 + ang(v) * 2))
    top = Skin(C_EMBER, glow=1.5, edge=0, ao=0) if lit else Skin(0x45413c, rough=0.95)
    tip = loft([(0.034, 0.052, 0.052), (0.052, 0.03, 0.03)], top, seg=seg, steps=1, caps='top')
    if lit:
        tip.tint(0x3a1608, 0.7, lambda v: 1 - height(v))
    else:
        tip.tint(0x16110d, 0.8, lambda v: 1 - height(v))
    return each([body, tip], lambda p: p.scale(s))


TORCH_LEAN = 0.42


def torch_wall_pieces(lit):
    """A torch in a bracket on the wall at -z: a plate nailed to the rock, an arm out from it to a socket, and the
    torch leaning out of the socket into the room."""
    ps = [prism([(0, -0.115), (0.07, -0.075), (0.07, 0.075), (0, 0.115), (-0.07, 0.075), (-0.07, -0.075)], 0.03, iron).at(0, 0.5, -0.5)]
    for y in (0.43, 0.57):
        ps.append(nail(0, y, -0.468))
    lean = lambda p, t: p.rot('x', TORCH_LEAN).at(0, 0.62 + t * math.cos(TORCH_LEAN), -0.27 + t * math.sin(TORCH_LEAN))  # noqa: E731
    # The arm, and a stay under it.
    ps.append(box(0.044, 0.044, 0.17, iron).at(0, 0.5, -0.4))
    ps.append(tube([(0, 0.405, -0.47), (0, 0.415, -0.4), (0, 0.455, -0.345)], 0.014, iron, sides=4, steps=1))
    ps.append(lean(loft([(-0.04, 0.043, 0.043), (0.028, 0.052, 0.052), (0.04, 0.046, 0.046)], iron_l, seg=6, steps=1, caps='none'), -0.13))
    stick = loft([(-0.23, 0.028, 0.028), (0.0, 0.032, 0.032), (0.2, 0.035, 0.035)], wood_d, seg=6, steps=1, caps='bottom')
    ps.append(lean(stick.tint(0x35241a, 0.5, lambda v: tri(v[:, 1] * 40 + ang(v))), 0))
    ps += each(torch_head(lit), lambda p: lean(p, 0.245))
    if lit:
        ps += flame(0, 0.85, -0.17, 1.0, lean=0.02)
    return ps


def torch_floor_pieces(lit):
    """A torch on a stand of iron: a broad foot, a stem with a knop, and a cup that the head sits in."""
    ps = [lathe([(0, 0.2), (0.03, 0.195), (0.05, 0.15), (0.07, 0.055), (0.11, 0.03), (0.78, 0.028), (0.8, 0.046), (0.87, 0.082), (0.9, 0.088), (0.9, 0.07), (0.878, 0.058)], iron, seg=8).grad(0.9, 1.08)]
    ps.append(lathe([(0.4, 0.03), (0.42, 0.05), (0.44, 0.03)], iron_l, seg=6, caps='none'))
    ps += each(torch_head(lit, s=0.9), lambda p: p.at(0, 0.905, 0))
    if lit:
        ps += flame(0, 0.92, 0, 1.1, lean=-0.02)
    return ps


def lantern_body(y, lit, x=0.0, z=0.0, glow=2.6):
    """A lantern from the foot of its floor (y - 0.015) up: a frame of iron, four panes, a roof, and a ring to hang
    it by, whose top is at y + 0.413."""
    fl = sq([(y - 0.015, 0.088), (y - 0.006, 0.1), (y + 0.015, 0.1)], iron)
    posts = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            posts.append(sq([(y + 0.015, 0.0135), (y + 0.258, 0.0135)], iron, caps='none', cx=sx * 0.084, cz=sz * 0.084))
    if lit:
        glass = sq([(y + 0.015, 0.075), (y + 0.11, 0.075), (y + 0.255, 0.075)], Skin(C_GLASS, glow=glow, edge=0, ao=0), caps='none')
        # Brightest where the flame is; warmer above it and below.
        glass.tint(0xe8771c, 0.55, lambda v: np.abs(v[:, 1] - (y + 0.11)) / 0.12)
    else:
        glass = sq([(y + 0.015, 0.075), (y + 0.135, 0.075), (y + 0.255, 0.075)], Skin(0x3a3428, rough=0.3, metal=0.2), caps='none')
        glass.tint(0x6a6250, 0.5, lambda v: 1 - np.abs(v[:, 1] - (y + 0.135)) / 0.12)
    bar = sq([(y + 0.127, 0.089), (y + 0.143, 0.089)], iron)
    roof = sq([(y + 0.255, 0.098), (y + 0.272, 0.112), (y + 0.286, 0.1), (y + 0.326, 0.05), (y + 0.352, 0.02), (y + 0.368, 0.02)], iron)
    ring = torus(0.023, 0.007, iron_l, seg=6, sides=3).rot('x', X90).at(0, y + 0.384, 0)
    return each([fl] + posts + [glass, bar, roof, ring], lambda p: p.at(x, 0, z))


def wall_plate(y, h=0.22, w=0.12):
    """A plate of iron nailed to the wall at -z, about (0, y)."""
    a, b = w / 2, h / 2
    ps = [prism([(0, -b - 0.02), (a, -b + 0.03), (a, b - 0.03), (0, b + 0.02), (-a, b - 0.03), (-a, -b + 0.03)], 0.03, iron).at(0, y, -0.5)]
    for dy in (-b + 0.035, b - 0.035):
        ps.append(nail(0, y + dy, -0.468))
    return ps


def lantern_hang_pieces(lit):
    """On a chain from the roof."""
    ps = lantern_body(0.3, lit)
    top, n = 0.3 + 0.4, 5
    step = (0.985 - top) / n
    for i in range(n):
        ps.append(box(0.034, step + 0.022, 0.011, iron_l if i % 2 else iron).rot('y', (i % 2) * X90).at(0, top + (i + 0.5) * step, 0))
    ps.append(lathe([(0.975, 0.03), (0.988, 0.045), (1.0, 0.045)], iron, seg=6))
    return ps


def lantern_wall_pieces(lit):
    """On an arm from the wall at -z, with a scroll of iron under the arm to carry it."""
    ps = wall_plate(0.78)
    ps.append(box(0.035, 0.035, 0.37, iron).at(0, 0.84, -0.295))
    ps.append(tube([(0, 0.69, -0.47), (0, 0.705, -0.36), (0, 0.77, -0.27), (0, 0.822, -0.25)], [0.013, 0.013, 0.012, 0.011], iron, sides=4, steps=2))
    # The end of the arm turned up, and a link down to the lantern's ring.
    ps.append(box(0.03, 0.05, 0.03, iron).at(0, 0.868, -0.118))
    ps.append(box(0.011, 0.075, 0.03, iron_l).at(0, 0.8, -0.14))
    ps += lantern_body(0.36, lit, z=-0.14)
    return ps


def lantern_post_pieces(lit):
    """On a post of iron."""
    ps = [lathe([(0, 0.18), (0.03, 0.175), (0.05, 0.135), (0.07, 0.05), (0.11, 0.03), (0.53, 0.028), (0.565, 0.06)], iron, seg=8).grad(0.9, 1.08)]
    ps.append(lathe([(0.3, 0.029), (0.32, 0.046), (0.34, 0.029)], iron_l, seg=6, caps='none'))
    ps += lantern_body(0.58, lit)
    return ps


def fire_pieces():
    """A ring of field stones, their inner sides black; logs stood together over a bed of embers; and the fire."""
    ps = []
    q = random.Random(31).random
    for i in range(9):
        a = i / 9 * TAU
        w, h, d = 0.25 + (i % 3) * 0.035, 0.17 + (i % 2) * 0.035, 0.17 + ((i * 2) % 3) * 0.02
        c = Convex.box(w, h, d)
        for k in range(4):
            b = math.pi / 4 + k * math.pi / 2 + (q() - 0.5) * 0.7
            c.knock(math.cos(b), 0.9 + q() * 0.9, math.sin(b), 0.03 + q() * 0.035)
        st = c.piece(Skin(0x77736b if i % 2 else 0x8a857b, rough=0.9, vary=0.14, flat=True), drop=lambda n, m: n[1] < -0.99)
        st.rot('y', -a + X90 + (i % 3 - 1) * 0.25).at(math.cos(a) * 0.4, 0.05 + h / 2 - 0.06, math.sin(a) * 0.4)
        ps.append(st.tint(0x191715, 0.85, lambda v: np.clip((0.42 - np.hypot(v[:, 0], v[:, 2])) / 0.1, 0, 1)))
    bed = loft([(0.0, 0.33, 0.33), (0.035, 0.3, 0.3), (0.07, 0.17, 0.17), (0.085, 0.01, 0.01)], Skin(0xff6a18, glow=1.6, edge=0, ao=0), seg=9, steps=1, caps='none')
    rng = np.random.default_rng(5)
    dark = rng.random(len(bed.v))
    ps.append(bed.tint(0x4a1206, 0.75, lambda v: dark * (0.4 + 0.6 * np.hypot(v[:, 0], v[:, 2]) / 0.33)))
    for i in range(4):
        a = i / 4 * TAU + 0.4
        log = loft([(0, 0.06, 0.06), (0.26, 0.056, 0.056), (0.52, 0.048, 0.048)], Skin(0x4a3220 if i % 2 else 0x38261a, rough=0.95), seg=5, steps=1)
        # Burnt black where it stands in the fire, and glowing at its end.
        log.tint(0x0b0908, 0.85, lambda v: v[:, 1] / 0.52).tint(C_EMBER, 0.6, lambda v: (v[:, 1] > 0.4) * 1.0)
        ps.append(log.rot('z', 0.8 + (i % 2) * 0.12).rot('y', -a).at(math.cos(a) * 0.34, 0.06, math.sin(a) * 0.34))
    ps += flame(0, 0.1, 0, 2.4, lean=0.03, licks=2)
    ps += flame(0.12, 0.08, 0.08, 1.5, lean=0.04, seg=4, licks=0, turn=0.6, fine=False)
    ps += flame(-0.11, 0.08, -0.06, 1.7, lean=0.04, seg=4, licks=0, turn=3.4, fine=False)
    ps += flame(0.02, 0.08, -0.14, 1.3, lean=0.04, seg=4, licks=0, turn=1.9, fine=False)
    return ps


# ---- masonry, dressed -------------------------------------------------------------------------------------------------

SHAFT = 0.3  # the shaft of a pillar, to its corners
JOINT = 0.012  # how far a drum is drawn in where it meets the next


def pillar_pieces(foot, head):
    """One level of a pillar of dressed stone, eight-sided: where one level stands on another the drums meet in a
    groove; the lowest stands on a plinth and a moulded base, the highest carries a capital and an abacus, with a
    band of the old writing under it."""
    rows = []
    if foot:
        rows += [(0.115, 0.4), (0.13, 0.44), (0.158, 0.45), (0.185, 0.43), (0.205, 0.36), (0.228, 0.345), (0.245, SHAFT)]
    else:
        rows += [(0.0, SHAFT - JOINT), (JOINT, SHAFT)]
    if head:
        rows += [(0.648, SHAFT), (0.652, 0.32), (0.664, 0.32), (0.664, SHAFT - 0.004), (0.703, SHAFT - 0.004), (0.703, 0.32), (0.715, 0.32), (0.722, 0.305),
                 (0.745, 0.31), (0.79, 0.345, 2.5), (0.84, 0.415, 4), (0.862, 0.45, 9), (0.885, 0.45, 9)]
    else:
        if not foot:
            rows += [(0.468, SHAFT), (0.474, 0.32), (0.526, 0.32), (0.532, SHAFT)]
        rows += [(1.0 - JOINT, SHAFT), (1.0, SHAFT - JOINT)]
    caps = 'both' if not foot and not head else 'bottom' if not foot else 'top' if not head else 'none'
    ps = [lathe(rows, stone, seg=8, caps=caps)]
    if foot:
        ps.append(chisel(box(0.94, 0.12, 0.94, stone, bevel=0.014)).at(0, 0.06, 0))
    if head:
        ps.append(chisel(box(0.96, 0.12, 0.96, stone, bevel=0.014)).at(0, 0.94, 0))
        ps += rune_band(0.666, 0.701, 0.304, C_RUNE, 0.7, 8, 0.0, TAU, 0.0, 0.0)
    return ps


def rune_band(y0, y1, r, colour, glow, n, a0, a1, cx, cz, marks=2):
    """A band of the old script let into a pillar: it glows, and what is written shows dark across it."""
    lit = Skin(colour, glow=glow, edge=0, ao=0.3)
    cut = Skin(0x243a3a, rough=0.9, edge=0, ao=0)
    pt = lambda a, rr, y: (cx + rr * math.cos(a), y, cz + rr * math.sin(a))  # noqa: E731
    v, f, mv, mf = [], [], [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        v += [pt(a, r, y0), pt(a, r, y1)]
    for i in range(n):
        f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        # The letters: upright strokes and slanted ones, no two faces alike.
        pa, pb = np.array(pt(a0 + (a1 - a0) * i / n, r, 0)), np.array(pt(a0 + (a1 - a0) * (i + 1) / n, r, 0))
        out = (pa + pb) / 2 - (cx, 0, cz)
        out = out / np.linalg.norm(out) * 0.004
        h = y1 - y0
        for k in range(marks):
            t = (k + 0.5 + ((i * 7 + k * 3) % 5 - 2) * 0.06) / marks
            slant = ((i + k) % 3 - 1) * 0.07
            w = 0.045 / marks + 0.012
            q = len(mv)
            for tt, yy in ((t - w / 2 - slant, y0 + h * 0.08), (t + w / 2 - slant, y0 + h * 0.08), (t + w / 2 + slant, y1 - h * 0.08), (t - w / 2 + slant, y1 - h * 0.08)):
                p = pa + (pb - pa) * tt + out
                mv.append((p[0], yy, p[2]))
            mf.append((q, q + 3, q + 2, q + 1))
    return [Piece(v, f, lit), Piece(mv, mf, cut)]


BIG_R = 0.735  # the shaft of a great pillar, in the hollow of a flute
BIG_RIDGE = 0.03  # and how far the ridges between the flutes stand out of it


def flutes(n=3):
    """Round a quarter: where the points of the shaft are, and how far out, for `n` flutes with a ridge between."""
    one = [(0.0, BIG_RIDGE), (0.1, BIG_RIDGE), (0.26, 0.006), (0.5, 0.0), (0.74, 0.006), (0.9, BIG_RIDGE)]
    out = []
    for k in range(n):
        out += [((k + u) / n, d) for u, d in one]
    return out + [(1.0, BIG_RIDGE)]


def arc(rows, skin, offs=None, n=10, cap=''):
    """A quarter of a round thing about the pillar's middle - this cell's +x, +z corner: rows of (y, radius)."""
    if offs is None:
        offs = [(i / n, 0.0) for i in range(n + 1)]
    m, v, f = len(offs), [], []
    for y, r in rows:
        for t, dr in offs:
            a = math.pi + t * X90
            v.append((0.5 + (r + dr) * math.cos(a), y, 0.5 + (r + dr) * math.sin(a)))
    for i in range(len(rows) - 1):
        for j in range(m - 1):
            a = i * m + j
            f.append((a, a + m, a + m + 1, a + 1))
    if 'b' in cap:
        v.append((0.5, rows[0][0], 0.5))
        f.append(tuple([len(v) - 1] + list(range(m))))
    if 't' in cap:
        v.append((0.5, rows[-1][0], 0.5))
        f.append(tuple([len(v) - 1] + list(reversed(range((len(rows) - 1) * m, len(rows) * m)))))
    return Piece(v, f, skin)


def corner_slab(y0, y1, skin, s=0.49, bev=0.016, under=False):
    """A quarter of a square slab two cells by two: its two outer sides, their edges taken off."""
    c = Convex.between(-s, 0.5, y0, y1, -s, 0.5)
    for nx, nz in ((-1, 0), (0, -1)):
        c.knock(nx, 1, nz, bev * 0.7071)
        if under:
            c.knock(nx, -1, nz, bev * 0.7071)
    c.knock(-1, 0, -1, bev * 0.7071)
    return c.piece(skin)


def pillar_big_pieces(foot, head):
    """A quarter of one level of a great pillar of dressed stone, two cells by two: a fluted shaft whose drums meet
    in a groove; a plinth and a base under the lowest; a capital, an abacus and a band of the old script over the
    highest. The pillar's middle is this cell's +x, +z corner."""
    ps = []
    fl = flutes()
    y0, y1 = (0.36 if foot else 0.0), (0.47 if head else 1.0)
    rows = [(y0, BIG_R)] if foot else [(0.0, BIG_R - JOINT), (JOINT, BIG_R)]
    rows += [(y1, BIG_R)] if head else [(1.0 - JOINT, BIG_R), (1.0, BIG_R - JOINT)]
    ps.append(arc(rows, stone_f, offs=fl, cap=('' if foot else 'b') + ('' if head else 't')))
    if foot:
        ps.append(chisel(corner_slab(0.0, 0.16, stone)))
        ps.append(arc([(0.155, 0.9), (0.175, 0.935), (0.215, 0.945), (0.25, 0.915), (0.275, 0.84), (0.315, 0.82), (0.335, 0.8), (0.36, 0.772), (0.36, 0.73)], stone_f, n=10))
    if head:
        ps.append(arc([(0.47, 0.73), (0.47, 0.772), (0.476, 0.79), (0.49, 0.79), (0.49, 0.748), (0.54, 0.748), (0.54, 0.79), (0.554, 0.79), (0.562, 0.772),
                       (0.61, 0.782), (0.69, 0.825), (0.76, 0.91), (0.795, 0.945), (0.825, 0.945)], stone_f, n=10))
        ps.append(chisel(corner_slab(0.82, 1.0, stone, under=True)))
        ps += rune_band(0.493, 0.537, 0.752, 0x5fb8b0, 0.22, 8, math.pi, math.pi * 1.5, 0.5, 0.5, marks=3)
    elif not foot:
        ps.append(arc([(0.455, 0.73), (0.455, 0.768), (0.468, 0.79), (0.532, 0.79), (0.545, 0.768), (0.545, 0.73)], stone_f, n=10))
    return ps


def stairs_pieces():
    """A flight of dressed stone that climbs towards +x: four treads, each a slab of two or three stones cut true
    and laid close, its nose taken off, lying on a block that stands back a little under it; the joints of one tread
    over the middles of the stones of the next."""
    ps = []
    T, BACK = 0.07, 0.022
    sk = stone.but(vary=0.06)
    for i in range(4):
        h, x0 = (i + 1) * 0.25, -0.5 + i * 0.25
        cuts = [-0.5, 0.0, 0.5] if i % 2 else [-0.5, -0.17, 0.17, 0.5]
        for s in range(len(cuts) - 1):
            c = Convex.between(x0, x0 + 0.25 + (BACK if i < 3 else 0), h - T, h, cuts[s], cuts[s + 1])
            c.knock(-1, 1, 0, 0.012)
            c.knock(-1, -1, 0, 0.006)
            if s > 0:
                c.knock(-1, 0, -1, 0.0045)
                c.knock(0, 1, -1, 0.0045)
            if s + 2 < len(cuts):
                c.knock(-1, 0, 1, 0.0045)
                c.knock(0, 1, 1, 0.0045)
            p = c.piece(sk, drop=lambda n, m: n[1] < -0.99)
            ps.append(chisel(p.tone(0.96 + ((i * 3 + s * 5) % 4) * 0.03), 55 + (i + s) * 9))
        # What the tread lies on: a block that stands back under its nose, and under that the body of the flight,
        # seen from the side and behind the last.
        c = Convex.between(x0 + BACK, x0 + 0.25, h - 0.25, h - T, -0.5, 0.5)
        ps.append(c.piece(sk, drop=lambda n, m, i=i: abs(n[1]) > 0.99 or (i < 3 and n[0] > 0.99)).tone(0.93))
        if i:
            c = Convex.between(x0, x0 + 0.25, 0, h - 0.25, -0.5, 0.5)
            ps.append(c.piece(sk, drop=lambda n, m, i=i: abs(n[1]) > 0.99 or n[0] < -0.99 or (i < 3 and n[0] > 0.99)).tone(0.93))
    return ps


# ---- of rock, as it was dug --------------------------------------------------------------------------------------------


def pillar_raw_pieces(foot, head):
    """One level of a pillar of rock: rough drums one on another, a broad stone under the lowest and over the highest."""
    ps = []
    r = random.Random(73 + (1 if foot else 0) + (2 if head else 0))
    R = r.random
    y0, y1 = (0.2 if foot else 0.0), (0.8 if head else 1.0)
    n = 3 if y1 - y0 > 0.7 else 2
    ys = [y0] + [y0 + (y1 - y0) * k / n + (R() - 0.5) * 0.05 for k in range(1, n)] + [y1]
    for k in range(n):
        h = ys[k + 1] - ys[k]
        # A drum that another level stands on, or that stands on one, is of one size: they meet.
        meets = (k == 0 and not foot) or (k == n - 1 and not head)
        rad = 0.312 if meets else 0.3 + R() * 0.026
        c = Convex.box(0.8, h, 0.8)
        sides, turn = 7 + (k & 1), R() * 6
        for s in range(sides):
            a = s / sides * TAU + turn
            c.cut(math.cos(a), 0, math.sin(a), rad * (0.94 + R() * 0.09))
        # Its edges knocked off above and below, so that every joint shows as a groove.
        for s in range(sides):
            a = (s + 0.5) / sides * TAU + turn
            for up in (1, -1):
                c.knock(math.cos(a), up * (0.8 + R() * 0.6), math.sin(a), 0.012 + R() * 0.022)
        # And the marks of the pick: a flake off it here and there.
        for s in range(3):
            a = R() * TAU
            c.knock(math.cos(a), (R() - 0.5) * 1.2, math.sin(a), 0.01 + R() * 0.012)
        if meets:
            c.move(0, ys[k] + h / 2, 0)
        else:
            c.move((R() - 0.5) * 0.014, ys[k] + h / 2, (R() - 0.5) * 0.014)
        ps.append(c.piece(raw_skin(k + (2 if foot else 0) + (1 if head else 0))))

    def slab(y, up, seed):
        q = random.Random(seed).random
        c = Convex.box(0.93, 0.2, 0.93)
        for s in range(4):
            a = math.pi / 4 + s * math.pi / 2 + (q() - 0.5) * 0.5
            c.knock(math.cos(a), 0, math.sin(a), 0.07 + q() * 0.07)
        for s in range(7):
            a = q() * TAU
            c.knock(math.cos(a), up * (0.7 + q() * 0.5), math.sin(a), 0.03 + q() * 0.035)
        c.move(0, y, 0)
        return c.piece(raw_skin(seed), drop=lambda n, m: up > 0 and n[1] < -0.99)

    if foot:
        ps.append(slab(0.1, 1, 5))
    if head:
        ps.append(slab(0.9, -1, 8))
    return ps


def pillar_big_raw_pieces(foot, head):
    """A quarter of one level of a great pillar of rock: three courses of rough stones round its middle, the joints of
    one course over the middles of the stones beneath. The pillar's middle is this cell's +x, +z corner."""
    ps = []
    r = random.Random(211 + (1 if foot else 0) + (2 if head else 0))
    R = r.random
    A0, A1, E = math.pi, math.pi * 1.5, math.pi / 8

    def stone_of(a0, a1, ya, yb, rad, tone, up, first=False, last=False):
        h = yb - ya
        c = Convex.box(2.4, h, 2.4)
        c.cut(math.sin(a0), 0, -math.cos(a0), 0)
        c.cut(-math.sin(a1), 0, math.cos(a1), 0)
        flats = max(1, round((a1 - a0) / E))
        for f in range(flats):
            a = a0 + (f + 0.5) / flats * (a1 - a0)
            c.cut(math.cos(a), 0, math.sin(a), rad * math.cos((a1 - a0) / flats / 2))
        # The edges of the face knocked off, above and below. A stone that goes on in the next quarter is cut
        # the same in both: nothing is left to chance at the edge of the quarter.
        for f in range(flats):
            a = a0 + (f + 0.5) / flats * (a1 - a0)
            edge = (first and f == 0) or (last and f == flats - 1)
            for sgn in (1, -1):
                if up * sgn >= 0:
                    c.knock(math.cos(a), sgn * (1.15 if edge else 0.9 + R() * 0.5), math.sin(a), 0.026 if edge else 0.014 + R() * 0.024)
        if not first:
            c.knock(math.cos(a0 - 0.75), 0, math.sin(a0 - 0.75), 0.012 + R() * 0.02)
        if not last:
            c.knock(math.cos(a1 + 0.75), 0, math.sin(a1 + 0.75), 0.012 + R() * 0.02)
        # The marks of the pick, on stones that lie wholly in this quarter.
        if not first and not last:
            for s in range(3):
                a = a0 + (0.3 + R() * 0.4) * (a1 - a0)
                c.knock(math.cos(a), (R() - 0.5) * 1.0, math.sin(a), 0.006 + R() * 0.012)
        c.move(0.5, ya + h / 2, 0.5)
        return c.piece(Skin(tone, rough=0.85, vary=0.09, flat=True))

    def course(ya, yb, bond, rad, k, up=0):
        ends = RAW[(k + 2) % len(RAW)]
        if bond:
            ps.append(stone_of(A0, A0 + E, ya, yb, rad, ends, up, first=True))
            ps.append(stone_of(A0 + E, A1 - E, ya, yb, rad * (0.975 + R() * 0.035), RAW[(k + 4) % len(RAW)], up))
            ps.append(stone_of(A1 - E, A1, ya, yb, rad, ends, up, last=True))
        else:
            ps.append(stone_of(A0, A0 + 2 * E, ya, yb, rad * (0.975 + R() * 0.035), RAW[k % len(RAW)], up))
            ps.append(stone_of(A0 + 2 * E, A1, ya, yb, rad * (0.975 + R() * 0.035), RAW[(k + 3) % len(RAW)], up))

    if foot:
        course(0, 0.32, 1, 0.9, 1, 1)
    else:
        course(0, 0.34, 1, 0.75, 1)
    course(0.32 if foot else 0.34, 0.7 if head else 0.67, 0, 0.75, 2)
    if head:
        course(0.7, 1, 1, 0.92, 3, -1)
    else:
        course(0.67, 1, 1, 0.75, 0)
    return ps


def stairs_raw_pieces():
    """A flight of rock that climbs towards +x: each step two or three rough stones, their joints not in line."""
    ps = []
    R = random.Random(97).random
    for i in range(4):
        h = (i + 1) * 0.25
        cuts = [-0.5, -0.1 + R() * 0.12, 0.5] if i % 2 else [-0.5, -0.25 + R() * 0.08, 0.14 + R() * 0.12, 0.5]
        for s in range(len(cuts) - 1):
            ln = cuts[s + 1] - cuts[s]
            c = Convex.box(0.25, h, ln)
            # No tread lies quite level, nor quite as high as the next stone's.
            c.cut((R() - 0.5) * 0.12, 1, (R() - 0.5) * 0.12, h / 2 - R() * 0.012)
            # The nose of the tread is worn and chipped, more at one end than the other; and where two stones
            # meet, the edge of each is off, on the tread and down the riser.
            c.knock(-1, 0.6 + R() * 0.8, (R() - 0.5) * 0.7, 0.02 + R() * 0.025)
            c.knock(-0.9, 0.8, 0.8 if R() < 0.5 else -0.8, 0.03 + R() * 0.03)
            if s > 0:
                c.knock(-0.2, 1, -1.1, 0.012 + R() * 0.012)
                c.knock(-1, 0, -1, 0.012 + R() * 0.012)
            if s + 2 < len(cuts):
                c.knock(-0.2, 1, 1.1, 0.012 + R() * 0.012)
                c.knock(-1, 0, 1, 0.012 + R() * 0.012)
            # The face of the riser, as the pick left it.
            c.knock(-1, (R() - 0.5) * 0.5, (R() - 0.5) * 0.9, 0.006 + R() * 0.008)
            c.move(-0.375 + i * 0.25, h / 2, (cuts[s] + cuts[s + 1]) / 2)
            ps.append(c.piece(raw_skin(i * 3 + s), drop=lambda n, m: n[1] < -0.99))
    return ps


# ---- the battlement ------------------------------------------------------------------------------------------------------
#
# What is set on the top of a wall: a sill as high as a dwarf's chest, the whole of its cell, and on the middle
# of it one tooth as high as the dwarf. Side by side they make a wall with gaps in it - a tooth, a gap, a tooth -
# whichever way the row runs, and at a corner too: the tooth is square, and stands clear of all four edges.

SILL = 0.46  # the top of the sill: a dwarf sees over it
TOOTH = 0.31  # half the width of the tooth


def crenel_pieces():
    """Of dressed stone: two courses that break joint under a coping, the tooth of two stones and a cap cut to four slopes."""
    ps = []
    sk = stone.but(vary=0.06)
    E = 0.5
    # The courses of the sill: the lower in two stones along x, the upper in three; the joints run through to the back.
    for c, (y0, y1, cuts) in enumerate(((0.0, 0.2, (-E, 0.06, E)), (0.2, 0.39, (-E, -0.19, 0.2, E)))):
        for s in range(len(cuts) - 1):
            for k, (z0, z1) in enumerate(((-E, 0.0), (0.0, E)) if c == 0 else ((-E, -0.12), (-0.12, E))):
                st = Convex.between(cuts[s], cuts[s + 1], y0, y1, z0, z1)
                # Each stone's edges are taken off where it shows: at the faces of the wall, and along the bed.
                for nx, nz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    st.knock(nx, 1, nz, 0.007)
                    st.knock(nx, -1, nz, 0.005)
                for nx, nz in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
                    st.knock(nx, 0, nz, 0.006)
                p = st.piece(sk, drop=lambda n, m, c=c: n[1] < -0.99 and c == 0)
                ps.append(chisel(p.tone(0.94 + ((c * 5 + s * 3 + k * 2) % 4) * 0.035), 48 + (c * 3 + s + k) * 9))
    # The coping: one slab over all of it, its upper edges cut away so that the rain runs off.
    cope = Convex.between(-E, E, 0.39, SILL, -E, E)
    for nx, nz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        cope.knock(nx, 1.4, nz, 0.022)
        cope.knock(nx, -1, nz, 0.006)
    ps.append(chisel(cope.piece(sk.but(vary=0.04)).tone(1.05), 40))
    # The tooth: two stones, and a cap that stands out a finger's breadth over them.
    T = TOOTH
    for c, (y0, y1) in enumerate(((SILL, 0.68), (0.68, 0.875))):
        st = Convex.between(-T, T, y0, y1, -T, T)
        for nx, nz in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            st.knock(nx, 0, nz, 0.012)
        for nx, nz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            st.knock(nx, 1, nz, 0.007)
            st.knock(nx, -1, nz, 0.007)
        ps.append(chisel(st.piece(sk, drop=lambda n, m: n[1] < -0.99).tone(0.97 + c * 0.05), 52 + c * 17))
    cap = Convex.between(-T - 0.03, T + 0.03, 0.875, 1.0, -T - 0.03, T + 0.03)
    for nx, nz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        cap.knock(nx, 0.62, nz, 0.085)
        cap.knock(nx, -1, nz, 0.01)
    ps.append(chisel(cap.piece(sk.but(vary=0.04)).tone(1.06), 44))
    return ps


def crenel_raw_pieces():
    """Of rock as it was dug: rough blocks laid dry for the sill, and one great stone stood on end for the tooth."""
    ps = []
    r = random.Random(211)
    R = r.random
    E = 0.5

    def rough(c, n=5, deep=0.02, top=True):
        for _ in range(n):
            a = R() * TAU
            c.knock(math.cos(a), (R() - (0.2 if top else 0.5)) * 1.6, math.sin(a), deep * (0.5 + R()))
        return c

    # Two courses of the sill: four blocks below, and three above that lie over their joints.
    lower = ((-E, -0.02, -E, 0.04), (-0.02, E, -E, -0.06), (-E, 0.08, 0.04, E), (0.08, E, -0.06, E))
    for i, (x0, x1, z0, z1) in enumerate(lower):
        c = Convex.between(x0, x1, 0.0, 0.22 + (i % 2) * 0.02, z0, z1)
        for nx, nz in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            c.knock(nx, 0, nz, 0.012 + R() * 0.02)
        for nx, nz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c.knock(nx, 1, nz, 0.012 + R() * 0.016)
        ps.append(rough(c, 4).piece(raw_skin(i), drop=lambda n, m: n[1] < -0.99))
    upper = ((-E, E, -E, -0.14), (-E, -0.1, -0.14, E), (-0.1, E, -0.14, E))
    for i, (x0, x1, z0, z1) in enumerate(upper):
        c = Convex.between(x0, x1, 0.2, SILL - (i % 2) * 0.015, z0, z1)
        for nx, nz in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            c.knock(nx, 0, nz, 0.014 + R() * 0.02)
        for nx, nz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c.knock(nx, 1, nz, 0.016 + R() * 0.02)
            c.knock(nx, -1, nz, 0.01 + R() * 0.012)
        ps.append(rough(c, 4).piece(raw_skin(i + 2)))
    # The tooth: a stone as it came out of the rock, taller than it is broad, its corners knocked off and its head left rough.
    T = TOOTH + 0.01
    c = Convex.between(-T, T, SILL - 0.03, 0.99, -T, T)
    for s in range(4):
        a = math.pi / 4 + s * math.pi / 2 + (R() - 0.5) * 0.4
        c.knock(math.cos(a), 0, math.sin(a), 0.04 + R() * 0.04)
    for s in range(6):
        a = R() * TAU
        c.knock(math.cos(a), 0.7 + R() * 0.8, math.sin(a), 0.035 + R() * 0.05)
    for s in range(4):
        a = R() * TAU
        c.knock(math.cos(a), (R() - 0.5) * 0.8, math.sin(a), 0.012 + R() * 0.02)
    ps.append(c.piece(raw_skin(1), drop=lambda n, m: n[1] < -0.99))
    # Chips wedged under it, where it rocked.
    for i in range(3):
        a = 0.6 + i * 2.1
        w = Convex.box(0.13, 0.06, 0.1)
        rough(w, 3, 0.02)
        w.move(math.cos(a) * (T + 0.03), SILL + 0.02, math.sin(a) * (T + 0.03))
        ps.append(w.piece(raw_skin(i + 3), drop=lambda n, m: n[1] < -0.99))
    return ps


# ---- the workbench -------------------------------------------------------------------------------------------------------

BENCH_TOP = 0.79


def bench_pieces():
    """Two cells wide, one deep, two high. An oak top on stone trestles, a rack behind with a shelf; and what is made
    at it lying about: a ladder half pegged together, torches in a tub and their heads in a row, lanterns hung up
    finished and the frame of one in the vice, an anvil, a hammer, bars of iron."""
    ps = []
    # Trestles of stone, the top of three planks, and a rail to rest a foot on.
    for x in (-0.72, 0.72):
        ps.append(chisel(box(0.3, 0.66, 0.74, bench_stone, bevel=0.025)).at(x, 0.33, 0.04))
    for i in range(3):
        plank = box(1.94, 0.13, 0.29, oak, bevel=0.014).tone(0.94 + ((i * 2) % 3) * 0.05)
        ps.append(grain(plank, 0, 23 + i * 6).at(0, 0.725, 0.02 + (i - 1) * 0.295))
    ps.append(grain(box(1.2, 0.08, 0.09, oak_d, bevel=0.012), 0, 30).at(0, 0.22, 0.2))
    # The rack behind: two posts, a beam, a shelf on two brackets.
    for x in (-0.9, 0.9):
        ps.append(grain(box(0.1, 1.9, 0.1, oak_d, bevel=0.012), 1, 30).at(x, 0.95, -0.4))
    ps.append(grain(box(1.92, 0.1, 0.12, oak_d, bevel=0.012), 0, 30).at(0, 1.86, -0.4))
    ps.append(grain(box(1.72, 0.05, 0.26, oak, bevel=0.008), 0, 30).at(0, 1.36, -0.34))
    for x in (-0.8, 0.8):
        ps.append(box(0.05, 0.3, 0.05, oak_d).rot('x', 0.7).at(x, 1.24, -0.3))
    for x in (-0.9, 0.9):
        ps.append(cyl(0.014, 0.014, 0.125, Skin(0xc9a66f, rough=0.9), seg=5).rot('x', X90).at(x, 1.86, -0.4))
    # Hung from the beam: two lanterns, finished and burning low; and a pair of tongs.
    for x in (-0.5, 0.12):
        ps += each(lantern_body(0.0, True, glow=1.1), lambda p: p.scale(0.8).at(x, 1.475, -0.38))
        ps.append(box(0.011, 0.04, 0.03, iron_l).at(x, 1.81, -0.38))
    for s in (-1, 1):
        ps.append(box(0.02, 0.4, 0.02, iron).rot('z', s * 0.06).at(0.58 - s * 0.02, 1.6, -0.4))
    ps.append(nail(0.58, 1.66, -0.39, 0.016))
    # On the shelf: torch heads in a row, and a coil of wick.
    for i in range(4):
        hd = loft([(-0.05, 0.03, 0.03), (-0.02, 0.048, 0.048), (0.025, 0.05, 0.05), (0.05, 0.03, 0.03)], Skin(0x2a1c12, rough=0.95), seg=6, steps=1)
        hd.tint(0x6b5238, 0.5, lambda v: tri(v[:, 1] * 150 + ang(v) * 2))
        ps.append(hd.rot('y', i * 0.9).at(0.3 + i * 0.13, 1.435, -0.33))
    ps.append(torus(0.07, 0.022, Skin(0xc8b890, rough=0.95), seg=8, sides=4).at(-0.74, 1.4, -0.33).tint(0x8a7a54, 0.6, lambda v: tri(ang(v) * 16)))
    # On the bench: an anvil on its foot.
    ax = -0.62
    ps.append(box(0.3, 0.1, 0.16, iron, bevel=0.012).at(ax, BENCH_TOP + 0.05, 0.02))
    ps.append(loft([(BENCH_TOP + 0.09, 0.105, 0.065, ax, 0.02, 6), (BENCH_TOP + 0.13, 0.07, 0.045, ax, 0.02, 6), (BENCH_TOP + 0.175, 0.12, 0.06, ax, 0.02, 6)], iron, seg=8, steps=2, caps='none'))
    ps.append(box(0.4, 0.07, 0.15, steel, bevel=0.012).at(ax + 0.02, BENCH_TOP + 0.205, 0.02))
    ps.append(cone(0.062, 0.2, steel, seg=7).rot('z', X90).scale(1, 0.9, 1.05).at(ax - 0.27, BENCH_TOP + 0.208, 0.02))
    ps.append(box(0.03, 0.006, 0.03, Skin(0x15171a, edge=0)).at(ax + 0.16, BENCH_TOP + 0.24, 0.02))
    # A hammer.
    ps.append(grain(cyl(0.018, 0.021, 0.32, oak, seg=6), 1, 60).rot('x', X90).rot('y', 0.5 + X90).at(-0.33, BENCH_TOP + 0.04, 0.26))
    ps.append(box(0.075, 0.075, 0.14, iron, bevel=0.012).rot('y', 0.5).at(-0.2, BENCH_TOP + 0.04, 0.19))
    # A vice at the front edge, with the frame of a lantern in it.
    vx, vz = 0.1, 0.3
    ps.append(box(0.2, 0.13, 0.085, iron, bevel=0.012).at(vx, BENCH_TOP + 0.065, vz - 0.065))
    ps.append(box(0.2, 0.13, 0.065, iron_l, bevel=0.012).at(vx, BENCH_TOP + 0.065, vz + 0.07))
    ps.append(cyl(0.02, 0.02, 0.3, steel, seg=6).rot('x', X90).at(vx, BENCH_TOP + 0.06, vz + 0.1))
    ps.append(cyl(0.008, 0.008, 0.15, steel, seg=4).at(vx, BENCH_TOP + 0.06, vz + 0.235))
    fy = BENCH_TOP + 0.13
    for sx in (-1, 1):
        for sz in (-1, 1):
            ps.append(sq([(fy, 0.011), (fy + 0.25, 0.011)], iron_l, caps='top', cx=vx + sx * 0.064, cz=vz + sz * 0.064 * 0.4))
    for y in (fy + 0.03, fy + 0.25):
        ps.append(box(0.15, 0.016, 0.072, iron_l).at(vx, y, vz))
    # Bars of iron, stacked.
    for i in range(3):
        bar = loft([(0, 0.13, 0.045, 0, 0, 8), (0.058, 0.115, 0.034, 0, 0, 8)], steel, seg=8, steps=1)
        ps.append(bar.rot('y', (i - 1) * 0.12).at(0.14 + (i % 2) * 0.04, BENCH_TOP + 0.002 + i * 0.06, -0.14))
    # A ladder half made, lying along the front: two rails, three rungs in, and two more waiting.
    for z in (0.26, 0.48):
        rail = loft([(x, 0.03, 0.027, 0, 0, 4) for x in (-0.45, 0, 0.45)], wood, seg=8, steps=1).rot('z', X90)
        ps.append(rail.tint(0x4e3620, 0.5, lambda v: tri(v[:, 0] * 19 + v[:, 2] * 60) * 0.8).at(0.48, BENCH_TOP + 0.031, z - 0.005))
    for i in range(3):
        ps.append(cyl(0.022, 0.022, 0.28, wood_d, seg=5).rot('x', X90).at(0.36 + i * 0.26, BENCH_TOP + 0.034, 0.365))
    for i in range(2):
        ps.append(cyl(0.022, 0.022, 0.28, wood_d, seg=5).rot('x', X90).rot('y', 0.9 + i * 0.5).at(-0.45 - i * 0.2, BENCH_TOP + 0.022, 0.34 - i * 0.03))
    # Torches standing in a tub at the end.
    tx, tz, ty = 0.82, -0.14, BENCH_TOP
    tub = loft([(ty, 0.125, 0.125, tx, tz), (ty + 0.26, 0.152, 0.152, tx, tz)], oak_d, seg=10, steps=1, caps='bottom')
    ps.append(tub.tint(0x2a1c10, 0.8, lambda v: np.clip(1 - np.abs(((np.arctan2(v[:, 2] - tz, v[:, 0] - tx) / TAU * 5) % 1) - 0.5) * 2, 0, 1) ** 2))
    ps.append(cyl(0.14, 0.14, 0.006, Skin(0x1c130c, edge=0, ao=0), seg=10).at(tx, ty + 0.2, tz))
    inner = loft([(ty + 0.2, 0.139, 0.139, tx, tz), (ty + 0.262, 0.146, 0.146, tx, tz)], Skin(0x3a2a1a, edge=0), seg=10, steps=1, caps='none')
    inner.f = [tuple(reversed(q)) for q in inner.f]
    ps.append(inner)
    for y, rr in ((0.06, 0.134), (0.2, 0.149)):
        ps.append(loft([(ty + y - 0.014, rr, rr, tx, tz), (ty + y + 0.014, rr + 0.003, rr + 0.003, tx, tz)], iron, seg=10, steps=1, caps='none'))
    for i in range(4):
        a = i * 1.7
        st = cyl(0.02, 0.022, 0.5, wood_d, seg=5).at(0, 0.25, 0)
        hd = loft([(0.47, 0.026, 0.026), (0.5, 0.042, 0.042), (0.545, 0.044, 0.044), (0.575, 0.026, 0.026)], Skin(0x2a1c12, rough=0.95), seg=6, steps=1)
        hd.tint(0x6b5238, 0.5, lambda v: tri(v[:, 1] * 150 + ang(v) * 2))
        for g in (st, hd):
            g.rot('z', -math.cos(a) * 0.16).rot('x', math.sin(a) * 0.16)
            ps.append(g.at(tx + math.cos(a) * 0.05, ty + 0.2, tz + math.sin(a) * 0.05))
    return ps


# ---- all of it -----------------------------------------------------------------------------------------------------------


def P(name, pieces, **kw):
    return part('fittings.' + name, pieces, group=GROUP, **kw)


def makers():
    m = {
        'ladder': lambda: P('ladder', ladder_pieces(), ao=(0.08, 0.5), edge=0.35),
        'fire': lambda: P('fire', fire_pieces(), ao=(0.2, 0.6), edge=0.3, ground=0.0),
        'stairs': lambda: P('stairs', stairs_pieces(), ao=(0.2, 0.5), edge=0.3),
        'stairsRaw': lambda: P('stairsRaw', stairs_raw_pieces(), ao=(0.2, 0.6), edge=0.3),
        'crenel': lambda: P('crenel', crenel_pieces(), ao=(0.16, 0.55), edge=0.35),
        'crenelRaw': lambda: P('crenelRaw', crenel_raw_pieces(), ao=(0.16, 0.6), edge=0.3),
        'bench': lambda: P('bench', bench_pieces(), ao=(0.3, 0.7), edge=0.35, ground=0.0),
    }
    for lit in (True, False):
        o = '' if lit else 'Out'
        m['torchWall' + o] = lambda lit=lit, o=o: P('torchWall' + o, torch_wall_pieces(lit), ao=(0.1, 0.5), edge=0.4)
        m['torchFloor' + o] = lambda lit=lit, o=o: P('torchFloor' + o, torch_floor_pieces(lit), ao=(0.12, 0.5), edge=0.4, ground=0.0)
        m['lanternHang' + o] = lambda lit=lit, o=o: P('lanternHang' + o, lantern_hang_pieces(lit), ao=(0.08, 0.45), edge=0.4)
        m['lanternWall' + o] = lambda lit=lit, o=o: P('lanternWall' + o, lantern_wall_pieces(lit), ao=(0.08, 0.45), edge=0.4)
        m['lanternPost' + o] = lambda lit=lit, o=o: P('lanternPost' + o, lantern_post_pieces(lit), ao=(0.1, 0.45), edge=0.4, ground=0.0)
    for foot in (0, 1):
        for head in (0, 1):
            k = '%d%d' % (foot, head)
            g = 0.0 if foot else None
            m['pillar' + k] = lambda foot=foot, head=head, k=k, g=g: P('pillar' + k, pillar_pieces(foot, head), ao=(0.14, 0.55), edge=0.35, ground=g)
            m['pillarBig' + k] = lambda foot=foot, head=head, k=k, g=g: P('pillarBig' + k, pillar_big_pieces(foot, head), ao=(0.14, 0.55), edge=0.3, ground=g)
            m['pillarRaw' + k] = lambda foot=foot, head=head, k=k, g=g: P('pillarRaw' + k, pillar_raw_pieces(foot, head), ao=(0.12, 0.55), edge=0.3, ground=g)
            m['pillarBigRaw' + k] = lambda foot=foot, head=head, k=k, g=g: P('pillarBigRaw' + k, pillar_big_raw_pieces(foot, head), ao=(0.14, 0.55), edge=0.3, ground=g)
    return m


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    """Every part, or those whose names begin with one of `only`. Gives the triangles of each."""
    m = makers()
    if only is None:
        dskit.clear(GROUP)
    out = {}
    for name, make in m.items():
        if only is None or any(name.startswith(o) for o in only):
            out[name] = tris(make())
    return out


def pale_of(name, src):
    """The same part of the stone of the furnace, as `pale` in props.ts makes it: for looking at."""
    import bpy
    me = bpy.data.objects[src].data.copy()
    k = hexc(FINE_STONE) / hexc(DRESSED)
    col = np.empty(len(me.loops) * 4)
    me.color_attributes['Col'].data.foreach_get('color', col)
    col = col.reshape(-1, 4)
    col[:, :3] = np.minimum(1.0, col[:, :3] * k)
    me.color_attributes['Col'].data.foreach_set('color', col.ravel())
    ob = bpy.data.objects.new(name, me)
    dskit._collection(PREVIEW).objects.link(ob)
    return ob


def lineup(what='all'):
    """The parts set out to be looked at, in `fittings.preview`: pillars stood level on level, great pillars put
    together of their quarters, the dressed ones pale as the game shows them."""
    dskit.clear(PREVIEW)
    n = [0]

    def st(src, at, turn=0.0, pale=False):
        import bpy
        if 'fittings.' + src not in bpy.data.objects:
            return None
        n[0] += 1
        name = 'fp.%d' % n[0]
        if pale:
            ob = pale_of(name, 'fittings.' + src)
            ob.location = (at[0], -at[2], at[1])
            ob.rotation_euler = (0, 0, turn)
            return ob
        return dskit.stand(name, 'fittings.' + src, at, turn=(0, turn, 0), group=PREVIEW)

    def column(kind, x, z, levels, pale):
        for y in range(levels):
            k = '%d%d' % (1 if y == 0 else 0, 1 if y == levels - 1 else 0)
            st(kind + k, (x, y, z), 0, pale)

    def great(kind, x, z, levels, pale):
        for y in range(levels):
            k = '%d%d' % (1 if y == 0 else 0, 1 if y == levels - 1 else 0)
            for q, (dx, dz) in enumerate(((-0.5, -0.5), (-0.5, 0.5), (0.5, 0.5), (0.5, -0.5))):
                st(kind + k, (x + dx, y, z + dz), q * X90, pale)

    if what in ('all', 'small'):
        for i, nm in enumerate(('ladder', 'torchWall', 'torchWallOut', 'torchFloor', 'torchFloorOut', 'lanternHang', 'lanternHangOut', 'lanternWall', 'lanternWallOut', 'lanternPost', 'lanternPostOut', 'fire')):
            st(nm, (i * 1.1, 0, 0))
    if what in ('all', 'pillars'):
        column('pillar', 0, -3, 3, True)
        column('pillar', 1.3, -3, 1, True)
        column('pillarRaw', 2.6, -3, 3, False)
        column('pillarRaw', 3.9, -3, 1, False)
        st('stairs', (5.4, 0, -3), 0, True)
        st('stairsRaw', (6.9, 0, -3))
    if what in ('all', 'crenel'):
        # A wall three cells long with a corner to it, of each kind: the dressed one pale, as the game shows it.
        for i, (x, z) in enumerate(((0, 0), (1, 0), (2, 0), (2, 1))):
            st('crenel', (13.5 + x, 0, -3 + z), 0, True)
            st('crenelRaw', (17.5 + x, 0, -3 + z), i * X90)
    if what in ('all', 'big'):
        great('pillarBig', 0.5, -7, 3, True)
        great('pillarBig', 3.5, -7, 1, True)
        great('pillarBigRaw', 6.5, -7, 3, False)
        great('pillarBigRaw', 9.5, -7, 1, False)
    if what in ('all', 'bench'):
        st('bench', (10.5, 0, -3))
    dskit.show(GROUP, False)


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'fittings.bin'), group=GROUP, strip='fittings.')
