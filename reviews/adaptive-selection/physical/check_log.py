from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 for i in [1,2]:
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
  p.on('pageerror',lambda e:print('ERROR',str(e)[:120]))
  def route(r):
   a=r.fetch()
   r.fulfill(response=a,body=a.text().replace('const trialID=',"window.checkSite=n=>select({site:SITES.find(s=>s.name===n)});const trialID="))
  p.route('**/*.html',route)
  p.goto(sys.argv[1])
  p.evaluate("""i=>{let id='T0'+i;localStorage.setItem('physical01-'+id,JSON.stringify({id,cohort:'technical',order:i===1?'AB':'BA',rows:Array(13).fill({})}))}""",i)
  p.fill('#code','T0'+str(i));p.fill('#device','automation');p.check('#consent');p.click('#go')
  p.wait_for_selector('#next:visible',timeout=150000)
  assert p.inner_text('#next')=='Show task',p.inner_text('#status')
  p.tap('#next');f=p.frames[-1]
  f.evaluate("checkSite('Dinorwig')")
  f.evaluate("setTimeout(()=>checkSite('Great Yarmouth'),20)")
  p.wait_for_timeout(350)
  r=p.evaluate('data.rows.at(-1)')
  print(i,r['cards'],r['first'],r['eventual'],r['reason'])
  assert r['cards']==['Dinorwig','Great Yarmouth'] and not r['first'] and r['eventual']
  p.close()
 b.close()
