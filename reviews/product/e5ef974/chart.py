source=open('timecheck.py').read().replace("hit('#tourMore');read();esc();esc()","hit('#tourMore');read();esc();chapter(6);wait(2400);read();esc()").replace("  hit('#quickReplay');wait(1400);","  hit('#quickReplay');wait(1400);")
exec(source)
