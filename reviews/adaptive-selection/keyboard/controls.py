from harness import *
with sync_playwright() as w:
 b=launch(w,True)
 for W,H in [(320,568),(1280,800)]:
  p=page(b,'B',W,H,True);p.set_default_timeout(10000)
  def press(k):p.keyboard.press(k);p.wait_for_timeout(130)
  def info(label):print(W,label,p.evaluate("""()=>{const e=document.activeElement,w=__W();return [e.id||e.getAttribute('aria-label')||e.innerText.slice(0,40),w.LITE.V,w.groups.length,document.querySelector('#nearby').open,idOf(w.selected)]}"""),flush=True)
  p.evaluate("__W().flyTo(-1,14,112,.75)");p.wait_for_timeout(1200)
  p.locator('#hintOk').click();p.wait_for_timeout(900)
  i=p.evaluate('__W().groups.findIndex(g=>g.items.length===6)')
  p.locator('.ap').nth(i).focus();info('origin');press('Space');info('space');press('Escape');info('cancel')
  press('Enter')
  for _ in range(9):
   if p.evaluate("document.activeElement.textContent==='Next'"):break
   press('Tab')
  info('page control');press('Enter');info('last item');press('Enter');info('card');press('Escape');p.wait_for_timeout(800);info('return')
  p.locator('#lite').focus();info('start');press('+');p.wait_for_timeout(400);info('zoom')
  p.keyboard.down('ArrowRight');p.wait_for_timeout(450);p.keyboard.up('ArrowRight');info('pan')
  for _ in range(2):
   p.locator('#menuBtn').click();p.locator('#hmSet').click();p.wait_for_timeout(500)
   p.locator('#pinToggle').focus();press('Space');press('Escape');p.wait_for_timeout(1000)
   print('stored',p.evaluate("localStorage.getItem('gbmap.pins')"),flush=True);info('pins')
  p.close()
 b.close()
