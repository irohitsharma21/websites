# The pieces of the school: building, bus, children, bicycles, plants. Used by campus.py and props.py.
import math, random
import numpy as np
from mathutils import Matrix, Vector
from kit import *

KID = [1.0]
# ── materials ──
WALL = mat('wall', '#f4ecdc', .88, bump=.25, bscale=14, var=.32, vscale=.7, var2='#d9c6a4')
TRIM = mat('trim', '#fffaf0', .7, bump=.1, bscale=20)
RED = mat('red', '#c3202f', .55, bump=.2, bscale=12, var=.35, vscale=2, var2='#8d1220')
TILE = mat('tile', '#c8452f', .7, bump=.4, bscale=18, var=.75, vscale=2.6, var2='#8a2a1e')
NAVY = mat('navy', '#16286b', .4, coat=.3)
BLUE = mat('shutter', '#2f6fb7', .5, bump=.15, bscale=25, var=.3, vscale=2, var2='#1d4c8c')
GLASS = mat('glass', '#16233f', .08, coat=.6)
WIN = mat('window', '#1b2c50', .12, coat=.7)
FLOOR = mat('floor', '#b9684a', .55, var=.4, vscale=2, var2='#8b4733')
PAVE = mat('pave', '#dcc9a6', .9, bump=.6, bscale=10, var=.55, vscale=1.1, var2='#b99f77')
ROAD = mat('road', '#565a68', .92, bump=1.0, bscale=26, var=.5, vscale=.8, var2='#3c3f4c')
CHALK = mat('chalk', '#fff8ea', .95)
SUN = mat('sunny', '#ffc02e', .45, coat=.25)
KERBB = mat('kerbb', '#2b2d36', .8)
SOIL = mat('soil', '#5a8a35', .98, bump=1.0, bscale=6, var=.8, vscale=.9, var2='#3f6d2a')
BRASS = mat('brass', '#d9a441', .22, metal=1.0)
WOOD = mat('wood', '#8c5a32', .6, var=.4, vscale=6, var2='#5e3a1f')
STEEL = mat('steel', '#aab3c0', .35, metal=.9)
WHITE = mat('white', '#ffffff', .6)
BLACK = mat('black', '#171a24', .5)
TYRE = mat('tyre', '#23252d', .85)
TERRA = mat('terra', '#b6562f', .8, bump=.3, bscale=20)
HAIR = mat('hair', '#1d1512', .5)
SKIN = [mat('skin1', '#b57a50', .55, sss=.15), mat('skin2', '#8d5a38', .55, sss=.15), mat('skin3', '#c98f66', .55, sss=.15)]
BAGC = [mat('bag1', '#d7263d', .6), mat('bag2', '#ffb31f', .6), mat('bag3', '#2a9d78', .6), mat('bag4', '#ee6a2c', .6), mat('bag5', '#3f7fd6', .6)]
LAMP = mat('lamp', '#fff1cf', .4, emit='#ffca7a', estr=0.0)

# ── the building ──
def barrel_roof(x0, x1, y0, z0, y1, z1, m=TILE, pitch=.34, rows=9):
    """Rows of half-round clay tiles on a slope from (y0, z0) up to (y1, z1)."""
    n = int((x1 - x0) / pitch); L = math.hypot(y1 - y0, z1 - z0); dy = (y1 - y0) / L; dz = (z1 - z0) / L
    vs = []; fs = []; seg = 6
    for i in range(n):
        cx = x0 + (i + .5) * (x1 - x0) / n
        for r in range(rows):
            a = r * L / rows - .02; b = (r + 1) * L / rows + .05; j = random.uniform(-.015, .015)
            for t, lift, rad in ((a, .045, .185), (b, .0, .16)):
                for s in range(seg + 1):
                    q = math.pi * s / seg
                    h = math.sin(q) * rad * .75 + lift + j
                    vs.append((cx + math.cos(q) * rad, y0 + dy * t - dz * h, z0 + dz * t + dy * h))
            k = len(vs) - 2 * (seg + 1)
            fs += [(k + s, k + s + 1, k + seg + 2 + s, k + seg + 1 + s) for s in range(seg)]
            fs.append(tuple(range(k, k + seg + 1)))
    put(m, vs, fs, False)
    put(m, [(x0, y0, z0 - .05), (x1, y0, z0 - .05), (x1, y1, z1 - .02), (x0, y1, z1 - .02)], [(0, 1, 2, 3)])

NL = []  # night lamps: (x, y, z, watts, size)
def wing(sx):
    X0, X1 = (2.3, 12.4) if sx > 0 else (-12.4, -2.3)
    n = 5; pitch = (X1 - X0) / n; cs = [X0 + pitch * (i + .5) for i in range(n)]
    # ground floor: a real arcade with a verandah behind it
    plate(WALL, rect(X0, X1, .35, 4.0), [arch(c, 1.42, .36, 2.35) for c in cs], 0, .38, .02)
    for c in cs:
        r = .71
        pts = [(c + (r + .07) * math.cos(a), -.03, 2.35 + (r + .07) * math.sin(a)) for a in np.linspace(0, math.pi, 16)]
        tube(TRIM, pts, .07, 8)
    for i in range(n + 1):
        c = X0 + pitch * i
        if 0 < i < n: box(TRIM, c - .3, c + .3, -.05, .42, 2.22, 2.38, .02)
        box(RED, max(X0, c - .31), min(X1, c + .31), -.03, .41, .35, 1.0, .015)
    box(FLOOR, X0, X1, -.25, 2.6, .15, .36, .02)
    box(PAVE, X0, X1, -.55, -.24, 0, .18, .02)
    box(WALL, X0, X1, 2.6, 2.8, .3, 4.0, .01)
    box(RED, X0, X1, 2.57, 2.61, .36, 1.2, .005)
    box(TRIM, X0, X1, 0.3, 2.7, 3.9, 4.0, .01)
    for i, c in enumerate(cs):
        if i % 2 == 0:
            box(BLUE, c - .5, c + .5, 2.5, 2.6, .36, 2.65, .02); box(TRIM, c - .6, c + .6, 2.53, 2.6, 2.65, 2.78, .02)
            box(WIN, c - .3, c + .3, 2.47, 2.53, 1.6, 2.35, .02)
        else:
            box(WOOD, c - .62, c + .62, 2.5, 2.6, 1.35, 2.5, .02)
            for k in range(7):
                a = c - .48 + (k % 4) * .3; b = 1.48 + (k // 4) * .5
                box([TRIM, SUN, BAGC[4], BAGC[2]][k % 4], a, a + .22, 2.47, 2.5, b, b + .36, .005)
        NL.append((c, 1.5, 3.6, 34, .25)); ball(LAMP, (c, 1.5, 3.72), (.13, .13, .1), 12)
    # upper floor
    plate(WALL, rect(X0, X1, 4.0, 7.35), [arch(c, 1.05, 4.75, 6.05) for c in cs], 0, .4, .02)
    for c in cs:
        box(WIN, c - .56, c + .56, .28, .32, 4.7, 6.7, .0)
        box(TRIM, c - .03, c + .03, .2, .29, 4.75, 6.55, .01); box(TRIM, c - .52, c + .52, .2, .29, 5.98, 6.05, .01)
        box(TRIM, c - .52, c + .52, .2, .29, 5.33, 5.38, .01)
        box(TRIM, c - .68, c + .68, -.16, .1, 4.6, 4.74, .03)
        pts = [(c + .6 * math.cos(a), -.02, 6.05 + .6 * math.sin(a)) for a in np.linspace(0, math.pi, 14)]
        tube(TRIM, pts, .055, 8)
        for s in (-1, 1):  # shutters folded back on the wall
            a = c + s * .84
            box(BLUE, a - .27, a + .27, -.09, -.02, 4.78, 6.1, .02)
            for k in range(9): box(BLUE, a - .21, a + .21, -.125, -.07, 4.88 + k * .13, 4.96 + k * .13, .012)
        if random.random() < .8:  # marigold boxes
            box(TERRA, c - .45, c + .45, -.36, -.12, 4.74, 4.92, .03)
            for k in range(16): ball(random.choice([SUN, BAGC[3], MGREEN, MGREEN]), (c + random.uniform(-.42, .42), -.24 + random.uniform(-.1, .1), 4.98 + random.uniform(0, .13)), random.uniform(.05, .09), 8)
    for z, o in ((3.95, .16), (7.32, .22)):
        box(TRIM, X0, X1, -o, .3, z, z + .16, .03); box(TRIM, X0, X1, -o * .55, .3, z - .12, z, .02)
    # dentils under the eaves
    k = int((X1 - X0) / .42)
    for i in range(k): box(TRIM, X0 + .1 + i * .42, X0 + .27 + i * .42, -.15, .02, 7.06, 7.22, .015)
    ex0, ex1 = X0 - (.6 if sx < 0 else 0), X1 + (.6 if sx > 0 else 0)
    barrel_roof(ex0, ex1, -.75, 7.45, 4.4, 9.9)
    box(TRIM, ex0, ex1, -.72, -.6, 7.33, 7.5, .02)
    tube(TILE, [(ex0, 4.4, 9.95), (ex1, 4.4, 9.95)], .17, 10)
    # end wall and body
    e = X1 if sx > 0 else X0
    box(WALL, min(e, e - sx * .3), max(e, e - sx * .3), 0.3, 8.8, .3, 7.4, .01)
    vs = [(e, 0, 7.4), (e, 8.8, 7.4), (e, 4.4, 9.85)]; put(WALL, vs + [(v[0] - sx * .25, v[1], v[2]) for v in vs], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (0, 2, 5, 3)])
    ball(BLUE, (e, 4.4, 8.5), (.06, .42, .42), 24)
    for yy in (2.2, 4.4, 6.6):
        for z0 in (1.2, 4.75):
            box(WIN, e - .03, e + .03, yy - .5, yy + .5, z0, z0 + 1.7, .01); box(TRIM, e - .02, e + .06, yy - .62, yy + .62, z0 + 1.7, z0 + 1.82, .02)
            box(TRIM, e - .02, e + .09, yy - .62, yy + .62, z0 - .12, z0, .02)
    for z, o in ((3.95, .16), (7.32, .22)): box(TRIM, e - .1, e + o, -.1, 8.8, z, z + .16, .03)
    box(RED, e - .02, e + .03, 0, 8.8, .3, 1.0, .005)
    box(WALL, X0, X1, 8.6, 8.8, 0.3, 7.4, .01)
    barrel = [(ex0, 9.4, 7.45), (ex1, 9.4, 7.45), (ex1, 4.4, 9.9), (ex0, 4.4, 9.9)]; put(TILE, barrel, [(0, 1, 2, 3)])

HANDS = {}
def tower():
    H = 10.9
    plate(WALL, rect(-2.3, 2.3, 0.3, 8.35), [arch(0, 1.9, .31, 2.95)], -.85, .5, .02)
    plate(WALL, rect(-2.1, 2.1, 8.55, H), [arch(0, 1.7, 8.75, 9.75)], -.75, .35, .02)
    for s in (-1, 1):
        box(WALL, min(s * 2.3, s * 1.95), max(s * 2.3, s * 1.95), -.4, 3.6, .3, 8.35, .01)
        with at(s * 2.1, 1.35, 0, math.pi / 2): plate(WALL, rect(-2.1, 2.1, 8.55, H), [arch(0, 1.7, 8.75, 9.75)], -.0 if s < 0 else -.35, .35, .02)
        for z in (1.2, 3.0, 4.8, 6.6): box(TRIM, min(s * 2.36, s * 1.98), max(s * 2.36, s * 1.98), -.92, -.3, z - .45, z + .45, .04)
        for z in (.35, 2.1, 3.9, 5.7, 7.5): box(TRIM, min(s * 2.34, s * 2.06), max(s * 2.34, s * 2.06), -.9, -.3, z - .42 if z > .4 else .3, z + .42, .04)
    plate(WALL, rect(-2.1, 2.1, 8.55, H), [arch(0, 1.7, 8.75, 9.75)], 3.1, .35, .02)
    for z, o in ((4.1, .12), (8.3, .3), (H - .05, .34)):
        box(TRIM, -2.3 - o, 2.3 + o, -.85 - o, 3.6 + o, z, z + .2, .04); box(TRIM, -2.3 - o * .5, 2.3 + o * .5, -.85 - o * .5, 3.6 + o * .5, z - .14, z, .03)
    # door
    r = .95; pts = [(math.cos(a) * (r + .12), -.9, 2.95 + math.sin(a) * (r + .12)) for a in np.linspace(0, math.pi, 22)]
    tube(TRIM, [(r + .12, -.9, .3)] + pts + [(-r - .12, -.9, .3)], .13, 10)
    for s in (-1, 1):
        with at(s * .95, -.45, 0, -s * .5):
            x0, x1 = (0, .93) if s < 0 else (-.93, 0)
            box(NAVY, x0, x1, -.05, .05, .32, 2.95, .02)
            for z0, z1 in ((.5, 1.3), (1.45, 2.7)): box(BLUE, x0 + .14, x1 - .14, -.08, 0, z0, z1, .03)
            ball(BRASS, (s * .12 if s > 0 else .8, -.1, 1.6), .05, 10)
    put(mat('fan', '#24408f', .3, coat=.4), [(0, -.3, 2.95)] + [(.95 * math.cos(a), -.3, 2.95 + .95 * math.sin(a)) for a in np.linspace(0, math.pi, 20)], [(0, i, i + 1) for i in range(1, 20)])
    for a in np.linspace(0, math.pi, 6): tube(TRIM, [(0, -.33, 2.95), (.95 * math.cos(a), -.33, 2.95 + .95 * math.sin(a))], .03, 6)
    box(TRIM, -.96, .96, -.36, -.28, 2.9, 3.0, .02)
    box(FLOOR, -1.0, 1.0, -.6, 4, .2, .33, .01); box(WALL, -1.9, 1.9, 3.3, 3.5, .3, 8, .01)
    NL.append((0, .9, 3.2, 60, .3))
    # steps
    for i in range(3): box(PAVE, -1.7 - i * .3, 1.7 + i * .3, -1.45 - i * .42, -.6, 0, .3 - i * .1, .03)
    # name board
    box(NAVY, -1.92, 1.92, -1.0, -.84, 4.72, 5.72, .05); box(BRASS, -1.98, 1.98, -.97, -.85, 4.66, 5.78, .04)
    text(CHALK, 'SHEESHAM', 0, -1.02, 5.41, .5, .02); text(CHALK, 'GROVE SCHOOL', 0, -1.02, 4.99, .33, .02)
    # clock
    lathe(TRIM, [(0, 0), (.98, 0), (1.02, .06), (1.0, .14), (.86, .16), (.85, .08), (0, .08)], n=64) if False else None
    ring = [(1.0 * math.cos(a), -.92, 7.05 + 1.0 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 49)]; tube(NAVY, ring, .1, 10, caps=False)
    put(CLOCK, [(0, -.9, 7.05)] + [(1.0 * math.cos(a), -.9, 7.05 + 1.0 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 49)], [(0, i, i + 1) for i in range(1, 49)])
    for k in range(12):
        a = k * math.pi / 6; w = .05 if k % 3 == 0 else .025
        tube(NAVY, [(.72 * math.cos(a), -.93, 7.05 + .72 * math.sin(a)), (.86 * math.cos(a), -.93, 7.05 + .86 * math.sin(a))], w, 6)
    def hand(hours, L, w):
        a = math.pi / 2 - hours * math.pi / 6; tube(NAVY, [(0, -.96, 7.05), (L * math.cos(a), -.96, 7.05 + L * math.sin(a))], w, 8)
    was = CUR[0]
    for name, (hh, mm) in (HANDS or {was: (7, 40)}).items():  # one pair of hands for each light, in its own group
        CUR[0] = name; hand(hh + mm / 60, .48, .05); hand(mm / 5, .72, .035)
    CUR[0] = was; ball(RED, (0, -.98, 7.05), .08, 12)
    # belfry floor, bell
    box(WALL, -2.0, 2.0, -.6, 3.4, 8.35, 8.6, .02)
    box(WOOD, -1.7, 1.7, .6, .8, 10.25, 10.45, .03)
    lathe(BRASS, [(.02, .0), (.2, 0), (.34, -.08), (.4, -.25), (.43, -.55), (.52, -.85), (.7, -1.05), (.72, -1.12), (.62, -1.1), (.46, -.9), (.36, -.5)], (0, .7, 10.2))
    ball(BLACK, (0, .7, 9.05), .13, 14); tube(WOOD, [(0, .7, 9.0), (.05, .66, 8.7)], .025, 6)
    NL.append((0, .3, 10.6, 25, .2))
    # pyramid roof
    apex = (0, 1.35, 13.4); e = 2.75; z0 = H + .15
    cor = [(-e, 1.35 - e, z0), (e, 1.35 - e, z0), (e, 1.35 + e, z0), (-e, 1.35 + e, z0)]
    put(TILE, cor + [apex], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    for face in range(4):
        with at(0, 1.35, 0, face * math.pi / 2):
            L = math.hypot(e, apex[2] - z0); dy = e / L; dz = (apex[2] - z0) / L; rows = 10; vs = []; fs = []
            for r in range(rows):
                t0 = r / rows; half = e * (1 - t0) - .02; n = max(1, int(round(half * 2 / .32)))
                for i in range(n):
                    cx = -half + (i + .5) * 2 * half / n; j = random.uniform(-.01, .02); kk = len(vs)
                    for t, lift, rad in ((t0 * L - .03, .05, .17), ((r + 1) / rows * L + .04, 0, .14)):
                        for s in range(7):
                            q = math.pi * s / 6; h = math.sin(q) * rad * .75 + lift + j
                            vs.append((cx * (1 if t == t0 * L - .03 else (1 - (r + 1) / rows) / max(1e-6, 1 - t0) if r < rows - 1 else .1) + math.cos(q) * rad, -e + dy * t - dz * h, z0 + dz * t + dy * h))
                    fs += [(kk + s, kk + s + 1, kk + 8 + s, kk + 7 + s) for s in range(6)] + [tuple(range(kk, kk + 7))]
            put(TILE, vs, fs)
    for c in cor: tube(TRIM, [c, apex], .09, 8)
    ball(BRASS, (0, 1.35, 13.5), .2, 16); tube(STEEL, [(0, 1.35, 13.4), (0, 1.35, 15.5)], [.05, .03], 8); ball(BRASS, (0, 1.35, 15.52), .07, 10)
    vs = []; fs = []  # the flag
    for i in range(13):
        t = i / 12; w = .55 * (1 - t * .92); off = math.sin(t * 6.5) * .16 * t
        vs += [(t * 1.6, 1.35 + off, 14.95 + w - t * .1), (t * 1.6, 1.35 + off, 14.95 - w * .1 - t * .1)]
        if i: fs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    put(SUN, vs, fs, True)

MGREEN = mat('mgreen', '#4b8a34', .7)
CLOCK = mat('clock', '#fffaf0', .5, emit='#ffe3a8', estr=0.0)
def shrub(x, y, r, seed, tones=('#3f7f33', '#5d9a3c', '#2f6a2b'), flowers=None):
    rng = np.random.default_rng(seed); n = int(900 * r * r) + 120
    u = norm(rng.normal(0, 1, (n, 3))); u[:, 2] = abs(u[:, 2])
    bump = 1 + .16 * np.sin(u[:, 0] * 7 + seed) * np.cos(u[:, 1] * 6)
    P = np.array(XF[-1])[:3, :3] @ np.zeros(3) + np.array([x, y, .0]) + u * (r * bump)[:, None] * np.array([1.15, 1, .85])
    scatter_leaves(f'shrub{seed}', P, u, .13, rng, tones)
    if flowers:
        for k in range(int(26 * r)):
            v = P[rng.integers(0, n)]; ball(flowers[k % len(flowers)], tuple(v + (v - np.array([x, y, 0])) * .06), rng.uniform(.045, .075), 8)

def pot(x, y, s=1.0, flowers=True, seed=0):
    lathe(TERRA, [(0, 0), (.17, 0), (.25, .38), (.29, .38), (.29, .46), (.23, .46), (.2, .4), (0, .4)], (x, y, 0), 24)
    rng = np.random.default_rng(seed + 90); n = 170; u = norm(rng.normal(0, 1, (n, 3))); u[:, 2] = abs(u[:, 2])
    P = np.array([x, y, .5]) + u * np.array([.34, .34, .5]) * rng.uniform(.5, 1, (n, 1)); scatter_leaves(f'pot{seed}{x:.1f}', P, u, .15, rng, ['#4f9133', '#2f6a2b', '#69a83d'])
    if flowers:
        for k in range(9): ball([SUN, BAGC[3], BAGC[0]][k % 3], tuple(P[k * 7] + np.array([0, -.05, .05])), .06, 8)

# ── children (small clay-like figures, no likeness of anybody) ──
def child(x, y, rz=0, pose='walk', girl=False, skin=0, bag=0, s=1.0, phase=1, z=0):
    sk = SKIN[skin % 3]; s *= KID[0]
    with at(x, y, z, rz, s):  # local: faces +y
        ph = phase; hip = .56; sh = .98
        st = .2 if pose in ('walk', 'run') else .0
        if pose == 'run': st = .3
        legs = [(-.085, st * ph), (.085, -st * ph)]
        if pose == 'sit':
            for lx in (-.09, .09):
                capsule(NAVY if not girl else NAVY, (lx, -.02, .56), (lx, .2, .55), .085, .075, 10); capsule(sk, (lx, .2, .55), (lx, .33, .53), .06, .055, 10)
                capsule(sk, (lx, .33, .53), (lx, .36, .24), .055, .05, 10); capsule(WHITE, (lx, .36, .24), (lx, .36, .12), .055, .052, 10); capsule(BLACK, (lx, .34, .06), (lx, .46, .06), .06, .055, 10)
            legs = []
        for lx, sy in legs:
            up = max(0, -sy) * .55
            knee = (lx, sy * .45 + .05, .3 + up * .3); foot = (lx, sy, .06 + up)
            capsule(sk, (lx, 0, hip), knee, .062, .055, 10); capsule(sk, knee, (lx, sy, .2 + up), .055, .05, 10)
            capsule(WHITE, (lx, sy, .2 + up), (lx, sy, .1 + up), .055, .052, 10)
            capsule(BLACK, (lx, sy - .03, .055 + up), (lx, sy + .1, .05 + up), .06, .055, 10)
        if pose == 'sit': pass
        elif girl:
            lathe(NAVY, [(.0, .62), (.13, .62), (.17, .52), (.25, .36), (.235, .36), (.1, .5)], n=22)
        else:
            capsule(NAVY, (-.08, 0, .6), (-.085, st * ph * .35, .4), .095, .09, 12); capsule(NAVY, (.08, 0, .6), (.085, -st * ph * .35, .4), .095, .09, 12)
        # shirt
        lathe(WHITE, [(0, .56), (.15, .56), (.165, .62), (.165, .8), (.15, .94), (.09, 1.01), (.05, 1.03), (0, 1.03)], n=22)
        box(RED, -.03, .03, .13, .175, .72, .97, .01)
        # arms
        for sgn in (-1, 1):
            a = (sgn * .15, 0, .95)
            if pose == 'wave' and sgn > 0: e, h = (.3, .05, 1.12), (.33, .08, 1.36)
            elif pose == 'up': e, h = (sgn * .27, .05, 1.14), (sgn * .3, .1, 1.38)
            elif pose == 'bat': e, h = (sgn * .12 + .1, .16, .78), (.2, .26, .66)
            else:
                w = (.17 if pose == 'run' else .1) * ph * sgn if st else .03
                e, h = (sgn * .21, -.02 + w * .4, .77), (sgn * .2, .06 + w, .62)
            capsule(WHITE, a, tuple(np.array(a) * .45 + np.array(e) * .55), .062, .06, 10); capsule(sk, a, e, .045, .042, 10); capsule(sk, e, h, .042, .036, 10); ball(sk, h, .05, 10)
        if pose == 'bat': box(WOOD, .17, .25, .28, .33, .05, .7, .015)
        # head
        capsule(sk, (0, 0, 1.0), (0, 0, 1.1), .05, .05, 10)
        ball(sk, (0, .0, 1.27), (.175, .17, .185), 24)
        for ex in (-.065, .065): ball(BLACK, (ex, .158, 1.28), (.017, .012, .024), 8)
        tube(BAGC[0], [(-.05, .157, 1.2), (-.02, .166, 1.187), (.02, .166, 1.187), (.05, .157, 1.2)], .008, 6)
        for ex in (-.175, .175): ball(sk, (ex, 0, 1.26), (.03, .035, .045), 8)
        ball(HAIR, (0, -.022, 1.295), (.188, .182, .185), 24, zmin=.12); ball(HAIR, (0, -.045, 1.28), (.182, .15, .17), 20)
        if girl:
            for ex in (-1, 1):
                for k in range(5): ball(HAIR, (ex * (.17 + .018 * k), -.06 - .012 * k, 1.2 - .065 * k), .046 - .003 * k, 10)
                ball(RED, (ex * .2, -.06, 1.19), .043, 10); ball(RED, (ex * .25, -.11, .92), .045, 10)
        # school bag
        if bag is not None:
            b = BAGC[bag % 5]
            box(b, -.15, .15, -.31, -.14, .62, .99, .06); box(b, -.11, .11, -.37, -.29, .64, .82, .035)
            box(WHITE, -.09, .09, -.375, -.365, .745, .755, .002)
            for ex in (-.1, .1): tube(b, [(ex, -.15, .96), (ex, -.02, 1.02), (ex, .13, .95), (ex * 1.1, .15, .8), (ex * 1.3, .02, .66)], .02, 6)
            capsule(BAGC[(bag + 2) % 5], (.19, -.22, .66), (.19, -.22, .84), .035, .035, 10)

def bicycle(x, y, rz, c):
    with at(x, y, 0, rz):
        for wx in (-.52, .52):
            tube(TYRE, [(wx + .33 * math.cos(a), 0, .34 + .33 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 25)], .02, 6, caps=False)
            for k in range(8): tube(STEEL, [(wx, 0, .34), (wx + .32 * math.cos(k * math.pi / 4), 0, .34 + .32 * math.sin(k * math.pi / 4))], .004, 4)
        for p, q in (((-.52, 0, .34), (-.05, 0, .32)), ((-.05, 0, .32), (.36, 0, .8)), ((-.2, 0, .82), (.36, 0, .82)), ((-.05, 0, .32), (-.22, 0, .9)), ((-.52, 0, .34), (-.2, 0, .82)), ((.52, 0, .34), (.34, 0, .98))): tube(c, [p, q], .02, 8)
        box(BLACK, -.34, -.1, -.07, .07, .9, .96, .02); tube(STEEL, [(.34, -.24, .98), (.34, .24, .98)], .015, 6)

def bench(x, y, rz=0):
    with at(x, y, 0, rz):
        for k in range(4): box(WOOD, -.95, .95, -.24 + k * .13, -.14 + k * .13, .44, .49, .012)
        for k in range(2): box(WOOD, -.95, .95, .3, .34, .62 + k * .15, .73 + k * .15, .012)
        for s in (-.75, .75): box(BLACK, s - .03, s + .03, -.22, -.17, 0, .45, .01); box(BLACK, s - .03, s + .03, .28, .33, 0, .9, .01); box(BLACK, s - .03, s + .03, -.22, .33, .4, .44, .01)

def bus(x, y):
    with at(x, y, 0):
        Y = mat('busy', '#ffb515', .32, coat=.6, var=.15, vscale=.8, var2='#f08f00')
        w = 1.12; wh = (1.45, 5.55)
        prof = []
        def notch(cx):  # wheel arch, right to left along the sill
            return [(cx + .56 * math.cos(a), .52 + .56 * math.sin(a)) for a in np.linspace(0, math.pi, 12)]
        prof = [(.12, .5)] + [p for c in wh for p in notch(c)[::-1]] + [(6.95, .5), (7.08, .75), (7.05, 1.5), (6.98, 1.72), (.02, 1.72), (0, .7)]
        cu = plate(Y, prof, [], -w, 2 * w, .05)
        up = [(.02, 1.66), (6.98, 1.66), (6.72, 2.66), (6.6, 2.76), (.2, 2.76), (.05, 2.62)]
        wins = [rrect(.35 + i * .98, 1.2 + i * .98, 1.78, 2.5, .1) for i in range(5)] + [rrect(5.3, 6.55, 1.62 + .16, 2.5, .1)]
        for yy in (-w, w - .1): plate(Y, up, wins, yy, .1, .025)
        for wn in wins:
            xs = [p[0] for p in wn]
            tube(BLACK, [(a, -w - .012, b) for a, b in wn] + [(wn[0][0], -w - .012, wn[0][1])], .028, 6, caps=False)
            box(STEEL, min(xs), max(xs), -w + .02, -w + .05, 2.12, 2.15, .0)
        box(Y, .06, .12, -w, w, 1.7, 2.7, .02)
        vs = [(6.96, -w + .1, 1.75), (6.96, w - .1, 1.75), (6.74, w - .1, 2.62), (6.74, -w + .1, 2.62)]; put(GLASS, vs, [(0, 1, 2, 3)])
        plate(TRIM, [(.0, 2.72), (6.72, 2.72), (6.6, 2.92), (6.3, 3.0), (.35, 3.0), (.08, 2.9)], [], -w - .04, 2 * w + .08, .05)
        for k in range(3): tube(STEEL, [(.6, -.8 + k * .8, 3.14), (5.6, -.8 + k * .8, 3.14)], .025, 6)
        for k in range(6): tube(STEEL, [(.6 + k, -.85, 3.14), (.6 + k, .85, 3.14)], .02, 6); tube(STEEL, [(.6 + k, -.8, 2.95), (.6 + k, -.8, 3.14)], .02, 6)
        box(NAVY, .02, 7.04, -w - .012, -w + .02, 1.5, 1.62, .004); box(NAVY, .02, 7.04, -w - .012, -w + .02, .6, .66, .003) if False else None
        text(NAVY, 'SCHOOL BUS', 3.5, -w - .012, 1.2, .5, .008); text(NAVY, 'SHEESHAM GROVE SCHOOL', 3.5, -w - .012, .84, .2, .006)
        box(BLACK, .1, 6.9, -w + .15, w - .15, .42, .6, .02)
        for i in range(5):
            box(BLUE, .4 + i * .98, .55 + i * .98, -.95, .95, 1.6, 2.2, .04)
            sgn = [-.55, -.6, None, -.5, -.6][i]
            if sgn is not None:
                hx = .86 + i * .98; ball(SKIN[i % 3], (hx, sgn - .1, 2.1), .15, 16); ball(HAIR, (hx - .02, sgn - .08, 2.15), .16, 16, zmin=.05)
                capsule(WHITE, (hx, sgn - .1, 1.72), (hx, sgn - .1, 1.86), .15, .13, 12)
        ball(SKIN[1], (6.0, -.6, 2.14), .15, 16); ball(HAIR, (5.98, -.58, 2.19), .16, 16, zmin=.05); capsule(BAGC[4], (6.0, -.6, 1.72), (6.0, -.6, 1.9), .17, .14, 12)
        tube(BLACK, [(6.36 + .0, -.6 + .2 * math.cos(a), 1.95 + .2 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 17)], .02, 6, caps=False)
        ball(LAMP, (7.05, -.78, .95), (.08, .14, .14), 16); ball(BAGC[3], (7.06, -.78, 1.25), (.05, .08, .07), 12); ball(BAGC[0], (.0, -.85, 1.1), (.05, .09, .14), 12)
        box(BLACK, 6.95, 7.2, -w + .03, w - .03, .42, .62, .06); box(BLACK, -.12, .1, -w + .03, w - .03, .42, .62, .06)
        tube(BLACK, [(6.85, -w, 2.3), (7.0, -w - .22, 2.35)], .018, 6); box(BLACK, 6.96, 7.03, -w - .3, -w - .14, 2.02, 2.36, .02)
        for cx in wh:
            for yy in (-w + .16, w - .16):
                with at(cx, yy, .47, 0, 1, Matrix.Translation((cx, yy, .47)) @ Matrix.Rotation(math.pi / 2, 4, 'X')):
                    lathe(TYRE, [(.27, -.14), (.42, -.14), (.465, -.09), (.47, 0), (.465, .09), (.42, .14), (.27, .14)], n=40)
                    lathe(TRIM, [(0, .06), (.1, .1), (.14, .1), (.17, .04), (.24, .05), (.27, .12), (.285, .14), (.3, .13)], n=40)
                    for k in range(5):
                        a = k * 2 * math.pi / 5; ball(BLACK, (.205 * math.cos(a), .205 * math.sin(a), .05), (.035, .035, .02), 8)
                    ball(RED, (0, 0, .1), (.07, .07, .04), 12)

