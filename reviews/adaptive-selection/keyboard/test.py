import sys,datetime,json
from harness import page,launch,snap,sync_playwright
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
   log['returnInitiallyHidden']=p.locator('#keyReturn').is_hidden()
   p.evaluate("""()=>{let w=__W();window.namesSeen={};if(w.LITE.on){let c=w.LITE.cx,fn=c.fillText;c.fillText=function(t,...args){namesSeen[t]=true;return fn.call(this,t,...args)}}w.flyTo(-1,14,112,.75)}""")
   p.wait_for_timeout(1600)
   for state in ['open','dismissed']:
    if state=='dismissed' and p.locator('#hintOk').is_visible():p.locator('#hintOk').click(timeout=15000)
    p.wait_for_timeout(700);p.evaluate("window.namesSeen={};__W().LITE.dirty=true");p.wait_for_timeout(800)
    snap(p,f+'-'+state,lite);record(p,state)
   p.locator('#lite' if lite else '#c').focus();key('Tab');a=record(p,'tab')
   def state(k):
    r=record(p,k);r['cue']=p.evaluate("()=>{const e=document.querySelector('#keyName'),b=e.getBoundingClientRect();return [e.hidden,e.textContent,b.top,b.bottom,getComputedStyle(e).zIndex]}")
   log['tipText']=p.locator('#hintTx').text_content()
   log['max']=p.evaluate("Math.max(...__W().groups.map(g=>g.items.length))")
   key('ArrowLeft');state('left')
   p.keyboard.down('ArrowRight');p.wait_for_timeout(550);p.keyboard.up('ArrowRight');state('held')
   n=json.load(open('../orientation/'+f+'.json'))['enter']['card'];log['target']=n
   key(n[0].lower());p.keyboard.insert_text(n[1:]);p.wait_for_timeout(250)
   log['matches']=p.locator('#pinFind section button').count()
   if p.locator('#pinFind').is_visible():
    log['tree']=p.locator('#pinFind').aria_snapshot()
    p.screenshot(path=f+'-find.jpg')
    if W==320:
     p.add_script_tag(path='/tmp/cand/src/tests/node_modules/axe-core/axe.min.js')
     log['axe']=p.evaluate("""async()=>{let r=await axe.run(document.querySelector('#pinFind'),{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']});return {violations:r.violations.map(v=>v.id),incomplete:r.incomplete.map(v=>v.id),passes:r.passes.length}}""")
    key('Enter');p.wait_for_timeout(600);state('enter')
    key('Escape');p.wait_for_timeout(900);state('return')
    p.screenshot(path=f+'-return.jpg')
    key('Enter');state('reopen');key('Escape');p.wait_for_timeout(800)
    key('/');key('Escape');state('cancel')
    key('ArrowRight');state('move')
    p.locator('.ap').first.focus();key('Tab');state('leave')
    log['returnHiddenAfterLeaving']=p.locator('#keyReturn').is_hidden()
   print(f,a['stops'],log.get('matches'),log.get('return',{}).get('focus'),flush=True)
   open(f+'.json','w').write(json.dumps(log,indent=2))
   p.close()
  b.close()
