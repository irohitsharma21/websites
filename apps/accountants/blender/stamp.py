# A rubber stamp with a turned handle, standing on its face. Transparent film: the page draws the paper and the ink.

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
scene.cycles.samples = opt("--samples", 16)
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "AgX"
scene.render.resolution_percentage = opt("--pct", 25)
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

which = opt("--which", "red")
world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.86, 0.78, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.35
# units: centimetres
col = (0.42, 0.018, 0.010) if which == "red" else (0.006, 0.055, 0.036)
lacquer = material("lacquer", col, 0.22, 0.0, Coat_Weight=1.0, Coat_Roughness=0.06)
brass = material("brass", (0.78, 0.50, 0.17), 0.2, 1.0)
wood = material("wood", (0.33, 0.17, 0.075), 0.42, 0.0, Coat_Weight=0.35, Coat_Roughness=0.25)
nt = wood.node_tree
tex = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.35, 5.5, 5.5)
no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 1.6; no.inputs["Detail"].default_value = 9; no.inputs["Distortion"].default_value = 0.7
ra = nt.nodes.new("ShaderNodeValToRGB"); ra.color_ramp.elements[0].position = 0.32; ra.color_ramp.elements[0].color = (0.13, 0.052, 0.02, 1); ra.color_ramp.elements[1].position = 0.7; ra.color_ramp.elements[1].color = (0.46, 0.25, 0.11, 1)
nt.links.new(tex.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], no.inputs["Vector"]); nt.links.new(no.outputs["Fac"], ra.inputs[0]); nt.links.new(ra.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.12; bp.inputs["Distance"].default_value = 0.03
nt.links.new(no.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
rubber = material("rubber", (0.33, 0.02, 0.012), 0.75)

add("rubber", box(7.0, 2.9, 0.34, 0.05), rubber, (0, 0, 0.17))
add("foam", box(7.1, 3.0, 0.34, 0.08), material("foam", (0.05, 0.05, 0.05), 0.9), (0, 0, 0.5))
add("block", box(7.7, 3.6, 1.7, 0.16, 4), wood, (0, 0, 1.5))
def curve(ctrl, n=12):
    """Catmull-Rom through (radius, z) points, so the turned profile is smooth."""
    out = []
    p = [ctrl[0]] + ctrl + [ctrl[-1]]
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * (2 * p[i][c] + (p[i+1][c] - p[i-1][c]) * t + (2*p[i-1][c] - 5*p[i][c] + 4*p[i+1][c] - p[i+2][c]) * t*t + (3*p[i][c] - p[i-1][c] - 3*p[i+1][c] + p[i+2][c]) * t**3) for c in (0, 1)))
    return out + [ctrl[-1]]
add("collar", lathe([(0, 2.34), (1.34, 2.34), (1.4, 2.42), (1.4, 2.6), (1.28, 2.7), (1.05, 2.74), (1.05, 3.05), (1.12, 3.1), (1.12, 3.24), (0.9, 3.3), (0, 3.3)]), brass)
add("handle", lathe(curve([(0.78, 3.28), (0.98, 3.7), (0.92, 4.6), (0.74, 5.7), (0.86, 6.9), (1.3, 7.9), (1.62, 8.8), (1.5, 9.8), (0.95, 10.5), (0.3, 10.75), (0.0, 10.78)]), 128, angle=80), lacquer)
add("band", lathe([(0.72, 5.56), (0.8, 5.56), (0.83, 5.62), (0.83, 5.78), (0.8, 5.84), (0.72, 5.84)]), brass)

area((-13, -9, 15), (0, 0, 5), 5, 2600, (1, 0.96, 0.9), 15)
area((14, -4, 9), (0, 0, 5), 3, 900, (0.92, 0.97, 1), 14)
area((2, 14, 14), (0, 0, 6), 9, 1500)
area((0, -16, 3), (0, 0, 4), 8, 240, (1, 0.9, 0.75))
c = camera((9.5 if which == "red" else -9.5, -30, 13.5), (0, 0, 5.05), 88)
save(opt("--out", "/tmp/stamp.png"), 1000, 1400, True)
