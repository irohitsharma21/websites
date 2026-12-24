# Cast and forged metal parts for the wheel corner, modelled as distance fields and meshed with surface nets:
# everything that is sand-cast on a real car (caliper halves, knuckle, lower arm) gets true fillets, draft and
# bosses this way, which bevelled boxes cannot give. Each vertex also carries two attributes, "edge" (convex,
# where paint chips) and "cav" (concave, where brake dust sits), read by the paint and iron materials.
import bpy, math
import numpy as np


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def rnd2(p, q, rr):
    """two distances -> their intersection with a rounded edge of radius rr"""
    p = p + rr; q = q + rr
    return np.sqrt(np.maximum(p, 0) ** 2 + np.maximum(q, 0) ** 2) + np.minimum(np.maximum(p, q), 0) - rr


def capsule(P, a, b, ra, rb):
    """tapered capsule between 3D (or 2D) points"""
    ab = [bb - aa for aa, bb in zip(a, b)]
    L2 = sum(c * c for c in ab)
    t = np.clip(sum((p - aa) * c for p, aa, c in zip(P, a, ab)) / L2, 0, 1)
    d = np.sqrt(sum((p - aa - t * c) ** 2 for p, aa, c in zip(P, a, ab)))
    return d - (ra + (rb - ra) * t)


def cylinder(P, a, b, r, rr=0.001):
    """capped cylinder from a to b with rounded rims"""
    a = np.array(a, float); b = np.array(b, float); L = np.linalg.norm(b - a); ax = (b - a) / L; m = (a + b) / 2
    q = [p - c for p, c in zip(P, m)]
    along = sum(c * v for c, v in zip(q, ax))
    rad = np.sqrt(np.maximum(sum(c * c for c in q) - along ** 2, 0))
    return rnd2(rad - r, np.abs(along) - L / 2, rr)


class Grid:
    def __init__(self, lo, hi, h):
        self.lo = np.array(lo, np.float32); self.h = h
        self.n = [int(math.ceil((b - a) / h)) + 1 for a, b in zip(lo, hi)]
        ax = [lo[i] + h * np.arange(self.n[i], dtype=np.float32) for i in range(3)]
        self.P = [ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]]

    def full(self, F):
        return np.broadcast_to(F, self.n).astype(np.float32)

    def sample(self, F, V):
        g = (V - self.lo) / self.h
        i = np.clip(np.floor(g).astype(int), 0, np.array(self.n) - 2); f = (g - i).astype(np.float32)
        out = 0
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                    out = out + w * F[i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz]
        return out

    def mesh(self, F):
        """surface nets: one vertex per mixed cell, one quad per crossing edge"""
        F = self.full(F); S = F < 0
        nx, ny, nz = self.n
        acc = np.zeros((nx - 1, ny - 1, nz - 1, 3), np.float32); cnt = np.zeros((nx - 1, ny - 1, nz - 1), np.float32)
        for axis in range(3):
            o = [i for i in range(3) if i != axis]
            for c0 in (0, 1):
                for c1 in (0, 1):
                    a = [slice(None)] * 3; b = [slice(None)] * 3
                    a[axis] = slice(0, -1); b[axis] = slice(1, None)
                    for ax, c in zip(o, (c0, c1)):
                        sl = slice(c, self.n[ax] - 1 + c); a[ax] = sl; b[ax] = sl
                    fa = F[tuple(a)]; fb = F[tuple(b)]; x = (fa < 0) != (fb < 0)
                    t = np.where(x, fa / np.where(x, fa - fb, 1), 0)
                    acc[..., axis] += t
                    acc[..., o[0]] += x * c0; acc[..., o[1]] += x * c1; cnt += x
        act = cnt > 0
        idx = -np.ones(act.shape, np.int64); idx[act] = np.arange(int(act.sum()))
        V = (acc[act] / cnt[act][:, None] + np.argwhere(act)) * self.h + self.lo
        quads = []
        for axis in range(3):
            b0, b1 = [(1, 2), (2, 0), (0, 1)][axis]
            a = [slice(1, -1)] * 3; b = [slice(1, -1)] * 3
            a[axis] = slice(0, -1); b[axis] = slice(1, None)
            sa = S[tuple(a)]; sb = S[tuple(b)]; e = np.argwhere(sa != sb)
            up = sa[tuple(e.T)]
            base = e.copy(); base[:, b0] += 1; base[:, b1] += 1
            def at(d0, d1):
                q = base.copy(); q[:, b0] -= d0; q[:, b1] -= d1
                return idx[q[:, 0], q[:, 1], q[:, 2]]
            Q = np.stack([at(1, 1), at(0, 1), at(0, 0), at(1, 0)], 1)
            quads.append(np.where(up[:, None], Q, Q[:, ::-1]))
        return V, np.concatenate(quads)

    def build(self, name, F, material, parent, xf=None, coll=None):
        F = self.full(F); V, Q = self.mesh(F); h = self.h
        eps = 0.8 * h
        N = np.stack([self.sample(F, V + np.eye(3)[i] * eps) - self.sample(F, V - np.eye(3)[i] * eps) for i in range(3)], 1)
        N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
        curv = 0
        for d in (0.0014, 0.0026):
            curv = curv + sum(self.sample(F, V + np.eye(3)[i] * s * d) for i in range(3) for s in (-1, 1)) / 6 / d
        if xf is not None:  # 3x3 rotation, rows are the images of the local axes
            V = V @ xf; N = N @ xf
        me = bpy.data.meshes.new(name)
        me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel())
        me.loops.add(len(Q) * 4); me.loops.foreach_set('vertex_index', Q.astype(np.int32).ravel())
        me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start', np.arange(0, len(Q) * 4, 4, dtype=np.int32))
        me.update(calc_edges=True); me.validate()
        me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
        try: me.normals_split_custom_set_from_vertices(N.tolist())
        except Exception as e: print('normals', e)
        for nm, val in (('edge', np.clip(curv, 0, 1)), ('cav', np.clip(-curv, 0, 1))):
            me.attributes.new(nm, 'FLOAT', 'POINT').data.foreach_set('value', val.astype(np.float32))
        me.materials.append(material)
        ob = bpy.data.objects.new(name, me); (coll or bpy.context.scene.collection).objects.link(ob)
        ob.parent = parent
        print(name, len(V), 'verts, edge p95 %.3f cav p95 %.3f' % (np.percentile(np.clip(curv, 0, 1), 95), np.percentile(np.clip(-curv, 0, 1), 95)))
        return ob


# ---------- materials that read the two attributes ----------
def worn(m, chip_color, chip_metal, chip_rough, dust, chip=(0.14, 0.27), grime=0.8, grain=520, grain_h=0.0005):
    """Adds chipped edges, dust in the corners, uneven gloss and a cast grain to a Principled material."""
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord')
    def noise(scale, detail=5, rough=0.6):
        t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale
        t.inputs['Detail'].default_value = detail; t.inputs['Roughness'].default_value = rough
        L(tc.outputs['Object'], t.inputs['Vector']); return t.outputs[0]
    def attr(n):
        a = N('ShaderNodeAttribute'); a.attribute_name = n; return a.outputs['Fac']
    def math_(op, x, y):
        q = N('ShaderNodeMath'); q.operation = op
        for s, v in zip(q.inputs, (x, y)):
            if isinstance(v, (int, float)): s.default_value = v
            else: L(v, s)
        return q.outputs[0]
    def ramp(x, lo, hi, a=0.0, c=1.0):
        q = N('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'
        L(x, q.inputs[0])
        for i, v in enumerate((lo, hi, a, c)): q.inputs[i + 1].default_value = v
        return q.outputs[0]
    def mixc(f, a, c):
        q = N('ShaderNodeMix'); q.data_type = 'RGBA'
        L(f, q.inputs[0])
        for s, v in ((q.inputs[6], a), (q.inputs[7], c)):
            if isinstance(v, tuple): s.default_value = (*v, 1)
            else: L(v, s)
        return q.outputs[2]
    chipf = ramp(math_('MULTIPLY', attr('edge'), ramp(noise(140, 6, 0.7), 0.40, 0.66)), chip[0], chip[1])
    dirt = math_('MULTIPLY', ramp(attr('cav'), 0.02, 0.30), ramp(noise(45), 0.30, 0.60))
    film = math_('MULTIPLY', ramp(noise(26, 6, 0.65), 0.50, 0.75), 0.16)
    dirtf = math_('MULTIPLY', math_('MAXIMUM', dirt, film), grime)
    base = tuple(b.inputs['Base Color'].default_value)[:3]
    L(mixc(chipf, mixc(dirtf, base, dust), chip_color), b.inputs['Base Color'])
    r0 = b.inputs['Roughness'].default_value
    rough = math_('ADD', math_('ADD', r0, math_('MULTIPLY', dirtf, 0.4)), ramp(noise(60), 0.35, 0.7, -0.03, 0.07))
    L(math_('ADD', rough, math_('MULTIPLY', chipf, chip_rough - r0)), b.inputs['Roughness'])
    m0 = b.inputs['Metallic'].default_value
    L(ramp(chipf, 0, 1, m0, chip_metal), b.inputs['Metallic'])
    c0 = b.inputs['Coat Weight'].default_value
    L(ramp(math_('MAXIMUM', chipf, dirtf), 0, 0.8, c0, 0.0), b.inputs['Coat Weight'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.5; bp.inputs['Distance'].default_value = grain_h
    L(math_('SUBTRACT', noise(grain, 3), math_('MULTIPLY', chipf, 0.6)), bp.inputs['Height'])
    L(bp.outputs['Normal'], b.inputs['Normal'])


# ---------- the caliper: a fixed four-piston body, two halves joined by bolted bridges ----------
# local axes: x = axle (outboard negative), u = radial at the middle of the caliper, v = along the disc
BOLT_A = 0.465; PIN_A = 0.275; HOUS = (0.142, 0.27)

def caliper_body(ang, material, parent, h=0.0009):
    g = Grid((-0.066, 0.080, -0.112), (0.080, 0.202, 0.112), h)
    x, u, v = g.P
    r = np.sqrt(u * u + v * v); a = np.arctan2(v, u); s = a * 0.17
    def pol(rr, aa): return (rr * math.cos(aa), rr * math.sin(aa))
    def disc2(rr, aa, rad):
        c = pol(rr, aa); return np.sqrt((u - c[0]) ** 2 + (v - c[1]) ** 2) - rad
    def band(r0, r1, a0, a1, rr):
        return rnd2(np.abs(r - (r0 + r1) / 2) - (r1 - r0) / 2, np.abs(s - 0.17 * (a0 + a1) / 2) - 0.17 * (a1 - a0) / 2, rr)
    def ext(d2, x0, x1, rr):
        return rnd2(d2, np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2, rr)
    hr, ha = HOUS
    arch = band(0.150, 0.1895, -0.545, 0.545, 0.010)
    pots = smin(disc2(hr, -ha, 0.0335), disc2(hr, ha, 0.0335), 0.014)
    outline = smin(arch, pots, 0.012)
    draft = np.maximum(r - 0.1835, 0) * 0.7
    # outboard half: face, two raised piston housings with a turned step, a web between them
    F = ext(outline, -0.0500, -0.0215, 0.0045) + 0
    F = smax(F, -(x + 0.0500 - draft), 0.003)
    for sg in (-1, 1):
        F = smin(F, ext(disc2(hr, sg * ha, 0.0255), -0.0570, -0.030, 0.0028), 0.006)
        F = smax(F, -ext(disc2(hr, sg * ha, 0.0185), -0.070, -0.0552, 0.0006), 0.0010)   # turned recess
        F = smax(F, -ext(np.abs(disc2(hr, sg * ha, 0.0150)) - 0.0008, -0.070, -0.0543, 0.0003), 0.0006)   # seal groove
    F = smax(F, -ext(band(0.118, 0.1535, -0.055, 0.055, 0.006), -0.070, -0.0455, 0.002), 0.003)   # pocket between them
    # inboard half
    I = ext(outline, 0.0415, 0.0665, 0.0045)
    for sg in (-1, 1):
        I = smin(I, ext(disc2(hr, sg * ha, 0.0255), 0.050, 0.0725, 0.003), 0.006)
        ear = smin(disc2(0.113, sg * 0.47, 0.0135), disc2(0.150, sg * 0.45, 0.0155), 0.030)
        I = smin(I, ext(ear, 0.0500, 0.0670, 0.002), 0.008)
    F = np.minimum(F, I)
    # bridges over the disc, with the bolt bosses standing proud of them
    for sg in (-1, 1):
        lo, hi = sorted((sg * 0.350, sg * 0.535))
        F = smin(F, ext(band(0.1735, 0.1880, lo, hi, 0.004), -0.040, 0.058, 0.003), 0.007)
        F = smin(F, ext(disc2(0.1785, sg * BOLT_A, 0.0125), -0.0490, 0.0670, 0.002), 0.004)
        F = smax(F, -ext(disc2(0.1785, sg * BOLT_A, 0.0090), -0.070, -0.0462, 0.0004), 0.0008)   # spot face
        F = smax(F, -ext(disc2(0.113, sg * 0.47, 0.0062), 0.03, 0.09, 0.0005), 0.0008)   # mounting hole
        F = smax(F, -ext(disc2(0.1810, sg * PIN_A, 0.0050), -0.070, -0.0478, 0.0004), 0.0008)   # pad pin seat
    # pad window: the bridge between the two bolted ends is open, and its edges are milled
    F = smax(F, -ext(band(0.05, 0.25, -0.342, 0.342, 0.004), -0.0222, 0.0420, 0.0015), 0.0015)
    F = smax(F, -ext(r - 0.1725, -0.0075, 0.0275, 0.0008), 0.0012)   # room for the disc
    # bleed bosses on the upper end, pipe seats on the lower one
    P = [x, u, v]
    for xx in (-0.0370, 0.0555):
        c = pol(0.1745, -0.52); t = (-math.sin(0.52), -math.cos(0.52))
        F = smin(F, cylinder(P, (xx, c[0], c[1]), (xx, c[0] + t[0] * 0.012, c[1] + t[1] * 0.012), 0.0078, 0.0012), 0.004)
        c = pol(0.1560, 0.50); t = (-math.sin(0.50), math.cos(0.50))
        F = smin(F, cylinder(P, (xx, c[0], c[1]), (xx, c[0] + t[0] * 0.013, c[1] + t[1] * 0.013), 0.0075, 0.0012), 0.004)
    ca, sa = math.cos(ang), math.sin(ang)
    return g.build('caliper_body', F, material, parent, xf=np.array([[1, 0, 0], [0, ca, sa], [0, -sa, ca]]))


# ---------- the knuckle: bearing housing, strut clamp, ball-joint boss, steering arm, caliper ears ----------
def knuckle(cal_a, material, parent, h=0.0014):
    g = Grid((0.030, -0.135, -0.180), (0.150, 0.200, 0.262), h)
    P = x, y, z = g.P
    rad = np.sqrt(y * y + z * z)
    F = rnd2(rad - 0.066, np.abs(x - 0.067) - 0.018, 0.004)
    F = smin(F, rnd2(rad - 0.058, np.abs(x - 0.074) - 0.017, 0.003), 0.004)
    tl = math.radians(9); ax = (math.sin(tl), 0, math.cos(tl)); SB = (0.086, 0, 0.175)
    def on(t): return tuple(SB[i] + ax[i] * t for i in range(3))
    # neck: two flanges and a thin web, like a forging
    nk = capsule((y, z), (0, 0.030), (0, 0.185), 0.036, 0.029)
    neck = rnd2(nk, np.abs(x - (0.070 + 0.075 * np.clip(z - 0.03, 0, 0.17))) - 0.016, 0.004)
    F = smin(F, neck, 0.014)
    pk = capsule((y, z), (0, 0.092), (0, 0.142), 0.0225, 0.0185)
    F = smax(F, -rnd2(pk, np.maximum(x - (0.062 + 0.075 * np.clip(z - 0.03, 0, 0.17)), -1), 0.002), 0.004)
    F = smin(F, cylinder(P, on(-0.022), on(0.062), 0.0375, 0.003), 0.010)
    # pinch ears, facing the camera side, with the slot between them
    ear = rnd2(np.abs(y) - 0.0185, np.maximum(np.abs(x - 0.055) - 0.020, np.abs(z - 0.195) - 0.024), 0.004)
    F = smin(F, ear, 0.006)
    F = smax(F, -(np.maximum(np.maximum(np.abs(y) - 0.0024, x - 0.095), 0.150 - z)), 0.001)
    F = smax(F, -cylinder(P, on(-0.06), on(0.12), 0.0279, 0.0005), 0.0012)
    for zz in (0.184, 0.206):
        F = smax(F, -cylinder(P, (0.046, -0.04, zz), (0.046, 0.04, zz), 0.0048, 0.0003), 0.0008)
    # ball-joint leg and boss
    F = smin(F, capsule(P, (0.069, 0, -0.050), (0.060, 0, -0.140), 0.0235, 0.0170), 0.016)
    F = smin(F, cylinder(P, (0.060, 0, -0.166), (0.060, 0, -0.124), 0.0255, 0.003), 0.008)
    F = smax(F, -cylinder(P, (0.060, 0, -0.20), (0.060, 0, -0.10), 0.0105, 0.0003), 0.0010)
    # steering arm
    F = smin(F, capsule(P, (0.070, 0.040, -0.034), (0.062, 0.120, -0.050), 0.0205, 0.0130), 0.014)
    F = smin(F, capsule(P, (0.062, 0.120, -0.050), (0.060, 0.170, -0.055), 0.0130, 0.0125), 0.010)
    F = smin(F, cylinder(P, (0.060, 0.172, -0.072), (0.060, 0.172, -0.038), 0.0175, 0.0025), 0.006)
    F = smax(F, -cylinder(P, (0.060, 0.172, -0.10), (0.060, 0.172, -0.01), 0.0075, 0.0003), 0.0010)
    # caliper ears
    for sg in (-1, 1):
        a = cal_a + sg * 0.47; p1 = (0.113 * math.cos(a), 0.113 * math.sin(a)); p0 = (0.052 * math.cos(a), 0.052 * math.sin(a))
        F = smin(F, rnd2(capsule((y, z), p0, p1, 0.0190, 0.0135), np.abs(x - 0.0755) - 0.0070, 0.002), 0.010)
        F = smax(F, -cylinder(P, (0.05, *p1), (0.10, *p1), 0.0062, 0.0003), 0.0008)
    F = smax(F, -rnd2(rad - 0.0468, np.abs(x - 0.07) - 0.05, 0.0005), 0.0014)
    return g.build('knuckle', F, material, parent)


# ---------- the lower arm: a forged A with a raised rim and a lightening hole ----------
def lower_arm(J, B1, B2, material, parent, h=0.0016):
    g = Grid((0.004, -0.180, J[2] - 0.026), (0.440, 0.205, B1[2] + 0.040), h)
    P = x, y, z = g.P
    t = np.clip((x - J[0]) / (B1[0] - J[0]), 0, 1); mid = J[2] + (B1[2] - J[2]) * t   # the arm rises towards the bushes
    pt = lambda q: (q[0], q[1])
    legs = smin(capsule((x, y), pt(J), pt(B1), 0.029, 0.022), capsule((x, y), pt(J), pt(B2), 0.029, 0.022), 0.055)
    tie = capsule((x, y), (0.325, -0.108), (0.325, 0.128), 0.0165, 0.0165)
    plan = smin(legs, tie, 0.018)
    F = rnd2(plan, np.abs(z - mid) - 0.0125, 0.0035)
    F = smax(F, -rnd2(plan + 0.0085, 0.0050 - (z - mid), 0.002), 0.004)   # the sunk web, top and bottom
    F = smax(F, -rnd2(plan + 0.0085, 0.0050 + (z - mid), 0.002), 0.004)
    F = smin(F, cylinder(P, (J[0], J[1], J[2] - 0.014), (J[0], J[1], J[2] + 0.017), 0.0300, 0.0025), 0.006)
    F = smax(F, -cylinder(P, (J[0], J[1], J[2] + 0.010), (J[0], J[1], J[2] + 0.05), 0.0215, 0.0005), 0.0012)
    for B in (B1, B2):
        F = smin(F, cylinder(P, (B[0], B[1] - 0.030, B[2]), (B[0], B[1] + 0.030, B[2]), 0.0300, 0.0020), 0.008)
        F = smax(F, -cylinder(P, (B[0], B[1] - 0.08, B[2]), (B[0], B[1] + 0.08, B[2]), 0.0238, 0.0004), 0.0010)
    return g.build('arm', F, material, parent)
