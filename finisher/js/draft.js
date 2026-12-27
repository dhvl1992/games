"use strict"
// ---------- the draft: a trial. Open ?draft to play it ----------
// You see the pitch, nine bowlers and a rival captain. The two captains pick three each, in turns.
// Your three bowl. His three bat: two are in, the third comes next. Nothing here is saved with your real matches.
const draftPeople={// type: 0 spin, 1 medium, 2 fast.   good and bad: said on the card, done in crafts{}
 kamal:   [2,'yorker','Deadly yorker','His slower ball is easy to see','solid'],
 rahul:   [2,'wild','150 km/h pace','Loose under pressure','hitter'],
 parth:   [2,'swing','Big swing','Loose line','spin'],
 vishal:  [2,'slow','Brilliant slower ball','Ordinary fast ball','pace'],
 nimit:   [2,'death','Best in the last over','Slow to warm up','finisher'],
 jatin:   [1,'tight','Hard to hit for six','Takes few wickets','solid'],
 divyesh: [1,'cutter','Sharp cutters','Short ball sits up','hitter'],
 kiran:   [1,'length','Superb good length','Poor yorker','spin'],
 jigar:   [1,'mood','Dangerous after a dot','Falls apart after a four','finisher'],
 arnav:   [1,'fresh','Troubles new batters','Set batters read him','pace'],
 pritesh: [0,'turn','Big turn','Loses it after a four','hitter'],
 mitul:   [0,'flat','Very accurate','Little turn','pace'],
 jay:     [0,'mystery','Top spin and flight fool you','Ordinary stock ball','solid'],
 swapnil: [0,'pitch','Deadly on Dry and Dusty','Easy on other pitches','spin'],
 jimmy:   [0,'bait','Traps big hitters','Patient men milk him','finisher']
}
const lastWas=n=>history.length%6&&history.at(-1)?.result===n
const crafts={// what the words on the card do, ball by ball
 yorker:p=>p.len<=0?{acc:.5,hard:.10}:p.kind==='slower'?{hard:-.22}:{hard:-.02},
 wild:()=>(target-score)<=balls||balls<=6?{pace:5,acc:2,hard:-.07}:{pace:5,hard:.13},
 swing:()=>({mov:1.4,acc:1.7,hard:.02}),
 slow:p=>p.kind==='slower'?{hard:.24}:{hard:0},
 death:()=>balls<=6?{hard:.14,acc:.7}:{hard:-.01},
 tight:()=>({tame:.80,mov:.7,hard:-.13}),
 cutter:p=>p.L>6.4?{mov:1.4,hard:-.15}:{mov:1.4,hard:.02},
 length:p=>p.L>4&&p.L<7.2?{acc:.5,hard:.03}:p.L<2.6?{acc:1.9,hard:-.13}:{},
 mood:()=>history.length%6&&history.at(-1).result>=4?{hard:-.13,acc:1.5}:lastWas(0)||lastWas('W')?{hard:.11}:{hard:-.02},
 fresh:()=>striker.b<8?{hard:.12}:striker.b>16?{hard:-.07}:{},
 turn:()=>history.length%6&&history.at(-1).result>=4?{mov:1.35,hard:-.12,acc:1.5}:{mov:1.35,hard:.03},
 flat:()=>({acc:.45,mov:.72,tame:.90,hard:.11}),
 mystery:p=>p.kind?{hard:.19}:{hard:-.01},
 pitch:()=>['Dry','Dusty'].includes(pitches[surfaceType].name)?{hard:.17}:{hard:-.02},
 bait:()=>['Destroyer','Finisher'].includes(striker.type)?{hard:.17}:{hard:-.01}
}
const batsAs={// [word on the card, skill, power, type, harder for spin / medium / fast bowlers to bowl to]
 hitter:['Big hitter',.82,1,'Destroyer',[0,0,0]],solid:['Hard to get out',1,.74,'Anchor',[0,0,0]],finisher:['Finisher',.90,.92,'Finisher',[0,0,0]],
 spin:['Loves spin',.90,.88,'Technician',[.12,.02,-.06]],pace:['Loves pace',.90,.88,'Technician',[-.06,.02,.12]]
}
const captainWays=[// how the rival thinks: what he picks, how early his men attack
 {name:'Attacks from ball one',fire:.18,bat:{hitter:.5,finisher:.3},deny:.6},
 {name:'Patient, wants the last over',fire:-.18,bat:{solid:.5,finisher:.4},deny:.6},
 {name:'Reads the pitch, takes your best bowler',fire:0,bat:{},deny:1.5},
 {name:'Unpredictable',fire:.06,bat:{},deny:.4,luck:1.2},
 {name:'Loves batters who fit your bowlers',fire:0,bat:{},deny:.6,match:1}
]
const wayOf=who=>captainWays[Object.keys(draftPeople).indexOf(who.id)%captainWays.length]
const kindName=['Spin','Medium','Fast'],kindOrder=[2,1,0]
let board=null,squad=[],manNo=-1,redraft=false
const pickBowler0=pickBowler,typeIcons=[...document.querySelectorAll('#options svg')].map(s=>s.outerHTML)
const diary=(()=>{let b=null;const key='finisher.draft.v1';try{b=JSON.parse(localStorage.getItem(key))}catch{}
 if(!b||b.v!==1)b={v:1,offset:null,streak:0,games:0,rivals:{}};b.save=()=>{try{localStorage.setItem(key,JSON.stringify(b))}catch{}};return b})()
const abilities=m=>{const [kind,craft,good,bad,bat]=draftPeople[m.id];return {...m,kind,craft,good,bad,bat:m.bat,bats:bat}}
// How useful a bowler looks today, for the rival and for "Pick for me".
function bowlWorth(m,have=[]){
 const g=pitches[surfaceType],k=m.kind;let w=6*(g.help[k]+skies[weather].help[k])
 if(m.craft==='pitch')w+=['Dry','Dusty'].includes(g.name)?.6:-.5
 return w-.25*have.filter(h=>h.kind===k).length
}
const batWorth=(m,way,mine)=>.4+(way.bat[m.bats]||0)+(way.match?mine.reduce((s,b)=>s+4*batsAs[m.bats][4][b.kind],0):0)+(m.bats==='finisher'?.15:0)
// ---------- the offer: fixed before the first pick, never touched again ----------
function runsFor(inHand){
 // offset is learned from your results: about one run a match (two in the first six), so it settles where you win about half.
 const s=diary.streak,form=[0,0,1.5,3,4][min(4,abs(s))]*-Math.sign(s)
 return max(8,round((par[inHand-2]+diary.offset+form+(Math.random()-.5)*6)*pitches[surfaceType].runs))
}
function drawDraft(rival){
 const you=people[0],rest=shuffled(people.slice(1)).map(abilities)
 const boss=rival||rest[0],left=rest.filter(m=>m.id!==boss.id)
 board={you,rival:abilities(people.find(p=>p.id===boss.id)),pool:kindOrder.flatMap(k=>left.filter(m=>m.kind===k).slice(0,3)),turn:Math.random()<.5?0:1,mine:[],his:[],sel:null}
 board.first=board.turn
}
const shuffled=a=>{const p=a.slice();for(let i=p.length-1;i>0;i--){const j=pick(i+1);[p[i],p[j]]=[p[j],p[i]]}return p}
// Everyone who was not picked is dealt: his side gets seven more, one keeps wicket for you.
function dealTeams(){
 const {you,rival,mine,his}=board,used=new Set([you,rival,...mine,...his].map(m=>m.id)),others=shuffled(people.filter(p=>!used.has(p.id)).map(abilities)),way=wayOf(rival)
 squad=mine;keeperMan=others.pop();spareMan=you
 const man=(m,i)=>{const b=batsAs[m.bats],p=positions[i];return {...m,...p,mind:{...p.mind,fire:clamp(p.mind.fire+way.fire,.1,.9)},skill:b[1],power:b[2],type:b[3]}}
 // The strong ones are in; the captain is next; after him the tail.
 const front=his.map((m,i)=>man(m,i)),next=man(rival,3),tail=others.map((m,i)=>({...m,...positions[min(10,5+i)],type:i<2?'Destroyer':'Tailender'})),gone=tail.splice(0,outs),order=[...front,next,...tail]
 batters=[...gone,...order]
 const been=(b,rate)=>({r:round(b*between(rate-.25,rate+.3)),b})
 ;[striker,partner]=[{...order[0],...been(8+pick(20),1.45)},{...order[1],...been(pick(10),1.2)}];bench=order.slice(2)
 bowlers=[mine[0],mine[0],mine[0]];attack.forEach(a=>a.who=mine[0])
}
// ---------- on the screen ----------
const draftBox=document.createElement('div');draftBox.id='draft'
const handOf=m=>(m.arm<0?'Left-arm ':'')+(m.arm<0?kindName[m.kind].toLowerCase():kindName[m.kind])
function rivalLine(){
 const r=diary.rivals[board.rival.id];if(!r||!r.p)return wayOf(board.rival).name
 return 'You '+r.w+' – '+r.l+' '+board.rival.name+(r.note?' · '+r.note:'')
}
function showDraft(){
 const b=board,done=b.mine.length+b.his.length===6,his=b.turn===1
 captains={bat:()=>board.rival.name,bowl:()=>board.you.name}
 $('sides').innerHTML=shirtIcon(kits.bowl)+'<b>'+b.you.name+' XI</b><i>v</i>'+shirtIcon(kits.bat)+'<b>'+b.rival.name+' XI</b>'+(b.mine.length+b.his.length?'':'<button id="otherCaptain">Change</button>')
 $('target').textContent=(10-outs)+' wickets left  ·  '+rivalLine()
 const say=done?'Teams are ready':his?b.rival.name+' is choosing':b.mine.length+b.his.length?'Your pick, '+(b.mine.length+1)+' of 3':'You won the toss. Pick first'
 const note=m=>'<b>'+m.name+'</b><small class="up">'+m.good+'</small><small class="down">'+m.bad+'</small><small class="bat">'+batsAs[m.bats][0]+'</small>'
 draftBox.innerHTML='<div class="choicehead"><b>'+say+'</b>'+(done||his?'':'<button id="autoPick">Pick for me</button>')+'</div><div class="heads">'+kindOrder.map(k=>'<span>'+kindName[k]+'</span>').join('')+'</div><div id="cards">'
  +[0,1,2].flatMap(r=>[0,1,2].map(c=>b.pool[c*3+r])).map(m=>{const i=b.pool.indexOf(m),own=b.mine.includes(m)?' mine':b.his.includes(m)?' his':'';return '<button data-i="'+i+'" class="'+(own||(b.sel===m?'sel':''))+'"'+(own||his||done?' disabled':'')+'>'+note(m)+(own?'<i>'+(own===' mine'?'Yours':b.rival.name)+'</i>':'')+'</button>'}).join('')+'</div>'
  +(done?'<button id="takeField" class="primary">Take the field</button>':'<button id="takeMan" class="primary"'+(b.sel&&!his?'':' disabled')+'>'+(his?b.rival.name+' is choosing':b.sel?'Pick '+b.sel.name:'Tap a player')+'</button>')
}
function take(m){
 const b=board;(b.turn?b.his:b.mine).push(m);b.sel=null;b.turn=1-b.turn;sound('tap');showDraft();hisTurn()
}
function hisChoice(){
 const b=board,way=wayOf(b.rival),free=b.pool.filter(m=>!b.mine.includes(m)&&!b.his.includes(m))
 return free.map(m=>[batWorth(m,way,b.mine)+way.deny*bowlWorth(m,b.mine)*(3-b.mine.length)/3+(Math.random()-.5)*(.25+(way.luck||0)),m]).sort((x,y)=>y[0]-x[0])[0][1]
}
let waiting=0
function hisTurn(){const b=board;clearTimeout(waiting);if(b.turn!==1||b.mine.length+b.his.length>5)return;waiting=setTimeout(()=>{if(board===b&&phase==='choose'&&b.turn===1)take(hisChoice())},b.quick?0:1100)}
const myBest=()=>board.pool.filter(m=>!board.mine.includes(m)&&!board.his.includes(m)).sort((x,y)=>bowlWorth(y,board.mine)-bowlWorth(x,board.mine))[0]
draftBox.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||paused||!board)return
 if(b.dataset.i!=null){board.sel=board.pool[b.dataset.i];sound('tap');showDraft()}
 else if(b.id==='takeMan')take(board.sel)
 else if(b.id==='autoPick')take(myBest())
 else if(b.id==='takeField')startDraftMatch()
})
function startDraftMatch(){dealTeams();dressBatters();dressFielders();rememberStart();startState.squad=copy(squad);startState.board=copy(board);board.done=true;choose()}
// ---------- the game asks these instead of its own ----------
if(/[?&]draft\b/.test(location.search)){
 drafting=true;document.body.classList.add('drafting')
 // A new player starts about where the normal game has him now; from then on this trial learns by itself.
 if(diary.offset==null)diary.offset=clamp(par[3]*(squeeze()-1)-level*.9+8,-12,24)
 level=0;streak=0;sync=async()=>{};adjust=()=>{}
 const study0=study;study=e=>study0(e,false)
 $('sky').after(draftBox)
 craft=plan=>{const m=squad.find(q=>q===current().who)||current().who,o={...plainHand,...(crafts[m?.craft]?.(plan)||{})},b=batsAs[striker.bats];return b&&striker.type!=='Tailender'?{...o,hard:o.hard-b[4][active]}:o}
 drawMatch=function(){drawDraftMatch()}
 const choose0=choose
 choose=function(){
  choose0();const on=!board.done;document.body.classList.toggle('picking',on)
  $('situation').innerHTML='Defend <em>'+(target-score)+'</em> off <em>'+balls+'</em>'
  if(on){showDraft();hisTurn();return}
  $('reroll').hidden=true;$('sides').lastElementChild?.id==='otherCaptain'&&$('sides').lastElementChild.remove()
  for(const [i,b] of [...$('options').children].entries()){
   const m=squad[i],quota=remaining[i],lock=manNo===i,barred=(lock||!quota)&&remaining.some((q,j)=>q&&j!==manNo)||!quota
   b.disabled=barred;b.querySelector('svg').outerHTML=typeIcons[m.kind];b.querySelector('b').textContent=m.name
   b.querySelector('small').innerHTML=handOf(m)+' · <u>'+m.good+'</u><br>'+m.bad;b.querySelector('span').textContent=!quota?'Used up':lock?'Resting':quota+(quota===1?' over':' overs')
  }
 }
 pickBowler=function(i){
  if(phase!=='choose'||paused||!board.done||!remaining[i]||i===manNo&&remaining.some((q,j)=>q&&j!==manNo))return
  const m=squad[i],others=squad.filter(q=>q!==m);manNo=i;active=m.kind;bowlers=[others[0],others[0],others[0]];bowlers[(active+1)%3]=others[1];bowlers[active]=m;attack[active].who=m
  // The old way counts overs by kind. Here they are counted by man.
  const left=remaining.slice();remaining=[2,2,2];const k=active;active=-1;pickBowler0(k);remaining=left;remaining[i]--
 }
 restoreStart=(old=>function(){old();squad=startState.squad;board={...startState.board,done:true};manNo=-1})(restoreStart)
 $('sides').addEventListener('click',e=>{if(e.target.id!=='otherCaptain'||paused)return;const now=board.rival.id,ids=Object.keys(draftPeople),next=people.find(p=>p.id===ids[(ids.indexOf(now)+1)%ids.length]);drawDraft(next);sound('tap');choose()})
 // After the match: same teams, pick again for the same match, or a new one.
 const redo=document.createElement('button');redo.id='redraft';redo.textContent='Pick again, same match';$('again').before(redo)
 redo.onclick=()=>{if(phase!=='end')return;redraft=true;$('menu').close();paused=false;if(!muted)audioCtx?.resume();$('dock').inert=false;reset()}
 modal=(old=>function(done){old(done);redo.hidden=!done;if(done){$('again').textContent='Same teams again';const p=$('details').querySelector('p');if(p)p.insertAdjacentHTML('afterend','<p class="rival">'+rivalLine()+'</p>')}})(modal)
 reset()
}
function drawDraftMatch(){
 manNo=-1
 if(redraft&&startState){// the same match, but both captains pick again
  redraft=false;const s=copy(startState);({kits,surfaceType,weather,dayTime,venue,wind,opening,target,outs}=s);score=opening
  board={...s.board,turn:s.board.first,mine:[],his:[],sel:null,done:false};board.pool=s.board.pool;return
 }
 drawSides();drawKits();drawConditions();attack.forEach((a,i)=>a.who=bowlers[i]);[striker,partner]=batters.map(m=>({...m,r:0,b:0}));bench=batters.slice(2)
 const inHand=[3,4,4,5,5,6,6,7][pick(8)];outs=10-inHand;target=148+pick(66);score=opening=target-runsFor(inHand);drawDraft()
}
// What a result leaves behind: your level, and what is between you and this captain.
function draftOver(){
 const won=score<target-1,tie=score===target-1,r=diary.rivals[board.rival.id]||={p:0,w:0,l:0,note:''},last=history.at(-1)
 r.p++;diary.games++
 if(!tie){won?r.w++:r.l++;diary.streak=won?max(1,diary.streak+1):min(-1,diary.streak-1);diary.offset=clamp(diary.offset+(won?-1:1)*(diary.games<7?2:1),-16,30)}
 r.note=tie?'last one tied':won?outs===10?'you bowled them out last time':'you won by '+(target-1-score)+' last time':last?.result>=4?'he won it with a '+(last.result===6?'six':'four'):'he won the last one'
 diary.save()
}
