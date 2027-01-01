# What stands before the mouth of a troll cave, so that whoever comes up the slope knows what sort of a hole it is: a
# stake on either side of it with what was left of somebody on top - a horned skull over crossed spear shafts, a dwarf's helm,
# a rag that was a banner once - and a midden of bones thrown out of the door, a broken shield and a helm among them.
#
# Each stands with its foot at the origin, +z being the way one looks out of the cave. Writes src/art/models/den.bin.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import troll  # noqa: E402

from dskit import Skin, ball, box, cone, cyl, part, rock, torus, tube  # noqa: E402
from dwarf import blade  # noqa: E402
from troll import X90, bone, brass, crust, crust_d, dark, hide, iron, rope, rust, steel, tooth_d, wood, wood_d  # noqa: E402

GROUP = 'den'
bone_d = Skin(0x9d9272, rough=0.75, edge=0.3, vary=0.06)
rag = Skin(0x5e1f19, rough=0.95, edge=0.2, vary=0.06)
rag_d = Skin(0x3a1512, rough=0.95, edge=0.2, vary=0.06)
blood = Skin(0x3d1411, rough=0.7, edge=0.1)
oak = Skin(0x6a4a2c, rough=0.9, vary=0.08)


def P(name, pieces, **kw):
    return part('den.' + name, pieces, group=GROUP, **kw)


def put(ps, x, y, z, rx=0.0, ry=0.0, rz=0.0):
    return [p.rot('z', rz).rot('x', rx).rot('y', ry).at(x, y, z) for p in ps]


def flat(points, sk):
    """A thin thing of a shape drawn in x and y, facing along z."""
    return blade(points, sk).rot('y', X90)


def skull(r):
    """A head that has been long in the weather: a brow, two holes, teeth, and no jaw."""
    ps = [ball(r, bone, sub=2).scale(0.9, 0.95, 1.08), box(r * 1.05, r * 0.5, r * 0.85, bone, bevel=r * 0.16).at(0, -r * 0.72, r * 0.3),
          box(r * 1.35, r * 0.2, r * 0.3, bone, bevel=r * 0.07).at(0, r * 0.14, r * 0.86)]
    for s in (-1, 1):
        ps.append(ball(r * 0.27, dark, sub=1).scale(1, 0.9, 0.6).at(s * r * 0.4, -r * 0.13, r * 0.9))
    ps.append(cone(r * 0.12, r * 0.3, dark, seg=3).at(0, -r * 0.42, r * 0.84))
    for i in range(5):
        ps.append(box(r * 0.15, r * 0.2, r * 0.1, bone_d, bevel=r * 0.03).at((i - 2) * r * 0.19, -r * 0.98, r * 0.68))
    return ps


def beast(r):
    """The skull of something with horns: long in the face, and hung up by them."""
    ps = [ball(r, bone, sub=2).scale(1.0, 0.72, 0.8)]
    ps.append(dskit.loft([(-r * 2.3, r * 0.34, r * 0.26, 0, r * 0.52), (-r * 1.4, r * 0.46, r * 0.36, 0, r * 0.42), (-r * 0.3, r * 0.82, r * 0.56, 0, r * 0.12)], bone, seg=9, steps=2))
    for s in (-1, 1):
        ps.append(ball(r * 0.27, dark, sub=1).scale(1, 1.1, 0.7).at(s * r * 0.56, -r * 0.36, r * 0.52))
        ps.append(ball(r * 0.1, dark, sub=1).scale(0.8, 1.6, 0.6).at(s * r * 0.15, -r * 2.05, r * 0.78))
        ps.append(tube([(s * r * 0.7, r * 0.25, 0), (s * r * 1.9, r * 0.5, r * 0.05), (s * r * 2.75, r * 1.25, r * 0.3), (s * r * 2.7, r * 2.2, r * 0.55)], [r * 0.3, r * 0.25, r * 0.16, r * 0.03], bone_d, sides=7, steps=3))
    return ps


def helm(r, sk, trim):
    return [ball(r, sk, sub=2).warp(lambda v: np.stack([v[:, 0], np.maximum(v[:, 1], -0.02), v[:, 2]], axis=1)), torus(r * 0.99, r * 0.13, trim, seg=14, sides=4).at(0, -0.016, 0),
            box(r * 0.2, r * 0.95, r * 0.11, trim, bevel=0.003).at(0, -r * 0.2, r * 1.03), cone(r * 0.15, r * 0.55, sk, seg=5).at(0, r * 1.18, 0), cyl(r * 0.82, r * 0.82, 0.008, dark, seg=12).at(0, -0.03, 0)]


def long_bone(a, b, r, sk=bone):
    a, b = np.array(a, float), np.array(b, float)
    d = (b - a) / np.linalg.norm(b - a)
    side = np.cross(d, (0.3, 1, 0.2))
    side /= np.linalg.norm(side)
    ps = [tube([tuple(a), tuple((a + b) / 2 + side * r * 0.5), tuple(b)], [r, r * 0.68, r], sk, sides=6, steps=2)]
    for p in (a, b):
        for s in (-1, 1):
            ps.append(ball(r * 1.25, sk, sub=1).soft(70).at(*(p + side * s * r * 0.8)))
    return ps


def make_stake(k):
    """`k` 0: a beast's skull over two broken spears crossed, with a strip of a banner. 1: two heads one over the other under a dwarf's helm, bones on cords."""
    ps = []
    s = -1 if k else 1
    path = [(0, -0.3, 0), (0.03 * s, 0.5, 0.02), (-0.05 * s, 1.25, -0.02), (0.03 * s, 2.0, 0.03), (0.0, 2.62, 0.0)]
    ps.append(tube(path, [0.085, 0.08, 0.068, 0.058, 0.03], wood, sides=8, steps=3))
    for h, a, l in ((0.62, 0.6, 0.15), (1.5, 3.7, 0.12), (1.05, 2.1, 0.1)):
        x = math.cos(a)
        z = math.sin(a)
        ps.append(tube([(x * 0.05, h, z * 0.05), (x * (0.08 + l), h + l * 0.7, z * (0.08 + l))], [0.03, 0.013], wood_d, sides=5, steps=1))
    # Stones jammed about the foot of it.
    for i in range(7):
        a = i * 0.9 + k
        r = 0.13 + 0.05 * ((i * 7) % 3)
        ps.append(rock(r * 2, r * 1.5, r * 1.8, crust if i % 2 else crust_d, seed=50 + i + 10 * k, sub=1, rough=0.2).at(math.cos(a) * 0.24, r * 0.35, math.sin(a) * 0.24))
    if k == 0:
        for d in (-1, 1):
            a = (-d * 0.62, 1.42, 0.09 + d * 0.025)
            b = (d * 0.66, 2.42, 0.09 + d * 0.025)
            ps.append(tube([a, b], 0.021, Skin(0x6a5233, rough=0.9), sides=6, steps=1))
            tip = flat([(0, 0.24, 0.0), (0.05, 0.06, 0.012), (0.02, -0.02, 0.012), (-0.02, -0.02, 0.012), (-0.05, 0.06, 0.012)], rust)
            ps.append(tip.rot('z', -d * 0.91).at(b[0], b[1], b[2]))
        for dy in (-0.03, 0.02, 0.06):
            ps.append(torus(0.088, 0.018, rope, seg=12, sides=5).rot('x', 0.25).at(0, 1.93 + dy, 0.045))
        ps += put(beast(0.17), 0, 2.36, 0.17, rx=-0.12)
        # What was a banner: a strip of it on each shaft, torn to ribbons.
        for x, y, w, h, sk in ((-0.43, 1.6, 0.2, 0.62, rag), (0.4, 2.2, 0.22, 0.85, rag), (0.25, 2.08, 0.12, 0.5, rag_d)):
            f = flat([(-w, 0.0, 0.006), (w, 0.0, 0.006), (w * 0.9, -h * 0.5, 0.006), (w * 1.05, -h * 0.84, 0.005), (w * 0.4, -h * 0.68, 0.005), (w * 0.15, -h, 0.004), (-w * 0.25, -h * 0.7, 0.005), (-w * 0.7, -h * 0.92, 0.004), (-w * 0.9, -h * 0.4, 0.006)], sk)
            ps.append(f.warp(lambda v: np.stack([v[:, 0], v[:, 1], v[:, 2] + 0.045 * np.sin(v[:, 1] * 9 + v[:, 0] * 5)], axis=1)).at(x, y, 0.13))
    else:
        ps += put(skull(0.13), 0.01, 2.02, 0.1, rx=0.1, ry=0.25)
        ps += put(skull(0.115), -0.02, 1.66, 0.11, rx=0.2, ry=-0.3, rz=0.25)
        ps += put(helm(0.15, steel, brass), 0.01, 2.13, 0.08, rx=0.16, ry=0.25, rz=-0.1)
        for dy in (1.52, 1.86):
            ps.append(torus(0.085, 0.017, rope, seg=12, sides=5).rot('x', 0.2).at(-0.01, dy, 0.02))
        # A cross-stick, and what hangs from it.
        ps.append(tube([(-0.52, 1.36, 0.06), (0.0, 1.44, 0.08), (0.5, 1.33, 0.05)], [0.022, 0.032, 0.02], wood_d, sides=6, steps=2))
        for x, l in ((-0.46, 0.2), (-0.3, 0.34), (0.28, 0.28), (0.44, 0.16)):
            ps.append(tube([(x, 1.37, 0.06), (x, 1.37 - l, 0.07)], 0.007, rope, sides=4, steps=1))
            ps += long_bone((x, 1.37 - l, 0.07), (x + 0.02, 1.37 - l - 0.27, 0.07), 0.021, bone if l > 0.2 else bone_d)
        ps.append(flat([(-0.12, 0, 0.006), (0.12, 0, 0.006), (0.1, -0.3, 0.005), (0.13, -0.5, 0.004), (0.0, -0.38, 0.005), (-0.08, -0.56, 0.004)], rag).at(0.02, 1.42, 0.105))
    return P('stake%d' % k, ps, ao=(0.3, 0.5), edge=0.4)


def make_bones():
    """A midden: ribs of something great, long bones gnawed and cracked, skulls, a dwarf's round shield split down the middle."""
    rng = np.random.default_rng(5)
    ps = []
    # The dirt they lie in.
    ps.append(ball(1, Skin(0x2b2219, rough=1.0, edge=0.1, vary=0.12), sub=2).scale(1.0, 0.12, 0.72).at(0, -0.02, 0))
    # A cage of ribs, half sunk.
    for i in range(6):
        z = -0.42 + i * 0.16
        r = 0.27 - abs(i - 2) * 0.03
        for s in (-1, 1):
            if (i, s) in ((4, 1), (1, -1)):
                continue
            arc = [-1.35, -0.75, -0.1, 0.55, 1.05, 1.5 - 0.12 * i * (s > 0)]
            ps.append(tube([(-0.36 + s * r * math.cos(q), 0.06 + r + r * 1.08 * math.sin(q), z + 0.05 * math.sin(q)) for q in arc], [0.028, 0.029, 0.026, 0.022, 0.017, 0.007], bone if i % 2 else bone_d, sides=7, steps=2))
        ps.append(ball(0.05, bone_d, sub=1).scale(1, 0.9, 1.3).at(-0.36, 0.06 + 0.012 * i, z))
    # Long bones, every way.
    for i in range(15):
        a = rng.random() * math.tau
        q = rng.random() ** 0.6
        x, z = math.cos(a) * 0.85 * q + 0.06, math.sin(a) * 0.58 * q
        y = 0.07 + 0.09 * (1 - q) + rng.random() * 0.03
        t = rng.random() * math.tau
        l = 0.13 + rng.random() * 0.13
        up = (rng.random() - 0.4) * 0.12
        ps += long_bone((x - math.cos(t) * l, y - up, z - math.sin(t) * l), (x + math.cos(t) * l, y + up, z + math.sin(t) * l), 0.019 + rng.random() * 0.012, (bone, bone_d, Skin(0xb8ab88, rough=0.65, edge=0.3))[i % 3])
    ps += put(skull(0.125), 0.24, 0.17, 0.3, rx=-0.15, ry=0.4)
    ps += put(skull(0.11), 0.52, 0.13, 0.02, rx=0.5, ry=1.2, rz=0.4)
    ps += put(beast(0.12), -0.72, 0.16, 0.34, rx=-1.0, ry=-0.5)
    # A round shield, split, and a helm with its side stove in.
    for d, turn in ((-1, 0.18), (1, -0.1)):
        half = [flat([(0.0, -0.3, 0.02), (d * 0.13, -0.27, 0.02), (d * 0.25, -0.16, 0.02), (d * 0.3, 0, 0.02), (d * 0.25, 0.16, 0.02), (d * 0.13, 0.27, 0.02), (0.02, 0.3, 0.02), (d * 0.04, 0.1, 0.02), (0.0, -0.06, 0.02)][:: d], oak)]
        rim = [(math.sin(i * math.pi / 8) * 0.3 * d, -math.cos(i * math.pi / 8) * 0.3, 0) for i in range(9)]
        half.append(tube(rim, 0.019, iron, sides=5, steps=1))
        if d > 0:
            half.append(ball(0.075, iron, sub=2).scale(1, 1, 0.6).at(0.05, 0, 0.02))
        ps += put(half, 0.64 + d * 0.035, 0.22, -0.3, rx=-0.95, ry=0.5, rz=turn)
    ps += put(helm(0.14, steel, brass), 0.02, 0.17, 0.02, rx=0.5, ry=-0.5, rz=0.5)
    ps.append(ball(0.16, blood, sub=1).scale(1.5, 0.12, 1).at(0.1, 0.105, 0.42))
    return P('bones', ps, ao=(0.25, 0.6), edge=0.4)


MAKERS = [lambda: make_stake(0), lambda: make_stake(1), make_bones]


def build():
    dskit.clear(GROUP)
    return {ob.name: len(ob.data.polygons) for ob in (m() for m in MAKERS)}


def lineup(group='preview'):
    """As they stand before a mouth, with the black of it between them and a troll coming out."""
    dskit.stand('p.l', 'den.stake0', (-1.75, 0, 0.5), turn=(0, 0.25, 0), group=group)
    dskit.stand('p.r', 'den.stake1', (1.75, 0, 0.5), turn=(0, -0.25, 0), group=group)
    dskit.stand('p.b', 'den.bones', (2.1, 0, 1.9), turn=(0, 0.3, 0), group=group)
    dskit.show(GROUP, False)


def export():
    root = os.path.dirname(os.path.dirname(HERE))
    return dskit.export(os.path.join(root, 'src', 'art', 'models', 'den.bin'), group=GROUP, strip='den.')
