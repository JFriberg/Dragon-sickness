# The lift (src/art/hoist.ts): a head frame of timber over the mouth of a shaft two cells by two, a winding drum
# on top of it between two iron wheels, and a cage that hangs from it by a rope and goes down the shaft between
# four guides. Everything stands about the middle of the shaft, on the level of the floor at its mouth: the
# top of the cage's deck is that floor when the cage is up. Writes src/art/models/hoist.bin.
#
# What it is known by: the two wheels over a square of timber - nothing else in the mountain has a wheel in the
# air - and a pale rope down the middle of a dark hole. It keeps within its own two cells by two and under three
# cells of height, so that it stands in a hall as it is dug; and it is open on all four sides, since a landing
# may lie on any of them. The measures the game leans on: `DRUM` (the line the drum turns on, and where the rope
# leaves it), `BAIL` (how high over the deck the rope is made fast), and the guides at the corners.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402

from dskit import Skin, box, cyl, part, torus, tube  # noqa: E402

GROUP = 'hoist'
PI = math.pi
X90 = PI / 2

timber = Skin(0x6a5238, rough=0.9)
timber_d = Skin(0x4f3d2a, rough=0.92)
plank = Skin(0x7a6244, rough=0.9)
iron = Skin(0x33363c, metal=0.85, rough=0.5)
iron_d = Skin(0x24262b, metal=0.8, rough=0.6)
hemp = Skin(0xc4ad7c, rough=0.95)
brass = Skin(0xb08a3c, metal=0.9, rough=0.35)
glass = Skin(0xffc468, rough=0.4, glow=1.6, edge=0)

# Half the shaft; where the middles of the corner posts and guides are; and how thick they are.
HALF = 1.0
POST = 0.9
THICK = 0.14
# The top of the frame's posts, and of the whole of it (the wheels): under three cells.
TOP = 2.62
# The drum: the height of its axle, how far behind the middle of the shaft it lies, and how thick it is - the
# rope leaves the front of it, straight over the middle.
DRUM = dict(y=2.56, z=-0.17, r=0.17, wheel=0.36, half=0.6)
# The cage: half its deck, where its posts stand, how high they are, and how high the rope is made fast.
DECK = 0.84
CPOST = 0.78
CAGE_H = 2.0
BAIL = 2.17


def grain(p, axis, k=31.0, amount=0.16):
    """Timber: lighter and darker along its length, as a sawn baulk is."""
    a = p.v[:, axis]
    b = p.v[:, (axis + 1) % 3] + p.v[:, (axis + 2) % 3]
    p.col *= (1 - amount * 0.5 + amount * (0.5 + 0.5 * np.sin(a * k + b * 47.0)))[:, None]
    return p


def baulk(w, h, d, skin, axis, bevel=0.012):
    return grain(box(w, h, d, skin, bevel), axis)


def strap(w, h, d):
    return box(w, h, d, iron, 0.004)


def bolt(x, y, z, axis='z'):
    p = cyl(0.016, 0.016, 0.022, iron_d, seg=6)
    if axis == 'z':
        p.rot('x', X90)
    elif axis == 'x':
        p.rot('z', X90)
    return p.at(x, y, z)


def frame_pieces():
    """The head frame: a sill round the mouth, four posts, a square of plates on top, and knees under them."""
    ps = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * POST, sz * POST
            # A post, shod with iron where it stands, and banded where the plates sit on it.
            ps.append(baulk(THICK, TOP, THICK, timber, 1).at(x, TOP / 2, z).grad(0.82, 1.04))
            ps.append(strap(THICK + 0.02, 0.1, THICK + 0.02).at(x, 0.05, z))
            ps.append(strap(THICK + 0.02, 0.06, THICK + 0.02).at(x, TOP - 0.2, z))
            # Knees: from the post up to each of the two plates it carries, short, so that the way in stays open.
            for along in ('x', 'z'):
                k = baulk(0.09, 0.62, 0.09, timber_d, 1)
                if along == 'x':
                    k.rot('z', sx * PI / 4).at(x - sx * 0.3, TOP - 0.3, z)
                else:
                    k.rot('x', -sz * PI / 4).at(x, TOP - 0.3, z - sz * 0.3)
                ps.append(k)
    # The sill: low, let into the floor round the mouth, iron on its upper edge where feet and wheels go over it.
    for s in (-1, 1):
        ps.append(baulk(2 * POST - THICK, 0.05, 0.12, timber_d, 0).at(0, 0.025, s * (POST + 0.01)))
        ps.append(baulk(0.12, 0.05, 2 * POST - THICK, timber_d, 2).at(s * (POST + 0.01), 0.025, 0))
    # The plates: two along the sides, and two heavier ones across them that carry the drum.
    for s in (-1, 1):
        ps.append(baulk(0.16, 0.16, 2 * POST + THICK, timber, 2).at(s * POST, TOP + 0.08, 0))
        ps.append(baulk(2 * POST + THICK, 0.12, 0.14, timber, 0).at(0, TOP + 0.06, s * POST))
    for z in (DRUM['z'] - 0.27, DRUM['z'] + 0.27):
        ps.append(baulk(2 * POST - 0.16, 0.13, 0.11, timber_d, 0).at(0, TOP - 0.14, z))
    # The bearings the axle turns in: a block of iron on each side plate, and the pawl that holds the drum.
    for s in (-1, 1):
        ps.append(box(0.1, 0.16, 0.2, iron, 0.012).at(s * (POST - 0.11), DRUM['y'], DRUM['z']))
        for dz in (-0.07, 0.07):
            ps.append(bolt(s * (POST - 0.11), DRUM['y'] + 0.085, DRUM['z'] + dz, 'y'))
    ps.append(box(0.03, 0.05, 0.3, iron_d, 0.006).rot('x', -0.5).at(DRUM['half'] + 0.07, DRUM['y'] + 0.2, DRUM['z'] + 0.2))
    # Straps and bolts where the plates meet the posts.
    for sx in (-1, 1):
        for sz in (-1, 1):
            ps.append(strap(0.03, 0.3, 0.1).at(sx * (POST + 0.085), TOP - 0.04, sz * POST))
            ps.append(bolt(sx * (POST + 0.1), TOP + 0.06, sz * POST, 'x'))
            ps.append(bolt(sx * (POST + 0.1), TOP - 0.14, sz * POST, 'x'))
    # A bell to ring the cage up and down by, under the front plate: brass, the one bright thing on it.
    bx, bz = -0.48, POST - 0.02
    ps.append(tube([(bx, TOP, bz), (bx, TOP - 0.1, bz)], 0.008, iron_d, sides=4, steps=1))
    ps.append(dskit.loft([(TOP - 0.23, 0.07, 0.07), (TOP - 0.2, 0.058, 0.058), (TOP - 0.13, 0.04, 0.04), (TOP - 0.1, 0.014, 0.014)], brass, seg=8, steps=1).at(bx, 0, bz))
    ps.append(tube([(bx, TOP - 0.2, bz), (bx, TOP - 0.62, bz)], 0.006, hemp, sides=4, steps=1))
    return ps


def drum_pieces():
    """What turns: the drum with the rope wound on it, and an iron wheel on each end of its axle. About its axle."""
    ps = []
    r, w, half = DRUM['r'], DRUM['wheel'], DRUM['half']
    ps.append(cyl(0.028, 0.028, 2 * (POST - 0.06), iron_d, seg=6).rot('z', X90))
    # The drum: staves between two cheeks, and the rope lying on it in turns.
    ps.append(grain(cyl(r - 0.03, r - 0.03, 0.86, timber_d, seg=10).rot('z', X90), 0, 60, 0.2))
    for s in (-1, 1):
        ps.append(cyl(r + 0.05, r + 0.05, 0.035, timber, seg=10).rot('z', X90).at(s * 0.43, 0, 0))
    for i in range(9):
        x = -0.36 + i * 0.09
        ps.append(torus(r - 0.008, 0.024, hemp, seg=10, sides=4).rot('z', X90).at(x, 0, 0).tone(0.9 + 0.1 * (i % 2)))
    # The wheels: a rim, a hub, and six spokes each - with a grip on the rim to turn it by.
    for s in (-1, 1):
        x = s * half
        ps.append(torus(w, 0.026, iron, seg=18, sides=5).rot('z', X90).at(x, 0, 0))
        ps.append(cyl(0.06, 0.06, 0.07, iron_d, seg=8).rot('z', X90).at(x, 0, 0))
        for k in range(6):
            a = k * PI / 3 + (0.26 if s > 0 else 0)
            ps.append(box(0.022, w - 0.03, 0.03, iron, 0.004).at(0, (w - 0.03) / 2 + 0.03, 0).rot('x', a).at(x, 0, 0))
        ps.append(cyl(0.02, 0.02, 0.12, timber, seg=6).rot('z', X90).at(x + s * 0.06, 0, 0).at(0, w * math.cos(0.5), w * math.sin(0.5)))
    return ps


def cage_pieces():
    """The cage: a deck of planks on two bearers, a post at each corner, a ring of iron round their tops, and the
    bail the rope is made fast to. Open on all four sides. The top of its deck is the level it stands at."""
    ps = []
    # The deck: nine planks, each a tone of its own, on two bearers - and an iron band round the edge of it.
    n = 9
    pw = 2 * DECK / n
    for i in range(n):
        x = -DECK + pw * (i + 0.5)
        p = baulk(pw - 0.012, 0.05, 2 * DECK - 0.02, plank, 2, 0.006).at(x, -0.025, 0)
        ps.append(p.tone(0.86 + 0.2 * (((i * 7) % 5) / 4)))
    for z in (-0.5, 0.5):
        ps.append(baulk(2 * DECK, 0.1, 0.11, timber_d, 0).at(0, -0.1, z))
    for s in (-1, 1):
        ps.append(strap(2 * DECK + 0.04, 0.07, 0.022).at(0, -0.03, s * (DECK + 0.011)))
        ps.append(strap(0.022, 0.07, 2 * DECK + 0.04).at(s * (DECK + 0.011), -0.03, 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * CPOST, sz * CPOST
            # A corner post: timber, in an iron shoe, with a gusset each way at its foot.
            ps.append(baulk(0.09, CAGE_H, 0.09, timber, 1, 0.008).at(x, CAGE_H / 2, z).grad(0.86, 1.02))
            ps.append(strap(0.11, 0.14, 0.11).at(x, 0.07, z))
            ps.append(box(0.012, 0.2, 0.2, iron, 0.002).rot('x', sz * PI / 4).at(x, 0.1, z - sz * 0.1))
            ps.append(box(0.2, 0.2, 0.012, iron, 0.002).rot('z', -sx * PI / 4).at(x - sx * 0.1, 0.1, z))
            # The shoes that run on the guides: one low, one high, reaching out to the corner of the shaft.
            for y in (0.1, CAGE_H - 0.12):
                ps.append(box(0.1, 0.05, 0.03, iron_d, 0.004).rot('y', sx * sz * PI / 4).at(x + sx * 0.055, y, z + sz * 0.055))
            # The bail: a rod from the top of each post to the ring over the middle.
            ps.append(tube([(x, CAGE_H - 0.01, z), (sx * 0.05, BAIL - 0.03, sz * 0.05)], 0.014, iron, sides=5, steps=1))
    # The ring round the tops of the posts.
    for s in (-1, 1):
        ps.append(strap(2 * CPOST + 0.09, 0.045, 0.03).at(0, CAGE_H - 0.03, s * CPOST))
        ps.append(strap(0.03, 0.045, 2 * CPOST + 0.09).at(s * CPOST, CAGE_H - 0.03, 0))
    # Where the rope is made fast: a block of iron with an eye on it.
    ps.append(box(0.13, 0.05, 0.13, iron_d, 0.01).at(0, BAIL - 0.04, 0))
    ps.append(torus(0.035, 0.012, iron, seg=8, sides=4).rot('x', X90).at(0, BAIL + 0.02, 0))
    # A lantern under one corner of the ring: the cage brings its own light down the shaft.
    lx, lz = CPOST - 0.14, CPOST - 0.14
    ps.append(tube([(lx, CAGE_H - 0.05, lz), (lx, CAGE_H - 0.16, lz)], 0.006, iron_d, sides=4, steps=1))
    ps.append(box(0.085, 0.02, 0.085, iron_d, 0.003).at(lx, CAGE_H - 0.17, lz))
    ps.append(box(0.062, 0.1, 0.062, glass).at(lx, CAGE_H - 0.23, lz))
    ps.append(box(0.085, 0.02, 0.085, iron_d, 0.003).at(lx, CAGE_H - 0.29, lz))
    for sx in (-1, 1):
        for sz in (-1, 1):
            ps.append(box(0.01, 0.1, 0.01, iron_d).at(lx + sx * 0.034, CAGE_H - 0.23, lz + sz * 0.034))
    return ps


def rope_pieces():
    """A metre of the rope, hanging from the origin down: the game draws it as long as it is paid out."""
    return [cyl(0.021, 0.021, 1.0, hemp, seg=6).at(0, -0.5, 0)]


def guide_pieces():
    """A cell's height of the four guides, one in each corner of the shaft, each held to the rock by a cleat.
    From the origin down: the level under the one it is drawn at."""
    ps = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * (POST + 0.01), sz * (POST + 0.01)
            ps.append(baulk(0.1, 1.0, 0.1, timber_d, 1, 0.008).at(x, -0.5, z))
            ps.append(box(0.16, 0.04, 0.16, iron_d, 0.004).at(x + sx * 0.02, -0.5, z + sz * 0.02))
    return ps


def makers():
    return {
        'frame': (frame_pieces, dict(ao=(0.45, 0.7), edge=0.35, ground=0.0)),
        'drum': (drum_pieces, dict(ao=(0.2, 0.55), edge=0.4)),
        'cage': (cage_pieces, dict(ao=(0.35, 0.65), edge=0.4)),
        'rope': (rope_pieces, dict(ao=None, edge=0.2)),
        'guide': (guide_pieces, dict(ao=(0.2, 0.5), edge=0.35)),
    }


def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def build(only=None):
    """Every part (or only those named), in the group `hoist`. The drum is modelled about its axle."""
    m = makers()
    if only is None:
        dskit.clear(GROUP)
    out = {}
    for name in (only or m):
        make, kw = m[name]
        out[name] = tris(part('hoist.' + name, make(), group=GROUP, **kw))
    return out


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'hoist.bin'), group=GROUP, strip='hoist.')


def lineup(group='hoist.preview', down=3.0):
    """The lift as it stands in the game, twice: with the cage up at the mouth, and with it `down` cells down the
    shaft - the rope paid out to it, and the guides under the frame. Gives the names of each."""
    import bpy
    dskit.clear(group)
    sets = []
    for i, drop in enumerate((0.0, down)):
        at = (i * 4.0, 0, 0)
        names = []

        def st(part_, off=(0, 0, 0), tag=''):
            n = 'hp.%d.%s%s' % (i, part_, tag)
            dskit.stand(n, 'hoist.' + part_, (at[0] + off[0], at[1] + off[1], at[2] + off[2]), group=group)
            names.append(n)
            return bpy.data.objects[n]

        st('frame')
        st('drum', (0, DRUM['y'], DRUM['z']))
        st('cage', (0, -drop, 0))
        rope = st('rope', (0, DRUM['y'], 0))
        rope.scale = (1, 1, DRUM['y'] - (BAIL + 0.02 - drop))
        for k in range(int(math.ceil(drop)) + 1):
            st('guide', (0, -k, 0), '.%d' % k)
        sets.append(names)
    return sets
