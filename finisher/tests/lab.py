"""Action Lab: every action opens, an untouched one changes nothing, and a changed line keeps the bat on the ball.
python tests/lab.py [--chromium PATH]"""
import argparse, functools, http.server, json, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--chromium')
args = parser.parse_args()


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


CHECK = """async()=>{const bad=[];let n=0
 const fine=f=>f.every(x=>x.p.flat().every(Number.isFinite)&&x.q.flat().every(Number.isFinite)&&(!x.bp||x.bp.every(Number.isFinite)))
 for(const w in actions)for(const a in actions[w].list){
  await lab.openAction(w,a);n++;const none=difference(line0(),{});if(!fine(lab.film))bad.push([w,a,'open'])
  if(!bat&&none.cols.length)bad.push([w,a,'untouched is not empty',none.cols])
  if(bat&&missBy(lab.film,line0())>.02)bad.push([w,a,'misses the ball',missBy(lab.film,line0())])
  if(still)continue
  const L=line0();L.E=[L.E[0]-.04,L.E[1]+.08,L.E[2]];L.A=[L.A[0],L.A[1]+.04,L.A[2]];const f=buildShot(plan(L),curves({chest:{all:[.1,.1,0]}}))
  if(!fine(f))bad.push([w,a,'changed']);if(bat&&missBy(f,L)>.03)bad.push([w,a,'changed line misses',missBy(f,L)])
  if(lock)for(const s of toolHands()){const d=vec(f[HIT].P[s+'H']).distanceTo(vec(RAW[HIT][s+'H']));if(d>.03)bad.push([w,a,'hand off the ball',d])}
  if(bat){// stop at the ball: the whole man stands still soon after
   const Q=line0();Q.follow=0;const z=buildShot(plan(Q),curves({}));if(!fine(z)||missBy(z,Q)>.03)bad.push([w,a,'stop']);const go=vec(z[N-1].mid).distanceTo(vec(z[HIT].mid));if(go>.16||z[N-1].p.some((v,b)=>vec(v).distanceTo(vec(z[HIT+24].p[b]))>.05))bad.push([w,a,'does not stop',go])
  }
 }
 return [n,bad]}"""
with http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(root))) as server, sync_playwright() as p:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/' % server.server_port
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 390, 'height': 760}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url + 'lab.html', wait_until='domcontentloaded')
    page.wait_for_function('window.lab&&lab.film.length', timeout=60000)
    count, bad = page.evaluate(CHECK)
    browser.close()
    server.shutdown()
print(count, 'actions', json.dumps(bad))
assert not bad and not errors, (bad, errors)
