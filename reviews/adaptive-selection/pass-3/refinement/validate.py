from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,time,datetime
names='Capenhurst batteries|Northern solar|Sheffield|Ratcliffe to Enderby|Cleve Hill solar & battery|Newcastle|West Wales solar|Iron Acton battery|Ocker Hill batteries|Coryton|Bolney to Rowdown|Liverpool|Wilton battery|South East solar'.split('|')
def page(b,B,W,H,lite):
 p=b.new_page(viewport=dict(width=W,height=H),has_touch=W!=1280,reduced_motion='reduce',timezone_id='UTC')
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 base=Path('/tmp/cand/src/tests/node_modules/three')
 html=Path('/tmp/'+('refined' if B=='B' else 'study')+'/audit.html').read_text().replace("if(CEL.on){celRender()}else","if(!window.paint){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else").replace("  updateLabels()});","  window.paint=false;updateLabels()});").replace('window.__W=()=>({','window.__W=()=>({LITE,hovered,lnName,rpReady,rpSet,pick,tXY,litePick,selected,applyFilters,'+('groups,points,placed,' if B=='B' else ''))
 def route(r):
  u=r.request.url
  if u.endswith('three.min.js'):r.fulfill(path=base/'build/three.min.js')
  elif u.endswith('OrbitControls.js'):r.fulfill(path=base/'examples/js/controls/OrbitControls.js')
  elif u.endswith('.html'):r.fulfill(content_type='text/html',body=html)
  elif '127.0.0.1' in u:r.continue_()
  else:r.abort()
 p.route('**/*',route)
 p.goto('http://127.0.0.1:8765/audit.html',timeout=180000)
 p.wait_for_function("window.__W && !document.getElementById('loading')",timeout=180000)
 p.evaluate("document.getElementById('wlGo').click();document.querySelector('#noGL').hidden=true")
 p.evaluate("""()=>{window.idOf=s=>!s?null:s.a?.name?__W().lnName(s):s.name||s[0];window.loc=n=>{let w=__W(),s=[...w.SITES,...w.CITIES,...w.lines].find(a=>idOf(a)==n);if(!s)throw Error(n);let x=s.x,z=s.z;if(s.parts&&s.a){let a=s.parts.filter(p=>p.vis&&p.xz).sort((a,b)=>b.xz.length-a.xz.length)[0].xz;[x,z]=a[Math.floor(a.length/2)]}return [x,w.SITES.includes(s)?(s.group?.position.y||0)+.2:w.groundY(x,z)+.2,z]}}""")
 return p
def snap(p,f,lite):
 if not lite:
  p.evaluate('window.paint=true')
  p.wait_for_function('!window.paint',timeout=120000)
 p.screenshot(path=f+'.jpg',quality=76,timeout=120000)
def hit(p,W,x,y):
 if W==1280:p.mouse.click(x,y)
 else:p.touchscreen.tap(x,y)
def trial(p,B,W,i):
 n=names[i];f=f'{W}-{B}-{i+1:02}';lite=i>=11
 if Path(f+'.json').exists():return
 d=126 if i<4 or i==11 else 63 if i<8 or i==12 else 27
 p.evaluate("""([n,d,i])=>{let w=__W();w.select(null);document.querySelector('#nearby[open]')?.close();if(i==6){w.rpReady({t0:Date.UTC(2026,11,19,11,55),step:300000,n:3,f:{CCGT:[1000,9000,10000],WIND:[9000,5000,1000],NUCLEAR:[4000,4000,4000],SOLAR:[500,1500,700]},ws:{off:[],on:[],solar:[]}},'fixture');document.querySelector('#rpBtn').click();w.rpSet(1)}
 if(i==7){let b=document.querySelector('.chip[data-t=bat]');b.click();b.click()}
 if(i==8)document.querySelector('#scen [data-s]:not([data-s=live])').click()
 if(i==9)document.querySelector('#pinToggle')?.click()
 let [x,y,z]=loc(n);w.flyTo(d==126?-1:x,d==126?14:z,d,.75)}""",[n,d,i])
 if not lite:p.wait_for_function('d=>{let w=__W();return Math.abs(w.camera.position.distanceTo(w.controls.target)-d)<.15}',arg=d,timeout=90000)
 p.wait_for_timeout(900)
 snap(p,f,lite)
 r=p.evaluate("""([n,u])=>{let w=__W(),[a,b]=w.tXY(loc(n)),x=a+u,y=b-u*0.8;return {x,y,under:document.elementFromPoint(x,y)?.outerHTML.slice(0,95),camera:w.LITE.on?w.LITE.V:[w.camera.position.toArray(),w.controls.target.toArray()],layers:w.state.f,scenario:w.state.scen,replay:w.VIEW()?.at,pins:document.querySelector('#pinToggle')?.checked}}""",[n,-1.75 if W==1280 else -3.5])
 x,y=r['x'],r['y']
 if W==1280:
  p.mouse.move(x,y);p.wait_for_timeout(180)
  r['hover']=p.evaluate("()=>[idOf(__W().hovered),document.querySelector('.ap.hot')?.getAttribute('aria-label')]")
 r["utc"]=datetime.datetime.now(datetime.timezone.utc).isoformat();t=time.monotonic();hit(p,W,x,y);p.wait_for_timeout(300)
 more=p.locator('#nearby[open] > button:not([hidden]):not([aria-expanded])')
 extra=int(more.count()>0)
 if extra:
  (more.first.click if W==1280 else more.first.tap)(timeout=5000)
 p.wait_for_timeout(350)
 def card():return p.evaluate("()=>document.querySelector('#card').hidden?null:idOf(__W().selected)")
 a=card()
 if not a:p.wait_for_timeout(2000);a=card()
 elapsed=time.monotonic()-t
 r.update(build=B,width=W,task=i+1,intended=n,cards=[a] if a else [],extra=extra,seconds=elapsed,abandoned=not a,timeout=elapsed>=30,correct=a==n and elapsed<30)
 Path(f+'.json').write_text(json.dumps(r,indent=2));print(f,n,a,r['under'],flush=True)
 p.screenshot(path=f+'-result.jpg',quality=65,timeout=120000)
 p.evaluate("""i=>{let w=__W();w.select(null);if(i==6)document.querySelector('#rpClose').click();if(i==8)document.querySelector('#scen [data-s=live]').click();if(i==9)document.querySelector('#pinToggle')?.click()}""",i)
def launch(w,lite):
 return w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl' if lite else '--use-angle=swiftshader'])
if __name__=='__main__':
 with sync_playwright() as w:
  for W,H,order in [(390,844,'AB'),(1280,800,'AB')]:
   for B in order:
    if len(sys.argv)>1 and B!=sys.argv[1]:continue
    for lite,ids in [(False,range(11)),(True,range(11,14))]:
     if all(Path(f'{W}-{B}-{i+1:02}.json').exists() for i in ids):continue
     b=launch(w,lite);p=page(b,B,W,H,lite)
     for i in ids:trial(p,B,W,i)
     b.close()
