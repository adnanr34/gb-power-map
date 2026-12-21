"""Glasgow landmarks for the detailed town centre, in landmark-frame millimetres (the map's local units x 1000, export x 0.001).
Each stands on z = 0 with the footprint of the hand-coded version it replaces. Blender -y is the map's +z."""
import math, bmesh
from mathutils import Matrix, Vector
from lmkit import *
from lmkit import _bm, _place

def _quadstrip(mk, A, B, closed=False):
    """faces between two point rows (lists of 3D points), outward winding set by the caller's order"""
    bm = _bm(mk); vs = []
    n = len(A)
    for i in range(n - 1 + (1 if closed else 0)):
        j = (i + 1) % n
        q = [bm.verts.new(A[i]), bm.verts.new(A[j]), bm.verts.new(B[j]), bm.verts.new(B[i])]
        bm.faces.new(q); vs += q
    _place(bm, vs, Matrix(), False)

def armadillo():
    """SEC Armadillo: six overlapping aluminium shells stepping down towards the river, glazed bands between them,
    panel seams, the raked glass entrance front and a curved glass foyer"""
    reset()
    N, st, L, rk, FL = 6, 30, 42, 20, 1.09
    NP = 28
    def WH(i):
        t = i / (N - 1); return 140 - 80 * t, 105 - 73 * t ** .9
    def prof(W, H):
        P = []
        for k in range(NP + 1):
            xp = -1 + 2 * k / NP
            P.append((xp * W / 2, H * max(0, 1 - abs(xp) ** 1.2) ** .5))
        return P
    def ring(W, H, ycen, scale=1.0, th=0.0):
        # outline at map-depth ycen (Blender y), leaning forward with height (rake)
        out = []
        for x, z in prof(W, H):
            k = scale; zz = z * k
            out.append((x * k * (1 - th / W), ycen - rk * z / H, zz * (1 - th / H)))
        return out
    for i in range(N):
        W, H = WH(i); zc = -80 + i * st
        yb, yf = -(zc - L / 2), -(zc + L / 2)          # Blender y of back and front edges
        ob, of = ring(W, H, yb), ring(W, H, yf, FL)
        ib, inf = ring(W, H, yb, 1, 3), ring(W, H, yf, FL, 3)
        _quadstrip('alu', of, ob)                       # outer skin
        _quadstrip('alu', ib, inf)                      # inner skin
        _quadstrip('alu', ob, ib); _quadstrip('white', inf, of)   # back edge, and the pale front lip
        for k in range(2, NP - 1, 3):                   # panel seams along the shell
            a, b = Vector(ob[k]), Vector(of[k]); n = Vector((a.x, 0, a.z)).normalized() * .6
            seg('steel', a + n, b + n, .5, .5)
        if i == 0:   # closed back of the tallest shell
            bm = _bm('alu'); vv = [bm.verts.new(p) for p in ob]; bm.faces.new(vv); _place(bm, vv, Matrix(), False)
        if i < N - 1:  # glazed band where the next, lower shell steps down
            W2, H2 = WH(i + 1)
            inner = [(x * W2 / W * 1.01, yf, z * H2 / H * 1.01) for x, z in prof(W, H)]
            outer = [(p[0] * .985, p[1] + .4, p[2] * .985) for p in inf]
            inner = [(q[0], o[1], q[2]) for q, o in zip(inner, outer)]
            _quadstrip('glz', inner, outer)
            for k in range(1, NP, 2): seg('white', Vector(inner[k]) + Vector((0, -.4, 0)), Vector(outer[k]) + Vector((0, -.4, 0)), .7)
    # the entrance front: raked curtain wall with mullions and transoms
    W, H = WH(N - 1); zc = -80 + (N - 1) * st; yf = -(zc + L / 2)
    front = ring(W, H, yf, FL * .985)
    bm = _bm('glz'); vv = [bm.verts.new((p[0], p[1] + .5, p[2])) for p in front]; bm.faces.new(vv[::-1]); _place(bm, vv, Matrix(), False)
    for k in range(4, NP, 4):
        p = front[k]; seg('white', (p[0], yf - .3, 0), (p[0], p[1] - .3, p[2]), .9)
    for f in (.25, .5, .75):
        row = [(p[0], p[1] - .3, p[2]) for p in front if p[2] >= H * FL * .985 * f]
        if len(row) > 1: seg('white', (row[0][0], yf - rk * f * FL - .3, H * FL * .985 * f), (row[-1][0], yf - rk * f * FL - .3, H * FL * .985 * f), .8)
    # curved glass foyer: glass walls and roof, white edges and mullions, doors, forecourt
    R, h = 46, 22; yb0 = yf - 4
    arc = [(math.sin(a) * R, yb0 - math.cos(a) * R) for a in [-math.pi / 2 + k * math.pi / 20 for k in range(21)]]
    _quadstrip('glz', [(x, y, 0) for x, y in arc], [(x, y, h) for x, y in arc])
    bm = _bm('glz'); vv = [bm.verts.new((x, y, h)) for x, y in arc]; bm.faces.new(vv); _place(bm, vv, Matrix(), False)
    tube('white', [(x, y, h) for x, y in arc], 1.5, 6)
    for k in range(0, 21, 2): x, y = arc[k]; box('white', x, y, 0, 1.4, 1.4, h)
    for a in (-.4, 0, .4): box('dark', math.sin(a) * R * 1.01, yb0 - math.cos(a) * R * 1.01, 0, 8, .8, 14, 0, -a)
    box('path', 0, yb0 - 30, -1, 130, 70, 1.8)
    return export(.001)

def hydro(R=55):
    """OVO Hydro: drum of pillowed translucent panels with steel ribs and rings, a glazed ground floor and an entrance canopy"""
    reset(); n = 48
    cyl('glz', 0, 0, 0, R * .96, R * .96, 11, n)
    for k in range(0, n, 2):
        a = k / n * 2 * math.pi; box('white', math.cos(a) * R * .965, math.sin(a) * R * .965, 0, 1, 1, 11, 0, a)
    cyl('white', 0, 0, 11, R * 1.02, R * 1.02, 2.5, n)
    prof = [(R, 12.5), (R * 1.035, 22), (R * 1.045, 33), (R * 1.02, 43), (R * .95, 50), (R * .78, 57), (R * .5, 61.5), (0, 63)]
    # cushions: each panel bulges a little between the ribs
    rings = []
    for j, (r, z) in enumerate(prof):
        row = []
        for i in range(n * 2):
            a = i / (n * 2) * 2 * math.pi; bulge = 1 + (.018 if i % 2 else 0) * (1 if 0 < j < len(prof) - 1 else 0)
            row.append((math.cos(a) * r * bulge, math.sin(a) * r * bulge, z))
        rings.append(row)
    for A, B in zip(rings, rings[1:]): _quadstrip('etfe', A, B, True)
    for i in range(0, n * 2, 2):
        tube('alu', [(rings[j][i][0] * 1.004, rings[j][i][1] * 1.004, prof[j][1]) for j in range(len(prof) - 1)], .45, 4)
    for j in (1, 2, 3, 4):
        r, z = prof[j]; tube('alu', [(math.cos(t) * r * 1.006, math.sin(t) * r * 1.006, z) for t in [k / n * 2 * math.pi for k in range(n + 1)]], .8, 4)
    box('white', 0, -(R + 6), 11, 45, 20, 3); box('path', 0, -(R + 15), -1, 60, 35, 1.8)
    for s in (-1, 1): cyl('white', s * 19, -(R + 14), 0, 1.2, 1.2, 11, 6)
    return export(.001)

def fcrane(h=220, ln=260):
    """Finnieston Crane: tapering lattice tower, cantilever truss jib with machinery house and counterweight, hook on a cable"""
    reset(); D = 'dark'
    box('conc', 0, 0, 0, 50, 50, 6, 1)
    b0, b1, bays = 17, 11, 6
    C = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for a, c in C: tube(D, [(a * b0, c * b0, 6), (a * b1, c * b1, h)], 2.0, 6)
    for i in range(bays + 1):
        z = 6 + (h - 6) * i / bays; b = b0 + (b1 - b0) * i / bays
        for f in range(4):
            (a, c), (a2, c2) = C[f], C[(f + 1) % 4]
            seg(D, (a * b, c * b, z), (a2 * b, c2 * b, z), 1.6)
            if i < bays:
                z2 = 6 + (h - 6) * (i + 1) / bays; b2 = b0 + (b1 - b0) * (i + 1) / bays
                seg(D, (a * b, c * b, z), (a2 * b2, c2 * b2, z2), 1.1); seg(D, (a2 * b, c2 * b, z), (a * b2, c * b2, z2), 1.1)
    cyl(D, 0, 0, h, 15, 15, 4, 16)                      # slewing ring
    x0, x1, yb, yt = -ln * .3, ln * .7, h + 5, h + 27
    for s in (-1, 1):
        y = s * 9
        seg(D, (x0, y, yb), (x1, y, yb), 2.2); seg(D, (x0, y, yt), (x1 - 20, y, yt - 4), 2.0)
        seg(D, (x1 - 20, y, yt - 4), (x1, y, yb), 1.6)
        nb = 16
        for i in range(nb):
            xa, xb = x0 + (x1 - 20 - x0) * i / nb, x0 + (x1 - 20 - x0) * (i + 1) / nb
            za, zb = yt - 4 * i / nb, yt - 4 * (i + 1) / nb
            seg(D, (xa, y, yb if i % 2 else za), (xb, y, zb if i % 2 else yb), 1.0)
            seg(D, (xa, y, yb), (xa, y, za), .9)
    for i in range(0, 17, 2):
        x = x0 + (x1 - 20 - x0) * i / 16
        seg(D, (x, -9, yb), (x, 9, yb), .9); seg(D, (x, -9, yt - 4 * i / 16), (x, 9, yt - 4 * i / 16), .9)
    box(D, x0 + 18, 0, yb, 30, 22, 30, 1)               # counterweight
    box('white', 0, 0, yt, 30, 20, 16, .8)              # machinery house
    pyr('dark', 0, 0, yt + 16, 31, 20, 4, 21, 12)
    box('glass', 14, -10.2, yt + 5, 10, .5, 6)          # cab window
    for x in (x1 - 8, x1 - 2): seg('steel', (x, 0, yb), (x, 0, h * .55), .5)
    box('yellow', x1 - 5, 0, h * .55 - 8, 8, 6, 8, .5)  # hook block
    cyl('dark', x1 - 5, 0, h * .55 - 14, 1.6, 1.6, 6, 8)
    return export(.001)

def gtower(h=280):
    """Glasgow Tower: a slender aerofoil that turns into the wind, with a glazed viewing cabin near the top"""
    reset()
    def foil(z, s=1.0):
        P = []
        for k in range(16):
            t = k / 16 * 2 * math.pi
            x = 18 * math.cos(t); y = 7 * math.sin(t) * (1 - .45 * math.cos(t))
            P.append((x * s, y * s))
        return P
    cyl('conc', 0, 0, 0, 22, 22, 6, 24); cyl('steel', 0, 0, 6, 16, 16, 6, 24)
    loft('steel', [(12, foil(12, 1.0)), (h * .55, foil(0, .9)), (h * .8, foil(0, .82)), (h, foil(0, .7))])
    loft('glass', [(h * .78, foil(0, 1.25)), (h * .86, foil(0, 1.3))])
    box('white', 0, 0, h * .78 - 1.5, 40, 14, 1.5); box('white', 0, 0, h * .86, 41, 14, 1.5)
    for z in range(30, int(h * .76), 14): box('glass', 17.5, 0, z, 1.2, 3.6, 8)   # lift shaft windows on the leading edge
    cyl('steel', 0, 0, h, 1.2, .4, 26, 6); sph('red', Matrix.Translation((0, 0, h + 26)), 1.2, 6, 4)
    return export(.001)

def _column(mk, x, y, z, h, r=2.4):
    cyl(mk, x, y, z, r * 1.35, r * 1.35, r * .7, 8)
    cyl(mk, x, y, z + r * .7, r, r * .86, h - r * 2.2, 12)
    lathe(mk, x, y, z + h - r * 1.5, [(r * .86, 0), (r * 1.25, r * .9), (r * 1.5, r * 1.5)], 8)

def goma(w=180, d=90, hh=70):
    """Gallery of Modern Art (the old Royal Exchange): Corinthian portico, pediment, cornice and the clock cupola behind"""
    reset(); S = 'stone'
    box(S, 0, 0, 0, w + 4, d + 4, 4, .6)
    box(S, 0, 0, 4, w, d, hh - 4, .6)
    box(S, 0, 0, hh - 4, w + 3, d + 3, 4, .6); box(S, 0, 0, hh, w - 4, d - 4, 7, .4)
    box('slate', 0, 0, hh + 7, w - 10, d - 10, 4, .4)
    for fx, fy, rz in faces4(1):
        half = d / 2 if fy else w / 2; span = w if fy else d
        M0 = face_M(fx * half, fy * half, 0, rz)
        n = int(span / 15)
        for i in range(n):
            u = -span / 2 + (i + .5) * span / n
            if fy < 0 and abs(u) < 60: continue
            for z, wh in ((12, 18), (40, 16)):
                box_M('win', M0 @ Matrix.Translation((u, .1, z)), 7, .3, wh)
                box_M(S, M0 @ Matrix.Translation((u, .6, z - 1.5)), 9, 1.2, 1.5)
                prism(S, [(-5.5, 0), (5.5, 0), (0, 3)], 1.4, M0 @ Matrix.Translation((u, .7, z + wh + .5)))
            box_M(S, M0 @ Matrix.Translation((u + span / n / 2, .5, 4)), 2.4, 1.2, hh - 8)
        box_M(S, M0 @ Matrix.Translation((0, .8, 33)), span, 1.6, 1.4)
    # portico on a stepped base: eight columns, entablature, pediment
    y0 = -d / 2
    for k in range(3): box(S, 0, y0 - 9 + k * 2.5, 0, 122 - k * 2, 18 - k * 5, 2 + k * 2.2)
    for k in range(8): _column('white', -52 + k * 104 / 7, y0 - 12, 8.6, 50, 2.6)
    box(S, 0, y0 - 9, 58.6, 124, 20, 8, .5)
    prism(S, [(-62, 0), (62, 0), (0, 18)], 20, Matrix.Translation((0, y0 - 9, 66.6)))
    box('dark', 0, y0 - .3, 4, 12, .6, 22)
    # clock tower and cupola at the back
    yb = d * .22
    box(S, 0, yb, hh + 7, 26, 26, 30, .5)
    for fx, fy, rz in faces4(13.2):
        disc('dial', face_M(fx, yb + fy, hh + 26, rz) @ Matrix.Translation((0, .2, 0)), 6, .4, 16)
        disc('gold', face_M(fx, yb + fy, hh + 26, rz) @ Matrix.Translation((0, .3, 0)), 7, .3, 16, 6)
    cyl(S, 0, yb, hh + 37, 12, 12, 3, 16)
    for k in range(8):
        a = k * math.pi / 4; _column('white', math.cos(a) * 9.5, yb + math.sin(a) * 9.5, hh + 40, 16, 1.2)
    cyl(S, 0, yb, hh + 40, 7, 7, 16, 12); cyl(S, 0, yb, hh + 56, 11, 11, 3, 16)
    lathe('lead', 0, yb, hh + 59, [(10, 0), (9, 4), (6, 8), (2, 10.5), (1.2, 13), (0, 14)], 16)
    cyl('gold', 0, yb, hh + 73, .6, .1, 8, 4)
    return export(.001)

def wellington(sc=1.5):
    """Duke of Wellington on horseback with his traffic cone: rounded horse and rider on a moulded plinth"""
    reset(); S = lambda v: v * sc * 1000
    B = lambda px, py, pz: (S(px), -S(pz), S(py))
    def ell(mk, a, b, c, px, py, pz, rx=0):
        sph(mk, Matrix.Translation(B(px, py, pz)) @ Matrix.Rotation(rx, 4, 'X'), 1, 14, 10, S(a), S(c), S(b))
    def limb(mk, r1, r2, h, px, py, pz, rx=0, rz=0):
        bm = _bm(mk)
        v = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=10, radius1=S(r2), radius2=S(r1), depth=S(h))['verts']
        _place(bm, v, Matrix.Translation(B(px, py, pz)) @ Matrix.Rotation(-rz, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Translation((0, 0, S(h) / 2)))
    box('stone', 0, 0, 0, S(.031), S(.041), S(.006), .6)
    box('stone', 0, 0, S(.006), S(.023), S(.033), S(.026), .5)
    box('stone', 0, 0, S(.008), S(.025), S(.035), S(.002))
    box('stone', 0, 0, S(.03), S(.026), S(.036), S(.002))
    box('stone', 0, 0, S(.032), S(.027), S(.038), S(.004), .5)
    box('gold', 0, -S(.0167), S(.016), S(.012), S(.0006), S(.004))   # inscription panel
    y = .036; Z = 'bronze'
    ell(Z, .0043, .0047, .0105, 0, y + .0165, 0); ell(Z, .0046, .005, .005, 0, y + .017, .0075); ell(Z, .0049, .0052, .0055, 0, y + .017, -.0075)
    limb(Z, .0021, .0034, .0125, 0, y + .018, .0105, .62); ell(Z, .0021, .0023, .0052, 0, y + .0275, .0195, .95)
    for s in (-1, 1): limb(Z, .0004, .0008, .003, s * .0011, y + .0305, .0165)
    for s in (-1, 1): limb(Z, .0011, .0015, .013, s * .0026, y, -.0078)
    limb(Z, .0011, .0015, .0125, -.0026, y + .0005, .0075); limb(Z, .0011, .0015, .009, .0026, y + .0075, .0072, -.75); limb(Z, .0009, .0011, .006, .0026, y + .006, .0105, .2)
    for px, pz in ((-.0026, -.0078), (.0026, -.0078), (-.0026, .0075)): ell(Z, .0013, .0008, .0016, px, y + .0006, pz)   # hooves
    limb(Z, .0006, .0018, .011, 0, y + .0185, -.0125, -2.5)
    ell(Z, .0015, .0035, .003, 0, y + .0305, .0175, .4)        # mane
    for s in (-1, 1): limb(Z, .0011, .0017, .0105, s * .0046, y + .0105, .0012, -.25, -s * .12)
    limb(Z, .0027, .0031, .012, 0, y + .021, -.0005, -.08); ell(Z, .0037, .0018, .0024, 0, y + .0325, -.0012)
    limb(Z, .0008, .001, .009, .003, y + .031, 0, 1.2); limb(Z, .0008, .001, .009, -.003, y + .031, 0, .9)
    ell(Z, .0024, .0028, .0025, 0, y + .0365, -.0008)
    ell(Z, .0055, .0012, .0065, 0, y + .0212, -.0002)           # saddle cloth
    bm = _bm('orange')
    v = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=16, radius1=S(.003), radius2=S(.0004), depth=S(.0095))['verts']
    _place(bm, v, Matrix.Translation(B(0, y + .0385, -.0008)) @ Matrix.Rotation(.14, 4, 'Y') @ Matrix.Translation((0, 0, S(.0095) / 2)))
    bm = _bm('white')
    v = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=16, radius1=S(.00245), radius2=S(.0021), depth=S(.0016))['verts']
    _place(bm, v, Matrix.Translation(B(.0003, y + .043, -.0008)) @ Matrix.Rotation(.14, 4, 'Y') @ Matrix.Translation((0, 0, S(.0008))))
    return export(.001)

def church(L=200, d=70, h=70):
    """Glasgow Cathedral: buttressed nave with aisles and clerestory lancets, transept, great west window, central tower and spire"""
    reset(); S = 'gran'
    box(S, 0, 0, 0, L, d * .62, h, .6)                          # nave and choir
    for s in (-1, 1):                                            # aisles with lean-to roofs
        box(S, 0, s * d * .4, 0, L, d * .22, h * .55, .5)
        prism('slate', [(0, 0), (d * .22, 0), (0, 9)], L, Matrix.Translation((0, s * d * .31, h * .55)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Z'))
    prism('slate', [(-d * .31, 0), (d * .31, 0), (0, 40)], L - 2, Matrix.Translation((0, 0, h)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
    nb = 12
    for s in (-1, 1):
        for i in range(nb + 1):
            x = -L / 2 + i * L / nb
            box(S, x, s * d * .51, 0, 3, 3.5, h * .62)                          # buttresses
            cyl(S, x, s * d * .52, h * .62, 1.6, 0, 9, 4)
            if 0 < i < nb: seg(S, (x, s * d * .5, h * .58), (x, s * d * .31, h * .9), 1.8)   # flying buttresses
        for i in range(nb):
            x = -L / 2 + (i + .5) * L / nb
            window(S, 'win', face_M(x, s * d * .51, 6, 0 if s > 0 else math.pi), 7, 22, proud=.7, inset=.8)
            window(S, 'win', face_M(x, s * d * .31, h * .6, 0 if s > 0 else math.pi), 6, 18, proud=.7, inset=.8)
    tx = L * .08                                                 # transept
    box(S, tx, 0, 0, d * .9, L * .45, h * .9, .6)
    prism('slate', [(-d * .45, 0), (d * .45, 0), (0, 36)], L * .45, Matrix.Translation((tx, 0, h * .9)))
    for s in (-1, 1):
        window(S, 'win', face_M(tx, s * L * .225, 10, 0 if s > 0 else math.pi), 22, 40, proud=1, inset=1.6)
    window(S, 'win', face_M(-L / 2, 0, 12, math.pi / 2), 22, 48, proud=1.2, inset=1.8)   # great west window
    for s in (-1, 1): box(S, -L / 2 + 2, s * 14, 0, 6, 6, h + 10, .4); cyl(S, -L / 2 + 2, s * 14, h + 10, 3, 0, 14, 8)
    # central tower with paired lancets, parapet, corner pinnacles; tall octagonal spire with bands
    tw, th = 60, 160
    box(S, tx, 0, 0, tw, tw, th, .6)
    for fx, fy, rz in faces4(tw / 2):
        for u in (-12, 12):
            window(S, 'dark', face_M(tx + fx, fy, th * .62, rz) @ Matrix.Translation((u, 0, 0)), 9, 34, proud=1, inset=1.2)
        box_M(S, face_M(tx + fx, fy, th * .55, rz) @ Matrix.Translation((0, .8, 0)), tw, 1.6, 1.6)
        for k in range(9): box_M(S, face_M(tx + fx, fy, th, rz) @ Matrix.Translation((-24 + k * 6, -1, 0)), 3, 2.4, 4)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        x, y = tx + a * (tw / 2 - 2), b * (tw / 2 - 2)
        cyl(S, x, y, th - 10, 3.6, 3.6, 18, 8); cyl(S, x, y, th + 8, 3.6, 0, 22, 8)
    cyl(S, tx, 0, th, tw * .42, tw * .42, 4, 8)
    cyl(S, tx, 0, th + 4, tw * .4, 1.2, th * 1.15, 8)
    for f in (.2, .45, .7):
        r = tw * .4 * (1 - f) + 1.2 * f + .8
        cyl(S, tx, 0, th + 4 + th * 1.15 * f, r, r * .97, 2, 8)
    for k in range(4):  # lucarnes at the spire foot
        a = k * math.pi / 2
        M = face_M(tx + math.cos(a) * 18, math.sin(a) * 18, th + 10, a - math.pi / 2)
        box_M(S, M, 8, 6, 12); prism(S, [(-5, 0), (5, 0), (0, 7)], 6, M @ Matrix.Translation((0, 0, 12)))
    cyl('gold', tx, 0, th + 4 + th * 1.15, .6, .1, 10, 4)
    return export(.001)

def hall(L=190, d=100, h=80):
    """Glasgow City Chambers: rusticated base, two arched storeys, columned frontispiece with pediment, corner towers with
    cupolas, and the tall central tower with clock and domed lantern"""
    reset(); S = 'sand'
    box(S, 0, 0, 0, L + 4, d + 4, 4, .6)
    box(S, 0, 0, 4, L, d, h - 4, .6)
    for z in range(8, 26, 4): box(S, 0, 0, z, L + 1.2, d + 1.2, 1.4)   # rustication on the ground floor
    box(S, 0, 0, 26, L + 2, d + 2, 2.4, .4); box(S, 0, 0, h - 4, L + 3, d + 3, 4, .5)
    for k in range(int(L / 4)):
        for s in (-1, 1): box(S, -L / 2 + 2 + k * 4, s * (d / 2 + .5), h, 1.4, 1.4, 4.5)
    box(S, 0, 0, h + 4.5, L - 1, d - 1, 1.2)
    box('slate', 0, 0, h, L - 8, d - 8, 10, .6)
    for fx, fy, rz in faces4(1):
        half = d / 2 if fy else L / 2; span = L if fy else d
        M0 = face_M(fx * half, fy * half, 0, rz)
        n = int(span / 12)
        for i in range(n):
            u = -span / 2 + (i + .5) * span / n
            box_M('win', M0 @ Matrix.Translation((u, .1, 11)), 5.5, .3, 11)
            window(S, 'win', M0 @ Matrix.Translation((u, 0, 32)), 7, 18, proud=.8, inset=.9)
            box_M('win', M0 @ Matrix.Translation((u, .1, 57)), 6, .3, 13)
            prism(S, [(-4.5, 0), (4.5, 0), (0, 2.6)], 1.2, M0 @ Matrix.Translation((u, .6, 70.5)))
    # frontispiece on the main (+z) front: paired columns over two storeys, pediment
    yf = -d / 2
    box(S, 0, yf - 3, 4, 70, 6, h - 4, .5)
    for k in range(6):
        x = -30 + k * 12
        _column('white', x, yf - 7, 28, 22, 1.6); _column('white', x, yf - 7, 52, 22, 1.6)
    box(S, 0, yf - 4, h - 4, 74, 9, 5, .4)
    prism(S, [(-37, 0), (37, 0), (0, 16)], 8, Matrix.Translation((0, yf - 4, h + 1)))
    box('dark', 0, yf - 6.2, 4, 12, .6, 18)
    # corner towers with cupolas
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        x, y = a * (L / 2 - 10), b * (d / 2 - 10)
        box(S, x, y, h, 22, 22, 18, .5)
        cyl(S, x, y, h + 18, 9, 9, 10, 12)
        for k in range(6):
            t = k * math.pi / 3; _column('white', x + math.cos(t) * 8, y + math.sin(t) * 8, h + 18, 10, .9)
        lathe('lead', x, y, h + 28, [(10, 0), (9.5, 3), (7, 8), (3, 11), (1, 13), (0, 13.5)], 12)
        cyl('gold', x, y, h + 41, .5, .1, 5, 4)
    # central tower: three stages, clock faces, domed lantern and gilded finial
    yc = 10
    box(S, 0, yc, h, 50, 50, 70, .6)
    for fx, fy, rz in faces4(25):
        window(S, 'win', face_M(fx, yc + fy, h + 12, rz), 12, 26, proud=1, inset=1.2)
        disc('dial', face_M(fx, yc + fy, h + 56, rz) @ Matrix.Translation((0, .3, 0)), 9, .5, 20)
        disc('gold', face_M(fx, yc + fy, h + 56, rz) @ Matrix.Translation((0, .45, 0)), 10.5, .4, 20, 9)
        box_M('dark', face_M(fx, yc + fy, h + 56, rz) @ Matrix.Translation((0, .8, 0)) @ Matrix.Rotation(-.9, 4, 'Y'), 1, .3, 6)
        box_M('dark', face_M(fx, yc + fy, h + 56, rz) @ Matrix.Translation((0, .9, 0)) @ Matrix.Rotation(2.5, 4, 'Y'), .8, .3, 8)
    box(S, 0, yc, h + 70, 54, 54, 4, .5)
    cyl(S, 0, yc, h + 74, 20, 20, 24, 16)
    for k in range(12):
        t = k * math.pi / 6; _column('white', math.cos(t) * 22, yc + math.sin(t) * 22, h + 74, 22, 1.4)
    cyl(S, 0, yc, h + 96, 25, 25, 4, 16)
    lathe('lead', 0, yc, h + 100, [(22, 0), (21, 6), (16, 16), (8, 23), (5, 25)], 16)
    cyl(S, 0, yc, h + 125, 5, 5, 10, 8); lathe('lead', 0, yc, h + 135, [(6, 0), (4, 4), (0, 7)], 8)
    lathe('gold', 0, yc, h + 142, [(.6, 0), (2, 2), (.5, 4), (.4, 10), (0, 10.5)], 8)
    return export(.001)
