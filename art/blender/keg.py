# A keg of mead: one design for every place it is seen - on a merchant's stall and barrow (`valley.py`), in the
# stores (`stores.py`), on a dwarf's shoulder and on the trestle (`carry.py`). It makes pieces only; each of
# those scripts puts them where it wants them and writes its own file.
#
# What it is known by: short and full in the belly, four black hoops, and yellow wax - over the bung, and in
# a seal on each head. Nothing else in the mountain is that yellow but gold, and gold does not come in staves.
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from dskit import Skin, box, cyl, loft  # noqa: E402

TAU = math.tau
X90 = math.pi / 2

stave = Skin(0x7a5a36, rough=0.9)
stave_d = Skin(0x5c4228, rough=0.9)
hoop = Skin(0x3a3d44, metal=0.85, rough=0.45)
wax = Skin(0xe2b23c, rough=0.55, glow=0.1)

# A keg of mead: its length, and how thick it is at the belly. It is one size wherever it is seen - on the
# merchant's barrow and stall, on a dwarf's shoulder, in the stores, and on the trestle in the hall (the cask
# of `make_meet` in carry.py is of these measures).
KEG = (0.64, 0.265)


def staves(p, n):
    """Paint a round thing that stands on end as staves: one tone to each, a dark line between."""
    p.tint(0x3a2a18, 0.8, lambda v: np.clip(1 - np.abs(((np.arctan2(v[:, 2], v[:, 0]) / TAU * n) % 1) - 0.5) * 2, 0, 1) ** 6)
    return p


def keg(length=KEG[0], r=KEG[1], seg=12, n=12, bung=True):
    """Standing on its end on the origin, its bung towards +x."""
    L, e = length, r * 0.8
    belly = loft([(0, e, e), (L * 0.16, r * 0.93, r * 0.93), (L * 0.38, r, r), (L * 0.62, r, r), (L * 0.84, r * 0.93, r * 0.93), (L, e, e)], stave, seg=seg, steps=1, caps='none')
    ps = [staves(belly, n)]
    # The heads, set in a little from the chime; and the seal on each.
    for y, up in ((0.03, -1), (L - 0.03, 1)):
        ps.append(cyl(e * 0.985, e * 0.985, 0.014, stave_d, seg=seg).at(0, y, 0))
        ps.append(cyl(e * 0.36, e * 0.36, 0.008, wax, seg=6).at(0, y + up * 0.008, 0))
    # The hoops: each a ridge round it, open within - there is nothing of them across the keg.
    for y, rr in ((L * 0.08, r * 0.865), (L * 0.3, r * 0.985), (L * 0.7, r * 0.985), (L * 0.92, r * 0.865)):
        w = 0.017 * (r / 0.19) ** 0.5
        ps.append(loft([(y - w, rr, rr), (y, rr + 0.009, rr + 0.009), (y + w, rr, rr)], hoop, seg=seg, steps=1, caps='none'))
    if bung:
        ps.append(cyl(0.03, 0.036, 0.03, wax, seg=6).rot('z', -X90).at(r + 0.004, L / 2, 0))
    return ps


def lying(length=KEG[0], r=KEG[1], turn=0.0, **kw):
    """Lying along z about its middle, on the ground: its bung up, or turned from that by `turn`."""
    ps = keg(length, r, **kw)
    for p in ps:
        p.at(0, -length / 2, 0).rot('y', turn).rot('z', X90).rot('y', X90).at(0, r, 0)
    return ps


def chock(x, z, s, sk=stave_d):
    """A wedge under a lying keg, to stop it rolling: `s` is the side it is on."""
    return box(0.07, 0.05, 0.07, sk, bevel=0.008).rot('z', s * 0.5).at(x, 0.022, z)
