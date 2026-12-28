from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
 p.set_content(Path('/workspace/shared/Label-placement.html').read_text())
 assert p.evaluate('document.images.length===22&&Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)')
 for option in p.locator('option').evaluate_all('els=>els.map(e=>e.value)'):
  p.select_option('select',option)
  assert p.locator('section:visible').get_attribute('id')==option
  for j,n in enumerate((1,1,2)):
   p.locator('#mode button').nth(j).tap()
   assert p.locator('img:visible').count()==n
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print(option,'passed')
