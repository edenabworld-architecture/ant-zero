from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json, pathlib, functools
P=pathlib.Path(__file__).resolve().parents[1]; ROOT=P/"runtime"
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT))); threading.Thread(target=server.serve_forever,daemon=True).start(); result={'errors':[],'http_errors':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1280,'height':900});p.on('pageerror',lambda e:result['errors'].append(str(e)));p.on('response',lambda r:result['http_errors'].append([r.status,r.url]) if r.status>=400 else None)
  p.goto(f'http://127.0.0.1:{server.server_port}/PLAY_ANT_ZERO_R03R04_REBUILD.html',wait_until='domcontentloaded',timeout=25000)
  p.wait_for_function("window.AZ && window.AZ.version==='30.66-r34-rebuild-candidate'",timeout=20000)
  p.wait_for_timeout(1500);p.screenshot(path=str(P/'preview/browser_boot.png'));result['boot']=p.evaluate("({version:window.AZ?.version,bootErrors:window.__AZ_BOOT_ERRORS||[],keys:Object.keys(window.AZ||{}),wall:window.__AZ_WALL_R34_REBUILD?.stats,body:document.body.innerText.slice(0,1000)})"); print(json.dumps(result,ensure_ascii=False));b.close()
except Exception as e:result['exception']=str(e);print(str(e))
finally: (P/'qa/browser.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));server.shutdown()
