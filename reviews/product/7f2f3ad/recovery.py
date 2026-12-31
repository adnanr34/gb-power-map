source=open('browser.py').read().split('for item in sys.argv')[0]
source=source[:source.index("  card('Coryton')")]+'''  card("East Anglia solar")
  case='ok'
  hit('#openEnergy');hit('#goLive');wait(1300);esc()
  card("East Anglia solar")
  story()
''' +source[source.index(" except Exception as e:"):]
exec(source)
test('../gbcheck2','absent',0)
b.close()
