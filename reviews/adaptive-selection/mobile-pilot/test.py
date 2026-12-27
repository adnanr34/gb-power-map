from playwright.sync_api import sync_playwright
import tempfile,subprocess,shutil,pathlib,time
with tempfile.TemporaryDirectory() as d,sync_playwright() as w:
 path=pathlib.Path(d)
 shutil.copytree('replay/study',path/'study')
 (path/'app.py').write_text(pathlib.Path('replay/app.py').read_text().replace("'127.0.0.1',3001","'127.0.0.1',3854"))
 proc=subprocess.Popen(['/usr/bin/python3','app.py'],cwd=d)
 try:
  b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  for W,H in [(448,867),(1280,864),(390,844)]:
   p=b.new_page(viewport=dict(width=W,height=H),has_touch=W<700,reduced_motion='reduce')
   p.on('pageerror',lambda e:print('ERROR',str(e)[:120]))
   def route(r):
    a=r.fetch()
    r.fulfill(response=a,body=a.text().replace('if(!window.studyRunning){scene.updateMatrixWorld();','if(true){scene.updateMatrixWorld();'))
   p.route('**/B.html',route)
   p.goto('http://127.0.0.1:3854/');p.wait_for_selector('button',timeout=140000)
   f=p.frames[-1];x,y,_=f.evaluate('guidePoint()')
   p.click('button');(p.touchscreen.tap if W<700 else p.mouse.click)(x,y+64)
   f.wait_for_selector('#fullReplay',timeout=8000)
   for width,height in [(W,H)]+([(320,632),(844,390)] if W==448 else []):
    p.set_viewport_size(dict(width=width,height=height));p.wait_for_timeout(350)
    c=f.locator('#card');bar=f.locator('#bar')
    print(width,height,c.inner_text()[:80],c.bounding_box(),bar.bounding_box(),f.inner_text('#rpTime'),flush=True)
    assert 'Midlands solar' in c.inner_text() and '12:00' in f.inner_text('#rpTime')
    assert c.bounding_box()['y']+c.bounding_box()['height']<=bar.bounding_box()['y']
    assert f.locator('#bar').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   p.set_viewport_size(dict(width=W,height=H))
   f.focus('#rpRange');p.keyboard.press('ArrowLeft');p.wait_for_timeout(500)
   assert '11:55' in f.inner_text('#rpTime')
   if W==448:p.keyboard.press('Escape')
   else:f.click('#fullReplay')
   assert f.is_visible('#rpPlay') and not f.is_visible('#card') and '11:55' in f.inner_text('#rpTime') and f.evaluate('document.activeElement.id')=='rpRange'
   print('PASS',W,flush=True);p.close()
 finally:proc.terminate();proc.wait()
