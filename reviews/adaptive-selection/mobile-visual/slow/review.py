from playwright.sync_api import sync_playwright
from pathlib import Path
import json,datetime,sys,traceback
root=Path('replay/study')
def main(W,H,B):
 p=b.new_page(viewport=dict(width=W,height=H),has_touch=True,is_mobile=True,reduced_motion='reduce',timezone_id='UTC')
 p.clock.set_fixed_time('2026-12-19T12:00:00Z')
 p.set_default_timeout(12000)
 p.on('pageerror',lambda e:print('error',str(e)[:130]))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 html=(root/(B+'.html')).read_text()
 a=html.index('window.prepareTrial=')
 fixture=html[html.index('rpReady({t0:',a):html.index('rpSet(1);',a)+9]
 html=html[:a]+"""window.audit=()=>({camera,controls,LITE,liteSet,flyTo,SITES,tXY,select,selected,trialID,LIVE,state,VIEW,reset:()=>{clearTimeout(hintT);$('hint').hidden=true;select(null)},noon:()=>{"""+fixture+"""}});"""+html[html.index('const hotApi=',a):]
 html=html.replace('  updateLabels()});','  window.studyRunning=false;updateLabels()});')
 def route(r):
  u=r.request.url
  if u.endswith('/map.html'):r.fulfill(content_type='text/html',body=html)
  elif u.startswith('http://localhost/') and (root/u[17:]).is_file():r.fulfill(path=root/u[17:])
  else:r.abort()
 p.route('**/*',route)
 ev=p.evaluate;wait=p.wait_for_timeout
 def act(s):ev('()=>{let w=audit();'+s+'}');wait(500)
 def snap(k):
  wait(120)
  ev('async()=>{window.studyRunning=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
  wait(100)
  p.screenshot(path=f+'-'+k+'.jpg',quality=90,timeout=60000)
  data=ev("""()=>{let w=audit(),q=s=>document.querySelector(s),rect=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.scrollHeight,e.clientHeight]},g=[...document.querySelectorAll('.ap')];return {cam:w.LITE.on?w.LITE.V:[w.camera.position.toArray(),w.controls.target.toArray()],snapshot:w.LIVE.at,time:w.VIEW?.at,layers:w.state.f,focus:document.activeElement.getAttribute('aria-label')||document.activeElement.id,card:q('#card').offsetWidth?w.trialID(w.selected):null,panels:Object.fromEntries([...document.querySelectorAll('#hud,#bar,#magnify button,#hint,#card,#rp,#settings,#layers,#qbox,#menuBtn,#nearer,#further,#nearby,#fullReplay,#rpRange,#close')].filter(e=>e.offsetWidth).map(e=>[e.id,rect(e)])),pins:g.map(e=>[e._pin.name,e._pin.items.map(i=>i.name),e._pin.x,e._pin.y,e._pin.size,e.style.opacity]),options:[...document.querySelectorAll('#nearby[open] > button')].map(e=>e.innerText)}}""")
  print(f,k,len(data['pins']),data['card'],data['options'],flush=True);log[k]=data;save()
 def fly(x,z,d):act(f'w.reset();w.flyTo({x},{z},{d},.75)');wait(350)
 def tap(x,y):p.touchscreen.tap(x,y);wait(500)
 def pick(name):
  rows=p.locator('#nearby[open] > button')
  for i in range(10):
   if not rows.count():break
   match=rows.filter(has_text=name)
   if match.count():match.first.tap();break
   more=p.locator('#nearby nav button').filter(has_text='Next')
   if not more.count():break
   more.tap()
 p.goto('http://localhost/map.html',timeout=180000)
 p.wait_for_function("window.audit&&!document.querySelector('#loading')",timeout=150000);ev("document.querySelector('#wlGo').click()");wait(1250)
 snap('O');act('w.reset()');snap('clear');fly(-1,14,112);snap('M')
 if W==390:
  fly(-1,11,32);tap(88.45625,449.43392);snap('P');pick('Heysham to Penwortham');snap('Pcard')
 x,z=ev("()=>{let s=audit().SITES.find(s=>s.name==='Midlands solar');return [s.x,s.z]}")
 for d in [30,69]:
  fly(x,z,d);snap('D'+str(d))
 act('w.noon()');snap('noon')
 pt=ev("()=>{let w=audit(),s=w.SITES.find(s=>s.name==='Midlands solar');return w.tXY([s.x,s.y||0,s.z])}")
 tap(*pt[:2]);snap('R');pick('Midlands solar');snap('Rcard')
 if p.is_visible('#fullReplay'):
  p.focus('#rpRange');p.keyboard.press('ArrowLeft');wait(500);snap('Rstep');p.tap('#fullReplay');snap('Rback')
 act("w.reset();document.querySelector('#rpClose').click();w.liteSet(true,false)");fly(-1,14,112);snap('L')
 if B=='B':
  g=max(log['L']['pins'],key=lambda g:len(g[1]))
  for i in [0,len(g[1])//2,len(g[1])-1]:
   tap(*g[2:4]);snap('G'+str(i));pick(g[1][i]);snap('chosen'+str(i));p.keyboard.press('Escape');fly(-1,14,112)
  p.focus('#lite')
  for key in ['Tab','ArrowLeft','d','r','a','x','Enter','Escape','Space','Escape','Tab']:
   p.keyboard.press(key);wait(180)
   if key in ['ArrowLeft','Enter','Escape','Space','Tab']:snap('K'+key+str(len(log)))
  act("w.reset();document.querySelector('#pinToggle').click()");snap('off')
  if W==390:exec(Path('extra.py').read_text(),dict(globals(),**locals()))
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for W,H in [(390,844),(320,568),(844,390),(448,803)]:
  for B in 'AB':
   f=str(W)+B
   if sys.argv[1:] and f not in sys.argv:continue
   log={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browser':b.version}
   def save():Path(f+'.json').write_text(json.dumps(log,indent=1))
   save()
   try:main(W,H,B)
   except Exception:traceback.print_exc();log['error']=traceback.format_exc();save()
