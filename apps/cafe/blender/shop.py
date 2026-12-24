# The Pehli Khep shopfront, seen straight on from across Rajpur Road, cut out so the page's hour is the sky.
#   node scripts/blender.mjs apps/cafe/blender/shop.py -- --scale 0.3 --samples 24 --only base-day
# Layers from one camera: base (shutter up), shutter (shutter down), awning (awning alone), each by day and night.
from common import *

W, H = 1440, 1062
s = setup(W, H)
FONT = os.path.join(HERE, '../assets-src/font/BagelFatOne.ttf')

milk = mat('milk', '#f7e3b0', 0.8, noise=0.1, scale=2.2, bump=0.25)
cocoa = mat('cocoa', '#4a2416', 0.55, noise=0.25, scale=7)
orange = mat('orange', '#f47a1f', 0.75, bump=0.1, scale=60)
cream = mat('cream', '#fff0c8', 0.75, bump=0.1, scale=60)
butter = mat('butter', '#ffd65c', 0.4)
wood = mat('wood', '#a45f2c', 0.45, noise=0.4, scale=5)
steel = mat('steel', '#c9c9c9', 0.3, 1.0)
dark = mat('dark', '#1f1512', 0.5)
stone = mat('stone', '#b9a68a', 0.85, noise=0.25, scale=9, bump=0.4)
inner = mat('inner', '#ffbf52', 0.8, noise=0.06, scale=2)
floor = mat('floor', '#7c3d22', 0.4, noise=0.2, scale=4)
leaf = mat('leaf', '#2f7d3a', 0.5, noise=0.4, scale=8)
clay = mat('clay', '#c9562a', 0.8, noise=0.2, scale=10)
brass = mat('brass', '#e8a534', 0.25, 1.0)
bulb = mat('bulb', '#ffd9a0', emit=18)
fire = mat('fire', '#ff6a10', emit=1.7)
sign = mat('sign', '#fff0c0', 0.4, emit=0.25)

# dado tiles: glazed night blue
tile = bpy.data.materials.new('tile')
tile.use_nodes = True
nt = tile.node_tree
b = nt.nodes['Principled BSDF']
b.inputs['Roughness'].default_value = 0.18
co = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
com = nt.nodes.new('ShaderNodeCombineXYZ')
br = nt.nodes.new('ShaderNodeTexBrick')
br.offset = 0.5
br.inputs['Scale'].default_value = 1.0
br.inputs['Brick Width'].default_value = 0.2
br.inputs['Row Height'].default_value = 0.1
br.inputs['Mortar Size'].default_value = 0.004
br.inputs['Color1'].default_value = srgb('#22398f')
br.inputs['Color2'].default_value = srgb('#2c49b0')
br.inputs['Mortar'].default_value = srgb('#e6d3a4')
nt.links.new(co.outputs['Object'], sep.inputs[0])
nt.links.new(sep.outputs['X'], com.inputs['X'])
nt.links.new(sep.outputs['Z'], com.inputs['Y'])
nt.links.new(com.outputs[0], br.inputs['Vector'])
nt.links.new(br.outputs['Color'], b.inputs['Base Color'])

OX0, OX1, OZ = -2.1, 1.0, 2.35       # shutter opening
WX0, WX1, WZ0, WZ1 = 1.4, 2.35, 0.95, 2.1  # cafe window

# front wall
box(-2.75, OX0, 0, 0.25, 0, 3.75, milk)
box(OX1, WX0, 0, 0.25, 0, 3.75, milk)
box(WX1, 2.75, 0, 0.25, 0, 3.75, milk)
box(OX0, OX1, 0, 0.25, OZ, 3.75, milk)
box(WX0, WX1, 0, 0.25, 0, WZ0, milk)
box(WX0, WX1, 0, 0.25, WZ1, 3.75, milk)
for x0, x1 in ((-2.78, OX0), (OX1, 2.78)):
    box(x0, x1, -0.03, 0.02, 0, 0.8, tile, 0.004)
    box(x0, x1, -0.05, 0.02, 0.8, 0.86, cocoa, 0.01)
box(-2.88, 2.88, -0.14, 0.3, 3.75, 3.9, cocoa, 0.02)
box(-2.82, 2.82, -0.08, 0.3, 3.68, 3.75, milk, 0.01)
box(-3.0, 3.0, -1.7, 0.3, -0.14, 0, stone, 0.02)

# sign
box(-2.5, 2.5, -0.09, 0.0, 2.82, 3.58, cocoa, 0.03)
text('Pehli Khep', FONT, 0.8, 0, -0.11, 3.2, sign, 0.03)
for x in (-1.7, 0, 1.7):
    box(x - 0.015, x + 0.015, -0.45, 0, 3.63, 3.66, brass, 0.004)
    lathe([(0.0, 0.1), (0.05, 0.1), (0.13, 0.0)], x, -0.46, 3.55, brass)

# the room
box(-2.6, 2.6, 3.0, 3.1, 0, 2.9, inner, 0)
box(-2.6, -2.5, 0.25, 3.0, 0, 2.9, inner, 0)
box(2.5, 2.6, 0.25, 3.0, 0, 2.9, inner, 0)
box(-2.6, 2.6, 0.25, 3.1, 2.75, 2.9, milk, 0)
box(-2.6, 2.6, 0.0, 3.1, -0.05, 0.002, floor, 0)

P = lambda n: os.path.join(PIECES, n + '.png')
C = lambda n: os.path.join(CUT, n + '.png')

# bread shelves on the back wall
rows = [
    (1.28, ['milk-b', 'milk-b', 'milk-b'], 0.56),
    (1.72, ['pav-a', 'pav-b', 'pav-b', 'pav-a', 'pav-b', 'pav-b', 'pav-a'], 0.27),
    (2.14, ['puff-a', 'puff-b', 'puff-a', 'puff-b', 'puff-a', 'puff-b'], 0.3),
]
for z, items, w in rows:
    box(-2.0, 0.15, 2.45, 2.98, z - 0.05, z, wood, 0.008)
    n = len(items)
    for i, it in enumerate(items):
        x = -1.85 + (i + 0.5) * (1.85 / n)
        picture(P(it), x + 0.05, 2.72, z, w, 0.1, 0.3, i % 2 == 1)
        picture(P(it), x - 0.02, 2.6, z, w, 0.1, 0.3, i % 2 == 0)
for x in (-2.02, 0.13):
    box(x, x + 0.05, 2.45, 2.98, 0, 2.6, wood, 0.006)

# deck oven, right of the shelves
box(0.3, 1.5, 2.2, 3.0, 0, 2.1, dark, 0.03)
for z in (1.02, 1.55):
    box(0.42, 1.38, 2.16, 2.2, z, z + 0.36, steel, 0.02)
    box(0.52, 1.28, 2.14, 2.17, z + 0.08, z + 0.27, fire, 0.01)
    box(0.48, 1.32, 2.09, 2.12, z + 0.31, z + 0.335, brass, 0.008)

# glass counter
CX0, CX1, CY0, CY1 = -1.95, 0.55, 0.55, 1.15
box(CX0, CX1, CY0, CY1, 0, 0.42, wood, 0.02)
for i in range(9):
    x = CX0 + 0.03 + i * (CX1 - CX0 - 0.06) / 8.0
    box(x - 0.012, x + 0.012, CY0 - 0.012, CY0 + 0.01, 0.05, 0.39, cocoa, 0.004)
box(CX0 - 0.02, CX1 + 0.02, CY0 - 0.02, CY1 + 0.02, 1.08, 1.12, steel, 0.01)
box(CX0, CX1, CY0 + 0.1, CY1, 0.74, 0.755, steel, 0.003)
for x in (CX0, CX1 - 0.025):
    box(x, x + 0.025, CY0, CY0 + 0.025, 0.42, 1.08, steel, 0.004)
glass = bpy.data.materials.new('glass')
glass.use_nodes = True
g = glass.node_tree
g.nodes.clear()
o_ = g.nodes.new('ShaderNodeOutputMaterial')
mx = g.nodes.new('ShaderNodeMixShader')
mx.inputs[0].default_value = 0.07
tr = g.nodes.new('ShaderNodeBsdfTransparent')
gl = g.nodes.new('ShaderNodeBsdfGlossy')
gl.inputs['Roughness'].default_value = 0.03
g.links.new(tr.outputs[0], mx.inputs[1])
g.links.new(gl.outputs[0], mx.inputs[2])
g.links.new(mx.outputs[0], o_.inputs[0])
box(CX0, CX1, CY0 + 0.005, CY0 + 0.012, 0.42, 1.08, glass, 0)
low = ['bun-a', 'patties-a', 'patties-b', 'patties-a', 'bun-a', 'fruit-cake-a', 'rusk-b']
wid = [0.56, 0.24, 0.24, 0.24, 0.56, 0.26, 0.22]
x = CX0 + 0.06
for it, w in zip(low, wid):
    picture(P(it), x + w / 2, CY0 + 0.2, 0.43, w, 0.15, 0.62)
    x += w + 0.015
up = ['nankhatai-a', 'nankhatai-b', 'nankhatai-a', 'nankhatai-b', 'nankhatai-a', 'puff-b', 'puff-a', 'puff-b', 'rusk-a', 'rusk-b', 'rusk-a']
x = CX0 + 0.06
for it in up:
    w = 0.2
    picture(P(it), x + w / 2, CY0 + 0.24, 0.76, w, 0.15, 0.62)
    x += 0.217
picture(C('pav'), -1.35, 0.72, 1.12, 0.86, 0.05, 0.22)
picture(C('chai'), 0.12, 0.74, 1.11, 0.62, 0.05, 0.22)

# pendant lamps
for x in (-1.5, -0.5, 0.5):
    box(x - 0.006, x + 0.006, 0.99, 1.002, 2.22, 2.8, dark, 0)
    lathe([(0.02, 0.2), (0.05, 0.18), (0.17, 0.0), (0.165, 0.0), (0.045, 0.17)], x, 1.0, 2.05, brass)
    lathe([(0.0, 0.09), (0.045, 0.07), (0.055, 0.03), (0.03, -0.01), (0.0, -0.02)], x, 1.0, 2.07, bulb, 20)

# cafe window: frame, sill, a glass of chai on the ledge
f = 0.05
box(WX0, WX1, -0.02, 0.1, WZ1 - f, WZ1, cocoa)
box(WX0 - 0.05, WX1 + 0.05, -0.12, 0.1, WZ0 - 0.05, WZ0 + 0.01, wood, 0.012)
box(WX0, WX0 + f, -0.02, 0.1, WZ0, WZ1, cocoa)
box(WX1 - f, WX1, -0.02, 0.1, WZ0, WZ1, cocoa)
box((WX0 + WX1) / 2 - 0.02, (WX0 + WX1) / 2 + 0.02, 0.0, 0.08, WZ0, WZ1, cocoa)
box(WX0, WX1, 0.05, 0.055, WZ0, WZ1, glass, 0)
box(WX0 - 0.1, WX1 + 0.1, 0.25, 0.75, WZ0 - 0.06, WZ0, wood, 0.01)
picture(C('chai'), 1.66, 0.45, WZ0, 0.42, 0.05, 0.3)
picture(P('bun-a'), 2.1, 0.5, WZ0, 0.36, 0.05, 0.3)
lathe([(0.02, 0.2), (0.05, 0.18), (0.17, 0.0), (0.165, 0.0), (0.045, 0.17)], 1.87, 1.0, 1.78, orange)
lathe([(0.0, 0.09), (0.045, 0.07), (0.055, 0.03), (0.03, -0.01), (0.0, -0.02)], 1.87, 1.0, 1.8, bulb, 20)
box(1.864, 1.876, 0.99, 1.002, 1.95, 2.8, dark, 0)

# bench under the window, with two glasses
box(1.25, 2.5, -0.75, -0.4, 0.42, 0.47, wood, 0.012)
for x in (1.35, 2.35):
    box(x - 0.03, x + 0.03, -0.72, -0.43, 0, 0.42, cocoa, 0.01)
chai = mat('chai', '#b9662f', 0.2)
for x in (1.95, 2.12):
    lathe([(0.0, 0.0), (0.028, 0.0), (0.036, 0.085), (0.0, 0.085)], x, -0.56, 0.475, chai, 24)

# potted plant on the left
import random
random.seed(4)
lathe([(0.0, 0.0), (0.12, 0.0), (0.17, 0.27), (0.19, 0.27), (0.19, 0.32), (0.15, 0.32), (0.13, 0.25), (0.0, 0.25)], -2.44, -0.42, 0, clay)
for i in range(46):
    a = random.uniform(0, 2 * math.pi)
    L = random.uniform(0.4, 0.95)
    lean = random.uniform(0.1, 0.75)
    w = random.uniform(0.035, 0.06)
    v, fc = [], []
    for k in range(9):
        u = k / 8
        r = lean * L * u ** 1.6
        z = 0.27 + L * (u - 0.35 * lean * u ** 2.4)
        ww = w * math.sin(math.pi * min(1, u * 0.92 + 0.08)) ** 0.8
        cx, cy = -2.44 + r * math.cos(a), -0.42 + r * math.sin(a)
        v += [(cx - ww * math.sin(a), cy + ww * math.cos(a), z), (cx + ww * math.sin(a), cy - ww * math.cos(a), z)]
        if k:
            fc.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
    obj('leaf', v, fc, leaf, True)

# awning: striped cloth with a scalloped edge
awn = []
AX0, AX1, N = -2.3, 1.2, 12
aw = (AX1 - AX0) / N
for i in range(N):
    m = orange if i % 2 == 0 else cream
    x0, x1 = AX0 + i * aw, AX0 + (i + 1) * aw
    v, fc = [], []
    for k in range(9):
        u = k / 8
        y = -0.02 - 0.98 * u
        z = 2.76 - 0.36 * u - 0.05 * math.sin(math.pi * u)
        v += [(x0, y, z), (x1, y, z)]
        if k:
            fc.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
    awn.append(obj('cloth', v, fc, m, True))
    v = [(x0, -1.0, 2.4), (x1, -1.0, 2.4)]
    pts = 12
    v += [(x1 - (x1 - x0) * k / pts, -1.0 - 0.02 * math.sin(math.pi * k / pts), 2.27 - 0.09 * math.sin(math.pi * k / pts)) for k in range(pts + 1)]
    awn.append(obj('scallop', v, [tuple(range(len(v)))], m))
for o in awn:
    so = o.modifiers.new('s', 'SOLIDIFY')
    so.thickness = 0.008
for x in (AX0 + 0.02, AX1 - 0.02):
    awn.append(box(x - 0.012, x + 0.012, -0.99, 0, 2.36, 2.385, brass, 0.004))

# rolling shutter, painted night blue with the shop's own line on it
from PIL import Image, ImageDraw, ImageFont
tw, th = 2048, int(2048 * OZ / (OX1 - OX0))
im = Image.new('RGB', (tw, th), '#2443a8')
d = ImageDraw.Draw(im)
fnt = ImageFont.truetype(FONT, 330)
for ln, y in (('Back', 0.36), ('at seven.', 0.59)):
    d.text((tw / 2, th * y), ln, font=fnt, fill='#ffd65c', anchor='mm')
d.rectangle((0, th * 0.93, tw, th), fill='#f47a1f')
tex = os.path.join(OUT, 'shutter-paint.png')
im.save(tex)
shm = bpy.data.materials.new('shutter')
shm.use_nodes = True
nt = shm.node_tree
b = nt.nodes['Principled BSDF']
b.inputs['Roughness'].default_value = 0.42
b.inputs['Metallic'].default_value = 0.25
t = nt.nodes.new('ShaderNodeTexImage')
t.image = bpy.data.images.load(tex)
nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
v, fc, uvs = [], [], []
steps = 31 * 8
for k in range(steps + 1):
    z = OZ * k / steps
    y = 0.1 - 0.016 * abs(math.sin(math.pi * 31 * k / steps)) ** 0.7
    v += [(OX0, y, z), (OX1, y, z)]
    if k:
        fc.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
shutter = [obj('shutter', v, fc, shm, True)]
uv = shutter[0].data.uv_layers.new()
for poly in shutter[0].data.polygons:
    for li in poly.loop_indices:
        c = shutter[0].data.vertices[shutter[0].data.loops[li].vertex_index].co
        uv.data[li].uv = ((c.x - OX0) / (OX1 - OX0), c.z / OZ)
shutter.append(box(OX0, OX1, 0.05, 0.12, 0, 0.07, dark, 0.01))
shutter.append(box(-0.75, -0.35, 0.02, 0.06, 0.12, 0.15, steel, 0.01))

# camera
cam = bpy.data.cameras.new('c')
co_ = bpy.data.objects.new('c', cam)
co_.location = (0, -12, 1.55)
co_.rotation_euler = (math.pi / 2, 0, 0)
s.collection.objects.link(co_)
s.camera = co_
cam.sensor_width = 36
view_w = 6.2
cam.lens = 36 * 12 / view_w
view_h = view_w * H / W
cz = -0.2 + view_h / 2          # the bottom of the picture is just under the kerb
cam.shift_y = (cz - 1.55) / view_w

# where the opening lands in the picture, as fractions, for the page
px = lambda x: 0.5 + x / view_w
pz = lambda z: 1 - (z + 0.2) / view_h
print('OPENING', {'l': px(OX0), 'r': px(OX1), 't': pz(OZ), 'b': pz(0)})

# lamps inside are on in every layer
for x in (-1.5, -0.5, 0.5, 1.87):
    point(x, 1.0, 1.98 if x < 1 else 1.7, 34, '#ffc27a', 0.05)
point(0.9, 1.75, 1.42, 9, '#ff7a2a', 0.2)
room = area(-0.6, 0.5, 2.6, (-0.6, 2.6, 1.0), 2.4, 60, '#ffd9a0', size_y=0.5)

sun = bpy.data.lights.new('sun', 'SUN')
sun.angle = 0.05
so = bpy.data.objects.new('sun', sun)
so.rotation_euler = (math.radians(48), 0, math.radians(-34))
s.collection.objects.link(so)
fill = area(4, -9, 5, (0, 0, 1.5), 6, 1, '#ffffff', 'fill')
signs = [area(x, -0.55, 3.5, (x, 0, 3.15), 0.12, 1, '#ffcf8a', 'sg') for x in (-1.7, 0, 1.7)]
under = area(-0.5, -0.8, 2.2, (-0.5, -0.6, 0), 2.6, 1, '#ffb45e', 'under', 0.3)
bg = s.world.node_tree.nodes['Background']


def light(when):
    day = when == 'day'
    bg.inputs[0].default_value = srgb('#dfe9ff') if day else srgb('#2a3a90')
    bg.inputs[1].default_value = 0.62 if day else 0.5
    sun.energy = 3.4 if day else 0.12
    sun.color = srgb('#fff0d2')[:3] if day else srgb('#8fa4ff')[:3]
    fill.data.energy = 260 if day else 210
    fill.data.color = (1, 0.97, 0.9) if day else (0.9, 0.62, 0.5)
    for l in signs:
        l.data.energy = 1 if day else 20
    under.data.energy = 1 if day else 60


every = [o for o in s.objects if o.type in ('MESH', 'FONT')]
only = arg('only')
import time
for layer in ('base', 'shutter', 'awning'):
    for when in ('day', 'night'):
        name = f'{layer}-{when}'
        if only and only not in name:
            continue
        light(when)
        for o in every:
            o.visible_camera = (o in awn) if layer == 'awning' else (o not in awn)
        for o in shutter:
            o.hide_render = layer != 'shutter'
        s.render.filepath = os.path.join(OUT, name + '.png')
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        print(name, round(time.time() - t0, 1), 's')
