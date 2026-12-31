exec(open('browser.py').read().split('for item in sys.argv')[0].replace("L('#rpRange').press('ArrowLeft')","L('#rpRange').press('Home' if case=='savedone' else 'ArrowLeft')").replace("print('RP',","""
  if case=='single':
   L('#rpRange').press('Home')
   for i in range(5):L('#rpRange').press('PageUp')
   wait(380)
  print('RP',""").replace("card('Coryton');card('South Humber');card('East Anglia solar')","card('Coryton');card('East Anglia solar')").replace('  story()',"""  story()
  if case=='absent':
   case='ok'
   hit('#openEnergy');hit('#goLive');wait(1300);print('RECOVERY',L('body').inner_text()[-300:]);esc();card('East Anglia solar')"""))
for case,age in [('single',0),('savedone',0),('absent',290),('allzero',20)]:test('../gbcheck2',case,age)
b.close()
