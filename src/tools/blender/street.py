"""'Your street': a small neighbourhood showing the hidden half of the grid, made in Blender.
Power arrives on a 33,000-volt wooden pole line at a primary substation, which steps it down to 11,000 volts.
An underground cable (drawn glowing, in an open trench) runs to the green street substation, which steps it
down to 230 volts for the houses. Two houses have rooftop solar; the end house has an electric car and a heat pump.
Units: 1000 = one map unit. Blender x = map x, Blender -y = map +z (the front, facing the usual camera), z = up.
Run with:  python3 tools/blender/street.py   (writes parts/street.js)"""
import bpy, bmesh, sys, os, json, gzip, struct, math, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lmkit import *
from mathutils import Matrix, Vector

RX = lambda a: Matrix.Rotation(a, 4, 'X')
HOUSE_X = [-205 + i * 118 for i in range(7)]      # terrace on the north side of the road
FRONT, DEPTH, WALL, RIDGE = 40, 150, 150, 72        # front wall at y=FRONT, eaves height, roof rise
SOLAR = (1, 4)                                      # houses with panels on the south-facing roof
DOORS = ['door1', 'door2', 'door3', 'door1', 'door2', 'door3', 'door1']

def tree(x, y, s=1, mk='leaf'):
    cyl('trunk', x, y, 0, 7 * s, 5 * s, 40 * s, 6)
    ico(mk, x, y, 62 * s, 34 * s, 1, 1, 1.15, 1)

def lamp(x, y):
    cyl('steel', x, y, 0, 3, 2.4, 108, 6)
    box('steel', x, y - 9, 104, 5, 22, 4)
    box('lamp', x, y - 17, 100, 9, 9, 4)

def car(x, y, mk, rz=0):
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, 'Z')
    box_M(mk, M @ Matrix.Translation((0, 0, 6)), 74, 32, 18, bev=4)
    box_M('glass', M @ Matrix.Translation((-4, 0, 24)), 40, 29, 13, bev=3)
    for sx in (-1, 1):
        for sy in (-1, 1): box_M('dark', M @ Matrix.Translation((sx * 23, sy * 15, 0)), 13, 5, 12)

def house(i, x):
    w = 118; y0 = FRONT; yc = y0 + DEPTH / 2
    box('brick' if i % 2 == 0 else 'brick2', x, yc, 0, w, DEPTH, WALL)
    pyr('roof', x, yc, WALL, w + 6, w + 6, RIDGE, DEPTH + 14, 2)                    # pitched roof, ridge along the street
    box('brick2', x + w / 2 - 14, yc + 10, WALL + RIDGE - 22, 18, 26, 40)           # chimney on the party wall
    cyl('pot', x + w / 2 - 14, yc + 10, WALL + RIDGE + 18, 4, 3.4, 9, 6)
    F = face_M(x, y0 - .5, 0, math.pi)                                              # front face, local +y out of the wall
    fx = lambda dx: face_M(x + dx, y0 - .6, 0, 0)
    box('trim', x, y0 - 2, WALL - 6, w, 4, 6)
    box(DOORS[i], x - 34, y0 - 1.5, 0, 24, 3, 52)                                   # front door with a step and canopy
    box('trim', x - 34, y0 - 8, 0, 34, 12, 3); box('trim', x - 34, y0 - 9, 56, 34, 14, 3)
    box('win', x + 18, y0 - 1.4, 16, 46, 2.2, 36); box('trim', x + 18, y0 - 3, 13, 52, 5, 3)
    for dx in (-30, 24): box('win', x + dx, y0 - 1.4, 86, 36, 2.2, 34); box('trim', x + dx, y0 - 3, 83, 42, 5, 3)
    box('win', x, y0 + DEPTH + 1.4, 70, 40, 2.2, 32)                                # one at the back for night views
    # front garden: low wall, path, hedge, wheelie bin
    box('brick2', x + 14, -22, 0, 86, 6, 14); box('pave', x - 34, 8, 0, 22, 64, 1.2)
    box('hedge', x + 30, 10, 0, 50, 14, 18) if i % 3 else box('lawn2', x + 22, 10, 0, 70, 48, 1)
    box('bin', x - 4, 26, 0, 12, 12, 20) if i % 2 else None
    # meter box beside the door: where the street's cable enters the house
    box('meter', x - 52, y0 - 2, 10, 12, 4, 16)
    # back garden with fences
    box('lawn2', x, y0 + DEPTH + 110, 0, w - 4, 210, 1)
    box('fence', x + w / 2, y0 + DEPTH + 110, 0, 3, 210, 30)
    if i in SOLAR:                                                                   # panels on the south (front) slope
        ang = math.atan2(RIDGE, DEPTH / 2 + 7); L = math.hypot(RIDGE, DEPTH / 2 + 7)
        base = Matrix.Translation((x, y0 - 7, WALL)) @ RX(ang)
        for r in range(2):
            for c in range(4):
                box_M('pv', base @ Matrix.Translation((-39 + c * 26, 16 + r * 27, 1.5)), 24, 25, 2.5)

def build():
    reset()
    # ground: lawn base with a raised edge, road with white dashes, pavements and kerbs
    box('lawn', 0, 0, -10, 1500, 1000, 10)
    box('road', 0, -120, 0, 1500, 110, 1.6)
    for k in range(13): box('paint', -690 + k * 115, -120, 1.6, 48, 4, .5)
    box('pave', 0, -45, 0, 1500, 40, 3); box('pave', 0, -195, 0, 1500, 40, 3)
    # the underground 11,000-volt cable, in an open trench along the north pavement so it can be seen
    box('trench', 30, -40, 2.5, 1300, 16, 1)
    tube('cable', [(-470, -40, 5), (715, -40, 5)], 4.2, 6)
    for x in HOUSE_X: tube('cable', [(x - 52, -40, 5), (x - 52, -24, 4), (x - 52, FRONT - 3, 12)], 2.2, 5)
    tube('cable', [(-330, -40, 5), (-330, 8, 5)], 4.2, 6)
    # primary substation (33,000 to 11,000 volts) in a fenced compound
    box('gravel', -610, 220, 0, 270, 480, 2)
    for k in range(2):
        y = 120 + k * 170
        box('tx', -650, y, 2, 70, 50, 56, bev=3)
        for sx in (-1, 1):
            for j in range(5): box('tx', -676 + j * 13, y + sx * 31, 8, 5, 12, 44)
        for j in range(3): cyl('ins', -672 + j * 22, y, 58, 4, 2.4, 30, 8)
        box('steel', -560, y, 2, 6, 6, 96); box('steel', -560, y, 94, 6, 60, 5)
    box('build', -585, 20, 2, 90, 46, 44, bev=2); pyr('roof', -585, 20, 46, 96, 0, 16, 52, 52)
    box('door3', -605, -3.5, 2, 16, 2, 28)
    for k in range(18): cyl('steel', -745 + k * 16, -8, 0, 1.6, 1.6, 36, 4)
    for k in range(29): cyl('steel', -476, -8 + k * 16.5, 0, 1.6, 1.6, 36, 4)
    box('steel', -610, -8, 34, 270, 2, 2); box('steel', -476, 223, 34, 2, 462, 2)
    # the 33,000-volt wooden pole line coming in from the countryside behind
    poles = [(-735, 488), (-660, 488)]
    for x, y in poles:
        cyl('wood', x, y, 0, 5, 4, 150, 6); box('wood', x, y, 138, 6, 70, 6)
        for d in (-28, 0, 28): cyl('ins', x, y + d, 144, 2.6, 2, 10, 6)
    for d in (-28, 0, 28): tube('wire', [(-750, 488 + d, 150), (-660, 488 + d, 152), (-640, 300 + d * .5, 90)], .9, 4)
    # green street substation (11,000 to 230 volts): the box found on almost every street
    box('kiosk', -330, 32, 0, 64, 44, 42, bev=2); box('kiosk2', -330, 32, 42, 70, 50, 4)
    box('sign', -330, 9.5, 24, 14, 1, 10)
    for k in range(8): cyl('steel', -370 + k * 11.5, 3, 0, 1.2, 1.2, 26, 4)
    # the terrace, lamp posts and a few cars
    for i, x in enumerate(HOUSE_X): house(i, x)
    box('fence', HOUSE_X[0] - 59, FRONT + DEPTH + 110, 0, 3, 210, 30)
    box('fence', 0, FRONT + DEPTH + 216, 0, 1500, 3, 30)
    for x in (-420, -180, 60, 300, 540): lamp(x, -60)
    xe = HOUSE_X[-1] + 59 + 60                                                        # end-of-terrace drive: EV, charger, heat pump
    box('pave', xe, 20, 0, 90, 120, 1.4); car(xe, 28, 'car2', math.pi / 2)
    box('charger', xe - 40, 66, 0, 8, 6, 34); tube('cable', [(xe - 40, 63, 24), (xe - 22, 55, 14), (xe - 8, 40, 16)], 1.3, 4)
    box('hp', HOUSE_X[-1] + 40, FRONT + DEPTH + 18, 0, 34, 16, 28); cyl('dark', HOUSE_X[-1] + 40, FRONT + DEPTH + 26.5, 14, 10, 10, 1, 10, rz=0)
    car(-60, -95, 'car1'); car(420, -148, 'car3', math.pi)
    # south side: a small green with trees, a bench and a play area
    for x, y, s in [(-640, -330, 1.2), (-520, -420, 1), (-430, -300, 1.1), (-260, -400, 1.3), (-120, -320, .9), (-20, -430, 1), (90, -330, 1.1)]:
        tree(x, y, s, 'leaf' if (x // 10) % 2 else 'leaf2')
    box('pave', -330, -260, 0, 520, 16, 1.2); box('wood', -330, -290, 10, 50, 10, 4); box('steel', -330, -290, 0, 46, 6, 10)
    # a play area and allotment beds on the east side of the green (kept low so the houses stay in view)
    box('pave', 420, -330, 0, 240, 150, 1.2)
    for k in range(3): box('door2' if k % 2 else 'door1', 340 + k * 70, -330, 1.2, 8, 60, 34)
    box('steel', 410, -330, 34, 160, 4, 4)
    for k in range(4): box('hedge', 600 + (k % 2) * 70, -280 - (k // 2) * 90, 0, 56, 70, 8)
    box('fence', 640, -235, 0, 200, 3, 18)
    tree(700, -440, 1.1, 'leaf2'); tree(260, -440, .9)
    return export(.001)

MODELS = {'street': build}

def pack():
    head, words = {}, []
    for key, fn in MODELS.items():
        d, tris = fn()
        head[key] = {'bb': d['bb'], 'p': d['p'], 'o': len(words), 'n': len(d['w'])}
        words += d['w']; print(f'{key:6s} {tris:6d} tris')
    hj = json.dumps(head, separators=(',', ':')).encode()
    raw = struct.pack('<I', len(hj)) + hj + bytes(w >> 8 for w in words) + bytes(w & 255 for w in words)
    z = gzip.compress(raw, 9, mtime=0)
    b64 = base64.b64encode(z).decode()
    out = os.path.join(HERE, '..', '..', 'parts', 'street.js')
    open(out, 'w').write('/* "your street" model made in Blender (tools/blender/street.py): gzip, base64 */\nconst STREET_GZ=\'' + b64 + '\';\n')
    print('raw', len(raw), 'gz', len(z), 'b64', len(b64))

if __name__ == '__main__': pack()
