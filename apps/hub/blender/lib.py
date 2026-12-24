"""Small modelling kit for the street scene: batched meshes, materials, lights, text.
Coordinates: X runs along the street, +Y goes into the buildings (the camera looks along +Y),
Z is up. The facade plane is y = 0, the pavement is y in [-3, 0], the road is in front of that.
"""
import bpy, math, os, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = {'on': 1.0, 'batch': None}


def set_on(v):
    STATE['on'] = v


def ON():
    return STATE['on']


# ───────────────────────── batched geometry ─────────────────────────
class Batch:
    def __init__(self, collection, name):
        self.col = collection
        self.name = name
        self.d = {}

    def add(self, mat, verts, faces, smooth=False):
        g = self.d.setdefault(mat.name, dict(mat=mat, v=[], f=[], sm=[]))
        o = len(g['v'])
        g['v'] += verts
        g['f'] += [tuple(i + o for i in f) for f in faces]
        g['sm'] += [smooth] * len(faces)

    def flush(self):
        for k, g in self.d.items():
            me = bpy.data.meshes.new(self.name + k)
            me.from_pydata(g['v'], [], g['f'])
            me.polygons.foreach_set('use_smooth', g['sm'])
            me.materials.append(g['mat'])
            me.update()
            o = bpy.data.objects.new(self.name + k, me)
            self.col.objects.link(o)
        self.d = {}


def use(batch):
    STATE['batch'] = batch


def B():
    return STATE['batch']


def box(x0, x1, y0, y1, z0, z1, mat):
    if x1 < x0: x0, x1 = x1, x0
    if y1 < y0: y0, y1 = y1, y0
    if z1 < z0: z0, z1 = z1, z0
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    B().add(mat, v, f)


def _axis(axis, p, a, b, h):
    """Map a local (a, b, h) to world for a primitive whose axis is x, y or z, based at p."""
    if axis == 'z':
        return (p[0] + a, p[1] + b, p[2] + h)
    if axis == 'y':
        return (p[0] + a, p[1] + h, p[2] + b)
    return (p[0] + h, p[1] + a, p[2] + b)


def cyl(p, r, h, mat, axis='z', n=18, r2=None, smooth=True):
    """Cylinder (or cone frustum with r2) from base centre p along axis for length h."""
    r2 = r if r2 is None else r2
    v, f = [], []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        v.append(_axis(axis, p, r * c, r * s, 0))
        v.append(_axis(axis, p, r2 * c, r2 * s, h))
    for i in range(n):
        j = (i + 1) % n
        f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    B().add(mat, v, f, smooth)
    cap0 = [_axis(axis, p, r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), 0) for i in range(n)]
    cap1 = [_axis(axis, p, r2 * math.cos(2 * math.pi * i / n), r2 * math.sin(2 * math.pi * i / n), h) for i in range(n)]
    B().add(mat, cap0, [tuple(reversed(range(n)))])
    if r2 > 1e-5:
        B().add(mat, cap1, [tuple(range(n))])


def sphere(p, r, mat, n=12, sc=(1, 1, 1), half=False):
    rings = n // 2
    v, f = [], []
    last = rings // 2 if half else rings
    for j in range(last + 1):
        ph = math.pi * j / rings
        for i in range(n):
            th = 2 * math.pi * i / n
            v.append((p[0] + sc[0] * r * math.sin(ph) * math.cos(th), p[1] + sc[1] * r * math.sin(ph) * math.sin(th), p[2] + sc[2] * r * math.cos(ph)))
    for j in range(last):
        for i in range(n):
            a = j * n + i
            b = j * n + (i + 1) % n
            f.append((a, b, b + n, a + n))
    B().add(mat, v, f, True)


def torus(p, R, r, mat, axis='y', n=24, m=8):
    v, f = [], []
    for i in range(n):
        t = 2 * math.pi * i / n
        for j in range(m):
            u = 2 * math.pi * j / m
            a = (R + r * math.cos(u)) * math.cos(t)
            b = (R + r * math.cos(u)) * math.sin(t)
            h = r * math.sin(u)
            v.append(_axis(axis, p, a, b, h))
    for i in range(n):
        for j in range(m):
            a = i * m + j
            b = ((i + 1) % n) * m + j
            c = ((i + 1) % n) * m + (j + 1) % m
            d = i * m + (j + 1) % m
            f.append((a, b, c, d))
    B().add(mat, v, f, True)


def prism(pts, y0, y1, mat):
    """Extrude a polygon given in (x, z), counter-clockwise as the camera sees it, from y0 to y1."""
    n = len(pts)
    v = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    for i in range(n):
        j = (i + 1) % n
        f.append((i, i + n, j + n, j))
    B().add(mat, v, f)


def quad(a, b, c, d, mat):
    B().add(mat, [a, b, c, d], [(0, 1, 2, 3)])


def arch_spandrel(xc, zs, r, ztop, y0, y1, mat, n=14):
    """Wall filling above a semicircular arch: rectangle [xc-r, xc+r] x [zs, ztop] minus the half disc."""
    ztop = max(ztop, zs + r + 0.02)
    arc_l = [(xc - r * math.cos((math.pi / 2) * i / n), zs + r * math.sin((math.pi / 2) * i / n)) for i in range(n + 1)]
    prism(arc_l + [(xc, ztop), (xc - r, ztop)], y0, y1, mat)
    arc_r = [(xc + r * math.cos((math.pi / 2) * (n - i) / n), zs + r * math.sin((math.pi / 2) * (n - i) / n)) for i in range(n)]
    prism([(xc + r, zs), (xc + r, ztop), (xc, ztop)] + arc_r, y0, y1, mat)


def arch_band(xc, zs, r_in, r_out, y0, y1, mat, n=18):
    """A moulding that follows the arch."""
    v, f = [], []
    for i in range(n + 1):
        t = math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        v += [(xc + r_in * c, y0, zs + r_in * s), (xc + r_out * c, y0, zs + r_out * s), (xc + r_in * c, y1, zs + r_in * s), (xc + r_out * c, y1, zs + r_out * s)]
    for i in range(n):
        a = i * 4
        b = a + 4
        f += [(a + 1, a, b, b + 1), (a + 2, a + 3, b + 3, b + 2), (a, a + 2, b + 2, b), (a + 3, a + 1, b + 1, b + 3)]
    B().add(mat, v, f, True)


def half_disc(xc, zs, r, y, mat, n=16):
    pts = [(xc + r * math.cos(math.pi * i / n), zs + r * math.sin(math.pi * i / n)) for i in range(n + 1)]
    prism(pts, y, y + 0.01, mat)


# ───────────────────────── materials ─────────────────────────
MATS = {}


def _key(*a):
    return hashlib.md5(repr(a).encode()).hexdigest()[:10]


def _new(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']


def _set(b, name, value):
    if name in b.inputs:
        b.inputs[name].default_value = value


def pr(col, rough=0.6, metal=0.0, emit=None, es=0.0, always=False, bump=0.0, bscale=40.0, coat=0.0, spec=0.5):
    """Principled material. `emit` + `es` glow only in the lights-on pass unless always=True."""
    es_now = es * (1.0 if always else ON())
    k = 'p' + _key(col, rough, metal, emit, es_now, bump, bscale, coat, spec)
    if k in MATS:
        return MATS[k]
    m, nt, b = _new(k)
    _set(b, 'Base Color', (*col, 1))
    _set(b, 'Roughness', rough)
    _set(b, 'Metallic', metal)
    _set(b, 'Specular IOR Level', spec)
    _set(b, 'Coat Weight', coat)
    if emit is not None:
        _set(b, 'Emission Color', (*emit, 1))
        _set(b, 'Emission Strength', es_now)
    if bump > 0:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = bscale
        nz.inputs['Detail'].default_value = 4
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        bp.inputs['Distance'].default_value = 0.02
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        nt.links.new(nz.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    MATS[k] = m
    return m


def plaster(col, rough=0.92, stain=0.5, joints=None, bump=0.25):
    """Painted wall: noise bump, rain streaks, darker near the ground. joints=(w, h) adds ashlar lines."""
    k = 'w' + _key(col, rough, stain, joints, bump)
    if k in MATS:
        return MATS[k]
    m, nt, b = _new(k)
    N = nt.nodes.new
    L = nt.links.new
    geo = N('ShaderNodeNewGeometry')
    sep = N('ShaderNodeSeparateXYZ')
    L(geo.outputs['Position'], sep.inputs[0])
    # darker toward the pavement
    mr = N('ShaderNodeMapRange')
    mr.inputs[1].default_value = 0.1
    mr.inputs[2].default_value = 1.6
    mr.inputs[3].default_value = 1 - 0.45 * stain
    mr.inputs[4].default_value = 1.0
    L(sep.outputs['Z'], mr.inputs[0])
    # vertical streaks
    mp = N('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (5.0, 5.0, 0.35)
    L(geo.outputs['Position'], mp.inputs['Vector'])
    nz = N('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.6
    nz.inputs['Detail'].default_value = 5
    nz.inputs['Roughness'].default_value = 0.65
    L(mp.outputs[0], nz.inputs['Vector'])
    mr2 = N('ShaderNodeMapRange')
    mr2.inputs[1].default_value = 0.3
    mr2.inputs[2].default_value = 0.75
    mr2.inputs[3].default_value = 1 - 0.38 * stain
    mr2.inputs[4].default_value = 1.04
    L(nz.outputs[0], mr2.inputs[0])
    # blotches
    nb = N('ShaderNodeTexNoise')
    nb.inputs['Scale'].default_value = 0.9
    nb.inputs['Detail'].default_value = 3
    L(geo.outputs['Position'], nb.inputs['Vector'])
    mr3 = N('ShaderNodeMapRange')
    mr3.inputs[1].default_value = 0.3
    mr3.inputs[2].default_value = 0.7
    mr3.inputs[3].default_value = 1 - 0.22 * stain
    mr3.inputs[4].default_value = 1.05
    L(nb.outputs[0], mr3.inputs[0])
    mul = N('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    L(mr.outputs[0], mul.inputs[0]); L(mr2.outputs[0], mul.inputs[1])
    mul2 = N('ShaderNodeMath'); mul2.operation = 'MULTIPLY'
    L(mul.outputs[0], mul2.inputs[0]); L(mr3.outputs[0], mul2.inputs[1])
    last = mul2
    height = None
    if joints:
        br = N('ShaderNodeTexBrick')
        br.inputs['Color1'].default_value = (1, 1, 1, 1)
        br.inputs['Color2'].default_value = (0.9, 0.9, 0.9, 1)
        br.inputs['Mortar'].default_value = (0.45, 0.45, 0.45, 1)
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Mortar Size'].default_value = 0.012
        br.inputs['Brick Width'].default_value = joints[0]
        br.inputs['Row Height'].default_value = joints[1]
        mpb = N('ShaderNodeMapping')
        mpb.inputs['Rotation'].default_value = (math.pi / 2, 0, 0)
        L(geo.outputs['Position'], mpb.inputs['Vector'])
        L(mpb.outputs[0], br.inputs['Vector'])
        m3 = N('ShaderNodeMath'); m3.operation = 'MULTIPLY'
        L(last.outputs[0], m3.inputs[0]); L(br.outputs['Color'], m3.inputs[1])
        last = m3
        height = br.outputs['Fac']
    sc = N('ShaderNodeVectorMath'); sc.operation = 'SCALE'
    sc.inputs[0].default_value = col
    L(last.outputs[0], sc.inputs['Scale'])
    L(sc.outputs[0], b.inputs['Base Color'])
    _set(b, 'Roughness', rough)
    nz2 = N('ShaderNodeTexNoise')
    nz2.inputs['Scale'].default_value = 28
    nz2.inputs['Detail'].default_value = 6
    L(geo.outputs['Position'], nz2.inputs['Vector'])
    bp = N('ShaderNodeBump')
    bp.inputs['Strength'].default_value = bump
    bp.inputs['Distance'].default_value = 0.02
    L(nz2.outputs[0], bp.inputs['Height'])
    if height is not None:
        bp2 = N('ShaderNodeBump'); bp2.invert = True
        bp2.inputs['Strength'].default_value = 0.6
        bp2.inputs['Distance'].default_value = 0.01
        L(height, bp2.inputs['Height'])
        L(bp.outputs['Normal'], bp2.inputs['Normal'])
        L(bp2.outputs['Normal'], b.inputs['Normal'])
    else:
        L(bp.outputs['Normal'], b.inputs['Normal'])
    MATS[k] = m
    return m


def glass(tint=(0.9, 0.95, 0.97), refl=0.07):
    k = 'g' + _key(tint, refl)
    if k in MATS:
        return MATS[k]
    m = bpy.data.materials.new(k)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    mix = nt.nodes.new('ShaderNodeMixShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    gl = nt.nodes.new('ShaderNodeBsdfGlossy')
    tr.inputs['Color'].default_value = (*tint, 1)
    gl.inputs['Roughness'].default_value = 0.03
    mix.inputs[0].default_value = refl
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(gl.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    MATS[k] = m
    return m


def ground(kind):
    """Wet stone pavement or asphalt: joints + puddle-like roughness variation."""
    k = 'ground' + kind
    if k in MATS:
        return MATS[k]
    m, nt, b = _new(k)
    N = nt.nodes.new
    L = nt.links.new
    geo = N('ShaderNodeNewGeometry')
    nz = N('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.55 if kind == 'pave' else 0.35
    nz.inputs['Detail'].default_value = 5
    L(geo.outputs['Position'], nz.inputs['Vector'])
    mr = N('ShaderNodeMapRange')
    mr.inputs[1].default_value = 0.38
    mr.inputs[2].default_value = 0.62
    mr.inputs[3].default_value = 0.09 if kind == 'pave' else 0.14
    mr.inputs[4].default_value = 0.5 if kind == 'pave' else 0.62
    L(nz.outputs[0], mr.inputs[0])
    L(mr.outputs[0], b.inputs['Roughness'])
    nf = N('ShaderNodeTexNoise')
    nf.inputs['Scale'].default_value = 60 if kind == 'road' else 22
    nf.inputs['Detail'].default_value = 6
    L(geo.outputs['Position'], nf.inputs['Vector'])
    bp = N('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.35 if kind == 'road' else 0.12
    bp.inputs['Distance'].default_value = 0.02
    L(nf.outputs[0], bp.inputs['Height'])
    if kind == 'pave':
        br = N('ShaderNodeTexBrick')
        br.offset = 0.5
        br.inputs['Color1'].default_value = (0.30, 0.25, 0.23, 1)
        br.inputs['Color2'].default_value = (0.24, 0.21, 0.20, 1)
        br.inputs['Mortar'].default_value = (0.07, 0.065, 0.06, 1)
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Mortar Size'].default_value = 0.012
        br.inputs['Brick Width'].default_value = 0.6
        br.inputs['Row Height'].default_value = 0.6
        L(geo.outputs['Position'], br.inputs['Vector'])
        L(br.outputs['Color'], b.inputs['Base Color'])
        bp2 = N('ShaderNodeBump'); bp2.invert = True
        bp2.inputs['Strength'].default_value = 0.5
        bp2.inputs['Distance'].default_value = 0.008
        L(br.outputs['Fac'], bp2.inputs['Height'])
        L(bp.outputs['Normal'], bp2.inputs['Normal'])
        L(bp2.outputs['Normal'], b.inputs['Normal'])
    else:
        _set(b, 'Base Color', (0.045, 0.047, 0.052, 1))
        L(bp.outputs['Normal'], b.inputs['Normal'])
    MATS[k] = m
    return m


def stripes(c1, c2, width, axis='X', rough=0.7):
    """Two-colour stripes along a world axis (kerb, awnings, banners)."""
    k = 's' + _key(c1, c2, width, axis, rough)
    if k in MATS:
        return MATS[k]
    m, nt, b = _new(k)
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Position'], sep.inputs[0])
    mth = nt.nodes.new('ShaderNodeMath'); mth.operation = 'PINGPONG'
    mth.inputs[1].default_value = width
    nt.links.new(sep.outputs[axis], mth.inputs[0])
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'
    gt.inputs[1].default_value = width / 2
    nt.links.new(mth.outputs[0], gt.inputs[0])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (*c1, 1)
    mix.inputs[7].default_value = (*c2, 1)
    nt.links.new(gt.outputs[0], mix.inputs[0])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    _set(b, 'Roughness', rough)
    MATS[k] = m
    return m


# ───────────────────────── lights ─────────────────────────
def _light_obj(name, data, loc, rot, col_obj, cam_visible=False):
    o = bpy.data.objects.new(name, data)
    o.location = loc
    o.rotation_euler = rot
    try:
        o.visible_camera = cam_visible
    except Exception:
        pass
    col_obj.objects.link(o)
    return o


def area(loc, sx, sy, power, col, rot=(0, 0, 0), always=False, spread=None):
    p = power * (1.0 if always else ON())
    if p <= 0:
        return
    d = bpy.data.lights.new('area', 'AREA')
    d.shape = 'RECTANGLE'
    d.size = sx
    d.size_y = sy
    d.energy = p
    d.color = col
    if spread is not None:
        d.spread = spread
    _light_obj('area', d, loc, rot, B().col)


def point(loc, power, col, r=0.04, always=False):
    p = power * (1.0 if always else ON())
    if p <= 0:
        return
    d = bpy.data.lights.new('pt', 'POINT')
    d.energy = p
    d.color = col
    d.shadow_soft_size = r
    _light_obj('pt', d, loc, (0, 0, 0), B().col)


def spot(loc, power, col, rot, size=1.2, blend=0.6, always=False, r=0.03):
    p = power * (1.0 if always else ON())
    if p <= 0:
        return
    d = bpy.data.lights.new('sp', 'SPOT')
    d.energy = p
    d.color = col
    d.spot_size = size
    d.spot_blend = blend
    d.shadow_soft_size = r
    _light_obj('sp', d, loc, rot, B().col)


# ───────────────────────── text and wires ─────────────────────────
FONTS = {}


def font(name):
    if name not in FONTS:
        FONTS[name] = bpy.data.fonts.load(os.path.join(HERE, 'fonts', name + '.ttf'))
    return FONTS[name]


def text(s, x, z, y, size, fontname, mat, maxw=None, extrude=0.012, spacing=1.0, align='CENTER', valign='CENTER'):
    """Upright text facing the camera, centred on (x, z) at depth y. Shrinks to fit maxw."""
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body = s
    cu.font = font(fontname)
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align
    cu.align_y = valign
    cu.space_character = spacing
    cu.materials.append(mat)
    o = bpy.data.objects.new('t_' + s[:12], cu)
    o.location = (x, y, z)
    o.rotation_euler = (math.pi / 2, 0, 0)
    B().col.objects.link(o)
    if maxw:
        bpy.context.view_layer.update()
        w = o.dimensions.x
        if w > maxw:
            k = maxw / w
            o.scale = (k, k, 1)
    return o


def wire(pts, r, mat, col=None):
    cu = bpy.data.curves.new('w', 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
    cu.bevel_depth = r
    cu.bevel_resolution = 2
    cu.materials.append(mat)
    o = bpy.data.objects.new('wire', cu)
    (col or B().col).objects.link(o)
    return o


def sag(a, b, drop, n=12):
    """Points of a hanging line from a to b that sags by `drop`."""
    out = []
    for i in range(n + 1):
        t = i / n
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - drop * 4 * t * (1 - t)))
    return out
