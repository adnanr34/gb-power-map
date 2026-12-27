from harness import *
with sync_playwright() as w:
 b=launch(w,True)
 for W,H in [(320,568),(1280,800)]:
  p=page(b,'B',W,H,True);p.evaluate('__W().flyTo(-1,14,112,.75)');p.wait_for_timeout(900)
  p.locator('#lite').focus()
  def scale():return p.evaluate('__W().LITE.V.s')
  print(W,scale(),flush=True)
  for k in ['+','-']:
   p.keyboard.down(k);p.wait_for_timeout(500);p.keyboard.up(k);print(k,scale(),flush=True)
  for k in ['nearer','further']:
   p.locator('#'+k).click();p.wait_for_timeout(450);print(k,scale(),flush=True)
  p.close()
 b.close()
