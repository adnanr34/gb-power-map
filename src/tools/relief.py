"""Bake the relief textures for the terrain mesh: terrain_n.jpg (world-space normals) and
terrain_c.jpg/.webp (painted colour with baked cavity shading), covering the same extent as HM.

Usage: python3 tools/relief.py <download-folder>   (needs the Natural Earth files there; fetches AWS terrarium z8 tiles)
The height mapping here must match rawY() in parts/terrain.js.
"""
import sys, os, json, math, re, urllib.request
import numpy as np
from PIL import Image, ImageDraw

DL = sys.argv[1]
ROOT = os.path.join(os.path.dirname(__file__), '..')
LON0, LAT0 = -2.5, 55
KX = 111.32 * math.cos(55 * math.pi / 180) / 10
KZ = 11.132
P = lambda lon, lat: ((lon - LON0) * KX, -(lat - LAT0) * KZ)

hm = open(os.path.join(ROOT, 'parts', 'hmap.js')).read()
m = re.search(r'w:(\d+),h:(\d+),x0:([-\d.]+),z0:([-\d.]+),st:([\d.]+)', hm)
W, H, X0, Z0, ST = int(m[1]), int(m[2]), float(m[3]), float(m[4]), float(m[5])
EX, EZ = (W - 1) * ST, (H - 1) * ST
TS = 0.075
TW, TH = int(round(EX / TS)), int(round(EZ / TS))
print('texture', TW, TH)
xs = X0 + (np.arange(TW) + .5) / TW * EX
zs = Z0 + (np.arange(TH) + .5) / TH * EZ

# ---------- shared height mapping (keep in step with terrain.js) ----------
def y_land(e): return .3 + 1.75 * (np.clip(e, 0, 1400) / 1000) ** .85
def y_sea(d): return -.12 - .85 * (np.clip(d, 0, 400) / 400) ** .55

# ---------- land coverage at texture resolution ----------
SS = 3
mu = json.load(open(os.path.join(DL, 'ne_10m_admin_0_map_units.geojson')))
KEEP = {'England', 'Scotland', 'Wales', 'N. Ireland', 'Ireland', 'Isle of Man'}
def px(lon, lat):
    x, z = P(lon, lat)
    return ((x - X0) / EX * TW * SS, (z - Z0) / EZ * TH * SS)
img = Image.new('L', (TW * SS, TH * SS), 0); dr = ImageDraw.Draw(img)
for f in mu['features']:
    if f['properties'].get('NAME') in KEEP:
        g = f['geometry']; mp = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in mp:
            dr.polygon([px(*p) for p in poly[0]], fill=255)
            for hole in poly[1:]: dr.polygon([px(*p) for p in hole], fill=0)
cov = np.asarray(img, np.float32).reshape(TH, SS, TW, SS).mean(axis=(1, 3)) / 255
lk = Image.new('L', (TW * SS, TH * SS), 0); dl = ImageDraw.Draw(lk)
for fn in ['ne_10m_lakes.geojson', 'ne_10m_lakes_europe.geojson']:
    for f in json.load(open(os.path.join(DL, fn)))['features']:
        g = f['geometry']; rings = [g['coordinates'][0]] if g['type'] == 'Polygon' else [p[0] for p in g['coordinates']]
        for r in rings:
            lo = sum(p[0] for p in r) / len(r); la = sum(p[1] for p in r) / len(r)
            if -11.5 < lo < 3.5 and 49.5 < la < 61.5: dl.polygon([px(*p) for p in r], fill=255)
lake = np.asarray(lk, np.float32).reshape(TH, SS, TW, SS).mean(axis=(1, 3)) / 255

# ---------- elevation (terrarium z8) ----------
Z = 8
def tile_xy(lon, lat):
    n = 2 ** Z
    return ((lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
lon_a = xs / KX + LON0; lat_a = LAT0 - zs / KZ
tx0, ty0 = map(int, tile_xy(lon_a.min() - .1, lat_a.max() + .1)); tx1, ty1 = map(int, tile_xy(lon_a.max() + .1, lat_a.min() - .1))
mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
cache = os.path.join(DL, 'tiles'); os.makedirs(cache, exist_ok=True)
for ty in range(ty0, ty1 + 1):
    for tx in range(tx0, tx1 + 1):
        fn = os.path.join(cache, f'{Z}_{tx}_{ty}.png')
        if not os.path.exists(fn):
            open(fn, 'wb').write(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png', timeout=60).read())
        a = np.asarray(Image.open(fn).convert('RGB'), np.float32)
        mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
mx = ((lon_a + 180) / 360 * 2 ** Z - tx0) * 256 - .5
my = ((1 - np.log(np.tan(np.radians(lat_a)) + 1 / np.cos(np.radians(lat_a))) / math.pi) / 2 * 2 ** Z - ty0) * 256 - .5
MX, MY = np.meshgrid(mx, my)
x0 = np.clip(np.floor(MX).astype(int), 0, mosaic.shape[1] - 2); y0 = np.clip(np.floor(MY).astype(int), 0, mosaic.shape[0] - 2)
fx, fy = MX - x0, MY - y0
el = (mosaic[y0, x0] * (1 - fx) * (1 - fy) + mosaic[y0, x0 + 1] * fx * (1 - fy) + mosaic[y0 + 1, x0] * (1 - fx) * fy + mosaic[y0 + 1, x0 + 1] * fx * fy)
e = np.maximum(el, 0); d = np.maximum(-el, 0)
d = np.where((cov < .5) & (el > 0), 35, d)               # land outside GB/IE (France etc.) reads as open sea

# ---------- helpers ----------
def blur(a, r):
    out = a.astype(np.float32)
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(out, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode='edge'), axis=ax)
            out = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
    return out
rng = np.random.default_rng(7)
def noise(scale):  # value noise with feature size `scale` map units
    gw, gh = int(EX / scale) + 3, int(EZ / scale) + 3
    return np.asarray(Image.fromarray(rng.random((gh, gw)).astype(np.float32)).resize((TW, TH), Image.BICUBIC), np.float32)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexc(h): return np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], np.float32) / 255
def mix(a, b, t): return a + (b - a) * t[..., None]

# ---------- height field and normals ----------
yl, ys = y_land(e), y_sea(d)
Y = cov * yl + (1 - cov) * ys
# the sea floor is smoothed so the sea reads as one calm surface; the land keeps its detail
yb = blur(np.where(cov < .5, Y, y_sea(3.)), 9); Y = np.where(cov < .5, yb, Y)
d = np.where(cov < .5, blur(d, 9), d)
Y = np.where(lake > .5, np.minimum(Y, blur(Y, 2)) - .03, Y)
gx = np.gradient(Y, TS, axis=1); gz = np.gradient(Y, TS, axis=0)
k = np.where(cov > .5, .72, .8)[...]                        # true relief on land, gentler on the sea floor (v0.14: calmer base map)
nx, nz, ny = -gx * k, -gz * k, np.ones_like(Y)
L = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / L, ny / L, nz / L
slope = 1 - (1 / np.sqrt(1 + gx * gx + gz * gz))

# ---------- colour (v0.14: soft cool greens, muted sandy hills, low contrast, so the grid stands out) ----------
n1, n2, n3 = noise(2.2), noise(.6), noise(.16)
nn = n1 * .5 + n2 * .3 + n3 * .2
c = mix(hexc(0x5f8656)[None, None], hexc(0x8ba36c)[None, None], np.clip(nn * 1.6 - .3, 0, 1))
c = mix(c, hexc(0x959a70)[None, None], sstep(150, 420, e))
c = mix(c, hexc(0x9a9080)[None, None], sstep(380, 720, e) * .85)
c = mix(c, hexc(0xa5a099)[None, None], sstep(700, 1000, e) * .9)
c = mix(c, hexc(0xa99c84)[None, None], sstep(.12, .42, slope) * (.35 + .65 * sstep(60, 400, e)) * (.75 + .5 * n2))
c = mix(c, hexc(0x8b7c69)[None, None], sstep(.4, .7, slope) * sstep(150, 600, e) * .7)
forest = sstep(.58, .66, n1 * .7 + n2 * .3) * (1 - sstep(.18, .3, slope)) * sstep(5, 30, e) * (1 - sstep(380, 520, e))
c = mix(c, hexc(0x456650)[None, None] * (.8 + .4 * n3[..., None]), forest * .85)
snow = sstep(880, 1120, e + n2 * 120) * (1 - sstep(.3, .55, slope))
c = mix(c, hexc(0xf2f1ec)[None, None], snow)
rim = sstep(.02, .3, cov) * (1 - sstep(.75, .98, cov)) * (1 - sstep(8, 25, e))
c = mix(c, hexc(0xd9ceb0)[None, None], rim)
# sea floor
sea = mix(hexc(0x8fc3c6)[None, None], hexc(0x5fabbd)[None, None], sstep(0, 12, d))
sea = mix(sea, hexc(0x3d8db0)[None, None], sstep(10, 70, d))
sea = mix(sea, hexc(0x2b6c9c)[None, None], sstep(60, 200, d))
sea = mix(sea, hexc(0x1f5285)[None, None], sstep(180, 600, d))
c = mix(sea, c, sstep(.35, .65, cov))
c = mix(c, hexc(0x3b82a8)[None, None], sstep(.3, .6, lake))
# baked cavity: ridges catch light, valleys and gullies go soft and dark
cav = Y - blur(Y, 6)
cav2 = Y - blur(Y, 2)
shade = np.where(cov > .5, np.clip(1 + cav * .7 + cav2 * 1.1, .72, 1.18), np.clip(1 + cav * .3, .94, 1.05))
c = c * shade[..., None]
# fade the sea to one deep blue towards the edges of the grid, matching the floor beyond it
XX, ZZ = np.meshgrid(xs, zs)
edge = sstep(.5, 24, np.minimum.reduce([XX - X0, X0 + EX - XX, ZZ - Z0, Z0 + EZ - ZZ])) 
ef = np.where(cov < .5, edge, 1.)
c = mix(hexc(0x265f91)[None, None], c, ef)
nx, nz = nx * ef, nz * ef; ny = np.sqrt(np.clip(1 - nx * nx - nz * nz, 0, 1))
c = np.clip(c * 255, 0, 255).astype(np.uint8)
Image.fromarray(c).save(os.path.join(ROOT, '..', 'terrain_c.jpg'), quality=88)
n = np.stack([(nx + 1) / 2, (nz + 1) / 2, ny], -1)
Image.fromarray(np.clip(n * 255, 0, 255).astype(np.uint8)).save(os.path.join(ROOT, '..', 'terrain_n.jpg'), quality=92)
Image.fromarray(c).save(os.path.join(ROOT, '..', 'terrain_c.webp'), quality=88, method=6)
for f in ('terrain_c.jpg', 'terrain_c.webp', 'terrain_n.jpg'): print(f, os.path.getsize(os.path.join(ROOT, '..', f)))
