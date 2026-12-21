"""Wind turbines for every wind farm on the map, made in Blender.
Units: 1000 = one map unit (the map then scales each turbine a little). Blender x = map x,
Blender -y = map +z = the way the rotor faces, z = up. The rotor is built around its own hub
(the origin) so the map can spin it; HUB says where the hub sits on the tower.
Run with:  python3 tools/blender/turbines.py   (writes parts/turbines.js)"""
import bpy, bmesh, sys, os, json, gzip, struct, math, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lmkit import *
from mathutils import Matrix, Vector

HUB_Z, HUB_Y = 1240, -75        # hub centre above the tower base, and how far in front of the tower axis

def nacelle(z0):
    # tower top flange, yaw ring, then a long rounded nacelle with a cooler and wind sensors on top
    cyl('dark', 0, 0, z0 - 44, 21, 21, 10, 16)
    loft('white', [(z, [(x * s, y) for x, y in pts]) for z, s, pts in [
        (z0 - 30, .9, circ(30, 12, 0, 40, 1, 3.0)),
        (z0, 1.0, circ(30, 12, 0, 40, 1, 3.0)),
        (z0 + 28, 1.0, circ(30, 12, 0, 40, 1, 3.0)),
        (z0 + 40, .78, circ(30, 12, 0, 44, 1, 2.8))]])
    box('white', 0, 112, z0 + 40, 44, 34, 10, bev=3)           # cooler on the back
    cyl('dark', -14, 128, z0 + 40, 1.6, 1.6, 26, 6); cyl('dark', 14, 128, z0 + 40, 1.6, 1.6, 26, 6)
    box('dark', -14, 128, z0 + 66, 10, 2, 2); box('dark', 14, 128, z0 + 66, 10, 2, 2)
    box('dark', 0, -50, z0 - 4, 50, 6, 30, bev=2)              # front seal ring behind the hub

def tower(z0, r0, r1):
    """tapered steel tube from z0 to the nacelle, with a door, flange rings and a lift platform line"""
    top = HUB_Z - 32
    lathe('white', 0, 0, z0, [(r0 * 1.04, 0), (r0, 14), (r0 + (r1 - r0) * .33, (top - z0) * .33), (r0 + (r1 - r0) * .66, (top - z0) * .66), (r1, top - z0)], 16)
    for f in (.34, .67): cyl('white', 0, 0, z0 + (top - z0) * f, r0 + (r1 - r0) * f + 1.2, r0 + (r1 - r0) * f + 1.2, 4, 16)
    nacelle(top + 30)

def onshore():
    reset()
    tower(0, 38, 19)
    box('dark', 0, -36.5, 2, 15, 4, 32, bev=1.5)                 # door
    cyl('base', 0, 0, -30, 62, 62, 34, 16)                         # concrete foundation plinth
    box('dark', 34, -36, 0, 18, 14, 16, bev=2)                     # transformer box by the door
    return export(.001)

def offshore():
    reset()
    tower(150, 36, 19)
    # yellow transition piece on the monopile, a grated work deck with railings, boat landing and ladder
    cyl('yellow', 0, 0, -70, 46, 46, 220, 16)
    cyl('dark', 0, 0, -140, 44, 44, 70, 16)                        # monopile below the waterline mark
    disc('dark', Matrix.Translation((0, 0, 140)), 86, 7, 20)
    for k in range(20):
        a = 2 * math.pi * k / 20
        cyl('yellow', 82 * math.cos(a), 82 * math.sin(a), 147, 1.8, 1.8, 26, 4)
    ring('yellow', circ(84, 20), circ(80, 20), 3, Matrix.Translation((0, 0, 170)))
    for dx in (-12, 12): box('yellow', dx, -62, -60, 4, 6, 206)    # boat landing rails
    for z in range(-40, 140, 18): box('yellow', 0, -63, z, 24, 3, 2.5)
    box('yellow', 0, 50, 147, 22, 20, 24, bev=2)                     # davit crane base
    tube('yellow', [(0, 50, 171), (0, 50, 215), (0, 84, 222)], 2.6, 6)
    return export(.001)

def blade(rz):
    """one twisted, tapered blade along +z from the hub, rotated about the rotor axis (y) by rz"""
    secs = []
    R = [36, 70, 120, 200, 300, 400, 500, 585, 612]
    for r in R:
        f = r / 612
        chord = 30 if r < 60 else (46 * (1 - f) ** .7 + 7) if r > 110 else 44
        th = (.95 if r < 60 else .5 if r < 120 else .22) * chord
        tw = math.radians(16 * (1 - f) ** 1.5)
        pts = []
        for k in range(10):
            a = 2 * math.pi * k / 10
            x, y = .5 * chord * math.cos(a), .5 * th * math.sin(a) * (1.25 if math.sin(a) > 0 else .8)
            x -= .12 * chord
            pts.append((x * math.cos(tw) - y * math.sin(tw), x * math.sin(tw) + y * math.cos(tw)))
        secs.append((r, pts))
    loft('_b', secs)
    # move the loft into the rotor plane: blade points up z, chord along x, thickness along y
    b = BM.pop('_b')
    bmesh.ops.transform(b, matrix=Matrix.Rotation(rz, 4, 'Y'), verts=b.verts)
    me = bpy.data.meshes.new('t'); b.to_mesh(me); b.free()
    dst = BM.setdefault('white', bmesh.new()); dst.from_mesh(me); bpy.data.meshes.remove(me)

def rotor():
    reset()
    lathe('white', 0, 0, 0, [(0, -74), (14, -70), (26, -58), (34, -38), (37, -14), (36, 6), (30, 18)], 14)  # spinner
    BM['white'].verts.ensure_lookup_table()
    bmesh.ops.rotate(BM['white'], verts=BM['white'].verts, matrix=Matrix.Rotation(-math.pi / 2, 3, 'X'))  # nose points -y
    for i in range(3): blade(i * 2 * math.pi / 3)
    return export(.001)

import bmesh
MODELS = {'on': onshore, 'off': offshore, 'rot': rotor}

def pack():
    head, words = {}, []
    for key, fn in MODELS.items():
        d, tris = fn()
        head[key] = {'bb': d['bb'], 'p': d['p'], 'o': len(words), 'n': len(d['w'])}
        words += d['w']; print(f'{key:4s} {tris:6d} tris')
    hj = json.dumps(head, separators=(',', ':')).encode()
    raw = struct.pack('<I', len(hj)) + hj + bytes(w >> 8 for w in words) + bytes(w & 255 for w in words)
    z = gzip.compress(raw, 9, mtime=0)
    b64 = base64.b64encode(z).decode()
    out = os.path.join(HERE, '..', '..', 'parts', 'turbines.js')
    open(out, 'w').write('/* wind turbine models made in Blender (tools/blender/turbines.py): gzip, base64 */\nconst TURB_GZ=\'' + b64 + '\';\n')
    print('raw', len(raw), 'gz', len(z), 'b64', len(b64))

if __name__ == '__main__': pack()
