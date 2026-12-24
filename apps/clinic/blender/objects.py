# Tasalli Clinic: the department objects, the clinic in its street, and the small things for the visit page.
# Everything is modelled here from primitives; nothing is downloaded. Transparent film, shadow kept.
#   node scripts/blender.mjs apps/clinic/blender/objects.py -- --only general,child [--scale 100] [--samples 48]
import bpy, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d):
    return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../assets-src/img', arg('out', 'obj'))
os.makedirs(OUT, exist_ok=True)
FONT = '/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf'
R = math.radians

def srgb(h):
    h = h.lstrip('#')
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)

NAVY, CORAL, SUN, TEAL, CREAM, WHITE = '#12355b', '#f95d3b', '#ffc93c', '#128377', '#fff3de', '#f4ece0'

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'METAL'
    sc.cycles.device = 'GPU'
    sc.cycles.samples = int(arg('samples', '48')); sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (1, .95, .9, 1); bg.inputs[1].default_value = .42
    return sc

_m = {}
def mat(c, rough=.38, metal=0, coat=.35, trans=0, emit=0):
    k = (c, rough, metal, coat, trans, emit)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    def s(n, v):
        if n in b.inputs: b.inputs[n].default_value = v
    s('Base Color', srgb(c)); s('Roughness', rough); s('Metallic', metal); s('Coat Weight', coat); s('Coat Roughness', .2)
    s('Transmission Weight', trans); s('IOR', 1.4)
    if emit: s('Emission Color', srgb(c)); s('Emission Strength', emit)
    _m[k] = m
    return m

def fin(o, m, bevel=0, seg=4, smooth=True, sub=0, parent=None):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = R(40)
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
        if bevel and not sub:
            n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.keep_sharp = False
    if parent: o.parent = parent
    return o
def box(p, s, m, bevel=.03, rot=(0, 0, 0), parent=None, sub=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return fin(o, m, bevel, parent=parent, sub=sub)
def cyl(p, r, h, m, bevel=.02, rot=(0, 0, 0), parent=None, r2=None, v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot)
    return fin(bpy.context.object, m, bevel, parent=parent)
def ball(p, r, m, s=(1, 1, 1), parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r, location=p, rotation=rot); o = bpy.context.object; o.scale = s
    return fin(o, m, parent=parent)
def torus(p, R1, r, m, rot=(0, 0, 0), s=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1, minor_radius=r, major_segments=80, minor_segments=28, location=p, rotation=rot); o = bpy.context.object; o.scale = s
    return fin(o, m, parent=parent)
def lathe(prof, m, p=(0, 0, 0), rot=(0, 0, 0), parent=None, sub=1):
    n = 64; vs = []; fs = []
    for r, z in prof:
        for i in range(n): a = 2 * math.pi * i / n; vs.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(prof) - 1):
        for i in range(n): fs.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    return fin(o, m, parent=parent, sub=sub)
def tube(pts, r, m, parent=None, cyclic=False):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.resolution_u = 24; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for q, a in zip(sp.points, pts): q.co = (*a, 1)
    sp.use_endpoint_u = not cyclic; sp.use_cyclic_u = cyclic; sp.order_u = 4
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); cu.materials.append(m); o.parent = parent
    return o
def text(t, p, size, m, rot=(R(90), 0, 0), parent=None, depth=.006):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = t; cu.size = size; cu.extrude = depth; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    try: cu.font = bpy.data.fonts.load(FONT, check_existing=True)
    except Exception: pass
    o = bpy.data.objects.new('x', cu); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; cu.materials.append(m); o.parent = parent
    return o
def blob(elems, m, res=.045, parent=None, smooth=6):
    mb = bpy.data.metaballs.new('mb'); mb.resolution = mb.render_resolution = res; mb.threshold = .35
    o = bpy.data.objects.new('mb', mb); bpy.context.collection.objects.link(o)
    for p, r in elems: e = mb.elements.new(); e.co = p; e.radius = r
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    q = bpy.data.objects.new('blob', me); bpy.context.collection.objects.link(q)
    k = q.modifiers.new('k', 'SMOOTH'); k.factor = .5; k.iterations = smooth
    return fin(q, m, parent=parent)
def group(p=(0, 0, 0), rot=(0, 0, 0), s=1, parent=None):
    o = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; o.scale = (s, s, s); o.parent = parent
    return o

# ───────── the seven departments: each stands on z = 0, about 2 units tall
def general(g):
    amber = mat('#a8480f', .12, 0, .9)
    lathe([(0, 0), (.44, 0), (.5, .05), (.5, 1.12), (.45, 1.28), (.24, 1.42), (.22, 1.55), (0, 1.55)], amber, parent=g)
    lathe([(.508, .2), (.512, .22), (.512, .98), (.508, 1)], mat(WHITE, .7, 0, 0), parent=g, sub=0)
    cyl((0, 0, 1.66), .28, .3, mat(WHITE), .04, parent=g)
    for i in range(20):
        a = i * math.pi / 10; box((.28 * math.cos(a), .28 * math.sin(a), 1.65), (.03, .03, .22), mat(WHITE), .01, (0, 0, a), g)
    cyl((0, -.51, .72), .12, .03, mat(CORAL, .5), .01, (R(90), 0, 0), g); tube([(-.2, -.525, .62), (-.17, -.525, .4), (.17, -.525, .4), (.2, -.525, .62)], .035, mat(NAVY, .5), g)
    t = group((.72, -.42, .13), (0, 0, R(24)), 1.15, g)
    box((0, 0, 0), (1.05, .24, .17), mat(WHITE), .08, parent=t)
    box((-.02, 0, .085), (.42, .14, .02), mat('#9fd8c4', .2), .01, parent=t)
    text('38.2', (-.02, 0, .1), .13, mat(NAVY, .5), (0, 0, 0), t, .001)
    box((.38, 0, .085), (.13, .13, .03), mat(CORAL), .02, parent=t)
    cyl((-.68, 0, 0), .07, .42, mat(WHITE), .02, (0, R(90), 0), t, .045); cyl((-.93, 0, 0), .043, .14, mat('#d4dbe2', .2, 1), .02, (0, R(90), 0), t)
def child(g):
    cyl((0, 0, .09), .74, .18, mat(WHITE), .07, parent=g)
    for i, (c, r) in enumerate([(CORAL, .56), ('#ff9fb8', .49), ('#4fcfc0', .41), ('#8fd3ff', .33)]): torus((0, 0, .35 + i * .31), r, .175, mat(c, .3, 0, .6), parent=g)
    ball((0, 0, 1.68), .25, mat(NAVY, .25, 0, .8), parent=g)
    b = group((.93, -.62, .27), (R(8), R(12), R(30)), 1, g)
    box((0, 0, 0), (.5, .5, .5), mat(WHITE), .06, parent=b); text('A', (0, -.255, 0), .4, mat(CORAL), parent=b); text('B', (-.255, 0, 0), .4, mat(TEAL), (R(90), 0, R(-90)), b)
def women(g):
    pink = mat('#f2587f', .42, 0, .25)
    b = group((0, .1, .08), (R(-12), 0, R(-6)), 1, g)
    box((0, 0, .66), (1.22, .4, 1.32), pink, .19, parent=b).modifiers['b'].segments = 10
    for i in range(6): box((-.375 + i * .15, -.2, .62), (.07, .07, .8), mat('#ff8dab', .4), .03, parent=b)
    nk = group((0, 0, 0), (0, 0, 0), 1, b); nk.scale = (1, .55, 1)
    lathe([(.5, 1.18), (.34, 1.31), (.2, 1.4), (.17, 1.52), (.28, 1.66), (.26, 1.7), (0, 1.7)], pink, parent=nk)
    cyl((0, 0, 1.75), .12, .16, mat(NAVY), .03, parent=b)
    lathe([(0, 0), (.22, 0), (.27, .05), (.31, .5), (.28, .5), (.24, .08), (0, .06)], mat(WHITE), (.95, -.5, 0), parent=g)
    cyl((.95, -.5, .4), .285, .02, mat('#c9853f', .15), 0, parent=g); torus((1.24, -.5, .27), .13, .035, mat(WHITE), (R(90), 0, 0), parent=g)
def ortho(g):
    b = group((.12, 0, .92), (0, R(38), R(-14)), .84, g); m = mat(WHITE, .35, 0, .5)
    el = [((.27, 0, .92), .5), ((-.27, 0, .92), .5), ((.27, 0, -.92), .5), ((-.27, 0, -.92), .5)] + [((0, 0, z / 10), .3) for z in range(-8, 9, 1)]
    blob(el, m, parent=b)
    for z, c in ((.1, CORAL), (-.13, '#ffe08a')): cyl((0, 0, z), .33 if z > 0 else .335, .24, mat(c, .75, 0, 0), .05, parent=b)
def skin(g):
    j = group((-.3, .2, 0), (0, 0, 0), 1.02, g)
    lathe([(0, 0), (.62, 0), (.7, .06), (.7, .56), (.66, .62), (.6, .62), (.58, .5), (0, .48)], mat(TEAL, .3, 0, .8), parent=j)
    for i, (r, z) in enumerate([(.42, .56), (.3, .7), (.17, .82)]): torus((.02 * i, 0, z), r, .13 - i * .012, mat('#fff7ea', .45, 0, .4), parent=j)
    ball((.03, 0, .84), .13, mat('#fff7ea', .45, 0, .4), (1, 1, 1.5), j)
    l = group((.72, -.42, .5), (R(64), R(8), R(24)), .8, g); cyl((0, 0, 0), .73, .22, mat(WHITE), .07, parent=l); cyl((0, 0, .115), .3, .02, mat(CORAL), .005, parent=l)
def dental(g):
    m = mat(WHITE, .16, 0, 1)
    b = group((-.1, .1, .92), (0, R(-5), R(18)), 1.02, g)
    el = [((x * .32, y * .26, .42), .55) for x in (-1, 1) for y in (-1, 1)] + [((0, 0, .1), .62), ((.3, 0, -.05), .5), ((-.3, 0, -.05), .5)]
    for s in (-1, 1):
        for i in range(6): el.append(((s * (.33 + i * .012), 0, -.25 - i * .12), .4 - i * .042))
    blob(el, m, .04, parent=b, smooth=8)
    t = group((.75, -.72, .1), (0, 0, R(14)), .84, g)
    box((0, 0, 0), (1.35, .16, .12), mat(CORAL), .055, parent=t); box((-.92, 0, 0), (.6, .1, .08), mat(CORAL), .035, parent=t); box((-1.26, 0, .0), (.42, .2, .1), mat(WHITE), .045, parent=t)
    for i in range(5):
        for k in range(3): box((-1.42 + i * .08, -.055 + k * .055, .14), (.06, .045, .2), mat([WHITE, '#7cc7ff', WHITE][k], .6), .015, parent=t)
def physio(g):
    ball((-.28, .5, .9), .9, mat('#4b46c8', .42, 0, .35), parent=g)
    for i in range(-3, 4):
        z = i * .2; r = math.sqrt(max(.9 ** 2 - z * z, 0)); torus((-.28, .5, .9 + z), r - .004, .022, mat('#5f5ae0', .42), parent=g)
    d = group((.38, -.62, .37), (0, 0, R(-20)), 1, g); rub = mat(NAVY, .5, 0, .2)
    cyl((0, 0, 0), .085, 1, mat('#d7dee6', .2, 1, 0), .01, (0, R(90), 0), d)
    for s in (-1, 1):
        cyl((s * .52, 0, 0), .37, .3, rub, .06, (0, R(90), 0), d, v=6); cyl((s * .7, 0, 0), .2, .04, mat(CORAL), .012, (0, R(90), 0), d)

# ───────── small things for the visit and booking pages
def clock(g):
    c = group((0, 0, 1.05), (R(82), 0, R(-14)), 1, g)
    cyl((0, 0, 0), 1.02, .26, mat(NAVY, .3, 0, .7), .07, parent=c, v=96); cyl((0, 0, .125), .88, .03, mat(WHITE, .5, 0, .2), .01, parent=c, v=96)
    for i in range(12): a = i * math.pi / 6; box((.74 * math.sin(a), .74 * math.cos(a), .15), (.05, .17 if i % 3 == 0 else .09, .02), mat(NAVY), .01, (0, 0, -a), c)
    for a, l, w, col, z in ((R(240), .48, .085, NAVY, .17), (0, .66, .06, NAVY, .19)): box((math.sin(a) * l / 2, math.cos(a) * l / 2, z), (w, l, .025), mat(col), .012, (0, 0, -a), c)
    cyl((0, 0, .2), .075, .05, mat(CORAL), .015, parent=c)
def tests(g):
    wood = mat(WHITE, .4); box((0, 0, .09), (2.1, .62, .18), wood, .05, parent=g); box((0, 0, .82), (2.1, .62, .1), wood, .04, parent=g)
    for s in (-1, 1): box((s * .98, 0, .48), (.12, .5, .8), wood, .03, parent=g)
    for i, (cap, liq, h) in enumerate([(CORAL, '#a3142a', .8), (SUN, '#e8a713', .55), ('#7b5bd6', '#8f1226', .7), ('#46b7a8', '#c23a4c', .5)]):
        x = -.68 + i * .455
        cyl((x, 0, .2 + h / 2), .125, h, mat(liq, .15, 0, .8), .04, parent=g); cyl((x, 0, .78), .15, 1.18, mat('#eaf6ff', .03, 0, 1, .96), .05, parent=g); cyl((x, 0, 1.46), .175, .32, mat(cap), .04, parent=g)
def pay(g):
    for i in range(5): cyl((-.52 + .02 * (i % 2), .1, .06 + i * .115), .42, .105, mat('#e9b43a', .22, 1, 0), .02, (0, 0, i), g)
    c = group((-.5, .08, .64), (0, 0, R(10)), 1, g); torus((0, 0, -.004), .3, .016, mat('#c98f1c', .3, 1, 0), parent=c)
    cyl((.12, -.62, .06), .42, .11, mat('#e9b43a', .22, 1, 0), .02, parent=g)
    r = group((.62, .34, .02), (R(-8), 0, R(-10)), 1, g); box((0, 0, .85), (.86, .035, 1.7), mat(WHITE, .8, 0, 0), .008, parent=r)
    for i, w in enumerate((.5, .62, .56, .62, .4)): box((-.31 + w / 2, -.022, 1.42 - i * .19), (w, .012, .055), mat(NAVY, .7), .003, parent=r)
    box((.14, -.022, .34), (.36, .012, .13), mat(CORAL, .6), .003, parent=r)
def book(g):
    c = group((-.2, .2, 0), (R(-14), 0, R(12)), 1, g)
    box((0, 0, .85), (1.75, .09, 1.6), mat(WHITE, .6, 0, .1), .03, parent=c); box((0, -.03, 1.5), (1.75, .1, .34), mat(CORAL), .03, parent=c)
    for i in range(5): torus((-.62 + i * .31, 0, 1.68), .075, .022, mat(NAVY, .3), (0, R(90), 0), parent=c)
    for y in range(4):
        for x in range(6): on = (x, y) == (3, 1); box((-.65 + x * .26, -.055, 1.12 - y * .26), (.17, .02, .17), mat(SUN if on else '#c9d6e4', .6, 0, 0), .03, parent=c)
    ball((.13, -.1, .86), .085, mat(CORAL), (1, .4, 1), c)
    t = group((.95, -.5, 0), (R(-16), 0, R(-16)), 1, g); box((0, 0, .5), (.68, .03, .98), mat('#fff0c4', .8, 0, 0), .006, parent=t); text('14', (0, -.022, .55), .46, mat(NAVY, .7), parent=t); box((0, -.02, .22), (.5, .01, .02), mat(NAVY, .8), .001, parent=t)
def street(g):
    # the clinic, its step-free door, a neem, and an auto that has just stopped
    box((0, .2, .05), (6.2, 3.6, .1), mat('#1a9384', .8, 0, 0), .05, parent=g); box((0, -1.1, .1), (6.2, 1, .03), mat(NAVY, .85, 0, 0), .01, parent=g)
    for i in range(7): box((-2.7 + i * .9, -1.1, .122), (.42, .07, .01), mat('#ffe9a8', .8, 0, 0), .002, parent=g)
    b = group((.3, .85, .1), (0, 0, 0), 1, g)
    box((0, 0, .95), (3.1, 1.6, 1.9), mat(WHITE, .6, 0, .1), .06, parent=b); box((0, -.03, 1.9), (3.3, 1.78, .3), mat(CORAL, .45), .06, parent=b)
    box((0, -.93, 1.42), (1.7, .06, .3), mat(NAVY, .4), .04, parent=b); text('TASALLI', (0, -.975, 1.42), .22, mat(WHITE, .6), parent=b)
    box((0, -.8, .58), (.72, .05, 1.14), mat(NAVY, .15, 0, 1), .03, parent=b)
    for s in (-1, 1):
        box((s * 1.03, -.8, .82), (.68, .05, .62), mat('#8fd3ff', .1, 0, 1), .03, parent=b); box((s * 1.03, -.83, .82), (.04, .04, .62), mat(WHITE), .005, parent=b)
        box((s * 1.03, -.88, .46), (.78, .16, .08), mat(SUN), .02, parent=b)
        for k in range(4): ball((s * 1.03 - .27 + k * .18, -.9, .58), .1, mat('#4fae5b', .8, 0, 0), parent=b)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -1.08, .02)); r = bpy.context.object; r.scale = (.95, .55, .06); fin(r, mat(SUN, .6), .02, parent=b)
    for x, y, h in ((-2.45, .9, 1.5), (2.65, 1.1, 1.15)):
        cyl((x, y, h / 2), .1, h, mat('#8a5a33', .8, 0, 0), .02, parent=g)
        for dx, dy, dz, r2 in ((0, 0, .35, .6), (.32, -.12, .05, .42), (-.34, .05, .1, .44), (.05, -.3, .1, .4)): ball((x + dx, y + dy, h + dz), r2, mat('#58bf6c', .75, 0, 0), parent=g)
    a = group((-1.55, -1.02, .12), (0, 0, R(4)), .95, g); ye = mat(SUN, .3, 0, .8); gr = mat('#1f7f46', .3, 0, .8)
    box((.02, 0, .4), (1.3, .72, .34), gr, .1, parent=a); box((.55, 0, .52), (.34, .6, .46), gr, .12, parent=a)
    box((-.1, 0, 1.12), (1.15, .76, .14), ye, .07, parent=a); box((-.62, 0, .82), (.1, .7, .6), ye, .04, parent=a)
    for s in (-1, 1): box((.42, s * .33, .85), (.05, .05, .5), ye, .01, (0, R(-14), 0), a)
    box((.5, 0, .9), (.03, .6, .4), mat('#cfeaff', .05, 0, 1, .7), .01, (0, R(-14), 0), a); box((-.25, 0, .64), (.46, .6, .16), mat(CORAL), .05, parent=a)
    for x, y in ((-.38, -.34), (-.38, .34), (.58, 0)): cyl((x, y, .17), .17, .11, mat('#1a1d22', .7), .03, (R(90), 0, 0), a); cyl((x, y - .06, .17), .08, .02, mat('#d7dee6', .2, 1), .005, (R(90), 0, 0), a)
    ball((.74, 0, .52), .08, mat('#fff6c9', .1, 0, 1, 0, 1.5), parent=a)
def parade(g):
    for i, f in enumerate((general, child, women, ortho, skin, dental, physio)): f(group(((i - 3) * 2.55, (i % 2) * .55, 0), (0, 0, 0), 1, g))

SHOTS = {n: (globals()[n], 900, 900, 3.15, (.18, 0, .8)) for n in ('general', 'child', 'women', 'ortho', 'skin', 'dental', 'physio', 'clock', 'tests', 'pay', 'book')}
SHOTS['street'] = (street, 1500, 1100, 7.5, (0, .1, .75))
SHOTS['parade'] = (parade, 1600, 400, 19.2, (.25, 0, .8))
ELEV = {'street': 30, 'parade': 12}

def shoot(name):
    _m.clear(); sc = reset(); f, w, h, span, c = SHOTS[name]; f(group())
    bpy.ops.mesh.primitive_plane_add(size=60); fl = bpy.context.object; fl.is_shadow_catcher = True
    k = max(span / 2.8, 1)
    def area(p, e, s, col):
        l = bpy.data.lights.new('a', 'AREA'); l.energy = e * k * k; l.size = s * k; l.color = col
        o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = Vector(p) * k + Vector((c[0], 0, 0)); o.rotation_euler = (Vector((c[0], 0, .7)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    area((-3.2, -2.6, 4.6), 205, 1.5, (1, .95, .87)); area((3.6, -2.4, 2.4), 48, 3, (.86, .93, 1)); area((1.5, 3.5, 3.4), 120, 2, (1, .9, .8))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co
    cam.lens = 70; cam.sensor_width = 36; cam.sensor_fit = 'HORIZONTAL'
    d = span / 2 / math.tan(cam.angle / 2); e = R(ELEV.get(name, 21)); az = R(-90 + (16 if name == 'street' else 10 if name != 'parade' else 0)); t = Vector(c)
    co.location = t + Vector((math.cos(az) * math.cos(e), math.sin(az) * math.cos(e), math.sin(e))) * d
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = int(arg('scale', '100'))
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('done', name, flush=True)
for n in arg('only', ','.join(SHOTS)).split(','): shoot(n)
