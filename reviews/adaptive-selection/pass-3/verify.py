from pathlib import Path
import json,csv,hashlib
rows=list(csv.DictReader(open('attempts.csv')))
assert len(rows)==56
keys=['camera','layers','replay','scenario','x','y','intended']
with open('PAIRS.md','w') as o:
 for W in (390,1280):
  print(f'## {W}px\n\n|Target|Clean|Frozen pass three|Correction replay only|\n|---|---|---|---|',file=o)
  for i in range(1,15):
   pair=[];cells=[]
   for B in ['A','B','R']:
    f=('refinement/' if B=='R' else '')+f'{W}-{("B" if B=="R" else B)}-{i:02}'
    r=json.load(open(f+'.json'));pair.append([r[k] for k in keys])
    a=(r['cards'] or ['No card'])[0]
    cells.append((f'[Map]({f}.jpg) · ' if B!='R' else '')+f'[{a}]({f}-result.jpg) · [State]({f}.json)')
   assert pair[0]==pair[1]==pair[2],(W,i)
   print('|'+r['intended']+'|'+'|'.join(cells)+'|',file=o)
  if W==390:print(file=o)
