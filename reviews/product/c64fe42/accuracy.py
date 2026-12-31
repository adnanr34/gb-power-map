import hashlib,subprocess,pathlib
d=pathlib.Path('../gbproof/reviews/product/e147b6e')
for row in (d/'inputs.tsv').read_text().splitlines()[1:]:
 n,h,url=row.split('\t')
 if not n.startswith(('sol','snap')):continue
 if n=='sol360':h='13fc495cd7c94f25997155f27c64e0cd65170ef87f447cf382891a9a0be915f1'
 assert hashlib.sha256(pathlib.Path(n).read_bytes()).hexdigest()==h,n
for s in ['year','actual']:
 js=(d/'EVIDENCE.md').read_text().split('## '+s+'.cjs')[1].split('```js')[1].split('```')[0].replace("get('e147b6e')","get('../gb4')")
 js=js.replace('function score(L,truth){',"const prev=get('../gbcheck2');let changed=0;function score(L,truth){if(prev.solarEst(L)!==post.solarEst(L))changed++;")+"\nconsole.log('changes across snapshots and sampled periods vs 7f2f3ad',changed)"
 subprocess.run(['node','-e',js],stdout=open(s+'.log','w'),check=True)
