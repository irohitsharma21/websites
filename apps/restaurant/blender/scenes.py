# Saleeqa — three pictures outside the registered table camera. Reuses everything in table.py.
#   node scripts/blender.mjs apps/restaurant/blender/scenes.py -- --scene close   --scale 1 --samples 96
#   node scripts/blender.mjs apps/restaurant/blender/scenes.py -- --scene baithak --scale 1 --samples 96
#   node scripts/blender.mjs apps/restaurant/blender/scenes.py -- --scene door    --scale 1 --samples 128
# close   the biryani near enough to smell, for the full-screen band
# baithak the private room's one long table laid for fourteen, from above
# door    the front door in the market with its brass lamp lit
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(compile(open(os.path.join(HERE, 'table.py')).read().split('# ───────────────────────── run')[0], 'table.py', 'exec'))

SCENE = str(arg('scene', 'close'))
OUT = os.path.join(HERE, '../assets-src/renders/scenes')
os.makedirs(OUT, exist_ok=True)


def aim(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat('-Z', 'Y').to_euler()


def lamp(name, kind, loc, energy, color, target=None, **kw):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color
    for k, v in kw.items():
        setattr(d, k, v)
    o = link(bpy.data.objects.new(name, d))
    o.location = loc
    o.visible_camera = False
    if target is not None:
        aim(o, target)
    return o


def dup(objs, x, y, rot):
    """Linked copies of a finished setting, moved as one (cm, degrees)."""
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for o in objs:
        n = o.copy()
        scene.collection.objects.link(n)
        lx, ly = o.location.x, o.location.y
        n.location = (x * CM + lx * c - ly * s, y * CM + lx * s + ly * c, o.location.z)
        n.rotation_euler = (o.rotation_euler.x, o.rotation_euler.y, o.rotation_euler.z + math.radians(rot))


def made(fn, *a, **k):
    before = set(scene.objects)
    fn(*a, **k)
    return [o for o in scene.objects if o not in before]


def world(strength):
    w = bpy.data.worlds.new('W')
    w.use_nodes = True
    scene.world = w
    nt = w.node_tree
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(os.path.join(HERE, '../assets-src/hdri/studio.hdr'))
    warm = _mix(nt, env.outputs['Color'], (1.0, 0.82, 0.62), 1.0, 'MULTIPLY')
    nt.links.new(warm, nt.nodes['Background'].inputs['Color'])
    nt.nodes['Background'].inputs['Strength'].default_value = strength


def camera(loc, target, lens, focus=None, fstop=5.6):
    d = bpy.data.cameras.new('cam')
    d.lens = lens
    d.sensor_width = 36
    o = link(bpy.data.objects.new('cam', d))
    o.location = loc
    aim(o, target)
    if focus is not None:
        d.dof.use_dof = True
        d.dof.focus_distance = focus
        d.dof.aperture_fstop = fstop
    scene.camera = o
    return o


if SCENE == 'close':
    pool, flame = build_static()
    for o in list(scene.objects):
        if o.type in ('MESH', 'CURVE') and o.name != 'cloth':
            bpy.data.objects.remove(o, do_unlink=True)
    biryani_heap()
    dough_seal(CX, CY, 48, 292)
    spoon(-15.5, -13.0, 38, 'brass_p', 22.0, serve=True)
    pool.energy = 30
    pool.color = (1.0, 0.82, 0.60)
    flame.energy = 0.0
    c = Vector((CX * CM, CY * CM, 0.055))
    # low warm light from the back left rakes over the rice and the meat; a cool breath from the front keeps the shadows open
    lamp('rake', 'AREA', (-0.46, 0.44, 0.36), 15.5, (1.0, 0.74, 0.46), c, shape='RECTANGLE', size=0.22, size_y=0.16)
    lamp('front', 'AREA', (0.5, -0.5, 0.75), 0.9, (1.0, 0.86, 0.70), c, shape='RECTANGLE', size=0.6, size_y=0.4)
    pos = c + Vector((0.10, -0.52, 0.80))
    scene.collection.objects.unlink(scene.camera)
    camera(pos, c + Vector((-0.018, 0.002, 0)), 112, (pos - c).length - 0.012, 7.1)
    scene.render.resolution_x, scene.render.resolution_y = 2000, 1300

elif SCENE == 'baithak':
    # table 118 × 470 cm, drawn lengthways up the picture; seven a side
    wood = pbr('walnut', (0.150, 0.058, 0.022), 0.42, 0, col2=(0.080, 0.030, 0.011), s2=3.2, lo2=0.35, hi2=0.65, coat=0.25, coat_rough=0.2, detail=6)
    TW, TL = 118.0, 456.0
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.03))
    t = bpy.context.active_object
    t.scale = (TW * CM, TL * CM, 0.06)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv = t.modifiers.new('b', 'BEVEL'); bv.width = 0.02; bv.segments = 4
    t.data.materials.append(wood)
    # floor, far below and dark
    bpy.ops.mesh.primitive_plane_add(size=9, location=(0, 0, -0.75))
    bpy.context.active_object.data.materials.append(pbr('floor', (0.030, 0.060, 0.054), 0.55, 0, col2=(0.016, 0.034, 0.031), s2=1.2, rough2=0.4))
    # the runner, in the house cloth
    verts, faces = [], []
    nx, ny = 24, 260
    for j in range(ny + 1):
        for i in range(nx + 1):
            px, py = (i / nx - 0.5) * 40, (j / ny - 0.5) * (TL + 6)
            verts.append((px * CM, py * CM, (0.18 + 0.12 * mnoise.noise(Vector((px * 0.07, py * 0.05, 0)))) * CM))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    mesh_obj('runner', verts, faces, cloth_material())
    for sx in (-1, 1):
        tube('edge', [(sx * 19.2, y, 0.42) for y in np.linspace(-TL / 2, TL / 2, 40)], 0.28, M('brass_p'), flat=0.4)

    def seat():   # a guest sitting at the bottom, facing +y; origin at the plate
        thali(0, 0)
        katori(-6.2, 6.0, 'brass', M('raita'))
        katori(5.8, 6.4, 'brass', M('chutney'))
        fork(-18.4, 0.5, 2, 'brass_p', 18)
        spoon(18.2, 0.5, -2, 'brass_p', 18)
        tumbler(17.5, 15.5)
        # napkin folded on the plate
        ob = napkin(0, -4.4, 90, 7.2, 14.5)

    first = made(seat)
    ys = [(i - 3) * 60.5 for i in range(7)]
    rnd = random.Random(2)
    for i, y in enumerate(ys):
        for sx in (-1, 1):
            dup(first, sx * 40.5, y + rnd.uniform(-1.2, 1.2), 90 if sx > 0 else -90)
    for o in first:
        bpy.data.objects.remove(o, do_unlink=True)
    # chairs: a cane seat and a bent rail, half under the table
    cane = pbr('seatcloth', (0.30, 0.085, 0.045), 0.85, 0, col2=(0.24, 0.065, 0.035), s2=9, sheen=0.4, bump=0.4, bump_scale=420)

    def chair():
        s = lathe('seat', [(0, 0), (19, 0), (20.5, -0.8), (20.5, -3), (0, -3)], cane, seg=64, sub=1, shape=lambda x, y, z: (x * 1.05, y * 0.98, z))
        s.location.z = -0.30
        a = np.linspace(math.radians(200), math.radians(340), 30)
        tube('rail', [(25 * math.cos(q), 23 * math.sin(q), 6) for q in a], 1.7, wood, res=5)
        for q in np.linspace(math.radians(215), math.radians(325), 6):
            tube('spindle', [(24.6 * math.cos(q), 22.6 * math.sin(q), 5), (19 * math.cos(q), 18 * math.sin(q), -29)], 0.6, wood)
    ch = made(chair)
    for y in ys:
        for sx in (-1, 1):
            dup(ch, sx * (76 + rnd.uniform(-1.5, 2.5)), y + rnd.uniform(-1.5, 1.5), (90 if sx > 0 else -90) + rnd.uniform(-5, 5))
    for o in ch:
        bpy.data.objects.remove(o, do_unlink=True)
    # down the middle: the dishes come whole
    BUILD = [('biryani', 0, 2), ('nihari', 1, 90), ('dal', -1, -88), ('bread', 2, 182), ('bread', -2, -178), ('kebab', 0, -44), ('korma', 0, 136), ('halwa', 0, -132)]
    biryani_heap(0, 0)
    dough_seal(0, 0, 120, 250)
    sm = sauce('nihari', (0.20, 0.06, 0.02), (0.12, 0.035, 0.015), (0.42, 0.06, 0.012), oil_lo=0.46, oil_hi=0.6)
    sk = sauce('makhani', (0.62, 0.17, 0.03), (0.50, 0.12, 0.025), (0.70, 0.13, 0.02), oil_lo=0.58, oil_hi=0.72, rough=0.2)
    sg = sauce('saag', (0.075, 0.20, 0.022), (0.045, 0.12, 0.012), (0.20, 0.22, 0.03), oil_lo=0.6, oil_hi=0.74)
    for y, m, sd in ((62, sm, 3), (-64, sk, 5), (186, sg, 7)):
        handi(0, y, rot=8 * sd)
        disc('sauce', 9.2, 6.4, m, 0, y, seg=96, rings=18, amp=0.1, nscale=28, seed=sd)
        if m is sk:
            swirl(0, y, 6.6, 6.4, 2.1, seed=2)
        elif m is sm:
            juliennes(0, y, 6.7, 6.6, 26, 7, length=1.7)
            chilli(-3, y - 2, 6.9, 150, length=5)
        else:
            put(rock('butter', 1.5, M('butter'), seed=2, squash=(1.2, 1, 0.5), rough=0.08), 1, y + 1, 6.7)
        herb(0, y, 6.7, 7.4, 16, 40 + sd, 0.3)
    br = pbr('naan_l', (0.72, 0.55, 0.32), 0.7, 0, col2=(0.52, 0.30, 0.11), s2=38, col3=(0.10, 0.045, 0.02), s3=30, lo3=0.6, hi3=0.72, bump=0.5, bump_scale=120)
    for y in (-126, 124):
        bread_bowl(0, y)
        for i in range(4):
            bread(rnd.uniform(-1.6, 1.6), y + rnd.uniform(-1.6, 1.6), 1.0 + i * 0.75, 8.2, br, seed=i * 3.3 + y, rot=rnd.uniform(0, 360), tear=0.6, tilt=(rnd.uniform(-0.08, 0.08), rnd.uniform(-0.08, 0.08)))
    platter(0, -186, 90)
    km = kebab_mat('table_kebab', (0.20, 0.075, 0.03), (0.10, 0.035, 0.015), (0.03, 0.012, 0.006))
    for i in range(6):
        patty((i % 2 - 0.5) * 6.0, -186 + (i // 2 - 1) * 6.4, 0.6, 2.75, 1.0, km, seed=i * 3.7, rot=i * 77, wob=0.3)
    mint_sprig(1, -186, 1.7, 4, 4, 1.0)
    fl = []
    for y in (-157, -95, -31, 31, 93, 155, 215, -217):
        sx = 11.5 if (int(abs(y)) // 31) % 2 else -11.5
        fx, fy = diya(sx, y)
        fl.append((fx, fy))
        lamp('dl', 'POINT', (fx * CM, fy * CM, 0.10), 0.7, (1.0, 0.52, 0.18), shadow_soft_size=0.012)
    # rose petals between
    for i in range(34):
        petal(rnd.uniform(-15, 15), rnd.uniform(-TL / 2 + 8, TL / 2 - 8), 0.5, rnd.uniform(0, 360), rnd.uniform(1.0, 1.6), i)
    # three hanging lamps make three pools of light along the table
    for y in (-1.55, 0.0, 1.55):
        p = lamp('pool', 'SPOT', (0.12, y, 2.3), 165, (1.0, 0.76, 0.50), (0, y, 0), spot_size=math.radians(80), spot_blend=1.0, shadow_soft_size=0.12)
    lamp('wash', 'AREA', (0, 0, 3.4), 22, (1.0, 0.80, 0.60), (0, 0, 0), shape='RECTANGLE', size=1.6, size_y=4.6)
    world(0.06)
    d = bpy.data.cameras.new('cam'); d.type = 'ORTHO'; d.ortho_scale = 4.9
    c = link(bpy.data.objects.new('cam', d)); c.location = (0, 0, 6); scene.camera = c
    scene.render.resolution_x, scene.render.resolution_y = 760, 2000

elif SCENE == 'door':
    # metres here. A carved teak double door in a lime-plastered peacock wall, two worn stone steps, the brass lamp lit.
    teak = pbr('doorteak', (0.150, 0.062, 0.024), 0.42, 0, col2=(0.075, 0.028, 0.011), s2=7, lo2=0.3, hi2=0.62, col3=(0.030, 0.012, 0.006), s3=26, lo3=0.52, hi3=0.74, bump=0.55, bump_scale=90, coat=0.12, coat_rough=0.3, detail=7)
    lime = pbr('lime', (0.020, 0.120, 0.106), 0.88, 0, col2=(0.032, 0.165, 0.142), s2=1.3, lo2=0.35, hi2=0.7, col3=(0.015, 0.096, 0.086), s3=3.2, lo3=0.50, hi3=0.85, bump=0.6, bump_scale=16, detail=8)
    stone = pbr('stone', (0.30, 0.17, 0.115), 0.8, 0, col2=(0.19, 0.105, 0.075), s2=4, lo2=0.35, hi2=0.7, bump=0.7, bump_scale=34, detail=8)
    paving = pbr('paving', (0.075, 0.062, 0.052), 0.5, 0, col2=(0.040, 0.034, 0.030), s2=3, rough2=0.28, bump=0.5, bump_scale=22, detail=8)
    glow = pbr('hallglow', (1, 0.6, 0.3), 0.5, 0, emit=(1.0, 0.36, 0.075), emit_strength=1.15)

    def slab(name, x, y, z, w, d, h, mat, bev=0.006, seg=3):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
        o = bpy.context.active_object
        o.name = name
        o.scale = (w, d, h)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        if bev:
            m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = seg; m.limit_method = 'ANGLE'
        o.data.materials.append(mat)
        return o

    DW, DH = 1.56, 2.34        # opening
    # wall with the opening and a cusped arch above it
    for nm, sx in (('wl', -1), ('wr', 1)):
        o = slab(nm, sx * (DW / 2 + 1.76), 0.12, 2.2, 3.2, 0.3, 5.4, lime, 0)
        bpy.ops.object.transform_apply(location=True)   # one plaster pattern across all three pieces
    # the arch: a wall panel cut by five cusps
    n = 180
    R = DW / 2 + 0.16
    pts = []
    for i in range(n + 1):
        t = i / n
        a = math.pi * (1 - t)
        cusp = 0.075 * abs(math.sin(a * 3.5))
        pts.append(((R - 0.10 + cusp) * math.cos(a) * 1.0, DH + 0.02 + (0.80 + cusp) * math.sin(a) ** 0.85))
    pts[0] = (-R, DH + 0.02)
    pts[-1] = (R, DH + 0.02)
    top = 5.0
    v, f = [], []
    for (px, pz) in pts:
        v += [(px, -0.03, pz), (px, -0.03, top), (px, 0.27, pz)]
    for i in range(n):
        a, b = i * 3, (i + 1) * 3
        f += [(a, b, b + 1, a + 1), (a, a + 2, b + 2, b)]
    me = bpy.data.meshes.new('arch'); me.from_pydata(v, [], f); me.materials.append(lime)
    link(bpy.data.objects.new('arch', me))
    # brass line round the arch
    tube('archline', [(px * 100, -4.4, pz * 100) for (px, pz) in [(-R, 0.36)] + [((p[0]) * 1.0, p[1]) for p in pts] + [(R, 0.36)]], 1.1, M('brass_p'), res=4)
    # tympanum: a jaali screen with the hall lit behind it
    slab('hall', 0, 0.62, DH + 0.5, 2.2, 0.02, 1.4, pbr('hallwall', (0.80, 0.52, 0.26), 0.9), 0)
    for lx in (-0.42, 0.42): lamp('hl', 'POINT', (lx, 0.42, DH + 0.42), 9, (1.0, 0.55, 0.20), shadow_soft_size=0.05)
    for gx in range(-13, 14):
        for gz in range(0, 14):
            x, z = gx * 0.066 + (0.033 if gz % 2 else 0), DH + 0.10 + gz * 0.0575
            if (x / 0.86) ** 2 + ((z - DH) / 0.84) ** 2 > 1.0:
                continue
            tube('jaali', [(100 * (x + 0.036 * math.cos(q)), 16, 100 * (z + 0.036 * math.sin(q))) for q in np.linspace(0, 2 * math.pi, 7)[:6]], 0.62, teak, closed=True, res=2)
    slab('lintel', 0, 0.08, DH + 0.035, DW + 0.30, 0.20, 0.11, teak, 0.012)
    for sx in (-1, 1):
        slab('jamb', sx * (DW / 2 + 0.07), 0.08, DH / 2 + 0.16, 0.14, 0.20, DH - 0.24, teak, 0.012)
        for k in range(3):
            slab('jline', sx * (DW / 2 + 0.03 + k * 0.035), -0.026, DH / 2 + 0.16, 0.012, 0.02, DH - 0.24, teak, 0.004)
    # two leaves: the right one stands a hand's width open and the hall light comes through
    def leaf(sx):
        obs = []
        w = DW / 2 - 0.012
        x0 = sx * (DW / 4)
        h = DH - 0.36
        zc = 0.32 + h / 2
        obs.append(slab('leaf', x0, 0.17, zc, w, 0.05, h, teak, 0.006))
        cols, rows = 2, 5
        pw, ph = w / cols, h / rows
        for i in range(cols):
            for j in range(rows):
                cx, cz = x0 - w / 2 + pw * (i + 0.5), 0.32 + ph * (j + 0.5)
                obs.append(slab('raise', cx, 0.142, cz, pw - 0.075, 0.03, ph - 0.085, teak, 0.022, 4))
                bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=0.036, location=(cx, 0.122, cz))
                o = bpy.context.active_object; o.scale = (1, 0.62, 1); bpy.ops.object.shade_smooth(); o.data.materials.append(M('brass')); obs.append(o)
                for q in range(8):   # petals round the boss
                    a = q * math.pi / 4
                    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=0.017, location=(cx + 0.058 * math.cos(a), 0.127, cz + 0.058 * math.sin(a)))
                    o = bpy.context.active_object; o.scale = (1, 0.5, 1); bpy.ops.object.shade_smooth(); o.data.materials.append(teak); obs.append(o)
        # studs along the rails
        for j in range(rows + 1):
            for i in range(7):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=0.012, location=(x0 - w / 2 + 0.05 + i * (w - 0.1) / 6, 0.142, 0.32 + ph * j + (0.02 if j == 0 else -0.02 if j == rows else 0)))
                o = bpy.context.active_object; bpy.ops.object.shade_smooth(); o.data.materials.append(M('brass')); obs.append(o)
        # ring pull
        rx = sx * 0.085
        bpy.ops.mesh.primitive_torus_add(major_radius=0.055, minor_radius=0.0085, major_segments=48, minor_segments=12, location=(rx, 0.108, 1.30), rotation=(math.pi / 2 - 0.12, 0, 0))
        o = bpy.context.active_object; bpy.ops.object.shade_smooth(); o.data.materials.append(M('brass_p')); obs.append(o)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.034, depth=0.02, vertices=48, location=(rx, 0.135, 1.36), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.active_object; o.data.materials.append(M('brass_h')); obs.append(o)
        return obs
    leaf(-1)
    right = leaf(1)
    piv = bpy.data.objects.new('hinge', None); scene.collection.objects.link(piv)
    piv.location = (DW / 2, 0.19, 0)
    bpy.context.view_layer.update()
    for o in right:
        o.parent = piv
        o.matrix_parent_inverse = piv.matrix_world.inverted()
    piv.rotation_euler = (0, 0, math.radians(-17))
    slab('hall2', 0, 1.3, 1.3, 3.0, 0.02, 2.6, glow, 0)
    lamp('hall', 'AREA', (0.15, 1.1, 1.7), 34, (1.0, 0.58, 0.25), (0.15, 0, 0.9), shape='SQUARE', size=0.8)
    # steps and paving
    slab('step1', 0, -0.20, 0.24, 2.5, 0.72, 0.15, stone, 0.022, 4)
    slab('step2', 0, -0.44, 0.085, 3.0, 0.98, 0.17, stone, 0.026, 4)
    for ix in range(-4, 5):
        for iy in range(-6, 1):
            slab('pave', ix * 0.62 + (0.31 if iy % 2 else 0), iy * 0.46 - 0.2, -0.05 + 0.004 * mnoise.noise(Vector((ix, iy, 1))), 0.606, 0.446, 0.1, paving, 0.008)
    # two pots of tulsi either side, in brass
    rnd = random.Random(8)
    for sx in (-1, 1):
        pot = lathe('gamla', [(0, 0), (15, 0), (21, 8), (22.5, 20), (19, 29), (18, 32), (21, 35), (20, 36), (17, 32), (0, 31)], M('brass_h'), seg=96, sub=2)
        put(pot, sx * 118, -42, 17)
        P = []
        for _ in range(520):
            a, r, h = rnd.uniform(0, 6.28), rnd.random() ** 0.6, rnd.random()
            R0 = 25 * math.sin(math.pi * min(1, 0.18 + h * 0.8)) + 4
            P.append((sx * 118 + R0 * r * math.cos(a), -42 + R0 * r * math.sin(a), 50 + h * 58))
        gm = pbr('tulsi', (0.030, 0.105, 0.020), 0.5, 0, col2=(0.060, 0.150, 0.030), s2=22, sss=0.1, sss_col=(0.3, 0.8, 0.1))
        verts, faces = [], []
        for (px, py, pz) in P:
            L = rnd.uniform(3.4, 6.2)
            d = Vector((px - sx * 118, py + 42, rnd.uniform(2, 16))).normalized()
            s = d.cross(Vector((0, 0, 1))).normalized()
            u = d.cross(s)
            c0 = Vector((px, py, pz))
            b = len(verts)
            for (t, w) in ((0, 0.02), (0.3, 0.24), (0.62, 0.22), (1.0, 0.0)):
                p = c0 + d * L * t + Vector((0, 0, -1.2 * t * t))
                verts += [tuple((p + s * L * w + u * -0.12 * L * w * 4) * CM), tuple(p * CM), tuple((p - s * L * w + u * -0.12 * L * w * 4) * CM)]
            for k in range(3):
                q = b + k * 3
                faces += [(q, q + 1, q + 4, q + 3), (q + 1, q + 2, q + 5, q + 4)]
        mesh_obj('tulsi', verts, faces, gm)
        for _ in range(16):
            a = rnd.uniform(0, 6.28)
            tube('stem', [(sx * 118, -42, 48), (sx * 118 + 9 * math.cos(a), -42 + 9 * math.sin(a), 74), (sx * 118 + 17 * math.cos(a), -42 + 17 * math.sin(a), rnd.uniform(86, 104))], 0.45, teak, radii=[1.4, 1, 0.5])
    # the brass lamp: a wall bracket, a chain and an open lantern with a flame in it
    LX, LY, LZ = 1.20, -0.30, 2.22
    tube('arm', [(100 * LX, -3, 268), (100 * LX, -14, 276), (100 * LX, -24, 275), (100 * LX, 100 * LY, 266)], 1.1, M('brass_p'), res=5)
    tube('scroll', [(100 * LX, -3 - 7 * q / 6 * math.cos(q) - 4, 256 + 7 * q / 6 * math.sin(q)) for q in np.linspace(0, 6.0, 40)], 0.7, M('brass_p'), res=4)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.075, depth=0.02, vertices=64, location=(LX, -0.04, 2.66), rotation=(math.pi / 2, 0, 0))
    bpy.context.active_object.data.materials.append(M('brass_h'))
    for k in range(5):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.013, minor_radius=0.0032, major_segments=24, minor_segments=8, location=(LX, LY, LZ + 0.425 - k * 0.021), rotation=(math.pi / 2, 0, (k % 2) * math.pi / 2))
        bpy.context.active_object.data.materials.append(M('brass_p'))
    cap = lathe('cap', [(0, 33), (1.2, 32.6), (1.6, 31.4), (1.0, 30.2), (2.4, 29.2), (5.2, 26.6), (8.8, 24.4), (11.6, 23.4), (12.2, 22.8), (11.4, 22.6), (0, 24)], M('brass'), seg=96, sub=2)
    put(cap, 100 * LX, 100 * LY, 100 * LZ)
    base = lathe('base', [(0, -3.5), (1.4, -3), (2.2, -1.2), (6.5, 0), (10.2, 0.8), (10.6, 1.8), (9.6, 2.2), (0, 2.0)], M('brass'), seg=96, sub=2)
    put(base, 100 * LX, 100 * LY, 100 * LZ)
    for q in range(8):
        a = q * math.pi / 4 + 0.2
        tube('bar', [(100 * LX + 9.6 * math.cos(a), 100 * LY + 9.6 * math.sin(a), 100 * LZ + 2), (100 * LX + 10.9 * math.cos(a), 100 * LY + 10.9 * math.sin(a), 100 * LZ + 12), (100 * LX + 10.8 * math.cos(a), 100 * LY + 10.8 * math.sin(a), 100 * LZ + 23)], 0.42, M('brass_p'))
    fl = lathe('lflame', [(0, 0), (1.2, 0.8), (1.7, 2.4), (1.2, 4.8), (0.4, 6.8), (0, 7.8)], pbr('lampflame', (1, 0.6, 0.2), 0.5, 0, emit=(1.0, 0.50, 0.13), emit_strength=70), seg=32)
    put(fl, 100 * LX, 100 * LY, 100 * LZ + 6)
    fl.visible_shadow = False
    put(lathe('cup', [(0, 2), (2.6, 2.2), (3.2, 4.2), (3.4, 5.6), (3.0, 5.4), (0, 4.6)], M('brass_h'), seg=48), 100 * LX, 100 * LY, 100 * LZ)
    lamp('lantern', 'POINT', (LX, LY, LZ + 0.12), 210, (1.0, 0.56, 0.22), shadow_soft_size=0.022)
    # the last of the evening from above, and a soft fill from the market side
    lamp('dusk', 'AREA', (-2.4, -4.2, 5.2), 300, (0.42, 0.66, 1.0), (0, 0, 1.4), shape='SQUARE', size=3.4)
    lamp('market', 'AREA', (1.6, -5.4, 2.6), 170, (1.0, 0.74, 0.48), (0, 0, 1.3), shape='SQUARE', size=1.6)
    # the lamp's own light on the leaves and steps, helped along
    lamp('spill', 'SPOT', (1.15, -1.5, 3.0), 150, (1.0, 0.60, 0.28), (0.1, 0, 0.9), spot_size=math.radians(60), spot_blend=1.0, shadow_soft_size=0.15)
    world(0.05)
    camera((-0.42, -5.1, 1.52), (0.16, 0, 1.62), 38, 5.0, 4.0)
    scene.render.resolution_x, scene.render.resolution_y = 1280, 1600

PART = arg('part', '')   # a long picture in two short jobs: --part a, --part b
if PART:
    scene.render.use_border = True
    scene.render.use_crop_to_border = True
    scene.render.border_min_x, scene.render.border_max_x = 0, 1
    scene.render.border_min_y, scene.render.border_max_y = (0.5, 1) if PART == 'a' else (0, 0.5)
scene.render.filepath = os.path.join(OUT, SCENE + (PART and '-' + PART) + ('' if SCALE >= 1 else '-test') + '.png')
bpy.ops.render.render(write_still=True)
print('RENDERED', SCENE)
from PIL import Image, ImageFilter
im = Image.open(scene.render.filepath).convert('RGB')
a = np.asarray(im).astype(np.float32) / 255.0
w = a.shape[1]
mask = np.clip((a.max(axis=2) - 0.88) / 0.12, 0, 1)[..., None]
hi = Image.fromarray((a * mask * 255).astype(np.uint8))
b1 = np.asarray(hi.filter(ImageFilter.GaussianBlur(w * 0.005))).astype(np.float32) / 255.0
b2 = np.asarray(hi.filter(ImageFilter.GaussianBlur(w * 0.035))).astype(np.float32) / 255.0
out = 1.0 - (1.0 - a) * (1.0 - 0.4 * b1) * (1.0 - 0.6 * b2)
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(scene.render.filepath)
