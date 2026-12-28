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
 p.on('pageerror',lambda e:print('PAGE ERROR',e))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 p.set_default_timeout(25000)
 file=Path('../../framing/index.html' if B=='A' else '../../landscape-final/index.html')
 html=file.read_text()
 bridge=Path('../../evidence/reviews/adaptive-selection/physical/bridge.js').read_text()
 fixture=bridge[bridge.index('rpReady({t0:'):bridge.index('rpSet(1);')+9]
 hook=bridge.split('window.prepareTrial')[0]+"""window.check=()=>({camera,controls,LITE,selRing,selected,setQuality,trialID,LIVE,VIEW,state,SITES,tXY,reset:()=>{clearTimeout(hintT);$('hint').hidden=true;select(null)},flyTo,noon:()=>{"""+fixture+"""}});"""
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
 site=ev("()=>{let s=check().SITES.find(s=>s.name==='Midlands solar');return [s.x,s.z]}")
 def state():
  return ev("""()=>{let w=check(),q=s=>document.querySelector(s),r=s=>{let e=q(s),v=e.getBoundingClientRect();return [v.x,v.y,v.width,v.height,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]},s=w.SITES.find(s=>s.name==='Midlands solar'),h=s.group?.position.y||0,pt=w.tXY([s.x,h+.14,s.z]),v=w.camera.position.clone().sub(w.controls.target);
 return {viewport:[innerWidth,innerHeight],lite:w.LITE.on,snapshot:w.LIVE.at,clock:w.VIEW?.at,layers:w.state.f,site:pt,cam:w.LITE.on?[w.LITE.V.x,w.LITE.V.z,w.LITE.V.s]:[...w.camera.position.toArray(),...w.controls.target.toArray()],zoom:w.LITE.on?w.LITE.V.s:v.length(),angle:w.LITE.on?null:[w.controls.getPolarAngle(),w.controls.getAzimuthalAngle()],title:q('#card').offsetWidth?w.trialID(w.selected):null,focus:document.activeElement.id,time:q('#rpTime').textContent,controls:r('#bar'),hud:r('#hud'),card:r('#card'),slider:r('#rpRange'),detailsButton:r('#siteDetails'),close:r('#close'),expand:r('#fullReplay'),menu:q('#nearby').open}}""")
 def record(k,paint=False):
  wait(450)
  if paint and not lite:
   ev('window.paint=true');p.wait_for_function('!window.paint',timeout=180000)
  v=state();data[k]=v
  print(prefix,k,v['title'],round(v['site'][1]),round(v['card'][1]),v['time'],v['focus'],flush=True)
  (out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  if paint or lite:p.screenshot(path=out/(prefix+k+'.jpg'),quality=91,timeout=180000)
  return v
 for W,H,exit in [(844,390,'Escape'),(320,568,'close'),(390,844,'fullReplay')]:
  prefix=B+str(W);data={'utc':now()};keys=[];taps=0;ids=[]
  try:
   p.set_viewport_size(dict(width=W,height=H));wait(500)
   ev('([x,z])=>{let w=check();w.reset();w.flyTo(x,z,69,.75);w.noon()}',site);wait(1100)
   start=record('before');assert start['lite']==lite and '12:00' in start['time']
   pt=start['site'][:2];p.touchscreen.tap(*pt);wait(520)
   if p.is_visible('#nearby'):
    data['options']=p.locator('#nearby .places button').all_inner_texts()
    p.locator('#nearby .places button').filter(has_text='Midlands solar').first.tap();taps=1
   v=record('selected',True)
   if v['title']:ids.append(v['title'])
   if v['title']=='Midlands solar':
    if W!=844:
     for x,y in [(H,W),(W,H)]:
      p.set_viewport_size(dict(width=x,height=y));wait(750);record('turn'+str(x),True)
      if x==H:
       p.tap('#siteDetails',timeout=3500);wait(300);record('details',W==320)
       p.tap('#siteDetails',timeout=3500);wait(300);record('back')
       r=p.locator('#rpRange').bounding_box()
       p.touchscreen.tap(r['x']+r['width']*.73,r['y']+r['height']/2)
       wait(350);record('touch')
       p.focus('#rpRange');p.keyboard.press('Home');keys.append('Home');wait(300)
       p.focus('#rpRange');p.keyboard.press('ArrowRight');keys.append('ArrowRight');wait(400);record('adjust')
    p.focus('#rpRange');p.keyboard.press('ArrowLeft');keys.append('ArrowLeft');wait(420);record('step')
    if exit=='Escape':p.keyboard.press(exit);keys.append(exit)
    else:p.tap('#'+exit)
    wait(1100);record('restored',False)
  except Exception:
   data['error']=traceback.format_exc();print(data['error']);(out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  finally:
   csv.writer(csvfile).writerow([mode,data['utc'],prefix,'T','Codex','mobile','Chromium','emulated',b.version,f'{W}x{H}','touch/keyboard',hashlib.sha256(file.read_bytes()).hexdigest(),'AB','Midlands solar '+exit,69,prefix+'.json','Midlands solar',json.dumps(ids),json.dumps([n for n in ids if n!='Midlands solar']),taps,json.dumps(keys),'diagnostic','','','','','',prefix+'.json'])
   ev("document.querySelector('#nearby').close();check().reset();document.querySelector('#rpClose').click()");wait(450)
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl' if lite else '--use-angle=swiftshader'])
 for B in sys.argv[3] if len(sys.argv)>3 else 'AB':
  try:run(B)
  except Exception:traceback.print_exc();p.close()
