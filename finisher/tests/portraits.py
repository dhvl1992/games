"""Pictures of the players for the pick screen, made from the game's own heads and shirts -> assets/players/portraits.webp

python tests/portraits.py [--chromium path]      run again when a face, a skin tone or the list of people changes
"""
import argparse, functools, http.server, io, threading, base64
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--chromium')
args = parser.parse_args()
W, H = 240, 264
MAKE = """async ([w,h])=>{
 const kit={name:'x',shirt:'#2450a8',second:'#1b3b80',trim:'#f3b53a',pants:'#1b3b80',stripe:'#f3b53a',helm:'#1f489c',shoe:'#ffffff',pat:0,arm:0}
 const cap=new Figure('bowl',{job:'field',beard:.6}),bare=new Figure('bowl',{job:'pace',beard:.6}),stage=new THREE.Scene(),eye=new THREE.PerspectiveCamera(12.4,w/h,.1,10)
 const key=new THREE.DirectionalLight('#fff1de',4.1),back=new THREE.DirectionalLight('#9fc4ff',2.6),fill=new THREE.HemisphereLight('#dfe8ff','#8a7a74',1.9)
 key.position.set(-1.6,2.3,2.2);back.position.set(1.7,2.2,-1.9);stage.add(key,key.target,back,back.target,fill);key.target.position.set(0,1.5,0);back.target.position.set(0,1.5,0)
 for(const f of [cap,bare]){f.root.position.set(0,0,0);stage.add(f.root)}
 const k=2,rt=new THREE.WebGLRenderTarget(w*k,h*k,{samples:4}),buf=new Uint8Array(w*k*h*k*4),out=[]
 rt.texture.colorSpace=THREE.SRGBColorSpace
 const was=gl.getClearColor(new THREE.Color()).clone(),alpha=gl.getClearAlpha(),shadow=gl.shadowMap.enabled;gl.shadowMap.enabled=false
 for(const [i,p] of people.entries()){
  const hat=[3,6,9,12,17,20,21,23,26,29,31,34,38,40,42,44].includes(i),f=hat?cap:bare,turn=[-.34,.30,-.22,.36,-.30,.24][i%6]
  cap.root.visible=hat;bare.root.visible=!hat;f.wear(kit,{...p,name:'',num:''},'')
  f.pose({hip:[0,.93,0],hipR:[0,turn*.6,0],spine:[.02,turn*.4,0],head:[-.05-.02*(i%3),-turn*.45,(i%2?1:-1)*.03],LF:[.12,.085,0],RF:[-.12,.085,0],LA:[0,.2],RA:[0,-.2],LH:[.27,.84,.08],RH:[-.27,.84,.08]})
  f.root.updateMatrixWorld(true);f.body.skeleton.update()
  eye.position.set(0,1.50,1.72);eye.lookAt(0,1.630,0);eye.updateMatrixWorld()
  gl.setRenderTarget(rt);gl.setClearColor(0,0);gl.clear();gl.render(stage,eye);gl.readRenderTargetPixels(rt,0,0,w*k,h*k,buf);let s='';for(let j=0;j<buf.length;j+=32768)s+=String.fromCharCode(...buf.subarray(j,j+32768));out.push(btoa(s))
 }
 gl.setRenderTarget(null);gl.setClearColor(was,alpha);gl.shadowMap.enabled=shadow;return out}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 300, 'height': 300})
    url = f'http://127.0.0.1:{server.server_port}/'
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url + '?batlab&nolive', wait_until='domcontentloaded')
    page.wait_for_function('window.batLab')
    page.wait_for_timeout(1500)
    sheet = Image.new('RGBA', (W * 5, H * 10))
    for i, raw in enumerate(page.evaluate(MAKE, [W, H])):
        im = Image.frombytes('RGBA', (W * 2, H * 2), base64.b64decode(raw)).transpose(Image.FLIP_TOP_BOTTOM).resize((W, H), Image.LANCZOS)
        im.paste((0, 0, 0, 0), (0, H - 4, W, H))  # so that no shirt shows above the next head
        sheet.paste(im, (i % 5 * W, i // 5 * H))
    sheet.save(root / 'assets/players/portraits.webp', quality=86)
    browser.close()
