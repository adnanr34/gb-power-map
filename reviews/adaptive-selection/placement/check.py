from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,datetime,csv,traceback,hashlib
root=Path('../replay/study')
B=sys.argv[1];out=Path(sys.argv[2]);out.mkdir()
file=Path('../../labels/index.html' if B=='A' else '../../placement/index.html')
csvfile=open(out/'attempts.csv','w',buffering=1)
csvfile.write(Path('../../evidence/reviews/attempts.csv').read_text().strip()+'\n')
def run(b):
 p=b.new_page(viewport={'width':448,'height':803},is_mobile=True,has_touch=True,reduced_motion='reduce',timezone_id='UTC')
 p.clock.set_fixed_time('2026-12-19T02:00:00Z')
 p.on('pageerror',lambda e:print('PAGE ERROR',e))
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 html=file.read_text()
 hook="""window.lab=()=>{
 const entries=()=>IMEX.lbl.map(([ss,l])=>{let e=l.el,r=e.getBoundingClientRect(),s=getComputedStyle(e),i=getComputedStyle(e,'::before');
 return {name:ss[0].country,value:ss.reduce((a,c)=>a+c.out,0),text:e.textContent,title:e.title,rect:[r.x,r.y,r.width,r.height],visible:l.vis,fg:s.color,bg:s.backgroundColor,icon:i.color,glyph:i.content,idle:e.classList.contains('idle')}});
 return {init:()=>{clearTimeout(hintT);$('hint').hidden=true;setQuality('low')},
 move:([lo,la,d])=>{if(!d)return;let [x,z]=P(lo,la);tween=null;controls.target.set(x,0,z);camera.position.set(x,d*Math.cos(.66),z+d*Math.sin(.66));controls.update()},
 sky:idle=>{state.tod='auto';todCur.set=false;setMood();skyChip();if(idle){for(const s of icSites())s.out=0;icLabels()}},
 card:()=>select({city:CITIES.find(c=>c[0]==='London')}),
 read:()=>({blocks:['hud','bar','magnify','hint','card'].map(id=>{let e=$(id),r=e.getBoundingClientRect();return [id,r.x,r.y,r.width,r.height,getComputedStyle(e).visibility]}),title:selected?.name||selected?.[0]||null,cam:[...camera.position.toArray(),...controls.target.toArray()],el:todCur.el,night:document.body.classList.contains('afterDark'),snapshot:LIVE.at,clock:new Date().toISOString(),viewport:[innerWidth,innerHeight],layers:state.f,labels:entries(),other:labels.filter(l=>l.vis&&l.cls!=='country').map(l=>[l.el.textContent,l.el.style.transform])})}};"""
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
 p.wait_for_function("window.lab&&!document.querySelector('#loading')",timeout=180000)
 ev("if(!document.querySelector('#welcome').hidden)document.querySelector('#wlGo').click()")
 wait(950);ev('lab().init()')
 for case,W,H,lo,la,d in [('opening',448,803,0,0,0),('east',390,844,1.85,54.2,115),('west',320,568,-5.7,53.7,95),('channel',844,390,.25,51.6,57),('card',390,844,1.85,54.2,115),('turn',844,390,0,0,0),('back',390,844,0,0,0),('closed',390,844,0,0,0),('idle',390,844,1.85,54.2,115)]:
  p.set_viewport_size(dict(width=W,height=H));wait(500);ev('v=>lab().move(v)',[lo,la,d])
  if case=='card':ev('lab().card()');wait(650)
  if case=='closed':p.tap('#close');wait(700)
  for hour in (('02','12') if case in ('east','channel') else ('02',)):
   key=case+hour;start=datetime.datetime.now(datetime.timezone.utc).isoformat()
   try:
    p.clock.set_fixed_time('2026-12-19T'+hour+':00:00Z')
    ev('idle=>lab().sky(idle)',case=='idle');wait(600)
    ev('window.paint=true');p.wait_for_function('!window.paint',timeout=180000);wait(200)
    v=ev('lab().read()')
    (out/(key+'.json')).write_text(json.dumps(v,indent=1))
    print(key,v['night'],round(v['el']),[l['text'] for l in v['labels'] if l['visible']],flush=True)
    p.screenshot(path=out/(key+'.png'),timeout=180000)
   except Exception:
    print(traceback.format_exc());raise
   finally:
    csv.writer(csvfile).writerow([out.name,start,key,'T','Codex','mobile','Chromium','emulated',b.version,f'{W}x{H}','touch' if case=='closed' else 'scripted card' if case=='card' else 'visual',hashlib.sha256(file.read_bytes()).hexdigest(),B,key,d or ('opening' if case=='opening' else 'retained'),key+'.json','London' if case=='card' else '',json.dumps([v['title']]) if 'v' in locals() and v['title'] else '','','','','diagnostic','','','','','',key+'.json'])
 p.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 run(b)
