#!/usr/bin/env python3
"""Make trial.html (git-ignored): the map's test page with the four trial stations added. The live index.html is not touched.
Run src/tests/build_audit.sh first, then this from anywhere. Prints what the trial adds to the page, compressed."""
import gzip, pathlib
here = pathlib.Path(__file__).resolve().parent; root = here.parents[1]
page = (root/'audit.html').read_text(); new = (here/'parts.js').read_text() + (here/'sites.js').read_text()
last = (root/'src/parts/gassites.js').read_text().strip()
assert page.count(last) == 1, 'gassites.js not found in audit.html: rebuild it'
hero = "'Langage':'langage'}"; assert page.count(hero) == 1
out = page.replace(last, last + '\n' + new).replace(hero, "'Langage':'langage','Seabank':'seabank','Didcot B':'didcot','Saltend':'saltend','Little Barford':'barford'}")
(root/'trial.html').write_text(out)
z = lambda s: len(gzip.compress(s.encode(), 9))
print('added, compressed: %.1f KB' % ((z(out) - z(page)) / 1000))
