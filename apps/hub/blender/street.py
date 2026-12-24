"""The street at blue hour: 21 narrow buildings, one per sample, seen side-on by an orthographic camera.

Run only through the queue:  node scripts/blender.mjs apps/hub/blender/street.py -- <args>
  --mode layout                          write blender/layout.json (tile bounds), render nothing
  --mode render --lights off|on --x0 0 --x1 15 [--scale 0.25] [--samples 96] --out <png>
  --mode fg --out <dir> [--scale 0.25]   foreground sprites (lamp post, tree, pole, cycle …)
Both light passes use the same camera and resolution, so they align to the pixel.
"""
import bpy, sys, os, json, math, random

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import box, cyl, sphere, torus, prism, quad, arch_spandrel, arch_band, half_disc, pr, plaster, glass, ground, stripes, area, point, spot, text, wire, sag

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    if '--' + name in argv:
        i = argv.index('--' + name)
        return argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else True
    return default


MODE = arg('mode', 'render')
LIGHTS = arg('lights', 'on')
SCALE = float(arg('scale', 1))
SAMPLES = int(arg('samples', 96))
ONLY = arg('only')  # comma list of slugs: build only these (quick tests)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('FREELANCE_ROOT', os.path.abspath(os.path.join(HERE, '../../..')))
BRANDS = json.load(open(os.path.join(ROOT, 'docs/brands.json')))


def brand(slug):
    return BRANDS[slug]['name']


# ───────────────────────── frame of the picture ─────────────────────────
PPM = 400 / 3  # pixels per metre at full size: 3 m = 400 px
PITCH = math.radians(12)
SMIN, SMAX = -1.4, 9.4  # screen-space vertical range in metres → 1440 px tall
PIER, WT, YB = 0.30, 0.30, 3.6
FLOOR, LINTEL, SIGN_TOP = 0.45, 3.4, 4.3
GY = 0.14  # glazing plane

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
lib.set_on(1.0 if LIGHTS == 'on' else 0.0)
COL = bpy.data.collections.new('street')
scene.collection.children.link(COL)
FG = bpy.data.collections.new('fg')
scene.collection.children.link(FG)
MAIN = lib.Batch(COL, 'm')
FGB = lib.Batch(FG, 'f')
lib.use(MAIN)


def hx(h):
    h = h.lstrip('#')
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


WARM = (1.0, 0.62, 0.30)
SOFT = (1.0, 0.80, 0.56)
NEUT = (1.0, 0.90, 0.76)
COOL = (0.80, 0.91, 1.0)

STONE = plaster(hx('#8C877E'), rough=0.85, stain=0.7)
STONE_L = plaster(hx('#B9B2A4'), rough=0.85, stain=0.6)
DARK = pr(hx('#17181C'), rough=0.45)
DARKROOM = pr((0.012, 0.014, 0.02), rough=0.3)
IRON = pr(hx('#24262B'), rough=0.4, metal=0.85)
STEEL = pr(hx('#9CA3AA'), rough=0.3, metal=1.0)
CHROME = pr((0.82, 0.83, 0.85), rough=0.12, metal=1.0)
BRASS = pr(hx('#C99A3C'), rough=0.3, metal=1.0)
GOLD = pr(hx('#E0B24C'), rough=0.2, metal=1.0)
GILT = pr(hx('#E9BE5A'), rough=0.45, emit=hx('#FFD27A'), es=3.2)
WOOD_D = pr(hx('#3F2616'), rough=0.5, bump=0.12, bscale=90)
WOOD_M = pr(hx('#7A4E2C'), rough=0.5, bump=0.1, bscale=90)
WOOD_L = pr(hx('#B98A57'), rough=0.55, bump=0.08, bscale=90)
WHITE = pr(hx('#EFEDE7'), rough=0.6)
CEIL = pr(hx('#DDDAD2'), rough=0.9)
BLACK = pr((0.01, 0.01, 0.012), rough=0.5)
RUBBER = pr((0.015, 0.015, 0.017), rough=0.75, bump=0.2, bscale=120)
GLASS = glass()
GLASS_W = glass(tint=(0.82, 0.88, 0.92), refl=0.16)
ROOFM = pr(hx('#4B4A48'), rough=0.9, bump=0.3)
LEAF = pr(hx('#2E5A2B'), rough=0.7, bump=0.4, bscale=14)
LEAF2 = pr(hx('#3E6F31'), rough=0.7, bump=0.4, bscale=14)
TERRA = pr(hx('#A4553A'), rough=0.8)
CARD = pr(hx('#B08A5B'), rough=0.85)


def em(col, es, always=False, base=None, rough=0.5):
    """Something that glows in the lights-on pass and is an ordinary surface otherwise."""
    return pr(base if base is not None else tuple(c * 0.55 for c in col), rough=rough, emit=col, es=es, always=always)


class C:
    def __init__(s, slug, x0, w):
        s.slug, s.x0, s.w = slug, x0, w
        s.x1 = x0 + w
        s.a, s.b = x0 + PIER, s.x1 - PIER
        s.W = s.b - s.a
        s.xc = (s.a + s.b) / 2
        s.rnd = random.Random(slug)

    def X(s, t):
        return s.a + t * s.W


# ───────────────────────── building parts ─────────────────────────
def base(c, wall, top, floorm, backm, plinthm=None, band=True, step=None, ceil=3.5, stepw=1.8):
    box(c.x0, c.a, 0, YB + 0.12, 0, top, wall)
    box(c.b, c.x1, 0, YB + 0.12, 0, top, wall)
    if band:
        box(c.a, c.b, 0, WT, LINTEL, SIGN_TOP, wall)
    pm = plinthm or STONE
    box(c.x0, c.x1, -0.5, 0.0, 0.15, FLOOR, pm)
    box(c.x0, c.x1, -0.53, -0.5, FLOOR - 0.06, FLOOR, STONE_L)
    box(c.a, c.b, 0.0, YB, 0.15, FLOOR, floorm)
    sx = c.xc if step is None else step
    box(sx - stepw / 2, sx + stepw / 2, -0.82, -0.5, 0.15, 0.30, pm)
    box(c.a, c.b, YB, YB + 0.12, FLOOR, ceil + 0.1, backm)
    box(c.a, c.b, WT, YB, ceil, ceil + 0.1, CEIL)


def roof(c, z):
    box(c.x0, c.x1, 0.0, YB + 0.12, z - 0.15, z, ROOFM)


def lights(c, col, power=220, n=2, spill=70, tubes=True, y=1.5, ceil=3.5, es=9):
    for i in range(n):
        x = c.a + c.W * (i + 0.5) / n
        area((x, y, ceil - 0.04), min(1.4, c.W / n * 0.7), 0.3, power, col)
        if tubes:
            box(x - 0.6, x + 0.6, y - 0.03, y + 0.03, ceil - 0.07, ceil - 0.03, em(col, es, base=(0.8, 0.8, 0.8)))
    if spill:
        area((c.xc, -0.06, 2.5), c.W * 0.8, 1.3, spill, col, rot=(math.radians(-60), 0, 0))


def sf_glass(c, frame, door='r', kick=0.32, kickm=None, transom=2.72, doorw=1.0, a=None, b=None, mull=1.5, handle=None):
    a = c.a if a is None else a
    b = c.b if b is None else b
    t = 0.06
    top = transom if transom else LINTEL
    box(a, b, GY, GY + 0.012, FLOOR, LINTEL, GLASS)
    box(a, a + t, GY - 0.05, GY + 0.05, FLOOR, LINTEL, frame)
    box(b - t, b, GY - 0.05, GY + 0.05, FLOOR, LINTEL, frame)
    box(a, b, GY - 0.05, GY + 0.05, LINTEL - t, LINTEL, frame)
    if transom:
        box(a, b, GY - 0.05, GY + 0.05, transom, transom + t, frame)
    if door == 'r':
        d0, d1 = b - doorw - t, b - t
    elif door == 'l':
        d0, d1 = a + t, a + t + doorw
    elif door == 'c':
        d0, d1 = (a + b) / 2 - doorw / 2, (a + b) / 2 + doorw / 2
    else:
        d0 = d1 = None
    segs = [(a + t, b - t)]
    if d0 is not None:
        for x in (d0, d1):
            box(x - t / 2, x + t / 2, GY - 0.05, GY + 0.05, FLOOR, top, frame)
        box(d0, d1, GY - 0.03, GY + 0.03, FLOOR, FLOOR + 0.1, frame)
        hxp = d0 + 0.13 if door != 'l' else d1 - 0.13
        cyl((hxp, GY - 0.09, FLOOR + 0.8), 0.017, 0.55, handle or CHROME, n=8)
        segs = [(a + t, d0 - t / 2), (d1 + t / 2, b - t)]
    for s0, s1 in segs:
        if s1 - s0 < 0.25:
            continue
        if kick:
            box(s0, s1, GY - 0.06, GY + 0.06, FLOOR, FLOOR + kick, kickm or frame)
        n = int((s1 - s0) / mull)
        for i in range(1, n + 1):
            xm = s0 + (s1 - s0) * i / (n + 1)
            box(xm - t / 2, xm + t / 2, GY - 0.05, GY + 0.05, FLOOR, top, frame)
    return d0, d1


def sf_open(c, housing=None):
    m = housing or STEEL
    box(c.a, c.b, -0.08, 0.26, LINTEL - 0.34, LINTEL, m)
    for i in range(7):
        box(c.a, c.b, -0.095, -0.08, LINTEL - 0.33 + i * 0.047, LINTEL - 0.31 + i * 0.047, IRON)
    box(c.a, c.a + 0.07, -0.02, 0.1, FLOOR, LINTEL, m)
    box(c.b - 0.07, c.b, -0.02, 0.1, FLOOR, LINTEL, m)


def sf_arches(c, wall, n=3, frame=None, door=1, pw=0.34, crown=LINTEL - 0.14, band=None, kickm=None):
    aw = (c.W - (n - 1) * pw) / n
    r = aw / 2
    zs = crown - r
    out = []
    for i in range(n):
        xa = c.a + i * (aw + pw)
        xc = xa + r
        out.append((xa, xa + aw))
        arch_spandrel(xc, zs, r, LINTEL, 0, WT, wall)
        if band:
            arch_band(xc, zs, r, r + 0.1, -0.035, 0.02, band)
        box(xa, xa + aw, GY, GY + 0.012, FLOOR, crown, GLASS)
        if frame:
            box(xa, xa + 0.05, GY - 0.04, GY + 0.04, FLOOR, zs, frame)
            box(xa + aw - 0.05, xa + aw, GY - 0.04, GY + 0.04, FLOOR, zs, frame)
            box(xa, xa + aw, GY - 0.04, GY + 0.04, zs - 0.03, zs + 0.03, frame)
            arch_band(xc, zs, r - 0.055, r, GY - 0.04, GY + 0.04, frame)
            for ang in (60, 90, 120):
                t = math.radians(ang)
                quad((xc - 0.012, GY - 0.02, zs), (xc + 0.012, GY - 0.02, zs), (xc + (r - 0.03) * math.cos(t) + 0.012, GY - 0.02, zs + (r - 0.03) * math.sin(t)), (xc + (r - 0.03) * math.cos(t) - 0.012, GY - 0.02, zs + (r - 0.03) * math.sin(t)), frame)
            if i == door:
                box(xc - 0.03, xc + 0.03, GY - 0.04, GY + 0.04, FLOOR, zs, frame)
                for sx in (-0.1, 0.1):
                    cyl((xc + sx, GY - 0.08, FLOOR + 0.85), 0.015, 0.4, BRASS, n=8)
            else:
                box(xa + 0.05, xa + aw - 0.05, GY - 0.05, GY + 0.05, FLOOR, FLOOR + 0.42, kickm or frame)
        if i < n - 1:
            box(xa + aw, xa + aw + pw, 0, WT, FLOOR, LINTEL, wall)
    return out


def gooseneck(x, z, col=WARM, power=18, m=None):
    m = m or IRON
    cyl((x, -0.5, z + 0.2), 0.012, 0.5, m, axis='y', n=6)
    cyl((x, -0.5, z + 0.07), 0.1, 0.13, m, r2=0.03, n=12)
    sphere((x, -0.5, z + 0.07), 0.035, em(col, 30, base=(0.9, 0.9, 0.8)), n=8)
    spot((x, -0.5, z + 0.05), power, col, (math.radians(50), 0, 0), size=1.5, blend=0.7)


def sign(c, name, fontn, boardm, letterm, size=0.42, sub=None, subfont='Poppins-Medium', subm=None, z0=3.5, z1=4.22, inset=0.16,
         lamps=0, lampcol=SOFT, spacing=1.0, frame=None, lamppower=18, up=0.0):
    a, b = c.a + inset, c.b - inset
    y = -0.07
    if boardm:
        box(a, b, y, 0.0, z0, z1, boardm)
    if frame:
        t = 0.035
        box(a, b, y - 0.02, y, z0, z0 + t, frame)
        box(a, b, y - 0.02, y, z1 - t, z1, frame)
        box(a, a + t, y - 0.02, y, z0, z1, frame)
        box(b - t, b, y - 0.02, y, z0, z1, frame)
    zc = (z0 + z1) / 2 + (0.1 if sub else 0) + up
    text(name, c.xc, zc, y - 0.014, size, fontn, letterm, maxw=(b - a) - 0.45, spacing=spacing)
    if sub:
        text(sub, c.xc, z0 + 0.15, y - 0.014, size * 0.3, subfont, subm or letterm, maxw=(b - a) - 0.5, spacing=1.12, extrude=0.006)
    for i in range(lamps):
        gooseneck(a + (b - a) * (i + 0.5) / lamps, z1, lampcol, lamppower)


def window(x, zs, w, h, wallm, frame=None, lit=None, es=3.0, shutters=None, sill=True, chajja=False, grille=False, arch=False, cross=True, curtain=None):
    x0, x1, zh = x - w / 2, x + w / 2, zs + h
    if lit:
        box(x0, x1, 0.22, 0.24, zs, zh, pr(lit, rough=0.9, emit=lit, es=es, always=True))
        if curtain:
            cw = w * 0.27
            cm = pr(curtain, rough=0.9, emit=curtain, es=es * 0.3, always=True)
            box(x0, x0 + cw, 0.19, 0.2, zs, zh, cm)
            box(x1 - cw, x1, 0.19, 0.2, zs, zh, cm)
    else:
        box(x0, x1, 0.22, 0.24, zs, zh, DARKROOM)
    box(x0, x1, 0.12, 0.13, zs, zh, GLASS_W)
    f = frame or WOOD_D
    t = 0.055
    box(x0, x0 + t, 0.05, 0.15, zs, zh, f)
    box(x1 - t, x1, 0.05, 0.15, zs, zh, f)
    box(x0, x1, 0.05, 0.15, zs, zs + t, f)
    box(x0, x1, 0.05, 0.15, zh - t, zh, f)
    if cross:
        box(x - 0.02, x + 0.02, 0.06, 0.14, zs, zh, f)
        box(x0, x1, 0.06, 0.14, zs + h * 0.62, zs + h * 0.62 + 0.04, f)
    if arch:
        arch_spandrel(x, zh - w / 2, w / 2, zh, 0.0, 0.17, wallm)
    if shutters:
        sw = w / 2 - 0.02
        for s0 in (x0 - sw - 0.03, x1 + 0.03):
            box(s0, s0 + sw, -0.035, 0, zs, zh, shutters)
            for i in range(1, int(h / 0.16)):
                box(s0 + 0.04, s0 + sw - 0.04, -0.042, -0.035, zs + i * 0.16, zs + i * 0.16 + 0.03, DARK)
    if sill:
        box(x0 - 0.08, x1 + 0.08, -0.1, 0.06, zs - 0.07, zs, STONE_L)
    if chajja:
        box(x0 - 0.18, x1 + 0.18, -0.42, 0, zh + 0.08, zh + 0.15, wallm)
    if grille:
        n = int(w / 0.11)
        for i in range(n):
            cyl((x0 + (i + 0.5) * w / n, 0.03, zs), 0.008, h, IRON, n=6)
        box(x0, x1, 0.02, 0.04, zs + h * 0.5, zs + h * 0.5 + 0.02, IRON)


def upper(c, wall, z0, z1, wins, zs, h, **kw):
    zh = zs + h
    box(c.a, c.b, 0, WT, z0, zs, wall)
    box(c.a, c.b, 0, WT, zh, z1, wall)
    prev = c.a
    for w in sorted(wins, key=lambda w: w['x']):
        l, r = w['x'] - w['w'] / 2, w['x'] + w['w'] / 2
        box(prev, l, 0, WT, zs, zh, wall)
        prev = r
        opts = dict(kw)
        opts.update({k: v for k, v in w.items() if k not in ('x', 'w')})
        window(w['x'], zs, w['w'], h, wall, **opts)
    box(prev, c.b, 0, WT, zs, zh, wall)


def cornice(c, z, m, proj=0.16, h=0.16):
    box(c.x0, c.x1, -proj, 0.02, z, z + h, m)
    box(c.x0, c.x1, -proj * 0.5, 0.02, z - h * 0.6, z, m)


def coping(c, z, m=None):
    box(c.x0, c.x1, -0.05, WT + 0.02, z - 0.1, z, m or STONE_L)


def balustrade(c, z0, h, m, n=None):
    box(c.x0, c.x1, 0, 0.22, z0, z0 + 0.12, m)
    box(c.x0, c.x1, -0.03, 0.25, z0 + h - 0.1, z0 + h, m)
    n = n or int(c.w / 0.24)
    for i in range(n):
        cyl((c.x0 + (i + 0.5) * c.w / n, 0.11, z0 + 0.12), 0.055, h - 0.22, m, n=8, r2=0.035)
    for xp in (c.x0, c.x1 - 0.26):
        box(xp, xp + 0.26, -0.04, 0.27, z0, z0 + h + 0.1, m)


def jali(c, z0, h, m, cell=0.2):
    """Parapet with a pierced screen."""
    box(c.x0, c.x1, 0, 0.2, z0, z0 + 0.14, m)
    box(c.x0, c.x1, -0.02, 0.22, z0 + h - 0.1, z0 + h, m)
    n = int(c.w / cell)
    for i in range(n + 1):
        xb = c.x0 + i * c.w / n
        box(xb - 0.025, xb + 0.025, 0.05, 0.15, z0 + 0.14, z0 + h - 0.1, m)
    for j in range(1, int((h - 0.24) / cell) + 1):
        zb = z0 + 0.14 + j * cell
        if zb < z0 + h - 0.14:
            box(c.x0, c.x1, 0.05, 0.15, zb - 0.02, zb + 0.02, m)


def tank(x, z, y=1.8, r=0.5, m=None):
    m = m or pr((0.02, 0.02, 0.022), rough=0.45)
    for dx, dy in ((-0.3, -0.3), (0.3, -0.3), (-0.3, 0.3), (0.3, 0.3)):
        box(x + dx - 0.03, x + dx + 0.03, y + dy - 0.03, y + dy + 0.03, z, z + 0.4, IRON)
    cyl((x, y, z + 0.4), r, r * 1.9, m, n=20)
    cyl((x, y, z + 0.4 + r * 1.9), r, 0.2, m, n=20, r2=0.18)
    cyl((x, y, z + 0.6 + r * 1.9), 0.18, 0.06, m, n=12)


def ac_unit(x, z):
    m = pr(hx('#CFCFC8'), rough=0.5)
    box(x - 0.42, x + 0.42, -0.34, 0, z, z + 0.58, m)
    cyl((x - 0.1, -0.36, z + 0.29), 0.21, 0.02, DARK, axis='y', n=18)
    box(x - 0.36, x + 0.36, -0.3, 0, z - 0.06, z, IRON)


def pipe(x, z0, z1, m=None):
    cyl((x, -0.05, z0), 0.04, z1 - z0, m or pr(hx('#6E6A63'), rough=0.6), n=8)


def plant(x, y, z, s=1.0, pot=None, leaf=None):
    cyl((x, y, z), 0.13 * s, 0.26 * s, pot or TERRA, r2=0.17 * s, n=12)
    lf = leaf or LEAF
    for dx, dz, r in ((0, 0.42, 0.2), (-0.12, 0.34, 0.15), (0.13, 0.36, 0.16), (0.02, 0.58, 0.14)):
        sphere((x + dx * s, y, z + dz * s), r * s, lf, n=8)


def pendant(x, y, z, col=WARM, power=14, shade=None, kind='cone', r=0.16, ceil=3.5, bulb=40, always=False):
    cyl((x, y, z), 0.006, ceil - z, DARK, n=5)
    sm = shade or BRASS
    if kind == 'cone':
        cyl((x, y, z - r * 0.9), r, r * 0.9, sm, r2=0.03, n=16)
    elif kind == 'drum':
        cyl((x, y, z - r * 1.1), r, r * 1.1, sm, n=16)
    elif kind == 'globe':
        sphere((x, y, z - r), r, sm, n=12)
    if kind != 'globe':
        sphere((x, y, z - r * 0.85), r * 0.33, pr((0.9, 0.85, 0.7), emit=col, es=bulb, always=always), n=8)
    point((x, y, z - r * 0.9), power, col, r=0.05, always=always)


def table(x, y, r, h, top, z=FLOOR, leg=None):
    cyl((x, y, z + h - 0.04), r, 0.04, top, n=20)
    cyl((x, y, z), 0.04, h - 0.04, leg or IRON, n=8)
    cyl((x, y, z), r * 0.5, 0.03, leg or IRON, n=14)


def chair(x, y, m, z=FLOOR, back=True, w=0.42):
    box(x - w / 2, x + w / 2, y - w / 2, y + w / 2, z + 0.42, z + 0.47, m)
    for dx in (-1, 1):
        for dy in (-1, 1):
            box(x + dx * (w / 2 - 0.03) - 0.018, x + dx * (w / 2 - 0.03) + 0.018, y + dy * (w / 2 - 0.03) - 0.018, y + dy * (w / 2 - 0.03) + 0.018, z, z + 0.42, m)
    if back:
        box(x - w / 2, x + w / 2, y + w / 2 - 0.04, y + w / 2, z + 0.47, z + 0.92, m)


def shelf_books(x0, x1, y, z, rnd, pal, h=0.3, fill=0.96):
    x = x0
    while x < x1 - 0.03:
        w = rnd.uniform(0.035, 0.07)
        if rnd.random() < fill:
            hh = h * rnd.uniform(0.78, 1.0)
            box(x, min(x1, x + w - 0.004), y - 0.2, y, z, z + hh, rnd.choice(pal))
        x += w


def framed(x, z, w, h, y, fill, frame=None, t=0.035):
    box(x - w / 2 - t, x + w / 2 + t, y - 0.04, y, z - t, z + h + t, frame or DARK)
    box(x - w / 2, x + w / 2, y - 0.05, y - 0.04, z, z + h, fill)


def monitor(x, y, z, w, h, screen):
    box(x - w / 2, x + w / 2, y, y + 0.03, z + 0.12, z + 0.12 + h, DARK)
    box(x - w / 2 + 0.015, x + w / 2 - 0.015, y - 0.004, y, z + 0.135, z + 0.105 + h, screen)
    box(x - 0.03, x + 0.03, y + 0.01, y + 0.04, z, z + 0.14, DARK)
    box(x - 0.12, x + 0.12, y - 0.05, y + 0.1, z, z + 0.015, DARK)


def desk(x0, x1, y0, y1, z, top, h=0.74, front=None):
    box(x0, x1, y0, y1, z + h - 0.04, z + h, top)
    if front:
        box(x0, x1, y0, y0 + 0.03, z, z + h - 0.04, front)
    else:
        for x in (x0 + 0.04, x1 - 0.08):
            box(x, x + 0.04, y0 + 0.04, y1 - 0.04, z, z + h - 0.04, IRON)


def awning(c, z, proj, drop, c1, c2, n=None, a=None, b=None, valance=0.22):
    a = c.a - 0.1 if a is None else a
    b = c.b + 0.1 if b is None else b
    n = n or int((b - a) / 0.38)
    m1, m2 = pr(c1, rough=0.8), pr(c2, rough=0.8)
    for i in range(n):
        x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n
        m = m1 if i % 2 == 0 else m2
        quad((x0, -proj, z - drop), (x1, -proj, z - drop), (x1, 0, z), (x0, 0, z), m)
        quad((x0, 0, z - 0.02), (x1, 0, z - 0.02), (x1, -proj, z - drop - 0.02), (x0, -proj, z - drop - 0.02), m)
        if valance:
            box(x0, x1, -proj - 0.01, -proj, z - drop - valance, z - drop, m)
    for x in (a, b):
        cyl((x, -proj, z - drop), 0.012, proj, IRON, axis='y', n=6)


# ───────────────────────── the 21 buildings ─────────────────────────
def b_restaurant(c):
    wall = plaster(hx('#C78E72'), stain=0.55)
    trim = plaster(hx('#E7D8C2'), stain=0.4)
    green = pr(hx('#0F4C45'), rough=0.55)
    top = 8.3
    base(c, wall, top, pr(hx('#2A2420'), rough=0.25), pr(hx('#12443E'), rough=0.7))
    sf_arches(c, wall, n=3, frame=pr(hx('#0D3B36'), rough=0.4), band=trim, kickm=green)
    sign(c, brand('restaurant'), 'YesevaOne-Regular', green, GILT, size=0.5, sub='North Indian dining', subm=GILT, lamps=3, frame=BRASS)
    lights(c, WARM, power=90, n=2, tubes=False, spill=55)
    # tables with white cloths and brass covers
    for tx, ty in ((0.2, 1.0), (0.52, 1.9), (0.83, 1.05)):
        x = c.X(tx)
        cyl((x, ty, FLOOR), 0.46, 0.74, WHITE, n=20, r2=0.5)
        sphere((x, ty, FLOOR + 0.76), 0.16, GOLD, n=14, half=True)
        sphere((x, ty, FLOOR + 0.93), 0.025, GOLD, n=6)
        pendant(x, ty, 2.55, WARM, power=22, shade=BRASS, kind='cone', r=0.2)
        chair(x - 0.62, ty + 0.1, WOOD_D, back=False)
        chair(x + 0.62, ty + 0.1, WOOD_D, back=False)
    # brass-framed niches on the back wall
    for t in (0.18, 0.5, 0.82):
        x = c.X(t)
        box(x - 0.36, x + 0.36, YB - 0.03, YB, FLOOR + 0.9, FLOOR + 1.75, BRASS)
        box(x - 0.32, x + 0.32, YB - 0.04, YB - 0.03, FLOOR + 0.94, FLOOR + 1.71, em(WARM, 2.2, base=hx('#B98A4A')))
        half_disc(x, FLOOR + 1.75, 0.36, YB - 0.03, BRASS)
    # first floor: jharokha between two shuttered windows
    z1 = SIGN_TOP
    upper(c, wall, z1, top - 0.9, [dict(x=c.X(0.13), w=0.75), dict(x=c.X(0.87), w=0.75, lit=hx('#FFC98A'), curtain=hx('#B5533C'))], z1 + 0.95, 1.5,
          shutters=pr(hx('#2E5C57'), rough=0.6), arch=True, frame=WOOD_D)
    jx0, jx1 = c.X(0.3), c.X(0.7)
    box(jx0, jx1, -0.55, 0, z1 + 0.55, z1 + 0.75, trim)
    for bx in (jx0 + 0.12, c.xc, jx1 - 0.12):
        prism([(bx - 0.06, z1 + 0.2), (bx + 0.06, z1 + 0.2), (bx + 0.06, z1 + 0.55), (bx - 0.06, z1 + 0.55)], -0.4, 0, trim)
    box(jx0, jx1, -0.5, -0.42, z1 + 0.75, z1 + 2.65, trim)
    nA = 3
    aw = (jx1 - jx0 - 0.2) / nA
    for i in range(nA):
        xa = jx0 + 0.1 + i * aw + aw / 2
        box(xa - aw / 2 + 0.06, xa + aw / 2 - 0.06, -0.52, -0.5, z1 + 1.0, z1 + 2.0, pr(hx('#FFC98A'), emit=hx('#FFC98A'), es=2.6, always=True))
        arch_spandrel(xa, z1 + 2.0 - (aw / 2 - 0.06), aw / 2 - 0.06, z1 + 2.05, -0.53, -0.5, trim)
        for k in range(4):
            box(xa - aw / 2 + 0.06, xa + aw / 2 - 0.06, -0.535, -0.52, z1 + 1.0 + k * 0.09, z1 + 1.03 + k * 0.09, trim)
    box(jx0 - 0.1, jx1 + 0.1, -0.68, 0, z1 + 2.65, z1 + 2.75, trim)
    sphere((c.xc, -0.25, z1 + 2.75), 0.45, pr(hx('#B9624A'), rough=0.6), n=16, sc=(1.75, 0.7, 0.75), half=True)
    cornice(c, top - 0.9, trim)
    balustrade(c, top - 0.75, 0.75, trim)
    roof(c, top - 0.8)


def b_store(c):
    wall = plaster(hx('#D9CFBE'), stain=0.6)
    plum = pr(hx('#3B2F4A'), rough=0.7)
    top = 7.9
    base(c, wall, top, pr(hx('#5A4636'), rough=0.35), pr(hx('#33283F'), rough=0.8))
    sf_glass(c, pr(hx('#221A2B'), rough=0.4), door='r', kick=0.22, transom=None, mull=9)
    sign(c, brand('store'), 'Pacifico-Regular', plum, em(hx('#FFC533'), 9), size=0.54, sub='lamps, made in Moradabad', subfont='Poppins-Medium', subm=em(hx('#FFE2A0'), 2.5), up=0.02)
    lights(c, WARM, power=30, n=2, tubes=False, spill=70)
    kinds = ['cone', 'globe', 'drum', 'cone', 'globe', 'drum', 'cone', 'globe']
    shades = [BRASS, pr((1, 0.85, 0.6), emit=(1.0, 0.6, 0.25), es=7, rough=0.4), pr(hx('#E8DCC0'), emit=(1.0, 0.7, 0.4), es=3, rough=0.9), pr(hx('#8B2E2A'), rough=0.5), pr((1, 0.9, 0.7), emit=(1.0, 0.72, 0.38), es=6), pr(hx('#C9B38A'), emit=(1.0, 0.66, 0.3), es=2.5, rough=0.9), pr(hx('#1F4D4A'), rough=0.4), pr((1, 0.85, 0.6), emit=(1.0, 0.55, 0.2), es=8)]
    zs = [2.75, 2.2, 2.55, 1.95, 2.65, 2.3, 2.85, 2.05]
    for i in range(8):
        x = c.X(0.07 + i * 0.105)
        y = 0.55 + (i % 3) * 0.55
        pendant(x, y, zs[i], WARM, power=9, shade=shades[i], kind=kinds[i], r=0.13 + 0.03 * (i % 3))
    # console with two table lamps and a floor lamp
    box(c.X(0.08), c.X(0.5), 2.6, 3.1, FLOOR, FLOOR + 0.7, WOOD_D)
    for t in (0.16, 0.4):
        x = c.X(t)
        cyl((x, 2.85, FLOOR + 0.7), 0.05, 0.3, BRASS, n=10)
        cyl((x, 2.85, FLOOR + 1.0), 0.17, 0.24, pr(hx('#F1DFB8'), emit=(1.0, 0.68, 0.36), es=4.5, rough=0.9), r2=0.11, n=16)
        point((x, 2.85, FLOOR + 1.1), 8, WARM)
    fx = c.X(0.66)
    cyl((fx, 2.7, FLOOR), 0.02, 1.55, BRASS, n=8)
    cyl((fx, 2.7, FLOOR), 0.16, 0.03, BRASS, n=14)
    cyl((fx, 2.7, FLOOR + 1.5), 0.24, 0.32, pr(hx('#F1DFB8'), emit=(1.0, 0.68, 0.36), es=4, rough=0.9), r2=0.16, n=16)
    point((fx, 2.7, FLOOR + 1.6), 12, WARM)
    upper(c, wall, SIGN_TOP, top - 0.9, [dict(x=c.X(0.25), w=1.0), dict(x=c.X(0.75), w=1.0)], SIGN_TOP + 0.9, 1.55, shutters=pr(hx('#6E5A7E'), rough=0.6), chajja=True, frame=WHITE)
    ac_unit(c.X(0.5), SIGN_TOP + 1.2)
    coping(c, top)
    cornice(c, top - 0.95, wall, proj=0.1, h=0.1)
    roof(c, top - 0.85)
    tank(c.X(0.3), top - 0.85)


def b_lawfirm(c):
    wall = plaster(hx('#A39C8F'), stain=0.75, joints=(0.9, 0.38))
    trim = plaster(hx('#C9C2B4'), stain=0.5)
    top = 8.95
    base(c, wall, top, pr(hx('#3A2A20'), rough=0.3), pr(hx('#5C1420'), rough=0.8), band=True)
    # solid ground floor: panelled door + one tall window onto the library
    dx0, dx1 = c.X(0.08), c.X(0.08) + 1.3
    wx0, wx1 = c.X(0.44), c.X(0.95)
    box(c.a, dx0, 0, WT, FLOOR, LINTEL, wall)
    box(dx1, wx0, 0, WT, FLOOR, LINTEL, wall)
    box(wx1, c.b, 0, WT, FLOOR, LINTEL, wall)
    box(dx0, dx1, 0, WT, 2.75, LINTEL, wall)
    box(wx0, wx1, 0, WT, FLOOR, FLOOR + 0.75, wall)
    box(wx0, wx1, 0, WT, 2.95, LINTEL, wall)
    # door
    door = pr(hx('#2A1710'), rough=0.35, coat=0.4)
    box(dx0, dx1, 0.1, 0.16, FLOOR, 2.75, door)
    xm = (dx0 + dx1) / 2
    box(xm - 0.012, xm + 0.012, 0.09, 0.1, FLOOR, 2.3, BLACK)
    for px in (dx0 + 0.1, xm + 0.06):
        for pz, ph in ((FLOOR + 0.15, 0.7), (FLOOR + 1.0, 0.85)):
            box(px, px + 0.49, 0.085, 0.1, pz, pz + ph, pr(hx('#3A2217'), rough=0.3, coat=0.4))
    box(dx0, dx1, 0.09, 0.1, 2.3, 2.34, door)
    box(dx0 + 0.08, dx1 - 0.08, 0.1, 0.11, 2.38, 2.7, em(SOFT, 2.5, base=hx('#806040')))
    for sx in (-0.09, 0.09):
        sphere((xm + sx, 0.05, FLOOR + 1.05), 0.035, BRASS, n=8)
    box(dx0 - 0.1, dx1 + 0.1, -0.08, 0.02, 2.75, 2.87, trim)
    # brass plate
    px = dx1 + 0.16
    box(px, px + 0.62, -0.02, 0, 1.55, 1.98, BRASS)
    text('RK&B', px + 0.31, 1.82, -0.024, 0.13, 'Marcellus-Regular', BLACK, extrude=0.002)
    text('Advocates', px + 0.31, 1.64, -0.024, 0.065, 'Marcellus-Regular', BLACK, extrude=0.002)
    spot((px + 0.31, -0.3, 2.3), 6, SOFT, (math.radians(35), 0, 0), size=0.9)
    # lantern over the door
    cyl((xm, -0.25, 2.98), 0.01, 0.25, IRON, axis='y', n=6)
    box(xm - 0.09, xm + 0.09, -0.34, -0.16, 2.95, 3.22, em(SOFT, 14, base=(0.8, 0.75, 0.6)))
    box(xm - 0.11, xm + 0.11, -0.36, -0.14, 3.22, 3.26, IRON)
    point((xm, -0.3, 2.9), 26, SOFT)
    # window + library
    box(wx0, wx1, GY, GY + 0.012, FLOOR + 0.75, 2.95, GLASS)
    fr = pr(hx('#1E1A17'), rough=0.4)
    for x in (wx0, (wx0 + wx1) / 2 - 0.025, wx1 - 0.05):
        box(x, x + 0.05, GY - 0.05, GY + 0.05, FLOOR + 0.75, 2.95, fr)
    for z in (FLOOR + 0.75, 1.9, 2.9):
        box(wx0, wx1, GY - 0.05, GY + 0.05, z, z + 0.05, fr)
    box(wx0 - 0.1, wx1 + 0.1, -0.12, 0.05, FLOOR + 0.67, FLOOR + 0.75, trim)
    pal = [pr(hx(h), rough=0.5) for h in ('#6B0F1A', '#7A1C24', '#2A2A2E', '#B08D57', '#3B4A3A', '#8A6A3A', '#5A1018')]
    for k in range(4):
        z = FLOOR + 0.55 + k * 0.5
        box(wx0 - 0.3, wx1 + 0.1, YB - 0.3, YB, z - 0.04, z, WOOD_D)
        shelf_books(wx0 - 0.25, wx1 + 0.05, YB - 0.04, z, c.rnd, pal, h=0.36)
    desk(c.X(0.5), c.X(0.86), 1.4, 2.1, FLOOR, pr(hx('#3A2217'), rough=0.3, coat=0.3), front=WOOD_D)
    lx = c.X(0.62)
    cyl((lx, 1.7, FLOOR + 0.74), 0.06, 0.02, BRASS, n=12)
    cyl((lx, 1.7, FLOOR + 0.74), 0.012, 0.3, BRASS, n=6)
    cyl((lx - 0.14, 1.7, FLOOR + 1.06), 0.07, 0.28, em(hx('#2FA36B'), 5, base=hx('#1F6B48')), axis='x', n=12)
    point((lx, 1.6, FLOOR + 0.98), 10, SOFT)
    lights(c, SOFT, power=60, n=1, tubes=False, spill=22)
    sign(c, brand('lawfirm').upper(), 'Marcellus-Regular', pr(hx('#5C1420'), rough=0.6), GILT, size=0.3, sub='Advocates & Solicitors', subfont='Marcellus-Regular', subm=GILT, frame=BRASS, spacing=1.06, up=0.02)
    for x in (c.X(0.2), c.X(0.5), c.X(0.8)):
        spot((x, -0.45, 4.6), 7, SOFT, (math.radians(52), 0, 0), size=1.4, blend=0.8)
    # two upper floors of sash windows; the first is still at work
    z1 = SIGN_TOP + 0.12
    cornice(c, SIGN_TOP, trim, proj=0.12, h=0.12)
    upper(c, wall, z1, 6.75, [dict(x=c.X(t), w=0.82, lit=hx('#FFD9A0') if i != 1 else hx('#FFE6BE'), curtain=hx('#6B0F1A')) for i, t in enumerate((0.17, 0.5, 0.83))], z1 + 0.55, 1.6, frame=WHITE, es=2.6)
    cornice(c, 6.75, trim, proj=0.1, h=0.1)
    upper(c, wall, 6.85, top - 0.2, [dict(x=c.X(t), w=0.82) for t in (0.17, 0.5, 0.83)], 7.2, 1.25, frame=WHITE)
    cornice(c, top - 0.2, trim, proj=0.2, h=0.2)
    pipe(c.x1 - 0.14, FLOOR, top - 0.3)
    roof(c, top - 0.1)


def b_cafe(c):
    wall = plaster(hx('#E9D9A6'), stain=0.5)
    cocoa = pr(hx('#3A1D12'), rough=0.6)
    top = 5.45
    base(c, wall, top, pr(hx('#B9A27C'), rough=0.3), pr(hx('#F3E3B5'), rough=0.8))
    sf_glass(c, pr(hx('#3A1D12'), rough=0.4), door='l', kick=0.5, kickm=pr(hx('#4A2718'), rough=0.5), transom=None, mull=9)
    sign(c, brand('cafe'), 'Pacifico-Regular', cocoa, em(hx('#FFD65C'), 6.5), size=0.5, sub='bakery & café', subm=em(hx('#FFF0C0'), 2), z0=3.92, z1=4.62, up=0.03)
    awning(c, 3.85, 1.05, 0.5, hx('#FFD65C'), hx('#F6EFE0'))
    lights(c, SOFT, power=120, n=2, tubes=False, spill=60)
    # counter with a glass display of bakes
    k0, k1 = c.X(0.32), c.X(0.97)
    box(k0, k1, 0.8, 1.45, FLOOR, FLOOR + 0.55, pr(hx('#5A3220'), rough=0.5))
    box(k0, k1, 0.8, 1.45, FLOOR + 0.55, FLOOR + 0.6, WHITE)
    box(k0, k1, 0.8, 0.81, FLOOR + 0.6, FLOOR + 1.15, GLASS)
    box(k0, k1, 0.8, 1.45, FLOOR + 1.15, FLOOR + 1.18, WOOD_L)
    area(((k0 + k1) / 2, 1.1, FLOOR + 1.13), k1 - k0 - 0.2, 0.3, 26, WARM)
    crust = [pr(hx(h), rough=0.7) for h in ('#B9772F', '#C98B3D', '#8E5220', '#D9A455')]
    x = k0 + 0.15
    i = 0
    while x < k1 - 0.2:
        m = crust[i % 4]
        if i % 3 == 0:
            cyl((x, 1.1, FLOOR + 0.6), 0.14, 0.13, pr(hx('#F3E6D0'), rough=0.6), n=16)
            cyl((x, 1.1, FLOOR + 0.73), 0.14, 0.03, pr(hx('#C2185B') if i % 2 else hx('#5A2E1A'), rough=0.5), n=16)
            x += 0.36
        elif i % 3 == 1:
            sphere((x, 1.1, FLOOR + 0.68), 0.1, m, n=10, sc=(1.5, 0.9, 0.75))
            x += 0.38
        else:
            for dx in (0, 0.14):
                sphere((x + dx, 1.05, FLOOR + 0.66), 0.065, m, n=8)
                sphere((x + dx, 1.2, FLOOR + 0.66), 0.065, m, n=8)
            x += 0.36
        i += 1
    # bread shelves and a chalkboard on the back wall
    for k in range(3):
        z = FLOOR + 0.95 + k * 0.48
        box(c.X(0.38), c.X(0.96), YB - 0.32, YB, z - 0.035, z, WOOD_L)
        xx = c.X(0.41)
        j = 0
        while xx < c.X(0.93):
            sphere((xx, YB - 0.16, z + 0.1), 0.1, crust[(j + k) % 4], n=8, sc=(1.6, 1, 0.95))
            xx += 0.4
            j += 1
    box(c.X(0.04), c.X(0.3), YB - 0.03, YB, FLOOR + 1.1, FLOOR + 2.1, pr((0.02, 0.03, 0.03), rough=0.9))
    for k in range(5):
        box(c.X(0.07), c.X(0.07 + 0.05 + 0.03 * ((k * 7) % 5)), YB - 0.035, YB - 0.03, FLOOR + 1.9 - k * 0.16, FLOOR + 1.93 - k * 0.16, WHITE)
    pendant(c.X(0.5), 1.1, 2.6, WARM, power=14, shade=pr(hx('#FFD65C'), rough=0.4), kind='cone', r=0.2)
    pendant(c.X(0.8), 1.1, 2.6, WARM, power=14, shade=pr(hx('#FFD65C'), rough=0.4), kind='cone', r=0.2)
    # single storey: terrace with plants and a line of bulbs that is always on
    cornice(c, SIGN_TOP + 0.35, wall, proj=0.12, h=0.1)
    box(c.a, c.b, 0, WT, SIGN_TOP, top - 0.7, wall)
    jali(c, top - 0.7, 0.7, plaster(hx('#F1E6C4'), stain=0.4), cell=0.22)
    roof(c, top - 0.65)
    for t in (0.1, 0.34, 0.62, 0.9):
        plant(c.X(t), 0.6, top - 0.65, s=1.5 + (t * 7 % 1) * 0.5, leaf=LEAF2 if t > 0.5 else LEAF)
    pts = sag((c.x0 + 0.2, 0.35, top + 1.35), (c.x1 - 0.2, 0.35, top + 1.35), 0.4, n=14)
    wire(pts, 0.006, DARK)
    for p in pts[1:-1]:
        sphere((p[0], p[1], p[2] - 0.05), 0.04, pr((1, 0.9, 0.6), emit=(1.0, 0.7, 0.35), es=22, always=True), n=6)
    for xp in (c.x0 + 0.2, c.x1 - 0.2):
        cyl((xp, 0.35, top - 0.65), 0.02, 2.05, IRON, n=6)


def b_realestate(c):
    wall = plaster(hx('#E4E2DC'), stain=0.35, bump=0.1)
    blue = pr(hx('#0B2A4A'), rough=0.5)
    top = 8.6
    base(c, wall, top, pr(hx('#C9C7C1'), rough=0.2), pr(hx('#F2F1ED'), rough=0.8), plinthm=plaster(hx('#3B3F45'), stain=0.3))
    sf_glass(c, pr(hx('#0F1720'), rough=0.3, metal=0.6), door='l', kick=0, transom=None, mull=9)
    sign(c, brand('realestate').upper(), 'Poppins-Medium', blue, em(hx('#F6F1E4'), 7), size=0.36, sub='by ' + BRANDS['realestate']['developer'] + '  ·  sales gallery', subm=em(hx('#C9D6E6'), 2), spacing=1.5, up=0.02)
    lights(c, NEUT, power=150, n=2, tubes=False, spill=60)
    # the tower model on a lit plinth
    mx = c.X(0.62)
    box(mx - 0.85, mx + 0.85, 0.9, 2.2, FLOOR, FLOOR + 0.62, WHITE)
    box(mx - 0.8, mx + 0.8, 0.95, 2.15, FLOOR + 0.62, FLOOR + 0.66, pr(hx('#3D5A3A'), rough=0.9))
    tw = pr(hx('#D9D4C8'), rough=0.35)
    win = em(hx('#FFD9A0'), 5, base=hx('#283848'))
    box(mx - 0.22, mx + 0.22, 1.35, 1.75, FLOOR + 0.66, FLOOR + 2.05, tw)
    for k in range(13):
        z = FLOOR + 0.74 + k * 0.1
        box(mx - 0.2, mx + 0.2, 1.34, 1.35, z, z + 0.055, win if k % 4 != 1 else pr(hx('#283848'), rough=0.2))
    box(mx - 0.26, mx + 0.26, 1.32, 1.78, FLOOR + 2.05, FLOOR + 2.09, tw)
    box(mx + 0.3, mx + 0.62, 1.2, 1.6, FLOOR + 0.66, FLOOR + 0.82, tw)
    for dx in (-0.6, -0.45, 0.72):
        sphere((mx + dx, 1.25, FLOOR + 0.74), 0.07, LEAF2, n=6)
    spot((mx, 1.0, 3.4), 60, NEUT, (math.radians(12), 0, 0), size=0.8, blend=0.5)
    # dusk lightbox on the wall + desk
    lx0, lx1 = c.X(0.04), c.X(0.36)
    box(lx0, lx1, YB - 0.05, YB, FLOOR + 0.75, FLOOR + 2.15, em(hx('#3C6CA8'), 2.4, base=hx('#1A3A66')))
    box(lx0 + 0.45, lx0 + 0.7, YB - 0.06, YB - 0.05, FLOOR + 0.75, FLOOR + 1.9, pr(hx('#0B2A4A'), rough=0.6))
    box(lx0, lx1, YB - 0.065, YB - 0.05, FLOOR + 0.75, FLOOR + 0.95, pr(hx('#07182B'), rough=0.6))
    desk(c.X(0.08), c.X(0.33), 2.2, 2.8, FLOOR, WHITE, front=blue)
    upper(c, wall, SIGN_TOP, top - 0.25, [dict(x=c.xc, w=c.W - 0.7, lit=hx('#CFE0F2'))], SIGN_TOP + 0.75, 1.9, frame=pr(hx('#0F1720'), rough=0.3, metal=0.6), cross=False, sill=False, es=1.6)
    for t in (0.26, 0.5, 0.74):
        box(c.X(t) - 0.025, c.X(t) + 0.025, 0.04, 0.15, SIGN_TOP + 0.75, SIGN_TOP + 2.65, pr(hx('#0F1720'), rough=0.3, metal=0.6))
    for z in (SIGN_TOP + 0.35, SIGN_TOP + 3.05, SIGN_TOP + 3.55):
        box(c.x0, c.x1, -0.02, 0, z, z + 0.02, pr(hx('#9A9892'), rough=0.6))
    box(c.x0, c.x1, -0.06, WT, top - 0.25, top, pr(hx('#0B2A4A'), rough=0.5))
    roof(c, top - 0.2)


def b_clinic(c):
    wall = plaster(hx('#E8EEF2'), stain=0.4, bump=0.12)
    navy = pr(hx('#12355B'), rough=0.5)
    coral = pr(hx('#F06A5E'), rough=0.5)
    top = 8.1
    base(c, wall, top, pr(hx('#D6DCE0'), rough=0.2), pr(hx('#F4F8FA'), rough=0.8))
    sf_glass(c, WHITE, door='c', kick=0.3, kickm=navy, transom=2.72, doorw=1.3, mull=9)
    sign(c, brand('clinic'), 'Poppins-SemiBold', em((1, 1, 1), 1.1, base=hx('#E8ECEF')), pr(hx('#12355B'), rough=0.5), size=0.44, sub='multi-speciality · open till 9 pm', subm=pr(hx('#12355B'), rough=0.5), inset=0.5)
    # plain plus mark, coral
    px = c.a + 0.62
    plus = em(hx('#F06A5E'), 5)
    box(px - 0.07, px + 0.07, -0.09, -0.07, 3.66, 4.06, plus)
    box(px - 0.2, px + 0.2, -0.09, -0.07, 3.79, 3.93, plus)
    lights(c, COOL, power=210, n=2, spill=70)
    k0, k1 = c.X(0.52), c.X(0.97)
    box(k0, k1, 2.0, 2.5, FLOOR, FLOOR + 1.05, WHITE)
    box(k0, k1, 1.98, 2.0, FLOOR + 0.3, FLOOR + 0.5, coral)
    box(k0 - 0.03, k1 + 0.03, 1.95, 2.55, FLOOR + 1.05, FLOOR + 1.09, navy)
    monitor(k1 - 0.45, 2.2, FLOOR + 1.09, 0.42, 0.26, em(COOL, 2.5))
    for i in range(4):
        x = c.X(0.07 + i * 0.105)
        box(x - 0.2, x + 0.2, 2.75, 3.2, FLOOR + 0.4, FLOOR + 0.46, navy)
        box(x - 0.2, x + 0.2, 3.16, 3.2, FLOOR + 0.46, FLOOR + 0.88, navy)
    box(c.X(0.07) - 0.22, c.X(0.385) + 0.22, 2.9, 3.0, FLOOR + 0.36, FLOOR + 0.4, CHROME)
    for x in (c.X(0.07) - 0.2, c.X(0.385) + 0.18):
        box(x, x + 0.03, 2.9, 3.0, FLOOR, FLOOR + 0.4, CHROME)
    box(c.a, c.b, YB - 0.02, YB, FLOOR + 1.5, FLOOR + 1.62, navy)
    for i, t in enumerate((0.1, 0.24, 0.38)):
        framed(c.X(t), FLOOR + 1.78, 0.34, 0.46, YB, pr(hx(('#BFE0E8', '#F9D5CF', '#D7E6C8')[i]), rough=0.7), frame=WHITE)
    plant(c.X(0.47), 2.9, FLOOR, s=1.5)
    upper(c, wall, SIGN_TOP, top - 0.85, [dict(x=c.X(0.2), w=1.05, lit=hx('#E6F2FF')), dict(x=c.X(0.5), w=1.05, lit=hx('#E6F2FF')), dict(x=c.X(0.8), w=1.05)], SIGN_TOP + 0.9, 1.45, frame=WHITE, es=2.0)
    box(c.x0, c.x1, -0.03, 0, SIGN_TOP + 0.38, SIGN_TOP + 0.5, navy)
    coping(c, top, WHITE)
    box(c.x0, c.x1, -0.02, 0, top - 0.85, top - 0.8, navy)
    roof(c, top - 0.8)
    ac_unit(c.X(0.93), SIGN_TOP + 2.5)


def b_jewellery(c):
    wall = plaster(hx('#D99A86'), stain=0.5)
    trim = plaster(hx('#F0E0D0'), stain=0.35)
    ox = pr(hx('#2A0A10'), rough=0.6)
    velvet = pr(hx('#4A0F1A'), rough=0.95)
    top = 8.45
    base(c, wall, top, pr(hx('#2B2224'), rough=0.2), pr(hx('#3A0D16'), rough=0.9), plinthm=plaster(hx('#3A3336'), stain=0.3))
    arches = sf_arches(c, wall, n=3, frame=BRASS, band=trim, kickm=ox, door=1)
    sign(c, brand('jewellery'), 'AbrilFatface-Regular', ox, GILT, size=0.42, sub='fine jewellery · made to order', subfont='Marcellus-Regular', subm=GILT, frame=GOLD)
    for x in (c.X(0.2), c.X(0.5), c.X(0.8)):
        spot((x, -0.5, 4.75), 16, SOFT, (math.radians(48), 0, 0), size=1.2, blend=0.8)
    lights(c, SOFT, power=45, n=2, tubes=False, spill=45)
    # window vitrines in the two side arches
    for (xa, xb) in (arches[0], arches[2]):
        xm = (xa + xb) / 2
        box(xa + 0.02, xb - 0.02, 0.95, 1.0, FLOOR, 3.2, velvet)
        box(xa + 0.02, xb - 0.02, 0.3, 0.95, FLOOR, FLOOR + 0.75, ox)
        for k, dx in enumerate((-0.38, 0.0, 0.38)):
            hgt = 0.34 + 0.12 * (k % 2)
            cyl((xm + dx, 0.62, FLOOR + 0.75), 0.11, hgt, pr((0.02, 0.02, 0.025), rough=0.9), r2=0.05, n=12)
            torus((xm + dx, 0.55, FLOOR + 0.75 + hgt * 0.72), 0.085, 0.012, GOLD, axis='y', n=18, m=6)
            sphere((xm + dx, 0.53, FLOOR + 0.75 + hgt * 0.72 - 0.09), 0.022, pr(hx('#B01030') if k != 1 else hx('#1E6B4A'), rough=0.05, coat=1), n=8)
        for k in range(3):
            zz = FLOOR + 1.55 + k * 0.42
            box(xm - 0.42, xm + 0.42, 0.75, 0.95, zz - 0.02, zz, GOLD)
            for dx in (-0.28, 0.0, 0.28):
                torus((xm + dx, 0.84, zz + 0.07), 0.05, 0.011, GOLD, axis='y', n=14, m=6)
        for dx in (-0.3, 0.3):
            spot((xm + dx, 0.45, 3.25), 28, (1.0, 0.92, 0.8), (math.radians(8), 0, 0), size=0.9, blend=0.4)
    # chandelier seen through the door arch
    xm = (arches[1][0] + arches[1][1]) / 2
    cyl((xm, 2.0, 2.55), 0.008, 0.95, BRASS, n=5)
    for i in range(8):
        t = 2 * math.pi * i / 8
        sphere((xm + 0.3 * math.cos(t), 2.0 + 0.3 * math.sin(t), 2.5), 0.05, pr((1, 0.9, 0.7), emit=(1.0, 0.75, 0.45), es=28), n=6)
    torus((xm, 2.0, 2.45), 0.3, 0.015, BRASS, axis='z', n=20, m=6)
    point((xm, 2.0, 2.4), 45, SOFT)
    box(xm - 0.5, xm + 0.5, 2.6, 3.1, FLOOR, FLOOR + 0.95, ox)
    box(xm - 0.5, xm + 0.5, 2.6, 3.1, FLOOR + 0.95, FLOOR + 1.0, GOLD)
    # arcade on the first floor
    z1 = SIGN_TOP
    cornice(c, z1, trim, proj=0.14, h=0.12)
    nA = 4
    aw = c.W / nA
    box(c.a, c.b, 0, WT, z1, z1 + 0.75, wall)
    box(c.a, c.b, 0.9, 1.0, z1, top - 0.8, pr(hx('#6B3A30'), rough=0.9))
    for i in range(nA):
        xa = c.a + i * aw + aw / 2
        r = aw / 2 - 0.14
        arch_spandrel(xa, z1 + 2.0, r, top - 0.8, 0, WT, wall)
        box(xa - aw / 2, xa - r, 0, WT, z1 + 0.75, top - 0.8, wall)
        box(xa + r, xa + aw / 2, 0, WT, z1 + 0.75, top - 0.8, wall)
        arch_band(xa, z1 + 2.0, r, r + 0.07, -0.03, 0.01, trim, n=14)
        for k in range(5):
            cyl((xa - r + (k + 0.5) * 2 * r / 5, 0.1, z1 + 0.75), 0.03, 0.5, trim, n=6)
        box(xa - r, xa + r, 0.04, 0.16, z1 + 1.25, z1 + 1.32, trim)
    point((c.X(0.75), 0.55, z1 + 2.2), 10, SOFT, always=True)
    sphere((c.X(0.75), 0.55, z1 + 2.3), 0.07, pr((1, 0.9, 0.7), emit=(1.0, 0.75, 0.45), es=14, always=True), n=8)
    cornice(c, top - 0.8, trim, proj=0.2, h=0.14)
    for i in range(int(c.w / 0.5)):
        xk = c.x0 + (i + 0.5) * c.w / int(c.w / 0.5)
        prism([(xk - 0.2, top - 0.66), (xk + 0.2, top - 0.66), (xk + 0.2, top - 0.25), (xk, top), (xk - 0.2, top - 0.25)], 0, 0.2, trim)
    roof(c, top - 0.7)


def b_gym(c):
    wall = plaster(hx('#3A3D44'), stain=0.5)
    cobalt = pr(hx('#1F3BFF'), rough=0.6)
    top = 8.4
    base(c, wall, top, pr((0.03, 0.03, 0.035), rough=0.6, bump=0.2, bscale=60), pr(hx('#1B33DD'), rough=0.8), plinthm=plaster(hx('#2A2C31'), stain=0.4))
    fr = pr((0.02, 0.02, 0.022), rough=0.35, metal=0.5)
    sf_glass(c, fr, door='r', kick=0, transom=2.72, mull=1.35)
    sign(c, brand('gym').upper(), 'Anton-Regular', pr((0.015, 0.015, 0.018), rough=0.5), em((0.95, 0.97, 1.0), 9), size=0.7, sub=None, spacing=1.22, z0=3.46, z1=4.26)
    lights(c, COOL, power=190, n=2, spill=65)
    text('LIFT', c.X(0.3), FLOOR + 1.75, YB - 0.02, 0.85, 'Anton-Regular', pr(hx('#EDEBE4'), rough=0.9), extrude=0.004)
    # rack, bar and plates
    rx0, rx1 = c.X(0.16), c.X(0.16) + 1.25
    for x in (rx0, rx1):
        box(x - 0.04, x + 0.04, 1.6, 1.68, FLOOR, FLOOR + 2.35, fr)
        box(x - 0.04, x + 0.04, 1.3, 2.3, FLOOR, FLOOR + 0.06, fr)
        box(x - 0.05, x + 0.05, 1.5, 1.6, FLOOR + 1.42, FLOOR + 1.5, CHROME)
    box(rx0, rx1, 1.6, 1.68, FLOOR + 2.27, FLOOR + 2.35, fr)
    cyl((rx0 - 0.5, 1.52, FLOOR + 1.55), 0.016, rx1 - rx0 + 1.0, CHROME, axis='x', n=10)
    plates = [pr(hx('#D7263D'), rough=0.5), pr(hx('#1F3BFF'), rough=0.5), pr(hx('#F2C230'), rough=0.5), RUBBER]
    for side in (-1, 1):
        xx = rx0 - 0.1 if side < 0 else rx1 + 0.1
        for k in range(3):
            cyl((xx + side * (k * 0.06) - (0.05 if side < 0 else 0), 1.52, FLOOR + 1.55), 0.225 - k * 0.02, 0.05, plates[k], axis='x', n=20)
    box(c.X(0.2), c.X(0.2) + 1.0, 1.9, 2.25, FLOOR + 0.4, FLOOR + 0.48, pr((0.02, 0.02, 0.02), rough=0.7))
    box(c.X(0.2) + 0.1, c.X(0.2) + 0.9, 2.0, 2.15, FLOOR, FLOOR + 0.4, fr)
    # dumbbell rack
    dx0, dx1 = c.X(0.56), c.X(0.92)
    for z in (FLOOR + 0.35, FLOOR + 0.8):
        box(dx0, dx1, 2.7, 3.1, z, z + 0.04, fr)
        n = 5
        for i in range(n):
            x = dx0 + (i + 0.5) * (dx1 - dx0) / n
            r = 0.07 + 0.012 * i
            for dy in (0, 0.26):
                cyl((x, 2.76 + dy, z + 0.04 + r), r, 0.08, RUBBER, axis='y', n=10)
            cyl((x, 2.8, z + 0.04 + r), 0.015, 0.26, CHROME, axis='y', n=6)
    for x in (dx0, dx1 - 0.04):
        box(x, x + 0.04, 2.7, 3.1, FLOOR, FLOOR + 0.85, fr)
    for i, t in enumerate((0.6, 0.7, 0.8)):
        sphere((c.X(t), 1.5, FLOOR + 0.13), 0.12 + 0.015 * i, pr((0.02, 0.02, 0.02), rough=0.4), n=10)
        torus((c.X(t), 1.5, FLOOR + 0.27 + 0.015 * i), 0.06, 0.016, pr((0.02, 0.02, 0.02), rough=0.4), axis='y', n=12, m=6)
    # first floor: big steel windows, training hall lit
    upper(c, wall, SIGN_TOP, top - 0.3, [dict(x=c.X(0.27), w=c.W * 0.42, lit=hx('#BFD2FF')), dict(x=c.X(0.75), w=c.W * 0.42, lit=hx('#BFD2FF'))], SIGN_TOP + 0.75, 2.1, frame=fr, es=1.8, sill=False)
    for t in (0.13, 0.41, 0.61, 0.89):
        box(c.X(t) - 0.015, c.X(t) + 0.015, 0.05, 0.14, SIGN_TOP + 0.75, SIGN_TOP + 2.85, fr)
    box(c.x0, c.x1, -0.05, WT, top - 0.3, top, cobalt)
    roof(c, top - 0.2)


def b_travel(c):
    wall = plaster(hx('#D8D2C4'), stain=0.55, joints=(0.55, 0.22))
    wood = WOOD_M
    orange = pr(hx('#FF5A1F'), rough=0.6)
    top = 5.0
    base(c, wall, top, WOOD_L, pr(hx('#EAF2F5'), rough=0.8), plinthm=STONE)
    for x in (c.a, c.b - 0.14):
        box(x, x + 0.14, -0.05, 0.2, FLOOR, LINTEL, wood)
    box(c.a, c.b, -0.07, 0.2, LINTEL - 0.16, LINTEL, wood)
    sf_glass(c, WOOD_D, door='l', kick=0.3, kickm=wood, transom=None, mull=9, a=c.a + 0.14, b=c.b - 0.14)
    sign(c, brand('travel'), 'Righteous-Regular', pr(hx('#4A2E1E'), rough=0.6, bump=0.1, bscale=60), em(hx('#FF6A2A'), 5), size=0.44, sub='Himalayan trips', subm=em(hx('#F4EBDD'), 1.6), lamps=2, lamppower=12)
    lights(c, NEUT, power=120, n=2, tubes=False, spill=55)
    # wall map lightbox with ridges
    mx0, mx1 = c.X(0.28), c.X(0.96)
    box(mx0, mx1, YB - 0.05, YB, FLOOR + 0.7, FLOOR + 2.2, em(hx('#BFE0F2'), 1.9, base=hx('#6FA8C8')))
    snow = pr(hx('#F6FAFC'), rough=0.8)
    rock = pr(hx('#5E7A8C'), rough=0.8)
    ridge = [(0.0, 0.0), (0.12, 0.5), (0.2, 0.3), (0.34, 0.95), (0.46, 0.45), (0.58, 0.75), (0.7, 0.35), (0.84, 0.62), (1.0, 0.1), (1.0, 0.0)]
    prism([(mx0 + p[0] * (mx1 - mx0), FLOOR + 0.7 + p[1] * 1.3) for p in ridge], YB - 0.07, YB - 0.05, rock)
    prism([(mx0 + (0.34 + dx) * (mx1 - mx0), FLOOR + 0.7 + dz * 1.3) for dx, dz in ((-0.08, 0.62), (0.0, 0.95), (0.07, 0.66), (0.02, 0.72), (-0.02, 0.64))], YB - 0.08, YB - 0.07, snow)
    prism([(mx0 + (0.58 + dx) * (mx1 - mx0), FLOOR + 0.7 + dz * 1.3) for dx, dz in ((-0.05, 0.56), (0.0, 0.75), (0.05, 0.58), (0.0, 0.6))], YB - 0.08, YB - 0.07, snow)
    # route with camps
    rt = [(0.05, 0.12), (0.2, 0.2), (0.3, 0.42), (0.44, 0.36), (0.55, 0.52), (0.72, 0.3), (0.9, 0.2)]
    wire([(mx0 + p[0] * (mx1 - mx0), YB - 0.1, FLOOR + 0.7 + p[1] * 1.3) for p in rt], 0.012, orange)
    for p in rt[1:-1]:
        sphere((mx0 + p[0] * (mx1 - mx0), YB - 0.1, FLOOR + 0.7 + p[1] * 1.3), 0.035, orange, n=6)
    # tent, packs, poles
    tx = c.X(0.68)
    tent = pr(hx('#FF5A1F'), rough=0.7)
    v = [(tx - 0.75, 0.75, FLOOR), (tx + 0.75, 0.75, FLOOR), (tx + 0.75, 2.0, FLOOR), (tx - 0.75, 2.0, FLOOR), (tx, 1.35, FLOOR + 1.05)]
    lib.B().add(tent, v, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    prism([(tx - 0.2, FLOOR), (tx + 0.2, FLOOR), (tx, FLOOR + 0.6)], 0.74, 0.75, pr(hx('#3A1D12'), rough=0.8))
    point((tx, 1.3, FLOOR + 0.4), 5, WARM)
    for i, (t, col) in enumerate(((0.2, '#1E5AA8'), (0.31, '#C8102E'))):
        x = c.X(t)
        sphere((x, 1.2, FLOOR + 0.3), 0.2, pr(hx(col), rough=0.7), n=10, sc=(0.9, 0.7, 1.5))
        box(x - 0.13, x + 0.13, 1.05, 1.1, FLOOR + 0.15, FLOOR + 0.35, pr((0.03, 0.03, 0.03), rough=0.7))
    for dx in (0.0, 0.07):
        cyl((c.X(0.42) + dx, 2.9, FLOOR), 0.012, 1.25, CHROME, n=6)
    # prayer flags across the front
    cols = ['#1E5AA8', '#F4F1EA', '#C8102E', '#2E8B57', '#F2C230']
    pts = sag((c.a - 0.1, -0.3, 3.3), (c.b + 0.1, -0.3, 3.3), 0.42, n=20)
    wire(pts, 0.005, DARK)
    for i in range(1, 20):
        p = pts[i]
        box(p[0] - 0.09, p[0] + 0.09, p[1] - 0.004, p[1], p[2] - 0.26, p[2] - 0.01, pr(hx(cols[i % 5]), rough=0.9))
    # low hill roof in green sheet
    box(c.a, c.b, 0, WT, SIGN_TOP, top - 0.55, wall)
    tin = stripes(hx('#2F5D50'), hx('#28503F'), 0.16, 'X', rough=0.45)
    quad((c.x0 - 0.05, -0.55, top - 0.6), (c.x1 + 0.05, -0.55, top - 0.6), (c.x1 + 0.05, 2.4, top + 0.55), (c.x0 - 0.05, 2.4, top + 0.55), tin)
    box(c.x0 - 0.05, c.x1 + 0.05, -0.57, -0.53, top - 0.72, top - 0.6, WOOD_D)
    for i in range(int(c.w / 0.7) + 1):
        xb = c.x0 + i * c.w / int(c.w / 0.7)
        box(xb - 0.05, xb + 0.05, -0.5, 0, top - 0.72, top - 0.62, WOOD_D)
    plant(c.x0 + 0.5, -0.25, FLOOR, s=1.3)


def b_salon(c):
    wall = plaster(hx('#CFC7D9'), stain=0.45)
    tomato = hx('#E8432E')
    top = 8.2
    base(c, wall, top, pr(hx('#E9E4EC'), rough=0.2), pr(hx('#EDE8F2'), rough=0.8))
    sf_glass(c, WHITE, door='r', kick=0.25, kickm=WHITE, transom=None, mull=9)
    sign(c, brand('salon'), 'AbrilFatface-Regular', pr(hx('#F4F1F6'), rough=0.6), em(tomato, 6), size=0.5, sub='salon & spa', subfont='Poppins-Medium', subm=pr(hx('#3A3340'), rough=0.6), up=-0.02)
    for x in (c.X(0.25), c.X(0.75)):
        spot((x, -0.45, 4.7), 9, NEUT, (math.radians(50), 0, 0), size=1.4, blend=0.8)
    lights(c, NEUT, power=170, n=2, tubes=False, spill=65)
    bulb = pr((1, 0.95, 0.85), emit=(1.0, 0.86, 0.62), es=16)
    mirror = pr((0.75, 0.78, 0.8), rough=0.03, metal=1.0)
    for t in (0.17, 0.47, 0.77):
        x = c.X(t)
        box(x - 0.42, x + 0.42, YB - 0.05, YB, FLOOR + 0.85, FLOOR + 2.15, WHITE)
        box(x - 0.34, x + 0.34, YB - 0.06, YB - 0.05, FLOOR + 0.93, FLOOR + 2.07, mirror)
        for k in range(5):
            for sx in (-0.38, 0.38):
                sphere((x + sx, YB - 0.07, FLOOR + 1.0 + k * 0.26), 0.035, bulb, n=6)
        box(x - 0.45, x + 0.45, YB - 0.35, YB, FLOOR + 0.74, FLOOR + 0.78, pr(hx('#3A3340'), rough=0.4))
        # chair
        cyl((x, 2.3, FLOOR), 0.22, 0.03, CHROME, n=16)
        cyl((x, 2.3, FLOOR), 0.035, 0.42, CHROME, n=8)
        box(x - 0.26, x + 0.26, 2.05, 2.55, FLOOR + 0.42, FLOOR + 0.56, pr(tomato, rough=0.5))
        box(x - 0.24, x + 0.24, 2.5, 2.58, FLOOR + 0.56, FLOOR + 1.1, pr(tomato, rough=0.5))
    box(c.a, c.b, YB - 0.02, YB, FLOOR + 2.3, FLOOR + 2.38, pr(tomato, rough=0.6))
    plant(c.X(0.93), 1.0, FLOOR, s=1.8)
    # first floor: balcony with plants
    z1 = SIGN_TOP
    upper(c, wall, z1, top - 0.85, [dict(x=c.X(0.28), w=1.0, lit=hx('#FFD7C2'), curtain=hx('#E7DDEF')), dict(x=c.X(0.72), w=1.0)], z1 + 0.35, 2.15, frame=WHITE, sill=False, shutters=pr(hx('#8F84A3'), rough=0.6))
    box(c.a + 0.15, c.b - 0.15, -0.75, 0, z1 + 0.2, z1 + 0.33, STONE_L)
    for i in range(int((c.W - 0.3) / 0.13) + 1):
        xb = c.a + 0.17 + i * 0.13
        cyl((xb, -0.72, z1 + 0.33), 0.009, 0.85, IRON, n=5)
    box(c.a + 0.15, c.b - 0.15, -0.74, -0.7, z1 + 1.15, z1 + 1.2, IRON)
    for t in (0.2, 0.5, 0.8):
        plant(c.X(t), -0.45, z1 + 0.33, s=1.1, leaf=LEAF2)
    cornice(c, top - 0.85, wall, proj=0.14, h=0.12)
    coping(c, top)
    roof(c, top - 0.8)
    tank(c.X(0.75), top - 0.8)


def b_accountants(c):
    wall = plaster(hx('#C9D3C4'), stain=0.6)
    ink = pr(hx('#14281D'), rough=0.5)
    top = 9.0
    base(c, wall, top, pr(hx('#8E8B82'), rough=0.3), pr(hx('#DCEBDD'), rough=0.8))
    sf_glass(c, pr(hx('#14281D'), rough=0.4), door='l', kick=0.75, kickm=wall, transom=2.72, mull=1.2)
    sign(c, brand('accountants'), 'DMSerifDisplay-Regular', pr(hx('#F2F4EE'), rough=0.6), ink, size=0.34, sub='Chartered Accountants', subfont='Poppins-Medium', subm=ink, lamps=2, lampcol=NEUT, lamppower=14, frame=ink)
    lights(c, NEUT, power=150, n=2, spill=45)
    pal = [pr(hx(h), rough=0.6) for h in ('#2F5D46', '#3F6F56', '#9AA79B', '#D8D3C2', '#14281D', '#B9A27C')]
    for k in range(4):
        z = FLOOR + 0.5 + k * 0.52
        box(c.X(0.3), c.X(0.98), YB - 0.32, YB, z - 0.04, z, pr(hx('#6E6A60'), rough=0.6))
        x = c.X(0.32)
        while x < c.X(0.96):
            w = c.rnd.choice((0.07, 0.09, 0.09, 0.11))
            box(x, x + w - 0.008, YB - 0.28, YB - 0.04, z, z + 0.38, c.rnd.choice(pal))
            box(x + 0.012, x + w - 0.02, YB - 0.285, YB - 0.28, z + 0.22, z + 0.3, WHITE)
            x += w
    desk(c.X(0.42), c.X(0.9), 1.5, 2.2, FLOOR, pr(hx('#D8D3C2'), rough=0.5), front=pr(hx('#2F5D46'), rough=0.6))
    monitor(c.X(0.56), 1.85, FLOOR + 0.74, 0.5, 0.3, em(hx('#DCEBDD'), 2.2))
    for i in range(3):
        box(c.X(0.74) + i * 0.02, c.X(0.74) + 0.3 + i * 0.02, 1.6, 1.9, FLOOR + 0.74 + i * 0.035, FLOOR + 0.77 + i * 0.035, pal[i + 1])
    chair(c.X(0.66), 2.6, pr((0.03, 0.03, 0.03), rough=0.6))
    # two office floors, the first one working late
    z1 = SIGN_TOP
    upper(c, wall, z1, 6.8, [dict(x=c.X(t), w=0.95, lit=hx('#F3F0DC')) for t in (0.2, 0.5, 0.8)], z1 + 0.85, 1.35, frame=pr(hx('#14281D'), rough=0.4), es=2.2, chajja=True)
    upper(c, wall, 6.8, top - 0.25, [dict(x=c.X(t), w=0.95) for t in (0.2, 0.5, 0.8)], 7.35, 1.3, frame=pr(hx('#14281D'), rough=0.4), chajja=True, grille=True)
    box(c.x0, c.x1, -0.04, WT, top - 0.25, top, plaster(hx('#AEBBA9'), stain=0.5))
    pipe(c.x0 + 0.14, FLOOR, top - 0.3)
    ac_unit(c.X(0.35), 6.05)
    roof(c, top - 0.2)


def b_hotel(c):
    wall = plaster(hx('#B7AFA2'), stain=0.6, joints=(0.5, 0.2))
    wood = WOOD_M
    green = pr(hx('#22382E'), rough=0.6)
    top = 7.6
    base(c, wall, top, WOOD_L, pr(hx('#E9E0CF'), rough=0.8), plinthm=plaster(hx('#7A756C'), stain=0.6, joints=(0.5, 0.2)))
    for x in (c.a, c.xc - 0.07, c.b - 0.14):
        box(x, x + 0.14, -0.06, 0.2, FLOOR, LINTEL, wood)
    box(c.a, c.b, -0.08, 0.2, LINTEL - 0.18, LINTEL, wood)
    sf_glass(c, WOOD_D, door='r', kick=0.55, kickm=wood, transom=None, mull=9, a=c.a + 0.14, b=c.b - 0.14, doorw=1.1, handle=BRASS)
    sign(c, brand('hotel').upper(), 'Marcellus-Regular', green, GILT, size=0.36, sub='A hill resort near Mukteshwar', subfont='Marcellus-Regular', subm=GILT, spacing=1.18, lamps=2, lamppower=14, frame=BRASS)
    lights(c, WARM, power=85, n=2, tubes=False, spill=55)
    # mountain picture at dawn, lit
    px0, px1 = c.X(0.05), c.X(0.55)
    box(px0, px1, YB - 0.05, YB, FLOOR + 0.85, FLOOR + 2.2, em(hx('#F6C89A'), 2.0, base=hx('#C99A6A')))
    box(px0, px1, YB - 0.055, YB - 0.05, FLOOR + 1.75, FLOOR + 2.2, em(hx('#F2A6A0'), 1.6, base=hx('#B07A78')))
    for k, (colh, amp, off) in enumerate((('#7C8FA8', 0.75, 0.0), ('#4E6480', 0.55, 0.3), ('#2B3E55', 0.36, 0.6))):
        pts = [(px0, FLOOR + 0.85)]
        n = 10
        for i in range(n + 1):
            t = i / n
            h = amp * (0.55 + 0.45 * math.sin(t * 9 + off * 5 + k)) * (0.75 + 0.25 * math.sin(t * 23 + k * 2))
            pts.append((px0 + t * (px1 - px0), FLOOR + 0.85 + h * 1.1))
        pts.append((px1, FLOOR + 0.85))
        prism(list(reversed(pts)), YB - 0.06 - k * 0.006, YB - 0.055 - k * 0.006, pr(hx(colh), rough=0.9))
    for (x0, x1, z0, z1) in ((px0 - 0.05, px1 + 0.05, FLOOR + 0.8, FLOOR + 0.85), (px0 - 0.05, px1 + 0.05, FLOOR + 2.2, FLOOR + 2.25), (px0 - 0.05, px0, FLOOR + 0.8, FLOOR + 2.25), (px1, px1 + 0.05, FLOOR + 0.8, FLOOR + 2.25)):
        box(x0, x1, YB - 0.08, YB, z0, z1, WOOD_D)
    # reception desk with bell, key rack
    k0, k1 = c.X(0.6), c.X(0.97)
    box(k0, k1, 2.2, 2.75, FLOOR, FLOOR + 1.0, WOOD_M)
    box(k0 - 0.04, k1 + 0.04, 2.15, 2.8, FLOOR + 1.0, FLOOR + 1.05, WOOD_D)
    sphere((k0 + 0.3, 2.4, FLOOR + 1.05), 0.07, BRASS, n=10, half=True)
    box(k0 + 0.1, k1 - 0.05, YB - 0.04, YB, FLOOR + 1.4, FLOOR + 2.15, WOOD_D)
    for i in range(5):
        for j in range(3):
            sphere((k0 + 0.25 + i * 0.2, YB - 0.05, FLOOR + 1.55 + j * 0.22), 0.028, BRASS, n=6)
    cyl((k1 - 0.2, 2.45, FLOOR + 1.05), 0.03, 0.25, BRASS, n=8)
    cyl((k1 - 0.2, 2.45, FLOOR + 1.3), 0.13, 0.18, pr(hx('#E9D2A8'), emit=(1.0, 0.68, 0.36), es=5, rough=0.9), r2=0.08, n=14)
    point((k1 - 0.2, 2.45, FLOOR + 1.35), 9, WARM)
    for t in (0.14, 0.3):
        box(c.X(t) - 0.3, c.X(t) + 0.3, 1.2, 1.8, FLOOR + 0.3, FLOOR + 0.42, pr(hx('#7A2E22'), rough=0.8))
        box(c.X(t) - 0.3, c.X(t) + 0.3, 1.74, 1.8, FLOOR + 0.42, FLOOR + 0.85, pr(hx('#7A2E22'), rough=0.8))
    # lanterns outside
    for x in (c.a + 0.07, c.b - 0.07):
        cyl((x, -0.3, 2.95), 0.01, 0.25, IRON, axis='y', n=6)
        box(x - 0.08, x + 0.08, -0.38, -0.22, 2.62, 2.9, em(WARM, 12, base=(0.8, 0.7, 0.5)))
        box(x - 0.1, x + 0.1, -0.4, -0.2, 2.9, 2.94, IRON)
        point((x, -0.3, 2.55), 12, WARM)
    # timber balcony and slate roof
    z1 = SIGN_TOP
    upper(c, wall, z1, top - 0.75, [dict(x=c.X(0.25), w=0.95, lit=hx('#FFCF96'), curtain=hx('#8A3B2A')), dict(x=c.X(0.75), w=0.95, lit=hx('#FFCF96'), curtain=hx('#8A3B2A'))], z1 + 0.3, 1.95, frame=WOOD_D, sill=False, es=2.4)
    box(c.x0 + 0.05, c.x1 - 0.05, -0.8, 0, z1 + 0.1, z1 + 0.24, WOOD_D)
    for i in range(int(c.w / 0.16)):
        xb = c.x0 + 0.1 + i * 0.16
        box(xb, xb + 0.06, -0.78, -0.74, z1 + 0.24, z1 + 1.0, wood)
    box(c.x0 + 0.05, c.x1 - 0.05, -0.8, -0.72, z1 + 1.0, z1 + 1.07, WOOD_D)
    for x in (c.x0 + 0.08, c.xc - 0.05, c.x1 - 0.18):
        box(x, x + 0.1, -0.8, -0.7, z1 + 0.24, top - 0.8, WOOD_D)
    slate = stripes(hx('#3B4148'), hx('#333940'), 0.3, 'X', rough=0.6)
    quad((c.x0 - 0.05, -1.0, top - 0.85), (c.x1 + 0.05, -1.0, top - 0.85), (c.x1 + 0.05, 2.6, top + 0.75), (c.x0 - 0.05, 2.6, top + 0.75), slate)
    box(c.x0 - 0.05, c.x1 + 0.05, -1.02, -0.98, top - 0.97, top - 0.85, WOOD_D)


def b_garage(c):
    wall = plaster(hx('#C9CCCB'), stain=0.7)
    red = pr(hx('#E1251B'), rough=0.5)
    top = 5.9
    base(c, wall, top, pr(hx('#6E7072'), rough=0.3, bump=0.15), pr(hx('#D4D6D5'), rough=0.8), plinthm=plaster(hx('#6A6C6E'), stain=0.5), ceil=3.5)
    box(c.x0, c.x1, -0.5, 0.0, 0.15, FLOOR, plaster(hx('#6A6C6E'), stain=0.5))
    prism([(c.xc - 1.6, 0.15), (c.xc + 1.6, 0.15), (c.xc + 1.6, FLOOR), (c.xc - 1.6, FLOOR)], -1.15, -0.5, plaster(hx('#6A6C6E'), stain=0.5))
    sf_open(c)
    sign(c, brand('garage').upper(), 'BebasNeue-Regular', red, em((1, 1, 1), 5), size=0.62, sub='service · repairs · detailing', subfont='Poppins-SemiBold', subm=pr(hx('#FFFFFF'), rough=0.6), spacing=1.08, z0=3.5, z1=4.5, up=0.04)
    for x in (c.X(0.2), c.X(0.5), c.X(0.8)):
        spot((x, -0.5, 5.0), 14, COOL, (math.radians(48), 0, 0), size=1.4, blend=0.8)
    lights(c, COOL, power=260, n=3, spill=80)
    box(c.a, c.b, YB - 0.02, YB, FLOOR + 1.05, FLOOR + 1.25, red)
    # tyre stacks
    for t, n in ((0.08, 5), (0.2, 3)):
        for k in range(n):
            torus((c.X(t), 2.9, FLOOR + 0.11 + k * 0.215), 0.22, 0.105, RUBBER, axis='z', n=20, m=8)
    # wheel on the balancer, centre stage
    wx = c.X(0.47)
    box(wx - 0.3, wx + 0.3, 1.9, 2.5, FLOOR, FLOOR + 0.85, pr(hx('#2A4E8A'), rough=0.5))
    cyl((wx, 1.55, FLOOR + 1.0), 0.03, 0.4, CHROME, axis='y', n=8)
    torus((wx, 1.55, FLOOR + 1.0), 0.31, 0.1, RUBBER, axis='y', n=28, m=10)
    cyl((wx, 1.5, FLOOR + 1.0), 0.22, 0.1, pr((0.75, 0.76, 0.78), rough=0.18, metal=1), axis='y', n=24)
    cyl((wx, 1.48, FLOOR + 1.0), 0.05, 0.03, pr((0.1, 0.1, 0.1), rough=0.3, metal=1), axis='y', n=12)
    for i in range(5):
        t = 2 * math.pi * i / 5 + 0.3
        quad((wx + 0.03 * math.cos(t + 1.57), 1.47, FLOOR + 1.0 + 0.03 * math.sin(t + 1.57)), (wx - 0.03 * math.cos(t + 1.57), 1.47, FLOOR + 1.0 - 0.03 * math.sin(t + 1.57)),
             (wx + 0.2 * math.cos(t) - 0.02 * math.cos(t + 1.57), 1.47, FLOOR + 1.0 + 0.2 * math.sin(t) - 0.02 * math.sin(t + 1.57)), (wx + 0.2 * math.cos(t) + 0.02 * math.cos(t + 1.57), 1.47, FLOOR + 1.0 + 0.2 * math.sin(t) + 0.02 * math.sin(t + 1.57)), pr((0.2, 0.2, 0.22), rough=0.3, metal=1))
    cyl((wx + 0.34, 1.52, FLOOR + 1.0), 0.07, 0.2, pr(hx('#E1251B'), rough=0.35), axis='y', n=12)
    # red tool chest, pegboard, drums
    tx0, tx1 = c.X(0.64), c.X(0.82)
    box(tx0, tx1, 2.7, 3.2, FLOOR + 0.08, FLOOR + 1.0, red)
    for k in range(5):
        box(tx0 + 0.04, tx1 - 0.04, 2.69, 2.7, FLOOR + 0.16 + k * 0.165, FLOOR + 0.18 + k * 0.165, CHROME)
    box(c.X(0.56), c.X(0.97), YB - 0.03, YB, FLOOR + 1.4, FLOOR + 2.3, pr(hx('#8E8B82'), rough=0.9))
    for i in range(9):
        x = c.X(0.59) + i * (c.W * 0.36 / 9)
        hgt = 0.25 + 0.2 * ((i * 5) % 3) / 2
        box(x, x + 0.035, YB - 0.05, YB - 0.03, FLOOR + 2.2 - hgt, FLOOR + 2.2, CHROME if i % 2 else red)
    for t, colh in ((0.89, '#1E5AA8'), (0.96, '#2A2C30')):
        cyl((c.X(t), 2.2, FLOOR), 0.2, 0.62, pr(hx(colh), rough=0.4), n=16)
    cyl((c.X(0.3), 1.2, FLOOR), 0.09, 0.14, red, axis='x', n=10)
    box(c.X(0.3) - 0.3, c.X(0.3) + 0.25, 1.1, 1.3, FLOOR, FLOOR + 0.1, red)
    # tall single storey, sheet roof
    box(c.a, c.b, 0, WT, SIGN_TOP, top - 0.3, wall)
    box(c.x0, c.x1, -0.03, 0, SIGN_TOP + 0.45, SIGN_TOP + 0.6, red)
    tin = stripes(hx('#8E9499'), hx('#7C8287'), 0.14, 'X', rough=0.35)
    quad((c.x0, -0.25, top - 0.3), (c.x1, -0.25, top - 0.3), (c.x1, 3.0, top + 0.35), (c.x0, 3.0, top + 0.35), tin)
    box(c.x0, c.x1, -0.27, -0.23, top - 0.36, top - 0.28, STEEL)


def b_interiors(c):
    wall = plaster(hx('#D5D8CF'), stain=0.4, bump=0.12)
    top = 8.0
    base(c, wall, top, WOOD_L, pr(hx('#BFC5B4'), rough=0.9), plinthm=plaster(hx('#8E9087'), stain=0.4))
    sf_glass(c, pr(hx('#2B2B28'), rough=0.4), door='l', kick=0, transom=None, mull=9, doorw=0.95)
    sign(c, brand('interiors'), 'Poppins-Medium', None, em(hx('#FFF4DE'), 7.5), size=0.42, spacing=1.12, up=-0.04)
    lights(c, SOFT, power=70, n=2, tubes=False, spill=55)
    # one styled room
    sx0, sx1 = c.X(0.36), c.X(0.86)
    sofa = pr(hx('#C98B2B'), rough=0.9)
    box(sx0, sx1, 2.4, 3.2, FLOOR + 0.12, FLOOR + 0.45, sofa)
    box(sx0, sx1, 3.0, 3.25, FLOOR + 0.45, FLOOR + 0.95, sofa)
    for x in (sx0 - 0.14, sx1):
        box(x, x + 0.14, 2.4, 3.25, FLOOR + 0.12, FLOOR + 0.66, sofa)
    for i, colh in enumerate(('#7A3B2E', '#E9E2D0', '#3E5C4A')):
        box(sx0 + 0.12 + i * 0.5, sx0 + 0.5 + i * 0.5, 2.9, 3.0, FLOOR + 0.48, FLOOR + 0.86, pr(hx(colh), rough=0.9))
    cyl((c.X(0.6), 1.7, FLOOR), 1.15, 0.015, pr(hx('#8E4A36'), rough=0.95), n=28)
    table(c.X(0.6), 1.75, 0.38, 0.38, pr(hx('#E9E2D0'), rough=0.3), leg=BRASS)
    sphere((c.X(0.6), 1.75, FLOOR + 0.5), 0.1, pr(hx('#3E5C4A'), rough=0.3), n=10, sc=(1, 1, 1.25))
    fx = c.X(0.94)
    cyl((fx, 2.9, FLOOR), 0.015, 1.6, BRASS, n=6)
    cyl((fx, 2.9, FLOOR), 0.15, 0.02, BRASS, n=12)
    cyl((fx, 2.9, FLOOR + 1.5), 0.22, 0.3, pr(hx('#F1E6CC'), emit=(1.0, 0.7, 0.4), es=5, rough=0.9), r2=0.15, n=16)
    point((fx, 2.9, FLOOR + 1.6), 22, WARM)
    framed(c.X(0.5), FLOOR + 1.25, 0.5, 0.7, YB, pr(hx('#C2553A'), rough=0.8), frame=WOOD_L)
    framed(c.X(0.68), FLOOR + 1.45, 0.34, 0.46, YB, pr(hx('#E9E2D0'), rough=0.8), frame=WOOD_L)
    framed(c.X(0.68), FLOOR + 1.1, 0.34, 0.24, YB, pr(hx('#3E5C4A'), rough=0.8), frame=WOOD_L)
    plant(c.X(0.24), 2.9, FLOOR, s=2.3, pot=pr(hx('#E9E2D0'), rough=0.6))
    pendant(c.X(0.6), 1.75, 2.75, WARM, power=22, shade=pr(hx('#F1E6CC'), emit=(1.0, 0.7, 0.4), es=3.5, rough=0.9), kind='drum', r=0.26)
    # swatches near the door
    for k in range(4):
        box(c.X(0.05) + k * 0.16, c.X(0.05) + 0.13 + k * 0.16, YB - 0.03, YB, FLOOR + 1.3, FLOOR + 1.75, pr(hx(('#D5D8CF', '#C98B2B', '#7A3B2E', '#3E5C4A')[k]), rough=0.8))
    # first floor: one square studio window with planter
    z1 = SIGN_TOP
    upper(c, wall, z1, top - 0.3, [dict(x=c.xc, w=2.4, lit=hx('#FFE3B5'), curtain=hx('#E9E2D0'))], z1 + 0.8, 2.0, frame=pr(hx('#2B2B28'), rough=0.4), es=2.2)
    box(c.xc - 1.3, c.xc + 1.3, -0.3, 0, z1 + 0.5, z1 + 0.76, pr(hx('#2B2B28'), rough=0.5))
    for i in range(7):
        sphere((c.xc - 1.1 + i * 0.37, -0.15, z1 + 0.86), 0.17, LEAF if i % 2 else LEAF2, n=8)
    box(c.x0, c.x1, -0.04, WT, top - 0.3, top, plaster(hx('#BFC5B4'), stain=0.4))
    roof(c, top - 0.2)


def b_school(c):
    wall = plaster(hx('#BFE3FF'), stain=0.5)
    red = pr(hx('#D7263D'), rough=0.5)
    navy = pr(hx('#1B2A4A'), rough=0.5)
    brick = plaster(hx('#A4553A'), stain=0.6, joints=(0.23, 0.075))
    top = 3.2
    # boundary wall with gate; school building set back behind a yard
    gx0, gx1 = c.xc - 1.5, c.xc + 1.5
    box(c.x0, gx0 - 0.45, 0, 0.25, 0, 2.3, brick)
    box(gx1 + 0.45, c.x1, 0, 0.25, 0, 2.3, brick)
    for (a, b) in ((c.x0, gx0 - 0.45), (gx1 + 0.45, c.x1)):
        box(a, b, -0.03, 0.28, 2.3, 2.4, STONE_L)
        box(a, b, -0.01, 0.0, 0.15, 0.75, pr(hx('#F2F0EA'), rough=0.8))
    box(c.x0, c.x1, -0.5, 0.0, 0.15, 0.2, STONE)
    for gx in (gx0 - 0.45, gx1):
        box(gx, gx + 0.45, -0.1, 0.4, 0, 3.3, wall)
        box(gx - 0.04, gx + 0.49, -0.14, 0.44, 3.3, 3.42, STONE_L)
        sphere((gx + 0.225, 0.15, 3.6), 0.17, pr((1, 0.97, 0.9), emit=(1.0, 0.85, 0.62), es=9, rough=0.4), n=12)
        point((gx + 0.225, -0.1, 3.6), 30, SOFT)
    # arch sign over the gate
    R = 1.5
    v0 = []
    arch_band(c.xc, 3.3, R, R + 0.62, 0.05, 0.12, pr(hx('#F7F5EE'), rough=0.6), n=28)
    arch_band(c.xc, 3.3, R + 0.62, R + 0.68, 0.03, 0.14, red, n=28)
    arch_band(c.xc, 3.3, R - 0.06, R, 0.03, 0.14, red, n=28)
    name = brand('school').upper()
    n = len(name)
    for i, ch in enumerate(name):
        if ch == ' ':
            continue
        ang = math.radians(158 - 136 * i / (n - 1))
        o = text(ch, c.xc + (R + 0.3) * math.cos(ang), 3.3 + (R + 0.3) * math.sin(ang), 0.035, 0.34, 'ArchivoBlack-Regular', navy, extrude=0.008)
        o.rotation_euler = (math.pi / 2, math.pi / 2 - ang, 0)
    for (lx, ang) in ((c.xc - 1.75, 28), (c.xc + 1.75, 28)):
        spot((lx, -0.7, 3.2), 22, SOFT, (math.radians(72), 0, 0), size=1.5, blend=0.8)
    spot((c.xc, -0.9, 3.6), 30, SOFT, (math.radians(65), 0, 0), size=1.6, blend=0.8)
    # iron gates (closed for the evening)
    for (a, b) in ((gx0, c.xc - 0.02), (c.xc + 0.02, gx1)):
        box(a, b, 0.1, 0.14, 0.25, 0.31, IRON)
        box(a, b, 0.1, 0.14, 2.4, 2.46, IRON)
        box(a, b, 0.1, 0.14, 1.3, 1.36, IRON)
        nb = 11
        for i in range(nb + 1):
            xb = a + i * (b - a) / nb
            cyl((xb, 0.12, 0.25), 0.014, 2.45 + 0.25 * math.sin(math.pi * i / nb), IRON, n=6)
            sphere((xb, 0.12, 2.72 + 0.25 * math.sin(math.pi * i / nb)), 0.03, GOLD, n=6)
    # notice board in a lit case on the wall
    nx0, nx1 = c.x0 + 0.5, gx0 - 0.8
    box(nx0, nx1, -0.1, 0, 1.0, 2.05, navy)
    box(nx0 + 0.06, nx1 - 0.06, -0.11, -0.1, 1.06, 1.99, em(hx('#F4EFD8'), 1.8, base=hx('#CFC8AE')))
    for i in range(4):
        for j in range(2):
            x = nx0 + 0.16 + i * ((nx1 - nx0 - 0.3) / 4)
            box(x, x + 0.24, -0.115, -0.11, 1.2 + j * 0.42, 1.52 + j * 0.42, pr(hx(('#FFFFFF', '#FFE9A8', '#CFE8FF', '#FFD4D4')[(i + j) % 4]), rough=0.8))
    text('ADMISSIONS OPEN', (nx0 + nx1) / 2, 2.2, -0.012, 0.15, 'ArchivoBlack-Regular', red, extrude=0.004, maxw=nx1 - nx0)
    area(((nx0 + nx1) / 2, -0.35, 2.3), nx1 - nx0, 0.1, 12, NEUT, rot=(math.radians(40), 0, 0))
    # painted line of children's hand-height colour blocks on the right wall
    rx0 = gx1 + 0.75
    for i, colh in enumerate(('#D7263D', '#F2C230', '#1B2A4A', '#2E8B57')):
        cyl((rx0 + 0.25 + i * 0.5, -0.012, 1.35), 0.19, 0.012, pr(hx(colh), rough=0.8), axis='y', n=20)
    # school block behind the yard
    by = 7.0
    box(c.x0, c.x1, by, by + 0.4, 0, 8.0, wall)
    box(c.x0, c.x1, by - 0.06, by, 3.75, 3.95, pr(hx('#F2F0EA'), rough=0.8))
    box(c.x0, c.x1, by - 0.1, by + 0.42, 7.85, 8.05, pr(hx('#F2F0EA'), rough=0.8))
    box(c.x0, c.x1, by - 0.02, by, 0, 1.0, red)
    for fl in range(2):
        for i in range(4):
            x = c.x0 + (i + 0.5) * c.w / 4
            z = 1.6 + fl * 3.9
            lit = (fl == 0 and i in (1, 2)) or (fl == 1 and i == 0)
            box(x - 0.6, x + 0.6, by - 0.03, by, z, z + 1.5, em(hx('#FFF1C9'), 3.2, base=hx('#39465A')) if lit else DARKROOM)
            box(x - 0.64, x + 0.64, by - 0.05, by - 0.03, z + 1.5, z + 1.56, WHITE)
            box(x - 0.02, x + 0.02, by - 0.05, by - 0.03, z, z + 1.5, WHITE)
            box(x - 0.6, x + 0.6, by - 0.05, by - 0.03, z + 0.95, z + 0.99, WHITE)
    box(c.x0, c.x1, 0.25, by, 0.0, 0.14, pr(hx('#8C7A62'), rough=0.9, bump=0.3))
    area((c.xc, 3.5, 5.5), 4.0, 2.0, 160, NEUT)
    # the sheesham in the yard
    tx = c.x1 - 1.45
    bark = pr(hx('#4A3A2C'), rough=0.9, bump=0.5, bscale=30)
    cyl((tx, 3.6, 0), 0.26, 3.6, bark, r2=0.17, n=10)
    for (dx, dz, r) in ((0, 5.4, 1.6), (-1.2, 4.7, 1.15), (1.05, 4.9, 1.2), (-0.5, 6.4, 1.2), (0.7, 6.3, 1.05), (-1.7, 5.6, 0.8), (1.7, 5.7, 0.7)):
        sphere((tx + dx, 3.6 + (dx * 0.3), dz), r, LEAF if (dx * 10) % 2 < 1 else LEAF2, n=12, sc=(1, 0.8, 0.82))


def b_weddings(c):
    wall = plaster(hx('#F0D9B5'), stain=0.45)
    trim = plaster(hx('#F8EEDD'), stain=0.3)
    rani = pr(hx('#C2185B'), rough=0.6)
    mari = pr(hx('#F59E0B'), rough=0.7)
    mari2 = pr(hx('#F7C02B'), rough=0.7)
    top = 8.5
    base(c, wall, top, pr(hx('#E9E0D0'), rough=0.2), pr(hx('#A8134C'), rough=0.9))
    sf_glass(c, GOLD, door='c', kick=0.3, kickm=rani, transom=None, mull=9, doorw=1.4, handle=GOLD)
    sign(c, brand('weddings'), 'YesevaOne-Regular', rani, GILT, size=0.4, sub='weddings & events', subfont='Marcellus-Regular', subm=GILT, lamps=3, lamppower=14, frame=GOLD)
    lights(c, WARM, power=110, n=2, tubes=False, spill=65)
    # marigold strings across the front, and a curtain of small bulbs
    for i in range(int(c.W / 0.32) + 1):
        x = c.a + i * c.W / int(c.W / 0.32)
        ln = 0.9 + 0.55 * abs(math.cos(math.pi * (x - c.a) / c.W)) ** 2
        for k in range(int(ln / 0.085)):
            sphere((x, -0.12, LINTEL - 0.06 - k * 0.085), 0.045, mari if (k + i) % 3 else mari2, n=6)
    fairy = pr((1, 0.9, 0.6), emit=(1.0, 0.72, 0.36), es=26)
    for i in range(int(c.W / 0.2)):
        x = c.a + 0.1 + i * 0.2
        for k in range(1 + (i * 3) % 5):
            sphere((x, 0.45, LINTEL - 0.3 - k * 0.3), 0.022, fairy, n=5)
    # drapes, stage chair, urli
    for (xa, xb) in ((c.a, c.X(0.22)), (c.X(0.78), c.b)):
        n = 6
        for i in range(n):
            x0 = xa + (xb - xa) * i / n
            x1 = xa + (xb - xa) * (i + 1) / n
            box(x0, x1, YB - 0.14 - 0.06 * (i % 2), YB - 0.02, FLOOR, 3.4, pr(hx('#C2185B') if i % 2 else hx('#D63C78'), rough=0.9))
    box(c.X(0.24), c.X(0.76), YB - 0.03, YB, FLOOR, 3.4, pr(hx('#F7E6C4'), rough=0.9))
    arch_band(c.xc, FLOOR + 1.15, 1.05, 1.22, YB - 0.2, YB - 0.05, mari, n=20)
    for i in range(15):
        t = math.pi * i / 14
        sphere((c.xc + 1.14 * math.cos(t), YB - 0.24, FLOOR + 1.15 + 1.14 * math.sin(t)), 0.11, mari2 if i % 2 else rani, n=6)
    for x in (c.xc - 1.14, c.xc + 1.14):
        cyl((x, YB - 0.13, FLOOR), 0.09, 1.15, mari, n=10)
    box(c.xc - 0.55, c.xc + 0.55, 2.5, 3.1, FLOOR + 0.2, FLOOR + 0.5, pr(hx('#F2E3C0'), rough=0.6))
    box(c.xc - 0.55, c.xc + 0.55, 3.0, 3.12, FLOOR + 0.5, FLOOR + 1.25, pr(hx('#F2E3C0'), rough=0.6))
    box(c.xc - 0.6, c.xc + 0.6, 2.98, 3.14, FLOOR + 1.25, FLOOR + 1.32, GOLD)
    for dx in (-0.62, 0.55):
        box(c.xc + dx, c.xc + dx + 0.07, 2.5, 3.1, FLOOR, FLOOR + 0.7, GOLD)
    for t in (0.2, 0.8):
        cyl((c.X(t), 1.4, FLOOR), 0.05, 0.5, BRASS, n=8)
        sphere((c.X(t), 1.4, FLOOR + 0.5), 0.26, BRASS, n=14, sc=(1, 1, 0.45))
        for k in range(6):
            sphere((c.X(t) + 0.15 * math.cos(k), 1.4 + 0.15 * math.sin(k), FLOOR + 0.57), 0.05, mari if k % 2 else rani, n=5)
    pendant(c.xc, 1.6, 2.7, WARM, power=30, shade=GOLD, kind='globe', r=0.14, bulb=30)
    for i in range(8):
        t = 2 * math.pi * i / 8
        sphere((c.xc + 0.32 * math.cos(t), 1.6 + 0.32 * math.sin(t), 2.5), 0.045, fairy, n=5)
    # haveli first floor: three cusped windows and a pierced parapet
    z1 = SIGN_TOP
    cornice(c, z1, trim, proj=0.14, h=0.12)
    upper(c, wall, z1 + 0.12, top - 0.85, [dict(x=c.X(0.18), w=0.85, lit=hx('#FFC98A'), curtain=hx('#C2185B')), dict(x=c.X(0.5), w=1.05, lit=hx('#FFD9A0'), curtain=hx('#C2185B')), dict(x=c.X(0.82), w=0.85)], z1 + 0.85, 1.75, arch=True, frame=pr(hx('#7A1239'), rough=0.5), chajja=False, es=2.6)
    for t, w in ((0.18, 0.85), (0.5, 1.05), (0.82, 0.85)):
        arch_band(c.X(t), z1 + 2.6 - w / 2, w / 2, w / 2 + 0.07, -0.03, 0.01, trim, n=14)
        box(c.X(t) - w / 2 - 0.1, c.X(t) + w / 2 + 0.1, -0.3, 0, z1 + 0.62, z1 + 0.78, trim)
    cornice(c, top - 0.85, trim, proj=0.3, h=0.1)
    jali(c, top - 0.75, 0.75, trim, cell=0.18)
    roof(c, top - 0.75)


def b_company(c):
    wall = plaster(hx('#ECEDEA'), stain=0.3, bump=0.08)
    green = pr(hx('#00594C'), rough=0.5)
    fr = pr(hx('#20262A'), rough=0.3, metal=0.6)
    top = 9.05
    base(c, wall, top, pr(hx('#C4C8C6'), rough=0.2), pr(hx('#F3F5F3'), rough=0.8), plinthm=plaster(hx('#4A5054'), stain=0.3))
    sf_glass(c, fr, door='r', kick=0, transom=2.72, mull=1.6)
    sign(c, brand('company').upper(), 'ArchivoBlack-Regular', em((1, 1, 1), 1.1, base=hx('#E8ECEA')), pr(hx('#00594C'), rough=0.5), size=0.42, sub='road freight · warehousing · cold chain', subfont='Poppins-SemiBold', subm=pr(hx('#00594C'), rough=0.5), spacing=1.05)
    lights(c, NEUT, power=190, n=2, spill=60)
    # network map: North Indian corridor as dots and lines
    mx0, mx1 = c.X(0.04), c.X(0.6)
    box(mx0, mx1, YB - 0.04, YB, FLOOR + 0.8, FLOOR + 2.2, em(hx('#F2F6F4'), 1.3, base=hx('#D9DEDB')))
    nodes = [(0.08, 0.72), (0.2, 0.6), (0.3, 0.42), (0.42, 0.5), (0.5, 0.3), (0.62, 0.36), (0.72, 0.22), (0.86, 0.3), (0.94, 0.14), (0.36, 0.78), (0.55, 0.66)]
    P = lambda p: (mx0 + p[0] * (mx1 - mx0), YB - 0.06, FLOOR + 0.8 + p[1] * 1.4)
    wire([P(p) for p in nodes[:9]], 0.012, green)
    wire([P(nodes[2]), P(nodes[9])], 0.009, green)
    wire([P(nodes[3]), P(nodes[10]), P(nodes[5])], 0.009, green)
    for i, p in enumerate(nodes):
        q = P(p)
        sphere((q[0], q[1] - 0.01, q[2]), 0.045 if i in (2, 4, 7) else 0.03, green, n=8)
    # counter and cartons on a pallet
    k0, k1 = c.X(0.64), c.X(0.97)
    box(k0, k1, 2.3, 2.85, FLOOR, FLOOR + 1.02, WHITE)
    box(k0, k1, 2.28, 2.3, FLOOR + 0.1, FLOOR + 0.9, green)
    box(k0 - 0.03, k1 + 0.03, 2.25, 2.9, FLOOR + 1.02, FLOOR + 1.06, fr)
    monitor(k0 + 0.35, 2.55, FLOOR + 1.06, 0.42, 0.26, em(hx('#DDEFE8'), 2.2))
    px = c.X(0.22)
    box(px - 0.6, px + 0.6, 1.0, 1.9, FLOOR, FLOOR + 0.12, WOOD_L)
    tape = pr(hx('#00594C'), rough=0.6)
    for (dx, dy, dz, sx, sz) in ((-0.3, 1.2, 0.12, 0.5, 0.42), (0.28, 1.25, 0.12, 0.52, 0.5), (-0.26, 1.2, 0.54, 0.46, 0.38), (0.25, 1.3, 0.62, 0.44, 0.36), (0.0, 1.3, 0.98, 0.5, 0.34)):
        box(px + dx - sx / 2, px + dx + sx / 2, dy, dy + 0.5, FLOOR + dz, FLOOR + dz + sz, CARD)
        box(px + dx - 0.035, px + dx + 0.035, dy - 0.004, dy, FLOOR + dz, FLOOR + dz + sz, tape)
    # clad office floors, green band
    z1 = SIGN_TOP
    for (zz0, zs, lits) in ((z1, z1 + 0.7, (0, 1)), (6.85, 7.1, (2,))):
        box(c.a, c.b, 0, WT, zz0, zs, wall)
        box(c.a, c.b, 0, WT, zs + 1.45, min(zz0 + 2.55, top - 0.42), wall)
        n = 4
        for i in range(n):
            x0 = c.a + i * c.W / n
            x1 = x0 + c.W / n
            box(x0 + 0.04, x1 - 0.04, 0.2, 0.22, zs, zs + 1.45, pr(hx('#F2F6F0'), rough=0.9, emit=hx('#F2F6F0'), es=1.9, always=True) if i in lits else DARKROOM)
            box(x0 + 0.04, x1 - 0.04, 0.1, 0.11, zs, zs + 1.45, GLASS_W)
            box(x0, x0 + 0.04, 0.03, 0.15, zs, zs + 1.45, fr)
            box(x1 - 0.04, x1, 0.03, 0.15, zs, zs + 1.45, fr)
        box(c.a, c.b, 0.03, 0.15, zs + 1.41, zs + 1.45, fr)
        box(c.a, c.b, 0.03, 0.15, zs, zs + 0.04, fr)
    for z in (z1 + 0.33, 6.6, 7.1):
        box(c.x0, c.x1, -0.015, 0, z, z + 0.015, pr(hx('#A9ADAA'), rough=0.6))
    box(c.x0, c.x1, -0.05, WT, top - 0.42, top, green)
    box(c.x0 + 0.02, c.x0 + 0.1, -0.03, 0, z1, top - 0.42, green)
    roof(c, top - 0.3)


def b_portfolio(c):
    wall = plaster(hx('#8A8A88'), stain=0.5)
    grey = pr(hx('#777777'), rough=0.9)
    top = 7.7
    base(c, wall, top, pr(hx('#4A4A4A'), rough=0.3), grey, plinthm=plaster(hx('#55565A'), stain=0.4))
    sf_glass(c, pr((0.02, 0.02, 0.02), rough=0.4), door='r', kick=0, transom=None, mull=9, doorw=0.95)
    sign(c, brand('portfolio'), 'Poppins-Medium', None, em((1.0, 0.98, 0.94), 7), size=0.38, sub='photographs', subm=em((0.9, 0.9, 0.88), 1.6), spacing=1.1, up=-0.02)
    lights(c, NEUT, power=45, n=1, tubes=False, spill=45)
    # five prints, each with its own picture light: the only colour in the room
    prints = [('#C2553A', 0.52, 0.72), ('#2F6F8F', 0.72, 0.5), ('#E3A82B', 0.5, 0.66), ('#3E6B4A', 0.68, 0.48), ('#8A3B6E', 0.46, 0.62)]
    x = c.X(0.05)
    for i, (colh, w, h) in enumerate(prints):
        xm = x + w / 2
        zb = FLOOR + 1.02 + (0.12 if i % 2 else 0)
        colr = hx(colh)
        framed(xm, zb, w, h, YB, pr(colr, rough=0.6, emit=colr, es=0.5 * lib.ON()), frame=WHITE)
        box(xm - w * 0.3, xm + w * 0.3, YB - 0.052, YB - 0.05, zb + h * 0.15, zb + h * 0.5, pr(tuple(v * 0.45 for v in colr), rough=0.6))
        cyl((xm - 0.12, YB - 0.14, zb + h + 0.14), 0.014, 0.24, BRASS, axis='x', n=6)
        spot((xm, YB - 0.5, zb + h + 0.55), 16, NEUT, (math.radians(38), 0, 0), size=0.8, blend=0.5)
        x += w + (c.W * 0.9 - sum(p[1] for p in prints)) / 4
    # camera on a tripod in the window
    tx = c.X(0.22)
    for ang in (90, 210, 330):
        t = math.radians(ang)
        wire([(tx, 1.0, FLOOR + 1.25), (tx + 0.38 * math.cos(t), 1.0 + 0.38 * math.sin(t), FLOOR)], 0.014, BLACK)
    box(tx - 0.11, tx + 0.11, 0.92, 1.08, FLOOR + 1.25, FLOOR + 1.41, BLACK)
    cyl((tx, 0.92, FLOOR + 1.33), 0.055, 0.14, BLACK, axis='y', n=12)
    cyl((tx, 0.78, FLOOR + 1.33), 0.045, 0.012, pr((0.15, 0.2, 0.3), rough=0.05, metal=1), axis='y', n=12)
    box(c.X(0.55), c.X(0.9), 1.6, 2.1, FLOOR, FLOOR + 0.42, WHITE)
    upper(c, wall, SIGN_TOP, top - 0.25, [dict(x=c.xc, w=c.W - 1.0)], SIGN_TOP + 0.75, 1.9, frame=pr((0.02, 0.02, 0.02), rough=0.4), cross=False)
    for t in (0.33, 0.67):
        box(c.X(t) - 0.02, c.X(t) + 0.02, 0.05, 0.14, SIGN_TOP + 0.75, SIGN_TOP + 2.65, pr((0.02, 0.02, 0.02), rough=0.4))
    coping(c, top, plaster(hx('#6E6E6C'), stain=0.4))
    roof(c, top - 0.2)


def b_saas(c):
    wall = plaster(hx('#E6E9EE'), stain=0.3, bump=0.08)
    ink = pr(hx('#12161C'), rough=0.4)
    lime = hx('#B6F000')
    top = 8.1
    base(c, wall, top, pr(hx('#C9CED6'), rough=0.25), pr(hx('#F3F5F8'), rough=0.8), plinthm=plaster(hx('#3A3F47'), stain=0.3))
    sf_glass(c, ink, door='l', kick=0, transom=None, mull=9)
    sign(c, brand('saas').lower(), 'Righteous-Regular', ink, em(lime, 7), size=0.5, sub='route planning for local deliveries', subfont='Poppins-Medium', subm=em((0.9, 0.93, 0.96), 1.5), up=0.02)
    lights(c, COOL, power=170, n=2, spill=60)
    # wall screen with a delivery round
    sx0, sx1 = c.X(0.3), c.X(0.95)
    box(sx0, sx1, YB - 0.06, YB, FLOOR + 0.95, FLOOR + 2.2, ink)
    box(sx0 + 0.04, sx1 - 0.04, YB - 0.065, YB - 0.06, FLOOR + 0.99, FLOOR + 2.16, em(hx('#22303F'), 0.9, base=hx('#161C24')))
    for i in range(1, 6):
        xg = sx0 + i * (sx1 - sx0) / 6
        box(xg - 0.004, xg + 0.004, YB - 0.068, YB - 0.065, FLOOR + 0.99, FLOOR + 2.16, em(hx('#3A4A5C'), 1.0))
    for j in range(1, 4):
        zg = FLOOR + 0.99 + j * 1.17 / 4
        box(sx0 + 0.04, sx1 - 0.04, YB - 0.068, YB - 0.065, zg - 0.004, zg + 0.004, em(hx('#3A4A5C'), 1.0))
    stops = [(0.1, 0.2), (0.24, 0.62), (0.4, 0.4), (0.52, 0.78), (0.66, 0.55), (0.8, 0.8), (0.9, 0.3), (0.62, 0.18), (0.36, 0.14), (0.1, 0.2)]
    P = lambda p: (sx0 + 0.04 + p[0] * (sx1 - sx0 - 0.08), YB - 0.08, FLOOR + 0.99 + p[1] * 1.17)
    wire([P(p) for p in stops], 0.012, em(lime, 5))
    for p in stops[:-1]:
        q = P(p)
        sphere((q[0], q[1] - 0.005, q[2]), 0.04, em((1, 1, 1), 5), n=8)
    # desks and screens
    for i, t in enumerate((0.44, 0.76)):
        x = c.X(t)
        desk(x - 0.6, x + 0.6, 1.5, 2.15, FLOOR, WHITE)
        monitor(x - 0.2, 1.95, FLOOR + 0.74, 0.5, 0.3, em(hx('#DCE8F5') if i else hx('#E8F6C0'), 2.6))
        box(x + 0.2, x + 0.5, 1.65, 1.86, FLOOR + 0.74, FLOOR + 0.76, STEEL)
        chair(x, 1.15, ink)
    sphere((c.X(0.14), 2.4, FLOOR + 0.26), 0.42, pr(lime, rough=0.9), n=14, sc=(1, 1, 0.62))
    plant(c.X(0.17), 3.2, FLOOR, s=2.0, pot=WHITE)
    upper(c, wall, SIGN_TOP, top - 0.3, [dict(x=c.X(0.3), w=c.W * 0.5, lit=hx('#DCE8F5')), dict(x=c.X(0.82), w=c.W * 0.26)], SIGN_TOP + 0.8, 1.7, frame=ink, cross=False, sill=False, es=1.7)
    for t in (0.18, 0.42):
        box(c.X(t) - 0.02, c.X(t) + 0.02, 0.05, 0.14, SIGN_TOP + 0.8, SIGN_TOP + 2.5, ink)
    box(c.x0, c.x1, -0.04, WT, top - 0.3, top, ink)
    box(c.x0, c.x1, -0.045, -0.04, top - 0.3, top - 0.26, pr(lime, rough=0.5))
    roof(c, top - 0.2)
    ac_unit(c.X(0.64), SIGN_TOP + 2.75)


def b_industrial(c):
    wall = plaster(hx('#DDE1E4'), stain=0.6)
    blue = pr(hx('#006D9C'), rough=0.5)
    top = 8.0
    base(c, wall, top, pr(hx('#8F969B'), rough=0.3, bump=0.1), pr(hx('#E9EDF0'), rough=0.8), plinthm=plaster(hx('#5C6368'), stain=0.5))
    sf_glass(c, STEEL, door='l', kick=0.4, kickm=blue, transom=2.72, mull=1.5)
    sign(c, brand('industrial').upper(), 'Anton-Regular', blue, em((1, 1, 1), 5), size=0.46, sub='industrial valves · manufacturers & exporters', subfont='Poppins-SemiBold', subm=pr((1, 1, 1), rough=0.6), spacing=1.06, up=0.02)
    for x in (c.X(0.25), c.X(0.75)):
        spot((x, -0.5, 4.75), 12, COOL, (math.radians(48), 0, 0), size=1.4, blend=0.8)
    lights(c, COOL, power=210, n=2, spill=60)

    def valve(x, y, z, s, body, wheel):
        cyl((x - 0.2 * s, y, z + 0.1 * s), 0.07 * s, 0.4 * s, body, axis='x', n=12)
        for dx in (-0.2, 0.17):
            cyl((x + dx * s, y, z + 0.1 * s), 0.11 * s, 0.03 * s, body, axis='x', n=14)
        cyl((x, y, z + 0.1 * s), 0.06 * s, 0.26 * s, body, n=10)
        cyl((x, y, z + 0.36 * s), 0.09 * s, 0.025 * s, body, n=12)
        cyl((x, y, z + 0.38 * s), 0.014 * s, 0.14 * s, CHROME, n=6)
        torus((x, y, z + 0.5 * s), 0.11 * s, 0.014 * s, wheel, axis='z', n=16, m=6)
        for k in range(3):
            t = math.pi * k / 3
            wire([(x - 0.11 * s * math.cos(t), y - 0.11 * s * math.sin(t), z + 0.5 * s), (x + 0.11 * s * math.cos(t), y + 0.11 * s * math.sin(t), z + 0.5 * s)], 0.008 * s, wheel)

    bodies = [pr(hx('#2F3438'), rough=0.45, metal=0.7), pr(hx('#B08D57'), rough=0.3, metal=1), pr(hx('#006D9C'), rough=0.45), pr(hx('#5E666C'), rough=0.4, metal=0.8)]
    wheels = [pr(hx('#D7263D'), rough=0.45), pr(hx('#006D9C'), rough=0.45), pr(hx('#111316'), rough=0.45)]
    for k in range(3):
        z = FLOOR + 0.62 + k * 0.62
        box(c.X(0.36), c.X(0.98), YB - 0.42, YB, z - 0.04, z, STEEL)
        n = 5
        for i in range(n):
            valve(c.X(0.42) + i * (c.W * 0.5 / (n - 1)), YB - 0.22, z, 0.72 + 0.08 * ((i + k) % 3), bodies[(i + k) % 4], wheels[(i + 2 * k) % 3])
    for x in (c.X(0.36), c.X(0.98) - 0.04):
        box(x, x + 0.04, YB - 0.42, YB - 0.38, FLOOR, FLOOR + 2.0, STEEL)
    # one big gate valve on a stand in the window
    bx = c.X(0.72)
    box(bx - 0.4, bx + 0.4, 0.8, 1.5, FLOOR, FLOOR + 0.5, blue)
    valve(bx, 1.15, FLOOR + 0.5, 2.3, pr(hx('#006D9C'), rough=0.4), pr(hx('#D7263D'), rough=0.4))
    spot((bx, 0.7, 3.4), 50, NEUT, (math.radians(12), 0, 0), size=0.9, blend=0.5)
    k0, k1 = c.X(0.38), c.X(0.56)
    box(c.X(0.4), c.X(0.62), 2.0, 2.5, FLOOR, FLOOR + 1.0, pr(hx('#F2F4F5'), rough=0.6))
    box(c.X(0.4), c.X(0.62), 1.98, 2.0, FLOOR + 0.2, FLOOR + 0.8, blue)
    upper(c, wall, SIGN_TOP, top - 0.9, [dict(x=c.X(0.22), w=1.0, lit=hx('#E6F0F5')), dict(x=c.X(0.78), w=1.0)], SIGN_TOP + 0.9, 1.4, frame=STEEL, grille=True, chajja=True, es=1.8)
    box(c.X(0.5) - 0.9, c.X(0.5) + 0.9, -0.03, 0, SIGN_TOP + 1.0, SIGN_TOP + 2.2, blue)
    text('VV', c.X(0.5), SIGN_TOP + 1.6, -0.035, 0.8, 'Anton-Regular', pr((1, 1, 1), rough=0.6), extrude=0.004)
    box(c.x0, c.x1, -0.03, 0, top - 0.95, top - 0.85, blue)
    coping(c, top)
    roof(c, top - 0.8)
    tank(c.X(0.2), top - 0.8)
    pipe(c.x1 - 0.14, FLOOR, top - 0.9)


def b_rohit(c):
    wall = plaster(hx('#22344F'), stain=0.4)
    trim = plaster(hx('#F3EEE2'), stain=0.3)
    lamp = hx('#FFB52E')
    top = 8.2
    base(c, wall, top, WOOD_L, pr(hx('#F3EEE2'), rough=0.9), plinthm=plaster(hx('#5A6270'), stain=0.4))
    sf_glass(c, WOOD_M, door='r', kick=0.3, kickm=WOOD_M, transom=None, mull=9, handle=BRASS)
    sign(c, 'Rohit Sharma', 'Poppins-SemiBold', pr(hx('#0E1A2F'), rough=0.5), em(lamp, 8), size=0.48, sub='websites · chatbots · voice agents', subm=em(hx('#F3EEE2'), 2), up=0.02)
    lights(c, SOFT, power=95, n=2, tubes=False, spill=65)
    # the desk: two screens, a lamp, a shelf of books
    d0, d1 = c.X(0.3), c.X(0.82)
    desk(d0, d1, 1.6, 2.35, FLOOR, WOOD_L)
    monitor(d0 + 0.55, 2.15, FLOOR + 0.74, 0.62, 0.36, em(hx('#16202E'), 0.6, base=hx('#0E141C')))
    for k in range(6):
        w = 0.12 + 0.07 * ((k * 5) % 4)
        box(d0 + 0.3 + 0.03 * (k % 3), d0 + 0.3 + 0.03 * (k % 3) + w, 2.14, 2.146, FLOOR + 1.16 - k * 0.045, FLOOR + 1.175 - k * 0.045, em((lamp, hx('#8FD3FF'), hx('#F3EEE2'))[k % 3], 4))
    monitor(d0 + 1.28, 2.15, FLOOR + 0.74, 0.56, 0.36, em(hx('#16202E'), 0.6, base=hx('#0E141C')))
    for k in range(13):
        hgt = 0.03 + 0.11 * abs(math.sin(k * 1.3)) * (1 - abs(k - 6) / 9)
        box(d0 + 1.05 + k * 0.036, d0 + 1.07 + k * 0.036, 2.14, 2.146, FLOOR + 1.04 - hgt, FLOOR + 1.04 + hgt, em(lamp, 5))
    cyl((d1 - 0.22, 1.95, FLOOR + 0.74), 0.07, 0.02, BLACK, n=12)
    wire([(d1 - 0.22, 1.95, FLOOR + 0.76), (d1 - 0.1, 1.95, FLOOR + 1.15), (d1 - 0.32, 1.9, FLOOR + 1.32)], 0.012, BLACK)
    cyl((d1 - 0.4, 1.9, FLOOR + 1.24), 0.1, 0.1, BLACK, r2=0.04, n=12)
    point((d1 - 0.4, 1.9, FLOOR + 1.2), 16, WARM)
    chair((d0 + d1) / 2, 1.1, pr((0.03, 0.03, 0.03), rough=0.6))
    pal = [pr(hx(h), rough=0.6) for h in ('#FFB52E', '#22344F', '#F3EEE2', '#B5533C', '#5A7090', '#121722')]
    for k in range(3):
        z = FLOOR + 1.0 + k * 0.5
        box(c.X(0.04), c.X(0.26), YB - 0.28, YB, z - 0.035, z, WOOD_M)
        shelf_books(c.X(0.05), c.X(0.25), YB - 0.03, z, c.rnd, pal, h=0.32, fill=0.85)
    plant(c.X(0.92), 2.9, FLOOR, s=2.2, pot=pr(hx('#F3EEE2'), rough=0.6))
    framed(c.X(0.56), FLOOR + 1.5, 1.1, 0.62, YB, pr(hx('#F7F4EC'), rough=0.9), frame=WOOD_M)
    wire([(c.X(0.56) - 0.42 + i * 0.12, YB - 0.06, FLOOR + 1.62 + 0.3 * abs(math.sin(i * 1.1))) for i in range(8)], 0.008, pr(hx('#22344F'), rough=0.6))
    pendant(c.X(0.56), 1.9, 2.7, WARM, power=26, shade=pr(lamp, rough=0.4), kind='cone', r=0.24)
    # first floor: he lives over the shop; warm window, small balcony
    z1 = SIGN_TOP
    cornice(c, z1, trim, proj=0.12, h=0.1)
    upper(c, wall, z1 + 0.1, top - 0.85, [dict(x=c.X(0.3), w=1.15, lit=hx('#FFD08A'), curtain=hx('#F3EEE2')), dict(x=c.X(0.76), w=0.85)], z1 + 0.85, 1.6, frame=trim, shutters=pr(hx('#F3EEE2'), rough=0.7), chajja=True, es=2.8)
    cornice(c, top - 0.85, trim, proj=0.16, h=0.12)
    balustrade(c, top - 0.7, 0.7, trim)
    roof(c, top - 0.75)
    plant(c.X(0.85), 0.6, top - 0.75, s=1.6)


BAYS = [
    ('restaurant', 6.0, b_restaurant), ('store', 5.4, b_store), ('lawfirm', 5.4, b_lawfirm), ('cafe', 5.4, b_cafe),
    ('realestate', 5.4, b_realestate), ('clinic', 5.4, b_clinic), ('jewellery', 6.0, b_jewellery), ('gym', 5.4, b_gym),
    ('travel', 5.4, b_travel), ('salon', 5.4, b_salon), ('accountants', 4.8, b_accountants), ('hotel', 5.4, b_hotel),
    ('garage', 6.0, b_garage), ('interiors', 5.4, b_interiors), ('school', 9.0, b_school), ('weddings', 6.0, b_weddings),
    ('company', 5.4, b_company), ('portfolio', 4.8, b_portfolio), ('saas', 5.4, b_saas), ('industrial', 6.0, b_industrial),
    ('rohit', 5.4, b_rohit),
]
CAP = 6.0  # scenery at each end of the street

LAYOUT = []
x = CAP
for slug, w, fn in BAYS:
    LAYOUT.append(dict(slug=slug, x0=round(x, 3), x1=round(x + w, 3)))
    x += w
TOTAL = x + CAP


def cap(x0, x1, seed):
    """End of the street: an old garden wall with a tree behind it."""
    rnd = random.Random(seed)
    wall = plaster(hx('#C9BFA9'), stain=0.8)
    box(x0, x1, 0, 0.3, 0, 2.6, wall)
    box(x0, x1, -0.04, 0.34, 2.6, 2.72, STONE_L)
    box(x0, x1, -0.5, 0, 0.15, 0.22, STONE)
    for xp in (x0 + 0.2, (x0 + x1) / 2 - 0.2, x1 - 0.6):
        box(xp, xp + 0.4, -0.06, 0.36, 0, 2.95, wall)
        box(xp - 0.04, xp + 0.44, -0.1, 0.4, 2.95, 3.05, STONE_L)
    bark = pr(hx('#4A3A2C'), rough=0.9, bump=0.5, bscale=30)
    tx = (x0 + x1) / 2 + rnd.uniform(-0.6, 0.6)
    cyl((tx, 2.6, 0), 0.3, 4.2, bark, r2=0.2, n=10)
    for (dx, dz, r) in ((0, 6.0, 1.7), (-1.4, 5.2, 1.3), (1.3, 5.3, 1.35), (-0.6, 7.0, 1.25), (0.8, 6.9, 1.15), (-2.1, 6.1, 0.9), (2.0, 6.2, 0.85), (0.1, 4.6, 1.1)):
        sphere((tx + dx, 2.6 + dx * 0.2, dz), r, LEAF if int(dx * 10) % 2 else LEAF2, n=12, sc=(1, 0.8, 0.8))
    box(x0, x1, 0.3, 6, 0, 0.12, pr(hx('#4E5A3A'), rough=0.95, bump=0.4))


def build_street():
    lib.use(MAIN)
    only = ONLY.split(',') if ONLY else None
    for (slug, w, fn), lay in zip(BAYS, LAYOUT):
        if only and slug not in only:
            continue
        fn(C(slug, lay['x0'], w))
    if not only:
        cap(0, CAP, 1)
        cap(TOTAL - CAP, TOTAL, 2)
    # ground
    pave, road = ground('pave'), ground('road')
    box(-4, TOTAL + 4, -3.0, 0.0, 0.0, 0.15, pave)
    box(-4, TOTAL + 4, -3.14, -3.0, 0.0, 0.16, stripes(hx('#D9B21E'), hx('#101010'), 0.6, 'X', rough=0.6))
    box(-4, TOTAL + 4, -12, -3.14, -0.05, 0.0, road)
    MAIN.flush()


# ───────────────────────── foreground sprites ─────────────────────────
SPRITES = []


def sprite(name, w):
    """Reserve a strip of the foreground stage for one sprite; returns its centre x."""
    x0 = sum(s['w'] for s in SPRITES) + 1.0 * len(SPRITES)
    SPRITES.append(dict(name=name, x0=x0, w=w))
    return x0 + w / 2


def build_fg():
    lib.use(FGB)
    Y = -4.6
    post = pr(hx('#1E2A26'), rough=0.5, metal=0.4)
    # street lamp
    x = sprite('lamp', 1.8)
    cyl((x, Y, 0), 0.11, 0.9, post, r2=0.07, n=12)
    cyl((x, Y, 0.9), 0.06, 4.9, post, r2=0.045, n=10)
    wire([(x, Y, 5.8), (x + 0.1, Y, 6.25), (x + 0.4, Y, 6.5), (x + 0.75, Y, 6.42)], 0.03, post, col=FG)
    cyl((x + 0.75, Y, 6.12), 0.2, 0.3, post, r2=0.06, n=14)
    sphere((x + 0.75, Y, 6.12), 0.13, pr((1, 0.95, 0.8), emit=(1.0, 0.78, 0.45), es=30, always=True), n=10)
    torus((x, Y, 1.0), 0.09, 0.025, post, axis='z', n=12, m=6)
    # tree with painted trunk
    x = sprite('tree', 5.6)
    bark = pr(hx('#3E3024'), rough=0.9, bump=0.6, bscale=26)
    cyl((x, Y - 0.2, 0), 0.24, 1.15, pr(hx('#E9E4D8'), rough=0.8), r2=0.22, n=12)
    cyl((x, Y - 0.2, 1.15), 0.22, 0.28, pr(hx('#8A3B24'), rough=0.8), r2=0.215, n=12)
    cyl((x, Y - 0.2, 1.43), 0.215, 3.2, bark, r2=0.15, n=12)
    wire([(x, Y - 0.2, 4.3), (x - 0.7, Y - 0.2, 5.4), (x - 1.2, Y - 0.2, 6.2)], 0.07, bark, col=FG)
    wire([(x, Y - 0.2, 4.4), (x + 0.6, Y - 0.2, 5.6), (x + 1.0, Y - 0.2, 6.5)], 0.07, bark, col=FG)
    rnd = random.Random(7)
    for (dx, dz, r) in ((0, 7.1, 1.5), (-1.3, 6.5, 1.15), (1.2, 6.7, 1.2), (-0.5, 8.0, 1.05), (0.7, 7.9, 0.95), (-2.0, 7.2, 0.75), (1.95, 7.4, 0.7), (0.1, 6.0, 0.95), (-1.0, 5.8, 0.6), (1.1, 5.9, 0.55)):
        sphere((x + dx, Y - 0.2 + rnd.uniform(-0.4, 0.4), dz), r, LEAF if rnd.random() < 0.5 else LEAF2, n=14, sc=(1, 0.8, 0.8))
    # concrete pole with box and stray loops
    x = sprite('pole', 2.6)
    conc = pr(hx('#8C8A84'), rough=0.9, bump=0.3)
    box(x - 0.09, x + 0.09, Y - 0.09, Y + 0.09, 0, 8.6, conc)
    box(x - 0.85, x + 0.85, Y - 0.04, Y + 0.04, 8.0, 8.1, IRON)
    box(x - 0.6, x + 0.6, Y - 0.04, Y + 0.04, 7.45, 7.53, IRON)
    for dx in (-0.78, -0.4, 0.4, 0.78):
        cyl((x + dx, Y, 8.1), 0.035, 0.13, pr(hx('#6B3A2A'), rough=0.4), n=8)
    box(x - 0.2, x + 0.2, Y - 0.24, Y - 0.09, 2.3, 2.9, pr(hx('#7C8287'), rough=0.5, metal=0.5))
    wire([(x + 0.1, Y - 0.1, 7.5), (x + 0.3, Y - 0.1, 6.9), (x + 0.12, Y - 0.1, 6.4), (x + 0.1, Y - 0.1, 2.9)], 0.014, BLACK, col=FG)
    wire([(x - 0.1, Y - 0.1, 7.5), (x - 0.42, Y - 0.1, 7.0), (x - 0.3, Y - 0.1, 6.6), (x - 0.5, Y - 0.1, 7.1), (x - 0.12, Y - 0.1, 7.45)], 0.012, BLACK, col=FG)
    # bicycle on its stand
    x = sprite('cycle', 2.4)
    fr = pr((0.02, 0.02, 0.022), rough=0.35, metal=0.5)
    yb = Y + 0.5
    for dx in (-0.55, 0.55):
        torus((x + dx, yb, 0.36), 0.33, 0.022, RUBBER, axis='y', n=28, m=6)
        torus((x + dx, yb, 0.36), 0.3, 0.008, CHROME, axis='y', n=24, m=5)
        for k in range(8):
            t = math.pi * k / 8
            wire([(x + dx - 0.3 * math.cos(t), yb, 0.36 - 0.3 * math.sin(t)), (x + dx + 0.3 * math.cos(t), yb, 0.36 + 0.3 * math.sin(t))], 0.003, CHROME, col=FG)
    for a, b in (((-0.55, 0.36), (-0.15, 0.36)), ((-0.15, 0.36), (-0.3, 0.92)), ((-0.3, 0.92), (0.36, 0.95)), ((0.36, 0.95), (-0.15, 0.36)), ((-0.55, 0.36), (-0.3, 0.92)), ((0.36, 0.95), (0.55, 0.36)), ((0.36, 0.95), (0.33, 1.1)), ((-0.3, 0.92), (-0.33, 1.02))):
        wire([(x + a[0], yb, a[1]), (x + b[0], yb, b[1])], 0.016, fr, col=FG)
    wire([(x + 0.2, yb - 0.2, 1.1), (x + 0.33, yb, 1.1), (x + 0.2, yb + 0.2, 1.1)], 0.012, CHROME, col=FG)
    box(x - 0.45, x - 0.22, yb - 0.07, yb + 0.07, 1.0, 1.05, pr(hx('#3A2416'), rough=0.6))
    box(x - 0.78, x - 0.42, yb - 0.12, yb + 0.12, 0.72, 0.75, fr)
    # planters
    x = sprite('planters', 2.2)
    for dx, s in ((-0.6, 1.9), (0.05, 2.6), (0.65, 1.6)):
        plant(x + dx, Y + 0.9, 0, s=s, leaf=LEAF2 if s > 2 else LEAF)
    # post box, pillar type
    x = sprite('postbox', 1.2)
    redp = pr(hx('#B01E22'), rough=0.4)
    cyl((x, Y + 0.6, 0), 0.25, 0.12, BLACK, n=18)
    cyl((x, Y + 0.6, 0.12), 0.22, 1.1, redp, n=18)
    sphere((x, Y + 0.6, 1.22), 0.25, redp, n=18, sc=(1, 1, 0.45), half=True)
    box(x - 0.12, x + 0.12, Y + 0.37, Y + 0.39, 0.92, 0.96, BLACK)
    FGB.flush()


# ───────────────────────── light, camera, render ─────────────────────────
def setup_world():
    w = bpy.data.worlds.new('dusk')
    scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs[1].default_value = -1
    mr.inputs[2].default_value = 1
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], mr.inputs[0])
    nt.links.new(mr.outputs[0], ramp.inputs[0])
    els = ramp.color_ramp.elements
    els[0].position = 0.0
    els[0].color = (0.012, 0.016, 0.03, 1)
    els[1].position = 1.0
    els[1].color = (0.035, 0.085, 0.30, 1)
    for pos, colr in ((0.47, (0.02, 0.03, 0.06, 1)), (0.515, (0.62, 0.36, 0.30, 1)), (0.6, (0.20, 0.26, 0.48, 1)), (0.75, (0.07, 0.14, 0.40, 1))):
        e = els.new(pos)
        e.color = colr
    bg.inputs['Strength'].default_value = float(arg('world', 1.45))
    nt.links.new(ramp.outputs[0], bg.inputs['Color'])
    nt.links.new(bg.outputs[0], out.inputs['Surface'])
    # the last of the daylight, from the left: gives the street its soft shadows
    sun = bpy.data.lights.new('afterglow', 'SUN')
    sun.energy = float(arg('sun', 0.5))
    sun.color = (0.75, 0.82, 1.0)
    sun.angle = math.radians(40)
    o = bpy.data.objects.new('afterglow', sun)
    o.rotation_euler = (math.radians(58), 0, math.radians(-38))
    scene.collection.objects.link(o)


def setup_render(x0, x1, out, transparent=True):
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == 'METAL')
    cy = scene.cycles
    cy.device = 'GPU'
    cy.samples = SAMPLES
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.015
    cy.use_denoising = True
    cy.max_bounces = 7
    cy.diffuse_bounces = 3
    cy.glossy_bounces = 3
    cy.transmission_bounces = 6
    cy.transparent_max_bounces = 10
    cy.sample_clamp_indirect = 6.0
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.compression = 60
    vs = scene.view_settings
    try:
        vs.view_transform = 'AgX'
        vs.look = arg('look', 'AgX - Medium High Contrast')
    except Exception as e:
        print('view transform fallback', e)
    vs.exposure = float(arg('exposure', 0.0))
    w = x1 - x0
    scene.render.resolution_x = int(round(w * PPM * SCALE))
    scene.render.resolution_y = int(round((SMAX - SMIN) * PPM * SCALE))
    scene.render.resolution_percentage = 100
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.sensor_fit = 'HORIZONTAL'
    cam.ortho_scale = w
    cam.clip_start = 0.5
    cam.clip_end = 200
    o = bpy.data.objects.new('cam', cam)
    sc = (SMIN + SMAX) / 2
    up = (0, math.sin(PITCH), math.cos(PITCH))
    fw = (0, math.cos(PITCH), -math.sin(PITCH))
    D = 60
    o.location = ((x0 + x1) / 2, sc * up[1] - D * fw[1], sc * up[2] - D * fw[2])
    o.rotation_euler = (math.pi / 2 - PITCH, 0, 0)
    scene.collection.objects.link(o)
    scene.camera = o
    scene.render.filepath = out
    return o


if MODE == 'layout':
    fgw = []
    build_fg()
    data = dict(ppm=PPM, height=int(round((SMAX - SMIN) * PPM)), smin=SMIN, smax=SMAX, total=TOTAL, cap=CAP, pier=PIER,
                ground=round((0 - SMIN) / (SMAX - SMIN), 5),
                tiles=LAYOUT, sprites=SPRITES)
    json.dump(data, open(os.path.join(HERE, 'layout.json'), 'w'), indent=1)
    print('layout written', TOTAL, 'm')
elif MODE == 'render':
    X0 = float(arg('x0', 0))
    X1 = float(arg('x1', TOTAL))
    setup_world()
    build_street()
    setup_render(X0, X1, os.path.abspath(arg('out', '/tmp/street.png')))
    bpy.ops.render.render(write_still=True)
    print('rendered', X0, X1, LIGHTS)
elif MODE == 'fg':
    setup_world()
    build_fg()
    # a ground-coloured bounce so the undersides are not black
    outdir = os.path.abspath(arg('out', '/tmp/fg'))
    os.makedirs(outdir, exist_ok=True)
    for s in SPRITES:
        for ob in list(scene.collection.objects):
            if ob.type == 'CAMERA':
                bpy.data.objects.remove(ob)
        setup_render(s['x0'], s['x0'] + s['w'], os.path.join(outdir, s['name'] + '.png'))
        bpy.ops.render.render(write_still=True)
    print('sprites rendered')
