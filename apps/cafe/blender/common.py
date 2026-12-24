# Shared helpers for the two scenes of this site. Metres, X right, Y away from the camera, Z up.
import bpy, sys, os, math
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    if '--' + name in argv:
        i = argv.index('--' + name)
        return argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else True
    return default


HERE = os.path.dirname(os.path.abspath(__file__))
PIECES = os.path.join(HERE, '../assets-src/img/piece')
CUT = os.path.join(HERE, '../assets-src/img/cut')
OUT = os.path.abspath(os.path.join(HERE, str(arg('out', '../assets-src/renders'))))
os.makedirs(OUT, exist_ok=True)


def setup(w, h):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == 'METAL')
    s.cycles.device = 'GPU'
    s.cycles.samples = int(arg('samples', 64))
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 7
    s.cycles.transparent_max_bounces = 16
    s.cycles.sample_clamp_indirect = 4.0
    s.render.film_transparent = True
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = int(round(float(arg('scale', 1.0)) * 100))
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True
    return s


def srgb(hexs):
    c = [int(hexs[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


def mat(name, color, rough=0.6, metal=0.0, emit=0.0, noise=0.0, scale=6.0, bump=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    c = srgb(color) if isinstance(color, str) else color
    b.inputs['Base Color'].default_value = c
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = c
        b.inputs['Emission Strength'].default_value = emit
    if noise or bump:
        co = nt.nodes.new('ShaderNodeTexCoord')
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 8
        nt.links.new(co.outputs['Object'], n.inputs['Vector'])
        if noise:
            r = nt.nodes.new('ShaderNodeValToRGB')
            r.color_ramp.elements[0].position = 0.3
            r.color_ramp.elements[1].position = 0.72
            r.color_ramp.elements[0].color = tuple(v * (1 - noise) for v in c[:3]) + (1,)
            r.color_ramp.elements[1].color = tuple(min(1, v * (1 + noise * 0.4)) for v in c[:3]) + (1,)
            nt.links.new(n.outputs['Fac'], r.inputs['Fac'])
            nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump:
            u = nt.nodes.new('ShaderNodeBump')
            u.inputs['Strength'].default_value = bump
            u.inputs['Distance'].default_value = 0.01
            nt.links.new(n.outputs['Fac'], u.inputs['Height'])
            nt.links.new(u.outputs['Normal'], b.inputs['Normal'])
    return m


def obj(name, verts, faces, material, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if material:
        me.materials.append(material)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o


def box(x0, x1, y0, y1, z0, z1, material, bevel=0.006, name='box'):
    v = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    o = obj(name, v, f, material)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL')
        b.width = bevel
        b.segments = 2
    return o


def lathe(profile, x, y, z, material, n=40, name='lathe'):
    v, f = [], []
    k = len(profile)
    for i in range(n):
        a = 2 * math.pi * i / n
        for r, h in profile:
            v.append((x + r * math.cos(a), y + r * math.sin(a), z + h))
    for i in range(n):
        for j in range(k - 1):
            a, b = i * k + j, ((i + 1) % n) * k + j
            f.append((a, b, b + 1, a + 1))
    return obj(name, v, f, material, True)


_img = {}


def picture(path, x, y, z, w, tilt=0.0, emit=0.15, flip=False):
    """A photograph with its matte, standing at (x, y) with its foot at z."""
    if path not in _img:
        im = bpy.data.images.load(os.path.abspath(path))
        m = bpy.data.materials.new(os.path.basename(path))
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = im
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        b.inputs['Emission Strength'].default_value = emit
        b.inputs['Roughness'].default_value = 0.8
        _img[path] = (m, im.size[1] / im.size[0])
    m, ratio = _img[path]
    h = w * ratio
    dy = math.sin(tilt) * h
    o = obj('pic', [(x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y + dy, z + h * math.cos(tilt)), (x - w / 2, y + dy, z + h * math.cos(tilt))], [(0, 1, 2, 3)], m)
    uv = o.data.uv_layers.new()
    co = [(1, 0), (0, 0), (0, 1), (1, 1)] if flip else [(0, 0), (1, 0), (1, 1), (0, 1)]
    for i, c in enumerate(co):
        uv.data[i].uv = c
    return o


def area(x, y, z, look, size, power, color, name='area', size_y=None):
    from mathutils import Vector
    l = bpy.data.lights.new(name, 'AREA')
    l.energy = power
    l.color = srgb(color)[:3]
    l.size = size
    if size_y:
        l.shape = 'RECTANGLE'
        l.size_y = size_y
    o = bpy.data.objects.new(name, l)
    o.location = (x, y, z)
    o.rotation_euler = (Vector(look) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def point(x, y, z, power, color, r=0.05):
    l = bpy.data.lights.new('p', 'POINT')
    l.energy = power
    l.color = srgb(color)[:3]
    l.shadow_soft_size = r
    o = bpy.data.objects.new('p', l)
    o.location = (x, y, z)
    bpy.context.scene.collection.objects.link(o)
    return o


def text(body, font, size, x, y, z, material, depth=0.02, align='CENTER'):
    c = bpy.data.curves.new('t', 'FONT')
    c.body = body
    c.font = bpy.data.fonts.load(font)
    c.size = size
    c.extrude = depth
    c.bevel_depth = 0.004
    c.align_x = align
    c.align_y = 'CENTER'
    c.materials.append(material)
    o = bpy.data.objects.new('t', c)
    o.location = (x, y, z)
    o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(o)
    return o
