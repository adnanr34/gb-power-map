"""Exercise the private timer with synthetic sessions, no human results."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 for i in [1,2]:
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
  p.goto(sys.argv[1])
  p.evaluate("""i=>{let id='T0'+i;localStorage.setItem('physical01-'+id,JSON.stringify({id,cohort:'technical',order:i===1?'AB':'BA',rows:Array(11).fill({})}))}""",i)
  p.fill('#code','T0'+str(i));p.fill('#device','automation');p.check('#consent');p.tap('#go')
  p.wait_for_selector('#next:visible',timeout=180000)
  p.tap('#next')
  if i==1:p.tap('#stop')
  else:p.wait_for_timeout(31000)
  r=p.evaluate('data.rows.at(-1)')
  assert r['reason']==('abandoned' if i==1 else 'timeout') and not r['first']
  with p.expect_download() as dl:p.click('#save')
  print(r['build'],r['reason'],r['ms'],dl.value.suggested_filename,flush=True)
  p.close()
 b.close()
