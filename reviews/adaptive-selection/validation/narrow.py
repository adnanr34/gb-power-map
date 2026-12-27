from validate import *
with sync_playwright() as w:
 b=launch(w,False)
 for B in 'AB':
  p=page(b,B,320,568,False)
  p.set_default_timeout(90000)
  for W,H in [(320,568),(844,390)]:
   p.set_viewport_size(dict(width=W,height=H))
   p.evaluate('__W().flyTo(-1,14,112,.75)')
   p.wait_for_timeout(1800)
   snap(p,f'narrow-{W}-{B}',False)
   print(W,B,p.evaluate("""()=>{let w=__W();return {camera:w.camera.position.toArray(),groups:w.groups?.length,overControls:w.groups?.filter(g=>document.elementFromPoint(g.x,g.y)?.id!=='c').map(g=>g.name),labels:w.groups?.filter(p=>w.placed.some(([l,t,r,b])=>p.x+20>l&&p.x-15<r&&p.y+15>t&&p.y-19<b)).length}}"""),flush=True)
   p.locator('#menuBtn').tap();p.locator('#hmSet').tap()
   print('settings',p.locator('#settings').bounding_box(),flush=True)
   p.keyboard.press('Escape');p.wait_for_timeout(350)
   print('exit',p.locator('#settings').is_hidden(),p.evaluate('document.activeElement.id'),flush=True)
  p.close()
 b.close()
