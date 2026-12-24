# Saleeqa — the table, seen from directly above. One camera, one evening; only what is laid changes.
#   node scripts/blender.mjs apps/restaurant/blender/table.py -- --frames arrival,galouti --scale 0.25 --samples 16
#   --frames all | name,name   --scale 1   --samples 96   --out ../assets-src/renders   --sheet   --sprite
# Everything is procedural (no models, no photographs). Units below are centimetres.
import bpy, bmesh, sys, os, math, random
import numpy as np
from mathutils import Vector, noise as mnoise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    if '--' + name in argv:
        i = argv.index('--' + name)
        return argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else True
    return default


HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, str(arg('out', '../assets-src/renders'))))
SCALE = float(arg('scale', 1.0))
SAMPLES = int(arg('samples', 96))
W = int(arg('w', 1440))
H = int(W * 0.8)
CM = 0.01
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices:
    d.use = (d.type == 'METAL')
scene.cycles.device = 'GPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.glossy_bounces = 4
scene.cycles.diffuse_bounces = 3
scene.cycles.sample_clamp_indirect = 6.0
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.resolution_percentage = int(round(SCALE * 100))
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = str(arg('look', 'AgX - Punchy'))
except Exception as e:  # noqa
    print('view transform fallback', e)
scene.view_settings.exposure = float(arg('exposure', 0.0))

DYN = []          # objects of the current frame (removed before the next one)
BUILDING_DYN = False


def link(ob):
    scene.collection.objects.link(ob)
    if BUILDING_DYN:
        DYN.append(ob)
    return ob


def put(ob, x=0, y=0, z=0, rot=0, tilt=(0, 0)):
    ob.location = (x * CM, y * CM, z * CM)
    ob.rotation_euler = (tilt[0], tilt[1], math.radians(rot))
    return ob


# ───────────────────────── materials ─────────────────────────
MATS = {}


def _mix(nt, a, b, fac, blend='MIX'):
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    m.blend_type = blend
    for sock, val in ((m.inputs[6], a), (m.inputs[7], b)):
        if isinstance(val, (tuple, list)):
            sock.default_value = (*val[:3], 1)
        else:
            nt.links.new(val, sock)
    if isinstance(fac, (int, float)):
        m.inputs[0].default_value = fac
    else:
        nt.links.new(fac, m.inputs[0])
    return m.outputs[2]


def _ramp(nt, src, lo, hi):
    r = nt.nodes.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value = lo
    r.inputs['From Max'].default_value = hi
    r.clamp = True
    r.interpolation_type = 'SMOOTHSTEP'
    nt.links.new(src, r.inputs['Value'])
    return r.outputs['Result']


def _noise(nt, coord, scale, detail=4, rough=0.55, stretch=None, dist=0.0):
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    n.inputs['Distortion'].default_value = dist
    if stretch:
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = stretch
        nt.links.new(coord, mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
    else:
        nt.links.new(coord, n.inputs['Vector'])
    return n.outputs[0]


def _math(nt, op, a, b=None):
    m = nt.nodes.new('ShaderNodeMath')
    m.operation = op
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            m.inputs[i].default_value = v
        else:
            nt.links.new(v, m.inputs[i])
    return m.outputs[0]


def pbr(name, col, rough=0.5, metal=0.0, col2=None, s2=20, lo2=0.42, hi2=0.62, col3=None, s3=60, lo3=0.55, hi3=0.7,
        rough2=None, bump=0.0, bump_scale=80, vor=0.0, vor_scale=120, sss=0.0, sss_col=None, coat=0.0, sheen=0.0,
        aniso=0.0, emit=None, emit_strength=0.0, vcol=False, rings=0.0, spec=0.5, coat_rough=0.05, rough3=None,
        grooves=0.0, alpha=None, transmission=0.0, ior=1.45, detail=4):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    oc = tc.outputs['Object']
    base = None
    if vcol:
        at = nt.nodes.new('ShaderNodeAttribute')
        at.attribute_name = 'Col'
        base = at.outputs['Color']
    c = base if base is not None else col
    f2 = f3 = None
    if col2 is not None:
        f2 = _ramp(nt, _noise(nt, oc, s2, detail), lo2, hi2)
        if rings:
            sx = nt.nodes.new('ShaderNodeSeparateXYZ')
            nt.links.new(oc, sx.inputs[0])
            r = _math(nt, 'SQRT', _math(nt, 'ADD', _math(nt, 'MULTIPLY', sx.outputs[0], sx.outputs[0]), _math(nt, 'MULTIPLY', sx.outputs[1], sx.outputs[1])))
            wob = _math(nt, 'MULTIPLY', _noise(nt, oc, 22, 2), 0.02)
            s = _math(nt, 'SINE', _math(nt, 'MULTIPLY', _math(nt, 'ADD', r, wob), rings))
            f2 = _math(nt, 'MAXIMUM', _math(nt, 'MULTIPLY', f2, 0.75), _math(nt, 'MULTIPLY', _ramp(nt, s, -0.2, 1.0), 0.55))
        c = _mix(nt, c, col2, f2)
    if col3 is not None:
        f3 = _ramp(nt, _noise(nt, oc, s3, detail), lo3, hi3)
        c = _mix(nt, c, col3, f3)
    if isinstance(c, (tuple, list)):
        b.inputs['Base Color'].default_value = (*c[:3], 1)
    else:
        nt.links.new(c, b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['IOR'].default_value = ior
    r_out = rough
    if rough2 is not None:
        rn = _ramp(nt, _noise(nt, oc, s2 * 1.7, 3), 0.3, 0.7)
        r_out = _math(nt, 'ADD', rough, _math(nt, 'MULTIPLY', rn, rough2 - rough))
    if rough3 is not None and f3 is not None:
        r_out = _math(nt, 'ADD', _math(nt, 'MULTIPLY', r_out if not isinstance(r_out, (int, float)) else r_out, _math(nt, 'SUBTRACT', 1.0, f3)), _math(nt, 'MULTIPLY', f3, rough3))
    if isinstance(r_out, (int, float)):
        b.inputs['Roughness'].default_value = r_out
    else:
        nt.links.new(r_out, b.inputs['Roughness'])
    normal = None
    if bump:
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        bp.inputs['Distance'].default_value = 0.002
        nt.links.new(_noise(nt, oc, bump_scale, 5), bp.inputs['Height'])
        normal = bp.outputs['Normal']
    if vor:
        v = nt.nodes.new('ShaderNodeTexVoronoi')
        v.inputs['Scale'].default_value = vor_scale
        nt.links.new(oc, v.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = vor
        bp.inputs['Distance'].default_value = 0.002
        nt.links.new(_ramp(nt, v.outputs[0], 0.0, 0.55), bp.inputs['Height'])
        if normal is not None:
            nt.links.new(normal, bp.inputs['Normal'])
        normal = bp.outputs['Normal']
    if grooves:
        sx = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(oc, sx.inputs[0])
        r = _math(nt, 'SQRT', _math(nt, 'ADD', _math(nt, 'MULTIPLY', sx.outputs[0], sx.outputs[0]), _math(nt, 'MULTIPLY', sx.outputs[1], sx.outputs[1])))
        s = _math(nt, 'SINE', _math(nt, 'MULTIPLY', r, 2600))
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = grooves
        bp.inputs['Distance'].default_value = 0.0004
        nt.links.new(s, bp.inputs['Height'])
        if normal is not None:
            nt.links.new(normal, bp.inputs['Normal'])
        normal = bp.outputs['Normal']
    if normal is not None:
        nt.links.new(normal, b.inputs['Normal'])
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = sss_col or (1.0, 0.4, 0.2)
        b.inputs['Subsurface Scale'].default_value = 0.006
    if coat:
        b.inputs['Coat Weight'].default_value = coat
        b.inputs['Coat Roughness'].default_value = coat_rough
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
        b.inputs['Sheen Roughness'].default_value = 0.5
    if aniso:
        b.inputs['Anisotropic'].default_value = aniso
        tg = nt.nodes.new('ShaderNodeTangent')
        tg.direction_type = 'RADIAL'
        tg.axis = 'Z'
        nt.links.new(tg.outputs[0], b.inputs['Tangent'])
    if transmission:
        b.inputs['Transmission Weight'].default_value = transmission
    if emit is not None:
        if isinstance(emit, (tuple, list)):
            b.inputs['Emission Color'].default_value = (*emit[:3], 1)
        b.inputs['Emission Strength'].default_value = emit_strength
    MATS[name] = m
    return m


def cloth_material():
    m = bpy.data.materials.new('cloth')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    oc = tc.outputs['Object']
    warp = _noise(nt, oc, 1.0, 2, 0.6, stretch=(1500, 26, 1))
    weft = _noise(nt, oc, 1.0, 2, 0.6, stretch=(26, 1500, 1))
    weave = _math(nt, 'ADD', _math(nt, 'MULTIPLY', warp, 0.5), _math(nt, 'MULTIPLY', weft, 0.5))
    big = _noise(nt, oc, 3.0, 3)
    cA = (0.0052, 0.091, 0.094)
    cB = (0.0068, 0.119, 0.122)
    col = _mix(nt, cA, cB, _ramp(nt, weave, 0.36, 0.64))
    col = _mix(nt, col, (0.0046, 0.080, 0.083), _math(nt, 'MULTIPLY', _ramp(nt, big, 0.35, 0.75), 0.35))
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.92
    b.inputs['Sheen Weight'].default_value = 0.35
    b.inputs['Sheen Roughness'].default_value = 0.45
    b.inputs['Specular IOR Level'].default_value = 0.25
    # pressed creases: one across, one down
    sx = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(oc, sx.inputs[0])

    def crease(axis_out, at, width=0.0035):
        d = _math(nt, 'DIVIDE', _math(nt, 'SUBTRACT', axis_out, at), width)
        return _math(nt, 'EXPONENT', _math(nt, 'MULTIPLY', _math(nt, 'MULTIPLY', d, d), -1.0))

    cr = _math(nt, 'ADD', crease(sx.outputs[0], -0.168), crease(sx.outputs[1], 0.128))
    h = _math(nt, 'ADD', _math(nt, 'MULTIPLY', weave, 0.22), _math(nt, 'MULTIPLY', cr, 1.0))
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.5
    bp.inputs['Distance'].default_value = 0.0006
    nt.links.new(h, bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def M(key):
    """Named materials used all over."""
    if key == 'brass':  # lathe-turned
        return pbr('brass', (0.86, 0.60, 0.25), 0.2, 1.0, col2=(0.70, 0.46, 0.17), s2=9, rough2=0.36, aniso=0.75, grooves=0.25)
    if key == 'brass_p':  # plain polished (cutlery)
        return pbr('brass_p', (0.86, 0.62, 0.28), 0.24, 1.0, col2=(0.72, 0.48, 0.19), s2=40, rough2=0.34)
    if key == 'brass_h':  # hand-hammered
        return pbr('brass_h', (0.88, 0.62, 0.26), 0.17, 1.0, col2=(0.68, 0.44, 0.16), s2=14, rough2=0.3, vor=0.55, vor_scale=95)
    if key == 'kansa':
        return pbr('kansa', (0.80, 0.66, 0.42), 0.24, 1.0, col2=(0.62, 0.50, 0.30), s2=8, rough2=0.38, aniso=0.6, grooves=0.2)
    if key == 'copper':
        return pbr('copper', (0.80, 0.36, 0.22), 0.26, 1.0, col2=(0.52, 0.21, 0.13), s2=12, rough2=0.42, vor=0.5, vor_scale=80)
    if key == 'tin':
        return pbr('tin', (0.50, 0.50, 0.48), 0.36, 1.0, col2=(0.33, 0.33, 0.32), s2=18, rough2=0.5, bump=0.08, bump_scale=30)
    if key == 'steel':
        return pbr('steel', (0.62, 0.62, 0.62), 0.28, 1.0)
    if key == 'iron':
        return pbr('iron', (0.035, 0.032, 0.03), 0.55, 1.0, col2=(0.10, 0.05, 0.03), s2=30, bump=0.3, bump_scale=120)
    if key == 'terracotta':
        return pbr('terracotta', (0.42, 0.17, 0.085), 0.85, 0, col2=(0.30, 0.11, 0.05), s2=25, bump=0.35, bump_scale=160)
    if key == 'linen':
        return pbr('linen', (0.54, 0.48, 0.37), 0.9, 0, col2=(0.44, 0.39, 0.29), s2=420, lo2=0.35, hi2=0.65, bump=0.5, bump_scale=900, sheen=0.4)
    if key == 'water':
        return pbr('water', (0.01, 0.014, 0.014), 0.02, 0, spec=1.0, ior=1.33)
    if key == 'oil':
        return pbr('lampoil', (0.05, 0.02, 0.004), 0.12, 0, spec=0.5)
    if key == 'flame':
        return pbr('flame', (1, 0.6, 0.2), 0.5, 0, emit=(1.0, 0.52, 0.14), emit_strength=30)
    if key == 'wick':
        return pbr('wick', (0.02, 0.015, 0.01), 0.9)
    if key == 'coriander':
        return pbr('coriander', (0.05, 0.22, 0.02), 0.5, 0, col2=(0.03, 0.13, 0.015), s2=300, sss=0.2, sss_col=(0.3, 0.8, 0.1))
    if key == 'mint':
        return pbr('mintleaf', (0.045, 0.2, 0.03), 0.42, 0, col2=(0.02, 0.11, 0.02), s2=160, bump=0.4, bump_scale=300, sss=0.15, sss_col=(0.3, 0.8, 0.1))
    if key == 'cream':
        return pbr('cream', (0.90, 0.84, 0.70), 0.22, 0, sss=0.3, sss_col=(1, 0.8, 0.6))
    if key == 'butter':
        return pbr('butter', (0.92, 0.86, 0.66), 0.25, 0, sss=0.5, sss_col=(1, 0.8, 0.5), coat=0.4)
    if key == 'ginger':
        return pbr('ginger', (0.80, 0.66, 0.34), 0.45, 0, sss=0.3)
    if key == 'chilli_g':
        return pbr('chilli_g', (0.07, 0.25, 0.02), 0.25, 0, coat=0.5)
    if key == 'chilli_r':
        return pbr('chilli_r', (0.33, 0.02, 0.012), 0.3, 0, col2=(0.16, 0.01, 0.008), s2=90, coat=0.4, bump=0.3, bump_scale=200)
    if key == 'onion':
        return pbr('onion', (0.78, 0.62, 0.68), 0.3, 0, col2=(0.45, 0.12, 0.30), s2=260, lo2=0.5, hi2=0.75, sss=0.5, sss_col=(1, 0.7, 0.8), coat=0.2)
    if key == 'lemon':
        return pbr('lemon', (0.80, 0.62, 0.06), 0.35, 0, bump=0.5, bump_scale=500, sss=0.3, sss_col=(1, 0.9, 0.3), coat=0.2)
    if key == 'chutney':
        return pbr('chutney', (0.06, 0.20, 0.02), 0.3, 0, col2=(0.03, 0.11, 0.012), s2=260, bump=0.6, bump_scale=420, coat=0.3)
    if key == 'raita':
        return pbr('raita', (0.86, 0.84, 0.78), 0.3, 0, col2=(0.80, 0.74, 0.62), s2=60, sss=0.4, sss_col=(1, 0.9, 0.8), bump=0.2, bump_scale=120)
    if key == 'achar':
        return pbr('achar', (0.30, 0.07, 0.02), 0.25, 0, col2=(0.42, 0.20, 0.02), s2=120, col3=(0.12, 0.02, 0.01), s3=220, bump=0.9, bump_scale=160, coat=0.6)
    if key == 'pistachio':
        return pbr('pistachio', (0.28, 0.42, 0.08), 0.5, 0, col2=(0.45, 0.42, 0.14), s2=400)
    if key == 'saffron':
        return pbr('saffron', (0.55, 0.06, 0.01), 0.4, 0)
    if key == 'varq':
        return pbr('varq', (0.93, 0.93, 0.92), 0.22, 1.0, bump=0.9, bump_scale=420)
    if key == 'petal':
        return pbr('petal', (0.36, 0.012, 0.05), 0.55, 0, col2=(0.20, 0.006, 0.03), s2=110, sss=0.3, sss_col=(1, 0.2, 0.3), sheen=0.6, bump=0.3, bump_scale=200)
    if key == 'bone':
        return pbr('bone', (0.74, 0.64, 0.48), 0.4, 0, col2=(0.50, 0.33, 0.18), s2=120, sss=0.3, coat=0.3)
    if key == 'dough':
        return pbr('dough', (0.72, 0.56, 0.34), 0.75, 0, col2=(0.45, 0.27, 0.11), s2=45, lo2=0.45, hi2=0.7, col3=(0.16, 0.08, 0.03), s3=120, lo3=0.62, hi3=0.75, bump=0.7, bump_scale=140)
    if key == 'coal':
        return None
    raise KeyError(key)


def sauce(name, col, col2, oil, rough=0.22, oil_lo=0.5, oil_hi=0.62, bump=0.5, bump_scale=140, s2=40, s3=28, sss=0.15):
    return pbr('sauce_' + name, col, rough, 0, col2=col2, s2=s2, col3=oil, s3=s3, lo3=oil_lo, hi3=oil_hi, rough3=0.05,
               bump=bump, bump_scale=bump_scale, sss=sss, sss_col=(1, 0.45, 0.2), coat=0.35, coat_rough=0.08)


def coal_material():
    if 'coal' in MATS:
        return MATS['coal']
    m = bpy.data.materials.new('coal')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    oc = tc.outputs['Object']
    n1 = _noise(nt, oc, 55, 5, 0.7)
    glow = _ramp(nt, n1, 0.5, 0.68)
    ash = _ramp(nt, _noise(nt, oc, 130, 4), 0.55, 0.75)
    col = _mix(nt, (0.012, 0.011, 0.01), (0.33, 0.31, 0.29), _math(nt, 'MULTIPLY', ash, 0.7))
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    ecol = _mix(nt, (1.0, 0.07, 0.005), (1.0, 0.30, 0.03), _ramp(nt, n1, 0.62, 0.82))
    nt.links.new(ecol, b.inputs['Emission Color'])
    nt.links.new(_math(nt, 'MULTIPLY', glow, 5.0), b.inputs['Emission Strength'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.8
    bp.inputs['Distance'].default_value = 0.003
    nt.links.new(n1, bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    MATS['coal'] = m
    return m


def stripe_linen():
    if 'stripe_linen' in MATS:
        return MATS['stripe_linen']
    m = bpy.data.materials.new('stripe_linen')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    oc = tc.outputs['Object']
    sx = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['UV'], sx.inputs[0])

    def band(at, w):
        return _math(nt, 'LESS_THAN', _math(nt, 'ABSOLUTE', _math(nt, 'SUBTRACT', sx.outputs[0], at)), w)

    st = _math(nt, 'MAXIMUM', _math(nt, 'MAXIMUM', band(0.075, 0.016), band(0.118, 0.005)), _math(nt, 'MAXIMUM', band(0.925, 0.016), band(0.882, 0.005)))
    weave = _noise(nt, oc, 420, 3)
    base = _mix(nt, (0.50, 0.44, 0.33), (0.40, 0.35, 0.25), _ramp(nt, weave, 0.35, 0.65))
    col = _mix(nt, base, (0.012, 0.075, 0.066), st)
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    b.inputs['Sheen Weight'].default_value = 0.4
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.5
    bp.inputs['Distance'].default_value = 0.0008
    nt.links.new(_noise(nt, oc, 900, 3), bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    MATS['stripe_linen'] = m
    return m


# ───────────────────────── geometry helpers ─────────────────────────
def mesh_obj(name, verts, faces, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        me.shade_smooth()
    if mat:
        me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def lathe(name, prof, mat, mat2=None, split=None, seg=96, sub=1, sxy=(1.0, 1.0), wobble=0.0, wob_scale=18.0, seed=0.0, shape=None):
    verts, faces, rings, fmat = [], [], [], []
    for (r, z) in prof:
        if r < 1e-5:
            rings.append([len(verts)])
            verts.append((0.0, 0.0, z * CM))
        else:
            start = len(verts)
            for i in range(seg):
                a = 2 * math.pi * i / seg
                verts.append((r * CM * math.cos(a) * sxy[0], r * CM * math.sin(a) * sxy[1], z * CM))
            rings.append(list(range(start, start + seg)))
    for k in range(len(rings) - 1):
        A, B = rings[k], rings[k + 1]
        mi = 1 if (split is not None and k >= split) else 0
        if len(A) == 1 and len(B) == 1:
            continue
        for i in range(seg):
            j = (i + 1) % seg
            if len(A) == 1:
                faces.append((A[0], B[i], B[j]))
            elif len(B) == 1:
                faces.append((A[i], B[0], A[j]))
            else:
                faces.append((A[i], B[i], B[j], A[j]))
            fmat.append(mi)
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    if mat2:
        me.materials.append(mat2)
        me.polygons.foreach_set('material_index', fmat)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    if wobble or shape:
        for v in bm.verts:
            if shape:
                v.co = Vector(shape(v.co.x / CM, v.co.y / CM, v.co.z / CM)) * CM
            if wobble:
                n = mnoise.noise(Vector((v.co.x * wob_scale + seed, v.co.y * wob_scale - seed, v.co.z * wob_scale + seed * 0.37)))
                v.co += v.normal * n * wobble * CM
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    ob = link(bpy.data.objects.new(name, me))
    if sub:
        md = ob.modifiers.new('s', 'SUBSURF')
        md.levels = sub
        md.render_levels = sub
    return ob


def disc(name, radius, z, mat, x=0, y=0, seg=72, rings=14, amp=0.0, nscale=30.0, seed=0.0, sxy=(1.0, 1.0)):
    """A liquid / filled surface with the normal up."""
    verts = [(0.0, 0.0, 0.0)]
    faces = []
    for k in range(1, rings + 1):
        r = radius * k / rings
        for i in range(seg):
            a = 2 * math.pi * i / seg
            px, py = r * math.cos(a) * sxy[0], r * math.sin(a) * sxy[1]
            dz = amp * mnoise.noise(Vector((px * nscale * CM + seed, py * nscale * CM, seed))) * (1 - (k / rings) ** 3) if amp else 0.0
            verts.append((px * CM, py * CM, dz * CM))
    for i in range(seg):
        faces.append((0, 1 + i, 1 + (i + 1) % seg))
    for k in range(1, rings):
        a0 = 1 + (k - 1) * seg
        b0 = 1 + k * seg
        for i in range(seg):
            j = (i + 1) % seg
            faces.append((a0 + i, b0 + i, b0 + j, a0 + j))
    ob = mesh_obj(name, verts, faces, mat)
    return put(ob, x, y, z)


def tube(name, pts, radius, mat, closed=False, res=3, radii=None, flat=1.0):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    z0 = min(p[2] for p in pts) if flat != 1.0 else 0.0
    for i, p in enumerate(pts):
        sp.points[i].co = (p[0] * CM, p[1] * CM, (p[2] - z0) * CM, 1.0)
        sp.points[i].radius = radii[i] if radii else 1.0
    sp.use_cyclic_u = closed
    cu.bevel_depth = radius * CM
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    cu.materials.append(mat)
    ob = link(bpy.data.objects.new(name, cu))
    if flat != 1.0:
        ob.scale = (1, 1, flat)
        ob.location.z = z0 * CM
    return ob


def rock(name, size, mat, seed=0.0, squash=(1.0, 1.0, 1.0), detail=3, rough=0.22, nscale=1.6, cube=0.0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=1.0)
    for v in bm.verts:
        p = v.co.copy()
        if cube:
            q = Vector([math.copysign(abs(c) ** (1.0 - cube * 0.72), c) for c in p])
            q = q / max(abs(q.x), abs(q.y), abs(q.z))
            p = p.lerp(q, cube)
        n = mnoise.noise(Vector((p.x * nscale + seed, p.y * nscale + seed * 1.3, p.z * nscale - seed)))
        n2 = mnoise.noise(Vector((p.x * nscale * 3.1 - seed, p.y * nscale * 3.1, p.z * nscale * 3.1 + seed)))
        p = p * (1.0 + rough * n + rough * 0.35 * n2)
        v.co = Vector((p.x * squash[0], p.y * squash[1], p.z * squash[2])) * size * CM
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def grains(name, P, D, L, Wd, C, mat, K=5):
    """Many small spindles (rice, cumin, grated carrot, slivers) in one mesh. P centres (cm), D unit axes."""
    P = np.asarray(P, dtype=np.float64) * CM
    D = np.asarray(D, dtype=np.float64)
    N = len(P)
    L = np.broadcast_to(np.asarray(L, dtype=np.float64), (N,)) * CM
    Wd = np.broadcast_to(np.asarray(Wd, dtype=np.float64), (N,)) * CM
    up = np.array([0.0, 0.0, 1.0])
    U = np.cross(D, up)
    nrm = np.linalg.norm(U, axis=1, keepdims=True)
    U = np.where(nrm < 1e-6, np.array([1.0, 0.0, 0.0]), U / np.maximum(nrm, 1e-9))
    V = np.cross(D, U)
    ang = np.linspace(0, 2 * np.pi, K, endpoint=False)
    ring = np.cos(ang)[None, :, None] * U[:, None, :] + np.sin(ang)[None, :, None] * V[:, None, :]
    tipA = (P - D * L[:, None] * 0.5)[:, None, :]
    tipB = (P + D * L[:, None] * 0.5)[:, None, :]
    r1 = P[:, None, :] - D[:, None, :] * (L * 0.27)[:, None, None] + ring * (Wd * 0.5)[:, None, None]
    r2 = P[:, None, :] + D[:, None, :] * (L * 0.27)[:, None, None] + ring * (Wd * 0.5)[:, None, None]
    verts = np.concatenate([tipA, r1, r2, tipB], axis=1)  # N, 2K+2, 3
    nv = 2 * K + 2
    tri = []
    for i in range(K):
        j = (i + 1) % K
        tri.append((0, 1 + j, 1 + i))
        tri.append((1 + i, 1 + j, 1 + K + j))
        tri.append((1 + i, 1 + K + j, 1 + K + i))
        tri.append((nv - 1, 1 + K + i, 1 + K + j))
    tri = np.array(tri, dtype=np.int64)
    faces = (tri[None, :, :] + (np.arange(N) * nv)[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts.reshape(-1, 3).tolist(), [], faces.tolist())
    me.update()
    me.shade_smooth()
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    C = np.asarray(C, dtype=np.float64)
    cols = np.concatenate([np.repeat(C[:, None, :], nv, axis=1), np.ones((N, nv, 1))], axis=2).reshape(-1)
    ca.data.foreach_set('color', cols)
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def leaves(name, P, size, mat, seed=0, aspect=1.0, K=7, tilt=0.35, jag=0.35):
    """Chopped herbs / leaves: small irregular flat fans. P centres in cm."""
    rnd = random.Random(seed)
    verts, faces = [], []
    for (px, py, pz) in P:
        s = size * rnd.uniform(0.6, 1.3)
        rot = rnd.uniform(0, 2 * math.pi)
        tx, ty = rnd.uniform(-tilt, tilt), rnd.uniform(-tilt, tilt)
        c = len(verts)
        verts.append((px * CM, py * CM, (pz + 0.03 * s) * CM))
        for i in range(K):
            a = 2 * math.pi * i / K
            rr = s * rnd.uniform(1 - jag, 1.0)
            lx, ly = rr * math.cos(a) * aspect, rr * math.sin(a)
            x = lx * math.cos(rot) - ly * math.sin(rot)
            y = lx * math.sin(rot) + ly * math.cos(rot)
            verts.append(((px + x) * CM, (py + y) * CM, (pz + x * tx + y * ty) * CM))
        for i in range(K):
            faces.append((c, c + 1 + i, c + 1 + (i + 1) % K))
    return mesh_obj(name, verts, faces, mat, smooth=False)


def rand_disc(rnd, R, n, x0=0.0, y0=0.0, power=0.5):
    out = []
    for _ in range(n):
        r = R * rnd.random() ** power
        a = rnd.uniform(0, 2 * math.pi)
        out.append((x0 + r * math.cos(a), y0 + r * math.sin(a)))
    return out


def scatter_grains(name, cx, cy, z0, R, n, L, Wd, palette, mat, seed=1, mound=0.0, flat=0.35, layer=0.3, sxy=(1.0, 1.0), power=0.5):
    """Grains lying on a mound of height `mound` over a disc of radius R (cm)."""
    rs = np.random.RandomState(seed)
    r = R * rs.random_sample(n) ** power
    a = rs.uniform(0, 2 * np.pi, n)
    x, y = r * np.cos(a) * sxy[0], r * np.sin(a) * sxy[1]
    z = z0 + mound * (1 - (r / R) ** 2) + rs.uniform(0, layer, n)
    th = rs.uniform(0, 2 * np.pi, n)
    ph = rs.normal(0, flat, n)
    D = np.stack([np.cos(th) * np.cos(ph), np.sin(th) * np.cos(ph), np.sin(ph)], axis=1)
    cols = np.array([p[0] for p in palette], dtype=np.float64)
    wts = np.array([p[1] for p in palette], dtype=np.float64)
    idx = rs.choice(len(palette), size=n, p=wts / wts.sum())
    C = cols[idx] * rs.uniform(0.86, 1.1, (n, 1))
    Lv = L * rs.uniform(0.8, 1.15, n)
    return grains(name, np.stack([x + cx, y + cy, z], axis=1), D, Lv, Wd * rs.uniform(0.85, 1.15, n), C, mat)


GRAIN = None


def grain_mat(rough=0.45, sss=0.25, coat=0.0, name='grain'):
    return pbr(name, (1, 1, 1), rough, 0, vcol=True, sss=sss, sss_col=(1, 0.8, 0.6), coat=coat)


# ───────────────────────── vessels ─────────────────────────
def thali(x, y, mat='brass'):
    p = [(0, 0.3), (12.8, 0.3), (13.5, 0.45), (14.4, 1.6), (14.9, 1.85), (15.2, 1.75), (15.25, 1.5), (14.9, 1.3), (14.0, 0.2), (13.2, 0.0), (0, 0)]
    return put(lathe('thali', p, M(mat), seg=128), x, y)


def cover(x, y, z=0.3):
    p = [(0, 12.9), (0.75, 12.75), (1.15, 12.2), (1.2, 11.6), (0.8, 11.1), (0.55, 10.7), (0.65, 10.3), (1.7, 10.0), (2.4, 9.85),
         (4.6, 9.35), (7.0, 8.45), (9.0, 7.1), (9.25, 7.12), (9.4, 6.85), (10.8, 5.0), (11.7, 3.0), (11.95, 3.02), (12.05, 2.75), (12.25, 1.2),
         (12.7, 0.95), (12.85, 0.5), (12.85, 0.0), (12.4, 0.0), (12.0, 1.0), (0, 9.0)]
    return put(lathe('cover', p, M('brass_h'), seg=128, sub=2), x, y, z)


def handi(x, y, content_mat=None, rot=0):
    p = [(0, 0.6), (7, 0.6), (9.6, 1.6), (10.6, 4.0), (10.2, 6.4), (9.0, 7.8), (8.6, 8.4), (8.9, 8.9), (9.6, 9.2), (10.1, 9.0), (10.0, 8.7),
         (9.4, 8.3), (10.7, 6.6), (11.2, 4.0), (10.2, 1.3), (7.5, 0.0), (0, 0)]
    ob = put(lathe('handi', p, M('tin'), M('copper'), split=8, seg=112), x, y, 0, rot)
    for s in (-1, 1):  # ring handles
        pts = [(x + s * (10.9 + 1.5 * math.cos(a)), y + 1.9 * math.sin(a), 7.2 + 0.0 * a) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)]
        tube('handle', pts, 0.33, M('brass'), closed=True)
    return ob


def lagan(x, y):
    p = [(0, 0.5), (9.5, 0.5), (11.0, 1.6), (11.4, 5.2), (11.6, 5.6), (12.4, 5.8), (12.6, 5.5), (12.0, 5.0), (11.8, 1.2), (10, 0), (0, 0)]
    return put(lathe('lagan', p, M('tin'), M('copper'), split=5, seg=112), x, y)


def platter(x, y, rot=0):
    p = [(0, 0.35), (11.5, 0.35), (13, 0.7), (14.3, 1.5), (14.9, 1.7), (15.1, 1.5), (14.6, 1.1), (13, 0.15), (11, 0), (0, 0)]
    return put(lathe('platter', p, pbr('tin_h', (0.36, 0.355, 0.34), 0.3, 1.0, col2=(0.22, 0.215, 0.205), s2=7, rough2=0.5, bump=0.05, bump_scale=14, aniso=0.4), M('copper'), split=4, seg=128, sxy=(1.0, 0.68)), x, y, 0, rot)


def katori(x, y, mat='brass', content=None, cz=3.2):
    p = [(0, 0.4), (2.6, 0.4), (3.6, 1.2), (4.05, 2.8), (4.1, 4.0), (4.3, 4.2), (4.45, 4.05), (4.35, 2.6), (3.8, 0.9), (2.7, 0.0), (0, 0)]
    ob = put(lathe('katori', p, M(mat), seg=72), x, y)
    if content is not None:
        disc('katori_fill', 4.02, cz, content, x, y, seg=48, rings=8, amp=0.06, nscale=60, seed=x)
    return ob


def tumbler(x, y):
    p = [(0, 0.5), (2.6, 0.5), (2.9, 0.8), (3.5, 9.2), (3.7, 9.5), (3.85, 9.3), (3.2, 0.6), (2.8, 0), (0, 0)]
    put(lathe('tumbler', p, M('brass_h'), seg=72), x, y)
    disc('water', 3.42, 7.6, M('water'), x, y, seg=48, rings=4)


def diya(x, y):
    saucer = [(0, 0.2), (4, 0.2), (4.8, 0.6), (5.0, 0.7), (5.05, 0.55), (4.2, 0), (0, 0)]
    put(lathe('saucer', saucer, M('brass'), seg=72), x, y)
    bowl = [(0, 0.9), (2.2, 0.9), (3.0, 1.6), (3.3, 2.3), (3.55, 2.4), (3.6, 2.2), (3.2, 1.2), (2.2, 0.3), (1.6, 0.0), (0, 0)]
    put(lathe('diya', bowl, M('brass_h'), seg=72), x, y, 0.2)
    disc('lampoil', 3.05, 2.05, M('oil'), x, y, seg=48, rings=4)
    fx, fy = x + 1.9, y - 1.6
    tube('wick', [(fx - 1.2, fy + 1.0, 2.0), (fx - 0.4, fy + 0.35, 2.35), (fx, fy, 2.7)], 0.16, M('wick'))
    fl = [(0, 0), (0.42, 0.3), (0.6, 0.9), (0.42, 1.7), (0.15, 2.4), (0, 2.8)]
    put(lathe('flame', fl, M('flame'), seg=24, sub=1), fx, fy, 2.7)
    return fx, fy


def kansa_plate(x, y):
    p = [(0, 0.3), (8.5, 0.3), (9.6, 0.6), (10.6, 1.3), (10.9, 1.45), (11.05, 1.3), (10.6, 0.9), (9.4, 0.1), (8.4, 0), (0, 0)]
    return put(lathe('kplate', p, M('kansa'), seg=112), x, y)


def kansa_bowl(x, y, mat='kansa'):
    p = [(0, 0.5), (4.2, 0.5), (6, 1.6), (6.7, 3.6), (6.8, 4.4), (7.0, 4.6), (7.15, 4.4), (7.0, 3.2), (6.2, 1.1), (4.4, 0), (0, 0)]
    return put(lathe('kbowl', p, M(mat), seg=96), x, y)


def shikora(x, y):
    p = [(0, 0.6), (2.2, 0.6), (4.2, 2.2), (4.9, 3.7), (5.15, 3.9), (5.3, 3.7), (4.4, 1.7), (2.4, 0), (0, 0)]
    return put(lathe('shikora', p, M('terracotta'), seg=72, wobble=0.05, wob_scale=40), x, y)


def dal_pot(x, y):
    p = [(0, 0.6), (5, 0.6), (7.2, 2), (7.6, 4.5), (6.8, 7), (6.2, 8.2), (6.4, 8.8), (7.1, 9.0), (7.4, 8.8), (6.8, 8.1), (7.4, 7), (8.2, 4.4), (7.6, 1.5), (5.5, 0), (0, 0)]
    return put(lathe('dalpot', p, M('brass_h'), seg=96), x, y)


def bread_bowl(x, y):
    p = [(0, 0.4), (8, 0.4), (10.5, 1.5), (11.6, 3.2), (11.9, 3.4), (12.1, 3.2), (11.2, 1.2), (8.5, 0), (0, 0)]
    return put(lathe('breadbowl', p, M('kansa'), seg=112), x, y)


def sigri(x, y):
    p = [(0, 2), (5, 2), (6.6, 3), (7.0, 5.5), (7.3, 5.8), (7.7, 5.7), (7.8, 5.3), (7.2, 4.8), (6.8, 1), (5.5, 0), (0, 0)]
    put(lathe('sigri', p, M('iron'), seg=72), x, y)
    rnd = random.Random(5)
    for i, (px, py) in enumerate(rand_disc(rnd, 5.6, 26, x, y, 0.6)):
        r = rock('coal', rnd.uniform(1.0, 1.7), coal_material(), seed=i * 3.1, squash=(1, rnd.uniform(0.7, 1), 0.75), detail=3, rough=0.4, cube=0.35)
        put(r, px, py, rnd.uniform(3.0, 4.3), rnd.uniform(0, 360))
    for k in range(-2, 3):
        off = k * 2.5
        half = math.sqrt(max(0.1, 7.4 ** 2 - off ** 2))
        tube('grill', [(x - half, y + off, 6.0), (x + half, y + off, 6.0)], 0.17, M('iron'))
    li = bpy.data.lights.new('ember', 'POINT')
    li.color = (1.0, 0.30, 0.07)
    li.energy = 0.55
    li.shadow_soft_size = 0.05
    ob = link(bpy.data.objects.new('ember', li))
    ob.visible_camera = False
    put(ob, x, y, 9.5)


def napkin(x, y, rot=0, w=8.6, h=21.0, stripe=True):
    nx, ny = 22, 54
    verts, faces = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            px, py = (u - 0.5) * w, (v - 0.5) * h
            edge = min(u, 1 - u) * w
            edge2 = min(v, 1 - v) * h
            round_ = min(1.0, edge / 0.8) ** 0.5 * min(1.0, edge2 / 0.5) ** 0.5
            z = 0.95 * round_ + 0.07 * mnoise.noise(Vector((px * 0.35 + x, py * 0.35 + y, 0.0))) + 0.03 * mnoise.noise(Vector((px * 1.3, py * 1.3, 4.0)))
            verts.append((px * CM, py * CM, z * CM))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    ob = mesh_obj('napkin', verts, faces, M('linen'))
    put(ob, x, y, 0, rot)
    top = mesh_obj('napkin2', [(vx * 0.58 - 0.018, vy * 0.985, vz * 0.55) for (vx, vy, vz) in verts], faces, M('linen'))
    put(top, x, y, 0.72, rot)
    # brass band
    band = [(-w / 2 - 0.25, 0, 0.3), (-w / 2 - 0.1, 0, 1.05), (0, 0, 1.2), (w / 2 + 0.1, 0, 1.05), (w / 2 + 0.25, 0, 0.3)]
    bt = tube('band', band, 0.55, M('brass_p'), flat=0.3)
    bt.scale = (1, 1.7, 0.32)
    put(bt, x, y - 1.0, 0.95, rot)
    return ob


def spoon(x, y, rot=0, mat='brass_p', length=19.0, serve=False):
    k = 1.25 if serve else 1.0
    bowl = [(0, 0.12), (1.3 * k, 0.2), (2.0 * k, 0.5), (2.25 * k, 0.9), (2.35 * k, 0.95), (2.4 * k, 0.85), (2.1 * k, 0.35), (1.3 * k, 0.05), (0, 0.0)]
    hl = length - 6.0 * k
    b = lathe('spoonbowl', bowl, M(mat), seg=48, sxy=(1.0, 1.42))
    put(b, x + math.sin(math.radians(-rot)) * (hl / 2 + 3.0 * k) * 0 , y, 0, rot)
    b.location = ((x - math.sin(math.radians(rot)) * (hl / 2 + 2.0 * k)) * CM, (y + math.cos(math.radians(rot)) * (hl / 2 + 2.0 * k)) * CM, 0)
    # handle: a flat tapered blade, like the fork's
    y0 = hl / 2 - 0.4 * k
    y1 = -hl / 2 - 0.6 * k
    o = [(-0.24, y0), (-0.3, y0 - hl * 0.45), (-0.5, y1 + 1.4), (-0.42, y1 + 0.3), (0.0, y1), (0.42, y1 + 0.3), (0.5, y1 + 1.4), (0.3, y0 - hl * 0.45), (0.24, y0)]
    me = bpy.data.meshes.new('spoonhandle')
    me.from_pydata([(px * CM, py * CM, 0.0) for (px, py) in o], [], [tuple(range(len(o)))])
    me.materials.append(M(mat))
    h = link(bpy.data.objects.new('spoonhandle', me))
    sol = h.modifiers.new('sol', 'SOLIDIFY')
    sol.thickness = 0.24 * CM
    bev = h.modifiers.new('bev', 'BEVEL')
    bev.width = 0.07 * CM
    bev.segments = 2
    put(h, x, y, 0.42, rot)
    return b


def fork(x, y, rot=0, mat='brass_p', length=19.0):
    # outline (cm), head up (+y)
    o = []
    hw, tine_l, head_l = 1.15, 4.6, 6.6
    top = length / 2
    xs = [-hw, -hw + 0.42, -hw + 0.62, -hw + 1.04, -hw + 1.25, -hw + 1.67, -hw + 1.87, hw]
    o.append((xs[0], top))
    o.append((xs[1], top))
    o.append((xs[1], top - tine_l))
    o.append((xs[2], top - tine_l))
    o.append((xs[2], top))
    o.append((xs[3], top))
    o.append((xs[3], top - tine_l))
    o.append((xs[4], top - tine_l))
    o.append((xs[4], top))
    o.append((xs[5], top))
    o.append((xs[5], top - tine_l))
    o.append((xs[6], top - tine_l))
    o.append((xs[6], top))
    o.append((xs[7], top))
    o.append((hw, top - head_l + 0.9))
    o.append((0.42, top - head_l - 0.6))
    o.append((0.62, -top + 1.0))
    o.append((0.5, -top + 0.2))
    o.append((0.0, -top))
    o.append((-0.5, -top + 0.2))
    o.append((-0.62, -top + 1.0))
    o.append((-0.42, top - head_l - 0.6))
    o.append((-hw, top - head_l + 0.9))
    verts = [(px * CM, py * CM, 0.0) for (px, py) in o]
    me = bpy.data.meshes.new('fork')
    me.from_pydata(verts, [], [tuple(range(len(verts)))])
    me.materials.append(M(mat))
    ob = link(bpy.data.objects.new('fork', me))
    sol = ob.modifiers.new('sol', 'SOLIDIFY')
    sol.thickness = 0.22 * CM
    bev = ob.modifiers.new('bev', 'BEVEL')
    bev.width = 0.06 * CM
    bev.segments = 2
    put(ob, x, y, 0.35, rot)
    return ob


def ladle(x, y, rot=0):
    """Brass serving spoon resting with its bowl inside a vessel; (x, y) is the bowl."""
    return spoon(x, y, rot, 'brass', 24.0, serve=True)


# ───────────────────────── food ─────────────────────────
def herb(cx, cy, z, R, n, seed=1, size=0.38, mat='coriander', sxy=(1, 1), power=0.6):
    rnd = random.Random(seed)
    P = [(px, py, z + rnd.uniform(0.0, 0.08)) for (px, py) in rand_disc(rnd, R, n, 0, 0, power)]
    P = [(cx + px * sxy[0], cy + py * sxy[1], pz) for (px, py, pz) in P]
    return leaves('herb', P, size, M(mat), seed=seed)


def juliennes(cx, cy, z, R, n, seed=2, mat='ginger', length=1.6, w=0.13, pal=None):
    rs = np.random.RandomState(seed)
    r = R * rs.random_sample(n) ** 0.6
    a = rs.uniform(0, 2 * np.pi, n)
    th = rs.uniform(0, 2 * np.pi, n)
    D = np.stack([np.cos(th), np.sin(th), rs.normal(0, 0.08, n)], axis=1)
    col = np.array(pal or (0.80, 0.66, 0.34))
    C = np.repeat(col[None, :], n, axis=0) * rs.uniform(0.85, 1.1, (n, 1))
    return grains('jul', np.stack([cx + r * np.cos(a), cy + r * np.sin(a), np.full(n, z) + rs.uniform(0, 0.1, n)], axis=1), D, length * rs.uniform(0.7, 1.2, n), w, C, grain_mat(0.4, 0.3, name='grain_soft'), K=4)


def swirl(cx, cy, z, R, turns=2.2, mat='cream', radius=0.17, seed=1):
    rnd = random.Random(seed)
    pts, radii = [], []
    n = 90
    ph = rnd.uniform(0, 6.28)
    for i in range(n):
        t = i / (n - 1)
        a = ph + t * turns * 2 * math.pi
        r = R * (0.12 + 0.88 * t) * (1 + 0.05 * math.sin(a * 3 + ph))
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
        radii.append(0.55 + 0.6 * math.sin(t * math.pi) + 0.25 * mnoise.noise(Vector((t * 9, ph, 0))))
    return tube('swirl', pts, radius, M(mat), radii=radii, flat=0.22)


def chilli(x, y, z, rot, mat='chilli_g', length=5.5, r=0.33, bend=0.5):
    pts, radii = [], []
    n = 14
    ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for i in range(n):
        t = i / (n - 1)
        lx = (t - 0.5) * length
        ly = bend * math.sin(t * math.pi)
        pts.append((x + lx * ca - ly * sa, y + lx * sa + ly * ca, z))
        radii.append(max(0.12, 1.0 - 0.85 * t ** 1.6) if i > 0 else 0.6)
    return tube('chilli', pts, r, M(mat), radii=radii)


def onion_rings(cx, cy, z, n=4, seed=3, R=2.4):
    rnd = random.Random(seed)
    for i in range(n):
        r = R * rnd.uniform(0.65, 1.05)
        ox, oy = cx + rnd.uniform(-1.6, 1.6), cy + rnd.uniform(-1.2, 1.2)
        pts = [(ox + r * math.cos(a), oy + r * math.sin(a) * rnd.uniform(0.96, 1.0), z + 0.18 * i) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)]
        tube('onion', pts, 0.24, M('onion'), closed=True, flat=1.0)


def lemon_wedge(x, y, z, rot):
    w = rock('lemon', 1.5, M('lemon'), seed=x, squash=(1.75, 0.8, 0.7), rough=0.06, detail=3)
    return put(w, x, y, z, rot)


def mint_sprig(x, y, z, seed=1, n=5, size=1.25):
    rnd = random.Random(seed)
    P = [(x + rnd.uniform(-1.3, 1.3), y + rnd.uniform(-1.3, 1.3), z + rnd.uniform(0, 0.4)) for _ in range(n)]
    return leaves('mint', P, size, M('mint'), seed=seed, aspect=0.62, K=9, tilt=0.5, jag=0.12)


def lumps(cx, cy, z, R, n, size, mat, seed=1, squash=(1, 1, 0.6), cube=0.0, rough=0.25, sink=0.45, sxy=(1, 1), power=0.6, sizevar=0.25):
    rnd = random.Random(seed)
    out = []
    pts = []
    tries = 0
    while len(pts) < n and tries < 4000:
        tries += 1
        (px, py) = rand_disc(rnd, R, 1, 0, 0, power)[0]
        px *= sxy[0]
        py *= sxy[1]
        if all((px - q[0]) ** 2 + (py - q[1]) ** 2 > (size * 1.55) ** 2 for q in pts):
            pts.append((px, py))
    for i, (px, py) in enumerate(pts):
        s = size * rnd.uniform(1 - sizevar, 1 + sizevar)
        o = rock('lump', s, mat, seed=seed * 7.3 + i * 1.9, squash=squash, cube=cube, rough=rough)
        put(o, cx + px, cy + py, z + s * squash[2] * (1 - sink) - s * squash[2] * 0.5, rnd.uniform(0, 360), (rnd.uniform(-0.15, 0.15), rnd.uniform(-0.15, 0.15)))
        out.append(o)
    return out


def kebab_mat(name, col, sear, char, s2=55, lo2=0.42, hi2=0.6, lo3=0.6, hi3=0.72, rough=0.42, coat=0.35, bump=0.8, bump_scale=260, s3=38):
    return pbr('kebab_' + name, col, rough, 0, col2=sear, s2=s2, lo2=lo2, hi2=hi2, col3=char, s3=s3, lo3=lo3, hi3=hi3, bump=bump, bump_scale=bump_scale,
               coat=coat, coat_rough=0.15, sss=0.12, sss_col=(1, 0.4, 0.2), rough2=rough + 0.2)


def patty(x, y, z, r, h, mat, seed=0, rot=0, tilt=(0, 0), wob=0.07):
    p = [(0, h), (r * 0.6, h * 1.02), (r * 0.88, h * 0.93), (r, h * 0.55), (r * 0.96, h * 0.12), (r * 0.8, 0), (0, 0)]
    ob = lathe('patty', p, mat, seg=40, sub=1, wobble=wob * r / 2.7, wob_scale=55, seed=seed)
    return put(ob, x, y, z, rot, tilt)


def seekh(x, y, z, rot, length, r, mat, seed=0):
    pts, radii = [], []
    n = 60
    ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for i in range(n):
        t = i / (n - 1)
        lx = (t - 0.5) * length
        ly = 0.25 * math.sin(t * 2.2 + seed)
        end = min(1.0, min(t, 1 - t) * 16) ** 0.5
        rr = (0.88 + 0.09 * math.sin(t * length * 2.6 + seed) + 0.07 * mnoise.noise(Vector((t * 12, seed, 0)))) * (0.35 + 0.65 * end)
        pts.append((x + lx * ca - ly * sa, y + lx * sa + ly * ca, z + r))
        radii.append(rr)
    return tube('seekh', pts, r, mat, radii=radii, res=5)


def bread(x, y, z, R, mat, seed=0, rot=0, tear=0.0, thick=0.55, tilt=(0, 0), puff=0.16):
    p = [(0, thick), (R * 0.35, thick * 1.02), (R * 0.7, thick), (R * 0.92, thick * 0.85), (R, thick * 0.45), (R * 0.97, 0.06), (R * 0.6, 0), (0, 0)]

    def shape(px, py, pz):
        a = math.atan2(py, px)
        k = 1 + 0.05 * math.sin(a * 3 + seed) + 0.035 * math.sin(a * 7 + seed * 2.3)
        px, py = px * k, py * k
        if tear:
            py2 = py * (1.0 + 0.32 * tear)
            px2 = px * (1.0 - 0.34 * tear * (py / R))
            px, py = px2, py2
        if pz > 0.1:
            pz += puff * (0.5 + 0.5 * mnoise.noise(Vector((px * 0.45 + seed, py * 0.45, seed)))) + 0.07 * mnoise.noise(Vector((px * 1.6, py * 1.6 + seed, 1.0)))
        return (px, py, pz)

    ob = lathe('bread', p, mat, seg=72, sub=1, shape=shape)
    return put(ob, x, y, z, rot, tilt)


def draped_cloth(x, y, rot=18, side=31.0, bowl_r=12.0, rim_z=3.5):
    n = 110
    verts, faces = [], []
    cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for j in range(n + 1):
        for i in range(n + 1):
            lx, ly = (i / n - 0.5) * side, (j / n - 0.5) * side
            px, py = lx * cr - ly * sr, lx * sr + ly * cr
            r = math.hypot(px, py)
            a = math.atan2(py, px)
            if r < bowl_r - 2.0:
                z = 1.3 + 0.5 * (r / (bowl_r - 2.0)) ** 2
            elif r < bowl_r + 0.3:
                t = (r - (bowl_r - 2.0)) / 2.3
                t = t * t * (3 - 2 * t)
                z = 1.8 + (rim_z + 0.15 - 1.8) * t
            else:
                d = r - (bowl_r + 0.3)
                z = max(0.22, rim_z + 0.15 - 1.35 * d - 0.12 * d * d)
            fold = (0.5 * math.sin(a * 8 + 1.3) + 0.3 * math.sin(a * 15 + 0.4) + 0.2 * math.sin(a * 23 + 2.0)) * min(1.0, (r / bowl_r) ** 2) * (1.0 if z > 0.3 else 0.25)
            z += fold + 0.12 * mnoise.noise(Vector((px * 0.3, py * 0.3, 2.0)))
            verts.append((px * CM, py * CM, max(0.2, z) * CM))
    for j in range(n):
        for i in range(n):
            a0 = j * (n + 1) + i
            faces.append((a0, a0 + 1, a0 + n + 2, a0 + n + 1))
    ob = mesh_obj('drape', verts, faces, stripe_linen())
    uv = ob.data.uv_layers.new(name='UVMap')
    for poly in ob.data.polygons:
        for li in poly.loop_indices:
            vi = ob.data.loops[li].vertex_index
            uv.data[li].uv = ((vi % (n + 1)) / n, (vi // (n + 1)) / n)
    return put(ob, x, y, 0)


def rice_mound(cx, cy, z0, R, h, col):
    p = [(0, h), (R * 0.5, h * 0.8), (R * 0.85, h * 0.32), (R, 0.0), (0, -0.3)]
    m = pbr('ricebase_%02d%02d%02d' % tuple(int(c * 99) for c in col), col, 0.7, 0, bump=0.8, bump_scale=400)
    return put(lathe('ricebase', p, m, seg=48, sub=1, wobble=0.25, wob_scale=25), cx, cy, z0)


def jalebi(x, y, z, seed=1, R=3.3, mat=None):
    rnd = random.Random(seed)
    pts, radii = [], []
    n = 120
    ph = rnd.uniform(0, 6.28)
    turns = rnd.uniform(2.3, 2.8)
    for i in range(n):
        t = i / (n - 1)
        a = ph + t * turns * 2 * math.pi
        r = R * (0.2 + 0.8 * t) * (1 + 0.08 * math.sin(a * 2.3 + ph))
        pts.append((x + r * math.cos(a), y + r * math.sin(a), z + 0.38 + 0.1 * math.sin(t * 17 + ph)))
        radii.append(0.85 + 0.2 * mnoise.noise(Vector((t * 7, seed, 0))))
    # the last strand crosses back over the coil
    a_end = ph + turns * 2 * math.pi
    for k in range(1, 22):
        t = k / 21
        r = R * (1.0 - 1.75 * t)
        pts.append((x + r * math.cos(a_end + 0.7 * t), y + r * math.sin(a_end + 0.7 * t), z + 0.38 + 0.5 * math.sin(t * math.pi)))
        radii.append(0.9)
    return tube('jalebi', pts, 0.42, mat, radii=radii, res=4)


def petal(x, y, z, rot, size=1.7, seed=0):
    rnd = random.Random(seed)
    p = [(0, 0.0), (size * 0.5, 0.03), (size * 0.85, 0.1), (size, 0.2)]

    def shape(px, py, pz):
        a = math.atan2(py, px)
        k = 1.0 + 0.16 * math.sin(a * 2 + seed) + 0.08 * math.sin(a * 5 + seed * 2)
        return (px * 0.78 * k, py * 1.12 * k, pz + 0.1 * mnoise.noise(Vector((px * 0.8 + seed, py * 0.8, 0.0))))

    ob = lathe('petal', p, M('petal'), seg=32, sub=1, shape=shape)
    return put(ob, x, y, z, rot, (rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25)))


# ───────────────────────── the table ─────────────────────────
CX, CY = 3.0, -1.0          # centre of the main dish
DIYA = (-29.0, 20.5)
TUMBLER = (30.0, 20.5)
NAPKIN = (-28.5, -2.5)
K1 = (21.0, -21.3)          # side bowl, lower right
K2 = (-13.0, -21.3)         # side bowl, lower left


def build_static():
    me = bpy.data.meshes.new('cloth')
    n = 120
    verts, faces = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            px, py = (i / n - 0.5) * 180.0, (j / n - 0.5) * 160.0
            z = 0.09 * mnoise.noise(Vector((px * 0.06, py * 0.06, 0.0))) + 0.04 * mnoise.noise(Vector((px * 0.17, py * 0.17, 3.0)))
            verts.append((px * CM, py * CM, z * CM - 0.0012))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    me.from_pydata(verts, [], faces)
    me.shade_smooth()
    me.materials.append(cloth_material())
    link(bpy.data.objects.new('cloth', me))

    cam_d = bpy.data.cameras.new('cam')
    cam = link(bpy.data.objects.new('cam', cam_d))
    cam.location = (0, 0, 1.70)
    cam_d.lens = 85
    cam_d.sensor_width = 36
    cam_d.dof.use_dof = True
    cam_d.dof.focus_distance = 1.672
    cam_d.dof.aperture_fstop = 5.6
    scene.camera = cam

    w = bpy.data.worlds.new('W')
    w.use_nodes = True
    scene.world = w
    nt = w.node_tree
    bg = nt.nodes['Background']
    hdr = os.path.join(HERE, '../assets-src/hdri/studio.hdr')
    if os.path.exists(hdr):
        env = nt.nodes.new('ShaderNodeTexEnvironment')
        env.image = bpy.data.images.load(hdr)
        mp = nt.nodes.new('ShaderNodeMapping')
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
        mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(arg('hdr_rot', 40))))
        warm = _mix(nt, env.outputs['Color'], (1.0, 0.80, 0.60), 1.0, 'MULTIPLY')
        nt.links.new(warm, bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = (0.05, 0.04, 0.03, 1)
    bg.inputs['Strength'].default_value = float(arg('world', 0.04))

    pool = bpy.data.lights.new('pool', 'SPOT')
    pool.spot_size = math.radians(float(arg('spot', 33)))
    pool.spot_blend = 1.0
    pool.shadow_soft_size = 0.16
    pool.color = (1.0, 0.86, 0.68)
    po = link(bpy.data.objects.new('pool', pool))
    po.location = (-0.62, 0.55, 1.75)
    target = Vector((0.03, -0.02, 0.0))
    po.rotation_euler = (target - po.location).to_track_quat('-Z', 'Y').to_euler()

    soft = bpy.data.lights.new('softbox', 'AREA')
    soft.shape = 'RECTANGLE'
    soft.size = 1.1
    soft.size_y = 0.7
    soft.energy = float(arg('soft', 22))
    soft.color = (1.0, 0.88, 0.72)
    soft.diffuse_factor = 0.06
    so = link(bpy.data.objects.new('softbox', soft))
    so.location = (0.55, -0.45, 1.25)
    so.rotation_euler = (Vector((0.0, 0.0, 0.0)) - so.location).to_track_quat('-Z', 'Y').to_euler()

    flame = bpy.data.lights.new('flame', 'POINT')
    flame.color = (1.0, 0.50, 0.16)
    flame.shadow_soft_size = 0.012
    flame.specular_factor = 0.25
    fo = link(bpy.data.objects.new('flamelight', flame))
    fo.visible_camera = False

    fx, fy = diya(*DIYA)
    fo.location = (fx * CM, fy * CM, 9.0 * CM)
    tumbler(*TUMBLER)
    napkin(*NAPKIN)
    return pool, flame


def light(pool, flame, p=1.0, f=1.0, warm=0.0):
    pool.energy = float(arg('pool', 150)) * p
    pool.color = (1.0, 0.86 - 0.10 * warm, 0.68 - 0.2 * warm)
    flame.energy = float(arg('flame', 1.3)) * f


def cutlery(spoon_only=False):
    if not spoon_only:
        fork(27.0, -4.5, 3)
    spoon(31.6 if not spoon_only else 29.0, -4.5, -2)


# ───────────────────────── frames ─────────────────────────
F = {}


def frame(fn):
    F[fn.__name__] = fn
    return fn


@frame
def arrival():
    thali(CX, CY)
    cover(CX, CY)
    cutlery()
    return dict(p=1.0, f=1.0)


@frame
def empty():  # 404: the cover lifted, nothing under it
    thali(CX, CY)
    cutlery()
    return dict(p=1.0, f=1.0)


@frame
def coveronly():
    cover(CX, CY)
    return dict(p=1.0, f=1.0)


@frame
def clothonly():  # the bare cloth with the evening's light on it (first-screen background)
    return dict(p=1.0, f=1.0)


@frame
def statics():  # --cut 1: the diya, tumbler and napkin alone, as a cut-out with their shadows
    return dict(p=1.0, f=1.0)


def kebab_setting(chutney=True, onions=True):
    platter(CX, CY, 0)
    sigri(-24.5, -20.3)
    if chutney:
        katori(K1[0], K1[1], 'brass', M('chutney'))
    if onions:
        onion_rings(CX + 9.2, CY - 2.6, 0.75, 4, 3)
        lemon_wedge(CX + 10.2, CY + 3.0, 1.0, 35)
        mint_sprig(CX + 7.2, CY + 4.3, 0.6, 4, 4, 1.0)
    cutlery()
    return dict(p=0.82, f=1.0, warm=0.4)


@frame
def galouti():
    L_ = kebab_setting()
    par = pbr('ulta_paratha', (0.70, 0.44, 0.10), 0.55, 0, col2=(0.44, 0.21, 0.05), s2=60, lo2=0.4, hi2=0.62, col3=(0.2, 0.09, 0.03), s3=160, lo3=0.62, hi3=0.72, bump=0.5, bump_scale=200, coat=0.15)
    km = kebab_mat('galouti', (0.20, 0.07, 0.028), (0.085, 0.028, 0.014), (0.022, 0.01, 0.007), coat=0.22, rough=0.5, s2=24, s3=34, lo3=0.52, hi3=0.66, bump=1.0, bump_scale=520)
    pos = [(-8.3, 1.2), (-3.3, -2.3), (1.9, 1.6), (-2.6, 3.9)]
    pos = [(-9.3, -0.4), (-3.3, 2.3), (2.6, -0.4), (-3.4, -3.6)]
    for i, (dx, dy) in enumerate(pos):
        put(lathe('paratha', [(0, 0.16), (3.4, 0.16), (4.1, 0.1), (4.25, 0.03), (0, 0)], par, seg=48, sub=1, wobble=0.12, wob_scale=30, seed=i * 2.1), CX + dx, CY + dy, 0.42, i * 50)
        patty(CX + dx + 0.35, CY + dy - 0.2, 0.58, 2.75, 0.9, km, seed=i * 3.7, rot=i * 77, wob=0.3)
    herb(CX - 3, CY - 0.5, 1.75, 6.5, 14, 21, 0.3)
    return L_


@frame
def kakori():
    L_ = kebab_setting()
    km = kebab_mat('kakori', (0.30, 0.12, 0.05), (0.16, 0.055, 0.025), (0.035, 0.014, 0.01), coat=0.4)
    for i, (dx, dy, rt) in enumerate([(-4.4, 3.0, 8), (-3.6, -0.1, 4), (-4.4, -3.3, 10)]):
        seekh(CX + dx, CY + dy, 0.45, rt, 16.5, 1.0, km, seed=i * 2.3)
    juliennes(CX - 4, CY, 1.9, 6.5, 14, 5, length=1.3)
    herb(CX - 4, CY, 1.95, 6.5, 12, 22, 0.24)
    return L_


def tikka(name, col, sear, char, n=6, size=2.0, lo2=0.45, hi2=0.62, lo3=0.62, hi3=0.74, coat=0.4, squash=(1.15, 1.0, 0.72), specks=None):
    km = kebab_mat(name, col, sear, char, lo2=lo2, hi2=hi2, lo3=lo3, hi3=hi3, coat=coat, bump=0.5, bump_scale=180, s2=38, s3=30)
    rnd = random.Random(len(name))
    pos = [(-9.3, 0.6), (-5.4, 2.9), (-1.4, 1.6), (2.2, 3.0), (-6.6, -2.7), (-2.5, -2.4), (1.6, -1.6)][:n]
    for i, (dx, dy) in enumerate(pos):
        o = rock('tikka', size * rnd.uniform(0.9, 1.1), km, seed=i * 4.1 + len(name), squash=squash, cube=0.6, rough=0.16)
        put(o, CX + dx, CY + dy, 0.5 + size * squash[2] * 0.55, rnd.uniform(0, 360), (rnd.uniform(-0.12, 0.12), rnd.uniform(-0.12, 0.12)))
    return pos


@frame
def malai():
    L_ = kebab_setting()
    tikka('malai', (0.80, 0.70, 0.50), (0.62, 0.42, 0.20), (0.16, 0.08, 0.035), lo2=0.5, hi2=0.7, lo3=0.66, hi3=0.76, coat=0.5)
    herb(CX - 3.5, CY, 2.3, 7.0, 16, 31, 0.24)
    return L_


@frame
def macchi():
    L_ = kebab_setting()
    tikka('macchi', (0.80, 0.50, 0.07), (0.60, 0.27, 0.04), (0.12, 0.05, 0.02), n=5, size=2.3, squash=(1.35, 0.95, 0.5), lo3=0.6, hi3=0.72)
    herb(CX - 3.5, CY, 1.9, 7.0, 12, 33, 0.24)
    return L_


@frame
def paneer():
    L_ = kebab_setting()
    pm = kebab_mat('paneer', (0.82, 0.36, 0.08), (0.62, 0.17, 0.04), (0.10, 0.04, 0.02), lo2=0.4, hi2=0.62, lo3=0.6, hi3=0.72, coat=0.3, bump=0.35, bump_scale=160, s2=30, s3=28)
    cap = pbr('capsicum', (0.07, 0.27, 0.03), 0.25, 0, col3=(0.05, 0.04, 0.02), s3=40, lo3=0.62, hi3=0.72, coat=0.5)
    oni = pbr('onion_petal', (0.60, 0.25, 0.34), 0.3, 0, col2=(0.78, 0.60, 0.60), s2=40, col3=(0.10, 0.04, 0.03), s3=45, lo3=0.64, hi3=0.74, coat=0.4, sss=0.3)
    for row, (dy, rt) in enumerate([(2.5, 5), (-2.7, -4)]):
        ca, sa = math.cos(math.radians(rt)), math.sin(math.radians(rt))
        tube('skewer', [(CX - 4 - 10.5 * ca, CY + dy - 10.5 * sa, 1.9), (CX - 4 + 10.5 * ca, CY + dy + 10.5 * sa, 1.9)], 0.13, M('steel'))
        seq = ['p', 'c', 'p', 'o', 'p', 'c', 'p']
        for i, kind in enumerate(seq):
            t = (i - 3) * 2.45
            x, y = CX - 4 + t * ca, CY + dy + t * sa
            if kind == 'p':
                o = rock('paneer', 1.45, pm, seed=row * 9 + i * 2.2, squash=(1.0, 1.0, 0.85), cube=0.85, rough=0.07)
                put(o, x, y, 1.9, rt + 6 * math.sin(i * 1.7))
            else:
                o = rock('veg', 1.25, cap if kind == 'c' else oni, seed=row * 5 + i * 1.3, squash=(0.22, 1.0, 0.95), cube=0.7, rough=0.12)
                put(o, x, y, 1.9, rt + 8 * math.sin(i * 2.9))
    herb(CX - 4, CY, 3.2, 7.5, 10, 35, 0.22)
    return L_


@frame
def dahi():
    L_ = kebab_setting()
    km = kebab_mat('dahi', (0.72, 0.44, 0.13), (0.52, 0.26, 0.07), (0.30, 0.13, 0.04), lo2=0.4, hi2=0.65, lo3=0.62, hi3=0.76, coat=0.12, rough=0.6, bump=1.0, bump_scale=700)
    for i, (dx, dy) in enumerate([(-9.2, -0.4), (-3.6, 2.6), (2.2, -0.2), (-3.4, -3.6)]):
        patty(CX + dx, CY + dy, 0.42, 2.85, 1.5, km, seed=i * 5.3, rot=i * 60, wob=0.12)
    return L_


def handi_setting(sauce_mat, ladle_on=True, R=9.2, z=6.1):
    put(lathe('underplate', [(0, 0.25), (11.6, 0.25), (12.6, 0.5), (13.4, 1.3), (13.7, 1.4), (13.85, 1.25), (13.2, 0.3), (12.2, 0.0), (0, 0)], M('brass'), seg=128), CX, CY)
    h = handi(CX, CY)
    h.location.z = 0.3 * CM
    for o in DYN:
        if o.name.startswith('handle'):
            o.location.z = 0.3 * CM
    disc('sauce', R, z + 0.3, sauce_mat, CX, CY, seg=96, rings=18, amp=0.1, nscale=28, seed=3)
    katori(K1[0], K1[1], 'brass')
    onion_rings(K1[0], K1[1] + 0.2, 2.6, 3, 9, 1.9)
    chilli(K1[0] + 0.3, K1[1] - 1.2, 3.3, 20, length=4.6)
    lemon_wedge(K1[0] - 1.6, K1[1] + 1.6, 3.2, 70)
    cutlery()
    if ladle_on:
        spoon(-14.0, -20.6, 62, 'brass_p', 22.0, serve=True)
    return dict(p=0.95, f=1.0, warm=0.15)


SZ = 6.4  # sauce surface height in the handi (incl. underplate)


@frame
def nihari():
    sm = sauce('nihari', (0.20, 0.06, 0.02), (0.12, 0.035, 0.015), (0.42, 0.06, 0.012), oil_lo=0.46, oil_hi=0.6)
    L_ = handi_setting(sm)
    lumps(CX - 1.5, CY + 0.5, SZ, 5.5, 3, 2.0, sm, seed=4, squash=(1.25, 1, 0.5), rough=0.3, sink=0.6)
    # the shank bone
    bpts = [(CX - 0.6, CY - 0.8, SZ - 0.2), (CX + 2.5, CY + 1.2, SZ + 0.5), (CX + 5.6, CY + 3.2, SZ + 1.0)]
    tube('bone', bpts, 0.62, M('bone'), radii=[1.5, 0.85, 1.4], res=5)
    juliennes(CX - 1, CY, SZ + 0.35, 7.0, 26, 7, length=1.7)
    herb(CX, CY, SZ + 0.3, 7.6, 22, 41, 0.3)
    chilli(CX - 4.2, CY - 3.6, SZ + 0.45, 150, length=5.0)
    return L_


@frame
def korma():
    sm = sauce('korma', (0.42, 0.19, 0.05), (0.30, 0.12, 0.03), (0.55, 0.20, 0.03), oil_lo=0.5, oil_hi=0.66)
    L_ = handi_setting(sm)
    lumps(CX, CY, SZ, 6.5, 5, 2.0, sm, seed=8, squash=(1.15, 1, 0.62), rough=0.3)
    juliennes(CX, CY, SZ + 0.3, 7.2, 30, 9, length=1.5, w=0.12, pal=(0.22, 0.09, 0.03))  # birista
    herb(CX, CY, SZ + 0.3, 7.4, 8, 43, 0.26)
    return L_


@frame
def makhani():
    sm = sauce('makhani', (0.62, 0.17, 0.03), (0.50, 0.12, 0.025), (0.70, 0.13, 0.02), oil_lo=0.58, oil_hi=0.72, rough=0.2)
    L_ = handi_setting(sm)
    lumps(CX, CY, SZ, 6.6, 6, 1.8, sm, seed=11, squash=(1.2, 1, 0.55), rough=0.25, sink=0.6)
    swirl(CX + 0.3, CY - 0.2, SZ + 0.2, 6.6, 2.1, seed=2)
    juliennes(CX, CY, SZ + 0.28, 7.4, 60, 12, length=0.35, w=0.16, pal=(0.03, 0.07, 0.015))  # kasuri methi
    return L_


@frame
def makhana():
    sm = sauce('makhana', (0.74, 0.62, 0.40), (0.66, 0.52, 0.30), (0.80, 0.60, 0.26), oil_lo=0.6, oil_hi=0.75, rough=0.26, sss=0.3)
    L_ = handi_setting(sm)
    fox = pbr('foxnut', (0.86, 0.80, 0.66), 0.6, 0, col2=(0.50, 0.33, 0.16), s2=140, lo2=0.58, hi2=0.7, bump=0.6, bump_scale=300, sss=0.2)
    pea = pbr('pea', (0.16, 0.34, 0.04), 0.35, 0, coat=0.3, sss=0.2, sss_col=(0.4, 0.9, 0.2))
    lumps(CX, CY, SZ, 7.6, 22, 0.78, fox, seed=13, squash=(1, 1, 0.9), rough=0.16, sink=0.42)
    lumps(CX, CY, SZ, 7.8, 34, 0.42, pea, seed=17, squash=(1, 1, 1), rough=0.03, sink=0.4, sizevar=0.1)
    return L_


@frame
def dumaloo():
    sm = sauce('dumaloo', (0.34, 0.035, 0.012), (0.22, 0.02, 0.01), (0.55, 0.05, 0.012), oil_lo=0.42, oil_hi=0.58, rough=0.18)
    L_ = handi_setting(sm)
    lumps(CX, CY, SZ, 6.3, 8, 1.75, sm, seed=19, squash=(1, 1, 0.92), rough=0.07, sink=0.3, sizevar=0.1)
    herb(CX, CY, SZ + 1.2, 7.0, 14, 45, 0.28)
    return L_


@frame
def saag():
    sm = pbr('sauce_saag', (0.035, 0.12, 0.012), 0.5, 0, col2=(0.02, 0.07, 0.01), s2=90, col3=(0.07, 0.16, 0.012), s3=200, bump=1.0, bump_scale=260, coat=0.25, coat_rough=0.2)
    L_ = handi_setting(sm)
    b = rock('butter', 1.9, M('butter'), seed=3, squash=(1.2, 1.0, 0.45), rough=0.14, cube=0.2)
    put(b, CX + 0.6, CY + 0.4, SZ + 0.35, 25)
    disc('ghee', 3.1, SZ + 0.14, pbr('ghee', (0.62, 0.40, 0.03), 0.04, 0, coat=0.5, transmission=0.4), CX + 0.9, CY + 0.2, seg=40, rings=5, sxy=(1.15, 0.9))
    chilli(CX - 3.6, CY - 3.4, SZ + 0.45, 30, 'chilli_r', 4.8, 0.4, 0.7)
    return L_


def dal_setting(sm):
    put(lathe('underplate', [(0, 0.25), (9.6, 0.25), (10.4, 0.5), (11.0, 1.2), (11.3, 1.3), (11.45, 1.15), (10.9, 0.3), (10, 0.0), (0, 0)], M('brass'), seg=112), CX, CY)
    d = dal_pot(CX, CY)
    d.location.z = 0.3 * CM
    disc('dal', 7.0, 6.6, sm, CX, CY, seg=96, rings=16, amp=0.07, nscale=30, seed=5)
    cutlery()
    return dict(p=0.92, f=1.0, warm=0.2)


@frame
def daldum():  # the house black dal
    sm = sauce('blackdal', (0.065, 0.028, 0.016), (0.04, 0.016, 0.01), (0.20, 0.06, 0.02), oil_lo=0.56, oil_hi=0.7, rough=0.24, bump=0.9, bump_scale=240)
    L_ = dal_setting(sm)
    swirl(CX, CY, 6.72, 4.7, 1.7, seed=5, radius=0.2)
    b = rock('butter', 1.0, M('butter'), seed=8, squash=(1.1, 1.0, 0.55), rough=0.08, cube=0.75)
    put(b, CX + 0.4, CY - 0.3, 6.9, 30)
    katori(K1[0], K1[1], 'brass')
    onion_rings(K1[0], K1[1] + 0.2, 2.6, 3, 9, 1.9)
    chilli(K1[0] + 0.3, K1[1] - 1.2, 3.3, 20, length=4.6)
    spoon(-14.0, -20.6, 62, 'brass_p', 22.0, serve=True)
    return L_


@frame
def pilidal():
    sm = sauce('pilidal', (0.72, 0.42, 0.04), (0.60, 0.32, 0.03), (0.78, 0.34, 0.02), oil_lo=0.52, oil_hi=0.66, rough=0.25, bump=0.6, bump_scale=200)
    L_ = dal_setting(sm)
    gh = pbr('ghee_tadka', (0.60, 0.30, 0.02), 0.04, 0, coat=0.6)
    disc('tadka', 2.9, 6.68, gh, CX + 0.4, CY + 0.3, seg=40, rings=5, sxy=(1.2, 0.95))
    juliennes(CX + 0.4, CY + 0.3, 6.75, 2.7, 46, 23, length=0.45, w=0.14, pal=(0.10, 0.045, 0.015))  # cumin
    chilli(CX - 0.6, CY + 1.0, 6.85, 20, 'chilli_r', 4.4, 0.4, 0.8)
    chilli(CX + 1.6, CY - 0.6, 6.85, 110, 'chilli_r', 4.0, 0.4, 0.6)
    herb(CX, CY, 6.72, 5.6, 16, 51, 0.28)
    # the tadka ladle alongside
    tl = [(0, 0.3), (2.0, 0.3), (2.9, 0.9), (3.2, 1.7), (3.4, 1.8), (3.5, 1.65), (3.1, 0.6), (2.1, 0), (0, 0)]
    put(lathe('tadkapan', tl, M('iron'), seg=48), -13.5, -20.5)
    tube('tadkahandle', [(-16.3, -19.4, 1.5), (-29.0, -14.6, 1.6)], 0.28, M('iron'))
    disc('tadkaghee', 2.9, 1.2, gh, -13.5, -20.5, seg=32, rings=4)
    katori(K1[0], K1[1], 'brass', M('achar'))
    return L_


def bread_setting(butter=True):
    draped_cloth(CX, CY, 21)
    if butter:
        katori(K1[0], K1[1], 'brass')
        b = rock('butter', 2.3, M('butter'), seed=5, squash=(1.0, 1.0, 0.6), rough=0.1)
        put(b, K1[0], K1[1], 2.2, 10)
    katori(K2[0], K2[1], 'brass', M('achar'))
    cutlery()
    return dict(p=1.0, f=1.0, warm=0.05)


def bread_mat(name, col, brown, char, s2=38, lo2=0.42, hi2=0.64, s3=30, lo3=0.6, hi3=0.72, rough=0.72, coat=0.0, rings=0.0, bump=0.5, bump_scale=120):
    return pbr('bread_' + name, col, rough, 0, col2=brown, s2=s2, lo2=lo2, hi2=hi2, col3=char, s3=s3, lo3=lo3, hi3=hi3, bump=bump, bump_scale=bump_scale,
               coat=coat, coat_rough=0.2, rings=rings, sss=0.15, sss_col=(1, 0.7, 0.4))


def bread_stack(mat, R=8.6, tear=0.0, n=3, puff=0.16, thick=0.55):
    offs = [(-3.4, 1.6, 2.6, 15, (0.0, 0.05)), (3.2, 0.6, 3.15, 140, (0.03, -0.06)), (-0.3, -3.0, 3.7, 250, (-0.06, 0.0))][:n]
    for i, (dx, dy, z, rt, tl) in enumerate(offs):
        bread(CX + dx, CY + dy, z, R, mat, seed=i * 3.3 + R, rot=rt, tear=tear, tilt=tl, puff=puff, thick=thick)


@frame
def khameeri():
    L_ = bread_setting()
    bread_stack(bread_mat('khameeri', (0.66, 0.47, 0.24), (0.40, 0.21, 0.07), (0.10, 0.045, 0.02), lo3=0.6, hi3=0.72), R=8.2, puff=0.22, thick=0.7)
    return L_


@frame
def naan():
    L_ = bread_setting()
    m = bread_mat('naan', (0.74, 0.58, 0.33), (0.46, 0.25, 0.08), (0.07, 0.03, 0.015), s2=22, lo2=0.44, hi2=0.64, s3=17, lo3=0.58, hi3=0.68, coat=0.4, rough=0.5, bump=0.7, bump_scale=60)
    bread_stack(m, R=7.6, tear=1.0, n=3, puff=0.3)
    juliennes(CX, CY, 4.4, 8.5, 40, 61, length=0.3, w=0.14, pal=(0.02, 0.02, 0.02))  # kalonji
    return L_


@frame
def laccha():
    L_ = bread_setting()
    m = bread_mat('laccha', (0.76, 0.58, 0.30), (0.46, 0.25, 0.08), (0.20, 0.09, 0.03), rings=900.0, coat=0.3, rough=0.55, lo3=0.64, hi3=0.76, bump=0.7)
    bread_stack(m, R=8.0, n=3, puff=0.1, thick=0.6)
    return L_


@frame
def missi():
    L_ = bread_setting()
    m = bread_mat('missi', (0.66, 0.44, 0.13), (0.44, 0.24, 0.06), (0.14, 0.07, 0.025), lo2=0.4, hi2=0.6, lo3=0.6, hi3=0.72, rough=0.78, bump=0.8, bump_scale=300)
    bread_stack(m, R=8.2, n=3, puff=0.1, thick=0.45)
    return L_


@frame
def sheermal():
    L_ = bread_setting()
    m = bread_mat('sheermal', (0.80, 0.42, 0.06), (0.60, 0.25, 0.03), (0.34, 0.12, 0.02), lo2=0.35, hi2=0.7, lo3=0.64, hi3=0.78, coat=0.6, rough=0.4, bump=0.25)
    bread_stack(m, R=7.4, n=3, puff=0.06, thick=0.8)
    return L_


RICE_W = ((0.86, 0.82, 0.70), 1.0)


def rice_setting(palette, base_col, n=9000, seal=True, mound=2.4, L=0.95, raita=True):
    lagan(CX, CY)
    rice_mound(CX, CY, 3.2, 10.6, mound, base_col)
    scatter_grains('rice', CX, CY, 3.35, 10.5, n, L, 0.2, palette, grain_mat(0.4, 0.3, coat=0.15), seed=7, mound=mound, layer=0.35, power=0.55)
    if seal:
        rs = random.Random(3)
        pts, radii = [], []
        for i in range(90):
            a = math.radians(48) + (i / 89) * math.radians(292)
            r = 12.55 + 0.3 * mnoise.noise(Vector((a * 2.0, 1.0, 0)))
            pts.append((CX + r * math.cos(a), CY + r * math.sin(a), 6.0 + 0.15 * mnoise.noise(Vector((a * 3.0, 5.0, 0)))))
            radii.append(1.0 + 0.3 * mnoise.noise(Vector((a * 4.0, 9.0, 0))))
        tube('seal', pts, 0.85, M('dough'), radii=radii, res=4, flat=0.75)
    if raita:
        katori(K1[0], K1[1], 'brass', M('raita'))
        juliennes(K1[0], K1[1], 3.26, 3.2, 26, 71, length=0.3, w=0.12, pal=(0.25, 0.10, 0.03))
        herb(K1[0], K1[1], 3.26, 3.0, 6, 73, 0.22)
    cutlery()
    spoon(-14.0, -20.6, 62, 'brass_p', 22.0, serve=True)
    return dict(p=0.9, f=1.0, warm=0.25)


# ── gosht dum biryani: long saffron-streaked basmati, mutton on the bone, birista, mint
def basmati(cx, cy, z0, R, n, mound, seed=7, L=1.3, Wd=0.19):
    """Long thin grains in clumps that lie roughly the same way; the saffron milk is poured in streaks, not mixed."""
    rs = np.random.RandomState(seed)
    r = R * rs.random_sample(n) ** 0.55
    a = rs.uniform(0, 2 * np.pi, n)
    x, y = r * np.cos(a), r * np.sin(a)
    lump = np.array([mnoise.noise(Vector((px * 0.42, py * 0.42, 3.1))) for px, py in zip(x, y)])
    z = z0 + mound * (1 - (r / R) ** 2) + 0.55 * lump + rs.uniform(0, 0.5, n)
    flow = np.array([mnoise.noise(Vector((px * 0.55, py * 0.55, 9.0))) for px, py in zip(x, y)])
    th = flow * 7.0 + rs.normal(0, 0.75, n)
    ph = rs.normal(0, 0.24, n)
    D = np.stack([np.cos(th) * np.cos(ph), np.sin(th) * np.cos(ph), np.sin(ph)], axis=1)
    dye = np.array([mnoise.noise(Vector((px * 0.30 + 4, py * 0.30, 1.0))) + 0.45 * mnoise.noise(Vector((px * 0.9, py * 0.9 + 7, 2.0))) for px, py in zip(x, y)])
    k = np.clip((dye + 0.02) / 0.26 + rs.normal(0, 0.16, n), 0, 1)[:, None]
    masala = np.clip((-dye - 0.20) / 0.2 + rs.normal(0, 0.12, n), 0, 1)[:, None]
    white, saffron, brown = np.array([[0.90, 0.80, 0.60]]), np.array([[0.90, 0.40, 0.022]]), np.array([[0.50, 0.25, 0.07]])
    C = (white * (1 - k) + saffron * k) * (1 - masala * 0.75) + brown * masala * 0.75
    C = np.clip(C * rs.uniform(0.9, 1.08, (n, 1)), 0, 1)
    grains('basmati', np.stack([x + cx, y + cy, z], axis=1), D, L * rs.uniform(0.72, 1.12, n), Wd * rs.uniform(0.85, 1.1, n), C, grain_mat(0.34, 0.35, coat=0.25, name='basmati'), K=7)

    def top(px, py):
        q = math.hypot(px, py)
        return z0 + mound * (1 - (q / R) ** 2) + 0.55 * mnoise.noise(Vector((px * 0.42, py * 0.42, 3.1))) + 0.35
    return top


def mutton_mat(i):
    name = 'mutton%d' % i
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    oc = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    fibre = _noise(nt, oc, 1.0, 6, 0.7, stretch=(110, 420, 420), dist=1.1)   # muscle runs along the piece
    crust = _noise(nt, oc, 95, 6, 0.7)
    masala = _noise(nt, oc, 210, 5, 0.65)
    base = _mix(nt, (0.085, 0.022, 0.008), (0.235, 0.075, 0.024), _ramp(nt, fibre, 0.38, 0.68))
    base = _mix(nt, base, (0.022, 0.008, 0.004), _ramp(nt, crust, 0.50, 0.63))
    base = _mix(nt, base, (0.38, 0.12, 0.014), _math(nt, 'MULTIPLY', _ramp(nt, masala, 0.57, 0.66), 0.75))
    nt.links.new(base, b.inputs['Base Color'])
    nt.links.new(_math(nt, 'ADD', 0.20, _math(nt, 'MULTIPLY', _ramp(nt, crust, 0.35, 0.65), 0.42)), b.inputs['Roughness'])
    b.inputs['Coat Weight'].default_value = 0.55
    b.inputs['Coat Roughness'].default_value = 0.16
    b.inputs['Subsurface Weight'].default_value = 0.12
    b.inputs['Subsurface Radius'].default_value = (1, 0.35, 0.2)
    b.inputs['Subsurface Scale'].default_value = 0.004
    h = _math(nt, 'ADD', _math(nt, 'MULTIPLY', fibre, 0.7), _math(nt, 'ADD', _math(nt, 'MULTIPLY', crust, 1.0), _math(nt, 'MULTIPLY', masala, 0.35)))
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.95
    bp.inputs['Distance'].default_value = 0.0015
    nt.links.new(h, bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    MATS[name] = m
    return m


def mutton(x, y, z, size, rot, seed, bone=False, tilt=(0, 0), squash=(1.5, 1.0, 0.62)):
    """A braised cut: flat torn faces, ragged ends, ridges along the muscle. Never a ball."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1.0)
    rnd = random.Random(seed)
    planes = []
    for _ in range(7):   # knife cuts and tears: slice the ball with planes
        n = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.5, 0.9))).normalized()
        planes.append((n, rnd.uniform(0.52, 0.80)))
    for v in bm.verts:
        p = v.co.copy()
        for n, d in planes:
            e = p.dot(n) - d
            if e > 0:
                p -= n * e * 0.93
        ridge = mnoise.noise(Vector((p.x * 1.1 + seed, p.y * 5.0, p.z * 5.0)))
        tear = mnoise.noise(Vector((p.x * 3.2 + seed * 1.7, p.y * 3.2, p.z * 3.2)))
        crumb = mnoise.noise(Vector((p.x * 11 + seed, p.y * 13, p.z * 13)))
        k = 1.0 + 0.10 * ridge + 0.20 * tear + 0.06 * crumb
        k -= 0.22 * max(0.0, mnoise.noise(Vector((p.x * 0.9 - seed, p.y * 3.6, p.z * 3.6))) - 0.18)
        v.co = Vector((p.x * squash[0], p.y * squash[1], p.z * squash[2])) * k * size * CM
    me = bpy.data.meshes.new('mutton')
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    me.materials.append(mutton_mat(0))
    ob = put(link(bpy.data.objects.new('mutton', me)), x, y, z, rot, tilt)
    if bone:   # a rib end with its marrow showing
        ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        s0, s1 = size * squash[0] * 0.5, size * squash[0] * 1.55
        pts, radii = [], []
        for i in range(16):
            t = i / 15
            d = s0 + (s1 - s0) * t
            pts.append((x + d * ca - 0.35 * math.sin(t * 2.2) * sa, y + d * sa + 0.35 * math.sin(t * 2.2) * ca, z + 0.1 + 0.55 * t))
            radii.append(0.92 + 0.22 * t ** 3 + 0.05 * mnoise.noise(Vector((t * 9, seed, 0))))
        tube('rib', pts, size * 0.27, M('bone'), radii=radii, res=6)
        e = rock('marrow', size * 0.2, pbr('marrow', (0.30, 0.10, 0.04), 0.35, 0, col2=(0.16, 0.05, 0.02), s2=300, coat=0.5, bump=0.5, bump_scale=300), seed=seed, detail=3)
        put(e, x + s1 * ca, y + s1 * sa, z + 0.72)
    return ob


def birista(cx, cy, top, R, n, seed=15):
    """Fried onion: thin curled ribbons, blond to nearly black, lying in tangles."""
    rnd = random.Random(seed)
    mats = [pbr('birista_a', (0.36, 0.13, 0.025), 0.32, 0, col2=(0.18, 0.055, 0.012), s2=160, coat=0.35, bump=0.4, bump_scale=420),
            pbr('birista_b', (0.52, 0.23, 0.05), 0.34, 0, col2=(0.30, 0.10, 0.02), s2=160, coat=0.35, bump=0.4, bump_scale=420),
            pbr('birista_c', (0.13, 0.04, 0.012), 0.36, 0, col2=(0.06, 0.018, 0.008), s2=160, coat=0.3, bump=0.4, bump_scale=420)]
    nests = [(rnd.uniform(-1, 1) * R * 0.6, rnd.uniform(-1, 1) * R * 0.6) for _ in range(6)]
    for i in range(n):
        if rnd.random() < 0.8:
            nx, ny = rnd.choice(nests)
            px, py = nx + rnd.gauss(0, R * 0.15), ny + rnd.gauss(0, R * 0.15)
        else:
            px, py = rand_disc(rnd, R, 1)[0]
        if math.hypot(px, py) > R:
            continue
        L = rnd.uniform(1.3, 3.0)
        a0, bend, wob = rnd.uniform(0, 6.28), rnd.uniform(-2.6, 2.6), rnd.uniform(0, 6.28)
        pts, radii, qx, qy = [], [], px, py
        z = top(px, py) + rnd.uniform(0.15, 0.55)
        for k in range(14):
            t = k / 13
            ang = a0 + bend * t + 0.35 * math.sin(t * 9 + wob)
            qx += math.cos(ang) * L / 13
            qy += math.sin(ang) * L / 13
            pts.append((cx + qx, cy + qy, z + 0.22 * math.sin(t * 5 + wob)))
            radii.append((0.45 + 0.75 * math.sin(math.pi * min(1, max(0.06, t)))) * rnd.uniform(0.85, 1.15))
        tube('birista', pts, rnd.uniform(0.10, 0.17), mats[rnd.choices([0, 1, 2], [5, 2, 3])[0]], radii=radii, res=2, flat=0.42)


def true_leaf(x, y, z, L, rot, tilt, seed, mat='mint'):
    """A mint leaf with a midrib, a fold and a toothed edge."""
    rnd = random.Random(seed)
    nu, nv = 22, 12
    fold, curl = rnd.uniform(0.18, 0.5), rnd.uniform(-0.25, 0.45)
    verts, faces = [], []
    for i in range(nu + 1):
        u = i / nu
        w = 0.30 * math.sin(math.pi * u ** 0.82) ** 0.85 * (1 + 0.07 * math.sin(u * 46))
        for j in range(nv + 1):
            v = j / nv * 2 - 1
            side = abs(v)
            vein = 0.012 * math.sin((u * 7 - side * 1.8) * 2 * math.pi) * (1 - side) * side * 4
            verts.append(((u - 0.5) * L * CM, v * w * L * CM, (fold * side * w + curl * (u - 0.5) ** 2 + vein) * L * CM))
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j
            faces.append((a, a + nv + 1, a + nv + 2, a + 1))
    return put(mesh_obj('leaf', verts, faces, M(mat)), x, y, z, rot, tilt)


def biryani_heap(cx=CX, cy=CY):
    lagan(cx, cy)
    rice_mound(cx, cy, 3.2, 10.9, 2.5, (0.60, 0.40, 0.16))
    top = basmati(cx, cy, 3.35, 10.9, 15500, 2.7)
    cuts = [(-3.6, 2.4, 2.35, 24, True), (1.6, 4.3, 1.95, -38, False), (3.7, -0.8, 2.3, 68, False), (-1.0, -2.3, 2.45, -14, True), (-6.4, -1.9, 1.75, 95, False),
            (2.6, -5.4, 1.9, 18, False), (-3.4, -6.2, 1.6, -50, False), (6.4, 3.9, 1.7, -72, True), (-3.4, 6.6, 1.5, 10, False)]
    for i, (dx, dy, s, rot, bn) in enumerate(cuts):
        mutton(cx + dx, cy + dy, top(dx, dy) + s * 0.12, s, rot, 3.7 + i * 5.3, bone=bn, tilt=(0.12 * math.sin(i * 2.1), 0.14 * math.cos(i * 1.3)))
    # grains that fell on the meat
    rs = np.random.RandomState(31)
    P, D, C = [], [], []
    for (dx, dy, s, rot, bn) in cuts:
        for _ in range(11):
            ax, ay = rs.normal(0, s * 0.55), rs.normal(0, s * 0.38)
            q = 1 - (ax / (s * 1.5)) ** 2 - (ay / s) ** 2
            if q < 0.08:
                continue
            ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot))
            P.append((cx + dx + ax * ca - ay * sa, cy + dy + ax * sa + ay * ca, top(dx, dy) + s * 0.12 + s * 0.56 * math.sqrt(q)))
            t = rs.uniform(0, 6.28)
            D.append((math.cos(t), math.sin(t), rs.normal(0, 0.12)))
            C.append((0.90, 0.46, 0.05) if rs.rand() < 0.4 else (0.90, 0.80, 0.60))
    D = np.array(D)
    D /= np.linalg.norm(D, axis=1, keepdims=True)
    grains('onmeat', P, D, 1.25, 0.19, C, grain_mat(0.34, 0.35, coat=0.25, name='basmati'), K=7)
    birista(cx, cy, top, 9.0, 230)
    rnd = random.Random(12)
    for i, (px, py) in enumerate([(-0.9, 1.6), (0.2, 2.1), (-0.2, 0.7), (4.8, -3.6), (5.5, -2.9), (-6.6, 1.4), (-5.9, 0.6), (-0.6, -7.0), (0.6, -7.5), (4.4, 6.7)]):
        true_leaf(cx + px, cy + py, top(px, py) + 0.85 + 0.12 * (i % 3), rnd.uniform(1.9, 2.8), rnd.uniform(0, 360), (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3)), i)
    pod = pbr('elaichi', (0.30, 0.36, 0.12), 0.55, 0, col2=(0.42, 0.40, 0.20), s2=200, bump=0.6, bump_scale=160)
    for px, py, r in [(1.4, 0.8, 30), (-4.9, 4.6, 110), (5.0, 1.2, 70), (-1.8, -5.0, 150)]:
        put(rock('elaichi', 0.62, pod, seed=px, squash=(1.55, 0.72, 0.7), rough=0.08, detail=4), cx + px, cy + py, top(px, py) + 0.35, r)
    stem = pbr('laung', (0.05, 0.02, 0.012), 0.6, 0, bump=0.5, bump_scale=300)
    for px, py, r in [(2.9, 2.0, 40), (-2.4, 4.6, 160), (0.9, -4.0, 80), (-5.3, -4.4, 10)]:
        z = top(px, py) + 0.45
        ca, sa = math.cos(math.radians(r)), math.sin(math.radians(r))
        tube('laung', [(cx + px, cy + py, z), (cx + px + 1.0 * ca, cy + py + 1.0 * sa, z + 0.1)], 0.13, stem, radii=[0.7, 1.1])
        put(rock('bud', 0.2, stem, seed=px, detail=2), cx + px + 1.1 * ca, cy + py + 1.1 * sa, z + 0.12)
    # threads of saffron
    juliennes(cx, cy, 6.3, 7.4, 46, 33, length=1.0, w=0.06, pal=(0.62, 0.05, 0.01))
    return top


def dough_seal(cx, cy, start=48, sweep=292):
    pts, radii = [], []
    n = 220
    for i in range(n):
        a = math.radians(start) + (i / (n - 1)) * math.radians(sweep)
        r = 12.55 + 0.3 * mnoise.noise(Vector((a * 2.0, 1.0, 0))) + 0.12 * math.sin(a * 23)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a), 6.0 + 0.15 * mnoise.noise(Vector((a * 3.0, 5.0, 0)))))
        radii.append(1.0 + 0.26 * mnoise.noise(Vector((a * 4.0, 9.0, 0))) + 0.13 * math.sin(a * 23))   # pressed with the thumb
    return tube('seal', pts, 0.85, M('dough'), radii=radii, res=6, flat=0.75)


@frame
def biryani():
    biryani_heap()
    dough_seal(CX, CY)
    katori(K1[0], K1[1], 'brass', M('raita'))
    juliennes(K1[0], K1[1], 3.26, 3.2, 26, 71, length=0.3, w=0.12, pal=(0.25, 0.10, 0.03))
    herb(K1[0], K1[1], 3.26, 3.0, 6, 73, 0.22)
    cutlery()
    spoon(-14.0, -20.6, 62, 'brass_p', 22.0, serve=True)
    return dict(p=1.0, f=1.0, warm=0.25)


@frame
def tehri():
    pal = [((0.84, 0.60, 0.08), 1.0), ((0.78, 0.50, 0.05), 0.5), ((0.88, 0.70, 0.20), 0.4)]
    L_ = rice_setting(pal, (0.66, 0.44, 0.06), seal=False, L=0.72)
    pea = pbr('pea', (0.16, 0.34, 0.04), 0.35, 0, coat=0.3, sss=0.2, sss_col=(0.4, 0.9, 0.2))
    car = pbr('carrot', (0.78, 0.22, 0.03), 0.4, 0, coat=0.2, sss=0.2)
    gob = pbr('gobhi', (0.84, 0.74, 0.46), 0.6, 0, col2=(0.62, 0.42, 0.12), s2=60, bump=1.0, bump_scale=420, sss=0.2)
    alu = pbr('aloo', (0.80, 0.60, 0.16), 0.5, 0, col2=(0.60, 0.36, 0.08), s2=50, coat=0.2, sss=0.2)
    lumps(CX, CY, 5.0, 8.4, 26, 0.42, pea, seed=3, squash=(1, 1, 1), rough=0.03, sink=0.2, sizevar=0.1)
    lumps(CX, CY, 5.0, 8.2, 12, 0.6, car, seed=6, squash=(1, 1, 0.8), cube=0.85, rough=0.05, sink=0.25)
    lumps(CX, CY, 5.1, 7.6, 6, 1.5, gob, seed=9, squash=(1, 1, 0.75), rough=0.3, sink=0.3)
    lumps(CX, CY, 5.1, 7.6, 5, 1.2, alu, seed=12, squash=(1, 1, 0.8), cube=0.7, rough=0.1, sink=0.3)
    herb(CX, CY, 5.6, 8.0, 14, 55, 0.3)
    return L_


@frame
def zeera():
    pal = [RICE_W, ((0.90, 0.87, 0.78), 0.8), ((0.80, 0.74, 0.58), 0.25)]
    L_ = rice_setting(pal, (0.74, 0.68, 0.52), seal=False, mound=2.0, L=1.0)
    juliennes(CX, CY, 5.3, 8.6, 90, 25, length=0.45, w=0.13, pal=(0.11, 0.05, 0.02))  # cumin
    herb(CX, CY, 5.5, 7.5, 8, 57, 0.26)
    return L_


@frame
def raita():
    kansa_bowl(CX, CY)
    put(DYN[-1], CX, CY, 0)
    DYN[-1].scale = (1.45, 1.45, 1.2)
    disc('raita', 9.4, 4.3, M('raita'), CX, CY, seg=96, rings=14, amp=0.12, nscale=24, seed=2)
    juliennes(CX, CY, 4.4, 7.8, 70, 81, length=0.55, w=0.3, pal=(0.34, 0.15, 0.04))  # fried garlic
    juliennes(CX + 1, CY - 1, 4.42, 6.5, 240, 83, length=0.12, w=0.09, pal=(0.16, 0.08, 0.03))  # roasted cumin dust
    mint_sprig(CX + 0.5, CY + 0.6, 4.5, 6, 4, 1.0)
    cutlery(True)
    return dict(p=0.92, f=1.0, warm=0.2)


def sweet_setting(petals=True):
    if petals:
        for i, (px, py, rt) in enumerate([(-15.0, 15.0, 20), (-11.6, 17.6, 140), (20.0, -17.0, 250), (-16.5, -20.5, 310)]):
            petal(px, py, 0.08, rt, 1.9, i * 2.2)
    spoon(29.0, -4.5, -2, 'brass_p', 15.5)
    return dict(p=0.78, f=1.5, warm=0.5)


@frame
def jalebis():
    L_ = sweet_setting()
    kansa_plate(CX - 2.5, CY)
    DYN[-1].scale = (1.12, 1.12, 1.0)
    jm = pbr('jalebi', (0.86, 0.36, 0.02), 0.16, 0, col2=(0.70, 0.22, 0.015), s2=60, sss=0.6, sss_col=(1, 0.5, 0.1), coat=0.8, coat_rough=0.05, bump=0.3, bump_scale=300)
    for i, (dx, dy, zz) in enumerate([(-6.2, 2.0, 0.35), (0.6, 3.2, 0.5), (-3.2, -3.4, 0.45), (3.4, -2.6, 0.62)]):
        jalebi(CX - 2.5 + dx + 1.6, CY + dy, zz, seed=i + 2, R=3.4, mat=jm)
    katori(CX + 13.5, CY - 5.5, 'kansa', None)
    rab = pbr('rabri', (0.86, 0.78, 0.58), 0.35, 0, col2=(0.76, 0.62, 0.38), s2=70, bump=1.0, bump_scale=110, sss=0.4, sss_col=(1, 0.8, 0.6))
    disc('rabri', 4.02, 3.3, rab, CX + 13.5, CY - 5.5, seg=48, rings=8, amp=0.15, nscale=70, seed=4)
    juliennes(CX + 13.5, CY - 5.5, 3.4, 3.0, 22, 91, length=0.45, w=0.14, pal=(0.25, 0.40, 0.07))
    return L_


@frame
def phirni():
    L_ = sweet_setting()
    ph = pbr('phirni', (0.88, 0.84, 0.74), 0.4, 0, col2=(0.84, 0.76, 0.58), s2=50, bump=0.5, bump_scale=420, sss=0.5, sss_col=(1, 0.85, 0.7))
    for i, (dx, dy) in enumerate([(-5.2, 1.2), (6.6, -2.2)]):
        x, y = CX + dx, CY + dy
        shikora(x, y)
        disc('phirni', 4.8, 3.25, ph, x, y, seg=48, rings=8, amp=0.05, nscale=60, seed=i)
        juliennes(x, y, 3.3, 3.6, 30, 93 + i, length=0.5, w=0.15, pal=(0.25, 0.40, 0.07))
        juliennes(x, y, 3.33, 3.0, 9, 95 + i, length=0.9, w=0.05, pal=(0.60, 0.07, 0.01))
        rnd = random.Random(i + 5)
        vq = [(x + 1.5 * math.cos(a) * rnd.uniform(0.5, 1.2) - 0.4, y + 1.5 * math.sin(a) * rnd.uniform(0.5, 1.2) + 0.5, 3.34) for a in np.linspace(0, 2 * math.pi, 9, endpoint=False)]
        mesh_obj('varq', [(vx * CM, vy * CM, vz * CM) for (vx, vy, vz) in vq], [tuple(range(len(vq)))], M('varq'), smooth=False)
    return L_


@frame
def halwa():
    L_ = sweet_setting()
    kansa_bowl(CX, CY)
    DYN[-1].scale = (1.25, 1.25, 1.0)
    pal = [((0.74, 0.16, 0.02), 1.0), ((0.82, 0.26, 0.03), 0.6), ((0.56, 0.10, 0.015), 0.4)]
    put(lathe('halwabase', [(0, 2.2), (4, 1.8), (6.6, 0.7), (7.6, 0.0), (0, -0.3)], pbr('halwabase', (0.55, 0.11, 0.015), 0.5, 0, bump=1, bump_scale=300, coat=0.3), seg=48, wobble=0.3, wob_scale=30), CX, CY, 2.6)
    scatter_grains('halwa', CX, CY, 2.7, 7.4, 6500, 0.55, 0.16, pal, grain_mat(0.3, 0.4, coat=0.5, name='grain_wet'), seed=9, mound=2.2, layer=0.3, flat=0.5)
    nut = pbr('cashew', (0.84, 0.72, 0.50), 0.45, 0, col2=(0.66, 0.46, 0.22), s2=80, sss=0.3)
    lumps(CX, CY, 4.3, 5.8, 7, 0.72, nut, seed=3, squash=(1.5, 0.8, 0.6), rough=0.1, sink=0.2)
    juliennes(CX, CY, 4.6, 5.5, 26, 97, length=0.55, w=0.16, pal=(0.25, 0.40, 0.07))
    return L_


@frame
def kulfi():
    L_ = sweet_setting()
    kansa_plate(CX, CY)
    km = pbr('kulfi', (0.88, 0.76, 0.50), 0.4, 0, col2=(0.82, 0.60, 0.26), s2=40, col3=(0.26, 0.40, 0.08), s3=260, lo3=0.66, hi3=0.72, sss=0.5, sss_col=(1, 0.8, 0.5), bump=0.3, bump_scale=500)
    for i, (dx, dy, tl) in enumerate([(-4.6, 1.8, (0.0, 0.0)), (-0.6, 3.2, (0.12, 0.0)), (3.4, 1.2, (0.0, 0.12)), (-2.6, -2.6, (0.0, -0.1)), (2.0, -3.0, (-0.1, 0.0))]):
        patty(CX + dx * 1.12, CY + dy * 1.12, 0.4 + 0.15 * i, 2.7, 1.5, km, seed=i * 2.9, rot=i * 40, tilt=tl)
    juliennes(CX, CY, 2.2, 5.6, 16, 99, length=0.9, w=0.05, pal=(0.60, 0.07, 0.01))
    petal(CX + 6.6, CY - 4.6, 0.6, 30, 1.5, 3)
    return L_


@frame
def jamun():
    L_ = sweet_setting()
    kansa_bowl(CX, CY)
    syr = pbr('syrup', (0.40, 0.17, 0.02), 0.03, 0, coat=0.5, transmission=0.3)
    disc('syrup', 6.4, 2.6, syr, CX, CY, seg=64, rings=6)
    gj = pbr('gulabjamun', (0.20, 0.06, 0.02), 0.22, 0, col2=(0.11, 0.03, 0.012), s2=40, bump=0.5, bump_scale=300, coat=0.7, coat_rough=0.08, sss=0.2)
    for i, (dx, dy) in enumerate([(-2.4, 0.6), (2.3, -0.7)]):
        o = rock('gj', 2.2, gj, seed=i * 3, squash=(1, 1, 0.95), rough=0.03)
        put(o, CX + dx, CY + dy, 3.6)
        juliennes(CX + dx, CY + dy, 5.72, 0.7, 5, 101 + i, length=0.5, w=0.14, pal=(0.25, 0.40, 0.07))
    return L_


# ───────────────────────── run ─────────────────────────
pool, flame = build_static()
STATICS = [o for o in scene.objects if o.type in ('MESH', 'CURVE') and o.name != 'cloth']
CUT = arg('cut')  # --cut 1: each frame's own things as a cut-out (transparent film, the cloth only catches shadows)
names = str(arg('frames', 'arrival'))
names = list(F.keys()) if names == 'all' else names.split(',')
done = []
for name in names:
    BUILDING_DYN = True
    DYN.clear()
    params = F[name]()
    BUILDING_DYN = False
    light(pool, flame, params.get('p', 1.0), params.get('f', 1.0), params.get('warm', 0.0))
    sprite = name == 'coveronly'
    catcher = CUT is not None and not sprite and name != 'clothonly'
    scene.render.film_transparent = sprite or catcher
    scene.render.image_settings.color_mode = 'RGBA' if (sprite or catcher) else 'RGB'
    bpy.data.objects['cloth'].is_shadow_catcher = catcher
    hide_statics = name == 'clothonly' or (catcher and name != 'statics')
    for o in STATICS:
        o.hide_render = hide_statics
    for o in scene.objects:
        if o.type in ('MESH', 'CURVE'):
            o.visible_camera = (not sprite) or (o in DYN)
    scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    done.append(scene.render.filepath)
    for o in list(DYN):
        bpy.data.objects.remove(o, do_unlink=True)
    DYN.clear()
    print('RENDERED', name)

# bloom on the flame and the hottest glints, then the read-out and contact sheets
try:
    from PIL import Image, ImageFilter
    tiles = []
    GRADED = os.path.join(OUT, 'graded')
    os.makedirs(GRADED, exist_ok=True)
    for f in done:
        src = Image.open(f)
        if src.mode == 'RGBA':
            src.save(os.path.join(GRADED, os.path.basename(f)))
            continue
        im = src.convert('RGB')
        a = np.asarray(im).astype(np.float32) / 255.0
        h, w = a.shape[:2]
        lum = a.max(axis=2)
        mask = np.clip((lum - 0.86) / 0.14, 0, 1)[..., None]
        hi = Image.fromarray((a * mask * 255).astype(np.uint8))
        b1 = np.asarray(hi.filter(ImageFilter.GaussianBlur(w * 0.006))).astype(np.float32) / 255.0
        b2 = np.asarray(hi.filter(ImageFilter.GaussianBlur(w * 0.028))).astype(np.float32) / 255.0
        out = 1.0 - (1.0 - a) * (1.0 - 0.45 * b1) * (1.0 - 0.6 * b2)
        im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
        im.save(os.path.join(GRADED, os.path.basename(f)))
        a = np.asarray(im).astype(np.float64)
        b = max(2, w // 40)
        edge = np.concatenate([a[:b].reshape(-1, 3), a[-b:].reshape(-1, 3), a[:, :b].reshape(-1, 3), a[:, -b:].reshape(-1, 3)])
        print('EDGE', os.path.basename(f), [round(x) for x in edge.mean(axis=0)])
        tiles.append(im)
    if arg('sheet') and tiles:
        tw = 800
        th = int(tw * tiles[0].height / tiles[0].width)
        for page in range(0, len(tiles), 6):
            part = tiles[page:page + 6]
            cols = 2 if len(part) > 1 else 1
            rows = (len(part) + cols - 1) // cols
            sheet = Image.new('RGB', (cols * tw, rows * th), (0, 0, 0))
            for i, im in enumerate(part):
                sheet.paste(im.resize((tw, th), Image.LANCZOS), ((i % cols) * tw, (i // cols) * th))
            sheet.save(os.path.join(OUT, 'sheet_%s_%d.jpg' % (str(arg('sheet')), page // 6)), quality=86)
except Exception as e:  # noqa
    import traceback
    traceback.print_exc()
