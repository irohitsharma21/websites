# Sheesham Grove School: the whole campus as one model, rendered in layers from fixed cameras.
#   node scripts/blender.mjs apps/school/blender/campus.py -- --jobs "hero-l:morning:mid,hero-l:morning:trees" [--scale .3 --samples 16]
# job = camera:light:layer. Layers of one camera line up to the pixel; hidden layers still cast their shadows.
# Units are metres: x right, y away from the road, z up. The tower stands at x = 0 and the front wall at y = 0.
import bpy, sys, os, math, random, time
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d): return argv[argv.index('--' + n) + 1] if ('--' + n) in argv else d
JOBS = [j.split(':') for j in arg('jobs', 'hero-l:morning:all').split(',')]
SCALE = float(arg('scale', '1')); SAMPLES = int(arg('samples', '64'))
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'assets-src', 'renders')
CAMN = JOBS[0][0]; HERO = CAMN.startswith('hero')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
FONT[0] = bpy.data.fonts.load(os.path.join(HERE, 'Parkinsans-ExtraBold.ttf'))
random.seed(7)

import models; from models import *
KID[0] = 1.28 if HERO else 1.1

def campus():
    group('mid'); wing(-1); wing(1); tower()
    # ground: forecourt lawn, path, kerb, road, near verge
    far = 60 if HERO else 45
    box(SOIL, -60, 60, -10.6, far if not HERO else 9, -.3, 0, .0); box(PAVE, -2.6, 2.6, -11.3 if HERO else -14, -1, -.1, .025, .01)
    random.seed(3)
    if not HERO: box(SOIL, -60, 60, -45, -10.6, -.3, 0, .0)
    else: box(PAVE, -60, 60, -12.4, -10.6, -.2, .04, .02)
    for i in range(60 if HERO else 0):
        x = -36 + i * 1.2; box(KERBB if i % 2 else CHALK, x, x + 1.19, -12.62, -12.4, -.2, .14, .03)
        box(CHALK if i % 2 else KERBB, x, x + 1.19, -18.8, -18.58, -.2, .14, .03)
    if HERO: box(ROAD, -60, 60, -18.6, -12.6, -.4, -.02, .0)
    for i in range(24 if HERO else 0): box(CHALK, -36 + i * 3.1, -34.4 + i * 3.1, -15.66, -15.52, -.02, -.012, .001) if abs(-35.2 + i * 3.1) > 3.2 else None
    for i in range(7 if HERO else 0): box(CHALK, -2.35 + i * .7, -1.98 + i * .7, -18.3, -12.9, -.02, -.012, .001)
    if HERO: box(SOIL, -60, 60, -45, -18.8, -.3, 0.02, .0)
    # path slabs, hopscotch
    for i in range(6):
        for sx in (-1, 1): box(TRIM, sx * 2.62 - .07, sx * 2.62 + .07, -9.9 + i * 1.5, -8.6 + i * 1.5, 0, .1, .03)
    hx = 6.3
    box(PAVE, 4.2, 10.6, -8.6, -5.2, -.05, .022, .01)
    for i, (a, b) in enumerate([(0, 0), (1, 0), (2, -.5), (2, .5), (3, 0), (4, -.5), (4, .5), (5, 0)]):
        x0 = 4.8 + a * .85; y0 = -7.3 + b * .85
        for (p, q, r, t) in ((x0, x0 + .8, y0, y0 + .05), (x0, x0 + .8, y0 + .75, y0 + .8), (x0, x0 + .05, y0, y0 + .8), (x0 + .75, x0 + .8, y0, y0 + .8)): box(CHALK, p, q, r, t, .022, .028, .001)
        text(CHALK, str(i + 1), x0 + .4, y0 + .4, .024, .5, .002, flat=True)
    # hedge and marigold beds along the front, shrubs at the wall
    group('mid')
    sd = 100
    for sx in (-1, 1):
        for i in range(17 if HERO else 14):
            sd += 1; x = sx * (3.5 + i * .95); shrub(x, -10.1, .52, sd, flowers=[SUN, BAGC[3]] if i % 2 else None)
        for x in (3.2, 5.2, 7.2, 9.2, 11.3): pot(sx * x, -.95, 1, True, sd + int(x))
        for i in range(3): sd += 1; shrub(sx * (13.6 + i * 1.1), -.2 + i * .3, .8, sd)
    for s in (-1, 1):  # gate pillars
        box(WALL, s * 3.0 - .3, s * 3.0 + .3, -10.7, -10.1, 0, 2.0, .04); box(TRIM, s * 3.0 - .4, s * 3.0 + .4, -10.8, -10.0, 2.0, 2.16, .04); ball(LAMP, (s * 3.0, -10.4, 2.4), .24, 18); box(RED, s * 3.0 - .31, s * 3.0 + .31, -10.71, -10.09, 0, .5, .03)
        NL.append((s * 3.0, -10.9, 2.7, 45, .25))
    g = ['#5f9a37', '#79b043', '#4a8630', '#8cbf50']
    BARE = [(-2.7, 2.7, -14, 0), (4.15, 10.65, -8.65, -5.15), (-60, 60, -.6, 8.9)]
    if HERO: grass('lawn', -34, 26, -10.2, -.7, 42000, .2, 1, g, bare=BARE); grass('verge', -34, 26, -44, -18.9, 115000, .23, 2, g)
    else: grass('lawn', -36, 26, -10.6, 26, 110000, .2, 1, g, bare=BARE); grass('near', -27, 12, -17.2, -10.4, 95000, .15, 2, g, bare=BARE)
    rng = random.Random(5)
    for i in range(210 if HERO else 60):  # wild flowers in the verge
        x = rng.uniform(-30, 20); y = rng.uniform(-34, -20)
        if not HERO: x = rng.uniform(-24, 0); y = rng.uniform(-9.8, -1.5)
        if abs(x) < 2.8 or (4 < x < 11 and y > -9): continue
        h = rng.uniform(.18, .3); tube(MGREEN, [(x, y, 0), (x, y, h)], .012, 4); ball(rng.choice([SUN, WHITE, WHITE, BAGC[3]]), (x, y, h), (.07, .07, .045), 8)
    # children on the forecourt and path (all walking in, or at play)
    child(-.9, -9.3, .1, 'walk', True, 0, 0, 1.08, 1); child(-.1, -9.0, -.05, 'walk', False, 1, 1, 1.0, -1)
    child(1.2, -6.4, .1, 'run', False, 2, 4, 1.05, 1); child(-1.4, -4.2, -.2, 'walk', True, 1, 2, 1.1, -1)
    child(.6, -2.6, 0, 'walk', False, 0, 3, 1.1, 1, z=.0)
    child(5.6, -6.7, -1.5, 'run', True, 2, None, 1.05, 1); child(9.6, -5.9, 2.0, 'wave', False, 1, None, 1.0); child(10.4, -7.0, 1.6, 'stand', True, 0, 1, 1.05)
    # cricket on the left lawn
    for k in range(3): tube(WOOD, [(-10.6 + k * .11, -5.2, 0), (-10.6 + k * .11, -5.2, .72)], .02, 6)
    child(-10.0, -5.3, -1.57, 'bat', False, 2, None, 1.1); child(-5.6, -5.5, 1.5, 'run', False, 0, None, 1.08, 1); child(-7.6, -3.0, 2.6, 'up', False, 1, None, 1.0); ball(RED, (-7.0, -5.4, .9), .06, 10)
    bench(-8.6, -1.5, math.pi); child(-13.4, -2.2, -1.2, 'stand', True, 0, 2, 1.05)
    for i in range(5): bicycle(13.6 + i * .5, -3.6 - .1 * (i % 2), 1.45, [BAGC[0], BAGC[4], BLACK, BAGC[2], NAVY][i])

def trees():
    group('trees')
    if CAMN == 'hero-l':
        tree(9.2, -21.5, 13.4, 5.1, 11, .5, .3, .27, 62, 170); tree(-19.6, -21, 8.6, 3.2, 5, .3, .2, .24, 34, 130)
        tree(17.5, -20, 11, 4.2, 21, .42, 0, .27, 40, 130); tree(-27.5, -19.6, 11.5, 4.3, 8, .42, 0, .27, 40, 130)
    elif CAMN == 'hero-p':
        tree(7.0, -21.5, 12.6, 3.9, 11, .42, .5, .25, 52, 160); tree(-7.2, -20.5, 9.2, 3.1, 5, .32, -.2, .24, 38, 140)
    else:
        tree(-17.5, 13, 7.6, 3.2, 11, .34, .2, .25, 44, 140); tree(-27, 8, 7.4, 3.0, 21, .3, 0, .25, 36, 120); tree(-24, 20, 8, 3.2, 31, .3, 0, .27, 30, 110)
    if HERO:
        # the nearest children: walking up to the crossing with their bags on
        k = 1.0
        ox = 0 if CAMN == 'hero-p' else -1.0
        for (x, y, rz, po, gi, sk, ba, s, ph) in [(-1.5, -22.6, -.1, 'walk', True, 0, 0, 1.12, 1), (-.55, -22.9, .05, 'walk', False, 2, 1, .92, -1), (1.0, -21.2, .15, 'run', False, 1, 4, 1.05, 1)]:
            child(ox + x, y, rz, po, gi, sk, ba, s, ph, z=.02)
        if CAMN == 'hero-l':  # break time under the big tree
            bench(4.6, -23.4, 0); child(4.15, -23.45, math.pi, 'sit', True, 1, None, 1.0); child(5.05, -23.45, math.pi - .25, 'sit', False, 0, None, 1.0)
            box(BAGC[0], 4.5, 4.72, -23.6, -23.42, .5, .62, .03); bicycle(7.9, -23.3, .25, BAGC[4]); box(BAGC[1], 6.0, 6.4, -23.5, -23.2, .03, .55, .08)
        rng = np.random.default_rng(4); n = 260
        P = np.stack([rng.uniform(-24, 14, n), rng.uniform(-31, -19.2, n), np.full(n, .08)], 1)
        scatter_leaves('fallen', P, np.tile([0, 0, 1.0], (n, 1)), .24, rng, ['#c9a227', '#8fa83a', '#d98b2b'], droop=0)

def near():
    """Marigolds right in front of the lens; blurred afterwards, for depth."""
    group('near'); rng = random.Random(8)
    for i in range(17):
        x = -2.6 + i * .32 + rng.uniform(-.1, .1); y = -56 + rng.uniform(-.8, .8); r = rng.uniform(.2, .34); sd = 300 + i
        g = np.random.default_rng(sd); n = 420; u = norm(g.normal(0, 1, (n, 3))); P = np.array([x, y, 5.95 + .055 * i]) + u * r * g.uniform(.4, 1.1, (n, 1)) * np.array([1, 1, 1.3])
        scatter_leaves(f'near{i}', P, u, .085, g, ['#4d8a30', '#64a43a', '#82bb45'])
        for k in range(7):
            c = (x + rng.uniform(-r, r), y - .1, 5.95 + .055 * i + rng.uniform(.1, 1.45) * r); s = rng.uniform(.045, .075); m = [SUN, BAGC[3], SUN][k % 3]
            for q in range(26):
                a = q * 2.4; z = q / 26; ball(m, (c[0] + s * math.cos(a) * math.sqrt(z), c[1] - .02, c[2] + s * math.sin(a) * math.sqrt(z)), s * .3, 8)

def shade():
    """Trees outside the picture: only their dappled shadows are seen, on the wall, the lawn and the verge."""
    group('shade')
    if CAMN == 'hero-l': L = [(-23, -10, 15.5, 3.5, 61), (-32, -10, 17.5, 4.0, 62), (-21, -32, 10, 3.4, 63), (-9, -40, 9, 3.2, 64)]
    elif CAMN == 'hero-p': L = [(-21, -10, 15.5, 3.3, 61), (-14, -33, 10, 3.6, 63)]
    else: L = [(-24, -12, 9.5, 3.6, 61)]
    for (x, y, h, r, sd) in L: tree(x, y, h, r, sd, .35, 0, .3, 34, 80)

def back():
    """What stands behind the school: neighbours' houses with water tanks, and the tree line."""
    group('back')
    box(SOIL, -120, 120, 9.2, 160, -.3, 0, 0)
    rng = random.Random(12); cols = ['#f2d3a4', '#e9b7a0', '#bfd8cf', '#f5e6c4', '#d9c3e0', '#f0c96a', '#a9cbe6']
    x = -58
    while x < 60:
        w = rng.uniform(5, 8); h = rng.choice([3.4, 6.4, 6.6, 7.2]); y = rng.uniform(24, 40)
        if abs(x + w / 2) > 9 or HERO:
            m = mat('h' + str(int(x * 10)), rng.choice(cols), .9, var=.3, vscale=.6, var2='#b89a78')
            box(m, x, x + w, y, y + 7, 0, h, .04); box(TRIM, x - .15, x + w + .15, y - .15, y + 7, h, h + .18, .03)
            box(m, x, x + w, y, y + .12, h, h + .8, .02)
            for i in range(int(w // 1.7)):
                for z in np.arange(1.1, h - 1, 3.0): box(WIN, x + .6 + i * 1.7, x + 1.5 + i * 1.7, y - .03, y + .05, z, z + 1.3, .02)
            lathe(BLACK, [(0, 0), (.62, 0), (.66, .1), (.66, 1.0), (.5, 1.2), (.2, 1.28), (.2, 1.36), (0, 1.36)], (x + w * .3, y + 2, h + .2), 20)
        x += w + rng.uniform(.2, 1.6)
    r2 = random.Random(9)
    for i in range(21):
        tree(-62 + i * 6 + r2.uniform(-2, 2), r2.choice([14, 18, 46, 52]) if HERO else r2.uniform(44, 62), r2.uniform(7, 10), r2.uniform(3.2, 4.4), 40 + i, .35, 0, .42, 30, 80, flat=.8)

HANDS.update({'at-morning': (7, 40), 'at-noon': (11, 0), 'at-gold': (5, 10), 'at-night': (5, 55)})
campus(); trees(); shade()
if any(j[2] == 'near' for j in JOBS): near()
if any(j[2] in ('back', 'all') for j in JOBS): back()
group('bus')
if any(j[2] in ('bus', 'all') for j in JOBS): bus({'hero-l': -12.4, 'hero-p': -9.9}.get(CAMN, -30), -14.2)
flush()
print('built', round(time.process_time(), 1), 's')

# ── light ──
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); scene.collection.objects.link(sun)
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; BG = world.node_tree.nodes['Background']
LIGHT = {  # direction the light travels, colour, strength, angle, sky fill colour, strength, exposure
    'morning': ((.90, .52, -.50), '#ffcf8f', 7.6, 1.0, '#9cc6ff', .95, .22),
    'noon': ((.28, .5, -1.25), '#fff6e6', 5.0, .8, '#a9d0ff', 1.0, .0),
    'gold': ((-.92, .5, -.36), '#ff9a4a', 5.4, 1.6, '#b79ad6', .62, .1),
    'night': ((-.5, .6, -.8), '#9db8ff', 1.05, 2.0, '#31488f', .42, .35),
}
LAMPS = []
for (x, y, z, w, r) in NL:
    d = bpy.data.lights.new('l', 'POINT'); d.energy = w; d.color = lin('#ffc06a')[:3]; d.shadow_soft_size = r
    o = bpy.data.objects.new('l', d); o.location = (x, y, z); scene.collection.objects.link(o); LAMPS.append(o)
def set_light(name):
    lit = name == 'night'; (d, c, s, a, fc, fs, ex) = LIGHT['night' if name.startswith('night') else name]
    sun.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); sun.data.color = lin(c)[:3]; sun.data.energy = s; sun.data.angle = math.radians(a)
    BG.inputs[0].default_value = lin(fc); BG.inputs[1].default_value = fs
    scene.view_settings.exposure = ex; scene.view_settings.look = 'AgX - Medium High Contrast'
    for o in LAMPS: o.hide_render = not lit
    for m, e in ((LAMP, 14), (WIN, 0), (CLOCK, 1.5)): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = e if lit else 0
    p = WIN.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = lin('#ffb04a'); p.inputs['Emission Strength'].default_value = 1.9 if lit else 0

# ── cameras: always level (no tilt), so walls stay upright; the view is moved with lens shift ──
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam
def camera(name):
    W, H = {'hero-l': (2400, 1200), 'hero-p': (1080, 1920), 'yard-l': (2400, 1200), 'yard-p': (1080, 1920)}[name]
    c = cam.data; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.clip_end = 400
    if name == 'hero-l': loc, az, f, hor = (-7, -70, 9.5), 0, 2420 / 2000, .41
    elif name == 'hero-p': loc, az, f, hor = (0, -70, 9.5), 0, 2870 / 900, .43
    elif name == 'yard-l': loc, az, f, hor = (-19.5, -17.5, 1.9), 21, .56, .74
    else: loc, az, f, hor = (-19.5, -17.5, 1.9), 45, 1.12, .66
    cam.location = loc; cam.rotation_euler = (math.pi / 2, 0, -math.radians(az))
    c.lens = 36 * f; c.shift_y = (hor - .5) * H / W; c.shift_x = 0
    scene.render.resolution_x = int(W * SCALE); scene.render.resolution_y = int(H * SCALE); scene.render.resolution_percentage = 100
    return W, H

def layer(name, light):
    """Only this layer is seen. The others keep casting shadows and light, except a bus that is not there yet."""
    for g, col in GROUPS.items():
        if g.startswith('at-'):  # the clock's hands
            for o in list(col.objects): o.hide_render = not (light.startswith(g[3:]) and name in ('mid', 'all'))
            continue
        on = (name == 'all' and g not in ('shade', 'near')) or g == name
        for o in list(col.objects):  # a list first: changing an object while walking the collection drops the rest
            o.visible_camera = on; o.is_holdout = False; o.is_shadow_catcher = False; o.hide_render = False
            if g == 'bus' and not on: o.hide_render = True
            if g == 'back' and name == 'mid': o.hide_render = True
            if g == 'near' and not on: o.hide_render = True
    if name == 'bus':
        for g in ('mid', 'trees', 'shade'):
            for o in list(GROUPS[g].objects): o.hide_render = True
        for o in list(GROUPS['mid'].objects):
            if o.name == 'mid-road': o.hide_render = False; o.visible_camera = True; o.is_shadow_catcher = True

gpu(scene, min(SAMPLES, 30)); scene.render.use_persistent_data = True  # halves and lights reuse the built scene
for (cn, lt, ly) in JOBS:
    W, H = camera(cn); set_light(lt); layer(ly, lt)
    tag = f'{cn}-{lt}-{ly}{"-test" if SCALE < 1 else ""}'
    t = time.time()
    r = scene.render
    if SCALE < 1:
        r.use_border = False; r.filepath = os.path.join(OUT, tag + '.png'); bpy.ops.render.render(write_still=True)
    else:  # two halves with an overlap (side by side, or top and bottom), joined by blender/finish.mjs
        for i, (a, b) in enumerate(((0, .52), (.48, 1))):
            r.use_border = True; r.use_crop_to_border = True
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (a, b, 0, 1) if W > H else (0, 1, 1 - b, 1 - a)
            r.filepath = os.path.join(OUT, f'{tag}.{i}.png'); bpy.ops.render.render(write_still=True)
    print('rendered', tag, round(time.time() - t, 1), 's', flush=True)
