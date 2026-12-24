# Bhaar — every made object below the first screen, from one parametric file. Transparent film, one light set.
#   node scripts/blender.mjs apps/gym/blender/kit.py -- --only bell-black,plate --size 1000 --samples 64
# Light comes from the upper right, the same as the real-time barbell in the hero.
import bpy, sys, math, os, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    f = '--' + name
    return argv[argv.index(f) + 1] if f in argv else default


SIZE = int(arg('size', 1000))
SAMPLES = int(arg('samples', 64))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, arg('out', '../assets-src/renders')))
ONLY = arg('only')
os.makedirs(OUT, exist_ok=True)
scene = bpy.context.scene


# ------------------------------------------------------------------ colours (linear, from the site's hex values)
def hexc(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


COBALT, CHALK, INK, SIGNAL = hexc('#1f3bff'), hexc('#f3f1ea'), hexc('#0c0c0e'), hexc('#ffd833')


# ------------------------------------------------------------------ scene
def reset():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for x in list(coll):
            coll.remove(x)
    MATS.clear()


def setup():
    r = scene.render
    r.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'METAL'
    c = scene.cycles
    c.device = 'GPU'
    c.samples = SAMPLES
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.use_denoising = True
    c.max_bounces = 6
    c.caustics_reflective = c.caustics_refractive = False
    r.film_transparent = True
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGBA'
    try:
        scene.view_settings.view_transform = 'Khronos PBR Neutral'
    except Exception:
        scene.view_settings.view_transform = 'Standard'
    scene.view_settings.exposure = float(arg('exposure', -0.35))
    w = bpy.data.worlds.new('studio')
    scene.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(os.path.join(HERE, '../assets-src/hdri/studio_small_08_1k.hdr'))
    nt.links.new(env.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = 0.42


MATS = {}


def mat(name, color, metal=0.0, rough=0.5, bump=0.0, scale=60.0, coat=0.0, knurl=False):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.18
    if bump:
        tc = n.new('ShaderNodeTexCoord')
        tx = n.new('ShaderNodeTexNoise')
        tx.inputs['Scale'].default_value = scale
        tx.inputs['Detail'].default_value = 5
        bp = n.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        bp.inputs['Distance'].default_value = 0.004
        l.new(tc.outputs['Object'], tx.inputs['Vector'])
        l.new(tx.outputs[0], bp.inputs['Height'])
        l.new(bp.outputs[0], b.inputs['Normal'])
    MATS[name] = m
    return m


def rubber(): return mat('rubber', (0.007, 0.007, 0.008), 0, 0.55, 0.25, 220)
def iron(): return mat('iron', (0.007, 0.007, 0.008), 0, 0.4, 0.5, 34, 0.2)
def steel(): return mat('steel', (0.72, 0.73, 0.75), 1, 0.24)
def satin(): return mat('satin', (0.62, 0.63, 0.65), 1, 0.38, 0.12, 400)
def black(): return mat('black', (0.01, 0.01, 0.011), 0, 0.36, 0.08, 200, 0.3)
def chalkm(): return mat('chalkm', (0.86, 0.85, 0.82), 0, 0.95, 1.0, 26)
def paint(name, c, rough=0.36): return mat('p-' + name, c, 0, rough, 0.12, 60, 0.35)
def flat(name, c): return mat('f-' + name, c, 0, 0.7)


def link(name, me, m=None):
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    if m:
        me.materials.append(m)
    return ob


def smooth(me, deg=35):
    for p in me.polygons:
        p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(deg))


def lathe(prof, m, seg=128, deg=30):
    """Profile of (radius, z), turned round the z axis; closed at the axis when radius is 0."""
    vs, fs = [], []
    for r, z in prof:
        for k in range(seg):
            a = 2 * math.pi * k / seg
            vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(prof) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            fs.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new('lathe')
    me.from_pydata(vs, [], fs)
    me.validate()
    me.update()
    smooth(me, deg)
    return link('lathe', me, m)


def box(size, loc, m, bevel=0.004, seg=3):
    x, y, z = (s / 2 for s in size)
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new('box')
    me.from_pydata(v, [], f)
    me.update()
    smooth(me, 40)
    ob = link('box', me, m)
    ob.location = loc
    if bevel:
        b = ob.modifiers.new('b', 'BEVEL')
        b.width = bevel
        b.segments = seg
    return ob


def tube(pts, r, m, res=10, cyclic=False, smooth_path=False):
    cu = bpy.data.curves.new('tube', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    if smooth_path:
        sp = cu.splines.new('NURBS')
        sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts):
            p.co = (*q, 1)
        sp.order_u = 4
        sp.use_endpoint_u = not cyclic
        sp.resolution_u = 16
    else:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts):
            p.co = (*q, 1)
    sp.use_cyclic_u = cyclic
    sp.use_smooth = True
    return link('tube', cu, m)


def ribbon(path, width, thick, m, cyclic=False, bevel=0.0012):
    """A strap: a path in the x–z plane, given width along y."""
    n = len(path)
    vs, fs = [], []
    for i, (x, z) in enumerate(path):
        a = path[(i - 1) % n] if cyclic or i > 0 else path[i]
        b = path[(i + 1) % n] if cyclic or i < n - 1 else path[i]
        t = Vector((b[0] - a[0], b[1] - a[1])).normalized()
        nx, nz = -t.y * thick / 2, t.x * thick / 2
        for sx, sy in ((1, -1), (1, 1), (-1, 1), (-1, -1)):
            vs.append((x + nx * sx, sy * width / 2, z + nz * sx))
    for i in range(n if cyclic else n - 1):
        j = (i + 1) % n
        for k in range(4):
            fs.append((i * 4 + k, i * 4 + (k + 1) % 4, j * 4 + (k + 1) % 4, j * 4 + k))
    if not cyclic:
        fs += [(3, 2, 1, 0), tuple((n - 1) * 4 + k for k in range(4))]
    me = bpy.data.meshes.new('ribbon')
    me.from_pydata(vs, [], fs)
    me.update()
    smooth(me, 40)
    ob = link('ribbon', me, m)
    if bevel:
        b = ob.modifiers.new('b', 'BEVEL')
        b.width = bevel
        b.segments = 2
        b.limit_method = 'ANGLE'
    return ob


FONT = None


def text(body, size, m, extrude=0.0004):
    global FONT
    if FONT is None or FONT.name not in bpy.data.fonts:
        FONT = bpy.data.fonts.load(os.path.join(HERE, '../assets-src/fonts/anybody-900.ttf'))
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body = body
    cu.font = FONT
    cu.size = size
    cu.extrude = extrude
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    return link('t', cu, m)


def group(obs, M):
    for o in obs:
        o.matrix_world = M @ (Matrix.Translation(o.location) @ o.rotation_euler.to_matrix().to_4x4() if o.matrix_world == Matrix.Identity(4) else o.matrix_world)
    return obs


def xf(loc=(0, 0, 0), rot=(0, 0, 0)):
    return Matrix.Translation(loc) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')


TO_X = Matrix.Rotation(math.pi / 2, 4, 'Y')  # z axis → x axis
TO_Y = Matrix.Rotation(math.pi / 2, 4, 'X')  # +z face looks at -y (the camera)


# ------------------------------------------------------------------ the kit
def plate(kg='20', t=0.055, r=0.225, body=None, letter=None, M=Matrix.Identity(4)):
    """A Bhaar bumper plate about the z axis: the same profile as the hero's."""
    k, h = r / 0.225, t / 2
    q = lambda a, b: (a * k * 0.225 / 10.6, b)
    ob = [lathe([q(4.5, -.64 * h), q(8.3, -.64 * h), q(8.8, -h), q(10.25, -h), q(10.5, -h * .93), q(10.6, -h * .8), q(10.6, h * .8), q(10.5, h * .93), q(10.25, h), q(8.8, h), q(8.3, .64 * h), q(4.5, .64 * h)], body or rubber(), 160)]
    ob.append(lathe([(0.026, -.72 * h), q(4.3, -.72 * h), q(4.5, -.68 * h), q(4.5, .68 * h), q(4.3, .72 * h), (0.034, .72 * h), (0.030, .86 * h), (0.026, .86 * h), (0.026, -.72 * h)], steel(), 96))
    for a in range(5):
        b = lathe([(0, .72 * h + .0035), (.0052, .72 * h + .0035), (.0062, .72 * h + .002), (.0062, .72 * h)], satin(), 24)
        b.location = (0.066 * k * math.cos(a * 1.2566 + .3), 0.066 * k * math.sin(a * 1.2566 + .3), 0)
        b.rotation_euler = (0, 0, 0)
        ob.append(b)
    lm = letter or flat('chalk', CHALK)
    ob.append(lathe([q(8.02, .64 * h + .0004), q(8.18, .64 * h + .0004)], lm, 160))
    s = f'BHAAR {kg} KG '
    s = s + s
    R = 6.35 * k * 0.225 / 10.6
    wid = {'I': .5, ' ': .5, '1': .75, '.': .4}
    ws = [wid.get(c, 1.0) for c in s]
    a = math.pi / 2 + math.pi / 2
    for c, w in zip(s, ws):
        da = w / sum(ws) * 2 * math.pi
        mid = a - da / 2
        a -= da
        if c == ' ':
            continue
        t_ = text(c, 0.048 * k, lm)
        t_.location = (R * math.cos(mid), R * math.sin(mid), .64 * h + .0006)
        t_.rotation_euler = (0, 0, mid - math.pi / 2)
        ob.append(t_)
    return group(ob, M)


def bar(L=2.2, M=Matrix.Identity(4), sleeves=(1, 1), cap=None):
    """A barbell along x."""
    h = L / 2
    ob = []
    sh = h - .445
    ob.append(lathe([(0, -sh), (.014, -sh), (.014, sh), (0, sh)], satin(), 32))
    kn = mat('knurl', (0.42, 0.43, 0.45), 1, 0.5, 1.0, 900)
    for a, b in ((-.62, -.42), (-.40, -.16), (-.06, .06), (.16, .40), (.42, .62)):
        ob.append(lathe([(.0144, a), (.0146, a + .002), (.0146, b - .002), (.0144, b)], kn, 32))
    for s in (-1, 1):
        p = [(.014, 0), (.036, 0), (.038, .003), (.038, .027), (.036, .03), (.025, .031), (.025, .44), (.023, .443), (0, .443)]
        ob.append(lathe([(r, s * (sh + z)) for r, z in p], steel(), 48))
        if cap:
            ob.append(lathe([(0, s * (h + .0005)), (.017, s * (h + .0005)), (.017, s * (h - .001))], cap, 32))
    return group(ob, M @ TO_X)


def collar(M, m):
    ob = [lathe([(.026, -.02), (.04, -.02), (.043, -.016), (.043, .016), (.04, .02), (.026, .02)], m, 64)]
    b = box((.05, .016, .026), (.05, 0, 0), black(), .004)
    ob.append(b)
    return group(ob, M)


def bell(m, band, M=Matrix.Identity(4)):
    """Competition kettlebell, about 0.21 across: body and handle grown into one casting."""
    R = .105
    prof = [(0, 0), (.058, 0), (.066, .004)]
    for i in range(1, 40):
        a = math.radians(-52 + i * 142 / 39)
        prof.append((R * math.cos(a), .087 + R * math.sin(a) * 1.0))
    prof[-1] = (0, prof[-1][1])
    body = lathe(prof, m, 96)
    path = [(-.058, 0, .150), (-.068, 0, .176), (-.079, 0, .205), (-.082, 0, .235), (-.068, 0, .264), (-.035, 0, .273), (0, 0, .274), (.035, 0, .273), (.068, 0, .264), (.082, 0, .235), (.079, 0, .205), (.068, 0, .176), (.058, 0, .150)]
    h = tube(path, .0172, m, 12, smooth_path=True)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(h.evaluated_get(dg))
    bpy.data.objects.remove(h, do_unlink=True)
    v = [x.co[:] for x in body.data.vertices]
    f = [tuple(p.vertices) for p in body.data.polygons]
    n0 = len(v)
    v += [x.co[:] for x in me.vertices]
    f += [tuple(i + n0 for i in p.vertices) for p in me.polygons]
    bpy.data.objects.remove(body, do_unlink=True)
    j = bpy.data.meshes.new('bell')
    j.from_pydata(v, [], f)
    j.update()
    ob = link('bell', j, m)
    rm = ob.modifiers.new('r', 'REMESH')
    rm.mode = 'VOXEL'
    rm.voxel_size = .0021
    rm.use_smooth_shade = True
    sm = ob.modifiers.new('s', 'SMOOTH')
    sm.factor = .5
    sm.iterations = 16
    # the painted weight bands on the horns
    out = [ob]
    for s in (-1, 1):
        a, b = Vector((s * .0705, 0, .183)), Vector((s * .0745, 0, .196))
        out.append(tube([a, b], .0183, band, 12))
    return group(out, M)


def phone(m, M=Matrix.Identity(4), lenses=True):
    """A plain phone lying on its face, back up. No maker's mark."""
    ob = [box((.075, .158, .0084), (0, 0, .0042), m, .0036, 5)]
    if lenses:
        ob.append(box((.040, .042, .003), (-.0145, .054, .0095), black(), .0014, 3))
        for x, y in ((-.026, .064), (-.003, .064), (-.026, .043)):
            o = lathe([(0, .0128), (.0045, .0128), (.0048, .0122), (.0058, .0126), (.0062, .012), (.0062, .009)], mat('lens', (.01, .012, .03), .3, .05, coat=1), 40)
            o.location = (x, y, 0)
            ob.append(o)
    return group(ob, M)


def catcher(z=0.0, size=6):
    me = bpy.data.meshes.new('floor')
    s = size / 2
    me.from_pydata([(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [], [(0, 1, 2, 3)])
    ob = link('CATCH', me, flat('floor', (.5, .5, .5)))
    ob.is_shadow_catcher = True
    return ob


def light(kind, loc, target, size, energy, color=(1, 1, 1)):
    li = bpy.data.lights.new('l', 'AREA')
    li.energy = energy
    li.size = size
    li.color = color
    ob = bpy.data.objects.new('l', li)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def shoot(name, az=0, el=8, aspect=(1, 1), scale=1.0, pad=(.03, .03, .03, .03), dist=None, floor=None, key=1.0, rim=1.0):
    """Frame everything exactly (margins: left, right, bottom, top), light it in proportion, render."""
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    pts = []
    for ob in list(scene.objects):
        if ob.type not in ('MESH', 'CURVE', 'FONT'):
            continue
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        step = max(1, len(me.vertices) // 3000)
        pts += [ev.matrix_world @ me.vertices[i].co for i in range(0, len(me.vertices), step)]
        ev.to_mesh_clear()
    lo = Vector((min(p[i] for p in pts) for i in range(3)))
    hi = Vector((max(p[i] for p in pts) for i in range(3)))
    c = (lo + hi) / 2
    S = (hi - lo).length / 2
    a, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    D = (dist or 5.0) * S
    cd = bpy.data.cameras.new('c')
    cam = bpy.data.objects.new('c', cd)
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.location = c + d * D
    cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    cd.clip_end = 100
    cd.clip_start = D * .05
    W, H = aspect
    m = SIZE * scale / max(W, H)
    scene.render.resolution_x, scene.render.resolution_y = round(W * m), round(H * m)
    scene.render.resolution_percentage = 100
    cd.sensor_fit = 'HORIZONTAL'
    cd.lens = 80
    bpy.context.view_layer.update()
    for _ in range(2):
        uv = [world_to_camera_view(scene, cam, p) for p in pts]
        x0, x1 = min(p.x for p in uv), max(p.x for p in uv)
        y0, y1 = min(p.y for p in uv), max(p.y for p in uv)
        k = min((1 - pad[0] - pad[1]) / (x1 - x0), (1 - pad[2] - pad[3]) / (y1 - y0))
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        ox, oy = pad[0] + (1 - pad[0] - pad[1]) / 2, pad[2] + (1 - pad[2] - pad[3]) / 2
        asp = scene.render.resolution_y / scene.render.resolution_x
        cx, cy = .5 - cd.shift_x, .5 - cd.shift_y / asp
        cd.lens *= k
        cd.shift_x = (mx - cx) * k + .5 - ox
        cd.shift_y = ((my - cy) * k + .5 - oy) * asp
        bpy.context.view_layer.update()
    right = Vector((math.cos(a), math.sin(a), 0))
    up = Vector((0, 0, 1))
    fwd = Vector((math.sin(a), -math.cos(a), 0))
    q = S * S
    light('key', c + (right * 1.7 + up * 2.9 + fwd * 2.4) * S, c, 1.5 * S, 190 * q * key)
    light('rim', c + (right * -2.6 + up * 1.5 - fwd * 2.0) * S, c, 1.6 * S, 210 * q * rim, (.86, .9, 1))
    light('rim2', c + (right * 2.8 + up * .7 - fwd * 1.8) * S, c, 1.3 * S, 120 * q * rim)
    light('fill', c + (right * -2.2 + up * .4 + fwd * 2.6) * S, c, 2.6 * S, 46 * q)
    if floor is not None:
        catcher(floor, 40 * S)
    scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('rendered', name, scene.render.resolution_x, scene.render.resolution_y, flush=True)


# ------------------------------------------------------------------ the shots
SHOTS = {}


def shot(name):
    def deco(f):
        SHOTS[name] = f
        return f
    return deco


for _n, _m, _b in (('black', iron, lambda: paint('band-y', SIGNAL)), ('chalk', lambda: paint('chalk', CHALK), lambda: paint('band-k', INK)), ('yellow', lambda: paint('yellow', SIGNAL), lambda: paint('band-k', INK))):
    def _f(m=_m, b=_b, n=_n):
        bell(m(), b())
        shoot('bell-' + n, 0, 4, (4, 5), pad=(.06, .06, .1, .02), floor=0)
    SHOTS['bell-' + _n] = _f


@shot('bell-float')
def _():
    bell(paint('yellow', SIGNAL), paint('band-k', INK))
    shoot('bell-float', 0, -6, (4, 5), pad=(.03, .03, .03, .03))


@shot('plate')
def _():
    plate('20', M=TO_Y)
    shoot('plate', 0, 0, (1, 1), pad=(.004, .004, .004, .004), dist=9)


@shot('rack')
def _():
    p = paint('cobalt', COBALT)
    W, Dp, H, s = 1.2, 1.1, 2.3, .075
    for x in (-W / 2, W / 2):
        for y in (-Dp / 2, Dp / 2):
            box((s, s, H), (x, y, H / 2), p, .006)
            for i in range(22):
                for sgn in (-1,):
                    h = lathe([(0, 0), (.0135, 0)], flat('hole', (.004, .004, .006)), 20)
                    h.matrix_world = xf((x, y + sgn * (s / 2 + .0006), .35 + i * .085)) @ TO_Y
        box((s, Dp, s), (x, 0, H - s / 2), p, .006)
        box((s, Dp + .3, s), (x, 0, s / 2), p, .006)
        box((.06, .62, .06), (x, -Dp / 2 - .3, .62), black(), .006)
        box((.05, .62, .02), (x, -Dp / 2 - .3, .66), paint('yellow', SIGNAL), .004)
        box((.07, .1, .16), (x, -Dp / 2 - .07, 1.36), black(), .008)
        box((.07, .03, .08), (x, -Dp / 2 - .13, 1.46), black(), .008)
    box((W, s, s), (0, Dp / 2, H - s / 2), p, .006)
    box((W, s, s), (0, -Dp / 2, H - s / 2), p, .006)
    box((W, s, s), (0, Dp / 2, s / 2), p, .006)
    tube([(-W / 2, -Dp / 2 + .1, H + .06), (W / 2, -Dp / 2 + .1, H + .06)], .018, steel())
    z, y = 1.475, -Dp / 2 - .088
    bar(M=xf((0, y, z)))
    for sgn in (-1, 1):
        for i in range(2):
            plate('20', M=xf((sgn * (.72 + i * .06), y, z)) @ (TO_X if sgn > 0 else TO_X @ Matrix.Rotation(math.pi, 4, 'X')))
        for i, h in enumerate((.5, .5, .95)):
            plate('20', M=xf((sgn * (W / 2 + .08 + (i % 2) * .06), Dp / 2 - .02 if i < 2 else Dp / 2 - .02, h)) @ (TO_X if sgn > 0 else TO_X @ Matrix.Rotation(math.pi, 4, 'X')))
    # a bench, ready
    box((.28, 1.15, .07), (0, -.25, .42), black(), .02, 5)
    box((.06, 1.0, .05), (0, -.25, .355), p, .006)
    for yy in (-.7, .2):
        box((.06, .06, .33), (0, yy, .18), p, .006)
        box((.45, .06, .04), (0, yy, .02), p, .006)
    shoot('rack', 26, 9, (5, 6), pad=(.05, .05, .05, .02), floor=0)


@shot('platform')
def _():
    ply = mat('ply', (.62, .36, .15), 0, .42, .25, 14, .4)
    n, l = ply.node_tree.nodes, ply.node_tree.links
    tc = n.new('ShaderNodeTexCoord')
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (26, 1.2, 1)
    tx = n.new('ShaderNodeTexNoise')
    tx.inputs['Scale'].default_value = 2.2
    tx.inputs['Detail'].default_value = 8
    rp = n.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].color = (.40, .20, .07, 1)
    rp.color_ramp.elements[0].position = .3
    rp.color_ramp.elements[1].color = (.78, .52, .25, 1)
    rp.color_ramp.elements[1].position = .72
    l.new(tc.outputs['Object'], mp.inputs[0])
    l.new(mp.outputs[0], tx.inputs['Vector'])
    l.new(tx.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], n['Principled BSDF'].inputs['Base Color'])
    fl = mat('fleck', (.02, .02, .022), 0, .8, .8, 300)
    for x in (-.61, .61):
        box((1.2, 2.2, .04), (x, 0, .03), ply, .003) if abs(x) < .3 else None
    box((1.22, 2.2, .04), (0, 0, .03), ply, .003)
    for x in (-.96, .96):
        box((.68, 2.2, .045), (x, 0, .032), fl, .004)
    for x in (-1.33, 1.33):
        box((.05, 2.3, .07), (x, 0, .035), paint('yellow', SIGNAL), .005)
    for y in (-1.13, 1.13):
        box((2.7, .05, .07), (0, y, .035), paint('yellow', SIGNAL), .005)
    lg = text('BHAAR', .34, flat('ink', INK))
    lg.location = (0, .62, .0512)
    y, z = -.12, .055 + .225
    bar(M=xf((0, y, z)))
    for sgn in (-1, 1):
        for i in range(3):
            plate('20', M=xf((sgn * (.72 + i * .058), y, z)) @ (TO_X if sgn > 0 else TO_X @ Matrix.Rotation(math.pi, 4, 'X')) @ Matrix.Rotation(.5 * i, 4, 'Z'))
        collar(xf((sgn * .895, y, z)) @ TO_X, paint('yellow', SIGNAL))
    shoot('platform', 22, 30, (6, 5), pad=(.03, .03, .05, .03), floor=0)


@shot('bench')
def _():
    p, k = paint('cobalt', COBALT), black()
    box((.32, 1.24, .1), (0, 0, .43), mat('pad', (.015, .015, .018), 0, .5, .35, 160, .1), .026, 6)
    box((.325, 1.245, .012), (0, 0, .40), paint('chalk', CHALK), .004)
    box((.07, 1.1, .07), (0, 0, .345), p, .006)
    for yy in (-.5,):
        box((.08, .08, .32), (0, yy, .17), p, .006)
        box((.56, .08, .05), (0, yy, .025), p, .006)
    y = .56
    for x in (-.56, .56):
        box((.08, .08, 1.02), (x, y, .51), p, .006)
        box((.08, .9, .05), (x, y - .1, .025), p, .006)
        box((.085, .16, .05), (x, y - .06, 1.0), k, .006)
        box((.085, .03, .1), (x, y - .14, 1.03), k, .006)
        box((.03, .5, .06), (x * .93, y - .34, .62), paint('chalk', CHALK), .006)
    box((1.12, .08, .08), (0, y, .3), p, .006)
    box((.7, .42, .05), (0, y + .5, .2), k, .006)
    for x in (-.3, .3):
        box((.05, .05, .2), (x, y + .5, .1), p, .004)
    z, yb = 1.05, y - .08
    bar(M=xf((0, yb, z)))
    for sgn in (-1, 1):
        for i in range(2):
            plate('20', M=xf((sgn * (.72 + i * .058), yb, z)) @ (TO_X if sgn > 0 else TO_X @ Matrix.Rotation(math.pi, 4, 'X')))
        collar(xf((sgn * .83, yb, z)) @ TO_X, paint('chalk', CHALK))
    shoot('bench', 28, 13, (6, 5), pad=(.03, .03, .05, .03), floor=0)


@shot('bars')
def _():
    random.seed(4)
    caps = [paint('yellow', SIGNAL), paint('cobalt', COBALT), black()]
    i = 0
    for row in range(2):
        for k in range(5 - row):
            x = (k - (4 - row) / 2) * .125
            bar(M=xf((x + random.uniform(-.004, .004), row * .13, -1.1 + random.uniform(-.05, .05) - row * .02 + (.16 if row else 0)), (0, random.uniform(-.012, .012), 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Y'), cap=caps[i % 3])
            i += 1
    # only the top 0.95 m is kept: the bars rise out of the bottom edge of the card
    import bmesh
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    for ob in list(scene.objects):
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bm.transform(ob.matrix_world)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, -.88), plane_no=(0, 0, -1), clear_outer=True)
        bm.to_mesh(ob.data)
        bm.free()
        ob.matrix_world = Matrix.Identity(4)
    shoot('bars', 10, 14, (4, 5), pad=(.03, .03, -.05, .03))


@shot('plates')
def _():
    ls = ['25', '20', '20', '15', '10']
    cols = [None, paint('yellow', SIGNAL), None, paint('chalk', CHALK), None]
    x = 0
    for i, (kg, c) in enumerate(zip(ls, cols)):
        t = {'25': .066, '20': .055, '15': .045, '10': .035}[kg]
        lean = .13 if i else .0
        plate(kg, t, body=c, letter=flat('ink', INK) if c else None, M=xf((x + t / 2, 0, .225), (0, -.10, 0)) @ TO_X @ Matrix.Rotation(1.1 * i + .4, 4, 'Z'))
        x += t + .012
    # three more, lying down in front
    z = 0
    for i, (kg, c) in enumerate((('25', None), ('20', paint('yellow', SIGNAL)), ('20', None))):
        t = {'25': .066, '20': .055}[kg]
        plate(kg, t, body=c, letter=flat('ink', INK) if c else None, M=xf((-.36 + i * .012, -.05 + i * .01, z + t / 2)) @ Matrix.Rotation(-1.2 + i * .8, 4, 'Z'))
        z += t + .001
    shoot('plates', 44, 14, (3, 2), scale=1.3, pad=(.03, .03, .07, .03), floor=0)


@shot('chalk')
def _():
    b = black()
    lathe([(0, 0), (.13, 0), (.15, .012), (.215, .11), (.225, .118), (.232, .112), (.226, .104), (.160, .004), (.14, -.008), (0, -.008)][::-1], b, 128)
    lathe([(0, -.2), (.13, -.2), (.13, -.19), (.03, -.17), (.03, -.02), (.09, -.008), (0, -.008)], b, 96)
    random.seed(7)
    ch = chalkm()
    d = lathe([(0, .068), (.05, .066), (.10, .058), (.15, .046), (.176, .036)], ch, 96)
    dm = d.modifiers.new('d', 'DISPLACE')
    tx = bpy.data.textures.new('n', 'CLOUDS')
    tx.noise_scale = .03
    dm.texture = tx
    dm.strength = .03
    for i in range(5):
        s = .056
        o = box((s, s, s), ((i - 2) * .058 + random.uniform(-.01, .01), random.uniform(-.05, .05), .1 + (.03 if i % 2 else 0)), ch, .007, 4)
        o.rotation_euler = (random.uniform(-.5, .5), random.uniform(-.5, .5), random.uniform(0, 1.5))
    for i in range(70):
        a, r = random.uniform(0, 6.28), random.uniform(.02, .19)
        s = random.uniform(.003, .013)
        o = box((s, s * random.uniform(.6, 1), s * .8), (r * math.cos(a), r * math.sin(a), .075 + random.uniform(0, .02)), ch, s * .2, 2)
        o.rotation_euler = (random.random() * 3, random.random() * 3, random.random() * 3)
    # what always ends up on the rim
    for i in range(130):
        a = random.gauss(-1.4, .8)
        r = random.uniform(.214, .226)
        s = random.uniform(.002, .007)
        o = box((s, s, s * .6), (r * math.cos(a), r * math.sin(a), .117), ch, s * .2, 1)
        o.rotation_euler = (0, 0, random.random() * 3)
    shoot('chalk', 0, 17, (1, 1), pad=(.04, .04, .06, .04), floor=-.2)


@shot('phone')
def _():
    ph = phone(paint('cobalt', COBALT, .28), M=Matrix.Identity(4))
    tp = mat('tape', SIGNAL, 0, .6, .35, 180)
    obs = [box((.092, .0165, .0012), (0, 0, 0), tp, .0004, 1), box((.092, .0165, .0012), (0, 0, 0), tp, .0004, 1)]
    obs[0].matrix_world = xf((-.014, .054, .0138), (0, 0, .75))
    obs[1].matrix_world = xf((-.014, .054, .0148), (0, 0, -.7))
    R = xf((0, 0, 0), (math.radians(74), 0, 0))
    bpy.context.view_layer.update()
    for o in list(scene.objects):
        o.matrix_world = xf((0, 0, .079), (0, 0, -.28)) @ Matrix.Rotation(math.radians(78), 4, 'X') @ o.matrix_world
    shoot('phone', 4, 6, (4, 5), pad=(.06, .06, .08, .04), floor=0)


@shot('spot')
def _():
    p, k = paint('cobalt', COBALT), black()
    s = .075
    x = 0
    box((s, s, 1.0), (x, .35, .5), p, .006)
    for i in range(10):
        h = lathe([(0, 0), (.0135, 0)], flat('hole', (.004, .004, .006)), 24)
        h.matrix_world = xf((x, .35 - s / 2 - .0006, .08 + i * .095)) @ TO_Y
        h = lathe([(0, 0), (.0135, 0)], flat('hole', (.004, .004, .006)), 24)
        h.matrix_world = xf((x + s / 2 + .0006, .35, .08 + i * .095)) @ TO_X
    box((.095, .03, .2), (x, .295, .42), k, .006)
    box((.07, .72, .075), (x, -.02, .42), k, .008)
    box((.058, .68, .028), (x, -.03, .471), paint('yellow', SIGNAL), .009, 4)
    box((.07, .035, .12), (x, -.385, .455), k, .008)
    y, z = -.12, .5
    bar(M=xf((-.35, y, z)))
    for i in range(2):
        plate('20', M=xf((.37 + i * .058, y, z)) @ TO_X @ Matrix.Rotation(.9 + i, 4, 'Z'))
    collar(xf((.475, y, z)) @ TO_X, paint('yellow', SIGNAL))
    # keep the piece round the safety arm
    import bmesh
    bpy.context.view_layer.update()
    for ob in list(scene.objects):
        if ob.type != 'MESH':
            continue
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bm.transform(ob.matrix_world)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(-.34, 0, 0), plane_no=(-1, 0, 0), clear_outer=True)
        bm.to_mesh(ob.data)
        bm.free()
        ob.matrix_world = Matrix.Identity(4)
    shoot('spot', 38, 13, (1, 1), pad=(.03, .03, .03, .03))


@shot('quiet')
def _():
    phone(paint('cobalt', COBALT, .28), M=xf((-.012, -.062, 0), (0, 0, -.42)) @ Matrix.Rotation(math.pi, 4, 'Y') @ Matrix.Translation((0, 0, -.0084)), lenses=False)
    glass = mat('glass', (.006, .006, .01), 0, .06, coat=1)
    box((.071, .154, .0006), (0, 0, 0), glass, 0).matrix_world = xf((-.012, -.062, .0088), (0, 0, -.42))
    bell(iron(), paint('band-y', SIGNAL), M=xf((.0, .02, .009)))
    shoot('quiet', 0, 21, (1, 1), pad=(.04, .04, .06, .03), floor=0)


def teardrop(w, h, n=96, neck=.0):
    """A strap hung from a peg: a loop with its top at (0, 0)."""
    out = []
    for i in range(n):
        t = 2 * math.pi * i / n
        z = -h / 2 * (1 - math.cos(t))
        f = math.sin(t) * (math.sin(t / 2) ** 1.1)
        out.append((w / 2 * 1.3 * f + neck * math.sin(t), z))
    return out


def peg():
    p = lathe([(0, .0), (.012, .0), (.012, .09), (.017, .092), (.02, .097), (.018, .103), (0, .106)], steel(), 48)
    p.matrix_world = xf((0, .05, -.012)) @ TO_Y


@shot('belt')
def _():
    lea = mat('leather', (.018, .017, .018), 0, .46, .7, 170, .15)
    w = .1
    path = [(-x, z) for x, z in teardrop(.34, .56)]
    b = ribbon(path, w, .011, lea, True, .002)
    st = flat('stitch', SIGNAL)
    for y in (-w / 2 + .008, w / 2 - .008):
        for off in (.0062,):
            n = len(path)
            for i in range(0, n):
                a, c = Vector(path[i]), Vector(path[(i + 1) % n])
                t = (c - a).normalized()
                nr = Vector((-t.y, t.x)) * off * -1
                for sg in (1, -1):
                    L = (c - a).length
                    k = max(1, round(L / .012))
                    for j in range(k):
                        p0 = a + (c - a) * ((j + .18) / k) + nr * sg
                        p1 = a + (c - a) * ((j + .82) / k) + nr * sg
                        tube([(p0.x, y, p0.y), (p1.x, y, p1.y)], .0009, st, 2)
    # lever buckle at the front of the loop's right flank
    i = len(path) * 1 // 4 + 5
    for i, kind in ((int(len(path) * .30), 'lever'),):
        a, c = Vector(path[i - 1]), Vector(path[i + 1])
        t = (c - a).normalized()
        ang = math.atan2(t.y, t.x)
        q = Vector(path[i])
        side = 1 if q.x > 0 else -1
        nv = Vector((-t.y, t.x))
        if nv.x * side < 0:
            nv = -nv
        M = Matrix.Translation((q.x + nv.x * .010, 0, q.y + nv.y * .010)) @ Matrix.Rotation(-ang, 4, 'Y')
        o = [box((.085, .082, .005), (0, 0, 0), steel(), .002), box((.05, .07, .006), (.012, 0, .009 * side * -1 * 0), steel(), .002)]
        for ob in o:
            ob.matrix_world = M @ Matrix.Translation(ob.location)
        for dx in (-.03, .03):
            for dy in (-.03, .03):
                r_ = lathe([(0, .008), (.005, .0075), (.007, .004), (.007, -.008), (.005, -.0075), (0, -.008)], steel(), 24)
                r_.matrix_world = M @ Matrix.Translation((dx, dy, 0))
        lv = tube([(-.03, -.032, 0), (.035, -.034, .012), (.045, 0, .015), (.035, .034, .012), (-.03, .032, 0)], .005, steel(), 8, smooth_path=True)
        flip = Matrix.Identity(4) if (M.to_3x3() @ Vector((0, 0, 1))).dot(Vector((nv.x, 0, nv.y))) > 0 else Matrix.Rotation(math.pi, 4, 'X')
        lv.matrix_world = M @ flip @ Matrix.Translation((0, 0, .004))
    peg()
    shoot('belt', -44, 5, (3, 5), pad=(.05, .05, .03, .03))


@shot('watch')
def _():
    k, y = black(), paint('yellow', SIGNAL)
    cord = mat('cord', COBALT, 0, .8, .5, 500)
    path = [(0, 0)]
    left = [(-.016, 0, .0), (-.03, 0, -.03), (-.055, 0, -.10), (-.05, 0, -.18), (-.014, 0, -.245), (-.004, 0, -.265)]
    ribbonL = tube([(0, 0, .013), (-.013, 0, .008)] + left, .0045, cord, 8, smooth_path=True)
    ribbonR = tube([(0, 0, .013), (.013, 0, .008)] + [(-a, .006, c) for a, _, c in left], .0045, cord, 8, smooth_path=True)
    tube([(0, .003, -.25), (0, .003, -.285)], .008, k)
    c = Matrix.Translation((0, 0, -.414)) @ TO_Y
    R = .098
    o = [lathe([(0, -.014), (R * .9, -.014), (R, -.006), (R, .010), (R * .95, .016), (R * .86, .016), (R * .84, .010), (0, .010)], y, 128),
         lathe([(0, .0108), (R * .835, .0108)], flat('dial', CHALK), 96)]
    ink = flat('ink', INK)
    for i in range(60):
        a = i / 60 * 2 * math.pi
        big = i % 5 == 0
        b = box((.0022 if big else .001, .010 if big else .005, .0006), (0, 0, 0), ink, 0)
        b.matrix_world = Matrix.Rotation(-a, 4, 'Z') @ Matrix.Translation((0, R * .77 - (.005 if big else .0025), .0112))
        o.append(b)
    for t_, a in (('60', 0), ('15', 90), ('30', 180), ('45', 270)):
        tx = text(t_, .027, ink)
        r_ = R * .52
        tx.location = (r_ * math.sin(math.radians(a)), r_ * math.cos(math.radians(a)), .0112)
        o.append(tx)
    hd = box((.0028, R * .82, .0012), (0, 0, 0), flat('hand', COBALT), 0)
    hd.matrix_world = Matrix.Rotation(-math.radians(48), 4, 'Z') @ Matrix.Translation((0, R * .28, .0128))
    o.append(hd)
    o.append(lathe([(0, .0145), (.0045, .0142), (.005, .011)], k, 32))
    group(o, c)
    for a in (0, 38, -38):
        m_ = Matrix.Translation((0, 0, -.414)) @ Matrix.Rotation(math.radians(a), 4, 'Y')
        s1 = lathe([(.007, R - .004), (.007, R + .009), (.0125, R + .010), (.0135, R + .012), (.0135, R + .022), (.012, R + .024), (0, R + .024)], k, 40)
        s1.matrix_world = m_
    tube([(0, 0, -.30), (0, 0, -.28)], .004, steel())
    peg()
    shoot('watch', -16, 2, (3, 5), pad=(.05, .05, .03, .03))


@shot('tape')
def _():
    cord = mat('cord-k', (.02, .02, .022), 0, .8, .5, 500)
    tube([(0, 0, .013), (-.03, 0, -.02), (-.055, 0, -.12), (-.05, .0, -.22), (0, 0, -.25), (.05, 0, -.22), (.055, 0, -.12), (.03, 0, -.02), (0, 0, .013)], .004, cord, 8, smooth_path=True)
    M0 = Matrix.Rotation(.5, 4, 'Z')

    def roll(r, w, m, x, z, yaw, tail):
        core = mat('core', (.45, .33, .2), 0, .8, .4, 60)
        n = 14
        prof = [(.028, -w / 2), (r - .001, -w / 2), (r, -w / 2 + .001), (r, w / 2 - .001), (r - .001, w / 2), (.028, w / 2)]
        o = [lathe(prof, m, 128), lathe([(.024, -w / 2 - .0005), (.0282, -w / 2 - .0005), (.0282, w / 2 + .0005), (.024, w / 2 + .0005), (.024, -w / 2 - .0005)], core, 96)]
        # the wound edges
        for i in range(1, n):
            rr = .029 + (r - .031) * i / n
            for s in (-1, 1):
                o.append(lathe([(rr, s * (w / 2 + .0002)), (rr + .0007, s * (w / 2 + .0002))], mat('edge-' + m.name, tuple(c * .55 for c in m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]), 0, .9), 96))
        M = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(yaw, 4, 'Z') @ TO_X
        group(o, M)
        if tail:
            pth = [(r * math.cos(a), r * math.sin(a)) for a in [math.radians(60 - i * 6) for i in range(11)]]
            pth += [(r + .0002 + .012 * math.sin(i * .5) * i / 10, -i * .012) for i in range(1, 15)]
            t = ribbon(pth, w, .0012, m, False, 0)
            t.matrix_world = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(yaw + math.pi / 2, 4, 'Z')

    wt = mat('tape-w', (.84, .82, .77), 0, .85, .5, 700)
    bt = mat('tape-b', COBALT, 0, .8, .5, 700)
    roll(.075, .05, wt, -.036, -.222, .55, True)
    roll(.062, .032, bt, .034, -.219, .55, False)
    peg()
    shoot('tape', 0, 5, (3, 5), pad=(.05, .05, .03, .03))


@shot('bands')
def _():
    ms = [(mat('band-c', COBALT, 0, .5, .15, 90), .078, .62, .21, 0), (mat('band-k2', (.02, .02, .022), 0, .5, .15, 90), .056, .50, .17, -.012), (mat('band-w', CHALK, 0, .5, .15, 90), .034, .74, .25, .012)]
    for i, (m, w, h, wd, dx) in enumerate(ms):
        n = 120
        pth = []
        for k in range(n):
            t = 2 * math.pi * k / n
            s = math.sin(t)
            z = -h / 2 * (1 - math.cos(t))
            x = wd / 2 * (abs(s) ** .55) * (1 if s >= 0 else -1) * (.45 + .55 * (-z / h)) + dx * (-z / h)
            pth.append((x, z + .013))
        r = ribbon(pth, w, .0045, m, True, .001)
        r.matrix_world = xf((0, -.018 + i * .0, 0), (0, 0, .2 * (i - 1) + .25))
    peg()
    shoot('bands', 46, 4, (3, 5), pad=(.05, .05, .03, .03))


@shot('timer')
def _():
    k = mat('case', (.03, .03, .034), .6, .38, .1, 500)
    W, H, Dp = 1.5, .36, .08
    box((W, Dp, H), (0, 0, 0), k, .012, 4)
    box((W - .05, .006, H - .05), (0, -Dp / 2 - .001, 0), mat('acrylic', (.004, .004, .006), 0, .16, coat=1), .003)
    for x in (-W / 2 + .02, W / 2 - .02):
        box((.05, Dp + .012, H + .012), (x, 0, 0), black(), .01, 4)
        for z in (-.12, .12):
            s = lathe([(0, .004), (.006, .0035), (.008, 0)], steel(), 24)
            s.matrix_world = xf((x, -Dp / 2 - .006, z)) @ TO_Y
    st = steel()
    for x in (-.56, .56):
        box((.05, .05, .02), (x, 0, H / 2 + .012), st, .004)
        z = H / 2 + .03
        i = 0
        while z < H / 2 + .5:
            c = [(x + (.011 * math.cos(a) if i % 2 else 0), (0 if i % 2 else .011 * math.cos(a)), z + .019 + (.021 if math.sin(a) >= 0 else -.021) * abs(math.sin(a)) ** .7) for a in [2 * math.pi * j / 28 for j in range(28)]]
            tube(c, .0036, st, 5, cyclic=True)
            z += .034
            i += 1
    shoot('timer', 0, 2, (15, 8), scale=1.6, pad=(.01, .01, .02, -.02))


setup()
names = ONLY.split(',') if ONLY else list(SHOTS)
for nm in names:
    reset()
    SHOTS[nm]()
