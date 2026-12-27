from playwright.sync_api import sync_playwright
from pathlib import Path
import json,datetime,sys,traceback
root=Path('../replay/study')
def main(W,H,B):
 p=b.new_page(viewport=dict(width=W,height=H),has_touch=True,is_mobile=True,reduced_motion='reduce',timezone_id='UTC')
 p.clock.set_fixed_time('2026-12-19T12:00:00Z')
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e:print('error',str(e)[:130]))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 html=(root/(B+'.html')).read_text()
 a=html.index('window.prepareTrial=')
 fixture=html[html.index('rpReady({t0:',a):html.index('rpSet(1);',a)+9]
 html=html[:a]+"""window.audit=()=>({camera,controls,LITE,liteSet,flyTo,litePick,lines,SITES,tXY,select,selected,trialID,LIVE,state,VIEW,reset:()=>{clearTimeout(hintT);$('hint').hidden=true;select(null)},noon:()=>{"""+fixture+"""}});"""+html[html.index('const hotApi=',a):]
 html=html.replace('  updateLabels()});','  window.studyRunning=false;updateLabels()});')
 def route(r):
  u=r.request.url
  if u.endswith('/map.html'):r.fulfill(content_type='text/html',body=html)
  elif u.startswith('http://localhost/') and (root/u[17:]).is_file():r.fulfill(path=root/u[17:])
  else:r.abort()
 p.route('**/*',route)
 ev=p.evaluate;wait=p.wait_for_timeout
 def act(s):ev('()=>{let w=audit();'+s+'}');wait(250)
 def snap(k):
  wait(120)
  ev('async()=>{window.studyRunning=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
  wait(100)
  p.screenshot(path=f+'-'+k+'.jpg',quality=90,timeout=60000)
  data=ev("""()=>{let w=audit(),q=s=>document.querySelector(s),rect=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.scrollHeight,e.clientHeight]},g=[...document.querySelectorAll('.ap')];return {cam:w.LITE.on?w.LITE.V:[w.camera.position.toArray(),w.controls.target.toArray()],snapshot:w.LIVE.at,time:w.VIEW?.at,layers:w.state.f,focus:document.activeElement.getAttribute('aria-label')||document.activeElement.id,card:q('#card').offsetWidth?w.trialID(w.selected):null,panels:Object.fromEntries([...document.querySelectorAll('#hud,#bar,#magnify button,#hint,#card,#rp,#settings,#layers,#qbox,#menuBtn,#nearer,#further,#nearby,#fullReplay,#rpRange,#close')].filter(e=>e.offsetWidth).map(e=>[e.id,rect(e)])),pins:g.map(e=>[e._pin.name,e._pin.items.map(i=>i.name),e._pin.x,e._pin.y,e._pin.size,e.style.opacity]),options:[...document.querySelectorAll('#nearby[open] > button')].map(e=>e.innerText)}}""")
  print(f,k,len(data['pins']),data['card'],data['options'],flush=True);log[k]=data;save()
 def fly(x,z,d):act(f'w.reset();w.flyTo({x},{z},{d},.75)');wait(200)
 def tap(x,y):p.touchscreen.tap(x,y);wait(250)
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
 p.wait_for_function("window.audit&&!document.querySelector('#loading')",timeout=150000);ev("document.querySelector('#noGL').hidden=true");wait(1250)
 for X,Y in [(320,568),(844,390),(448,803),(390,844)]:
  global f,log
  f=str(X)+B;log={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browser':b.version}
  p.set_viewport_size(dict(width=X,height=Y));wait(500);fly(-1,14,112);snap('L')
  g=max(log['L']['pins'],key=lambda g:len(g[1]))
  def swipe():
   c=p.context.new_cdp_session(p)
   for i in range(6):
    c.send('Input.dispatchTouchEvent',dict(type='touchStart' if not i else 'touchMove',touchPoints=[dict(x=X/2,y=Y/2+28-i*14)]));wait(28)
   c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]));wait(650)
  for i in [0,len(g[1])//2,len(g[1])-1]:
   tap(*g[2:4]);snap('G'+str(i))
   if not p.is_visible('#nearby'):p.keyboard.press('Escape');fly(-1,14,112);continue
   if i==len(g[1])//2 and X in [320,844]:
    swipe();snap('scroll')
   if i==len(g[1])-1 and p.is_visible('#nearby nav button'):
    p.locator('#nearby nav button').filter(has_text='Next').first.tap();wait(400);snap('next')
   try:pick(g[1][i])
   except Exception as err:print(err)
   snap('chosen'+str(i));p.keyboard.press('Escape');fly(-1,14,112)
  p.focus('#lite')
  for key in ['Tab','ArrowLeft','d','r','a','x','Enter','Escape','Space','Escape','Tab']:
   p.keyboard.press(key);wait(180)
   if key in ['ArrowLeft','Enter','Escape','Space','Tab']:snap('K'+key+str(len(log)))
  act("w.reset()")
  if X==390:
   exec(Path('../extra.py').read_text().split('\n',1)[1],dict(globals(),**locals()))
   fly(-1,14,112)
   act("document.querySelector('#pinToggle').click()");snap('off')
   pt=ev("""()=>{let w=audit();for(let s of w.SITES){let [x,y]=w.tXY([s.x,0,s.z]);if(x<35||x>innerWidth-35||y<90||y>innerHeight-95||w.litePick(x,y)?.site!==s)continue;for(let l of w.lines)for(let p of l.parts)if(p.vis&&p.xz?.some(([a,b])=>Math.hypot(a-s.x,b-s.z)*w.LITE.V.s<6))return [x,y,s.name,w.trialID(l)]}}""")
   log['probe']=pt;save()
   if pt:tap(*pt[:2]);snap('site')
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl'])
 for W,H in [(390,844),(320,568),(844,390),(448,803)]:
  for B in 'AB':
   f=str(W)+B
   if sys.argv[1:] and f not in sys.argv:continue
   log={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browser':b.version}
   def save():Path(f+'.json').write_text(json.dumps(log,indent=1))
   save()
   try:main(W,H,B)
   except Exception:traceback.print_exc();log['error']=traceback.format_exc();save()
