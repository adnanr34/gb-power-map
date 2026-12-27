from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,time,datetime
names='Capenhurst batteries|Northern solar|Sheffield|Ratcliffe to Enderby|Cleve Hill solar & battery|Newcastle|West Wales solar|Iron Acton battery|Ocker Hill batteries|Coryton|Bolney to Rowdown|Liverpool|Wilton battery|South East solar'.split('|')
def page(b,B,W,H,lite):
 p=b.new_page(viewport=dict(width=W,height=H),has_touch=W!=1280,reduced_motion='reduce',timezone_id='UTC')
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 base=Path('/tmp/cand/src/tests/node_modules/three')
 html=Path('/tmp/'+('keymap' if B=='B' else 'study')+'/audit.html').read_text().replace("if(CEL.on){celRender()}else","if(!window.paint){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else").replace("  updateLabels()});","  window.paint=false;updateLabels()});").replace('window.__W=()=>({','window.__W=()=>({LITE,hovered,lnName,rpReady,rpSet,pick,tXY,litePick,selected,applyFilters,'+('groups,points,placed,' if B=='B' else ''))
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
def launch(w,lite):
 return w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl' if lite else '--use-angle=swiftshader'])
