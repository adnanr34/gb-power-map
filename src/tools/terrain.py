"""Build parts/hmap.js: a height/land grid for GB + Ireland in map units.

Sources (downloaded to a scratch folder given as argv[1]):
  - Natural Earth 10m admin-0 map units + lakes (coastlines, NI border, loughs/lochs)
  - AWS Terrain Tiles (terrarium PNG, zoom 7) for elevation and bathymetry
One byte per cell:  0..63 sea (63 = shallow, 0 = ~250 m deep)
                   64..95 coast cell, value = land coverage 0..1
                   96..255 land, elevation e = ((v-96)/159)^2 * 1345 m
"""
import sys, os, json, math, io, base64, urllib.request
import numpy as np
from PIL import Image, ImageDraw

DL = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'parts', 'hmap.js')
LON0, LAT0 = -2.5, 55
KX = 111.32 * math.cos(55 * math.pi / 180) / 10
KZ = 11.132
P = lambda lon, lat: ((lon - LON0) * KX, -(lat - LAT0) * KZ)
ST = 0.25
X0, X1 = P(-11.2, 0)[0], P(3.2, 0)[0]
Z0, Z1 = P(0, 61.0)[1], P(0, 49.85)[1]
W = int((X1 - X0) / ST) + 1
H = int((Z1 - Z0) / ST) + 1
SS = 4  # supersampling for coverage and elevation averaging
print('grid', W, H)

# ---------- land coverage ----------
mu = json.load(open(os.path.join(DL, 'ne_10m_admin_0_map_units.geojson')))
KEEP = {'England', 'Scotland', 'Wales', 'N. Ireland', 'Ireland', 'Isle of Man'}
polys = {}
for f in mu['features']:
    n = f['properties'].get('NAME')
    if n in KEEP:
        g = f['geometry']
        polys[n] = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]

def to_px(lon, lat, s):
    x, z = P(lon, lat)
    return ((x - X0) / ST * s + s / 2, (z - Z0) / ST * s + s / 2)

img = Image.new('L', (W * SS, H * SS), 0)
dr = ImageDraw.Draw(img)
for n, mp in polys.items():
    for poly in mp:
        dr.polygon([to_px(*p, SS) for p in poly[0]], fill=255)
        for hole in poly[1:]:
            dr.polygon([to_px(*p, SS) for p in hole], fill=0)
cov = np.asarray(img, dtype=np.float32).reshape(H, SS, W, SS).mean(axis=(1, 3)) / 255

# ---------- elevation from terrarium tiles ----------
Z = 7
def tile_xy(lon, lat):
    n = 2 ** Z
    return ((lon + 180) / 360 * n,
            (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
tx0, ty0 = map(int, tile_xy(-11.2, 61.3)); tx1, ty1 = map(int, tile_xy(3.4, 49.5))
mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
cache = os.path.join(DL, 'tiles'); os.makedirs(cache, exist_ok=True)
for ty in range(ty0, ty1 + 1):
    for tx in range(tx0, tx1 + 1):
        fn = os.path.join(cache, f'{Z}_{tx}_{ty}.png')
        if not os.path.exists(fn):
            url = f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png'
            open(fn, 'wb').write(urllib.request.urlopen(url, timeout=60).read())
        a = np.asarray(Image.open(fn).convert('RGB'), np.float32)
        h = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = h

# sample at supersampled grid centres (bilinear), then box-average
xs = X0 + (np.arange(W * SS) + .5) / SS * ST - ST / 2
zs = Z0 + (np.arange(H * SS) + .5) / SS * ST - ST / 2
lon = xs / KX + LON0
lat = LAT0 - zs / KZ
px = ((lon + 180) / 360 * 2 ** Z - tx0) * 256 - .5
py = ((1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / math.pi) / 2 * 2 ** Z - ty0) * 256 - .5
PX, PY = np.meshgrid(px, py)
x0 = np.clip(np.floor(PX).astype(int), 0, mosaic.shape[1] - 2); y0 = np.clip(np.floor(PY).astype(int), 0, mosaic.shape[0] - 2)
fx = PX - x0; fy = PY - y0
e = (mosaic[y0, x0] * (1 - fx) * (1 - fy) + mosaic[y0, x0 + 1] * fx * (1 - fy) +
     mosaic[y0 + 1, x0] * (1 - fx) * fy + mosaic[y0 + 1, x0 + 1] * fx * fy)
el = e.reshape(H, SS, W, SS)
land_mean = np.maximum(el, 0).mean(axis=(1, 3))
land_max = np.maximum(el, 0).max(axis=(1, 3))
elev = land_mean * .75 + land_max * .25          # keep summits a little
depth = np.maximum(-el, 0).mean(axis=(1, 3))

out = np.zeros((H, W), np.uint8)
depth = np.where(cov < .5, np.maximum(depth, 1.5), depth)
sea_v = 63 - np.clip(np.sqrt(depth / 400) * 63, 0, 63)
land_v = 96 + np.clip(np.sqrt(np.clip(elev, 0, 1345) / 1345) * 159, 1, 159)
coast_v = 64 + np.clip(cov * 31, 0, 31)
out[:] = np.round(sea_v)
c = (cov > .02) & (cov < .98)
out[c] = np.round(coast_v[c])
l = cov >= .98
out[l] = np.round(land_v[l])
print('land cells', l.sum(), 'coast', c.sum(), 'max elev', elev[l].max())

# ---------- lakes (simplified, lon/lat) ----------
def simplify(pts, tol):
    if len(pts) < 4: return pts
    a, b = np.array(pts[0]), np.array(pts[-1]); d = b - a; L = np.hypot(*d) or 1e-9
    dist = [abs(d[0] * (a[1] - p[1]) - d[1] * (a[0] - p[0])) / L for p in pts]
    i = int(np.argmax(dist))
    if dist[i] > tol: return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol)
    return [pts[0], pts[-1]]
lakes = []
for fn in ['ne_10m_lakes.geojson', 'ne_10m_lakes_europe.geojson']:
    for f in json.load(open(os.path.join(DL, fn)))['features']:
        g = f['geometry']; rings = [g['coordinates'][0]] if g['type'] == 'Polygon' else [p[0] for p in g['coordinates']]
        for r in rings:
            lo = sum(p[0] for p in r) / len(r); la = sum(p[1] for p in r) / len(r)
            if -11 < lo < 2.5 and 49.8 < la < 61:
                r = [tuple(p) for p in r[:-1]]; m = len(r) // 2
                s = simplify(r[:m + 1], .004)[:-1] + simplify(r[m:] + r[:1], .004)[:-1]
                if len(s) >= 4: lakes.append([round(v, 3) for p in s for v in p])

# ---------- Northern Ireland land border ----------
ire = set()
for poly in polys['Ireland']:
    for p in poly[0]: ire.add((round(p[0], 5), round(p[1], 5)))
runs = []
for poly in polys['N. Ireland']:
    ring = poly[0]; cur = []
    for p in ring + ring[:1]:
        if (round(p[0], 5), round(p[1], 5)) in ire: cur.append(p)
        else:
            if len(cur) > 3: runs.append(cur)
            cur = []
    if len(cur) > 3: runs.append(cur)
runs.sort(key=len, reverse=True)
border = [round(v, 3) for p in simplify([tuple(p) for p in runs[0]], .006) for v in p] if runs else []
print('lakes', len(lakes), 'border pts', len(border) // 2)

js = ('/* ---------- relief grid: Natural Earth coast + AWS Terrain Tiles elevation (see tools/terrain.py) ---------- */\n'
      f'const HM={{w:{W},h:{H},x0:{X0:.4f},z0:{Z0:.4f},st:{ST},d:"{base64.b64encode(out.tobytes()).decode()}"}};\n'
      f'const LAKES={json.dumps(lakes, separators=(",", ":"))};\n'
      f'const NI_BORDER={json.dumps(border, separators=(",", ":"))};\n')
open(OUT, 'w').write(js)
print('wrote', OUT, len(js))
