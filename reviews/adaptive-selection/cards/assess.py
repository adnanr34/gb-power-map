import json,math,sys
from pathlib import Path
issues=[]
def load(p):return json.loads(p.read_text())
def diff(a,b):return round(math.dist(a['cam'],b['cam']),4)
for d in map(Path,sys.argv[1:]):
 baseline=Path(str(d).removeprefix('final-'));routes=load(baseline/'A-routes.txt')
 assert len(set(map(tuple,routes)))==len(routes)
 print(d,len(routes),'unique route identifiers')
 for path in sorted(d.glob('B*.json')):
  a=load(baseline/('A'+path.name[1:]));b=load(path)
  def test(cond,msg):
   if not cond:issues.append((str(d),path.stem,msg))
  if 'error' in a or 'error' in b:test(False,'error');continue
  if 'linked' not in b:continue
  v=b['before'];s=b['selected'];f=b['focused'];r=b['linked'];c=b['closed']
  test(diff(v,a['before'])<.001 and all(v[k]==a['before'][k] for k in ['viewport','layers','snapshot','clock']),'before')
  test(s['title']==a['selected']['title']==r['title'],'title')
  test(b['expanded']['reading'] and not b['back']['reading'],'details')
  test(c['title']==None and diff(c,v)<.001,'restore')
  test(len(f['sent'])==1 and b['decoded'].get('sel'),'share')
  test(diff(s,f)>.01,'focus')
  if s['lite']:test(diff(r,s)<.01,'2D link camera')
  for k in ['selected','focused','back','linked']:
   u=b[k];t=u['tools'];x,y,w,h=u['heading'][:4]
   test(all(i[4]>=44 and i[5]>=44 and i[6] for i in t),k+' targets')
   test(all(i[2]+i[4]<=j[2] for i,j in zip(t,t[1:])),k+' target overlap')
   test(u['label'] in t[0][1] and u['label'] in t[1][1],k+' names')
   test(y>=t[0][3]+44 or x+w<=t[0][2],k+' heading')
   test(max(u['card'][4:])<2,k+' overflow')
  print(path.stem,s['label'],b['decoded']['sel'],'height A/B',round(a['selected']['card'][3]),round(s['card'][3]),'zoom before/after',round(s['zoom'],2),round(f['zoom'],2),'return',diff(c,v),'link cam',diff(s,r),'replay',r['time'])
print('exceptions',issues)
