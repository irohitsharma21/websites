# Raizada Kidwai & Bhalla: one still life for every inner page, in the light of the title page.
# Seven briefs with the thing each is about, the clerk's shelf, the clerk's desk, the diary, the notice, the door.
# (door.png is trimmed afterwards to 1330 x 1300 from its top left + 50 px, where the door ends.)
# Modelled from primitives; the only file loaded is this site's own Newsreader (SIL OFL).
#   node scripts/blender.mjs apps/lawfirm/blender/desk.py -- --only shelf,door [--scale 100] [--samples 56]
import bpy, sys, math, os, random
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d): return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../assets-src/img', arg('out', 'still')); os.makedirs(OUT, exist_ok=True)
FONTS = os.path.join(HERE, '../assets-src/fonts')
R = math.radians
BUFF, GREEN, PINK, BLUE, YELL, KRAFT, GREY = '#b98f50', '#7b947a', '#c48d85', '#758aa3', '#cbac5c', '#a57a45', '#98958a'
PAPER, INK, RED, OX = '#efe7d6', '#1a1412', '#a5182a', '#4a0a13'

def srgb(h):
    h = h.lstrip('#'); f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
def reset(film=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'METAL'
    sc.cycles.device = 'GPU'; sc.cycles.samples = int(arg('samples', '56')); sc.cycles.use_denoising = True
    sc.render.film_transparent = film; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if film else 'RGB'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (1, .86, .74, 1); bg.inputs[1].default_value = .3
    return sc
_m = {}
def mat(c, rough=.7, metal=0, coat=0, grain=0, wood=False, trans=0):
    k = (c, rough, metal, coat, grain, wood, trans)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    def s(n, v):
        if n in b.inputs: b.inputs[n].default_value = v
    s('Base Color', srgb(c)); s('Roughness', rough); s('Metallic', metal); s('Coat Weight', coat); s('Coat Roughness', .12); s('Transmission Weight', trans)
    if grain or wood:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); no = nt.nodes.new('ShaderNodeTexNoise'); ra = nt.nodes.new('ShaderNodeValToRGB'); bu = nt.nodes.new('ShaderNodeBump')
        mp.inputs['Scale'].default_value = (1.2, 14, 14) if wood else (1, 1, 1)
        no.inputs['Scale'].default_value = 2.4 if wood else 70; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .62
        if wood: no.inputs['Distortion'].default_value = .9
        c0 = srgb(c); k0, k1 = (.45, 1.5) if wood else (1 - grain, 1 + grain)
        ra.color_ramp.elements[0].position = .32; ra.color_ramp.elements[1].position = .7
        ra.color_ramp.elements[0].color = tuple(x * k0 for x in c0[:3]) + (1,); ra.color_ramp.elements[1].color = tuple(min(1, x * k1) for x in c0[:3]) + (1,)
        bu.inputs['Strength'].default_value = .16 if wood else .06
        L = nt.links.new; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], no.inputs['Vector']); f = no.outputs[0]
        L(f, ra.inputs[0]); L(ra.outputs[0], b.inputs['Base Color']); L(f, bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
    _m[k] = m; return m
def fin(o, m, bevel=0, seg=3, parent=None, sub=0):
    o.data.materials.clear(); o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = R(40)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    for p in o.data.polygons: p.use_smooth = True
    if not sub: o.modifiers.new('n', 'WEIGHTED_NORMAL')
    if parent: o.parent = parent
    return o
def box(p, s, m, bevel=.006, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return fin(o, m, bevel, parent=parent)
def cyl(p, r, h, m, bevel=.01, rot=(0, 0, 0), parent=None, r2=None, v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot); return fin(bpy.context.object, m, bevel, parent=parent)
def ball(p, r, m, s=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, radius=r, location=p); o = bpy.context.object; o.scale = s; return fin(o, m, parent=parent)
def torus(p, R1, r, m, rot=(0, 0, 0), s=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1, minor_radius=r, major_segments=72, minor_segments=20, location=p, rotation=rot); o = bpy.context.object; o.scale = s; return fin(o, m, parent=parent)
def lathe(prof, m, p=(0, 0, 0), rot=(0, 0, 0), parent=None):
    n = 72; vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    return fin(o, m, parent=parent, sub=1)
def tube(pts, r, m, parent=None, cyclic=False, flat=None):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.resolution_u = 20; cu.use_fill_caps = True
    if flat: cu.extrude = flat; cu.bevel_depth = .002
    else: cu.bevel_depth = r; cu.bevel_resolution = 6
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for q, a in zip(sp.points, pts): q.co = (*a, 1)
    sp.use_endpoint_u = not cyclic; sp.use_cyclic_u = cyclic; sp.order_u = 4
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); cu.materials.append(m); o.parent = parent; return o
def text(t, p, size, m, rot=(0, 0, 0), parent=None, depth=.0008, it=False, align='LEFT', space=1):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = t; cu.size = size; cu.extrude = depth; cu.align_x = align; cu.space_character = space
    cu.font = bpy.data.fonts.load(os.path.join(FONTS, 'Newsreader-Italic.ttf' if it else 'Newsreader-Roman.ttf'), check_existing=True)
    o = bpy.data.objects.new('x', cu); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; cu.materials.append(m); o.parent = parent; return o
def group(p=(0, 0, 0), rot=(0, 0, 0), s=1, parent=None):
    o = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; o.scale = (s, s, s); o.parent = parent; return o

BRASS = lambda: mat('#d3a03c', .2, 1)
def wax(p, parent, r=.13):
    rnd = random.Random(4); n = 96; prof = [(0, .034), (.62, .034), (.68, .05), (.86, .05), (1, .022), (1.02, 0)]
    vs = []; ph = [rnd.random() * 6 for _ in range(4)]
    for q, z in prof:
        for i in range(n):
            a = 2 * math.pi * i / n; w = 1 + q * (.07 * math.sin(3 * a + ph[0]) + .045 * math.sin(5 * a + ph[1]) + .02 * math.sin(9 * a + ph[2]))
            vs.append((r * q * w * math.cos(a), r * q * w * math.sin(a), z * r / .13))
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    me = bpy.data.meshes.new('w'); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new('w', me); bpy.context.collection.objects.link(o); o.location = p
    fin(o, mat('#8f1020', .28, 0, .6), parent=parent, sub=1); text('&', (p[0] - .003, p[1] - .055 * r / .13, p[2] + .034 * r / .13), .17 * r / .13, mat('#a51a2c', .3, 0, .5), parent=parent, depth=.008, it=True, align='CENTER')
def brief(g, cover, name=None, W=1.7, D=1.25, T=.16, tape=True, seal=True, label=True):
    """A court brief lying flat, its top board at z = T."""
    c = mat(cover, .78, 0, 0, .12); pg = mat(PAPER, .95)
    box((0, 0, .008), (W, D, .016), c, .005, parent=g); box((0, 0, T - .008), (W, D, .016), c, .005, parent=g)
    n = max(4, int(T / .02)); rnd = random.Random(int(T * 1000) + len(cover) + ord(cover[2]))
    for i in range(n):
        z = .016 + (T - .032) * (i + .5) / n; box((rnd.uniform(-.008, .008) - .006, rnd.uniform(-.006, .006), z), (W - .06, D - .05, (T - .032) / n * .86), pg, .002, parent=g)
    if label:
        box((-.24, .27, T + .002), (.98, .42, .004), mat('#f4eee0', .85), .001, parent=g)
        for w, h, a in ((.92, .003, .18), (.92, .003, -.18)): box((-.24, .27 + a, T + .005), (w, h, .001), mat(INK, .8), 0, parent=g)
        text('Raizada Kidwai & Bhalla', (-.67, .355, T + .005), .062, mat('#6b0f1a', .8), parent=g)
        if name:
            for i, ln in enumerate(name.split('\n')): text(ln, (-.67, .25 - i * .1, T + .005), .108, mat(INK, .8), parent=g)
    if tape:
        t = mat(RED, .75, 0, 0, .15); w = .07
        box((0, -.2, T + .004), (W + .02, w, .006), t, .002, parent=g); box((.42, 0, T + .006), (w, D + .02, .006), t, .002, parent=g)
        for s in (-1, 1): box((s * (W / 2 + .006), -.2, T / 2), (.006, w, T + .008), t, .002, parent=g); box((.42, s * (D / 2 + .006), T / 2), (w, .006, T + .008), t, .002, parent=g)
        if seal: wax((.42, -.2, T + .008), g)
def pen(p, rot, parent, s=1):
    g = group(p, rot, s, parent); la = mat('#101013', .14, 0, 1); go = BRASS(); X = (0, R(90), 0)
    cyl((0, 0, 0), .036, .42, la, .006, X, g, .033); cyl((.36, 0, 0), .043, .32, la, .01, X, g); ball((.52, 0, 0), .043, la, parent=g); cyl((.205, 0, 0), .045, .022, go, .004, X, g)
    cyl((-.27, 0, 0), .033, .13, la, .004, X, g, .026); cyl((-.21, 0, 0), .036, .014, go, .002, X, g)
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=.024, radius2=.001, depth=.15, location=(-.405, 0, 0), rotation=(0, R(-90), 0)); o = bpy.context.object; o.scale = (.4, 1, 1); fin(o, go, parent=g)
    box((.36, 0, .05), (.24, .02, .008), go, .003, parent=g)
def stamp(p, parent, s=1, handle='#1c0f0a'):
    parent = group(p, (0, 0, 0), s, parent); p = (0, 0, 0)
    lathe([(0, 0), (.2, 0), (.216, .018), (.216, .07), (.195, .092), (.12, .112), (.08, .155), (.07, .215), (.086, .24), (.086, .262), (0, .262)], BRASS(), p, parent=parent)
    lathe([(0, .262), (.074, .262), (.068, .33), (.09, .415), (.128, .51), (.143, .595), (.125, .67), (.078, .725), (0, .742)], mat(handle, .3, 0, .7), p, parent=parent)
def sheet(p, rot, parent, w=.95, h=1.34, seal=True, seed=1, col='#f6f1e6'):
    g = group(p, rot, 1, parent); rnd = random.Random(seed); box((0, 0, .003), (w, h, .005), mat(col, .9), .001, parent=g)
    ink = mat('#5b524c', .9); box((-w / 2 + .12, 0, .0062), (.004, h, .001), mat('#a34a50', .9), 0, parent=g); box((.04, h / 2 - .13, .0062), (.42, .016, .001), ink, 0, parent=g)
    y = h / 2 - .25; i = 0
    while y > -h / 2 + .32:
        L = (w - .28) * (rnd.uniform(.4, .6) if i % 6 == 5 else rnd.uniform(.93, 1)); box((-w / 2 + .17 + L / 2, y, .0062), (L, .009, .001), ink, 0, parent=g); y -= .052 if i % 6 != 5 else .085; i += 1
    if seal: torus((w / 2 - .26, -h / 2 + .2, .0064), .085, .005, mat(RED, .8), s=(1, 1, .2), parent=g); torus((w / 2 - .26, -h / 2 + .2, .0064), .066, .0025, mat(RED, .8), s=(1, 1, .2), parent=g)
    return g
def specs(p, rot, parent, s=1):
    g = group(p, rot, s, parent); m = mat('#20120c', .2, 0, .9)
    for k in (-1, 1):
        torus((k * .235, 0, .19), .185, .02, m, (R(82), 0, 0), (1, 1, 1), g); cyl((k * .235, 0, .19), .178, .006, mat('#ffffff', .02, 0, 0, trans=1), 0, (R(82), 0, 0), g)
        tube([(k * .42, 0, .25), (k * .44, .1, .25), (k * .43, .5, .2), (k * .41, .74, .05), (k * .4, .8, .02)], .015, m, g)
    tube([(-.06, 0, .22), (-.03, -.01, .26), (.03, -.01, .26), (.06, 0, .22)], .017, m, g)

# ── the seven briefs, each with the thing it is about
def civil(g): brief(g, BUFF, 'Civil & commercial\ndisputes'); stamp((.66, .2, .16), g, .8); pen((-.3, -.44, .205), (0, 0, R(8)), g, .95)
def prop(g):
    brief(g, GREEN, 'Property\n& tenancy', seal=False); b = BRASS(); k = group((-.12, -.27, .19), (0, 0, R(12)), 1.15, g); torus((0, 0, .03), .13, .012, mat('#cfd3d6', .2, 1), (R(6), 0, 0), parent=k)
    for i, (a, m) in enumerate(((-28, b), (8, mat('#c9cdd2', .22, 1)), (40, b))):
        q = group((0, 0, .015 + i * .012), (0, 0, R(180 + a)), 1, k); torus((.22, 0, 0), .095, .026, m, parent=q); box((.52, 0, 0), (.42, .045, .03), m, .01, parent=q); cyl((.35, 0, 0), .04, .04, m, .008, parent=q)
        for j, h in enumerate((.09, .06, .1, .05)): box((.54 + j * .05, -.045, 0), (.032, h, .022), m, .003, parent=q)
def family(g):
    brief(g, PINK, 'Family &\nsuccession', seal=False); w = group((-.2, -.26, .17), (0, 0, R(-9)), 1, g)
    box((0, 0, .02), (.98, .46, .03), mat('#f3ecdc', .85, 0, 0, .05), .012, parent=w); box((0, .02, .04), (.98, .4, .02), mat('#f8f2e4', .85, 0, 0, .05), .008, parent=w); box((.1, 0, .053), (.055, .48, .006), mat(RED, .7), .001, parent=w); wax((.1, -.02, .054), w, .11); text('Will', (-.42, -.04, .051), .2, mat(INK, .8), parent=w, it=True)
    specs((.5, -.5, .17), (0, 0, R(-8)), g, .68)
def cheque(g):
    brief(g, BLUE, 'Cheque bounce\n& recovery', seal=False); c = group((-.12, -.27, .172), (0, 0, R(7)), 1, g); box((0, 0, .004), (1.18, .52, .006), mat('#dfe9dc', .8, 0, 0, .05), .001, parent=c)
    ink = mat('#3d4f45', .9)
    for y, L in ((.09, .78), (.0, .6)): box((-.52 + L / 2, y, .008), (L, .006, .001), ink, 0, parent=c)
    box((.42, .01, .008), (.26, .1, .001), mat('#f7f7ef', .8), 0, parent=c); text('₹', (.31, -.025, .009), .1, mat(INK, .9), parent=c); box((.36, -.15, .008), (.36, .005, .001), ink, 0, parent=c); box((-.1, -.21, .008), (.5, .022, .001), mat('#7e8f86', .9), 0, parent=c)
    text('RETURNED', (-.46, -.14, .0095), .125, mat(RED, .8), (0, 0, R(9)), c, .0006, space=1.05); pen((.12, -.5, .215), (0, R(4), R(16)), g, .95)
def consumer(g):
    brief(g, YELL, 'Consumer\ncomplaints', seal=False); b = group((-.36, -.4, .16), (0, 0, R(-10)), .84, g); k = mat('#ad8150', .85, 0, 0, .14)
    box((0, 0, .15), (.66, .46, .3), k, .008, parent=b); box((0, 0, .303), (.1, .47, .004), mat('#d9bd86', .35), .001, parent=b); box((0, -.232, .22), (.1, .004, .17), mat('#d9bd86', .35), .001, parent=b); box((.19, -.233, .13), (.18, .004, .13), mat('#f6f1e6', .8), .001, parent=b)
    r = group((.36, -.36, .17), (0, 0, R(18)), 1, g); pts = [(0, -.38, .006), (0, -.1, .006), (0, .15, .01), (0, .3, .05), (0, .33, .12), (0, .27, .15), (0, .22, .11), (0, .26, .07)]
    o = tube(pts, 0, mat('#f7f3ea', .9), r, flat=.13); o.data.twist_mode = 'Z_UP'
    for sp in o.data.splines:
        for q in sp.points: q.tilt = R(90)
def company(g):
    brief(g, KRAFT, 'Company\n& contracts', seal=False)
    for i, (x, y, z, L) in enumerate(((-.2, -.18, .235, 1.05), (-.16, -.36, .235, .98), (-.2, -.27, .365, 1.0))):
        q = group((x, y, z), (0, 0, R((3, -4, 6)[i])), 1, g); cyl((0, 0, 0), .078, L, mat('#f2ead8', .85, 0, 0, .05), .004, (0, R(90), 0), q)
        for s in (-1, 1): cyl((s * L / 2, 0, 0), .045, .012, mat('#8d8270', .9), .001, (0, R(90), 0), q)
        torus((.06, 0, 0), .081, .014, mat(RED, .6), (0, R(90), 0), (1, 1, 1.8), q)
    cl = group((.52, -.36, .17), (0, 0, R(-30)), 1, g); lathe([(0, 0), (.13, 0), (.14, .02), (.12, .07), (.05, .1), (.045, .14), (.08, .19), (.07, .24), (0, .26)], BRASS(), parent=cl)
def employ(g):
    brief(g, GREY, 'Employment', seal=False); c = group((-.3, -.3, .175), (0, 0, R(-10)), 1.1, g); box((0, 0, .008), (.62, .4, .014), mat('#f5f3ee', .3, 0, .6), .006, parent=c); box((0, .155, .017), (.62, .09, .003), mat('#6b0f1a', .4), .001, parent=c)
    box((-.19, -.04, .017), (.17, .21, .003), mat('#c9c4b8', .6), .001, parent=c); ball((-.19, -.01, .018), .042, mat('#8b8578', .7), (1, 1, .1), c); ball((-.19, -.105, .018), .07, mat('#8b8578', .7), (1, .6, .08), c)
    for i, L in enumerate((.26, .2, .24)): box((.02 + L / 2 - .05, .05 - i * .07, .017), (L, .018, .002), mat('#6f675e', .8), 0, parent=c)
    box((-.35, 0, .02), (.1, .06, .02), mat('#cfd3d6', .2, 1), .006, parent=c); tube([(-.38, 0, .02), (-.5, .02, .02), (-.52, .17, .02), (-.2, .27, .03), (.3, .3, .03), (.72, .42, .02), (.98, .2, .02), (.8, -.12, .02), (.42, -.16, .02), (.36, .06, .035), (.62, .14, .05), (.9, -.02, .03)], .02, mat('#7a1220', .7), c)

# ── pages
def shelf(g):
    rnd = random.Random(11); wood = mat('#5a2f1a', .42, 0, .25, 0, True); box((0, .1, -.06), (15, 1.5, .12), wood, .02, parent=g)
    x = -7.3; cols = [BUFF, KRAFT, GREEN, BUFF, PINK, KRAFT, BLUE, BUFF, YELL, KRAFT, GREY]; i = 0
    while x < 7.3:
        T = rnd.uniform(.2, .44); H = rnd.uniform(1.42, 1.66); D = 1.05; out = -.42 if abs(x - .55) < .24 and not any(o.get('out') for o in bpy.data.objects) else rnd.uniform(-.03, .03); lean = R(rnd.uniform(-1.4, 1.4))
        q = group((x + T / 2, .1 + out, 0), (0, lean, 0), 1, g)
        if out < -.3: q['out'] = 1
        c = mat(cols[i % len(cols)], .8, 0, 0, .14)
        for s in (-1, 1): box((s * (T / 2 - .009), 0, H / 2), (.018, D, H), c, .004, parent=q)
        n = int(T / .03)
        if rnd.random() < .72 or out < -.3: box((0, -D / 2 + .004, H / 2), (T, .018, H), c, .004, parent=q)
        for k in range(n): box((-T / 2 + .018 + (T - .036) * (k + .5) / n, .02 + rnd.uniform(-.012, .012), H / 2 - .03), ((T - .036) / n * .84, D - .07, H - .1 + rnd.uniform(-.02, .02)), mat(PAPER, .95), .002, parent=q)
        t = mat(RED, .75, 0, 0, .15)
        for z in ((.32, .72) if i % 3 else (.5,)): box((0, 0, H * z), (T + .016, D + .02, .055), t, .003, parent=q)
        if i % 2 == 0 or out < -.3:
            box((0, -D / 2 - .02, H * .56), (min(T * .74, .26), .012, .34), mat('#f4eee0', .85), .002, parent=q)
            for k in range(3): box((0, -D / 2 - .028, H * .56 + .08 - k * .07), (min(T * .5, .18), .003, .012), mat('#4a3f3a', .9), 0, parent=q)
        x += T + rnd.uniform(.012, .035); i += 1
def bell(g):
    b = group((-.2, .1, 0), (0, 0, R(10)), 1, g); lea = mat('#3b1a12', .5, 0, .2, .2)
    box((0, 0, .02), (2.3, 1.5, .04), lea, .015, parent=b)
    for s in (-1, 1):
        for k in range(4): box((s * (.56 - k * .006), 0, .06 + k * .02), (1.08 - k * .012, 1.42, .018), mat('#f1ead9', .92), .006, parent=b)
        for i in range(17): box((s * .56, .56 - i * .072, .1305), (.98, .003, .001), mat('#9fb0c4', .9), 0, parent=b)
        for w, x0 in ((.004, .2), (.004, .78)): box((s * x0, 0, .1305), (w, 1.34, .001), mat('#b5545c', .9), 0, parent=b)
    ink = mat('#26324f', .9); rnd = random.Random(3)
    for i in range(9): L = rnd.uniform(.28, .5); box((-.76 + L / 2 + .02, .585 - i * .072 - .008, .131), (L, .013, .001), ink, 0, parent=b); box((-.92, .585 - i * .072 - .008, .131), (.09, .013, .001), ink, 0, parent=b)
    for i in range(5): L = rnd.uniform(.28, .5); box((.24 + L / 2, .585 - i * .072 - .008, .131), (L, .013, .001), ink, 0, parent=b)
    pen((.55, -.22, .19), (0, R(3), R(-32)), b, 1.15)
    c = group((1.32, -.62, 0), (0, 0, 0), 1.25, g); lathe([(0, 0), (.36, 0), (.37, .03), (.33, .06), (0, .07)], mat('#1c0f0a', .3, 0, .7), parent=c); lathe([(.3, .09), (.305, .12), (.27, .25), (.17, .35), (.05, .385), (0, .387)], BRASS(), parent=c); cyl((0, 0, .41), .02, .06, BRASS(), .004, parent=c); lathe([(0, .42), (.045, .42), (.06, .44), (.045, .47), (0, .48)], BRASS(), parent=c)
def diary(g):
    d = group((-.35, .1, 0), (0, 0, R(9)), 1, g); box((0, 0, .1), (1.35, 1.75, .2), mat('#5c0d18', .45, 0, .25, .12), .03, parent=d); box((.02, 0, .1), (1.32, 1.7, .15), mat(PAPER, .95), .004, parent=d); text('Diary', (0, .3, .201), .3, BRASS(), parent=d, depth=.002, it=True, align='CENTER')
    for y in (.72, -.72): box((0, y, .201), (1.1, .008, .003), BRASS(), 0, parent=d)
    tube([(.1, -.84, .1), (.12, -1.0, .04), (.05, -1.2, .012), (.1, -1.32, .01)], 0, mat(RED, .6), d, flat=.03); pen((.02, -.28, .245), (0, 0, R(24)), d, 1.2)
    for x, y, s in ((.98, .52, 1), (1.3, -.32, 1)):
        c = group((x, y, 0), (0, 0, R(-25)), 1.25, g); w = mat('#f7f2e8', .2, 0, .8); lathe([(0, .02), (.2, .02), (.34, .05), (.36, .065), (.34, .07), (.19, .045), (0, .045)], w, parent=c); lathe([(0, .045), (.12, .045), (.15, .07), (.225, .28), (.215, .285), (.14, .09), (0, .08)], w, parent=c); cyl((0, 0, .235), .2, .006, mat('#8a4a1f', .1, 0, .6), 0, parent=c); torus((.25, 0, .18), .07, .016, w, (R(90), 0, 0), parent=c); torus((0, 0, .283), .22, .005, mat('#6b0f1a', .3), parent=c)
def seven(g):
    for i, (c, n) in enumerate(((BUFF, 'Civil & commercial'), (GREEN, 'Property'), (PINK, 'Family'), (BLUE, 'Cheque bounce'), (YELL, 'Consumer'), (KRAFT, 'Company'), (GREY, 'Employment'))): brief(group((-2.1 + i * .66, -.02 * i, .06), (0, R(-26), R(-3 + (i * 37 % 7))), 1, g), c, n, T=.13, seal=i == 6)
def notice(g): sheet((-.25, .1, 0), (0, 0, R(10)), g, 1.35, 1.8, False, 5); q = group((-.25, .1, 0), (0, 0, R(10)), 1, g); wax((.38, -.6, .008), q, .17); specs((.55, .15, .01), (0, 0, R(-160)), g, 1.35)
def door(g):
    wood = mat('#4a2414', .36, 0, .35, 0, True); W2 = mat('#3a1b0f', .4, 0, .3, 0, True); V = (R(90), 0, 0)
    box((0, .1, 0), (9, .2, 7), wood, .01, parent=g)
    for x in (-3.05, 3.05): box((x, -.02, 0), (.5, .12, 7), W2, .03, parent=g)
    for z in (1.95, -1.95): box((0, -.02, z), (5.8, .12, .42), W2, .03, parent=g)
    for z, s in ((1.66, .05), (-1.66, .05)): box((0, -.03, z), (5.5, .05, s), wood, .02, parent=g)
    p = group((0, -.06, .18), (0, 0, 0), 1, g); b = mat('#c9973a', .26, 1); box((0, 0, 0), (4.1, .09, 1.9), b, .035, parent=p); dk = mat('#2a1508', .6)
    for z in (.82, -.82): box((0, -.047, z), (3.78, .006, .012), dk, 0, parent=p)
    for x in (1.89, -1.89): box((x, -.047, 0), (.012, .006, 1.64), dk, 0, parent=p)
    for x in (-1.72, 1.72):
        for z in (-.66, .66): lathe([(.07, 0), (.066, .02), (.03, .035), (0, .037)], b, (x, -.045, z), V, p)
    text('Raizada Kidwai', (0, -.05, .22), .5, dk, V, p, .004, align='CENTER'); text('& Bhalla', (0, -.05, -.24), .5, dk, V, p, .004, align='CENTER'); text('Advocates & Solicitors', (0, -.05, -.6), .2, dk, V, p, .004, it=True, align='CENTER')
    k = group((0, 0, -1.28), (0, 0, 0), 1, g); lathe([(0, 0), (.24, 0), (.25, .03), (.18, .06), (.08, .09), (.07, .2), (.17, .28), (.21, .37), (.17, .46), (0, .5)], b, (0, -.02, 0), V, k)

P = lambda f: (f, 1100, 860, 2.62, (.02, -.06, .1), 52, -14)
SHOTS = {'civil-commercial-disputes': P(civil), 'property-tenancy': P(prop), 'family-succession': P(family), 'cheque-bounce-recovery': P(cheque), 'consumer-complaints': P(consumer), 'company-contracts': P(company), 'employment': P(employ),
  'shelf': (shelf, 1600, 340, 9.6, (0, 0, .72), 6, 0), 'bell': (bell, 1300, 860, 4.1, (.28, 0, .08), 40, -12), 'diary': (diary, 1200, 900, 3.6, (.22, -.02, .1), 44, -14), 'seven': (seven, 1500, 640, 5.7, (.1, 0, .32), 46, -6), 'notice': (notice, 1200, 950, 3.3, (.2, .02, .05), 48, -14), 'door': (door, 1500, 1400, 7.3, (0, 0, -.1), 4, -13)}
def shoot(name):
    _m.clear(); f, w, h, span, c, el, az = SHOTS[name]; opaque = name == 'door'; sc = reset(not opaque); f(group())
    if not opaque: bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -.12 if name == 'shelf' else 0)); bpy.context.object.is_shadow_catcher = True
    k = max(span / 2.6, .9)
    def lamp(kind, p, e, s, col, tgt=(0, 0, 0)):
        l = bpy.data.lights.new('a', kind); l.energy = e * k * k; l.color = col
        if kind == 'AREA': l.size = s * k
        else: l.spot_size = R(s); l.spot_blend = .7; l.shadow_soft_size = .16 * k
        o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = Vector(p) * k + Vector(c); o.rotation_euler = (Vector(c) + Vector(tgt) * k - o.location).to_track_quat('-Z', 'Y').to_euler()
    if opaque: lamp('SPOT', (-1.7, -2.0, 1.9), 520, 56, (1, .8, .55), (-.1, 0, 0)); lamp('AREA', (2.4, -2.6, .4), 26, 2, (1, .8, .66)); lamp('AREA', (0, -1.6, 2.2), 30, 1.4, (1, .85, .65))
    elif name == 'shelf': lamp('AREA', (-.8, -1.5, 1.25), 62, .8, (1, .82, .58)); lamp('AREA', (1.5, -1.6, .5), 16, 1, (1, .86, .74))
    else: lamp('SPOT', (-2.1, -.3, 2.5), 560, 60, (1, .83, .6)); lamp('AREA', (1.8, -2.2, 1.6), 38, 2, (1, .88, .8)); lamp('AREA', (.6, 2.4, 1.5), 60, 1.4, (1, .72, .5))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co; cam.lens = 75; cam.sensor_fit = 'HORIZONTAL'
    d = span / 2 / math.tan(cam.angle / 2); e, a = R(el), R(-90 + az); t = Vector(c); co.location = t + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * d
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = int(arg('scale', '100')); sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('done', name, flush=True)
for n in arg('only', ','.join(SHOTS)).split(','): shoot(n)
