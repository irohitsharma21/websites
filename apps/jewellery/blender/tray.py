# Loose stones on a white tray by the window, with a loupe and the lab report: what a first visit looks like.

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
scene.cycles.samples = opt("--samples", 96)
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

world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.64, 0.68, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.42
scene.cycles.max_bounces = 16; scene.cycles.transmission_bounces = 16; scene.cycles.caustics_refractive = True
scene.cycles.sample_clamp_indirect = 6

def planes_brilliant():
    r = math.radians; g = 0.011; R = 0.5; tr = 0.28
    hc = math.tan(r(34.5)) * (R - tr); yt = g + hc; dg = R * math.cos(r(11.25)); out = []
    def tilted(az, tilt, up, th):
        n = Vector((math.sin(tilt) * math.cos(az), math.sin(tilt) * math.sin(az), up * math.cos(tilt))); out.append((n, n.dot(Vector(th))))
    out.append((Vector((0, 0, 1)), yt))
    for k in range(8):
        a = r(k * 45); tilted(a, r(34.5), 1, (R * math.cos(a), R * math.sin(a), g)); tilted(a, r(40.9), -1, (R * math.cos(a), R * math.sin(a), -g))
        s = a + r(22.5); te = tr * math.cos(r(22.5)); tilted(s, r(22.8), 1, (te * math.cos(s), te * math.sin(s), yt))
    for j in range(16):
        a = r((j + 0.5) * 22.5); p = (dg * math.cos(a), dg * math.sin(a))
        tilted(a, r(41.7), 1, (*p, g)); tilted(a, r(42.1), -1, (*p, -g)); out.append((Vector((math.cos(a), math.sin(a), 0)), dg))
    return out
def gem_mesh(stretch=1.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=4)
    for n, d in planes_brilliant():
        res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * d, plane_no=n, clear_outer=True, dist=1e-7)
        edges = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
        if edges: bmesh.ops.contextual_create(bm, geom=edges)
    bmesh.ops.scale(bm, vec=(1, stretch, 1), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("gem"); bm.to_mesh(me); bm.free(); return me
def gem_mat(name, color, ior, density):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); g = nt.nodes.new("ShaderNodeBsdfGlass")
    g.inputs["IOR"].default_value = ior; g.inputs["Roughness"].default_value = 0.0; g.inputs["Color"].default_value = (1, 1, 1, 1)
    nt.links.new(g.outputs[0], out.inputs["Surface"])
    if density:
        v = nt.nodes.new("ShaderNodeVolumeAbsorption"); v.inputs["Color"].default_value = (*color, 1); v.inputs["Density"].default_value = density
        nt.links.new(v.outputs[0], out.inputs["Volume"])
    return m
# units: centimetres, stones drawn about three times life size so they read on a phone
G = [("diamond", (1, 1, 1), 2.417, 0, 1.0, 2.5, (-3.3, -1.3), (0.62, 0.1, 0.4)),
     ("ruby", (0.95, 0.02, 0.06), 1.77, 2.4, 1.0, 2.15, (0.2, 0.7), (0.66, -0.12, 1.1)),
     ("emerald", (0.02, 0.72, 0.25), 1.58, 1.7, 1.34, 1.95, (3.2, -1.5), (0.58, 0.2, -0.5)),
     ("sapphire", (0.03, 0.12, 0.98), 1.77, 2.6, 1.34, 1.9, (-0.6, -3.2), (0.6, 0.1, 2.0))]
tray = material("tray", (0.86, 0.83, 0.78), 0.62)
nt = tray.node_tree; no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 9; no.inputs["Detail"].default_value = 6
bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.16; bp.inputs["Distance"].default_value = 0.02
nt.links.new(no.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
cloth = material("cloth", (0.115, 0.010, 0.018), 0.9, 0.0, Sheen_Weight=0.8, Sheen_Roughness=0.35)
cloth.node_tree.nodes["Principled BSDF"].inputs["Sheen Tint"].default_value = (0.9, 0.28, 0.3, 1)
add("table", box(140, 140, 1), cloth, (0, 0, -1.1))
# tray: floor and four padded walls
W, D = 15.4, 12.4
add("floor", box(W, D, 0.6, 0.1), tray, (0, -0.6, -0.3))
for sx in (-1, 1): add("wall", box(0.8, D + 0.8, 1.5, 0.34, 6), tray, (sx * W / 2, -0.6, 0.2))
for sy in (-1, 1): add("wall", box(W + 0.8, 0.8, 1.5, 0.34, 6), tray, (0, -0.6 + sy * D / 2, 0.2))
dg = bpy.context.evaluated_depsgraph_get
for name, col, ior, den, st, size, (x, y), rot in G:
    o = add(name, gem_mesh(st), gem_mat(name, col, ior, den), (0, 0, 0))
    M = Matrix.Rotation(rot[2], 4, "Z") @ Matrix.Rotation(rot[0], 4, "X") @ Matrix.Rotation(rot[1], 4, "Y") @ Matrix.Scale(size, 4)
    low = min((M @ v.co).z for v in o.data.vertices)
    o.matrix_world = Matrix.Translation((x, y, -low + 0.003)) @ M
# loupe: a folding 10x glass, half resting on the tray edge
steel = material("steel", (0.72, 0.72, 0.74), 0.16, 1.0); gold = material("gold", (0.95, 0.62, 0.24), 0.17, 1.0)
lens = lathe([(0, 0.26), (0.7, 0.21), (1.28, 0.05), (1.32, 0), (1.28, -0.05), (0.7, -0.21), (0, -0.26)], 96, angle=60)
lm = bpy.data.materials.new("lens"); lm.use_nodes = True; ln = lm.node_tree; ln.nodes.clear()
o_ = ln.nodes.new("ShaderNodeOutputMaterial"); g_ = ln.nodes.new("ShaderNodeBsdfGlass"); g_.inputs["IOR"].default_value = 1.5; g_.inputs["Roughness"].default_value = 0; ln.links.new(g_.outputs[0], o_.inputs["Surface"])
rig = bpy.data.objects.new("rig", None); scene.collection.objects.link(rig)
add("lens", lens, lm, parent=rig)
add("rim", lathe([(1.3, -0.42), (1.62, -0.42), (1.7, -0.32), (1.7, 0.32), (1.62, 0.42), (1.3, 0.42), (1.3, -0.42)], 96), gold, parent=rig)
add("tab", box(1.0, 0.9, 0.4, 0.12), gold, (0, -2.0, 0), parent=rig)
add("case", box(2.5, 3.9, 0.16, 0.07), steel, (0.25, -4.3, 0.32), (0, 0, 0.12), parent=rig)
add("case2", box(2.5, 3.9, 0.16, 0.07), steel, (0.25, -4.3, -0.32), (0, 0, 0.12), parent=rig)
add("pin", lathe([(0, -0.5), (0.3, -0.5), (0.3, 0.5), (0, 0.5)], 40), gold, (0, -2.35, 0), parent=rig)
rig.location = (6.6, 4.9, 1.5); rig.rotation_euler = (0.10, -0.16, -1.25)
# the lab report: a folded sheet with ruled lines (no words, no laboratory's name)
paper = material("paper", (0.9, 0.87, 0.82), 0.8); ink = material("ink", (0.12, 0.03, 0.04), 0.8); rule = material("rule", (0.5, 0.33, 0.16), 0.5, 0.6)
pg = bpy.data.objects.new("page", None); scene.collection.objects.link(pg); pg.location = (-9.4, 6.6, -0.55); pg.rotation_euler = (0, 0, 0.32)
add("sheet", box(13, 9, 0.05, 0.01), paper, parent=pg); add("sheet2", box(13, 9, 0.05, 0.01), paper, (0.3, 0.2, -0.06), (0, 0, -0.03), pg)
add("bar", box(11.2, 0.16, 0.01), rule, (0, 3.4, 0.032), parent=pg)
for i in range(7): add("l", box(4.6 - (i % 3) * 0.7, 0.10, 0.01), ink, (-3.2 - (i % 3) * 0.35, 2.4 - i * 0.8, 0.032), parent=pg)
for rad in (2.1, 1.18):
    n = 64; bm = bmesh.new()
    a = [bm.verts.new((math.cos(t / n * math.tau) * rad, math.sin(t / n * math.tau) * rad, 0)) for t in range(n)]
    b = [bm.verts.new((math.cos(t / n * math.tau) * (rad - 0.07), math.sin(t / n * math.tau) * (rad - 0.07), 0)) for t in range(n)]
    for t in range(n): bm.faces.new((a[t], a[(t + 1) % n], b[(t + 1) % n], b[t]))
    me = bpy.data.meshes.new("c"); bm.to_mesh(me); bm.free(); add("c", me, ink, (3.2, 0, 0.034), parent=pg)
for k in range(8):
    t = k / 8 * math.tau; me = box(0.95, 0.06, 0.008); add("f", me, ink, (3.2 + math.cos(t) * 1.62, math.sin(t) * 1.62, 0.034), (0, 0, t), pg)
# window light through four panes, from the left and behind
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 6.4; sun.angle = 0.018; sun.color = (1, 0.86, 0.68)
so = bpy.data.objects.new("sun", sun); scene.collection.objects.link(so); so.location = (-30, 24, 30); look(so, (0, 0, 0))
dirv = (Vector((0, 0, 0)) - so.location).normalized(); at = -dirv * 40
frame = material("frame", (0.1, 0.1, 0.1), 0.9)
fr = bpy.data.objects.new("fr", None); scene.collection.objects.link(fr); fr.location = at; fr.rotation_euler = dirv.to_track_quat("-Z", "Y").to_euler()
for x, y, w, h in [(-31, 0, 40, 100), (31, 0, 40, 100), (0, 30, 100, 36), (0, -29, 100, 36), (0.5, 0, 1.3, 100), (0, 1.5, 100, 1.3)]:
    q = add("m", box(w, h, 0.2), frame, (x, y, 0), parent=fr); q.visible_camera = False; q.visible_glossy = False; q.visible_transmission = False
area((-16, 16, 20), (0, 0, 0), 14, 1500, (0.95, 0.97, 1), 9)
area((13, 7, 15), (0, 0, 0), 3, 420, (1, 0.93, 0.85))
area((0, -4, 26), (0, 0, 0), 5, 420)
out = opt("--out", "/tmp")
only = opt("--only", "wide,tall").split(",")
if "tall" in only: camera((1.5, -25, 25), (0.1, -0.9, 0), 62, 3.2, (0, -1.2, 0.8)); save(out + "/tray-tall.png", 1000, 1200)
if "wide" in only: camera((3.0, -23, 17), (0.4, 0.1, 0.2), 62, 2.4, (0, -1.2, 0.8)); save(out + "/tray-wide.png", 1600, 900)
