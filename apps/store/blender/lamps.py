# Peeli Batti — one parametric script for every lamp. Each lamp is rendered twice from the same
# camera (off / on), pixel-aligned. Run only through scripts/blender.mjs:
#   node scripts/blender.mjs apps/store/blender/lamps.py -- --lamps kansa,moti --size 900 --samples 48
import bpy, sys, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    f = '--' + name
    return argv[argv.index(f) + 1] if f in argv else default


SIZE = int(arg('size', 900))
SAMPLES = int(arg('samples', 48))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, arg('out', '../assets-src/img/lamps')))
ONLY = arg('lamps')
STATES = arg('states', 'off,on').split(',')
POWER = float(arg('power', 0.72))
AMBIENT = float(arg('ambient', 1.0))

scene = bpy.context.scene
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices:
    d.use = (d.type == 'METAL')
scene.cycles.device = 'GPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.03
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.render.resolution_x = SIZE
scene.render.resolution_y = SIZE
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Punchy'
except Exception as e:
    print('look:', e)
scene.view_settings.exposure = float(arg('exposure', 0.0))

# ---------------------------------------------------------------- world: dim plum dusk
world = bpy.data.worlds.new('dusk')
scene.world = world
try:
    world.use_nodes = True
except Exception:
    pass
nt = world.node_tree
bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
env = nt.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(os.path.join(HERE, '../assets-src/hdri/studio.hdr'))
mix = nt.nodes.new('ShaderNodeMixRGB')
mix.blend_type = 'MULTIPLY'
mix.inputs[0].default_value = 1.0
mix.inputs[2].default_value = (0.74, 0.45, 0.76, 1)
nt.links.new(env.outputs[0], mix.inputs[1])
nt.links.new(mix.outputs[0], bg.inputs[0])
bg.inputs[1].default_value = 0.13 * AMBIENT


# ---------------------------------------------------------------- materials
def new_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m, m.node_tree.nodes.get('Principled BSDF')


def pbr(name, color, metallic=0.0, rough=0.5, emit=None, strength=0.0, transmission=0.0, ior=1.45):
    m, b = new_mat(name)
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    b.inputs['IOR'].default_value = ior
    b.inputs['Transmission Weight'].default_value = transmission
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


def fabric(name, color):
    m, b = new_mat(name)
    n = m.node_tree
    out = [x for x in n.nodes if x.type == 'OUTPUT_MATERIAL'][0]
    d = n.nodes.new('ShaderNodeBsdfDiffuse')
    t = n.nodes.new('ShaderNodeBsdfTranslucent')
    mx = n.nodes.new('ShaderNodeMixShader')
    d.inputs['Color'].default_value = (*color, 1)
    t.inputs['Color'].default_value = (*color, 1)
    mx.inputs[0].default_value = 0.55
    n.links.new(d.outputs[0], mx.inputs[1])
    n.links.new(t.outputs[0], mx.inputs[2])
    n.links.new(mx.outputs[0], out.inputs['Surface'])
    return m


WARM = (1.0, 0.64, 0.17)


def materials(on):
    return {
        'brass': pbr('brass', (0.80, 0.56, 0.20), 1.0, 0.24),
        'bronze': pbr('bronze', (0.20, 0.13, 0.07), 1.0, 0.42),
        'ivory': fabric('ivory', (0.86, 0.80, 0.68)),
        'mustard': fabric('mustard', (0.78, 0.50, 0.10)),
        'rose': fabric('rose', (0.70, 0.36, 0.30)),
        'enamel': pbr('enamel', (0.88, 0.86, 0.80), 0.0, 0.35),
        'opal': pbr('opal', (0.90, 0.88, 0.84), 0.0, 0.22, WARM if on else None, 7.0 if on else 0.0),
        'bulb': pbr('bulb', (0.92, 0.90, 0.84), 0.0, 0.15, WARM if on else None, 26.0 if on else 0.0),
        'amber': pbr('amber', (0.80, 0.36, 0.08), 0.0, 0.04, None, 0.0, 1.0, 1.5),
        'cane': pbr('cane', (0.66, 0.44, 0.22), 0.0, 0.55),
        'cord': pbr('cord', (0.86, 0.58, 0.06), 0.0, 0.8),
        'dark': pbr('dark', (0.03, 0.025, 0.03), 0.0, 0.6),
        'wall': pbr('wall', (0.52, 0.47, 0.46), 0.0, 0.92),
        'top': pbr('top', (0.42, 0.36, 0.40), 0.0, 0.42),
    }


# ---------------------------------------------------------------- geometry helpers
class Ctx:
    def __init__(self, on):
        self.on = on
        self.m = materials(on)
        self.objs = []
        self.gain = 1.0

    def _link(self, ob):
        bpy.context.collection.objects.link(ob)
        self.objs.append(ob)
        return ob

    def lathe(self, prof, mat, segs=72, thick=0.0, loc=(0, 0, 0), inner=None, sharp=True, shadow=True):
        verts, faces = [], []
        n = len(prof)
        for (r, z) in prof:
            for s in range(segs):
                a = 2 * math.pi * s / segs
                verts.append((r * math.cos(a), r * math.sin(a), z))
        for i in range(n - 1):
            for s in range(segs):
                faces.append((i * segs + s, i * segs + (s + 1) % segs, (i + 1) * segs + (s + 1) % segs, (i + 1) * segs + s))
        me = bpy.data.meshes.new('lathe')
        me.from_pydata(verts, [], faces)
        me.update()
        for p in me.polygons:
            p.use_smooth = True
        ob = bpy.data.objects.new('lathe', me)
        ob.location = loc
        me.materials.append(self.m[mat])
        if inner:
            me.materials.append(self.m[inner])
        if sharp:
            es = ob.modifiers.new('es', 'EDGE_SPLIT')
            es.split_angle = math.radians(38)
        if thick:
            so = ob.modifiers.new('so', 'SOLIDIFY')
            so.thickness = thick
            so.offset = -1
            if inner:
                so.material_offset = 1
        ob.visible_shadow = shadow
        return self._link(ob)

    def cage(self, prof, segs=36, t=0.006, loc=(0, 0, 0), tri=False, mat='cane'):
        ob = self.lathe(prof, mat, segs=segs, loc=loc, sharp=False)
        if tri:
            tr = ob.modifiers.new('tr', 'TRIANGULATE')
            tr.quad_method = 'FIXED'
        wf = ob.modifiers.new('wf', 'WIREFRAME')
        wf.thickness = t
        wf.use_replace = True
        return ob

    def sphere(self, r, loc, mat, shadow=True, squash=1.0):
        prof = [(max(r * math.sin(math.pi * i / 24), 0.0004), -r * squash * math.cos(math.pi * i / 24)) for i in range(25)]
        return self.lathe(prof, mat, segs=64, loc=loc, sharp=False, shadow=shadow)

    def tube(self, pts, r, mat):
        cu = bpy.data.curves.new('tube', 'CURVE')
        cu.dimensions = '3D'
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (p[0], p[1], p[2], 1)
        cu.bevel_depth = r
        cu.bevel_resolution = 6
        cu.use_fill_caps = True
        cu.materials.append(self.m[mat])
        ob = bpy.data.objects.new('tube', cu)
        return self._link(ob)

    def bulb(self, loc, power, r=0.026, visible=True, soft=0.012):
        if visible:
            self.sphere(r, loc, 'bulb', shadow=False, squash=1.15)
        if self.on:
            li = bpy.data.lights.new('lamp', 'POINT')
            li.energy = power * POWER * self.gain
            li.color = WARM
            li.shadow_soft_size = soft
            ob = bpy.data.objects.new('lamp', li)
            ob.location = loc
            self._link(ob)

    def clear(self):
        for ob in self.objs:
            data = ob.data
            bpy.data.objects.remove(ob, do_unlink=True)
        self.objs = []


def smooth(pts, n=6):
    """Catmull-Rom through the profile points."""
    out = []
    P = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(
                0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)
                for j in range(2)))
    out.append(tuple(pts[-1]))
    return [(max(r, 0.0004), z) for r, z in out]


def arc(p0, p1, bulge, n=20):
    """Quarter-ish arc between two points, bulging by a control point."""
    out = []
    for i in range(n + 1):
        t = i / n
        out.append(tuple((1 - t) ** 2 * p0[j] + 2 * (1 - t) * t * bulge[j] + t * t * p1[j] for j in range(3)))
    return out


# ---------------------------------------------------------------- the lamps
# each returns (kind, wall_y, target_z, half_extent)

def kansa(c):
    c.lathe([(0.0004, 0), (0.088, 0), (0.088, 0.010), (0.07, 0.016)], 'brass')
    c.lathe(smooth([(0.07, 0.016), (0.03, 0.03), (0.017, 0.06), (0.036, 0.10), (0.043, 0.14), (0.022, 0.20), (0.013, 0.25), (0.021, 0.275), (0.011, 0.30), (0.011, 0.34)]), 'brass', sharp=False)
    c.lathe([(0.155, 0.27), (0.118, 0.49)], 'ivory', thick=0.002, sharp=False)
    c.lathe([(0.156, 0.268), (0.156, 0.276)], 'brass', thick=0.002)
    c.bulb((0, 0, 0.385), 22, visible=False)
    return 'table', 0.34, 0.27, 0.42


def surahi(c):
    c.lathe(smooth([(0.0004, 0), (0.05, 0.0), (0.062, 0.02), (0.10, 0.09), (0.085, 0.16), (0.036, 0.21), (0.026, 0.27), (0.03, 0.30)], 8), 'amber', sharp=False)
    c.lathe([(0.033, 0.295), (0.033, 0.315), (0.014, 0.32), (0.014, 0.36)], 'brass')
    c.lathe([(0.062, 0.0), (0.066, 0.006), (0.062, 0.012)], 'brass')
    c.lathe([(0.185, 0.31), (0.085, 0.52)], 'mustard', thick=0.002, sharp=False)
    c.bulb((0, 0, 0.41), 24, visible=False)
    return 'table', 0.36, 0.28, 0.44


def moti(c):
    c.lathe([(0.0004, 0), (0.07, 0), (0.07, 0.008), (0.052, 0.012), (0.052, 0.052), (0.04, 0.058)], 'brass')
    c.sphere(0.115, (0, 0, 0.165), 'opal', shadow=False)
    c.bulb((0, 0, 0.165), 20, visible=False, soft=0.1)
    return 'table', 0.34, 0.17, 0.40


def tokri(c):
    prof = smooth([(0.075, 0.012), (0.12, 0.07), (0.15, 0.16), (0.125, 0.26), (0.07, 0.33), (0.06, 0.36)], 3)
    c.cage(prof, segs=30, t=0.007, tri=True)
    c.lathe([(0.0004, 0), (0.082, 0), (0.082, 0.014), (0.02, 0.02), (0.014, 0.12)], 'brass')
    c.lathe([(0.064, 0.355), (0.064, 0.37)], 'brass', thick=0.004)
    c.bulb((0, 0, 0.165), 20, r=0.03)
    return 'table', 0.34, 0.21, 0.42


def chhatri(c):
    c.lathe([(0.0004, 0), (0.08, 0), (0.08, 0.010), (0.02, 0.022)], 'brass')
    c.lathe([(0.011, 0.02), (0.011, 0.30)], 'brass')
    dome = [(0.16 * math.sin(math.pi / 2 * i / 14), 0.40 - 0.13 * (1 - math.cos(math.pi / 2 * i / 14))) for i in range(15)]
    dome = [(max(r, 0.0004), z) for r, z in dome]
    c.lathe(dome, 'enamel', thick=0.003, inner='brass', sharp=False)
    c.lathe([(0.0004, 0.40), (0.012, 0.402), (0.012, 0.42), (0.0004, 0.424)], 'brass')
    c.bulb((0, 0, 0.315), 16, r=0.024)
    return 'table', 0.34, 0.22, 0.40


def seedha(c):
    c.lathe([(0.0004, 0), (0.15, 0), (0.15, 0.014), (0.03, 0.03)], 'brass')
    c.lathe([(0.012, 0.025), (0.012, 1.34)], 'brass')
    c.lathe([(0.022, 0.62), (0.022, 0.66)], 'brass')
    c.lathe([(0.215, 1.28), (0.185, 1.56)], 'ivory', thick=0.002, sharp=False)
    c.lathe([(0.216, 1.278), (0.216, 1.288)], 'brass', thick=0.002)
    c.bulb((0, 0, 1.41), 70, visible=False)
    return 'floor', 0.50, 0.82, 0.98


def chaand(c):
    c.lathe([(0.0004, 0), (0.14, 0), (0.14, 0.012), (0.025, 0.026)], 'bronze')
    c.tube(arc((0, 0, 0.02), (0.20, 0, 1.47), (-0.10, 0, 1.25)), 0.011, 'bronze')
    c.tube(arc((0.20, 0, 1.47), (0.34, 0, 1.33), (0.33, 0, 1.52), 10), 0.011, 'bronze')
    c.lathe([(0.03, 1.335), (0.03, 1.30)], 'brass', thick=0.002, loc=(0.34, 0, 0))
    c.sphere(0.135, (0.34, 0, 1.18), 'opal', shadow=False)
    c.bulb((0.34, 0, 1.18), 70, visible=False, soft=0.12)
    return 'floor', 0.50, 0.80, 0.98


def taak(c, wy=0.16):
    pl = c.lathe([(0.0004, 0), (0.058, 0), (0.058, 0.012), (0.0004, 0.014)], 'brass')
    pl.rotation_euler = (math.radians(90), 0, 0)
    pl.location = (0, wy, 0)
    c.tube(arc((0, wy - 0.01, 0), (0, 0, 0.10), (0, 0, 0)), 0.009, 'brass')
    c.lathe([(0.03, 0.085), (0.036, 0.10), (0.03, 0.115)], 'brass')
    c.sphere(0.085, (0, 0, 0.185), 'opal', shadow=False)
    c.bulb((0, 0, 0.185), 16, visible=False, soft=0.08)
    return 'wall', wy, 0.11, 0.36


def jharokha(c, wy=0.17):
    pl = c.lathe([(0.0004, 0), (0.05, 0), (0.05, 0.012), (0.0004, 0.014)], 'brass')
    pl.rotation_euler = (math.radians(90), 0, 0)
    pl.location = (0, wy, 0.12)
    c.tube(arc((0, wy - 0.01, 0.12), (0, 0, 0.19), (0, 0, 0.26)), 0.008, 'brass')
    c.lathe([(0.0004, 0.19), (0.03, 0.188), (0.03, 0.16), (0.022, 0.155)], 'brass')
    prof = smooth([(0.03, 0.165), (0.075, 0.14), (0.10, 0.06), (0.105, -0.04), (0.095, -0.09)], 3)
    c.cage(prof, segs=40, t=0.005)
    c.lathe([(0.095, -0.09), (0.095, -0.098)], 'cane', thick=0.006)
    c.bulb((0, 0, 0.07), 14, r=0.028)
    return 'wall', wy, 0.05, 0.36


def chatai(c):
    dome = [(0.03 + 0.21 * math.sin(math.pi / 2 * i / 7), 0.02 - 0.20 * (1 - math.cos(math.pi / 2 * i / 7))) for i in range(8)]
    c.cage(dome, segs=44, t=0.0055)
    c.lathe([(0.24, -0.18), (0.24, -0.19)], 'cane', thick=0.007)
    c.lathe([(0.0004, 0.07), (0.022, 0.068), (0.034, 0.02), (0.03, 0.0), (0.02, -0.01)], 'brass')
    c.tube([(0, 0, 0.065), (0, 0, 1.6)], 0.0035, 'cord')
    c.bulb((0, 0, -0.07), 30, r=0.032)
    return 'pendant', 0.48, -0.06, 0.46


def ghanti(c):
    bell = smooth([(0.03, 0.17), (0.045, 0.15), (0.06, 0.10), (0.085, 0.04), (0.13, -0.01), (0.15, -0.03)], 6)
    c.lathe(bell, 'enamel', thick=0.003, inner='brass', sharp=False)
    c.lathe([(0.0004, 0.215), (0.016, 0.213), (0.03, 0.17), (0.02, 0.165)], 'brass')
    c.tube([(0, 0, 0.21), (0, 0, 1.6)], 0.0035, 'cord')
    c.bulb((0, 0, -0.012), 26, r=0.03)
    return 'pendant', 0.48, 0.02, 0.44


def teen(c):
    for (x, z, r) in ((-0.17, 0.10, 0.07), (0.0, -0.10, 0.085), (0.18, 0.03, 0.062)):
        c.sphere(r, (x, 0, z), 'opal', shadow=False)
        c.lathe([(0.0004, r + 0.045), (0.012, r + 0.043), (0.022, r - 0.004), (0.03, r - 0.012)], 'brass', loc=(x, 0, z))
        c.tube([(x, 0, z + r + 0.04), (x * 0.25, 0, 1.6)], 0.003, 'cord')
        c.bulb((x, 0, z), 11, visible=False, soft=0.06)
    return 'pendant', 0.48, 0.02, 0.44


def hero_teen(c):
    for (x, z, r) in ((-0.17, 0.10, 0.07), (0.0, -0.10, 0.085), (0.18, 0.03, 0.062)):
        c.sphere(r, (x, 0, z), 'opal', shadow=False)
        c.lathe([(0.0004, r + 0.045), (0.012, r + 0.043), (0.022, r - 0.004), (0.03, r - 0.012)], 'brass', loc=(x, 0, z))
        c.tube([(x, 0, z + r + 0.04), (0, 0, 0.43)], 0.003, 'cord')
        c.bulb((x, 0, z), 11, visible=False, soft=0.06)
    c.sphere(0.02, (0, 0, 0.43), 'brass')
    c.tube([(0, 0, 0.43), (0, 0, 1.6)], 0.0035, 'cord')
    return 'pendant', 0.48, 0.12, 0.37


def hero_jharokha(c):
    c.lathe([(0.0004, 0.195), (0.03, 0.188), (0.03, 0.16), (0.022, 0.155)], 'brass')
    prof = smooth([(0.03, 0.165), (0.075, 0.14), (0.10, 0.06), (0.105, -0.04), (0.095, -0.09)], 3)
    c.cage(prof, segs=40, t=0.005)
    c.lathe([(0.095, -0.09), (0.095, -0.098)], 'cane', thick=0.006)
    c.tube([(0, 0, 0.19), (0, 0, 1.6)], 0.0035, 'cord')
    c.bulb((0, 0, 0.07), 14, r=0.028)
    return 'pendant', 0.48, 0.05, 0.20


def hero_chatai(c):
    chatai(c)
    return 'pendant', 0.48, -0.05, 0.31


def hero_ghanti(c):
    ghanti(c)
    return 'pendant', 0.48, 0.09, 0.21


HERO = {'chatai': hero_chatai, 'ghanti': hero_ghanti, 'teen': hero_teen, 'jharokha': hero_jharokha}

LAMPS = {f.__name__: f for f in (kansa, surahi, moti, tokri, chhatri, seedha, chaand, taak, jharokha, chatai, ghanti, teen)}

# ---------------------------------------------------------------- stage, camera, key
cam_data = bpy.data.cameras.new('cam')
cam_data.lens = 70
cam_data.sensor_width = 36
cam = bpy.data.objects.new('cam', cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam

key_data = bpy.data.lights.new('key', 'AREA')
key_data.size = 1.8
key_data.color = (0.86, 0.50, 0.92)
key = bpy.data.objects.new('key', key_data)
bpy.context.collection.objects.link(key)


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def plane(c, mat, pts):
    me = bpy.data.meshes.new('pl')
    me.from_pydata(pts, [], [(0, 1, 2, 3)])
    me.update()
    me.materials.append(c.m[mat])
    ob = bpy.data.objects.new('pl', me)
    return c._link(ob)


os.makedirs(OUT, exist_ok=True)
MODE = arg('mode', 'scene')

if MODE == 'hero':
    # transparent cut-outs, camera straight on so the cord leaves the top edge at the centre
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    for name in (ONLY.split(',') if ONLY else list(HERO)):
        for state in STATES:
            for m in list(bpy.data.materials):
                bpy.data.materials.remove(m)
            c = Ctx(state == 'on')
            kind, wy, tz, half = HERO[name](c)
            dist = half / math.tan(math.atan(18 / 70))
            cam.location = (0, -dist, tz - 0.05 * dist)
            look_at(cam, (0, 0, tz))
            key.location = (-1.6 * half * 2.2, -2.2 * half * 2.2, tz + 1.5 * half * 2.2)
            key_data.size = 1.6 * half * 2.2
            key_data.energy = 30 * (half * 2.2) ** 2 * AMBIENT
            look_at(key, (0, 0, tz))
            scene.render.filepath = os.path.join(OUT, f'{name}-{state}.png')
            bpy.ops.render.render(write_still=True)
            print('RENDERED', name, state)
            c.clear()
elif MODE == 'group':
    # all twelve lamps in one room, off and on, 16:9
    scene.render.resolution_x = SIZE
    scene.render.resolution_y = round(SIZE * 9 / 16)
    WY = 0.55
    for state in STATES:
        for m in list(bpy.data.materials):
            bpy.data.materials.remove(m)
        c = Ctx(state == 'on')
        c.gain = float(arg('gain', 0.6))
        c.m['wood'] = pbr('wood', (0.12, 0.07, 0.05), 0.0, 0.45)

        def place(fn, x, z, y=0.0, wall=False):
            start = len(c.objs)
            kind, wy, tz, half = fn(c)
            dy = (WY - wy) if wall else y
            for ob in c.objs[start:]:
                ob.location = (ob.location[0] + x, ob.location[1] + dy, ob.location[2] + z)

        H = 0.62
        place(seedha, -1.98, 0, 0.05)
        place(kansa, -1.02, H, 0.22)
        place(tokri, -0.50, H, 0.24)
        place(moti, 0.0, H, 0.22)
        place(chhatri, 0.50, H, 0.24)
        place(surahi, 1.02, H, 0.22)
        place(chaand, 1.62, 0, 0.05)
        place(chatai, -0.62, 1.72, 0.12)
        place(ghanti, 0.22, 1.86, 0.12)
        place(teen, 0.98, 1.80, 0.12)
        place(taak, -1.46, 1.38, wall=True)
        place(jharokha, 1.50, 1.62, wall=True)
        S = 9
        plane(c, 'wall', [(-S, WY, -S), (S, WY, -S), (S, WY, S), (-S, WY, S)])
        plane(c, 'top', [(-S, -S, 0), (S, -S, 0), (S, WY, 0), (-S, WY, 0)])
        x0, x1, y0, y1 = -1.34, 1.34, 0.02, WY - 0.02
        v = [(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0), (x0, y0, H), (x1, y0, H), (x1, y1, H), (x0, y1, H)]
        me = bpy.data.meshes.new('console')
        me.from_pydata(v, [], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)])
        me.update()
        me.materials.append(c.m['wood'])
        c._link(bpy.data.objects.new('console', me))
        tz = 1.10
        dist = 2.42 / math.tan(math.atan(18 / 50))
        cam_data.lens = 50
        cam.location = (0.5, -dist, tz + 0.06 * dist)
        look_at(cam, (0, 0.2, tz))
        key.location = (-4.5, -6, tz + 4)
        key_data.size = 5
        key_data.energy = 175 * AMBIENT
        look_at(key, (0, 0, tz))
        scene.render.filepath = os.path.join(OUT, f'room-{state}.png')
        bpy.ops.render.render(write_still=True)
        print('RENDERED room', state)
        c.clear()
elif MODE == 'cut':
    # Every lamp as a transparent cut-out, off (dusk light) and on (its own bulb plus the warm shop around it).
    # Prints one JSON line per lamp: where its bulb and its outline sit in the frame, as fractions.
    import json
    from bpy_extras.object_utils import world_to_camera_view

    def cut_seedha(c):
        seedha(c)
        return 'floor', 0.5, 0.79, 0.86

    # name: builder, target z, half height of the frame, aspect (w / h), camera elevation in degrees, bulb point
    CUT = {
        'kansa': (kansa, 0.247, 0.262, 0.72, 3, (0, 0, 0.385)),
        'surahi': (surahi, 0.262, 0.278, 0.76, 3, (0, 0, 0.41)),
        'moti': (moti, 0.140, 0.152, 0.90, 4, (0, 0, 0.165)),
        'tokri': (tokri, 0.186, 0.200, 0.86, 4, (0, 0, 0.165)),
        'chhatri': (chhatri, 0.212, 0.226, 0.80, 4, (0, 0, 0.315)),
        'seedha': (seedha, 0.780, 0.812, 0.34, 1, (0, 0, 1.41)),
        'chaand': (chaand, 0.750, 0.785, 0.50, 1, (0.34, 0, 1.18)),
        'taak': (taak, 0.108, 0.180, 0.62, 2, (0, 0, 0.185)),
        'chatai': (hero_chatai, -0.050, 0.310, 1.0, -9, (0, 0, -0.07)),
        'ghanti': (hero_ghanti, 0.070, 0.210, 1.0, -15, (0, 0, -0.012)),
        'teen': (hero_teen, 0.120, 0.370, 1.0, -3, (0, 0, -0.10)),
        'jharokha': (hero_jharokha, 0.050, 0.200, 1.0, -7, (0, 0, 0.07)),
    }
    VIEW = arg('view', 'AgX')
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    # extra warm lights that only exist when the lamp is on: the other lamps of the shop
    rim_d = bpy.data.lights.new('rim', 'AREA')
    rim = bpy.data.objects.new('rim', rim_d)
    bpy.context.collection.objects.link(rim)
    fil_d = bpy.data.lights.new('fill', 'AREA')
    fil = bpy.data.objects.new('fill', fil_d)
    bpy.context.collection.objects.link(fil)
    for name in (ONLY.split(',') if ONLY else list(CUT)):
        fn, tz, half, aspect, elev, bulb = CUT[name]
        if aspect <= 1:
            scene.render.resolution_y = SIZE
            scene.render.resolution_x = round(SIZE * aspect)
        cx = 0.13 if name == 'chaand' else 0.0
        for state in STATES:
            for m in list(bpy.data.materials):
                bpy.data.materials.remove(m)
            on = state == 'on'
            c = Ctx(on)
            fn(c)
            # keep pendants' cord, drop nothing else; long lens so verticals stay vertical
            cam_data.sensor_fit = 'VERTICAL'
            cam_data.sensor_height = 24
            cam_data.lens = 85
            dist = half / math.tan(math.atan(12 / 85))
            e = math.radians(elev)
            cam.location = (cx, -dist * math.cos(e), tz + dist * math.sin(e))
            look_at(cam, (cx, 0, tz))
            k = half * 2.2
            if on:
                mix.inputs[2].default_value = (1.0, 0.78, 0.50, 1)
                bg.inputs[1].default_value = float(arg('env', 0.42))
                key_data.color = (1.0, 0.86, 0.66)
                key_data.energy = float(arg('key', 34)) * k ** 2
                rim_d.energy = float(arg('rim', 60)) * k ** 2
                fil_d.energy = float(arg('fill', 9)) * k ** 2
            else:
                mix.inputs[2].default_value = (0.74, 0.45, 0.76, 1)
                bg.inputs[1].default_value = 0.13 * AMBIENT
                key_data.color = (0.86, 0.50, 0.92)
                key_data.energy = 30 * k ** 2 * AMBIENT
                rim_d.energy = 0
                fil_d.energy = 0
            key.location = (cx - 1.6 * k, -2.2 * k, tz + 1.5 * k)
            key_data.size = 1.6 * k
            look_at(key, (cx, 0, tz))
            rim.location = (cx + 1.7 * k, 1.5 * k, tz + 0.9 * k)
            rim_d.size = 0.9 * k
            rim_d.color = (1.0, 0.72, 0.34)
            look_at(rim, (cx, 0, tz))
            fil.location = (cx + 1.8 * k, -1.8 * k, tz - 0.2 * k)
            fil_d.size = 2.0 * k
            fil_d.color = (1.0, 0.70, 0.42)
            look_at(fil, (cx, 0, tz))
            if VIEW != 'AgX':
                scene.view_settings.view_transform = VIEW
                scene.view_settings.look = 'None'
            bpy.context.view_layer.update()
            scene.render.filepath = os.path.join(OUT, f'{name}-{state}.png')
            bpy.ops.render.render(write_still=True)
            bx, by, _ = world_to_camera_view(scene, cam, Vector(bulb))
            print('CUT', json.dumps({'name': name, 'state': state, 'w': scene.render.resolution_x, 'h': scene.render.resolution_y, 'bulb': [round(bx, 4), round(1 - by, 4)]}))
            c.clear()
else:
    names = ONLY.split(',') if ONLY else list(LAMPS)
    for name in names:
        for state in STATES:
            for m in list(bpy.data.materials):
                bpy.data.materials.remove(m)
            c = Ctx(state == 'on')
            kind, wy, tz, half = LAMPS[name](c)
            S = 8
            plane(c, 'wall', [(-S, wy, -S), (S, wy, -S), (S, wy, S), (-S, wy, S)])
            if kind in ('table', 'floor'):
                plane(c, 'top', [(-S, -S, 0), (S, -S, 0), (S, wy, 0), (-S, wy, 0)])
            dist = half / math.tan(math.atan(18 / 70))
            elev = {'table': 0.13, 'floor': 0.05, 'wall': 0.02, 'pendant': -0.05}[kind]
            cam.location = (0.20 * dist, -dist, tz + elev * dist)
            look_at(cam, (0, 0.04, tz))
            key.location = (-1.6 * half * 2.2, -2.2 * half * 2.2, tz + 1.5 * half * 2.2)
            key_data.size = 1.6 * half * 2.2
            key_data.energy = 21 * (half * 2.2) ** 2 * AMBIENT
            look_at(key, (0, 0, tz))
            scene.render.filepath = os.path.join(OUT, f'{name}-{state}.png')
            bpy.ops.render.render(write_still=True)
            print('RENDERED', name, state)
            c.clear()
