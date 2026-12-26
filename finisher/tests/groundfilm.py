"""Pictures and a film of the grounds.

python tests/groundfilm.py                       every ground by day, evening and night -> docs/grounds.webp
python tests/groundfilm.py --film grounds.mp4    a flight over the five stadiums (needs ffmpeg)
"""
import argparse, functools, http.server, io, subprocess, threading
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--film')
parser.add_argument('--out', default=str(root / 'docs' / 'grounds.webp'))
parser.add_argument('--chromium')
args = parser.parse_args()
W, H = (960, 540) if args.film else (600, 338)
PAINT = """([v,time,k,sky])=>{if(window.GF!==v+'/'+time+'/'+sky){window.GF=v+'/'+time+'/'+sky;surfaceType=1;weather=sky;dayTime=time;venue=v;wind={x:0,z:0};dressPitch();hitter.position.set(-.33,0,8.98)}
 // from high behind the bowler down to the grass, turning a little
 const s=ease(clamp(k));camera.rotation.set(0,0,0);setCamera(lerp(-34,3,s),lerp(40,4.5,s),lerp(-60,-26,s),PI+lerp(-.50,.03,s),lerp(.32,.52,s),lerp(.60,.74,s))
 for(const q of players)q.fig.root.visible=false;aimSpot.visible=landMark.visible=false;showBall(null);standU.uT.value+=1/24;standU.uJump.value=.6;moveAir(1/24);shine(0,0,30);gl.render(scene,camera)}"""


def font(size):
    for name in ('DejaVuSans-Bold.ttf', 'Arial Bold.ttf', 'arialbd.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': W, 'height': H})
    url = f'http://127.0.0.1:{server.server_port}/'
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url + '?batlab&nolive', wait_until='domcontentloaded')
    page.wait_for_function('window.batLab')
    page.add_style_tag(content='body>*:not(canvas):not(:has(canvas)),#batlab,#batlab *{visibility:hidden!important}')
    names = page.evaluate('grounds.map(g=>g.name)')

    def shot(ground, time, k, sky=0):
        page.evaluate(PAINT, [ground, time, k, sky])
        return Image.open(io.BytesIO(page.screenshot(type='jpeg', quality=93))).convert('RGB')

    if args.film:
        out = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-pix_fmt', 'yuv420p', '-crf', '20', args.film], stdin=subprocess.PIPE)
        for ground in range(1, len(names)):
            for time, start, frames in ((0, 0, 72), (2 if ground != 3 else 1, .62, 40)):
                for i in range(frames):
                    im = shot(ground, time, start + (1 - start) * i / (frames - 9))
                    draw = ImageDraw.Draw(im)
                    draw.text((26, 18), names[ground], 'white', font(34), stroke_width=2, stroke_fill=(16, 33, 58))
                    out.stdin.write(im.tobytes())
        out.stdin.close()
        out.wait()
    else:
        sheet = Image.new('RGB', (W * 3 + 8, (H + 34) * len(names)), (16, 33, 58))
        for row, name in enumerate(names):
            ImageDraw.Draw(sheet).text((12, row * (H + 34) + 5), name + '   day, evening, night', 'white', font(19))
            for time in range(3):
                sheet.paste(shot(row, time, .55), (time * (W + 4), row * (H + 34) + 34))
        sheet.save(args.out, quality=82)
    browser.close()
