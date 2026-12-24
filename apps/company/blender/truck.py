# A closed-body truck seen square from the side, cut out on a transparent film.
# The box is left plain: the page letters it with the lane the visitor picks.
# One run writes assets-src/truck/truck.png (1800 px, wheels in place) and rim.png (one wheel centre, turned by the page).
#   node scripts/blender.mjs apps/company/blender/truck.py
import bpy, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d):
    return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
W, SAMPLES = 1800, 64
OUT = os.path.join(os.environ.get('FREELANCE_ROOT', '.'), 'apps/company/assets-src/truck')

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = (d.type == 'METAL')
sc.cycles.device = 'GPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

def srgb(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]
def mat(name, col, rough=0.4, metal=0.0, coat=0.0, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.06
    if emit:
        b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    return m
BODY = mat('body', '#0b3d2f', 0.5, 0, 0.2)
PAINT = mat('paint', '#0d4a38', 0.32, 0, 1.0)
RAIL = mat('rail', '#072a20', 0.4, 0, 0.3)
STEEL = mat('steel', '#a9b4b0', 0.32, 1.0)
DARK = mat('dark', '#121615', 0.55)
RUBBER = mat('rubber', '#141414', 0.82)
GLASS = mat('glass', '#0a1f22', 0.06, 0.0, 1.0)
SHEEN = mat('sheen', '#5b8d86', 0.2, 0.0, 1.0)
AMBER = mat('amber', '#ffb020', 0.35, 0, 0.3, 0.5)
LAMP = mat('lamp', '#f4fbf8', 0.12, 0, 1.0, 0.6)
RED = mat('red', '#d22c1c', 0.3, 0, 0.6, 0.4)

def finish(o, m, bevel=0.0, seg=3, smooth=True):
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o
def box(x0, x1, z0, z1, y0, y1, m, bevel=0.01, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2))
    o = bpy.context.object; o.scale = (x1-x0, y1-y0, z1-z0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, m, bevel, seg)
def cyl(x, z, y, r, d, m, axis='y', bevel=0.01, v=96):
    rot = {'y': (math.pi/2, 0, 0), 'x': (0, math.pi/2, 0), 'z': (0, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=(x, y, z), rotation=rot, vertices=v)
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return finish(o, m, bevel)
def prism(pts, y0, y1, m, bevel=0.05, seg=5):
    me = bpy.data.meshes.new('p'); n = len(pts)
    vs = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    fs = [list(range(n)), list(range(2*n-1, n-1, -1))] + [[i, i+n, (i+1) % n + n, (i+1) % n] for i in range(n)]
    me.from_pydata(vs, [], fs); me.validate(); me.update()
    o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    return finish(o, m, bevel, seg)
def cut(o, tool):
    b = o.modifiers.new('cut', 'BOOLEAN'); b.object = tool; b.solver = 'EXACT'
    o.modifiers.move(len(o.modifiers) - 1, 0)   # cut before the bevel
    tool.hide_render = True
def rounded(pts, r, k=6):
    out = []; n = len(pts)
    for i, p in enumerate(pts):
        a, b, c = Vector(pts[i-1]), Vector(p), Vector(pts[(i+1) % n])
        rr = r[i] if isinstance(r, (list, tuple)) else r
        u, v = (a-b), (c-b)
        rr = min(rr, u.length*0.48, v.length*0.48)
        s, e = b + u.normalized()*rr, b + v.normalized()*rr
        for j in range(k+1):
            t = j/k
            q = s*(1-t)**2 + b*2*t*(1-t) + e*t*t
            out.append((q.x, q.y))
    return out
def line(pts, w, m, y, closed=False):
    cu = bpy.data.curves.new('l', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = w; cu.bevel_resolution = 3
    s = cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, (x, z) in zip(s.points, pts): q.co = (x, y, z, 1)
    s.use_cyclic_u = closed
    o = bpy.data.objects.new('l', cu); o.data.materials.append(m); sc.collection.objects.link(o)

FX, RX, R, ZW = 3.22, -2.55, 0.5, 0.5
Y = -1.15   # near side of the box

def rim(x):
    y = Y + 0.02
    cyl(x, ZW, y, 0.285, 0.10, STEEL, bevel=0.012)
    cyl(x, ZW, y - 0.03, 0.235, 0.12, DARK, bevel=0.02)
    cyl(x, ZW, y - 0.035, 0.225, 0.12, STEEL, bevel=0.02)
    for i in range(8):
        a = i * math.pi / 4 + 0.2
        cyl(x + 0.158*math.cos(a), ZW + 0.158*math.sin(a), y - 0.092, 0.032, 0.02, DARK, bevel=0)
    cyl(x, ZW, y - 0.09, 0.088, 0.10, STEEL, bevel=0.02)
    cyl(x, ZW, y - 0.135, 0.058, 0.03, AMBER, bevel=0.01)
    for i in range(8):
        a = i * math.pi / 4 + 0.2 + math.pi/8
        cyl(x + 0.112*math.cos(a), ZW + 0.112*math.sin(a), y - 0.10, 0.013, 0.05, STEEL, bevel=0.003, v=6)
def wheel(x):
    cyl(x, ZW, Y + 0.14, R, 0.30, RUBBER, bevel=0.05)
    bpy.ops.mesh.primitive_torus_add(location=(x, Y - 0.005, ZW), rotation=(math.pi/2, 0, 0), major_radius=0.345, minor_radius=0.045, major_segments=96, minor_segments=16)
    finish(bpy.context.object, RUBBER)
    cyl(x, ZW, 0.8, R, 0.5, RUBBER, bevel=0.05)

if True:
    # box body: plain panel framed by rails, with fine panel seams
    X0, X1, Z0, Z1 = -4.0, 2.02, 1.12, 3.62
    box(X0, X1, Z0, Z1, Y, 1.15, BODY, 0.03)
    box(X0-0.02, X1+0.02, Z1-0.10, Z1+0.03, Y-0.035, 1.18, RAIL, 0.02)
    box(X0-0.02, X1+0.02, Z0-0.05, Z0+0.12, Y-0.035, 1.18, RAIL, 0.02)
    for x in (X0-0.02, X1-0.10): box(x, x+0.12, Z0, Z1, Y-0.035, 1.18, RAIL, 0.02)
    for i in range(1, 5):
        x = X0 + (X1-X0)*i/5
        box(x-0.007, x+0.007, Z0+0.12, Z1-0.10, Y-0.006, Y+0.01, RAIL, 0.003)
    for i in range(38):
        x = X0 + 0.12 + (X1-X0-0.24)*i/37
        for z in (Z1-0.035, Z0+0.035): cyl(x, z, Y-0.037, 0.011, 0.012, RAIL, bevel=0.003, v=12)
    for i in range(9):
        x = X0 + 0.38 + (X1-X0-0.76)*i/8
        box(x-0.11, x+0.11, Z0+0.075, Z0+0.105, Y-0.045, Y-0.03, AMBER if i % 2 == 0 else LAMP, 0.003)
    # chassis, tank, battery box, guard rails
    box(X0+0.05, 3.7, 0.80, 1.02, -0.5, 0.5, DARK, 0.02)
    box(X0+0.1, X1, 1.0, 1.10, -0.95, 0.95, DARK, 0.01)
    cyl(1.42, 0.74, -0.86, 0.27, 0.98, STEEL, 'x', 0.04)
    for x in (1.12, 1.72): cyl(x, 0.74, -0.86, 0.28, 0.05, DARK, 'x', 0.008)
    box(0.18, 0.72, 0.52, 1.0, -1.05, -0.5, DARK, 0.03)
    for z in (0.56, 0.80): box(-1.78, 0.02, z, z+0.10, Y+0.02, Y+0.06, STEEL, 0.02)
    for x in (-1.5, -0.3): box(x, x+0.06, 0.5, 1.05, Y+0.06, Y+0.1, DARK, 0.01)
    box(X0+0.02, X0+0.10, 0.45, 0.60, -1.05, 1.05, STEEL, 0.02)
    box(X0+0.06, X0+0.12, 0.55, 1.05, -0.5, -0.4, DARK, 0.01)
    box(X0-0.03, X0+0.03, 0.82, 1.02, Y+0.02, Y+0.32, RED, 0.02)
    # rear mudguard: one curved strip
    ro, ri = 0.62, 0.595
    ang = [math.pi * (0.04 + 0.92*i/28) for i in range(29)]
    prism([(RX+ro*math.cos(a), ZW+ro*0.92*math.sin(a)) for a in ang] + [(RX+ri*math.cos(a), ZW+ri*0.92*math.sin(a)) for a in reversed(ang)], Y+0.0, Y+0.34, DARK, 0.004, 2)
    # cab
    prof = rounded([(2.16, 0.78), (4.02, 0.62), (4.12, 1.30), (4.06, 1.92), (3.70, 2.98), (3.50, 3.10), (2.16, 3.10)], [0.06, 0.16, 0.2, 0.5, 0.25, 0.3, 0.12])
    cab = prism(prof, -1.10, 1.10, PAINT, 0.09, 6)
    cut(cab, cyl(FX, ZW, 0, 0.63, 4, DARK, bevel=0))
    box(FX-0.62, FX+0.62, 0.7, 1.15, -0.85, 0.85, DARK, 0.02)
    lo, li = 0.67, 0.625
    ang = [math.pi * (0.06 + 0.88*i/36) for i in range(37)]
    prism([(FX+lo*math.cos(a), ZW+lo*math.sin(a)) for a in ang] + [(FX+li*math.cos(a), ZW+li*math.sin(a)) for a in reversed(ang)], -1.13, -0.9, DARK, 0.008, 2)
    # bumper and step
    prism(rounded([(3.84, 0.42), (4.14, 0.44), (4.19, 0.62), (4.17, 0.90), (3.84, 0.86)], 0.06), -1.12, 1.12, DARK, 0.04)
    box(2.18, 2.56, 0.44, 0.76, -1.09, 1.0, DARK, 0.03)
    box(2.20, 2.54, 0.60, 0.63, -1.12, -1.0, STEEL, 0.006)
    # roof fairing
    prism(rounded([(2.14, 3.10), (3.44, 3.10), (3.36, 3.20), (2.36, 3.66), (2.14, 3.66)], [0.02, 0.05, 0.12, 0.12, 0.03]), -0.98, 0.98, PAINT, 0.07)
    # door seam, side window
    door = rounded([(2.46, 1.24), (2.90, 1.24), (3.62, 1.42), (3.80, 1.80), (3.76, 1.98), (3.46, 2.88), (2.46, 2.92)], [0.05, 0.3, 0.2, 0.2, 0.1, 0.12, 0.1])
    line(door, 0.0075, DARK, -1.101, True)
    win = rounded([(2.56, 2.02), (3.64, 1.98), (3.36, 2.78), (2.56, 2.80)], [0.07, 0.07, 0.1, 0.07])
    prism(win, -1.107, -1.0, GLASS, 0.008, 2)
    line(win, 0.016, DARK, -1.103, True)
    prism([(2.98, 2.03), (3.16, 2.025), (3.02, 2.765), (2.84, 2.77)], -1.109, -1.1, SHEEN, 0, 1)
    prism([(3.22, 2.02), (3.27, 2.02), (3.13, 2.76), (3.08, 2.765)], -1.109, -1.1, SHEEN, 0, 1)
    # windscreen seen edge-on, sun visor
    prism(rounded([(4.075, 1.98), (4.10, 1.99), (3.74, 2.97), (3.70, 2.96)], 0.01), -0.98, 0.98, GLASS, 0.004, 2)
    prism(rounded([(3.62, 3.02), (3.94, 2.90), (3.95, 2.93), (3.64, 3.07)], 0.01), -1.0, 1.0, DARK, 0.01)
    # handle, stripe, lamps
    box(2.56, 2.76, 1.70, 1.735, -1.135, -1.10, DARK, 0.012)
    prism(rounded([(2.24, 1.36), (4.06, 1.36), (4.05, 1.44), (2.24, 1.44)], 0.01), -1.104, -1.0, AMBER, 0.004, 2)
    prism(rounded([(3.86, 0.96), (4.09, 0.97), (4.10, 1.24), (3.98, 1.24)], 0.04), -1.112, -0.6, LAMP, 0.02)
    prism(rounded([(3.80, 0.98), (3.85, 0.98), (3.95, 1.24), (3.90, 1.24)], 0.015), -1.112, -0.8, AMBER, 0.01)
    # mirror on its arms, reaching forward
    line([(3.86, 2.60), (4.16, 2.62), (4.18, 2.50)], 0.016, DARK, -1.22)
    line([(3.96, 2.02), (4.16, 1.98), (4.18, 2.06)], 0.016, DARK, -1.22)
    box(4.11, 4.25, 2.02, 2.54, -1.36, -1.14, DARK, 0.05)
    box(2.04, 2.13, 1.05, 3.30, -0.95, -0.75, DARK, 0.03)
    for x in (FX, RX):
        wheel(x); rim(x)

def area(loc, rot, sx, sy, p, col=(1, 1, 1), gloss=True):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = p; l.color = col
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o)
    o.visible_glossy = gloss
area((1.5, -5.0, 8.0), (math.radians(33), 0, 0), 9, 2.2, 760)
area((9.5, -5.5, 3.2), (math.radians(80), 0, math.radians(62)), 3, 4, 520)
area((-4, -9, 1.5), (math.radians(86), 0, math.radians(-20)), 8, 2.5, 120, (1.0, 0.82, 0.52), False)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.95, 0.78, 0.5, 1); bg.inputs[1].default_value = 0.26

cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
co.rotation_euler = (math.pi/2, 0, 0)
def shoot(name, x, z, scale, w, h):
    cam.ortho_scale = scale; co.location = (x, -20, z)
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    sc.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)
    print('wrote', sc.render.filepath)
# frame: x -4.10 .. 4.30 (8.4 m), z -0.02 .. 3.72 (3.74 m)
shoot('truck.png', 0.10, 1.85, 8.4, W, round(W * 3.74 / 8.4))
for o in list(bpy.data.objects):
    if o.type in ('MESH', 'CURVE'): bpy.data.objects.remove(o)
rim(FX)
shoot('rim.png', FX, ZW, 0.62, 240, 240)
