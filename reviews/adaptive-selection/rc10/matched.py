from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,datetime,csv,traceback,hashlib
mode=sys.argv[1];lite=mode=='flat'
root=Path('../replay/study')
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
out=Path(sys.argv[2]);out.mkdir()
csvfile=open(out/'attempts.csv','w',buffering=1)
csvfile.write(Path('../../evidence/reviews/attempts.csv').read_text().strip()+'\n')
def run(B):
 global p
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce',timezone_id='UTC')
 p.clock.set_fixed_time('2026-12-19T12:00:00Z')
 p.add_init_script("""window.sent=[];Object.defineProperty(navigator,'share',{value:async a=>{sent.push(a);throw new DOMException('Cancelled','AbortError')}});Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>sent.push({url})}})""")
 p.on('pageerror',lambda e:print('PAGE ERROR',e))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 p.set_default_timeout(25000)
 file=Path('../../rc9-base/index.html' if B=='A' else '../../combined/index.html')
 html=file.read_text()
 bridge=Path('../../evidence/reviews/adaptive-selection/physical/bridge.js').read_text()
 fixture=bridge[bridge.index('rpReady({t0:'):bridge.index('rpSet(1);')+9]
 hook=bridge.split('window.prepareTrial')[0]+"""window.check=()=>({pick:n=>select({site:SITES.find(s=>s.name===n)}),camera,controls,LITE,selRing,selected,setQuality,trialID,LIVE,VIEW,state,SITES,tXY,reset:()=>{clearTimeout(hintT);$('hint').hidden=true;select(null)},flyTo,noon:()=>{"""+fixture+"""}});"""
 html=html.replace('const hotApi=',hook+'const hotApi=').replace('if(CEL.on){celRender()}else','if(!window.paint){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else').replace('  updateLabels()});','  window.paint=false;updateLabels()});')
 def route(r):
  u=r.request.url
  if u.endswith('map.html'):r.fulfill(content_type='text/html',body=html)
  elif u.endswith(('three.min.js','OrbitControls.js')):r.fulfill(path=root/u.split('/')[-1])
  elif u.startswith('http://localhost/') and (root/u[17:]).is_file():r.fulfill(path=root/u[17:])
  else:r.abort()
 p.route('**/*',route)
 ev=p.evaluate;wait=p.wait_for_timeout
 p.goto('http://localhost/map.html',timeout=180000)
 p.wait_for_function("window.check&&!document.querySelector('#loading')",timeout=180000)
 ev("document.querySelector('#noGL').hidden=true;if(!document.querySelector('#welcome').hidden)document.querySelector('#wlGo').click()")
 wait(700)
 ev("check().reset();if(!check().LITE.on)check().setQuality('low')")

 def state():
  return ev("""name=>{let w=check(),q=s=>document.querySelector(s),r=s=>{let e=q(s);if(!e)return [0,0,0,0,0,0];let v=e.getBoundingClientRect();return [v.x,v.y,v.width,v.height,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]},s=w.SITES.find(s=>s.name===name),h=s.group?.position.y||0,pt=w.tXY([s.x,h+.14,s.z]),v=w.camera.position.clone().sub(w.controls.target);
 return {viewport:[innerWidth,innerHeight],lite:w.LITE.on,snapshot:w.LIVE.at,clock:w.VIEW?.at,layers:w.state.f,site:pt,cam:w.LITE.on?[w.LITE.V.x,w.LITE.V.z,w.LITE.V.s]:[...w.camera.position.toArray(),...w.controls.target.toArray()],zoom:w.LITE.on?w.LITE.V.s:v.length(),angle:w.LITE.on?null:[w.controls.getPolarAngle(),w.controls.getAzimuthalAngle()],title:q('#card').offsetWidth?w.trialID(w.selected):null,focus:document.activeElement.id,time:q('#rpTime').textContent,controls:r('#bar'),hud:r('#hud'),card:r('#card'),slider:r('#rpRange'),detailsButton:r('#siteDetails'),close:r('#close'),expand:r('#fullReplay'),menu:q('#nearby')?.open,sent:sent.slice(),tools:['#cardShare','#cardFly','#close'].map(k=>{let el=q(k),[x,y,b,h]=r(k);return [el.id,el.getAttribute('aria-label'),x,y,b,h,!!b&&el.contains(document.elementFromPoint(x+b/2,y+h/2))]}),heading:q('#siteLabel h2')?r('#siteLabel h2'):null,reading:q('#card').classList.contains('reading')}}""",name)
 def record(k,paint=False):
  wait(450)
  if paint and not lite:
   ev('window.paint=true');p.wait_for_function('!window.paint',timeout=180000)
  v=state();data[k]=v
  print(prefix,k,v['title'],round(v['site'][1]),round(v['card'][1]),v['time'],v['focus'],flush=True)
  (out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  if paint or lite:p.screenshot(path=out/(prefix+k+'.jpg'),quality=91,timeout=180000)
  return v
 for W,H,name,replay in [(390,844,'Rocksavage & Carrington',True)]:
  prefix=B+str(W)+('r' if replay else 'l');data={'utc':now()};keys=[];taps=0;ids=[]
  try:
   record('opening',True)
   site=ev("n=>{sent.length=0;let s=check().SITES.find(s=>s.name===n);return [s.x,s.z]}",name)
   p.set_viewport_size(dict(width=W,height=H));wait(550)
   ev('([x,z,r])=>{let w=check();w.reset();w.flyTo(x,z,69,.75);if(r)w.noon()}',site+[replay]);wait(1000)
   start=record('before');assert start['lite']==lite
   ev('n=>check().pick(n)',name)
   v=record('selected',True)
   if v['title']:ids.append(v['title'])
   assert v['title']==name
   if replay:
    wait(200)
   p.set_viewport_size(dict(width=H,height=W));wait(700);land=record('turn',True)
   if B=='A':continue
   assert land['card'][0]>=land['controls'][0]+land['controls'][2]
   assert all(t[6] for t in land['tools'])
   r=p.locator('#rpRange').bounding_box()
   p.touchscreen.tap(r['x']+r['width']*.12,r['y']+r['height']/2);wait(450);step=record('step')
   assert '11:55' in step['time']
   p.tap('#close',timeout=5000);wait(650);end=record('restored')
   assert end['title']==None and end['focus']=='rpRange' and step['time']==end['time']
  except Exception:
   data['error']=traceback.format_exc();print(data['error']);(out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  finally:
   csv.writer(csvfile).writerow([mode,data['utc'],prefix,'T','Codex','mobile','Chromium','emulated',b.version,f'{W}x{H}','scripted selection + touch',hashlib.sha256(file.read_bytes()).hexdigest(),B,name+(' replay' if replay else ' live'),69,prefix+'.json',name,json.dumps(ids),json.dumps([n for n in ids if n!=name]),taps,json.dumps(keys),'diagnostic','','','','','',prefix+'.json'])
   ev("document.querySelector('#nearby')?.close();check().reset();document.querySelector('#rpClose').click()");wait(450)
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl' if lite else '--use-angle=swiftshader'])
 for B in sys.argv[3] if len(sys.argv)>3 else 'B':
  try:run(B)
  except Exception:traceback.print_exc();p.close()
