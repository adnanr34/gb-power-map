import json,glob
for f in sorted(glob.glob('*.json')):
 r=json.load(open(f));o=r['open'];a=r['tab']
 print(f,len(o['names']),len(a['names']),o['stops'],a['stops'],a['groups'],a['overflow'],a['stops']//2)
 print('first',a['focus'],'wrap',r['left']['idx'],'extra',r['first extra']['focus'],'opened',r['enter']['card'],'exit',r['escape']['focus'][:8],'next',r['next tab']['idx'],'stable',r['before hold']['cam']==r['after hold']['cam'])
 print('new',set(a['names'])-set(o['names']))
