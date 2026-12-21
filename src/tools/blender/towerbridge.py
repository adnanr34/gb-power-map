"""Tower Bridge: two Gothic towers on boat-shaped piers, high-level lattice walkways, bascules,
suspension chains to the shore towers. Road runs along Blender y (map z); about 200 m end to end."""
import math
from mathutils import Matrix
from lmkit import *

S = 'stone'
TY = 36.0          # tower centres at y = +-36
SH = 96.0          # shore towers at y = +-96
DECK = 27.0        # road level
def turret(x, y, z0, z1, r, spire=18):
    cyl(S, x, y, z0, r, r, z1 - z0, 8)
    for z in (z0 + 18, z0 + (z1 - z0) * .62, z1 - 1.2): cyl(S, x, y, z, r * 1.12, r * 1.12, .8, 8)
    for k in range(3):  # slit windows facing out
        a = math.atan2(y, x)
        z = z0 + 26 + k * 16
        if z < z1 - 8:
            box('dark', x + math.cos(a) * r * .97, y + math.sin(a) * r * .97, z, .3, .45, 3.0, 0, a)
    cyl(S, x, y, z1, r * 1.22, r * 1.22, 1.4, 8)
    for k in range(8):
        a = k * math.pi / 4
        box(S, x + math.cos(a) * r * 1.05, y + math.sin(a) * r * 1.05, z1 + 1.4, .9, .9, 1.1, 0, a)
    cyl('slate', x, y, z1 + 1.4, r * .95, 0, spire, 8)
    for z, f in ((z1 + 1.4 + spire * .35, .65), (z1 + 1.4 + spire * .7, .3)):
        cyl('gold', x, y, z, r * .95 * (1 - (z - z1 - 1.4) / spire) + .1, r * .95 * (1 - (z - z1 - 1.4) / spire), .35, 8)
    lathe('gold', x, y, z1 + 1.4 + spire, [(.12, 0), (.5, .5), (.1, 1.1), (.07, 3), (0, 3.05)], 6)

def tower(cy):
    W, D = 30.0, 21.0       # x (across the road), y (along it)
    # boat-shaped pier, pointed up and down stream
    pts = [(-25, 0), (-17, -16), (17, -16), (25, 0), (17, 16), (-17, 16)]
    bm_pts = [(x, y) for x, y in pts]
    from lmkit import _bm, _place
    bm = _bm('gran')
    lo = [bm.verts.new((x, cy + y, 0)) for x, y in bm_pts]; hi = [bm.verts.new((x * .96, cy + y * .96, 6.5)) for x, y in bm_pts]
    bm.faces.new(lo[::-1]); bm.faces.new(hi)
    for i in range(6): bm.faces.new((lo[i], lo[(i + 1) % 6], hi[(i + 1) % 6], hi[i]))
    _place(bm, lo + hi, Matrix())
    box('gran', 0, cy, 6.5, W + 4, D + 3, 1.5, .3)
    # the two side blocks, the block over the road arch, and the pointed arch itself
    for sx in (-1, 1):
        box(S, sx * 11, cy, 8, 10, D, 84, .25)
    box(S, 0, cy, 47, 12.4, D, 45, .2)
    ap = [(x, z + DECK + 1) for x, z in arch(12, 18, n=6)]
    # spandrel above the road arch: a solid with an arch-shaped underside
    under = [p for p in ap[::-1] if p[1] >= DECK + 9.9]
    prism(S, [(-6.2, 47.2), (-6.2, DECK + 10)] + under + [(6.2, DECK + 10), (6.2, 47.2)], D - .2, Matrix.Translation((0, cy, 0)))
    for sy in (-1, 1):  # moulded arch rings on both faces
        oa = arch(14.2, 20.2, n=6); oa = [(x, z + DECK) for x, z in oa]
        ring(S, oa, ap, .8, Matrix.Translation((0, cy + sy * (D / 2 + .3), 0)))
    # corner turrets
    for sx in (-1, 1):
        for sy in (-1, 1):
            turret(sx * 15.2, cy + sy * 10.2, 8, 96, 3.6, 17)
    # string courses and the parapet
    for z in (DECK + 1, 47, 62, 77):
        box(S, 0, cy, z, W + .9, D + .9, .7, .15)
    box(S, 0, cy, 92, W + 1.2, D + 1.2, 1.4, .2)
    for fx, fy, rz in faces4(1):
        half = (W + 1.2) / 2 if fx else (D + 1.2) / 2
        n = 9 if fx == 0 else 6
        span = (W - 8) if fx == 0 else (D - 8)
        for k in range(n):
            u = -span / 2 + (k + .5) * span / n
            M = face_M(fx * half, cy + fy * half, 93.4, rz) @ Matrix.Translation((u, -.4, 0))
            box_M(S, M, .9, .8, 1.6)
    # windows: river faces (along y) get pairs, road faces three across
    for fx, fy, rz in faces4(1):
        if fx:
            half = W / 2; us = (-4.2, 0, 4.2)
            # the side blocks only: the road faces are y, so x faces are the broadsides
            for z, h in ((34, 8), (50, 9), (65, 9), (80, 8)):
                for u in us:
                    window(S, 'win', face_M(fx * half, cy, z, rz) @ Matrix.Translation((u, 0, 0)), 2.6, h, proud=.4, inset=.45)
        else:
            half = D / 2
            for z, h, us in ((50, 8.5, (-9.8, -3.6, 3.6, 9.8)), (65, 8.5, (-9.8, -3.6, 3.6, 9.8)), (80, 7.5, (-9.8, 9.8)), (35, 7, (-9.8, 9.8))):
                for u in us:
                    window(S, 'win', face_M(0, cy + fy * half, z, rz) @ Matrix.Translation((u, 0, 0)), 2.6, h, proud=.4, inset=.45)
    # steep slate roof with dormers and a gilded flèche
    pyr('slate', 0, cy, 93.4, 25, 6, 26, 16, 3.8)
    for sy in (-1, 1):
        for u in (-5, 5):
            z = 99; dy = (16 - (16 - 3.8) * (z - 93.4 + 1.5) / 26) / 2 + .4
            M = face_M(u, cy + sy * dy, z, 0 if sy > 0 else math.pi)
            box_M('slate', M @ Matrix.Translation((0, -.9, 0)), 2.6, 2.2, 3)
            prism('slate', [(-1.5, 0), (1.5, 0), (0, 2)], 2.3, M @ Matrix.Translation((0, -.9, 3)))
            window('gold', 'win', M @ Matrix.Translation((0, .2, .4)), 1.6, 2.3, proud=.12, inset=.2)
    cyl('slate', 0, cy, 119.4, 2.4, 2.4, 2.6, 8)
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        box('gold', math.cos(a) * 2.5, cy + math.sin(a) * 2.5, 119.4, .3, .3, 2.6, 0, a)
    cyl('slate', 0, cy, 122, 2.2, 0, 9, 8)
    lathe('gold', 0, cy, 131, [(.15, 0), (.55, .6), (.12, 1.3), (.09, 3.6), (0, 3.7)], 6)

def lattice(x0, y0, y1, zb, zt, width=3.6, bays=14):
    """a walkway: box girder with crossed bracing on both faces"""
    L = y1 - y0
    for sx in (-1, 1):
        x = x0 + sx * width / 2
        for z in (zb, zt): seg('blue', (x, y0, z), (x, y1, z), .7, .9)
        for k in range(bays + 1):
            y = y0 + k * L / bays
            seg('blue', (x, y, zb), (x, y, zt), .45)
        for k in range(bays):
            ya, yb = y0 + k * L / bays, y0 + (k + 1) * L / bays
            seg('blue', (x, ya, zb), (x, yb, zt), .28); seg('blue', (x, yb, zb), (x, ya, zt), .28)
        seg('white', (x, y0, zt + .5), (x, y1, zt + .5), .3, .3)
    box('white', x0, (y0 + y1) / 2, zb - .2, width, L, .4)   # walkway floor
    box('lead', x0, (y0 + y1) / 2, zt + .45, width + .4, L, .5)  # roof
    for k in range(bays + 1):
        y = y0 + k * L / bays
        seg('blue', (x0 - width / 2, y, zt), (x0 + width / 2, y, zt), .3)

def deck(y0, y1, z, girder=3.2, taper=None):
    L = y1 - y0; yc = (y0 + y1) / 2
    box('dark', 0, yc, z, 16, L, .9)                        # road
    for sx in (-1, 1):
        box('conc', sx * 9.2, yc, z, 2.4, L, 1.2)           # pavements
        if taper:   # bascule leaf: deeper at the pivot, slimmer where the leaves meet
            a, b = taper
            prism('blue', [(y0 - yc, z), (y1 - yc, z), (y1 - yc, z - b), (y0 - yc, z - a)], .9,
                  Matrix.Translation((sx * 10.6, yc, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
        else:
            box('blue', sx * 10.6, yc, z - girder, .9, L, girder)
        box('white', sx * 10.6, yc, z + 1.2, .4, L, .25)    # parapet rail
        nposts = max(2, int(L / 3))
        for k in range(nposts + 1): box('white', sx * 10.6, y0 + k * L / nposts, z, .25, .25, 1.2)
        for k in range(int(L // 18) + 1):                  # lamp standards
            y = y0 + 6 + k * 18
            if y < y1 - 3:
                cyl('dark', sx * 10.3, y, z, .15, .12, 4.4, 6)
                cyl('lamp', sx * 10.3, y, z + 4.4, .45, .35, .9, 6)
    for k in range(int(L // 6)):                            # lane markings
        box('white', 0, y0 + 3 + k * 6, z + .9, .25, 2.4, .04)

def chain(sx, sgn):
    """stiffened suspension chain from the tower to the shore tower, with hangers"""
    ya, yb = sgn * (TY + 11.5), sgn * (SH - 5.5)
    za, zm, zb = 64.0, DECK + 3.5, 46.0
    def lo(t):  # lower chord: a parabola through tower, low point and shore tower
        y = ya + (yb - ya) * t
        tm = .55
        z = zm + (za - zm) * ((tm - t) / tm) ** 2 if t < tm else zm + (zb - zm) * ((t - tm) / (1 - tm)) ** 2
        return (sx, y, z)
    def hi(t):
        p = lo(t); dep = 1.6 + 5.0 * max(0, 1 - t / .35) + 2.4 * max(0, (t - .8) / .2)
        return (sx, p[1], p[2] + dep)
    N = 16
    for k in range(N):
        t0, t1 = k / N, (k + 1) / N
        seg('blue', lo(t0), lo(t1), .9, 1.1); seg('blue', hi(t0), hi(t1), .7, .9)
        seg('blue', lo(t0), hi(t1), .3)
        seg('blue', lo(t0), hi(t0), .35)
        p = lo(t0)
        if k and p[2] > DECK + 2.2: seg('steel', p, (sx, p[1], DECK + 1.2), .22)

def shore(cy):
    sgn = 1 if cy > 0 else -1
    box('gran', 0, cy, 0, 26, 12, 3, .3)
    for sx in (-1, 1): box(S, sx * 8.5, cy, 3, 6, 9, 38, .2)
    box(S, 0, cy, DECK + 1, 11, 9, 13, .15)
    ap = [(x, z + DECK + 1.2) for x, z in arch(10, 9, n=4)]
    for sy in (-1, 1): ring(S, [(x * 1.25, (z - DECK - 1.2) * 1.15 + DECK + .6) for x, z in ap], ap, .5, Matrix.Translation((0, cy + sy * 4.7, 0)))
    box(S, 0, cy, 41, 24, 10, 1, .15)
    for sx in (-1, 1):
        for sy in (-1, 1): turret(sx * 11.3, cy + sy * 4.2, 3, 44, 1.8, 8)
    pyr('slate', 0, cy, 42, 17, 2, 9, 7, 1)
    lathe('gold', 0, cy, 51, [(.1, 0), (.35, .4), (.07, .9), (.05, 2), (0, 2.05)], 6)
    for fx, fy, rz in faces4(1):
        if fy:
            for u in (-8.5, 8.5):
                for z in (12, 24):
                    window(S, 'win', face_M(u, cy + fy * 4.5, z, rz), 2.2, 6, proud=.3, inset=.35)

def build():
    reset()
    for cy in (-TY, TY): tower(cy)
    # high-level walkways, upstream and downstream
    for x in (-7.0, 7.0): lattice(x, -TY + 10.5, TY - 10.5, 78, 90)
    # bascules between the towers and the side spans to the shore
    deck(-TY + 10.5, -.15, DECK, taper=(5.5, 2.4)); deck(.15, TY - 10.5, DECK, taper=(2.4, 5.5))
    for cy in (-TY, TY): deck(cy - 10.5, cy + 10.5, DECK)     # road through the tower arches
    for sgn in (-1, 1):
        deck(min(sgn * (TY + 10.5), sgn * (SH - 4)), max(sgn * (TY + 10.5), sgn * (SH - 4)), DECK)
        for sx in (-9.6, 9.6): chain(sx, sgn)
        shore(sgn * SH)
    return export(.0014)
