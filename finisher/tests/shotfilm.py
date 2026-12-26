"""Before/after film of batting shots, from the side and from the bowler's end, on the same ball.

python tests/shotfilm.py cover pull             this folder against main -> docs/cover-drive.webp, docs/cover-drive-side.webp
python tests/shotfilm.py cover --before e1b336f  against any commit
python tests/shotfilm.py --all --out shots.webp  every shot as it is now, five moments each, with the numbers
"""
import argparse, functools, http.server, io, json, subprocess, tarfile, tempfile, threading
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('shots', nargs='*')
parser.add_argument('--before', default='origin/main')
parser.add_argument('--labels', nargs=2, default=['Before', 'After'])
parser.add_argument('--all', action='store_true')
parser.add_argument('--out')
parser.add_argument('--folder', type=Path, default=root / 'docs')
parser.add_argument('--chromium')
args = parser.parse_args()
args.folder.mkdir(parents=True, exist_ok=True)

# The same ball for every version of a shot: [name, delivery or reference stroke, choice of shot]
BALL = {
    'straight': 'Straight drive', 'cover': 'Cover drive', 'on': 'On drive', 'flick': 'Leg glance', 'defend': 'Outswing',
    'loft': 'Big shot', 'inside': 'Cover drive', 'pickup': 'Body', 'sweep': 'Leg break 85', 'slog': 'Flighted 76', 'paddle': 'Paddle',
    'punch': 'Good length', 'block': 'Good length', 'cut': 'Square cut', 'late': 'Late cut', 'ramp': 'Quick spin', 'pull': 'Pull', 'hook': 'Bouncer'}
HOLD = {'defend', 'block'}
W, H = 350, 356
NAVY, SLATE, GREEN = (16, 33, 58), (62, 82, 108), (0, 107, 88)


def font(size, bold=True):
    for name in ('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf', 'Arial Bold.ttf', 'arialbd.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


def bar(size, colour, text, points=15, align='center', extra=''):
    image = Image.new('RGB', size, colour)
    draw = ImageDraw.Draw(image)
    x = size[0] / 2 if align == 'center' else 12
    draw.text((x, size[1] / 2), text, 'white', font(points), anchor='mm' if align == 'center' else 'lm')
    if extra:
        draw.text((size[0] - 12, size[1] / 2), extra, (140, 240, 215), font(points - 3), anchor='rm')
    return image


SETUP = """([key,ball,hold])=>{const all=[...batLab.fixtures,...batLab.references],i=all.findIndex(x=>x[0]===ball),clip=i>=batLab.fixtures.length
 const o={shot:key};if(key==='cut')o.mode=1
 if(key==='block')Object.assign(o,{angle:4,ball:{L:5.2,x:.0}})
 if(key==='pickup')Object.assign(o,{angle:-72,ball:{L:7.2,x:-.05}})
 if(key==='pull')o.ball={L:8.3,x:-.05}
 if(key==='hook')Object.assign(o,{angle:-75,ball:{L:9,x:-.05}})
 if(key==='late')Object.assign(o,{angle:128,mode:1,ball:{L:5.3,x:.36}})
 if(key==='inside')Object.assign(o,{angle:40,ball:{L:3.2,x:.02}})
 if(key==='defend')Object.assign(o,{angle:4,ball:{L:3.1,x:.02}})
 if(!clip)o.mode=hold?0:['sweep','paddle','punch','flick','late'].includes(key)?1:2
 window.SHOT=batLab.load(i,1,o);return [shotBook[key].name,SHOT.shot,!!SHOT.miss]}"""
PAINT = """([t,view])=>{const a=batLab.inspect(t),p=hitter.position,s=SHOT,c=new V(p.x+clamp(s.strike.ball.z*.48,-.1,.69),1.02,p.z-.35),th=[1.58,PI][view]
 setCamera(c.x+4.3*sin(th),c.y,c.z+4.3*cos(th),0,.5,1.02);camera.lookAt(c);camera.updateMatrixWorld()
 for(const q of players)q.fig.root.visible=q===hitter;aimSpot.visible=landMark.visible=false;showBall(a.v,null,s.incoming+t);shine(p.x,p.z,6);gl.render(scene,camera)}"""
# What makes it look like batting: feet down first, weight onto the front foot, hips before chest before bat, head over the ball.
MEASURE = """()=>{const f=hitter.fig,b=f.b,F=[],yaw=q=>new THREE.Euler().setFromQuaternion(q,'YXZ').y;let last=null
 for(let k=-100;k<=60;k++){const t=k/240;batLab.inspect(t);const d=new V(0,-1,0).applyQuaternion(f.bat.quaternion);F.push({t,hip:b.hips.position.clone(),head:b.head.position.clone(),L:b.ftL.position.clone(),R:b.ftR.position.clone(),
  kL:b.thL.position.clone().sub(b.shL.position).angleTo(b.ftL.position.clone().sub(b.shL.position)),kR:b.thR.position.clone().sub(b.shR.position).angleTo(b.ftR.position.clone().sub(b.shR.position)),hy:yaw(b.hips.quaternion),cy:yaw(b.chest.quaternion),d,toe:d.clone().multiplyScalar(.85).add(f.bat.position)})}
 const at=ms=>F.find(x=>x.t>=ms/1000-1e-6),peak=v=>{let m=0,w=0;for(let i=1;i<F.length;i++)if(F[i].t<=.03&&F[i].t>-.3){const s=v(F[i],F[i-1]);if(s>m){m=s;w=F[i].t}}return round(w*1000)}
 let land=-400;for(let i=1;i<F.length;i++)if(F[i].t<=0&&hypot(F[i].L.x-F[i-1].L.x,F[i].L.z-F[i-1].L.z,F[i].L.y-F[i-1].L.y)*240>.25)land=round(F[i].t*1000)
 const c=at(0),deg=x=>180-round(x/rad)
 return {land,kneeFront:deg(c.kL),kneeBack:deg(c.kR),hipsForward:+((c.hip.x-at(-100).hip.x)*100).toFixed(1),feetApart:round(c.L.distanceTo(c.R)*100),headToFoot:round((c.L.x-c.head.x)*100),heel:round((c.R.y-.085)*100),hipsPeak:peak((a,b)=>abs(a.hy-b.hy)),chestPeak:peak((a,b)=>abs(a.cy-b.cy)),batPeak:peak((a,b)=>a.toe.distanceTo(b.toe))}}"""


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class Game:
    """One version of the game, open in ?batlab."""

    def __init__(self, browser, folder):
        self.server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(folder)))
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        url = 'http://127.0.0.1:%d/' % self.server.server_port
        self.page = browser.new_page(viewport={'width': W, 'height': H})
        self.page.on('pageerror', lambda e: print('ERROR', e))
        self.page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        self.page.goto(url + '?batlab&nolive', wait_until='domcontentloaded')
        self.page.wait_for_function('window.batLab')
        self.page.add_style_tag(content='#batlab,body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}#batlab *{visibility:hidden!important}')

    def load(self, key):
        name, played, miss = self.page.evaluate(SETUP, [key, BALL[key], key in HOLD])
        if played != key or miss:
            raise SystemExit('%s was not played (%s)' % (key, played))
        return name

    def view(self, t, view):
        self.page.evaluate(PAINT, [t, view])
        return Image.open(io.BytesIO(self.page.screenshot(type='jpeg', quality=92))).convert('RGB')

    def measure(self):
        return self.page.evaluate(MEASURE)


def phase(ms):
    return 'STANCE' if ms < -400 else 'LOAD' if ms < -190 else 'DOWNSWING' if ms < -8 else 'CONTACT' if ms <= 8 else 'FOLLOW-THROUGH' if ms < 280 else 'HOLD'


def film(key, before, after):
    name = before.load(key)
    after.load(key)
    slug = name.lower().replace(' ', '-')
    times = [-480, -440, -400, -360, -320, -280, -250, -220, -190, -165, -140, -120, -100, -80, -65, -50, -38, -25, -12, 0, 12, 25, 38, 50, 65, 80, 100, 120, 145, 170, 200, 230, 270, 320, 400, 500, 580]
    frames = []
    for ms in times:
        sheet = Image.new('RGB', (W * 2 + 4, 68 + 2 * H + 4), NAVY)
        sheet.paste(bar((W * 2 + 4, 36), NAVY, name.upper(), 18, 'left', '%s   %+d ms' % (phase(ms), ms)), (0, 0))
        for col, (game, colour) in enumerate(((before, SLATE), (after, GREEN))):
            sheet.paste(bar((W, 30), colour, args.labels[col], 16), (col * (W + 4), 37))
            for row in (0, 1):
                sheet.paste(game.view(ms / 1000, row), (col * (W + 4), 68 + row * (H + 4)))
        for row, text in enumerate(('SIDE', 'BOWLER')):
            sheet.paste(bar((86, 24), NAVY, text, 13), (0, 68 + row * (H + 4)))
        frames.append(sheet)
    duration = [900 if ms == 0 else 1400 if i == len(times) - 1 else 110 for i, ms in enumerate(times)]
    frames[0].save(args.folder / (slug + '.webp'), save_all=True, append_images=frames[1:], duration=duration, loop=0, quality=72, method=4)
    still = Image.new('RGB', (W * 2 + 4, 34 + 3 * (H + 30)), NAVY)
    for col, (game, colour) in enumerate(((before, SLATE), (after, GREEN))):
        still.paste(bar((W, 34), colour, args.labels[col], 17), (col * (W + 4), 0))
    for row, (ms, text) in enumerate(((-100, '100 ms before contact'), (0, 'Contact'), (230, '230 ms after contact'))):
        still.paste(bar((W * 2 + 4, 30), NAVY, text), (0, 34 + row * (H + 30)))
        for col, game in enumerate((before, after)):
            still.paste(game.view(ms / 1000, 0), (col * (W + 4), 64 + row * (H + 30)))
    still.save(args.folder / (slug + '-side.webp'), quality=82)
    print(name, '->', slug + '.webp', slug + '-side.webp')
    print('  before', json.dumps(before.measure()))
    print('  after ', json.dumps(after.measure()))


def survey(game):
    moments, small, rows = (-400, -190, -100, 0, 230), (210, 214), []
    for key in BALL:
        name = game.load(key)
        row = Image.new('RGB', (small[0] * 5, small[1] + 24), NAVY)
        row.paste(bar((small[0] * 5, 24), GREEN if key == 'straight' else SLATE, name, 14, 'left'), (0, 0))
        for i, ms in enumerate(moments):
            row.paste(game.view(ms / 1000, 0).crop((52, 62, 298, 312)).resize(small, Image.LANCZOS), (i * small[0], 24))
        rows.append(row)
        print('%-9s' % key, json.dumps(game.measure()), flush=True)
    half = (len(rows) + 1) // 2
    sheet = Image.new('RGB', (small[0] * 10 + 10, half * (small[1] + 24)), NAVY)
    for i, row in enumerate(rows):
        sheet.paste(row, ((i // half) * (small[0] * 5 + 10), (i % half) * (small[1] + 24)))
    sheet.save(args.out or args.folder / 'all-shots.webp', quality=82)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    if args.all:
        survey(Game(browser, root))
    else:
        unknown = [k for k in args.shots if k not in BALL]
        if unknown or not args.shots:
            raise SystemExit('Choose from: ' + ', '.join(BALL))
        with tempfile.TemporaryDirectory() as folder:
            old = subprocess.run(['git', 'archive', args.before, 'finisher'], cwd=root.parent, check=True, capture_output=True).stdout
            tarfile.open(fileobj=io.BytesIO(old)).extractall(folder, filter='data')
            before, after = Game(browser, Path(folder) / 'finisher'), Game(browser, root)
            for key in args.shots:
                film(key, before, after)
    browser.close()
