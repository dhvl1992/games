"use strict"
// ---------- the match: pick your bowlers, read the batters, rise in rank. (?classic opens the older game) ----------
// Tap a man, say "Pick", and choose who opens: the two captains pick three bowlers each from nine, in turns. Your three bowl. His three bat:
// two are in, the third comes next. Hold a card to read about the man. You earn XP and rise from Street Captain to Legend,
// and the game opens up as you rise. XP is saved on the phone and, when you are logged in, in your account (js/sync.js).

// One tag for a player, and it says it all.   [kind: 0 spin, 1 medium, 2 fast, tag on the card, good, bad]
// What a tag does to the ball is in crafts{}.
const tags={
 yorker:[2,'Yorker','Deadly yorker','His slower ball is easy to see'],
 wild:[2,'Pace','5 km/h quicker than the rest','Loose under pressure'],
 swing:[2,'Swing','Big swing','Loose line'],
 slow:[2,'Slower ball','Brilliant slower ball','Ordinary fast ball'],
 death:[2,'Last over','At his best in the last over','Slow to warm up'],
 tight:[1,'Control','Hard to hit for six','Takes few wickets'],
 cutter:[1,'Cutter','Sharp cutters','His short ball sits up'],
 length:[1,'Length','Superb good length','Poor yorker'],
 mood:[1,'Fighter','Dangerous after a dot ball','Falls apart after a four'],
 fresh:[1,'New batter','Troubles a man who has just come in','Set batters read him'],
 turn:[0,'Turn','Big turn','Loses it after a four'],
 flat:[0,'Accurate','Lands it where he wants','Little turn'],
 mystery:[0,'Mystery','Top spin and flight fool the batter','Ordinary stock ball'],
 pitch:[0,'Dry pitch','Deadly on Dry and Dusty','Easy on other pitches'],
 bait:[0,'Trap','Traps big hitters','Patient men milk him']
}
const crew={// person: [his tag, how he bats]. A new player needs only these two words
 // fast
 kamal:['yorker','solid'],ronu:['yorker','pace'],jigar:['wild','finisher'],dhavuevil:['wild','hitter'],pritesh:['swing','hitter'],nilu:['swing','spin'],divyesh:['slow','hitter'],chandrahas:['slow','solid'],jatin:['death','solid'],mitul:['death','pace'],
 // medium
 dhaval:['tight','finisher'],mitesh:['tight','solid'],parth:['cutter','spin'],vansh:['cutter','finisher'],swapnil:['length','spin'],yogesh:['length','spin'],nimit:['mood','finisher'],akshay:['mood','hitter'],arnav:['fresh','pace'],vishal:['fresh','pace'],
 // spin
 rahul:['turn','hitter'],sn:['turn','hitter'],kiran:['flat','spin'],mahesh:['flat','spin'],jay:['mystery','solid'],vaibhav:['mystery','solid'],dipesh:['pitch','pace'],chintu:['pitch','finisher'],jimmy:['bait','finisher'],sk:['bait','pace']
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
const wayOf=who=>captainWays[max(0,Object.keys(crew).indexOf(who.id))%captainWays.length]
const kindName=['Spin','Medium','Fast'],kindOrder=[2,1,0]
let board=null,squad=[],manNo=-1,redraft=false,waiting=0,gained=null
const pickBowler0=pickBowler
// Every phone counts its own XP in parts[phone]. The total is their sum, so two phones never count a match twice or lose one.
const diary=(()=>{let b=null,me=store.get('finisher.phone','');const key='finisher.draft.v1';b=store.get(key,null)
 if(!me){me='p'+Date.now().toString(36)+floor(Math.random()*1e6).toString(36);store.set('finisher.phone',me)}
 if(!b||b.v!==1)b={v:1,offset:null,streak:0};b.at??=0;b.added??=[];b.gone??=[];b.parts??={[me]:{xp:b.xp||0,games:b.games||0,rivals:b.rivals||{}}}
 b.mine=()=>b.parts[me]??={xp:0,games:0,rivals:{}}
 b.sum=()=>{b.xp=b.games=0;b.rivals={};for(const q of Object.values(b.parts)){b.xp+=q.xp;b.games+=q.games;for(const [id,r] of Object.entries(q.rivals)){const t=b.rivals[id]||={p:0,w:0,l:0};t.p+=r.p;t.w+=r.w;t.l+=r.l}}}
 b.save=()=>{b.sum();store.set(key,b)};b.sum();return b})()
const packDiary=()=>({parts:diary.parts,offset:diary.offset,streak:diary.streak,at:diary.at,added:diary.added,gone:diary.gone})
// Join what another phone saved. Counts only grow, so the bigger one is the newer one.
function takeDiary(o){
 if(!o||typeof o!=='object')return false
 const before=JSON.stringify(packDiary()),n=v=>Number.isFinite(v)?clamp(floor(v),0,1e7):0
 for(const [id,q] of Object.entries(o.parts||{}).slice(0,40)){if(!/^p\w{4,24}$/.test(id))continue
  const t=diary.parts[id]||={xp:0,games:0,rivals:{}};t.xp=max(t.xp,n(q?.xp));t.games=max(t.games,n(q?.games))
  for(const [r,v] of Object.entries(q?.rivals||{}))if(/^\w{1,20}$/.test(r)){const u=t.rivals[r]||={p:0,w:0,l:0};for(const k of ['p','w','l'])u[k]=max(u[k],n(v?.[k]))}}
 if(+o.at>diary.at&&Number.isFinite(o.offset)){diary.at=+o.at;diary.offset=clamp(o.offset,-16,30);diary.streak=clamp(Math.trunc(+o.streak)||0,-50,50)}
 for(const id of Array.isArray(o.gone)?o.gone:[])if(/^new\w+$/.test(id)&&!diary.gone.includes(id))diary.gone.push(id)
 for(const a of Array.isArray(o.added)?o.added:[]){const name=cleanName(a?.name).slice(0,9)
  if(name&&/^new\w+$/.test(a.id)&&tags[a.tag]&&batsAs[a.bats]&&!diary.added.some(p=>p.id===a.id))diary.added.push({id:a.id,name,tag:a.tag,bats:a.bats,look:clamp(floor(+a.look)||1,1,15)})}
 diary.added=diary.added.filter(p=>!diary.gone.includes(p.id));if(drafting)for(const a of diary.added)if(!people.some(p=>p.id===a.id||p.name.toLowerCase()===a.name.toLowerCase()))welcome(a)
 diary.save();return before!==JSON.stringify(packDiary())
}

// ---------- XP: for good cricket only. No missions, nothing to buy, nothing lost when you lose ----------
const pay={wicket:12,trick:6,dot:2,win:25,played:5}
const ranks=[[1,'Street Captain'],[5,'Club Captain'],[10,'District Captain'],[20,'State Captain'],[30,'International Captain'],[50,'Legend']]
const opens=[// what opens at which level
 [2,'Set your own field'],[3,'Slower ball, flight'],[4,'Bouncer, cross seam, top spin'],
 [10,'Batters bluff more'],[20,'Longer batting sides'],[30,'Sharper batters'],[50,'The best there are']]
const needFor=n=>50+15*(n-1)// XP from level n to n+1
function levelOf(xp){let n=1;while(n<50&&xp>=needFor(n)){xp-=needFor(n);n++}return {n,xp,need:needFor(n)}}
const myLevel=()=>levelOf(diary.xp).n,rankAt=n=>ranks.filter(r=>n>=r[0]).length-1
// Higher ranks meet sharper men. The runs to defend are fair for that rank, so you still win about half.
const sharp=()=>[0,2,4,6,8,10][rankAt(myLevel())]
const levelBar=(l=levelOf(diary.xp))=>'<b>LV '+l.n+'</b><i><u style="width:'+round(100*l.xp/l.need)+'%"></u></i><small>'+l.xp+'/'+l.need+'</small>'
function countXP(){
 const w=deliveries.filter(d=>d.wicket&&d.wicket!=='Run out').length,dots=deliveries.filter(d=>!d.wicket&&!d.wide&&!d.runs).length,tricks=deliveries.filter(d=>d.set).length,won=score<target-1
 return [[w,'wicket','wickets',pay.wicket],[tricks,'set-up','set-ups',pay.trick],[dots,'dot','dots',pay.dot],won?[1,'Win','Win',pay.win]:[1,'Played','Played',pay.played]].filter(x=>x[0]).map(([n,one,many,p])=>[(one==='Win'||one==='Played'?'':n+' ')+(n===1?one:many),n*p])
}

// ---------- the men ----------
const abilities=m=>{const [tag,bats]=crew[m.id],[kind,word,good,bad]=tags[tag];return {...m,craft:tag,kind,word,good,bad,bats}}
const shuffled=a=>{const p=a.slice();for(let i=p.length-1;i>0;i--){const j=pick(i+1);[p[i],p[j]]=[p[j],p[i]]}return p}
// How useful a bowler looks today, for the rival and for auto-pick.
const helpToday=k=>pitches[surfaceType].help[k]+skies[weather].help[k]
function bowlWorth(m,have=[]){
 let w=6*helpToday(m.kind)
 if(m.craft==='pitch')w+=['Dry','Dusty'].includes(pitches[surfaceType].name)?.6:-.5
 return w-.25*have.filter(h=>h.kind===m.kind).length
}
const batWorth=(m,way,mine)=>.4+(way.bat[m.bats]||0)+(way.match?mine.reduce((s,b)=>s+4*batsAs[m.bats][4][b.kind],0):0)+(m.bats==='finisher'?.15:0)
// ---------- the offer: fixed before the first pick, never touched again ----------
function runsFor(inHand){
 // offset is learned from your results: about one run a match (two in the first six), so it settles where you win about half.
 const s=diary.streak,form=[0,0,1.5,3,4][min(4,abs(s))]*-Math.sign(s)
 return max(8,round((par[inHand-2]+diary.offset+.95*level+form+(Math.random()-.5)*6)*pitches[surfaceType].runs))
}
function drawDraft(rival){
 const you=people[0],all=shuffled(people.filter(p=>crew[p.id])).map(abilities),boss=rival||all.find(m=>m.id!==you.id)
 // Three of each kind, and no strength twice.
 const left=all.filter((m,i)=>m.id!==boss.id&&all.findIndex(q=>q.id!==boss.id&&q.craft===m.craft)===i)
 board={you,rival:abilities(people.find(p=>p.id===boss.id)),pool:kindOrder.flatMap(k=>left.filter(m=>m.kind===k).slice(0,3)),turn:Math.random()<.5?0:1,mine:[],his:[]}
 board.first=board.turn
}
// Everyone who was not picked is dealt: his side gets seven more, one keeps wicket for you.
function dealTeams(){
 const {you,rival,mine,his}=board,used=new Set([you,rival,...mine,...his].map(m=>m.id)),others=shuffled(people.filter(p=>!used.has(p.id))).slice(0,9).map(abilities),way=wayOf(rival)
 squad=mine;keeperMan=others.pop();spareMan=mine.some(m=>m.id===you.id)?others.pop():you
 const man=(m,i)=>{const b=batsAs[m.bats],p=positions[i];return {...m,...p,mind:{...p.mind,fire:clamp(p.mind.fire+way.fire,.1,.9)},skill:b[1],power:b[2],type:b[3]}}
 // The strong ones are in; the captain is next; after him the tail.
 const tail=others.slice(0,7).map((m,i)=>({...m,...positions[min(10,5+i)],type:i<2?'Destroyer':'Tailender'})),gone=tail.splice(0,outs),order=[...his.map(man),man(rival,3),...tail]
 batters=[...gone,...order]
 const been=(b,rate)=>({r:round(b*between(rate-.25,rate+.3)),b})
 ;[striker,partner]=[{...order[0],...been(8+pick(20),1.45)},{...order[1],...been(pick(10),1.2)}];bench=order.slice(2)
 bowlers=[mine[0],mine[0],mine[0]];attack.forEach(a=>a.who=mine[0])
}
function hisChoice(){
 const b=board,way=wayOf(b.rival),free=b.pool.filter(m=>m.id!==b.you.id&&!b.mine.includes(m)&&!b.his.includes(m))// you never play for him
 return free.map(m=>[batWorth(m,way,b.mine)+way.deny*bowlWorth(m,b.mine)*(3-b.mine.length)/3+(Math.random()-.5)*(.25+(way.luck||0)),m]).sort((x,y)=>y[0]-x[0])[0][1]
}
const myBest=()=>board.pool.filter(m=>!board.mine.includes(m)&&!board.his.includes(m)).sort((x,y)=>bowlWorth(y,board.mine)-bowlWorth(x,board.mine))[0]

// ---------- on the screen ----------
const draftBox=document.createElement('div'),levelBox=document.createElement('button'),sheet=document.createElement('dialog');draftBox.id='draft';levelBox.id='rank';sheet.id='sheet'
const icon={
 fast:'<svg viewBox="0 0 32 24"><path d="M10 5h19M5 12h20M1 19h19"/></svg>',medium:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M7 19 17 5M10 20.5 20 7M4 17 14 3.5" stroke-width="1.3"/></svg>',spin:'<svg viewBox="0 0 24 24"><path d="M20 5C12 1 3 7 6 14s13 5 12-1-9-5-8 0M4 19c5 4 13 3 16-2"/></svg>',
 tick:'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M5 12.5l5 5L19 7"/></svg>',lock:'<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M5 11h14v10H5z"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>',
 pitch:'<svg viewBox="0 0 40 20"><path fill="#c79a5b" stroke="#fffdf8" stroke-width="1.5" d="M8 2h28l-5 16H3zM13 2 8 18M31 2l-5 16"/></svg>'
}
const kindIcon=[icon.spin,icon.medium,icon.fast]
const face=m=>{const i=m.look??people.findIndex(p=>p.id===m.id);return '<span class="face" style="background-position:'+(i%5)*25+'% '+floor(i/5)*20+'%"></span>'}
const cardOf=(m,i,state,extra='')=>'<button data-i="'+i+'" class="card '+state+'"'+(state==='his'||state==='rest'?' aria-disabled="true"':state==='chosen'?' aria-pressed="true"':'')+' aria-label="'+m.name+', '+kindName[m.kind]+', '+m.word+'">'+face(m)+(state==='mine'?'<em>'+icon.tick+'</em>':state==='his'?'<em>'+icon.lock+'</em>':'')+'<b'+(m.name.length>8?' class="long"':'')+'>'+m.name+'</b><small>'+m.word+'</small>'+extra+'</button>'
function rivalLine(){const r=diary.rivals[board.rival.id];return r?.p?'You '+r.w+' – '+r.l+' '+board.rival.name:''}
function showDraft(){
 const b=board,done=b.mine.length===3&&b.his.length===3,his=b.turn===1&&!done,n=b.mine.length
 const good=max(...[0,1,2].map(helpToday)),kindMark=k=>helpToday(k)>=good-.004&&good>.02?' class="good"':''
 captains={bat:()=>board.rival.name,bowl:()=>board.you.name}
 $('sides').innerHTML=shirtIcon(kits.bowl)+'<b>'+b.you.name+' XI</b><i>v</i><button id="otherCaptain" aria-label="Another captain"'+(n+b.his.length?' disabled':'')+'><b>'+b.rival.name+' XI</b></button>'+shirtIcon(kits.bat)
 draftBox.innerHTML='<div class="facts">'+icon.pitch+pitches[surfaceType].name+' pitch<i>•</i>'+(10-outs)+' wickets left</div>'
  +'<div class="pickhead"><b>'+(his?b.rival.name+' picks':done?'Ready':'Pick '+(n?3-n+' more':'3 bowlers'))+'</b><span>'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></div>'
  +'<div class="heads">'+kindOrder.map(k=>'<span'+kindMark(k)+'>'+kindIcon[k]+kindName[k]+'</span>').join('')+'</div>'
  +'<div id="cards" class="'+(his?'wait':'')+'">'+[0,1,2].flatMap(r=>[0,1,2].map(c=>c*3+r)).map(i=>{const m=b.pool[i];return cardOf(m,i,b.mine.includes(m)?'mine':b.his.includes(m)?'his':m===b.chosen?'chosen':'')}).join('')+'</div>'
  // A tap only marks a man. He is yours when you say so here: a wrong tap costs nothing.
  +(b.chosen?'<button id="takeHim" class="primary">Pick '+b.chosen.name+'</button>':'<button id="autoPick" class="primary"'+(done?' disabled':'')+'>Auto-pick &amp; play <svg viewBox="0 0 24 24"><path stroke-width="2.6" d="M3 12h17M14 6l6 6-6 6"/></svg></button>')
}
// Between the overs: who bowls next?
function showSpell(){
 draftBox.innerHTML='<div class="pickhead"><b>'+(history.length?'Who bowls?':'Who bowls first?')+'</b><span class="left">Over '+(21-oversLeft+history.length/6)+' of 20</span></div><div id="cards" class="three">'
  +squad.map((m,i)=>{const q=remaining[i],rest=manNo===i&&remaining.some((q,j)=>q&&j!==manNo);return cardOf(m,i,!q||rest?'rest':'','<span class="overs">'+[0,1].map(k=>'<i class="'+(k<q?'on':'')+'"></i>').join('')+'</span>')}).join('')+'</div>'
}
function take(m){
 const b=board;b.chosen=null;(b.turn?b.his:b.mine).push(m);b.turn=1-b.turn;sound('tap')
 if(b.mine.length===3&&b.his.length===3){showDraft();clearTimeout(waiting);waiting=setTimeout(()=>{if(board===b&&phase==='choose'&&!b.done)startDraftMatch()},b.quick?250:650);return}
 // The last man to pick may still have a turn left.
 if((b.turn?b.his:b.mine).length===3)b.turn=1-b.turn
 showDraft();hisTurn()
}
function hisTurn(){const b=board;clearTimeout(waiting);if(b.turn!==1||b.his.length===3)return;waiting=setTimeout(()=>{if(board===b&&phase==='choose'&&b.turn===1&&!sheet.open)take(hisChoice());else if(board===b&&sheet.open)hisTurn()},b.quick?0:520)}
function autoPlay(){const b=board;b.quick=true;clearTimeout(waiting);while(b.mine.length+b.his.length<6)take(b.turn?hisChoice():myBest())}
function startDraftMatch(){
 dealTeams();dressBatters();dressFielders();rememberStart();startState.squad=copy(squad);startState.board={...copy(board),quick:false};board.done=true
 choose()
}
// Tap picks. Hold tells you about him.
let holdTimer=0,longPress=false,tookAt=-1e4,markedAt=-1e4
const cardAt=e=>e.target.closest?.('.card')
draftBox.addEventListener('pointerdown',e=>{const c=cardAt(e);longPress=false;clearTimeout(holdTimer);if(c)holdTimer=setTimeout(()=>{longPress=true;buzz(12);about((board.done?squad:board.pool)[c.dataset.i])},380)})
for(const n of ['pointerup','pointercancel','pointerleave'])draftBox.addEventListener(n,()=>clearTimeout(holdTimer))
draftBox.addEventListener('contextmenu',e=>{e.preventDefault();const c=cardAt(e);if(c&&!longPress&&!sheet.open){longPress=true;about((board.done?squad:board.pool)[c.dataset.i])}})
draftBox.addEventListener('click',e=>{
 const b=e.target.closest('button');clearTimeout(holdTimer);if(longPress){longPress=false;return}
 if(!b||b.disabled||b.getAttribute('aria-disabled')||paused||!board||phase!=='choose')return
 // The two buttons share one place: a double tap on "Pick" must not pick the whole team.
 if(b.id==='autoPick'){if(performance.now()-tookAt>700)autoPlay()}
 else if(b.id==='takeHim'){if(board.turn===0&&board.chosen){tookAt=performance.now();take(board.chosen)}}
 else if(b.dataset.i!=null){if(board.done)pickBowler(+b.dataset.i);else{const m=board.pool[b.dataset.i];if(board.turn===0&&!board.mine.includes(m)){
  const now=performance.now(),again=board.chosen===m;if(again&&now-markedAt<350)return// a double tap is one tap
  markedAt=now;board.chosen=again?null:m;sound('tap');showDraft()}}}
})
function openSheet(html){sheet.innerHTML=html;if(!sheet.open)sheet.showModal();document.activeElement?.blur()}
sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('.shut'))sheet.close()})
function about(m){
 openSheet('<div class="who">'+face(m)+'<div><h1>'+m.name+'</h1><p>'+(m.arm<0?'Left-arm · ':'')+kindName[m.kind]+' · '+m.word+'</p></div></div><p class="plus">'+m.good+'</p><p class="minus">'+m.bad+'</p><p class="bats">Batting: '+batsAs[m.bats][0].toLowerCase()+'</p><button class="primary shut">OK</button>')
}
// The ladder: where you are and what comes next.
levelBox.onclick=()=>{
 const l=levelOf(diary.xp),r=rankAt(l.n)
 openSheet('<h1>'+ranks[r][1]+'</h1><div class="bar">'+levelBar(l)+'</div><ol>'+ranks.map(([n,name],i)=>'<li class="'+(i<r?'past':i===r?'now':'')+'"><b>'+n+'</b>'+name+'</li>').join('')+'</ol><h2>Next</h2>'+(opens.filter(o=>o[0]>l.n).slice(0,2).map(([n,x])=>'<p class="next"><b>LV '+n+'</b>'+x+'</p>').join('')||'<p>Everything is open.</p>')+'<button class="primary shut">OK</button>')
}
// ---------- a new player: a name and a tag ----------
function welcome(a){// a: {id, name, tag, bats, look}   he borrows the face of picture number look
 const like=people[a.look]||people[1];crew[a.id]=[a.tag,a.bats]
 if(!people.some(p=>p.id===a.id))people.push({...person(a.name,String(20+people.length),like.tone,like.face,a.left?{arm:-1}:{}),id:a.id,look:a.look})
}
function newPlayer(){
 const a={id:'new'+Date.now().toString(36),name:'',tag:'yorker',bats:'solid',look:1+pick(15)}
 const chips=(name,list,now)=>'<div class="chips" data-set="'+name+'">'+list.map(([v,w])=>'<button data-v="'+v+'" class="'+(v===now?'on':'')+'">'+w+'</button>').join('')+'</div>'
 const draw=()=>{const keep=$('newName')?.value??'';openSheet('<h1>New player</h1><input id="newName" maxlength="9" placeholder="Name" autocomplete="off">'+kindOrder.map(k=>'<h3>'+kindName[k]+'</h3>'+chips('tag',Object.entries(tags).filter(t=>t[1][0]===k).map(([v,t])=>[v,t[1]]),a.tag)).join('')+'<h3>Batting</h3>'+chips('bats',Object.entries(batsAs).map(([v,b])=>[v,b[0]]),a.bats)+'<p id="newNote"></p><button id="addMan" class="primary">Add</button>'
   +(diary.added.length?'<h3>Added by you</h3><div class="chips">'+diary.added.map(p=>'<button data-gone="'+p.id+'" aria-label="Remove '+p.name+'">'+p.name+' ✕</button>').join('')+'</div>':''));$('newName').value=keep}
 sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return
  if(b.dataset.v){a[b.parentNode.dataset.set]=b.dataset.v;draw()}
  else if(b.dataset.gone){const id=b.dataset.gone;diary.added=diary.added.filter(p=>p.id!==id);diary.gone.push(id);diary.save();const i=people.findIndex(p=>p.id===id);if(i>=0)people.splice(i,1);delete crew[id];draw();if(!board.done){reset();showPeople?.()}}
  else if(b.id==='addMan'){a.name=$('newName').value.replace(/[<>&"]/g,'').trim().slice(0,9);if(!a.name){$('newNote').textContent='Write a name first.';return}
   if(people.some(p=>p.name.toLowerCase()===a.name.toLowerCase())){$('newNote').textContent='That name is taken.';return}
   welcome(a);diary.added.push({...a});diary.save();sheet.onclick=null;sheet.close();$('setup').close();if(!history.length)reset()}}
 sheet.onclose=()=>{sheet.onclick=null}
 draw()
}
// ---------- the game asks these instead of its own ----------
if(!/[?&](batlab|test|classic)\b/.test(location.search)){
 drafting=true;document.body.classList.add('drafting');document.body.append(sheet)
 // A new player starts about where the normal game has him now; from then on it learns by itself.
 if(diary.offset==null)diary.offset=clamp(par[3]*(squeeze()-1)-level*.9+8,-12,24)
 for(const a of diary.added)if(tags[a?.tag]&&batsAs[a.bats]&&!people.some(p=>p.name.toLowerCase()===a.name?.toLowerCase()))welcome(a)
 level=sharp();streak=0;adjust=()=>{}
 // The older game keeps its own difficulty. Joining two phones must not deal new teams while you pick.
 pack=(old=>()=>({...old(),level:+store.get('finisher.level',0)||0,streak:+store.get('finisher.streak',0)||0}))(pack)
 takeIn=(old=>o=>{const deal=reset;level=+store.get('finisher.level',0)||0;reset=()=>{};try{return old(o)}finally{reset=deal;level=sharp();streak=0;levelBox.innerHTML=levelBar()}})(takeIn)
 freshNames=(old=>()=>{const now=Object.fromEntries(people.map(p=>[p.id,p.name]));for(const b of [board,startState?.board])if(b)for(const m of [b.rival,...b.pool,...b.mine,...b.his,...squad,...(startState?.squad||[])])m.name=now[m.id]||m.name;old()})(freshNames)
 $('sides').after(draftBox);document.querySelector('#brief nav').prepend(levelBox)
 craft=plan=>{const m=current().who,o={...plainHand,...(crafts[m?.craft]?.(plan)||{})},b=batsAs[striker.bats];return b&&striker.type!=='Tailender'?{...o,hard:o.hard-b[4][active]}:o}
 drawMatch=drawDraftMatch
 const choose0=choose
 choose=function(){
  choose0();levelBox.innerHTML=levelBar();document.body.classList.add('picking');document.body.classList.toggle('spell',!!history.length)
  $('situation').innerHTML='Defend <em>'+(target-score)+'</em> off <em>'+balls+'</em>'
  if(!board.done){showDraft();hisTurn();return}
  document.body.classList.add('spell')
  // To pick a man first is not to give him the first over: you say who opens. Only auto-pick goes straight on, and keeps the man for the last over back.
  if(board.quick){board.quick=false;pickBowler(max(0,squad.findIndex(m=>m.craft!=='death')));return}
  showDraft();showSpell()
 }
 pickBowler=function(i){
  if(phase!=='choose'||paused||!board.done||!remaining[i]||i===manNo&&remaining.some((q,j)=>q&&j!==manNo))return
  const m=squad[i],others=squad.filter(q=>q!==m),k=m.kind,left=remaining.slice()
  manNo=i;bowlers=[others[0],others[0],others[0]];bowlers[(k+1)%3]=others[1];bowlers[k]=m;attack[k].who=m
  document.body.classList.remove('picking')
  // Until you may set it yourself, the field suits the bowler.
  if(myLevel()<2)fieldPick=k===0?7:1
  // The old way counts overs by kind. Here they are counted by man.
  remaining=[2,2,2];active=-1;pickBowler0(k);remaining=left;remaining[i]--
 }
 // Behind the cards you see the ground from above, not a man behind the words.
 coverShot=(old=>function(){const real=cover,now=performance.now();if(document.body.classList.contains('picking'))cover=now-min(now-cover,2600+(now-cover)*.02);old();cover=real})(coverShot)
 // His body gives small signs, never words. Better sides hide them better.
 tell=()=>phase==='ready'||phase==='live'?lerp(.8,.5,rankAt(myLevel())/5):0
 // No words over the buttons when a new man comes in.
 next=(old=>function(){faced=striker.id;old()})(next)
 // Controls that are not open yet are not there. A man's own special ball always is.
 updateChoice=(old=>function(){
  const n=myLevel(),own=current()?.who?.craft
  extraBalls[active]?.forEach((e,i)=>{const soft=['slower','flight'].includes(e.id);$('extra'+i).hidden=!(n>=(soft?3:4)||own==='mystery'||own==='slow'&&e.id==='slower')})
  document.body.classList.toggle('ownfield',n>=2);$('shots').style.gridTemplateColumns='repeat('+(3+[0,1].filter(i=>!$('extra'+i).hidden).length)+',1fr)'
  old()
 })(updateChoice)
 recordBall=(old=>function(s,note){old(s,note);const d=deliveries.at(-1);if(d&&s.trap?.shock>=.6&&!s.wide&&(s.wicket||s.miss||s.edge||s.mistimed))d.set=1})(recordBall)
 restoreStart=(old=>function(){old();squad=startState.squad;board={...startState.board,done:true};manNo=-1})(restoreStart)
 $('sides').addEventListener('click',e=>{if(!e.target.closest('#otherCaptain:not(:disabled)')||paused||board.done)return;const ids=people.filter(p=>crew[p.id]&&p!==people[0]).map(p=>p.id);clearTimeout(waiting);drawDraft(people.find(p=>p.id===ids[(ids.indexOf(board.rival.id)+1)%ids.length]));sound('tap');choose()})
 const plus=document.createElement('button');plus.id='plus';plus.textContent='+ New player';$('scroll').after(plus);plus.onclick=newPlayer
 // After the match: what you earned, and three ways on.
 const redo=document.createElement('button');redo.id='redraft';redo.textContent='Pick again';$('again').before(redo)
 redo.onclick=()=>{if(phase!=='end')return;redraft=true;$('menu').close();paused=false;if(!muted)audioCtx?.resume();$('dock').inert=false;reset();sync()}
 modal=(old=>function(done){
  old(done);redo.hidden=!done;$('menu').classList.toggle('done',!!done);if(!done)return
  const win=score<target-1,tie=score===target-1,g=gained||{list:[],was:0},a=levelOf(g.was),z=levelOf(diary.xp),news=opens.filter(o=>o[0]>a.n&&o[0]<=z.n),up=rankAt(z.n)>rankAt(a.n)
  $('label').textContent='';$('again').textContent='Same teams'
  $('details').innerHTML='<p>'+(tie?'Both made '+score:(win?'Won by '+(target-1-score)+' run'+(target-1-score===1?'':'s'):'Lost by '+(10-outs)+' wicket'+(outs===9?'':'s')))+(rivalLine()?' · <span class="rival">'+rivalLine()+'</span>':'')+'</p>'
   +'<div class="earned"><strong>+'+g.list.reduce((s,x)=>s+x[1],0)+' XP</strong>'+g.list.map(x=>'<span>'+x[0]+'</span>').join('')+'</div><div class="bar">'+levelBar(z)+'</div>'
   +(up?'<div class="news"><small>New rank</small><b>'+ranks[rankAt(z.n)][1]+'</b></div>':'')+news.map(o=>'<div class="news"><small>Open now</small><b>'+o[1]+'</b></div>').join('')
   +'<details><summary>Ball by ball</summary>'+overRows()+'</details>'
  const u=$('details').querySelector('.bar u');if(z.n===a.n){u.style.width=round(100*a.xp/a.need)+'%';requestAnimationFrame(()=>requestAnimationFrame(()=>u.style.width=round(100*z.xp/z.need)+'%'))}
  gained=null
 })(modal)
 reset()
}
function drawDraftMatch(){
 manNo=-1;level=sharp()
 if(redraft&&startState){// the same match, but both captains pick again
  redraft=false;const s=copy(startState);({kits,surfaceType,weather,dayTime,venue,wind,opening,target,outs}=s);score=opening
  board={...s.board,turn:s.board.first,chosen:null,mine:[],his:[],done:false,quick:false};return
 }
 redraft=false;drawSides();drawKits();drawConditions();attack.forEach((a,i)=>a.who=bowlers[i]);[striker,partner]=batters.map(m=>({...m,r:0,b:0}));bench=batters.slice(2)
 // A street match is short: few wickets left. The sides get longer as you rise.
 const inHand=[[3,3,4,4],[3,4,4,5],[4,4,5,5],[4,5,5,6],[4,5,6,6],[4,5,6,7]][rankAt(myLevel())][pick(4)];outs=10-inHand;target=148+pick(66);score=opening=target-runsFor(inHand);drawDraft()
}
// What a result leaves behind: XP, your level, and what is between you and this captain.
function draftOver(){
 const won=score<target-1,tie=score===target-1,mine=diary.mine(),r=mine.rivals[board.rival.id]||={p:0,w:0,l:0}
 gained={was:diary.xp,list:countXP()};mine.xp+=gained.list.reduce((s,x)=>s+x[1],0)
 r.p++;mine.games++;diary.games++;diary.at=Date.now()
 if(!tie){won?r.w++:r.l++;diary.streak=won?max(1,diary.streak+1):min(-1,diary.streak-1);diary.offset=clamp(diary.offset+(won?-1:1)*(diary.games<7?2:1),-16,30)}
 diary.save()
}
// Last of all, when every file is here: look what the other phone did.
if(!/[?&]batlab\b/.test(location.search))sync()
