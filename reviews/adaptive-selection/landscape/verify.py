from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
 p.set_content(Path('/workspace/shared/Landscape-replay.html').read_text())
 assert p.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)')
 for label,n in [('Accepted',9),('Proposed',9),('Both',18)]:
  p.get_by_role('button',name=label).tap()
  assert p.locator('img:visible').count()==n
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print(label,n)
