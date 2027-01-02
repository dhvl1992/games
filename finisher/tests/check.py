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
    assert abs(pace['6']['time'] - 1) < .05, ('A slow phone plays in slow motion', pace['6'])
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
    pairs = page.evaluate('()=>(' + script('teams.js') + ')(' + str(20) + ')')
    share = sum(r[0] + r[2] for r in pairs.values()) / sum(r[1] + r[3] for r in pairs.values())
    print('Teams', len(pairs), round(share, 2), flush=True)
    assert len(pairs) == 90 and .35 < share < .49, share  # about two wins in five, as asked for
    # What a man can hit: a yorker is hardly ever a boundary, a loose full ball often is, and he can tell them apart (js/chance.js).
    hits = page.evaluate('''()=>{const R=Math.random,out=[];let n=5;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
      try{for(const L of [.9,3.2]){let big=0,far=0;for(let i=0;i<900;i++){if(i%20===0){drawMatch();newMind();seenBalls=[];const b=batsAs.finisher;striker={...striker,bats:'finisher',skill:b[1],power:b[2],type:b[3]}}active=1+i%2;history=[];outs=6;balls=14;score=150;target=172
        shot=null;arrange();stance=readBatter();commit();selection={x:between(-.02,.2),L,speed:current().stock,swing:0,kind:''};shot={release:releaseOf(),batter:striker,auto:bell()*40};const s=decide();if(s.intent.power===2){big++;far+=s.run>=4}}
        out.push([big/900,far/max(1,big)])}return out}finally{Math.random=R;reset()}}''')
    print('Chances', [[round(v, 2) for v in r] for r in hits], flush=True)
    assert hits[0][1] < .15 and hits[1][1] > .35 and hits[1][0] > hits[0][0] + .2, hits
    # The training film: both endings play through, the promise is kept, and the match is as it was before.
    film = page.evaluate('''()=>{const draw=gl.render,raf=window.requestAnimationFrame,was=[striker.name,phase,active,$('menu').open],out=[];gl.render=()=>{};
      try{for(const kind of ballNames)for(const learned of [true,false]){startCamp({learned,grew:Object.fromEntries(campKinds.map(k=>[k,{was:1,lv:learned?3:1,kind}]))});const b=camp.balls,men=new Set(b.map(s=>s.man.id)).size;let n=0;
        while(camp&&n++<900){elapsed+=.05;camp.dt=.05;playCamp(elapsed)}out.push([kind,learned,b[0].miss,b.slice(1).every(s=>!s.miss&&!s.wicket),b.slice(1).every(s=>s.miss),men,n])}
      }finally{gl.render=draw;if(camp)endCamp()}return {out,same:JSON.stringify(was)===JSON.stringify([striker.name,phase,active,$('menu').open])}}''')
    print('Camp', json.dumps(film), flush=True)
    assert film['same'] and all(first and hit == learned and missed != learned and men == 3 and n < 900 for _, learned, first, hit, missed, men, n in film['out']), film
    # Asked twice, a practice match comes out the same (one in eighty differs a little: where a fielder stood before).
    # The batters learn you: your habits are read from the matches, practice runs in its own thread, and a studied side is right or wrong about you.
    # The kinds never become alike: whatever they learn, a hitter stays more daring than a finisher, he more than the rest, and a solid man least.
    learn = page.evaluate('''async()=>{const keep=[campBook,records],L={yorker:1,good:5.6},g=[];for(let m=0;m<10;m++){const h=[];for(let i=0;i<18;i++){const k=momentNow(h)==='four'?'yorker':'good';h.push({x:.1,L:L[k],speed:130,swing:0,kind:'',bowler:1+i%2,len:lenOf(L[k]),line:1,result:i%4===1?4:1})}g.push(h)}
      const D=ballsIn(g),tab=habitTable(D),main=mainHabit(tab,D).k,job={balls:D,need:32,n:80,seed:9},side=t=>Object.fromEntries(campKinds.map(k=>[k,{mind:batCards[k].mind,trust:t,commit:t,tab}])),R=campRange;
      const apart=R.hitter.daring[0]>R.finisher.daring[1]&&R.finisher.daring[0]>R.pace.daring[1]&&R.finisher.daring[0]>R.spin.daring[1]&&min(R.pace.daring[0],R.spin.daring[0])>R.solid.daring[1]&&R.solid.rotate[0]>R.hitter.rotate[1]&&campKinds.every(k=>mindParts.every(q=>batCards[k].mind[q]>=R[k][q][0]&&batCards[k].mind[q]<=R[k][q][1]));
      const w=new Worker(new URL('js/brain.js?nolive',document.baseURI)),ask=m=>new Promise((ok,no)=>{w.onmessage=e=>e.data.error?no(Error(e.data.error)):ok(e.data.out??e.data.ready);w.onerror=e=>no(Error(e.message));w.postMessage(m)});
      try{await ask({load:[...document.scripts].map(s=>s.src).filter(s=>s&&!/moves-live|bat-lab|reel|mp4|tour|camp\\.js/.test(s))});const before=[striker.name,phase,outs,balls,score].join(),a=await ask({id:1,...job,types:null}),b=await ask({id:2,...job,types:side(1)}),c=await ask({id:3,...job,types:null});
       const turn=side(0);turn.solid.mind={...turn.solid.mind,rotate:6};const d=await ask({id:4,...job,n:160,types:side(0)}),e=await ask({id:5,...job,n:160,types:turn}),one=x=>x.sum.solid[3]/x.sum.solid[0];
       return {four:guessFrom(tab.four).k,main,same:abs(a.w-c.w)<.04,won:[a.w,b.w],singles:[one(d),one(e)],apart,alone:before===[striker.name,phase,outs,balls,score].join()}}finally{w.terminate();[campBook,records]=keep}}''')
    print('Learn', json.dumps(learn), flush=True)
    assert learn['four'] == 'yorker' and learn['main'] == 'good' and learn['same'] and learn['won'][1] > learn['won'][0] and learn['alone'] and learn['apart'], learn
    assert learn['singles'][1] > learn['singles'][0] + .05, learn
    # Form: five scores and five figures for everybody, a match is written down once, and it only nudges.
    form = page.evaluate('''()=>{const keep=JSON.stringify(book()),c=card,was=[striker,partner],ids=people.filter(p=>crew[p.id]).map(p=>p.id);
      const all=ids.every(i=>lastOf(i)[0].length===5&&lastOf(i)[1].length===5&&lastOf(i)[0].every(goodScore)&&lastOf(i)[1].every(goodFigure));
      card={bat:{},bowl:{jatin:[6,14,2]},log:[{name:manOf('kamal').name,r:31,b:12}]};striker={id:'rahul',name:'Rahul',r:8,b:5};partner={id:'nimit',name:'Nimit',r:0,b:0};bookMatch();
      const got=[lastOf('kamal')[0].at(-1),lastOf('rahul')[0].at(-1),lastOf('jatin')[1].at(-1)],far=ids.every(i=>lastOf(i)[0].length===5&&lastOf(i)[1].length===5);
      book().kamal=[['40','33','51*','28','44'],['0/9','0/9','0/9','0/9','0/9']];const hot=batForm('kamal');book().kamal[0]=['0','3','1','6','0'];const cold=batForm('kamal');
      formBook=JSON.parse(keep);store.set(formKey,formBook);card=c;[striker,partner]=was;return {all,got,far,hot,cold}}''')
    print('Form', form, flush=True)
    assert form['all'] and form['far'] and form['got'] == ['31', '8*', '2/14'] and form['hot'] > .5 and form['cold'] < -.5, form
    # Every batter has a card of his own, with sane numbers, and the kinds do not play alike.
    cards = page.evaluate("()=>people.filter(p=>crew[p.id]).map(p=>{const c=strengthOf(abilities(p));return [c.kind,...Object.values(c.body)]})")
    assert all(0 <= v <= 5 for c in cards for v in c[1:]) and len({str(c) for c in cards}) > 15, cards
    bold = page.evaluate('''()=>{const R=Math.random,keep=[history,outs,balls,score,target],out={};let n=5;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
      try{history=[];outs=6;balls=14;score=150;target=172;active=2;for(const bats of ['hitter','solid']){let big=0;const b=batsAs[bats];for(let i=0;i<1500;i++)big+=weigh({fit:i%10/10,hidden:0,gap:.5,type:b[3],man:{id:'',bats,skill:b[1],type:b[3],b:8},aggro:.5,panic:false}).way===2;out[bats]=big/1500}return out}finally{Math.random=R;[history,outs,balls,score,target]=keep}}''')
    print('Cards', bold, flush=True)
    assert bold['hitter'] > bold['solid'] + .15, bold
    # Every bowler has his own balls and no others, and a bouncer or a yorker takes the mark along and gives it back.
    own = page.evaluate('''()=>{const keep=[active,bowlers.slice(),attack.map(a=>a.who),{...selection},phase],out=[];phase='ready'
      for(const id of Object.keys(crew)){const m=manOf(id);if(!m)continue;active=m.kind;bowlers[m.kind]=attack[m.kind].who=m;selection.kind='';updateChoice()
       const seen=[...document.querySelectorAll('#shots [data-swing]')].filter(b=>!b.hidden).map(b=>b.lastChild.textContent).sort().join(),now=swingName(selection.swing*batSide())
       if(seen!==ballsOf[m.craft][0].slice().sort().join()||!ballsOf[m.craft][0].includes(now)||$('extra0').hidden||$('extra0').lastChild.textContent!==extraOf(ballsOf[m.craft][1][0]).name)out.push([id,seen,now])}
      const m=manOf('jigar');active=2;bowlers[2]=attack[2].who=m;selection.L=5.5;selection.kind='';updateChoice();$('extra0').onclick();const up=selection.L;$('extra0').onclick();if(up<9||selection.L!==5.5)out.push(['mark',up,selection.L])
      ;[active,bowlers]=keep;attack.forEach((a,i)=>a.who=keep[2][i]);selection=keep[3];phase=keep[4];updateChoice();return out}''')
    assert not own, own
    table = page.evaluate("()=>{const t=document.createElement('div');t.innerHTML=scoreTable();return [t.querySelectorAll('.in').length,t.textContent.includes(score+'/'+outs),t.querySelectorAll('table').length]}")
    assert table == [2 if page.evaluate('outs<10') else 1, True, 2], table
    # The batter's memory of your spot: always the same place is a pattern, all over the pitch is not, and a new habit replaces the old one.
    habits = page.evaluate('''()=>{
      const kept=seenBalls,ball=(x,y)=>({x,y,s:2,p:1,b:1}),out=[]
      seenBalls=Array.from({length:18},()=>ball(.36,5.75));out.push(habit(1).sure,habit(1).x)
      seenBalls=Array.from({length:18},(q,i)=>ball(-.3+.055*i,(i*3.7)%9));out.push(habit(1).sure)
      seenBalls=[...Array(18).fill(ball(.36,5.75)),...Array(14).fill(ball(0,1))];out.push(habit(1).sure,habit(1).x)
      seenBalls=[{s:1,l:1,n:1,p:1,b:1,o:0,r:0,t:1}];out.push(habit(1).sure);seenBalls=kept;return out}''')
    print('Habit', habits, flush=True)
    assert habits[0] == 1 and abs(habits[1] - .36) < .01 and habits[2] < .1 and habits[3] > .6 and abs(habits[4]) < .02 and habits[5] == 0, habits
    # What each kind of bowler is for: medium gives the least away, spin takes the most wickets, and no kind is out of reach.
    kinds = page.evaluate('''()=>{
      const R=Math.random,out=[];let N=5;Math.random=()=>((N=Math.imul(N,1664525)+1013904223>>>0)/4294967296);const keep=[seenBalls,board];
      for(const kind of [0,1,2]){const o=[0,0,0]
       for(const id of Object.keys(crew).filter(i=>manOf(i).kind===kind))for(let j=0;j<150;j++){
        redraft=false;drawMatch();level=0;const me=manOf(id);board.team='jigri';do board.rival=teams[pick(teams.length)].id;while(teamOf(board.rival).men.includes(id));if(board.rival==='jigri')board.team='nirma'
        meetThem();board.mine=[me,...board.pool.filter(m=>m.id!==id)].slice(0,3);dealTeams();active=kind;bowlers=[me,me,me];attack[kind].who=me;history=[];balls=18-6*pick(3);fieldPick=1;around=false;seenBalls=[];newMind()
        for(let k=0,b=0;b<6&&outs<10&&k<14;k++){shot=null;arrange();stance=readBatter();commit()
         selection={x:between(-.1,.24),L:between(4.4,7.2),speed:current().stock-pick(3)*4,swing:pick(3)-1,kind:''};shot={release:releaseOf(),batter:striker,auto:bell()*38};shot=decide()
         const {run,wicket,plan,wide}=shot;o[0]+=run;if(!wide){b++;o[1]++;history.push({...plan,result:wicket?'W':run})}if(wicket){o[2]++;outs++;if(outs<10)striker={...bench.shift(),r:0,b:0}}if(!wide&&run%2)[striker,partner]=[partner,striker]}}
       out.push([6*o[0]/o[1],6*o[2]/o[1]])}
      Math.random=R;[seenBalls,board]=keep;reset();return out}''')
    print('Kinds', [[round(v, 2) for v in k] for k in kinds], flush=True)
    assert kinds[1][0] < min(kinds[0][0], kinds[2][0]) and max(k[0] for k in kinds) - kinds[1][0] < 4.2 and kinds[0][1] > max(kinds[1][1], kinds[2][1]) and kinds[2][1] > kinds[1][1], kinds
    # The league, 300 times over: 45 matches, nine for everybody, four go on, one champion, and it always ends.
    ends = page.evaluate('''()=>{
      const kept=[cup,playMode,store.get('finisher.titles',0)],all={won:0,final:0,semi:0,out:0}
      for(let k=0;k<300;k++){
       const me=teams[k%10].id,met=[];newCup(me);let n=0
       while(cupNext()){if(++n>11)throw Error('The league does not end');met.push(cupNext().rival);if(cupNext().rival===me)throw Error('You meet yourself');cupResult(k%3===0?pick(41)-20:k%3===1?-1:9)}
       const t=cupTable();if(cup.games.length!==45||t.some(r=>r.p!==9)||new Set(met.slice(0,9)).size!==9)throw Error('Fixtures')
       if(new Set(cup.semis.flatMap(g=>g.slice(0,2))).size!==4||!cup.champion||!cup.final.includes(cup.champion))throw Error('Knockout')
       if(k%3===2&&cup.champion!==me||k%3===1&&cup.champion===me)throw Error('Wrong champion')
       all[cup.champion===me?'won':cup.final.includes(me)?'final':cup.semis.some(g=>g.includes(me))?'semi':'out']++
       cupChampion();cupView()
      }
      cup=kept[0];playMode=kept[1];keepCup();store.set('finisher.titles',kept[2]);return all
    }''')
    print('League', ends, flush=True)
    # New teams come into a running league: nothing played is lost, everybody still meets everybody once, and every shirt is another one.
    # Once the semi-finals have begun it stays as it is.
    assert page.evaluate('''()=>{const kept=cup,mode=playMode,all=teams.slice();
      for(let k=0;k<=7;k++)for(let t=0;t<12;t++){teams.length=8;newCup('jigri');for(let i=0;i<k;i++)cupResult(i%2?-4:6);teams.push(...all.slice(8));const was=JSON.stringify(cup.games),n=cup.games.length;joinCup()
       if(k===7){if(cupIds().length!==8||!cup.semis)throw Error('Semi-finals changed');continue}
       if(!teamsKnown(JSON.parse(JSON.stringify(cup))))throw Error('Thrown away');if(JSON.stringify(cup.games)!==was||cupRound()!==k||cup.rounds.length!==9||cupNext().name!=='Match '+(k+1)+' of 9')throw Error('Round '+k)
       if(new Set(Object.values(cup.kits)).size!==10||cupTable().length!==10)throw Error('Shirts');const met=[];while(!cup.semis){met.push(cupNext().rival);cupResult(9)}
       if(cup.games.length!==45||cupTable().some(r=>r.p!==9)||new Set(met).size!==9-k||new Set(cup.games.map(g=>[g[0],g[1]].sort().join())).size!==45)throw Error('Fixtures '+k)}
      cup=kept;playMode=mode;keepCup();return true}''')
    # One button: full screen and back.
    page.click('#wide');page.wait_for_function("document.fullscreenElement&&document.body.classList.contains('filled')");page.click('#wide');page.wait_for_function("!document.fullscreenElement&&!document.body.classList.contains('filled')")
    # Both ways up: captions in a strip at the bottom, the place to choose is high and wide enough for a thumb, nothing lies on the middle of the pitch,
    # and a touch gives exactly the place under it.
    size=page.viewport_size
    for w,h,least in ((780,360,115),(412,800,190),(360,640,150),(1280,720,200)):
      page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(300)
      low=page.evaluate("""()=>{const was=document.body.className;document.body.className='';resetCam();const r=id=>$(id).getBoundingClientRect(),p=[[-1.5,8.6],[1.5,8.6],[-1.5,-1.1],[1.5,-1.1]].map(q=>project(q[0],0,q[1])),g=groundAt(p[3].x,p[3].y),y=p.map(q=>q.y)
        const out={strip:r('score').top>H*.8&&r('sub').top>H*.8,head:project(0,1.95,9).y,high:Math.max(...y)-Math.min(...y),wide:abs(p[1].x-p[0].x),free:Math.min(r('score').top-Math.max(...y),r('dock').left-r('speedrow').right,Math.min(...p.map(q=>q.x)),W-Math.max(...p.map(q=>q.x))),touch:Math.hypot(g.x-1.5,g.z+1.1)};document.body.className=was;return out}""")
      assert low['strip'] and low['head']>30 and low['high']>least and low['wide']>190 and low['free']>5 and low['touch']<.01,(w,h,low)
    page.set_viewport_size(size);page.wait_for_timeout(300)
    # One tap from the first screen starts a match, and a league match counts once.
    page.evaluate("()=>{paused=false;$('menu').close();$('dock').inert=false;phase='choose';history=[];reset()}")
    page.locator('[data-mode="league"]').click();page.wait_for_timeout(450);page.locator('[data-shirt="Violet"]').click();page.locator('#startCup').click();page.wait_for_timeout(450);page.locator('#autoPick').click()
    page.wait_for_function("phase==='ready'&&board.cup")
    page.evaluate("()=>{score=target;balls=2;phase='end';draftOver();modal(true)}")
    assert page.evaluate("[cup.games.length,$('again').hidden,$('redraft').hidden,cupTable().find(r=>r.id===cup.team).l]") == [5, True, True, 1]
    # Everybody keeps his kit for the whole league, no two the same, and nobody looks like you.
    worn = page.evaluate("[kits.bowl.name,kits.bat.name===cup.kits[board.rival],new Set(Object.values(cup.kits)).size]")
    assert worn == ['Violet', True, 10], worn
    assert page.evaluate("()=>{const kept=JSON.stringify(cup.kits);for(const k of shirts){dealKits(k.name);const l=Object.values(cup.kits).map(n=>shirts.find(s=>s.name===n));if(new Set(l).size!==10||l.slice(1).some(o=>apart(o.shirt,k.shirt)<.7))return false}cup.kits=JSON.parse(kept);keepCup();return true}")
    page.locator('#resume').click();page.wait_for_function("cupNext().name==='Match 2 of 9'&&kits.bowl.name==='Violet'&&kits.bat.name===cup.kits[board.rival]&&board.rival===cupNext().rival")
    page.locator('[data-mode="quick"]').click();assert page.evaluate("!board.cup&&board.rival!==board.team")
    # No ball, free hit, dropped catch, and the second after the result: played in the real loop.
    late = page.evaluate('''()=>{const R=Math.random,raf=window.requestAnimationFrame,draw=gl.render,kept=[active,striker,partner,bench,balls,outs,score,target,history,deliveries,feed];let n=1,T=performance.now()+1e4;gl.render=()=>{};window.requestAnimationFrame=()=>0;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
      const hit=batsAs.hitter,men=[striker,partner,...bench].map(b=>({...b,r:0,b:0,bats:'hitter',skill:hit[1],power:hit[2],type:hit[3]})),out={noBall:0,pardoned:0,free:0,drops:0,back:0,wide:0},bad=[],odds=spillOdds
      $('menu').close?.();paused=false
      for(let j=0;j<150&&(out.noBall<4||out.drops<3||out.wide<4||!out.pardoned);j++){n=40+j*57;stepsOver=j%4===1?1:0;spillOdds=j<60?odds:()=>1// from ball 60 every catch goes down, so the rules of a drop are always tried
       striker={...men[0]};partner={...men[1]};bench=men.slice(2).map(b=>({...b}));outs=2;balls=16;score=target-45;active=j%3;history=[{result:0,len:1,line:1,speed:120,bowler:1,swing:1}];deliveries=[];feed=[];freeHit=false;phase='ready';next();phase='ready'
       const slow=j%2;selection={x:j%5?.1:1.02,L:3+j%4,speed:current().stock,swing:1,kind:''};updateChoice();play();lastFrame=T;let tapped=false,last=-9,end=0
       for(let k=0;k<900;k++){T+=33;if(!slow&&!tapped&&phase==='live'&&elapsed>=shot.release-tapLead-.02){tapped=true;tapNow(T-20)}
        const s=shot,was=phase;frame(T)
        if(shot?.decided&&keeper.act&&(phase==='live'||phase==='result')){if(keeper.clock<last-.02)out.back++;last=keeper.clock}
        if(was==='live'&&phase!=='live'){const s=shot;if(!s.scored&&phase==='joy'&&s.pardon&&s.wicket!=='Run out')bad.push(['joy',j])}
        if(phase==='ready'&&k>60||phase==='choose'||phase==='end')break;if(phase==='moment')endMoment();if((phase==='joy'||phase==='replay')&&elapsed>.5)tapNow(T)}
       const s=deliveries.at(-1),got=score-(target-45);if(!s){bad.push(['not played',j,phase]);continue}
       if(!!s.noBall!==(j%4===1))bad.push(['over the line',j]);if(s.noBall){out.noBall++;if(balls!==16||got<1||!freeHit||feed.at(-1)!=='nb')bad.push(['no ball',j,balls,got,freeHit]);if(outs>2&&!deliveries.at(-1).wicket)bad.push(['out off a no ball',j]);if(/not out/.test(s.why)||outs===2)out.pardoned++}
       else if(s.wide){out.wide++;if(balls!==16||got!==1)bad.push(['wide',j,balls,got])}
       else if(/^Dropped/.test(s.why)){out.drops++;if(outs!==2||balls!==15)bad.push(['drop',j,outs,balls])}
      }
      Math.random=R;gl.render=draw;window.requestAnimationFrame=raf;[active,striker,partner,bench,balls,outs,score,target,history,deliveries,feed]=kept;freeHit=false;endParty();phase='choose';shot=null;$('result').className='';spillOdds=odds;stepsOver=0;return {out,bad}}''')
    print('Late', json.dumps(late), flush=True)
    assert not late['bad'] and late['out']['noBall'] and late['out']['drops'] and late['out']['wide'], late
    assert late['out']['back'] == 0, late
    # Wides (law 22): the off-side line goes with a batter who steps across; between his legs and the stumps it is never a wide; over his head it is.
    wides = page.evaluate("""()=>{const on=()=>-.48,moved=()=>-.05,away=()=>-.80;return [
      wideCall(.86,.5,guard,on),wideCall(.95,.5,guard,on),wideCall(.95,.5,-.10,on),wideCall(1.20,.5,-.10,on),wideCall(.95,.5,-.60,on),
      wideCall(-.30,.4,guard,on),wideCall(-.86,.4,guard,on),wideCall(-.30,.4,0,moved),wideCall(-.60,.4,-.60,away),wideCall(-.90,.4,-.60,away),
      wideCall(0,1.8,guard,on),wideCall(0,2.1,guard,on)].map(w=>w.split(' ')[0])}""")
    assert wides == ['', 'Too', '', 'Too', 'Too', '', 'Down', '', '', 'Down', '', 'Over'], wides
    # The spot you aim at is yours: another swing or the other side of the wicket does not move it. No balls and dropped catches get a replay.
    spot = page.evaluate("""()=>{const kept=[phase,paused,active,{...selection},around];phase='ready';paused=false;active=2;selection={x:.31,L:5.2,speed:140,swing:1,kind:''};const at=[];
      for(const b of document.querySelectorAll('[data-swing]')){b.onclick();at.push(selection.x)}$('side').onclick();at.push(selection.x);$('side').onclick();at.push(selection.x);
      const cuts=[feature({noBall:true,wicket:'Caught'}),feature({spill:true,fielder:{},act:{kind:'take'}}),feature({wide:true})];
      [phase,paused,active]=kept;selection=kept[3];return [at.every(x=>x===.31),cuts]}""")
    assert spot == [True, ['foot', 'hands', '']], spot
    # Between two overs the camera flies round the ground. It never goes under the grass, and a tap ends it.
    tour = page.evaluate("""()=>{const kept=[phase,history,balls,compact],o=performance.now;phase='choose';compact=false;history=Array(6).fill({result:0,line:1,len:1});let low=9;
      for(let i=0;i<3;i++){startTour();if(!touring)return 'none';for(let k=0;k<=1;k+=.1)for(const v of touring.way(k)){if(!Number.isFinite(v))return 'number'}for(let k=0;k<=1;k+=.1)low=min(low,touring.way(k)[1]);endTour()}
      startTour();touring.at-=1000;dispatchEvent(new PointerEvent('pointerdown'));const open=!!touring||document.body.classList.contains('tour');endTour();[phase,history,balls,compact]=kept;return [low>2,open]}""")
    assert tour == [True, False], tour
    # The highlight film: it keeps the best balls as numbers, plays them on its own clock to the end, puts everything back, and the next match forgets them.
    film = page.evaluate("""()=>{const R=Math.random,raf=window.requestAnimationFrame,draw=gl.render,quiet=muted,kept=[active,striker,partner,bench,balls,outs,score,target,history,deliveries,feed,stance,around,{...selection}],o=performance.now;let n=5,T=o.call(performance)+1e5;gl.render=()=>{};window.requestAnimationFrame=()=>0;performance.now=()=>T;muted=true;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
      const men=[striker,partner,...bench].map(b=>({r:0,b:0,...b})),bad=[];forgetReel();paused=false;freeHit=false;stepsOver=0;$('menu').close?.()
      for(let j=0;j<400&&moments.length<5;j++){n=70+j*91;striker={...men[0]};partner={...men[1]};bench=men.slice(2).map(b=>({...b}));outs=3;balls=16;score=target-40;active=j%3;history=[{result:0,len:1,line:1,speed:120,bowler:1,swing:1}];phase='ready';next();selection={x:.1,L:1+j%7,speed:current().stock,swing:1,kind:''};
       commit();shot={release:releaseOf(),batter:striker,auto:0};shot=decide();const was=moments.length;phase='live';elapsed=shot.contact+shot.duration;settle();if(moments.length>was&&new Set(moments.map(m=>m.word)).size<moments.length)moments.pop()}
      const list=moments.length,who=[active,striker,bowlers];phase='end';score=target-9;const began=startReel(false,true);let frames=0,k=0
      for(;reel&&k<2000;k++){T+=40;try{frame(T)}catch(e){bad.push(e.message);endReel()}const p=camera.position;if(reel&&reel.begun){frames++;if(![p.x,p.y,p.z,camera.rotation.y,F].every(Number.isFinite)||p.y<.1)bad.push(['camera',reel.i,p.y])}}
      const back=active===who[0]&&striker===who[1]&&bowlers===who[2]&&phase==='end'&&!document.body.classList.contains('reel')&&camera.rotation.z===0
      $('menu').close();paused=false;forgetReel();const gone=!moments.length&&!startReel();phase='choose';shot=null;Math.random=R;gl.render=draw;window.requestAnimationFrame=raf;delete performance.now;muted=quiet;stepsOver=0;[active,striker,partner,bench,balls,outs,score,target,history,deliveries,feed,stance,around,selection]=kept;arrange();return {list,began,frames,back,gone,bad:bad.slice(0,4)}}""")
    print('Reel', film, flush=True)
    assert film['list'] >= 3 and film['began'] and film['frames'] > 300 and film['back'] and film['gone'] and not film['bad'], film
    # The same file written from single pictures and sounds: it plays, with its true length. (The whole film takes minutes without a graphics chip.)
    made = page.evaluate("""async()=>{if(!canMake())return null;const seen=[];let head=null
      const film=await filmEncoder([[320,576]],(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);const x=m?.decoderConfig?.description;if(x&&!head)head=new Uint8Array(ArrayBuffer.isView(x)?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x.slice(0));seen.push({data:d,key:c.type==='key'})},e=>{throw e});if(!film)return null
      const c=document.createElement('canvas');c.width=320;c.height=576;const x=c.getContext('2d');for(let k=0;k<60;k++){x.fillStyle='hsl('+k*6+' 80% 50%)';x.fillRect(0,0,320,576);const v=new VideoFrame(c,{timestamp:k*33333});film.enc.encode(v,{keyFrame:k%30===0});v.close()}await film.enc.flush()
      const off=new OfflineAudioContext(2,96000,48000),o=off.createOscillator();o.connect(off.destination);o.start();const sound=await encodeSound(await off.startRendering(),()=>false)
      const el=document.createElement('video');el.src=URL.createObjectURL(new Blob([writeMp4({w:320,h:576,rate:30,head,samples:seen},sound)],{type:'video/mp4'}));const plays=await new Promise(r=>{el.onloadeddata=()=>r(el.duration);el.onerror=()=>r(0)});return {pictures:seen.length,sound:sound?.samples.length,plays}}""")
    print('Made film', made, flush=True)
    assert made is None or made['pictures'] == 60 and 1.9 < made['plays'] < 2.2, made
    # A recording from the browser comes in pieces, with the length of the first piece on top. The file you keep says its true length.
    kept = page.evaluate("""async()=>{const kind=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4'].find(k=>window.MediaRecorder&&MediaRecorder.isTypeSupported(k));if(!kind)return null
      const c=document.createElement('canvas');c.width=180;c.height=320;const x=c.getContext('2d'),bits=[],rec=new MediaRecorder(c.captureStream(30),{mimeType:kind});rec.ondataavailable=e=>bits.push(e.data);const done=new Promise(r=>rec.onstop=r);rec.start(500)
      const from=performance.now();while(performance.now()-from<4600){x.fillStyle='hsl('+performance.now()/9%360+' 80% 50%)';x.fillRect(0,0,180,320);await new Promise(r=>setTimeout(r,30))}rec.stop();await done
      const raw=await new Blob(bits).arrayBuffer(),film=wholeMp4(raw),says=b=>{const v=new DataView(b),u=new Uint8Array(b);for(let i=0;i<b.byteLength-40;i++)if(u[i]===109&&u[i+1]===118&&u[i+2]===104&&u[i+3]===100)return u[i+4]===1?v.getUint32(i+32)/v.getUint32(i+24):v.getUint32(i+20)/v.getUint32(i+16)},has=(b,w)=>new TextDecoder('latin1').decode(b).includes(w)
      const el=document.createElement('video');el.src=URL.createObjectURL(new Blob([film],{type:'video/mp4'}));const plays=await new Promise(r=>{el.onloadeddata=()=>r(el.duration);el.onerror=()=>r(0)})
      return {before:says(raw),after:says(film),pieces:[has(raw,'moof'),has(film,'moof')],plays}}""")
    print('Saved film', kept, flush=True)
    assert kept is None or 3.8 < kept['after'] < 5.6 and abs(kept['plays'] - kept['after']) < .2 and kept['pieces'][1] is False, kept
    # A fast ball swings so far that you see it, the way you chose, more under clouds; the spot you aim at stays the spot; no crowd of wides.
    swing = page.evaluate('''()=>{const out={},R=Math.random,kept=[weather,active,surfaceType,wind.x,wind.z,shot,{...selection}];let n=77;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
      active=2;surfaceType=0;wind.x=wind.z=0;const man=bowlers[2],who=attack[2].who;bowlers[2]=attack[2].who={...manOf(Object.keys(crew).find(i=>manOf(i).kind===2)),arm:1,craft:''};around=false;const facing=striker;striker={...striker,bat:1}// a right-hander: to a left-hander it swings away less
      for(const sky of [0,1])for(const w of [-1,0,1]){weather=sky;let off=0,wide=0,miss=0
       for(let i=0;i<120;i++){balls=12;history=[];shot=null;stance=readBatter();commit();selection={x:.12,L:5.4,speed:140,swing:w,kind:''};shot={release:releaseOf(),batter:striker,auto:0};const s=shot=decide(),m=batSide(),o=incomingPosition(s,0,new V()).clone(),a=incomingPosition(s,.02,new V()).clone(),e=incomingPosition(s,s.first,new V()).clone()
        off+=(e.x-o.x-(a.x-o.x)/(a.z-o.z)*(e.z-o.z))*m/120;miss+=(e.x*m-.12)/120;wide+=s.wide?1:0}
       out[sky+' '+w]=[+off.toFixed(3),+miss.toFixed(3),wide]}
      striker=facing;bowlers[2]=man;attack[2].who=who;Math.random=R;[weather,active,surfaceType,wind.x,wind.z,shot]=kept;selection=kept[6];return out}''')
    print('Swing', swing, flush=True)
    assert swing['0 1'][0] > .2 and swing['0 -1'][0] < -.12 and abs(swing['0 0'][0]) < .08, swing
    assert swing['1 1'][0] > swing['0 1'][0] + .05 and swing['1 -1'][0] < swing['0 -1'][0] - .05, swing
    assert all(abs(m) < .03 and w <= 4 for _, m, w in swing.values()), swing
    # The last picture of a league: the cup after a final won, the long walk after a semi-final or a final lost, nothing after any other match. A tap skips it.
    films = page.evaluate('''()=>{
      const out={},run=(name,stage,win,tie)=>{
       $('menu').close();paused=false;phase='choose';history=[];playMode='league';newCup('jigri','Violet');cupEnd=''
       if(stage)while(cupNext()&&!(stage==='final'?cup.final:cup.semis))cupResult(12)
       reset();if(!board.cup)throw Error('No league match');meetThem();while(board.mine.length<3)board.mine.push(myBest());dealTeams();active=[0,1,2].find(i=>attack[i].who===bowlers[i]&&bowlers[i])??0;board.done=true;dressBatters();dressFielders();phase='result'
       score=tie?target-1:win?target-9:target;balls=win||tie?0:2;outs=7;history=[{result:0,line:1,len:1}];const top=placeOf('jigri')<placeOf(board.rival);draftOver()
       if(tie){shot={};advance()}else{startFinale();celebrate0(name);endFinale()}
       const film=phase==='finale'&&party?.film?party.won?'won':'lost':'none'
       if(film!=='none')for(let t=.1;t<party.length;t+=.9){elapsed=t;finale(t);for(const p of party.men){const y=p.fig.root.position.y;if(![p.position.x,p.position.z,y].every(Number.isFinite)||y<0||y>1)throw Error(name+': a man out of place')}}
       if(phase==='finale')endFinale()
       out[name]=[film,phase,$('menu').open,[trophy,paper,podium,glow].every(o=>!o||!o.visible),players.every(p=>p.fig.root.position.y===0),top]
      },celebrate0=()=>{if(party||grief){elapsed=.6;finale(.6)}}
      run('table win',0,1);run('table loss',0,0);run('semi lost','semi',0);run('semi won','semi',1);run('final lost','final',0);run('final won','final',1);run('final tied','final',0,1)
      $('menu').close();paused=false;return out}''')
    print('Films', films, flush=True)
    for name, want in {'table win': 'none', 'table loss': 'none', 'semi lost': 'lost', 'semi won': 'none', 'final lost': 'lost', 'final won': 'won'}.items():
        assert films[name][:5] == [want, 'end', True, True, True], (name, films[name])
    assert films['final tied'][:5] == ['won' if films['final tied'][5] else 'lost', 'end', True, True, True], films['final tied']
    # The Test match: plans take wickets, the same ball for ever does not.
    test = page.evaluate('()=>(' + script('day5.js') + ')(16)')
    print('Test', json.dumps(test), flush=True)
    rate = lambda r: r['balls'] / max(1, r['wickets'])
    assert test['saved'] and 20 < rate(test['quick']) < 65 and 28 < rate(test['full']) < 90, test
    assert rate(test['same']) > 1.5 * rate(test['quick']) and not any(test[k]['runouts'] for k in ('quick', 'same', 'full')) and test['quick']['lost'] <= 3, test
    assert test['quick']['behind'] + test['full']['behind'] > .2 * (test['quick']['wickets'] + test['full']['wickets']), test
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
