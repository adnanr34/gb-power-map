"""Rebuild src/parts/placenames.js, the list of towns and cities people can search for or choose in the journey.
Source: OS Open Names (Open Government Licence), Great Britain only: download the CSV for "GB" from
https://api.os.uk/downloads/v1/products/OpenNames/downloads and run
    python3 src/tools/towns.py opname_csv_gb.zip          (needs: pip install pyproj)
Each entry is a name, then ~ and its Welsh, Gaelic or English twin if it has one, then * and an area where two places share a name,
then four characters: longitude and latitude in hundredths of a degree, base 36, counted from 9 W and 49 N. Biggest places first."""
import zipfile, csv, io, sys, os, re, collections
from pyproj import Transformer
HERE = os.path.dirname(os.path.abspath(__file__))
z = zipfile.ZipFile(sys.argv[1]); T = Transformer.from_crs(27700, 4326, always_xy=True)
rows = lambda n: csv.reader(io.TextIOWrapper(z.open(n), 'utf-8-sig'))
ix = {k: i for i, k in enumerate(next(rows('Doc/OS_Open_Names_Header.csv')))}
js = open(os.path.join(HERE, '../parts/data.js')).read(); i = js.index('const CITIES=')
have = re.findall(r"\['([^']+)',(-?[\d.]+),([\d.]+)", js[i:js.index('];', i)])
ALIAS = {'Stoke-on-Trent', 'Newcastle upon Tyne', 'Kingston upon Hull', 'Brighton and Hove', 'City of London', 'Westminster'}
TAIL = open(os.path.join(HERE, 'towns_tail.js')).read()
P = []
for n in z.namelist():
    if not re.match(r'Data/.+\.csv$', n): continue
    for r in rows(n):
        g = lambda k: r[ix[k]].strip()
        if g('LOCAL_TYPE') not in ('City', 'Town'): continue
        a, b = g('NAME1'), g('NAME2')
        if g('NAME2_LANG') == 'eng': a, b = b, a
        lo, la = T.transform(float(g('GEOMETRY_X')), float(g('GEOMETRY_Y')))
        if a in ALIAS or any(a == c[0] and abs(lo - float(c[1])) < .15 for c in have): continue
        area = (int(g('MBR_XMAX')) - int(g('MBR_XMIN'))) * (int(g('MBR_YMAX')) - int(g('MBR_YMIN')))
        P.append([a, b if b != a else '', re.sub(r'^.* - ', '', g('COUNTY_UNITARY') or g('DISTRICT_BOROUGH') or g('REGION')), lo, la, area])
dup = {k for k, v in collections.Counter(p[0] for p in P).items() if v > 1}
D = '0123456789abcdefghijklmnopqrstuvwxyz'; b36 = lambda v: D[v // 36] + D[v % 36]
out = ';'.join(a + ('~' + b if b else '') + ('*' + c if a in dup else '') + b36(round((lo + 9) * 100)) + b36(round((la - 49) * 100)) for a, b, c, lo, la, _ in sorted(P, key=lambda p: -p[5]))
assert "'" not in out.replace("'", '’') and '`' not in out
open(os.path.join(HERE, '../parts/placenames.js'), 'w').write("/* towns and cities to search for: made by tools/towns.py from OS Open Names. Contains OS data (c) Crown copyright and database right 2026 (Open Government Licence) */\nconst PLACE_S=`" + out.replace("'", '’') + "`;\n" + TAIL)
print(len(P), 'places,', len(out), 'characters;', sorted(dup))
