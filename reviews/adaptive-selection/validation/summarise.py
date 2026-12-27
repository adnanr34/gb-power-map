import json,csv,math,datetime
from pathlib import Path
rows=[]
for f in sorted(Path('.').glob('[13]*.json')):
 r=json.loads(f.read_text()); rows.append(r)
with open('attempts.csv','w') as o:
 out=csv.writer(o,lineterminator=chr(10));out.writerow(next(csv.reader(open('header.csv' if Path('header.csv').exists() else '../../attempts.csv'))))
 for r in rows:
  W,B,i=r['width'],r['build'],r['task']
  f=f'{W}-{B}-{i:02}'
  a=json.dumps(r['cards'])
  out.writerow(['01','unrecorded',f,'automation','Playwright',('phone' if W==390 else 'desktop'),'Linux Chromium','emulated','156.0.8078.79',('390x844' if W==390 else '1280x800'),('touch' if W==390 else 'mouse'),('0e6a9d0' if B=='A' else '0e6a9d0 + 723601ca9130 (patch)'),('AB' if W==390 else 'BA'),i,(112 if i<=4 or i==12 else 57 if i<=8 or i==13 else 24),f+'.json',r['intended'],a,'[]' if r['correct'] else a,r['extra'],'[]','none',r['abandoned'],r['timeout'],round(r['seconds'],3),r['correct'],r['correct'],f+'-result.jpg'])
def wilson(k,n):
 z=1.96;p=k/n;c=p+z*z/(2*n);h=z*math.sqrt((p*(1-p)+z*z/(4*n))/n)
 return '–'.join(f'{100*x/(1+z*z/n):.1f}' for x in (c-h,c+h))+'%'
for W in [390,1280]:
 data={}
 for B in 'AB':
  rr=[r for r in rows if r['width']==W and r['build']==B]
  if not rr:continue
  data[B]=rr
  k=sum(r['correct'] for r in rr)
  print(W,B,k,len(rr),wilson(k,len(rr)), 'extra',sum(r['extra'] for r in rr),'abandoned',sum(r['abandoned'] for r in rr),'timeout',sum(r['timeout'] for r in rr))
 for a,b in zip(data.get('A',[]),data.get('B',[])):
  dif=[k for k in ['layers','scenario','replay','camera','x','y'] if a[k]!=b[k]]
  print(a['task'],a['intended'],a['cards'],b['cards'],dif,b.get('hover'))
