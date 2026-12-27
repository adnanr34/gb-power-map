import sys,datetime,json
sys.path.insert(0,'../pass-3/refinement')
from validate import page,launch,snap,sync_playwright
def record(p,label):
 a=p.evaluate("""()=>{const w=__W(),e=document.activeElement,btn=[...document.querySelectorAll('.ap')],r=document.querySelector('#hint').getBoundingClientRect(),s=w.selected;
 return {focus:e.getAttribute('aria-label')||e.id||e.tagName,idx:btn.indexOf(e),stops:btn.length,groups:w.groups.length,overflow:btn.filter(b=>b.matches('.unmarked')).length,cam:w.LITE.on?w.LITE.V:w.controls.target.toArray(),tip:[r.width,r.height],names:w.LITE.on?Object.keys(window.namesSeen):[...document.querySelectorAll('.lb.city')].filter(b=>b.offsetWidth).map(b=>b.textContent),card:document.querySelector('#card').hidden?null:idOf(s),dialog:document.querySelector('#nearby').open}}""")
 log[label]=a
 return a
def key(k):
 p.keyboard.press(k);p.wait_for_timeout(160)
with sync_playwright() as w:
 for lite in [True,False]:
  b=launch(w,lite)
  for W,H in ([(320,568),(844,390),(390,844),(1280,800)] if lite else [(390,844),(1280,800)]):
   f=('lite' if lite else 'map')+str(W)
   log={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browser':b.version}
   p=page(b,'B',W,H,lite)
   p.evaluate("""()=>{let w=__W();window.namesSeen={};if(w.LITE.on){let c=w.LITE.cx,fn=c.fillText;c.fillText=function(t,...args){namesSeen[t]=true;return fn.call(this,t,...args)}}w.flyTo(-1,14,112,.75)}""")
   p.wait_for_timeout(1600)
   for state in ['open','dismissed']:
    if state=='dismissed' and p.locator('#hintOk').is_visible():p.locator('#hintOk').click(timeout=15000)
    p.wait_for_timeout(700);p.evaluate("window.namesSeen={};__W().LITE.dirty=true");p.wait_for_timeout(800)
    snap(p,f+'-'+state,lite);record(p,state)
   p.locator('#lite' if lite else '#c').focus();key('Tab');a=record(p,'tab')
   if a['idx']==0:
    key('ArrowLeft');record(p,'left');key('ArrowRight')
    for i in range(a['groups']):p.keyboard.press('ArrowRight')
    p.wait_for_timeout(300);u=record(p,'first extra')
    p.screenshot(path=f+'-focus.jpg')
    key('Enter');p.wait_for_timeout(550);record(p,'enter')
    key('Escape');p.wait_for_timeout(800);record(p,'escape')
    key('Tab');record(p,'next tab')
    p.locator('.ap').first.focus();record(p,'before hold')
    p.keyboard.down('ArrowRight');p.wait_for_timeout(550);p.keyboard.up('ArrowRight');record(p,'after hold')
   print(f,a['stops'],a['groups'],log.get('escape',{}).get('focus'),flush=True)
   open(f+'.json','w').write(json.dumps(log,indent=2))
   p.close()
  b.close()
