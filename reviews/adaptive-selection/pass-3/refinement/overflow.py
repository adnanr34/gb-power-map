from validate import *
with sync_playwright() as w:
 b=launch(w,True)
 p=page(b,'B',320,568,True)
 for which in ('first','middle','last'):
  p.evaluate("__W().select(null);__W().flyTo(-1,14,112,.75)");p.wait_for_timeout(900)
  n=p.locator('.unmarked').count();g=p.locator('.ap:not(.unmarked)').count()
  k={'first':0,'middle':n//2,'last':n-1}[which]
  p.locator('#lite').focus();p.keyboard.press('Tab')
  for j in range(g+k):p.keyboard.press('ArrowRight')
  p.wait_for_timeout(220)
  print(which,g,n,g+k,p.evaluate("()=>[document.activeElement.textContent,document.activeElement===document.querySelectorAll('.unmarked')["+str(k)+"],getComputedStyle(document.activeElement).opacity]"),flush=True)
  p.screenshot(path='overflow-'+which+'.jpg')
  p.keyboard.press('Enter');p.wait_for_timeout(400)
  print('card',p.evaluate("[idOf(__W().selected),document.querySelector('#card').hidden]"),flush=True)
  p.keyboard.press('Escape');p.wait_for_timeout(250)
 b.close()
