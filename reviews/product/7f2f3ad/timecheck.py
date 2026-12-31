source=open('browser.py').read().split('for item in sys.argv')[0]
source=source[:source.index("  card('Coryton')")]+'''  def read():print(L('#tourBody').inner_text().replace('\\n',' ')[:900],flush=True)
  def chapter(i):
   hit('#jGuide');hit('#tourNav button:nth-child('+str(i)+')');wait(300)
  def journey():
   hit('#menuBtn');hit('#hmTour');hit('#townEx');hit('#thot');read();hit('[data-guess=wind]');read();hit('#thot' if L('#thot').is_visible() else '#tourGo');hit('[data-src=sol]');read()
   hit('#tourMore');read();esc();esc()
  journey()
  hit('#quickReplay');wait(1400);L('#rpRange').press('Home');wait(200)
  for i in range(5):L('#rpRange').press('PageUp')
  wait(500);print('RP',L('#rp').inner_text());journey()
''' +source[source.index(" except Exception as e:"):]
exec(source)
test('../gbcheck2','absent',20)
b.close()
