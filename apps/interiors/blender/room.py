# Studio Kamra: one room, one fixed camera.
#   node scripts/blender.mjs apps/interiors/blender/room.py -- --mode shade --time morning --pct 100 --samples 48
#   node scripts/blender.mjs apps/interiors/blender/room.py -- --mode full  --time morning,noon,evening --pct 25 --samples 16
#   node scripts/blender.mjs apps/interiors/blender/room.py -- --mode albedo
# shade  -> per time of day four layers (other, wall, floor, sofa) rendered with the other three as holdouts,
#           stored as premultiplied-on-black RGB so the page can add them: other + wall*A + floor*A + sofa*A.
# albedo -> flat (unlit) pictures of each floor from the same camera + the sofa fabric mask.
import bpy, sys, os, math, time
import numpy as np
from mathutils import Vector
from PIL import Image

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index('--' + name) + 1] if ('--' + name) in argv else default
MODE = arg('mode', 'full')
TIMES = arg('time', 'morning').split(',')
PCT = int(arg('pct', '25'))
SAMPLES = int(arg('samples', '16'))
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'assets-src')
OUT = os.path.join(SRC, 'renders' if PCT >= 100 else 'renders-test')
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'; prefs.get_devices()
for d in prefs.devices: d.use = (d.type == 'METAL')
scene.cycles.device = 'CPU' if '--cpu' in argv else 'GPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.02
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 3
scene.cycles.transmission_bounces = 4
scene.cycles.transparent_max_bounces = 6
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.sample_clamp_indirect = 8
scene.render.resolution_x = 1600
scene.render.resolution_y = 1200
scene.render.resolution_percentage = PCT
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.color_depth = '8'
scene.render.use_persistent_data = True

W, D, H = 2.2, 6.5, 2.9          # half width, depth behind the back wall (y = 0), height
REF = {'wall': 0.70, 'floor': 0.55, 'sofa': 0.70}
LAYER = {}                        # object name -> layer

def nodes_of(idblock):
    try: idblock.use_nodes = True
    except Exception: pass
    return idblock.node_tree

def mat_principled(name, color, rough=0.6, **kw):
    m = bpy.data.materials.new(name)
    nt = nodes_of(m)
    b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        if k in b.inputs: b.inputs[k].default_value = v
    return m

def mat_emit(name, color, strength):
    m = bpy.data.materials.new(name)
    nt = nodes_of(m)
    nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m

def add_mesh(name, verts, faces, mat, layer):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    if mat: ob.data.materials.append(mat)
    LAYER[ob.name] = layer
    return ob

def quad(name, a, b, c, d, mat, layer):
    return add_mesh(name, [a, b, c, d], [(0, 1, 2, 3)], mat, layer)

def box(name, center, size, mat, layer, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    ob = bpy.context.active_object; ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = ob.modifiers.new('bevel', 'BEVEL'); md.width = bevel; md.segments = 3
    ob.data.materials.append(mat)
    LAYER[ob.name] = layer
    return ob

# ---------- materials
m_wall = mat_principled('wall_ref', (REF['wall'],) * 3, 0.85)
nt = m_wall.node_tree
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9.0; nz.inputs['Detail'].default_value = 6.0
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.06; bp.inputs['Distance'].default_value = 0.02
nt.links.new(nz.outputs[0], bp.inputs['Height'])
nt.links.new(bp.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])
m_floor = mat_principled('floor_ref', (REF['floor'],) * 3, 0.36)
m_white = mat_principled('trim_white', (0.80, 0.79, 0.76), 0.5)
m_ceiling = mat_principled('ceiling', (0.80, 0.80, 0.78), 0.9)
m_teak = mat_principled('teak', (0.21, 0.105, 0.05), 0.45)
m_grey = mat_principled('rear', (0.55, 0.55, 0.53), 0.9)

# ---------- shell
quad('floor', (-W, -D, 0), (W, -D, 0), (W, 0, 0), (-W, 0, 0), m_floor, 'floor')
quad('ceiling', (-W, -D, H), (W, -D, H), (W, 0, H), (-W, 0, H), m_ceiling, 'other')
quad('wall_back', (-W, 0, 0), (W, 0, 0), (W, 0, H), (-W, 0, H), m_wall, 'wall')
quad('wall_right', (W, 0, 0), (W, -D, 0), (W, -D, H), (W, 0, H), m_wall, 'wall')
quad('wall_rear', (-W, -D, 0), (W, -D, 0), (W, -D, H), (-W, -D, H), m_grey, 'other')
# left wall with a tall window opening
Y0, Y1, Z0, Z1, RV = -3.2, -0.9, 0.35, 2.45, 0.26
L = -W
quad('wall_l_a', (L, 0, 0), (L, Y1, 0), (L, Y1, H), (L, 0, H), m_wall, 'wall')
quad('wall_l_b', (L, Y0, 0), (L, -D, 0), (L, -D, H), (L, Y0, H), m_wall, 'wall')
quad('wall_l_c', (L, Y1, 0), (L, Y0, 0), (L, Y0, Z0), (L, Y1, Z0), m_wall, 'wall')
quad('wall_l_d', (L, Y1, Z1), (L, Y0, Z1), (L, Y0, H), (L, Y1, H), m_wall, 'wall')
quad('rev_back', (L, Y1, Z0), (L - RV, Y1, Z0), (L - RV, Y1, Z1), (L, Y1, Z1), m_wall, 'wall')
quad('rev_front', (L, Y0, Z0), (L - RV, Y0, Z0), (L - RV, Y0, Z1), (L, Y0, Z1), m_wall, 'wall')
quad('rev_top', (L, Y0, Z1), (L - RV, Y0, Z1), (L - RV, Y1, Z1), (L, Y1, Z1), m_wall, 'wall')
box('sill', (L - RV / 2 + 0.02, (Y0 + Y1) / 2, Z0 - 0.015), (RV + 0.06, Y1 - Y0 + 0.04, 0.03), m_white, 'other', 0.004)
# teak window frame and bars
fx = L - RV + 0.05
for nm, c, s in [
    ('fr_b', (fx, (Y0 + Y1) / 2, Z0 + 0.03), (0.07, Y1 - Y0, 0.06)), ('fr_t', (fx, (Y0 + Y1) / 2, Z1 - 0.03), (0.07, Y1 - Y0, 0.06)),
    ('fr_l', (fx, Y0 + 0.03, (Z0 + Z1) / 2), (0.07, 0.06, Z1 - Z0)), ('fr_r', (fx, Y1 - 0.03, (Z0 + Z1) / 2), (0.07, 0.06, Z1 - Z0)),
    ('mu_1', (fx, Y0 + (Y1 - Y0) / 3, (Z0 + Z1) / 2), (0.05, 0.045, Z1 - Z0)), ('mu_2', (fx, Y0 + 2 * (Y1 - Y0) / 3, (Z0 + Z1) / 2), (0.05, 0.045, Z1 - Z0)),
    ('tr_1', (fx, (Y0 + Y1) / 2, 1.82), (0.05, Y1 - Y0, 0.045)),
]:
    box(nm, c, s, m_teak, 'other', 0.004)
# skirting
box('skirt_back', (0, -0.008, 0.05), (2 * W, 0.016, 0.10), m_white, 'other')
box('skirt_left', (-W + 0.008, -D / 2, 0.05), (0.016, D, 0.10), m_white, 'other')
box('skirt_right', (W - 0.008, -D / 2, 0.05), (0.016, D, 0.10), m_white, 'other')
# outside: a bright backdrop the camera sees through the window (casts no shadow, adds no light)
m_out = mat_emit('outside', (0.8, 0.9, 1.0), 6.0)
out = quad('outside', (L - 1.6, 4, -2), (L - 1.6, -12, -2), (L - 1.6, -12, 7), (L - 1.6, 4, 7), m_out, 'other')
out.visible_shadow = False; out.visible_diffuse = False

# ---------- furniture (Poly Haven, CC0)
def import_model(mid, loc, rot_z=0.0, scale=1.0, layer='other'):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, 'models', mid, mid + '.gltf'))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(mid + '_root', None)
    scene.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
        LAYER[o.name] = layer
        if o.type == 'MESH':
            for p in o.data.polygons: p.use_smooth = True
    root.location = loc; root.rotation_euler = (0, 0, rot_z); root.scale = (scale,) * 3
    return new

sofa_objs = import_model('Sofa_01', (0.0, -0.50, 0.0), 0.0, 1.22, 'sofa')
import_model('potted_plant_02', (-1.58, -0.52, 0.0), 0.6, 1.55)
import_model('side_table_01', (1.42, -0.40, 0.0), 0.0, 1.0)
import_model('coffee_table_round_01', (0.08, -1.78, 0.0), 0.3, 0.70)
import_model('ceramic_vase_03', (-0.10, -1.72, 0.343), 0.0, 0.85)
import_model('modern_wooden_cabinet', (W - 0.30, -2.35, 0.0), -math.pi / 2, 1.0)
import_model('ceramic_vase_03', (W - 0.32, -1.62, 0.68), 1.0, 1.0)

# sofa: one atlas for wood and fabric. Fabric (the light part) is rendered neutral so the page can dye it.
sofa_mat = [o for o in sofa_objs if o.type == 'MESH'][0].data.materials[0]
snt = sofa_mat.node_tree
sb = [n for n in snt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
tex = sb.inputs['Base Color'].links[0].from_node
bw = snt.nodes.new('ShaderNodeRGBToBW')
mr = snt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0.07; mr.inputs[2].default_value = 0.16
gain = snt.nodes.new('ShaderNodeMath'); gain.operation = 'MULTIPLY'; gain.inputs[1].default_value = REF['sofa'] / 0.33; gain.use_clamp = True
mix = snt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
snt.links.new(tex.outputs['Color'], bw.inputs[0])
snt.links.new(bw.outputs[0], mr.inputs[0])
snt.links.new(bw.outputs[0], gain.inputs[0])
snt.links.new(mr.outputs[0], mix.inputs[0])
snt.links.new(tex.outputs['Color'], mix.inputs[6])
snt.links.new(gain.outputs[0], mix.inputs[7])
snt.links.new(mix.outputs[2], sb.inputs['Base Color'])
sb.inputs['Roughness'].default_value = 0.9
SOFA_MASK_SOCKET = mr.outputs[0]

# ---------- small things built by hand
# framed picture (left out with --noart: the page paints the studio's name on that wall instead)
if '--noart' not in argv:
    box('art_frame', (0.0, -0.022, 1.80), (1.24, 0.04, 0.90), m_teak, 'other', 0.004)
    box('art_canvas', (0.0, -0.046, 1.80), (1.16, 0.012, 0.82), mat_principled('canvas', (0.78, 0.75, 0.68), 0.95), 'other')
    bpy.ops.mesh.primitive_cylinder_add(radius=0.23, depth=0.004, vertices=96, location=(-0.20, -0.054, 1.86), rotation=(math.pi / 2, 0, 0))
    c1 = bpy.context.active_object; c1.data.materials.append(mat_principled('art_indigo', (0.045, 0.075, 0.16), 0.9)); LAYER[c1.name] = 'other'
    box('art_block', (0.22, -0.054, 1.66), (0.42, 0.004, 0.30), mat_principled('art_ochre', (0.60, 0.36, 0.10), 0.9), 'other')
    box('art_line', (0.0, -0.054, 1.47), (0.86, 0.004, 0.012), mat_principled('art_ink', (0.03, 0.03, 0.03), 0.9), 'other')
# books on the coffee table
box('book_1', (0.30, -1.86, 0.343 + 0.017), (0.30, 0.21, 0.034), mat_principled('book_a', (0.10, 0.17, 0.14), 0.7), 'other', 0.003)
b2 = box('book_2', (0.29, -1.855, 0.343 + 0.034 + 0.012), (0.25, 0.18, 0.024), mat_principled('book_b', (0.74, 0.70, 0.62), 0.7), 'other', 0.003)
b2.rotation_euler = (0, 0, 0.22)
# table lamp on the side table
TZ = 0.55
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, segments=48, ring_count=24, location=(1.42, -0.40, TZ + 0.13))
lb = bpy.context.active_object; lb.scale = (1, 1, 1.12); bpy.ops.object.shade_smooth()
lb.data.materials.append(mat_principled('lamp_base', (0.13, 0.19, 0.16), 0.22)); LAYER[lb.name] = 'other'
bpy.ops.mesh.primitive_cylinder_add(radius=0.011, depth=0.16, location=(1.42, -0.40, TZ + 0.33))
ln = bpy.context.active_object; ln.data.materials.append(mat_principled('brass', (0.55, 0.40, 0.18), 0.3, Metallic=1.0)); LAYER[ln.name] = 'other'
bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=0.21, radius2=0.15, depth=0.26, end_fill_type='NOTHING', location=(1.42, -0.40, TZ + 0.50))
shade = bpy.context.active_object; bpy.ops.object.shade_smooth(); LAYER[shade.name] = 'other'
m_shade = bpy.data.materials.new('lamp_shade'); snt2 = nodes_of(m_shade); snt2.nodes.clear()
sd = snt2.nodes.new('ShaderNodeBsdfDiffuse'); sd.inputs['Color'].default_value = (0.80, 0.74, 0.62, 1)
stl = snt2.nodes.new('ShaderNodeBsdfTranslucent'); stl.inputs['Color'].default_value = (0.85, 0.72, 0.52, 1)
sem = snt2.nodes.new('ShaderNodeEmission'); sem.inputs['Color'].default_value = (1.0, 0.62, 0.30, 1); sem.inputs['Strength'].default_value = 0.0
smx = snt2.nodes.new('ShaderNodeMixShader'); smx.inputs[0].default_value = 0.45
sad = snt2.nodes.new('ShaderNodeAddShader'); sout = snt2.nodes.new('ShaderNodeOutputMaterial')
snt2.links.new(sd.outputs[0], smx.inputs[1]); snt2.links.new(stl.outputs[0], smx.inputs[2])
snt2.links.new(smx.outputs[0], sad.inputs[0]); snt2.links.new(sem.outputs[0], sad.inputs[1]); snt2.links.new(sad.outputs[0], sout.inputs['Surface'])
shade.data.materials.append(m_shade); shade.visible_shadow = False
SHADE_EMIT = sem.inputs['Strength']
# linen curtain at the back edge of the window
cv, cf, n = [], [], 90
for i in range(n + 1):
    t = i / n
    y = -0.86 + 0.60 * t
    x = -W + 0.10 + 0.045 * math.sin(t * 31.0) + 0.018 * math.sin(t * 73.0 + 1.0)
    cv += [(x, y, 0.03), (x + 0.01 * math.sin(t * 9), y, 2.72)]
for i in range(n):
    cf.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
m_cur = bpy.data.materials.new('linen'); cnt = nodes_of(m_cur); cnt.nodes.clear()
cd = cnt.nodes.new('ShaderNodeBsdfDiffuse'); cd.inputs['Color'].default_value = (0.74, 0.71, 0.64, 1)
ct = cnt.nodes.new('ShaderNodeBsdfTranslucent'); ct.inputs['Color'].default_value = (0.80, 0.75, 0.66, 1)
cm = cnt.nodes.new('ShaderNodeMixShader'); cm.inputs[0].default_value = 0.35; co = cnt.nodes.new('ShaderNodeOutputMaterial')
cnt.links.new(cd.outputs[0], cm.inputs[1]); cnt.links.new(ct.outputs[0], cm.inputs[2]); cnt.links.new(cm.outputs[0], co.inputs['Surface'])
cur = add_mesh('curtain', cv, cf, m_cur, 'other')
for p in cur.data.polygons: p.use_smooth = True
box('curtain_rod', (-W + 0.10, -2.0, 2.74), (0.022, 3.2, 0.022), m_teak, 'other', 0.008)

# ---------- camera
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 24; cam_d.sensor_width = 36; cam_d.shift_y = -0.09
cam = bpy.data.objects.new('cam', cam_d); scene.collection.objects.link(cam)
cam.location = (0.0, -4.9, 1.2); cam.rotation_euler = (math.pi / 2, 0, 0)
scene.camera = cam

# ---------- light
world = bpy.data.worlds.new('w'); scene.world = world
wnt = nodes_of(world)
bg = wnt.nodes.get('Background')
if bg is None:
    wnt.nodes.clear(); bg = wnt.nodes.new('ShaderNodeBackground'); wo = wnt.nodes.new('ShaderNodeOutputWorld'); wnt.links.new(bg.outputs[0], wo.inputs['Surface'])

def light(name, kind, loc, energy, color, **kw):
    ld = bpy.data.lights.new(name, kind); ld.energy = energy; ld.color = color
    for k, v in kw.items(): setattr(ld, k, v)
    ob = bpy.data.objects.new(name, ld); scene.collection.objects.link(ob); ob.location = loc
    ob.visible_camera = False
    return ob

sun = light('sun', 'SUN', (0, 0, 5), 4.0, (1, 1, 1), angle=math.radians(1.2))
sky = light('sky', 'AREA', (L - 0.05, (Y0 + Y1) / 2, (Z0 + Z1) / 2), 200, (1, 1, 1), shape='RECTANGLE', size=Y1 - Y0, size_y=Z1 - Z0)
sky.rotation_euler = Vector((1, 0, 0)).to_track_quat('-Z', 'Y').to_euler()
lamp = light('lamp', 'POINT', (1.42, -0.40, TZ + 0.50), 0, (1.0, 0.62, 0.32), shadow_soft_size=0.05)
spot = light('pic', 'SPOT', (0.0, -1.25, H - 0.04), 0, (1.0, 0.74, 0.50), spot_size=math.radians(58), spot_blend=0.6, shadow_soft_size=0.03)
spot.rotation_euler = (Vector((0.0, -0.05, 1.55)) - Vector(spot.location)).to_track_quat('-Z', 'Y').to_euler()
glow = light('glow', 'AREA', (0.2, -2.6, H - 0.05), 0, (1.0, 0.78, 0.56), shape='SQUARE', size=1.6)

def sun_dir(az, el):
    a, e = math.radians(az), math.radians(el)
    return Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), -math.sin(e)))

def set_time(t):
    if t == 'morning':
        sun.data.energy = 3.4; sun.data.color = (1.0, 0.78, 0.54); sun.rotation_euler = sun_dir(35, 20).to_track_quat('-Z', 'Y').to_euler()
        sky.data.energy = 85; sky.data.color = (0.86, 0.92, 1.0)
        bg.inputs[0].default_value = (0.9, 0.85, 0.75, 1); bg.inputs[1].default_value = 0.25
        m_out.node_tree.nodes['Emission'].inputs['Color'].default_value = (1.0, 0.90, 0.74, 1); m_out.node_tree.nodes['Emission'].inputs['Strength'].default_value = 3.2
        lamp.data.energy = 0; spot.data.energy = 0; glow.data.energy = 0; SHADE_EMIT.default_value = 0.0
        scene.view_settings.exposure = 0.0
    elif t == 'noon':
        sun.data.energy = 4.2; sun.data.color = (1.0, 0.96, 0.90); sun.rotation_euler = sun_dir(14, 50).to_track_quat('-Z', 'Y').to_euler()
        sky.data.energy = 135; sky.data.color = (0.82, 0.91, 1.0)
        bg.inputs[0].default_value = (0.7, 0.85, 1.0, 1); bg.inputs[1].default_value = 0.4
        m_out.node_tree.nodes['Emission'].inputs['Color'].default_value = (0.78, 0.90, 1.0, 1); m_out.node_tree.nodes['Emission'].inputs['Strength'].default_value = 4.5
        lamp.data.energy = 0; spot.data.energy = 0; glow.data.energy = 0; SHADE_EMIT.default_value = 0.0
        scene.view_settings.exposure = 0.0
    else:  # evening: lamp-lit
        sun.data.energy = 0.0
        sky.data.energy = 15; sky.data.color = (0.40, 0.52, 1.0)
        bg.inputs[0].default_value = (0.05, 0.09, 0.25, 1); bg.inputs[1].default_value = 0.3
        m_out.node_tree.nodes['Emission'].inputs['Color'].default_value = (0.045, 0.075, 0.20, 1); m_out.node_tree.nodes['Emission'].inputs['Strength'].default_value = 0.9
        lamp.data.energy = 80; spot.data.energy = 120; glow.data.energy = 12; SHADE_EMIT.default_value = 6.0
        scene.view_settings.exposure = 0.3

def view(name):
    try: scene.view_settings.view_transform = name
    except Exception: scene.view_settings.view_transform = 'Standard'
    try: scene.view_settings.look = 'None'
    except Exception: pass

def srgb2lin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def lin2srgb(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)

def render(path):
    scene.render.filepath = path
    t0 = time.time()
    try:
        bpy.ops.render.render(write_still=True)
    except RuntimeError as e:  # the GPU is shared with other renders: fall back to the CPU for this frame
        print('[room] GPU failed, CPU retry: %s' % str(e)[:80], flush=True)
        scene.cycles.device = 'CPU'; bpy.ops.render.render(write_still=True)
    print('[room] %s %.1fs' % (os.path.basename(path), time.time() - t0), flush=True)

def premult_on_black(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255.0
    rgb = lin2srgb(srgb2lin(im[..., :3]) * im[..., 3:4])
    Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)

if MODE == 'full':
    view('Khronos PBR Neutral'); scene.render.film_transparent = False
    for t in TIMES:
        set_time(t); render(os.path.join(OUT, 'full_%s.png' % t))
elif MODE == 'shade':
    view('Khronos PBR Neutral'); scene.render.film_transparent = True
    for t in TIMES:
        set_time(t)
        for layer in arg('layers', 'other,wall,floor,sofa').split(','):
            if '--missing' in argv and os.path.exists(os.path.join(OUT, '%s_%s.png' % (t, layer))): continue
            for o in bpy.data.objects:
                if o.type == 'MESH': o.is_holdout = (LAYER.get(o.name, 'other') != layer)
            p = os.path.join(OUT, '%s_%s.png' % (t, layer))
            render(p); premult_on_black(p)
elif MODE == 'albedo':
    view('Standard'); scene.render.film_transparent = False
    scene.cycles.device = 'CPU'  # flat colour only: no need to hold GPU memory
    scene.cycles.samples = 24; scene.cycles.use_denoising = False; scene.cycles.use_adaptive_sampling = False; scene.cycles.max_bounces = 0
    scene.render.image_settings.color_mode = 'RGB'
    for o in bpy.data.objects:
        if o.type in ('MESH', 'LIGHT'): o.hide_render = True
    bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0
    # sofa fabric mask (white where the fabric is; white outside the sofa so edges never go light)
    for o in sofa_objs: o.hide_render = False
    em = snt.nodes.new('ShaderNodeEmission'); snt.links.new(SOFA_MASK_SOCKET, em.inputs['Color'])
    so = [n for n in snt.nodes if n.type == 'OUTPUT_MATERIAL'][0]; snt.links.new(em.outputs[0], so.inputs['Surface'])
    render(os.path.join(OUT, 'sofa_mask.png'))
    for o in sofa_objs: o.hide_render = True
    # floors: flat colour from the same camera, on a plane larger than the room so edges are never short
    big = quad('floor_big', (-9, -9, 0), (9, -9, 0), (9, 5, 0), (-9, 5, 0), None, 'floor')
    for fid, tile, rot in (('herringbone_parquet', 1.5, 0.0), ('marble_01', 2.4, 0.0), ('wood_floor', 2.2, 0.0)):
        m = bpy.data.materials.new('alb_' + fid); fnt = nodes_of(m); fnt.nodes.clear()
        tc = fnt.nodes.new('ShaderNodeTexCoord'); mp = fnt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1 / tile, 1 / tile, 1); mp.inputs['Rotation'].default_value = (0, 0, rot)
        it = fnt.nodes.new('ShaderNodeTexImage'); it.image = bpy.data.images.load(os.path.join(SRC, 'tex', fid, fid + '.jpg'))
        e = fnt.nodes.new('ShaderNodeEmission'); o2 = fnt.nodes.new('ShaderNodeOutputMaterial')
        fnt.links.new(tc.outputs['Object'], mp.inputs['Vector']); fnt.links.new(mp.outputs[0], it.inputs['Vector'])
        fnt.links.new(it.outputs['Color'], e.inputs['Color']); fnt.links.new(e.outputs[0], o2.inputs['Surface'])
        big.data.materials.clear(); big.data.materials.append(m)
        render(os.path.join(OUT, 'floor_%s.png' % fid))
print('[room] done', flush=True)
