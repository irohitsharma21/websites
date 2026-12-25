# Mesh and material helpers for the Sheesham Grove School diorama. Everything is modelled in code; no outside assets.
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix

def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)

MATS = {}
def mat(name, color='#ffffff', rough=0.6, metal=0.0, bump=0.0, bscale=20.0, var=0.0, vscale=3.0, sss=0.0, coat=0.0,
        emit=None, estr=0.0, spec=0.5, var2=None):
    """A Principled material with optional noise bump and a second colour mixed in by noise."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    p = N.get('Principled BSDF')
    p.inputs['Base Color'].default_value = lin(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = spec
    if sss: 
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (0.08, 0.04, 0.03)
    if coat: p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = 0.12
    if emit: 
        p.inputs['Emission Color'].default_value = lin(emit); p.inputs['Emission Strength'].default_value = estr
    if var or bump:
        g = N.new('ShaderNodeNewGeometry')
    if var:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = vscale; n.inputs['Detail'].default_value = 6
        r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 0.35; r.inputs['From Max'].default_value = 0.68
        r.inputs['To Max'].default_value = var
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'
        x.inputs[6].default_value = lin(color); x.inputs[7].default_value = lin(var2 or '#000000')
        L.new(g.outputs['Position'], n.inputs['Vector']); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], x.inputs[0])
        L.new(x.outputs[2], p.inputs['Base Color'])
    if bump:
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = bscale; n2.inputs['Detail'].default_value = 4
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = 0.02
        L.new(g.outputs['Position'], n2.inputs['Vector']); L.new(n2.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    MATS[name] = m
    return m

def leaf_mat(name='leaf', trans=0.42):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links
    p = N.get('Principled BSDF'); out = N.get('Material Output')
    a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'
    p.inputs['Roughness'].default_value = 0.42
    p.inputs['Specular IOR Level'].default_value = 0.45
    t = N.new('ShaderNodeBsdfTranslucent')
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value = 0.47; h.inputs['Saturation'].default_value = 1.15; h.inputs['Value'].default_value = 1.9
    x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = trans
    L.new(a.outputs['Color'], p.inputs['Base Color']); L.new(a.outputs['Color'], h.inputs['Color']); L.new(h.outputs[0], t.inputs['Color'])
    L.new(p.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs['Surface'])
    MATS[name] = m
    return m

# ── groups (render layers) ──
GROUPS = {}
CUR = ['mid']
def group(name): CUR[0] = name
def link(ob):
    c = GROUPS.get(CUR[0])
    if not c:
        c = bpy.data.collections.new(CUR[0]); bpy.context.scene.collection.children.link(c); GROUPS[CUR[0]] = c
    c.objects.link(ob)
    return ob

# ── bags: many small shapes joined into one mesh per material ──
BAGS = {}
XF = [Matrix.Identity(4)]
class at:
    """with at(x, y, z, rz, s): shapes inside are placed in this local frame."""
    def __init__(self, x=0, y=0, z=0, rz=0, s=1, m=None):
        self.m = m or (Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(s, 4))
    def __enter__(self): XF.append(XF[-1] @ self.m)
    def __exit__(self, *a): XF.pop()

def put(material, verts, faces, smooth=False):
    b = BAGS.setdefault((CUR[0], material.name), dict(v=[], f=[], s=[], n=0, m=material))
    M = np.array(XF[-1]); v = np.asarray(verts, dtype=float)
    v = v @ M[:3, :3].T + M[:3, 3]
    b['v'].append(v); n = b['n']
    b['f'] += [tuple(i + n for i in f) for f in faces]; b['s'] += [smooth] * len(faces); b['n'] += len(v)

def flush():
    for (g, name), b in BAGS.items():
        me = bpy.data.meshes.new(f'{g}-{name}')
        me.from_pydata(np.concatenate(b['v']).tolist(), [], b['f'])
        me.polygons.foreach_set('use_smooth', b['s'])
        me.materials.append(b['m']); me.update()
        CUR[0] = g; link(bpy.data.objects.new(f'{g}-{name}', me))
    BAGS.clear()

def _frame(d):
    d = Vector(d).normalized()
    up = Vector((0, 0, 1)) if abs(d.z) < 0.95 else Vector((1, 0, 0))
    a = d.cross(up).normalized(); b = a.cross(d)
    return np.array(a), np.array(b), np.array(d)

def tube(m, pts, radii, n=14, caps=True, smooth=True):
    """Round tube through points with a radius at each one; ends closed."""
    pts = [np.array(p, float) for p in pts]; vs = []; fs = []
    k = len(pts); a = None
    for i, p in enumerate(pts):
        d = pts[min(i + 1, k - 1)] - pts[max(i - 1, 0)]
        if np.linalg.norm(d) < 1e-9: d = np.array([0, 0, 1.0])
        d = d / np.linalg.norm(d)
        if a is None: a = _frame(d)[0]
        a = a - d * np.dot(a, d); a = a / (np.linalg.norm(a) or 1)  # carried along, so the tube never pinches
        b = np.cross(d, a); r = radii[i] if hasattr(radii, '__len__') else radii
        for j in range(n):
            t = 2 * math.pi * j / n
            vs.append(p + r * (math.cos(t) * a + math.sin(t) * b))
    for i in range(k - 1):
        for j in range(n):
            q = (j + 1) % n
            fs.append((i * n + j, i * n + q, (i + 1) * n + q, (i + 1) * n + j))
    put(m, vs, fs, smooth)
    if caps:
        put(m, vs[:n], [tuple(range(n))[::-1]]); put(m, vs[-n:], [tuple(range(n))])

def capsule(m, p, q, r1, r2=None, n=14):
    r2 = r1 if r2 is None else r2
    p = np.array(p, float); q = np.array(q, float); d = q - p; L = np.linalg.norm(d) or 1e-6; d = d / L
    pts = []; rs = []
    for i in range(6):
        a = math.pi / 2 * (1 - i / 5); pts.append(p - d * r1 * math.sin(a)); rs.append(max(1e-4, r1 * math.cos(a)))
    for i in range(6):
        a = math.pi / 2 * i / 5; pts.append(q + d * r2 * math.sin(a)); rs.append(max(1e-4, r2 * math.cos(a)))
    # explicit frame so the caps do not twist
    a, b, _ = _frame(d); vs = []; fs = []
    for c, r in zip(pts, rs):
        for j in range(n):
            t = 2 * math.pi * j / n; vs.append(c + r * (math.cos(t) * a + math.sin(t) * b))
    for i in range(len(pts) - 1):
        for j in range(n): fs.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    put(m, vs, fs, True)

def ball(m, c, r, n=20, zmin=-1.0, ymax=None):
    """Ellipsoid; r is a number or (rx, ry, rz). zmin cuts the bottom off (for hair, domes)."""
    r = r if hasattr(r, '__len__') else (r, r, r); vs = []; fs = []; k = n // 2 + 1
    lo = math.asin(max(-1, zmin))
    for i in range(k):
        p = lo + (math.pi / 2 - lo) * i / (k - 1)
        for j in range(n):
            t = 2 * math.pi * j / n
            vs.append((c[0] + r[0] * math.cos(p) * math.cos(t), c[1] + r[1] * math.cos(p) * math.sin(t), c[2] + r[2] * math.sin(p)))
    for i in range(k - 1):
        for j in range(n): fs.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    put(m, vs, fs, True)

def lathe(m, prof, c=(0, 0, 0), n=48, smooth=True):
    vs = []; fs = []
    for (r, z) in prof:
        for j in range(n):
            t = 2 * math.pi * j / n; vs.append((c[0] + r * math.cos(t), c[1] + r * math.sin(t), c[2] + z))
    for i in range(len(prof) - 1):
        for j in range(n): fs.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    put(m, vs, fs, smooth)

def box(m, x0, x1, y0, y1, z0, z1, r=0.02):
    """Box with a small chamfer so every edge catches light."""
    r = min(r, (x1 - x0) * .45, (y1 - y0) * .45, (z1 - z0) * .45)
    bm = bmesh.new()
    for x, sx in ((x0, 1), (x1, -1)):
        for y, sy in ((y0, 1), (y1, -1)):
            for z, sz in ((z0, 1), (z1, -1)):
                bm.verts.new((x, y + sy * r, z + sz * r)); bm.verts.new((x + sx * r, y, z + sz * r)); bm.verts.new((x + sx * r, y + sy * r, z))
    bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.02, verts=bm.verts, edges=bm.edges)
    bm.verts.index_update()
    put(m, [v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); bm.free()

def plate(m, outline, holes, y, t, bevel=0.03, group_=None):
    """A standing plate (x, z outline) with real holes, front face at y, thickness t going back."""
    cu = bpy.data.curves.new('plate', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    cu.extrude = max(0.001, t / 2 - bevel); cu.bevel_depth = bevel; cu.bevel_resolution = 1
    # keep the outside size: the bevel grows outwards
    for poly in [outline] + holes:
        sp = cu.splines.new('POLY'); sp.points.add(len(poly) - 1); sp.use_cyclic_u = True
        for p, (x, z) in zip(sp.points, poly): p.co = (x, z, 0, 1)
    cu.materials.append(m)
    ob = bpy.data.objects.new('plate', cu)
    ob.matrix_world = XF[-1] @ Matrix.Translation((0, y + t / 2, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    return link(ob)

def rect(x0, x1, z0, z1): return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
def arch(cx, w, z0, zs, n=18, k=1.0):
    r = w / 2
    return [(cx - r, z0), (cx + r, z0)] + [(cx + r * math.cos(math.pi * i / n), zs + k * r * math.sin(math.pi * i / n)) for i in range(n + 1)]
def rrect(x0, x1, z0, z1, r, n=6):
    out = []
    for cx, cz, a0 in ((x1 - r, z0 + r, -90), (x1 - r, z1 - r, 0), (x0 + r, z1 - r, 90), (x0 + r, z0 + r, 180)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); out.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return out

FONT = [None]
def text(m, s, x, y, z, size, depth=0.03, rz=0, flat=False, align='CENTER'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.extrude = depth; cu.align_x = align; cu.align_y = 'CENTER'
    if FONT[0]: cu.font = FONT[0]
    cu.materials.append(m)
    ob = bpy.data.objects.new('t', cu)
    R = Matrix.Rotation(rz, 4, 'Z') if flat else Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
    ob.matrix_world = XF[-1] @ Matrix.Translation((x, y, z)) @ R
    return link(ob)

# ── foliage ──
LEAF = np.array([(0, 0, 0), (-.34, .22, .06), (-.42, .52, .07), (0, 1.14, -.06), (.42, .52, .07), (.34, .22, .06), (0, .55, -.02)])
LTRI = np.array([(0, 6, 1), (1, 6, 2), (2, 6, 3), (0, 5, 6), (5, 4, 6), (4, 3, 6)])
def mesh_np(name, V, F, C, material, smooth=False):
    me = bpy.data.meshes.new(name); nv = len(V); nf = len(F); k = F.shape[1]
    me.vertices.add(nv); me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(nf * k); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set('loop_start', np.arange(0, nf * k, k, dtype=np.int32))
    try: me.polygons.foreach_set('loop_total', np.full(nf, k, dtype=np.int32))
    except Exception: pass
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(nf, dtype=bool))
    me.update(calc_edges=True)
    if C is not None:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.concatenate([C, np.ones((nv, 1))], 1).astype(np.float32).ravel())
    me.materials.append(material)
    return link(bpy.data.objects.new(name, me))

def norm(a): return a / np.maximum(1e-9, np.linalg.norm(a, axis=-1, keepdims=True))

def scatter_leaves(name, P, Nrm, size, rng, tones, material=None, droop=0.5, along=None):
    """Leaflets at points P, faces roughly turned to Nrm, tips hanging down and outwards."""
    n = len(P)
    tip = norm(Nrm * 0.7 + rng.normal(0, .55, (n, 3)) + np.array([0, 0, -droop])) if along is None else along
    nn = norm(Nrm + np.array([0, 0, .5]) + rng.normal(0, .45, (n, 3)))
    side = norm(np.cross(tip, nn)); nn = np.cross(side, tip)
    s = (size * rng.uniform(.7, 1.25, n))[:, None, None]
    V = P[:, None, :] + s * (LEAF[None, :, 0:1] * side[:, None, :] + LEAF[None, :, 1:2] * tip[:, None, :] + LEAF[None, :, 2:3] * nn[:, None, :])
    F = LTRI[None] + (np.arange(n) * 7)[:, None, None]
    T = np.array([lin(t)[:3] for t in tones]); c = T[rng.integers(0, len(T), n)] * rng.uniform(.75, 1.2, (n, 1))
    C = np.repeat(c[:, None, :], 7, 1)
    return mesh_np(name, V.reshape(-1, 3), F.reshape(-1, 3), C.reshape(-1, 3), material or leaf_mat())

def tree(x, y, h, crown_r, seed, trunk_r=0.42, lean=0.0, leaf=0.26, clusters=46, per=150, tones=None, flat=0.72, bark=None):
    """A sheesham: crooked trunk, spreading limbs, and leaflets in alternate sprays round every limb end."""
    rng = np.random.default_rng(seed)
    tones = tones or ['#4d8a30', '#64a43a', '#82bb45', '#3c7a30', '#a3cc52', '#72ae40']
    bark = bark or mat('bark', '#6d5039', .95, bump=1.0, bscale=9, var=.6, vscale=5, var2='#3a2a1e')
    base = np.array([x, y, 0.0]); top = base + np.array([lean, 0, h - crown_r * flat * 1.15])
    pts = []; rs = []
    for i in range(9):
        t = i / 8; w = np.array([math.sin(t * 5 + seed) * .16, math.cos(t * 4 + seed) * .12, 0]) * (0.3 + t)
        pts.append(base + (top - base) * t + w); rs.append(trunk_r * (1.55 if i == 0 else 1.12 if i == 1 else 1 - .42 * t))
    tube(bark, pts, rs, 16)
    top = pts[-1]
    # root flare
    for a in np.linspace(0, 2 * math.pi, 6)[:-1] + seed:
        d = np.array([math.cos(a), math.sin(a), 0]); tube(bark, [base + d * trunk_r * .6 + np.array([0, 0, .55]), base + d * trunk_r * 1.7 + np.array([0, 0, .04])], [trunk_r * .45, trunk_r * .16], 8)
    cen = np.array([x + lean, y, h - crown_r * flat])
    # cluster centres on a flattened ball, more on the outside
    d = norm(rng.normal(0, 1, (clusters, 3))); d[:, 2] = np.where(d[:, 2] < -.55, -d[:, 2] * .5, d[:, 2]); d = norm(d)
    rad = crown_r * rng.uniform(.42, .92, clusters) ** .7
    K = cen + d * rad[:, None] * np.array([1, 1, flat])
    limbs = K[np.argsort(K[:, 2])][: max(8, clusters // 3)]
    for c in limbs:
        s = pts[-1 - int(rng.integers(0, 3))]; mid = (s + c) / 2 + np.array([0, 0, -.35]) + rng.normal(0, .25, 3)
        tube(bark, [s, s * .55 + mid * .45, mid, mid * .4 + c * .6, c], [trunk_r * .46, trunk_r * .34, trunk_r * .24, trunk_r * .15, .03], 8)
    P = []; Nn = []
    for c in K:
        r = crown_r * rng.uniform(.26, .42); u = norm(rng.normal(0, 1, (per, 3)))
        # sprays: short rows of alternate leaflets
        q = c + u * (r * rng.uniform(.55, 1.05, (per, 1))) * np.array([1.12, 1.12, .8])
        dirn = norm(u + rng.normal(0, .5, (per, 3)) + np.array([0, 0, -.25]))
        for k in range(5):
            sgn = 1 if k % 2 else -1
            sd = norm(np.cross(dirn, np.array([0, 0, 1.0]) + rng.normal(0, .15, (per, 3))))
            P.append(q + dirn * (k * leaf * .55) + sd * sgn * leaf * .12); Nn.append(norm(u + sd * sgn * .9))
    P = np.concatenate(P); Nn = np.concatenate(Nn)
    return scatter_leaves(f'leaves{seed}', P, Nn, leaf, rng, tones)

def grass(name, x0, x1, y0, y1, n, h, seed, tones, material=None, bare=()):
    """Blades over a rectangle, except on the bare rectangles (x0, x1, y0, y1)."""
    rng = np.random.default_rng(seed)
    P = np.stack([rng.uniform(x0, x1, n), rng.uniform(y0, y1, n), np.zeros(n)], 1)
    for (a, b, c, d) in bare: P = P[~((P[:, 0] > a) & (P[:, 0] < b) & (P[:, 1] > c) & (P[:, 1] < d))]
    n = len(P)
    a = rng.uniform(0, 2 * math.pi, n); sd = np.stack([np.cos(a), np.sin(a), np.zeros(n)], 1)
    lean = np.stack([rng.normal(0, .35, n), rng.normal(0, .35, n), np.ones(n)], 1)
    H = (h * rng.uniform(.5, 1.3, n))[:, None]; w = (h * .11)
    V = np.stack([P - sd * w, P + sd * w, P + lean * H * .6 + sd * w * .6, P + lean * H * np.array([1.5, 1.5, 1])], 1)
    F = np.array([(0, 1, 2), (0, 2, 3)])[None] + (np.arange(n) * 4)[:, None, None]
    T = np.array([lin(t)[:3] for t in tones]); c = T[rng.integers(0, len(T), n)] * rng.uniform(.8, 1.2, (n, 1))
    C = np.repeat(c[:, None, :], 4, 1); C[:, :2] *= .55
    return mesh_np(name, V.reshape(-1, 3), F.reshape(-1, 3), C.reshape(-1, 3), material or leaf_mat('grass', .25))

def gpu(scene, samples):
    scene.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = (d.type == 'METAL')
    scene.cycles.device = 'GPU'; scene.cycles.samples = samples; scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 7; scene.cycles.diffuse_bounces = 3; scene.cycles.transparent_max_bounces = 8
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'AgX'
