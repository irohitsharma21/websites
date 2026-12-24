# Girari Garage: one wheel corner, exploded along the axle. One camera, a scroll sequence,
# and every part's screen position per frame written to content/corner.json.
#   node scripts/blender.mjs apps/garage/blender/corner.py -- --scale 0.2 --samples 16 --frames 0,15,31
import bpy, bmesh, sys, os, json, math
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default

SCALE = float(arg('--scale', '1'))
SAMPLES = int(arg('--samples', '48'))
NF = 32
fr = arg('--frames', 'all')
if fr == 'all':
    FRAMES = list(range(NF))
elif fr == 'none':
    FRAMES = []
elif '-' in fr:
    a, b = fr.split('-'); FRAMES = list(range(int(a), int(b) + 1))
else:
    FRAMES = [int(x) for x in fr.split(',')]
SIZE = 1000
MODES = arg('--mode', 'seq').split(',')   # several in one run: the render queue is shared
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
OUT = os.path.join(APP, 'assets-src', 'seq')
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'; prefs.get_devices()
for d in prefs.devices: d.use = (d.type == 'METAL')
scene.cycles.device = 'GPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.02
scene.cycles.max_bounces = 6
scene.render.resolution_x = SIZE; scene.render.resolution_y = SIZE
scene.render.resolution_percentage = int(SCALE * 100)
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.use_persistent_data = True
try:
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
except Exception as e:
    print('view', e)

R = 0.33  # tyre radius; wheel centre sits at (0, 0, R). Axle = X, outboard = -X.
C = Vector((0, 0, R))

# ---------- materials ----------
def mat(name, color, metallic=0.0, rough=0.5, coat=0.0, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    def s(k, v):
        if k in b.inputs: b.inputs[k].default_value = v
    s('Base Color', (*color, 1)); s('Metallic', metallic); s('Roughness', rough)
    s('Coat Weight', coat); s('Coat Roughness', 0.06); s('Specular IOR Level', spec)
    return m

def add_bump(m, scale, strength, kind='NOISE', dist=0.002):
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if kind == 'NOISE':
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale
        t.inputs['Detail'].default_value = 4
    else:
        t = nt.nodes.new('ShaderNodeTexWave'); t.wave_type = 'RINGS'; t.rings_direction = 'X'
        t.inputs['Scale'].default_value = scale; t.inputs['Distortion'].default_value = 0.4
    nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength
    bp.inputs['Distance'].default_value = dist
    nt.links.new(t.outputs[0], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return t

M_RUBBER = mat('rubber', (0.011, 0.011, 0.012), 0, 0.58, 0, 0.26); add_bump(M_RUBBER, 900, 0.25, 'NOISE', 0.0006)
M_ALLOY = mat('alloy', (0.50, 0.51, 0.53), 1, 0.30, 0.25)
M_DISC = mat('disc', (0.46, 0.47, 0.48), 1, 0.32); add_bump(M_DISC, 260, 0.35, 'RINGS', 0.0004)
M_HAT = mat('hat', (0.20, 0.21, 0.22), 1, 0.48)
M_RED = mat('hot', (0.70, 0.42, 0.008), 0.0, 0.3, 1.0)  # caliper and spring: workshop yellow, the hot accent on the red field
M_PAINT = mat('caliper_paint', (0.70, 0.42, 0.008), 0.0, 0.27, 1.0)
cast.worn(M_PAINT, (0.42, 0.42, 0.41), 1.0, 0.42, (0.085, 0.060, 0.035), grime=0.85)
M_CAST = mat('cast_iron', (0.115, 0.115, 0.118), 0.8, 0.52)
cast.worn(M_CAST, (0.46, 0.46, 0.45), 1.0, 0.34, (0.050, 0.038, 0.028), chip=(0.10, 0.30), grime=0.6, grain=420, grain_h=0.0010)
M_FORGED = mat('forged', (0.030, 0.030, 0.033), 0.2, 0.40, 0.5)
cast.worn(M_FORGED, (0.36, 0.36, 0.36), 1.0, 0.4, (0.075, 0.058, 0.042), chip=(0.14, 0.34), grime=0.6, grain=420, grain_h=0.0007)
M_PAD = mat('friction', (0.055, 0.045, 0.040), 0.1, 0.92); add_bump(M_PAD, 1500, 0.8, 'NOISE', 0.0008)
M_STEEL = mat('steel', (0.62, 0.62, 0.61), 1, 0.24)
M_CAP = mat('caps', (0.018, 0.018, 0.019), 0, 0.55)
M_IRON = mat('iron', (0.16, 0.16, 0.165), 0.85, 0.58); add_bump(M_IRON, 420, 0.5, 'NOISE', 0.0012)
M_CHROME = mat('chrome', (0.9, 0.9, 0.9), 1, 0.08)
M_BLACK = mat('black', (0.03, 0.03, 0.032), 0.3, 0.36, 0.3)
M_ZINC = mat('zinc', (0.50, 0.50, 0.48), 1, 0.38)
M_NUT = mat('nut', (0.10, 0.10, 0.11), 1, 0.3)
M_DAMPER = mat('damper', (0.42, 0.44, 0.46), 1, 0.33)

# ---------- helpers ----------
roots = {}
def root(pid):
    e = bpy.data.objects.new('root_' + pid, None); scene.collection.objects.link(e); roots[pid] = e; return e

def finish(name, bm, material, parent, bevel=0.0, sharp=40):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    try:
        me.set_sharp_from_angle(angle=math.radians(sharp))
    except Exception as e:
        print('sharp', e)
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    me.materials.append(material)
    ob.parent = parent
    if bevel > 0:
        md = ob.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3
        md.limit_method = 'ANGLE'; md.angle_limit = math.radians(35)
        try: md.harden_normals = True
        except Exception: pass
    return ob

def align(p0, p1):
    p0 = Vector(p0); p1 = Vector(p1); d = p1 - p0
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return Matrix.Translation((p0 + p1) / 2) @ q.to_matrix().to_4x4(), d.length

def cyl(bm, r, p0, p1, segs=48, r2=None):
    m, L = align(p0, p1)
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r,
                          radius2=r if r2 is None else r2, depth=L, matrix=m)

def beam(bm, p0, p1, w, h, roll=0.0):
    m, L = align(p0, p1)
    m = m @ Matrix.Rotation(roll, 4, 'Z') @ Matrix.Diagonal((w, h, L, 1))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)

def box(bm, size, loc, rot=None):
    m = Matrix.Translation(Vector(loc))
    if rot is not None: m = m @ rot
    bmesh.ops.create_cube(bm, size=1.0, matrix=m @ Matrix.Diagonal((*size, 1)))

def W(x, y, z):  # wheel-centre coordinates -> world
    return (x, y, z + R)

def polar(x, r, a):  # around the axle
    return W(x, r * math.cos(a), r * math.sin(a))

def revolve(name, fn, nprof, steps, material, parent, closed_profile=False, sharp=40):
    """fn(i, a) -> (x, r) for profile index i at angle a."""
    bm = bmesh.new(); rings = []
    for s in range(steps):
        a = 2 * math.pi * s / steps
        ring = []
        for i in range(nprof):
            x, r = fn(i, a)
            ring.append(bm.verts.new(polar(x, r, a)))
        rings.append(ring)
    n = nprof if closed_profile else nprof - 1
    for s in range(steps):
        r0 = rings[s]; r1 = rings[(s + 1) % steps]
        for i in range(n):
            j = (i + 1) % nprof
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    return finish(name, bm, material, parent, 0, sharp)

# ---------- 1 tyre ----------
r_tyre = root('tyre')
HALF = 0.113
side = [(0.102, 0.232), (0.108, 0.238), (0.112, 0.246), (0.114, 0.252), (0.1165, 0.262), (0.1185, 0.275),
        (0.1185, 0.288), (0.1165, 0.300), (0.1130, 0.310), (0.108, 0.318), (0.101, 0.3245), (0.094, 0.3285)]
NT = 49
tread = [(-0.092 + 0.184 * i / (NT - 1)) for i in range(NT)]
inner = [(0.098, 0.228), (0.09, 0.238), (0.0, 0.244), (-0.09, 0.238), (-0.098, 0.228)]
prof = [(-x, r) for (x, r) in side] + [(x, None) for x in tread] + [(x, r) for (x, r) in reversed(side)] + inner
NB = 70  # a multiple of five, so a 72 degree turn of the wheel is a seamless loop
def tyre_fn(i, a):
    x, r = prof[i]
    if r is None:
        ax = abs(x)
        r = 0.330 - 0.0016 * (ax / 0.092) ** 2
        g = 0.0
        for gx, gw in ((0.0, 0.0055), (0.034, 0.0055), (0.066, 0.0045)):
            if abs(ax - gx) < gw: g = 0.0075
        u = (a * NB / (2 * math.pi) + (ax * 9.0 if x > 0 else -ax * 9.0)) % 1.0
        if ax > 0.074 and u < 0.2: g = max(g, 0.0055)
        if 0.040 < ax < 0.061 and (u + 0.5) % 1.0 < 0.13: g = max(g, 0.004)
        return x, r - g
    # sidewall ribs near the shoulder
    if 0.296 < r < 0.312 and abs(x) > 0.1:
        sgn = 1 if x > 0 else -1
        x += sgn * 0.0009 * (1 if (a * 150 / math.pi) % 2 < 1 else -1)
    return x, r
revolve('tyre', tyre_fn, len(prof), 720, M_RUBBER, r_tyre, True, 50)

# ---------- 2 alloy ----------
r_alloy = root('alloy')
barrel = [(-0.106, 0.2440), (-0.1075, 0.2470), (-0.103, 0.2500), (-0.097, 0.2400), (-0.094, 0.2305), (-0.070, 0.2290),
          (-0.060, 0.2120), (-0.020, 0.2080), (0.060, 0.2180), (0.090, 0.2290), (0.095, 0.2305), (0.098, 0.2400),
          (0.104, 0.2500), (0.1075, 0.2470), (0.106, 0.2420), (0.100, 0.2330), (0.093, 0.2240), (0.060, 0.2110),
          (-0.020, 0.2010), (-0.058, 0.2045), (-0.066, 0.2180), (-0.084, 0.2230), (-0.099, 0.2330)]
revolve('alloy_barrel', lambda i, a: barrel[i], len(barrel), 128, M_ALLOY, r_alloy, True, 35)
bm = bmesh.new()
for k in range(5):
    for off in (-0.215, 0.215):
        a = math.pi / 2 + k * 2 * math.pi / 5 + off
        a_in = math.pi / 2 + k * 2 * math.pi / 5 + off * 0.42
        p0 = polar(-0.052, 0.052, a_in); p1 = polar(-0.088, 0.226, a)
        m, L = align(p0, p1)
        # tapered spoke: wide and deep at the hub, slim at the rim
        vs = []
        for zz, w, h in ((-L / 2, 0.036, 0.034), (L / 2, 0.021, 0.02)):
            for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                vs.append(bm.verts.new(m @ Vector((sx * w / 2, sy * h / 2, zz))))
        for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
            bm.faces.new([vs[i] for i in f])
finish('alloy_spokes', bm, M_ALLOY, r_alloy, 0.005)
bm = bmesh.new()
cyl(bm, 0.074, W(-0.070, 0, 0), W(-0.034, 0, 0), 64, 0.082)
finish('alloy_centre', bm, M_ALLOY, r_alloy, 0.004)
bm = bmesh.new()
cyl(bm, 0.027, W(-0.078, 0, 0), W(-0.069, 0, 0), 48, 0.031)
finish('alloy_cap', bm, M_BLACK, r_alloy, 0.003)
bm = bmesh.new()
for k in range(5):
    a = math.pi / 2 + k * 2 * math.pi / 5 + math.pi / 5
    cyl(bm, 0.0105, polar(-0.080, 0.054, a), polar(-0.066, 0.054, a), 6)
finish('alloy_nuts', bm, M_NUT, r_alloy, 0.0012)

# ---------- 3 disc ----------
r_disc = root('disc')
ring = [(-0.004, 0.094), (-0.004, 0.168), (0.005, 0.168), (0.005, 0.094)]
revolve('disc_outer', lambda i, a: ring[i], 4, 128, M_DISC, r_disc, True, 30)
ring2 = [(0.015, 0.094), (0.015, 0.168), (0.024, 0.168), (0.024, 0.094)]
revolve('disc_inner', lambda i, a: ring2[i], 4, 128, M_DISC, r_disc, True, 30)
bm = bmesh.new()
for k in range(40):
    a = 2 * math.pi * k / 40
    rot = Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(0.35, 4, 'X')
    m = Matrix.Translation(Vector(polar(0.010, 0.132, a))) @ rot @ Matrix.Diagonal((0.011, 0.066, 0.005, 1))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)
finish('disc_vanes', bm, M_HAT, r_disc)
hat = [(-0.035, 0.034), (-0.035, 0.076), (-0.031, 0.080), (-0.004, 0.082), (-0.004, 0.096), (0.004, 0.096),
       (0.002, 0.076), (-0.029, 0.074), (-0.029, 0.034)]
revolve('disc_hat', lambda i, a: hat[i], len(hat), 96, M_HAT, r_disc, True, 35)

# ---------- 4 caliper ----------
r_cal = root('caliper')
CAL_A = math.radians(198)   # front, a little above the axle: seen through the spokes
def Lc(x, r, a):   # caliper coordinates: axle, radius, angle from the middle of the caliper
    return polar(x, r, CAL_A + a)
def Lt(a):         # unit vector along the disc at that angle
    return Vector((0, -math.sin(CAL_A + a), math.cos(CAL_A + a)))
def ringseg(bm, x0, x1, r0, r1, a0, a1, st=14):
    rs = [[bm.verts.new(Lc(x, r, a0 + (a1 - a0) * k / st)) for (x, r) in ((x0, r0), (x0, r1), (x1, r1), (x1, r0))] for k in range(st + 1)]
    for k in range(st):
        for i in range(4):
            j = (i + 1) % 4; bm.faces.new((rs[k][i], rs[k][j], rs[k + 1][j], rs[k + 1][i]))
    bm.faces.new(rs[0]); bm.faces.new(list(reversed(rs[-1])))
def socket_head(bm, front, back, r, hexr, deep):
    """a cap screw seen from its driven end, with a real hexagon socket"""
    m, L = align(back, front); n = 48; loops = []
    def hexa(i):
        a = 2 * math.pi * i / n; k = (a % (math.pi / 3)) - math.pi / 6
        return hexr * math.cos(math.pi / 6) / math.cos(k)
    for rr, z in ((lambda i: r, -L / 2), (lambda i: r, L / 2 - 0.0006), (lambda i: r - 0.0006, L / 2), (lambda i: hexa(i) + 0.0004, L / 2),
                  (hexa, L / 2 - 0.0004), (hexa, L / 2 - deep)):
        loops.append([bm.verts.new(m @ Vector((rr(i) * math.cos(2 * math.pi * i / n), rr(i) * math.sin(2 * math.pi * i / n), z))) for i in range(n)])
    for A, B in zip(loops, loops[1:]):
        for i in range(n):
            j = (i + 1) % n; bm.faces.new((A[i], A[j], B[j], B[i]))
    bm.faces.new(loops[-1])

cal_body = cast.caliper_body(CAL_A, M_PAINT, r_cal); cal_body.location = (0, 0, R)
bm = bmesh.new()   # bridge bolts in their spot faces, and the two mounting bolts on the inboard ears
for sg in (-1, 1):
    a = sg * cast.BOLT_A
    socket_head(bm, Lc(-0.0520, 0.1785, a), Lc(-0.0445, 0.1785, a), 0.0070, 0.0038, 0.0045)
    cyl(bm, 0.0088, Lc(0.0665, 0.113, sg * 0.47), Lc(0.0685, 0.113, sg * 0.47), 40)
    cyl(bm, 0.0078, Lc(0.0685, 0.113, sg * 0.47), Lc(0.0745, 0.113, sg * 0.47), 6)
finish('caliper_bolts', bm, M_ZINC, r_cal, 0.0004)
bm = bmesh.new()   # the two pins the pads hang on, and the pistons
for sg in (-1, 1):
    a = sg * cast.PIN_A
    cyl(bm, 0.0030, Lc(-0.0500, 0.1810, a), Lc(0.0640, 0.1810, a), 24)
    cyl(bm, 0.0043, Lc(-0.0520, 0.1810, a), Lc(-0.0485, 0.1810, a), 28, 0.0040)
    for x0, x1 in ((-0.0235, -0.0190), (0.0390, 0.0430)):
        cyl(bm, 0.0190, Lc(x0, cast.HOUS[0], sg * cast.HOUS[1]), Lc(x1, cast.HOUS[0], sg * cast.HOUS[1]), 48)
finish('caliper_pins', bm, M_STEEL, r_cal, 0.0004)
bm = bmesh.new()   # friction material, each block split by a dust groove
for x0, x1 in ((-0.0135, -0.0052), (0.0252, 0.0335)):
    ringseg(bm, x0, x1, 0.1160, 0.1695, -0.300, -0.010); ringseg(bm, x0, x1, 0.1160, 0.1695, 0.010, 0.300)
finish('caliper_pads', bm, M_PAD, r_cal, 0.0012)
bm = bmesh.new()   # steel backing plates with the ears that take the pins
for x0, x1 in ((-0.0190, -0.0136), (0.0336, 0.0390)):
    ringseg(bm, x0, x1, 0.1140, 0.1745, -0.325, 0.325)
    for sg in (-1, 1): ringseg(bm, x0, x1, 0.1700, 0.1858, sg * cast.PIN_A - 0.040, sg * cast.PIN_A + 0.040, 6)
finish('caliper_plates', bm, M_BLACK, r_cal, 0.0007)
bm = bmesh.new()   # anti-rattle spring: a thin bent plate held down by the pins
st = 40; row = []
for k in range(st + 1):
    a = -0.315 + 0.63 * k / st; q = abs(a) / cast.PIN_A
    rr = 0.1772 + 0.0072 * max(0, 1 - q * q) + (0.012 * max(0, abs(a) - cast.PIN_A))
    w = 0.0125 - 0.0045 * max(0, 1 - (q / 0.75) ** 2)
    row.append([bm.verts.new(Lc(0.010 + s * w, rr + d, a)) for s, d in ((-1, 0), (1, 0), (1, -0.0009), (-1, -0.0009))])
for k in range(st):
    for i in range(4):
        j = (i + 1) % 4; bm.faces.new((row[k][i], row[k][j], row[k + 1][j], row[k + 1][i]))
bm.faces.new(row[0]); bm.faces.new(list(reversed(row[-1])))
finish('caliper_spring', bm, M_STEEL, r_cal)
nip = bmesh.new(); caps = bmesh.new()   # bleed nipples on the upper end, one per half, with dust caps
for xx in (-0.0370, 0.0555):
    p = Vector(Lc(xx, 0.1745, -0.52)); t = -Lt(-0.52)
    cyl(nip, 0.0058, p + t * 0.0118, p + t * 0.0175, 6); cyl(nip, 0.0040, p + t * 0.0170, p + t * 0.0290, 24, 0.0030)
    cyl(caps, 0.0046, p + t * 0.0215, p + t * 0.0300, 28); cyl(caps, 0.0037, p + t * 0.0300, p + t * 0.0325, 28, 0.0022)
finish('caliper_bleed', nip, M_STEEL, r_cal, 0.0004)
finish('caliper_caps', caps, M_CAP, r_cal, 0.0006)
bm = bmesh.new(); ends = []   # the pipe that feeds the outboard half
for xx in (-0.0370, 0.0555):
    p = Vector(Lc(xx, 0.1560, 0.50)); t = Lt(0.50); cyl(bm, 0.0052, p + t * 0.0128, p + t * 0.0210, 6); ends.append((p, t))
finish('caliper_unions', bm, M_ZINC, r_cal, 0.0004)
cu = bpy.data.curves.new('pipe', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER')
(p0, t0), (p1, t1) = ends; outv = Vector((0, math.cos(CAL_A + 0.5), math.sin(CAL_A + 0.5)))
path = [p0 + t0 * 0.018, p0 + t0 * 0.031 + Vector((0.012, 0, 0)) + outv * 0.002, (p0 + p1) / 2 + t0 * 0.033 + outv * 0.007, p1 + t1 * 0.031 - Vector((0.012, 0, 0)) + outv * 0.002, p1 + t1 * 0.018]
sp.bezier_points.add(len(path) - 1)
for bp, q in zip(sp.bezier_points, path): bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'
cu.bevel_depth = 0.0023; cu.bevel_resolution = 5; cu.resolution_u = 20; cu.use_fill_caps = True; cu.materials.append(M_STEEL)
pipe = bpy.data.objects.new('caliper_pipe', cu); scene.collection.objects.link(pipe); pipe.parent = r_cal
# the garage's own name on the outboard face, cast proud and filled with black, one letter at a time round the arc
font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf'); adv = 0.0; glyphs = []
for ch in 'GIRARI':
    tc = bpy.data.curves.new('g_' + ch, 'FONT'); tc.body = ch; tc.font = font; tc.size = 0.0150; tc.extrude = 0.0005; tc.bevel_depth = 0.00012
    to = bpy.data.objects.new('tmp', tc); scene.collection.objects.link(to); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(to.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(to)
    xs = [v.co.x for v in me.vertices]; w = max(xs) - min(xs); glyphs.append((me, min(xs), w, adv + w / 2)); adv += w + 0.0030
adv -= 0.0030
for me, x0, w, c in glyphs:
    a = CAL_A + (c - adv / 2) / 0.176
    ex = Vector((0, -math.sin(a), math.cos(a))); ey = Vector((0, math.cos(a), math.sin(a))); ez = Vector((-1, 0, 0))
    M = Matrix((ex, ey, ez)).transposed().to_4x4(); M.translation = Vector(polar(-0.0502, 0.1708, a)) - ex * (x0 + w / 2)
    me.transform(M); me.materials.clear(); me.materials.append(M_CAP)
    o = bpy.data.objects.new('caliper_letter', me); scene.collection.objects.link(o); o.parent = r_cal

# ---------- 5 hub and bearing ----------
r_hub = root('hub')
hubp = [(-0.052, 0.0), (-0.052, 0.024), (-0.048, 0.028), (-0.029, 0.028), (-0.029, 0.066), (-0.026, 0.069), (-0.019, 0.069),
        (-0.017, 0.066), (-0.017, 0.046), (0.046, 0.046), (0.048, 0.043), (0.048, 0.0)]
revolve('hub_body', lambda i, a: hubp[i], len(hubp), 96, M_ZINC, r_hub, False, 30)
bm = bmesh.new()
for k in range(5):
    a = math.pi / 2 + k * 2 * math.pi / 5 + math.pi / 5
    cyl(bm, 0.0062, polar(-0.073, 0.054, a), polar(-0.029, 0.054, a), 16)
finish('hub_studs', bm, M_CHROME, r_hub, 0.0008)
seal = [(0.020, 0.0465), (0.020, 0.049), (0.034, 0.049), (0.034, 0.0465)]
revolve('hub_seal', lambda i, a: seal[i], 4, 64, M_BLACK, r_hub, True, 30)

# ---------- 6 knuckle ----------
r_kn = root('knuckle')
kn_body = cast.knuckle(CAL_A, M_CAST, r_kn); kn_body.location = (0, 0, R)
bm = bmesh.new()   # pinch bolts through the strut clamp
for zz in (0.184, 0.206):
    cyl(bm, 0.0043, W(0.046, -0.026, zz), W(0.046, 0.030, zz), 24)
    cyl(bm, 0.0078, W(0.046, -0.0255, zz), W(0.046, -0.0190, zz), 6); cyl(bm, 0.0095, W(0.046, -0.0192, zz), W(0.046, -0.0180, zz), 32)
    cyl(bm, 0.0078, W(0.046, 0.0190, zz), W(0.046, 0.0260, zz), 6)
finish('knuckle_bolts', bm, M_ZINC, r_kn, 0.0005)

# ---------- 7 coilover strut ----------
r_st = root('strut')
tilt = bpy.data.objects.new('strut_tilt', None); scene.collection.objects.link(tilt); tilt.parent = r_st
SB = Vector(W(0.086, 0, 0.175))
tilt.location = SB; tilt.rotation_euler = (0, math.radians(9), 0)
def S(z, x=0.0, y=0.0): return (x, y, z)
bm = bmesh.new(); cyl(bm, 0.0275, S(-0.02), S(0.275), 48); cyl(bm, 0.031, S(0.268), S(0.282), 48)
finish('strut_body', bm, M_DAMPER, tilt, 0.002)
bm = bmesh.new(); cyl(bm, 0.0105, S(0.28), S(0.475), 32)
for k in range(3):
    a = k * 2 * math.pi / 3
    cyl(bm, 0.004, S(0.445, 0.05 * math.cos(a), 0.05 * math.sin(a)), S(0.478, 0.05 * math.cos(a), 0.05 * math.sin(a)), 12)
finish('strut_rod', bm, M_CHROME, tilt)
bm = bmesh.new()
cyl(bm, 0.036, S(0.10), S(0.135), 48); cyl(bm, 0.064, S(0.135), S(0.143), 64)
cyl(bm, 0.066, S(0.428), S(0.437), 64, 0.060); cyl(bm, 0.070, S(0.437), S(0.449), 64)
cyl(bm, 0.022, S(0.282), S(0.33), 32, 0.018)
finish('strut_perches', bm, M_BLACK, tilt, 0.002)
cu = bpy.data.curves.new('spring', 'CURVE'); cu.dimensions = '3D'
sp = cu.splines.new('POLY'); TURNS = 6.0; NP = int(TURNS * 40)
sp.points.add(NP)
for i in range(NP + 1):
    t = i / NP; a = t * TURNS * 2 * math.pi
    sp.points[i].co = (0.052 * math.cos(a), 0.052 * math.sin(a), 0.151 + (0.421 - 0.151) * t, 1)
cu.bevel_depth = 0.0078; cu.bevel_resolution = 5; cu.use_fill_caps = True
spring = bpy.data.objects.new('strut_spring', cu); scene.collection.objects.link(spring)
spring.parent = tilt; cu.materials.append(M_RED)

# ---------- 8 lower arm ----------
r_arm = root('arm')
J = (0.060, 0, -0.178); B1 = (0.400, -0.135, -0.150); B2 = (0.400, 0.160, -0.150)
arm_body = cast.lower_arm(J, B1, B2, M_FORGED, r_arm); arm_body.location = (0, 0, R)
bm = bmesh.new(); st = bmesh.new()   # rubber bushes, their steel sleeves, and the ball joint
for (bx, by, bz) in (B1, B2):
    cyl(bm, 0.0236, W(bx, by - 0.0285, bz), W(bx, by + 0.0285, bz), 48)
    cyl(st, 0.0115, W(bx, by - 0.0350, bz), W(bx, by + 0.0350, bz), 32)
cyl(bm, 0.0210, W(0.060, 0, -0.169), W(0.060, 0, -0.156), 40, 0.0120)   # dust boot
finish('arm_rubber', bm, M_CAP, r_arm, 0.0015)
cyl(st, 0.0080, W(0.060, 0, -0.158), W(0.060, 0, -0.122), 24, 0.0068)
finish('arm_pins', st, M_STEEL, r_arm, 0.0006)

# ---------- floor, light, world ----------
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30)
floor = finish('floor', bm, mat('floor', (0.79, 0.80, 0.80), 0, 0.6), None)
floor.is_shadow_catcher = True
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.6; sun.angle = math.radians(2.5)
so = bpy.data.objects.new('sun', sun); scene.collection.objects.link(so)
so.rotation_euler = (math.radians(38), math.radians(-12), math.radians(-28))
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
nt = world.node_tree; bg = nt.nodes['Background']
env = nt.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(os.path.join(APP, 'assets-src', 'hdri', 'studio.hdr'))
mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord')
mp.inputs['Rotation'].default_value = (0, 0, math.radians(200))
nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
nt.links.new(env.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.85

cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 80; cam_d.sensor_width = 36
cam_d.clip_start = 0.01; cam_d.clip_end = 60
cam = bpy.data.objects.new('cam', cam_d); scene.collection.objects.link(cam); scene.camera = cam

# ---------- the move ----------
CD = Vector((0, math.cos(CAL_A), math.sin(CAL_A)))
PARTS = [  # id, offset when fully apart, start delay, anchor (wheel-centre coords, part-local)
    ('tyre',    Vector((-1.02, 0, 0)),             0.00, (-0.116, -0.165, 0.215)),
    ('alloy',   Vector((-0.56, 0, 0)),             0.05, (-0.085, -0.02, 0.150)),
    ('disc',    Vector((-0.13, 0, 0)),             0.10, (-0.004, -0.02, 0.135)),
    ('caliper', Vector((-0.02, 0, 0)) + CD * 0.24, 0.14, (-0.056, 0.150 * math.cos(CAL_A), 0.150 * math.sin(CAL_A))),
    ('hub',     Vector((0.15, 0, 0)),              0.14, (-0.030, -0.03, 0.03)),
    ('knuckle', Vector((0.40, 0, 0)),              0.10, (0.050, -0.03, 0.0)),
    ('strut',   Vector((0.58, 0, 0.14)),           0.05, (0.105, -0.05, 0.47)),
    ('arm',     Vector((0.84, 0, -0.03)),          0.00, (0.250, -0.07, -0.150)),
]
DMAX = 0.14
def ease(t):
    t = max(0.0, min(1.0, t)); return t * t * t * (t * (6 * t - 15) + 10)

anchors = {}
for pid, off, dl, an in PARTS:
    e = bpy.data.objects.new('anchor_' + pid, None); scene.collection.objects.link(e)
    e.parent = roots[pid]; e.location = W(*an); anchors[pid] = e

def members(pid):
    out = []
    def walk(o):
        for c in o.children:
            if c.type in ('MESH', 'CURVE'): out.append(c)
            walk(c)
    walk(roots[pid]); return out
MEMB = {p[0]: members(p[0]) for p in PARTS}

def corners(pid):
    pts = []
    for o in MEMB[pid]:
        for c in o.bound_box: pts.append(o.matrix_world @ Vector(c))
    return pts

def place(u):
    for pid, off, dl, an in PARTS:
        roots[pid].location = off * ease((u - dl) / (1 - DMAX))
    bpy.context.view_layer.update()

def look(pos, target):
    q = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y')
    cam.matrix_world = Matrix.Translation(pos) @ q.to_matrix().to_4x4()
    bpy.context.view_layer.update()

def fit(u, margin, ids=None, yaw_el=None):
    yaw = math.radians(46 - 1 * ease(u)); el = math.radians(11 + 15 * ease(u))
    if yaw_el: yaw, el = math.radians(yaw_el[0]), math.radians(yaw_el[1])
    d = Vector((-math.cos(el) * math.cos(yaw), -math.cos(el) * math.sin(yaw), math.sin(el)))
    if ids is None: pts = [p for pr in PARTS for p in corners(pr[0])]
    else:   # a single object: fit its real outline, not its box
        pts = []; dg = bpy.context.evaluated_depsgraph_get()
        for pid in ids:
            for o in MEMB[pid]:
                e = o.evaluated_get(dg); me = e.to_mesh(); vs = me.vertices; k = max(1, len(vs) // 400)
                pts += [o.matrix_world @ vs[i].co for i in range(0, len(vs), k)]; e.to_mesh_clear()
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    target = (lo + hi) / 2
    dist = 3.0
    for it in range(4):
        a, b = 0.15, 30.0
        for _ in range(26):
            mid = (a + b) / 2; look(target + d * mid, target)
            ok = True
            for p in pts:
                v = world_to_camera_view(scene, cam, p)
                if not (margin < v.x < 1 - margin and margin < v.y < 1 - margin): ok = False; break
            if ok: b = mid
            else: a = mid
        dist = b; look(target + d * dist, target)
        vs = [world_to_camera_view(scene, cam, p) for p in pts]
        cx = (min(v.x for v in vs) + max(v.x for v in vs)) / 2 - 0.5
        cy = (min(v.y for v in vs) + max(v.y for v in vs)) / 2 - 0.5
        wv = dist * cam_d.sensor_width / cam_d.lens
        mw = cam.matrix_world.to_3x3()
        target = target + mw @ Vector((cx * wv, cy * wv, 0))
    look(target + d * dist, target)
    return dist

data = {'frames': NF, 'size': SIZE, 'parts': {p[0]: {'at': [], 'box': []} for p in PARTS}}
cams = []
for i in range(NF):
    u = i / (NF - 1); place(u); fit(u, 0.04 - 0.012 * ease(u))
    cams.append(cam.matrix_world.copy())
    for pid, off, dl, an in PARTS:
        v = world_to_camera_view(scene, cam, anchors[pid].matrix_world.translation)
        vs = [world_to_camera_view(scene, cam, p) for p in corners(pid)]
        data['parts'][pid]['at'].append([round(v.x, 4), round(1 - v.y, 4)])
        data['parts'][pid]['box'].append([round(min(q.x for q in vs), 4), round(1 - max(q.y for q in vs), 4),
                                          round(max(q.x for q in vs), 4), round(1 - min(q.y for q in vs), 4)])
os.makedirs(os.path.join(APP, 'content'), exist_ok=True)
with open(os.path.join(APP, 'content', 'corner.json'), 'w') as f:
    json.dump(data, f, separators=(',', ':'))
print('positions written')

if 'seq' in MODES:
    scene.cycles.samples = min(SAMPLES, 20)   # the denoiser does the rest; keeps 32 frames quick on a shared machine
    for i in FRAMES:
        u = i / (NF - 1); place(u); cam.matrix_world = cams[i]; bpy.context.view_layer.update()
        scene.render.filepath = os.path.join(OUT, ('t_%03d.png' if SCALE < 0.9 else 'f_%03d.png') % i)
        bpy.ops.render.render(write_still=True)
        print('frame', i, 'done')

# the wheel turning on its hub, 72 degrees in 24 steps: a seamless loop that starts on frame 0 of the sequence
if 'spin' in MODES:
    NS = 24
    place(0.0); cam.matrix_world = cams[0]
    os.makedirs(os.path.join(APP, 'assets-src', 'spin'), exist_ok=True)
    for k in FRAMES:
        th = -(k / NS) * math.radians(72)
        Rm = Matrix.Translation(C) @ Matrix.Rotation(th, 4, 'X') @ Matrix.Translation(-C)
        for pid in ('tyre', 'alloy', 'disc', 'hub'): roots[pid].matrix_basis = Rm
        bpy.context.view_layer.update()
        scene.render.filepath = os.path.join(APP, 'assets-src', 'spin', 's_%03d.png' % k)
        bpy.ops.render.render(write_still=True)
        print('spin', k, 'done')

# each part alone, for the service menu (small and quick: the render queue is shared)
if 'parts' in MODES:
    place(0.0)
    PX = int(arg('--px', '760')); MARGIN = float(arg('--margin', '0.08')); SUF = arg('--suffix', '')
    floor.hide_render = True   # clean cut-outs: no scrap of floor shadow to fall across the names on the cards
    scene.render.resolution_x = PX; scene.render.resolution_y = PX
    only = arg('--only', '')
    os.makedirs(os.path.join(APP, 'assets-src', 'parts'), exist_ok=True)
    for pid, off, dl, an in PARTS:
        if only and pid not in only.split(','): continue
        for q in PARTS:
            for o in MEMB[q[0]]: o.hide_render = (q[0] != pid)
        fit(0.0, MARGIN, ids=[pid], yaw_el=(float(arg('--yaw', '40')), float(arg('--el', '16'))))
        scene.render.filepath = os.path.join(APP, 'assets-src', 'parts', pid + SUF + '.png')
        bpy.ops.render.render(write_still=True)
        print('part', pid, 'done')
    if not SUF:   # the caliper again, large, for the head of the estimate page
        scene.render.resolution_x = scene.render.resolution_y = 1100
        for q in PARTS:
            for o in MEMB[q[0]]: o.hide_render = (q[0] != 'caliper')
        fit(0.0, 0.02, ids=['caliper'], yaw_el=(40, 16))
        scene.render.filepath = os.path.join(APP, 'assets-src', 'parts', 'caliper-l.png'); bpy.ops.render.render(write_still=True)
    for q in PARTS:
        for o in MEMB[q[0]]: o.hide_render = False
    floor.hide_render = False

# the wheel square on, with nothing that stays still: it is turned in the browser for the torque interlude
if 'face' in MODES:
    place(0.0)
    turning = ('tyre', 'alloy', 'disc', 'hub')
    for q in PARTS:
        for o in MEMB[q[0]]: o.hide_render = (q[0] not in turning)
    floor.hide_render = True
    PX = int(arg('--px', '720'))
    scene.render.resolution_x = PX; scene.render.resolution_y = PX
    fit(0.0, 0.03, ids=['tyre'], yaw_el=(0.01, 0.01))
    scene.render.filepath = os.path.join(APP, 'assets-src', 'parts', 'face.png')
    bpy.ops.render.render(write_still=True)
    print('face done')

# one close view of the wheel after detailing; frames.mjs makes the dusty twin from the same picture
if 'detail' in MODES:
    place(0.0)
    scene.render.resolution_x = 1200; scene.render.resolution_y = 960
    cam_d.lens = 72
    target = Vector(W(-0.09, -0.05, -0.03))
    yaw = math.radians(30); el = math.radians(7)
    d = Vector((-math.cos(el) * math.cos(yaw), -math.cos(el) * math.sin(yaw), math.sin(el)))
    look(target + d * 1.08, target)
    os.makedirs(os.path.join(APP, 'assets-src', 'still'), exist_ok=True)
    def P(m): return m.node_tree.nodes['Principled BSDF'].inputs
    def setm(m, color=None, rough=None, coat=None, spec=None, metal=None):
        if color is not None: P(m)['Base Color'].default_value = (*color, 1)
        if rough is not None: P(m)['Roughness'].default_value = rough
        if coat is not None: P(m)['Coat Weight'].default_value = coat
        if spec is not None: P(m)['Specular IOR Level'].default_value = spec
        if metal is not None: P(m)['Metallic'].default_value = metal
    # after: dressed tyre, coated alloy
    setm(M_RUBBER, (0.011, 0.011, 0.012), 0.38, 0, 0.5)
    setm(M_ALLOY, (0.50, 0.51, 0.53), 0.18, 0.9, None, 1.0)
    setm(M_DISC, (0.46, 0.47, 0.48), 0.30)
    setm(M_NUT, (0.10, 0.10, 0.11), 0.3)
    setm(M_BLACK, (0.03, 0.03, 0.032), 0.36, 0.3)
    scene.render.filepath = os.path.join(APP, 'assets-src', 'still', 'detail-after.png')
    bpy.ops.render.render(write_still=True)
    print('detail done')

for MODE in ('key', 'box'):   # last: the box puts rust on the shared materials
    if MODE in MODES:
        cam_d.lens = 80
        exec(compile(open(os.path.join(HERE, 'day.py')).read(), 'day.py', 'exec'))
