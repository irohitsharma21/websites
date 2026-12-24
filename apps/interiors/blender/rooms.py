# Studio Kamra — the three finished rooms, each its own room in the same flat: a dining room, a bedroom, a drawing room.
#   node scripts/blender.mjs apps/interiors/blender/rooms.py -- --room dining  --pct 100 --samples 64
#   node scripts/blender.mjs apps/interiors/blender/rooms.py -- --room bedroom --pct 100 --samples 64
#   node scripts/blender.mjs apps/interiors/blender/rooms.py -- --room drawing --pct 100 --samples 64
#   ... --cam detail   a second, closer view of the same room
# The recolouring room is room.py. These are finished pictures, in the finishes the button on each one carries over.
import bpy, sys, os, math, time, random
import numpy as np
from mathutils import Vector, noise as mnoise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index('--' + name) + 1] if ('--' + name) in argv else default
ROOM, CAM = arg('room', 'dining'), arg('cam', 'main')
PCT, SAMPLES = int(arg('pct', '40')), int(arg('samples', '24'))
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets-src')
OUT = os.path.join(SRC, 'renders' if PCT >= 100 else 'renders-test')
os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, HERE)
import view as garden

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'; prefs.get_devices()
for d in prefs.devices: d.use = (d.type == 'METAL')
c = scene.cycles
c.device = 'GPU'; c.samples = SAMPLES; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
c.max_bounces = 7; c.diffuse_bounces = 5; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 8
c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 8
scene.render.resolution_x, scene.render.resolution_y = 1600, 1200
scene.render.resolution_percentage = PCT
scene.view_settings.view_transform = 'Khronos PBR Neutral'

HEX = {'chuna': '#EDE8DC', 'clay': '#D2A98A', 'bottle': '#34503F', 'sage': '#D0D5C6', 'oat': '#CFC5B0', 'rust': '#9C4B2B', 'moss': '#66714A', 'neel': '#33426B'}
def lin(h): return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5))


def nt_of(x):
    x.use_nodes = True
    return x.node_tree


def mat(name, color, rough=0.6, bump=0.0, scale=200, metal=0.0, coat=0.0, sheen=0.0, vary=0.0, vscale=8, stretch=None):
    m = bpy.data.materials.new(name)
    nt = nt_of(m); b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Sheen Weight'].default_value = sheen
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    if stretch: mp.inputs['Scale'].default_value = stretch
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    if vary:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = vscale; n.inputs['Detail'].default_value = 7
        nt.links.new(mp.outputs[0], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0.3; r.inputs[2].default_value = 0.7; r.inputs[3].default_value = 1 - vary; r.inputs[4].default_value = 1 + vary
        nt.links.new(n.outputs[0], r.inputs[0])
        x = nt.nodes.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; x.inputs[0].default_value = color
        nt.links.new(r.outputs[0], x.inputs['Scale']); nt.links.new(x.outputs[0], b.inputs['Base Color'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 5
        nt.links.new(mp.outputs[0], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.004
        nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m


def weave(name, color, scale=900, rough=0.92, stripe=None):
    """Cloth: a fine warp and weft in the bump, a little sheen."""
    m = mat(name, color, rough, sheen=0.25)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    hs = []
    for ax in ('X', 'Y'):
        w = nt.nodes.new('ShaderNodeTexWave'); w.bands_direction = ax; w.inputs['Scale'].default_value = scale / 20; w.inputs['Distortion'].default_value = 0.6
        nt.links.new(tc.outputs['UV'] if stripe == 'uv' else tc.outputs['Object'], w.inputs['Vector']); hs.append(w)
    a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ADD'
    nt.links.new(hs[0].outputs[1], a.inputs[0]); nt.links.new(hs[1].outputs[1], a.inputs[1])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; bp.inputs['Distance'].default_value = 0.0015
    nt.links.new(a.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m


def sheer(name, color, trans=0.4):
    m = bpy.data.materials.new(name); nt = nt_of(m); nt.nodes.clear()
    d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (*color, 1)
    t = nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs['Color'].default_value = (*color, 1)
    x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = trans
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs['Surface'])
    return m


def glowing(name, color, strength):
    m = bpy.data.materials.new(name); nt = nt_of(m); nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m


def floor_mat(tex, tile, mul, rough=0.34, rot=0.0):
    m = bpy.data.materials.new('floor'); nt = nt_of(m); b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / tile, 1 / tile, 1); mp.inputs['Rotation'].default_value = (0, 0, rot)
    it = nt.nodes.new('ShaderNodeTexImage'); it.image = bpy.data.images.load(os.path.join(SRC, 'tex', tex, tex + '.jpg'))
    x = nt.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; x.inputs[1].default_value = tuple(v ** 2.2 for v in mul)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], it.inputs['Vector'])
    nt.links.new(it.outputs['Color'], x.inputs[0]); nt.links.new(x.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m


def mesh(name, v, f, m, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o)
    return o


def box(center, size, m, bevel=0.004, rot=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.location = center; o.rotation_euler = (0, 0, rot)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg
    o.data.materials.append(m)
    return o


def cyl(center, r, h, m, axis='z', verts=64, r2=None, smooth=True):
    rot = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=h, location=center, rotation=rot)
    o = bpy.context.active_object
    if smooth: bpy.ops.object.shade_auto_smooth()
    o.data.materials.append(m)
    return o


def ball(center, r, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=center)
    o = bpy.context.active_object; o.scale = scale; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    return o


def lathe(prof, m, center, seg=72):
    v, f = [], []
    for (r, z) in prof:
        for k in range(seg):
            a = 2 * math.pi * k / seg; v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(prof) - 1):
        for k in range(seg):
            f.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    o = mesh('lathe', v, f, m, True); o.location = center
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; s.render_levels = 2
    return o


def pipe(pts, r, m, closed=False):
    cu = bpy.data.curves.new('pipe', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = closed
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    cu.materials.append(m)
    o = bpy.data.objects.new('pipe', cu); scene.collection.objects.link(o)
    return o


def model(mid, loc, rot=0.0, scale=1.0, only=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, 'models', mid, mid + '.gltf'))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(mid, None); scene.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
        if o.type == 'MESH': o.data.shade_smooth()
    root.location = loc; root.rotation_euler = (0, 0, rot); root.scale = (scale,) * 3
    return new


def dye(objs, color, gain=2.2):
    """Re-upholster a scanned chair: keep the cloth's light and dark, change its colour."""
    for m in {s.material for o in objs if o.type == 'MESH' for s in o.material_slots if s.material}:
        nt = m.node_tree
        for b in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
            if not b.inputs['Base Color'].links: continue
            src = b.inputs['Base Color'].links[0].from_socket
            bw = nt.nodes.new('ShaderNodeRGBToBW'); mr = nt.nodes.new('ShaderNodeMapRange')
            mr.inputs[1].default_value = 0.06; mr.inputs[2].default_value = 0.13
            sc = nt.nodes.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[0].default_value = color
            g = nt.nodes.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = gain
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
            nt.links.new(src, bw.inputs[0]); nt.links.new(bw.outputs[0], mr.inputs[0]); nt.links.new(bw.outputs[0], g.inputs[0])
            nt.links.new(g.outputs[0], sc.inputs['Scale']); nt.links.new(mr.outputs[0], mx.inputs[0])
            nt.links.new(src, mx.inputs[6]); nt.links.new(sc.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])


def lamp(kind, loc, energy, color, target=None, **kw):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = color
    for k, v in kw.items(): setattr(d, k, v)
    o = bpy.data.objects.new('l', d); scene.collection.objects.link(o); o.location = loc; o.visible_camera = False
    if target is not None: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def sun(az, el, energy, color):
    a, e = math.radians(az), math.radians(el)
    o = lamp('SUN', (0, 0, 6), energy, color, angle=math.radians(1.1))
    o.rotation_euler = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), -math.sin(e))).to_track_quat('-Z', 'Y').to_euler()


def drape(x0, y0, x1, y1, z0, z1, m, folds=9, amp=0.045, seed=0, gather=None):
    """A curtain between two points on plan. gather: height at which a tie pulls it in towards its first edge."""
    n, k = 200, 24
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    v, f = [], []
    for j in range(k + 1):
        z = z0 + (z1 - z0) * j / k
        pull = 1.0
        if gather: pull = 0.34 + 0.66 * min(1, (abs(z - gather) / 1.25) ** 1.15)
        for i in range(n + 1):
            t = i / n
            w = amp * (math.sin(t * folds * 2 * math.pi + seed) + 0.35 * math.sin(t * folds * 4.7 * math.pi + 2 * seed)) * (0.8 + 0.4 * (1 - j / k))
            w += 0.02 * mnoise.noise(Vector((t * 5, z * 1.3, seed)))
            v.append((x0 + dx * t * pull + nx * w, y0 + dy * t * pull + ny * w, z))
    for j in range(k):
        for i in range(n):
            a = j * (n + 1) + i; f.append((a, a + 1, a + n + 2, a + n + 1))
    return mesh('drape', v, f, m, True)


def cushion(loc, size, m, rot=(0, 0, 0), puff=0.5):
    """A stuffed cushion: pinched corners, a soft belly."""
    n = 28; v, f = [], []
    w, h, d = size
    for side in (1, -1):
        for j in range(n + 1):
            for i in range(n + 1):
                a, b = i / n * 2 - 1, j / n * 2 - 1
                e = max(0.0, (1 - abs(a) ** 2.6) * (1 - abs(b) ** 2.6)) ** puff
                pinch = 1 - 0.07 * (1 - abs(a * b)) * (abs(a) ** 6 + abs(b) ** 6)
                wr = 0.05 * mnoise.noise(Vector((a * 2.3 + loc[0] * 7, b * 2.3 + loc[1] * 5, side)))
                v.append((a * w / 2 * pinch, side * d / 2 * e * (1 + wr * 3), b * h / 2 * pinch))
    N = (n + 1) ** 2
    for s in (0, 1):
        for j in range(n):
            for i in range(n):
                a = s * N + j * (n + 1) + i
                q = (a, a + 1, a + n + 2, a + n + 1); f.append(q if s else q[::-1])
    o = mesh('cushion', v, f, m, True); o.location = loc; o.rotation_euler = rot
    w_ = o.modifiers.new('w', 'WELD'); w_.merge_threshold = 0.0008
    ss = o.modifiers.new('s', 'SUBSURF'); ss.levels = 1; ss.render_levels = 1
    return o


def cloth_top(x0, x1, y0, y1, z, drop, m, thick=0.03, wr=0.012, seed=0, sides=('l', 'r', 'f')):
    """A sheet or a throw laid over a box: soft at the edges, falling at the sides."""
    nx, ny = 120, 120
    ex, ey = x1 - x0, y1 - y0
    dl, dr, df = (drop if 'l' in sides else 0), (drop if 'r' in sides else 0), (drop if 'f' in sides else 0)
    v, f = [], []
    def fold(s, lo, hi, a, b):   # s along the cloth -> (position, fall)
        if s < a: return lo - 0.03 * (1 - math.exp((s - a) * 14)), (a - s)
        if s > b: return hi + 0.03 * (1 - math.exp((b - s) * 14)), (s - b)
        return lo + (s - a), 0.0
    for j in range(ny + 1):
        for i in range(nx + 1):
            sx, sy = (ex + dl + dr) * i / nx, (ey + df) * j / ny
            px, fx = fold(sx, x0, x1, dl, dl + ex)
            py, fy = fold(sy, y0, y1, df, df + ey)
            fall = max(fx, fy)
            wave = wr * mnoise.noise(Vector((sx * 3.1 + seed, sy * 2.6, 0))) + wr * 0.5 * mnoise.noise(Vector((sx * 8 + seed, sy * 7, 3)))
            zz = z - fall + wave * (1 if fall < 0.02 else 0.2)
            edge = min(1.0, fall / 0.2)
            if fx > 0: px += (1 if sx > dl + ex else -1) * edge * 0.018 * (1 + math.sin(sy * 17 + seed))
            if fy > 0: py -= edge * 0.018 * (1 + math.sin(sx * 15 + seed))
            v.append((px, py, zz))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    o = mesh('sheet', v, f, m, True)
    s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; s.offset = 1
    return o


def wall_x(x, y0, y1, h, m, hole=None, depth=0.26, inward=1):
    """A wall in the plane x = const, with one opening (ya, yb, za, zb) and its reveals."""
    if not hole: return mesh('w', [(x, y0, 0), (x, y1, 0), (x, y1, h), (x, y0, h)], [(0, 1, 2, 3)], m)
    a, b, za, zb = hole; o = x - depth * inward
    for q in ([(x, y0, 0), (x, a, 0), (x, a, h), (x, y0, h)], [(x, b, 0), (x, y1, 0), (x, y1, h), (x, b, h)], [(x, a, 0), (x, b, 0), (x, b, za), (x, a, za)], [(x, a, zb), (x, b, zb), (x, b, h), (x, a, h)],
              [(x, a, za), (o, a, za), (o, a, zb), (x, a, zb)], [(x, b, za), (o, b, za), (o, b, zb), (x, b, zb)], [(x, a, zb), (o, a, zb), (o, b, zb), (x, b, zb)], [(x, a, za), (o, a, za), (o, b, za), (x, b, za)]):
        mesh('w', q, [(0, 1, 2, 3)], m)


def wall_y(y, x0, x1, h, m, hole=None, depth=0.26):
    if not hole: return mesh('w', [(x0, y, 0), (x1, y, 0), (x1, y, h), (x0, y, h)], [(0, 1, 2, 3)], m)
    a, b, za, zb = hole; o = y + depth
    for q in ([(x0, y, 0), (a, y, 0), (a, y, h), (x0, y, h)], [(b, y, 0), (x1, y, 0), (x1, y, h), (b, y, h)], [(a, y, 0), (b, y, 0), (b, y, za), (a, y, za)], [(a, y, zb), (b, y, zb), (b, y, h), (a, y, h)],
              [(a, y, za), (a, o, za), (a, o, zb), (a, y, zb)], [(b, y, za), (b, o, za), (b, o, zb), (b, y, zb)], [(a, y, zb), (a, o, zb), (b, o, zb), (b, y, zb)], [(a, y, za), (a, o, za), (b, o, za), (b, y, za)]):
        mesh('w', q, [(0, 1, 2, 3)], m)


def casement(axis, at, a, b, za, zb, bars, rails, m):
    """A timber window: frame, uprights and cross rails."""
    def bar(c, s, z, h):
        box((at, c, z) if axis == 'x' else (c, at, z), (0.06, s, h) if axis == 'x' else (s, 0.06, h), m, 0.004)
    for z in (za + 0.03, zb - 0.03): bar((a + b) / 2, b - a, z, 0.06)
    for y in (a + 0.03, b - 0.03): bar(y, 0.06, (za + zb) / 2, zb - za)
    for i in range(1, bars): bar(a + (b - a) * i / bars, 0.042, (za + zb) / 2, zb - za)
    for z in rails: bar((a + b) / 2, b - a, z, 0.042)


def shell(x0, x1, y0, y1, h, wall, floor, ceil=(0.80, 0.80, 0.78), rear=(0.55, 0.54, 0.50)):
    mesh('floor', [(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], [(0, 1, 2, 3)], floor)
    mesh('ceil', [(x0, y0, h), (x1, y0, h), (x1, y1, h), (x0, y1, h)], [(0, 1, 2, 3)], mat('ceil', ceil, 0.9))
    mesh('rear', [(x0, y0, 0), (x1, y0, 0), (x1, y0, h), (x0, y0, h)], [(0, 1, 2, 3)], mat('rear', rear, 0.9))


def outside(t, axis, at, yaw, lift, gain=1.0):
    m = garden.material(t, yaw, lift, gain)
    if axis == 'x': q = [(at, 9, -3), (at, -14, -3), (at, -14, 8), (at, 9, 8)]
    else: q = [(-14, at, -3), (14, at, -3), (14, at, 8), (-14, at, 8)]
    o = mesh('outside', q, [(0, 1, 2, 3)], m)
    o.visible_shadow = False; o.visible_diffuse = False


def camera(loc, target, lens, shift=0.0, level=True, fstop=None, focus=None):
    d = bpy.data.cameras.new('cam'); d.lens = lens; d.sensor_width = 36; d.shift_y = shift
    o = bpy.data.objects.new('cam', d); scene.collection.objects.link(o); o.location = loc
    v = Vector(target) - Vector(loc)
    if level: v.z = 0
    o.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler()
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    scene.camera = o


def world(color, strength):
    w = bpy.data.worlds.new('w'); scene.world = w
    b = nt_of(w).nodes['Background']; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = strength


white = mat('trim', (0.80, 0.78, 0.73), 0.5)
teak = mat('teak', (0.205, 0.098, 0.044), 0.42, vary=0.35, vscale=5, stretch=(14, 14, 1.2))
teakh = mat('teakh', (0.205, 0.098, 0.044), 0.40, vary=0.35, vscale=5, stretch=(1.2, 14, 14), coat=0.1)
walnut = mat('walnut', (0.085, 0.040, 0.020), 0.38, vary=0.35, vscale=5, stretch=(1.2, 14, 14), coat=0.12)
brass = mat('brass', (0.62, 0.43, 0.17), 0.26, metal=1.0)

if ROOM == 'dining':        # Aminabad, noon: white lime, Kota stone, indigo seats, a window on the garden straight ahead
    t = 'noon'; X, YB, YF, H = 2.35, 0.0, -6.6, 3.95
    wall = mat('chuna', lin(HEX['chuna']), 0.88, bump=0.12, scale=9)
    shell(-X, X, YF, YB, H, wall, floor_mat('marble_01', 2.4, (1.04, 1.02, 0.98), 0.24))
    W0 = (-0.28, 1.92, 0.62, 2.62)
    wall_y(YB, -X, X, H, wall, W0); wall_x(-X, YF, YB, H, wall); wall_x(X, YF, YB, H, wall)
    casement('y', YB + 0.20, *W0, 3, (2.0,), teak)
    box(((W0[0] + W0[1]) / 2, 0.11, W0[2] - 0.012), (W0[1] - W0[0] + 0.05, 0.34, 0.03), white, 0.005)
    outside(t, 'y', 2.2, float(arg('yaw', '0.0')), float(arg('lift', '0.02')), 0.72)
    for a, b in ((-X, W0[0]), (W0[1], X)): box(((a + b) / 2, -0.008, 0.06), (b - a, 0.016, 0.12), white, 0.003)
    box((-X + 0.008, YF / 2, 0.06), (0.016, -YF, 0.12), white, 0.003); box((X - 0.008, YF / 2, 0.06), (0.016, -YF, 0.12), white, 0.003)
    # a niche of shelves in the left wall end
    nx0, nx1 = -2.02, -0.86
    for z in (0.95, 1.38, 1.81):
        box(((nx0 + nx1) / 2, -0.13, z), (nx1 - nx0, 0.25, 0.034), teakh, 0.004)
        for x in (nx0 + 0.12, nx1 - 0.12): box((x, -0.02, z - 0.06), (0.022, 0.04, 0.10), brass, 0.003)
    neel = mat('neelglaze', lin('#2B3A66'), 0.16, coat=0.5, vary=0.25, vscale=30)
    chalk = mat('chalk', (0.78, 0.74, 0.66), 0.35, coat=0.25)
    terra = mat('terra', (0.42, 0.155, 0.075), 0.8, vary=0.2, bump=0.2)
    def bowl(x, z, r, m, n=3):
        for i in range(n): lathe([(0.001, 0), (r * 0.42, 0), (r * 0.46, 0.008), (r * 0.8, r * 0.30), (r, r * 0.62), (r * 0.965, r * 0.62), (r * 0.76, r * 0.34), (0.001, 0.02)], m, (x, -0.14, z + 0.017 + i * r * 0.20))
    bowl(-1.84, 0.95, 0.085, neel, 4); bowl(-1.60, 0.95, 0.085, chalk, 4); bowl(-1.05, 1.38, 0.10, neel, 2); bowl(-1.86, 1.81, 0.075, terra, 3)
    for i, x in enumerate((-1.36, -1.25, -1.14, -1.03)): lathe([(0.001, 0), (0.026, 0), (0.030, 0.02), (0.036, 0.10), (0.034, 0.10), (0.027, 0.02), (0.001, 0.012)], brass, (x, -0.13, 0.967))
    model('antique_ceramic_vase_01', (-1.80, -0.14, 1.397), 0.4, 0.62)
    model('tea_set_01', (-1.42, -0.14, 1.397), 0.3, 0.72)
    model('brass_vase_02', (-1.08, -0.14, 1.827), 0.6, 0.70)
    for i, r in enumerate((0.15, 0.12)):
        p = lathe([(0.001, 0), (r * 0.6, 0.0), (r, 0.02), (r * 0.98, 0.026), (0.001, 0.008)], (neel, chalk)[i], (-1.52 + i * 0.19, -0.05 - i * 0.03, 1.827 + r)); p.rotation_euler = (math.radians(78), 0, 0)
    # table: a thick teak top on two trestles, on a slant to nobody; five woven chairs and a bench
    TX, TY = 0.28, -2.05; TL, TW, TH = 2.15, 0.94, 0.755
    box((TX, TY, TH - 0.022), (TL, TW, 0.044), teakh, 0.010, seg=4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            g = box((TX + sx * (TL / 2 - 0.20), TY + sy * (TW / 2 - 0.11), (TH - 0.044) / 2), (0.072, 0.072, TH - 0.044), teak, 0.010)
        box((TX + sx * (TL / 2 - 0.20), TY, TH - 0.09), (0.06, TW - 0.24, 0.09), teak, 0.006)
    box((TX, TY, TH - 0.09), (TL - 0.46, 0.04, 0.08), teakh, 0.006)
    seat_m = weave('neelseat', lin(HEX['neel']), 700)
    def chair(x, y, r):
        before = set(scene.objects)
        for sx in (-1, 1):
            pipe([(sx * 0.205, -0.20, 0), (sx * 0.205, -0.195, 0.44)], 0.0165, teak)
            pipe([(sx * 0.20, 0.235, 0), (sx * 0.20, 0.205, 0.44), (sx * 0.205, 0.235, 0.66), (sx * 0.20, 0.285, 0.845)], 0.0165, teak)
            pipe([(sx * 0.205, -0.19, 0.20), (sx * 0.20, 0.215, 0.20)], 0.011, teak)
            pipe([(sx * 0.205, -0.19, 0.415), (sx * 0.20, 0.205, 0.415)], 0.015, teak)
        for (y0, z0) in ((-0.195, 0.415), (0.205, 0.415), (-0.195, 0.26)): pipe([(-0.205, y0, z0), (0.205, y0, z0)], 0.013, teak)
        n = 16
        for (z0, z1, yy) in ((0.70, 0.835, None),):   # a curved back rail
            v, f = [], []
            for i in range(n + 1):
                a = (i / n * 2 - 1); by = 0.035 * (1 - a * a)
                for (dz, dy) in ((z0, 0.25), (z1, 0.283), (z1, 0.303), (z0, 0.27)): v.append((a * 0.215, dy + by, dz))
            for i in range(n):
                for k in range(4): f.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))
            o = mesh('rail', v, f, teak); bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.006; bv.segments = 2
        cushion((0, 0.0, 0.445), (0.44, 0.43, 0.075), seat_m, (math.pi / 2, 0, 0), 0.32)
        e = bpy.data.objects.new('chair', None); scene.collection.objects.link(e)
        for o in set(scene.objects) - before - {e}: o.parent = e
        e.location = (x, y, 0); e.rotation_euler = (0, 0, r)
    chair(TX - 0.62, TY + 0.60, 0.06); chair(TX + 0.05, TY + 0.62, -0.05); chair(TX + 0.70, TY + 0.60, 0.04)
    chair(TX - 1.32, TY + 0.02, math.pi / 2 + 0.12)
    chair(TX + 1.34, TY - 0.05, -math.pi / 2 - 0.1)
    # a low bench on the near side keeps the view of the table open
    box((TX + 0.18, TY - 0.80, 0.435), (1.42, 0.31, 0.04), teakh, 0.008)
    for sx in (-1, 1): box((TX + 0.18 + sx * 0.58, TY - 0.80, 0.208), (0.05, 0.26, 0.415), teak, 0.006)
    cloth_top(TX + 0.40, TX + 0.76, TY - 0.955, TY - 0.645, 0.457, 0.20, weave('throw', lin('#C08A3C'), 600), thick=0.008, wr=0.006, sides=('f',))
    # on the table
    cloth_top(TX - 0.22, TX + 0.22, TY - TW / 2, TY + TW / 2, TH + 0.002, 0.20, weave('runner', (0.68, 0.62, 0.50), 600), thick=0.005, wr=0.004, sides=('f',))
    model('wooden_bowl_01', (TX + 0.02, TY - 0.02, TH + 0.008), 0.5, 0.95)
    rnd = random.Random(3)
    for i in range(7): model('lemon', (TX + 0.02 + 0.085 * math.cos(i * 1.05) * (i > 0), TY - 0.02 + 0.07 * math.sin(i * 1.05) * (i > 0), TH + 0.075 + (0.04 if i == 0 else 0)), rnd.uniform(0, 6), 0.95)
    def place(x, y, r):
        lathe([(0.001, 0), (0.085, 0), (0.128, 0.012), (0.132, 0.020), (0.124, 0.018), (0.082, 0.008), (0.001, 0.006)], neel, (x, y, TH))
        lathe([(0.001, 0), (0.030, 0), (0.052, 0.022), (0.066, 0.046), (0.062, 0.046), (0.048, 0.024), (0.001, 0.008)], chalk, (x, y, TH + 0.009))
        lathe([(0.001, 0), (0.028, 0), (0.031, 0.02), (0.037, 0.105), (0.035, 0.105), (0.028, 0.02), (0.001, 0.012)], brass, (x + 0.17 * math.cos(r), y + 0.17 * math.sin(r), TH))
    for x in (-0.66, 0.66):
        place(TX + x, TY + 0.27, 0.6); place(TX + x, TY - 0.27, -0.5)
    model('ceramic_vase_02', (TX - 0.40, TY + 0.10, TH), 0.0, 0.62)
    # neem branches in the vase
    leafm = mat('neem', (0.075, 0.170, 0.035), 0.5, vary=0.4, vscale=20)
    lv, lf = [], []
    for b in range(9):
        a0, reach, up = rnd.uniform(0, 6.28), rnd.uniform(0.16, 0.34), rnd.uniform(0.34, 0.62)
        pts = [(TX - 0.40 + reach * (q ** 1.5) * math.cos(a0), TY + 0.10 + reach * (q ** 1.5) * math.sin(a0), TH + 0.16 + up * q - 0.10 * q ** 3) for q in np.linspace(0, 1, 14)]
        pipe(pts, 0.0022, teak)
        for q in range(4, 14):
            for sd in (-1, 1):
                p = Vector(pts[q]); d = (Vector(pts[q]) - Vector(pts[q - 1])).normalized(); s = d.cross(Vector((0, 0, 1))).normalized() * sd
                dr = (s * 0.85 + d * 0.55 + Vector((0, 0, rnd.uniform(-0.45, 0.1)))).normalized(); wd = dr.cross(Vector((rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), 1))).normalized(); l = rnd.uniform(0.045, 0.075)
                i0 = len(lv)
                lv += [tuple(p), tuple(p + dr * l * 0.35 + wd * l * 0.17), tuple(p + dr * l * 0.7 + wd * l * 0.13), tuple(p + dr * l), tuple(p + dr * l * 0.7 - wd * l * 0.13), tuple(p + dr * l * 0.35 - wd * l * 0.17)]
                lf.append((i0, i0 + 1, i0 + 2, i0 + 3, i0 + 4, i0 + 5))
    mesh('neemleaves', lv, lf, leafm)
    # three cane shades over the table
    cane = sheer('cane', (0.66, 0.46, 0.24), 0.35)
    for i, (dx, dz) in enumerate(((-0.62, 0.0), (0.02, 0.13), (0.66, -0.04))):
        z = 1.86 + dz
        pipe([(TX + dx, TY, z + 0.18), (TX + dx, TY, H)], 0.004, teak)
        R = 0.205
        for q in range(26):
            a = q * 2 * math.pi / 26
            for tw in (0.55, -0.55):
                pipe([(TX + dx + R * math.sin(math.pi * (0.18 + 0.40 * s)) * math.cos(a + tw * s), TY + R * math.sin(math.pi * (0.18 + 0.40 * s)) * math.sin(a + tw * s), z + 0.20 - 0.25 * s) for s in np.linspace(0, 1, 9)], 0.0042, cane)
        for s in (0.0, 0.5, 1.0):
            r = R * math.sin(math.pi * (0.18 + 0.40 * s)); pipe([(TX + dx + r * math.cos(a), TY + r * math.sin(a), z + 0.20 - 0.25 * s) for a in np.linspace(0, 2 * math.pi, 41)[:40]], 0.007, cane, True)
        ball((TX + dx, TY, z + 0.06), 0.045, glowing('bulb', (1.0, 0.82, 0.58), 2.4))
    linen = sheer('linen', (0.80, 0.76, 0.67), 0.42)
    drape(X - 0.05, -0.12, 1.86, -0.12, 0.02, 2.82, linen, 6, 0.035, 1)
    pipe([(-0.5, -0.12, 2.84), (X, -0.12, 2.84)], 0.012, brass)
    model('potted_plant_01', (-2.02, -1.05, 0.0), 0.8, 1.55)
    # light: a high sun through the window over the table, the sky behind it, and the room's own bounce
    sun(-112, 47, 4.6, (1.0, 0.95, 0.86))
    lamp('AREA', ((W0[0] + W0[1]) / 2, 0.02, 1.62), 150, (0.84, 0.92, 1.0), ((W0[0] + W0[1]) / 2, -5, 1.2), shape='RECTANGLE', size=W0[1] - W0[0], size_y=2.0)
    lamp('AREA', (-0.4, -6.3, 2.3), 60, (1.0, 0.96, 0.88), (0, 0, 1.0), shape='RECTANGLE', size=3.4, size_y=1.4)
    world((0.75, 0.87, 1.0), 0.45)
    if CAM == 'main': camera((-0.62, -5.75, 1.34), (0.08, 0, 1.34), 26, -0.028)
    else: camera((-1.05, -3.75, 1.36), (TX - 0.1, TY + 0.2, 0.86), 42, level=False, fstop=3.2)

elif ROOM == 'bedroom':     # Qaiserbagh, eight in the evening: bottle green, walnut boards, oat linen, two lamps
    t = 'evening'; X, YB, YF, H = 2.30, 0.0, -6.0, 2.95
    wall = mat('bottle', (0.062, 0.110, 0.078), 0.80, bump=0.10, scale=9, vary=0.05, vscale=2)
    shell(-X, X, YF, YB, H, wall, floor_mat('wood_floor', 2.2, (0.56, 0.47, 0.42), 0.30, math.pi / 2), ceil=(0.52, 0.52, 0.46), rear=(0.10, 0.14, 0.11))
    hole = (-2.75, -1.10, 0.12, 2.42)      # a tall window on the right, down almost to the floor
    wall_x(X, YF, YB, H, wall, hole, inward=-1); wall_x(-X, YF, YB, H, wall); wall_y(YB, -X, X, H, wall)
    casement('x', X + 0.20, *hole, 2, (0.62, 1.86), walnut)
    outside(t, 'x', X + 2.0, float(arg('yaw', '0.24')), float(arg('lift', '0.02')), 1.25)
    skirt = mat('skirt', lin('#2A4234'), 0.5)
    box((0, -0.010, 0.08), (2 * X, 0.02, 0.16), skirt, 0.004); box((-X + 0.01, YF / 2, 0.08), (0.02, -YF, 0.16), skirt, 0.004)
    # headboard: seven upholstered channels, wall to wall behind the bed
    linenM = weave('oat', lin(HEX['oat']), 800); chalkM = weave('chalk', (0.80, 0.77, 0.70), 900); rustM = weave('rustM', lin(HEX['rust']), 700); darkM = weave('moss', lin('#5B6647'), 700)
    BX, BW = -0.12, 1.86
    for i in range(9):
        w = 0.262; cushion((BX + (i - 4) * w, -0.075, 0.80), (w + 0.012, 0.92, 0.16), rustM, (0, 0, 0), 0.30)
    box((BX, -0.02, 0.78), (9 * 0.262 + 0.05, 0.05, 1.0), walnut, 0.006)
    # bed: walnut platform, mattress, sheets, quilt turned back, a kantha at the foot
    box((BX, -1.22, 0.16), (BW + 0.10, 2.16, 0.14), walnut, 0.012); box((BX, -1.22, 0.05), (BW - 0.3, 1.8, 0.10), mat('plinth', (0.02, 0.02, 0.018), 0.7), 0)
    box((BX, -1.20, 0.35), (BW, 2.04, 0.25), chalkM, 0.06, seg=6)
    cloth_top(BX - BW / 2, BX + BW / 2, -2.22, -0.92, 0.50, 0.27, linenM, thick=0.045, wr=0.030, seed=4)
    cloth_top(BX - BW / 2 - 0.02, BX + BW / 2 + 0.02, -1.08, -0.76, 0.545, 0.25, chalkM, thick=0.03, wr=0.022, seed=9, sides=('l', 'r'))
    kan = weave('kantha', lin('#7E3B24'), 500)
    cloth_top(BX - BW / 2 - 0.045, BX + BW / 2 + 0.045, -2.16, -1.66, 0.556, 0.34, kan, thick=0.012, wr=0.020, seed=2, sides=('l', 'r'))
    # rows of running stitch on the kantha
    st = mat('stitch', (0.82, 0.74, 0.60), 0.9)
    for r in range(9):
        y = -2.12 + r * 0.052
        for i in range(44):
            x = BX - BW / 2 + 0.03 + i * 0.0415
            if (i + r) % 1 == 0: box((x, y, 0.5745 + 0.020 * mnoise.noise(Vector(((x - BX + BW / 2 + 0.34) * 3.1 + 2, (y + 2.16) * 2.6, 0)))), (0.022, 0.0035, 0.004), st, 0)
    for sx in (-1, 1):
        cushion((BX + sx * 0.46, -0.33, 0.735), (0.76, 0.50, 0.21), chalkM, (math.radians(-24), 0, sx * -0.03), 0.42)
        cushion((BX + sx * 0.44, -0.52, 0.715), (0.70, 0.46, 0.19), linenM, (math.radians(-30), 0, sx * 0.05), 0.42)
    cushion((BX + 0.02, -0.72, 0.675), (0.62, 0.32, 0.16), darkM, (math.radians(-34), 0, 0.04), 0.42)
    # bedside tables and lamps
    for sx in (-1, 1):
        x = BX + sx * 1.44 if sx < 0 else BX + 1.42
        model('ClassicNightstand_01', (x, -0.30, 0.0), 0.0, 0.60 / 0.60 * float(arg('ns', '0.82')))
    NZ = float(arg('nz', '0.60'))
    shade = sheer('shade', (0.86, 0.74, 0.54), 0.55)
    for sx, x in ((-1, BX - 1.44), (1, BX + 1.42)):
        lathe([(0.001, 0), (0.075, 0), (0.078, 0.012), (0.03, 0.03), (0.024, 0.06), (0.062, 0.12), (0.070, 0.17), (0.040, 0.23), (0.014, 0.255), (0.012, 0.36), (0.001, 0.36)], brass, (x, -0.30, NZ))
        o = cyl((x, -0.30, NZ + 0.45), 0.175, 0.23, shade, r2=0.125); 
        bm_faces = [p for p in o.data.polygons if len(p.vertices) > 4]
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES'); bm.to_mesh(o.data); bm.free()
        o.visible_shadow = False
        ball((x, -0.30, NZ + 0.43), 0.032, glowing('bulb', (1.0, 0.66, 0.34), 22))
        lamp('POINT', (x, -0.30, NZ + 0.45), 62, (1.0, 0.60, 0.29), shadow_soft_size=0.05)
    box((BX - 1.30, -0.44, NZ + 0.014), (0.15, 0.21, 0.026), mat('bk1', lin('#33426B'), 0.7), 0.003, 0.3)
    box((BX - 1.305, -0.44, NZ + 0.036), (0.14, 0.20, 0.018), mat('bk2', (0.70, 0.62, 0.48), 0.7), 0.003, 0.12)
    lathe([(0.001, 0), (0.028, 0), (0.031, 0.02), (0.037, 0.095), (0.035, 0.095), (0.028, 0.02), (0.001, 0.012)], brass, (BX + 1.30, -0.46, NZ))
    # two block-printed panels over the bed would crowd the name; the wall stays bare. A rug under the bed instead.
    rug = weave('rug', (0.40, 0.33, 0.23), 260); bord = weave('rugb', lin('#5E3A2A'), 260)
    box((BX, -2.35, 0.007), (2.9, 1.9, 0.014), bord, 0.004); box((BX, -2.35, 0.010), (2.62, 1.62, 0.014), rug, 0.004)
    # the chair by the window, with a shawl over it
    ch = model('ArmChair_01', (1.62, -2.15, 0.0), float(arg('cr', '-0.75')), 0.86)
    dye(ch, lin(HEX['moss']), 2.4)
    curt = sheer('velvet', lin('#8C4A2C'), 0.12)
    drape(X - 0.13, -0.42, X - 0.13, -1.16, 0.01, 2.72, curt, 8, 0.045, 2); drape(X - 0.13, -3.30, X - 0.13, -2.70, 0.01, 2.72, curt, 7, 0.045, 5)
    pipe([(X - 0.13, -0.36, 2.74), (X - 0.13, -3.45, 2.74)], 0.014, brass)
    # light
    lamp('AREA', (X - 0.02, -1.92, 1.3), 30, (0.40, 0.55, 1.0), (0, -1.9, 0.9), shape='RECTANGLE', size=1.6, size_y=2.2)
    lamp('AREA', (0, -3.4, H - 0.05), 62, (1.0, 0.80, 0.60), (0, -2.4, 0), shape='SQUARE', size=1.8)
    lamp('SPOT', (BX, -2.2, H - 0.06), 150, (1.0, 0.80, 0.60), (BX, -0.9, 0.5), spot_size=math.radians(64), spot_blend=0.9, shadow_soft_size=0.12)
    world((0.05, 0.09, 0.25), 0.3); scene.view_settings.exposure = 0.72
    if CAM == 'main': camera((-0.62, -5.35, 1.28), (0.10, 0, 1.28), 26, -0.075)
    else: camera((0.55, -2.75, 1.22), (BX - 1.05, -0.35, 0.80), 40, level=False, fstop=2.8)

else:                       # Gomti Nagar, eight in the morning: a drawing room seen the other way, a window seat across the corner
    t = 'morning'; X, YB, YF, H = 2.55, 0.0, -6.2, 2.95
    wall = mat('clay', lin(HEX['clay']), 0.86, bump=0.12, scale=9)
    shell(-X, X, YF, YB, H, wall, floor_mat('herringbone_parquet', 1.5, (1.0, 0.97, 0.92), 0.34))
    hole = (-3.75, -1.35, 0.52, 2.50)
    wall_x(X, YF, YB, H, wall, hole, inward=-1); wall_x(-X, YF, YB, H, wall); wall_y(YB, -X, X, H, wall)
    casement('x', X + 0.20, *hole, 4, (1.96,), teak)
    outside(t, 'x', X + 2.0, float(arg('yaw', '0.04')), float(arg('lift', '0.02')))
    for q in (((0, -0.008, 0.06), (2 * X, 0.016, 0.12)), ((-X + 0.008, YF / 2, 0.06), (0.016, -YF, 0.12)), ((X - 0.008, YF / 2, 0.06), (0.016, -YF, 0.12))): box(*q, white, 0.003)
    # window seat with drawers under it
    box((X - 0.28, -2.55, 0.235), (0.56, 2.7, 0.43), teak, 0.006)
    for i in range(3):
        y = -2.55 + (i - 1) * 0.89; box((X - 0.565, y, 0.23), (0.02, 0.85, 0.34), teak, 0.005); cyl((X - 0.585, y, 0.25), 0.014, 0.03, brass, 'x')
    mossM = weave('moss', lin(HEX['moss']), 700); oatM = weave('oat', lin(HEX['oat']), 800); rustM = weave('rust', lin(HEX['rust']), 700); ochre = weave('ochre', lin('#C08A3C'), 700)
    cushion((X - 0.29, -2.55, 0.52), (0.60, 2.68, 0.15), mossM, (math.pi / 2, 0, 0), 0.20)
    cushion((X - 0.13, -1.55, 0.79), (0.50, 0.46, 0.17), oatM, (math.radians(-14), 0, math.radians(-72)), 0.42)
    cushion((X - 0.22, -1.88, 0.76), (0.42, 0.40, 0.15), rustM, (math.radians(-22), 0, math.radians(-80)), 0.42)
    cushion((X - 0.15, -3.45, 0.79), (0.48, 0.46, 0.17), ochre, (math.radians(-14), 0, math.radians(-104)), 0.42)
    # tall bookcase built into the back wall, left
    bx0, bx1 = -2.40, -1.02
    box(((bx0 + bx1) / 2, -0.02, 1.32), (bx1 - bx0, 0.02, 2.64), mat('back', lin('#B98C6E'), 0.8), 0)
    for x in (bx0, (bx0 + bx1) / 2, bx1): box((x, -0.17, 1.32), (0.036, 0.32, 2.64), teak, 0.004)
    zs = [0.04, 0.50, 0.92, 1.32, 1.72, 2.12, 2.62]
    for z in zs: box(((bx0 + bx1) / 2, -0.17, z), (bx1 - bx0, 0.32, 0.034), teakh, 0.004)
    rnd = random.Random(11)
    pal = ['#33426B', '#9C4B2B', '#CFC5B0', '#34503F', '#C08A3C', '#7A2E22', '#EDE8DC', '#66714A', '#2B2A28', '#B7A98C']
    bmats = [mat('bk' + h, lin(h), 0.65) for h in pal]; paper = mat('paper', (0.78, 0.72, 0.60), 0.9)
    def books(x0, x1, z, fill):
        x = x0 + 0.02
        while x < x0 + (x1 - x0) * fill:
            w, h, d = rnd.uniform(0.016, 0.044), rnd.uniform(0.19, 0.29), rnd.uniform(0.13, 0.19)
            lean = rnd.uniform(-0.02, 0.02)
            o = box((x + w / 2, -0.30 + d / 2, z + 0.017 + h / 2), (w, d, h), rnd.choice(bmats), 0.003); o.rotation_euler = (0, lean, 0)
            if rnd.random() < 0.5: box((x + w / 2, -0.302, z + 0.017 + h * 0.72), (w * 0.9, 0.002, 0.008), brass, 0)
            x += w + 0.002
    mid = (bx0 + bx1) / 2
    for i, z in enumerate(zs[1:6]):
        books(bx0 + 0.02, mid - 0.02, z, (0.9, 0.55, 0.95, 0.62, 0.4)[i]); books(mid + 0.02, bx1 - 0.02, z, (0.5, 0.92, 0.45, 0.88, 0.6)[i])
    model('brass_pot_01', (mid - 0.16, -0.17, zs[2] + 0.017), 0.4, 0.62); model('ceramic_vase_03', (bx1 - 0.17, -0.17, zs[3] + 0.017), 0.3, 0.80)
    model('antique_ceramic_vase_01', (bx1 - 0.20, -0.17, zs[1] + 0.017), 0.4, 0.60); model('brass_vase_04', (mid - 0.18, -0.17, zs[5] + 0.017), 0.4, 0.8)
    # two armchairs in moss, turned to each other and the window; a round table with tea between them
    for (x, y, r) in ((-0.98, -1.70, float(arg('a1', '0.65'))), (0.42, -0.86, float(arg('a2', '0.0')))):
        ch = model('GreenChair_01', (x, y, 0), r, 1.06); dye(ch, lin(HEX['moss']), 5.0)
    model('coffee_table_round_01', (0.34, -2.02, 0), 0.4, 0.62)
    CT = float(arg('ct', '0.304'))
    model('tea_set_01', (0.34, -2.02, CT), 0.9, 0.95)
    model('potted_plant_02', (1.72, -0.55, 0.0), 0.6, 1.72)
    # a dhurrie: bands of clay, oat and indigo
    x0, x1, y0, y1 = -1.75, 1.72, -3.15, -0.62
    bands = [(0.0, 'neel'), (0.05, 'oat'), (0.10, 'rust'), (0.14, 'oat'), (0.44, 'moss'), (0.47, 'oat'), (0.53, 'moss'), (0.56, 'oat'), (0.86, 'rust'), (0.90, 'oat'), (0.95, 'neel'), (1.0, None)]
    dm = {k: weave('d' + k, lin(HEX[k]), 300) for k in ('neel', 'oat', 'rust', 'moss')}
    for (a, k), (b, _) in zip(bands, bands[1:]): box(((x0 + x1) / 2, y0 + (y1 - y0) * (a + b) / 2, 0.006), (x1 - x0, (y1 - y0) * (b - a), 0.012), dm[k], 0)
    # standing lamp behind the left chair
    pipe([(-1.86, -0.75, 0.02), (-1.86, -0.75, 1.42), (-1.80, -0.80, 1.56), (-1.66, -0.92, 1.60)], 0.010, brass); cyl((-1.86, -0.75, 0.012), 0.13, 0.024, brass)
    lathe([(0.03, 0.10), (0.05, 0.09), (0.13, 0.0), (0.127, 0.0), (0.046, 0.085), (0.028, 0.095)], brass, (-1.66, -0.92, 1.50))
    linen = sheer('linen', (0.80, 0.74, 0.62), 0.42)
    drape(X - 0.10, -0.62, X - 0.10, -1.36, 0.02, 2.74, linen, 8, 0.04, 2); drape(X - 0.10, -4.45, X - 0.10, -3.78, 0.02, 2.74, linen, 7, 0.04, 5)
    pipe([(X - 0.10, -0.5, 2.76), (X - 0.10, -4.6, 2.76)], 0.012, brass)
    sun(152, 19, 4.4, (1.0, 0.76, 0.50))
    lamp('AREA', (X - 0.02, -2.55, 1.5), 105, (0.90, 0.94, 1.0), (-2, -2.55, 1.1), shape='RECTANGLE', size=2.4, size_y=1.95)
    lamp('AREA', (-0.8, -6.0, 2.2), 26, (1.0, 0.92, 0.82), (0, 0, 1), shape='RECTANGLE', size=3.2, size_y=1.4)
    world((0.95, 0.88, 0.76), 0.3)
    if CAM == 'main': camera((-1.30, -5.45, 1.26), (0.42, 0, 1.26), 25, -0.075)
    else: camera((-0.35, -4.05, 1.30), (X - 0.35, -2.05, 0.92), 34, level=False, fstop=4.0)

scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = os.path.join(OUT, 'room_%s%s.png' % (ROOM, '' if CAM == 'main' else '_' + CAM))
t0 = time.time(); bpy.ops.render.render(write_still=True)
print('[rooms] %s %s %.1fs' % (ROOM, CAM, time.time() - t0), flush=True)
