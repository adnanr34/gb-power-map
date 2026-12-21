import bpy, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib
out = {}
for name in sys.argv[1:]:
    m = importlib.import_module(name)
    d, tris, nbytes = m.build()
    out[name] = d
    print(name, 'tris', tris, 'bytes', nbytes, 'parts', [(p[0], p[2] // 3) for p in d['p']])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models.json'), 'w'), separators=(',', ':'))
