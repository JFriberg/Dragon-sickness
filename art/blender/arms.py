# Arms (src/art/arms.ts): the heavy armour a dwarf goes in, its great shield and its spear; how they are carried
# and how they lie in the stores; the weapon rack of stone, the king's rack, and the armourer's bench.
# The pieces of armour are modelled as the dwarf is - each about the joint it turns on. Writes arms.bin.
#
# The measures that the game leans on are kept to the millimetre: the outline of the shield (they stand as a
# wall, one in the notch of the next), the length of the spear, where a suit stands on a rack.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import dskit  # noqa: E402
import dwarf  # noqa: E402

from dskit import Piece, Skin, ball, box, cone, cyl, loft, part, rock, torus, tube  # noqa: E402
from dwarf import band, blade, tri  # noqa: E402

GROUP = 'arms'
X90 = math.pi / 2
NK = 0.95
SHOULDER_X = 0.315


def rr(i, k):
    return ((i * 7919 + k * 104729) % 1000) / 1000


# Dark iron, from the helm to the foot of the shield: black from the forge and oiled, not polished - grim to look
# at, with only its edges and what is worn rubbed to a duller grey. Plate is hammered, not turned: its curves are
# left in facets, so that each catches the light its own way.
plate = Skin(0x596069, metal=0.88, rough=0.46, vary=0.08, flat=True)
plate_l = Skin(0x6b727c, metal=0.88, rough=0.42, vary=0.07, flat=True)
plate_d = Skin(0x383d45, metal=0.88, rough=0.54, vary=0.07, flat=True)
steel = Skin(0x868d96, metal=0.9, rough=0.38)
trim = Skin(0x989fa7, metal=0.9, rough=0.35)
gold = Skin(0xe0ae3a, metal=0.95, rough=0.3, vary=0.05, flat=True)
gold_d = Skin(0xb07f22, metal=0.95, rough=0.36, vary=0.05, flat=True)
leather = Skin(0x2e2118, rough=0.8)
strap = Skin(0x4a3423, rough=0.8)
shaft = Skin(0x5a4029, rough=0.85)
oak = Skin(0x8a6642, rough=0.9)
oak_d = Skin(0x5c4129, rough=0.9)
stone = Skin(0x7b7c7e, rough=0.95, vary=0.05)
stone_d = Skin(0x5e6064, rough=0.95, vary=0.05)
rough = Skin(0x5a5958, rough=0.95, vary=0.06)
dress_l = Skin(0x9a9b9c, rough=0.95)


def ring8(rows, sk, caps='none', sx=1.0, sz=1.0):
    """Plate turned on eight sides, one of its edges to the front."""
    return loft([(y, r * sx, r * sz) for r, y in rows], sk, seg=8, steps=1, caps=caps, turn=0.0)


def rivet(x, y, z, r=0.017, sk=trim):
    return ball(r, sk, sub=1).soft(70).at(x, y, z)


def prism(outline, depth, sk):
    """A flat piece cut to an outline of (x, y), from z = 0 to `depth`."""
    n = len(outline)
    v = [(x, y, 0.0) for x, y in outline] + [(x, y, depth) for x, y in outline]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        f.append((i, j, j + n, i + n))
    return Piece(v, f, sk).outward()


def each(ps, fn):
    for p in ps:
        fn(p)
    return ps


# ---- the armour -------------------------------------------------------------------------------------------------------

HELM_RIM = 1.138
B = HELM_RIM - NK


def helm_pieces(king=False):
    """About the neck. A skull of plates drawn up to a blunt point, a comb over it from brow to nape; a band about
    the brow and the stone the dwarfs are seen by in the dark; a bar over the nose, a plate over each cheek, and
    three lames over the nape. The king's: a crown of gold for a band, and a crest of five blades - the ridge of
    the mountain."""
    ps = []
    if king:
        ps.append(ring8([(0.2, B), (0.206, B + 0.06), (0.19, B + 0.135), (0.136, B + 0.2), (0.06, B + 0.24), (0.004, B + 0.25)], plate_l))
        ps.append(ring8([(0.207, B - 0.003), (0.215, B + 0.004), (0.215, B + 0.058), (0.209, B + 0.066)], gold))
        ps.append(ring8([(0.213, B - 0.004), (0.221, B + 0.002), (0.221, B + 0.01), (0.213, B + 0.014)], gold_d))
        ps.append(ring8([(0.211, B + 0.054), (0.219, B + 0.058), (0.219, B + 0.066), (0.211, B + 0.07)], gold_d))
        ps.append(box(0.056, 0.05, 0.06, gold, bevel=0.01).at(0, B + 0.012, 0.218))
        ps.append(box(0.04, 0.15, 0.028, gold, bevel=0.008).at(0, B - 0.056, 0.242))
        ps.append(ball(0.04, Skin(0xffb347, glow=1.5, flat=True, edge=0, ao=0), sub=1).scale(1, 1.2, 0.7).at(0, B + 0.082, 0.2))
        ps.append(torus(0.043, 0.008, gold_d, seg=8, sides=4).rot('x', X90).scale(1, 1.2, 1).at(0, B + 0.082, 0.196))
        # The merlons: one over each face of the band; those to either side of the brow stand taller.
        for i in range(8):
            a = (i + 0.5) * (math.pi / 4)
            h = 0.085 if i in (0, 7) else 0.055
            ps.append(box(0.07, h, 0.026, gold, bevel=0.007).rot('y', a).at(math.sin(a) * 0.203, B + 0.066 + h / 2, math.cos(a) * 0.203))
        # The crest: five blades along the comb, each a steel plate with a spine of gold along its top.
        for z, ln, h in ((0.15, 0.1, 0.1), (0.075, 0.105, 0.17), (-0.01, 0.11, 0.23), (-0.095, 0.105, 0.17), (-0.17, 0.1, 0.1)):
            base = B + 0.235 - abs(z + 0.01) * 0.42
            ps.append(blade([(-ln / 2, 0, 0.015), (ln / 2, 0, 0.015), (ln * 0.34, h, 0.006), (-ln * 0.34, h, 0.006)], plate).at(0, base, z))
            ps.append(box(0.04, 0.022, ln * 0.7, gold, bevel=0.005).at(0, base + h + 0.004, z))
        comb_w, comb_h, cy = 0.05, 0.04, B + 0.232
    else:
        ps.append(ring8([(0.2, B), (0.204, B + 0.055), (0.186, B + 0.125), (0.13, B + 0.185), (0.055, B + 0.22), (0.004, B + 0.228)], plate))
        ps.append(ring8([(0.203, B - 0.003), (0.211, B + 0.004), (0.211, B + 0.036), (0.205, B + 0.043)], plate_l))
        for i in range(8):
            a = (i + 0.5) * (math.pi / 4)
            if i not in (0, 7):
                ps.append(rivet(math.sin(a) * 0.197, B + 0.02, math.cos(a) * 0.197, 0.011))
        ps.append(box(0.05, 0.04, 0.06, plate_d, bevel=0.01).at(0, B + 0.012, 0.218))
        ps.append(box(0.036, 0.135, 0.026, plate_d, bevel=0.008).at(0, B - 0.05, 0.24))
        ps.append(ball(0.03, Skin(0x7ff5ea, glow=1.3, flat=True, edge=0, ao=0), sub=1).scale(1, 1.2, 0.7).at(0, B + 0.07, 0.196))
        ps.append(torus(0.033, 0.007, trim, seg=8, sides=4).rot('x', X90).scale(1, 1.2, 1).at(0, B + 0.07, 0.193))
        comb_w, comb_h, cy = 0.046, 0.05, B + 0.238
    # The comb: highest at the crown, and running down to the brow and the nape.
    ps.append(box(comb_w, comb_h, 0.2, plate_d, bevel=0.012).at(0, cy, -0.01))
    ps.append(box(comb_w, comb_h, 0.13, plate_d, bevel=0.012).rot('x', 0.62).at(0, cy - 0.047, 0.135))
    ps.append(box(comb_w, comb_h, 0.13, plate_d, bevel=0.012).rot('x', -0.62).at(0, cy - 0.047, -0.155))
    for s in (-1, 1):
        # The cheek plates hang from the band, and draw in a little towards the jaw.
        drop = 0.21 if king else 0.2
        y = B - (0.09 if king else 0.085)
        cheek = blade([(-0.1, drop / 2, 0.017), (0.1, drop / 2, 0.017), (0.1, -drop * 0.15, 0.017), (0.045, -drop / 2, 0.015), (-0.085, -drop / 2, 0.015)], plate_l if king else plate)
        ps.append(cheek.rot('z', s * 0.1).at(s * 0.193, y, 0.025))
        if king:
            ps.append(box(0.04, 0.21, 0.03, gold, bevel=0.006).rot('z', s * 0.1).at(s * 0.196, y, 0.122))
            ps.append(box(0.04, 0.03, 0.15, gold, bevel=0.006).rot('z', s * 0.1).at(s * 0.184, B - 0.19, 0.0))
            ps.append(rivet(s * 0.215, B - 0.03, 0.06, 0.02, gold))
        else:
            ps.append(rivet(s * 0.213, B - 0.03, 0.075))
            ps.append(rivet(s * 0.208, B - 0.12, 0.03, 0.011))
        # The nape: one lame square behind, and one to either side of it, each standing out a little at its foot.
        ps.append(box(0.17, 0.15 if king else 0.14, 0.032, plate_d, bevel=0.01).rot('x', 0.22).rot('y', s * 0.95).at(s * 0.135, y + 0.005, -0.125))
    ps.append(box(0.25, 0.15 if king else 0.14, 0.032, plate, bevel=0.01).rot('x', 0.22).at(0, B - (0.085 if king else 0.08), -0.196))
    if king:
        ps.append(box(0.26, 0.028, 0.036, gold, bevel=0.006).rot('x', 0.22).at(0, B - 0.158, -0.212))
    else:
        for x in (-0.08, 0.08):
            ps.append(rivet(x, B - 0.04, -0.207, 0.01))
    return ps


def cuirass_pieces(skirt=True):
    """From the feet. Breast and back in one barrel of plate, eight-sided, deep in the chest and drawn in at the
    waist - one of its edges runs down the middle of the breast, as a keel. A band of darker plate is riveted
    across the chest; a gorget rises to the chin; the belt goes over all; under it a skirt of two lames."""
    r = lambda rows, sk, caps='none': ring8(rows, sk, caps, 0.9, 0.565)  # noqa: E731
    ps = [
        r([(0.238, 0.45), (0.268, 0.56), (0.312, 0.74), (0.328, 0.85), (0.296, 0.925)], plate, 'both').grad(0.88, 1.05),
        r([(0.318, 0.765), (0.337, 0.775), (0.341, 0.835), (0.326, 0.848)], plate_d),
        r([(0.3, 0.9), (0.215, 0.972), (0.165, 0.985)], plate_d),
        torus(0.165, 0.014, trim, seg=8, sides=4).scale(0.9, 1, 0.8).at(0, 0.985, 0),
        r([(0.248, 0.464), (0.258, 0.472), (0.262, 0.53), (0.254, 0.538)], leather),
        box(0.11, 0.1, 0.03, plate_l, bevel=0.01).at(0, 0.5, 0.157),
        box(0.05, 0.04, 0.036, plate_d, bevel=0.006).at(0, 0.5, 0.16),
        # The keel, proud of the breast.
        tube([(0, 0.56, 0.158), (0, 0.74, 0.181), (0, 0.775, 0.186)], 0.008, trim, sides=4, steps=1),
    ]
    for s in (-1, 1):
        ps.append(rivet(s * 0.108, 0.805, 0.168, 0.019))
        ps.append(rivet(s * 0.262, 0.805, 0.076, 0.019))
        ps.append(rivet(s * 0.2, 0.805, -0.12, 0.016))
    if skirt:
        ps.append(r([(0.262, 0.47), (0.305, 0.385), (0.299, 0.378)], plate))
        ps.append(r([(0.29, 0.405), (0.332, 0.315), (0.325, 0.308)], plate_d))
        for s in (-1, 1):
            ps.append(rivet(s * 0.11, 0.43, 0.148, 0.011))
            ps.append(rivet(s * 0.12, 0.355, 0.165, 0.011))
    return ps


def arm_pieces():
    """Hanging from the shoulder: a pauldron of three lames, broad enough to be seen from across a hall; a cop at
    the elbow; a vambrace, and a gauntlet over the fist."""
    r = lambda rows, sk, caps='none': loft([(y, a, a * 1.12) for a, y in rows], sk, seg=8, steps=1, caps=caps)  # noqa: E731
    ps = [
        r([(0.148, -0.02), (0.146, 0.03), (0.118, 0.085), (0.06, 0.12), (0.004, 0.128)], plate),
        r([(0.134, -0.012), (0.156, -0.075), (0.148, -0.08)], plate_d),
        r([(0.118, -0.068), (0.14, -0.131), (0.132, -0.136)], plate),
        rivet(0, -0.04, 0.166, 0.015), rivet(0, -0.04, -0.166, 0.015),
        ball(0.088, plate_d, sub=1).scale(1, 0.82, 1).at(0, -0.258, -0.012),
        rivet(0, -0.258, -0.1, 0.014),
        loft([(-0.415, 0.08, 0.08), (-0.4, 0.084, 0.084), (-0.285, 0.093, 0.093), (-0.278, 0.086, 0.086)], plate, seg=8, steps=1),
        box(0.152, 0.125, 0.165, plate_d, bevel=0.04).at(0, -0.452, 0.012),
        # The knuckles of the gauntlet.
        box(0.158, 0.03, 0.05, plate, bevel=0.01).at(0, -0.47, 0.085),
    ]
    return ps


KNEE, ANKLE = dwarf.KNEE, dwarf.ANKLE


def cuisse_pieces():
    """Over the thigh, hanging from the hip: a barrel of plate, with a lame at its foot that laps the knee."""
    return [
        loft([(-0.172, 0.112, 0.114), (-0.164, 0.118, 0.12), (-0.056, 0.122, 0.124), (-0.05, 0.114, 0.116)], plate, seg=8, steps=1),
        loft([(-KNEE + 0.012, 0.108, 0.11), (-KNEE + 0.018, 0.114, 0.116), (-0.15, 0.118, 0.12), (-0.144, 0.112, 0.114)], plate_d, seg=8, steps=1),
    ]


def greave_pieces():
    """Over the shin, about the knee: the cop - a boss of dark plate, round, so that it sits right however the knee is
    bent - and under it the greave."""
    shin = ANKLE - KNEE
    return [
        # (Its flats lie inside its corners: it is made so much the larger, that the knee under it does not show through.)
        ball(0.128, plate_d, sub=1).scale(1.0, 0.98, 1.02).at(0, 0, 0.006),
        rivet(0, 0.0, 0.128, 0.022),
        loft([(-shin + 0.012, 0.112, 0.112), (-shin + 0.022, 0.116, 0.116), (-0.04, 0.109, 0.109), (-0.032, 0.102, 0.102)], plate, seg=8, steps=1),
        # A keel down the front of it.
        box(0.022, shin - 0.07, 0.02, trim, bevel=0.006).at(0, -shin / 2 - 0.012, 0.106),
    ]


def sabaton_pieces():
    """Over the boot, about the ankle: a shoe of plate, square in the toe, and a lame over the instep."""
    return [
        ball(0.122, plate_d, sub=1).scale(1.0, 0.94, 1.02).at(0, 0.0, 0.0),
        box(0.2, 0.094, 0.245, plate_d, bevel=0.03).at(0, ANKLE - 0.366, 0.068),
        box(0.16, 0.03, 0.09, plate, bevel=0.012).at(0, ANKLE - 0.325, 0.14),
    ]


# ---- the shield and the spear ---------------------------------------------------------------------------------------------

# The shield. As wide as a dwarf's place in the line; its foot cut to a point, the middle of its top cut out for a
# spear. Two of them, one standing on the other as they do in the wall - the upper lapped `lap` short of the whole
# of its pointed foot over the lower - are as long as the king is tall in his armour, to the tip of his crest.
#   KING_TALL = (0.95 + 0.668) * 1.134 = 1.835 = 2 * h - foot + lap
# `off` is how far the upper course stands proud of the lower, so that neither is in the other.
SHIELD = dict(h=1.0, w=0.82, keel=0.035, foot=0.21, lap=0.045, off=0.06, notch=0.15, notchW=0.075, sillW=0.03, corner=0.07, band=0.19, bandH=0.06, boss=-0.07,
              gripX=0.26, gripZ=-0.11, gripLo=-0.22, gripHi=0.19)


def inset(pts, by):
    """An outline (anticlockwise) drawn in from each of its edges by so much."""
    n = len(pts)
    lines = []
    for i, p in enumerate(pts):
        q = pts[(i + 1) % n]
        dx, dy = q[0] - p[0], q[1] - p[1]
        ln = math.hypot(dx, dy)
        lines.append((p[0] - dy / ln * by[i], p[1] + dx / ln * by[i], dx, dy))
    out = []
    for i in range(n):
        a, b = lines[(i + n - 1) % n], lines[i]
        t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / (a[2] * b[3] - a[3] * b[2])
        out.append((a[0] + a[2] * t, a[1] + a[3] * t))
    return out


def shield_pieces(boss=True):
    """About its middle, its face to +z: two flat panels of dark iron that meet in a ridge down its middle, their
    edges swept back from it. Its foot is cut to a point, and its upper corners at the slope of the foot; the middle
    of its top is cut out, for its bearer's spear. Side by side they close edge to edge; and a second course laps
    over the first by its pointed feet, each over the joint between two - so that the cut in the top of each shield
    of the lower course is left open, a port for a spear, and nothing else is.
    What it is told by: a shoe of black plate along both edges of the foot, a band across the shoulder that runs
    on from shield to shield in a wall, and a boss drawn up to a point over the ridge."""
    S = SHIELD
    hw, y0, y1 = S['w'] / 2, -S['h'] / 2, S['h'] / 2
    nw, sw, ny = S['notchW'], S['sillW'], y1 - S['notch']
    rise = S['foot'] / hw
    sweep = math.asin(S['keel'] / hw)

    def out_to(z):
        """How far out from the ridge a piece whose face stands at `z` may run, to end exactly at the shield's edge
        when the panel is swept back: so that two shields side by side touch, and neither is in the other."""
        return (hw - z * math.sin(sweep)) / math.cos(sweep)

    # One panel, from the ridge outwards: up the foot, up the side, across the corner and the top, down into the cut.
    edge = out_to(0.03)
    outline = [(0, y0), (edge, y0 + S['foot']), (edge, y1 - S['corner'] * rise), (edge - S['corner'], y1), (nw, y1), (sw, ny), (0, ny)]
    face = inset(outline, [0.03, 0.036, 0.036, 0.036, 0.03, 0.02, 0.0])
    ps = []
    for side in (1, -1):
        lit = plate if side > 0 else plate_l
        panel = [prism(outline, 0.03, plate_d)]
        # The field of it, standing a hair proud of its border, and hammered.
        field = prism(face, 0.012, lit.but(vary=0.1)).at(0, 0, 0.03)
        field.tint(0x2f343a, 0.22, lambda v: tri((v[:, 0] * 0.7 + v[:, 1]) * 9))
        panel.append(field)
        # The shoe: a band of black plate up the edge of the foot, from the point of it to the side.
        run = out_to(0.054)
        up = S['foot'] * run / edge
        panel.append(prism([(0, y0), (run, y0 + up), (run, y0 + up + 0.085), (0, y0 + 0.085)], 0.02, plate_d).at(0, 0, 0.034))
        for k in range(3):
            t = 0.24 + 0.3 * k
            panel.append(rivet(hw * t, y0 + S['foot'] * t + 0.043, 0.056, 0.014))
        # The band across the shoulder: from the ridge to the very edge - in a wall it runs on into the next shield.
        panel.append(box(run, S['bandH'], 0.02, plate_d, bevel=0.005).at(run / 2, S['band'], 0.038))
        for x in (0.12, 0.3):
            panel.append(rivet(x, S['band'], 0.05, 0.013))
        # Down the side, where the next shield stands against it - and none where the course above laps over.
        for y in (-0.2, -0.07, 0.06, 0.29):
            panel.append(rivet(hw - 0.02, y, 0.034, 0.011))
        # The cut for the spear: a cheek of worn iron up either side of it, where the shaft rubs.
        panel.append(prism([(sw, ny), (sw + 0.026, ny), (nw + 0.026, y1), (nw, y1)], 0.009, trim).at(0, 0, 0.03))
        for g in panel:
            g.rot('y', sweep)
            ps.append(g if side > 0 else g.scale(-1, 1, 1))
    # And the sill of it, which the spear lies on.
    ps.append(box(sw * 2 + 0.05, 0.026, 0.034, trim, bevel=0.006).at(0, ny - 0.011, 0.027))
    # The ridge itself: a bar set edge-on, from the point of the foot to the sill - with a clasp on it over the band,
    # where the two halves of that are riveted together, and a lozenge over the meeting of the shoes.
    lo, hi = y0 + 0.034, ny - 0.024
    ps.append(box(0.034, hi - lo, 0.034, plate_l.but(flat=False)).rot('y', math.pi / 4).at(0, (lo + hi) / 2, 0.026))
    ps.append(box(0.072, S['bandH'] + 0.022, 0.022, steel, bevel=0.007).at(0, S['band'], 0.05))
    ps.append(rivet(0, S['band'], 0.064, 0.013))
    ps.append(box(0.066, 0.066, 0.02, steel, bevel=0.006).rot('z', math.pi / 4).at(0, y0 + 0.088, 0.052))
    ps.append(rivet(0, y0 + 0.088, 0.065, 0.012))
    if boss:
        # The boss: four faces drawn up to a point, over the ridge, on a plate of its own.
        by = S['boss']
        ps.append(box(0.2, 0.2, 0.02, plate_d, bevel=0.006).rot('z', math.pi / 4).at(0, by, 0.04))
        ps.append(cone(0.1, 0.088, steel.but(flat=True), seg=4).rot('x', X90).at(0, by, 0.092))
        ps.append(rivet(0, by, 0.136, 0.018))
    # Behind: the grip - an upright bar bound in leather, on two studs.
    gx, back = S['gripX'] * math.cos(sweep), -S['gripX'] * math.sin(sweep) - 0.004
    lo, hi = S['gripLo'], S['gripHi']
    ps.append(cyl(0.02, 0.02, hi - lo + 0.07, strap, seg=6).at(gx, (hi + lo) / 2, S['gripZ']))
    for i in range(6):
        ps.append(torus(0.021, 0.006, leather, seg=6, sides=3).at(gx, lo + 0.055 + i * 0.062, S['gripZ']))
    for y in (lo - 0.015, hi + 0.015):
        ps.append(box(0.03, 0.03, back - S['gripZ'], plate_d).at(gx, y, (back + S['gripZ']) / 2))
    return ps


def wall_pieces(n=4):
    """A stretch of the wall, for looking at: `n` shields in the lower course and one fewer in the upper, each of
    those over the joint between two and lapped over them by its foot - as the game stands them. Its foot along
    z = 0. (What the two courses are long, together: 2 * h - foot + lap.)"""
    S = SHIELD
    ps = []
    for i in range(n):
        ps += each(shield_pieces(), lambda g: g.at((i - (n - 1) / 2) * S['w'], S['h'] / 2, 0))
    for i in range(n - 1):
        ps += each(shield_pieces(), lambda g: g.at((i - (n - 2) / 2) * S['w'], S['h'] * 1.5 - S['foot'] + S['lap'], S['off']))
    return ps


SPEAR = 3.24
SPEAR_HEAD = 0.46


def spear_head():
    """From the foot of its socket up: the socket and its ring, two lugs, and a long leaf of bright steel with a rib."""
    return [
        cyl(0.026, 0.031, 0.11, plate_d, seg=6).at(0, 0.055, 0),
        torus(0.03, 0.009, trim, seg=6, sides=4).at(0, 0.022, 0),
        box(0.16, 0.028, 0.024, plate_d, bevel=0.008).at(0, 0.1, 0),
        loft([(0.1, 0.024, 0.008), (0.19, 0.064, 0.02), (0.36, 0.038, 0.013), (SPEAR_HEAD, 0.002, 0.001)], steel.but(flat=True), seg=4, steps=1, turn=0.0),
    ]


# Where the shaft is bound with leather, from its butt: all the length a hand has it by. In the shield wall the
# front rank grips the fore end of it and the rank behind the after end - which is what brings the points of
# both ranks to the same line - and a thrust runs the shaft out through the hand along it.
SPEAR_BOUND = (0.4, 1.2)


def spear_pieces():
    """Standing on its butt at the origin: an oak shaft shod with an iron spike, bound with leather where the hands go."""
    top = SPEAR - SPEAR_HEAD
    sh = cyl(0.021, 0.025, top - 0.11, shaft, seg=6).at(0, 0.11 + (top - 0.11) / 2, 0)
    sh.tint(0x3e2c1c, 0.45, lambda v: tri(v[:, 1] * 7 + np.arctan2(v[:, 2], v[:, 0])) * 0.8)
    lo, hi = SPEAR_BOUND
    # The binding, and a whipping at each end of it: so that it reads as bound on, and not as a painted stripe.
    bound = [cyl(0.028, 0.028, hi - lo, leather, seg=6).at(0, (lo + hi) / 2, 0)]
    bound += [cyl(0.033, 0.033, 0.035, leather, seg=6).at(0, y, 0) for y in (lo, hi)]
    return [cone(0.027, 0.12, plate_d, seg=5).rot('x', math.pi).at(0, 0.06, 0), sh] + bound + each(spear_head(), lambda g: g.at(0, top, 0))


# ---- what a guard has: a halberd for both hands, a crossbow on its back, and bolts for it ----------------------------------
#
# The halberd is a dwarf's: short for a polearm - it has to go under a roof two cells high - and heavy in the
# head: a broad blade to hew with, a fluke behind it to hook with, and a spike over both. It is known from a
# spear at any distance by that head, and by its length.

HALBERD = 1.8
HALBERD_GRIP = (0.5, 1.05)


def halberd_pieces():
    """Standing on its butt at the origin, its blade towards +x: flat in the plane of x and y."""
    sock = HALBERD - 0.5
    sh = cyl(0.023, 0.026, sock - 0.1, shaft, seg=6).at(0, 0.1 + (sock - 0.1) / 2, 0)
    sh.tint(0x3e2c1c, 0.45, lambda v: tri(v[:, 1] * 7 + np.arctan2(v[:, 2], v[:, 0])) * 0.8)
    ps = [cone(0.028, 0.11, plate_d, seg=5).rot('x', math.pi).at(0, 0.055, 0), sh]
    lo, hi = HALBERD_GRIP
    ps.append(cyl(0.029, 0.029, hi - lo, leather, seg=6).at(0, (lo + hi) / 2, 0))
    ps += [cyl(0.034, 0.034, 0.035, leather, seg=6).at(0, y, 0) for y in (lo, hi)]
    # The socket, and the langets that run down the shaft from it, riveted through.
    ps.append(cyl(0.032, 0.036, 0.3, plate_d, seg=6).at(0, sock + 0.13, 0))
    for z in (-1, 1):
        ps.append(box(0.022, 0.3, 0.008, plate_d).at(0, sock - 0.16, z * 0.027))
        for y in (sock - 0.26, sock - 0.08):
            ps.append(rivet(0, y, z * 0.033, 0.011))
    ps.append(torus(0.036, 0.01, trim, seg=6, sides=4).at(0, sock - 0.015, 0))
    y0 = sock + 0.02
    # The blade: broad, its edge a shallow curve from beard to horn - the body black from the forge, the edge ground bright.
    inner = [(0.18, y0 - 0.1), (0.243, y0 + 0.008), (0.26, y0 + 0.14), (0.238, y0 + 0.27), (0.168, y0 + 0.375)]
    outer = [(0.208, y0 - 0.135), (0.288, y0 - 0.005), (0.31, y0 + 0.14), (0.283, y0 + 0.287), (0.196, y0 + 0.417)]
    body = [(0.022, y0 + 0.03)] + [(x + 0.006, y) for x, y in inner] + [(0.022, y0 + 0.23)]
    ps.append(prism(body, 0.022, plate_d).at(0, 0, -0.011))
    # (The bevel: a band from the body out to the edge, thin as the edge is.)
    ps.append(prism(outer + inner[::-1], 0.008, steel.but(flat=True)).at(0, 0, -0.004))
    # (A hole through it, as their smiths cut one: it lightens the head, and the eye knows the weapon by it.)
    ps.append(box(0.05, 0.05, 0.026, Skin(0x15171a, edge=0, ao=0)).rot('z', 0.785).at(0.15, y0 + 0.14, 0))
    # The fluke behind: a hook to pull a shield down by.
    fluke = [(-0.022, y0 + 0.06), (-0.2, y0 - 0.02), (-0.13, y0 + 0.12), (-0.022, y0 + 0.2)]
    ps.append(prism(fluke, 0.018, plate_d).at(0, 0, -0.009))
    # And the spike over both.
    ps.append(loft([(sock + 0.26, 0.03, 0.014), (sock + 0.31, 0.04, 0.016), (HALBERD, 0.002, 0.001)], steel.but(flat=True), seg=4, steps=1, turn=0.0))
    return ps


CROSSBOW = 0.62  # the length of its tiller
BOLT = 0.36


def bolt_pieces():
    """A bolt lying along z about its middle, its head towards +z: short, thick, with two vanes of leather."""
    h = BOLT / 2
    ps = [cyl(0.009, 0.009, BOLT - 0.07, oak, seg=5).rot('x', X90).at(0, 0, -0.035 + 0.035)]
    ps.append(loft([(0, 0.016, 0.016), (0.075, 0.001, 0.001)], steel.but(flat=True), seg=4, steps=1).rot('x', X90).at(0, 0, h - 0.075))
    for a in (0.5, -0.5):
        ps.append(box(0.002, 0.036, 0.09, Skin(0x8a7350, rough=0.9)).rot('z', a).at(0, 0, -h + 0.06))
    return ps


def crossbow_pieces(loaded=False):
    """A crossbow as it is held to shoot: its tiller along z about the hand, its bow across x at the fore end, the
    stirrup before that. Unspanned unless `loaded`: then the string is back on the nut, and a bolt lies in the groove."""
    ps = []
    L = CROSSBOW
    z0, z1 = -L * 0.44, L * 0.56
    till = box(0.05, 0.056, L, oak, bevel=0.012).at(0, 0, (z0 + z1) / 2)
    till.tint(0x3a2a1a, 0.5, lambda v: tri(v[:, 2] * 23 + v[:, 0] * 40) * 0.7)
    ps.append(till)
    # The butt: deeper than the rest of it, for the shoulder.
    ps.append(box(0.054, 0.1, 0.13, oak_d, bevel=0.014).at(0, -0.018, z0 + 0.065))
    # The bow: a lath of steel, lashed into the fore end, its arms swept back.
    bz = z1 - 0.07
    arms = [(-0.31, 0, bz - 0.1), (-0.2, 0, bz - 0.035), (0, 0, bz), (0.2, 0, bz - 0.035), (0.31, 0, bz - 0.1)]
    pull = 0.2 if loaded else 0.0
    if loaded:
        arms = [(-0.29, 0, bz - 0.14), (-0.19, 0, bz - 0.05), (0, 0, bz), (0.19, 0, bz - 0.05), (0.29, 0, bz - 0.14)]
    ps.append(tube(arms, [0.011, 0.016, 0.02, 0.016, 0.011], steel.but(flat=True), sides=4, steps=2).scale(1, 1.5, 1))
    ps.append(box(0.07, 0.074, 0.06, leather, bevel=0.01).at(0, 0, bz))
    tipz = arms[0][2]
    ps.append(tube([(arms[0][0], 0.012, tipz), (0, 0.036, tipz - pull), (arms[-1][0], 0.012, tipz)], 0.006, Skin(0xd6caa8, rough=0.9, edge=0), sides=3, steps=1))
    # The stirrup the foot goes in to span it.
    ps.append(torus(0.045, 0.008, plate_d, seg=8, sides=4).rot('z', X90).scale(1, 1.25, 1).at(0, 0, z1 + 0.04))
    # The nut and the long tickler under it.
    ps.append(cyl(0.017, 0.017, 0.03, trim, seg=6).rot('z', X90).at(0, 0.03, bz - 0.3))
    ps.append(box(0.012, 0.012, 0.24, plate_d).rot('x', 0.1).at(0, -0.045, bz - 0.4))
    # A plate of iron over the top of the tiller where the string runs.
    ps.append(box(0.036, 0.006, 0.3, plate_d).at(0, 0.03, bz - 0.15))
    if loaded:
        ps += each(bolt_pieces(), lambda g: g.at(0, 0.042, bz - 0.3 + BOLT / 2 + 0.02))
    return ps


# The guard stand: a cell of floor. A stump for the suit, as on the racks; behind it a post of oak, and at the
# post's side a cup and a fork that the halberd stands in, its head high over the helm. By the halberd it is
# told from a rack at a glance.
GUARD = dict(plinth=0.14, suitZ=0.2, postZ=-0.36, halX=0.25, halZ=-0.3)


def guard_stand_pieces():
    G = GUARD
    ps = [chisel(box(0.94, G['plinth'], 0.94, stone_d, bevel=0.022)).at(0, G['plinth'] / 2, 0)]
    stump(ps, 0, G['plinth'], G['suitZ'])
    # The post: oak, squared, on a foot of iron, with a cap of iron on its head.
    top = 1.42
    post = box(0.1, top - G['plinth'], 0.1, oak_d, bevel=0.014).at(0, (top + G['plinth']) / 2, G['postZ'])
    post.tint(0x3a2a1a, 0.5, lambda v: tri(v[:, 1] * 17 + v[:, 0] * 30) * 0.7)
    ps.append(post)
    ps.append(box(0.15, 0.09, 0.15, plate_d, bevel=0.012).at(0, G['plinth'] + 0.045, G['postZ']))
    ps.append(box(0.13, 0.04, 0.13, plate_d, bevel=0.01).at(0, top + 0.02, G['postZ']))
    # For the halberd: a cup of iron in the plinth, and a fork on an arm from the post.
    ps.append(cyl(0.05, 0.055, 0.04, plate_d, seg=8).at(G['halX'], G['plinth'] + 0.02, G['halZ']))
    ps.append(box(G['halX'] + 0.02, 0.03, 0.03, plate_d).at(G['halX'] / 2, 1.22, G['postZ'] + 0.02))
    for s in (-1, 1):
        ps.append(box(0.016, 0.05, 0.1, plate_d).at(G['halX'] + s * 0.04, 1.22, G['halZ'] + 0.01))
    return ps


def guard_gear_pieces():
    """What stands on it besides the suit: the halberd in its fork."""
    G = GUARD
    return each(halberd_pieces(), lambda g: g.rot('y', 0.6).at(G['halX'], G['plinth'] + 0.03, G['halZ']))


# ---- the crossbow dwarf: a coat of ring mail, a hat of iron, a quiver; and its stand, with a bench of stone -------------

# Ring mail: duller than plate and never of one tone - each ring catches the light by itself. It is made in narrow
# rows, each hanging a little over the one beneath, of two tones that are near each other, and every face of it of
# its own: at a distance a grey that glitters, not stripes. Its hems are cut in points, as mail is.
mail = Skin(0x6b7179, metal=0.8, rough=0.55, vary=0.3, flat=True)
mail_d = Skin(0x5a6068, metal=0.8, rough=0.6, vary=0.3, flat=True)
hide = Skin(0x5a4029, rough=0.8)
vane = Skin(0xb8a070, rough=0.9)

# The coat over a dwarf's tunic, from above its hem to under the arms; and the mantle of mail over the shoulders.
# (The hem of the tunic and the points of its own mantle are left to show: by their colour a dwarf is known.)
COAT = [(0.372, 0.322, 0.234), (0.45, 0.3, 0.214), (0.53, 0.282, 0.196), (0.6, 0.3, 0.212), (0.72, 0.308, 0.208), (0.8, 0.3, 0.19)]
MANTLE = [(0.752, 0.408, 0.264), (0.82, 0.398, 0.254), (0.9, 0.314, 0.204), (0.95, 0.204, 0.154), (0.975, 0.15, 0.128)]


def shape_at(rows, y):
    if y <= rows[0][0]:
        return rows[0][1], rows[0][2]
    for a, b in zip(rows, rows[1:]):
        if y <= b[0]:
            t = (y - a[0]) / (b[0] - a[0])
            return a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t
    return rows[-1][1], rows[-1][2]


def mail_rows(y0, y1, n, ring, seg=20, lap=0.006, cz=0.004, power=2.6, dag=0.0, teeth=10):
    """Rows of mail from y0 up to y1, over a shape given by `ring(y)`: each stands out a little at its foot. The
    lowest may be cut in points `dag` deep."""
    ps = []
    h = (y1 - y0) / n
    for i in range(n):
        a, b = y0 + i * h, y0 + (i + 1) * h
        (ax, az), (bx, bz) = ring(a), ring(b)
        row = loft([(a, ax + lap, az + lap, 0, cz, power), (b + 0.005, bx, bz, 0, cz, power)], mail if i % 2 == 0 else mail_d, seg=seg, steps=1, caps='none')
        if i == 0 and dag > 0:
            def cut(v, a=a):
                low = v[:, 1] < a + 0.001
                v[:, 1] -= dag * tri(np.arctan2(v[:, 2], v[:, 0]) * (teeth / 2)) * low
                return v
            row.warp(cut)
        ps.append(row)
    return ps


def coat_pieces():
    """The mail itself: the coat, and the mantle over the shoulders."""
    ps = mail_rows(COAT[0][0], COAT[-1][0], 13, lambda y: shape_at(COAT, y)[:2], dag=0.03, teeth=20)
    ps += mail_rows(MANTLE[0][0], MANTLE[-1][0], 6, lambda y: shape_at(MANTLE, y)[:2], cz=-0.006, power=2.3, dag=0.028, teeth=16)
    return ps


def quiver_pieces():
    """A quiver standing on its foot at the origin: a tube of hide bound with iron, and the vanes of a dozen bolts in its mouth."""
    ps = [cyl(0.058, 0.046, 0.3, hide, seg=8).at(0, 0.15, 0)]
    ps.append(cyl(0.062, 0.062, 0.03, plate_d, seg=8).at(0, 0.287, 0))
    ps.append(cyl(0.05, 0.05, 0.025, plate_d, seg=8).at(0, 0.014, 0))
    for i in range(7):
        a = i * 0.9
        r = 0.03 if i < 6 else 0.0
        x, z = math.cos(a) * r, math.sin(a) * r
        ps.append(cyl(0.008, 0.008, 0.1, oak, seg=4).at(x, 0.33, z))
        for t in (0.4, -0.4):
            ps.append(box(0.002, 0.07, 0.03, vane).rot('y', a + t).at(x, 0.345, z))
    return ps


def mail_pieces():
    """From the feet, over the dwarf's own clothes: a coat of ring mail to the thigh, a collar of hide, a broad
    belt; and a strap from the left shoulder to the quiver at the right hip."""
    ps = coat_pieces()
    ps.append(band(0.955, 0.99, 0.155, 0.13, hide, n=2.2, seg=14, lip=0.01))
    bx, bz = shape_at(COAT, 0.5)
    ps.append(band(0.468, 0.536, bx + 0.012, bz + 0.012, leather, seg=16, lip=0.008, cz=0.004))
    ps.append(box(0.1, 0.085, 0.03, plate_l, bevel=0.01).at(0, 0.502, bz + 0.016))
    ps.append(box(0.045, 0.034, 0.034, plate_d, bevel=0.006).at(0, 0.502, bz + 0.022))
    # The strap of the quiver: from under the mantle at the left, across the breast and the back, down to the right hip.
    for s in (1, -1):
        path = [(0.25, 0.77, s * 0.16), (0.1, 0.69, s * 0.222), (-0.1, 0.6, s * 0.226), (-0.29, 0.52, s * 0.1)]
        ps.append(tube(path, 0.028, strap, sides=4, steps=2, squash=0.3, up=(0, 0, s)))
    ps += each(quiver_pieces(), lambda g: g.rot('x', -0.3).rot('z', -0.16).at(-0.35, 0.27, -0.03))
    return ps


def mail_sleeve_pieces():
    """Hanging from the shoulder, over the sleeve: a short sleeve of mail, in three rows; and a bracer of hide on the forearm."""
    arm = [(-0.18, 0.106, 0.106), (-0.12, 0.11, 0.11), (-0.05, 0.113, 0.113), (0.01, 0.111, 0.111), (0.05, 0.098, 0.098)]
    ps = mail_rows(arm[0][0], arm[-1][0], 6, lambda y: shape_at(arm, y), seg=10, lap=0.005, cz=0.0, power=2.0, dag=0.022, teeth=10)
    ps.append(loft([(0.05, 0.1, 0.1), (0.082, 0.056, 0.056), (0.094, 0.004, 0.004)], mail_d, seg=10, steps=1, caps='none'))
    ps.append(loft([(-0.262, 0.094, 0.096), (-0.19, 0.106, 0.108)], hide, seg=10, steps=1, caps='none'))
    for y in (-0.247, -0.205):
        ps.append(torus(0.1, 0.007, leather, seg=10, sides=4).at(0, y, 0))
    return ps


def mail_hat_pieces():
    """About the neck. A hat of iron with a broad brim, hammered out of one piece - the hat of one who looks up and
    out from a wall, and must not be dazzled or hit from above; under it a hood of mail to the shoulders, open
    at the face; and in its brow the stone the dwarfs are seen by in the dark."""
    ps = [loft([(B + 0.012, 0.2, 0.2), (B + 0.07, 0.197, 0.197), (B + 0.135, 0.166, 0.166), (B + 0.178, 0.1, 0.1), (B + 0.194, 0.02, 0.02)], plate, seg=10, steps=1, caps='none').grad(0.9, 1.06)]
    # The brim: down and out all round, a little longer before and behind.
    ps.append(loft([(B - 0.03, 0.31, 0.33), (B - 0.022, 0.312, 0.332), (B + 0.016, 0.205, 0.205), (B + 0.03, 0.198, 0.198)], plate_d, seg=10, steps=1, caps='none'))
    ps.append(loft([(B - 0.03, 0.31, 0.33), (B + 0.012, 0.19, 0.19)], Skin(0x24272c, rough=0.8, edge=0), seg=10, steps=1, caps='none').outward())
    ps.append(torus(0.2, 0.011, plate_l, seg=10, sides=4).at(0, B + 0.03, 0))
    for i in range(10):
        a = (i + 0.5) / 10 * math.tau
        ps.append(rivet(math.sin(a) * 0.2, B + 0.048, math.cos(a) * 0.2, 0.01))
    ps.append(ball(0.028, Skin(0x7ff5ea, glow=1.3, flat=True, edge=0, ao=0), sub=1).scale(1, 1.2, 0.7).at(0, B + 0.085, 0.19))
    ps.append(torus(0.031, 0.007, trim, seg=8, sides=4).rot('x', X90).scale(1, 1.2, 1).at(0, B + 0.085, 0.187))
    # The hood of mail: three rows from the hat to the shoulders, cut away before the face.
    hood = mail_rows(B - 0.2, B + 0.02, 5, lambda y: (0.19 + (B + 0.02 - y) * 0.3, 0.19 + (B + 0.02 - y) * 0.26), seg=14, lap=0.006, cz=0.0, power=2.0, dag=0.02, teeth=14)
    for g in hood:
        g.f = [q for q in g.f if not all(g.v[i][2] > 0.105 for i in q)]
    return ps + hood


# The crossbow stand: a cell of floor. Before: a bench of stone, low, as a dwarf sits - a slab on two blocks, and
# a slab on edge behind it for the back. Behind that, on a foot of stone: a post of oak with a bar across it, on
# which the coat of mail hangs by its shoulders, and a knob on its head for the hat. Off duty the crossbow stands
# on the bench against the back, and the quiver beside it; on duty the bench has a dwarf on it.
# (The seat is at the height of a dwarf's thigh when its feet are on the floor.)
BOW = dict(seatY=0.175, seatZ=0.28, backZ=0.025, backY=0.52, postZ=-0.3, barY=1.18, topY=1.4)


def bow_stand_pieces():
    W = BOW
    ps = [chisel(box(0.92, 0.085, 0.36, stone, bevel=0.02)).at(0, W['seatY'] - 0.0425, W['seatZ'])]
    for s in (-1, 1):
        ps.append(chisel(box(0.15, W['seatY'] - 0.085, 0.3, stone_d, bevel=0.016)).at(s * 0.3, (W['seatY'] - 0.085) / 2, W['seatZ']))
    ps.append(chisel(box(0.94, W['backY'], 0.11, stone_d, bevel=0.022)).at(0, W['backY'] / 2, W['backZ']))
    ps.append(chisel(box(0.94, 0.14, 0.4, stone_d, bevel=0.022)).at(0, 0.07, W['postZ'] + 0.03))
    post = box(0.09, W['topY'] - 0.14, 0.09, oak_d, bevel=0.013).at(0, (W['topY'] + 0.14) / 2, W['postZ'])
    post.tint(0x3a2a1a, 0.5, lambda v: tri(v[:, 1] * 17 + v[:, 0] * 30) * 0.7)
    ps.append(post)
    ps.append(box(0.14, 0.08, 0.14, plate_d, bevel=0.012).at(0, 0.18, W['postZ']))
    ps.append(box(0.56, 0.06, 0.06, oak_d, bevel=0.012).at(0, W['barY'], W['postZ']))
    for s in (-1, 1):
        ps.append(box(0.17, 0.045, 0.045, oak_d, bevel=0.008).rot('z', s * 0.785).at(s * 0.085, W['barY'] - 0.09, W['postZ']))
    ps.append(ball(0.075, oak, sub=1).scale(1, 0.8, 1).at(0, W['topY'] + 0.03, W['postZ']))
    return ps


def bow_gear_pieces():
    """What is on it off duty: the coat on its bar with the sleeves hanging, the hat on the knob; the crossbow stood on
    the bench against the back, its bow uppermost, and the quiver by it."""
    W = BOW
    up = W['barY'] + 0.03 - 0.9
    coat = coat_pieces() + [band(0.955, 0.99, 0.155, 0.13, hide, n=2.2, seg=14, lip=0.01)]
    ps = each(coat, lambda g: g.scale(0.94, 1, 0.5).at(0, up, W['postZ'] + 0.01))
    for s in (-1, 1):
        ps += each(mail_sleeve_pieces()[:-3], lambda g: g.scale(1, 1, 0.6).rot('z', s * 0.12).at(s * 0.3, W['barY'] + 0.0, W['postZ'] + 0.01))
    ps += each(mail_hat_pieces(), lambda g: g.at(0, W['topY'] + 0.06 - (B + 0.15), W['postZ']))
    lean = 0.2
    ps += each(crossbow_pieces(), lambda g: g.rot('x', -X90 - lean).at(-0.17, W['seatY'] + CROSSBOW * 0.44 * math.cos(lean) + 0.02, W['seatZ'] - 0.02 - CROSSBOW * 0.44 * math.sin(lean) + 0.1))
    ps += each(quiver_pieces(), lambda g: g.rot('x', -0.22).at(0.3, W['seatY'], W['seatZ'] - 0.02))
    return ps


# ---- what a dwarf carries of them, and how they lie in the stores ---------------------------------------------------------


def suit_pieces(skirt=False, king=False):
    """A suit as it is carried, stored or stood on a rack: the cuirass standing on its own foot, the helm on its collar."""
    foot = 0.315 if skirt else 0.45
    ps = each(cuirass_pieces(skirt), lambda g: g.at(0, -foot, 0))
    return ps + each(helm_pieces(king), lambda g: g.at(0, 0.985 - B - foot, 0))


ARMS_CARRY = [(0.28, 0.34), (0.1, 0.36), (1.005, 0), (1.005, 0)]


def load_pieces():
    suit = each(suit_pieces(), lambda g: g.at(0, ARMS_CARRY[0][0], ARMS_CARRY[0][1]))
    shield = each(shield_pieces(), lambda g: g.at(0, ARMS_CARRY[1][0] + SHIELD['h'] / 2, ARMS_CARRY[1][1] + 0.05))

    def bundle(n):
        ps = []
        for i in range(n):
            for g in spear_pieces():
                g.rot('y', rr(i, 2) * 3).at(0, -1.3, 0).rot('x', -(X90 - 0.34 - rr(i, 3) * 0.04)).rot('y', (rr(i, 4) - 0.5) * 0.08)
                ps.append(g.at(SHOULDER_X - 0.02 + ((i % 2) - 0.5) * 0.045, ARMS_CARRY[2][0] + 0.03 + (i >> 1) * 0.04, 0))
        return ps

    return [suit, shield, bundle(2), bundle(4)]


def pile_pieces():
    def suits(spots, sc):
        ps = []
        for x, z, turn in spots:
            ps += each(suit_pieces(), lambda g: g.scale(sc).rot('y', turn).at(x, 0, z))
        return ps

    def shields(n):
        ps = []
        for i in range(n):
            for g in shield_pieces():
                g.scale(0.84).rot('x', -X90).rot('y', (rr(i, 5) - 0.5) * 0.5 + (i % 2) * 0.16)
                ps.append(g.at((rr(i, 6) - 0.5) * 0.05, 0.09 + i * 0.07, (rr(i, 7) - 0.5) * 0.05))
        return ps

    def spears(n):
        ps = []
        for i in range(n):
            layer = i >> 2
            for g in spear_pieces():
                g.scale(0.8, 0.41, 0.8).at(0, -0.66, 0).rot('x', X90).rot('y', 0.785 + (rr(i, 8) - 0.5) * 0.2 + layer * 1.571)
                ps.append(g.at(((i % 4) - 1.5) * 0.065, 0.02 + layer * 0.04, ((i % 4) - 1.5) * -0.065 + (rr(i, 9) - 0.5) * 0.04))
        return ps

    return [
        [suits([(0, 0, 0.2)], 0.8), suits([(-0.23, 0.02, 0.35), (0.23, -0.02, -0.3)], 0.68), suits([(-0.23, -0.2, 0.3), (0.23, -0.2, -0.3), (0, 0.22, 0.05)], 0.66), suits([(-0.23, -0.22, 0.3), (0.23, -0.22, -0.3), (-0.23, 0.22, -0.1), (0.23, 0.22, 0.15)], 0.64)],
        [shields(1), shields(2), shields(4), shields(6)],
        [spears(1), spears(2), spears(4), spears(8)],
    ]


# ---- the racks --------------------------------------------------------------------------------------------------------

RACK = dict(cols=(-1.05, -0.35, 0.35, 1.05), plinth=0.14, suitZ=0.2, shieldY=1.0, shieldZ=-0.115, lap=0.06, spearY=1.655, spearStep=0.075, spearZ=-0.23, spearLap=0.05, spearRise=0.04)
KING_RACK = dict(plinth=0.2, suitZ=0.2, shieldY=1.72, shieldZ=-0.085, spearX=-0.92, spearY=0.215, spearZ=-0.262, spearLean=math.asin(1.84 / SPEAR))


def chisel(p, k=70):
    """The marks of the chisel across a dressed face."""
    return p.tint(0x3f4043, 0.28, lambda v: tri((v[:, 0] * 0.5 + v[:, 1]) * k))


def stump(ps, x, y, z):
    """A stump of stone for a suit to stand over: its shoulders, and a knob for the helm."""
    ps.append(loft([(y, 0.12, 0.1, x, z, 5), (y + 0.5, 0.102, 0.085, x, z, 5)], rough, seg=12, steps=1))
    ps.append(box(0.4, 0.1, 0.16, rough, bevel=0.025).at(x, y + 0.52, z))
    ps.append(rock(0.19, 0.19, 0.19, rough, seed=int(abs(x) * 100) + 5, sub=2, rough=0.06).at(x, y + 0.75, z))
    ps.append(cyl(0.035, 0.045, 0.1, rough, seg=7).at(x, y + 0.62, z))


def block_wall(ps, half, y, z, courses, seed):
    """A wall of great blocks that break joint, from `y` up: its face is at `z + 0.1`."""
    for c, h in enumerate(courses):
        inner = (-0.49, 0.01, 0.52) if c % 2 == 0 else (-0.73, -0.2, 0.29, 0.75)
        joints = [-half] + [j * half for j in inner] + [half]
        for i in range(len(joints) - 1):
            w = joints[i + 1] - joints[i]
            g = box(w - 0.012, h - 0.012, 0.2 + rr(seed, 1) * 0.03, stone_d if seed % 3 == 0 else stone, bevel=0.018)
            ps.append(chisel(g.tone(0.92 + rr(seed, 2) * 0.16), 50 + rr(seed, 3) * 40).at((joints[i] + joints[i + 1]) / 2, y + h / 2, z))
            seed += 1
        y += h
    # What is behind the joints: dark, so that nothing shows through them.
    tot = sum(courses)
    ps.append(box(half * 2 - 0.03, tot - 0.02, 0.16, Skin(0x2a2b2d, edge=0)).at(0, y - tot / 2, z))


def rack_pieces():
    """Three cells wide, one deep, two high. A plinth, and behind it a wall of dressed stone with a coping. Before the
    wall, four stumps of stone, each with a knob for a head; a peg of iron behind each for a shield; and under the
    coping, hooks of iron for the spears to lie on."""
    R = RACK
    ps = [chisel(box(2.96, R['plinth'], 0.94, stone_d, bevel=0.022)).at(0, R['plinth'] / 2, 0)]
    block_wall(ps, 1.46, R['plinth'], -0.385, [0.6, 0.6, 0.58], 3)
    ps.append(chisel(box(2.98, 0.1, 0.36, stone_d, bevel=0.022)).at(0, 1.95, -0.31))
    ps.append(box(2.9, 0.035, 0.3, stone, bevel=0.012).at(0, 1.885, -0.33))
    for x in R['cols']:
        stump(ps, x, R['plinth'], R['suitZ'])
        ps.append(cyl(0.02, 0.02, 0.1, plate_d, seg=6).rot('x', X90).at(x, R['shieldY'] + 0.3, -0.25))
        ps.append(cyl(0.034, 0.034, 0.012, plate_d, seg=6).rot('x', X90).at(x, R['shieldY'] + 0.3, -0.27))
    for i in range(4):
        z = R['spearZ'] + (i % 2) * R['spearLap']
        for x in (-0.95, 0.95):
            y = R['spearY'] + i * R['spearStep'] - 0.034
            ps.append(box(0.03, 0.016, z + 0.3, plate_d).at(x, y, (z - 0.27) / 2 + 0.015))
            ps.append(box(0.03, 0.04, 0.014, plate_d).at(x, y + 0.012, z + 0.036))
    return ps


def rack_suit(king=False):
    R = KING_RACK if king else RACK
    return each(suit_pieces(True, king), lambda g: g.at(0, R['plinth'], R['suitZ']))


def king_rack_pieces():
    """Two cells wide, one deep, three high. A slab of dressed stone as tall as the hall, on a broad plinth, with a
    crown cut in it under its head. A stump before it for his suit, between two low cheeks; pegs in the slab for his
    shield; a cup in the plinth and a fork at the slab's shoulder for his spear."""
    K = KING_RACK
    ps = [chisel(box(1.96, K['plinth'] - 0.06, 0.94, stone_d, bevel=0.022)).at(0, (K['plinth'] - 0.06) / 2, 0), box(1.84, 0.06, 0.86, stone, bevel=0.016).at(0, K['plinth'] - 0.03, 0)]
    block_wall(ps, 0.97, K['plinth'], -0.39, [0.56, 0.52, 0.52, 0.5, 0.42], 11)
    ps.append(chisel(box(1.96, 0.22, 0.24, stone_d, bevel=0.024)).at(0, 2.83, -0.375))
    ps.append(box(1.9, 0.04, 0.215, stone, bevel=0.012).at(0, 2.7, -0.385))
    # The crown, cut in relief: a band and three points, the middle one tallest.
    ps.append(box(0.56, 0.07, 0.05, dress_l, bevel=0.012).at(0, 2.44, -0.27))
    for x, w, h in ((0, 0.16, 0.2), (-0.2, 0.13, 0.14), (0.2, 0.13, 0.14)):
        ps.append(prism([(-w / 2, 0), (w / 2, 0), (0, h)], 0.045, dress_l).at(x, 2.475, -0.293))
        ps.append(ball(0.026, dress_l, sub=1).soft(70).at(x, 2.48 + h, -0.268))
    for x in (-0.2, 0, 0.2):
        ps.append(ball(0.016, dress_l, sub=1).soft(70).at(x, 2.44, -0.243))
    # The cheeks: two low walls that stand out to either side of the suit, their heads sloped to the front.
    for sx in (-1, 1):
        ps.append(chisel(box(0.16, 0.5, 0.52, stone_d, bevel=0.022)).at(sx * 0.88, K['plinth'] + 0.25, 0.1))
        top = box(0.16, 0.2, 0.52, stone, bevel=0.022)
        top.warp(lambda v: v + np.stack([0 * v[:, 0], -0.3 * v[:, 2] * (v[:, 1] > 0), 0 * v[:, 0]], axis=1))
        ps.append(top.at(sx * 0.88, K['plinth'] + 0.6, 0.1))
    stump(ps, 0, K['plinth'], K['suitZ'])
    for sx in (-1, 1):
        ps.append(cyl(0.02, 0.02, 0.12, plate_d, seg=6).rot('x', X90).at(sx * 0.2, K['shieldY'] + 0.3, -0.24))
    ps.append(cyl(0.05, 0.05, 0.03, plate_d, seg=8).at(K['spearX'], K['plinth'] + 0.015, K['spearZ']))
    fy = 2.52
    fx = K['spearX'] + (fy - K['spearY']) * math.tan(K['spearLean'])
    for s in (-1, 1):
        ps.append(box(0.016, 0.05, 0.09, plate_d).at(fx + s * 0.04, fy, K['spearZ'] + 0.01))
    return ps


# ---- the armourer's bench -----------------------------------------------------------------------------------------------


def grain(p, axis=0, k=40):
    return p.tint(0x3a2a18, 0.45, lambda v: tri(v[:, axis] * k + v[:, (axis + 1) % 3] * 3) * 0.8)


def smithy_pieces():
    """Three cells wide, one deep, two high. To the left an anvil on a block of stone and a tub to quench in; then an
    oak bench on stone trestles, with a breastplate half beaten out over a stake, a helm in the making, and sheets of
    plate; and behind it all a frame, with a shield hung on it that wants only its boss, tongs and hammers, and
    shafts for spears."""
    ps = []
    for x in (-1.42, 0.1, 1.42):
        ps.append(grain(box(0.1, 1.9, 0.1, oak_d, bevel=0.012), 1, 30).at(x, 0.95, -0.42))
        ps.append(box(0.14, 0.06, 0.14, oak_d, bevel=0.012).at(x, 0.03, -0.42))
    ps.append(grain(box(2.94, 0.1, 0.12, oak_d, bevel=0.012), 0, 30).at(0, 1.86, -0.42))
    ps.append(grain(box(1.3, 0.06, 0.08, oak_d, bevel=0.01), 0, 30).at(0.76, 1.2, -0.42))
    for x, s in ((-1.42, 1), (1.42, -1), (0.1, 1), (0.1, -1)):
        ps.append(box(0.3, 0.05, 0.06, oak_d, bevel=0.008).rot('z', s * 0.78).at(x + s * 0.13, 1.7, -0.42))
    # The anvil, on its block: a waist, a broad face, a horn to the left and a heel to the right.
    AX = -0.92
    ps.append(rock(0.62, 0.46, 0.6, Skin(0x4e4c49, rough=0.95, vary=0.1), seed=41, sub=2, rough=0.1).at(AX, 0.23, 0.02))
    ps.append(box(0.36, 0.08, 0.3, plate_d.but(flat=False), bevel=0.014).at(AX, 0.5, 0.02))
    ps.append(loft([(0.54, 0.15, 0.12, AX, 0.02, 6), (0.62, 0.1, 0.1, AX, 0.02, 6), (0.7, 0.2, 0.115, AX + 0.02, 0.02, 6)], plate_d.but(flat=False), seg=12, steps=3))
    ps.append(box(0.44, 0.1, 0.24, plate.but(flat=False), bevel=0.016).at(AX + 0.04, 0.75, 0.02))
    ps.append(cone(0.085, 0.3, plate.but(flat=False), seg=10).rot('z', X90).scale(1, 0.85, 1.2).at(AX - 0.33, 0.762, 0.02))
    ps.append(box(0.44, 0.012, 0.24, steel, bevel=0.004).at(AX + 0.04, 0.806, 0.02))
    ps.append(box(0.03, 0.02, 0.03, Skin(0x1c1e22, edge=0)).at(AX + 0.2, 0.806, 0.07))
    # A hammer left lying on it.
    ps.append(cyl(0.02, 0.023, 0.36, oak, seg=7).rot('x', X90).rot('y', 0.5).at(AX + 0.06, 0.835, 0.03))
    ps.append(box(0.16, 0.085, 0.085, plate_d.but(flat=False), bevel=0.014).rot('y', 0.5).at(AX + 0.15, 0.855, -0.115))
    # The tub: staves bound in iron, and dark water in it.
    tub = loft([(0, 0.17, 0.17), (0.4, 0.2, 0.2)], oak_d, seg=18, steps=1, caps='bottom')
    tub.tint(0x2a1c10, 0.8, lambda v: np.clip(1 - np.abs(((np.arctan2(v[:, 2], v[:, 0]) / math.tau * 12) % 1) - 0.5) * 2, 0, 1) ** 6)
    ps.append(tub.at(-0.38, 0, 0.26))
    ps.append(torus(0.196, 0.012, plate_d, seg=18, sides=4).at(-0.38, 0.33, 0.26))
    ps.append(torus(0.18, 0.012, plate_d, seg=18, sides=4).at(-0.38, 0.1, 0.26))
    ps.append(torus(0.2, 0.012, oak_d, seg=18, sides=4).at(-0.38, 0.4, 0.26))
    ps.append(cyl(0.192, 0.192, 0.01, Skin(0x1a2a33, metal=0.6, rough=0.2, edge=0), seg=18).at(-0.38, 0.35, 0.26))
    # The bench: stone trestles, an oak top of three planks, a rail.
    BX = 0.78
    for x in (BX - 0.52, BX + 0.52):
        ps.append(chisel(box(0.28, 0.66, 0.74, rough, bevel=0.025)).at(x, 0.33, 0.04))
    for i in range(3):
        ps.append(grain(box(1.42, 0.13, 0.285, oak, bevel=0.016).tone(0.94 + i * 0.05), 0, 26 + i * 5).at(BX, 0.725, 0.02 + (i - 1) * 0.293))
    ps.append(box(0.8, 0.08, 0.09, oak_d, bevel=0.012).at(BX, 0.22, 0.2))
    # On it: a stake with a breastplate over it.
    ps.append(cyl(0.05, 0.07, 0.2, plate_d, seg=7).at(BX - 0.34, 0.89, 0.02))
    ps += each(cuirass_pieces(False)[:3], lambda g: g.at(0, -0.45, 0).rot('y', 0.3).at(BX - 0.34, 0.93, 0.03))
    # The skull of a helm, upside down, with its band lying by it; sheets of plate; rivets in a bowl.
    skull = ring8([(0.19, 0.2), (0.186, 0.14), (0.13, 0.05), (0.05, 0.008), (0.004, 0)], plate)
    inside = ring8([(0.184, 0.2), (0.18, 0.14), (0.124, 0.056), (0.05, 0.016), (0.004, 0.01)], plate_d)
    inside.f = [tuple(reversed(q)) for q in inside.f]
    ps += [skull.at(BX + 0.2, 0.795, 0.2), inside.at(BX + 0.2, 0.795, 0.2)]
    ps.append(torus(0.19, 0.016, plate_l, seg=8, sides=4).at(BX + 0.2, 0.805, -0.2))
    for i in range(3):
        ps.append(box(0.34, 0.016, 0.26, plate_d if i == 1 else plate, bevel=0.004).rot('y', (rr(i, 1) - 0.5) * 0.3).at(BX + 0.5, 0.8 + i * 0.018, -0.18))
    ps.append(loft([(0, 0.05, 0.05), (0.05, 0.07, 0.07)], oak_d, seg=9, steps=1, caps='bottom').at(BX + 0.56, 0.79, 0.26))
    for i in range(5):
        ps.append(rivet(BX + 0.56 + math.cos(i * 1.3) * 0.03, 0.84, 0.26 + math.sin(i * 1.3) * 0.03, 0.016))
    # A vice at the front edge.
    ps.append(box(0.16, 0.14, 0.14, plate_d.but(flat=False), bevel=0.014).at(BX - 0.02, 0.86, 0.36))
    ps.append(cyl(0.016, 0.016, 0.3, steel, seg=6).rot('x', X90).at(BX - 0.02, 0.88, 0.47))
    ps.append(cyl(0.008, 0.008, 0.14, steel, seg=5).at(BX - 0.02, 0.88, 0.6))
    # Hung on the frame behind the anvil: a shield that wants only its boss. Beside it, tongs and two hammers.
    ps += each(shield_pieces(False), lambda g: g.at(-0.98, 1.2, -0.27))
    for sx in (-1, 1):
        ps.append(box(0.02, 0.1, 0.02, plate_d).at(-0.98 + sx * 0.2, 1.84, -0.3))
    for s in (-1, 1):
        ps.append(box(0.02, 0.42, 0.02, plate_d).rot('z', s * 0.07).at(-0.2 + s * 0.02, 1.6, -0.4))
    ps.append(rivet(-0.2, 1.52, -0.39, 0.014, plate_d))
    for x in (-0.5, -0.36):
        ps.append(cyl(0.017, 0.019, 0.36, oak, seg=6).at(x, 1.62, -0.4))
        ps.append(box(0.12, 0.07, 0.07, plate_d.but(flat=False), bevel=0.01).at(x, 1.43, -0.4))
    # Spearheads, hung by their sockets from the rail over the bench; and the shafts they are for, along the top of the frame.
    for x in (0.46, 0.76, 1.06):
        ps += each(spear_head(), lambda g: g.rot('z', math.pi).at(x, 1.17, -0.37))
        ps.append(box(0.012, 0.05, 0.012, plate_d).at(x, 1.185, -0.37))
    for i in range(3):
        ps.append(cyl(0.021, 0.024, SPEAR - SPEAR_HEAD, shaft, seg=6).rot('z', X90).at((i - 1) * 0.02, 1.932, -0.455 + i * 0.044))
    return ps


# ---- all of it ------------------------------------------------------------------------------------------------------------


def P(name, pieces, **kw):
    return part('arms.' + name, pieces, group=GROUP, **kw)


def build():
    dskit.clear(GROUP)
    obs = [
        P('helm', helm_pieces(), ao=(0.3, 0.6), edge=0.45),
        P('kingHelm', helm_pieces(True), ao=(0.3, 0.5), edge=0.45),
        P('cuirass', cuirass_pieces(), ao=(0.35, 0.65), edge=0.45),
        P('arm', arm_pieces(), ao=(0.2, 0.5), edge=0.45),
        P('cuisse', cuisse_pieces(), ao=(0.2, 0.5), edge=0.45),
        P('greave', greave_pieces(), ao=(0.2, 0.5), edge=0.45),
        P('sabaton', sabaton_pieces(), ao=(0.2, 0.5), edge=0.45),
        P('shield', shield_pieces(), ao=(0.12, 0.6), edge=0.5),
        P('spear', spear_pieces(), ao=None, edge=0.45),
    ]
    for i, ps in enumerate(load_pieces()):
        obs.append(P('load%d' % i, ps, ao=(0.2, 0.5) if i < 2 else None, edge=0.45))
    for k, row in enumerate(pile_pieces()):
        for i, ps in enumerate(row):
            obs.append(P('pile%d%d' % (k, i), ps, ao=(0.16, 0.6), edge=0.45, ground=0.0))
    obs.append(P('rack', rack_pieces(), ao=(0.3, 0.7), edge=0.4, ground=0.0))
    obs.append(P('rackSuit', rack_suit(), ao=(0.2, 0.6), edge=0.45))
    obs.append(P('kingRack', king_rack_pieces(), ao=(0.3, 0.7), edge=0.4, ground=0.0))
    obs.append(P('kingRackSuit', rack_suit(True), ao=(0.2, 0.6), edge=0.45))
    obs.append(P('smithy', smithy_pieces(), ao=(0.3, 0.7), edge=0.4, ground=0.0))
    obs.append(P('halberd', halberd_pieces(), ao=None, edge=0.45))
    obs.append(P('crossbow', crossbow_pieces(), ao=None, edge=0.4))
    obs.append(P('crossbowSpanned', crossbow_pieces(True), ao=None, edge=0.4))
    obs.append(P('bolt', bolt_pieces(), ao=None, edge=0.35))
    obs.append(P('guardStand', guard_stand_pieces(), ao=(0.3, 0.7), edge=0.4, ground=0.0))
    obs.append(P('guardGear', guard_gear_pieces(), ao=(0.2, 0.5), edge=0.45))
    obs.append(P('mail', mail_pieces(), ao=(0.3, 0.55), edge=0.35))
    obs.append(P('mailSleeve', mail_sleeve_pieces(), ao=(0.2, 0.5), edge=0.35))
    obs.append(P('mailHat', mail_hat_pieces(), ao=(0.3, 0.6), edge=0.4))
    obs.append(P('bowStand', bow_stand_pieces(), ao=(0.3, 0.7), edge=0.4, ground=0.0))
    obs.append(P('bowGear', bow_gear_pieces(), ao=(0.2, 0.5), edge=0.4))
    return {o.name: len(o.data.polygons) for o in obs}


def lineup(group='preview'):
    st = lambda n, m, at, turn=(0, 0, 0): dskit.stand('a.' + n, 'arms.' + m, at, turn=turn, group=group)  # noqa: E731
    st('helm', 'helm', (0, NK, 0))
    st('cuirass', 'cuirass', (0, 0, 0))
    for s in (-1, 1):
        st('arm%d' % s, 'arm', (s * SHOULDER_X, 0.9, 0))
        st('cuisse%d' % s, 'cuisse', (s * 0.115, 0.42, 0))
        st('greave%d' % s, 'greave', (s * 0.115, 0.42 - KNEE, 0))
        st('sabaton%d' % s, 'sabaton', (s * 0.115, 0.42 - ANKLE, 0))
    st('kinghelm', 'kingHelm', (1.0, NK, 0))
    st('shield', 'shield', (2.0, 0.6, 0))
    st('spear', 'spear', (2.7, 0, 0))
    for i in range(4):
        st('load%d' % i, 'load%d' % i, (3.6 + i * 0.9, 0, 0))
    for k in range(3):
        for i in range(4):
            st('pile%d%d' % (k, i), 'pile%d%d' % (k, i), (i * 1.2, 0, -2.5 - k * 1.6))
    st('rack', 'rack', (9, 0, 0))
    for x in RACK['cols']:
        st('rs%d' % int(x * 100), 'rackSuit', (9 + x, 0, 0))
    st('krack', 'kingRack', (12.2, 0, 0))
    st('krs', 'kingRackSuit', (12.2, 0, 0))
    st('smithy', 'smithy', (15.5, 0, 0))
    # The guard stand, full and bare; and what a guard has, by a spear for the size of it.
    st('gstand', 'guardStand', (18.5, 0, 0))
    st('gsuit', 'rackSuit', (18.5, 0, 0))
    st('ggear', 'guardGear', (18.5, 0, 0))
    st('gstand0', 'guardStand', (20, 0, 0))
    st('halberd', 'halberd', (21.2, 0, 0))
    st('spear2', 'spear', (21.7, 0, 0))
    st('xbow', 'crossbow', (22.5, 0.9, 0))
    st('xbow1', 'crossbowSpanned', (23.4, 0.9, 0))
    st('bolt', 'bolt', (24.1, 0.9, 0))
    # The crossbow stand, full and bare; and a dwarf in the mail, by one in plate.
    st('bstand', 'bowStand', (26, 0, 0))
    st('bgear', 'bowGear', (26, 0, 0))
    st('bstand0', 'bowStand', (27.5, 0, 0))
    bx = 29.2
    st('mail', 'mail', (bx, 0, 0))
    st('mhat', 'mailHat', (bx, NK, 0))
    for s in (-1, 1):
        st('msl%d' % s, 'mailSleeve', (bx + s * SHOULDER_X, 0.9, 0))
    for n, m, at in (('body', 'body', (0, 0, 0)), ('head', 'head', (0, NK, 0)), ('b0', 'beard1', (0, NK, 0)), ('hand1', 'hand', (SHOULDER_X, 0.9, 0)), ('hand-1', 'hand', (-SHOULDER_X, 0.9, 0)),
                     ('arm1', 'arm', (SHOULDER_X, 0.9, 0)), ('arm-1', 'arm', (-SHOULDER_X, 0.9, 0)), ('thigh1', 'thigh', (0.115, 0.42, 0)), ('thigh-1', 'thigh', (-0.115, 0.42, 0)),
                     ('shin1', 'shin', (0.115, 0.42 - KNEE, 0)), ('shin-1', 'shin', (-0.115, 0.42 - KNEE, 0)), ('boot1', 'boot', (0.115, 0.42 - ANKLE, 0)), ('boot-1', 'boot', (-0.115, 0.42 - ANKLE, 0))):
        dskit.stand('a.m.' + n, m, (bx + at[0], at[1], at[2]), dye=(0.48, 0.17, 0.15) if n in ('body', 'arm1', 'arm-1') else (1, 1, 1), group=group)
    # A dwarf under the armour, to see that it fits.
    for n, m, at in (('head', 'head', (0, NK, 0)), ('b0', 'beard0', (0, NK, 0)), ('hand1', 'hand', (SHOULDER_X, 0.9, 0)), ('hand-1', 'hand', (-SHOULDER_X, 0.9, 0)), ('arm1', 'arm', (SHOULDER_X, 0.9, 0)), ('arm-1', 'arm', (-SHOULDER_X, 0.9, 0)), ('thigh1', 'thigh', (0.115, 0.42, 0)), ('thigh-1', 'thigh', (-0.115, 0.42, 0)), ('shin1', 'shin', (0.115, 0.42 - KNEE, 0)), ('shin-1', 'shin', (-0.115, 0.42 - KNEE, 0)),
                     ('boot1', 'boot', (0.115, 0.42 - ANKLE, 0)), ('boot-1', 'boot', (-0.115, 0.42 - ANKLE, 0))):
        dskit.stand('a.d.' + n, m, at, group=group)
    dskit.show('parts', False)
    dskit.show(GROUP, False)


def export():
    root = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'art', 'models')
    return dskit.export(os.path.join(root, 'arms.bin'), group=GROUP, strip='arms.')
