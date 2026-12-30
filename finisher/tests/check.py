"""Run from any folder with Python, Playwright and Chromium. No access to accounts."""
import argparse
import functools
import http.server
import json
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--chromium', help='Path to a local Chromium build')
parser.add_argument('--matches', type=int, default=0, help='Extra chases per bowling policy')
parser.add_argument('--count', type=int, default=100)
args = parser.parse_args()


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def script(filename):
    return (root / 'tests' / filename).read_text()


handler = functools.partial(Handler, directory=str(root))
with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as p:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/' % server.server_port
    browser = p.chromium.launch(executable_path=args.chromium, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 400, 'height': 760})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.goto(url + '?batlab', wait_until='domcontentloaded', timeout=90000)
    page.locator('#bones').click()
    page.locator('#hand').click()
    page.locator('#zero').click()
    # There are three habits of standing (standings in shots/pick.js). The limits below belong to this man's.
    page.evaluate('()=>{striker={...people[2],...positions[0],r:0,b:0}}')
    result = page.evaluate(script('batting.js'), args.count)
    print(json.dumps(result), flush=True)
    assert not result['failures'] and not result['misses'], result
    assert all(n == args.count for n in result['counts'].values())
    bowling = page.evaluate(script('bowling.js'))
    print('Bowling', json.dumps(bowling), flush=True)
    assert not bowling['failures'], bowling['failures']
    bowled = page.evaluate(script('bowled.js'))
    print('Bowled', json.dumps(bowled), flush=True)
    assert not bowled['failures'], bowled
    fielding = page.evaluate(script('fielding.js'))
    print('Fielding', json.dumps(fielding), flush=True)
    assert not fielding['failures'], fielding['failures']
    # Run the cinematic path including player reset, for both batting sides.
    for side in [1, -1]:
        replay = page.evaluate("""side=>{
          const s=batLab.load(2,side)
          phase='live'
          flight(s.contact)
          const before=hitter.fig.bat.matrixWorld.clone()
          // Force only the replay producer's choice, retaining the same delivery.
          compact=false;s.run=6;s.edge=false;s.wicket='';s.exitSpeed=40
          startReplay();replay(.77)
          return [s.cut,s.side,ball.position.distanceTo(s.impact),
             Math.max(...before.elements.map((x,i)=>Math.abs(x-hitter.fig.bat.matrixWorld.elements[i])))]
        }""", side)
        print('Charged replay', replay, flush=True)
        assert replay[:2] == ['drive', side] and max(replay[2:]) < .001
    print('Picture', page.evaluate(script('picture.js')), flush=True)
    pace = page.evaluate(script('pace.js'))
    print('Pace', json.dumps(pace), flush=True)
    for hz, most in {'30': 30, '60': 60, '90': 90, '120': 60, '144': 72}.items():
        assert abs(pace[hz]['drawn'] - most) <= 1.5 and abs(pace[hz]['time'] - 1) < .02, pace
    # The match people play: pick, bowl one ball, finish, and join the save of a second phone.
    page.goto(url, wait_until='domcontentloaded', timeout=90000)
    # First visit: your team, then a rival, then three of your own. A tap can always be taken back, and a double tap never skips a step.
    page.wait_for_function("board&&board.stage==='team'")
    def press(name):
        page.wait_for_timeout(450);spot = page.locator(name).bounding_box();page.mouse.dblclick(spot['x'] + spot['width'] / 2, spot['y'] + spot['height'] / 2)
    page.locator('.team[data-team="chand"]').click();press('#go')
    assert page.evaluate("board.stage==='rival'&&board.team==='chand'&&board.rival!=='chand'")
    page.locator('.team[data-team="desad"]').click();press('#go')
    assert page.evaluate("board.stage==='pick'&&board.rival==='desad'&&!board.mine.length&&board.pool.length===5&&board.pool.some(m=>m.id==='dhaval')")
    page.locator('.card').nth(0).click();page.locator('.card').nth(1).click();page.locator('.card').nth(0).click()
    assert page.evaluate("board.mine.length===1&&board.mine[0]===board.pool[1]") and 'the rest' in page.locator('#autoPick').inner_text()
    page.locator('#otherCaptain').click();assert page.evaluate("board.stage==='rival'")
    page.locator('#myTeam').click();assert page.evaluate("board.stage==='team'")
    press('#go');press('#go');page.wait_for_timeout(450);page.locator('#autoPick').click();page.wait_for_function("phase==='ready'")
    # A new player (level 1) on a phone, a phone on its side and a PC: every ball button can be read and pressed.
    size = page.viewport_size
    for w, h in ((390, 844), (844, 390), (1366, 650)):
        page.set_viewport_size({'width': w, 'height': h});page.wait_for_timeout(200)
        wide = page.evaluate("()=>myLevel()===1?[...document.querySelectorAll('#shots button')].filter(b=>!b.hidden).map(b=>b.offsetWidth):null")
        assert wide and min(wide) >= 50, ('ball buttons', w, h, wide)
    page.set_viewport_size(size)
    # Three picks by hand: then you say who bowls the first over, whoever you picked first.
    page.evaluate("reset()");assert page.evaluate("board.stage==='rival'&&board.team==='chand'")
    press('#go')
    for n in range(3):
        page.locator('.card:not(.mine)').first.click()
    press('#go')
    page.wait_for_function("board.done");page.wait_for_timeout(300)
    assert page.evaluate("phase==='choose'&&remaining.every(n=>n===2)")
    page.locator('#cards.three .card[data-i="1"]').click();page.wait_for_function("phase==='ready'")
    assert page.evaluate("current().who.id===board.mine[1].id&&remaining.join()==='2,1,2'")
    joined = page.evaluate("""()=>{
      muted=true;const games=results.length;play();shot.tap=shot.release-tapLead;paused=true;letGo()
      if(!drafting||!Number.isFinite(shot.exitSpeed))throw Error('Match delivery failed')
      balls=1;shot={...shot,run:0,wicket:'',wide:false,scored:false};settle()
      const xp=diary.xp,mine=pack(),other=JSON.parse(JSON.stringify(mine))
      other.draft.parts={pother1:{xp:100,games:3,rivals:{rahul:{p:3,w:2,l:1}}}};takeIn(other);takeIn(other);takeIn(mine)
      return {games:results.length-games,xp,sum:diary.xp,parts:Object.keys(diary.parts).length,draft:!!mine.draft}
    }""")
    print('Match', joined, flush=True)
    assert joined['games'] == 1 and joined['xp'] > 0 and joined['sum'] == joined['xp'] + 100 and joined['parts'] == 2, joined
    rows = page.evaluate("()=>{const r=diary.rivals[board.team+'_'+board.rival];return [r?.p,whoBeatsWho().includes(teamOf(board.rival).name)]}")
    assert rows == [1, True], rows
    # Everybody is in one team, and every team can meet every other team. Nobody plays on both sides.
    assert page.evaluate("()=>{const l=teams.flatMap(t=>t.men);return new Set(l).size===l.length&&l.length===people.length-1&&l.every(manOf)}")
    pairs = page.evaluate('()=>(' + script('teams.js') + ')(' + str(12) + ')')
    share = sum(r[0] + r[2] for r in pairs.values()) / sum(r[1] + r[3] for r in pairs.values())
    print('Teams', len(pairs), round(share, 2), flush=True)
    assert len(pairs) == 56 and .38 < share < .62, share
    # The batter's memory of your spot: always the same place is a pattern, all over the pitch is not, and a new habit replaces the old one.
    habits = page.evaluate('''()=>{
      const kept=seenBalls,ball=(x,y)=>({x,y,s:2,p:1,b:1}),out=[]
      seenBalls=Array.from({length:18},()=>ball(.36,5.75));out.push(habit(1).sure,habit(1).x)
      seenBalls=Array.from({length:18},(q,i)=>ball(-.3+.055*i,(i*3.7)%9));out.push(habit(1).sure)
      seenBalls=[...Array(18).fill(ball(.36,5.75)),...Array(14).fill(ball(0,1))];out.push(habit(1).sure,habit(1).x)
      seenBalls=[{s:1,l:1,n:1,p:1,b:1,o:0,r:0,t:1}];out.push(habit(1).sure);seenBalls=kept;return out}''')
    print('Habit', habits, flush=True)
    assert habits[0] == 1 and abs(habits[1] - .36) < .01 and habits[2] < .1 and habits[3] > .6 and abs(habits[4]) < .02 and habits[5] == 0, habits
    # The league, 300 times over: 28 matches, seven for everybody, four go on, one champion, and it always ends.
    ends = page.evaluate('''()=>{
      const kept=[cup,playMode,store.get('finisher.titles',0)],all={won:0,final:0,semi:0,out:0}
      for(let k=0;k<300;k++){
       const me=cupIds()[k%8],met=[];newCup(me);let n=0
       while(cupNext()){if(++n>9)throw Error('The league does not end');met.push(cupNext().rival);if(cupNext().rival===me)throw Error('You meet yourself');cupResult(k%3===0?pick(41)-20:k%3===1?-1:9)}
       const t=cupTable();if(cup.games.length!==28||t.some(r=>r.p!==7)||new Set(met.slice(0,7)).size!==7)throw Error('Fixtures')
       if(new Set(cup.semis.flatMap(g=>g.slice(0,2))).size!==4||!cup.champion||!cup.final.includes(cup.champion))throw Error('Knockout')
       if(k%3===2&&cup.champion!==me||k%3===1&&cup.champion===me)throw Error('Wrong champion')
       all[cup.champion===me?'won':cup.final.includes(me)?'final':cup.semis.some(g=>g.includes(me))?'semi':'out']++
       cupChampion();cupView()
      }
      cup=kept[0];playMode=kept[1];keepCup();store.set('finisher.titles',kept[2]);return all
    }''')
    print('League', ends, flush=True)
    # One tap from the first screen starts a match, and a league match counts once.
    page.evaluate("()=>{paused=false;$('menu').close();$('dock').inert=false;phase='choose';history=[];reset()}")
    page.locator('[data-mode="league"]').click();page.wait_for_timeout(450);page.locator('#startCup').click();page.wait_for_timeout(450);page.locator('#autoPick').click()
    page.wait_for_function("phase==='ready'&&board.cup")
    page.evaluate("()=>{score=target;balls=2;phase='end';draftOver();modal(true)}")
    assert page.evaluate("[cup.games.length,$('again').hidden,$('redraft').hidden,cupTable().find(r=>r.id===cup.team).l]") == [4, True, True, 1]
    page.locator('#resume').click();page.wait_for_function("cupNext().name==='Match 2 of 7'&&board.rival===cupNext().rival")
    page.locator('[data-mode="quick"]').click();assert page.evaluate("!board.cup&&board.rival!==board.team")
    # The older game carries the fixed balance numbers.
    page.goto(url + '?classic', wait_until='domcontentloaded', timeout=90000)
    page.evaluate("""()=>{
      muted=true;pickBowler(2);phase='ready';elapsed=1;play()
      shot.tap=shot.release-tapLead;paused=true;letGo()
      flight(shot.release);flight(shot.contact);flight(shot.contact+.06)
      if(!Number.isFinite(shot.exitSpeed)||!shot.decided)throw Error('Live delivery failed')
    }""")
    if args.matches:
        for adaptive in [False, True]:
            results = page.evaluate('([n,a])=>(' + script('matches.js') + ')(n,a)', [args.matches, adaptive])
            print('Adaptive' if adaptive else 'Fixed', json.dumps(results), flush=True)
    browser.close()
    server.shutdown()
    assert not errors, errors
