"""Aggregate locally. Do not publish raw logs."""
import json,random,re,sys
from pathlib import Path
from collections import Counter
if len(sys.argv)<2:raise SystemExit('Use python3 analyse.py folder-of-private-logs')
people={}
for f in sorted(Path(sys.argv[1]).glob('*.json')):
 d=json.loads(f.read_text())
 if d.get('cohort')!='physical':continue
 k=d['id']
 if k in people or not re.fullmatch('[PD](0[1-9]|1[0-9]|2[0-4])',k):raise ValueError('Duplicate or invalid participant')
 order='AB' if int(k[1:])%2 else 'BA'
 if d['plan']!='9d5bcbe96c92d10c1ef53ac0d99f53a11659757b' or d['order']!=order or len(d['rows'])>28:raise ValueError('Check study revision or order')
 for j,r in enumerate(d['rows']):
  if r['task']!=j%14+1 or r['build']!=order[j//14]:raise ValueError('Check task order')
  ok=r['reason']=='correct' and r.get('ms',30000)<30000 and bool(r['cards']) and r['cards'][-1]==r['target']
  r['eventual']=ok;r['first']=ok and r['cards'][0]==r['target']
 people[k]=d
rng=random.Random(41064)
for platform in 'PD':
 cohort=[v for k,v in people.items() if k.startswith(platform)]
 print('Phone' if platform=='P' else 'Desktop',len(cohort),'participants, incomplete',sum(len(v['rows'])<28 for v in cohort))
 def totals(d,b):
  rows=[r for r in d['rows'] if r['build']==b]
  return (len(rows),sum(r['first'] for r in rows),sum(r['eventual'] for r in rows))
 for b in 'AB':
  rows=[r for d in cohort for r in d['rows'] if r['build']==b]
  print(b,'reasons',dict(Counter(r['reason'] for r in rows)),'wrong first',sum(bool(r['cards']) and r['cards'][0]!=r['target'] for r in rows))
  for order in ['AB','BA','all']:
   a=[totals(d,b) for d in cohort if order=='all' or d['order']==order]
   n,k,e=[sum(z[i] for z in a) for i in range(3)]
   print(order,'first',k,'/',n,'eventual',e,'/',n,('%.1f%% first'%(100*k/n) if n else 'no estimate'))
 if len(cohort)<2:continue
 pairs=[(totals(d,'A'),totals(d,'B')) for d in cohort]
 draws=[[] for _ in range(6)]
 for _ in range(10000):
  sample=rng.choices(pairs,k=len(pairs));n=[sum(a[i][0] for a in sample) for i in [0,1]]
  if min(n)==0:continue
  for j in [1,2]:
   x,y=[sum(a[i][j] for a in sample)/n[i] for i in [0,1]]
   for i,t in enumerate([x,y,y-x]):draws[(j-1)*3+i].append(100*t)
 for label,vals in zip(['A first','B first','B-A first','A eventual','B eventual','B-A eventual'],draws):
  vals.sort()
  if vals:print(label,'95% interval',round(vals[int(.025*len(vals))],2),round(vals[int(.975*len(vals))],2),'valid draws',len(vals))
