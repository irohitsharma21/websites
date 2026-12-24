# Surmai tower: procedural model, orthographic level camera, transparent film (clean cut-out).
# Run only through:  node scripts/blender.mjs apps/realestate/blender/tower.py -- --variant on|half|off [--scale 0.25 --samples 16]
# The camera looks horizontally, so every point at height z lands on the same pixel row: the page can
# slice the picture between floors and lay the drawing over it from content/geometry.json alone.
import bpy, sys, os, json, math, random
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index('--' + name) + 1] if ('--' + name) in argv else default
VARIANT = arg('variant', 'on')
SCALE = float(arg('scale', '1'))
SAMPLES = int(arg('samples', '64'))
HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, '..', 'content', 'geometry.json')))
OUT = os.path.join(HERE, '..', 'assets-src', 'renders', f'tower-{VARIANT}{"-test" if SCALE < 1 else ""}.png')
HDRI = os.path.join(HERE, '..', 'assets-src', 'hdri', 'qwantani_dusk_2_puresky_2k.hdr')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
random.seed(65)

F2F = G['floorToFloor']; BASE = G['levels']['residentialBase']
P = G['plate']; GL = G['glass']
LEVELS = list(range(2, 33))

class Bag:
    def __init__(self): self.v = []; self.f = []
    def box(self, x0, x1, y0, y1, z0, z1):
        n = len(self.v)
        self.v += [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        self.f += [(n,n+3,n+2,n+1),(n+4,n+5,n+6,n+7),(n,n+1,n+5,n+4),(n+1,n+2,n+6,n+5),(n+2,n+3,n+7,n+6),(n+3,n,n+4,n+7)]
bags = {}
def B(mat): return bags.setdefault(mat, Bag())

LIT_T = {'on': 0.64, 'half': 0.27, 'off': -1.0}[VARIANT]
LAMPS = 5
def room(x0, x1, y0, y1, z, glass_side, key):
    """A closed room behind a glass line. glass_side: 'S' (glass at y0) or 'W' (glass at x0)."""
    u = random.random(); v = random.random(); w = random.random(); c = random.random()
    t = 0.15
    B('wall').box(x0, x1, y1 - t, y1, z, z + 3.0) if glass_side == 'S' else B('wall').box(x1 - t, x1, y0, y1, z, z + 3.0)
    if glass_side == 'S':
        B('wall').box(x0, x0 + t, y0, y1, z, z + 3.0); B('wall').box(x1 - t, x1, y0, y1, z, z + 3.0)
    else:
        B('wall').box(x0, x1, y0, y0 + t, z, z + 3.0); B('wall').box(x0, x1, y1 - t, y1, z, z + 3.0)
    B('floor').box(x0, x1, y0, y1, z, z + 0.02)
    lit = u < LIT_T
    if lit:
        lamp = f'lamp{int(v * LAMPS)}'
        cx = (x0 + x1) / 2; cy = (y0 + y1) / 2
        if glass_side == 'S': B(lamp).box(cx - 0.9, cx + 0.9, y0 + 1.2, y0 + 2.0, z + 2.93, z + 2.97)
        else: B(lamp).box(x0 + 1.2, x0 + 2.0, cy - 0.9, cy + 0.9, z + 2.93, z + 2.97)
    if c < 0.45:  # curtain drawn part of the way
        frac = 0.25 + 0.6 * w
        if glass_side == 'S':
            a, b = (x0 + t, x0 + t + (x1 - x0 - 2 * t) * frac) if w < 0.5 else (x1 - t - (x1 - x0 - 2 * t) * frac, x1 - t)
            B('curtain').box(a, b, y0 + 0.25, y0 + 0.3, z + 0.05, z + 2.95)
        else:
            a, b = (y0 + t, y0 + t + (y1 - y0 - 2 * t) * frac) if w < 0.5 else (y1 - t - (y1 - y0 - 2 * t) * frac, y1 - t)
            B('curtain').box(x0 + 0.25, x0 + 0.3, a, b, z + 0.05, z + 2.95)
    return lit

S_BAYS = [(-14, -8, True), (-8, -5, False), (-5, 0, False), (0, 5, False), (5, 7, False), (7, 13, True), (13, 17.6, False)]
W_BAYS = [(-11.9, -7, 3.6), (-7, -3.5, 5), (-3.5, 3.5, 5), (3.5, 7, 5), (7, 11.9, 5)]

def mullions_x(x0, x1, y, z, step=2.0):
    n = max(1, round((x1 - x0) / step))
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        B('metal').box(x - 0.035, x + 0.035, y - 0.09, y + 0.05, z, z + 3.0)
def mullions_y(y0, y1, x, z, step=2.4):
    n = max(1, round((y1 - y0) / step))
    for i in range(n + 1):
        y = y0 + (y1 - y0) * i / n
        B('metal').box(x - 0.09, x + 0.05, y - 0.035, y + 0.035, z, z + 3.0)

for n in LEVELS:
    z = BASE + (n - 2) * F2F
    sky = n >= 31
    # slab with a slightly proud fascia
    B('slab').box(P['x0'], P['x1'], P['y0'], P['y1'], z - 0.3, z)
    B('fascia').box(P['x0'] - 0.04, P['x1'], P['y0'] - 0.04, P['y0'] + 0.25, z - 0.36, z + 0.02)
    B('fascia').box(P['x0'] - 0.04, P['x0'] + 0.25, P['y0'], P['y1'], z - 0.36, z + 0.02)
    # south face
    for (a, b, loggia) in S_BAYS:
        gy = GL['south'] + (2.0 if loggia else 0.0)
        B('glass').box(a, b, gy - 0.03, gy + 0.03, z, z + 3.0)
        mullions_x(a, b, gy, z, 2.0 if not sky else 3.0)
        if loggia:
            B('glass').box(a - 0.03, a + 0.03, GL['south'], gy, z, z + 3.0)
            B('glass').box(b - 0.03, b + 0.03, GL['south'], gy, z, z + 3.0)
            B('railglass').box(a + 0.1, b - 0.1, P['y0'] + 0.1, P['y0'] + 0.13, z, z + 1.05)
            B('metal').box(a + 0.1, b - 0.1, P['y0'] + 0.08, P['y0'] + 0.15, z + 1.05, z + 1.1)
        lit = room(a, b, gy + 0.03, gy + 5.0, z, 'S', (n, a))
        if loggia and lit:
            B('soffit').box(a + 1.0, b - 1.0, P['y0'] + 1.0, P['y0'] + 1.12, z + 2.96, z + 2.99)
    # the corner piece of south glass in front of the west corner room
    B('glass').box(GL['west'], -14, GL['south'] - 0.03, GL['south'] + 0.03, z, z + 3.0)
    mullions_x(GL['west'], -14, GL['south'], z, 1.8)
    B('wall').box(17.45, 17.6, GL['south'], GL['south'] + 5, z, z + 3.0)
    # west face: one long deck
    B('glass').box(GL['west'] - 0.03, GL['west'] + 0.03, GL['south'], GL['north'], z, z + 3.0)
    mullions_y(GL['south'], GL['north'], GL['west'], z, 2.4 if not sky else 3.4)
    for (a, b, depth) in W_BAYS:
        lit = room(GL['west'] + 0.03, GL['west'] + depth, a, b, z, 'W', (n, a))
        if lit:
            B('soffit').box(P['x0'] + 1.1, P['x0'] + 1.22, a + 0.8, b - 0.8, z + 2.96, z + 2.99)
    B('railglass').box(P['x0'] + 0.1, P['x0'] + 0.13, P['y0'] + 0.1, P['y1'] - 0.1, z, z + 1.05)
    B('metal').box(P['x0'] + 0.08, P['x0'] + 0.15, P['y0'] + 0.1, P['y1'] - 0.1, z + 1.05, z + 1.1)
    B('railglass').box(P['x0'] + 0.1, GL['west'], P['y0'] + 0.1, P['y0'] + 0.13, z, z + 1.05)
    B('metal').box(P['x0'] + 0.1, GL['west'], P['y0'] + 0.08, P['y0'] + 0.15, z + 1.05, z + 1.1)
    # east deck return seen from the south
    B('railglass').box(GL['east'], P['x1'] - 0.1, P['y0'] + 0.1, P['y0'] + 0.13, z, z + 1.05)
    B('metal').box(GL['east'], P['x1'] - 0.1, P['y0'] + 0.08, P['y0'] + 0.15, z + 1.05, z + 1.1)
    # deck columns
    for gy in [g['y'] for g in G['gridY']]:
        B('stone').box(-18.4, -17.9, gy - 0.4, gy + 0.4, z, z + 3.0)
    B('stone').box(17.9, 18.4, -10.9, -10.1, z, z + 3.0)

ROOF = G['levels']['roof']; LROOF = G['levels']['loungeRoof']; TOP = G['levels']['top']
# roof slab, sky lounge, crown screen
B('slab').box(P['x0'], P['x1'], P['y0'], P['y1'], ROOF - 0.3, ROOF)
B('fascia').box(P['x0'] - 0.04, P['x1'], P['y0'] - 0.04, P['y0'] + 0.25, ROOF - 0.4, ROOF + 0.05)
B('fascia').box(P['x0'] - 0.04, P['x0'] + 0.25, P['y0'], P['y1'], ROOF - 0.4, ROOF + 0.05)
B('glass').box(-16, 16, -9.03, -8.97, ROOF, LROOF - 0.3); B('glass').box(-16.03, -15.97, -9, 9, ROOF, LROOF - 0.3)
for i in range(11): B('metal').box(-16 + i * 3.2 - 0.04, -16 + i * 3.2 + 0.04, -9.1, -8.95, ROOF, LROOF - 0.3)
for i in range(7): B('metal').box(-16.1, -15.95, -9 + i * 3 - 0.04, -9 + i * 3 + 0.04, ROOF, LROOF - 0.3)
B('wall').box(-15.9, 16, -4, -3.8, ROOF, LROOF - 0.3); B('wall').box(-11, -10.8, -8.9, 9, ROOF, LROOF - 0.3)
B('floor').box(-16, 16, -9, 9, ROOF, ROOF + 0.02)
if VARIANT != 'off':
    for i in range(6): B('lamp1').box(-14 + i * 5, -12.5 + i * 5, -7.2, -6.6, LROOF - 0.36, LROOF - 0.33)
    for i in range(3): B('lamp1').box(-14.6, -14.0, -6 + i * 5, -4.5 + i * 5, LROOF - 0.36, LROOF - 0.33)
B('slab').box(P['x0'], P['x1'], P['y0'], P['y1'], LROOF - 0.3, LROOF)
B('fascia').box(P['x0'] - 0.04, P['x1'], P['y0'] - 0.04, P['y0'] + 0.25, LROOF - 0.4, LROOF + 0.05)
B('fascia').box(P['x0'] - 0.04, P['x0'] + 0.25, P['y0'], P['y1'], LROOF - 0.4, LROOF + 0.05)
x = P['x0'] + 0.3
while x < P['x1']:
    B('stone').box(x - 0.07, x + 0.07, P['y0'] + 0.1, P['y0'] + 0.75, ROOF, TOP); x += 1.6
y = P['y0'] + 1.2
while y < P['y1']:
    B('stone').box(P['x0'] + 0.1, P['x0'] + 0.75, y - 0.07, y + 0.07, ROOF, TOP); y += 1.6
B('stone').box(P['x0'] + 0.05, P['x1'], P['y0'] + 0.05, P['y0'] + 0.8, TOP - 0.35, TOP)
B('stone').box(P['x0'] + 0.05, P['x0'] + 0.8, P['y0'], P['y1'], TOP - 0.35, TOP)
# expressed shear walls on the long face, ground to crown
for fx in G['fins']:
    B('stone').box(fx - 0.45, fx + 0.45, P['y0'] - 0.1, GL['south'] + 0.2, 0, LROOF)
# service core behind everything so no sky shows through the crown
B('stone').box(-5, 5, -4, 4, 0, LROOF + 2.2)

# podium: lobby and club, stone piers, warm glazing
PX0, PX1, PY0, PY1, PT = -24.0, 24.0, -16.5, 14.0, G['podium']['top']
B('podium').box(PX0 + 2.5, PX1, PY0 + 2.5, PY1, 0, PT - 0.5)
B('fascia').box(PX0, PX1, PY0, PY1, PT - 0.7, PT)
B('fascia').box(PX0, PX1, PY0, PY1, 5.6, 6.0)
x = PX0
while x <= PX1 + 0.01:
    B('stone').box(x - 0.3, x + 0.3, PY0, PY0 + 0.9, 0, PT - 0.7); x += 4.0
y = PY0
while y <= PY1 + 0.01:
    B('stone').box(PX0, PX0 + 0.9, y - 0.3, y + 0.3, 0, PT - 0.7); y += 3.8125
B('glass').box(PX0 + 0.4, PX1, PY0 + 0.45, PY0 + 0.5, 0, PT - 0.7); B('glass').box(PX0 + 0.45, PX0 + 0.5, PY0 + 0.4, PY1, 0, PT - 0.7)
B('lobbywall').box(PX0 + 2.3, PX1, PY0 + 2.3, PY0 + 2.5, 0, PT - 0.7); B('lobbywall').box(PX0 + 2.3, PX0 + 2.5, PY0 + 2.3, PY1, 0, PT - 0.7)
B('floor').box(PX0, PX1, PY0, PY1, 0, 0.05)
if VARIANT != 'off':
    B('lamp1').box(PX0 + 1.0, PX1 - 1, PY0 + 1.2, PY0 + 1.5, 5.5, 5.55); B('lamp1').box(PX0 + 1.2, PX0 + 1.5, PY0 + 1, PY1 - 1, 5.5, 5.55)
    B('lamp2').box(PX0 + 1.0, PX1 - 1, PY0 + 1.2, PY0 + 1.5, PT - 0.8, PT - 0.75); B('lamp2').box(PX0 + 1.2, PX0 + 1.5, PY0 + 1, PY1 - 1, PT - 0.8, PT - 0.75)
# podium deck planting: a low hedge line and parapet
B('hedge').box(PX0 + 0.6, P['x0'] - 1.0, PY0 + 0.6, PY1 - 0.6, PT, PT + 1.1)
B('hedge').box(PX0 + 0.6, PX1 - 0.6, PY0 + 0.6, P['y0'] - 1.0, PT, PT + 1.1)
B('railglass').box(PX0 + 0.15, PX1, PY0 + 0.15, PY0 + 0.18, PT, PT + 1.2); B('railglass').box(PX0 + 0.15, PX0 + 0.18, PY0 + 0.15, PY1, PT, PT + 1.2)

# ---------- materials
def principled(name, color, rough=0.5, metallic=0.0, emission=None, estr=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metallic
    if emission:
        b.inputs['Emission Color'].default_value = (*emission, 1); b.inputs['Emission Strength'].default_value = estr
    return m
def glass(name, tint, reflect0, reflect90):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy'); lw = nt.nodes.new('ShaderNodeLayerWeight'); mr = nt.nodes.new('ShaderNodeMapRange')
    tr.inputs['Color'].default_value = (*tint, 1); gl.inputs['Roughness'].default_value = 0.015; gl.inputs['Color'].default_value = (0.95, 0.97, 1.0, 1)
    lw.inputs['Blend'].default_value = 0.35
    mr.inputs['To Min'].default_value = reflect0; mr.inputs['To Max'].default_value = reflect90
    nt.links.new(lw.outputs['Fresnel'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], mix.inputs['Fac'])
    nt.links.new(tr.outputs['BSDF'], mix.inputs[1]); nt.links.new(gl.outputs['BSDF'], mix.inputs[2]); nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m
def lamp(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*color, 1); em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs['Emission'], out.inputs['Surface']); return m

K = float(arg('lamp', '1'))
MATS = {
    'slab': principled('slab', (0.62, 0.61, 0.6), 0.6),
    'fascia': principled('fascia', (0.8, 0.78, 0.75), 0.42),
    'stone': principled('stone', (0.55, 0.5, 0.45), 0.55),
    'podium': principled('podium', (0.2, 0.19, 0.18), 0.6),
    'metal': principled('metal', (0.03, 0.028, 0.026), 0.32, 0.9),
    'wall': principled('wall', (0.8, 0.76, 0.7), 0.9),
    'lobbywall': principled('lobbywall', (0.62, 0.42, 0.24), 0.5),
    'floor': principled('floor', (0.3, 0.2, 0.12), 0.5),
    'curtain': principled('curtain', (0.82, 0.8, 0.74), 0.95),
    'hedge': principled('hedge', (0.035, 0.07, 0.03), 0.9),
    'glass': glass('glass', (0.82, 0.9, 0.95), 0.2, 0.92),
    'railglass': glass('railglass', (0.92, 0.97, 0.98), 0.07, 0.8),
    'soffit': lamp('soffit', (1.0, 0.72, 0.42), 26 * K),
    'lamp0': lamp('lamp0', (1.0, 0.7, 0.4), 22 * K),
    'lamp1': lamp('lamp1', (1.0, 0.78, 0.52), 34 * K),
    'lamp2': lamp('lamp2', (1.0, 0.62, 0.3), 16 * K),
    'lamp3': lamp('lamp3', (1.0, 0.86, 0.66), 26 * K),
    'lamp4': lamp('lamp4', (0.95, 0.9, 0.82), 18 * K),
}
for name, bag in bags.items():
    me = bpy.data.meshes.new(name); me.from_pydata(bag.v, [], bag.f); me.update()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob); me.materials.append(MATS[name])

# ---------- light: Poly Haven dusk sky (CC0), normalised so the exposure is predictable
world = bpy.data.worlds.new('dusk'); scene.world = world; world.use_nodes = True
wn = world.node_tree; bg = wn.nodes['Background']
if os.path.exists(HDRI):
    img = bpy.data.images.load(HDRI)
    px = np.empty(img.size[0] * img.size[1] * 4, dtype=np.float32); img.pixels.foreach_get(px)
    px = px.reshape(img.size[1], img.size[0], 4)
    mean = float(px[img.size[1] // 2:, :, :3].mean())
    env = wn.nodes.new('ShaderNodeTexEnvironment'); env.image = img
    mp = wn.nodes.new('ShaderNodeMapping'); tc = wn.nodes.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(arg('rot', '0'))))
    wn.links.new(tc.outputs['Generated'], mp.inputs['Vector']); wn.links.new(mp.outputs['Vector'], env.inputs['Vector']); wn.links.new(env.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = float(arg('sky', '0.34')) / max(mean, 1e-4)
    print('HDRI upper mean', mean)
else:
    bg.inputs['Color'].default_value = (0.2, 0.25, 0.4, 1); bg.inputs['Strength'].default_value = 1.0

# ---------- camera: orthographic, dead level, looking north-east at the south and west faces
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'
W, H = 800, 1600
ZC = 62.0; SPAN = 128.0
cam.ortho_scale = SPAN; cam.clip_start = 1; cam.clip_end = 2000
co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co
d = (0.8, 0.6)
co.location = (-d[0] * 500, -d[1] * 500, ZC)
co.rotation_euler = (math.radians(90), 0, math.atan2(d[1], d[0]) - math.radians(90))

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'; prefs.get_devices()
for dv in prefs.devices: dv.use = (dv.type == 'METAL')
scene.cycles.device = 'GPU'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6; scene.cycles.transparent_max_bounces = 12; scene.cycles.glossy_bounces = 3; scene.cycles.diffuse_bounces = 3
scene.cycles.caustics_reflective = False; scene.cycles.caustics_refractive = False
scene.render.film_transparent = True
scene.render.resolution_x = W; scene.render.resolution_y = H; scene.render.resolution_percentage = int(100 * SCALE)
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'; scene.render.image_settings.color_depth = '8'
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print('look', e)
scene.view_settings.exposure = float(arg('exposure', '0.0'))
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
json.dump({'w': W, 'h': H, 'zc': ZC, 'span': SPAN, 'dir': d, 'pxPerM': H / SPAN}, open(os.path.join(HERE, '..', 'content', 'camera.json'), 'w'))
print('wrote', OUT)
