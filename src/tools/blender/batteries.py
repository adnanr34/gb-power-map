"""Battery storage yards, made in Blender.
Units: 1000 = one site-scale unit (the map multiplies by the site's scale). Blender x = map x,
Blender -y = map +z (the front of the plot), z = up from the lawn.
Two pieces the map repeats over each site:
  mod  - a block of battery containers in two rows with inverter/transformer skids between them;
         the 'led' strips on the container roofs glow green when discharging, blue when charging
  sub  - the site substation: transformer, gantry, switchgear and a control building
Run with:  python3 tools/blender/batteries.py   (writes parts/batteries.js)"""
import bpy, bmesh, sys, os, json, gzip, struct, math, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lmkit import *
from mathutils import Matrix, Vector

def container(x, y, L=118, W=30, H=34):
    box('cont', x, y, 0, L, W, H, bev=2.2)
    for sy in (-1, 1):                                    # door grooves along both long sides
        for k in range(3): box('cdark', x - L / 2 + 16 + k * (L - 32) / 2, y + sy * (W / 2 + .4), 3, 10, 1.2, H - 8)
    box('cdark', x - L / 2 + 9, y, H, 14, W - 8, 6)   # cooling units on the roof ends
    box('cdark', x + L / 2 - 9, y, H, 14, W - 8, 6)
    box('led', x, y, H, L - 36, 12, 2.2)                   # status light strip along the roof

def skid(x, y):
    box('skid', x, y, 0, 46, 26, 30, bev=2)                 # inverter and step-up transformer
    for k in range(3): box('cdark', x - 12 + k * 12, y - 14, 4, 4, 2.5, 22)
    box('cdark', x + 26, y, 0, 6, 18, 22)

def mod():
    reset()
    box('gravel', 0, 0, -3, 440, 290, 5)
    for row in (-1, 1):
        for i in (-1, 0, 1): container(i * 136, row * 78)
    for i in (-1, 0, 1): skid(i * 136, 0)
    # cable trench covers and a light column
    box('cdark', 0, -24, 0, 400, 8, 1.5); box('cdark', 0, 24, 0, 400, 8, 1.5)
    cyl('cdark', 205, 135, 0, 2, 1.5, 70, 6); box('cdark', 199, 135, 70, 14, 4, 3)
    return export(.001)

def sub():
    reset()
    box('gravel', 0, 0, -3, 300, 290, 5)
    # main transformer: tank, radiator banks, conservator, bushings
    box('tx', -40, 20, 0, 70, 46, 54, bev=3)
    for sx in (-1, 1):
        for k in range(6): box('tx', -40 - 30 + k * 12, 20 + sx * 30, 6, 5, 12, 44)
    cyl('tx', -40, 34, 62, 9, 9, 40, 10, rz=math.pi / 2)
    tube('tx', [(-62, 34, 66), (-18, 34, 66)], 9, 10)
    for k in range(3): cyl('tx', -62 + k * 22, 6, 54, 4, 2.4, 34, 8)
    # gantry and switchgear bay
    for sx in (-1, 1): box('steel', 60 + sx * 50, 30, 0, 5, 5, 120)
    box('steel', 60, 30, 118, 110, 5, 6)
    for k in range(3):
        cyl('tx', 30 + k * 30, 30, 0, 4, 3, 55, 8)
        tube('steel', [(30 + k * 30, 30, 55), (30 + k * 30, 30, 112)], .9, 4)
    # control building with a pitched roof, door and windows
    box('build', 60, -85, 0, 120, 56, 42, bev=2)
    pyr('roof', 60, -85, 42, 126, 0, 18, 62, 62)
    box('cdark', 30, -113.5, 0, 14, 1.5, 26)
    for k in range(3): box('win', 60 + k * 26, -113.5, 18, 16, 1.5, 12)
    # fence posts along the front edge
    for k in range(12): cyl('steel', -140 + k * 25, -140, 0, 1.4, 1.4, 30, 4)
    box('steel', 0, -140, 26, 280, 1.2, 1.4)
    return export(.001)

MODELS = {'mod': mod, 'sub': sub}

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
    out = os.path.join(HERE, '..', '..', 'parts', 'batteries.js')
    open(out, 'w').write('/* battery yard models made in Blender (tools/blender/batteries.py): gzip, base64 */\nconst BATT_GZ=\'' + b64 + '\';\n')
    print('raw', len(raw), 'gz', len(z), 'b64', len(b64))

if __name__ == '__main__': pack()
