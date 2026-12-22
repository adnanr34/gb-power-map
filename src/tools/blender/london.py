"""London landmarks for the detailed town centre, in landmark-frame millimetres (the map's local units x 1000, export x 0.001).
Each stands on z = 0 and keeps the size of the hand-coded version it replaces. Blender -y is the map's +z."""
import math
from mathutils import Matrix, Vector
from lmkit import *

H = 'honey'

def _pinnacle(mk, x, y, z, h, r=1.6, tip='gold'):
    cyl(mk, x, y, z, r, r, h * .62, 8)
    cyl(mk, x, y, z + h * .62, r * 1.25, r * 1.25, h * .06, 8)
    cyl(mk, x, y, z + h * .68, r * 1.1, 0, h * .32, 8)
    if tip: cyl(tip, x, y, z + h, .35, .05, h * .12, 4)

def gothicHall(len_=200, d=70, h=70):
    """Palace of Westminster: river front of repeated Gothic bays, steep roof, Central Lobby spire and two smaller towers"""
    reset(); L = len_
    box(H, 0, 0, 0, L + 6, d + 6, 4, .8)
    box(H, 0, 0, 4, L, d, h - 4, .6)
    nb = 16; bw = L / nb
    for side in (-1, 1):  # both long fronts
        M0 = face_M(0, side * d / 2, 0, 0 if side > 0 else math.pi)
        for z in (32, 61):  # string courses
            box_M(H, M0 @ Matrix.Translation((0, .5, z)), L + 1, 1.6, 1.4)
        for i in range(nb + 1):  # buttress strips rising into pinnacles
            u = -L / 2 + i * bw
            box_M(H, M0 @ Matrix.Translation((u, .9, 4)), 2.6, 2.2, h + 1)
            P = M0 @ Vector((u, 1.0, 0))
            _pinnacle(H, P.x, P.y, h + 4, 15, 1.4)
        for i in range(nb):
            u = -L / 2 + (i + .5) * bw
            for z, wh in ((9, 18), (37, 20)):
                window(H, 'win', M0 @ Matrix.Translation((u, 0, z)), bw * .55, wh, proud=.9, inset=1.0)
            for k in range(3):  # pierced parapet
                box_M(H, M0 @ Matrix.Translation((u - bw / 3 + k * bw / 3, .3, h + .5)), 2.2, 1.2, 4.2)
        box_M(H, M0 @ Matrix.Translation((0, .3, h + 4.5)), L, 1.6, 1.0)
    for side in (-1, 1):  # gable ends
        M0 = face_M(side * L / 2, 0, 0, -side * math.pi / 2)
        for k in range(4):
            u = -d / 2 + (k + .5) * d / 4
            for z, wh in ((9, 18), (37, 20)): window(H, 'win', M0 @ Matrix.Translation((u, 0, z)), 8, wh, proud=.9, inset=1.0)
    # steep slate roof with gilded cresting and little ventilator lanterns
    prism('slate', [(-d / 2 + 4, 0), (d / 2 - 4, 0), (0, 34)], L - 4, Matrix.Translation((0, 0, h)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
    box('gold', 0, 0, h + 34, L - 6, 1.2, 1.4)
    for k in range(36): cyl('gold', -L / 2 + 5 + k * (L - 10) / 35, 0, h + 35, .45, .05, 3.2, 4)
    for x in (-80, -30, 40, 85):
        cyl('lead', x, 0, h + 26, 3, 3, 6, 8); cyl('lead', x, 0, h + 32, 3.6, 0, 6, 8)
    # Central Lobby: octagonal lantern tower with lancets, crocketed spire and a ring of pinnacles
    cx = L * .05
    cyl(H, cx, 0, h, 21, 21, 6, 8)
    cyl(H, cx, 0, h + 6, 17, 17, 30, 8)
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        window(H, 'win', face_M(cx + math.cos(a) * 15.8, math.sin(a) * 15.8, h + 11, a - math.pi / 2), 7, 19, proud=.8, inset=.9)
        a2 = k * math.pi / 4
        _pinnacle(H, cx + math.cos(a2) * 18.5, math.sin(a2) * 18.5, h + 30, 20, 1.8)
    lathe(H, cx, 0, h + 36, [(17, 0), (15, 6), (11, 24), (6, 44), (2, 62), (0, 66)], 8)
    for k in range(8):  # crockets climbing the spire's ribs
        a = k * math.pi / 4
        for j in range(5):
            f = .15 + j * .17; r = 17 - 15 * f
            box(H, cx + math.cos(a) * r, math.sin(a) * r, h + 36 + 62 * f, 1.6, 1.6, 1.6, 0, a)
    cyl('gold', cx, 0, h + 101, .5, .1, 8, 4)
    # two lesser towers with pyramid roofs
    for s in (-1, 1):
        x = s * L * .3
        box(H, x, 0, h, 40, 40, 30, .6)
        for fx, fy, rz in faces4(20):
            for u in (-9, 9): window(H, 'win', face_M(x + fx, fy, h + 6, rz) @ Matrix.Translation((u, 0, 0)), 7, 18, proud=.8, inset=.9)
        box(H, x, 0, h + 30, 43, 43, 2.5, .5)
        for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): _pinnacle(H, x + a * 20, b * 20, h + 30, 14, 1.6)
        pyr('lead', x, 0, h + 32.5, 38, 4, 26)
        cyl('gold', x, 0, h + 58.5, .6, .1, 7, 4)
    return export(.001)

def victoria(w=85, h=300):
    """Victoria Tower: corner turrets, the Sovereign's Entrance arch, tiers of tall panels, pierced parapet and flag"""
    reset(); hw = w / 2
    box(H, 0, 0, 0, w + 8, w + 8, 6, .8)
    box(H, 0, 0, 6, w - 4, w - 4, h - 6, .5)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)):  # octagonal corner turrets
        x, y = a * (hw - 3), b * (hw - 3)
        cyl(H, x, y, 6, 7.5, 7.5, h + 8, 8)
        for z in range(40, h, 44): cyl(H, x, y, z, 8.4, 8.4, 1.6, 8)
        cyl(H, x, y, h + 14, 9, 9, 2, 8)
        for k in range(8):
            t = k * math.pi / 4
            box(H, x + math.cos(t) * 8.2, y + math.sin(t) * 8.2, h + 16, 2.4, 2.4, 3.5, 0, t)
        cyl('lead', x, y, h + 16, 6.5, 0, 22, 8)
        cyl('gold', x, y, h + 38, .7, .1, 6, 4)
    for fx, fy, rz in faces4(hw - 2):
        M0 = face_M(fx, fy, 0, rz)
        window(H, 'dark', M0 @ Matrix.Translation((0, 0, 6)), 36, 58, proud=2.4, inset=3.2)   # Sovereign's Entrance
        for k in range(9): box_M('gold', M0 @ Matrix.Translation((-24 + k * 6, 2.2, 70)), 3, .8, 3.6)  # carved shields
        box_M(H, M0 @ Matrix.Translation((0, 1, 66)), w - 14, 2.2, 1.8)
        for z0 in range(80, h - 30, 46):
            for u in (-18, -6, 6, 18):
                window(H, 'win', M0 @ Matrix.Translation((u, 0, z0)), 8.5, 36, proud=1.2, inset=1.3)
            box_M(H, M0 @ Matrix.Translation((0, 1, z0 + 40)), w - 14, 2.2, 1.8)
            for u in (-12, 0, 12): box_M(H, M0 @ Matrix.Translation((u, 1.2, z0)), 2.2, 2.4, 38)
        for k in range(9): box_M(H, M0 @ Matrix.Translation((-27 + k * 6.75, -1.2, h)), 3, 2.6, 7)   # parapet
    pyr('lead', 0, 0, h, w - 10, 30, 14)
    box('lead', 0, 0, h + 14, 30, 30, 2)
    cyl('steel', 0, 0, h + 16, .9, .6, 42, 6)
    box('red', 0, -8.5, h + 46, .6, 16, 10)      # the Union flag flies when Parliament sits
    box('white', 0, -8.5, h + 50.2, .7, 16, 1.6)
    return export(.001)

def wheel(R=130):
    """London Eye: cable-spoked rim on an A-frame on one side, 32 egg-shaped capsules, boarding pier"""
    reset(); hy = R + 30
    def P(a, r, y=0): return (math.cos(a) * r, y, hy + math.sin(a) * r)
    N = 64
    for y in (-6, 6):
        tube('white', [P(k / N * 2 * math.pi, R, y) for k in range(N + 1)], 2.2, 6)
    tube('white', [P(k / N * 2 * math.pi, R * .93, 0) for k in range(N + 1)], 1.6, 6)
    for k in range(N):  # zig-zag truss between the rings
        a = k / N * 2 * math.pi; b = (k + .5) / N * 2 * math.pi
        seg('white', P(a, R, 6 if k % 2 else -6), P(b, R * .93, 0), 1.0)
        seg('white', P(a, R, -6), P(a, R, 6), .8)
    for k in range(32):  # cable spokes to both ends of the hub
        a = k / 32 * 2 * math.pi
        for y in (-14, 14): seg('steel', (0, y, hy), P(a, R * .93, 0), .45)
    cylM('white', Matrix.Translation((0, 18, hy)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), 8.5, 8.5, 36, 14)
    cylM('steel', Matrix.Translation((0, 21, hy)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), 4, 4, 42, 10)
    for k in range(32):  # capsules: glass eggs in white collars, hanging outside the rim
        a = k / 32 * 2 * math.pi; c = Vector(P(a, R + 11, 0))
        sph('glass', Matrix.Translation(c), 7, 12, 8, 1, 1.55, 1)
        tube('white', [(c.x + math.cos(t) * 7.6, c.y, c.z + math.sin(t) * 7.6) for t in [j / 10 * 2 * math.pi for j in range(11)]], .9, 4)
        box('white', c.x, c.y, c.z - 7.3, 4, 13, 1.2)
    # A-frame legs leaning from the bank, back-stay cables, the boarding platform
    for s in (-1, 1):
        tube('white', [(s * 65, 75, 0), (0, 14, hy)], 4.2, 8)
        tube('white', [(s * 65, 75, 0), (s * 30, 45, hy * .5)], 2.6, 6)
        box('conc', s * 65, 75, 0, 14, 14, 4, .5)
    tube('white', [(-31, 44.5, hy * .5), (31, 44.5, hy * .5)], 2.4, 6)
    for s in (-1, 1): seg('steel', (0, 14, hy), (s * 30, 160, 0), .6)
    box('white', 0, 0, 0, 80, 40, 6, .6); box('glass', 0, 0, 6, 64, 22, 5); box('white', 0, 0, 11, 70, 28, 1.4)
    return export(.001)

def dome(rd=70):
    """St Paul's: cruciform church, two-storey west portico between baroque towers, colonnaded drum, lead dome and lantern"""
    reset(); S = 'stone'
    def walls(cx, cy, lx, ly, h):
        box(S, cx, cy, 0, lx, ly, h, .8)
        box(S, cx, cy, h * .5 - 1, lx + 2, ly + 2, 2.2, .4)              # mid cornice
        box(S, cx, cy, h - 3, lx + 2.6, ly + 2.6, 3, .5)                 # top cornice
        for fx, fy, rz in ((0, -ly / 2, math.pi), (0, ly / 2, 0), (-lx / 2, 0, math.pi / 2), (lx / 2, 0, -math.pi / 2)):
            span = lx if fy else ly; n = max(2, int(span / 16))
            M0 = face_M(cx + fx, cy + fy, 0, rz)
            for i in range(n):
                u = -span / 2 + (i + .5) * span / n
                for z, wh in ((8, 22), (h * .5 + 6, 20)):
                    window(S, 'win', M0 @ Matrix.Translation((u, 0, z)), 6.5, wh, proud=.8, inset=.9)
                for e in (-1, 1): box_M(S, M0 @ Matrix.Translation((u + e * span / n / 2, .6, 0)), 2.4, 1.6, h - 3)   # pilasters
            for i in range(int(span / 3)):  # balustrade
                box_M(S, M0 @ Matrix.Translation((-span / 2 + (i + .5) * 3, 0, h)), 1.2, 1.2, 4)
            box_M(S, M0 @ Matrix.Translation((0, 0, h + 4)), span + 2, 2, 1)
        box('lead', cx, cy, h, lx - 6, ly - 6, 8, 1)
    walls(-15, 0, 220, 92, 80)            # nave and choir
    walls(0, 0, 100, 150, 80)             # transepts
    for s in (-1, 1):                     # semicircular porches at the transept ends
        for k in range(6):
            a = math.pi * k / 5
            cyl('white', math.cos(a) * 20, s * (75 + math.sin(a) * 12), 0, 2.4, 2.2, 36, 10)
        cylM(S, Matrix.Translation((0, s * 75, 36)), 24, 24, 3, 16)
    cylM(S, Matrix.Translation((95, 0, 0)), 30, 30, 74, 16)   # apse at the east end
    cyl('lead', 95, 0, 74, 30, 14, 8, 16)
    # west front: double portico and pediment between twin towers
    X = -125
    box(S, X - 10, 0, 0, 14, 56, 6, .5)
    for row, (z, h, n) in enumerate(((6, 38, 6), (48, 30, 4))):
        for k in range(n):
            y = -24 + k * 48 / (n - 1)
            for e in (-2.6, 2.6): cyl('white', X - 14 + (0 if row == 0 else 6), y + e, z, 2.4, 2.2, h, 10)
        box(S, X - 14 + (0 if row == 0 else 6), 0, z + h, 10, 60 if row == 0 else 44, 4, .5)
    prism(S, [(-25, 0), (25, 0), (0, 14)], 8, Matrix.Translation((X - 8, 0, 82)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
    for s in (-1, 1):
        y = s * 45
        box(S, X + 10, y, 0, 30, 30, 92, .6)
        window(S, 'win', face_M(X - 5, y, 50, math.pi / 2), 8, 24, proud=.8, inset=.9)
        cyl(S, X + 10, y, 92, 14, 14, 4, 16)
        for k in range(10):
            a = k * math.pi * 2 / 10
            cyl('white', X + 10 + math.cos(a) * 12, y + math.sin(a) * 12, 96, 1.4, 1.3, 26, 8)
        cyl(S, X + 10, y, 96, 9, 9, 26, 12); cyl(S, X + 10, y, 122, 14, 14, 3, 16)
        lathe('lead', X + 10, y, 125, [(10, 0), (9, 5), (5, 11), (3, 14), (2.5, 18), (0, 19)], 12)
        sph('gold', Matrix.Translation((X + 10, y, 146)), 2.2, 8, 6, 1, 1, 1.4)
    # the dome: colonnaded drum with balustrade, windowed attic, ribbed lead dome, stone lantern, ball and cross
    z0 = 80
    cyl(S, 0, 0, z0, rd * 1.15, rd * 1.15, 6, 32)
    cyl(S, 0, 0, z0 + 6, rd * .98, rd * .98, 46, 32)
    for k in range(32):
        a = k / 32 * 2 * math.pi
        cyl('white', math.cos(a) * rd * 1.08, math.sin(a) * rd * 1.08, z0 + 6, 2.2, 2.0, 40, 8)
        box(S, math.cos(a) * rd * 1.08, math.sin(a) * rd * 1.08, z0 + 6, 4.5, 4.5, 2, 0, a)
    cyl(S, 0, 0, z0 + 46, rd * 1.13, rd * 1.13, 6, 32)
    for k in range(64):
        a = k / 64 * 2 * math.pi
        box(S, math.cos(a) * rd * 1.1, math.sin(a) * rd * 1.1, z0 + 52, 1.4, 1.4, 4, 0, a)
    cyl(S, 0, 0, z0 + 52, rd * .9, rd * .9, 22, 32)
    for k in range(16):
        a = k / 16 * 2 * math.pi
        window(S, 'win', face_M(math.cos(a) * rd * .88, math.sin(a) * rd * .88, z0 + 56, a - math.pi / 2), 7, 13, proud=.8, inset=.9)
    zd = z0 + 74; rr = rd * .9
    prof = [(rr * math.cos(t), rr * 1.12 * math.sin(t)) for t in [k / 12 * math.pi / 2 for k in range(13)]]
    lathe('lead', 0, 0, zd, [(rr, 0)] + prof[1:-1] + [(9, prof[-2][1] + 1)], 32)
    for k in range(16):  # ribs
        a = k / 16 * 2 * math.pi
        tube('lead', [(math.cos(a) * (p[0] + .7), math.sin(a) * (p[0] + .7), zd + p[1]) for p in prof[:-1]], 1.1, 4)
    zt = zd + rr * 1.12 - 2
    cyl(S, 0, 0, zt, 12, 12, 4, 16); cyl(S, 0, 0, zt + 4, 9, 9, 22, 16)
    for k in range(8):
        a = k * math.pi / 4
        cyl('white', math.cos(a) * 10.5, math.sin(a) * 10.5, zt + 4, 1.1, 1, 22, 6)
    cyl(S, 0, 0, zt + 26, 11, 11, 3, 16)
    lathe('lead', 0, 0, zt + 29, [(9, 0), (7, 5), (3, 9), (1.5, 13), (0, 14)], 12)
    sph('gold', Matrix.Translation((0, 0, zt + 46)), 4.4, 12, 8)
    box('gold', 0, 0, zt + 50, 1.6, 1.6, 15); box('gold', 0, 0, zt + 59, 9, 1.6, 1.6)
    return export(.001)

def gherkin(h=300):
    """30 St Mary Axe: tapering glass bullet with six dark spiral bands, a steel diagrid and the dark lens on top"""
    reset()
    rad = lambda t: 45 * math.sin(math.pi * (.18 + .82 * t)) * (1 - .25 * t) + 2
    NM, NR = 32, 24
    from lmkit import _bm, _place
    tw = 2 * math.pi * 1.1 / NM   # each ring turns a little, so the dark bands climb as smooth spirals
    V = [[(rad(j / NR) * math.cos(2 * math.pi * i / NM + j * tw), rad(j / NR) * math.sin(2 * math.pi * i / NM + j * tw), j / NR * h * .94) for i in range(NM)] for j in range(NR + 1)]
    U = lambda j, i: (rad(j / NR) * math.cos(2 * math.pi * i / NM), rad(j / NR) * math.sin(2 * math.pi * i / NM), j / NR * h * .94)
    for mk in ('glass', 'dglass'):
        bm = _bm(mk); vs = []
        for j in range(NR):
            for i in range(NM):
                spiral = i % 16 < 3
                if (mk == 'dglass') != spiral: continue
                q = [V[j][i], V[j][(i + 1) % NM], V[j + 1][(i + 1) % NM], V[j + 1][i]]
                vv = [bm.verts.new(p) for p in q]; bm.faces.new(vv); vs += vv
        _place(bm, vs, Matrix(), False)
    from lmkit import _bm as b2
    bm = b2('glass'); base = [bm.verts.new(p) for p in V[0]]; bm.faces.new(base[::-1])
    for j in range(0, NR, 2):  # diagrid: diamonds of thin steel
        for i in range(0, NM, 2):
            for di in (1, -1):
                a, b = U(j, i), U(j + 2, i + 2 * di)
                k = 1.012
                seg('white', (a[0] * k, a[1] * k, a[2]), (b[0] * k, b[1] * k, b[2]), .7)
    for j in range(0, NR + 1, 4):
        tube('white', [(U(j, i)[0] * 1.012, U(j, i)[1] * 1.012, U(j, 0)[2]) for i in range(NM + 1)], .5, 4)
    r = rad(.94)
    lathe('dark', 0, 0, h * .94, [(r + .3, 0), (r * .8, h * .035), (r * .45, h * .055), (0, h * .062)], 32)
    return export(.001)

def shard(h=550):
    """The Shard: eight leaning glass facets that stop at different heights round a split, open top, with a steel spire"""
    reset()
    hs = 52.0  # half the base side
    C = [(-hs, -hs), (hs, -hs), (hs, hs), (-hs, hs)]
    rot = Matrix.Rotation(math.pi / 4 + .2, 4, 'Z')
    tops = [.97, .93, 1.0, .95, .96, .99, .92, .985]
    for k in range(4):
        A, B = Vector((*C[k], 0)), Vector((*C[(k + 1) % 4], 0))
        Mid = (A + B) / 2
        out = Vector((Mid.x, Mid.y, 0)).normalized()
        for half, (P0, P1) in enumerate(((A, Mid), (Mid, B))):
            th = h * tops[k * 2 + half]
            f = 1 - th / h * .985
            T0, T1 = Vector((P0.x * f, P0.y * f, th)), Vector((P1.x * f, P1.y * f, th))
            ob, ot = (out * 3.2, out * .3) if (k + half) % 2 else (out * .5, out * 2.6)   # each panel leans its own way
            g = (P1 - P0) * .03
            pts = [P0 + ob + g, P1 + ob - g, T1 + ot - g * f, T0 + ot + g * f]
            bm = __import__('lmkit')._bm('glass')
            inn = [p - out * 2.0 for p in pts]
            vv = [bm.verts.new(rot @ p) for p in pts] + [bm.verts.new(rot @ p) for p in inn]
            bm.faces.new(vv[:4]); bm.faces.new(vv[4:][::-1])
            for i in range(4): bm.faces.new((vv[i], vv[4 + i], vv[4 + (i + 1) % 4], vv[(i + 1) % 4]))
            __import__('lmkit')._place(bm, vv, Matrix())
    # dark core showing through the splits, floor lines, the open crown and spire
    bm_pts = lambda f: [tuple(rot @ Vector((x * f, y * f, 0)))[:2] for x, y in C]
    loft('dglass', [(0, bm_pts(.97)), (h * .9, bm_pts(.97 * (1 - .9 * .985)))])
    for z in range(22, int(h * .88), 22):
        f = 1 - z / h * .985 + .075     # just proud of the leaning panels, or the lines are lost inside the glass
        tube('white', [tuple(rot @ Vector((x * f, y * f, z))) for x, y in C + C[:1]], .75, 4)
    for k in range(8):
        a = k * math.pi / 4 + .2
        seg('steel', (math.cos(a) * 6, math.sin(a) * 6, h * .86), (math.cos(a) * 1.2, math.sin(a) * 1.2, h * 1.06), .8)
    for z in (h * .9, h * .96, h * 1.01): tube('steel', [(math.cos(t) * (6 - (z - h * .86) / (h * .2) * 4.8), math.sin(t) * (6 - (z - h * .86) / (h * .2) * 4.8), z) for t in [j / 8 * 2 * math.pi for j in range(9)]], .4, 4)
    box('dglass', 0, 0, 0, 92, 72, 34, 1)      # podium
    box('white', 0, 0, 34, 94, 74, 1.4, .4)
    return export(.001)

def cheesegrater(h=260, w=50):
    """The Leadenhall Building: a wedge whose back face slopes all the way up, with exposed steel bracing and a yellow core"""
    reset(); d0 = w * .78
    sec = lambda z: rect(w / 2, d0 / 2 * (1 - z / h * .86), 0, -d0 / 2 * (z / h * .86))
    loft('glass', [(14, sec(14)), (h, sec(h))])
    for z in range(26, int(h), 13):  # floor lines and bracing on the sloping face
        hx, hy = w / 2 + .3, d0 / 2 * (1 - z / h * .86)
        cy = -d0 / 2 * (z / h * .86)
        seg('white', (-hx, cy + hy + .3, z), (hx, cy + hy + .3, z), .6)
    for s in (-1, 1):
        pts = [(s * (w / 2 + .5), d0 / 2 * (1 - z / h * .86) - d0 / 2 * (z / h * .86) + .5, z) for z in range(14, h + 1, 13)]
        for a, b in zip(pts, pts[1:]): seg('white', a, b, 1.2)
        for k in range(len(pts) - 1):
            a, b = pts[k], pts[k + 1]
            seg('steel', (a[0], a[1], a[2]), (-b[0] * .2, b[1], b[2]), .9)
    box('yellow', 0, -d0 / 2 - 4, 14, w * .7, 8, h - 4)   # lift and stair core
    for z in range(30, h, 20): box('dark', 0, -d0 / 2 - 8.1, z, w * .5, .3, 5)
    for s in (-1, 1): box('white', s * (w / 2 - 2), 0, 0, 4, d0, 14, .5)   # open atrium legs
    box('glass', 0, 0, 0, w - 8, d0 - 6, 12)
    box('white', 0, -d0 * .4, h, w + 1, d0 * .2, 2)
    return export(.001)

def walkie(h=220, w=40):
    """20 Fenchurch Street: flat sides, front and back bulging outwards towards the top, and the sky garden"""
    reset(); d0 = w * .7
    secs = []
    for k in range(13):
        z = 12 + (h - 12) * k / 12; t = k / 12
        dd = d0 / 2 * (1 + .55 * t ** 1.6)
        secs.append((z, [(-w / 2, -dd), (w / 2, -dd), (w / 2, dd * .7 + d0 * .15), (-w / 2, dd * .7 + d0 * .15)]))
    loft('dglass', secs)
    for z, pts in secs[1:]:
        for side in (0, 2):
            a, b = pts[side], pts[side + 1]
            seg('white', (a[0], a[1] * 1.01, z), (b[0], b[1] * 1.01, z), .5)
    for i in range(9):
        x = -w / 2 + (i + .5) * w / 9
        for side in (1, -1):
            pp = [(x, (p[0][1] if side < 0 else p[2][1]) * 1.012, z) for z, p in secs]
            tube('white', pp, .35, 4)
    z, pts = secs[-1]
    loft('glass', [(z, pts), (z + 12, [(pts[0][0], pts[0][1] * .9), (pts[1][0], pts[1][1] * .9), (pts[2][0], pts[2][1] * .2), (pts[3][0], pts[3][1] * .2)])])
    box('dglass', 0, 0, 0, w + 4, d0, 12, .5); box('white', 0, 0, 12, w + 6, d0 + 2, 1.2)
    return export(.001)
