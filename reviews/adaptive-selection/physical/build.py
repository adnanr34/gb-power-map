from pathlib import Path
import subprocess as sp,shutil,hashlib,tempfile,tarfile,zipfile
here=Path(__file__).resolve().parent
out=Path('/workspace/Physical-Study.zip')
patch=here.parent/'keyboard/standalone.patch'
assert hashlib.sha256(patch.read_bytes()).hexdigest()=='6012fb4030e2536aa0ad162ee6d6f7566a979684220b81d43f90f17c8ebb512b'
with tempfile.TemporaryDirectory() as d:
 root=Path(d);kit=root/'study';kit.mkdir()
 for b,expected in [('A','e68b0227fb11f050b89285844cd479229e78a273ccbc5b7ce97699a583e46856'),('B','ec97261b90c6ffb14efaa6b683fd23cf1f5d8205934277a7c15590fc1c68561f')]:
  src=root/b;src.mkdir()
  with open(root/'src.tar','wb') as f:sp.run(['git','archive','0e6a9d040dddecfe9914c0f1b22d59edc8f5338b'],cwd=here.parents[2],stdout=f,check=True)
  with tarfile.open(root/'src.tar') as f:f.extractall(src,filter='data')
  if b=='B':sp.run(['git','apply',str(patch)],cwd=src,check=True)
  sp.run(['python3','src/tools/build.py'],cwd=src,check=True,stdout=sp.DEVNULL)
  html=(src/'index.html').read_bytes();assert hashlib.sha256(html).hexdigest()==expected
  html=html.decode().replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js').replace('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js','OrbitControls.js')
  # Do not spend the device's GPU budget drawing behind the preparation screen.
  assert html.count('if(CEL.on){celRender()}else')==1
  html=html.replace('if(CEL.on){celRender()}else','if(!window.studyRunning){scene.updateMatrixWorld();camera.updateMatrixWorld()}else if(CEL.on){celRender()}else')
  marker='const hotApi=window.claude?.hot;'
  assert html.count(marker)==1
  html=html.replace(marker,(here/'bridge.js').read_text()+'\n'+marker)
  (kit/(b+'.html')).write_text(html)
 shutil.copytree(src/'lm',kit/'lm')
 for f in src.glob('terrain*'):shutil.copy(f,kit)
 lib=Path('/tmp/cand/src/tests/node_modules/three')
 for n in ['build/three.min.js','examples/js/controls/OrbitControls.js','LICENSE']:shutil.copy(lib/n,kit)
 for n in ['index.html','serve.py','START.txt','analyse.py','PLAN.md']:shutil.copy(here/n,kit)
 with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
  for f in sorted(kit.rglob('*')):
   if f.is_file():z.write(f,f.relative_to(root))
 print(out)
