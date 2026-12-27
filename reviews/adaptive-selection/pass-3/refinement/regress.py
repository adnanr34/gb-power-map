from validate import *
def log(*args):print(*args,flush=True)
with sync_playwright() as w:
 b=launch(w,False)
 for W,H,ids in [(390,844,[0,4,11]),(1280,800,[2,3,4,5,11])]:
  p=page(b,'B',W,H,False)
  for i in ids:
   if not i:x,y,n,d,c=88.45625168059435,449.43392078782665,'Heysham to Penwortham',32,[-1,0,11]
   else:
    r=json.load(open(f'../../validation/{W}-B-{i:02}.json'));x,y,n=r['x'],r['y'],r['intended'];c=r['camera'][1];d=112 if i<=4 else 57 if i<=8 else 24
   p.evaluate("([c,d])=>{__W().select(null);__W().flyTo(c[0],c[2],d,.75)}",[c,d])
   p.wait_for_function('d=>Math.abs(__W().camera.position.distanceTo(__W().controls.target)-d)<.15',arg=d,timeout=90000)
   p.wait_for_timeout(1100)
   if W==1280:p.mouse.move(x,y);p.wait_for_timeout(300)
   log(W,n,x,y,p.evaluate("""([x,y])=>{let e=document.elementFromPoint(x,y),q=document.querySelector('#pinCue');return [e.id||e.innerText,q.hidden?null:q.textContent,idOf(__W().hovered)]}""",[x,y]))
   hit(p,W,x,y);p.wait_for_timeout(450)
   if p.locator('#nearby').is_visible():
    for k in range(15):
     rows=p.locator('#nearby > button')
     log('options',rows.all_inner_texts())
     if i==0 and k==0:p.screenshot(path='preston-list.jpg')
     match=rows.filter(has_text=n)
     if match.count():
      (match.first.click if W==1280 else match.first.tap)();break
     more=p.locator('#nearby nav button').filter(has_text='Next')
     if not more.count():p.keyboard.press('Escape');break
     more.click()
   p.wait_for_timeout(380)
   log('opened',p.evaluate("()=>document.querySelector('#card').hidden?null:idOf(__W().selected)"))
   if i==0:p.screenshot(path='preston-card.jpg')
  p.close()
 b.close()
