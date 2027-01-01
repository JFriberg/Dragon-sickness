# The works of fire and gold (src/art/works.ts, and the iron furnace in src/art/props.ts): the iron furnace, the
# stone furnace (a kiln), the gold furnace and the mint - and what lies in their bins and troughs, on their slabs
# and tables, in the mint's tray and chest. Each stands about the middle of its floor, its front towards +z.
# Writes src/art/models/works.bin.
#
# The measures the game leans on are those of the code: where the bins and troughs are and how high what lies in
# them stands, the slab and the casting table, the press of the mint and the line its arm turns on.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import dwarf  # noqa: E402
import carry  # noqa: E402
import arms  # noqa: E402

from dskit import Piece, Skin, ball, box, cone, cyl, loft, part, rock, torus, tube  # noqa: E402
from dwarf import tri  # noqa: E402
from arms import prism, each  # noqa: E402

GROUP = 'works'
PI = math.pi
X90 = PI / 2
C8 = math.cos(PI / 8)


def rr(i, k):
    return ((i * 7919 + k * 104729) % 1000) / 1000


body = Skin(0x8f897e, rough=0.92)
dark = Skin(0x77726a, rough=0.92)
joint = Skin(0x2e2b28, rough=1.0, edge=0)
soot = Skin(0x1b1512, rough=1.0, edge=0)
bed = Skin(0x2a2420, rough=1.0, edge=0.3)
iron = Skin(0x3c4048, metal=0.8, rough=0.5)
iron_d = Skin(0x25282e, metal=0.7, rough=0.6)
steel = Skin(0x6f7682, metal=0.85, rough=0.4)
oak = Skin(0x8a6642, rough=0.9)
oak_d = Skin(0x5c4129, rough=0.9)
brass = Skin(0xd8a640, metal=0.9, rough=0.35)
RAW = (0x5f5e5d, 0x6a6865, 0x545352, 0x625f5b, 0x57595c)
DRESSED_TONES = (0x5a5958, 0x686766, 0x4f4e4d)


# A furnace is made three times over, by its fire (`lit`): 0 cold - its fire banked, its coals black; 1 at work -
# its coals red, flames over them, and everything the fire heats aglow; 2 lit and waiting (for something to
# burn, or for its keeper) - its coals red, and nothing more.
COLD, WORKING, WAITING = 0, 1, 2


def fires(lit):
    """The fire of a furnace, by its state: the back of it, its heart, and iron that it has heated."""
    if lit == WORKING:
        return dict(fire=Skin(0xff5a14, glow=2.1, edge=0, ao=0), core=Skin(0xffd66e, glow=2.9, edge=0, ao=0), hot=Skin(0xff8a2a, glow=1.3, edge=0, ao=0))
    if lit == WAITING:
        # Only what the coals light: a dull red on the stone behind them. Nothing is hot enough to show it.
        return dict(fire=Skin(0x6e1806, glow=0.5, edge=0, ao=0.3), core=Skin(0x241a14, rough=1.0, edge=0.2), hot=Skin(0x1b1512, rough=1.0, edge=0.2))
    return dict(fire=Skin(0x1b1512, rough=1.0, edge=0.2), core=Skin(0x241a14, rough=1.0, edge=0.2), hot=Skin(0x1b1512, rough=1.0, edge=0.2))


# ---- stone ----------------------------------------------------------------------------------------------------------


def stone(w, h, d, sk, seed=0, bevel=0.018):
    """A dressed block: its edges cut off, the marks of the chisel on it, its own tone."""
    g = box(w, h, d, sk, bevel=bevel).tone(0.93 + rr(seed, 2) * 0.14)
    k = 50 + rr(seed, 3) * 40
    return g.tint(0x3f4043, 0.2, lambda v: tri((v[:, 0] * 0.5 + v[:, 1] + v[:, 2] * 0.3) * k))


def floor(w, d, h, nx, nz, skip=(), t=0.07):
    """The floor a work stands on: a slab `h` high, paved with `nx` by `nz` flags (but not where `skip` says)."""
    ps = [stone(w, h - t + 0.01, d, dark, 1, bevel=0.025).at(0, (h - t + 0.01) / 2, 0)]
    fx, fz = (w - 0.02) / nx, (d - 0.02) / nz
    for ix in range(nx):
        for iz in range(nz):
            if (ix, iz) in skip:
                continue
            g = toned(face_block(fx - 0.01, fz - 0.01, t, dark, b=0.014), ix * 7 + iz * 3 + nx).tone(0.97)
            ps.append(g.rot('x', -X90).at((ix + 0.5 - nx / 2) * fx, h - t, (iz + 0.5 - nz / 2) * fz))
    return ps


def face_block(w, h, t, sk, b=0.016):
    """The face of a block in a wall, looking towards +z: its back (open) at z = 0, its face at z = t, about x and y."""
    x, y = w / 2, h / 2
    v = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0), (-x, -y, t - b), (x, -y, t - b), (x, y, t - b), (-x, y, t - b), (-x + b, -y + b, t), (x - b, -y + b, t), (x - b, y - b, t), (-x + b, y - b, t)]
    f = [(8, 9, 10, 11)]
    for i in range(4):
        j = (i + 1) % 4
        f.append((4 + i, 4 + j, 8 + j, 8 + i))
        f.append((i, j, 4 + j, 4 + i))
    return Piece(v, f, sk)


def toned(g, seed):
    g.tone(0.8 + rr(seed, 2) * 0.34)
    return g.tint(0x6b5f4e if seed % 3 else 0x5a6066, 0.1 + rr(seed, 4) * 0.2)


def row(x0, x1, y, h, t, n, seed, sk, off=0.0, gap=0.014, b=0.016):
    """A course of blocks looking towards +z, their backs at z = 0, from x0 to x1: `n` of them, or with `off` a
    half block at either end, so that one course breaks joint with the next."""
    js = [x0]
    for i in range(1, n + (1 if off else 0)):
        js.append(x0 + (x1 - x0) * ((i - off) / n + (rr(seed + i, 1) - 0.5) * 0.24 / n))
    js.append(x1)
    out = []
    for i in range(len(js) - 1):
        g = face_block(js[i + 1] - js[i] - gap, h - gap, t, sk, b)
        out.append(toned(g, seed * 13 + i).at((js[i] + js[i + 1]) / 2, y + h / 2, 0))
    return out


def turned(ps, turn, x=0.0, y=0.0, z=0.0, far=0.0):
    """Pieces made looking towards +z: set so far out, turned about the upright, and moved."""
    for p in ps:
        p.at(0, 0, far).rot('y', turn).at(x, y, z)
    return ps


def rect_course(ps, w, d, y, h, zc, sk, seed, nf=3, ns=2, nb=2, t=0.2):
    """A course of a stack that is `w` by `d` about (0, zc): blocks all round, on a dark heart that shows in the joints."""
    off = 0.5 if seed % 2 else 0.0
    ps.append(box(w - 0.06, h - 0.02, d - 0.06, joint).at(0, y + (h - 0.02) / 2, zc))
    ps += turned(row(-w / 2, w / 2, y, h, t, nf, seed * 5 + 1, sk, off), 0, z=zc, far=d / 2 - t)
    ps += turned(row(-w / 2, w / 2, y, h, t, nb, seed * 5 + 2, sk, off), PI, z=zc, far=d / 2 - t)
    for s in (-1, 1):
        ps += turned(row(-(d / 2 - t), d / 2 - t, y, h, t, ns, seed * 5 + 3 + (s > 0), sk, off), s * X90, z=zc, far=w / 2 - t)


def oct_course(ps, r, y, h, zc, sk, seed, n=2, t=0.12, faces=range(8)):
    """A course of an eight-sided tower (a face to the front) whose corners are `r` from its middle."""
    a = r * C8
    half = a * math.tan(PI / 8)
    off = 0.5 if seed % 2 else 0.0
    ps.append(loft([(y, r - 0.03, r - 0.03, 0, zc), (y + h - 0.02, r - 0.03, r - 0.03, 0, zc)], joint, seg=8, steps=1))
    for k in faces:
        ps += turned(row(-half - 0.014, half + 0.014, y, h, t, n, seed * 11 + k, sk, off), k * PI / 4, z=zc, far=a - t)


def octl(rows, sk, zc, caps='none'):
    """A stretch of an eight-sided tower from (radius, y) rows: a face to the front."""
    return loft([(y, r, r, 0, zc) for r, y in rows], sk, seg=8, steps=1, caps=caps)


def prism_x(outline, x0, x1, sk):
    """A piece cut to an outline of (z, y), from x0 to x1."""
    p = prism(outline, x1 - x0, sk)
    p.v = np.stack([p.v[:, 2] + x0, p.v[:, 1], p.v[:, 0]], axis=1)
    return p.outward()


def arch(x, y, z, w, t, d, foot, sk, stones=7, key=None, seed=0):
    """A round-headed arch of cut stones that looks towards +z: its opening `w` wide and springing at `y`, the stones
    `t` through the ring and `d` deep about z, with a jamb down either side to `foot`. The stone at its crown stands
    proud, and may be of another skin."""
    out = []
    r0, r1 = w / 2, w / 2 + t
    for i in range(stones):
        crown = i == (stones - 1) // 2
        g = 0.012 / r1
        a0, a1 = i / stones * PI + g, (i + 1) / stones * PI - g
        am = (a0 + a1) / 2
        ro = r1 * (1.1 if crown else 1.0)
        dd = d * (1.3 if crown else 1.0)
        pts = [(math.cos(a) * r, math.sin(a) * r) for a, r in ((a0, r0), (a0, ro), (am, ro / math.cos((a1 - a0) / 2) * 0.995), (a1, ro), (a1, r0), (am, r0))]
        p = prism(pts, dd, key if crown and key else sk).at(x, y, z - d / 2)
        out.append(p if crown and key else toned(p, seed + i))
    # The jambs: two stones to each.
    hh = (y - foot) / 2
    for s in (-1, 1):
        for k in range(2):
            out.append(stone(t, hh - 0.01, d, sk, seed + 20 + k + s, bevel=0.014).at(x + s * (r0 + t / 2), foot + hh * (k + 0.5), z))
    return out


stud_iron = Skin(0x6a707a, metal=0.85, rough=0.4)


def rivet(x, y, z, r=0.016, sk=iron):
    """The head of a rivet looking towards +z."""
    return cone(r, r * 0.9, sk, seg=4).rot('x', X90).at(x, y, z)


def grate(x, y, z, w, h, bars, sk=iron_d):
    """Iron bars over an opening that looks towards +z: so wide, so high, with its middle at (x, y, z). The bars are
    set edge-on, and a flat goes across them."""
    out = []
    for i in range(bars):
        out.append(box(0.03, h, 0.03, sk).rot('y', PI / 4).at(x - w / 2 + (i + 0.5) * w / bars, y, z))
    out.append(box(w + 0.06, 0.045, 0.03, sk).at(x, y, z + 0.012))
    return out


def vent(w, h, sk, bars):
    """A vent looking towards +z, on a wall whose face is z = 0: the fire behind, a frame of iron, and bars."""
    ps = [box(w, h, 0.02, sk).at(0, 0, 0.004)]
    if sk.glow:
        ps[0].grad(0.6, 1.0)
    f = 0.05
    for s in (-1, 1):
        ps.append(box(w + 2 * f, f, 0.06, iron).at(0, s * (h + f) / 2, 0.012))
        ps.append(box(f, h, 0.06, iron).at(s * (w + f) / 2, 0, 0.012))
    return ps + grate(0, 0, 0.024, w, h, bars)


def ember(i, lit, size=1.0):
    """A coal of the fire: black when it is cold; red when it is lit; and white-hot, some of them, when it is at work."""
    s = (0.075 + rr(i, 5) * 0.04) * size
    if lit == WORKING:
        sk = (Skin(0xff5a14, glow=2.1, flat=True, edge=0, ao=0, vary=0.2), Skin(0xffd66e, glow=2.9, flat=True, edge=0, ao=0), Skin(0xa82808, glow=0.9, flat=True, edge=0, ao=0.3, vary=0.3))[i % 3]
    elif lit == WAITING:
        # Red, and steady: nothing of it bright enough to be drawn as flame.
        sk = (Skin(0xf03a10, glow=1.35, flat=True, edge=0, ao=0, vary=0.15), Skin(0xff5a1c, glow=1.45, flat=True, edge=0, ao=0, vary=0.1), Skin(0xa01c08, glow=0.95, flat=True, edge=0, ao=0.2, vary=0.25))[i % 3]
    else:
        sk = (Skin(0x15161a, rough=0.6, flat=True, vary=0.25), Skin(0x4b4844, rough=1.0, flat=True, vary=0.15), Skin(0x0c0d10, rough=0.6, flat=True, vary=0.25))[i % 3]
    return rock(s, s * 0.75, s, sk, seed=i + 5, sub=1, rough=0.3).rot('y', rr(i, 3) * 6)


def flame(x, y, z, s, sk, lean=0.0):
    """A tongue of fire standing on (x, y, z)."""
    r, h = 0.075 + 0.02 * s, 0.3 * s
    p = loft([(0, r * 0.75, r * 0.75), (h * 0.22, r, r, lean * 0.02, 0), (h * 0.55, r * 0.62, r * 0.62, lean * 0.07, 0.01), (h * 0.82, r * 0.28, r * 0.28, -lean * 0.01, 0), (h, 0.004, 0.004, lean * 0.05, 0)], sk, seg=5, steps=1, caps='none')
    p.tint(0xffd66e, 0.55, lambda v: 1 - v[:, 1] / (h * 0.6))
    p.tint(0xc8300a, 0.6, lambda v: (v[:, 1] / h - 0.55) * 2.2)
    return p.rot('y', rr(int(s * 100), 2) * 6).at(x, y, z)


# ---- what stands before the mouth of a furnace two cells wide --------------------------------------------------------


def hearth_front(sk):
    """The slab its work is run out on, and a bin to either side of that - coal in the left as one faces it, what it
    burns in the right. The bins lean against whatever stands behind them at z = 0.41, to 0.94 high."""
    ps = [stone(0.74, 0.25, 0.52, sk, 3, bevel=0.02).at(0, 0.345, 0.7)]
    ps.append(box(0.66, 0.03, 0.44, iron_d, bevel=0.006).at(0, 0.482, 0.7))
    for sx in (-1, 1):
        ps.append(box(0.03, 0.03, 0.46, iron, bevel=0.006).at(sx * 0.345, 0.5, 0.7))
    cheek = [(0.41, 0.22), (0.98, 0.22), (0.98, 0.44), (0.41, 0.94)]
    cap = [(0.41, 0.94), (0.98, 0.44), (0.985, 0.465), (0.415, 0.965)]
    for sx in (-1, 1):
        for x, w, k in ((0.935, 0.07, 1), (0.43, 0.06, 2)):
            ps.append(toned(prism_x(cheek, sx * x - w / 2, sx * x + w / 2, sk), k + sx))
            ps.append(prism_x(cap, sx * x - w / 2 - 0.008, sx * x + w / 2 + 0.008, sk).tone(0.88))
        ps.append(stone(0.5, 0.2, 0.06, sk, 7 + sx, bevel=0.012).at(sx * 0.68, 0.32, 0.95))
        ps.append(box(0.52, 0.03, 0.075, iron, bevel=0.006).at(sx * 0.68, 0.435, 0.95))
        for dx in (-0.2, 0, 0.2):
            ps.append(rivet(sx * 0.68 + dx, 0.435, 0.987, 0.02, stud_iron))
    return ps


# ---- the iron furnace ---------------------------------------------------------------------------------------------------


def forge_pieces(lit):
    """Two cells by two, and four high. A stack of stone that draws in as it rises, bound in iron, standing back on
    its floor: the barred mouth of the fire in the middle, under it the slab the bars of iron are run out on, and
    to either side a bin against the stack. Vents in its sides glow when it burns."""
    F = fires(lit)
    ZC = -0.27
    ps = floor(1.98, 1.98, 0.22, 2, 2)
    courses = [(1.9, 1.36, 0.22, 0.7), (1.78, 1.28, 0.92, 0.58), (1.62, 1.18, 1.5, 0.52), (1.44, 1.08, 2.02, 0.46), (1.26, 0.98, 2.48, 0.42), (1.08, 0.88, 2.9, 0.38)]
    for k, (w, d, y, h) in enumerate(courses):
        rect_course(ps, w, d, y, h, ZC, body, k, nf=(3, 3, 3, 2, 2, 2)[k], ns=(2, 2, 2, 2, 1, 1)[k], nb=(2, 2, 2, 2, 1, 1)[k])
    # Buttresses at the two corners behind, that lean in: each on a foot, with a stone laid aslant on its head.
    for sx in (-1, 1):
        b = stone(0.32, 1.9, 0.32, dark, 5 + sx, bevel=0.022)
        b.warp(lambda v: np.stack([v[:, 0] * (1 - 0.45 * (v[:, 1] + 0.95) / 1.9), v[:, 1], v[:, 2] * (1 - 0.45 * (v[:, 1] + 0.95) / 1.9)], axis=1))
        ps.append(b.at(sx * 0.82, 1.17, -0.82))
        ps.append(stone(0.37, 0.16, 0.34, dark, 8 + sx, bevel=0.02).at(sx * 0.81, 0.3, -0.81))
    # Iron bands, riveted.
    for w, d, y in ((1.66, 1.22, 1.5), (1.3, 1.02, 2.48)):
        ps.append(box(w, 0.07, d, iron, bevel=0.012).at(0, y, ZC))
        for i in range(5):
            ps.append(rivet((i - 2) * w * 0.21, y, ZC + d / 2 - 0.002, 0.02, stud_iron))
        for s in (-1, 1):
            for i in range(3):
                ps += turned([rivet((i - 1) * d * 0.3, y, 0, 0.02, stud_iron)], s * X90, z=ZC, far=w / 2 - 0.002)
    # The crown: a collar of stone bound with a third band of iron, a coping, and the throat of the flue open within.
    ps.append(stone(0.98, 0.36, 0.8, body, 11, bevel=0.016).at(0, 3.44, ZC))
    ps.append(box(1.02, 0.06, 0.84, iron, bevel=0.012).at(0, 3.44, ZC))
    for i in range(3):
        ps.append(rivet((i - 1) * 0.3, 3.44, ZC + 0.42 - 0.002, 0.02, stud_iron))
    for s in (-1, 1):
        for i in range(2):
            ps += turned([rivet((i - 0.5) * 0.34, 3.44, 0, 0.02, stud_iron)], s * X90, z=ZC, far=0.51 - 0.002)
    ps.append(stone(1.14, 0.14, 0.96, dark, 12, bevel=0.022).at(0, 3.69, ZC))
    for s in (-1, 1):
        ps.append(stone(0.86, 0.2, 0.14, body, 13 + s, bevel=0.016).at(0, 3.86, ZC + s * 0.28))
        ps.append(stone(0.15, 0.2, 0.42, body, 15 + s, bevel=0.016).at(s * 0.355, 3.86, ZC))
    ps.append(box(0.58, 0.02, 0.44, F['hot']).at(0, 3.8, ZC))

    # The mouth: jambs, a sill and a head of darker stone, the fire deep between them behind its bars, an iron lintel.
    for s in (-1, 1):
        ps.append(stone(0.11, 0.76, 0.17, dark, 21 + s, bevel=0.014).at(s * 0.345, 0.88, 0.445))
    ps.append(stone(0.58, 0.2, 0.17, dark, 23, bevel=0.014).at(0, 0.6, 0.445))
    ps.append(stone(0.8, 0.2, 0.17, dark, 24, bevel=0.014).at(0, 1.36, 0.445))
    back = box(0.58, 0.56, 0.02, F['fire']).at(0, 0.98, 0.425)
    if lit:
        back.tint(0x5a1204, 0.85, lambda v: (v[:, 1] - 0.8) / 0.46)
    ps.append(back)
    ps.append(box(0.58, 0.02, 0.1, bed).at(0, 0.705, 0.48))
    for i in range(6):
        ps.append(ember(i, lit, 0.85).at(-0.23 + i * 0.092, 0.74 + rr(i, 8) * 0.02, 0.465 + rr(i, 9) * 0.03))
    if lit == WORKING:
        for x, s in ((-0.17, 1.0), (0.02, 1.35), (0.18, 0.9)):
            ps.append(flame(x, 0.74, 0.455, s, F['core'], lean=x * 4).scale(1, 1, 0.5).at(0, 0, 0.228))
    ps += grate(0, 0.98, 0.5, 0.58, 0.56, 5)
    ps.append(box(0.9, 0.09, 0.2, iron, bevel=0.014).at(0, 1.5, 0.47))
    for i in range(6):
        ps.append(rivet((i - 2.5) * 0.15, 1.5, 0.568, 0.02, stud_iron))
    # Under it the tap, and a spout of iron that the metal runs down, on to the slab.
    ps.append(box(0.24, 0.14, 0.02, iron, bevel=0.006).at(0, 0.6, 0.535))
    ps.append(box(0.17, 0.08, 0.02, F['hot']).at(0, 0.6, 0.545))
    spout = [box(0.14, 0.02, 0.2, iron), box(0.025, 0.045, 0.2, iron).at(-0.065, 0.015, 0), box(0.025, 0.045, 0.2, iron).at(0.065, 0.015, 0), box(0.085, 0.012, 0.2, F['hot']).at(0, 0.014, 0.002)]
    ps += each(spout, lambda g: g.rot('x', 0.3).at(0, 0.56, 0.62))
    ps += hearth_front(dark)

    # Vents in the sides and the back; and smaller ones higher up, on every side.
    for turn, far, slide in ((X90, 0.89, ZC), (-X90, 0.89, ZC), (PI, 0.91, 0)):
        ps += turned(vent(0.5, 0.36, F['fire'], 4), turn, y=1.24, z=slide, far=far)
    for turn, far, slide in ((X90, 0.72, ZC), (-X90, 0.72, ZC), (PI, 0.81, 0), (0, 0.27, 0)):
        ps += turned(vent(0.3, 0.2, F['hot'], 3), turn, y=2.3, z=slide, far=far)
    return ps


# ---- the stone furnace ----------------------------------------------------------------------------------------------------


def dome_course(ps, rb, rt, y0, y1, n, zc, sk, seed, sz=0.7, t=0.1):
    """A course of a dome that is wider than it is deep: `n` stones round it, each leaning in as the dome does."""
    h = y1 - y0
    rm = (rb + rt) / 2
    ps.append(loft([(y0, rb - 0.03, (rb - 0.03) * sz, 0, zc), (y1 - 0.02, rt - 0.03, (rt - 0.03) * sz, 0, zc)], joint, seg=n * 2, steps=1))
    arc = math.tau * rm / n
    ph = (seed % 2) * 0.5

    def bend(v, k):
        a = (v[:, 0] / arc + k + ph) / n * math.tau
        r = rb + (rt - rb) * (v[:, 1] / h) + (v[:, 2] - t)
        return np.stack([np.sin(a) * r, y0 + v[:, 1], np.cos(a) * r * sz + zc], axis=1)

    for k in range(n):
        g = face_block(arc - 0.016, h - 0.014, t, sk).at(0, h / 2, 0)
        ps.append(toned(g, seed * 17 + k).warp(lambda v, k=k: bend(v, k)))


def kiln_pieces(lit):
    """Two cells by two, and two high. A low dome of corbelled stone - the shape of a beehive, drawn in at each
    course - behind a breast wall, with the arched mouth of its fire in the wall, the slab the stone is set out on
    before it, and a bin to either side. A stub of a flue stands on the crown of the dome."""
    F = fires(lit)
    ZC = -0.3
    ps = floor(1.98, 1.98, 0.22, 2, 2)
    for k, (rb, rt, y0, y1, n) in enumerate(((0.94, 0.94, 0.22, 0.52, 13), (0.9, 0.87, 0.52, 0.84, 12), (0.79, 0.72, 0.84, 1.12, 10), (0.61, 0.5, 1.12, 1.34, 8), (0.38, 0.27, 1.34, 1.5, 6))):
        dome_course(ps, rb, rt, y0, y1, n, ZC, body if k else dark, k)
    # A hoop of iron about it, where it begins to draw in.
    ps.append(torus(0.905, 0.028, iron, seg=24, sides=4).scale(1, 1, 0.7).at(0, 0.7, ZC))
    # The flue: a short collar on the crown, open, with the heat of the fire in its throat.
    ps.append(loft([(1.45, 0.25, 0.25), (1.75, 0.19, 0.19)], dark, seg=10, steps=1, caps='none').at(0, 0, ZC))
    ps.append(loft([(1.73, 0.2, 0.2), (1.745, 0.245, 0.245), (1.8, 0.245, 0.245), (1.8, 0.16, 0.16)], body, seg=10, steps=1, caps='none').at(0, 0, ZC))
    inner = loft([(1.68, 0.14, 0.14), (1.8, 0.16, 0.16)], Skin(0x8a2a08, glow=0.7, edge=0, ao=0) if lit == WORKING else soot, seg=10, steps=1, caps='none')
    inner.f = [tuple(reversed(q)) for q in inner.f]
    ps.append(inner.at(0, 0, ZC))
    ps.append(cyl(0.142, 0.142, 0.01, F['hot'], seg=10).at(0, 1.685, ZC))
    # A spy hole in either flank, to judge the fire by.
    for s in (-1, 1):
        hole = [box(0.2, 0.15, 0.02, F['fire']).at(0, 0, 0.0), box(0.3, 0.04, 0.06, iron, bevel=0.008).at(0, 0.095, 0.01), box(0.3, 0.04, 0.06, iron, bevel=0.008).at(0, -0.095, 0.01), box(0.04, 0.15, 0.06, iron, bevel=0.008).at(0.12, 0, 0.01), box(0.04, 0.15, 0.06, iron, bevel=0.008).at(-0.12, 0, 0.01)]
        hole.append(box(0.3, 0.23, 0.14, iron_d).at(0, 0, -0.075))
        ps += turned(hole, s * X90, y=0.98, z=ZC, far=0.785)
    # The breast wall, which the bins lean against, and its coping.
    ps.append(stone(1.94, 0.57, 0.21, body, 31, bevel=0.014).at(0, 0.505, 0.305))
    ps.append(box(1.9, 0.27, 0.17, joint).at(0, 0.935, 0.305))
    ps += turned(row(-0.97, 0.97, 0.79, 0.29, 0.1, 5, 41, body), 0, far=0.31)
    ps += turned(row(-0.97, 0.97, 0.79, 0.29, 0.1, 4, 42, body), PI, far=-0.2 - 0.1)
    for s in (-1, 1):
        ps += turned(row(-0.105, 0.105, 0.79, 0.29, 0.1, 1, 43, body, gap=0.0), s * X90, z=0.305, far=0.87)
    for i, (x0, x1) in enumerate(((-0.99, -0.34), (-0.34, 0.34), (0.34, 0.99))):
        ps.append(stone(x1 - x0 - 0.01, 0.09, 0.27, dark, 33 + i, bevel=0.014).at((x0 + x1) / 2, 1.125, 0.3))
    # The mouth: an arch that stands up through the coping, the fire deep in it behind its bars.
    ps += arch(0, 0.86, 0.445, 0.5, 0.16, 0.13, 0.497, dark, 7, seed=50)
    n = 8
    shape = [(-0.25, 0.497), (0.25, 0.497)] + [(math.cos(i / n * PI) * 0.25, 0.86 + math.sin(i / n * PI) * 0.25) for i in range(n + 1)]
    back = prism(shape, 0.01, F['fire']).at(0, 0, 0.412)
    if lit:
        back.tint(0x5a1204, 0.85, lambda v: (v[:, 1] - 0.62) / 0.45)
    ps.append(back)
    for i in range(5):
        ps.append(ember(i + 3, lit, 0.85).at(-0.19 + i * 0.095, 0.52 + rr(i, 8) * 0.02, 0.45 + rr(i, 9) * 0.02))
    if lit == WORKING:
        for x, s in ((-0.13, 0.9), (0.03, 1.25), (0.15, 0.8)):
            ps.append(flame(x, 0.52, 0, s, F['core'], lean=x * 4).scale(1, 1, 0.45).at(0, 0, 0.447))
    ps += grate(0, 0.72, 0.475, 0.5, 0.44, 4)
    ps += hearth_front(dark)
    return ps


# ---- the large stone furnace --------------------------------------------------------------------------------------------------

LZ = -0.3  # its middle, front to back
LX = 1.98  # half the length of its straight sides; beyond them its ends are round
LBIN = (1.97, 2.87)  # a bin, from side to side
LONG = ((0.94, 0.94, 0.22, 0.6), (0.92, 0.9, 0.6, 1.0), (0.87, 0.81, 1.0, 1.38), (0.76, 0.66, 1.38, 1.7), (0.59, 0.43, 1.7, 1.94), (0.36, 0.16, 1.94, 2.08))


def round_end(s, r, arc, lx=LX, sz=0.7):
    """A place on the edge of a long shape with round ends, so far (`s`) round it from the left end of its front;
    `r` is how far that edge lies out from the line down its middle, and `arc` the `r` that the way is measured by."""
    s = s % (4 * lx + math.tau * arc)
    if s < 2 * lx:
        return -lx + s, r * sz
    s -= 2 * lx
    if s < PI * arc:
        return lx + math.sin(s / arc) * r, math.cos(s / arc) * r * sz
    s -= PI * arc
    if s < 2 * lx:
        return lx - s, -r * sz
    a = PI + (s - 2 * lx) / arc
    return -lx + math.sin(a) * r, math.cos(a) * r * sz


def long_band(rb, rt, y0, y1, sk, turns=9, zc=LZ):
    """A plain skin round the long shape, from y0 up to y1: two straight sides, and `turns` faces round either end."""
    arc = (rb + rt) / 2
    half = PI * arc
    at_ = [0.0] + [2 * LX + half * k / turns for k in range(turns + 1)] + [4 * LX + half + half * k / turns for k in range(turns)]
    seg = len(at_)
    v, f = [], []
    for s in at_:
        for r, y in ((rb, y0), (rt, y1)):
            x, z = round_end(s, r, arc)
            v.append((x, y, z + zc))
    for i in range(seg):
        j = (i + 1) % seg
        f.append((i * 2, j * 2, j * 2 + 1, i * 2 + 1))
    return Piece(v, f, sk)


def bent_block(w, h, t, sk, m, b=0.016):
    """A face block in `m` strips from side to side, for a wall that bends: see `face_block`."""
    xs = [-w / 2 + w * i / m for i in range(m + 1)]
    v, f = [], []
    for i, x in enumerate(xs):
        c = x + (b if i == 0 else -b if i == m else 0)
        v += [(x, -h / 2, 0), (x, -h / 2, t - b), (c, -h / 2 + b, t), (c, h / 2 - b, t), (x, h / 2, t - b), (x, h / 2, 0)]
    for i in range(m):
        for j in range(5):
            f.append((i * 6 + j, i * 6 + 6 + j, i * 6 + 7 + j, i * 6 + 1 + j))
    f += [(5, 4, 1, 0), (4, 3, 2, 1), (m * 6, m * 6 + 1, m * 6 + 4, m * 6 + 5), (m * 6 + 1, m * 6 + 2, m * 6 + 3, m * 6 + 4)]
    return Piece(v, f, sk)


def long_course(ps, rb, rt, y0, y1, n, sk, seed, t=0.1):
    """A course of the long vault: `n` stones round it, each leaning in as the vault does."""
    h, arc = y1 - y0, (rb + rt) / 2
    P = 4 * LX + math.tau * arc
    ps.append(long_band(rb - 0.03, rt - 0.03, y0, y1 - 0.015, joint))
    w = P / n
    for k in range(n):
        # One that goes round an end is laid in strips, so that it goes round with it.
        s0, s1 = (k + (seed % 2) * 0.5 - 0.5) * w, (k + (seed % 2) * 0.5 + 0.5) * w
        half = PI * arc
        turn = sum(max(0.0, min(s1, e + half) - max(s0, e)) for e in (2 * LX, 4 * LX + half, -half)) / arc
        m = 1 if turn < 0.05 else max(2, math.ceil(turn / 0.3) + (1 if turn < w / arc - 0.02 else 0))
        g = bent_block(w - 0.016, h - 0.014, t, sk, m).at(0, h / 2, 0)

        def lay(v, k=k):
            out = []
            for x, y, z in v:
                px, pz = round_end(x + (k + (seed % 2) * 0.5) * w, rb + (rt - rb) * (y / h) + (z - t), arc)
                out.append((px, y0 + y, pz + LZ))
            return np.array(out)

        ps.append(toned(g, seed * 23 + k).warp(lay))


def strap(path, x, w, t, sk):
    """A flat strap of iron laid along a way of (z, y), its middle at x."""
    pts = [np.array(p, dtype=float) for p in path]
    v, f = [], []
    for i, p in enumerate(pts):
        d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
        d /= np.linalg.norm(d)
        out = np.array((d[1], -d[0]))
        for sx, q in ((-1, 0.0), (1, 0.0), (1, t), (-1, t)):
            e = p + out * q
            v.append((x + sx * w / 2, e[1], e[0]))
    for i in range(len(pts) - 1):
        for j in range(4):
            k = (j + 1) % 4
            f.append((i * 4 + j, i * 4 + k, i * 4 + 4 + k, i * 4 + 4 + j))
    return Piece(v, f, sk).outward()


def kiln_mouth(ps, x, w, y, t, foot, F, lit, seed, flames):
    """One mouth of a kiln: an arch of cut stones, and the fire deep in it behind its bars."""
    ps += arch(x, y, 0.445, w, t, 0.13, foot, dark, 7, seed=seed)
    n, r = 8, w / 2
    shape = [(-r, foot), (r, foot)] + [(math.cos(i / n * PI) * r, y + math.sin(i / n * PI) * r) for i in range(n + 1)]
    back = prism(shape, 0.01, F['fire']).at(x, 0, 0.412)
    if lit:
        back.tint(0x5a1204, 0.85, lambda v: (v[:, 1] - foot - 0.12) / (y + r - foot))
    ps.append(back)
    m = max(5, round(w / 0.1))
    for i in range(m):
        ps.append(ember(i + seed, lit, 0.9).at(x - w / 2 + (i + 0.5) * w / m, foot + 0.025 + rr(i, 8) * 0.02, 0.45 + rr(i, 9) * 0.02))
    if lit == WORKING:
        for dx, s in flames:
            ps.append(flame(x + dx, foot + 0.02, 0, s, F['core'], lean=dx * 4).scale(1, 1, 0.45).at(0, 0, 0.447))
    ps += grate(x, (foot + y + r * 0.72) / 2, 0.475, w, y + r * 0.72 - foot, max(4, round(w / 0.125)))


def bigkiln_pieces(lit):
    """Six cells by two, and three high. The stone furnace drawn out to three times its length: one long vault of
    corbelled stone with round ends, bound over with straps of iron, behind a breast wall with three mouths in it -
    the middle one the greatest. Over that stands the chimney the three fires share, with a lesser flue to either
    side. One slab runs before all three mouths, and there is one great bin at each end of it: coal in the left as
    one faces it, rock in the right. One dwarf walks from end to end of it, and it does the work of three."""
    F = fires(lit)
    work = lit == WORKING
    ps = floor(5.98, 1.98, 0.22, 6, 2)
    for k, (rb, rt, y0, y1) in enumerate(LONG):
        long_course(ps, rb, rt, y0, y1, (30, 28, 27, 24, 22, 18)[k], body if k else dark, k)
    # The ridge: a line of stones on the crown of the vault.
    for i in range(8):
        x0, x1 = -2.06 + i * 0.515, -2.06 + (i + 1) * 0.515
        ps.append(toned(box(x1 - x0 - 0.014, 0.1, 0.36, dark, bevel=0.022), 60 + i).at((x0 + x1) / 2, 2.105, LZ))

    # A hoop of iron about the vault, and a strap over it at either side of the chimney, riveted down.
    for r0, r1, y0, y1 in ((0.9, 0.925, 0.96, 0.97), (0.925, 0.925, 0.97, 1.04), (0.925, 0.89, 1.04, 1.05)):
        ps.append(long_band(r0, r1, y0, y1, iron, 10))
    prof = [(0.94, 0.6), (0.915, 1.0), (0.825, 1.38), (0.67, 1.7), (0.45, 1.945), (0.2, 2.09)]
    way = [(LZ + r * 0.7 + 0.004, y) for r, y in prof] + [(LZ + 0.17, 2.16), (LZ - 0.17, 2.16)] + [(LZ - r * 0.7 - 0.004, y) for r, y in reversed(prof)]
    for s in (-1, 1):
        for x in (0.86, 1.9):
            ps.append(strap(way, s * x, 0.13, 0.024, iron))
            for z, y, tip in ((LZ + 0.53, 1.55, 0.42), (LZ + 0.41, 1.8, 0.72), (LZ - 0.53, 1.55, PI - 0.42), (LZ - 0.645, 1.15, PI - 0.2), (LZ - 0.66, 0.78, PI)):
                ps.append(rivet(0, 0, 0.012, 0.03, stud_iron).rot('x', -tip if z > LZ else tip - PI).rot('y', 0 if z > LZ else PI).at(s * x, y, z))

    # The chimney: eight-sided, of two courses, a cornice and a lip that flares, bound with iron - and the throat of it open.
    for k, (r, y, h) in enumerate(((0.56, 1.72, 0.4), (0.52, 2.12, 0.38))):
        oct_course(ps, r, y, h, LZ, body, k + 3, n=1 if k else 2, t=0.1)
    ps.append(octl([(0.56, 2.07), (0.575, 2.08), (0.575, 2.15), (0.55, 2.16)], iron, LZ))
    for k in range(8):
        ps += turned([rivet(0, 0, 0, 0.024, stud_iron)], k * PI / 4, y=2.115, z=LZ, far=0.575 * C8)
    ps.append(octl([(0.48, 2.49), (0.62, 2.55), (0.62, 2.68), (0.52, 2.7)], dark, LZ))
    ps.append(octl([(0.47, 2.69), (0.49, 2.76), (0.56, 2.97), (0.55, 2.98), (0.42, 2.98)], body, LZ))
    throat = octl([(0.36, 2.72), (0.42, 2.98)], Skin(0x8a2a08, glow=0.7, edge=0, ao=0) if work else soot, LZ)
    throat.f = [tuple(reversed(q)) for q in throat.f]
    ps.append(throat)
    ps.append(octl([(0.37, 2.72), (0.37, 2.73)], F['hot'], LZ, 'top'))
    # The lesser flues, as the small furnace has one.
    for s in (-1, 1):
        x = s * 1.46
        ps.append(loft([(2.08, 0.26, 0.26), (2.32, 0.2, 0.2)], dark, seg=10, steps=1, caps='none').at(x, 0, LZ))
        ps.append(loft([(2.3, 0.21, 0.21), (2.315, 0.255, 0.255), (2.4, 0.255, 0.255), (2.4, 0.165, 0.165)], body, seg=10, steps=1, caps='none').at(x, 0, LZ))
        inner = loft([(2.27, 0.14, 0.14), (2.4, 0.165, 0.165)], Skin(0x8a2a08, glow=0.7, edge=0, ao=0) if work else soot, seg=10, steps=1, caps='none')
        inner.f = [tuple(reversed(q)) for q in inner.f]
        ps.append(inner.at(x, 0, LZ))
        ps.append(cyl(0.148, 0.148, 0.01, F['hot'], seg=10).at(x, 2.275, LZ))

    # A spy hole in either end, and three vents behind: one for each fire.
    for s in (-1, 1):
        hole = [box(0.2, 0.15, 0.02, F['fire']).at(0, 0, 0.0), box(0.3, 0.04, 0.06, iron, bevel=0.008).at(0, 0.095, 0.01), box(0.3, 0.04, 0.06, iron, bevel=0.008).at(0, -0.095, 0.01)]
        hole.append(box(0.3, 0.23, 0.14, iron_d).at(0, 0, -0.075))
        ps += turned(hole, s * X90, x=s * LX, y=1.24, z=LZ, far=0.855)
    for x in (-1.46, 0, 1.46):
        ps += each(turned(vent(0.36, 0.24, F['fire'], 3), PI, y=0.8, z=LZ, far=0.648), lambda g, x=x: g.at(x, 0, 0))

    # The breast wall: a foot of great stones, two courses on that, and a coping the arch of the middle mouth stands up through.
    for i, (x0, x1) in enumerate(((-2.97, -1.52), (-1.52, 0), (0, 1.52), (1.52, 2.97))):
        ps.append(stone(x1 - x0 - 0.008, 0.48, 0.21, body, 31 + i, bevel=0.014).at((x0 + x1) / 2, 0.46, 0.305))
    ps.append(box(5.9, 0.56, 0.17, joint).at(0, 0.98, 0.305))
    for y, n, sd in ((0.7, 13, 41), (0.985, 12, 47)):
        ps += turned(row(-2.97, 2.97, y, 0.285, 0.1, n, sd, body, 0.5 if n == 12 else 0.0), 0, far=0.31)
        for s in (-1, 1):
            ps += turned(row(-0.105, 0.105, y, 0.285, 0.1, 1, sd + 3, body, gap=0.0), s * X90, z=0.305, far=2.87)
    for s in (-1, 1):
        for i, (x0, x1) in enumerate(((0.6, 1.4), (1.4, 2.2), (2.2, 2.99))):
            ps.append(stone(x1 - x0 - 0.01, 0.1, 0.28, dark, 33 + i + s, bevel=0.016).at(s * (x0 + x1) / 2, 1.32, 0.3))
    # Piers between the mouths, which carry it.
    for s in (-1, 1):
        for i, x in enumerate((0.78, 1.83)):
            ps.append(toned(prism_x([(0.4, 0.47), (0.6, 0.47), (0.57, 0.98), (0.47, 1.2), (0.4, 1.2)], s * x - 0.1, s * x + 0.1, dark), 70 + i + s))

    # The three mouths.
    kiln_mouth(ps, 0, 0.78, 0.93, 0.19, 0.497, F, lit, 50, ((-0.24, 1.0), (-0.03, 1.7), (0.2, 1.2)))
    for s in (-1, 1):
        kiln_mouth(ps, s * 1.305, 0.5, 0.84, 0.15, 0.497, F, lit, 60 + 5 * s, ((-0.13, 0.9), (0.03, 1.25), (0.15, 0.8)))

    # The slab before them, in three, each with its plate of iron to set the hot stone out on; and the great bins.
    for i in (-1, 0, 1):
        ps.append(stone(1.235, 0.25, 0.52, dark, 3 + i, bevel=0.02).at(i * 1.245, 0.345, 0.7))
        ps.append(box(1.14, 0.03, 0.44, iron_d, bevel=0.006).at(i * 1.245, 0.482, 0.7))
        for dx in (-0.585, 0.585):
            ps.append(box(0.03, 0.03, 0.46, iron, bevel=0.006).at(i * 1.245 + dx, 0.5, 0.7))
    cheek = [(0.41, 0.22), (0.98, 0.22), (0.98, 0.46), (0.41, 1.06)]
    cap = [(0.41, 1.06), (0.98, 0.46), (0.985, 0.485), (0.415, 1.085)]
    for sx in (-1, 1):
        for x, w, k in ((2.925, 0.09, 1), (1.92, 0.08, 2)):
            ps.append(toned(prism_x(cheek, sx * x - w / 2, sx * x + w / 2, dark), k + sx))
            ps.append(prism_x(cap, sx * x - w / 2 - 0.01, sx * x + w / 2 + 0.01, dark).tone(0.88))
        for i, x in enumerate((2.19, 2.65)):
            ps.append(stone(0.455, 0.2, 0.06, dark, 7 + sx + i * 3, bevel=0.012).at(sx * x, 0.32, 0.95))
        ps.append(box(0.96, 0.035, 0.08, iron, bevel=0.006).at(sx * 2.42, 0.437, 0.95))
        for dx in (-0.4, -0.13, 0.13, 0.4):
            ps.append(rivet(sx * 2.42 + dx, 0.437, 0.99, 0.02, stud_iron))
    return ps


def bigbin_fill(level, left, base, lump):
    """What lies in a bin of the large stone furnace (1 a little, 3 full)."""
    back, front = (0.44, 0.66, 0.9)[level - 1], (0.29, 0.35, 0.45)[level - 1]
    ps = heap(LBIN[0], LBIN[1], 0.412, 0.915, 0.22, back, front, base, lump, 2 + level, 6, level + (5 if left else 0), 0.035)
    return each(ps, lambda g: g.scale(-1, 1, 1)) if left else ps


def bigblocks_of(n):
    """Blocks of stone on the slab of the large furnace: before all three mouths, and then a second row on the first."""
    spots = []
    for up in (0, 1):
        for q in range(8 if not up else 4):
            for i in (0, -1, 1):
                x = ((q % 4) - 1.5) * 0.25 if not up else ((q % 2) - 0.5) * 0.26 + 0.02
                z = (0.6 if (q // 4 if not up else q // 2) == 0 else 0.82) + (0 if not up else -0.005)
                spots.append((i * 1.245 + x, up, z))
    ps = []
    for i in range(n):
        x, up, z = spots[i]
        g = box(0.2, 0.15, 0.2, Skin(DRESSED_TONES[i % 3], rough=0.9), bevel=0.016)
        g.tint(0x3f4043, 0.3, lambda v: tri((v[:, 0] * 0.6 + v[:, 1] + v[:, 2] * 0.4) * 150))
        ps.append(g.rot('y', (rr(i, 3) - 0.5) * 0.2).at(x + (rr(i, 4) - 0.5) * 0.03, 0.572 + up * 0.152, z))
    return ps


# ---- the gold furnace -------------------------------------------------------------------------------------------------------

GZ = -0.62
TROUGH_X, TROUGH_Z = 1.38, 1.5
CAST_Z, CAST_Y = 1.64, 0.79


def gold_pieces(lit):
    """Four cells by four, and eight high. An eight-sided tower of stone that draws in by courses to a flared crown,
    with a buttress against each slanting face and bands of gold let into it. Before it, a porch of stone over the
    hearth: a crucible stands in there over the fire, and the gold runs from its lip down a spout to the casting
    table. Coal lies in the trough to the left as one faces it, gold ore in the one to the right."""
    F = fires(lit)
    work = lit == WORKING
    leaf = Skin(0xe2a620, metal=0.92, rough=0.3, glow=0.6 if work else 0.22)
    melt = Skin(0xffc83a, glow=2.4, edge=0, ao=0) if work else Skin(0x4a3a18, metal=0.6, rough=0.6)
    ps = []

    def O(rows, sk, caps='none'):
        return octl(rows, sk, GZ, caps)

    def on_face(pieces, turn, out, y):
        return turned(pieces, turn, y=y, z=GZ, far=out)

    # The floor of it: a slab, paved where it is not built on.
    ps += floor(3.96, 3.96, 0.26, 4, 4, skip=((1, 0), (2, 0), (1, 1), (2, 1)))
    # The tower. A foot course; four courses of the great drum, each standing in from the last; a cornice; the
    # lesser drum; a second cornice; the flue; and the crown, which flares.
    oct_course(ps, 1.47, 0.26, 0.36, GZ, dark, 0, n=2)
    for k, (r, y, h) in enumerate(((1.4, 0.62, 0.68), (1.31, 1.3, 0.75), (1.22, 2.05, 0.75), (1.13, 2.8, 0.7))):
        oct_course(ps, r, y, h, GZ, body.but(ao=0.5), k + 1, n=2)
    ps.append(O([(1.1, 3.44), (1.2, 3.5), (1.2, 3.72), (1.0, 3.76)], dark))
    for k, (r, y) in enumerate(((0.945, 3.72), (0.915, 4.28), (0.885, 4.84))):
        oct_course(ps, r, y, 0.56, GZ, body, k + 6, n=1)
    ps.append(O([(0.86, 5.36), (0.95, 5.41), (0.95, 5.58), (0.78, 5.62)], dark))
    for k, (r, y) in enumerate(((0.72, 5.58), (0.68, 6.05), (0.64, 6.52))):
        oct_course(ps, r, y, 0.48, GZ, body, k + 9, n=1, t=0.1)
    ps.append(O([(0.62, 6.98), (0.88, 7.32), (0.88, 7.52), (0.7, 7.54), (0.7, 7.74), (0.58, 7.74)], dark))
    throat = O([(0.5, 7.42), (0.58, 7.74)], Skin(0x8a2a08, glow=0.6, edge=0, ao=0) if work else soot)
    throat.f = [tuple(reversed(q)) for q in throat.f]
    ps.append(throat)
    ps.append(O([(0.5, 7.42), (0.5, 7.43)], Skin(0xffa53a, glow=1.5, edge=0, ao=0) if work else soot, 'top'))
    # Gold let into the two cornices, and into the lip of the crown.
    for r, y0, y1 in ((1.212, 3.57, 3.66), (0.962, 5.45, 5.53), (0.892, 7.38, 7.46)):
        ps.append(O([(r - 0.012, y0 - 0.01), (r, y0), (r, y1), (r - 0.012, y1 + 0.01)], leaf))
    # Iron bands where the courses of the great drum meet.
    for r, y in ((1.345, 1.3), (1.255, 2.05), (1.165, 2.8)):
        ps.append(O([(r - 0.012, y - 0.05), (r, y - 0.04), (r, y + 0.04), (r - 0.012, y + 0.05)], iron))
        for turn in (0, X90, -X90, PI):
            ps += on_face([rivet(x, 0, 0, 0.02, stud_iron) for x in (-0.3, 0, 0.3)], turn, r * C8, y)

    # A buttress against each slanting face: in three stages, each standing in from the one under it, on a foot.
    def P_(pts, w, sk, seed):
        return toned(prism_x(pts, -w / 2, w / 2, sk), seed)

    for i, turn in enumerate((PI / 4, -PI / 4, 3 * PI / 4, -3 * PI / 4)):
        b = [
            stone(0.56, 0.3, 0.86, dark, 60 + i, bevel=0.022).at(0, 0.41, 1.43),
            P_([(1.0, 0.5), (1.84, 0.5), (1.68, 1.3), (1.56, 1.5), (1.0, 1.5)], 0.5, dark, 70 + i),
            P_([(1.0, 1.49), (1.555, 1.49), (1.42, 2.5), (1.3, 2.7), (1.0, 2.7)], 0.46, dark, 80 + i),
            P_([(1.0, 2.69), (1.295, 2.69), (1.22, 3.35), (1.04, 3.56), (1.0, 3.56)], 0.42, dark, 90 + i),
        ]
        ps += on_face(b, turn, 0, 0)
        # A cap of gold on the head of each.
        ps += on_face([box(0.48, 0.06, 0.2, leaf, bevel=0.012)], turn, 1.14, 3.6)

    # Vents: in the flanks and the back of the great drum, and smaller ones high in the lesser.
    for turn in (X90, -X90, PI):
        ps += on_face(vent(0.56, 0.42, F['fire'], 5), turn, 1.31 * C8, 1.66)
        ps += on_face(vent(0.34, 0.26, F['hot'], 3), turn, 0.915 * C8, 4.5)
    # The old writing, in gold, round the lesser drum: a sign on each face that looks forward.
    for turn in (0, PI / 4, -PI / 4):
        sign = [
            box(0.2, 0.2, 0.03, leaf, bevel=0.008).rot('z', PI / 4).at(0, 4.55, 0.915 * C8),
            box(0.05, 0.42, 0.036, leaf, bevel=0.008).at(0, 4.55, 0.915 * C8),
            box(0.3, 0.045, 0.03, leaf, bevel=0.008).at(0, 4.08, 0.945 * C8),
            box(0.3, 0.045, 0.03, leaf, bevel=0.008).at(0, 5.02, 0.885 * C8),
        ]
        ps += on_face(sign, turn, 0, 0)

    # The porch over the hearth: two piers, an arch between them with a keystone of gold, and a roof of slabs.
    for s in (-1, 1):
        for k in range(3):
            ps.append(stone(0.27, 0.68, 0.68, body, 100 + k * 2 + s, bevel=0.016).at(s * 0.635, 0.26 + 0.343 + k * 0.687, 0.84))
    ps += arch(0, 1.5, 1.12, 0.98, 0.2, 0.16, 0.26, dark, 9, key=leaf, seed=110)
    n = 6
    for s in (-1, 1):
        pts = [(0.0, 2.32), (0.0, 2.16)] + [(s * math.sin(i / n * X90) * 0.66, 1.5 + math.cos(i / n * X90) * 0.66) for i in range(1, n + 1)] + [(s * 0.77, 1.5), (s * 0.77, 2.32)]
        ps.append(toned(prism(pts, 0.12, body), 120 + s).at(0, 0, 1.05))
    ps.append(stone(1.62, 0.16, 0.76, dark, 123, bevel=0.016).at(0, 2.4, 0.85))
    for i in range(3):
        ps.append(stone(0.495, 0.1, 0.66, body, 124 + i, bevel=0.014).at((i - 1) * 0.5, 2.53, 0.83))
    # Within: the back of the hearth, black with soot and red where the fire is against it; the fire on its bed,
    # tongues of it standing up the back and round the crucible; and the crucible on a block over it.
    ps.append(box(1.0, 2.06, 0.03, Skin(0x3a1206, glow=0.5, edge=0, ao=0.6) if work else Skin(0x260b04, glow=0.28, edge=0, ao=0.6) if lit else soot).at(0, 1.29, 0.72))
    if work:
        m = 8
        glow = [(-0.45, 0.4), (0.45, 0.4)] + [(math.cos(i / m * PI) * 0.45, 1.01 + math.sin(i / m * PI) * 0.28) for i in range(m + 1)]
        ps.append(prism(glow, 0.01, Skin(0xc8380a, glow=1.15, edge=0, ao=0)).at(0, 0, 0.736).tint(0x3a1206, 0.9, lambda v: (v[:, 1] - 0.75) / 0.55))
    ps.append(box(1.0, 0.14, 0.46, bed).at(0, 0.33, 0.95))
    ps.append(stone(0.44, 0.34, 0.36, dark, 130, bevel=0.016).at(0, 0.57, 0.95))
    for i in range(12):
        side = -1 if i % 2 else 1
        ps.append(ember(i + 11, lit, 1.1).at(side * (0.27 + rr(i, 2) * 0.16), 0.42 + rr(i, 8) * 0.02, 0.8 + (i // 2) * 0.066))
    if work:
        for fx, fz, fs in ((-0.36, 0.84, 1.5), (0.36, 0.85, 1.35), (-0.2, 0.8, 1.8), (0.19, 0.8, 1.7), (-0.42, 0.93, 2.3), (0.42, 0.95, 2.0), (-0.3, 1.04, 0.8), (0.32, 1.05, 0.9)):
            ps.append(flame(fx, 0.4, fz, fs, F['fire'], lean=-fx * 3))
    pot = Skin(0x2b2d33, metal=0.75, rough=0.55)
    ps.append(loft([(0, 0.15, 0.15), (0.1, 0.29, 0.29), (0.32, 0.33, 0.33), (0.335, 0.325, 0.325), (0.335, 0.3, 0.3)], pot, seg=12, steps=1, caps='bottom').soft(50).at(0, 0.74, 0.95))
    inside = loft([(0.24, 0.285, 0.285), (0.335, 0.3, 0.3)], pot.but(c=0x3a2a1c if work else 0x1c1d20, edge=0), seg=12, steps=1, caps='none')
    inside.f = [tuple(reversed(q)) for q in inside.f]
    ps.append(inside.at(0, 0.74, 0.95))
    ps.append(torus(0.325, 0.022, iron, seg=12, sides=4).at(0, 0.95, 0.95))
    ps.append(cyl(0.288, 0.288, 0.012, melt, seg=12).at(0, 1.0, 0.95))
    ps.append(box(0.12, 0.03, 0.08, pot, bevel=0.008).rot('x', 0.3).at(0, 1.062, 1.265))
    # An iron fender across the mouth of the porch, low down.
    ps.append(box(1.0, 0.05, 0.05, iron, bevel=0.01).at(0, 0.5, 1.15))
    for s in (-1, 0, 1):
        ps.append(box(0.04, 0.24, 0.04, iron).at(s * 0.36, 0.38, 1.15))
    # The spout: an iron channel from the lip of the crucible down to the casting table.
    spout = [box(0.1, 0.02, 0.46, iron), box(0.02, 0.045, 0.46, iron).at(-0.05, 0.012, 0), box(0.02, 0.045, 0.46, iron).at(0.05, 0.012, 0)]
    if work:
        spout.append(box(0.06, 0.014, 0.45, melt).at(0, 0.014, 0))
    ps += each(spout, lambda g: g.rot('x', 0.46).at(0, 0.955, 1.42))
    # The casting table: a block of stone with a plate of iron on it, hollowed for the gold to set in.
    ps.append(stone(0.92, 0.5, 0.5, dark, 131, bevel=0.02).at(0, 0.51, CAST_Z))
    ps.append(box(0.82, 0.03, 0.42, iron_d, bevel=0.006).at(0, CAST_Y - 0.015, CAST_Z))
    for s in (-1, 1):
        ps.append(box(0.03, 0.035, 0.44, iron, bevel=0.006).at(s * 0.425, CAST_Y, CAST_Z))
    for x in (-0.26, 0, 0.26):
        for z in (-0.1, 0.1):
            ps.append(box(0.19, 0.004, 0.14, Skin(0x15171b, metal=0.6, rough=0.7, edge=0)).at(x, CAST_Y + 0.001, CAST_Z + z))

    # The troughs: stone, bound with iron, lower in front so that what lies in them is seen.
    for s in (-1, 1):
        x = s * TROUGH_X
        ps.append(box(0.8, 0.1, 0.66, dark.but(c=0x4c4944)).at(x, 0.31, TROUGH_Z))
        ps.append(stone(0.8, 0.52, 0.08, dark, 140 + s, bevel=0.012).at(x, 0.52, TROUGH_Z - 0.37))
        ps.append(stone(0.8, 0.3, 0.08, dark, 142 + s, bevel=0.012).at(x, 0.41, TROUGH_Z + 0.37))
        for e in (-1, 1):
            ps.append(toned(prism_x([(TROUGH_Z - 0.41, 0.26), (TROUGH_Z + 0.41, 0.26), (TROUGH_Z + 0.41, 0.56), (TROUGH_Z - 0.41, 0.78)], x + e * 0.44 - 0.04, x + e * 0.44 + 0.04, dark), 144 + s + e * 3))
        ps.append(box(0.98, 0.035, 0.095, iron, bevel=0.008).at(x, 0.565, TROUGH_Z + 0.37))
        for dx in (-0.36, -0.12, 0.12, 0.36):
            ps.append(rivet(x + dx, 0.565, TROUGH_Z + 0.417, 0.02, stud_iron))
    return ps


# ---- what lies in bins and troughs, and on slabs ------------------------------------------------------------------------


def heap(x0, x1, z0, z1, floor, back, front, base, lump, rows, cols, seed, sink):
    """A heap that is highest against the back (z0) and slopes down to the front: a body, so that nothing is seen
    through it, and lumps over its face."""
    ps = [prism_x([(z0, floor), (z1, floor), (z1, front - sink), (z0, back - sink)], x0, x1, Skin(base, rough=0.95, edge=0.3))]
    i = 0
    for a in range(rows):
        for b in range(cols):
            t, u = (a + 0.5) / rows, (b + 0.5) / cols
            g = lump(i).rot('y', rr(i + seed * 7, 3) * 6).rot('x', rr(i, 4) * 3)
            ps.append(g.at(x0 + 0.07 + u * (x1 - x0 - 0.14) + (rr(i + seed, 5) - 0.5) * 0.05, back + (front - back) * t - 0.02 + rr(i + seed, 6) * 0.02, z0 + 0.06 + t * (z1 - z0 - 0.12) + (rr(i + seed, 7) - 0.5) * 0.04))
            i += 1
    return ps


def rock_lump(i):
    return rock(0.16 + rr(i, 5) * 0.05, 0.12 + rr(i, 6) * 0.04, 0.14 + rr(i, 7) * 0.05, Skin(RAW[i % 5], rough=0.95, flat=True, vary=0.1), seed=i + 31, sub=1, rough=0.26)


def bin_fill(level, left, base, lump):
    """What lies in a bin of a furnace, as much as there is of it (1 a little, 3 full)."""
    back, front = (0.42, 0.6, 0.8)[level - 1], (0.29, 0.35, 0.44)[level - 1]
    ps = heap(0.465, 0.895, 0.412, 0.915, 0.22, back, front, base, lump, 2 + level, 3, level + (5 if left else 0), 0.035)
    return each(ps, lambda g: g.scale(-1, 1, 1)) if left else ps


def trough_fill(side, level, base, lump):
    """What lies in a trough of the gold furnace (1 a little, 3 full)."""
    back, front = (0.44, 0.55, 0.7)[level - 1], (0.39, 0.45, 0.54)[level - 1]
    x = side * TROUGH_X
    return heap(x - 0.4, x + 0.4, TROUGH_Z - 0.33, TROUGH_Z + 0.33, 0.36, back, front, base, lump, 2 + level, 5, level * 3 + side, 0.03)


def bars_of(n):
    """Bars of iron on the slab: side by side, then a second row over the gaps, then one on top."""
    at_ = ((0.7, 0), (0.57, 0), (0.83, 0), (0.635, 1), (0.765, 1), (0.7, 2))
    ps = []
    for i in range(n):
        g = box(0.5, 0.07, 0.112, Skin(0x7a828e if i % 2 else 0x6a717c, metal=0.85, rough=0.38), bevel=0.01)
        g.warp(lambda v: np.stack([v[:, 0] * (1 - 0.1 * (v[:, 1] + 0.035) / 0.07), v[:, 1], v[:, 2] * (1 - 0.28 * (v[:, 1] + 0.035) / 0.07)], axis=1))
        ps.append(g.rot('y', (rr(i, 3) - 0.5) * 0.12).at((rr(i, 4) - 0.5) * 0.05, 0.535 + at_[i][1] * 0.07, at_[i][0]))
        ps.append(box(0.3, 0.004, 0.03, Skin(0x4a5059, metal=0.85, rough=0.5, edge=0)).rot('y', (rr(i, 3) - 0.5) * 0.12).at((rr(i, 4) - 0.5) * 0.05, 0.57 + at_[i][1] * 0.07, at_[i][0]))
    return ps


def blocks_of(n):
    """Blocks of stone, set down in rows. (The game makes them pale.)"""
    at_ = ((-0.2, 0, 0.6), (0.02, 0, 0.61), (0.23, 0, 0.6), (-0.19, 0, 0.82), (0.03, 0, 0.81), (0.24, 0, 0.82), (-0.09, 1, 0.61), (0.13, 1, 0.6), (-0.08, 1, 0.81))
    ps = []
    for i in range(n):
        g = box(0.2, 0.15, 0.2, Skin(DRESSED_TONES[i % 3], rough=0.9), bevel=0.016)
        g.tint(0x3f4043, 0.3, lambda v: tri((v[:, 0] * 0.6 + v[:, 1] + v[:, 2] * 0.4) * 150))
        ps.append(g.rot('y', (rr(i, 3) - 0.5) * 0.2).at(at_[i][0], 0.572 + at_[i][1] * 0.152, at_[i][2]))
    return ps


def cast_nuggets(n):
    """Nuggets on the casting table: in two rows, and then a second layer on the first."""
    spots = ((-0.26, 0, -0.09), (0.0, 0, -0.1), (0.26, 0, -0.09), (-0.27, 0, 0.1), (-0.01, 0, 0.11), (0.25, 0, 0.1), (-0.13, 1, -0.01), (0.13, 1, 0.0), (-0.14, 1, 0.12), (0.0, 2, 0.04))
    return [carry.nugget(i).rot('y', rr(i, 3) * 6).at(spots[i][0], CAST_Y + 0.045 + spots[i][1] * 0.075, CAST_Z + spots[i][2]) for i in range(n)]


# ---- the mint ----------------------------------------------------------------------------------------------------------------

TOP = 0.91
PRESS_X, PRESS_Z = 0.15, -0.05
TRAY_X, CHEST_X, CHEST_Z = -2.2, 2.05, 0.02


def coin_skin(i):
    return Skin((0xffd04a, 0xf6b21a, 0xe9a418)[i % 3], metal=0.95, rough=0.26, glow=0.22)


def coin(i, h=0.012):
    return loft([(-h / 2, 0.045, 0.045), (h / 2, 0.045, 0.045)], coin_skin(i), seg=6, steps=1, caps='top')


def grain(p, axis=0, k=40):
    return p.tint(0x3a2a18, 0.45, lambda v: tri(v[:, axis] * k + v[:, (axis + 1) % 3] * 3) * 0.8)


def mint_pieces():
    """Six cells wide, two deep, two high. A long counter of oak on trestles of stone, against a low wall: at the
    left as one faces it a tray for the nuggets; then the block they are beaten flat on, and cut into blanks; in the
    middle the press, a screw in a frame of stone and iron that drives the die down (its arm, which swings, is
    `mintArm`); and at the right the chest the coin falls into."""
    gold = Skin(0xf6b21a, metal=0.95, rough=0.28, glow=0.18)
    leaf = Skin(0xe2a620, metal=0.92, rough=0.3, glow=0.24)
    ps = floor(5.96, 1.96, 0.14, 6, 2, t=0.06)
    # The wall behind: a low course of great stones, two courses of blocks over it, a coping, and four piers that
    # divide it; a band of gold runs along it.
    for i in range(4):
        ps.append(stone(1.47, 0.65, 0.24, body, 3 + i, bevel=0.014).at(-2.2125 + i * 1.475, 0.465, -0.85))
    ps.append(box(5.88, 0.64, 0.2, joint).at(0, 1.115, -0.85))
    ps += turned(row(-2.95, 2.95, 0.79, 0.325, 0.1, 9, 21, body), 0, far=-0.83)
    ps += turned(row(-2.95, 2.95, 1.115, 0.325, 0.1, 9, 22, body, off=0.5), 0, far=-0.83)
    ps += turned(row(-2.95, 2.95, 0.79, 0.65, 0.1, 6, 23, body), PI, far=0.87)
    for s in (-1, 1):
        ps += turned(row(-0.12, 0.12, 0.79, 0.65, 0.1, 1, 24, body, gap=0.0), s * X90, z=-0.85, far=2.85)
    for i in range(4):
        ps.append(stone(1.48, 0.1, 0.32, dark, 8 + i, bevel=0.014).at(-2.235 + i * 1.49, 1.49, -0.83))
    for i, x in enumerate((-2.86, -0.95, 0.95, 2.86)):
        ps.append(stone(0.2, 1.3, 0.1, dark, 13 + i, bevel=0.014).at(x, 0.79, -0.7))
        ps.append(stone(0.26, 0.08, 0.16, dark, 17 + i, bevel=0.014).at(x, 1.4, -0.69))
    for x0, x1 in ((-2.75, -1.06), (-0.84, -0.1), (0.4, 0.84), (1.06, 2.75)):
        ps.append(box(x1 - x0, 0.06, 0.024, leaf, bevel=0.006).at((x0 + x1) / 2, 1.32, -0.722))
    # The counter: trestles of stone, a thick top of four planks, and a rail to rest a foot on.
    for i, x in enumerate((-2.5, -0.85, 0.85, 2.5)):
        ps.append(stone(0.26, 0.64, 0.92, body, 30 + i, bevel=0.02).at(x, 0.46, -0.08))
    for i in range(4):
        ps.append(grain(box(5.6, 0.13, 0.283, oak, bevel=0.014).tone(0.92 + (i * 5 % 4) * 0.05), 0, 9 + i * 3).at(0, TOP - 0.065, -0.5075 + i * 0.285))
    ps.append(box(5.0, 0.07, 0.08, oak_d, bevel=0.012).at(0, 0.3, 0.3))

    # The tray for the nuggets: stone, shallow.
    ps.append(box(0.84, 0.05, 0.72, dark.but(c=0x5a5650)).at(TRAY_X, TOP + 0.025, 0))
    for s in (-1, 1):
        ps.append(stone(0.05, 0.13, 0.72, dark, 40 + s, bevel=0.01).at(TRAY_X + s * 0.395, TOP + 0.065, 0))
        ps.append(stone(0.74, 0.13, 0.05, dark, 42 + s, bevel=0.01).at(TRAY_X, TOP + 0.065, s * 0.335))
    # The beating block: an anvil on a stump of stone, a strip of gold drawn out across it, the hammer by it.
    AX = -1.42
    ps.append(stone(0.36, 0.18, 0.32, body, 45, bevel=0.016).at(AX, TOP + 0.09, -0.05))
    ps.append(box(0.44, 0.08, 0.18, steel, bevel=0.012).at(AX, TOP + 0.22, -0.05))
    ps.append(box(0.26, 0.05, 0.14, steel.but(c=0x5a616c), bevel=0.01).at(AX, TOP + 0.185, -0.05))
    ps.append(cone(0.07, 0.22, steel, seg=8).rot('z', X90).scale(1, 0.6, 1).at(AX - 0.31, TOP + 0.226, -0.05))
    ps.append(box(0.62, 0.012, 0.085, gold, bevel=0.004).rot('y', 0.2).at(AX + 0.08, TOP + 0.268, -0.05))
    ps.append(cyl(0.02, 0.024, 0.34, oak, seg=6).rot('z', 1.25).rot('y', -0.5).at(-1.08, TOP + 0.045, 0.3))
    ps.append(box(0.15, 0.09, 0.09, iron, bevel=0.014).rot('y', -0.5).at(-0.94, TOP + 0.05, 0.38))
    # The cutter: a block with a hole in it, the punch standing in the hole, and the blanks it has cut in a row.
    ps.append(box(0.26, 0.1, 0.26, iron_d, bevel=0.014).at(-0.62, TOP + 0.05, -0.18))
    ps.append(cyl(0.035, 0.035, 0.3, steel, seg=7).at(-0.62, TOP + 0.24, -0.18))
    ps.append(cyl(0.055, 0.055, 0.03, iron, seg=7, bevel=0.006).at(-0.62, TOP + 0.4, -0.18))
    for i in range(6):
        ps.append(coin(i).rot('x', (rr(i, 2) - 0.5) * 0.3).at(-0.7 + i * 0.075, TOP + 0.008, 0.22 + (rr(i, 3) - 0.5) * 0.08))

    # The press: a block with the lower die in it, two posts of stone bound in iron, and the head the screw runs in.
    px, pz = PRESS_X, PRESS_Z
    ps.append(stone(0.56, 0.16, 0.5, body, 50, bevel=0.016).at(px, TOP + 0.08, pz))
    ps.append(cyl(0.075, 0.085, 0.06, steel, seg=10, bevel=0.008).at(px, TOP + 0.19, pz))
    ps.append(coin(1).at(px, TOP + 0.226, pz))
    for s in (-1, 1):
        ps.append(stone(0.15, 0.62, 0.22, body, 51 + s, bevel=0.014).at(px + s * 0.37, TOP + 0.31, pz))
        for y in (0.2, 0.5):
            ps.append(box(0.17, 0.035, 0.24, iron, bevel=0.006).at(px + s * 0.37, TOP + y, pz))
            ps.append(rivet(px + s * 0.37, TOP + y, pz + 0.12, 0.02, stud_iron))
    ps.append(box(0.96, 0.13, 0.28, iron_d, bevel=0.016).at(px, TOP + 0.685, pz))
    for s in (-1, 1):
        ps.append(cyl(0.035, 0.035, 0.03, iron, seg=6).at(px + s * 0.37, TOP + 0.76, pz))
    ps.append(cyl(0.095, 0.11, 0.07, iron, seg=8, bevel=0.008).at(px, TOP + 0.785, pz))
    # A chute of oak that the struck coin slides down, into the chest.
    for g in [box(0.9, 0.02, 0.17, oak_d), box(0.9, 0.05, 0.02, oak).at(0, 0.02, 0.085), box(0.9, 0.05, 0.02, oak).at(0, 0.02, -0.085)]:
        ps.append(g.rot('z', -0.12).at(px + 0.82, TOP + 0.15, pz + 0.04))
    ps.append(box(0.04, 0.2, 0.2, oak_d, bevel=0.008).at(px + 0.72, TOP + 0.07, pz + 0.04))

    # The chest: oak bound with iron, its lid thrown back against the wall.
    cw, cd, ch = 1.0, 0.66, 0.42
    ps.append(box(cw - 0.02, 0.05, cd - 0.02, oak_d).at(CHEST_X, TOP + 0.025, CHEST_Z))
    for s in (-1, 1):
        ps.append(grain(box(0.05, ch, cd, oak, bevel=0.01), 1, 60).at(CHEST_X + s * (cw / 2 - 0.025), TOP + ch / 2, CHEST_Z))
        ps.append(grain(box(cw - 0.1, ch, 0.05, oak, bevel=0.01), 1, 60).at(CHEST_X, TOP + ch / 2, CHEST_Z + s * (cd / 2 - 0.025)))
    for x in (-0.3, 0.3):
        ps.append(box(0.07, ch + 0.01, 0.02, iron, bevel=0.005).at(CHEST_X + x, TOP + ch / 2, CHEST_Z + cd / 2 + 0.006))
        for y in (0.08, 0.34):
            ps.append(rivet(CHEST_X + x, TOP + y, CHEST_Z + cd / 2 + 0.016, 0.02, stud_iron))
    ps.append(box(0.14, 0.12, 0.03, iron, bevel=0.008).at(CHEST_X, TOP + ch - 0.1, CHEST_Z + cd / 2 + 0.012))
    lid = [grain(box(cw, 0.05, cd, oak, bevel=0.012), 0, 30).at(0, 0, -cd / 2)]
    for x in (-0.3, 0.3):
        lid.append(box(0.07, 0.07, cd + 0.02, iron, bevel=0.005).at(x, 0, -cd / 2))
    ps += each(lid, lambda g: g.rot('x', 0.52).at(CHEST_X, TOP + ch + 0.035, CHEST_Z - cd / 2 + 0.01))

    # On the wall: the dies and punches hung in a row, a pair of scales on a shelf, coin told out in stacks on
    # another, and between them, behind the press, the great seal that every coin is struck with.
    ps.append(box(1.5, 0.04, 0.05, oak_d, bevel=0.008).at(-1.9, 1.22, -0.7))
    for i in range(7):
        x, ln = -2.5 + i * 0.2, 0.2 + rr(i, 1) * 0.14
        ps.append(box(0.03, ln, 0.03, steel if i % 3 == 0 else iron).at(x, 1.2 - ln / 2, -0.68))
        ps.append(box(0.055, 0.045, 0.05, iron if i % 2 else steel, bevel=0.008).at(x, 1.2 - ln, -0.68))
    for x0, x1 in ((-0.74, -0.14), (0.44, 0.9)):
        ps.append(box(x1 - x0, 0.045, 0.24, oak, bevel=0.008).at((x0 + x1) / 2, 1.12, -0.62))
        for x in (x0 + 0.06, x1 - 0.06):
            ps.append(box(0.04, 0.2, 0.04, oak_d).rot('x', 0.75).at(x, 1.02, -0.6))
    # The scales: a post, a beam, and a pan hung from either end of it.
    SX = -0.44
    ps.append(cyl(0.02, 0.05, 0.3, brass, seg=6).at(SX, 1.29, -0.6))
    ps.append(box(0.5, 0.022, 0.022, brass).rot('z', 0.09).at(SX, 1.43, -0.6))
    for s in (-1, 1):
        y = 1.43 + s * 0.022
        ps.append(box(0.008, 0.16, 0.008, brass).at(SX + s * 0.24, y - 0.08, -0.6))
        ps.append(cyl(0.085, 0.06, 0.02, brass, seg=8).at(SX + s * 0.24, y - 0.17, -0.6))
    ps.append(carry.nugget(3, 0.5).at(SX - 0.24, 1.275, -0.6))
    for i in range(5):
        h = 0.05 + ((i * 3) % 4) * 0.035
        ps.append(coin(i, h).at(0.5 + i * 0.085, 1.143 + h / 2, -0.6 + (i % 2) * 0.04))
    seal = [
        cyl(0.24, 0.24, 0.04, leaf, seg=16, bevel=0.01).rot('x', X90),
        cyl(0.19, 0.19, 0.05, Skin(0xc8901a, metal=0.9, rough=0.4), seg=16).rot('x', X90).at(0, 0, 0.003),
        box(0.18, 0.18, 0.03, leaf, bevel=0.008).rot('z', PI / 4).at(0, 0, 0.022),
        box(0.045, 0.32, 0.036, leaf, bevel=0.008).at(0, 0, 0.024),
    ]
    ps += each(seal, lambda g: g.at(px, 1.14, -0.712))
    return ps


def mint_arm_pieces():
    """The part of the press that moves, about the line its screw turns on, with the top of the screw at the origin:
    the screw, the ram and the upper die at the foot of it, and across its head the arm, weighted with a ball of
    iron at either end, that is swung to drive it down."""
    ps = [cyl(0.038, 0.038, 0.58, steel, seg=8).at(0, -0.29, 0)]
    # The thread of it.
    turns, n = 7, 8
    path = [(math.cos(i / n * math.tau) * 0.043, -0.06 - i / (turns * n) * 0.4, math.sin(i / n * math.tau) * 0.043) for i in range(turns * n + 1)]
    ps.append(tube(path, 0.013, iron, sides=3, steps=1, up=(0, 1, 0)))
    ps.append(box(0.17, 0.09, 0.17, iron, bevel=0.012).at(0, -0.535, 0))
    ps.append(cyl(0.065, 0.06, 0.05, steel, seg=10).at(0, -0.6, 0))
    ps.append(box(1.5, 0.05, 0.07, iron, bevel=0.012).at(0, 0, 0))
    ps.append(cyl(0.075, 0.075, 0.07, iron_d, seg=8, bevel=0.01).at(0, 0.02, 0))
    ps.append(cyl(0.035, 0.035, 0.03, steel, seg=6).at(0, 0.065, 0))
    for s in (-1, 1):
        ps.append(ball(0.095, Skin(0x25282e, metal=0.8, rough=0.45), sub=2).soft(60).at(s * 0.78, 0, 0))
        ps.append(cyl(0.05, 0.05, 0.03, iron, seg=8).rot('z', X90).at(s * 0.675, 0, 0))
        ps.append(cyl(0.018, 0.018, 0.2, oak_d, seg=6).at(s * 0.6, -0.12, 0))
        ps.append(cyl(0.026, 0.026, 0.03, oak_d, seg=6).at(s * 0.6, -0.215, 0))
    return ps


def mint_nuggets(n):
    spots = ((-0.2, -0.14), (0.14, -0.1), (-0.05, 0.14), (0.24, 0.16), (-0.26, 0.1), (0.02, -0.2))
    return [carry.nugget(i + 2).rot('y', rr(i, 3) * 6).at(TRAY_X + spots[i][0], TOP + 0.095 + (0.06 if i > 3 else 0), spots[i][1]) for i in range(n)]


def mint_coins(lv):
    """Coin in the chest: a heap that rises with what is in it, loose coin over it; and when it is full, over the rim
    and on to the counter."""
    h = (0.07, 0.16, 0.26, 0.36, 0.47)[lv]
    w, d = 0.88, 0.54
    y0 = TOP + 0.05
    # How high it lies at its edge, how high at its middle, and how much of the chest the mound takes up.
    base, peak, k = (h, h, 0.8) if lv < 2 else (h, h + 0.07, 0.8) if lv < 4 else (0.36, 0.56, 1.0)

    def top(dx, dz):
        return base + (peak - base) * max(0.0, 1 - math.hypot(dx / (w / 2 * k), dz / (d / 2 * k)))

    rings = [(y0, w / 2, d / 2, 0, 0, 8), (y0 + base, w / 2, d / 2, 0, 0, 8)]
    if peak > base:
        rings += [(y0 + base, w / 2 * k, d / 2 * k), (y0 + (base + peak) / 2, w / 4 * k, d / 4 * k), (y0 + peak, 0.02, 0.012)]
    ps = [loft(rings, Skin(0xd9960f, metal=0.9, rough=0.35, glow=0.14), seg=12, steps=1, caps='top').soft(20).at(CHEST_X, 0, CHEST_Z)]
    rng = np.random.default_rng(lv + 3)
    for i in range(20 + lv * 5):
        dx, dz = (rng.random() - 0.5) * (w - 0.12), (rng.random() - 0.5) * (d - 0.12)
        g = coin(i).rot('x', (rng.random() - 0.5) * 0.9).rot('z', (rng.random() - 0.5) * 0.9).rot('y', rng.random() * 3)
        ps.append(g.at(CHEST_X + dx, y0 + top(dx, dz) + 0.014, CHEST_Z + dz))
    if lv == 4:
        for i in range(9):
            ps.append(coin(i + 3).rot('x', (rr(i, 7) - 0.5) * 0.3).at(CHEST_X - 0.6 - rng.random() * 0.3, TOP + 0.008 + (i % 3 == 0) * 0.012, CHEST_Z + 0.42 + (rng.random() - 0.5) * 0.14))
    return ps


# ---- all of it ------------------------------------------------------------------------------------------------------------


# ---- the fire bowl ----------------------------------------------------------------------------------------------------------

BOWL_RIM = 0.9  # how high the rim of the bowl stands
BOWL_R = 0.93  # and how far out from its middle
BOWL_BED = 0.8  # the top of what lies in it


def bowl_strap(a, sk):
    """A strap of iron from the foot up under the dish to its rim, on the side that looks the way `a` turns."""
    c, s = math.cos(a), math.sin(a)
    line = ((0.5, 0.235), (0.43, 0.3), (0.385, 0.44), (0.42, 0.535), (0.6, 0.605), (0.78, 0.71), (0.905, 0.83), (0.955, 0.915))
    ps = [tube([(c * r, y, s * r) for r, y in line], 0.05, sk, sides=4, steps=2, squash=0.35, up=(-s, 0, c))]
    for r, y in ((0.47, 0.268), (0.4, 0.49), (0.69, 0.655), (0.93, 0.87)):
        ps.append(ball(0.026, Skin(0x565b66, metal=0.85, rough=0.4), sub=1).at(c * (r + 0.022), y - 0.012, s * (r + 0.022)))
    return ps


def billet(i, L, r, lit):
    """A billet of wood in the fire, lying along x about its middle: burnt black and cracked - and, where the fire
    has it, the red of the coals on its under side."""
    sk = Skin(0x0f0d0b, rough=1.0, flat=True, vary=0.25, edge=0.15)
    p = loft([(-L / 2, r * 0.7, r * 0.7), (-L / 2 + 0.05, r, r * 0.94), (-L * 0.12, r * 1.06, r), (L * 0.2, r * 0.94, r * 1.02), (L / 2 - 0.05, r * 0.9, r * 0.86), (L / 2, r * 0.6, r * 0.6)], sk, seg=6, steps=1, turn=rr(i, 4) * 3)
    p.rot('z', -X90)
    if lit:
        p.tint(0xd8440e, 0.8, lambda v: (-v[:, 1] / r - 0.1) * 0.9)
    else:
        p.tint(0x6f6d69, 0.22, lambda v: (v[:, 1] / r - 0.2) * 1.2)
    return p


def tongue(x, y, z, s, sk, wide=1.5, lean=0.0):
    """A tongue of an open fire: as a furnace's, and broader in the foot."""
    return flame(0, 0, 0, s, sk, lean=lean).scale(wide, 1, wide).at(x, y, z)


def bowl_pieces(lit):
    """The fire bowl: two cells by two, and with its fire two high. A wide dish of black iron, hammered, on a short
    round foot - three straps riveted from the foot up under the dish to its rim - standing on a paved floor. It is
    heaped with coal, and billets laid across that. `lit`: 0 out - black coal, grey ash; 1 burning - the coal red and
    white, and the fire standing over it as high again as the bowl."""
    black = Skin(0x26282d, metal=0.75, rough=0.5, flat=True, vary=0.1)
    band = Skin(0x30333a, metal=0.8, rough=0.5)
    state = WORKING if lit else COLD
    F = fires(state)
    ps = floor(1.98, 1.98, 0.22, 2, 2)
    # The foot: a drum that stands on a broad ring, and a collar where the dish sits on it.
    ps.append(loft([(0.22, 0.56, 0.56), (0.265, 0.56, 0.56), (0.3, 0.44, 0.44), (0.47, 0.37, 0.37), (0.5, 0.42, 0.42), (0.545, 0.42, 0.42)], band, seg=16, steps=1, caps='none'))
    # The dish, hammered out of one sheet: shallow, and wider than a dwarf is tall.
    ps.append(loft([(0.52, 0.3, 0.3), (0.56, 0.5, 0.5), (0.63, 0.67, 0.67), (0.72, 0.8, 0.8), (0.82, 0.885, 0.885), (BOWL_RIM, BOWL_R, BOWL_R)], black, seg=20, steps=1, caps='bottom'))
    # Its rim, rolled over a hoop, and worn bright where hands and tongs have been at it.
    ps.append(torus(BOWL_R, 0.036, Skin(0x474b54, metal=0.85, rough=0.45), seg=20, sides=5).at(0, BOWL_RIM, 0))
    inner = loft([(BOWL_BED - 0.02, 0.84, 0.84), (BOWL_RIM, BOWL_R - 0.02, BOWL_R - 0.02)], soot, seg=20, steps=1, caps='none')
    inner.f = [tuple(reversed(q)) for q in inner.f]
    ps.append(inner)
    for k in range(3):
        ps += bowl_strap(PI / 2 + k * 2 * PI / 3, band)
    # What burns in it: a bed of coal to just under the rim, heaped towards the middle.
    floor_ = cyl(0.85, 0.85, 0.02, bed if not lit else Skin(0x6e1806, glow=0.5, edge=0, ao=0.3), seg=20).at(0, BOWL_BED - 0.01, 0)
    if not lit:
        floor_.tint(0x8d8b86, 0.5, lambda v: 1 - np.hypot(v[:, 0], v[:, 2]) / 0.5)
    ps.append(floor_)
    n = 0
    for ring, (rad, count, size, lift) in enumerate(((0.0, 1, 2.3, 0.2), (0.21, 6, 2.1, 0.15), (0.45, 10, 1.9, 0.08), (0.68, 14, 1.35, 0.02))):
        for j in range(count):
            a = (j + 0.5 * (ring % 2) + rr(n, 6) * 0.3) / count * 2 * PI
            rj = rad * (0.92 + rr(n, 7) * 0.16)
            # (At the edge of the bowl the coals are red, and no more: the white of it is in the middle.)
            ps.append(ember(n * 3 + ring, WAITING if lit and ring == 3 else state, size).at(math.cos(a) * rj, BOWL_BED + lift + rr(n, 8) * 0.03, math.sin(a) * rj))
            n += 1
    # Three billets across the heap, their inner ends up on one another: what gives the fire its height.
    for k in range(3):
        a = 0.5 + k * 2 * PI / 3
        ps.append(billet(k, 0.86, 0.075, lit).rot('z', 0.42).rot('y', -a).at(math.cos(a) * 0.27, BOWL_BED + 0.27, math.sin(a) * 0.27))
    if lit:
        hot, red = F['core'], F['fire']
        y = BOWL_BED + 0.16
        # The heart of it, three tongues wound about one another; a ring of lesser ones; and the small flames at the edge.
        for x, z, s, sk, w, lean in ((0.02, -0.03, 3.3, hot, 1.45, 1.6), (-0.15, 0.11, 2.5, red, 1.3, -3.0), (0.17, 0.08, 2.1, red, 1.25, 3.2), (0.0, -0.2, 1.8, hot, 1.2, -1.5)):
            ps.append(tongue(x, y + 0.02, z, s, sk, w, lean))
        for j in range(6):
            a = (j + 0.3) / 6 * 2 * PI
            ps.append(tongue(math.cos(a) * 0.42, y - 0.06, math.sin(a) * 0.42, 1.2 + rr(j, 11) * 0.7, red if j % 2 else hot, 1.15, lean=math.cos(a) * 3.6))
        for j in range(7):
            a = (j + 0.75) / 7 * 2 * PI
            ps.append(tongue(math.cos(a) * 0.66, BOWL_BED + 0.04, math.sin(a) * 0.66, 0.6 + rr(j, 12) * 0.4, red, 1.0, lean=math.cos(a) * 2))
    return ps


def makers():
    """Every part by name: what makes its pieces, and how it is shaded."""
    big = dict(ao=(0.5, 0.75), edge=0.35, ground=0.0)
    lie = dict(ao=(0.14, 0.55), edge=0.35)
    m = {}
    for lit in (COLD, WORKING, WAITING):
        m['forge%d' % lit] = (lambda lit=lit: forge_pieces(lit), big)
        m['kiln%d' % lit] = (lambda lit=lit: kiln_pieces(lit), big)
        m['bigkiln%d' % lit] = (lambda lit=lit: bigkiln_pieces(lit), big)
        m['gold%d' % lit] = (lambda lit=lit: gold_pieces(lit), dict(ao=(0.45, 0.6), edge=0.35, ground=0.0))
    for lit in (0, 1):
        m['bowl%d' % lit] = (lambda lit=lit: bowl_pieces(lit), dict(ao=(0.4, 0.7), edge=0.4, ground=0.0))
    m['mint'] = (mint_pieces, dict(ao=(0.5, 0.7), edge=0.35, ground=0.0))
    m['mintArm'] = (mint_arm_pieces, dict(ao=(0.2, 0.5), edge=0.4))
    for lv in (1, 2, 3):
        m['binCoal%d' % lv] = (lambda lv=lv: bin_fill(lv, True, 0x0e0f12, lambda i: carry.coal_lump(i, 1.0)), lie)
        m['binOre%d' % lv] = (lambda lv=lv: bin_fill(lv, False, 0x5e3320, carry.ore_lump), lie)
        m['binRock%d' % lv] = (lambda lv=lv: bin_fill(lv, False, 0x4a4948, rock_lump), lie)
        m['bigCoal%d' % lv] = (lambda lv=lv: bigbin_fill(lv, True, 0x0e0f12, lambda i: carry.coal_lump(i, 1.0)), lie)
        m['bigRock%d' % lv] = (lambda lv=lv: bigbin_fill(lv, False, 0x4a4948, rock_lump), lie)
        m['goldCoal%d' % lv] = (lambda lv=lv: trough_fill(-1, lv, 0x0e0f12, lambda i: carry.coal_lump(i, 1.0)), lie)
        m['goldOre%d' % lv] = (lambda lv=lv: trough_fill(1, lv, 0x4c4840, carry.gold_lump), lie)
    for k, n in enumerate((1, 2, 3, 5, 6)):
        m['bars%d' % k] = (lambda n=n: bars_of(n), dict(ao=(0.12, 0.5), edge=0.45, ground=0.497))
    for k, n in enumerate((1, 2, 4, 6, 9)):
        m['blocks%d' % k] = (lambda n=n: blocks_of(n), dict(ao=(0.12, 0.5), edge=0.45, ground=0.497))
    for k, n in enumerate((3, 7, 14, 24, 36)):
        m['bigBlocks%d' % k] = (lambda n=n: bigblocks_of(n), dict(ao=(0.12, 0.5), edge=0.45, ground=0.497))
    for k, n in enumerate((1, 2, 4, 7, 10)):
        m['goldNuggets%d' % k] = (lambda n=n: cast_nuggets(n), dict(ao=(0.12, 0.5), edge=0.4, ground=CAST_Y))
    for k, n in enumerate((1, 3, 6)):
        m['mintNuggets%d' % k] = (lambda n=n: mint_nuggets(n), dict(ao=(0.12, 0.5), edge=0.4, ground=TOP + 0.05))
    for lv in range(5):
        m['mintCoins%d' % lv] = (lambda lv=lv: mint_coins(lv), dict(ao=(0.12, 0.45), edge=0.35))
    return m


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    """Every part (or only those named), in the group `works`."""
    m = makers()
    if only is None:
        dskit.clear(GROUP)
    out = {}
    for name in (only or m):
        make, kw = m[name]
        out[name] = tris(part('works.' + name, make(), group=GROUP, **kw))
    return out


def close(names, path, mid, rad, view=(0.3, 0.4, 1.0), size=1000):
    """A picture as `dskit.shot` takes it, but of the place `mid` (game axes) and so far about it."""
    import bpy
    import mathutils
    sc = bpy.context.scene
    keep = set(names)
    was_o = {o.name: o.hide_render for o in bpy.data.objects}
    was_c = {c.name: c.hide_render for c in bpy.data.collections}
    was = (sc.camera, sc.render.filepath, sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage)
    cam = bpy.data.objects.get('KitCam')  # the kit's own camera, which every picture sets anew
    if cam is None:
        cam = bpy.data.objects.new('KitCam', bpy.data.cameras.new('KitCam'))
        sc.collection.objects.link(cam)
    try:
        for o in bpy.data.objects:
            if o.type == 'MESH':
                o.hide_render = o.name not in keep
        for c in bpy.data.collections:
            if any(o.name in keep for o in c.objects):
                c.hide_render = False
        d = mathutils.Vector((view[0], -view[2], view[1])).normalized()
        cam.data.lens = 70
        cam.data.clip_start, cam.data.clip_end = 0.05, 500
        cam.location = mathutils.Vector((mid[0], -mid[2], mid[1])) + d * (rad / math.tan(cam.data.angle / 2) * 1.08)
        cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
        sc.camera = cam
        sc.render.resolution_x = sc.render.resolution_y = size
        sc.render.resolution_percentage = 100
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
    finally:
        for o in bpy.data.objects:
            if o.name in was_o:
                o.hide_render = was_o[o.name]
        for c in bpy.data.collections:
            if c.name in was_c:
                c.hide_render = was_c[c.name]
        sc.camera, sc.render.filepath, sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = was
    return path


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'works.bin'), group=GROUP, strip='works.')


def lineup(group='works.preview'):
    """Each of the works five times over, with what lies in it at each of its levels: rows of the same thing, to
    see the levels side by side. Gives the names of each row."""
    dskit.clear(group)
    rows = {'forge': [], 'kiln': [], 'bigkiln': [], 'gold': [], 'mint': []}

    def st(row, i, part_, at):
        n = 'wp.%s%d.%s' % (row, i, part_)
        dskit.stand(n, 'works.' + part_, at, group=group)
        rows[row].append(n)

    for i in range(5):
        lv = min(3, i + 1)
        at = (i * 2.5, 0, 0)
        for p in ('forge%d' % (i % 2), 'binCoal%d' % lv, 'binOre%d' % lv, 'bars%d' % i):
            st('forge', i, p, at)
        for p in ('kiln%d' % (i % 2), 'binCoal%d' % lv, 'binRock%d' % lv, 'blocks%d' % i):
            st('kiln', i, p, at)
        at = (i * 6.6, 0, 0)
        for p in ('bigkiln%d' % (i % 3), 'bigCoal%d' % lv, 'bigRock%d' % lv, 'bigBlocks%d' % i):
            st('bigkiln', i, p, at)
        at = (i * 4.4, 0, 0)
        for p in ('gold%d' % (i % 2), 'goldCoal%d' % lv, 'goldOre%d' % lv, 'goldNuggets%d' % i):
            st('gold', i, p, at)
        at = (0, 0, -i * 2.6)
        for p in ('mint', 'mintNuggets%d' % min(2, i), 'mintCoins%d' % i):
            st('mint', i, p, at)
        st('mint', i, 'mintArm', (PRESS_X, TOP + 0.87, PRESS_Z - i * 2.6))
    return rows
