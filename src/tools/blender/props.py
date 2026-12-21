"""Street-level pieces for the detailed town centres, in plaza-frame millimetres (1 unit = 0.001 of the plaza frame).
Blender -y is the map's +z. Pieces placed by the map stand on the lawn at z = 30 unless noted.
Material names in capitals (SHIRT, LEAF, ACCENT, BODY) are filled in by the map for each copy."""
import math
from mathutils import Matrix, Vector
from lmkit import *

G = 30.0  # lawn top in the plaza frame

def person(kind=0):
    reset()
    z = G; walk = kind == 1
    sw = .5 if walk else 0
    for s in (-1, 1):  # legs (trousers), a little apart when walking
        a = (sw if s > 0 else -sw)
        tube('dark', [(s * .55, a * 1.0, z + .15), (s * .5, a * .4, z + 2.0), (s * .45, 0, z + 3.7)], .52, 6)
        box('dark', s * .55, a * 1.0 - .35, z, .7, 1.4, .45)  # shoes
    lathe('SHIRT', 0, 0, z + 3.5, [(1.05, 0), (1.15, 1.6), (1.28, 3.3), (1.0, 3.95), (.45, 4.25)], 8)  # body
    for s in (-1, 1):  # arms
        a = (-sw if s > 0 else sw)
        tube('SHIRT', [(s * 1.25, 0, z + 7.4), (s * 1.45, a * 1.2, z + 5.6)], .38, 5)
        tube('skin', [(s * 1.45, a * 1.2, z + 5.6), (s * 1.5, a * 1.6, z + 4.6)], .3, 5)
    cyl('skin', 0, 0, z + 7.7, .38, .38, .5, 6)
    sph('skin', Matrix.Translation((0, 0, z + 9.3)), 1.15, 10, 7, 1, 1, 1.08)
    sph('dark' if kind != 2 else 'trunk', Matrix.Translation((0, .12, z + 9.6)), 1.22, 10, 4, 1, 1, .9)  # hair
    if kind == 2:  # carrying a bag
        box('trunk', 1.65, 0, z + 3.6, .5, 1.6, 1.4, .1)
    return export(.001)

def tree_round(big=False):
    reset()
    z = 0 if big else G
    h, r = (20, 22) if big else (16, 14)
    lathe('trunk', 0, 0, z, [(r * .26, 0), (r * .2, h * .5), (r * .17, h * .95), (r * .12, h * 1.25), (0, h * 1.3)], 7)
    for k, (dx, dy, dz, rr) in enumerate([(0, 0, 1.6, 1), (.55, .2, 1.25, .62), (-.5, .35, 1.3, .6), (.1, -.55, 1.35, .6), (-.15, .1, 2.2, .55)]):
        ico('LEAF' if k < 4 else 'tree2', dx * r, dy * r, z + h + (dz - 1) * r * .7, r * rr, 1, 1, 1.05, 2)
    return export(.001)

def tree_cone():
    reset()
    cyl('trunk', 0, 0, G, 2.4, 1.8, 12, 7)
    prof = [(12.5, 0), (5.5, 9), (10, 9.5), (4.5, 19), (8, 19.5), (3, 28), (5.5, 28.5), (0, 40)]
    lathe('tree', 0, 0, G + 8, [(0, 0)] + prof, 10)
    return export(.001)

def bush():
    reset()
    for dx, dy, rr, sz in ((0, 0, 7.5, .75), (4.5, 2.5, 5, .8), (-4, 3, 5.2, .8), (1, -4.5, 4.8, .8)):
        ico('LEAF', dx, dy, G + rr * sz * .55, rr, 1, 1, sz, 2)
    return export(.001)

def bed():
    reset()
    n = 16
    out = [(12 * math.cos(2 * math.pi * k / n), 12 * math.sin(2 * math.pi * k / n)) for k in range(n)]
    inn = [(x * .86, y * .86) for x, y in out]
    ring('conc', out, inn, 2.6, Matrix.Translation((0, 0, G + 1.3)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    cyl('trunk', 0, 0, G, 10.4, 10.4, 2.2, 16)   # soil
    for k in range(11):  # flowers in two rings, with leaves under them
        a = k / 11 * math.pi * 2; rr = 7 if k % 2 else 4
        if k == 10: rr, a = 0, 0
        ico('tree', math.cos(a) * rr, math.sin(a) * rr, G + 3, 2.4, 1, 1, .6, 1)
        ico('flower' if k % 3 else 'flower2', math.cos(a) * rr, math.sin(a) * rr, G + 4.8, 1.5, 1, 1, .8, 1)
    return export(.001)

def bench():
    reset()
    z = G  # length along x, seat facing -y (map +z)
    for s in (-1, 1):  # cast-iron ends with armrests
        box('dark', s * 6.6, 0, z, .45, 4.6, .45)
        box('dark', s * 6.6, -1.6, z, .45, .45, 3.3); box('dark', s * 6.6, 1.6, z, .45, .45, 5.8)
        box('dark', s * 6.6, -.4, z + 4.4, .45, 3.6, .4)
    for k in range(3): box('trunk', 0, -1.3 + k * 1.15, z + 2.9, 14.2, 1.0, .4)        # seat slats
    for k in range(2): box('trunk', 0, 1.85, z + 4.0 + k * 1.3, 14.2, .35, 1.0)          # back slats
    return export(.001)

def boat():
    reset()
    z = 29.5  # river cruiser, bow towards -y (map +z)
    # hull outline seen from above, extruded upwards
    plan = [(-6.5, 16), (6.5, 16), (6.5, -6), (4.5, -14), (0, -19), (-4.5, -14), (-6.5, -6)]
    from lmkit import _bm, _place
    bm = _bm('white')
    lo = [bm.verts.new((x * .9, y * .97, z)) for x, y in plan]; hi = [bm.verts.new((x, y, z + 5.5 + (1.2 if y < -10 else 0))) for x, y in plan]
    bm.faces.new(lo[::-1]); bm.faces.new(hi)
    for i in range(len(plan)): bm.faces.new((lo[i], lo[(i + 1) % len(plan)], hi[(i + 1) % len(plan)], hi[i]))
    _place(bm, lo + hi, Matrix())
    bm = _bm('dark')
    lo = [bm.verts.new((x * .93, y * .98, z + 1.2)) for x, y in plan]; hi = [bm.verts.new((x * 1.01, y * 1.0, z + 2.0)) for x, y in plan]
    bm.faces.new(lo[::-1]); bm.faces.new(hi)
    for i in range(len(plan)): bm.faces.new((lo[i], lo[(i + 1) % len(plan)], hi[(i + 1) % len(plan)], hi[i]))
    _place(bm, lo + hi, Matrix())
    box('ACCENT', 0, 3, z + 5.5, 10.2, 20, 3.6, .5)          # saloon
    box('win', 0, 3, z + 6.3, 10.4, 19, 1.8)                 # windows all round
    box('white', 0, 3, z + 9.1, 11, 21, .7, .3)              # roof
    box('white', 0, -9.5, z + 5.5, 6, 5, 4.5, .5)            # wheelhouse
    box('win', 0, -9.5, z + 7.2, 6.2, 5.2, 1.6)
    box('white', 0, -9.5, z + 10, 6.6, 5.6, .5)
    for s in (-1, 1): tube('steel', [(s * 6.3, -14, z + 7), (s * 6.3, 15.5, z + 7)], .25, 4)   # rails
    cyl('red', 0, 14, z + 9.8, .9, .9, 2, 8)                 # funnel
    return export(.001)

def car():
    reset()
    # length along y, front at -y (map +z); wheels stand on z = 0
    from lmkit import prism
    prism('BODY', [(-10.5, 1.6), (10.5, 1.6), (10.5, 4.8), (9.8, 5.6), (-9.6, 5.4), (-10.5, 4.6)], 10.0, Matrix.Rotation(math.pi / 2, 4, 'Z'))
    # cabin: sloped windscreen and back window
    cab = [(-6.0, 5.4), (4.6, 5.4), (3.9, 8.9), (-3.6, 8.9)]
    prism('BODY', cab, 9.0, Matrix.Rotation(math.pi / 2, 4, 'Z'))
    prism('glass', [(-5.6, 5.7), (4.2, 5.7), (3.6, 8.6), (-3.4, 8.6)], 9.2, Matrix.Rotation(math.pi / 2, 4, 'Z'))
    for s in (-1, 1):
        for y in (-6.8, 6.6):  # wheels with silver hubs
            cylM('dark', Matrix.Translation((s * 4.4, y, 2.1)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Translation((0, 0, -.8)), 2.1, 2.1, 1.6, 12)
            cylM('steel', Matrix.Translation((s * 5.25, y, 2.1)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Translation((0, 0, -.1)), 1.1, 1.1, .2, 8)
        box('white', s * 3.6, -10.55, 3.7, 2.0, .3, .8)   # headlights
        box('red', s * 3.7, 10.55, 4.0, 1.8, .3, .7)      # tail lights
    box('dark', 0, -10.7, 1.6, 10.2, .6, 1.2); box('dark', 0, 10.7, 1.6, 10.2, .6, 1.2)  # bumpers
    return export(.001)

# ---------- ring road ----------
R0, R1 = 432.0, 474.0
def road(city='London'):
    reset()
    N = 144
    def annulus(mk, ra, rb, z, th=0):
        pts_o = [(rb * math.cos(2 * math.pi * k / N), rb * math.sin(2 * math.pi * k / N)) for k in range(N)]
        pts_i = [(ra * math.cos(2 * math.pi * k / N), ra * math.sin(2 * math.pi * k / N)) for k in range(N)]
        ring(mk, pts_o, pts_i, th, Matrix.Translation((0, 0, z - th / 2)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    annulus('road', R0, R1, 32.5, 2.0)
    annulus('path', R1 + 1.4, 497, 33.8, 2.6)     # outer pavement
    annulus('path', 416, R0 - 1.4, 33.8, 2.6)     # inner pavement
    annulus('conc', R1, R1 + 1.4, 34.0, 2.8)      # kerbstones
    annulus('conc', R0 - 1.4, R0, 34.0, 2.8)
    annulus('white', R0 + 1.2, R0 + 2.2, 32.56, .1)   # edge lines
    annulus('white', R1 - 2.2, R1 - 1.2, 32.56, .1)
    for k in range(56):  # centre dashes
        a = k / 56 * math.pi * 2
        box('white', math.cos(a) * 453, math.sin(a) * 453, 32.5, 1.3, 9, .12, 0, a)
    for k in range(28):  # street lamps on both pavements: tapered post, swan-neck arm, lantern
        a = k / 28 * math.pi * 2 + (k % 2) * .06; r = 424 if k % 2 else 487
        x, y = math.cos(a) * r, math.sin(a) * r; o = 1 if k % 2 else -1
        ox, oy = math.cos(a) * o, math.sin(a) * o
        cyl('dark', x, y, 33.8, 1.5, 1.5, 1.2, 8)
        cyl('dark', x, y, 34.8, 1.0, .65, 27, 8)
        tube('dark', [(x, y, 61.5), (x + ox * 2.5, y + oy * 2.5, 64), (x + ox * 6.5, y + oy * 6.5, 64.5)], .45, 5)
        cyl('dark', x + ox * 7.5, y + oy * 7.5, 61.6, 1.9, 1.3, 2.4, 8)
        cyl('lamp', x + ox * 7.5, y + oy * 7.5, 60.2, 1.5, 1.9, 1.5, 8)
    # bus shelters on the outer pavement, and (London) red telephone boxes and post boxes
    for a in (.9, 2.9, 4.6):
        x, y = math.cos(a) * 489, math.sin(a) * 489; rz = a + math.pi / 2
        M = Matrix.Translation((x, y, 33.8)) @ Matrix.Rotation(rz, 4, 'Z')
        box_M('glass', M @ Matrix.Translation((0, 2.6, 0)), 16, .4, 8)
        for s in (-1, 1): box_M('glass', M @ Matrix.Translation((s * 7.8, 0, 0)), .4, 5, 8)
        box_M('dark', M @ Matrix.Translation((0, .3, 8)), 17, 6.2, .6)
        box_M('trunk', M @ Matrix.Translation((0, 1.6, 2.6)), 12, 1.4, .5)
        box_M('red' if city == 'London' else 'yellow', M @ Matrix.Translation((-8.6, -2.5, 8.6)), .5, .5, 3)
    if city == 'London':
        for a in (1.6, 3.7, 5.5):
            x, y = math.cos(a) * 492, math.sin(a) * 492; rz = a + math.pi / 2
            M = Matrix.Translation((x, y, 33.8)) @ Matrix.Rotation(rz, 4, 'Z')
            box_M('red', M, 4, 4, 11, .25); box_M('win', M @ Matrix.Translation((0, 0, 4)), 4.2, 3.4, 5)
            box_M('red', M @ Matrix.Translation((0, 0, 11)), 4.4, 4.4, .8, .2)
            box_M('dark', M @ Matrix.Translation((0, 0, 9.6)), 4.25, 4.25, 1.1)
            cylM('red', Matrix.Translation((x + math.cos(a + .25) * 2, y + math.sin(a + .25) * 2, 33.8)), 1.4, 1.4, 6.5, 10)
            sph('red', Matrix.Translation((x + math.cos(a + .25) * 2, y + math.sin(a + .25) * 2, 40.3)), 1.4, 10, 4, 1, 1, .6)
    return export(.001)

# ---------- rivers (built relative to the landmark ground: lawn top = 0) ----------
def _clamp_pts(pts, w):
    out = []
    for x, z in pts:
        d = math.hypot(x, z); m = .47 - w / 2
        out.append((x * m / d, z * m / d) if d > m else (x, z))
    return out

def _dist(x, z, P):
    best = 1e9
    for (a, b), (c, d) in zip(P, P[1:]):
        dx, dz = c - a, d - b; t = max(0, min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
        best = min(best, math.hypot(x - a - t * dx, z - b - t * dz))
    return best

def river(pts, w, pool=None):
    """water, granite embankment walls with coping and lamps, and bridge parapets where the ring road crosses"""
    reset()
    P = _clamp_pts(pts, w)
    B = lambda x, z: (x * 1000, -z * 1000)   # plaza frame -> Blender mm
    inpool = lambda x, z, m=0: pool and ((x - pool[0]) / (pool[2] + m)) ** 2 + ((z - pool[1]) / (pool[3] + m)) ** 2 < 1
    RW = .418
    # water: a strip per segment cut at the inner pavement, round joints at the bends, the pool as an ellipse
    for (a, b), (c, d) in zip(P, P[1:]):
        # the part of this stretch inside the inner pavement, as one piece
        ts = [k / 200 for k in range(201)]
        ins = [t for t in ts if math.hypot(a + (c - a) * t, b + (d - b) * t) <= RW]
        if not ins: continue
        t0, t1 = min(ins), max(ins)
        x0, z0, x1, z1 = a + (c - a) * t0, b + (d - b) * t0, a + (c - a) * t1, b + (d - b) * t1
        ang = math.atan2(c - a, d - b)
        (bx0, by0), (bx1, by1) = B(x0, z0), B(x1, z1)
        box('water', (bx0 + bx1) / 2, (by0 + by1) / 2, 0, w * 1000, math.hypot(bx1 - bx0, by1 - by0), 3.5, 0, ang)
    for (x, z) in P[1:-1]:
        if math.hypot(x, z) < RW: cyl('water', *B(x, z), 0, w * 500, w * 500, 3.5, 24)
    if pool:
        bx, by = B(pool[0], pool[1])
        cylM('water', Matrix.Translation((bx, by, 0)) @ Matrix.Diagonal((pool[2] * 1000, pool[3] * 1000, 1, 1)), 1, 1, 3.5, 48)
    # embankment walls: granite with a pale coping, and lamp standards every so often
    lamps = 0
    def wall(x, z, ang, L):
        bx, by = B(x, z)
        box('gran', bx, by, -2, 4.4, L + .5, 10, 0, ang)
        box('conc', bx, by, 8, 5.4, L + .6, 1.2, 0, ang)
    for (a, b), (c, d) in zip(P, P[1:]):
        L = math.hypot(c - a, d - b); n = math.ceil(L / .01); ang = math.atan2(c - a, d - b)
        for j in range(n):
            t = (j + .5) / n; x, z = a + (c - a) * t, b + (d - b) * t
            if math.hypot(x, z) > .412: continue
            for s in (-1, 1):
                ox, oz = x + math.cos(ang) * s * (w / 2 + .0022), z - math.sin(ang) * s * (w / 2 + .0022)
                if inpool(ox, oz, -.003): continue
                wall(ox, oz, ang, L / n * 1000)
                if j % 4 == 2 and math.hypot(ox, oz) < .39:
                    bx, by = B(ox + math.cos(ang) * s * .0035, oz - math.sin(ang) * s * .0035)
                    cyl('dark', bx, by, 0, .9, .6, 14, 8); sph('lamp', Matrix.Translation((bx, by, 15)), 1.5, 8, 5)
                    cyl('dark', bx, by, 16.3, .6, 0, 1.4, 6)
    if pool:
        N = 90
        ex, ez = pool[2] + .0022, pool[3] + .0022
        for j in range(N):
            t = (j + .5) / N * math.pi * 2; x, z = pool[0] + math.cos(t) * ex, pool[1] + math.sin(t) * ez
            if math.hypot(x, z) > .412 or _dist(x, z, P) < w / 2: continue
            wall(x, z, math.atan2(-ex * math.sin(t), ez * math.cos(t)), math.pi * 2 * max(ex, ez) / N * 1000)
            if j % 6 == 0:
                bx, by = B(pool[0] + math.cos(t) * (ex + .0035), pool[1] + math.sin(t) * (ez + .0035))
                cyl('dark', bx, by, 0, .9, .6, 14, 8); sph('lamp', Matrix.Translation((bx, by, 15)), 1.5, 8, 5)
    # bridge parapets where the river passes under the ring road (road surface 2.5 above the lawn)
    for (a, b), (c, d) in zip(P, P[1:]):
        for j in range(60):
            t1, t2 = j / 60, (j + 1) / 60
            r1, r2 = math.hypot(a + (c - a) * t1, b + (d - b) * t1), math.hypot(a + (c - a) * t2, b + (d - b) * t2)
            if (r1 - .453) * (r2 - .453) <= 0:
                x, z = a + (c - a) * t1, b + (d - b) * t1; ang = math.atan2(z, x)
                for r in (R0 / 1000 - .0025, R1 / 1000 + .0025):
                    bx, by = B(math.cos(ang) * r, math.sin(ang) * r)
                    L = w * 1000 + 26
                    box('gran', bx, by, 2.5, 2.6, L, 6.5, .3, -ang)
                    box('conc', bx, by, 9, 3.2, L + 1, 1, 0, -ang)
    return export(.001)
