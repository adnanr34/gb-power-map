from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
base=Path('src/tests/node_modules/three')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for build in sys.argv[1:]:
  for W,H in ([(1366,850)] if 'desktop' in sys.argv[0] else [(390,844),(1366,850)]):
   p=b.new_page(viewport=dict(width=W,height=H),has_touch=W<500,reduced_motion='reduce')
   p.set_default_timeout(180000)
   p.on('pageerror',lambda e:print('ERROR',e,flush=True))
   p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
   def route(r):
    u=r.request.url
    if u.endswith('three.min.js'):r.fulfill(path=base/'build/three.min.js')
    elif u.endswith('OrbitControls.js'):r.fulfill(path=base/'examples/js/controls/OrbitControls.js')
    elif u.endswith('.html'):r.fulfill(content_type='text/html',body=Path(build+'.html').read_text().replace("if(CEL.on){celRender()}else","if(!window.paint){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else").replace("  updateLabels()});","  window.paint=false;updateLabels()});").replace("window.__W=()", "window.adaptTest=typeof pinChoices==='function'?(x,y,t)=>pinChoices(x,y,t).map(p=>p.data):null;window.__W=()").replace('window.__W=()=>({','window.__W=()=>({groups,points,placed,rpReady,pick,tXY,litePick,flyTo,select,selected,applyFilters,'))
    elif '127.0.0.1' in u:r.continue_()
    else:r.abort()
   p.route('**/*',route)
   p.goto('http://127.0.0.1:8765/audit.html',timeout=150000)
   p.wait_for_function("window.__W && !document.getElementById('loading')",timeout=90000)
   p.evaluate("document.getElementById('wlGo').click()")
   p.set_default_timeout(45000)
   for z,targets in [(105,['Drax','Coalburn battery','Manchester','Birmingham','Ferrybridge to Drax','Feckenham to Walham']),(32,['Heysham 1 & 2','Preston','Manchester','Heysham to Penwortham'])]:
    for i,target in enumerate(targets):
     p.evaluate('z=>{__W().select(null);__W().flyTo(-1,z===105?14:11,z,.75)}',z)
     p.wait_for_function('z=>{const w=__W();return Math.abs(w.camera.position.distanceTo(w.controls.target)-z)<0.3}',arg=z,timeout=45000)
     p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
     p.wait_for_timeout(650)
     if i==0:
      print('TRIAL',W,z,p.evaluate(Path('../review/measure.js').read_text()),flush=True)
      print(W,z,'groups, largest, label collisions',p.evaluate("""()=>{let {groups,placed}=__W();return [groups.length,Math.max(...groups.map(g=>g.items.length)),groups.filter(p=>placed.some(([l,t,r,b])=>p.x+20>l&&p.x-15<r&&p.y+15>t&&p.y-19<b)).length]}"""),flush=True)
     pos=p.evaluate("""([name,i])=>{const a=__W().points.find(p=>p.name===name);if(!a)return null;
      const u=innerWidth<500?6:3,x=a.x+(i%2?u:-u),y=a.y+u/2;return [x,y,document.elementFromPoint(x,y)?.id]}""",[target,i])
     if not pos or pos[2]!='c':
      print(W,z,target,'unavailable',pos,flush=True);continue
     x,y,_=pos
     if W<500:p.touchscreen.tap(x,y)
     else:p.mouse.click(x,y)
     p.wait_for_timeout(160)
     path='direct'
     if p.locator('#nearby').is_visible():
      path='chooser'
      def row():
       return p.evaluate("""name=>[...document.querySelectorAll('#nearby > button')].findIndex(b=>!b.hidden&&b.lastElementChild?.firstChild.textContent===name)""",target)
      idx=row()
      if idx<0 and p.locator('#nearby [aria-expanded]').count():
       p.locator('#nearby [aria-expanded]').click()
       path='expanded';idx=row()
      if idx<0:
       p.keyboard.press('Escape');print(W,z,target,'missing',flush=True);continue
      button=p.locator('#nearby > button').nth(idx)
      if W<500:button.tap()
      else:button.click()
     p.wait_for_timeout(120)
     actual=p.evaluate("""()=>{const w=__W(),s=w.selected;return [!document.querySelector('#card').hidden,s?.name||s?.[0]||(s?.a?.name+' to '+s?.b?.name)]}""")
     print(W,z,target,path,actual,flush=True)
   p.evaluate("""()=>{const w=__W();w.select(null);w.rpReady({t0:Date.UTC(2026,11,19),step:300000,n:3,f:{CCGT:[1000,9000,10000],WIND:[9000,5000,1000],NUCLEAR:[4000,4000,4000]},ws:{off:[],on:[],solar:[]}},'fixture');document.querySelector('#rpBtn').click()}""")
   for step in [0,2]:
    p.evaluate("s=>{const r=document.querySelector('#rpRange');r.value=s;r.dispatchEvent(new Event('input'))}",step)
    p.wait_for_timeout(750)
    print(W,'replay',step,p.evaluate("""()=>{const w=__W();return [w.VIEW()?.at,w.points.filter(p=>p.data.site?.t==='gas').reduce((n,p)=>n+p.size,0),w.groups.length]}"""),flush=True)
   p.close()
