# Extra checks only. Avoid a costly GPU repaint for each repeated pick.
import validate as v
from pathlib import Path
v.snap=lambda *args:None
with v.sync_playwright() as w:
 for W,H in [(390,844),(1280,800)]:
  for lite,ids in [(False,range(11)),(True,range(11,14))]:
   b=v.launch(w,lite);p=v.page(b,'B',W,H,lite)
   for i in ids:v.trial(p,'B',W,i)
   b.close()
