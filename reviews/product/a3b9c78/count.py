import json,glob,collections,statistics,datetime as dt
D=collections.defaultdict(set)
time=dt.datetime.fromisoformat
for f in sorted(glob.glob('sol[0-9]*')):
 for r in json.load(open(f))['data']:
  D[r['startTime'],r['psrType']].add((r['publishTime'],r['quantity']))
A=set()
for kind in sorted(set(k for t,k in D)):
 pairs=[];miss=[];zero=[];early=set();alltimes=set()
 for (t,k),vs in D.items():
  if k!=kind:continue
  alltimes.add(t)
  end=time(t)+dt.timedelta(minutes=30)
  e=sorted((p,q) for p,q in vs if time(p)<end)
  late=sorted((p,q) for p,q in vs if time(p)>=end and q!=None)
  if not e:continue
  A.add(t);early.add(t)
  if not late:miss.append(t);continue
  if e[-1][1]==None:zero.append(t);continue
  pairs.append((e[-1][1],late[-1][1]))
 print(kind,'covered',len(alltimes),'early',len(early),min(early),max(early),'by month',collections.Counter(t[:7] for t in early),'missing correction',len(miss),'early null',len(zero),'compared',len(pairs),'means',list(map(statistics.mean,zip(*pairs))),'same',sum(x==y for x,y in pairs))
 print('missing March-April intervals',2928-sum(t[5:7] in ('03','04') for t in alltimes))
print('unique early periods',len(A))
