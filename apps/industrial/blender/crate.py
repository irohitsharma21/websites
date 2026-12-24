# The DN 150 gate valve in its export case: same dimensions as lib/valveScene.ts, one wall of the case taken off.

import bpy, sys, math, bmesh
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def opt(name, default):
    return type(default)(argv[argv.index(name) + 1]) if name in argv else default
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"; prefs.get_devices()
for d in prefs.devices: d.use = (d.type == "METAL")
scene.cycles.device = "GPU"
scene.cycles.samples = opt("--samples", 64)
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "AgX"
scene.render.resolution_percentage = opt("--pct", 100)
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True

def material(name, color, rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for k, v in kw.items(): b.inputs[k.replace("_", " ")].default_value = v
    return m
def link(m, a, b): m.node_tree.links.new(a, b)
def add(name, mesh, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, mesh); scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if mat: mesh.materials.append(mat)
    if parent: o.parent = parent
    return o
def lathe(pts, seg=96, smooth=True, angle=35):
    """Solid of revolution about Z from (radius, z) pairs."""
    vs, fs = [], []
    n = len(pts)
    for i in range(seg):
        a = i / seg * math.tau
        for r, z in pts: vs.append((max(r, 1e-5) * math.cos(a), max(r, 1e-5) * math.sin(a), z))
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1): fs.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me = bpy.data.meshes.new("lathe"); me.from_pydata(vs, [], fs); me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    if smooth:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(angle))
    return me
def box(w, d, h, bevel=0.0, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.5, affect="EDGES")
    me = bpy.data.meshes.new("box"); bm.to_mesh(me); bm.free()
    if bevel:
        me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(40))
    return me
def look(o, at): o.rotation_euler = (Vector(at) - o.location).to_track_quat("-Z", "Y").to_euler()
def area(loc, at, size, power, color=(1, 1, 1), size_y=None):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.size = size; l.color = color
    if size_y: l.shape = "RECTANGLE"; l.size_y = size_y
    o = bpy.data.objects.new("a", l); scene.collection.objects.link(o); o.location = loc; look(o, at); return o
def camera(loc, at, lens, fstop=0, focus=None):
    c = bpy.data.cameras.new("c"); c.lens = lens; c.clip_end = 1000
    o = bpy.data.objects.new("c", c); scene.collection.objects.link(o); o.location = loc; look(o, at); scene.camera = o
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or at) - Vector(loc)).length
    return o
def save(path, w, h, transparent=False):
    r = scene.render; r.resolution_x = w; r.resolution_y = h; r.film_transparent = transparent
    r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA" if transparent else "RGB"; r.filepath = path
    bpy.ops.render.render(write_still=True)

scene.cycles.sample_clamp_indirect = 8
bg = world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.055, 0.065, 0.078, 1); bg.inputs[1].default_value = 0.5
S = 0.01  # valve drawn in millimetres, scene in decimetres
def bumpy(m, scale, strength, dist=0.02):
    nt = m.node_tree; no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = scale; no.inputs["Detail"].default_value = 5
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = strength; b.inputs["Distance"].default_value = dist
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
    nt.links.new(no.outputs["Fac"], b.inputs["Height"]); nt.links.new(b.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
cast = material("cast", (0.40, 0.43, 0.45), 0.42, 0.85); bumpy(cast, 0.35, 0.35, 0.8)
mach = material("mach", (0.62, 0.64, 0.66), 0.25, 1.0); pol = material("pol", (0.8, 0.82, 0.83), 0.1, 1.0)
dark = material("dark", (0.03, 0.034, 0.038), 0.4, 0.85); bronze = material("bronze", (0.62, 0.36, 0.1), 0.28, 1.0)
paint = material("paint", (0.93, 0.36, 0.0), 0.35, 0.0, Coat_Weight=0.6, Coat_Roughness=0.15)
cap = material("cap", (0.02, 0.11, 0.42), 0.4, 0.0, Coat_Weight=0.2)
def wood(name, dark_c, light_c, along, scale=1.0):
    m = material(name, light_c, 0.68); nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    s = [7.0 * scale] * 3; s[along] = 0.45 * scale; mp.inputs["Scale"].default_value = s
    oi = nt.nodes.new("ShaderNodeObjectInfo"); sc = nt.nodes.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; sc.inputs["Scale"].default_value = 40
    cx = nt.nodes.new("ShaderNodeCombineXYZ")
    for i in range(3): nt.links.new(oi.outputs["Random"], cx.inputs[i])
    nt.links.new(cx.outputs[0], sc.inputs[0]); nt.links.new(sc.outputs[0], mp.inputs["Location"])
    no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 1.0; no.inputs["Detail"].default_value = 8; no.inputs["Distortion"].default_value = 0.9
    ra = nt.nodes.new("ShaderNodeValToRGB"); ra.color_ramp.elements[0].position = 0.34; ra.color_ramp.elements[0].color = (*dark_c, 1); ra.color_ramp.elements[1].position = 0.66; ra.color_ramp.elements[1].color = (*light_c, 1)
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.25; b.inputs["Distance"].default_value = 0.02
    nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], no.inputs["Vector"]); nt.links.new(no.outputs["Fac"], ra.inputs[0])
    nt.links.new(no.outputs["Fac"], b.inputs["Height"]); nt.links.new(b.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
    nt.links.new(ra.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"]); return m
ply = wood("ply", (0.36, 0.20, 0.09), (0.60, 0.40, 0.21), 0, 0.8)
pine = wood("pine", (0.33, 0.18, 0.08), (0.56, 0.36, 0.18), 0); pineV = wood("pineV", (0.33, 0.18, 0.08), (0.56, 0.36, 0.18), 2)
pineY = wood("pineY", (0.33, 0.18, 0.08), (0.56, 0.36, 0.18), 1)
stencil = material("stencil", (0.015, 0.016, 0.018), 0.8)

V = bpy.data.objects.new("valve", None); scene.collection.objects.link(V); V.scale = (S, S, S)
RX = (0, math.pi / 2, 0)
def L(pts, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=96): return add("p", lathe(pts, seg), mat, loc, rot, V)
def cyl(r, h, mat, loc, rot=(0, 0, 0), seg=40, r2=None): return L([(0, -h / 2), (r, -h / 2), (r2 or r, h / 2), (0, h / 2)], mat, loc, rot, seg)
L([(75, -133), (108, -133), (108, -131), (140, -131), (140, -107), (96, -107), (90, -90), (101, -64), (101, 64), (90, 90), (96, 107), (140, 107), (140, 131), (108, 131), (108, 133), (75, 133)], cast, rot=RX)
L([(0, -124), (52, -120), (86, -100), (99, -62), (99, 112), (142, 112), (142, 140), (72, 140)], cast)
L([(72, 142), (142, 142), (142, 166), (100, 166), (94, 176), (62, 262), (47, 300), (47, 332), (21, 332)], cast)
for sx in (-1, 1):
    L([(0, -6), (150, -6), (152, -3), (152, 5), (146, 9), (0, 9)], cap, (sx * 141, 0, 0), (0, sx * math.pi / 2, 0))  # blue end caps, bolted on
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2; cyl(9, 12, mach, (sx * 152, math.cos(a) * 122, math.sin(a) * 122), RX, 6)
    add("y", box(18, 48, 226, 6), cast, (sx * 66, 0, 366), parent=V); add("y", box(30, 52, 30, 8), cast, (sx * 58, 0, 262), parent=V)
    cyl(5.5, 70, mach, (sx * 48, 0, 336)); cyl(10, 9, dark, (sx * 48, 0, 359), seg=6)
add("y", box(170, 58, 26, 8), cast, (0, 0, 488), parent=V); cyl(40, 34, cast, (0, 0, 488), r2=36)
for i in range(8):
    a = math.pi / 8 + i / 8 * math.tau; x, y = math.cos(a) * 121, math.sin(a) * 121
    cyl(7, 84, dark, (x, y, 139), seg=16); cyl(12.5, 11, dark, (x, y, 172), seg=6); cyl(12.5, 11, dark, (x, y, 106), seg=6)
L([(15, 318), (30, 318), (30, 340), (15, 340)], dark); add("g", box(128, 46, 14, 5), dark, (0, 0, 347), parent=V)
cyl(13, 420, pol, (0, 0, 392)); cyl(31, 26, bronze, (0, 0, 516)); cyl(24, 22, bronze, (0, 0, 538))
cyl(34, 26, paint, (0, 0, 552), r2=30); cyl(21, 14, dark, (0, 0, 572), seg=6)
bpy.ops.mesh.primitive_torus_add(major_radius=168, minor_radius=11.5, major_segments=128, minor_segments=24)
t = bpy.context.object; t.data.materials.append(paint); t.data.shade_smooth(); t.parent = V; t.location = (0, 0, 552)
for i in range(5):
    a = i / 5 * math.tau + 0.3; cyl(8.5, 138, paint, (math.cos(a) * 98, math.sin(a) * 98, 552), (0, math.pi / 2, a), 20)

# the case: inside 420 x 420 x 780, on skids; the front wall is off and leans beside it
IW, ID, IH = 4.3, 4.2, 7.6; T = 0.12; Z0 = -1.62
V.location = (0, 0, 0)
V.rotation_euler = (0, 0, -0.42)
add("floor", box(IW + 0.5, ID + 0.5, 0.18, 0.02), ply, (0, 0, Z0 - 0.09))
for x in (-1.9, 0, 1.9): add("skid", box(0.75, ID + 0.7, 0.75, 0.04), pineY, (x, 0, Z0 - 0.18 - 0.375))
add("back", box(IW + 2 * T, T, IH, 0.01), ply, (0, ID / 2 + T / 2, Z0 + IH / 2))
for sx in (-1, 1):
    add("side", box(T, ID, IH, 0.01), wood("plyS%d" % sx, (0.36, 0.20, 0.09), (0.60, 0.40, 0.21), 1, 0.8), (sx * (IW / 2 + T / 2), 0, Z0 + IH / 2))
    for y in (-ID / 2 + 0.3, ID / 2 - 0.3): add("batten", box(0.2, 0.62, IH, 0.03), pineV, (sx * (IW / 2 + T + 0.1), y, Z0 + IH / 2))
    for z in (0.32, IH - 0.32): add("batten", box(0.2, ID - 1.24, 0.62, 0.03), pineY, (sx * (IW / 2 + T + 0.1), 0, Z0 + z))
# chocks that hold the flanges
for sx in (-1, 1): add("chock", box(0.5, 3.3, 0.44, 0.03), pineY, (sx * 1.18, 0, Z0 + 0.22), (0, 0, -0.42))
for sy in (-1, 1): add("brace", box(IW, 0.34, 0.6, 0.03), pine, (0, sy * 1.78, Z0 + 3.5) if sy > 0 else (0, sy * 1.86, Z0 + 0.3))
# silica gel and a document pouch on the floor
add("gel", box(0.9, 0.6, 0.22, 0.09, 4), material("gel", (0.8, 0.8, 0.78), 0.7), (1.45, -1.35, Z0 + 0.12), (0, 0, 0.5))
# the wall that came off, stencilled
P = bpy.data.objects.new("panel", None); scene.collection.objects.link(P); P.location = (5.45, -1.1, Z0 - 0.93); P.rotation_euler = (-0.24, 0, 0.2)
PW, PH = 4.9, 7.6
add("sheet", box(PW, T, PH, 0.01), ply, (0, 0, PH / 2), parent=P)
for sx in (-1, 1): add("bt", box(0.62, 0.2, PH, 0.03), pineV, (sx * (PW / 2 - 0.31), -0.16, PH / 2), parent=P)
for z in (0.31, PH - 0.31): add("bt", box(PW - 1.24, 0.2, 0.62, 0.03), pine, (0, -0.16, z), parent=P)
nailm = material("nail", (0.4, 0.4, 0.4), 0.4, 1)
for sx in (-1, 1):
    for k in range(6):
        for dx in (-0.14, 0.14): add("n", lathe([(0, -0.01), (0.035, -0.01), (0.035, 0.01), (0, 0.012)], 16), nailm, (sx * (PW / 2 - 0.31) + dx, -0.265, 0.5 + k * 1.32), (math.pi / 2, 0, 0), P)
font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf")
def text(s, size, x, z):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = font; c.size = size; c.align_x = "LEFT"; c.space_character = 1.06
    o = bpy.data.objects.new("t", c); scene.collection.objects.link(o); c.materials.append(stencil); o.parent = P; o.location = (x, -T / 2 - 0.006, z); o.rotation_euler = (math.pi / 2, 0, 0)
X = -PW / 2 + 1.02
text("VARPAL", 1.1, X, 5.75); text("VG-150-CS", 0.74, X, 4.92); text("DN 150  CLASS 150", 0.44, X, 4.4)
text("CASE 1 OF 4", 0.44, X, 3.5); text("KEEP DRY", 0.44, X, 3.0)
def tri(pts, x, z):
    me = bpy.data.meshes.new("a"); me.from_pydata([(px, 0, pz) for px, pz in pts], [], [tuple(range(len(pts)))]); add("a", me, stencil, (x, -T / 2 - 0.006, z), parent=P)
for k in (0, 1): tri([(0, 0), (0.24, 0), (0.24, 0.62), (0.46, 0.62), (0.12, 1.12), (-0.22, 0.62), (0, 0.62)], X + 0.3 + k * 1.05, 1.35)
tri([(0, 0), (1.72, 0), (1.72, 0.1), (0, 0.1)], X, 1.12)

# transparent film: the page supplies the dark, the ground only catches shadow
gm = bpy.data.objects.new("ground", box(60, 60, 0.1)); scene.collection.objects.link(gm); gm.location = (0, 0, Z0 - 0.98); gm.is_shadow_catcher = True
area((-9, -9, 12), (0, 0, 2), 4, 3000, (1, 0.95, 0.88), 9)
area((12, -7, 9), (3, 0, 2), 3, 1100, (0.8, 0.9, 1), 9)
area((0, 9, 13), (0, 0, 3), 9, 1900, (1, 0.78, 0.42), 3)
area((-3.5, -9, 3), (0, 0, 2), 2.5, 520)
lid = {P} | {o for o in scene.objects if o.parent is P}  # rendered on its own so the page can move it
def show(layer):
    for o in scene.objects:
        if o.type in {"LIGHT", "CAMERA"} or o is gm: continue
        o.hide_render = (layer == "case" and o in lid) or (layer == "lid" and o not in lid)
out = opt("--out", "/tmp")
only = opt("--only", "case,lid,close").split(",")
wide = camera((-6.5, -23, 5.6), (2.35, 0, 1.25), 60)
for name in ("case", "lid"):
    if name in only: show(name); save(f"{out}/crate-{name}.png", 1600, 1200, True)
if "close" in only:
    show("case"); camera((-7.2, -15.5, 9.6), (0.35, -0.3, 3.1), 96, 5.6, (0, -1.4, 3.6)); save(f"{out}/crate-close.png", 1000, 1000, True)
