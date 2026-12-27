from validate import *
src=Path('checks.py').read_text().split('with sync_playwright()')[0]
exec(src.replace("document.activeElement.querySelector('span')?.firstChild","document.activeElement.lastElementChild?.firstChild").replace('document.activeElement.className','document.activeElement.outerHTML.slice(0,85)'))
with sync_playwright() as w:
 b=launch(w,True)
 for W,H in [(320,568),(1280,800)]:
  p=page(b,'B',W,H,True)
  p.evaluate('__W().flyTo(-1,14,112,.75)');p.wait_for_timeout(800)
  log(W)
  group(p)
  for n in ['Cottam','Fiddlers Ferry','Ferrybridge C']:
   p.evaluate('__W().select(null);__W().flyTo(-1,14,112,.75)');p.wait_for_timeout(700)
   a=p.evaluate("""n=>{let pts=__W().points,s=pts.find(p=>p.name===n);if(!s)return null;return [s.x,s.y,document.elementFromPoint(s.x,s.y)?.id,pts.filter(p=>p.data.site&&!p.data.site.status&&p.priority>0&&Math.hypot(s.x-p.x,s.y-p.y)<(innerWidth===320?24:14)).map(p=>p.name)]}""",n)
   if not a or a[2]!='lite':continue
   hit(p,W,*a[:2]);p.wait_for_timeout(400)
   log(n,a,p.evaluate("""()=>[idOf(__W().selected),[...document.querySelectorAll('#nearby[open]>button:not([hidden]):not([aria-expanded])')].map(b=>b.lastElementChild.firstChild.textContent)]"""))
   key(p,'Escape')
  p.close()
 b.close()
