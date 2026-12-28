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
 p.set_default_timeout(15000)
 file=Path('../../menu/index.html' if B=='A' else '../../pins/index.html')
 html=file.read_text()
 bridge=Path('../../evidence/reviews/adaptive-selection/physical/bridge.js').read_text()
 fixture=bridge[bridge.index('rpReady({t0:'):bridge.index('rpSet(1);')+9]
 hook=bridge.split('window.prepareTrial')[0]+"""window.check=()=>({camera,controls,LITE,selected,trialID,LIVE,VIEW,state,SITES,tXY,reset:()=>{clearTimeout(hintT);$('hint').hidden=true;select(null)},flyTo,noon:()=>{"""+fixture+"""}});"""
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
 def fly(x,z,d):
  ev(f"check().reset();check().flyTo({x},{z},{d},.75)");wait(1050)
  if not lite:ev('window.paint=true');p.wait_for_function('!window.paint',timeout=180000)
 def key(k):p.keyboard.press(k);wait(180)
 def tap(x,y):p.touchscreen.tap(x,y);wait(300)
 def capture(label):
  wait(1800)
  v=ev("""()=>{let w=check(),q=s=>document.querySelector(s),m=q('#nearby'),l=q('.places'),e=document.activeElement;
  const pins=[...document.querySelectorAll('.ap')].map(el=>{const g=el._pin,r=el.getBoundingClientRect(),b=el.querySelector('b'),br=b?.getBoundingClientRect();return {name:g.name,names:g.items.map(x=>x.name),aria:el.getAttribute('aria-label'),opacity:el.style.opacity,size:g.size,box:[r.x,r.y,r.width,r.height],badge:br?[br.x,br.y,br.width,br.height]:null,dots:!!b&&getComputedStyle(b,'::after').content!=='none'}});
  return {pins,snapshot:w.LIVE.at,clock:w.VIEW?.at,layers:w.state.f,camera:w.LITE.on?w.LITE.V:[w.camera.position.toArray(),w.controls.target.toArray()],card:q('#card').offsetWidth?w.trialID(w.selected):null,focus:e.getAttribute('aria-label')||e.id||e.innerText.slice(0,50),header:m.open?m.querySelector('strong').innerText:null,rows:m.open?[...m.querySelectorAll(':scope > button,.places button')].map(e=>e.querySelector('span:last-child').firstChild.nodeValue):[],heights:m.open?[...m.querySelectorAll(':scope > button,.places button')].map(e=>e.offsetHeight):[],scroll:l?[l.clientHeight,l.scrollHeight,l.scrollTop,l.scrollWidth-l.clientWidth]:null}}""")
  v['utc']=now();data[label]=v
  p.screenshot(path=out/(prefix+label+'.jpg'),quality=90,timeout=150000)
  (out/(prefix+'.json')).write_text(json.dumps(data,indent=1))
  print(prefix,label,v['header'],v['card'],v['scroll'],flush=True)
  return v
 def attempt(label,fn,target='',keys=(),extra=0):
  start=now();v=None
  try:
   fn();v=capture(label);return v
  finally:
   ids=[v['card']] if v and v['card'] else []
   csv.writer(csvfile).writerow([mode,start,prefix+label,'T','Codex','mobile','Chromium','emulated',b.version,str(p.viewport_size),'key' if keys else 'touch',hashlib.sha256(file.read_bytes()).hexdigest(),'AB',label,zoom,prefix+'.json',target,json.dumps(ids),json.dumps([i for i in ids if target and i!=target]),extra,json.dumps(keys),'diagnostic' if v else 'exception','','','','','',prefix+label+'.jpg' if v else 'run.log'])
 for W,H in [(390,844)]:
  prefix=B+str(W);zoom=112;data={}
  if lite:
   fly(-1,14,zoom)
   p.locator('.ap').nth(ev("""[...document.querySelectorAll('.ap')].findIndex(e=>e._pin.items.some(p=>p.name==='Cottam'))""")).focus()
   attempt('space',lambda:key('Space'),keys=['Space'])
   def enter():
    for _ in range(6):key('Tab')
    key('Enter')
   attempt('enter',enter,'Cottam',['Tab']*6+['Enter'])
   key('Escape');capture('return')
  else:
   zoom=32;fly(-1,11,32)
   attempt('preston',lambda:tap(88.456,449.434))
   attempt('line',lambda:p.locator('.places button').filter(has_text='Heysham').first.tap(),'Heysham to Penwortham')
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl' if lite else '--use-angle=swiftshader'])
 for B in sys.argv[3] if len(sys.argv)>3 else 'AB':
  try:run(B)
  except Exception:traceback.print_exc();p.close()
