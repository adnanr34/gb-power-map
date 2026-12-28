from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:3000/journey-review.html')
 assert p.evaluate('document.images.length===44 && [...document.images].every(i=>i.complete&&i.naturalWidth>0)')
 for width,height in [(390,844),(844,390),(320,568)]:
  p.set_viewport_size({'width':width,'height':height})
  for i in range(22):
   p.select_option('select',value=str(i))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth&&document.querySelectorAll("section:not([hidden])").length===1')
  p.click('#prev');assert p.input_value('select')=='20'
  p.click('#next');assert p.input_value('select')=='21'
  for i in range(3):
   p.locator('#mode button').nth(i).click()
   assert p.locator('img:visible').count()==(2 if i==2 else 1)
  print(width,'ok')
 assert not errors,errors
 b.close()
