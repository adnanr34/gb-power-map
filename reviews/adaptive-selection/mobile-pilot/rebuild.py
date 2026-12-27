"""Run from a scratch directory outside the repository."""
from pathlib import Path
import subprocess, sys, tempfile, shutil, zipfile, hashlib
here = Path(__file__).resolve().parent
kit = here.parent / 'physical'
dest = Path.cwd() / 'replay'
assert not dest.exists() and here.parents[2] not in dest.parents
lib = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as tmp:
    archive = Path(tmp) / 'kit.zip'
    source = (kit/'build.py').read_text().replace('/workspace/Physical-Study.zip', str(archive)).replace('/tmp/cand/src/tests/node_modules/three', str(lib))
    exec(compile(source,str(kit/'build.py'),'exec'),{'__file__':str(kit/'build.py')})
    with zipfile.ZipFile(archive) as z:
        z.extractall(dest)
subprocess.run(['git','apply',str(here/'replay.patch')],cwd=dest,check=True)
assert hashlib.sha256((dest/'study/B.html').read_bytes()).hexdigest()=='e5cf4b76854fc234422ded78ef8daab33443434865c4102b5aaded3819ff68d1'
shutil.copy(here/'replay.html',dest/'study/index.html')
shutil.copy(here/'app.py',dest/'app.py')
