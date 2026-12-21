"""Small modelling kit for landmark miniatures, run with Blender's Python module (bpy).
Models are built in metres (Blender: Z up), grouped by map material name, then exported
as one compact base64 block that parts/landmarks.js turns back into three.js geometry."""
import bmesh, math, base64, struct, json, gzip
from mathutils import Matrix, Vector

BM = {}

def _bm(mk):
    if mk not in BM: BM[mk] = bmesh.new()
    return BM[mk]

def reset():
    for b in BM.values(): b.free()
    BM.clear()

def _place(bm, verts, M, closed=True):
    bmesh.ops.transform(bm, matrix=M, verts=verts)
    if closed: bmesh.ops.recalc_face_normals(bm, faces=list({f for v in verts for f in v.link_faces}))

def _bevel(bm, verts, off):
    if off <= 0: return
    es = list({e for v in verts for e in v.link_edges})
    bmesh.ops.bevel(bm, geom=list(verts) + es, offset=off, segments=1, affect='EDGES', profile=.5, clamp_overlap=True)

def box(mk, x, y, z, sx, sy, sz, bev=0, rz=0):
    """block standing on z, centred on x,y"""
    bm = _bm(mk)
    v = bmesh.ops.create_cube(bm, size=1)['verts']
    _place(bm, v, Matrix.Translation((x, y, z + sz / 2)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((sx, sy, sz, 1)))
    if bev: _bevel(bm, v, min(bev, sx * .3, sy * .3, sz * .3))

def cyl(mk, x, y, z, r1, r2, h, n=8, rz=0, bev=0):
    bm = _bm(mk)
    v = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r1, radius2=max(r2, 1e-4), depth=h)['verts']
    _place(bm, v, Matrix.Translation((x, y, z + h / 2)) @ Matrix.Rotation(rz + (math.pi / n if n in (4, 8) else 0), 4, 'Z'))
    if bev: _bevel(bm, v, bev)

def pyr(mk, x, y, z, w1, w2, h, d1=None, d2=None):
    """truncated rectangular pyramid (w = x size, d = y size)"""
    d1 = d1 or w1; d2 = d2 if d2 is not None else w2 * d1 / w1
    bm = _bm(mk)
    a = [bm.verts.new((x + sx * w1 / 2, y + sy * d1 / 2, z)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    if w2 < 1e-3:
        t = bm.verts.new((x, y, z + h))
        for i in range(4): bm.faces.new((a[i], a[(i + 1) % 4], t))
    else:
        b = [bm.verts.new((x + sx * w2 / 2, y + sy * d2 / 2, z + h)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i in range(4): bm.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]))
        bm.faces.new(b)
    bm.faces.new(a[::-1])

def lathe(mk, x, y, z, prof, n=12):
    """profile [(r, h)...] bottom to top, revolved"""
    bm = _bm(mk)
    rings = []
    for r, h in prof:
        if r < 1e-4: rings.append([bm.verts.new((x, y, z + h))])
        else: rings.append([bm.verts.new((x + r * math.cos(2 * math.pi * i / n), y + r * math.sin(2 * math.pi * i / n), z + h)) for i in range(n)])
    for A, B in zip(rings, rings[1:]):
        for i in range(n):
            a0, a1 = A[i % len(A)], A[(i + 1) % len(A)]
            b0, b1 = B[i % len(B)], B[(i + 1) % len(B)]
            q = [a0, a1, b1, b0]
            q = [v for k, v in enumerate(q) if v not in q[:k]]
            if len(q) >= 3: bm.faces.new(q)
    if len(rings[0]) > 1: bm.faces.new(rings[0][::-1])
    if len(rings[-1]) > 1: bm.faces.new(rings[-1])

def seg(mk, a, b, t, t2=None):
    a, b = Vector(a), Vector(b); d = b - a; L = d.length
    bm = _bm(mk)
    v = bmesh.ops.create_cube(bm, size=1)['verts']
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    _place(bm, v, Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4() @ Matrix.Diagonal((t, t2 or t, L, 1)))

def prism(mk, pts, depth, M=Matrix()):
    """2D outline (x, z) extruded along y from -depth/2..depth/2, then moved by M"""
    bm = _bm(mk)
    f = [bm.verts.new((px, -depth / 2, pz)) for px, pz in pts]
    b = [bm.verts.new((px, depth / 2, pz)) for px, pz in pts]
    n = len(pts)
    bm.faces.new(f[::-1]); bm.faces.new(b)
    for i in range(n): bm.faces.new((f[i], f[(i + 1) % n], b[(i + 1) % n], b[i]))
    _place(bm, f + b, M)

def ring(mk, outer, inner, depth, M=Matrix(), back=True):
    """a frame between two outlines with the same point count, extruded along y (back=False: no face against the wall)"""
    bm = _bm(mk)
    n = len(outer); bk = []
    of = [bm.verts.new((x, -depth / 2, z)) for x, z in outer]; ob = [bm.verts.new((x, depth / 2, z)) for x, z in outer]
    inf = [bm.verts.new((x, -depth / 2, z)) for x, z in inner]; ib = [bm.verts.new((x, depth / 2, z)) for x, z in inner]
    for i in range(n):
        j = (i + 1) % n
        bk.append(bm.faces.new((of[j], of[i], inf[i], inf[j])))
        bm.faces.new((ob[i], ob[j], ib[j], ib[i]))
        bm.faces.new((of[i], of[j], ob[j], ob[i])); bm.faces.new((inf[j], inf[i], ib[i], ib[j]))
    _place(bm, of + ob + inf + ib, M)
    if not back: bmesh.ops.delete(bm, geom=bk, context='FACES_ONLY')

def arch(w, h, spring=None, n=6):
    """pointed (gothic) arch outline, base at z=0, width w, apex at h"""
    s = spring if spring is not None else h - w * .75
    r = w * .9; P = [(-w / 2, 0), (w / 2, 0)]
    cxR, cxL = w / 2 - r, -w / 2 + r
    top = h - s; ang = math.acos(1 - w / (2 * r))
    for i in range(n + 1):
        a = ang * i / n; P.append((cxR + r * math.cos(a), s + top * math.sin(a) / math.sin(ang) if ang else s))
    for i in range(n, -1, -1):
        a = ang * i / n; P.append((cxL - r * math.cos(a), s + top * math.sin(a) / math.sin(ang) if ang else s))
    # drop the duplicate apex
    out = P[:2] + P[2:2 + n + 1] + P[2 + n + 2:]
    return out[1:] + out[:1]

def face_M(x, y, z, rz):
    """frame for things on a wall face: local x along the wall, local z up, local y out of the wall"""
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z')

def flat(mk, pts, M):
    """a single flat face in the local x-z plane, facing +y"""
    bm = _bm(mk)
    v = [bm.verts.new((x, 0, z)) for x, z in pts]
    bm.faces.new(v[::-1])
    _place(bm, v, M, False)

def window(frame_mk, glass_mk, M, w, h, proud=.25, inset=.35, n=3):
    """gothic window: a stone frame standing proud of the wall, dark glazing behind it"""
    o = arch(w, h, n=n); i = arch(w - 2 * inset, h - inset * 1.4, n=n)
    i = [(x, z + inset * .7 if z < 1e-6 else z) for x, z in i]
    ring(frame_mk, o, i, proud, M @ Matrix.Translation((0, proud / 2, 0)), back=False)
    flat(glass_mk, i, M @ Matrix.Translation((0, .04, 0)))
    return o

def mullion(mk, M, h, z0=0):
    box_M(mk, M @ Matrix.Translation((0, .12, z0)), .16, .16, h)

def box_M(mk, M, sx, sy, sz, bev=0):
    bm = _bm(mk)
    v = bmesh.ops.create_cube(bm, size=1)['verts']
    _place(bm, v, M @ Matrix.Translation((0, 0, sz / 2)) @ Matrix.Diagonal((sx, sy, sz, 1)))
    if bev: _bevel(bm, v, bev)

def disc(mk, M, r, depth, n=24, r_in=0):
    pts = [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    if r_in: ring(mk, pts, [(x * r_in / r, z * r_in / r) for x, z in pts], depth, M)
    else: prism(mk, pts, depth, M)

def faces4(half):
    """four wall faces of a square block: (x, y, rz) with local y pointing outwards"""
    return [(0, -half, math.pi), (half, 0, -math.pi / 2), (0, half, 0), (-half, 0, math.pi / 2)]

# ---------- export ----------
def export(scale, remap=None):
    """returns dict with bbox, parts and base64 data; three.js axes = (x, z, -y) of Blender"""
    remap = remap or {}
    parts = []; blobs = []
    allv = []
    meshes = {}
    for mk, bm in BM.items():
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.normal_update()
        sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(38)]
        sharp += [e for e in bm.edges if len(e.link_faces) != 2]
        bmesh.ops.split_edges(bm, edges=list(set(sharp)))
        bm.verts.index_update()
        V = [(v.co.x * scale, v.co.z * scale, -v.co.y * scale) for v in bm.verts]
        I = [v.index for f in bm.faces for v in f.verts]
        meshes[mk] = (V, I); allv += V
    mn = [min(v[k] for v in allv) for k in range(3)]; mx = [max(v[k] for v in allv) for k in range(3)]
    tris = 0
    for mk, (V, I) in meshes.items():
        # split into chunks below 65536 vertices
        start = 0
        tri_groups = [I[k:k + 3] for k in range(0, len(I), 3)]
        while start < len(tri_groups):
            used = {}; idx = []
            k = start
            while k < len(tri_groups):
                t = tri_groups[k]
                new = [v for v in t if v not in used]
                if len(used) + len(new) > 65535: break
                for v in t:
                    if v not in used: used[v] = len(used)
                    idx.append(used[v])
                k += 1
            start = k
            order = sorted(used, key=used.get)
            q = []
            for a in range(3):  # one axis at a time, 14-bit grid (about 7 mm on a 110 m tower)
                q += [round((V[vi][a] - mn[a]) / max(1e-9, mx[a] - mn[a]) * 16383) for vi in order]
            prev = 0; d = []
            for v in idx: d.append((v - prev) & 65535); prev = v
            blobs.append(q + d)
            parts.append([remap.get(mk, mk), len(order), len(idx)])
            tris += len(idx) // 3
    allw = [w for bl in blobs for w in bl]
    return {'bb': [round(c, 6) for c in mn + mx], 'p': parts, 'w': allw}, tris

# ---------- rounder shapes for props ----------
def ico(mk, x, y, z, r, sx=1, sy=1, sz=1, sub=1):
    bm = _bm(mk)
    v = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)['verts']
    _place(bm, v, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((r * sx, r * sy, r * sz, 1)))

def sph(mk, M, r, u=10, v=6, sx=1, sy=1, sz=1):
    bm = _bm(mk)
    vv = bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1)['verts']
    _place(bm, vv, M @ Matrix.Diagonal((r * sx, r * sy, r * sz, 1)))

def tube(mk, pts, r, n=6):
    """a round tube through 3D points"""
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b); d = b - a; L = d.length
        if L < 1e-6: continue
        bm = _bm(mk)
        v = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r, radius2=r, depth=L)['verts']
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        _place(bm, v, Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4())

def cylM(mk, M, r1, r2, h, n=8):
    """cylinder standing on the origin of frame M, along its local z"""
    bm = _bm(mk)
    v = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r1, radius2=max(r2, 1e-4), depth=h)['verts']
    _place(bm, v, M @ Matrix.Translation((0, 0, h / 2)))

def loft(mk, sections, cap=True):
    """solid through outlines: sections = [(z, [(x, y), ...]), ...], every outline with the same point count, anticlockwise"""
    bm = _bm(mk)
    rings = [[bm.verts.new((x, y, z)) for x, y in pts] for z, pts in sections]
    n = len(rings[0])
    for A, B in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
    if cap: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    _place(bm, [v for r in rings for v in r], Matrix())

def rect(hx, hy, cx=0, cy=0):
    return [(cx - hx, cy - hy), (cx + hx, cy - hy), (cx + hx, cy + hy), (cx - hx, cy + hy)]

def circ(r, n, cx=0, cy=0, sx=1, sy=1, a0=0):
    return [(cx + r * sx * math.cos(a0 + 2 * math.pi * k / n), cy + r * sy * math.sin(a0 + 2 * math.pi * k / n)) for k in range(n)]
