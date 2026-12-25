# Pictures of the building for the lower sections: the deck, two living rooms, the pool, the lobby, the lounge, the street.
# node scripts/blender.mjs apps/realestate/blender/pictures.py -- --shot deck [--scale 0.3 --samples 24]
# Every room uses the real floor height (3.3 m) and the deck and glass lines of content/geometry.json.
import bpy, sys, os, math, random
import numpy as np
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d): return argv[argv.index('--' + n) + 1] if ('--' + n) in argv else d
SHOT = arg('shot', 'deck'); SCALE = float(arg('scale', '1')); SAMPLES = int(arg('samples', '72'))
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'assets-src')
MODELS = os.path.join(HERE, '..', '..', 'interiors', 'assets-src', 'models')   # Poly Haven, CC0, read only
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; random.seed(7); np.random.seed(7)

# ---------- materials
def mat(name, col, rough=.5, metal=0., bump=0., scale=40., kind='noise', col2=None, stretch=(1, 1, 1), spec=None, coat=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06
    if bump or col2:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 6
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
            nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
        if col2:
            rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (*col, 1); rp.color_ramp.elements[1].color = (*col2, 1)
            rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[1].position = .65
            nt.links.new(nz.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], b.inputs['Base Color'])
    return m
def planks(name, a, b_, rough=.35, width=.18, length=2.2, along='y', coat=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); br = nt.nodes.new('ShaderNodeTexBrick')
    if along == 'y': mp.inputs['Rotation'].default_value = (0, 0, math.pi / 2)
    br.inputs['Color1'].default_value = (*a, 1); br.inputs['Color2'].default_value = (*b_, 1); br.inputs['Mortar'].default_value = (*(x * .25 for x in a), 1)
    br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = length; br.inputs['Row Height'].default_value = width; br.inputs['Mortar Size'].default_value = .004; br.inputs['Bias'].default_value = 0
    nz = nt.nodes.new('ShaderNodeTexNoise'); ms = nt.nodes.new('ShaderNodeMapping'); ms.inputs['Scale'].default_value = (30, 1.6, 6) if along == 'y' else (1.6, 30, 6); nz.inputs['Scale'].default_value = 2; nz.inputs['Detail'].default_value = 8
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .55
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], br.inputs['Vector']); nt.links.new(tc.outputs['Object'], ms.inputs['Vector']); nt.links.new(ms.outputs['Vector'], nz.inputs['Vector'])
    nt.links.new(br.outputs['Color'], mx.inputs[6]); nt.links.new(nz.outputs['Color'], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .004; nt.links.new(br.outputs['Fac'], bp.inputs['Height']); bp.invert = True; nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
def emit(name, col, s, camera_only=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = s
    nt.links.new(e.outputs[0], o.inputs[0]); return m
def glassm(name='glass', r0=.05, r1=.9, tint=(.93, .97, .98), rough=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); g = nt.nodes.new('ShaderNodeBsdfGlossy'); f = nt.nodes.new('ShaderNodeFresnel'); mr = nt.nodes.new('ShaderNodeMapRange')
    t.inputs['Color'].default_value = (*tint, 1); g.inputs['Roughness'].default_value = rough; f.inputs['IOR'].default_value = 1.5
    mr.inputs['From Min'].default_value = .04; mr.inputs['To Min'].default_value = r0; mr.inputs['To Max'].default_value = r1
    nt.links.new(f.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], mix.inputs[0]); nt.links.new(t.outputs[0], mix.inputs[1]); nt.links.new(g.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], o.inputs[0]); return m
WARM = (1., .66, .36); SOFTW = (1., .74, .47)
M = dict(
    plaster=mat('plaster', (.62, .57, .5), .9, bump=.05, scale=60), white=mat('white', (.78, .75, .7), .8), stone=mat('stone', (.42, .38, .33), .28, col2=(.55, .5, .44), scale=3, bump=.02, coat=.3),
    slab=mat('slab', (.5, .48, .46), .7, bump=.08, scale=25), metal=mat('metal', (.02, .018, .016), .35, .9), bronze=mat('bronze', (.22, .12, .06), .32, .95), brass=mat('brass', (.6, .4, .17), .25, 1.),
    oak=planks('oak', (.36, .21, .115), (.27, .15, .08), .32, coat=.25), teak=planks('teak', (.34, .19, .1), (.25, .135, .07), .5, .12, 3.0), walnut=mat('walnut', (.14, .07, .035), .35, col2=(.22, .115, .055), scale=3, stretch=(14, 1, 1), coat=.2),
    linen=mat('linen', (.55, .5, .43), .95, bump=.35, scale=220), blue=mat('blue', (.028, .062, .115), .92, bump=.35, scale=240), rust=mat('rust', (.42, .16, .055), .9, bump=.3, scale=240), wool=mat('wool', (.46, .41, .35), 1., bump=.9, scale=150, col2=(.36, .32, .28)),
    leaf=mat('leaf', (.03, .075, .025), .6, col2=(.05, .1, .035), scale=8), pot=mat('pot', (.1, .1, .1), .6), glass=glassm(), rail=glassm('rail', .06, .8), black=mat('black', (.015, .015, .018), .3),
    lamp=emit('lamp', SOFTW, 22), cove=emit('cove', WARM, 9), shade=emit('shade', (1, .72, .44), 5.5), spot=emit('spot', (1, .8, .58), 60),
)
def link(o): S.collection.objects.link(o); return o
def mesh(name, v, f, m, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = link(bpy.data.objects.new(name, me)); me.materials.append(M[m] if isinstance(m, str) else m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o
def box(x0, x1, y0, y1, z0, z1, m, bevel=0., seg=3):
    c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); a, b, d = (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2
    v = [(sx * a, sy * b, sz * d) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = mesh('box', v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, bevel > .02); o.location = c
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'NONE'
    return o
def cushion(x, y, z, w, d, h, m, rot=0., puff=.35):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.scale = (w, d, h); bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(w, d, h) * .32; md.segments = 4; s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2
    o.location = (x, y, z); o.rotation_euler = rot if isinstance(rot, tuple) else (0, 0, rot); o.data.materials.append(M[m])
    for p in o.data.polygons: p.use_smooth = True
    return o
def cyl(x, y, z0, z1, r, m, r2=None, n=48):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); o = bpy.context.active_object; o.data.materials.append(M[m])
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o
def ball(x, y, z, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=20, location=(x, y, z)); o = bpy.context.active_object; o.data.materials.append(M[m])
    for p in o.data.polygons: p.use_smooth = True
    return o
def model(mid, loc, rz=0., sc=1.):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, mid, mid + '.gltf')); new = [o for o in bpy.data.objects if o not in before]
    r = link(bpy.data.objects.new(mid, None))
    for o in new:
        if o.parent is None: o.parent = r
    r.location = loc; r.rotation_euler = (0, 0, rz); r.scale = (sc,) * 3
def curtain(x0, x1, y, z0, z1, m='linen', axis='x', waves=26, amp=.05):
    v, f, n = [], [], 220
    for i in range(n + 1):
        t = i / n; a = x0 + (x1 - x0) * t; b = y + amp * math.sin(t * waves * abs(x1 - x0)) + amp * .4 * math.sin(t * 61)
        for z in (z0, z1): v.append((a, b, z) if axis == 'x' else (b, a, z))
    for i in range(n): f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    cm = bpy.data.materials.get('sheer')
    if cm is None:
        cm = bpy.data.materials.new('sheer'); cm.use_nodes = True; nt = cm.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); a = nt.nodes.new('ShaderNodeMixShader'); b = nt.nodes.new('ShaderNodeMixShader')
        d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); d.inputs[0].default_value = (.7, .64, .56, 1); t.inputs[0].default_value = (.75, .68, .58, 1)
        a.inputs[0].default_value = .45; b.inputs[0].default_value = .2; nt.links.new(d.outputs[0], a.inputs[1]); nt.links.new(t.outputs[0], a.inputs[2]); nt.links.new(a.outputs[0], b.inputs[1]); nt.links.new(tr.outputs[0], b.inputs[2]); nt.links.new(b.outputs[0], o.inputs[0])
    return mesh('curtain', v, f, cm, True)
def area(loc, target, size, power, col=SOFTW, sy=None):
    from mathutils import Vector
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = col; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = False
def point(loc, power, col=SOFTW, r=.05):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = col; l.shadow_soft_size = r; o = link(bpy.data.objects.new('p', l)); o.location = loc
def camera(loc, look, lens, shift=(0, 0), level=True):
    from mathutils import Vector
    c = bpy.data.cameras.new('c'); c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_start = .05; c.clip_end = 20000; o = link(bpy.data.objects.new('c', c)); o.location = loc
    d = Vector(look) - Vector(loc)
    if level: d.z = 0
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); S.camera = o; return c

# ---------- sky and city
def sky(rot, strength, horizon_mix=True):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    img = bpy.data.images.load(os.path.join(SRC, 'hdri', arg('hdri', 'belfast_sunset_puresky_8k') + '.hdr'))
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = img; mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot))
    hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.35
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (.62, .78, 1.12, 1)
    nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], env.inputs[0]); nt.links.new(env.outputs[0], hs.inputs['Color']); nt.links.new(hs.outputs[0], mx.inputs[6]); nt.links.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = strength
def haze_mat(name, base, lights, density, haze):
    """City blocks: random lit windows worked out from position, sinking into haze with distance."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    o = N('ShaderNodeOutputMaterial'); geo = N('ShaderNodeNewGeometry'); sep = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], sep.inputs[0])
    def mth(op, a, b=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, x in enumerate((a, b)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L(x, n.inputs[i])
        return n.outputs[0]
    def rnd(a, b, k=0.):   # one steady random colour per cell
        cv = N('ShaderNodeCombineXYZ'); L(a, cv.inputs[0]); L(b, cv.inputs[1]); cv.inputs[2].default_value = k
        wn = N('ShaderNodeTexWhiteNoise'); L(cv.outputs[0], wn.inputs[0]); sp = N('ShaderNodeSeparateColor'); L(wn.outputs['Color'], sp.inputs[0]); return sp.outputs
    def band(x, a, b): return mth('MULTIPLY', mth('GREATER_THAN', x, a), mth('LESS_THAN', x, b))
    # each block (they stand on a 46 x 58 m grid) has its own share of lit homes, its own light and its own window width
    X, Y, Z = sep.outputs; blk = rnd(mth('ROUND', mth('DIVIDE', X, 46)), mth('ROUND', mth('DIVIDE', Y, 58)), 7.)
    h = mth('ADD', X, Y); bay = mth('ADD', 2.6, mth('MULTIPLY', blk[1], 1.6)); u = mth('DIVIDE', h, bay); w_ = mth('DIVIDE', Z, 3.3)
    fx, fz = mth('FRACT', u), mth('FRACT', w_); win_ = rnd(mth('FLOOR', u), mth('FLOOR', w_), 1.); home = rnd(mth('FLOOR', mth('DIVIDE', u, 3)), mth('FLOOR', w_), 3.)
    nz = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'], nz.inputs[0]); side = mth('LESS_THAN', mth('ABSOLUTE', nz.outputs[2]), .5)
    pane = mth('MULTIPLY', mth('ADD', band(fx, .14, .47), band(fx, .52, .86)), band(fz, .30, .84))   # two panes with a mullion between
    share = mth('MULTIPLY', mth('ADD', .25, mth('MULTIPLY', blk[0], 1.5)), lights)
    lit = mth('MAXIMUM', mth('LESS_THAN', win_[0], mth('MULTIPLY', share, .55)), mth('MULTIPLY', mth('LESS_THAN', home[0], mth('MULTIPLY', share, .8)), mth('GREATER_THAN', win_[1], .3)))
    # most rooms are dim behind curtains, a few are bright; each is brighter near the ceiling
    glow = mth('MULTIPLY', mth('ADD', .10, mth('MULTIPLY', mth('POWER', win_[2], 2.6), 1.25)), mth('ADD', .45, mth('MULTIPLY', fz, .8)))
    win = mth('MULTIPLY', mth('MULTIPLY', mth('MULTIPLY', lit, pane), side), glow)
    rp = N('ShaderNodeValToRGB'); L(mth('ADD', mth('MULTIPLY', home[1], .7), mth('MULTIPLY', blk[2], .3)), rp.inputs[0]); rp.color_ramp.elements[0].color = (1, .40, .11, 1); rp.color_ramp.elements[1].color = (.80, .88, 1, 1)
    for at, col in ((.45, (1, .55, .22, 1)), (.8, (1, .74, .46, 1))): rp.color_ramp.elements.new(at).color = col
    # the walls: pale slab edges, darker glass, so an unlit block still reads as floors and windows
    slab = mth('MULTIPLY', mth('LESS_THAN', fz, .12), side); wall = mth('MULTIPLY', mth('ADD', .7, mth('MULTIPLY', blk[2], 1.1)), mth('SUBTRACT', mth('ADD', 1, mth('MULTIPLY', slab, .9)), mth('MULTIPLY', mth('MULTIPLY', pane, side), .6)))
    bc = N('ShaderNodeVectorMath'); bc.operation = 'SCALE'; bc.inputs[0].default_value = base; L(wall, bc.inputs['Scale'])
    e = N('ShaderNodeEmission'); L(rp.outputs[0], e.inputs[0]); L(mth('MULTIPLY', win, 1.5), e.inputs[1]); d = N('ShaderNodeBsdfDiffuse'); L(bc.outputs[0], d.inputs[0]); ad = N('ShaderNodeAddShader'); L(e.outputs[0], ad.inputs[0]); L(d.outputs[0], ad.inputs[1])
    cam = N('ShaderNodeCameraData'); fog = mth('SUBTRACT', 1, mth('EXPONENT', mth('MULTIPLY', cam.outputs['View Distance'], -density))); he = N('ShaderNodeEmission'); he.inputs[0].default_value = (*haze, 1); he.inputs[1].default_value = 1
    mx = N('ShaderNodeMixShader'); L(fog, mx.inputs[0]); L(ad.outputs[0], mx.inputs[1]); L(he.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); return m
def city(cx, cy, facing, spread=75, near=260, far=7000, haze=(.12, .085, .12), density=.00036, n=2600, road=False):
    """Blocks and street lights laid on a loose grid in the wedge the camera looks at."""
    v, f = [], []
    a0, a1 = math.radians(facing - spread), math.radians(facing + spread)
    for _ in range(n):
        r = near + (far - near) * random.random() ** 1.7; a = random.uniform(a0, a1); x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        x, y = round(x / 46) * 46, round(y / 58) * 58
        if road and abs(x) < 40: continue
        w, d = random.uniform(9, 17), random.uniform(9, 20); hgt = random.choice([10, 13, 16, 16, 20, 26, 33, 46, 60 if r > 900 else 24, 84 if r > 1300 else 18])
        k = len(v); v += [(x - w, y - d, 0), (x + w, y - d, 0), (x + w, y + d, 0), (x - w, y + d, 0), (x - w, y - d, hgt), (x + w, y - d, hgt), (x + w, y + d, hgt), (x - w, y + d, hgt)]
        f += [(k, k + 1, k + 5, k + 4), (k + 1, k + 2, k + 6, k + 5), (k + 2, k + 3, k + 7, k + 6), (k + 3, k, k + 4, k + 7), (k + 4, k + 5, k + 6, k + 7)]
    mesh('city', v, f, haze_mat('city', (.03, .032, .045), .13, density, haze))
    R = 16000; mesh('ground', [(-R, -R, 0), (R, -R, 0), (R, R, 0), (-R, R, 0)], [(0, 1, 2, 3)], haze_mat('ground', (.012, .013, .02), 0, density, haze))
    def dots(name, pts, col, s, size):
        vv, ff = [], []
        for (x, y, z) in pts:
            r = math.hypot(x - cx, y - cy); q = size * (.5 + r / 900); k = len(vv); vv += [(x - q, y, z), (x, y - q, z), (x + q, y, z), (x, y + q, z), (x, y, z + q), (x, y, z - q)]
            ff += [(k, k + 1, k + 4), (k + 1, k + 2, k + 4), (k + 2, k + 3, k + 4), (k + 3, k, k + 4), (k + 1, k, k + 5), (k + 2, k + 1, k + 5), (k + 3, k + 2, k + 5), (k, k + 3, k + 5)]
        o = mesh(name, vv, ff, emit(name, col, s)); o.visible_diffuse = False
    sod, whi, red = [], [], []
    def road(ang, off, half, step=30):
        c, s_ = math.cos(ang), math.sin(ang)
        for t in np.arange(-far, far, step):
            for side in (-1, 1): sod.append((cx + c * t - s_ * (off + side * half), cy + s_ * t + c * (off + side * half), 9))
            for _ in range(2):
                q = t + random.uniform(0, step); lane = random.uniform(.2, 1) * half * .7
                whi.append((cx + c * q - s_ * (off + lane), cy + s_ * q + c * (off + lane), 1)); red.append((cx + c * q - s_ * (off - lane), cy + s_ * q + c * (off - lane), 1))
    f0 = math.radians(facing)
    for ang, off, half in ((f0 + .22, -60, 13), (f0 - .5, 420, 10), (f0 + 1.35, 700, 12), (f0 + 1.5, 1500, 12), (f0 + 1.62, 2600, 14), (f0 - .1, 900, 9), (f0 + .05, -1100, 9)): road(ang, off, half)
    for _ in range(5200):
        r = near + (far - near) * random.random() ** 1.4; a = random.uniform(a0, a1); sod.append((round((cx + r * math.cos(a)) / 46) * 46 + 23 + random.uniform(-2, 2), cy + r * math.sin(a), 7))
    dots('sodium', sod, (1, .47, .14), 9, .55); dots('head', whi, (1, .85, .66), 9, .35); dots('tail', red, (1, .06, .02), 6, .3)

# ---------- furniture, sized in metres
def sofa(x, y, w, rz=0., m='linen', chaise=False, pillows=('rust', 'blue')):
    from mathutils import Matrix, Vector
    before = set(S.objects); d = .98
    box(-w / 2 + .06, w / 2 - .06, -d / 2 + .06, d / 2 - .04, .1, .26, 'walnut', .012)
    n = max(2, round(w / .95)); cw = (w - .3) / n
    for i in range(n): cushion(-w / 2 + .15 + cw * (i + .5), -.06, .36, cw * 1.0, d - .22, .24, m)
    for i in range(n): cushion(-w / 2 + .15 + cw * (i + .5), d / 2 - .19, .62, cw * .98, .27, .5, m, (-.16, 0, 0))
    for s in (-1, 1): cushion(s * (w / 2 - .09), 0, .42, .2, d, .44, m)
    if chaise: cushion(w / 2 - .55, -.85, .34, .95, .95, .26, m); box(w / 2 - 1.0, w / 2 - .1, -1.28, -.4, .1, .24, 'walnut', .012)
    cushion(-w / 2 + .42, .06, .64, .46, .16, .44, pillows[0], (-.3, 0, .25)); cushion(w / 2 - .45, .08, .63, .46, .16, .44, pillows[1], (-.3, 0, -.2))
    T = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, 'Z')
    for o in set(S.objects) - before: o.matrix_world = T @ (Matrix.Translation(o.location) @ o.rotation_euler.to_matrix().to_4x4() @ Matrix.Diagonal((*o.scale, 1)))
def lounge_chair(x, y, rz, m='linen'):
    from mathutils import Matrix
    before = set(S.objects); cushion(0, 0, .36, .7, .74, .2, m); cushion(0, .36, .66, .68, .2, .62, m, (-.28, 0, 0))
    for s in (-1, 1):
        for yy in (-.33, .36): cyl(s * .37, yy, 0, .56 if yy < 0 else .5, .016, 'walnut')
        box(s * .37 - .025, s * .37 + .025, -.38, .42, .54, .57, 'walnut', .01)
    T = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, 'Z')
    for o in set(S.objects) - before: o.matrix_world = T @ (Matrix.Translation(o.location) @ o.rotation_euler.to_matrix().to_4x4() @ Matrix.Diagonal((*o.scale, 1)))
def round_table(x, y, r, h, top='stone', leg='bronze'):
    cyl(x, y, h - .03, h, r, top, n=96); cyl(x, y, .02, h - .03, r * .09, leg); cyl(x, y, 0, .02, r * .5, leg, n=64)
def floor_lamp(x, y, h=1.62):
    cyl(x, y, 0, .02, .15, 'brass'); cyl(x, y, .02, h, .011, 'brass'); cyl(x, y, h - .06, h + .26, .23, 'shade', .17); point((x, y, h - .15), 22); point((x, y, h + .4), 14)
def pendant(x, y, z, top, r=.16):
    cyl(x, y, z + r, top, .005, 'metal', n=8); ball(x, y, z, r, 'shade'); point((x, y, z - r - .06), 12)
def dining(x, y, l=2.6, seats=3, rz=0):
    box(x - .5, x + .5, y - l / 2, y + l / 2, .72, .76, 'walnut', .012)
    for s in (-1, 1): box(x - .3, x + .3, y + s * (l / 2 - .4) - .03, y + s * (l / 2 - .4) + .03, 0, .72, 'bronze', .005)
    for i in range(seats):
        for s in (-1, 1):
            yy = y - l / 2 + l / seats * (i + .5); cushion(x + s * .72, yy, .45, .46, .46, .1, 'blue'); cushion(x + s * .94, yy, .74, .08, .44, .42, 'blue', (0, s * .1, 0))
            for a in (-.18, .18):
                for b in (-.18, .18): cyl(x + s * .72 + a, yy + b, 0, .42, .012, 'walnut', n=12)
def downlights(xs, ys, z, power=16):
    for x in xs:
        for y in ys:
            cyl(x, y, z - .012, z - .004, .045, 'spot', n=20); l = bpy.data.lights.new('s', 'SPOT'); l.energy = power; l.color = SOFTW; l.spot_size = 1.5; l.spot_blend = .9; l.shadow_soft_size = .05; o = link(bpy.data.objects.new('s', l)); o.location = (x, y, z - .03)
def art(x0, x1, y, z0, z1, axis='x'):
    """A plain colour-field picture: a dusk horizon in three bands."""
    def B(a, b, off, c, d, m): return box(a, b, y - off, y, c, d, m) if axis == 'x' else box(y - off, y, a, b, c, d, m)
    B(x0, x1, .035, z0, z1, 'walnut'); g = .03; h = z1 - z0; B(x0 + g, x1 - g, .04, z0 + g, z0 + h * .34, 'blue'); B(x0 + g, x1 - g, .04, z0 + h * .34, z0 + h * .46, 'rust'); B(x0 + g, x1 - g, .04, z0 + h * .46, z1 - g, 'wool')
def rug(x0, x1, y0, y1): box(x0, x1, y0, y1, 0, .036, 'wool', .008)
def books(x, y, z):
    box(x - .16, x + .16, y - .11, y + .11, z, z + .03, 'blue', .003); o = box(x - .13, x + .13, y - .09, y + .09, z + .03, z + .055, 'white', .003); o.rotation_euler = (0, 0, .2)
def shell(Zf): S.collection.objects   # placeholder for readability

W, H = 1600, 1000; EXPO = 0.; F2F = 3.3; CL = 3.0
Z24 = 10.5 + 22 * F2F

def lift(z):
    """Rooms are built at z = 0 and the city is dropped below them, so furniture code stays simple."""
    for o in S.objects:
        if o.name.startswith(('city', 'ground', 'sodium', 'head', 'tail')): o.location.z -= z

if SHOT == 'deck':
    # the 4 BHK's west deck, level 24, looking north along it: x -20 (rail) to -17.6 (glass)
    X0, XG, Y0, Y1 = -20., -17.6, -12.5, 12.5
    city(-20, 0, 125, 80, near=480, n=3000); lift(Z24)
    box(X0, XG, Y0, Y1, -.3, 0, 'slab'); box(X0 + .02, XG, Y0, Y1, 0, .025, 'teak'); box(X0 - .04, -8, Y0, Y1, CL, CL + .3, 'slab'); box(X0 + .1, XG - .02, Y0, Y1, CL - .03, CL, 'teak')
    box(X0 + .08, X0 + .1, Y0, Y1, .06, 1.08, 'rail'); box(X0 + .05, X0 + .13, Y0, Y1, 1.08, 1.12, 'metal', .004); box(X0 + .04, X0 + .14, Y0, Y1, 0, .06, 'metal')
    for i in range(12): box(XG - .03, XG + .05, -12.5 + i * 2.27 - .03, -12.5 + i * 2.27 + .03, 0, CL, 'metal')
    box(XG - .004, XG + .004, Y0, Y1, .02, CL, 'glass'); box(XG - .03, XG + .06, Y0, Y1, 0, .04, 'metal'); box(XG - .03, XG + .06, Y0, Y1, CL - .05, CL, 'metal')
    # rooms behind the glass
    box(XG + .05, -9, Y0, Y1, -.02, 0, 'oak'); box(-9.2, -9, Y0, Y1, 0, CL, 'plaster'); box(XG + .05, -9, 11.9, 12.1, 0, CL, 'plaster'); box(XG + .05, -9, 4.9, 5.05, 0, CL, 'plaster')
    box(-9.32, -9.24, -8, 3.6, 0, 2.6, 'walnut'); box(-9.6, -9.25, -6, 2, .35, .75, 'walnut', .01)
    rug(-15.8, -12, -5.2, -.6); sofa(-12.2, -2.9, 3.0, -math.pi / 2, 'linen'); round_table(-14.1, -2.9, .5, .36); lounge_chair(-15.6, -1.2, math.pi / 2 + .5, 'rust'); floor_lamp(-12.0, -.9)
    dining(-13.6, 2.3, 2.6); [pendant(-13.6, 2.3 + d, 1.75, CL, .13) for d in (-.8, 0, .8)]; downlights((-16.6, -14.4, -12, -10), (-9, -6, -3, 0, 3, 7, 10), CL, 20)
    curtain(5.2, 7.4, XG + .22, .02, CL - .03, axis='y'); curtain(-12, -10.2, XG + .22, .02, CL - .03, axis='y'); box(-13, -12.6, 6, 10.5, .35, 1.3, 'walnut', .01); cushion(-14.2, 8.2, .5, 2.0, 1.9, .34, 'linen')
    # the deck itself
    lounge_chair(-18.55, -4.2, -.55 + math.pi, 'linen'); lounge_chair(-18.7, -1.7, .35, 'linen'); round_table(-18.95, -3.0, .26, .46, 'stone'); model('potted_plant_02', (-18.05, 1.2, 0), .5, 1.7); model('potted_plant_02', (-18.05, 6.4, 0), 2.1, 1.5); model('potted_plant_02', (-18.0, -7.6, 0), 1.1, 1.35)
    box(X0 + .3, X0 + .34, Y0, Y1, CL - .035, CL - .028, 'cove'); cyl(-18.95, -3.0, .46, .6, .035, 'shade'); point((-18.95, -3, .7), 3)
    sky(float(arg('rot', '164')), float(arg('sky', '.2'))); camera((-18.6, -9.6, 1.5), (-19.35, 6, 1.5), 22, (0, .02)); EXPO = 1.0
elif SHOT == 'living':
    # the 3 BHK's corner living room, seen from the dining end: glass on two sides
    city(0, 0, 60, 85, near=560, n=3000); lift(10.5 + 15 * F2F)
    L, D = 8.4, 7.2   # x 0..L, y 0..D, glass at y = D and x = L
    box(-.2, L + 2.4, -4, D + .8, -.3, 0, 'slab'); box(0, L, -4, D, 0, .02, 'oak'); box(-.2, L + 2.4, -4, D + .8, CL, CL + .3, 'white'); box(-.2, 0, -4, D, 0, CL, 'plaster'); box(-.2, L, -4.2, -4, 0, CL, 'plaster')
    for a, b, ax in ((0, L, 'y'), (-4, D, 'x')):
        n = round((b - a) / 2.1)
        for i in range(n + 1):
            t = a + (b - a) * i / n
            box(t - .03, t + .03, D - .04, D + .06, 0, CL, 'metal') if ax == 'y' else box(L - .04, L + .06, t - .03, t + .03, 0, CL, 'metal')
    box(0, L, D, D + .008, .02, CL, 'glass'); box(L, L + .008, -4, D, .02, CL, 'glass'); box(0, L, D - .04, D + .06, 0, .05, 'metal'); box(L - .04, L + .06, -4, D, 0, .05, 'metal')
    box(L + 2.3, L + 2.32, -4, D + .8, .05, 1.08, 'rail'); box(L + 2.27, L + 2.35, -4, D + .8, 1.08, 1.12, 'metal'); box(0, L + 2.3, D + .7, D + .72, .05, 1.08, 'rail'); box(0, L + 2.3, D + .67, D + .75, 1.08, 1.12, 'metal'); box(L, L + 2.3, -4, D + .8, 0, .02, 'teak')
    curtain(.1, 1.3, D - .25, .02, CL - .02); curtain(-3.8, -2.2, L - .25, .02, CL - .02, axis='y'); curtain(L - .75, L - .2, D - .25, .02, CL - .02)
    rug(2.0, 6.7, 2.2, 5.9); sofa(1.35, 4.1, 3.3, math.pi / 2, 'linen', pillows=('blue', 'rust')); lounge_chair(6.4, 5.2, -math.pi / 2 - .5 + math.pi, 'blue'); lounge_chair(6.5, 3.2, -math.pi / 2 + .35 + math.pi, 'blue'); round_table(3.9, 4.2, .62, .34, 'stone'); round_table(4.55, 3.55, .36, .44, 'walnut'); books(3.85, 4.3, .34); model('ceramic_vase_03', (4.55, 3.55, .44), 0, .7)
    floor_lamp(.75, 6.2); model('potted_plant_02', (7.5, 6.35, 0), .4, 1.9); art(2.6, 5.4, .03, 1.1, 2.1, 'y') if False else box(.0, .04, 2.6, 5.6, .95, 2.15, 'walnut'); box(.04, .06, 2.64, 5.56, .99, 1.42, 'blue'); box(.04, .062, 2.64, 5.56, 1.42, 1.56, 'rust'); box(.04, .06, 2.64, 5.56, 1.56, 2.11, 'wool')
    box(.35, .4, -4, D - .6, CL - .06, CL - .05, 'cove'); downlights((1.3, 3.9, 6.6), (-.5, 2.2, 4.8), CL, 13); dining(5.6, -.35, 2.5); [pendant(5.6 + dx, -.45 + dy, z, CL, .14) for dx, dy, z in ((-.25, 0, 1.75), (.2, .15, 1.95), (.05, -.22, 2.15))]
    model('ceramic_vase_03', (5.6, -.2, .76), 1, 1.)
    sky(float(arg('rot', '40')), float(arg('sky', '.17'))); camera((2.0, -3.3, 1.42), (4.9, 6, 1.42), 22, (0, -.04)); EXPO = 1.35
elif SHOT == 'sky':
    # the sky residence's great room, level 31: a long room with the city on three sides
    city(0, 0, 90, 100, near=190); lift(10.5 + 29 * F2F)
    L, D = 12.6, 8.5
    box(-3, L + 3, -6, D + 2.4, -.3, 0, 'slab'); box(0, L, -6, D, 0, .02, 'stone'); box(-3, L + 3, -6, D + 2.4, CL, CL + .3, 'white')
    for x in np.linspace(0, L, 5): box(x - .035, x + .035, D - .05, D + .07, 0, CL, 'metal')
    for y in np.linspace(-6, D, 6):
        for x in (0, L): box(x - .05, x + .05, y - .035, y + .035, 0, CL, 'metal')
    box(0, L, D, D + .008, .02, CL, 'glass'); box(-.008, 0, -6, D, .02, CL, 'glass'); box(L, L + .008, -6, D, .02, CL, 'glass')
    box(-3, L + 3, D + .02, D + 2.4, 0, .02, 'teak'); box(-3, L + 3, D + 2.3, D + 2.32, .05, 1.08, 'rail'); box(-3, L + 3, D + 2.27, D + 2.35, 1.08, 1.12, 'metal')
    rug(3.4, 9.3, 2.4, 6.9); sofa(6.3, 2.2, 3.8, math.pi, 'blue', pillows=('rust', 'linen')); sofa(3.0, 4.8, 2.6, math.pi / 2, 'linen'); lounge_chair(9.6, 5.6, -math.pi / 2 - .3 + math.pi, 'rust'); lounge_chair(9.7, 3.9, -math.pi / 2 + .25 + math.pi, 'rust'); round_table(6.0, 4.7, .72, .33, 'walnut'); round_table(6.95, 5.15, .4, .44, 'stone'); books(5.9, 4.8, .33); model('ceramic_vase_03', (6.95, 5.15, .44), 0, .8)
    floor_lamp(1.2, 6.9); model('potted_plant_02', (11.5, 7.4, 0), .4, 2.1); model('potted_plant_02', (.8, 1.1, 0), 1.4, 2.0)
    [pendant(6.3 + 1.0 * math.cos(a), 4.6 + .7 * math.sin(a), 2.25 + .16 * math.sin(3 * a), CL, .1) for a in np.linspace(0, 2 * math.pi, 7)[:-1]]; downlights((1.6, 4.2, 8.4, 11), (-2, 1.2, 7.4), CL, 14); box(.4, L - .4, D - .5, D - .46, CL - .012, CL - .004, 'cove')
    sky(float(arg('rot', '-146')), float(arg('sky', '.13'))); camera((4.4, -2.5, 1.4), (6.7, 6, 1.4), 21, (0, -.03)); EXPO = 1.4
elif SHOT == 'lobby':
    # arrival: a double-height lobby (6 m), stone floor, timber slats, bronze piers of the podium
    HH = 5.6
    box(-9, 9, -14, 8, -.1, 0, 'stone'); box(-9, 9, -14, 8, HH, HH + .3, 'white'); box(-9, 9, 8, 8.2, 0, HH, 'plaster'); box(9, 9.2, -14, 8, 0, HH, 'plaster')
    for i in range(96): box(-6.6 + i * .138, -6.6 + i * .138 + .062, 7.86, 8, 0, HH, 'walnut')
    for i in range(6):
        y = -13 + i * 4; box(-9.35, -8.45, y - .3, y + .3, 0, HH, 'stone', .01)
    box(-9.02, -9.0, -14, 8, 0, HH, 'glass')
    for y in np.arange(-14, 8, 2.0): box(-9.06, -8.96, y - .03, y + .03, 0, HH, 'bronze')
    for y in (-11, -5, 1): box(8.2, 9, y - .5, y + .5, 0, HH, 'stone', .01)
    box(-2.7, 2.7, 5.4, 6.2, 0, 1.08, 'stone', .015); box(-2.7, 2.7, 5.3, 5.38, .14, .98, 'bronze'); box(-2.6, 2.6, 5.28, 5.3, .1, .115, 'cove'); box(-3.2, 3.2, 7.5, 7.56, 2.9, 2.96, 'cove'); box(-6.6, 6.6, 7.7, 7.76, HH - .08, HH - .05, 'cove'); box(8.5, 8.56, -14, 7, HH - .08, HH - .05, 'cove'); box(-8.2, -8.14, -14, 7, HH - .08, HH - .05, 'cove')
    random.seed(4)
    for i in range(46):
        a = i * 2.39996; r = .22 * math.sqrt(i); x, y, z = r * math.cos(a), 0.2 + r * math.sin(a), 3.1 + .9 * random.random() + r * .25; cyl(x, y, z, HH, .003, 'metal', n=6); ball(x, y, z, .055 + .03 * random.random(), 'lamp')
    point((0, .2, 3.4), 260, SOFTW, .8); rug(-6.9, -3.0, -3.4, 1.6); sofa(-6.6, -.9, 2.8, math.pi / 2, 'blue'); lounge_chair(-3.9, .4, -math.pi / 2 - .3 + math.pi, 'linen'); lounge_chair(-3.8, -2.0, -math.pi / 2 + .3 + math.pi, 'linen'); round_table(-5.2, -.9, .55, .34); rug(3.0, 6.9, -3.4, 1.6); sofa(6.6, -.9, 2.8, -math.pi / 2, 'blue'); lounge_chair(3.9, .4, math.pi / 2 + .3 + math.pi, 'linen'); round_table(5.2, -.9, .55, .34); model('potted_plant_02', (-7.7, 4.6, 0), 0, 2.6); model('potted_plant_02', (7.5, 5.2, 0), 2, 2.6); model('ceramic_vase_03', (1.6, 5.8, 1.08), 0, 1.3)
    downlights((-5.5, -2, 2, 5.5), (-9, -4.5, 3, 6.6), HH, 60); area((0, -12, 5), (0, 2, 1), 5, 160)
    city(-9, 0, 180, 70, near=60, far=1500, n=400); sky(float(arg('rot', '-90')), float(arg('sky', '.2'))); camera((-.0, -10.4, 1.55), (0, 6, 1.55), 24, (0, .1)); EXPO = .35
elif SHOT == 'city':
    # what the top of the tower looks out on: one bright road running north into the haze
    W, H = 1600, 800; city(0, 0, 90, 60, near=300, far=9000, n=6400, density=.00026, road=True)
    random.seed(9)
    for k in range(26):
        side = 1 if k % 2 else -1; x = side * random.uniform(4, 15); y = random.uniform(200, 900); z = random.uniform(.6, 1.6)
        box(x, x + random.uniform(.12, .35), y, 8500, z, z + .25, emit(f'trail{k}', (1, .72, .42) if side > 0 else (1, .07, .02), random.uniform(1.2, 3.2)))
    for i in range(90):
        for x in (-24, 24): y = 300 + i * 44; box(x - .8, x + .8, y - .8, y + .8, 11, 12.2, emit('lampost', (1, .5, .18), 6) if not bpy.data.materials.get('lampost') else bpy.data.materials['lampost'])
    sky(float(arg('rot', '-150')), float(arg('sky', '.13'))); camera((-52, 0, 150), (60, 1000, 150), 26, (0, -.1)); EXPO = .8
elif SHOT in ('pool', 'street'):
    # the real tower (tower.py's own geometry), from the podium deck or from the road below it
    sys.argv = ['x', '--', '--variant', 'on']; src = open(os.path.join(HERE, 'tower.py')).read()
    pre, rest = src.split('# ---------- materials'); body = pre.split("bpy.ops.wm.read_factory_settings(use_empty=True)\nscene = bpy.context.scene")[1]; ns = dict(bpy=bpy, sys=sys, os=os, math=math, random=random, np=np, __file__=os.path.join(HERE, 'tower.py'))
    import json
    exec(pre.split('bpy.ops.wm')[0], ns); ns['scene'] = S; exec(body, ns); exec(rest.split('# ---------- light')[0], ns)
    for k in ('lamp0', 'lamp1', 'lamp2', 'lamp3', 'lamp4', 'soffit'): ns['MATS'][k].node_tree.nodes['Emission'].inputs['Strength'].default_value *= float(arg('lamps', '.55'))
    city(0, 0, 40, 170, near=170, n=2200)
    if SHOT == 'pool':
        T = 10.5
        def B(*a, **k):
            o = box(*a, **k); o.location.z += T; return o
        for x0, x1, y0, y1 in ((-24, 30, -30, -26.6), (-24, 30, -21.4, -12.6), (2.4, 30, -26.6, -21.4), (-24, -22.4, -26.6, -21.4), (-24, -20.1, -12.6, 14)): B(x0, x1, y0, y1, -.4, 0, 'stone')
        B(-22.4, 2.4, -26.6, -21.4, -1.6, -1.5, mat('tile', (.02, .12, .17), .3))
        wm = bpy.data.materials.new('water'); wm.use_nodes = True; nt = wm.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.35, .75, .85, 1); b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = .02; b.inputs['IOR'].default_value = 1.33
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.3; nz.inputs['Detail'].default_value = 3; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .09; bp.inputs['Distance'].default_value = .12; nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
        o = mesh('water', [(-22.4, -26.6, T - .06), (2.4, -26.6, T - .06), (2.4, -21.4, T - .06), (-22.4, -21.4, T - .06)], [(0, 1, 2, 3)], wm)
        for i in range(9): B(-21 + i * 2.75, -20.7 + i * 2.75, -21.52, -21.42, -.75, -.6, emit(f'uw{i}', (.45, .9, 1), 60))
        for i in range(6):
            x = -19 + i * 3.6
            cushion(x, -18.6, T + .34, .7, 1.95, .12, 'linen'); B(x - .36, x + .36, -19.6, -17.6, .12, .24, 'teak', bevel=.01); cushion(x, -17.75, T + .56, .68, .1, .62, 'linen', (-.5, 0, 0))
            if i % 2: round_table(x + 1.8, -18.2, .24, .4); [setattr(q, 'location', (q.location.x, q.location.y, q.location.z + T)) for q in list(S.objects)[-3:]]
        for i in range(11):
            x = -22.5 + i * 3.1; model('potted_plant_02', (x, -14.2, T), i * 1.7, 2.2 + .5 * (i % 3))
        for i in range(12): cyl(-21 + i * 3, -16.0, T, T + .5, .05, 'bronze', n=16); point((-21 + i * 3, -16.0, T + .6), 9)
        for i in range(14): cyl(-22 + i * 2, -20.7, T, T + .02, .06, 'spot', n=16)
        sky(float(arg('rot', '-81')), float(arg('sky', '.16'))); camera((-23.4, -27.6, T + 1.15), (-3.4, -14.5, T + 1.15), 17, (0, .13)); EXPO = 1.25
    else:
        # trees, a road with moving lights, the tower rising out of frame
        W, H = 1600, 1200
        for _ in range(26):
            x, y = random.uniform(-52, 40), random.uniform(-52, -36); model('potted_plant_02', (x, y, 0), random.random() * 6, random.uniform(5, 8))
        box(-200, 200, -74, -56, 0, .05, mat('road', (.02, .02, .022), .35, bump=.1, scale=4)); 
        for i in range(10):
            z = random.uniform(.5, .8); a = random.uniform(-61, -57.5); box(-200, 200, a, a + .05, z, z + .04, emit(f'tr{i}', (1, .1, .03), 7)); a = random.uniform(-72, -68); box(-200, 200, a, a + .06, z, z + .05, emit(f'hr{i}', (1, .84, .62), 9))
        for x in range(-150, 160, 28): cyl(x, -54.5, 0, 9, .09, 'metal', n=10); cyl(x, -55.2, 8.9, 9.0, .3, 'spot', n=20); point((x, -55.4, 8.7), 900, (1, .62, .32), .3)
        sky(float(arg('rot', '150')), float(arg('sky', '.2'))); camera((-58, -92, 1.7), (4, 0, 1.7), 24, (0, .42)); EXPO = 1.0

GAIN = float(arg('gain', {'deck': '6'}.get(SHOT, '1')))
for l in bpy.data.lights: l.energy *= GAIN
EXPO += float(arg('ev', '0'))
S.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type = 'METAL'; pf.get_devices()
for d in pf.devices: d.use = d.type == 'METAL'
c = S.cycles; c.device = 'GPU'; c.samples = SAMPLES; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transparent_max_bounces = 16; c.transmission_bounces = 6; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = W, H, int(100 * SCALE); S.render.image_settings.file_format = 'PNG'
S.view_settings.view_transform = 'AgX'
try: S.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
S.view_settings.exposure = EXPO
# a wide-open lens focused inside the room: the city, hundreds of metres away, goes soft as it does in a photograph
FOCUS = {'deck': 5.2, 'living': 5.2, 'sky': 4.7}.get(SHOT)
if FOCUS: S.camera.data.dof.use_dof = True; S.camera.data.dof.focus_distance = FOCUS; S.camera.data.dof.aperture_fstop = float(arg('fstop', '1.8'))
out = os.path.join(SRC, 'test' if SCALE < 1 else 'img', f'{SHOT}.png'); os.makedirs(os.path.dirname(out), exist_ok=True); S.render.filepath = out
bpy.ops.render.render(write_still=True); print('wrote', out)
