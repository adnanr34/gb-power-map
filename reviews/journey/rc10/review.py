from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,datetime,json,hashlib,traceback
root=Path('../../combined')
out=Path(sys.argv[1]);out.mkdir()
W,H=(844,390) if 'wide' in str(out) else (390,844)
html=(root/'audit.html').read_text()
html=html.replace('if(CEL.on){celRender()}else','if(!window.paint){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else').replace('  updateLabels()});','  window.paint=false;updateLabels()});').replace('window.__W=()=>({sitePlaces','window.__W=()=>({setQuality,sitePlaces')
assert 'window.paint=false' in html
def route(r):
 u=r.request.url
 if u=='http://localhost/audit.html':r.fulfill(body=html,content_type='text/html')
 elif u.endswith(('three.min.js','OrbitControls.js')):r.fulfill(path=Path('../replay/study')/u.split('/')[-1])
 elif u.startswith('http://localhost/') and (root/u[17:]).is_file():r.fulfill(path=root/u[17:])
 else:r.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,timezone_id='UTC',reduced_motion='reduce')
 p.clock.set_fixed_time('2026-12-19T12:00:00Z')
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 p.on('pageerror',lambda e:print('PAGE ERROR',e))
 p.route('**/*',route)
 p.set_default_timeout(90000)
 print(datetime.datetime.now(datetime.timezone.utc),b.version,W,H,hashlib.sha256(html.encode()).hexdigest())
 p.goto('http://localhost/audit.html')
 ev=p.evaluate
 p.wait_for_function("window.__W&&!document.querySelector('#loading')")
 ev("""()=>{if(!document.querySelector('#welcome').hidden)document.querySelector('#wlGo').click();__W().setQuality('low');__W().tourStart(0)}""")
 print(ev('()=>__W().STEPS.map(s=>s.B.length)'))
 for n in range(35):
  p.wait_for_function('()=>{let w=__W();return w.SAY.on&&!w.SAY.bye&&!w.tw()&&!w.FX.q}')
  ev('__W().SAY.r=99')
  p.wait_for_timeout(450)
  k=ev("()=>{let {i,k}=__W().TOUR;return String(i+1).padStart(2,'0')+'-'+k}")
  if (out/(k+'.json')).exists():raise Exception('repeat '+k)
  ev('window.paint=true');p.wait_for_function('!window.paint')
  data=ev("""()=>{let w=__W(),q=s=>document.querySelector(s),r=e=>{let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height,e.scrollHeight-e.clientHeight]},h=q('#thot'),g=q('#tourGo'),s=q('[data-guess=wind]'),e=q('#townEx'),f=q('#fqHold'),a=s||e||(!h.hidden?h:null)||f||g;return {title:q('#jName').innerText,text:q('#tourBody').innerText,box:r(q('#tsay')),body:r(q('#tourBody')),action:a?.id||a?.innerText,target:a?r(a):null,cam:w.camera.position.toArray(),lite:w.LITE.on,hero:w.HEROS.state,scroll:[...document.querySelectorAll('#tsay,#tsay *')].filter(x=>x.clientHeight&&x.scrollHeight>x.clientHeight+2&&/auto|scroll/.test(getComputedStyle(x).overflowY)).map(x=>[x.id,x.scrollHeight-x.clientHeight])}}""")
  print(k,data['action'],data['scroll'],data['hero'] if 'hero' in data else '')
  (out/(k+'.json')).write_text(json.dumps(data,indent=1,ensure_ascii=False))
  p.screenshot(path=out/(k+'.jpg'),quality=88)
  go=ev("""()=>{let q=s=>document.querySelector(s),h=q('#thot'),g=q('#tourGo'),s=q('[data-guess=wind]'),e=q('#townEx'),f=q('#fqHold'),a=s||e||(!h.hidden?h:null)||f||g;if(!a)return 'missing';a.click();return a===f?'hold':a===g&&a.textContent==='Explore the map'?'end':'next'}""")
  if go=='hold':p.wait_for_function('__W().TOUR.k===2')
  if go=='missing':raise Exception('missing')
  if go=='end' or ev('__W().TOUR.i<0'):break
 print('exit',ev('__W().TOUR.i'))
 b.close()
