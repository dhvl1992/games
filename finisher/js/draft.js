"use strict"
// ---------- the match: your team against another, read the batters, rise in rank. (?classic opens the older game) ----------
// Ten teams of real friends and cousins. Lead one, choose whom to play, pick three of your own people to bowl. Their three bat:
// two are in, the third comes next. Hold a card to read about the man. The game remembers which team beats which.
// You earn XP and rise from Street Captain to Legend, and the game opens up as you rise. All of it is saved on the phone and,
// when you are logged in, in your account (js/sync.js).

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
const crew={// person: [his tag, how he bats]. A new player needs only these two words and a team
 dhaval:['tight','finisher'],// you: at home in every team
 jatin:['death','solid'],pritesh:['wild','hitter'],parth:['cutter','spin'],
 divyesh:['wild','hitter'],mitesh:['length','solid'],chandrahas:['bait','solid'],
 mitul:['swing','pace'],dipesh:['yorker','pace'],nimit:['mood','finisher'],rahul:['turn','hitter'],jay:['mystery','solid'],kiran:['flat','spin'],
 kamal:['death','solid'],jigar:['wild','finisher'],dhavuevil:['yorker','hitter'],
 nilu:['wild','spin'],arnav:['tight','pace'],swapnil:['turn','spin'],
 ronu:['slow','pace'],vaibhav:['cutter','solid'],chintu:['pitch','finisher'],jugal:['mystery','hitter'],
 yogesh:['swing','spin'],mahesh:['tight','spin'],sk:['bait','pace'],
 heet:['slow','solid'],vishal:['length','pace'],vansh:['fresh','finisher'],jimmy:['flat','finisher'],yug:['yorker','hitter'],
 hiren:['death','hitter'],yogin:['turn','spin'],tejas:['cutter','pace'],devo:['tight','solid'],shanky:['mood','finisher'],
 jaylo:['slow','hitter'],sunit:['length','pace'],vansht:['swing','spin'],jigney:['cutter','finisher'],chavda:['mystery','solid'],akshay:['cutter','pace'],
 jayesh:['wild','hitter'],vipul:['flat','spin'],pragnesh:['length','solid'],miteshs:['swing','finisher'],ashish:['bait','pace']
}
const teams=[// shirt: the word on the chest. word: what they are known for. fire: how early their batters attack
 {id:'jigri',name:'Jigri Yaar',shirt:'Jigri Yaar',word:'Last over',fire:0,men:['jatin','pritesh','parth']},
 {id:'nirma',name:'Nirma Knights',shirt:'Nirma',word:'Hidden gems',fire:.03,men:['divyesh','mitesh','chandrahas','akshay']},
 {id:'anytime',name:'Anytime XI',shirt:'Anytime XI',word:'Every pitch',fire:.01,men:['mitul','jay','dipesh','nimit','rahul','kiran']},
 {id:'desad',name:'Desad Express',shirt:'Desad',word:'Pure speed',fire:.05,men:['kamal','jigar','dhavuevil','sunit','vansht']},
 {id:'jamai',name:'Jamai & Co.',shirt:'Jamai & Co.',word:'Hot and cool',fire:0,men:['nilu','arnav','swapnil','jaylo']},
 {id:'chand',name:'Chandkheda Kings',shirt:'Chandkheda',word:'Dry pitch',fire:.02,men:['ronu','vaibhav','chintu','jugal']},
 {id:'legends',name:'L.E. Legends',shirt:'L.E. Legends',word:'Swing and traps',fire:.02,men:['yogesh','mahesh','sk','jigney','chavda']},
 {id:'samba',name:'Samba Squad',shirt:'Samba',word:'Steady',fire:-.02,men:['heet','vishal','jimmy','vansh','yug']},
 {id:'gec',name:'GEC Bharuch',shirt:'GEC Bharuch',word:'No free runs',fire:.01,men:['hiren','yogin','tejas','devo','shanky']},
 {id:'jijaji',name:'Jijaji XI',shirt:'Jijaji XI',word:'Pace and spin',fire:.02,men:['jayesh','vipul','pragnesh','miteshs','ashish']}
]
const teamOf=id=>teams.find(t=>t.id===id)
const lastWas=n=>history.length%6&&history.at(-1)?.result===n
const crafts={// what the words on the card do, ball by ball
 yorker:p=>p.len<=0?{acc:.5,hard:.10}:p.kind==='slower'?{hard:-.22}:{hard:-.02},
 wild:()=>(day5?outs===9:(target-score)<=balls)||balls<=6?{pace:5,acc:2,hard:-.07}:{pace:5,hard:.13},
 swing:()=>({mov:1.4,acc:1.7,hard:.02}),
 slow:p=>p.kind==='slower'?{hard:.24}:{hard:0},
 death:()=>balls<=6?{hard:.25,acc:.55}:{hard:-.01},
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
// The balls each kind of man has: which way it moves, and his special ones. The first special is his from the start, the second opens later.
const ballsOf={
 yorker:[['Straight','Inswing'],['yorker','slower']],
 wild:[['Straight','Outswing'],['bouncer','yorker']],
 swing:[['Outswing','Straight','Inswing'],['yorker','bouncer']],
 slow:[['Straight','Outswing'],['slower','slowbouncer']],
 death:[['Straight','Inswing'],['slower','yorker']],
 tight:[['Off-cutter','Seam up','Leg-cutter'],['cross','yorker']],
 cutter:[['Off-cutter','Seam up','Leg-cutter'],['slower','cross']],
 length:[['Seam up','Leg-cutter'],['cross','slower']],
 mood:[['Seam up','Off-cutter'],['slower','yorker']],
 fresh:[['Seam up','Leg-cutter'],['yorker','slower']],
 turn:[['Leg break','Googly'],['top','flight']],
 flat:[['Off break','Arm ball'],['flight','top']],
 mystery:[['Off break','Arm ball','Leg break'],['top','flight']],
 pitch:[['Off break','Arm ball'],['top','flight']],
 bait:[['Leg break','Arm ball'],['flight','top']]
}
const namesOfBalls=tag=>{const [ways,own]=ballsOf[tag];return [...ways,...own.map(id=>extraOf(id).name)]}
const batsAs={// [word on the card, skill, power, type, harder for spin / medium / fast bowlers to bowl to]
 hitter:['Big hitter',.82,1,'Destroyer',[0,0,0]],solid:['Hard to get out',1,.74,'Anchor',[0,0,0]],finisher:['Finisher',.90,.92,'Finisher',[0,0,0]],
 spin:['Loves spin',.90,.88,'Technician',[.12,.02,-.06]],pace:['Loves pace',.90,.88,'Technician',[-.06,.02,.12]]
}
const kindName=['Spin','Medium','Fast'],kindOrder=[2,1,0]
let board=null,squad=[],manNo=-1,redraft=false,gained=null
const pickBowler0=pickBowler
// Every phone counts its own XP in parts[phone]. The total is their sum, so two phones never count a match twice or lose one.
const diary=(()=>{let b=null,me=store.get('finisher.phone','');const key='finisher.draft.v1';b=store.get(key,null)
 if(!me){me='p'+Date.now().toString(36)+floor(Math.random()*1e6).toString(36);store.set('finisher.phone',me)}
 if(!b||b.v!==1)b={v:1,offset:null,streak:0};b.at??=0;b.added??=[];b.gone??=[];b.parts??={[me]:{xp:b.xp||0,games:b.games||0,rivals:b.rivals||{}}}
 b.mine=()=>b.parts[me]??={xp:0,games:0,rivals:{}}
 b.sum=()=>{b.xp=b.games=0;b.rivals={};for(const q of Object.values(b.parts)){b.xp+=q.xp;b.games+=q.games;for(const [id,r] of Object.entries(q.rivals)){const t=b.rivals[id]||={p:0,w:0,l:0};t.p+=r.p;t.w+=r.w;t.l+=r.l}}}
 b.save=()=>{b.sum();store.set(key,b)};b.sum();return b})()
const packDiary=()=>({parts:diary.parts,offset:diary.offset,streak:diary.streak,at:diary.at,added:diary.added,gone:diary.gone,form:book(),camp:{types:camps().types,gen:camps().gen}})
// Join what another phone saved. Counts only grow, so the bigger one is the newer one.
function takeDiary(o){
 if(!o||typeof o!=='object')return false
 const before=JSON.stringify(packDiary()),n=v=>Number.isFinite(v)?clamp(floor(v),0,1e7):0
 for(const [id,q] of Object.entries(o.parts||{}).slice(0,40)){if(!/^p\w{4,24}$/.test(id))continue
  const t=diary.parts[id]||={xp:0,games:0,rivals:{}};t.xp=max(t.xp,n(q?.xp));t.games=max(t.games,n(q?.games))
  for(const [r,v] of Object.entries(q?.rivals||{}))if(/^\w{1,20}$/.test(r)){const u=t.rivals[r]||={p:0,w:0,l:0};for(const k of ['p','w','l'])u[k]=max(u[k],n(v?.[k]))}}
 if(+o.at>diary.at&&Number.isFinite(o.offset)){diary.at=+o.at;takeForm(o.form);takeCamp(o.camp);diary.offset=clamp(o.offset,-16,30);diary.streak=clamp(Math.trunc(+o.streak)||0,-50,50)}
 for(const id of Array.isArray(o.gone)?o.gone:[])if(/^new\w+$/.test(id)&&!diary.gone.includes(id))diary.gone.push(id)
 for(const a of Array.isArray(o.added)?o.added:[]){const name=cleanName(a?.name).slice(0,9)
  if(name&&/^new\w+$/.test(a.id)&&tags[a.tag]&&batsAs[a.bats]&&!diary.added.some(p=>p.id===a.id))diary.added.push({id:a.id,name,tag:a.tag,bats:a.bats,look:clamp(floor(+a.look)||1,1,15),team:teamOf(a.team)?.id||'anytime'})}
 diary.added=diary.added.filter(p=>!diary.gone.includes(p.id));if(drafting)for(const a of diary.added)if(!people.some(p=>p.id===a.id||p.name.toLowerCase()===a.name.toLowerCase()))welcome(a)
 diary.save();return before!==JSON.stringify(packDiary())
}

// ---------- XP: for good cricket only. No missions, nothing to buy, nothing lost when you lose ----------
const pay={wicket:12,trick:6,dot:2,win:25,played:5}
const ranks=[[1,'Street Captain'],[5,'Club Captain'],[10,'District Captain'],[20,'State Captain'],[30,'International Captain'],[50,'Legend']]
const opens=[// what opens at which level
 [2,'Set your own field'],[3,'A second special ball for every bowler'],
 [10,'Batters bluff more'],[20,'Longer batting sides'],[30,'Sharper batters'],[50,'The best there are']]
const needFor=n=>50+15*(n-1)// XP from level n to n+1
function levelOf(xp){let n=1;while(n<50&&xp>=needFor(n)){xp-=needFor(n);n++}return {n,xp,need:needFor(n)}}
const myLevel=()=>levelOf(diary.xp).n,rankAt=n=>ranks.filter(r=>n>=r[0]).length-1
// Higher ranks meet sharper men. The runs to defend are fair for that rank, so you still win about half.
const sharp=()=>[0,2,4,6,8,10][rankAt(myLevel())]
const levelBar=(l=levelOf(diary.xp))=>'<b>LV '+l.n+'</b><i><u style="width:'+round(100*l.xp/l.need)+'%"></u></i><small>'+l.xp+'/'+l.need+'</small>'
function countXP(){
 const w=deliveries.filter(d=>d.wicket&&d.wicket!=='Run out').length,dots=deliveries.filter(d=>!d.wicket&&!d.wide&&!d.runs).length,tricks=deliveries.filter(d=>d.set).length,won=wonIt()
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
 m.day??=Math.random()*.3// so that everybody gets a game now and then
 return w+m.day-.25*have.filter(h=>h.kind===m.kind).length
}
// ---------- who beats who: one count for every pair of teams, seen from the side you led ----------
const pairOf=(mine,his)=>mine+'_'+his,between2=(mine,his)=>diary.rivals[pairOf(mine,his)]
const manOf=id=>{const p=people.find(q=>q.id===id);return p&&crew[id]?abilities(p):null},teamMen=t=>t.men.map(manOf).filter(Boolean)
// ---------- the runs you have to defend: fixed before you choose anything, never touched again ----------
function runsFor(inHand){
 // offset is learned from your results, and only slowly. So over many matches you win about half, but a hard rival stays hard and an easy one stays easy.
 return max(8,round((par[inHand-2]+diary.offset+.95*level+(Math.random()-.5)*6)*pitches[surfaceType].runs))
}
function drawDraft(){
 const team=teamOf(store.get('finisher.team',''))
 board={you:people[0],team:team?.id||teams[0].id,rival:'',his:[],pool:[],mine:[],done:false,quick:false,cup:false,stage:team?'rival':'team'}
 toRivals()
}
// The first screen has two sides: a quick match against anybody, or the league (js/league.js), which says who is next.
function toRivals(){
 joinCup()
 const b=board,next=playMode==='league'?cupNext():null
 if(next){b.team=cup.team;b.rival=next.rival;if(b.stage==='team')b.stage='rival'}
 else if(!b.rival||b.rival===b.team||b.cup)b.rival=newRival()
 b.cup=!!next;wearKits()
}
// Somebody else than last time.
let lastRival=''
function newRival(){const o=teams.filter(t=>t.id!==board.team&&t.id!==lastRival&&teamMen(t).length>2);return o[pick(o.length)].id}
// You have said whom you play: his best three for the day, and your own people with you among them.
function meetThem(){
 const b=board;if(!b.cup)lastRival=b.rival;b.stage='pick';b.mine=[]
 b.his=teamMen(teamOf(b.rival)).map(m=>[Math.random(),m]).sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x[1])
 b.pool=[...teamMen(teamOf(b.team)),abilities(b.you)].sort((x,y)=>y.kind-x.kind)
}
// Three from each side are chosen. The rest of his team bats after them, the rest of yours fields; neighbours fill the empty places.
function dealTeams(){
 const {you,mine,his}=board,ids=l=>l.map(m=>m.id),mates=(t,l)=>shuffled(teamMen(teamOf(t)).filter(m=>!ids(l).includes(m.id)))
 const myRest=mates(board.team,mine),hisRest=mates(board.rival,his),used=new Set([you.id,...ids([...mine,...his,...myRest,...hisRest])])
 const others=shuffled(people.filter(p=>crew[p.id]&&!used.has(p.id))).map(abilities),near=[...myRest,...others],fire=teamOf(board.rival).fire
 squad=mine;keeperMan=near.shift();spareMan=mine.some(m=>m.id===you.id)?near.shift():you
 const taken=ids([keeperMan,spareMan]),next=[...hisRest,...others.filter(m=>!taken.includes(m.id))]
 const man=(m,i)=>{const b=batsAs[m.bats],p=positions[i];return {...m,...p,mind:{...p.mind,fire:clamp(p.mind.fire+fire,.1,.9)},skill:b[1],power:b[2],type:b[3]}}
 // The strong ones are in; a fourth good one is next; after him the tail.
 const tail=next.slice(1,8).map((m,i)=>({...m,...positions[min(10,5+i)],type:i<2?'Destroyer':'Tailender'})),gone=tail.splice(0,outs),order=[...his.map(man),man(next[0],3),...tail]
 batters=[...gone,...order]
 const been=(b,rate)=>({r:round(b*between(rate-.25,rate+.3)),b})
 ;[striker,partner]=[{...order[0],...been(8+pick(20),1.45)},{...order[1],...been(pick(10),1.2)}];bench=order.slice(2)
 bowlers=[mine[0],mine[0],mine[0]];attack.forEach(a=>a.who=mine[0])
}
const myBest=()=>board.pool.filter(m=>!board.mine.includes(m)).sort((x,y)=>bowlWorth(y,board.mine)-bowlWorth(x,board.mine))[0]

// ---------- on the screen ----------
const draftBox=document.createElement('div'),levelBox=document.createElement('button'),sheet=document.createElement('dialog');draftBox.id='draft';levelBox.id='rank';sheet.id='sheet'
const icon={
 fast:'<svg viewBox="0 0 32 24"><path d="M10 5h19M5 12h20M1 19h19"/></svg>',medium:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M7 19 17 5M10 20.5 20 7M4 17 14 3.5" stroke-width="1.3"/></svg>',spin:'<svg viewBox="0 0 24 24"><path d="M20 5C12 1 3 7 6 14s13 5 12-1-9-5-8 0M4 19c5 4 13 3 16-2"/></svg>',
 tick:'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M5 12.5l5 5L19 7"/></svg>',lock:'<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M5 11h14v10H5z"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>',
 pitch:'<svg viewBox="0 0 40 20"><path fill="#c79a5b" stroke="#fffdf8" stroke-width="1.5" d="M8 2h28l-5 16H3zM13 2 8 18M31 2l-5 16"/></svg>'
}
const kindIcon=[icon.spin,icon.medium,icon.fast]
const face=m=>{const i=m.look??people.findIndex(p=>p.id===m.id);return '<span class="face" style="background-position:'+(i%5)*25+'% '+floor(i/5)*100/9+'%"></span>'}
const cardOf=(m,i,state,extra='')=>'<button data-i="'+i+'" class="card '+state+'"'+(state==='his'||state==='rest'?' aria-disabled="true"':state==='chosen'?' aria-pressed="true"':'')+' aria-label="'+m.name+', '+kindName[m.kind]+', '+m.word+'">'+face(m)+(state==='mine'?'<em>'+icon.tick+'</em>':state==='his'?'<em>'+icon.lock+'</em>':'')+'<b'+(m.name.length>8?' class="long"':'')+'>'+m.name+formArrow(m.id,1)+'</b><small>'+m.word+'</small>'+extra+'</button>'
const recordOf=(mine,his)=>{const r=between2(mine,his);return r?.p?r.w+' – '+r.l:''}
const teamCard=(t,on,foot,mood='')=>'<button class="team'+(on?' chosen':'')+'" data-team="'+t.id+'" aria-pressed="'+!!on+'"><span class="trio">'+teamMen(t).slice(0,3).map(face).join('')+'</span><b>'+t.name+'</b><small class="'+mood+'">'+foot+'</small></button>'
const pitchLine=()=>'<div class="facts">'+icon.pitch+pitches[surfaceType].name+' pitch'
function showDraft(){
 const b=board,mine=teamOf(b.team),his=teamOf(b.rival)
 captains={bat:()=>teamOf(board.rival),bowl:()=>teamOf(board.team)}
 document.body.classList.toggle('teams',b.stage!=='pick');document.body.classList.toggle('incup',playMode!=='quick')
 if(b.stage==='team'){
  $('situation').textContent='Your team';$('sides').innerHTML=''
  draftBox.innerHTML='<div id="teams">'+teams.map(t=>teamCard(t,t===mine,t.word)).join('')+'</div><button id="go" class="primary">Lead '+mine.name+'</button>'
 }else if(b.stage==='rival'){
  $('situation').innerHTML='<span class="tabs">'+[['quick','Quick'],['league','League'],['test','Test']].map(([v,w])=>'<button data-mode="'+v+'" aria-pressed="'+(playMode===v)+'">'+w+'</button>').join('')+'</span>'
  if(playMode==='league'){showCup();return}
  if(playMode==='test'){showTest();return}
  $('sides').innerHTML='<button id="myTeam">'+mine.name+'</button>'
  draftBox.innerHTML=pitchLine()+'</div><div id="teams">'+teams.filter(t=>t!==mine).map(t=>{const r=between2(b.team,t.id);return teamCard(t,t===his,r?.p?'You '+recordOf(b.team,t.id):t.word,!r?.p||r.w===r.l?'':r.w>r.l?'up':'down')}).join('')+'</div>'+twoWays('Play '+his.name)
 }else{
  const n=b.mine.length
  $('situation').innerHTML='Defend <em>'+(target-score)+'</em> off <em>'+balls+'</em>'
  $('sides').innerHTML=shirtIcon(kits.bowl)+'<b>'+mine.name+'</b><i>v</i><button id="otherCaptain" aria-label="Play another team"'+(b.done?' disabled':'')+'><b>'+his.name+'</b></button>'+shirtIcon(kits.bat)
  draftBox.innerHTML=pitchLine()+'<i>•</i>'+(10-outs)+' wickets left</div><div class="theirs"><small>They bat</small>'+b.his.map((m,i)=>'<span role="button" tabindex="0" data-his="'+i+'" aria-label="'+m.name+', what he can hit">'+face(m)+'<b>'+m.name+formArrow(m.id,0)+'</b><small>'+batsAs[m.bats][0]+'</small></span>').join('')+'</div>'
   +'<div class="pickhead"><b>Pick 3 bowlers</b><span>'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></div>'
   +'<div id="cards" class="'+(b.pool.length<5?'four':b.pool.length>6?'many':'')+'">'+b.pool.map((m,i)=>cardOf(m,i,b.mine.includes(m)?'mine':'','<span class="kind" title="'+kindName[m.kind]+'">'+kindIcon[m.kind]+'</span>')).join('')+'</div>'
   // A tap picks him, another tap puts him back. Nothing is final until you press the button.
   +(n===3?'<button id="go" class="primary">Play</button>':'<button id="autoPick" class="primary">'+(n?'Auto-pick the rest':'Auto-pick')+' &amp; play <svg viewBox="0 0 24 24"><path stroke-width="2.6" d="M3 12h17M14 6l6 6-6 6"/></svg></button>')
 }
}
// Straight into the match, or choose your three first.
const twoWays=play=>'<button id="autoPick" class="primary">'+play+'<small>bowlers picked for you</small></button><button id="go" class="second">Pick my bowlers</button>'
function showCup(){
 const b=board,next=cupNext(),mine=teamOf(cup&&!cup.champion?cup.team:b.team),dressed=next&&shirtOf(cup.team)
 if(dressed){
  $('sides').innerHTML=shirtIcon(kits.bowl)+'<b>'+mine.name+'</b><i>v</i><b>'+teamOf(b.rival).name+'</b>'+shirtIcon(kits.bat)
  draftBox.innerHTML=pitchLine()+'<i>•</i>'+next.name+'</div>'+cupView()+twoWays('Play '+teamOf(b.rival).name)
 }else if(cup?.champion&&!cupAgain){
  const n=+store.get('finisher.titles',0)||0
  $('sides').innerHTML='<b>'+mine.name+'</b>'
  draftBox.innerHTML=cupChampion()+cupTree()+(n?'<p class="titles">Leagues won: '+n+'</p>':'')+'<button id="againCup" class="primary">New league</button>'
 }else{// your kit for the whole league. A league from before there were kits asks once, too.
  $('sides').innerHTML=next?'<b>'+mine.name+'</b>':'<button id="myTeam">'+mine.name+'</button>'
  draftBox.innerHTML='<p class="plan">'+(next?'Choose your kit for this league':(teams.length-1)+' matches  •  semi-finals  •  final')+'</p>'+kitRack()+'<button id="startCup" class="primary">'+(next?'Wear this kit':'Start the league')+'</button>'
 }
}
// Between the overs: who bowls next?
function showSpell(){
 draftBox.innerHTML='<div class="pickhead"><b>'+(history.length?'Who bowls?':'Who bowls first?')+'</b><span class="left">Over '+(dayOvers+1-oversLeft+history.length/6)+' of '+dayOvers+'</span></div><div id="cards" class="three">'
  +squad.map((m,i)=>{const q=remaining[i],rest=manNo===i&&remaining.some((q,j)=>q&&j!==manNo);return cardOf(m,i,!q||rest?'rest':'','<span class="overs">'+[0,1].map(k=>'<i class="'+(k<q?'on':'')+'"></i>').join('')+'</span>')}).join('')+'</div>'
}
function pickMan(m){const l=board.mine,i=l.indexOf(m);if(i>=0)l.splice(i,1);else{if(l.length===3)l.pop();l.push(m)}showDraft()}
function autoPlay(){const b=board;b.quick=true;while(b.mine.length<3)b.mine.push(myBest());startDraftMatch()}
function onward(){
 const b=board
 if(b.stage==='team'){store.set('finisher.team',b.team);b.stage='rival';toRivals()}
 else if(b.stage==='rival')meetThem()
 else{if(b.mine.length===3)startDraftMatch();return}
 showDraft()
}
function startDraftMatch(){
 dealTeams();dressBatters();dressFielders();rememberStart();startState.squad=copy(squad);startState.board={...copy(board),quick:false};board.done=true
 choose()
}
// Tap picks. Hold tells you about him.
let holdTimer=0,longPress=false,wentAt=-1e4
const cardAt=e=>e.target.closest?.('.card')
draftBox.addEventListener('pointerdown',e=>{const c=cardAt(e);longPress=false;clearTimeout(holdTimer);if(c)holdTimer=setTimeout(()=>{longPress=true;buzz(12);about((board.done?squad:board.pool)[c.dataset.i])},380)})
for(const n of ['pointerup','pointercancel','pointerleave'])draftBox.addEventListener(n,()=>clearTimeout(holdTimer))
// A tap on one of their batters opens his card: what he hits well, and what he does not.
draftBox.addEventListener('click',e=>{const c=e.target.closest('[data-his]');if(c&&board?.his?.[c.dataset.his]){sound('tap');about(board.his[c.dataset.his],true)}})
draftBox.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.his!=null){e.preventDefault();e.target.click()}})
draftBox.addEventListener('contextmenu',e=>{e.preventDefault();const c=cardAt(e);if(c&&!longPress&&!sheet.open){longPress=true;about((board.done?squad:board.pool)[c.dataset.i])}})
draftBox.addEventListener('click',e=>{
 const b=e.target.closest('button');clearTimeout(holdTimer);if(longPress){longPress=false;return}
 if(!b||b.disabled||b.getAttribute('aria-disabled')||paused||!board||phase!=='choose')return
 // The buttons share one place: a double tap on one must not press the next one.
 const now=performance.now()
 if(b.id==='go'||b.id==='autoPick'){if(now-wentAt<400)return;wentAt=now;sound('tap');if(b.id==='go')onward();else{if(board.stage==='rival')meetThem();autoPlay()}}
 else if(b.dataset.shirt){cupShirt=b.dataset.shirt;sound('tap');draftBox.querySelectorAll('[data-shirt]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
 else if(b.id==='againCup'){if(now-wentAt<400)return;wentAt=now;sound('tap');cupAgain=true;showDraft()}
 else if(b.id==='startCup'){if(now-wentAt<400)return;wentAt=now;sound('tap');cupAgain=false;cupNext()?dealKits(cupShirt):newCup(board.team);toRivals();showDraft()}
 else if(b.dataset.team){sound('tap');board[board.stage]=b.dataset.team;showDraft()}
 else if(b.dataset.i!=null){if(board.done)pickBowler(+b.dataset.i);else{sound('tap');pickMan(board.pool[b.dataset.i])}}
})
function openSheet(html){sheet.innerHTML=html;if(!sheet.open)sheet.showModal();document.activeElement?.blur()}
sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('.shut'))sheet.close()})
function about(m,bats=false){// bats: he comes to bat against you, so only that matters. How he thinks is not shown: that is for you to find out.
 openSheet('<div class="who">'+face(m)+'<div><h1>'+m.name+formArrow(m.id,bats?0:1)+'</h1><p>'+(bats?batsAs[m.bats][0]:(m.arm<0?'Left-arm · ':'')+kindName[m.kind])+'</p></div></div>'+fiveChips(m.id,bats?0:1)+(bats?heatPitch(m):'<p class="plus">'+m.good+'</p><p class="minus">'+m.bad+'</p>')+'<button class="primary shut">OK</button>')
}
// The ladder: where you are and what comes next.
levelBox.onclick=()=>{
 const l=levelOf(diary.xp),r=rankAt(l.n)
 openSheet('<h1>'+ranks[r][1]+'</h1><div class="bar">'+levelBar(l)+'</div><ol>'+ranks.map(([n,name],i)=>'<li class="'+(i<r?'past':i===r?'now':'')+'"><b>'+n+'</b>'+name+'</li>').join('')+'</ol><h2>Next</h2>'+(opens.filter(o=>o[0]>l.n).slice(0,2).map(([n,x])=>'<p class="next"><b>LV '+n+'</b>'+x+'</p>').join('')||'<p>Everything is open.</p>')+'<button class="primary shut">OK</button>')
}
// ---------- a new player: a name and a tag ----------
function welcome(a){// a: {id, name, tag, bats, look, team}   he borrows the face of picture number look
 const like=people[a.look]||people[1];crew[a.id]=[a.tag,a.bats];const t=teamOf(a.team)||teamOf('anytime');if(!t.men.includes(a.id))t.men.push(a.id)
 if(!people.some(p=>p.id===a.id))people.push({...person(a.name,String(20+people.length),like.tone,like.face,a.left?{arm:-1}:{}),id:a.id,look:a.look})
}
function newPlayer(){
 const a={id:'new'+Date.now().toString(36),name:'',tag:'yorker',bats:'solid',look:1+pick(15),team:board?.team||'anytime'}
 const chips=(name,list,now)=>'<div class="chips" data-set="'+name+'">'+list.map(([v,w])=>'<button data-v="'+v+'" class="'+(v===now?'on':'')+'">'+w+'</button>').join('')+'</div>'
 const draw=()=>{const keep=$('newName')?.value??'';openSheet('<h1>New player</h1><input id="newName" maxlength="9" placeholder="Name" autocomplete="off">'+kindOrder.map(k=>'<h3>'+kindName[k]+'</h3>'+chips('tag',Object.entries(tags).filter(t=>t[1][0]===k).map(([v,t])=>[v,t[1]]),a.tag)).join('')+'<h3>Batting</h3>'+chips('bats',Object.entries(batsAs).map(([v,b])=>[v,b[0]]),a.bats)+'<h3>Team</h3>'+chips('team',teams.map(t=>[t.id,t.name]),a.team)+'<p id="newNote"></p><button id="addMan" class="primary">Add</button>'
   +(diary.added.length?'<h3>Added by you</h3><div class="chips">'+diary.added.map(p=>'<button data-gone="'+p.id+'" aria-label="Remove '+p.name+'">'+p.name+' ✕</button>').join('')+'</div>':''));$('newName').value=keep}
 sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return
  if(b.dataset.v){a[b.parentNode.dataset.set]=b.dataset.v;draw()}
  else if(b.dataset.gone){const id=b.dataset.gone;diary.added=diary.added.filter(p=>p.id!==id);diary.gone.push(id);diary.save();const i=people.findIndex(p=>p.id===id);if(i>=0)people.splice(i,1);delete crew[id];for(const t of teams)t.men=t.men.filter(m=>m!==id);draw();if(!board.done){reset();showPeople?.()}}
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
 freshNames=(old=>()=>{const now=Object.fromEntries(people.map(p=>[p.id,p.name]));for(const b of [board,startState?.board])if(b)for(const m of [...b.pool,...b.mine,...b.his,...squad,...(startState?.squad||[])])m.name=now[m.id]||m.name;old()})(freshNames)
 $('sides').after(draftBox);document.querySelector('#brief nav').prepend(levelBox)
 craft=plan=>{const m=current().who,o={...plainHand,...(crafts[m?.craft]?.(plan)||{})},b=batsAs[striker.bats];if(plan.kind==='yorker')o.acc*=.75;if(m&&crew[m.id]&&!day5){const f=bowlForm(m.id);o.acc*=1-.12*f;o.hard+=.035*f};return b&&striker.type!=='Tailender'?{...o,hard:o.hard-b[4][active]}:o}
 // His own balls and no others.
 const own=()=>ballsOf[current()?.who?.craft]
 extrasNow=()=>own()?own()[1].map(extraOf):extraBalls[active]
 wristSpin=()=>!!own()?.[0].includes('Googly')
 mayBowl=w=>!own()||armOf()<0&&!active||own()[0].includes(swingName(w))
 drawMatch=drawDraftMatch
 const choose0=choose
 choose=function(){
  choose0();levelBox.innerHTML=levelBar();document.body.classList.add('picking');document.body.classList.toggle('spell',!!history.length)
  $('situation').innerHTML='Defend <em>'+(target-score)+'</em> off <em>'+balls+'</em>'
  document.body.classList.remove('teams');if(!board.done){showDraft();return}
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
  // A spinner starts with the ball he is known for.
  if(!k&&own()&&phase==='ready'){selection.swing=([1,-1,0].find(w=>swingName(w)===own()[0][0])??selection.swing)*batSide()||0;updateChoice()}
 }
 // Behind the cards you see the ground from above, not a man behind the words.
 coverShot=(old=>function(){const real=cover,now=performance.now();if(document.body.classList.contains('picking'))cover=now-min(now-cover,2600+(now-cover)*.02);old();cover=real})(coverShot)
 // His body gives small signs, never words. Better sides hide them better.
 tell=()=>phase==='ready'||phase==='live'?lerp(.8,.5,rankAt(myLevel())/5):0
 // No words over the buttons when a new man comes in.
 next=(old=>function(){faced=striker.id;old()})(next)
 // Only his own balls are there. The second special opens at level 3.
 updateChoice=(old=>function(){
  const n=myLevel()
  if(current()?.who){const w=selection.swing*batSide();if(!mayBowl(w))selection.swing=([1,0,-1].find(mayBowl)??0)*batSide()||0}
  const ways=[...document.querySelectorAll('[data-swing]')];for(const b of ways)b.hidden=!!current()?.who&&!mayBowl(+b.dataset.swing)
  $('extra1').hidden=!(day5||n>=3)
  document.body.classList.toggle('ownfield',!!day5||n>=2);fanBalls()
  old()
 })(updateChoice)
 recordBall=(old=>function(s,note){old(s,note);const d=deliveries.at(-1);if(d&&s.trap?.shock>=.6&&!s.wide&&(s.wicket||s.miss||s.edge||s.mistimed))d.set=1})(recordBall)
 restoreStart=(old=>function(){old();squad=startState.squad;board={...startState.board,done:true};manNo=-1})(restoreStart)
 $('situation').addEventListener('click',e=>{const m=e.target.closest('[data-mode]')?.dataset.mode;if(!m||m===playMode||paused||board.done)return;playMode=m;if(m==='quick')board.team=teamOf(store.get('finisher.team',''))?.id||board.team;sound('tap');toRivals();showDraft()})
 // Your team's name takes you to the teams, the rival's name to the rivals.
 $('sides').addEventListener('click',e=>{const b=e.target.closest('button:not(:disabled)');if(!b||paused||board.done)return;board.stage=b.id==='myTeam'?'team':'rival';board.mine=[];sound('tap');showDraft()})
 const plus=document.createElement('button');plus.id='plus';plus.textContent='+ New player';$('scroll').after(plus);plus.onclick=newPlayer
 // After the match: what you earned, and three ways on.
 const redo=document.createElement('button');redo.id='redraft';redo.textContent='Pick again';$('again').before(redo)
 redo.onclick=()=>{if(phase!=='end')return;redraft=true;$('menu').close();paused=false;if(!muted)audioCtx?.resume();$('dock').inert=false;reset();sync()}
 modal=(old=>function(done){
  old(done);redo.hidden=!done;$('menu').classList.toggle('done',!!done);$('again').hidden=!!board?.cup;if(!done)return
  if(board.cup)redo.hidden=true
  const win=wonIt(),tie=tiedIt(),g=gained||{list:[],was:0},a=levelOf(g.was),z=levelOf(diary.xp),news=opens.filter(o=>o[0]>a.n&&o[0]<=z.n),up=rankAt(z.n)>rankAt(a.n)
  $('label').textContent='';$('again').textContent='Same teams'
  $('details').innerHTML='<p>'+(tie?'Both made '+score:timeUp()?battingSide()+' held on, '+score+'/'+outs:(win?'Won by '+(target-1-score)+' run'+(target-1-score===1?'':'s'):'Lost by '+(10-outs)+' wicket'+(outs===9?'':'s')))+'</p>'
   +'<div class="earned"><strong>+'+g.list.reduce((s,x)=>s+x[1],0)+' XP</strong>'+g.list.map(x=>'<span>'+x[0]+'</span>').join('')+'</div><div class="bar">'+levelBar(z)+'</div>'
   +(up?'<div class="news"><small>New rank</small><b>'+ranks[rankAt(z.n)][1]+'</b></div>':'')+news.map(o=>'<div class="news"><small>Open now</small><b>'+o[1]+'</b></div>').join('')
   +(day5?testRecord():board.cup?cupNews():whoBeatsWho())+'<details><summary>Ball by ball</summary>'+overRows()+'</details>'
  if(board.cup)$('resume').textContent=cup.champion?'See the champions':cup.final?'To the final':cup.semis?'To the semi-final':'Next match'
  const u=$('details').querySelector('.bar u');if(z.n===a.n){u.style.width=round(100*a.xp/a.need)+'%';requestAnimationFrame(()=>requestAnimationFrame(()=>u.style.width=round(100*z.xp/z.need)+'%'))}
  gained=null
 })(modal)
 reset()
}
function drawDraftMatch(){
 manNo=-1;level=sharp()
 if(redraft&&startState){// the same match, but you pick your three again
  redraft=false;const s=copy(startState);({kits,surfaceType,weather,dayTime,venue,wind,opening,target,outs}=s);score=opening
  board={...s.board,stage:'pick',mine:[],done:false,quick:false};return
 }
 redraft=false;drawSides();drawKits();drawnKits=kits;drawConditions();attack.forEach((a,i)=>a.who=bowlers[i]);[striker,partner]=batters.map(m=>({...m,r:0,b:0}));bench=batters.slice(2)
 // A street match is short: few wickets left. The sides get longer as you rise.
 const inHand=[[3,3,4,4],[3,4,4,5],[4,4,5,5],[4,5,5,6],[4,5,6,6],[4,5,6,7]][rankAt(myLevel())][pick(4)];outs=10-inHand;target=148+pick(66);score=opening=target-runsFor(inHand);drawDraft()
}
// After a league match: how you stand, or how it ended.
const cupNews=()=>cup.champion?'<div class="news"><small>League champions</small><b>'+teamOf(cup.champion).name+'</b></div>':(cup.final||cup.semis?'<div class="news"><small>You are in the</small><b>'+(cup.final?'Final':'Semi-final')+'</b></div>':'')+(cup.final?cupTree():cupRows())
// Your team against each one it has met, and its best bowler.
function whoBeatsWho(){
 const met=teams.map(t=>[t,between2(board.team,t.id)]).filter(x=>x[1]?.p),sum=k=>met.reduce((s,x)=>s+x[1][k],0);if(!met.length)return ''
 const ids=teamOf(board.team).men.concat(board.you.id),best=lifeStats().filter(s=>ids.includes(s.id)).sort((a,b)=>b.wickets-a.wickets)[0]
 return '<div class="beats"><h2>'+teamOf(board.team).name+'<span>'+sum('w')+' – '+sum('l')+'</span></h2>'+met.map(([t,r])=>'<div class="'+(t.id===board.rival?'now':'')+'"><b>'+t.name+'</b><i><u style="flex:'+r.w+'"></u><s style="flex:'+r.l+'"></s></i><span>'+r.w+' – '+r.l+'</span></div>').join('')
  +(best?.wickets?'<p>Best bowler: '+best.name+', '+best.wickets+' wicket'+(best.wickets===1?'':'s')+'</p>':'')+'</div>'
}
// What a result leaves behind: XP, your level, and what is between the two teams.
function draftOver(){
 const won=score<target-1,tie=score===target-1,mine=diary.mine(),r=mine.rivals[pairOf(board.team,board.rival)]||={p:0,w:0,l:0}
 gained={was:diary.xp,list:countXP()};mine.xp+=gained.list.reduce((s,x)=>s+x[1],0)
 bookMatch();campAfterMatch();r.p++;mine.games++;diary.games++;diary.at=Date.now()
 if(!tie){won?r.w++:r.l++;diary.streak=won?max(1,diary.streak+1):min(-1,diary.streak-1);diary.offset=clamp(diary.offset+(won?-1:.7)*(diary.games<7?2:.5)/* a loss gives back less than a win takes: it settles near two wins in five */,-16,30)}
 diary.save();if(board.cup&&cupNext()){const was=cup.final?'final':cup.semis?'semi':'';cupResult(marginOf());cupEnd=cup.champion===cup.team?'won':was&&cup.champion?was:''}
}
// Last of all, when every file is here: look what the other phone did.
if(!/[?&]batlab\b/.test(location.search))sync()
// The balls of this bowler: one row, and on a phone in landscape a fan around the Bowl button (style.css), one every thirty degrees.
function fanBalls(){
 const all=[...$('shots').children].filter(b=>!b.hidden);$('shots').style.gridTemplateColumns='repeat('+all.length+',1fr)'
 all.forEach((b,i)=>{const a=(135+15*(all.length-1)-30*i)*rad;b.style.setProperty('--x',(121*cos(a)).toFixed(1)+'px');b.style.setProperty('--y',(121*sin(a)).toFixed(1)+'px')})
}
