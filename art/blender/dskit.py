# The Blender side of the modelling kit: what `src/art/kit.ts` is to the shapes made in code, this is to the
# shapes made in Blender. A model is written here as a script, in the game's own measures (x to the figure's
# left hand as it faces us, y up, z towards the one who looks; a metre is a metre), and is looked at in Blender
# while it is made. `export()` writes what the game reads: `src/art/models/<name>.bin`.
#
# A part is made of pieces. A piece is a closed shape with one skin (colour, roughness, metal, glow), and may be
# painted further: a gradient, a tint. When the pieces of a part are put together, shade is worked into the
# colours (occlusion in the corners, light on the edges that stand out), as the game's own kit does it.
import math
import struct
import json
import os
import zlib

import bpy
import bmesh
import mathutils
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# ---- colour ------------------------------------------------------------------------------------------------


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _srgb(c):
    c = min(1.0, max(0.0, c))
    return c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def hexc(h):
    """A colour as it is written in the game (0xrrggbb), as linear light."""
    return np.array([_lin(((h >> 16) & 255) / 255), _lin(((h >> 8) & 255) / 255), _lin((h & 255) / 255)])


class Skin:
    def __init__(self, c, rough=0.85, metal=0.0, glow=0.0, vary=0.0, flat=False, edge=1.0, ao=1.0):
        self.c = c
        self.rough = rough
        self.metal = metal
        self.glow = glow
        self.vary = vary  # tone difference between one flat face and the next
        self.flat = flat  # faceted, not round
        self.edge = edge  # how much of the part's edge light this skin takes
        self.ao = ao  # and of its shade

    def but(self, **kw):
        s = Skin(self.c, self.rough, self.metal, self.glow, self.vary, self.flat, self.edge, self.ao)
        for k, v in kw.items():
            setattr(s, k, v)
        return s


# ---- a piece -----------------------------------------------------------------------------------------------


class Piece:
    def __init__(self, v, f, skin):
        self.v = np.array(v, dtype=float).reshape(-1, 3)
        self.f = [tuple(q) for q in f]
        self.skin = skin
        self.col = np.tile(hexc(skin.c), (len(self.v), 1))
        self.sharp = 38.0  # edges that turn more than this many degrees are shown as edges

    def copy(self):
        p = Piece(self.v.copy(), list(self.f), self.skin)
        p.col = self.col.copy()
        p.sharp = self.sharp
        return p

    def soft(self, degrees):
        """Shade round over edges that turn less than this."""
        self.sharp = degrees
        return self

    def outward(self):
        """Turn every face to look away from the middle of the piece (for a piece that is one shape)."""
        c = self.v.mean(0)
        vol = 0.0
        for q in self.f:
            a = self.v[q[0]] - c
            for k in range(1, len(q) - 1):
                vol += np.dot(a, np.cross(self.v[q[k]] - c, self.v[q[k + 1]] - c))
        if vol < 0:
            self.f = [tuple(reversed(q)) for q in self.f]
        return self

    # -- placing
    def at(self, x=0.0, y=0.0, z=0.0):
        self.v += (x, y, z)
        return self

    def scale(self, sx, sy=None, sz=None):
        sy = sx if sy is None else sy
        sz = sx if sz is None else sz
        self.v *= (sx, sy, sz)
        if sx * sy * sz < 0:
            self.f = [tuple(reversed(q)) for q in self.f]
        return self

    def rot(self, axis, a):
        c, s = math.cos(a), math.sin(a)
        x, y, z = self.v[:, 0].copy(), self.v[:, 1].copy(), self.v[:, 2].copy()
        if axis == 'x':
            self.v[:, 1], self.v[:, 2] = y * c - z * s, y * s + z * c
        elif axis == 'y':
            self.v[:, 0], self.v[:, 2] = x * c + z * s, -x * s + z * c
        else:
            self.v[:, 0], self.v[:, 1] = x * c - y * s, x * s + y * c
        return self

    def mirror(self):
        """The same piece for the other side."""
        return self.copy().scale(-1, 1, 1)

    def warp(self, fn):
        """Move every point: fn takes and gives an (n, 3) array."""
        self.v = np.asarray(fn(self.v.copy()), dtype=float)
        return self

    # -- painting
    def grad(self, lo, hi, axis=1, power=1.0):
        """Darker or lighter from one end to the other: the colour times lo at the low end, hi at the high."""
        a = self.v[:, axis]
        t = (a - a.min()) / max(1e-9, a.max() - a.min())
        self.col *= (lo + (hi - lo) * t ** power)[:, None]
        return self

    def tint(self, h, amount=1.0, where=None):
        """Mix towards another colour; `where` gives each point's share (0..1) from the (n, 3) points."""
        w = np.full(len(self.v), amount) if where is None else np.clip(where(self.v), 0, 1) * amount
        self.col = self.col * (1 - w[:, None]) + hexc(h)[None, :] * w[:, None]
        return self

    def tone(self, m):
        self.col *= m
        return self


def join(pieces, skin=None):
    """Several pieces as one (they keep their paint; the skin of the first is the skin of all)."""
    pieces = [p for p in pieces if p is not None]
    v, f, col, n = [], [], [], 0
    for p in pieces:
        v.append(p.v)
        col.append(p.col)
        f += [tuple(i + n for i in q) for q in p.f]
        n += len(p.v)
    out = Piece(np.concatenate(v), f, skin or pieces[0].skin)
    out.col = np.concatenate(col)
    return out


# ---- shapes ------------------------------------------------------------------------------------------------


def _catmull(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)


def _dense(rows, steps):
    """Rows of numbers, with `steps` rows between each two, on a curve through them all."""
    rows = [np.array(r, dtype=float) for r in rows]
    if steps <= 1 or len(rows) < 3:
        if steps <= 1:
            return rows
    out = []
    n = len(rows)
    for i in range(n - 1):
        p0, p1, p2, p3 = rows[max(0, i - 1)], rows[i], rows[i + 1], rows[min(n - 1, i + 2)]
        for k in range(steps):
            out.append(_catmull(p0, p1, p2, p3, k / steps))
    out.append(rows[-1])
    return out


def _ring(cx, y, cz, rx, rz, n, seg, turn=0.0):
    pts = []
    for j in range(seg):
        a = turn + j / seg * math.tau
        c, s = math.cos(a), math.sin(a)
        e = 2.0 / n
        pts.append((cx + rx * math.copysign(abs(c) ** e, c), y, cz + rz * math.copysign(abs(s) ** e, s)))
    return pts


def loft(rings, skin, seg=12, steps=3, caps='both', turn=None):
    """
    A shape stood up along y: each ring is (y, rx, rz[, cx, cz[, n]]) - how high, half its width and half its
    depth, where its middle is, and how square it is (2 is round, 4 and more a box with round corners). The
    shape runs smoothly through all the rings (steps > 1), or straight from each to the next (steps = 1).
    """
    rows = []
    for r in rings:
        r = list(r) + [0, 0, 2][max(0, len(r) - 3):]
        rows.append(r[:6])
    rows = _dense(rows, steps)
    if turn is None:
        turn = math.pi / seg
    v, f = [], []
    for y, rx, rz, cx, cz, n in rows:
        v += _ring(cx, y, cz, max(rx, 1e-5), max(rz, 1e-5), max(n, 0.5), seg, turn)
    m = len(rows)
    for i in range(m - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, a + seg, b + seg, b))
    if caps in ('both', 'bottom'):
        f.append(tuple(range(seg)))
    if caps in ('both', 'top'):
        f.append(tuple(reversed(range((m - 1) * seg, m * seg))))
    return Piece(v, f, skin).outward()


def tube(path, radius, skin, sides=6, steps=3, squash=1.0, spread=1.0, caps='both', twist=0.0, up=(0, 0, 1)):
    """
    A shape drawn along a path of points; `radius` is one number, or one for each point of the path, or a
    function of how far along (0..1). `squash` flattens it towards `up` (a strap lying on a chest whose front
    is `up`, a lock of hair); `spread` narrows it the other way.
    """
    pts = [np.array(p, dtype=float) for p in path]
    if callable(radius):
        rr = None
    elif isinstance(radius, (int, float)):
        rr = [float(radius)] * len(pts)
    else:
        rr = list(radius)
    rows = _dense([list(p) + [rr[i] if rr else 0.0] for i, p in enumerate(pts)], steps)
    m = len(rows)
    P = [r[:3] for r in rows]
    R = [radius(i / (m - 1)) if rr is None else r[3] for i, r in enumerate(rows)]
    # A frame carried along the path without twisting.
    T = []
    for i in range(m):
        d = P[min(m - 1, i + 1)] - P[max(0, i - 1)]
        T.append(d / (np.linalg.norm(d) or 1))
    u = np.array(up, dtype=float)
    if abs(np.dot(u, T[0])) > 0.9:
        u = np.array((1.0, 0, 0))
    nrm = np.cross(T[0], np.cross(u, T[0]))
    nrm /= np.linalg.norm(nrm)
    v, f = [], []
    for i in range(m):
        if i:
            nrm = nrm - T[i] * np.dot(nrm, T[i])
            nrm /= np.linalg.norm(nrm) or 1
        b = np.cross(T[i], nrm)
        tw = twist * i / (m - 1)
        for j in range(sides):
            a = j / sides * math.tau + tw + math.pi / sides
            v.append(P[i] + (nrm * math.cos(a) * squash + b * math.sin(a) * spread) * max(R[i], 1e-5))
    for i in range(m - 1):
        for j in range(sides):
            a, c = i * sides + j, i * sides + (j + 1) % sides
            f.append((a, c, c + sides, a + sides))
    if caps in ('both', 'bottom'):
        f.append(tuple(reversed(range(sides))))
    if caps in ('both', 'top'):
        f.append(tuple(range((m - 1) * sides, m * sides)))
    return Piece(v, f, skin).outward()


def _from_bm(bm, skin):
    bm.verts.ensure_lookup_table()
    v = [tuple(x.co) for x in bm.verts]
    f = [tuple(x.index for x in q.verts) for q in bm.faces]
    bm.free()
    # Blender's z is the game's y, and its y the game's -z.
    return Piece([(x, z, -y) for x, y, z in v], f, skin)


def box(w, h, d, skin, bevel=0.0, seg=1):
    """A box about its middle, its edges cut off (seg 1) or rounded (seg 2 and more)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for x in bm.verts:
        x.co.x *= w
        x.co.y *= d
        x.co.z *= h
    if bevel > 0:
        b = min(bevel, w * 0.49, h * 0.49, d * 0.49)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=seg, profile=0.5, affect='EDGES')
    return _from_bm(bm, skin)


def ball(r, skin, sub=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    return _from_bm(bm, skin)


def cyl(r_top, r_bot, h, skin, seg=12, bevel=0.0):
    """A cylinder about its middle; with `bevel`, its rims are rounded off by that much."""
    if bevel > 0:
        b = min(bevel, h * 0.45)
        rings = [(-h / 2, r_bot - b, r_bot - b), (-h / 2 + b, r_bot, r_bot), (h / 2 - b, r_top, r_top), (h / 2, r_top - b, r_top - b)]
    else:
        rings = [(-h / 2, r_bot, r_bot), (h / 2, r_top, r_top)]
    return loft(rings, skin, seg=seg, steps=1)


def cone(r, h, skin, seg=8):
    return loft([(-h / 2, r, r), (h / 2, 0.001, 0.001)], skin, seg=seg, steps=1)


def torus(r, t, skin, seg=16, sides=6, squash=1.0):
    """A ring lying flat, about its middle."""
    path = [(math.cos(i / seg * math.tau) * r, 0, math.sin(i / seg * math.tau) * r) for i in range(seg)]
    v, f = [], []
    for i, p in enumerate(path):
        a = i / seg * math.tau
        out = np.array((math.cos(a), 0, math.sin(a)))
        for j in range(sides):
            b = j / sides * math.tau
            v.append(np.array(p) + out * math.cos(b) * t + np.array((0, 1.0, 0)) * math.sin(b) * t * squash)
    for i in range(seg):
        for j in range(sides):
            a, c = i * sides + j, i * sides + (j + 1) % sides
            a2, c2 = ((i + 1) % seg) * sides + j, ((i + 1) % seg) * sides + (j + 1) % sides
            f.append((a, c, c2, a2))
    p = Piece(v, f, skin)
    # A ring has no middle to look away from: its faces are tried against its own tube.
    q = p.f[0]
    mid = np.array(path[0])
    nrm = np.cross(p.v[q[1]] - p.v[q[0]], p.v[q[2]] - p.v[q[0]])
    if np.dot(nrm, p.v[list(q)].mean(0) - mid) < 0:
        p.f = [tuple(reversed(x)) for x in p.f]
    return p


def rock(w, h, d, skin, seed=1, sub=1, rough=0.22):
    """A lump with flat faces."""
    rng = np.random.default_rng(seed)
    p = ball(0.5, skin.but(flat=True), sub=sub)
    p.v *= 1 + (rng.random((len(p.v), 1)) - 0.5) * rough * 2
    p.v *= (w, h, d)
    return p


# ---- putting a part together ---------------------------------------------------------------------------------

_HEMI = None


def _hemi():
    global _HEMI
    if _HEMI is None:
        out = []
        n = 20
        for i in range(n):
            # Spread evenly over the half ball, more of them near its pole.
            u, a = (i + 0.5) / n, i * 2.39996
            r = math.sqrt(u)
            out.append((r * math.cos(a), r * math.sin(a), math.sqrt(1 - u)))
        _HEMI = out
    return _HEMI


def _to_blender(v):
    return np.stack([v[:, 0], -v[:, 2], v[:, 1]], axis=1)


def _collection(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def view_material():
    """The one material everything is looked at with in Blender: the painted colour, and the skin's values."""
    m = bpy.data.materials.get('DS art')
    if m:
        return m
    m = bpy.data.materials.new('DS art')
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    col = nt.nodes.new('ShaderNodeAttribute')
    col.attribute_name = 'Col'
    surf = nt.nodes.new('ShaderNodeAttribute')
    surf.attribute_name = 'surf'
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(surf.outputs['Vector'], sep.inputs[0])
    # An object's own colour dyes it, as the game dyes a part.
    info = nt.nodes.new('ShaderNodeObjectInfo')
    dye = nt.nodes.new('ShaderNodeMix')
    dye.data_type = 'RGBA'
    dye.blend_type = 'MULTIPLY'
    dye.inputs[0].default_value = 1.0
    nt.links.new(col.outputs['Color'], dye.inputs[6])
    nt.links.new(info.outputs['Color'], dye.inputs[7])
    nt.links.new(dye.outputs[2], bsdf.inputs['Base Color'])
    nt.links.new(sep.outputs[0], bsdf.inputs['Roughness'])
    nt.links.new(sep.outputs[1], bsdf.inputs['Metallic'])
    nt.links.new(dye.outputs[2], bsdf.inputs['Emission Color'])
    nt.links.new(sep.outputs[2], bsdf.inputs['Emission Strength'])
    return m


def part(name, pieces, joint=(0, 0, 0), ao=None, edge=0.3, group='parts', occluders=(), ground=None):
    """
    One part of a model, as the game draws it: an object named `name`, modelled about `joint` (the point the
    game turns it on) and shown standing where that joint is. `ao` is (how far shade reaches, how strong) or
    None; `edge` is how strongly edges that stand out are lightened and creases darkened. `occluders` are
    pieces that shade this part without being of it; `ground` is the height of a floor that shades it too.
    """
    pieces = [p for p in pieces if p is not None]
    old = bpy.data.objects.get(name)
    if old:
        me = old.data
        bpy.data.objects.remove(old)
        if me.users == 0:
            bpy.data.meshes.remove(me)
    v = np.concatenate([p.v for p in pieces])
    col = np.concatenate([p.col for p in pieces])
    faces, flat, skin_of, n = [], [], [], 0
    for k, p in enumerate(pieces):
        faces += [tuple(i + n for i in q) for q in p.f]
        flat += [p.skin.flat] * len(p.f)
        skin_of += [k] * len(p.v)
        n += len(p.v)
    skin_of = np.array(skin_of)
    j = np.array(joint, dtype=float)
    me = bpy.data.meshes.new(name)
    me.from_pydata(_to_blender(v - j).tolist(), [], faces)
    me.polygons.foreach_set('use_smooth', [not x for x in flat])
    # Each piece says how sharp a turn is shown as an edge.
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    lim = [math.radians(pieces[k].sharp) for k in skin_of]
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = e.calc_face_angle() < lim[e.verts[0].index]
    bm.to_mesh(me)
    bm.free()
    me.update()

    nv = len(me.vertices)
    co = np.empty(nv * 3)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    no = np.empty(nv * 3)
    me.vertex_normals.foreach_get('vector', no)
    no = no.reshape(-1, 3)
    shade = np.ones(nv)

    # Light on what stands out, shade in the creases: how each point lies to its neighbours.
    if edge:
        ne = len(me.edges)
        ed = np.empty(ne * 2, dtype=np.int32)
        me.edges.foreach_get('vertices', ed)
        ed = ed.reshape(-1, 2)
        d = co[ed[:, 0]] - co[ed[:, 1]]
        ln = np.linalg.norm(d, axis=1)
        ln[ln == 0] = 1
        d /= ln[:, None]
        cur = np.zeros(nv)
        cnt = np.zeros(nv)
        np.add.at(cur, ed[:, 0], (no[ed[:, 0]] * d).sum(1))
        np.add.at(cur, ed[:, 1], -(no[ed[:, 1]] * d).sum(1))
        np.add.at(cnt, ed[:, 0], 1)
        np.add.at(cnt, ed[:, 1], 1)
        cur /= np.maximum(cnt, 1)
        w = np.array([pieces[k].skin.edge for k in skin_of])
        shade *= 1 + np.clip(cur * 1.6, -0.6, 0.5) * edge * w

    # Shade where the part closes in on itself.
    if ao:
        dist, strength = ao
        occ_v, occ_f = [co], [[tuple(p.vertices) for p in me.polygons]]
        base = nv
        for p in occluders:
            pv = _to_blender(p.v - j)
            occ_v.append(pv)
            occ_f.append([tuple(i + base for i in q) for q in p.f])
            base += len(pv)
        if ground is not None:
            g = ground - j[1]
            occ_v.append(np.array([(-50, -50, g), (50, -50, g), (50, 50, g), (-50, 50, g)], dtype=float))
            occ_f.append([(base, base + 1, base + 2, base + 3)])
            base += 4
        tree = BVHTree.FromPolygons(np.concatenate(occ_v).tolist(), [q for fs in occ_f for q in fs])
        hemi = _hemi()
        w = np.array([pieces[k].skin.ao for k in skin_of])
        for i in range(nv):
            nrm = Vector(no[i])
            if nrm.length < 0.5:
                continue
            t = nrm.orthogonal().normalized()
            b = nrm.cross(t)
            o = Vector(co[i]) + nrm * 0.006
            hit = 0.0
            for hx, hy, hz in hemi:
                dr = t * hx + b * hy + nrm * hz
                r = tree.ray_cast(o, dr, dist)
                if r[0] is not None:
                    hit += 1 - r[3] / dist
            shade[i] *= 1 - strength * w[i] * min(1.0, hit / len(hemi) * 1.6)

    col = col * shade[:, None]
    # Faceted skins: every flat face has its own tone.
    nl = len(me.loops)
    lv = np.empty(nl, dtype=np.int32)
    me.loops.foreach_get('vertex_index', lv)
    lcol = col[lv]
    vary = np.array([p.skin.vary for p in pieces])
    if vary.any():
        # The same tones every time the part is made: by its name, not by anything of this run of Blender.
        rng = np.random.default_rng(zlib.crc32(name.encode()) % 100000)
        tone = rng.random(len(me.polygons))
        ls = np.empty(len(me.polygons), dtype=np.int32)
        lt = np.empty(len(me.polygons), dtype=np.int32)
        me.polygons.foreach_get('loop_start', ls)
        me.polygons.foreach_get('loop_total', lt)
        ptone = np.repeat(tone, lt)
        lcol = lcol * (1 + (ptone[:, None] - 0.5) * 2 * vary[skin_of[lv]][:, None])
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    ca.data.foreach_set('color', np.concatenate([np.clip(lcol, 0, 4), np.ones((nl, 1))], axis=1).ravel())
    sa = me.attributes.new('surf', 'FLOAT_VECTOR', 'CORNER')
    surf = np.array([[p.skin.rough, p.skin.metal, p.skin.glow] for p in pieces])[skin_of[lv]]
    sa.data.foreach_set('vector', surf.ravel())
    me.materials.append(view_material())

    ob = bpy.data.objects.new(name, me)
    ob.location = (j[0], -j[2], j[1])
    _collection(group).objects.link(ob)
    return ob


def clear(group=None):
    """Take away what an earlier run made."""
    for ob in list(bpy.data.objects):
        if group is None or any(c.name == group for c in ob.users_collection):
            if ob.type == 'MESH':
                me = ob.data
                bpy.data.objects.remove(ob)
                if me.users == 0:
                    bpy.data.meshes.remove(me)


def studio():
    """A plain room to look at models in: a key light, a fill, and a grey all round."""
    sc = bpy.context.scene
    for ob in list(bpy.data.objects):
        if ob.type in ('LIGHT', 'CAMERA') or ob.name == 'Cube':
            bpy.data.objects.remove(ob)
    w = sc.world or bpy.data.worlds.new('World')
    sc.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (0.32, 0.36, 0.42, 1)
    bg.inputs[1].default_value = 0.55
    for name, rot, power, colour in (('Key', (0.9, 0.0, 0.6), 3.2, (1, 0.95, 0.86)), ('Fill', (1.1, 0.0, -2.2), 0.9, (0.7, 0.8, 1.0))):
        d = bpy.data.lights.new(name, 'SUN')
        d.energy = power
        d.color = colour
        o = bpy.data.objects.new(name, d)
        o.rotation_euler = rot
        sc.collection.objects.link(o)


def stand(name, mesh_of, at=(0, 0, 0), dye=(1, 1, 1), turn=(0, 0, 0), group='preview'):
    """A part shown again somewhere, dyed as the game would dye it: for looking at a whole figure."""
    src = bpy.data.objects[mesh_of]
    ob = bpy.data.objects.new(name, src.data)
    ob.location = (at[0], -at[2], at[1])
    ob.rotation_euler = (turn[0], -turn[2], turn[1])
    ob.color = (_lin(dye[0]), _lin(dye[1]), _lin(dye[2]), 1)
    _collection(group).objects.link(ob)
    return ob


def show(group, on):
    c = _collection(group)
    c.hide_viewport = not on
    c.hide_render = not on


# ---- what the game reads ---------------------------------------------------------------------------------------


def export(path, group='parts', strip=''):
    """
    Every part in `group`, written as one file. For each part: its points, each with a place, a normal, a
    colour and its skin's three values, and the triangles between them.

    The file: 'DSM1', the length of a JSON header, the header, then the numbers it points into. Places are
    16 bits within the part's own box, normals and colours 8 bits (colours as sRGB; what glows more than its
    colour says so in the third of the skin's values, in quarters).
    """
    deps = bpy.context.evaluated_depsgraph_get()
    head, blobs, off = {'parts': []}, [], 0

    def put(arr):
        nonlocal off
        b = arr.tobytes()
        pad = (-len(b)) % 4
        blobs.append(b + b'\0' * pad)
        at = off
        off += len(b) + pad
        return at

    for ob in sorted(_collection(group).objects, key=lambda o: o.name):
        me = ob.evaluated_get(deps).to_mesh()
        me.calc_loop_triangles()
        nl = len(me.loops)
        lv = np.empty(nl, dtype=np.int32)
        me.loops.foreach_get('vertex_index', lv)
        co = np.empty(len(me.vertices) * 3)
        me.vertices.foreach_get('co', co)
        pos = co.reshape(-1, 3)[lv]
        nor = np.empty(nl * 3)
        me.corner_normals.foreach_get('vector', nor)
        nor = nor.reshape(-1, 3)
        col = np.empty(nl * 4)
        me.color_attributes['Col'].data.foreach_get('color', col)
        col = col.reshape(-1, 4)[:, :3]
        surf = np.empty(nl * 3)
        me.attributes['surf'].data.foreach_get('vector', surf)
        surf = surf.reshape(-1, 3)
        # Back to the game's own axes.
        pos = np.stack([pos[:, 0], pos[:, 2], -pos[:, 1]], axis=1)
        nor = np.stack([nor[:, 0], nor[:, 2], -nor[:, 1]], axis=1)
        lo, hi = pos.min(0), pos.max(0)
        span = np.maximum(hi - lo, 1e-6)
        qp = np.round((pos - lo) / span * 65535).astype(np.uint16)
        qn = np.clip(np.round(nor * 127), -127, 127).astype(np.int8)
        qc = np.round(np.vectorize(_srgb)(col) * 255).astype(np.uint8)
        qs = np.clip(np.round(surf * (255, 255, 63.75)), 0, 255).astype(np.uint8)
        key = np.concatenate([qp.view(np.uint8).reshape(nl, 6), qn.view(np.uint8), qc, qs], axis=1)
        uniq, inv = np.unique(key, axis=0, return_inverse=True)
        tri = np.empty(len(me.loop_triangles) * 3, dtype=np.int32)
        me.loop_triangles.foreach_get('loops', tri)
        idx = inv.ravel()[tri]
        n = len(uniq)
        wide = n > 65535
        head['parts'].append({
            'name': ob.name[len(strip):] if strip and ob.name.startswith(strip) else ob.name, 'verts': n, 'tris': len(idx) // 3, 'min': [float(x) for x in lo], 'size': [float(x) for x in span],
            'pos': put(np.ascontiguousarray(uniq[:, 0:6])), 'nor': put(np.ascontiguousarray(uniq[:, 6:9])),
            'col': put(np.ascontiguousarray(uniq[:, 9:12])), 'surf': put(np.ascontiguousarray(uniq[:, 12:15])),
            'idx': put(idx.astype(np.uint32 if wide else np.uint16)), 'wide': bool(wide),
        })
        ob.evaluated_get(deps).to_mesh_clear()
    hj = json.dumps(head, separators=(',', ':')).encode()
    hj += b' ' * ((-len(hj)) % 4)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as fh:
        fh.write(b'DSM1' + struct.pack('<I', len(hj)) + hj + b''.join(blobs))
    return {p['name']: p['tris'] for p in head['parts']}


# ---- a picture of some of it, and of nothing else -----------------------------------------------------------------


def shot(names, path, view=(0.45, 0.35, 1.0), size=1100, zoom=1.0):
    """
    A picture, written to `path` (a .png), of the named objects and of nothing else: `names` is a list of object
    names, or the name of a group for everything in it. `view` is the way from them towards the eye, in the game's
    own axes (x, y up, z to the front: (0, 0, 1) is from straight before them). All in one go, and everything is put
    back as it was after: several can work in one Blender without seeing each other's things.
    """
    sc = bpy.context.scene
    if isinstance(names, str):
        obs = [o for o in bpy.data.objects if o.type == 'MESH' and any(c.name == names for c in o.users_collection)]
    else:
        obs = [bpy.data.objects[n] for n in names]
    if not obs:
        raise ValueError('nothing to show')
    was_o = {o.name: o.hide_render for o in bpy.data.objects}
    was_c = {c.name: c.hide_render for c in bpy.data.collections}
    was = (sc.camera, sc.render.filepath, sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage)
    cam = bpy.data.objects.get('KitCam')
    if cam is None:
        cam = bpy.data.objects.new('KitCam', bpy.data.cameras.new('KitCam'))
        sc.collection.objects.link(cam)
    try:
        keep = {o.name for o in obs}
        for o in bpy.data.objects:
            if o.type == 'MESH':
                o.hide_render = o.name not in keep
        for c in bpy.data.collections:
            if any(o.name in keep for o in c.objects):
                c.hide_render = False
        bpy.context.view_layer.update()
        pts = np.array([o.matrix_world @ mathutils.Vector(c) for o in obs for c in o.bound_box])
        lo, hi = pts.min(0), pts.max(0)
        mid = (lo + hi) / 2
        rad = max(0.05, float(np.linalg.norm(hi - lo)) / 2)
        d = mathutils.Vector((view[0], -view[2], view[1])).normalized()
        cam.data.lens = 70
        cam.data.clip_start, cam.data.clip_end = 0.05, 500
        dist = rad / math.tan(cam.data.angle / 2) * 1.08 / zoom
        cam.location = mathutils.Vector(mid) + d * dist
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
