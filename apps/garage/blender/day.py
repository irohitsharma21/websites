# Two objects for "One day, five moments", run inside corner.py so they share its light, camera and materials:
#   --mode box   the worn parts, boxed: a carton with rusty discs, old pads and a tired strut
#   --mode key   the car key with the garage's tag on its ring
def tr(pid, target, rot):
    roots[pid].location = (0, 0, 0)
    roots[pid].matrix_basis = Matrix.Translation(Vector(target)) @ rot.to_4x4() @ Matrix.Translation(-C)

def put(pid, local, target, rot):
    """turn a part and set the point `local` (wheel-centre coordinates) down at `target`"""
    tr(pid, Vector(target) - rot @ Vector(local), rot)

def euler(x, y, z):
    return Matrix.Rotation(math.radians(z), 3, 'Z') @ Matrix.Rotation(math.radians(y), 3, 'Y') @ Matrix.Rotation(math.radians(x), 3, 'X')

def rusty(name, metal, share, rough=0.45):
    """bare steel under patches of rust; share = how much of it is rust"""
    m = mat(name, metal, 1, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']; N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); a = N('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 16; a.inputs['Detail'].default_value = 8; a.inputs['Roughness'].default_value = 0.72
    c = N('ShaderNodeTexNoise'); c.inputs['Scale'].default_value = 90; c.inputs['Detail'].default_value = 6
    L(tc.outputs['Object'], a.inputs['Vector']); L(tc.outputs['Object'], c.inputs['Vector'])
    f = N('ShaderNodeMapRange'); f.interpolation_type = 'SMOOTHSTEP'; L(a.outputs[0], f.inputs[0]); f.inputs[1].default_value = 0.62 - share * 0.4; f.inputs[2].default_value = 0.74 - share * 0.4
    r = N('ShaderNodeValToRGB'); L(c.outputs[0], r.inputs[0]); r.color_ramp.elements[0].position = 0.35; r.color_ramp.elements[1].position = 0.68
    r.color_ramp.elements[0].color = (0.075, 0.026, 0.012, 1); r.color_ramp.elements[1].color = (0.33, 0.115, 0.030, 1)
    q = N('ShaderNodeMix'); q.data_type = 'RGBA'; L(f.outputs[0], q.inputs[0]); q.inputs[6].default_value = (*metal, 1); L(r.outputs[0], q.inputs[7]); L(q.outputs[2], b.inputs['Base Color'])
    iv = N('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L(f.outputs[0], iv.inputs[1]); L(iv.outputs[0], b.inputs['Metallic'])
    ro = N('ShaderNodeMapRange'); L(f.outputs[0], ro.inputs[0]); ro.inputs[3].default_value = rough; ro.inputs[4].default_value = 0.9; L(ro.outputs[0], b.inputs['Roughness'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.6; bp.inputs['Distance'].default_value = 0.0009; L(c.outputs[0], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def label(text, size, M, material, spacing=1.0, gap=0.0):
    cu_ = bpy.data.curves.new('label', 'FONT'); cu_.body = text; cu_.font = font; cu_.size = size; cu_.align_x = 'CENTER'
    cu_.space_character = spacing; cu_.space_line = 0.82; cu_.extrude = 0.00008; cu_.offset = gap; cu_.materials.append(material)
    o = bpy.data.objects.new('label', cu_); scene.collection.objects.link(o); o.matrix_world = M; return o

for q_ in PARTS:
    for o in MEMB[q_[0]]: o.hide_render = True
place(0.0)
PX = int(arg('--px', '1000')); scene.render.resolution_x = PX; scene.render.resolution_y = PX
os.makedirs(os.path.join(APP, 'assets-src', 'parts'), exist_ok=True)
stuff = []

if MODE == 'box':
    CARD = mat('card', (0.40, 0.245, 0.125), 0, 0.86, 0, 0.2); add_bump(CARD, 260, 0.35, 'NOISE', 0.0006)
    nt_ = CARD.node_tree; nz = nt_.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 7; nz.inputs['Detail'].default_value = 8
    rp = nt_.nodes.new('ShaderNodeValToRGB'); nt_.links.new(nz.outputs[0], rp.inputs[0])
    rp.color_ramp.elements[0].position = 0.3; rp.color_ramp.elements[0].color = (0.31, 0.18, 0.085, 1); rp.color_ramp.elements[1].position = 0.65; rp.color_ramp.elements[1].color = (0.44, 0.275, 0.145, 1)
    nt_.links.new(rp.outputs[0], nt_.nodes['Principled BSDF'].inputs['Base Color'])
    TAPE = mat('tape', (0.52, 0.33, 0.15), 0, 0.22, 0.6)
    X, Y, H, T_ = 0.225, 0.170, 0.205, 0.0045
    bm = bmesh.new()
    box(bm, (2 * X, 2 * Y, T_), (0, 0, T_ / 2))
    for sg in (-1, 1):
        box(bm, (T_, 2 * Y, H), (sg * X, 0, H / 2)); box(bm, (2 * X, T_, H), (0, sg * Y, H / 2))
    def flap(hinge, out, along, w, l, up):   # a flap folded back from the top edge; up = degrees above level
        d = Vector(out) * math.cos(math.radians(up)) + Vector((0, 0, 1)) * math.sin(math.radians(up)); a = Vector(along); n = a.cross(d)
        M = Matrix((a, d, n)).transposed().to_4x4(); M.translation = Vector(hinge) + d * l / 2
        bmesh.ops.create_cube(bm, size=1.0, matrix=M @ Matrix.Diagonal((w, l, T_, 1)))
    flap((0, -Y, H), (0, -1, 0), (1, 0, 0), 2 * X, 0.092, -8); flap((0, Y, H), (0, 1, 0), (1, 0, 0), 2 * X, 0.150, 62)
    flap((-X, 0, H), (-1, 0, 0), (0, 1, 0), 2 * Y, 0.105, -20); flap((X, 0, H), (1, 0, 0), (0, 1, 0), 2 * Y, 0.140, 38)
    carton = finish('carton', bm, CARD, None, 0.0012); stuff.append(carton)
    bm = bmesh.new(); box(bm, (0.0006, 0.048, 0.090), (-X - T_ / 2 - 0.0004, 0, 0.045)); stuff.append(finish('tape', bm, TAPE, None))
    up_y = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
    up_y.translation = (0, -Y - T_ / 2 - 0.0002, 0.036)
    stuff.append(label('OLD PARTS', 0.098, up_y, M_CAP, 1.02))
    R_DISC = rusty('r_disc', (0.40, 0.40, 0.40), 0.42, 0.36); R_HAT = rusty('r_hat', (0.2, 0.19, 0.18), 0.95, 0.6)
    R_SPR = rusty('r_spr', (0.12, 0.12, 0.12), 0.80, 0.6); R_DAMP = rusty('r_damp', (0.25, 0.25, 0.25), 0.50, 0.5)
    def wear(pid, table, only=None):
        out = []
        for o in MEMB[pid]:
            if only and not any(k in o.name for k in only): continue
            o.hide_render = False
            for i, m_ in enumerate(o.data.materials):
                if m_.name in table: o.data.materials[i] = table[m_.name]
            out.append(o)
        return out
    tr('disc', (-0.060, -0.020, 0.195), euler(0, 0, 58) @ euler(0, -14, 0))
    d1 = wear('disc', {'disc': R_DISC, 'hat': R_HAT}); stuff += d1
    bpy.context.view_layer.update()
    twin = Matrix.Translation(Vector((0.050, 0.075, 0.012))) @ Matrix.Rotation(math.radians(9), 4, 'Z')   # the other side's disc behind it
    for o in d1:
        c_ = o.copy(); c_.parent = None; scene.collection.objects.link(c_); c_.matrix_world = twin @ o.matrix_world; stuff.append(c_)
    put('strut', (0.083, 0, 0.155), (0.085, 0.060, 0.035), euler(-4, 14, 0)); stuff += wear('strut', {'hot': R_SPR, 'damper': R_DAMP, 'black': R_HAT})
    put('caliper', (0.010, -0.138, -0.045), (0.115, -0.105, 0.180), euler(0, 0, 96) @ euler(-88, 0, 0)); stuff += wear('caliper', {'black': R_HAT}, ('pads', 'plates'))
    fitv, fity, marg, floor.hide_render = stuff, (52, 24), 0.075, False

if MODE == 'key':
    import numpy as np
    HP = mat('key_plastic', (0.014, 0.014, 0.016), 0, 0.34, 0.35); cast.worn(HP, (0.05, 0.05, 0.05), 0, 0.6, (0.05, 0.045, 0.04), grime=0.25, grain=2600, grain_h=0.00012)
    TAG = mat('tag', (0.80, 0.50, 0.010), 0, 0.45, 0.35)
    # local axes: x right, z up, y away from the camera
    g = cast.Grid((-0.024, -0.012, -0.046), (0.024, 0.012, 0.046), 0.0004); x, y, z = g.P
    wd = 0.0185 - 0.0035 * np.clip((0.036 - z) / 0.072, 0, 1)
    plan = np.sqrt(np.maximum(np.abs(x) - wd + 0.010, 0) ** 2 + np.maximum(np.abs(z) - 0.0385 + 0.010, 0) ** 2) + np.minimum(np.maximum(np.abs(x) - wd + 0.010, np.abs(z) - 0.0285), 0) - 0.010
    F = cast.rnd2(plan, np.abs(y) - 0.0072, 0.0034)
    F = cast.smax(F, -(np.maximum(np.abs(y) - 0.00025, -plan - 0.0008)), 0.0004)   # the seam between the shells
    for zz, hh in ((0.0175, 0.0062), (0.0010, 0.0062), (-0.0155, 0.0062)):   # three keys, each in its groove
        pad_ = np.sqrt(np.maximum(np.abs(x) - 0.0105 + 0.004, 0) ** 2 + np.maximum(np.abs(z - zz) - hh + 0.004, 0) ** 2) - 0.004
        F = cast.smax(F, -np.maximum(np.abs(pad_) - 0.00055, y + 0.0060), 0.0004)
        F = cast.smin(F, cast.rnd2(pad_ + 0.0006, np.abs(y + 0.0068) - 0.0012, 0.0008), 0.0004)
    F = cast.smax(F, -cast.cylinder([x, y, z], (0.0105, -0.03, 0.0320), (0.0105, 0.03, 0.0320), 0.0030, 0.0002), 0.0006)
    F = cast.smax(F, -np.maximum(np.abs(x + 0.002) - 0.0056, np.maximum(np.abs(y) - 0.0026, z + 0.0330)), 0.0005)   # slot for the blade
    fob = g.build('fob', F, HP, None); fob.location = (0, 0, 0); stuff.append(fob)
    g = cast.Grid((-0.010, -0.003, -0.090), (0.007, 0.003, -0.026), 0.00025); x, y, z = g.P
    wob = 0.0011 * np.sin(z * 520) + 0.0007 * np.sin(z * 1130 + 1)
    blade = np.maximum(np.abs(x + 0.002) - 0.0047, np.maximum(-z - 0.0870 + np.abs(x + 0.002) * 0.9, z + 0.028))
    B = cast.rnd2(blade, np.abs(y) - 0.0013, 0.0003)
    B = cast.smax(B, -np.maximum(np.abs(x + 0.002 - wob) - 0.0013, np.maximum(y + 0.0006, -z - 0.080)) , 0.0002)
    stuff.append(g.build('blade', B, M_STEEL, None))
    # icons on the keys, printed white
    WHITE = mat('print', (0.75, 0.75, 0.75), 0, 0.5)
    face = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
    def bar(bm, w, h, cx, cz): box(bm, (w, 0.0002, h), (cx, -0.00802, cz))
    bm = bmesh.new()
    for zz, op in ((0.0175, 0), (0.0010, 1)):   # closed and open padlock
        bar(bm, 0.0062, 0.0040, 0, zz - 0.0015); s_ = 0.0024 * op
        bar(bm, 0.0008, 0.0026, -0.0019 + s_ * 1.6, zz + 0.0017); bar(bm, 0.0046, 0.0008, s_ * 1.6, zz + 0.0030)
        bar(bm, 0.0008, 0.0026, 0.0019 + s_ * 1.6, zz + 0.0017)
    bar(bm, 0.0090, 0.0010, 0, -0.0172); bar(bm, 0.0044, 0.0010, -0.0006, -0.0136); bar(bm, 0.0010, 0.0034, -0.0040, -0.0156); bar(bm, 0.0010, 0.0034, 0.0040, -0.0158)
    stuff.append(finish('icons', bm, WHITE, None))
    # split ring through the fob's corner and the tag's eyelet
    def torus(cx, cy, cz, R0, r0, rot, m_, turns=1.0, pitch=0.0):
        c_ = bpy.data.curves.new('ring', 'CURVE'); c_.dimensions = '3D'; s_ = c_.splines.new('POLY'); n_ = int(96 * turns); s_.points.add(n_)
        for i in range(n_ + 1):
            a = i / 96 * 2 * math.pi; s_.points[i].co = (R0 * math.cos(a), pitch * i / 96, R0 * math.sin(a), 1)
        c_.bevel_depth = r0; c_.bevel_resolution = 5; c_.use_fill_caps = True; c_.materials.append(m_)
        o = bpy.data.objects.new('ring', c_); scene.collection.objects.link(o); o.matrix_world = Matrix.Translation((cx, cy, cz)) @ rot.to_4x4(); return o
    stuff.append(torus(0.0170, 0.000, 0.0460, 0.0160, 0.00095, euler(0, 0, 50), M_STEEL, 2.0, 0.0020))
    # the tag
    TM = Matrix.Translation(Vector((0.0252, 0.0111, 0.0425))) @ euler(0, float(arg('--tag', '-33')), 10).to_4x4()   # swung clear of the fob, so the whole name shows
    g = cast.Grid((-0.020, -0.0022, -0.072), (0.020, 0.0022, 0.008), 0.0004); x, y, z = g.P
    tp = np.sqrt(np.maximum(np.abs(x) - 0.0135, 0) ** 2 + np.maximum(np.abs(z + 0.0310) - 0.0310, 0) ** 2) + np.minimum(np.maximum(np.abs(x) - 0.0135, np.abs(z + 0.031) - 0.031), 0) - 0.0035
    tp = np.maximum(tp, (np.abs(x) * 0.8 + z - 0.0115) * 0.78)
    K = cast.smax(cast.rnd2(tp, np.abs(y) - 0.0009, 0.0004), -(np.sqrt(x * x + (z + 0.0035) ** 2) - 0.0026), 0.0003)
    tag = g.build('tag', K, TAG, None); tag.matrix_world = TM; stuff.append(tag)
    eye = torus(0, 0, 0, 0.0031, 0.0007, euler(0, 0, 0), M_ZINC); eye.matrix_world = TM @ Matrix.Translation(Vector((0, -0.0009, -0.0035))); stuff.append(eye)
    for txt, size, zz in (('GIRARI', 0.0190, -0.0330), ('GARAGE', 0.0160, -0.0470)):
        L_ = Matrix(face); L_.translation = (0, -0.00125, zz); stuff.append(label(txt, size, TM @ L_, M_CAP))
    bm = bmesh.new(); box(bm, (0.0250, 0.0002, 0.0012), (0, -0.0012, -0.0520)); u_ = finish('rule', bm, M_CAP, None); u_.matrix_world = TM; stuff.append(u_)
    fitv, fity, marg, floor.hide_render = stuff, (72, 10), 0.05, True

bpy.context.view_layer.update()
MEMB['stuff'] = stuff
fit(0.0, float(arg('--margin', str(marg))), ids=['stuff'], yaw_el=fity)
scene.render.filepath = os.path.join(APP, 'assets-src', 'parts', MODE + arg('--suffix', '') + '.png')
bpy.ops.render.render(write_still=True)
print(MODE, 'done')
