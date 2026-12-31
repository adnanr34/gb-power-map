import datetime as dt,subprocess,json,hashlib,concurrent.futures,pathlib
def grab(t):
 z=lambda x:x.strftime('%Y-%m-%dT%H:%MZ')
 url='https://data.elexon.co.uk/bmrs/api/v1/datasets/FUELINST/stream?publishDateTimeFrom='+z(t)+'&publishDateTimeTo='+z(t+dt.timedelta(minutes=1460))
 file=pathlib.Path('f'+str(t.date()))
 if not file.exists():file.write_bytes(subprocess.run(['curl','-fsSL','--max-time','40','--retry','2',url],capture_output=True).stdout)
 raw=file.read_bytes()
 print(file,hashlib.sha256(raw).hexdigest(),url,len(json.loads(raw)) if raw else 0,flush=True)
with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(grab,[dt.datetime(2026,m,d) for m in range(1,13) for d in [6,21]]))
