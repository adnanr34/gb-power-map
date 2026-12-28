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
 file=Path('../../actions/index.html' if B=='A' else '../../cards-final/index.html')
 html=file.read_text()
 bridge=Path('../../evidence/reviews/adaptive-selection/physical/bridge.js').read_text()
 fixture=bridge[bridge.index('rpReady({t0:'):bridge.index('rpSet(1);')+9]
 hook=bridge.split('window.prepareTrial')[0]+"""window.check=()=>({camera,controls,LITE,selRing,selected,linkState,parseLink,linkView,select,lines,lnName,make:(k)=>{
  if(k==='city')return {city:CITIES.find(c=>c[0]==='Manchester')};
  if(k==='place')return {city:placeObj(DUBLIN)};
  if(k==='node')return {node:NI.HART};
  if(k==='site')return {site:SITES.find(s=>s.name==='Hartlepool')};
  if(k==='region'){const [x,z]=ciGrid().cen[8];return {region:{ci:true,id:8,name:CI_REG[8],x,z,foot:1.6}}}
  return {line:lines.find(l=>k==='oh'?l.a.id==='NORT'&&l.b.id==='HART':l.mode===k)}
 },setQuality,trialID,LIVE,VIEW,state,SITES,tXY,reset:()=>{clearTimeout(hintT);$('hint').hidden=true;select(null)},flyTo,noon:()=>{"""+fixture+"""}});"""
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
  return ev("""name=>{let w=check(),q=s=>document.querySelector(s),r=s=>{let e=q(s),v=e.getBoundingClientRect();return [v.x,v.y,v.width,v.height,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]},s=window.subject,h=s.group?.position.y||0,pt=w.tXY(s.a?[(s.a.x+s.b.x)/2,2,(s.a.z+s.b.z)/2]:[s.x,h+.14,s.z]),v=w.camera.position.clone().sub(w.controls.target);
 return {viewport:[innerWidth,innerHeight],lite:w.LITE.on,snapshot:w.LIVE.at,clock:w.VIEW?.at,layers:w.state.f,site:pt,cam:w.LITE.on?[w.LITE.V.x,w.LITE.V.z,w.LITE.V.s]:[...w.camera.position.toArray(),...w.controls.target.toArray()],zoom:w.LITE.on?w.LITE.V.s:v.length(),angle:w.LITE.on?null:[w.controls.getPolarAngle(),w.controls.getAzimuthalAngle()],label:q('#siteLabel h2')?.textContent,meta:q('#siteLabel small')?r('#siteLabel small'):null,title:q('#card').offsetWidth?w.trialID(w.selected):null,focus:document.activeElement.id,time:q('#rpTime').textContent,controls:r('#bar'),hud:r('#hud'),card:r('#card'),slider:r('#rpRange'),detailsButton:r('#siteDetails'),close:r('#close'),expand:r('#fullReplay'),menu:q('#nearby').open,sent:sent.slice(),tools:['#cardShare','#cardFly','#close'].map(k=>{let el=q(k),[x,y,b,h]=r(k);return [el.id,el.getAttribute('aria-label'),x,y,b,h,!!b&&el.contains(document.elementFromPoint(x+b/2,y+h/2))]}),heading:q('#siteLabel h2')?r('#siteLabel h2'):null,reading:q('#card').classList.contains('reading')}}""",name)
 def record(k,paint=False):
  wait(450)
  if paint and not lite:
   ev('window.paint=true');p.wait_for_function('!window.paint',timeout=180000)
  v=state();data[k]=v
  print(prefix,k,v['title'],round(v['site'][1]),round(v['card'][1]),v['time'],v['focus'],flush=True)
  (out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  if paint or lite:p.screenshot(path=out/(prefix+k+'.jpg'),quality=91,timeout=180000)
  return v
 wait(250)
 inventory=ev('()=>check().lines.map(l=>[l.a.id,l.b.id,l.kv,l.mode,l.name||""])')
 (out/(B+'-routes.txt')).write_text(json.dumps(inventory))
 for name,W,H,replay in [('city',390,844,False),('oh',320,568,False),('ug',568,320,True),('dc',844,390,True),('node',390,844,False),('place',320,568,False),('site',390,844,False),('region',390,844,False)]:
  prefix=B+name;data={'utc':now()};keys=[];ids=[];target=name
  try:
   p.set_viewport_size(dict(width=W,height=H));wait(250)
   target=ev('''([n,r])=>{let w=check();sent.length=0;w.reset();window.pick=w.make(n);let s=window.subject=Object.values(pick)[0];w.flyTo(s.a?(s.a.x+s.b.x)/2:s.x,s.a?(s.a.z+s.b.z)/2:s.z,69,.75);if(r)w.noon();return w.trialID(s)}''',[name,replay])
   wait(600);v=state();data['before']=v
   ev('check().select(pick)')
   v=record('selected',name in ['city','oh','ug','dc'])
   ids.append(v['title']);assert v['title']==target
   if B=='B':
    if name in ['oh','place']:
     p.focus('#cardShare')
     for k in ('Enter','Tab','Space'):p.keyboard.press(k);keys.append(k)
    else:
     p.tap('#cardShare',timeout=2500);wait(100);p.tap('#cardFly',timeout=2500)
    wait(500);v=record('focused',name=='city')
    p.tap('#siteDetails',timeout=2500);wait(200);data['expanded']=state()
    p.tap('#siteDetails',timeout=2500);wait(200);data['back']=state()
   p.tap('#close',timeout=2500);wait(500);data['closed']=state()
   if B=='B':
    data['decoded']=ev('''()=>{let w=check(),o=w.parseLink(new URL(sent[0].url).hash);w.linkView(o);return o}''')
    wait(450);v=record('linked');ids.append(v['title']);assert v['title']==target
   (out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  except Exception:
   data['error']=traceback.format_exc();print(data['error']);(out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  finally:
   csv.writer(csvfile).writerow([mode,data['utc'],prefix,'T','Codex','mobile','Chromium','emulated',b.version,f'{W}x{H}','scripted card + touch/keyboard',hashlib.sha256(file.read_bytes()).hexdigest(),'AB',name,69,prefix+'.json',target,json.dumps(ids),json.dumps([n for n in ids if n!=target]),'',json.dumps(keys),'diagnostic','','','','','',prefix+'.json'])
   ev("check().reset();document.querySelector('#rpClose').click()");wait(400)
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl' if lite else '--use-angle=swiftshader'])
 for B in sys.argv[3] if len(sys.argv)>3 else 'AB':
  try:run(B)
  except Exception:traceback.print_exc();p.close()
