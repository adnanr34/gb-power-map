from fixture import *
from playwright.sync_api import sync_playwright
from pathlib import Path
w=sync_playwright().start()
b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
def test(root,case,age):
 print('START',root,case,age,flush=True)
 p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce',ignore_https_errors=True)
 p.set_default_timeout(5500)
 p.on('pageerror',lambda e:print('error',str(e)[:140]))
 base='https://review.invalid/'
 if case!='real':p.clock.set_fixed_time(T)
 def route(r):
  url=r.request.url
  if url.startswith(base):return r.fulfill(path=root+'/index.html',content_type='text/html')
  if url.endswith(('three.min.js','OrbitControls.js')):return r.fulfill(path=url.split('/')[-1],content_type='application/javascript')
  if case=='real' and ('elexon' in url or 'raw.githubusercontent' in url):return r.continue_()
  try:
   if case.startswith('saved'):
    if 'raw.githubusercontent' not in url:raise IOError()
    s=json.load(open(case[5:]+'.json'))
   else:s=data(url,case,age)
   r.fulfill(json=s,headers={'Access-Control-Allow-Origin':'*'})
  except IOError:r.abort()
 p.route('**/*',route)
 L=p.locator
 wait=p.wait_for_timeout
 def hit(sel):L(sel).first.click();wait(120)
 def esc():p.keyboard.press('Escape');wait(120)
 def card(name):
  p.keyboard.press('/');L('#q').fill(name);L('#q').press('Enter');wait(180);print('CARD',L('#card').inner_text().replace('\n',' ')[:166]);esc()
 def story():
  hit('#menuBtn');hit('#hmTour');hit('#townEx');hit('#thot');hit('[data-guess=wind]');wait(250)
  def read():print('J',L('#tourBody').inner_text().replace('\n',' ')[:420])
  read();hit('#thot' if L('#thot').is_visible() else '#tourGo');hit('[data-src=sol]');read();hit('#tourMore');read();esc();hit('[data-src=gas]');read();esc()
 try:
  resp=p.goto(base+'?nowelcome',wait_until='domcontentloaded',timeout=60000);print(hashlib.sha256(resp.body()).hexdigest()[:10])
  hit('#noGLok');wait(11000 if case=='real' else 1400);print('MAP',L('#glance').inner_text().replace('\n',' '))
  card('Coryton');card('South Humber');card('East Anglia solar')
  hit('#quickReplay');L('#rpRange').wait_for(state='visible');wait(5500 if case=='real' else 1500);L('#rpRange').press('Home' if case=='single' else 'ArrowLeft');
  if case=='single':
   for i in range(5):L('#rpRange').press('PageUp')
  wait(250)
  print('RP',L('#rp').inner_text().replace('\n',' ')[:160]);card('Coryton');card('South Humber');card('East Anglia solar')
  if case in ('single','null','absent'):story()
  if L('#rpClose').is_visible():hit('#rpClose')
  story()
 except Exception as e:print('FAIL',str(e)[:350],L('body').inner_text()[-220:])
 finally:p.close()
for item in sys.argv[1:]:
 a=item.split(':');test('../gbcheck2' if a[0]=='old' else '../gb4',a[1],int(a[2]) if len(a)>2 else 0)
b.close()
