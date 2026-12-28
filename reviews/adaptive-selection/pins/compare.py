import json,csv
from pathlib import Path
for folder in ['flat','map']:
 for f in sorted(Path(folder).glob('A*.json')):
  a=json.loads(f.read_text());b=json.loads(f.with_name('B'+f.name[1:]).read_text())
  assert a.keys()==b.keys() and a['group']==b['group']
  for k,v in a.items():
   if k=='group':continue
   w=b[k]
   for prop in ['camera','snapshot','clock','layers','rows','card','header','heights']:
    assert w[prop]==v[prop],(f,k,prop)
   def geometry(d):return [{k:v for k,v in pin.items() if k!='dots'} for pin in d['pins']]
   if geometry(w)!=geometry(v):print('check geometry',f,k)
   if k in ['opening','map','close','region','hover','focused']:
    p=w['pins']
    print(f,k,'pins',len(p),'groups',sum(bool(x['badge']) for x in p),'dots',sum(x['dots'] for x in p),'subdued',','.join(x['name'] for x in p if x['opacity']=='0.7'))
   if k=='return':assert v['focus']==w['focus'] and v['focus'].startswith(a['group']['names'][-1])
  assert b['space']['rows']==b['touch']['rows']==b['badge']['rows']==a['group']['names']
  for i in [0,3,5]:assert b['choice'+str(i)]['card']==a['group']['names'][i]
  assert b['enter']['card']==a['group']['names'][-1]
  if folder=='map':assert b['line']['card']=='Heysham to Penwortham' and b['replay']['card']=='Midlands solar'
 for r in csv.DictReader(open(folder+'/attempts.csv')):
  assert r['wrong_card_ids']=='[]' and (Path(folder)/r['evidence_path']).is_file()
