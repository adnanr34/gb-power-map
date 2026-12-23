"""'Your street': a small neighbourhood showing the hidden half of the grid, made in Blender.
Power arrives on a 33,000-volt wooden pole line at a primary substation, which steps it down to 11,000 volts.
An underground cable (drawn glowing, in an open trench) runs to the green distribution substation, which steps it
down to 230 volts for the houses. Two houses have rooftop solar; the end house has an electric car and a heat pump.
Round it lie a park, a side road and a back street of plain houses, so it reads as part of a town.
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
KITCHEN, ROOM, STOREY = 3, 62, 74                    # the house with a kitchen to look into, the room's depth, and the height of the floor above
KET = (HOUSE_X[KITCHEN] + 12, FRONT + ROOM - 13)      # where the kettle stands (home.js needs it too)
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

def ground_front(i, x):
    y0 = FRONT
    box(DOORS[i], x - 34, y0 - 1.5, 0, 24, 3, 52)                                   # front door with a step and canopy
    box('trim', x - 34, y0 - 8, 0, 34, 12, 3); box('trim', x - 34, y0 - 9, 56, 34, 14, 3)
    box('win', x + 18, y0 - 1.4, 16, 46, 2.2, 36); box('trim', x + 18, y0 - 3, 13, 52, 5, 3)

def shell(x, w):
    """the kitchen house: a room behind the ground-floor front, which is a separate piece (see front) so the map can swing it open"""
    y0 = FRONT
    box('brick2', x, y0 + DEPTH / 2, STOREY, w, DEPTH, WALL - STOREY)
    box('brick2', x, y0 + ROOM + (DEPTH - ROOM) / 2, 0, w, DEPTH - ROOM, STOREY)
    for s in (-1, 1): box('brick2', x + s * (w / 2 - 2), y0 + ROOM / 2, 0, 4, ROOM, STOREY)

def front():
    """the ground-floor front of the kitchen house, hinged at its left edge: x = 0 is the hinge"""
    reset(); w = 118
    box('brick2', w / 2, FRONT + 1.5, 0, w, 3, STOREY); ground_front(KITCHEN, w / 2)
    return export(.001)

def kitchen():
    """the room inside: a fridge, a washing machine, a TV and a phone on charge. The kettle's base and lead are here; the kettle itself is a
    separate piece (see kettle), so the map can make it wobble. home.js needs the places of these things too (APPL)"""
    reset(); x = HOUSE_X[KITCHEN]; w = 110; yb = FRONT + ROOM; xl = x - w / 2; xr = x + w / 2
    for k in range(6):
        for j in range(4): box('kf1' if (k + j) % 2 else 'kf2', xl + (k + .5) * w / 6, FRONT + (j + .5) * ROOM / 4, 0, w / 6, ROOM / 4, 1.2)
    box('kwall', x, yb - .5, 0, w, 1, STOREY)
    for s in (-1, 1): box('kwall', x + s * (w / 2 - .4), FRONT + ROOM / 2, 0, .8, ROOM, STOREY)
    # units along the back wall, a worktop, tiles and a shelf
    x0, x1 = xl + 27, xr - 1; cx, cw = (x0 + x1) / 2, x1 - x0
    box('kcup', cx, yb - 11, 1.2, cw, 20, 22); box('dark', cx, yb - 10, 1.2, cw, 17, 2.4)
    n = 4
    for k in range(n):
        dx = x0 + (k + .5) * cw / n
        if k == 2:                                                                   # the oven
            box('dark', dx, yb - 21.4, 5, cw / n - 2.5, 1.2, 15, bev=.4); box('steel', dx, yb - 22.6, 17.4, cw / n - 7, 1, 1)
        elif k == 1:                                                                 # the washing machine
            box('hp', dx, yb - 21.6, 1.6, cw / n - 1.2, 1.6, 21, bev=.4); box('ktile', dx, yb - 22.5, 18.6, cw / n - 4, .4, 3)
            disc('steel', face_M(dx, yb - 22.4, 10, 0), 6.6, .8, 24); disc('glass', face_M(dx, yb - 23.1, 10, 0), 5.2, .8, 24)
            cylM('steel', Matrix.Translation((dx + 6, yb - 22.4, 20.1)) @ RX(math.pi / 2), 1, 1, .8, 10); box('dark', dx - 1, yb - 22.8, 19.3, 5, .4, 1.5)
        else:
            box('kcup2', dx, yb - 21.4, 4, cw / n - 2, 1, 18, bev=.3); box('steel', dx, yb - 22.4, 18, 6, .9, .9)
    box('ktop', cx, yb - 11.5, 23.2, cw + 1, 23, 2.6, bev=.5); TOP = 25.8
    for r in range(3):
        for k in range(9): box('ktile', x0 + (k + .5) * cw / 9, yb - 1.4, TOP + .4 + r * 5.2, cw / 9 - .5, .8, 4.8)
    box('ktop', x0 + 24, yb - 5, 45.5, 42, 8, 1.4)
    for k, (mk, h) in enumerate((('door1', 5), ('kettle', 4), ('trim', 6), ('yellow', 5), ('leaf', 3.4))): cyl(mk, x0 + 8 + k * 8, yb - 5, 46.9, 2.2, 2.2, h, 10)
    # the fridge, with a note on its door
    box('hp', xl + 13.5, yb - 13, 1.2, 23, 23, 54, bev=1.2); box('steel', xl + 21.5, yb - 25.4, 34, 1.2, 1.4, 14); box('steel', xl + 21.5, yb - 25.4, 14, 1.2, 1.4, 14)
    box('dark', xl + 13.5, yb - 24.7, 31, 22, .5, .6); box('yellow', xl + 9.5, yb - 24.8, 42, 5, .5, 6)
    # sink and tap at the right-hand end
    box('steel', x1 - 11, yb - 11, TOP - .3, 15, 11, .8, bev=.2); tube('steel', [(x1 - 11, yb - 4, TOP), (x1 - 11, yb - 4, TOP + 8), (x1 - 11, yb - 8, TOP + 9.5), (x1 - 11, yb - 10, TOP + 7)], .7, 6)
    # the kettle on its base, plugged in at the wall, with two mugs
    kx, ky = KET; z = TOP
    cyl('dark', kx, ky, z, 7.6, 7.2, 1.4, 20)
    box('hp', kx + 15, yb - 2.2, z + 5, 7, 1, 4.6, bev=.3); tube('dark', [(kx + 6, ky + 3, z + .6), (kx + 13, ky + 5, z + .7), (kx + 15, yb - 2.8, z + 3), (kx + 15, yb - 2.8, z + 6.5)], .55, 6)
    for dx, mk in ((-17, 'door1'), (-22.5, 'yellow')):
        lathe(mk, kx + dx, ky - 2, z, [(0, 0), (2, 0), (2.3, 4.6), (1.9, 4.6), (1.7, .8), (0, .8)], 12)
    # a TV on the wall above the sink, and a phone charging against the tiles
    tx = x + 31; box('dark', tx, yb - 2.2, 47, 24, 1.6, 14.5, bev=.4); box('kscreen', tx, yb - 3.1, 48, 22, .4, 12.5)
    px = x0 + 8; box('hp', px - 5, yb - 2.2, z + 5, 5, 1, 4.6, bev=.3); box('dark', px, yb - 3.4, z, 5.2, 1.1, 9.6, bev=.35); box('kscreen2', px, yb - 4.1, z + .9, 4.4, .3, 7.8)
    tube('trim', [(px, yb - 3.6, z + .5), (px - 2.4, yb - 7, z + .5), (px - 5, yb - 5, z + 2), (px - 5, yb - 3, z + 6.6)], .45, 6)
    # a lamp over the worktop and a small table in front
    cyl('dark', kx, ky - 16, 58, .3, .3, 14, 5); lathe('kcup2', kx, ky - 16, 52, [(6.4, 0), (3.4, 4.4), (1, 6.2), (0, 6.2)], 16); ico('lamp', kx, ky - 16, 52.6, 2.4)
    return export(.001)

def kettle():
    """the kettle, about twice its real size so it can be seen and tapped. 0, 0, 0 is the middle of its base, where it wobbles from"""
    reset()
    lathe('kettle', 0, 0, 0, [(0, 0), (7, 0), (7.6, 1.2), (7.2, 6), (5.9, 11), (4.4, 13.2), (0, 13.6)], 22)
    cyl('dark', 0, 0, 13.4, 1.7, 1.1, 1.7, 10)
    tube('kettle', [(-6, 0, 7.6), (-9.2, 0, 10.2), (-11, 0, 12.2)], 1.5, 8)
    tube('dark', [(4.6, 0, 12.2), (9, 0, 13), (11.4, 0, 10), (10.6, 0, 5), (7.2, 0, 2.6)], 1.1, 8)
    box('klight', 0, -7.3, 1.8, 2.6, 1, 1.6)
    return export(.001)

def house(i, x):
    w = 118; y0 = FRONT; yc = y0 + DEPTH / 2; open_ = i == KITCHEN
    if open_: shell(x, w)                                                           # the house whose kitchen can be seen into
    else: box('brick' if i % 2 == 0 else 'brick2', x, yc, 0, w, DEPTH, WALL)
    pyr('roof', x, yc, WALL, w + 6, w + 6, RIDGE, DEPTH + 14, 2)                    # pitched roof, ridge along the street
    box('brick2', x + w / 2 - 14, yc + 10, WALL + RIDGE - 22, 18, 26, 40)           # chimney on the party wall
    cyl('pot', x + w / 2 - 14, yc + 10, WALL + RIDGE + 18, 4, 3.4, 9, 6)
    F = face_M(x, y0 - .5, 0, math.pi)                                              # front face, local +y out of the wall
    fx = lambda dx: face_M(x + dx, y0 - .6, 0, 0)
    box('trim', x, y0 - 2, WALL - 6, w, 4, 6)
    if not open_: ground_front(i, x)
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

def row(x0, y, n, face=-1, seed=0):
    """a plain terrace of n houses along x; face -1 looks south, +1 north. Simple shapes: these are only the backdrop"""
    w = 112; L = n * w; cx = x0 + L / 2; d = 130; f = y + face * d / 2
    for i in range(n):
        x = x0 + (i + .5) * w
        box(('brick', 'brick2', 'render')[(i * 2 + seed) % 3], x, y, 0, w, d, 128)
        box(DOORS[(i + seed) % 7], x - 32, f + face, 0, 22, 3, 48)
        box('win', x + 16, f + face, 16, 40, 2.4, 32); box('win', x - 4, f + face, 78, 62, 2.4, 28)
        box('brick2', x + w / 2 - 12, y, 160, 16, 24, 40)
        box('lawn2', x, y - face * (d / 2 + 62), -1, w - 6, 112, 1.6)
    prism('roof', [(-d / 2 - 7, 0), (d / 2 + 7, 0), (0, 62)], L + 8, Matrix.Translation((cx, y, 128)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))

def pair(x, y, seed=0):
    """two semi-detached houses looking west onto the side road"""
    box(('render', 'brick', 'brick2')[seed % 3], x, y, 0, 130, 190, 124)
    prism('roof', [(-72, 0), (72, 0), (0, 58)], 200, Matrix.Translation((x, y, 124)))
    box('brick2', x, y, 150, 24, 18, 44)
    for s in (-1, 1):
        box(DOORS[(seed + s) % 7], x - 66, y + s * 24, 0, 3, 22, 48); box('win', x - 66, y + s * 62, 16, 3, 40, 32); box('win', x - 66, y + s * 48, 76, 3, 60, 28)
        box('pave', x - 100, y + s * 70, -1, 70, 34, 2)

def path(a, b, w=26):
    dx, dy = b[0] - a[0], b[1] - a[1]
    box('pave', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -2, math.hypot(dx, dy) + w * .6, w, 2.6, rz=math.atan2(dy, dx))

def pylon(x, y, h=430, rz=0):
    """a lattice pylon with three pairs of arms, as on the 400,000-volt lines (not to scale: a real one is far taller than these houses)"""
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, 'Z'); W = lambda a, b, c: tuple(M @ Vector((a, b, c)))
    lv = [(0, 44), (.3, 28), (.55, 16), (.72, 10), (1, 5)]
    for (f0, w0), (f1, w1) in zip(lv, lv[1:]):
        c0 = [(w0 * a, w0 * b, h * f0) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]; c1 = [(w1 * a, w1 * b, h * f1) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
        for k in range(4):
            seg('steel', W(*c0[k]), W(*c1[k]), 5); seg('steel', W(*c0[k]), W(*c1[(k + 1) % 4]), 3); seg('steel', W(*c0[(k + 1) % 4]), W(*c1[k]), 3)
    out = []
    for f, a in ((.62, 92), (.76, 112), (.9, 80)):
        for s in (-1, 1):
            z = h * f; seg('steel', W(0, 0, z + 14), W(s * a, 0, z), 4); seg('steel', W(0, 0, z - 8), W(s * a, 0, z), 4)
            seg('ins', W(s * a, 0, z), W(s * a, 0, z - 30), 5); out.append(W(s * a, 0, z - 30))
    return out

def gsp():
    """grid supply point: where the national transmission network hands over to the local one, 400,000 volts down to 132,000"""
    X0, X1, Y0, Y1 = -1265, -800, 95, 560; cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2
    box('gravel', cx, cy, -2, X1 - X0, Y1 - Y0, 4)
    for k in range(20):                                                              # fence
        f = k / 19
        for x, y in ((X0 + (X1 - X0) * f, Y0), (X0 + (X1 - X0) * f, Y1), (X0, Y0 + (Y1 - Y0) * f), (X1, Y0 + (Y1 - Y0) * f)): cyl('steel', x, y, 0, 1.8, 1.8, 40, 4)
    for y in (Y0, Y1): box('steel', cx, y, 38, X1 - X0, 2.4, 2.4)
    for x in (X0, X1): box('steel', x, cy, 38, 2.4, Y1 - Y0, 2.4)
    # the incoming line: two pylons from the north-west, then down to a steel gantry
    a = pylon(-1210, 760, 470, .35); b = pylon(-1035, 640, 430, 0)
    for p, q in zip(a, b):
        m = tuple((p[i] + q[i]) / 2 - (12 if i == 2 else 0) for i in range(3)); tube('wire', [p, m, q], 1.3, 4)
        far = (p[0] - 120, p[1] + 80, p[2] + 6); tube('wire', [far, p], 1.3, 4)
    bays = [-1190, -1140, -1090, -980, -930, -880]
    for x in (-1215, -1035, -855): box('steel', x, 505, 0, 10, 10, 190)
    box('steel', -1035, 505, 186, 372, 12, 10)
    for (px, py, pz), gx in zip(sorted(b), bays):
        tube('wire', [(px, py, pz), ((px + gx) / 2, 572, (pz + 176) / 2 - 10), (gx, 505, 176)], 1.3, 4)
        cyl('ins', gx, 505, 150, 4, 4, 34, 6); tube('wire', [(gx, 505, 152), (gx, 450, 112)], 1.3, 4)
        for y in (450, 400): cyl('ins', gx, y, 0, 6, 4, 112, 6)                       # tall insulators along the busbar
    for y in (450, 400): tube('steel', [(-1215, y, 114), (-855, y, 114)], 4, 6)
    # two very large transformers, each with cooling fins, a tall tank and three bushings a side
    for x in (-1130, -935):
        box('tx', x, 265, 0, 150, 96, 104, bev=5); cylM('tx', Matrix.Translation((x, 312, 136)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), 15, 15, 110, 10)
        for s in (-1, 1):
            for j in range(6): box('tx', x + s * 92, 230 + j * 14, 12, 22, 6, 80)
        for j in (-1, 0, 1):
            cylM('ins', Matrix.Translation((x + j * 40, 290, 104)) @ RX(-.3), 6, 4, 62, 8); tube('wire', [(x + j * 40, 308, 164), (x + j * 40, 400, 114)], 1.3, 4)
            cylM('ins', Matrix.Translation((x + j * 40, 235, 104)) @ RX(.3), 5, 3, 40, 8); tube('wire', [(x + j * 40, 223, 142), (x + j * 40, 165, 78)], 1.3, 4)
    for x in range(-1200, -840, 48): cyl('ins', x, 165, 0, 4, 3, 76, 6)               # the lower, 132,000-volt side
    tube('steel', [(-1210, 165, 78), (-850, 165, 78)], 3, 6)
    box('build', -850, 330, 0, 70, 110, 52, bev=2); pyr('roof', -850, 330, 52, 78, 0, 18, 118, 118)
    # on towards the street: wires to the wooden poles, standing in for the 132,000-volt stage in between
    for d, x in ((-28, -900), (0, -875), (28, -850)): tube('wire', [(x, 165, 78), (-790, 330 + d, 118), (-735, 488 + d, 150)], .9, 4)

def surroundings():
    """the neighbourhood round the example street: a back street, a side road and a park, on a soft-edged piece of land"""
    edge = lambda k: [(math.copysign(abs(math.cos(a)) ** .5, math.cos(a)) * 1330 * k, -20 + math.copysign(abs(math.sin(a)) ** .5, math.sin(a)) * 1130 * k) for a in [2 * math.pi * i / 56 for i in range(56)]]
    loft('bank', [(-420, edge(1.13)), (-60, edge(1.015)), (-3, edge(1))]); loft('lawn', [(-4, edge(.997)), (-1.5, edge(.997))])
    # roads: the example street runs on both ways and meets a side road, which leads to a back street
    for x0, x1 in ((-1305, -750), (750, 860)): box('road', (x0 + x1) / 2, -120, -2, x1 - x0, 110, 3.4)
    box('road', 905, -20, -2, 90, 1960, 3.6); box('road', -170, 760, -2, 2060, 90, 3.2)
    for k in range(5): box('paint', -1255 + k * 115, -120, 1.4, 48, 4, .6)
    for k in range(16): box('paint', 905, -900 + k * 115, 1.6, 4, 48, .6)
    for k in range(17): box('paint', -1130 + k * 115, 760, 1.2, 48, 4, .6)
    for y in (700, 820): box('pave', -170, y, -1.5, 2060, 26, 3)
    box('pave', 965, 0, -1.5, 26, 1900, 3)
    # houses
    row(-560, 595, 6, 1, 1); row(190, 595, 5, 1, 4)
    row(-1010, 915, 7, -1, 2); row(-120, 915, 8, -1, 0)
    for k, y in enumerate((-560, -330, -100, 130, 360, 590)): pair(1105, y, k)
    # the park: a pond with a pale edge, paths, a football pitch and trees
    for mk, r, z in (('shore', 1.09, 0), ('pond', 1, 1.2)): loft(mk, [(-3, circ(215 * r, 32, -620, -790, 1, .6)), (z, circ(215 * r, 32, -620, -790, 1, .6))])
    P = [(-1180, -330), (-980, -560), (-560, -600), (-230, -690), (-40, -560), (330, -540), (860, -560)]
    for a, b in zip(P, P[1:]): path(a, b)
    for a, b in zip([(-230, -690), (-280, -900), (-420, -1010)], [(-280, -900), (-420, -1010), (-760, -1020)]): path(a, b)
    box('lawn2', 330, -800, -1.5, 560, 330, 1.2)
    for s in (-1, 1):
        box('paint', 330, -800 + s * 150, -.4, 520, 4, .6); box('paint', 330 + s * 260, -800, -.4, 4, 300, .6)
        for t in (-1, 1): box('trim', 330 + s * 260, -800 + t * 28, 0, 3, 3, 26)
        box('trim', 330 + s * 260, -800, 25, 3, 59, 3)
    box('paint', 330, -800, -.4, 4, 300, .6)
    for i, (x, y, s) in enumerate([(-1050, -760, 1.2), (-960, -900, 1), (-900, -640, .9), (-1130, -560, 1), (-330, -800, 1.1), (-180, -900, 1.2), (-90, -720, .9), (-360, -640, .9), (720, -940, 1.1), (780, -700, 1), (-560, -990, 1),
        (-1080, 40, 1), (-960, 45, 1.1), (-1230, 20, .9), (-830, 30, .9), (820, 300, .9), (820, 560, 1), (1210, 760, 1.1), (1090, 850, 1), (-1255, 640, .9)]): tree(x, y, s, 'leaf' if i % 2 else 'leaf2')
    # allotment beds and hedges on the empty land west of the substation
    for k in range(6): box('hedge', -1090 + (k % 3) * 66, -20 - (k // 3) * 22, -1, 50, 14, 8)
    car(-820, -95, 'car3'); car(880, 250, 'car1', math.pi / 2); car(930, -420, 'car2', math.pi / 2); car(-300, 742, 'car2'); car(420, 780, 'car1', math.pi)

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
    # distribution substation (11,000 to 230 volts; networks also call it a secondary substation): the box found on almost every street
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
    # the heat pump stands against the side wall behind the parked car, so it can be seen from the south-east: a white case, a dark round fan grille
    # facing the drive with a pale hub, and a pipe up into the wall
    hx, hy = HOUSE_X[-1] + 59 + 12, FRONT + DEPTH - 42
    box('hp', hx, hy, 2, 18, 40, 34, bev=2); box('pave', hx, hy, 0, 26, 48, 2)
    fan = Matrix.Translation((hx + 9.4, hy + 5, 19)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    for rr, mk, z in ((13, 'dark', 0), (4, 'hp', .8)): cylM(mk, fan @ Matrix.Translation((0, 0, z)), rr, rr, 1, 16)
    tube('dark', [(hx - 4, hy - 14, 34), (hx - 4, hy - 14, 46), (hx - 14, hy - 14, 46)], 1.6, 5)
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
    surroundings(); gsp()
    return export(.001)

MODELS = {'street': build, 'kitchen': kitchen, 'kettle': kettle, 'front': front}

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
