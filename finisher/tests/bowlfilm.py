"""Before/after film of the bowlers' actions, from the side and from the batter's end, slowed down ten times.

python tests/bowlfilm.py                        all of them against main -> docs/bowl-whip.webp ...
python tests/bowlfilm.py whip --before e1b336f  against any commit
"""
import argparse, functools, http.server, io, subprocess, tarfile, tempfile, threading
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
# name: [arm, title, the action such a bowler had before]
STYLES = {'hammer': [1, 'Short run, straight arms', 'sling'], 'whip': [-1, 'Left-arm whip', 'sling'],
          'load': [-1, 'Left-arm big jump', 'leap'], 'swing': [1, 'Long run, high arm', 'leap'],
          'upright': [1, 'Medium, high hands', 'windmill'], 'side-on': [1, 'Medium, side-on', 'classic'],
          'roller': [1, 'Spin, walk-in', 'wrist'], 'arch': [1, 'Spin, hands over head', 'pivot'],
          'dart': [-1, 'Left-arm spin, quick arm', 'pivot'], 'wing': [-1, 'Left-arm spin, high kick', 'wrist']}
SPIN = ('roller', 'arch', 'dart', 'wing')
W, H = 350, 380
NAVY, SLATE, GREEN = (16, 33, 58), (62, 82, 108), (0, 107, 88)
# view 0: from the side his chest faces.  view 1: from the batter's end.  view 2: from behind the bowler.
PAINT = """([style,arm,rel,view])=>{active=bowlingStyles.findIndex(l=>l.some(s=>s.name===style));around=false;shot=null
 const at=max(0,bowlingStyles[active].findIndex(s=>s.name===style))
 const who={...people[at],arm,style};bowlers[active]=who
 const p=bowler,s=styleOf();if(window.was!==style||rel<window.last){p.fresh=p.snap=true;window.was=style;window.last=-1.4}
 for(let q=window.last;q<rel-1e-6;q=min(rel,q+1/60))poseBowler(s.release+q,1/60);poseBowler(s.release+rel,1/60);window.last=rel
 for(const q of players)q.fig.root.visible=q===p
 const c=new V(p.position.x,1.14,p.position.z+.1),th=view===2?PI:view?0:-arm*PI/2
 setCamera(c.x+4.5*sin(th),c.y+.1,c.z+4.5*cos(th),0,.5,1.14);camera.lookAt(c);camera.updateMatrixWorld()
 aimSpot.visible=landMark.visible=false;showBall(rel<=0?p.hand:new V(lane(),1.9-rel,p.position.z+.3+36*rel),null,1);shine(p.position.x,p.position.z,6);gl.render(scene,camera)}"""


def font(size):
    for name in ('DejaVuSans-Bold.ttf', 'Arial Bold.ttf', 'arialbd.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


def bar(size, colour, text, points=15):
    image = Image.new('RGB', size, colour)
    ImageDraw.Draw(image).text((size[0] / 2, size[1] / 2), text, 'white', font(points), anchor='mm')
    return image


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class Game:
    def __init__(self, browser, folder, size=(W, H)):
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(folder)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = 'http://127.0.0.1:%d/' % server.server_port
        self.page = browser.new_page(viewport={'width': size[0], 'height': size[1]})
        self.page.add_init_script('Math.random=()=>.37')  # the same shirt and the same ground in both films
        self.page.on('pageerror', lambda e: print('ERROR', e))
        self.page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        self.page.goto(url + '?batlab&nolive', wait_until='domcontentloaded')
        self.page.wait_for_function('window.batLab')
        self.page.add_style_tag(content='#batlab,body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}#batlab *{visibility:hidden!important}')

    def view(self, style, arm, rel, view):
        self.page.evaluate(PAINT, [style, arm, rel, view])
        return Image.open(io.BytesIO(self.page.screenshot(type='jpeg', quality=92))).convert('RGB')


def phase(ms, spin):
    if spin:
        return 'WALK-IN' if ms < -600 else 'HOP' if ms < -405 else 'BACK FOOT' if ms < -105 else 'FRONT FOOT' if ms < -5 else 'THE BALL GOES' if ms < 10 else 'TURNS ROUND'
    return 'RUN' if ms < -620 else 'JUMP' if ms < -260 else 'BACK FOOT' if ms < -125 else 'FRONT FOOT' if ms < -5 else 'THE BALL GOES' if ms < 10 else 'FOLLOW-THROUGH'


def film(key, before, after, folder):
    arm, title, old = STYLES[key]
    times = [-800, -750, -700, -660, -620, -580, -540, -500, -460, -420, -380, -340, -300, -270, -250, -230, -210, -190, -170, -150, -135, -120, -105, -90, -75, -60, -45, -30, -15, 0, 15, 30, 50, 75, 100, 130, 160, 200, 250, 300, 360, 420, 500]
    spin = key in SPIN
    if spin:
        times = [-1050, -1000, -950, -900, -850] + times
    shots = [[[game.view(style, arm, ms / 1000, view) for ms in times] for view in (0, 2 if spin else 1)] for game, style in ((before, old), (after, key))]
    frames = []
    for i, ms in enumerate(times):
        sheet = Image.new('RGB', (W * 2 + 4, 68 + 2 * H + 4), NAVY)
        sheet.paste(bar((W * 2 + 4, 36), NAVY, '%s   -   %s   %+d ms' % (title.upper(), phase(ms, spin), ms), 16), (0, 0))
        for col, (text, colour) in enumerate((('Before', SLATE), ('After', GREEN))):
            sheet.paste(bar((W, 30), colour, text, 16), (col * (W + 4), 37))
            for row in (0, 1):
                sheet.paste(shots[col][row][i], (col * (W + 4), 68 + row * (H + 4)))
        for row, text in enumerate(('SIDE', 'FROM BEHIND' if spin else 'BATTER SEES')):
            sheet.paste(bar((112, 24), NAVY, text, 13), (0, 68 + row * (H + 4)))
        frames.append(sheet)
    duration = [1000 if ms == 0 else 1300 if i == len(times) - 1 else 130 for i, ms in enumerate(times)]
    frames[0].save(folder / ('bowl-%s.webp' % key), save_all=True, append_images=frames[1:], duration=duration, loop=0, quality=70, method=4)
    print(title, '-> bowl-%s.webp' % key, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('styles', nargs='*')
    parser.add_argument('--before', default='origin/main')
    parser.add_argument('--folder', type=Path, default=root / 'docs')
    parser.add_argument('--chromium')
    args = parser.parse_args()
    with sync_playwright() as p, tempfile.TemporaryDirectory() as folder:
        browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
        old = subprocess.run(['git', 'archive', args.before, 'finisher'], cwd=root.parent, check=True, capture_output=True).stdout
        tarfile.open(fileobj=io.BytesIO(old)).extractall(folder, filter='data')
        before, after = Game(browser, Path(folder) / 'finisher'), Game(browser, root)
        for key in args.styles or STYLES:
            film(key, before, after, args.folder)
        browser.close()
