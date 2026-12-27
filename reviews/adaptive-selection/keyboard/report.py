import json,glob
for f in sorted(glob.glob('*.json')):
 r=json.load(open(f));old=json.load(open('../orientation/'+f))
 print(f,r['tipText'],r.get('axe',''),len(old['open']['names']),len(r['open']['names']),old['tab']['stops'],r['tab']['stops'],r['max'],r['held']['cam']==r['tab']['cam'],r['matches'])
 for k in ['enter','return','reopen','cancel','move','leave']:
  if k in r: print(k,r[k]['focus'][:27],r[k]['card'],r[k]['idx'])
