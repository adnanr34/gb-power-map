from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for tag in 'AB':
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
  p.on('pageerror',lambda e:print('ERROR',str(e)[:140],flush=True))
  def route(r):
   a=r.fetch()
   r.fulfill(response=a,body=a.text().replace('if(CEL.on){celRender()}else','if(true){scene.updateMatrixWorld();camera.updateMatrixWorld()}else'))
  p.route('**/'+tag+'.html',route)
  p.goto(url,timeout=90000)
  names=p.evaluate('targets')
  p.goto(url+tag+'.html',timeout=150000)
  for i,n in enumerate(names):
   try:
    state=p.evaluate('([i,n])=>prepareTrial(i,n)',[i,n])
    print(tag,i+1,n,state['mode'],state['zoom'],state['replay'],state['scenario'],flush=True)
    p.evaluate("()=>{if(!document.querySelector('#rp').hidden)document.querySelector('#rpClose').click();document.querySelector('#scen [data-s=live]').click()}")
   except Exception as e:print('FAIL',tag,i+1,str(e)[:140],flush=True)
  p.close()
 b.close()
