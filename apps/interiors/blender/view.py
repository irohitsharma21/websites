# What is outside Kamra's windows: one walled garden (Poly Haven "studio_garden", CC0), relit for three hours.
# material(time, yaw, lift) gives an emission that depends only on the direction you look, so it sits far behind the glass
# and slides past the frame the way a real view does.
import bpy, os, math
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
PANO = os.path.join(HERE, '..', 'assets-src', 'hdri', 'studio_garden.jpg')
Image.MAX_IMAGE_PIXELS = None


def plate(t):
    out = os.path.join(HERE, '..', 'assets-src', 'hdri', 'view_%s.png' % t)
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(__file__):
        return out
    im = Image.open(PANO).convert('RGB').resize((6144, 3072), Image.LANCZOS)
    a = (np.asarray(im).astype(np.float32) / 255.0) ** 2.2
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    lum = a.mean(axis=2)
    skyish = np.clip((a[..., 2] - a[..., 0] * 1.02) * 9, 0, 1) * np.clip((lum - 0.25) * 5, 0, 1) * (v < 0.47)
    skyish = np.maximum(skyish, np.clip((lum - 0.80) * 8, 0, 1) * (v < 0.36))
    sky = np.asarray(Image.fromarray((skyish * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[..., None] / 255.0
    if t == 'morning':      # low sun, thin mist, long warm light
        warm = (lum[..., None] * 0.2 + a * 0.8) * np.array([1.18, 0.96, 0.70], np.float32) * 0.92
        haze = np.clip(1 - np.abs(v - 0.47) / 0.17, 0, 1)[..., None] ** 1.5 * 0.13
        b = warm * (1 - haze) + np.array([1.0, 0.83, 0.58], np.float32) * haze
        skyc = np.array([1.0, 0.86, 0.66], np.float32) * (1 - v[..., None] * 0.3)
        b = b * (1 - sky) + (0.45 * b + 0.62 * skyc) * sky
        b *= 1.25
    elif t == 'noon':
        g = lum[..., None]
        b = (g * 0.24 + a * 0.76) ** 0.95 * 1.35
    else:                   # after dark: blue air, one lamp on the garden wall and one low among the pots
        grey = lum[..., None] * 0.55 + a * 0.45
        b = grey * np.array([0.050, 0.088, 0.190], np.float32)
        for (lu, lv, r, g) in LAMPS:
            du = np.minimum(np.abs(u - lu), 1 - np.abs(u - lu)) * 2
            d2 = (du ** 2 + (v - lv) ** 2) / (r * r)
            b += a * np.array([1.0, 0.50, 0.17], np.float32) * (g / (1 + 6 * d2) ** 1.7)[..., None] * (1 - sky)
            core = np.exp(-d2 * 900)[..., None]
            b += np.array([1.0, 0.72, 0.36], np.float32) * (core * 5 + np.exp(-d2 * 60)[..., None] * 0.35)
        dusk = np.array([0.022, 0.048, 0.150], np.float32) + np.array([0.13, 0.075, 0.085], np.float32) * np.clip((v[..., None] - 0.30) / 0.16, 0, 1) ** 2
        b = b * (1 - sky) + dusk * sky
    b = np.clip(b / 2.0, 0, 1) ** (1 / 2.2)
    Image.fromarray((b * 255 + 0.5).astype(np.uint8)).save(out)
    return out


# u, v on the panorama, reach, strength
LAMPS = [(0.094, 0.452, 0.085, 1.5), (0.205, 0.505, 0.055, 1.0), (0.335, 0.46, 0.08, 1.4), (0.42, 0.47, 0.07, 1.3)]
GAIN = {'morning': 2.0, 'noon': 2.6, 'evening': 2.0}


def material(t, yaw=0.0, lift=0.0, gain=1.0):
    """yaw in turns: which part of the garden this window looks at. lift tips the horizon (turns)."""
    m = bpy.data.materials.new('view_' + t)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    neg = nt.nodes.new('ShaderNodeVectorMath'); neg.operation = 'SCALE'; neg.inputs['Scale'].default_value = -1.0
    rot = nt.nodes.new('ShaderNodeVectorRotate'); rot.rotation_type = 'Z_AXIS'; rot.inputs['Angle'].default_value = yaw * 2 * math.pi
    add = nt.nodes.new('ShaderNodeVectorMath'); add.operation = 'ADD'; add.inputs[1].default_value = (0, 0, lift)
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(plate(t))
    env.interpolation = 'Cubic'
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = GAIN[t] * gain
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Incoming'], neg.inputs[0])
    nt.links.new(neg.outputs[0], rot.inputs['Vector'])
    nt.links.new(rot.outputs[0], add.inputs[0])
    nt.links.new(add.outputs[0], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], e.inputs['Color'])
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m
