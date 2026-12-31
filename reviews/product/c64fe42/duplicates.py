import glob,json,collections
for t in ['Solar','Wind Onshore','Wind Offshore']:
 allrows=[]
 for f in sorted(glob.glob('sol[0-9]*')):
  d=collections.defaultdict(list)
  for i in json.load(open(f))['data']:
   if i['psrType']==t:d[i['startTime']].append(i)
  for key,v in d.items():
   if len(set(i['quantity'] for i in v))>1 and all(i['quantity']!=None for i in v):
    allrows.append((max(i['quantity'] for i in v)-min(i['quantity'] for i in v),f,key,[(i['quantity'],i['publishTime']) for i in v]))
 print(t,len(allrows),sorted(allrows,reverse=True)[:2])
