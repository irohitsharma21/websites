# One long aluminium baking tray with a sheet of parchment, seen from the front and a little above.
#   node scripts/blender.mjs apps/cafe/blender/tray.py -- --samples 64
from common import *

W, H = 1600, 420
s = setup(W, H)
steel = mat('steel', '#aeb4c2', 0.3, 1.0, noise=0.12, scale=14, bump=0.05)
paper = mat('paper', '#fff3da', 0.85, noise=0.05, scale=5, bump=0.2)
A, D, RIM = 1.2, 0.36, 0.115


def ring(a, d, r, z, n=10):
    out = []
    for cx, cy, a0 in ((a - r, d - r, 0), (-a + r, d - r, 90), (-a + r, -d + r, 180), (a - r, -d + r, 270)):
        for k in range(n + 1):
            t = math.radians(a0 + 90 * k / n)
            out.append((cx + r * math.cos(t), cy + r * math.sin(t), z))
    return out


rings = [ring(A - 0.05, D - 0.05, 0.06, 0.0), ring(A - 0.02, D - 0.02, 0.08, 0.02), ring(A, D, 0.09, RIM), ring(A + 0.022, D + 0.022, 0.1, RIM + 0.012), ring(A + 0.04, D + 0.04, 0.11, RIM), ring(A + 0.036, D + 0.036, 0.11, RIM - 0.022)]
n = len(rings[0])
v = [p for r in rings for p in r]
f = [tuple(range(n))]
for i in range(len(rings) - 1):
    for k in range(n):
        a, b = i * n + k, i * n + (k + 1) % n
        f.append((a, b, b + n, a + n))
t = obj('tray', v, f, steel, True)
so = t.modifiers.new('s', 'SOLIDIFY')
so.thickness = 0.006
# parchment: lies on the floor and climbs the back and the ends a little
gx, gy = 120, 40
v, f = [], []
for j in range(gy + 1):
    for i in range(gx + 1):
        x = -1.17 + 2.34 * i / gx
        y = -0.31 + 0.66 * j / gy
        z = 0.007 + max(0, y - 0.27) * 0.8 + max(0, abs(x) - 1.11) * 0.25
        z += 0.004 * math.sin(x * 9 + y * 7) * math.sin(y * 16 + 1) + 0.004
        v.append((x, y, z))
for j in range(gy):
    for i in range(gx):
        a = j * (gx + 1) + i
        f.append((a, a + 1, a + gx + 2, a + gx + 1))
obj('paper', v, f, paper, True)

cam = bpy.data.cameras.new('c')
o = bpy.data.objects.new('c', cam)
el = math.radians(27)
o.location = (0, -9 * math.cos(el), 9 * math.sin(el))
o.rotation_euler = (math.pi / 2 - el, 0, 0)
s.collection.objects.link(o)
s.camera = o
cam.lens = 36 * 9 / 2.62
s.world.node_tree.nodes['Background'].inputs[0].default_value = srgb('#ffe9c8')
s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.45
area(-2.5, -1.5, 3.2, (0, 0, 0), 1.6, 62, '#ffe2b0')
area(2.8, 1.6, 1.6, (0, 0, 0), 1.0, 30, '#ff9a4a')
area(0, -3.5, 0.9, (0, 0, 0), 2.4, 20, '#fff3e0')
s.render.filepath = os.path.join(OUT, 'tray.png')
bpy.ops.render.render(write_still=True)
