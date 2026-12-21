"""Build every detailed model for a city and pack them into lm/ (repo root)/<city>.bin.
File = gzip( uint32 header length, header JSON, high bytes of all 16-bit words, low bytes of all words ).
Header: {key: {bb: [6], p: [[material, vertices, indices]...], o: first word, n: word count}}.
Run with:  python3 tools/blender/city.py london glasgow"""
import bpy, sys, os, json, gzip, struct, importlib, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cities import CITIES

def pack(city):
    head, words = {}, []
    for key, mod, kw in CITIES[city]:
        t = time.time()
        m = importlib.import_module(mod); kw = dict(kw)
        f = kw.pop('_f', None) or {'person0': 'person', 'person1': 'person', 'person2': 'person', 'treeRound': 'tree_round', 'treeBig': 'tree_round',
                                   'treeCone': 'tree_cone'}.get(key, key if mod in ('props', 'london', 'glasgow') else 'build')
        if key.startswith('person'): kw['kind'] = int(key[-1])
        if key == 'treeBig': kw['big'] = True
        d, tris = getattr(m, f)(**kw)
        head[key] = {'bb': d['bb'], 'p': d['p'], 'o': len(words), 'n': len(d['w'])}
        words += d['w']
        print(f'{city:8s} {key:14s} {tris:7d} tris  {time.time()-t:5.1f}s')
    hj = json.dumps(head, separators=(',', ':')).encode()
    raw = struct.pack('<I', len(hj)) + hj + bytes(w >> 8 for w in words) + bytes(w & 255 for w in words)
    out = os.path.join(HERE, '..', '..', '..', 'lm'); os.makedirs(out, exist_ok=True)
    z = gzip.compress(raw, 9, mtime=0)
    open(os.path.join(out, city + '.bin'), 'wb').write(z)
    print(city, 'raw', len(raw), 'packed', len(z))

for c in sys.argv[1:]: pack(c)
