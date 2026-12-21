"""Elizabeth Tower (Big Ben), about 110 m tall here, scaled to the map's 0.06-wide clock tower."""
import math
from mathutils import Matrix
from lmkit import *

S = 'honey'  # Westminster's honey-coloured limestone
def build():
    reset()
    # ---- plinth and shaft ----
    box(S, 0, 0, 0, 14.2, 14.2, 1.6, .25)
    box(S, 0, 0, 1.6, 13.2, 13.2, 1.4, .2)
    box(S, 0, 0, 3, 11.0, 11.0, 51, .1)
    for sx in (-1, 1):
        for sy in (-1, 1):  # corner buttresses that step in twice on the way up
            box(S, sx * 5.4, sy * 5.4, 3, 2.6, 2.6, 18, .15)
            box(S, sx * 5.4, sy * 5.4, 21, 2.4, 2.4, 17, .15)
            box(S, sx * 5.4, sy * 5.4, 38, 2.25, 2.25, 16, .15)
            for z in (21, 38): pyr(S, sx * 5.4, sy * 5.4, z - .6, 2.75, 2.4, .6)
    rows = [5, 11.6, 18.2, 24.8, 31.4, 38, 44.6]
    for fx, fy, rz in faces4(5.5):
        M0 = face_M(fx, fy, 0, rz)
        for z in rows + [51.2]:  # string courses
            box_M(S, M0 @ Matrix.Translation((0, .18, z - .45)), 8.6, .5, .4)
        for i, z in enumerate(rows):
            for u in (-2.05, 2.05):
                M = M0 @ Matrix.Translation((u, 0, z + .5))
                window(S, 'dark', M, 2.5, 5.0 if i else 4.6, proud=.32, inset=.42)
                box_M(S, M @ Matrix.Translation((0, .14, .4)), .16, .2, 3.6)  # mullion
            box_M(S, M0 @ Matrix.Translation((0, .2, z + .2)), .5, .45, 5.6)  # central pier between bays
        # small lit stair windows on the buttress faces
    # ---- corbelled cornice and clock stage ----
    pyr(S, 0, 0, 52.6, 11.6, 13.4, 1.6)
    box(S, 0, 0, 54.2, 13.4, 13.4, .9, .15)
    box(S, 0, 0, 55.1, 12.4, 12.4, 13.4, .12)
    for fx, fy, rz in faces4(6.2):
        M0 = face_M(fx, fy, 0, rz)
        cz = 62.4
        box_M('gold', M0 @ Matrix.Translation((0, .1, 56.2)), 9.6, .2, 9.6)          # gilded square frame
        box_M(S, M0 @ Matrix.Translation((0, .2, 56.6)), 8.8, .2, 8.8)
        disc('gold', M0 @ Matrix.Translation((0, .55, cz)), 4.15, .3, 32, 3.55)
        disc('dial', M0 @ Matrix.Translation((0, .42, cz)), 3.6, .12, 32)
        disc('dark', M0 @ Matrix.Translation((0, .5, cz)), 3.25, .08, 32, 3.0)
        for k in range(12):  # hour marks and the cast-iron tracery spokes
            a = k * math.pi / 6
            box_M('dark', M0 @ Matrix.Translation((math.cos(a) * 2.45, .52, cz + math.sin(a) * 2.45)) @ Matrix.Rotation(math.pi / 2 - a, 4, 'Y'), .22, .1, .55)
            box_M('dark', M0 @ Matrix.Translation((math.cos(a) * .95, .48, cz + math.sin(a) * .95)) @ Matrix.Rotation(math.pi / 2 - a, 4, 'Y'), .08, .06, 1.5)
        disc('dark', M0 @ Matrix.Translation((0, .48, cz)), 1.0, .06, 16, .8)
        box_M('dark', M0 @ Matrix.Translation((0, .62, cz)) @ Matrix.Rotation(-.9, 4, 'Y'), .26, .08, 2.0)   # hour hand
        box_M('dark', M0 @ Matrix.Translation((0, .68, cz)) @ Matrix.Rotation(2.5, 4, 'Y'), .18, .08, 3.0)   # minute hand
        disc('gold', M0 @ Matrix.Translation((0, .72, cz)), .3, .1, 10)
        for sx in (-1, 1):  # gilded spandrels in the frame corners
            for sz in (-1, 1):
                box_M('gold', M0 @ Matrix.Translation((sx * 3.7, .3, cz + sz * 3.7 - .6)), 1.2, .14, 1.2)
        for k in range(7):  # arcade under the cornice
            window(S, 'dark', M0 @ Matrix.Translation((-4.5 + k * 1.5, 0, 66.6)), 1.1, 1.9, proud=.2, inset=.2)
        box_M('gold', M0 @ Matrix.Translation((0, .15, 55.5)), 10.5, .2, .45)  # inscription band
    for sx in (-1, 1):
        for sy in (-1, 1):  # octagonal corner shafts with crocketed pinnacles
            x, y = sx * 6.15, sy * 6.15
            cyl(S, x, y, 54.2, .95, .95, 17.5, 8)
            for z in (58, 63, 68): cyl(S, x, y, z, 1.1, 1.1, .35, 8)
            cyl(S, x, y, 71.7, 1.15, 1.15, .5, 8)
            cyl(S, x, y, 72.2, .85, 0, 4.2, 8)
            cyl('gold', x, y, 76.2, .16, .02, 1.3, 4)
    # ---- balcony and belfry ----
    box(S, 0, 0, 68.5, 13.6, 13.6, 1.0, .15)
    for fx, fy, rz in faces4(6.6):
        M0 = face_M(fx, fy, 0, rz)
        for k in range(11):
            box_M(S, M0 @ Matrix.Translation((-5.5 + k * 1.1, -.15, 69.5)), .35, .35, 1.2)
        box_M(S, M0 @ Matrix.Translation((0, -.15, 70.7)), 12.6, .5, .35)
    box(S, 0, 0, 69.5, 11.2, 11.2, 10.8, .12)
    for fx, fy, rz in faces4(5.6):
        M0 = face_M(fx, fy, 0, rz)
        for u in (-3.2, 0, 3.2):
            M = M0 @ Matrix.Translation((u, 0, 71.2))
            window(S, 'dark', M, 2.6, 7.4, proud=.35, inset=.38)
            for k in range(6): box_M('lead', M @ Matrix.Translation((0, .2, .8 + k * .85)) @ Matrix.Rotation(-.5, 4, 'X'), 1.7, .08, .5)
        for u in (-1.6, 1.6): box_M('gold', M0 @ Matrix.Translation((u, .2, 71.2)), .22, .22, 6.4)
        box_M('gold', M0 @ Matrix.Translation((0, .25, 79.4)), 11.6, .2, .3)
    box(S, 0, 0, 80.3, 12.4, 12.4, .9, .15)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 5.7, sy * 5.7
            cyl(S, x, y, 69.5, .75, .75, 13.2, 8)
            cyl(S, x, y, 82.7, .7, 0, 3.6, 8)
            cyl('gold', x, y, 86.3, .14, .02, 1.1, 4)
    # ---- cast-iron spire roof with gilded ribs, dormers, lantern and finial ----
    R = 'slate'
    pyr(R, 0, 0, 81.2, 11.4, 3.4, 14.8)
    hw = lambda z: (11.4 - (11.4 - 3.4) * (z - 81.2) / 14.8) / 2
    for sx in (-1, 1):
        for sy in (-1, 1):
            seg('gold', (sx * 5.7, sy * 5.7, 81.2), (sx * 1.7, sy * 1.7, 96.0), .3)
    for k in range(28):  # iron cresting round the roof foot
        t = k / 28 * 4; side = int(t); f = t - side
        p = [(-5.9 + 11.8 * f, -5.9), (5.9, -5.9 + 11.8 * f), (5.9 - 11.8 * f, 5.9), (-5.9, 5.9 - 11.8 * f)][side]
        cyl('gold', p[0], p[1], 81.2, .1, .02, .9, 4)
    for fx, fy, rz in faces4(1):
        for z, us, w in ((83.2, (-2.4, 2.4), 2.0), (88.4, (0,), 1.8)):
            for u in us:
                d = hw(z + 1.2) + .5
                M = face_M(fx * d, fy * d, z, rz) @ Matrix.Translation((u, 0, 0))
                box_M(R, M @ Matrix.Translation((0, -.6, 0)), w, 1.8, 2.4)
                prism(R, [(-w / 2 - .15, 0), (w / 2 + .15, 0), (0, 1.5)], 1.9, M @ Matrix.Translation((0, -.6, 2.4)))
                window('gold', 'win', M @ Matrix.Translation((0, .3, .3)), w * .62, 1.9, proud=.12, inset=.18)
                box_M('gold', M @ Matrix.Translation((0, .25, 3.9)), .12, .12, .8)
    box('gold', 0, 0, 95.6, 3.8, 3.8, .45)
    cyl(R, 0, 0, 96.05, 1.6, 1.6, .5, 8)
    cyl('glz', 0, 0, 96.5, 1.35, 1.35, 3.0, 8)   # the Ayrton light, lit when Parliament sits
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        box('gold', math.cos(a) * 1.4, math.sin(a) * 1.4, 96.5, .2, .2, 3.0, 0, a)
    cyl(R, 0, 0, 99.5, 1.7, 1.7, .4, 8)
    lathe(R, 0, 0, 99.9, [(1.5, 0), (1.05, 1.2), (.75, 3.5), (.4, 6.5), (.12, 9.2), (0, 9.3)], 8)
    for z, r in ((101.1, 1.12), (103.5, .8), (106.4, .48)): cyl('gold', 0, 0, z, r, r, .3, 8)
    lathe('gold', 0, 0, 108.9, [(.12, 0), (.42, .45), (.36, .85), (.1, 1.1), (.08, 2.2), (0, 2.25)], 8)
    box('gold', 0, 0, 110.4, .9, .12, .12)
    return export(.06 / 12)
