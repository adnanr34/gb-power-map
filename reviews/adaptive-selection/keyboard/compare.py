from pathlib import Path
import json
paths=['lite320','lite390','lite844','lite1280','map390','map1280']
for name in paths:
 f=Path(name+'.json')
 a,b=[json.loads(p.read_text()) for p in (Path('../orientation')/f,f)]
 assert a['open']['cam']==b['open']['cam'] and a['tab']['cam']==b['tab']['cam']
 assert b['returnInitiallyHidden'] and b['returnHiddenAfterLeaving']
 assert b['enter']['card']==b['reopen']['card']==b['target']
 assert b['return']['cue'][0:2]==[False,b['target']]
 assert b['return']['focus']==b['cancel']['focus']
 assert b['held']['cam']==b['tab']['cam'] and b['max']<=6
 assert b['leave']['idx']==-1 and b['move']['idx']>=0
 print(name,a['tab']['stops'],b['tab']['stops'],len(a['open']['names']),len(b['open']['names']),b['target'],b['leave']['focus'])
