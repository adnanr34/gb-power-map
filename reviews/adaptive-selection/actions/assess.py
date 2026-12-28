import json,math,csv,sys
from pathlib import Path
from urllib.parse import unquote
def dist(a,b):return round(math.dist(a['cam'],b['cam']),5)
problems=[]
for arg in sys.argv[1:]:
 d=Path(arg)
 for path in sorted(d.glob('B*.json')):
  b=json.load(path.open());a=json.load((d/('A'+path.name[1:])).open())
  def test(ok,label):
   if not ok:problems.append((arg,path.stem,label))
  print(d,path.stem)
  if b.get('error') or a.get('error'):test(False,'error');continue
  v=b['before']
  test(dist(v,a['before'])<.001 and all(v[k]==a['before'][k] for k in ('snapshot','clock','layers','viewport','time')),'unmatched')
  for k in ('selected','turn','focus','details','back','portrait','restored'):
   if k not in b:continue
   u=b[k];w,h=u['viewport'];x,y=u['site'][:2];c=u['card'];t=u['tools']
   if k=='restored':
    print(k,u['focus'],u['time'],'camera difference',dist(u,v))
    test(not u['title'] and dist(u,v)<.001,'restore')
    if path.stem.endswith('r'):test(u['focus']=='rpRange' and '11:55' in u['time'],'replay')
    continue
   print(k,'site',round(x),round(y),'card',list(map(round,c)),'A height',round(a[k]['card'][3]) if k in a else '-', 'zoom',round(u['zoom'],2),'tools',[(i[0],round(i[4]),i[6]) for i in t],u['focus'])
   test(all(i[4]>=44 and i[5]>=44 and i[6] for i in t),k+' targets')
   test(all(i[2]+i[4]<=j[2] for i,j in zip(t,t[1:])),k+' overlap')
   test(u['title'] in t[0][1] and u['title'] in t[1][1],k+' name')
   if k!='details':
    test(max(c[4:])<2,k+' overflow')
    test(0<x<w and 0<y<h and (x<c[0] or y<c[1]),k+' site')
    l,m,bw,bh=u['heading'][:4]
    test(m>=t[0][3]+44 or l+bw<=t[0][2],k+' heading')
   if k=='focus':
    print('share',u['sent'])
    test(len(u['sent'])==1 and u['title'] in unquote(u['sent'][0]['url']),'share')
    test((u['zoom']>v['zoom'] if u['lite'] else u['zoom']<v['zoom']),'focus zoom')
   if k in ('details','back'):test(u['reading']==(k=='details'),k)
print('exceptions',problems)
