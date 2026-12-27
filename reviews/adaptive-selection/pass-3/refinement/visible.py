from validate import *
with sync_playwright() as w:
 b=launch(w,False)
 for W,H,d,x,y in [(390,844,32,88.45625168059435,449.43392078782665),(1280,800,112,646.7683889731711,429.95188810413083)]:
  p=page(b,'B',W,H,False)
  p.evaluate('d=>__W().flyTo(-1,d==32?11:14,d,.75)',d);p.wait_for_timeout(1500)
  snap(p,'visible-'+str(W),False)
  if W==1280:
   p.mouse.move(x-10,y);p.wait_for_timeout(200);p.mouse.move(x,y);p.wait_for_timeout(600)
   print(p.evaluate("[document.querySelector('#pinCue').hidden,document.querySelector('#pinCue').textContent,idOf(__W().hovered)]"),flush=True)
   p.screenshot(path='cue.jpg')
  hit(p,W,x,y);p.wait_for_timeout(400)
  if p.locator('#nearby').is_visible():
   p.screenshot(path='visible-list-'+str(W)+'.jpg')
   row=p.locator('#nearby > button').first
   (row.tap if W==390 else row.click)();p.wait_for_timeout(450)
  print(W,p.evaluate("[idOf(__W().selected),document.querySelector('#card').hidden]"),flush=True)
  p.screenshot(path='visible-card-'+str(W)+'.jpg')
  p.close()
 b.close()
