from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
base=Path('src/tests/node_modules/three')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-webgl'])
 for build in sys.argv[1:]:
  for W,H in [(390,844),(1366,850)]:
   p=b.new_page(viewport=dict(width=W,height=H),has_touch=W<500,reduced_motion='reduce')
   p.on('pageerror',lambda e:print('ERROR',e,flush=True))
   p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
   def route(r):
    u=r.request.url
    if u.endswith('three.min.js'):r.fulfill(path=base/'build/three.min.js')
    elif u.endswith('OrbitControls.js'):r.fulfill(path=base/'examples/js/controls/OrbitControls.js')
    elif u.endswith('.html'):r.fulfill(content_type='text/html',body=Path(build+'.html').read_text().replace("if(CEL.on){celRender()}else","if(!window.paint){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else").replace("  updateLabels()});","  window.paint=false;updateLabels()});").replace("window.__W=()", "window.adaptTest=typeof pinChoices==='function'?(x,y,t)=>pinChoices(x,y,t).map(p=>p.data):null;window.__W=()").replace('window.__W=()=>({','window.__W=()=>({groups,points,rpReady,pick,tXY,litePick,flyTo,select,selected,applyFilters,'))
    elif '127.0.0.1' in u:r.continue_()
    else:r.abort()
   p.route('**/*',route)
   p.goto('http://127.0.0.1:8765/audit.html',timeout=150000)
   p.wait_for_function("window.__W && !document.getElementById('loading')",timeout=90000)
   p.evaluate("document.getElementById('wlGo').click()")
   p.evaluate("__W().flyTo(-1,14,105)")
   p.wait_for_timeout(1000)
   p.evaluate("""()=>{const w=__W();w.select(null);w.rpReady({t0:Date.UTC(2026,11,19),step:300000,n:3,f:{CCGT:[1000,9000,10000],WIND:[9000,5000,1000],NUCLEAR:[4000,4000,4000]},ws:{off:[],on:[],solar:[]}},'fixture');document.querySelector('#rpBtn').click()}""")
   for step in [0,2]:
    p.evaluate("s=>{const r=document.querySelector('#rpRange');r.value=s;r.dispatchEvent(new Event('input'))}",step)
    p.wait_for_timeout(750)
    print(W,'replay',step,p.evaluate("""()=>{const w=__W();return [w.VIEW()?.at,w.points.filter(p=>p.data.site?.t==='gas').reduce((n,p)=>n+p.size,0),w.groups.length]}"""),flush=True)
   p.close()
