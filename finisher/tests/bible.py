"""Keeps BIBLE.md true: the tables between <!-- auto:name --> and <!-- /auto --> are written from the game itself, and so are the pictures in docs/bible/.

python tests/bible.py [--chromium path] [--pictures]      run again when people, teams, tags, pitches, fields or ranks change
"""
import argparse, functools, http.server, io, re, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--chromium')
parser.add_argument('--pictures', action='store_true')
args = parser.parse_args()
TABLES = r"""()=>{
 const t=(head,rows)=>'| '+head.join(' | ')+' |\n|'+head.map(()=>'---').join('|')+'|\n'+rows.map(r=>'| '+r.join(' | ')+' |').join('\n'),hand=m=>[m.bat<0?'bats left':'',m.arm<0?'bowls left':''].filter(Boolean).join(', ')
 const signed=(v,d=2)=>(v>0?'+':'')+(+v.toFixed(d)),team=id=>teams.find(q=>q.men.includes(id))?.name||'every team'
 return {
  counts:'**'+people.length+'** people · **'+teams.length+'** teams · **'+Object.keys(tags).length+'** bowling skills · **'+Object.keys(batsAs).length+'** kinds of batter · **'+Object.keys(shotBook).length+'** shots · **'+bowlingStyles.flat().length+'** bowling actions · **'+pitches.length+'** pitches · **'+skies.length+'** kinds of weather · **'+times.length+'** times of day · **'+grounds.length+'** grounds · **'+shirts.length+'** shirts',
  teams:t(['Team','Known for','People'],teams.map(q=>[q.name,q.word,teamMen(q).map(m=>m.name).join(', ')])),
  people:t(['Name','Team','Bowls','His skill','Bats as','Hand'],people.map(p=>manOf(p.id)).filter(Boolean).map(m=>[m.name,team(m.id),kindName[m.kind],m.word,batsAs[m.bats][0],hand(m)||'right'])),
  tags:t(['Skill','Kind','Good at','Weak at','His normal balls','His special balls'],Object.entries(tags).sort((a,b)=>b[1][0]-a[1][0]).map(([id,[k,w,g,b]])=>[w,kindName[k],g,b,ballsOf[id][0].join(', '),ballsOf[id][1].map(i=>extraOf(i).full).join(', ')])),
  cards:t(['Kind',...ballKinds.map(b=>b[1])],campKinds.map(k=>[batsAs[k][0],...ballKinds.map(b=>batCards[k].body[b[0]])])),
  minds:t(['Kind','Daring','Patience','Respects the bowler','Follows his form','Keeps his wicket','Rotates the strike'],campKinds.map(k=>[batsAs[k][0],...mindParts.map(q=>batCards[k].mind[q]+' ('+campRange[k][q].map(v=>+v.toFixed(1)).join('–')+')')])),
  jobs:t(['Kind','Four or six','Single','Dot ball','Out'],campKinds.map(k=>[batsAs[k][0],...['four','one','dot','out'].map(q=>signed(campJob[k][q]))])),
  pitches:t(['Pitch','In short','Bounce','Friction','Spin turns','Seam moves','Helps spin / medium / fast'],pitches.map(p=>[p.name,p.note,p.bounce,p.rub,p.grip,p.seam,p.help.map(v=>signed(v)).join(' / ')])),
  skies:t(['Weather','In short','Swing in the air','Helps spin / medium / fast'],skies.map(p=>[p.name,p.note,'× '+p.bend,p.help.map(v=>signed(v)).join(' / ')])),
  pace:t(['Kind','Slowest','Normal','Fastest'],[2,1,0].map(i=>[kindName[i],attack[i].low+' km/h',attack[i].stock+' km/h',attack[i].high+' km/h'])),
  fields:t(['Field','Slips','Men'],oneDayFields.filter(f=>f.name!=='My field').map(f=>[f.name,f.slips,f.at.map(([a,d])=>spotName(a,d)).join(', ')])),
  testfields:t(['Field','Slips','Men'],dayFields.map(f=>[f.name,f.slips,f.at.map(([a,d])=>spotName(a,d)).join(', ')])),
  ranks:t(['Level','Rank'],ranks),opens:t(['Level','Opens'],opens),
  xp:t(['What','XP'],[['Wicket',pay.wicket],['Set-up that worked',pay.trick],['Dot ball',pay.dot],['Win',pay.win],['Played, not won',pay.played]]),
  par:t(['Wickets in hand',...par.map((_,i)=>i+2)],[['Runs to defend',...par]]),
  actions:t(['Kind','Actions'],[2,1,0].map(k=>[kindName[k],bowlingStyles[k].map(s=>(s.title||s.name)+(s.side?s.side<0?' (left arm)':' (right arm)':'')).join(', ')])),
  shots:t(['Foot','Shots'],[['Front',Object.values(shotBook).filter(s=>!s.back).map(s=>s.name).join(', ')],['Back',Object.values(shotBook).filter(s=>s.back).map(s=>s.name).join(', ')]]),
  tests:t(['Size','Overs left','Wickets to take','They need','Takes about'],Object.values(daySizes).map(z=>[z.name,z.overs,10-z.down,z.need.join('–'),z.about])),
  shirts:shirts.map(k=>k.name).join(', ')
 }}"""
SHEET = """()=>{const f=(p,i)=>'<div><i style="background-position:'+(i%5)*25+'% '+floor(i/5)*100/9+'%"></i><b>'+p.name+'</b><small>'+(manOf(p.id)?.word||'')+'</small></div>',of=id=>people.findIndex(p=>p.id===id);
 return '<style>@font-face{font-family:S;src:url(assets/fonts/barlow-display.ttf)}@font-face{font-family:B;src:url(assets/fonts/barlow-condensed.ttf)}body{margin:0;width:900px;background:#0f1a38;color:#fff;font:17px B;padding:18px}h2{font:26px/1 S;color:#ffcc54;margin:12px 0 6px}.r{display:flex;flex-wrap:wrap;gap:8px}.r div{width:118px;background:#22345f;border-radius:10px;text-align:center;padding-bottom:6px;overflow:hidden}i{display:block;width:96px;height:88px;margin:auto;background:url(assets/players/portraits.webp) 0 0/500% auto}b{display:block;font:20px/1.1 S}small{color:#c9d4ee}</style>'
 +teams.map(t=>'<h2>'+t.name+'</h2><div class=r>'+t.men.map(m=>f(people[of(m)],of(m))).join('')+'</div>').join('')+'<h2>You, in every team</h2><div class=r>'+f(people[0],0)+'</div>'}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 412, 'height': 800})
    page.set_default_timeout(120000)
    url = f'http://127.0.0.1:{server.server_port}/'
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url + '?nolive', wait_until='domcontentloaded')
    page.wait_for_function("window.THREE&&typeof board!=='undefined'&&board?.stage==='team'")
    book = root / 'BIBLE.md'
    text, tables = book.read_text(), page.evaluate(TABLES)
    for name in re.findall(r'<!-- auto:(\w+) -->', text):
        text = re.sub(rf'(<!-- auto:{name} -->\n).*?(<!-- /auto -->)', lambda m: m[1] + '\n' + tables[name] + '\n\n' + m[2], text, flags=re.S)
    book.write_text(text)
    print('tables', len(re.findall(r'<!-- auto:', text)), 'not used:', sorted(set(tables) - set(re.findall(r'<!-- auto:(\w+) -->', text))))
    if args.pictures:
        out = root / 'docs/bible'
        out.mkdir(exist_ok=True)
        shots = {}

        def snap(name, wait=900):
            page.wait_for_timeout(wait)
            shots[name] = Image.open(io.BytesIO(page.screenshot())).convert('RGB')

        def row(name, parts):
            w, h = shots[parts[0]].size
            im = Image.new('RGB', (len(parts) * w + (len(parts) - 1) * 10, h), '#ffffff')
            for i, q in enumerate(parts):
                im.paste(shots[q], (i * (w + 10), 0))
            im.save(out / f'{name}.webp', quality=82)
        # One fixed evening match, so that the pictures are always the same kind.
        page.evaluate("()=>{const was=drawConditions;drawConditions=()=>{was();venue=5;dayTime=1;weather=0;surfaceType=0;wind={x:0,z:.4}};reset()}")
        page.wait_for_timeout(5000)
        snap('team')
        page.click('[data-team="jigri"]')
        page.click('#go')
        page.click('[data-team="desad"]')
        snap('rival')
        page.click('[data-mode="league"]')
        page.click('#startCup')
        snap('league')
        page.click('[data-mode="test"]')
        snap('test')
        page.click('[data-mode="quick"]')
        page.wait_for_timeout(500)
        page.click('[data-team="desad"]')
        page.click('#go')
        snap('pick')
        page.click('[data-his="0"]')
        snap('card')
        page.evaluate('sheet.close()')
        page.evaluate('about(board.pool[0])')
        snap('bowler')
        page.evaluate('sheet.close();diary.xp=900;diary.mine().xp=900')
        page.click('#autoPick')
        page.wait_for_function("phase==='ready'||phase==='moment'")
        page.evaluate("()=>{if(phase==='moment')endMoment()}")
        snap('ready', 2500)
        page.click('#fieldset')
        snap('field')
        page.click('#mapClose')
        page.evaluate("()=>{play();const s=shot;elapsed=s.release-.02;paused=true;flight(elapsed)}")
        snap('ring')
        row('first-screens', ['team', 'rival', 'pick'])
        row('cards', ['card', 'bowler', 'field'])
        row('match', ['ready', 'ring'])
        row('modes', ['league', 'test'])
        page.goto(url + '?nolive&camp', wait_until='domcontentloaded')
        page.wait_for_function("typeof camp!=='undefined'&&camp&&camp.cut===3", timeout=300000)
        page.evaluate('paused=true')
        snap('hit', 300)
        page.evaluate('paused=false')
        page.wait_for_function("camp&&camp.cut===7", timeout=300000)
        snap('board', 3500)
        row('camp', ['hit', 'board'])
        people = page.evaluate(SHEET)
        page.route('**/sheet.html', lambda r: r.fulfill(body=people, content_type='text/html; charset=utf-8'))
        page.set_viewport_size({'width': 936, 'height': 700})
        page.goto(url + 'sheet.html')
        page.wait_for_timeout(800)
        Image.open(io.BytesIO(page.screenshot(full_page=True))).convert('RGB').save(out / 'people.webp', quality=84)
        print('pictures', sorted(q.name for q in out.iterdir()))
    browser.close()
