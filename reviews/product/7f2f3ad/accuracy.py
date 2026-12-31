import hashlib,concurrent.futures,subprocess,pathlib
d=pathlib.Path('../gbproof/reviews/product/e147b6e')
def pull(row):
 n,h,url=row.split('\t')
 if not n.startswith(('sol','snap')):return
 b=subprocess.run(['curl','-fsSL','--max-time','35','--retry','1',url],capture_output=True).stdout
 if hashlib.sha256(b).hexdigest()==h:pathlib.Path(n).write_bytes(b);print(n,'OK',flush=True)
 else:print(n,'unmatched',len(b),flush=True)
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(pull,(d/'inputs.tsv').read_text().splitlines()[1:]))
for s in ['year','actual']:
 js=(d/'EVIDENCE.md').read_text().split('## '+s+'.cjs')[1].split('```js')[1].split('```')[0].replace("get('e147b6e')","get('../gbcheck2')")
 subprocess.run(['node','-e',js],stdout=open(s+'.log','w'),check=True)
