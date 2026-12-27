from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import os,json,re,threading
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
os.chdir(root/'study')
lock=threading.Lock()
assets={'/A.html','/B.html','/index.html','/three.min.js','/OrbitControls.js','/terrain_c.jpg','/terrain_c.webp','/terrain_n.jpg','/LICENSE'}|{'/'+str(p) for p in Path('lm').glob('*.bin')}
class App(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Content-Security-Policy',"default-src 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; font-src 'self' data:; form-action 'none'; object-src 'none'")
  self.send_header('Referrer-Policy','no-referrer')
  self.send_header('Cache-Control','private, no-store' if self.path.startswith('/progress') or self.path in ['/','/index.html'] else 'private, max-age=3600')
  self.send_header('X-Content-Type-Options','nosniff')
  super().end_headers()
 def send_head(self):
  path=urlsplit(self.path).path
  if path=='/':path='/index.html'
  if path not in assets:return self.send_error(404)
  self.path=path
  return super().send_head()
ThreadingHTTPServer(('127.0.0.1',3001),App).serve_forever()
