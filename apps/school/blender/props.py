# The five card pictures and the loose pieces (clouds, kite, leaves), in the same made world as the campus.
#   node scripts/blender.mjs apps/school/blender/props.py -- --jobs bell,coins,form,zones,lamp [--scale .4 --samples 24]
import bpy, sys, os, math, random, time
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d): return argv[argv.index('--' + n) + 1] if ('--' + n) in argv else d
SCALE = float(arg('scale', '1')); SAMPLES = int(arg('samples', '72'))
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'assets-src', 'renders')

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); GROUPS.clear(); BAGS.clear(); CUR[0] = 'mid'; random.seed(4)
    FONT[0] = bpy.data.fonts.load(os.path.join(HERE, 'Parkinsans-ExtraBold.ttf'))
    import importlib, models; importlib.reload(models); return models

def look(loc, at_, lens=60, W=1200, H=800):
    s = bpy.context.scene; c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera = c
    c.location = loc; c.rotation_euler = (Vector(at_) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = lens
    s.render.resolution_x = int(W * SCALE); s.render.resolution_y = int(H * SCALE)
def area(loc, at_, size, watts, color='#ffffff'):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = watts; d.color = lin(color)[:3]
    o = bpy.data.objects.new('a', d); o.location = loc; o.rotation_euler = (Vector(at_) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o); return o
def sunlight(d, c, s, a):
    o = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    o.data.color = lin(c)[:3]; o.data.energy = s; o.data.angle = math.radians(a); bpy.context.scene.collection.objects.link(o)
def sky(c, s):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = lin(c); b.inputs[1].default_value = s
def sweep(color, depth=4, h=9, w=14):
    """A coloured studio sweep: floor turning up into a wall."""
    m = mat('sweep' + color, color, .8); pts = [(-8, 0)] + [(depth + 1.5 * math.sin(a), 1.5 - 1.5 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 14)] + [(depth + 1.5, h)]
    vs = []; fs = []
    for i, (y, z) in enumerate(pts):
        vs += [(-w, y, z), (w, y, z)]
        if i: fs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    put(m, vs, fs, True)

def bell(M, part):
    wall = mat('ywall', '#f6b21f', .85, bump=.2, bscale=6, var=.25, vscale=.8, var2='#e59a12')
    group('bg')
    plate(wall, rect(-8, 8, -8, 8), [arch(0, 3.7, -2.6, .55, 40)], 1.2, .7, .05)
    box(mat('niche', '#e08f10', .9), -4, 4, 2.6, 2.8, -6, 6); box(M.TRIM, -2.15, 2.15, .95, 2.5, -2.85, -2.6, .05)
    pts = [(1.98 * math.cos(a), 1.12, .55 + 1.98 * math.sin(a)) for a in np.linspace(0, math.pi, 40)]
    tube(M.TRIM, [(1.98, 1.12, -2.6)] + pts + [(-1.98, 1.12, -2.6)], .15, 12)
    box(M.WOOD, -2.2, 2.2, 1.35, 1.75, 1.72, 2.0, .05)
    group('bell')
    B = M.BRASS
    with at(0, 1.05 if False else 1.5, 1.0):
        lathe(B, [(.02, .30), (.1, .30), (.12, .22), (.3, .2), (.52, .08), (.64, -.12), (.68, -.5), (.74, -.95), (.9, -1.35), (1.16, -1.62), (1.22, -1.74), (1.16, -1.78), (1.05, -1.68), (.8, -1.4), (.62, -.9), (.55, -.3)], n=96)
        for z, r in ((-.2, .665), (-.3, .675), (-1.28, .87), (-1.38, .93)): lathe(B, [(r, z), (r + .03, z + .025), (r, z + .05)], n=96)
        tube(B, [(.13 * math.cos(a), 0, .45 + .2 * math.sin(a)) for a in np.linspace(-.5, math.pi + .5, 18)], .055, 10)
        tube(M.STEEL, [(0, 0, -.9), (0, 0, -1.8)], .05, 10); ball(M.BLACK, (0, 0, -1.88), .2, 28)
        tube(mat('rope', '#c9242f', .8), [(.03 * math.sin(k * .55), 0, -2.0 - k * .16) for k in range(24)], .055, 10)
    look((0, -9.2, -.35), (0, 0, -.35), 62); sunlight((.7, .9, -.75), '#ffe0ae', 4.2, 2.5); sky('#ffe7bd', .75); area((-3, -4, 3), (0, 1, 0), 2, 260, '#fff4da')

def rupee(m, x, y, z, s):
    """The rupee sign, raised on the coin."""
    with at(x, y, z, 0, s):
        t = .075
        def bar(pts): tube(m, [(a, b, .03) for a, b in pts], t, 8)
        bar([(-.42, .62), (.46, .62)]); bar([(-.42, .3), (.46, .3)])
        bar([(-.42, .62), (-.02, .62)] + [(-.02 + .32 * math.sin(a), .3 + .32 * math.cos(a)) for a in np.linspace(.2, math.pi, 10)] + [(-.4, -.02), (.3, -.66)])

def flatleaf(m, x, y, z, rz, s):
    vs = []; fs = []; n = 18
    for i in range(n + 1):
        t = i / n; w = .46 * math.sin(math.pi * t ** .78) ** .8 if t < .86 else .46 * .30 * ((1 - t) / .14) ** 1.6
        for q in np.linspace(-1, 1, 7): vs.append((q * w, t * 1.3 - .65, .03 + abs(q) ** 1.4 * .09 + .07 * math.sin(t * 3)))
    for i in range(n):
        for j in range(6): a = i * 7 + j; fs.append((a, a + 1, a + 8, a + 7))
    with at(x, y, z, rz, s): put(m, vs, fs, True); tube(M_RIB(), [(0, t * 1.3 - .65, .045 + .07 * math.sin(max(0, t) * 3)) for t in np.linspace(-.2, .92, 12)], .013, 6)
def M_RIB(): return mat('rib', '#e4efb0', .6)

def coins(M, part):
    sweep('#2f8f62')
    G = mat('gold', '#ffb63c', .24, metal=1.0, bump=.05, bscale=40)
    def stack(x, y, n):
        for i in range(n):
            jx, jy = random.uniform(-.05, .05), random.uniform(-.05, .05); z = i * .2; r = .82
            lathe(G, [(0, z), (r - .04, z), (r, z + .03), (r, z + .16), (r - .04, z + .19), (r - .12, z + .19), (r - .14, z + .165), (0, z + .165)], (x + jx, y + jy, 0), 72)
            for k in range(60):
                a = k * math.pi / 30; box(G, x + jx + r * math.cos(a) - .012, x + jx + r * math.cos(a) + .012, y + jy + r * math.sin(a) - .012, y + jy + r * math.sin(a) + .012, z + .04, z + .15, .003)
            if i == n - 1: rupee(G, x + jx, y + jy, z + .165, .5)
    xs = (-2.35, 0, 2.35)
    for x, n, t in zip(xs, (9, 5, 5), ('April', 'August', 'December')):
        stack(x, 0, n)
        with at(x, -1.55, 0): 
            box(M.TRIM, -.78, .78, -.06, .06, .0, .52, .04); text(M.NAVY, t, 0, -.075, .27, .34, .01)
    lathe(G, [(0, 0), (.78, 0), (.82, .03), (.82, .16), (.78, .19), (.7, .19), (.68, .165), (0, .165)], (1.2, -1.0 - 1.2, 0), 72) if False else None
    look((-1.1, -10.6, 4.7), (0, -.3, .62), 50); sunlight((.75, .7, -.8), '#fff0cf', 3.6, 3); sky('#fff0d2', .8); area((3, -5, 5), (0, 0, 1), 3, 420, '#ffe9c4'); area((-5, -4, 2.5), (0, 0, .6), 3, 260, '#ffdca8')

def form(M, part):
    sweep('#c7202f', 20)
    P = mat('paper', '#fffdf6', .9); INK = mat('ink', '#c4cfe8', .9); TK = mat('tick', '#1f8a5a', .5)
    R = Matrix.Translation((-.35, 0, .05)) @ Matrix.Rotation(-.16, 4, 'Z')
    with at(m=R):
        box(M.WOOD, -1.75, 1.75, -2.4, 2.4, 0, .1, .05); box(P, -1.55, 1.55, -2.2, 2.05, .1, .125, .005)
        with at(0, 0, 0, .018): box(P, -1.55, 1.55, -2.2, 2.05, .125, .14, .005)
        box(M.STEEL, -.62, .62, 1.95, 2.35, .1, .26, .06); tube(M.STEEL, [(-.35, 2.3, .28), (-.35, 2.6, .32), (.35, 2.6, .32), (.35, 2.3, .28)], .05, 10)
        text(M.NAVY, 'Admission form', -1.3, 1.55, .142, .33, .002, rz=0, flat=True, align='LEFT')
        for i in range(4):
            y = .95 - i * .75
            box(M.NAVY, -1.32, -.88, y - .22, y + .22, .14, .15, .004); box(P, -1.27, -.93, y - .17, y + .17, .15, .156, .003)
            tube(TK, [(-1.24, y + .02, .19), (-1.1, y - .14, .19), (-.78, y + .3, .19)], .045, 10)
            box(INK, -.6, [1.2, .75, 1.05, .6][i], y + .03, y + .13, .14, .146, .003); box(INK, -.6, [.6, .95, .3, .85][i], y - .16, y - .07, .14, .146, .003)
    a = -.5
    with at(1.75, -.7, .16, a):  # pencil, hexagonal
        def hexa(m, y0, y1, r0, r1): tube(m, [(0, y0, 0), (0, y1, 0)], [r0, r1], 6, smooth=False)
        hexa(M.SUN, -1.35, 1.6, .17, .17); hexa(mat('cedar', '#e2b27c', .7), -1.8, -1.35, .055, .17); hexa(M.BLACK, -1.95, -1.8, .004, .055)
        tube(M.STEEL, [(0, 1.6, 0), (0, 1.86, 0)], .175, 24); tube(mat('rubber', '#ef8f8f', .7), [(0, 1.86, 0), (0, 2.1, 0)], .16, 24)
    flatleaf(mat('lfa', '#7cb342', .5), -2.85, 1.35, 0, .7, .85); flatleaf(mat('lfb', '#ffc02e', .5), -2.95, -1.5, 0, -.9, .7); flatleaf(mat('lfa', '#7cb342', .5), 3.0, 1.6, 0, -.6, .75)
    look((.1, -5.4, 8.2), (.1, -.05, 0), 47); sunlight((.8, .5, -.8), '#fff0d2', 5.0, 2); sky('#fff1ec', .85)

def zones(M, part):
    sweep('#4aa8ef', 20)
    # a round model of the town: three rings, 4, 8 and 12 km, with the school in the middle
    cols = ['#f7e3b0', '#a9d468', '#7cc04f']
    for i, r in enumerate((4.3, 3.05, 1.75)[::1]):
        z = .16 * (i + 1); lathe(mat(f'ring{i}', cols[2 - i], .85, bump=.3, bscale=5), [(0, z), (r - .05, z), (r, z - .05), (r, 0)], n=120)
        lathe(M.TRIM, [(r - .02, z - .02), (r + .02, z + .02), (r - .02, z + .05), (r - .1, z + .02)], n=120)
    # roads out of the middle
    for a in (.35, 2.5, 4.35):
        with at(0, 0, 0, a):
            for i, (x0, x1) in enumerate(((3.05, 4.28), (1.75, 3.03), (.5, 1.73))): box(M.ROAD, x0, x1, -.24, .24, .16 * (i + 1) - .05, .16 * (i + 1) + .012, .004); [box(M.CHALK, x0 + .1 + k * .32, x0 + .25 + k * .32, -.012, .012, .16 * (i + 1) + .012, .16 * (i + 1) + .018, .001) for k in range(int((x1 - x0) / .33))]
    with at(0, .2, .48, .0, .115): M.wing(-1); M.wing(1); M.tower()
    LAB = [(1.25, -1.2), (2.05, -2.15), (2.75, -3.15)]
    rng = random.Random(3); C = ['#f2d3a4', '#e98b6d', '#bfe0ee', '#fff1cf', '#f0c03a', '#d9c3e0']
    for k in range(46):
        a = rng.uniform(0, 6.28); r = rng.choice([rng.uniform(2.0, 2.85), rng.uniform(3.3, 4.05)]); x, y = r * math.cos(a), r * math.sin(a); z = .32 if r < 3.05 else .16
        if any(abs(math.sin(a - b)) * r < .5 and math.cos(a - b) > 0 for b in (.35, 2.5, 4.35)): continue
        if any((x - lx) ** 2 + (y - ly) ** 2 < .62 ** 2 or (abs(x - lx) < .55 and ly - 1.1 < y < ly) for lx, ly in LAB): continue
        if rng.random() < .55:
            w = rng.uniform(.16, .24); h = rng.uniform(.25, .6); c = mat('hh' + str(k % 6), C[k % 6], .8)
            with at(x, y, z, rng.uniform(0, 3)):
                box(c, -w, w, -w, w, 0, h, .015); put(M.TILE, [(-w - .04, -w - .04, h), (w + .04, -w - .04, h), (w + .04, w + .04, h), (-w - .04, w + .04, h), (0, 0, h + .2)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
                box(M.WIN, -.05, .05, -w - .008, -w + .01, .05, .2, .003)
        else:
            tube(M.WOOD, [(x, y, z), (x, y, z + .25)], .025, 6); n = 260; g = np.random.default_rng(k); u = norm(g.normal(0, 1, (n, 3)))
            scatter_leaves(f't{k}', np.array([x, y, z + .42]) + u * .22 * g.uniform(.7, 1.05, (n, 1)), u, .09, g, ['#3c7a30', '#64a43a', '#82bb45'])
    a = 4.35 + math.pi  # the bus on its way in
    with at(2.75 * math.cos(4.35) , 2.75 * math.sin(4.35), .345, 0, 1):
        with at(0, 0, 0, a + math.pi, .2): 
            with at(-3.5, 0, 0): M.bus(0, 0)
    for (x, y, z, t) in ((*LAB[0], .58, '4 km'), (*LAB[1], .42, '8 km'), (*LAB[2], .26, '12 km')):
        with at(x, y, z, .12): box(M.NAVY, -.46, .46, -.04, .04, -.1, .32, .03); text(M.CHALK, t, 0, -.05, .11, .27, .006)
    look((-.6, -10.4, 7.0), (0, -.4, .3), 44); sunlight((.85, .55, -.7), '#ffe6b8', 4.6, 1.5); sky('#cfe8ff', .75)

def lamp(M, part):
    sweep('#22388a', 3.4)
    T = mat('table', '#7a4a2a', .45, bump=.2, bscale=5, var=.5, vscale=2.2, var2='#4c2b17', coat=.3); box(T, -9, 9, -6, 3.2, -.3, 0, .05)
    R = mat('lampred', '#d7263d', .28, coat=.6)
    lathe(R, [(0, .0), (.72, 0), (.75, .05), (.7, .14), (.2, .2), (.12, .26), (0, .26)], (2.1, .7, 0), 48)
    tube(M.BRASS, [(2.1, .7, .2), (2.35, .8, 2.1)], .055, 12); ball(M.BRASS, (2.35, .8, 2.1), .13, 16); tube(M.BRASS, [(2.35, .8, 2.1), (.85, .3, 3.35)], .055, 12)
    d = Vector((-.45, -.12, -.88)).normalized(); q = d.to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    with at(m=Matrix.Translation((.85, .3, 3.35)) @ q):
        lathe(R, [(.0, .3), (.16, .3), (.2, .2), (.24, 0), (.8, -.62), (.83, -.68), (.78, -.66), (.2, -.04), (0, -.02)], n=56); ball(mat('bulb', '#fff0c8', .4, emit='#ffc873', estr=22), (0, 0, -.32), .17, 20)
    l = bpy.data.lights.new('l', 'SPOT'); l.energy = 1500; l.color = lin('#ffc070')[:3]; l.spot_size = 1.75; l.spot_blend = .6; l.shadow_soft_size = .16
    o = bpy.data.objects.new('l', l); p = Vector((.85, .3, 3.35)) + d * .5; o.location = p; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    P = mat('paper', '#fffaf0', .9); INK = mat('ink', '#33489a', .9)
    with at(-.55, -.55, .02, .1):  # open exercise book
        for s in (-1, 1):
            vs = []; fs = []
            for i in range(13):
                t = i / 12; z = .04 + .16 * math.sin(math.pi * min(1, t * 1.15)) * (1 - t * .6)
                vs += [(s * t * 1.55, -1.05, z), (s * t * 1.55, 1.05, z)]
                if i: fs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
            put(P, vs, fs, True)
        box(M.NAVY, -1.62, 1.62, -1.1, 1.1, 0, .035, .01)
        text(INK, 'a² + b² = c²', -.82, .45, .146, .24, .001, flat=True)
        put(INK, [(-1.25, -.5, .147), (-.45, -.5, .147), (-1.25, .1, .147)], [(0, 1, 2)]); put(P, [(-1.18, -.45, .151), (-.62, -.45, .151), (-1.18, -.02, .151)], [(0, 1, 2)])
        for k in range(6): box(INK, .3, [1.3, 1.15, 1.32, .9, 1.25, .7][k], .62 - k * .24, .64 - k * .24, .138, .146, .001)
        with at(.75, -.25, .2, -.75): tube(M.SUN, [(0, -.62, 0), (0, .62, 0)], .045, 6, smooth=False); tube(M.BLACK, [(0, -.62, 0), (0, -.76, 0)], [.045, .004], 6)
    for i, (c, w) in enumerate(((M.BAGC[2], 1.1), (M.SUN, 1.0), (M.BLUE, 1.06))):
        with at(-3.0, .9, i * .27, .25 - i * .22): box(c, -w, w, -.72, .72, 0, .25, .03); box(P, -w + .04, w + .02, -.735, .68, .035, .215, .005)
    with at(-3.0, .9, .81): ball(mat('apple', '#d3202e', .25, coat=.6), (0, 0, .24), (.27, .27, .25), 28); tube(M.WOOD, [(0, 0, .44), (.04, 0, .6)], .018, 6)
    # a window with the night outside
    N = mat('nightsky', '#243f96', .9, emit='#2a4bb0', estr=.55)
    for x in (-1.6,):
        box(N, x - 1.25, x + 1.25, 4.76, 4.8, 1.5, 4.6); plate(M.TRIM, rect(x - 1.45, x + 1.45, 1.5, 4.8), [rect(x - 1.25, x - .05, 1.7, 3.1), rect(x + .05, x + 1.25, 1.7, 3.1), rect(x - 1.25, x - .05, 3.2, 4.6), rect(x + .05, x + 1.25, 3.2, 4.6)], 4.62, .14, .02)
        ball(mat('moon', '#fff4d0', .9, emit='#fff0c0', estr=3.2), (x + .65, 4.72, 3.95), (.3, .02, .3), 32)
        for (a, b) in ((-.9, 4.2), (-.45, 3.6), (-.8, 2.6), (.3, 2.5), (.9, 2.85), (-.25, 4.35)): ball(MATS['moon'], (x + a, 4.72, b), (.028, .01, .028), 8)
    look((-.55, -9.4, 3.9), (-.3, .3, 1.75), 47); sky('#33499c', 1.0); area((-5, -5, 5), (0, 0, 1), 3, 420, '#8fa8ff'); area((4.5, -4, 4), (1.6, 0, 2.4), 1.5, 130, '#ffd9a6')

def cloud(M, part):
    seed = int(part or 1); rng = random.Random(seed); m = mat('cloud', '#ffffff', 1, sss=.35, spec=0)
    mb = bpy.data.metaballs.new('c'); mb.resolution = .06; mb.render_resolution = .05; ob = bpy.data.objects.new('c', mb); bpy.context.scene.collection.objects.link(ob)
    L = 3.3 if seed == 1 else 2.6
    heaps = [(-1.75, .62), (-.75, 1.15), (.35, 1.55), (1.35, 1.0), (2.2, .55)] if seed == 1 else [(-1.35, .6), (-.35, 1.0), (.7, .8), (1.55, .45)]
    for (hx, hh) in heaps:
        for k in range(26):
            t = rng.random(); a = rng.uniform(0, 6.283); w = (1 - t) * .95 + .12
            e = mb.elements.new(); e.co = (hx + math.cos(a) * w * .85, math.sin(a) * w * .5, .28 + t * hh); e.radius = rng.uniform(.62, 1.0) * (1 - .45 * t) * (.75 + .25 * hh)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); bpy.data.objects.remove(ob)
    o = bpy.data.objects.new('cloud', me); bpy.context.scene.collection.objects.link(o); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for sc, st in ((.8, .3), (.38, .12)):
        tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = sc; tx.noise_depth = 2; d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = st; d.mid_level = .45; d.texture_coords = 'GLOBAL'
    look((0, -14, .3), (0, 0, .85), 62, 1100, 560); sunlight((.7, .7, -.75), '#ffe6c4', 4.2, 14); sky('#b9d8ff', 1.5)

def kite(M, part):
    p = [Vector((0, 0, 1.3)), Vector((-1, -.12, .1)), Vector((0, .1, -1.3)), Vector((1, -.12, .1)), Vector((0, .06, .1))]
    for (a, b, c) in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)): put([M.BAGC[0], M.SUN, M.BAGC[0], M.SUN][(0, 1, 4) == (a, b, c) and 0 or (a % 4)], [p[a], p[b], p[c]], [(0, 1, 2)])
    tube(M.WOOD, [p[0], p[4], p[2]], .022, 6); tube(M.WOOD, [p[1], p[4] + Vector((0, 0, .06)), p[3]], .018, 6)
    pts = [(math.sin(i * .55) * .22 * (i / 12) ** .5, .1, -1.3 - i * .13) for i in range(15)]; tube(M.NAVY, pts, .014, 5)
    for i in (3, 7, 11, 14): 
        x, y, z = pts[i]; c = M.BAGC[0] if i % 2 else M.SUN
        for s in (-1, 1): put(c, [(x, y, z), (x + s * .2, y - .03, z + .1), (x + s * .2, y + .03, z - .1)], [(0, 1, 2)])
    look((0, -14, -.95), (0, 0, -.95), 88, 420, 780); sunlight((.8, .6, -.6), '#ffd9a0', 5, 2); sky('#a9d0ff', 1)

def leaf(M, part):
    k = int(part or 1); rng = np.random.default_rng(k)
    # one leaflet, smooth, with a midrib and a gentle curl
    n = 26; vs = []; fs = []
    for i in range(n + 1):
        t = i / n; w = .46 * (math.sin(math.pi * min(1, t ** .78)) ** .8) * (1 - .1 * t) if t < .86 else .46 * .30 * ((1 - t) / .14) ** 1.6
        for s in np.linspace(-1, 1, 9): vs.append((s * w, -(abs(s) ** 1.3) * .16 * (1 if k % 2 else -1) + .22 * math.sin(t * 2.4), t * 1.3 - .65))
    for i in range(n):
        for j in range(8): a = i * 9 + j; fs.append((a, a + 1, a + 10, a + 9))
    c = ['#6aa93a', '#f2b429', '#4d8f33'][k % 3]; me = mat('lf', c, .45, var=.4, vscale=3, var2='#3f7a2c' if k != 1 else '#d98b2b'); put(me, vs, fs, True)
    tube(mat('rib', '#e4efb0' if k != 1 else '#fbe3a0', .6), [(0, .22 * math.sin(t * 2.4) - .015, t * 1.3 - .65) for t in np.linspace(-.18, .9, 14)], .014, 6)
    look((-2, -6, 1.5), (0, 0, -.05), 105, 220, 260); sunlight((.7, .6, -.7), '#ffe0ae', 5, 2); sky('#bfdcff', .9)

for job in arg('jobs', 'bell').split(','):
    name, _, part = job.partition(':'); M = reset(); scene = bpy.context.scene; t = time.time()
    globals()[name](M, part); flush(); gpu(scene, SAMPLES); scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = .15
    for sub in (('bg', 'bell') if name == 'bell' else (None,)):
        if sub:
            for g, col in GROUPS.items():
                for o in list(col.objects): o.visible_camera = (g == sub)
        tag = f'p-{name}{part}{"-" + sub if sub else ""}{"-test" if SCALE < 1 else ""}'
        scene.render.filepath = os.path.join(OUT, tag + '.png'); bpy.ops.render.render(write_still=True); print('rendered', tag, round(time.time() - t, 1), flush=True)
