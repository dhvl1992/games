"""Records the films of the Action Lab from the game's own moves. Run after a move in assets/moves has changed.
python tests/bake-lab.py [--chromium PATH]"""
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


with http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(root))) as server, sync_playwright() as p:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/' % server.server_port
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.on('pageerror', lambda e: print('ERR', e))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url + '?batlab&nolive', wait_until='domcontentloaded')
    films = page.evaluate((root / 'tests' / 'bake-lab.js').read_text())
    browser.close()
    server.shutdown()
total = 0
for name, film in films.items():
    text = json.dumps(film, separators=(',', ':'))
    (root / 'lab' / 'films' / (name + '.json')).write_text(text)
    total += len(text)
    print('%-24s %3d pictures, key %d, %s-%s' % (name, len(film['frames']), film['key'], film['top'], film['end']))
print(len(films), 'films,', total // 1024, 'KB')
