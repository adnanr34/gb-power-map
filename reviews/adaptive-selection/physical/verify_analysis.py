"""Synthetic unit cases only. Never write them into a study folder."""
from pathlib import Path
import json,subprocess,sys,tempfile
with tempfile.TemporaryDirectory() as tmp:
 p=Path(tmp)
 for i in ['X01','T01','P01','P02','D01','D02']:
  order='AB' if i[-1]=='1' else 'BA'
  d=dict(id=i,cohort='physical' if i[0] in 'PD' else 'excluded',plan='9d5bcbe96c92d10c1ef53ac0d99f53a11659757b',order=order,rows=[])
  for j in range(28):
   b=order[j//14]
   d['rows'].append(dict(task=j%14+1,build=b,cards=['example'] if b=='B' else ['wrong','example'],target='example',reason='correct',ms=1400))
  (p/(i+'.json')).write_text(json.dumps(d))
 out=subprocess.check_output([sys.executable,'analyse.py',tmp],text=True)
 assert out.count('all first 0 / 28 eventual 28 / 28')==2
 assert out.count('all first 28 / 28 eventual 28 / 28')==2
 assert out.count('B-A first 95% interval 100.0 100.0 valid draws 10000')==2
 print('Pilot exclusion, build order, wrong first card, recovery and paired resampling passed.')
