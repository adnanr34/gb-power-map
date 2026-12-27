from validate import *
with sync_playwright() as w:
 b=launch(w,True)
 p=page(b,'B',320,568,True)
 for name in ['Cottam','Fiddlers Ferry','Ferrybridge C']:
  p.evaluate('__W().select(null);__W().flyTo(-1,14,112,.75)');p.wait_for_timeout(700)
  r=p.evaluate("""n=>{let pts=__W().points,s=pts.find(p=>p.name===n),d=p=>Math.hypot(s.x-p.x,s.y-p.y),a=pts.filter(p=>p.data.site&&!p.data.site.status&&p.priority>0&&d(p)<24).sort((p,q)=>d(p)-d(q))[0];if(!a)return null;let x=.55*s.x+.45*a.x,y=.55*s.y+.45*a.y;return [x,y,document.elementFromPoint(x,y)?.id,a.name,d(a),a.priority]}""",name)
  print(name,r,flush=True)
  if r and r[2]=='lite':
   hit(p,320,*r[:2]);p.wait_for_timeout(500)
   print(p.evaluate("""()=>[idOf(__W().selected),[...document.querySelectorAll('#nearby[open]>button:not([hidden]):not([aria-expanded])')].map(b=>b.lastElementChild.firstChild.textContent)]"""),flush=True)
   p.screenshot(path='priority-'+name.split()[0]+'.jpg')
   p.keyboard.press('Escape')
 b.close()
with sync_playwright() as w:
 b=launch(w,False);p=page(b,'B',320,568,False)
 for W,H in [(320,568),(844,390)]:
  p.set_viewport_size(dict(width=W,height=H));p.evaluate('__W().flyTo(-1,14,112,.75)');p.wait_for_timeout(1800)
  p.locator('#menuBtn').tap();p.locator('#hmSet').tap();p.wait_for_timeout(1200)
  print(W,'before esc',p.evaluate("[document.activeElement.id,document.querySelector('#settings').hidden]"))
  p.keyboard.press('Escape')
  for delay in [350,1800]:
   p.wait_for_timeout(delay);print(W,delay,p.evaluate("[document.activeElement.id,document.querySelector('#settings').hidden]"))
 b.close()
