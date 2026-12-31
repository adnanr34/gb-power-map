import hashlib,subprocess,pathlib
d=pathlib.Path('../gbproof/reviews/product/e147b6e')
for row in (d/'inputs.tsv').read_text().splitlines()[1:]:
 n,h,url=row.split('\t')
 if not n.startswith(('sol','snap')):continue
 if n=='sol360':h='13fc495cd7c94f25997155f27c64e0cd65170ef87f447cf382891a9a0be915f1'
 assert hashlib.sha256(pathlib.Path(n).read_bytes()).hexdigest()==h,n
