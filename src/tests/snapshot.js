// The saved figures (tools/snapshot.py), made from a pretend Elexon: blanks, repeats, corrections and gaps, in both orders.   node snapshot.js   (no browser; quick)
const {spawnSync}=require('child_process'),path=require('path');
const py=String.raw`
import json,io,sys,datetime as dt,urllib.request,contextlib,time
time.sleep=lambda s:None
P=sys.argv[1];src=open(P).read();Z=lambda d:d.strftime("%Y-%m-%dT%H:%M:%SZ");now=dt.datetime.now(dt.timezone.utc)
T=now.replace(second=0,microsecond=0)-dt.timedelta(minutes=now.minute%5);step=lambda i:Z(T-dt.timedelta(minutes=5*i));b=now.replace(minute=0,second=0,microsecond=0)-dt.timedelta(hours=2)
def run(gas,rev=False,wind=((5,1),(100,40),(900,90),(None,95),(" ",96))):
    def op(u,timeout=0):
        u=u if isinstance(u,str) else u.full_url
        if 'FUELINST' in u:
            L=[{"startTime":step(i),"publishTime":Z(T-dt.timedelta(minutes=5*i-5)),"fuelType":f,"generation":5000} for i in range(287) for f in("WIND","NUCLEAR","BIOMASS")]
            for i in range(287):
                for j,v in enumerate(gas(i)):
                    v,p=v if isinstance(v,tuple) else (v,5)
                    L.append({"startTime":step(i),"publishTime":Z(T-dt.timedelta(minutes=5*i-p)),"fuelType":"CCGT","generation":v})
            if rev:L=L[::-1]
            d=L if 'stream' in u else {"data":[r for r in L if r["startTime"]>=step(23)]}
        elif 'wind-and-solar' in u:
            L=[{"startTime":Z(b),"psrType":k,"quantity":q,"publishTime":Z(b+dt.timedelta(minutes=p))} for k in("Solar","Wind Offshore","Wind Onshore") for q,p in wind];d={"data":L[::-1] if rev else L}
        elif '/PN/' in u:d=[{"bmUnit":x.split('=')[1],"timeFrom":Z(now-dt.timedelta(minutes=30)),"timeTo":Z(now+dt.timedelta(minutes=30)),"levelFrom":5,"levelTo":5} for x in u.split('&') if x.startswith('bmUnit')]
        elif 'BOALF' in u:d=[]
        else:raise OSError
        return io.StringIO(json.dumps(d))
    urllib.request.urlopen=op;o=io.StringIO()
    try:
        with contextlib.redirect_stdout(o):exec(compile(src,P,'exec'),{"__file__":P,"__name__":"__main__"})
    except SystemExit as e:return str(e)
    return json.loads(o.getvalue())
bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'FAIL',n,x)
def both(n,gas,f):
    r=[f(run(gas,q)) for q in(False,True)];ok(n,all(x[0] for x in r),r)
last=lambda d,k=1:d["hist"]["f"]["CCGT"][-k]
for blank in(None,"","  "):
    both('a blank %r keeps the figure before it, with that figure’s own time'%blank,lambda i:[blank] if i==0 else [4200],lambda d:(d["at"]==step(0) and d["fuel"]["CCGT"]==4200 and d.get("fuelAt")=={"CCGT":step(1)} and last(d) is None and last(d,2)==4200,d["at"][11:16]))
    both('a blank %r never wipes out a figure for the same time'%blank,lambda i:[6000,blank] if i==0 else [4200],lambda d:(d["fuel"]["CCGT"]==6000==last(d) and "fuelAt" not in d,d["fuel"]["CCGT"]))
both('sent twice: the one published last',lambda i:[(5000,4),(3500,6)] if i==0 else [4200],lambda d:(d["fuel"]["CCGT"]==3500==last(d),last(d)))
both('published at the same moment: the larger',lambda i:[5000,3500] if i==0 else [4200],lambda d:(d["fuel"]["CCGT"]==5000==last(d),last(d)))
both('zero is still zero',lambda i:[None,0] if i==0 else [4200],lambda d:(d["fuel"]["CCGT"]==0==last(d),last(d)))
both('blank for half an hour: the last complete time instead',lambda i:[None] if i<6 else [4200],lambda d:(d["at"]==step(2) and d["fuel"]["CCGT"]==4200,d["at"][11:16]))
both('a gap in the day stays a gap, never filled with a later figure',lambda i:[None] if i>280 else [] if 100<=i<110 else [4200],lambda d:(d["hist"]["f"]["CCGT"][286-280-1] is None and last(d,101) is None and sorted(d["hist"]["b"])==["CCGT"],len(d["hist"]["b"]["CCGT"])))
both('no figure for gas at all: nothing is saved',lambda i:[None],lambda d:(d=='no complete national figures',d if isinstance(d,str) else d["fuel"]))
both('wind and solar: the one published last, with its times',lambda i:[4200],lambda d:(d["off"]==d["on"]==d["solar"]==900 and d["offAt"]==d["onAt"]==Z(b) and d["offPub"]==d["onPub"]==int((b+dt.timedelta(minutes=90)).timestamp()*1000),d["offAt"]))
print('failures',bad);sys.exit(1 if bad else 0)
`;
const r=spawnSync('python3',['-c',py,process.argv[2]||path.join(__dirname,'../../tools/snapshot.py')],{encoding:'utf8'});console.log(r.stdout+(r.stderr||''));process.exit(r.status||0);
