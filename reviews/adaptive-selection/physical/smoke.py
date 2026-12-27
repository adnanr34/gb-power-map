from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for i in [1,2]:
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
  p.on('pageerror',lambda e:print('error',str(e)[:115],flush=True))
  p.goto(url);p.fill('#code','T0'+str(i));p.fill('#device','automation');p.check('#consent');p.click('#go')
  p.wait_for_selector('#next:visible',timeout=180000)
  print('session',i,p.inner_text('#status'),flush=True)
  if p.inner_text('#next')!='Show task':continue
  p.tap('#next',timeout=100000);print(p.inner_text('#prompt'),p.evaluate('row.state'),flush=True)
  p.tap('#stop',timeout=150000)
  print('abandon',p.evaluate('data.rows[0].reason'),flush=True)
  with p.expect_download() as dl:p.click('#save')
  print('download',dl.value.suggested_filename,flush=True)
  p.close()
 b.close()
