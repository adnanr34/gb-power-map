from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import sys,os,ipaddress,secrets
os.chdir(Path(__file__).parent)
host=sys.argv[1] if len(sys.argv)>1 else '127.0.0.1'
if not any(ipaddress.ip_address(host) in ipaddress.ip_network(n) for n in ['127.0.0.1/32','192.168.0.0/16','10.0.0.0/8','172.16.0.0/12']):raise SystemExit('Use loopback or a private LAN address')
token='/'+secrets.token_urlsafe(12)+'/'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def send_head(self):
  if not self.path.startswith(token):return self.send_error(404)
  self.path='/'+(self.path[len(token):] or 'index.html')
  if self.path.split('?')[0].endswith(('.json','.csv','.txt','.py','.md')):return self.send_error(404)
  return super().send_head()
 def list_directory(self):return self.send_error(404)
 def end_headers(self):
  self.send_header('Content-Security-Policy',"default-src 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; font-src 'self' data:; frame-ancestors 'self'; form-action 'none'")
  self.send_header('Referrer-Policy','no-referrer')
  super().end_headers()
server=ThreadingHTTPServer((host,8765),Handler)
print('http://'+host+':8765'+token,flush=True)
server.serve_forever()
