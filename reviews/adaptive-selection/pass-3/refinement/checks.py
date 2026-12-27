from validate import *
def log(*a):print(*a,flush=True)
def key(p,k):p.keyboard.press(k);p.wait_for_timeout(120)
def controls(p,W):
 p.set_default_timeout(3500)
 def state():return p.evaluate("()=>({...__W().LITE.V})")
 p.locator('#lite').focus();a=state();key(p,'+');p.wait_for_timeout(300)
 if a==state():p.mouse.move(W/2,200);p.mouse.wheel(0,-200)
 p.wait_for_timeout(300);b=state()
 p.keyboard.down('ArrowRight');p.wait_for_timeout(300);p.keyboard.up('ArrowRight');log('zoom then pan',a,b,state())
 p.locator('#menuBtn').click();p.locator('#hmSet').click()
 log('settings',p.locator('#settings').is_visible())
 if p.locator('#pinToggle').count():
  for _ in range(2):
   p.locator('#pinToggle').evaluate('e=>e.click()');p.wait_for_timeout(550)
   log('pins storage/count',p.evaluate("[localStorage.getItem('gbmap.pins'),document.querySelectorAll('.ap').length]"))
 key(p,'Escape');p.wait_for_timeout(800);log('restored',p.evaluate("[document.querySelectorAll('.ap:not(.unmarked)').length,document.querySelectorAll('.unmarked').length]"));log('settings exit',p.locator('#settings').is_hidden(),p.evaluate('document.activeElement.id'))
def group(p):
 p.evaluate("document.querySelector('#lite').focus()")
 for i in range(160):
  key(p,'Tab')
  if p.evaluate("document.activeElement.matches('.ap')"):break
 log('tab',i+1,p.evaluate("document.activeElement.outerHTML.slice(0,90)"))
 idx,items=p.evaluate("""()=>{let g=__W().groups,m=g.slice().sort((a,b)=>b.items.length-a.items.length)[0];return [g.indexOf(m),m.items.map(a=>a.name)]}""")
 log('largest',idx,items)
 if not p.evaluate("document.activeElement.matches('.ap')"):p.locator('.ap').first.focus()
 for j in range(idx):key(p,'ArrowRight')
 for j in [-1,0,len(items)//2,len(items)-1]:
  p.locator('.ap').nth(idx).focus();key(p,'Space' if j in [-1,0] else 'Enter')
  if j<0:
   key(p,'Escape');log('cancel, focus',p.evaluate("[document.querySelector('#nearby').open,document.activeElement===document.querySelectorAll('.ap')["+str(idx)+"]]"));continue
  def focus():return p.evaluate("document.activeElement.lastElementChild?.firstChild?.textContent||document.activeElement.innerText.slice(0,32)")
  for k in range(40):
   if focus()==items[j]:break
   if p.evaluate("document.activeElement.textContent==='Next'"):key(p,'Enter')
   else:key(p,'Tab')
  log('row',j,items[j],focus(),p.evaluate("document.querySelector('#nearby').scrollTop"))
  key(p,'Enter');log('card',p.evaluate("[idOf(__W().selected),document.querySelector('#card').hidden]"))
  key(p,'Escape');log('exit',p.evaluate("[document.querySelector('#card').hidden,document.activeElement.className]"))
  p.evaluate('__W().select(null);__W().flyTo(-1,14,112,.75)');p.wait_for_timeout(700)
def audit(p,W,H,B,d):
 p.evaluate("""d=>{let w=__W(),c=w.LITE.cx;if(!window.texts){window.texts={};let f=c.fillText;c.fillText=function(t,x,y,...r){texts[t]=[x,y-7,x+c.measureText(t).width,y+7];return f.call(this,t,x,y,...r)}}window.texts={};w.flyTo(-1,14,d,.75)}""",d)
 p.wait_for_timeout(800)
 snap(p,f'stress-{W}-{B}-{d}',True)
 log(W,B,d,p.evaluate("""()=>{let w=__W(),labels=Object.entries(texts).filter(([t,[x,y]])=>x>=0&&y>=0&&x<innerWidth&&y<innerHeight),over=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],pins=w.groups||[],sites=(w.points||[]).filter(a=>a.data.site),closed=sites.filter(a=>a.data.site.status==='closed'),active=sites.filter(a=>!a.data.site.status&&a.priority>0);
 return {labels:labels.length,overlap:labels.filter(([t,a],i)=>labels.slice(i+1).some(([u,b])=>over(a,b))).map(a=>a[0]),controls:labels.filter(([t,[x,y,r,b]])=>document.elementFromPoint((x+r)/2,(y+b)/2)?.id!=='lite'&&r<innerWidth).map(a=>a[0]),pinOverlap:labels.filter(([t,a])=>pins.some(({x,y,size:s})=>over(a,[x-s/2,y-s/2,x+s/2,y+s/2]))).map(a=>a[0]),zero:sites.filter(a=>!a.priority).length,low:active.filter(a=>a.priority<20).map(a=>[a.name,a.priority,a.size]).slice(0,2),closedNearActive:closed.filter(a=>active.some(b=>Math.hypot(a.x-b.x,a.y-b.y)<24)).map(a=>a.name),largest:Math.max(0,...pins.map(g=>g.items.length))}}"""))
with sync_playwright() as w:
 b=launch(w,True)
 for W,H in [(320,568),(844,390),(390,844),(1280,800)]:
  for B in 'B':
   p=page(b,B,W,H,True)
   for d in (24,57,112):audit(p,W,H,B,d)
   if B=='B' and W in [320,1280]:
    try:group(p)
    except Exception as e:log('group error',str(e)[:180])
   try:controls(p,W)
   except Exception as e:log('control error',str(e)[:180])
   p.close()
 b.close()
