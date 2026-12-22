"""Detailed hero power stations, built to sit on each station's existing plot.
Units: 1000 = one "site scale" (the map multiplies by the station's scale); Blender x = map x,
Blender +y = the back of the plot (map -z), z = up from the lawn.
Run with:  python3 tools/blender/stations.py   (writes lm/ (repo root)/stations.bin)"""
import bpy, sys, os, json, gzip, struct, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lmkit import *
from mathutils import Matrix, Vector

EM = []          # steam points of the model being built, in map axes and site-scale units

def em(x, y, z): EM.append([round(x / 1000, 4), round(z / 1000, 4), round(-y / 1000, 4)])

# ---------- small parts ----------
def bands(mk, x, y, z0, sx, sy, levels, th=14, proud=3, rz=0):
    for lv in levels: box(mk, x, y, z0 + lv, sx + proud * 2, sy + proud * 2, th, rz=rz)

def block(x, y, sx, sy, h, mk='clad', roof='roof', win=None, rz=0, bev=4):
    box(mk, x, y, 0, sx, sy, h, bev=bev, rz=rz)
    box(roof, x, y, h, sx * .97, sy * .97, 6, rz=rz)
    if win: bands('win', x, y, 0, sx, sy, win, rz=rz)

def hyper(x, y, rb=135, rt=88, h=640, n=28):
    """hyperboloid cooling tower with its dark ring of legs and an open top"""
    ht = h * .8; a = ht / math.sqrt((rb / rt) ** 2 - 1)
    prof = [(rt * math.sqrt(1 + ((h * k / 12 - ht) / a) ** 2), h * k / 12) for k in range(13)]
    lathe('tower', x, y, 0, prof, n)
    cyl('dark', x, y, 0, rb + 3, rb * .97, 22, n)
    rtop = prof[-1][0]
    cyl('dark', x, y, h - 2, rtop * .9, rtop * .9, 5, n)
    return h

def stack(x, y, r, h, mk='steel', rings=2, top='dark'):
    cyl(mk, x, y, 0, r * 1.15, r, h, 16)
    cyl(top, x, y, h - r * .7, r * 1.04, r * 1.04, r * .7, 16)
    for k in range(rings): cyl('steel', x, y, h * (.45 + .2 * k), r * 1.45, r * 1.45, 6, 16)

def tree(x, y, s=1.0, mk='tree'):
    cyl('trunk', x, y, 0, 7 * s, 6 * s, 30 * s, 6)
    ico(mk, x, y, 30 * s + 26 * s, 34 * s, 1, 1, 1.15)

def trees(pts, s=1.0):
    for i, (x, y) in enumerate(pts): tree(x, y, s * (.85 + .3 * ((i * 37) % 10) / 10), 'tree' if i % 3 else 'tree2')

def road(x1, y1, x2, y2, w=44):
    L = math.hypot(x2 - x1, y2 - y1); a = math.atan2(y2 - y1, x2 - x1)
    box('road', (x1 + x2) / 2, (y1 + y2) / 2, 0, L, w, 3, rz=a)
    n = int(L // 60)
    for i in range(0, n, 2):
        f = (i + .5) / n - .5
        box('line', (x1 + x2) / 2 + math.cos(a) * f * L, (y1 + y2) / 2 + math.sin(a) * f * L, 3, 22, 4, 1, rz=a)

def car(x, y, rz=0, mk='band'):
    box(mk, x, y, 2, 30, 15, 9, bev=3, rz=rz); box('glass', x, y, 10, 16, 13, 6, bev=2, rz=rz)

def carpark(x, y, cols, rows, rz=0):
    box('tarmac', x, y, 0, cols * 36 + 20, rows * 40 + 20, 3, rz=rz)
    ca, sa = math.cos(rz), math.sin(rz); C = ['band', 'white', 'red', 'dark', 'cladG', 'yellow', 'white']
    for i in range(cols):
        for j in range(rows):
            if (i * 7 + j * 3) % 5 == 0: continue
            u, v = (i - (cols - 1) / 2) * 36, (j - (rows - 1) / 2) * 40
            car(x + u * ca - v * sa, y + u * sa + v * ca, rz + math.pi / 2, C[(i + j * 2) % len(C)])

def switchyard(x, y, w, d, bays=4):
    box('gravel', x, y, 0, w, d, 3)
    for i in range(bays):
        bx = x - w / 2 + w * (i + .5) / bays
        for sy in (-1, 1): seg('steel', (bx, y + sy * d * .32, 3), (bx, y + sy * d * .32, 95), 6)
        seg('steel', (bx, y - d * .32, 95), (bx, y + d * .32, 95), 5)
        box('dark', bx, y, 3, w / bays * .45, d * .22, 34, bev=3)
        for k in range(3): cyl('white', bx - 12 + k * 12, y, 37, 2.5, 2.5, 22, 6)
    for sy in (-1, 1): seg('steel', (x - w / 2, y + sy * d * .32, 95), (x + w / 2, y + sy * d * .32, 95), 4)
    # fence
    for sx, sy, L, rz in ((0, -d / 2, w, 0), (0, d / 2, w, 0), (-w / 2, 0, d, math.pi / 2), (w / 2, 0, d, math.pi / 2)):
        box('steel', x + sx, y + sy, 0, L, 2, 14, rz=rz)

def transformer(x, y, rz=0):
    box('conc', x, y, 0, 70, 54, 6, rz=rz)
    box('dark', x, y, 6, 46, 30, 40, bev=3, rz=rz)
    for k in (-1, 1): box('dark', x + k * 30 * math.cos(rz), y + k * 30 * math.sin(rz), 10, 6, 30, 30, rz=rz)
    for k in range(3): cyl('white', x - 14 + k * 14, y, 46, 3, 3, 18, 6)

def tower_crane(x, y, h, jib, rz, mk='yellow'):
    for sx in (-1, 1):
        for sy in (-1, 1): seg(mk, (x + sx * 9, y + sy * 9, 0), (x + sx * 9, y + sy * 9, h), 3)
    for k in range(int(h // 40)):
        z = k * 40; seg(mk, (x - 9, y - 9, z), (x + 9, y + 9, z + 40), 2); seg(mk, (x + 9, y - 9, z), (x - 9, y + 9, z + 40), 2)
    ca, sa = math.cos(rz), math.sin(rz)
    seg(mk, (x - ca * jib * .3, y - sa * jib * .3, h + 6), (x + ca * jib, y + sa * jib, h + 6), 8, 6)
    seg(mk, (x, y, h + 6), (x, y, h + 36), 5)
    seg('steel', (x, y, h + 36), (x + ca * jib, y + sa * jib, h + 8), 1.5)
    seg('steel', (x, y, h + 36), (x - ca * jib * .3, y - sa * jib * .3, h + 8), 1.5)
    box('conc', x - ca * jib * .27, y - sa * jib * .27, h - 8, 24, 20, 16, rz=rz)
    box('white', x + ca * 14, y + sa * 14, h - 14, 14, 14, 14, rz=rz)
    seg('steel', (x + ca * jib * .7, y + sa * jib * .7, h + 4), (x + ca * jib * .7, y + sa * jib * .7, h * .45), 1.2)

def cabins(x, y, n, rz=0, tiers=2):
    ca, sa = math.cos(rz), math.sin(rz)
    for t in range(tiers):
        for i in range(n):
            u = (i - (n - 1) / 2) * 52
            box('white' if (i + t) % 3 else 'cladB', x + u * ca, y + u * sa, t * 26, 48, 22, 25, bev=2, rz=rz)
            box('win', x + u * ca - sa * 11.5, y + u * sa + ca * 11.5, t * 26 + 10, 30, 1.5, 7, rz=rz)

def fuel_ring(x, y, z, r, h, n=32):
    """the band in the station's fuel colour (material 'fuel': the map paints it from the key)"""
    cyl('fuel', x, y, z, r, r, h, n)

def dome_store(x, y, r):
    cyl('conc', x, y, 0, r, r, 36, 32)
    sph('pellet', Matrix.Translation((x, y, 36)), r, 32, 12, 1, 1, .85)

def ground(w, d):
    """thin pale pad that hides the old plot's inner roads under the new layout"""
    box('conc', 0, 0, 0, w, d, 2)

# ---------- Drax: twelve cooling towers, boiler house, turbine hall, chimney, biomass domes, pellet trains ----------
def drax():
    reset(); EM.clear()
    trees([(-1300, -960), (-1180, -990), (1290, -980), (1300, -700), (-1300, 300), (-1300, 120), (1300, 980), (40, -990)])
    # twelve towers in two rows of six at the back
    for r_, ty in enumerate((560, 870)):
        for i in range(6):
            tx = -1225 + i * 290; h = hyper(tx, ty, 132, 86, 620 if (i + r_) % 2 else 640)
            if (i + r_) % 2 == 0: em(tx, ty, h)
    # boiler house: four tall bays, dark cladding with glazed bands and roof plant
    for k in range(4):
        bx = -1060 + k * 330
        box('cladB', bx, 265, 0, 300, 230, 560, bev=6)
        bands('win', bx, 265, 0, 300, 230, (150, 300, 450), th=16)
        box('roof', bx, 265, 560, 290, 220, 8)
        box('clad', bx + 60, 300, 568, 90, 90, 60, bev=4)
    box('dark', -565, 265, 0, 1320, 236, 18)
    # flue gas plant and absorbers between the boiler house and the chimney
    for k in range(4): cyl('clad', -1000 + k * 330, 400, 0, 46, 46, 260, 20); cyl('roof', -1000 + k * 330, 400, 260, 48, 30, 30, 20)
    tube('steel', [(-1000, 400, 240), (-1000, 400, 300), (330, 400, 300), (330, 330, 300)], 14, 8)
    # turbine hall in front: long and lower, with a curved roof and a glazed strip
    box('clad', -565, 40, 0, 1320, 210, 290, bev=6)
    prism('roof', [(-105, 0), (105, 0), (105, 10), (0, 38), (-105, 10)], 1320, Matrix.Translation((-565, 40, 290)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
    bands('win', -565, 40, 0, 1320, 210, (200,), th=26)
    for k in range(8): box('clad', -1180 + k * 176, -68, 0, 18, 8, 290)
    # chimney (259 m in real life)
    stack(330, 300, 75, 1500, 'conc', 3); fuel_ring(330, 300, 1180, 84, 130, 24)
    # four biomass domes (white in real life; tinted a pale pellet cream here to say what's inside) fed by conveyor galleries, with a transfer tower
    for dx in (780, 1130):
        for dy in (380, 720): dome_store(dx, dy, 160)
    box('clad', 955, 550, 0, 70, 70, 260, bev=4)
    for dx in (780, 1130):
        for dy in (380, 720): seg('clad', (dx + (955 - dx) * .55, dy + (550 - dy) * .55, 175), (955, 550, 250), 26, 22)
    seg('clad', (955, 550, 230), (180, 320, 470), 34, 30)
    for k in range(5):
        f = (k + .5) / 5; seg('steel', (955 + (180 - 955) * f, 550 + (320 - 550) * f, 0), (955 + (180 - 955) * f, 550 + (320 - 550) * f, 230 + 240 * f), 8)
    # rail unloading shed and a pellet train on the siding along the front
    box('cladG', 700, -560, 0, 300, 120, 140, bev=4); box('roof', 700, -560, 140, 300, 126, 8)
    for sx in (-1, 1): box('dark', 0, -560 + sx * 10, 0, 2500, 4, 4)
    for k in range(12):
        x = -1050 + k * 120
        if k == 0: box('yellow', x, -560, 4, 105, 32, 46, bev=5); box('glass', x - 44, -560, 34, 8, 30, 12)
        else: box('cladG', x, -560, 4, 108, 30, 38, bev=6); box('roof', x, -560, 42, 100, 26, 6)
    # switchyard, transformers, offices and car park at the front
    switchyard(-930, -300, 460, 220, 5)
    for k in range(4): transformer(-1060 + k * 330, -120)
    block(220, -330, 300, 140, 110, 'white', 'roof', (40, 80)); carpark(220, -470, 8, 2)
    road(-1330, -430, 1330, -430, 50); road(480, -430, 480, 140, 44); road(-200, -430, -200, -80, 40)
    return export(.001)

# ---------- Sizewell B: the white dome, turbine hall, stack, and the old Sizewell A blocks behind ----------
def sizewell():
    reset(); EM.clear()
    ground(1950, 1550)
    rx, ry = -170, 150
    cyl('conc', rx, ry, 0, 305, 300, 330, 40)
    cyl('dark', rx, ry, 326, 306, 306, 8, 40)
    fuel_ring(rx, ry, 262, 309, 44, 40)
    sph('domeW', Matrix.Translation((rx, ry, 334)), 300, 40, 16, 1, 1, .92)
    for k in range(8):
        a = k * math.pi / 4; box('conc2', rx + math.cos(a) * 304, ry + math.sin(a) * 304, 0, 14, 14, 330, rz=a)
    # auxiliary, fuel and control buildings round the reactor
    block(rx - 30, ry - 380, 420, 190, 230, 'clad', 'roof', (90, 170))
    block(rx - 440, ry + 20, 200, 360, 260, 'white', 'roof', (80, 150, 220))
    block(rx + 380, ry - 300, 220, 160, 170, 'cladB', 'roof', (80,))
    stack(rx + 300, ry + 260, 26, 760, 'white', 2, 'red')
    # turbine hall: long, flat-roofed, blue-grey
    box('cladB', 520, 120, 0, 720, 300, 330, bev=6); box('roof', 520, 120, 330, 710, 290, 8)
    bands('win', 520, 120, 0, 720, 300, (240,), th=24)
    for k in range(9): box('cladB', 190 + k * 82, -32, 0, 16, 6, 330)
    tube('steel', [(rx + 150, ry - 120, 180), (160, 40, 180)], 18, 8)
    # Sizewell A (closed): two big reactor blocks joined by a long hall
    box('conc2', -470, 620, 0, 820, 210, 240, bev=5); box('roof', -470, 620, 240, 810, 200, 6)
    for x in (-720, -240):
        box('conc2', x, 620, 0, 250, 250, 470, bev=6); box('roof', x, 620, 470, 240, 240, 8)
        bands('dark', x, 620, 0, 250, 250, (300, 390), th=10)
    block(330, 640, 420, 170, 160, 'clad', 'roof', (90,))
    # switchyard, offices, car park, trees, roads
    switchyard(560, -470, 520, 240, 5)
    for k in range(3): transformer(380 + k * 170, -230)
    block(-560, -500, 320, 150, 120, 'white', 'roof', (45, 85)); carpark(-560, -650, 8, 2)
    road(-960, -380, 960, -380, 50); road(-100, -380, -100, -150, 40); road(900, -380, 900, 760, 44)
    trees([(-930, -720), (-930, 0), (-930, 300), (930, -730), (60, -720), (-260, -730), (940, 520)])
    return export(.001)

# ---------- Hinkley Point C: two EPR reactors going up, the giant ring crane, tower cranes, site cabins ----------
def hinkley():
    reset(); EM.clear()
    # gravel only where the work is; the rest of the plot stays grass
    box('gravel', -110, 200, 0, 1330, 960, 3); box('gravel', 640, 400, 0, 420, 560, 3); box('gravel', -40, -500, 0, 1840, 110, 3)
    # both reactor buildings are up and domed (unit 2's dome was lifted on in July 2025); unit 2 still wears its scaffold
    for ux, built in ((-430, 1), (180, 0)):
        h = 400
        cyl('conc', ux, 260, 3, 255, 250, h, 40)
        sph('dome', Matrix.Translation((ux, 260, 3 + h)), 250, 40, 14, 1, 1, .8)
        fuel_ring(ux, 260, 330, 259, 40, 40)
        if not built:
            for k in range(16):
                a = k * math.pi / 8; seg('steel', (ux + math.cos(a) * 268, 260 + math.sin(a) * 268, 3), (ux + math.cos(a) * 268, 260 + math.sin(a) * 268, h + 40), 4)
            for z in (130, 250, 405): tube('steel', [(ux + math.cos(k * math.pi / 8) * 268, 260 + math.sin(k * math.pi / 8) * 268, z) for k in range(17)], 2.5, 4)
        # square safeguard buildings round each reactor
        for dx, dy, w, d, hh in ((-330, 0, 160, 300, 210), (330, 0, 160, 300, 180), (0, -330, 300, 150, 160)):
            box('conc' if built else 'ghost', ux + dx, 260 + dy, 3, w, d, hh, bev=4)
            if not built:
                for k in range(3): seg('steel', (ux + dx - w / 2 + k * w / 2, 260 + dy - d / 2, hh), (ux + dx - w / 2 + k * w / 2, 260 + dy - d / 2, hh + 70), 4)
    # car parks, grass and young trees on the land side
    for cy in (-300, -200): carpark(-760, cy, 7, 2)
    carpark(480, -270, 6, 2); carpark(480, -370, 6, 2)
    trees([(-930, -330), (-930, -180), (-930, -60), (-560, -390), (300, -400), (900, -60), (900, 60), (900, -420), (-900, 420), (-900, 300)])
    # the big ring crane between the units
    ring('red', circ(330, 40, 0, 0), circ(300, 40, 0, 0), 26, Matrix.Translation((-125, 620, 16)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    box('white', -125, 620, 16, 240, 120, 120, bev=6)
    seg('red', (-125, 620, 130), (-125, 300, 1100), 34, 26)
    seg('red', (-125, 620, 130), (-125, 820, 520), 26, 20)
    seg('steel', (-125, 300, 1100), (-125, 820, 520), 3)
    seg('steel', (-125, 300, 1100), (-125, 260, 560), 2)
    # turbine halls as steel frames
    for ux in (-430, 180):
        for i in range(6):
            for j in range(3):
                x, y = ux - 250 + i * 100, -230 + j * 110
                seg('steel', (x, y, 3), (x, y, 240), 9)
            seg('steel', (ux - 250 + i * 100, -230, 240), (ux - 250 + i * 100, -10, 240), 7)
        for j in range(3): seg('steel', (ux - 250, -230 + j * 110, 240), (ux + 250, -230 + j * 110, 240), 7)
        box('ghost', ux, -120, 3, 520, 240, 70)
    # tower cranes, a concrete batching plant, cabins, spoil heaps, trucks
    for x, y, h, j, rz in ((-760, 560, 720, 380, -.4), (-80, -470, 640, 420, 2.4), (520, 260, 700, 380, 3.5), (740, 180, 560, 300, 1.2)):
        tower_crane(x, y, h, j, rz)
    for k in range(3): cyl('white', 650 + k * 75, 620, 3, 32, 32, 230, 16); pyr('white', 650 + k * 75, 620, 233, 64, 4, 30)
    box('clad', 725, 520, 3, 220, 70, 120, bev=4)
    cabins(-560, -640, 7, 0, 2); cabins(560, -660, 5, 0, 3)
    for x, y, r in ((-870, 150, 100), (860, 700, 90), (-880, 600, 80)): cyl('rubble', x, y, 3, r, r * .25, r * .55, 10)
    for k in range(6): box('yellow', -300 + k * 90, -700, 3, 60, 26, 26, bev=4); box('dark', -330 + k * 90, -700, 3, 18, 24, 34, bev=3)
    road(-960, -560, 960, -560, 60); road(0, -560, 0, 60, 50)
    return export(.001)

# ---------- Pembroke: five gas turbine units in a row, boilers, stacks, seawater forebay ----------
def pembroke():
    reset(); EM.clear()
    ground(1850, 1650)
    # long turbine hall with a gently curved roof and a glazed band
    box('cladB', 0, -30, 0, 1640, 240, 290, bev=6)
    prism('roof', [(-120, 0), (120, 0), (120, 10), (0, 34), (-120, 10)], 1640, Matrix.Translation((0, -30, 290)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
    bands('win', 0, -30, 0, 1640, 240, (215,), th=24)
    for k in range(11): box('cladB', -800 + k * 160, -152, 0, 16, 6, 290)
    for k in range(5):
        x = -660 + k * 330
        # air intake house on the roof, boiler (HRSG) behind with its duct, stack at the back
        box('white', x, 40, 290, 170, 110, 90, bev=4)
        for j in range(5): box('dark', x - 60 + j * 30, -16, 300, 18, 2, 70)
        box('clad', x, 330, 0, 250, 360, 450, bev=6); box('roof', x, 330, 450, 245, 355, 8)
        box('dark', x, 330, 240, 254, 364, 16)
        for j in range(3): box('steel', x - 126, 200 + j * 120, 60, 4, 30, 380)
        box('steel', x, 135, 120, 170, 60, 120, bev=4)
        stack(x, 610, 40, 1000, 'steel', 2); fuel_ring(x, 610, 790, 47, 90, 20)
        em(x, 610, 1000)
        transformer(x, -260)
        box('conc', x + 165, -255, 0, 12, 60, 70)
    # pipe racks, gas reception and tanks, admin, switchyard, seawater forebay
    for k in range(3): tube('steel', [(-880, 780 - k * 18, 60 + k * 14), (880, 780 - k * 18, 60 + k * 14)], 7, 6)
    for k in range(6): seg('steel', (-800 + k * 320, 780, 0), (-800 + k * 320, 780, 100), 6)
    for x in (760, 860): cyl('white', x, -560, 0, 45, 45, 80, 20); sph('white', Matrix.Translation((x, -560, 80)), 45, 20, 6, 1, 1, .35)
    switchyard(-560, -560, 520, 240, 5)
    block(260, -600, 300, 130, 110, 'white', 'roof', (40, 80)); carpark(260, -740, 7, 2)
    box('conc', 600, -400, 0, 380, 140, 10); box('pond', 600, -400, 10, 350, 110, 2)
    road(-920, -410, 400, -410, 50); road(-920, -410, -920, 800, 44); road(120, -410, 120, -160, 40)
    trees([(-900, -800), (-760, -800), (900, -800), (900, 120), (900, 400), (-900, 600), (500, -800)])
    return export(.001)

# ---------- Dinorwig: the slate-quarried mountain with a reservoir on top and the lake at its foot ----------
def dinorwig():
    reset(); EM.clear()
    # mountain (Elidir Fawr): rounded outlines narrowing and leaning back as they rise, slightly lumpy
    S = [(0, 860, .66, 0, 200), (110, 790, .63, 10, 230), (230, 680, .6, 30, 270), (340, 560, .58, 50, 310), (430, 450, .58, 60, 340), (480, 380, .6, 60, 350)]
    lump = lambda k, z: 1 + .05 * math.sin(k * 1.7 + z * .01) + .03 * math.sin(k * 4.1)
    secs = [(z, [(cx + r * lump(k, z) * math.cos(2 * math.pi * k / 40), cy + r * sy * lump(k, z) * math.sin(2 * math.pi * k / 40)) for k in range(40)]) for z, r, sy, cx, cy in S]
    # the top is hollowed into a crater, so the upper reservoir sits deep inside its rim
    for z, r, sy in ((484, 345, .6), (430, 300, .6)): secs.append((z, circ(r, 40, 60, 355, 1, sy)))
    loft('hill', secs)
    def front(x, z):
        for (z0, r0, s0, c0, y0), (z1, r1, s1, c1, y1) in zip(S, S[1:]):
            if z0 <= z <= z1:
                f = (z - z0) / (z1 - z0); r = r0 + (r1 - r0) * f; sy = s0 + (s1 - s0) * f; cx = c0 + (c1 - c0) * f; cy = y0 + (y1 - y0) * f
                u = max(-.99, min(.99, (x - cx) / r)); return cy - r * sy * math.sqrt(1 - u * u)
        return 0
    # quarry: a staircase of grey slate galleries standing out from the lake-facing slope, with spoil tips below
    for i in range(8):
        z = 30 + i * 52; w = 640 - i * 50; x = -170 + i * 10
        yf = min(front(x - w / 2 + 60, z), front(x + w / 2 - 60, z)) - 55
        box('ruin', x, yf + 130, 0, w, 260, z, bev=5)
        box('dark', x, yf - 1, z - 14, w - 10, 4, 14)
        box('conc2', x, yf + 2, z - 3, w * .9, 6, 3)
    for x, y, r in ((-660, -330, 120), (-540, -420, 90), (230, -380, 100), (-760, -150, 80)): cyl('rubble', x, y, 0, r, r * .3, r * .55, 12)
    # upper reservoir (Marchlyn Mawr) on top, held by a rockfill dam
    pool = lambda r, sy, x, y, z: [('shore', z, r), ('pondE', z + 3, r * .95), ('deep', z + 6, r * .8)]
    for mk, z, r in pool(328, .6, 60, 355, 452): loft(mk, [(z - 6, circ(r, 36, 60, 355, 1, .6)), (z, circ(r, 36, 60, 355, 1, .6))])
    box('conc2', 60, 142, 440, 460, 34, 54, bev=6)
    cyl('conc', -190, 400, 440, 20, 20, 70, 12); cyl('fuel', -190, 400, 492, 23, 23, 12, 12)
    # lower lake (Llyn Peris) along the front, the tunnel portal and the surface buildings
    for mk, z, r in (('shore', 4, 600), ('pondE', 7, 575), ('deep', 10, 500)): loft(mk, [(0, circ(r, 40, 120, -640, 1, .27)), (z, circ(r, 40, 120, -640, 1, .27))])
    prism('conc', arch(120, 130, 70, 6), 60, Matrix.Translation((60, front(60, 60) - 20, 0)))
    prism('fuel', arch(104, 118, 63, 6), 61, Matrix.Translation((60, front(60, 60) - 22, 0)))
    prism('dark', arch(84, 104, 56, 6), 62, Matrix.Translation((60, front(60, 60) - 24, 0)))
    block(330, -470, 180, 90, 90, 'white', 'roof', (40,)); box('fuel', 330, -470, 66, 184, 94, 14)
    block(-660, -760, 220, 110, 80, 'brick', 'roof', (35,))
    switchyard(640, -300, 300, 180, 3)
    road(-900, -820, 900, -820, 44); road(330, -820, 330, -515, 40); road(60, -515, 330, -515, 36)
    trees([(-860, -600), (-820, -480), (820, -620), (870, -120), (760, 60), (-880, 120), (500, -820), (-300, -830)])
    return export(.001)

MODELS = ['drax', 'sizewell', 'hinkley', 'pembroke', 'dinorwig']

def pack():
    head, words = {}, []
    for key in MODELS:
        t = time.time()
        d, tris = globals()[key]()
        head[key] = {'bb': d['bb'], 'p': d['p'], 'o': len(words), 'n': len(d['w']), 'em': list(EM)}
        words += d['w']
        print(f'{key:10s} {tris:7d} tris  {time.time()-t:5.1f}s')
    hj = json.dumps(head, separators=(',', ':')).encode()
    raw = struct.pack('<I', len(hj)) + hj + bytes(w >> 8 for w in words) + bytes(w & 255 for w in words)
    out = os.path.join(HERE, '..', '..', '..', 'lm'); os.makedirs(out, exist_ok=True)
    z = gzip.compress(raw, 9, mtime=0)
    open(os.path.join(out, 'stations.bin'), 'wb').write(z)
    print('stations raw', len(raw), 'packed', len(z))

if __name__ == '__main__': pack()
