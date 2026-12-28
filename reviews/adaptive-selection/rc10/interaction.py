from playwright.sync_api import sync_playwright
from pathlib import Path
import datetime
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 p.on('pageerror',lambda e:print('PAGE ERROR',e))
 def route(r):
  u=r.request.url
  if u.startswith('http://localhost:3000/combined/'):r.continue_()
  elif u.endswith(('three.min.js','OrbitControls.js')):r.fulfill(path=Path('../replay/study')/u.split('/')[-1])
  else:r.abort()
 p.route('**/*',route)
 p.add_init_script("localStorage.setItem('gbmap.liteAsked','1');localStorage.setItem('gbmap.welcome','1')")
 p.goto('http://localhost:3000/combined/',timeout=90000)
 p.wait_for_function("!document.querySelector('#loading')",timeout=90000)
 p.evaluate("document.querySelector('#noGL').hidden=true;if(!document.querySelector('#welcome').hidden)document.querySelector('#wlGo').click()")
 p.wait_for_timeout(1500)
 g=p.locator('#pinLayer button[aria-label*="nearby"]').first
 print(b.version,datetime.datetime.now(datetime.timezone.utc),g.get_attribute('aria-label'))
 g.focus();p.keyboard.press('Enter');p.wait_for_selector('#nearby[open]');p.keyboard.press('Escape');p.wait_for_selector('#nearby',state='hidden')
 print('closed chooser',p.evaluate('document.activeElement.getAttribute("aria-label")'))
 r=g.bounding_box()
 p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
 row=p.locator('#nearby .places button').first
 print('choose',row.inner_text());row.tap()
 p.wait_for_selector('#card',state='visible')
 print('selected',p.locator('#card').inner_text()[:90],p.locator('#cardFly').is_visible(),p.locator('#cardShare').is_visible())
 p.tap('#close');p.wait_for_selector('#card',state='hidden')
 print('closed card');b.close()
