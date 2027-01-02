"use strict";
let bench=[],tally=[]
// Every match is the last three overs. Runs to defend for an even match, from simulated matches: [wickets in hand 2 to 8].
const par=[14,21,26,27,30,33,35]
// Each man: [angle, metres] from the batter. 0 is straight back past the bowler, plus is the off side, minus the leg side.
// All follow the rules: at most 5 outside the circle and 5 on the leg side.
let fieldPick=1,feed=[]
// One place to tune the contest.
const tune={base:-.32,guess:.35,drive:4,noise:.55,wide:.15,gate:.30,work:45,again:.60,gap:34,step:[1,2,3]}
const attack=[
 {name:'Spinner',low:72,high:98,stock:84,run:4.6,num:21},
 {name:'Medium',low:105,high:132,stock:122,run:8.8,num:14},
 {name:'Fast',low:133,high:154,stock:144,run:12.6,num:18}
]
let target,surfaceType,weather,remaining,active,overStart,opening
let oversLeft=3,dayOvers=20// overs still to bowl when you come in, and in the whole innings
const pick=n=>floor(Math.random()*n)
const current=()=>attack[active]
// How it ended. In a Test you have to take the wickets: if the overs run out first, nobody wins.
const timeUp=()=>!!day5&&outs<10&&score<target,wonIt=()=>score<target-1&&!timeUp(),tiedIt=()=>score===target-1&&!timeUp()
const conditions=()=>pitches[surfaceType].name+' pitch · '+skies[weather].name+' · '+times[dayTime].name+' · '+grounds[venue].name
let score,outs,balls,striker,partner,history,stance,phase,shot,paused=false,elapsed=0,muted=false,lastFrame=0
let cover=0,facing=1// which hand the last batter used
let selection={x:.16,L:5.95,swing:1,speed:138},card={bat:{},bowl:{}}
const recordsKey='finisher.three.v1'
// Wins tighten the chase a little, losses loosen it, so a match stays near fifty-fifty.
let records=[],level=0
try{level=clamp(+localStorage.getItem('finisher.level')||0,-20,24);streak=+localStorage.getItem('finisher.streak')||0}catch{}
try{records=JSON.parse(localStorage.getItem(recordsKey)||'[]');if(!Array.isArray(records))records=[]}catch{}
loadMind(records)
function fieldName(a){
 let k=abs(a)
 return k<10?'Straight':a>0?k<26?'Long off':k<46?'Extra cover':k<70?'Cover':k<97?'Point':k<122?'Backward point':k<159?'Third man':'The keeper':k<26?'Long on':k<50?'Midwicket':k<72?'Deep midwicket':k<106?'Square leg':k<129?'Backward square':k<161?'Fine leg':'The keeper'
}
function arrange(jump=true){
 const plan=fields[fieldPick],m=batSide()
 field.forEach((p,i)=>{
  if(i<plan.slips){p.slot=['first slip','second slip','third slip','fourth slip'][i];p.base=new V(m*slipSpots()[i][0],0,slipSpots()[i][1]);p.a=175}
  else{const [a,d]=plan.at[i-plan.slips];p.slot=null;p.a=a;p.base=pos(m*a,d)}
  if(jump)p.position.copy(p.base)
 })
 $('fieldset').innerHTML=fieldMap(plan)+'<span>'+plan.name+'</span>'
}
// A tiny map of a field: the batter is at the top, as you see him.
function fieldMap(plan){
 const m=batSide(),dot=(x,z,r=2.6)=>'<circle cx="'+(-m*x/68.75*25+28).toFixed(1)+'" cy="'+(-z/68.75*25+28).toFixed(1)+'" r="'+r+'" fill="#ffd25e" stroke="none"/>'
 const men=[...slipSpots().slice(0,plan.slips),...plan.at.map(([a,d])=>{const p=pos(a,d);return [p.x,p.z]})]
 return '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26.5" fill="#0f131880" stroke="#fffc"/><circle cx="28" cy="28" r="11" fill="none" stroke="#fff6"/><rect x="26.6" y="23.5" width="2.8" height="9" rx="1" fill="#fffc" stroke="none"/>'+men.map(m=>dot(...m)).join('')+'</svg>'
}
// Pitch, weather and time on the first screen: an icon, its name, and what it does.
const marks={
 pitch:'<path d="M8 3h8l4 18H4zM8 7h8M6 16h12"/>',
 sky:['<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>','<path d="M7 18.5a4 4 0 0 1 .3-8 5.2 5.2 0 0 1 10 1.2 3.4 3.4 0 0 1 .2 6.8z"/>','<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>','<path d="M12 3.5q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11zM9.5 15a2.6 2.6 0 0 0 2.5 2.5"/>'],
 time:['<circle cx="12" cy="12" r="4.5" fill="currentColor"/>','<path d="M3 17h18M6.5 17a5.5 5.5 0 0 1 11 0M12 5v3M4.5 9.5l2 1.5M19.5 9.5l-2 1.5M7 21h10"/>','<path d="M19.5 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9.5 10z"/>']
}
function showConditions(){
 const cell=(d,name,note)=>'<div><svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg><b>'+name+'</b><small>'+note+'</small></div>',p=pitches[surfaceType],w=skies[weather]
 $('sky').innerHTML=cell(marks.pitch,p.name,p.note)+cell(marks.sky[weather],w.name,w.note)+cell(marks.time[dayTime],times[dayTime].name,grounds[venue].name+(dewy()?' · dew':''))
 // The arrow points the way the wind blows, as you see it from behind the bowler.
 $('wind').hidden=weather!==2;$('wind').innerHTML='<svg viewBox="0 0 24 24" style="transform:rotate('+round(Math.atan2(-wind.x,wind.z)/rad)+'deg)"><path d="M12 21V4M6 10l6-6 6 6"/></svg>Wind'
}
function reset(again=false){
 closeFields();deliveries=[];card={bat:{},bowl:{}}
 if(again&&startState)restoreStart();else{drawMatch();rememberStart()}
 balls=oversLeft*6;remaining=[2,2,2];active=-1;fieldPick=1;excite=0;tally=[];momentAt=-1
 history=[];freeHit=false;faced='';paused=false;shot=null;around=false;arrange()
 dressPitch();dressBatters();dressFielders();choose()
}
function drawMatch(){
 drawSides();drawKits();attack.forEach((a,i)=>a.who=bowlers[i])
 drawConditions()
 const inHand=[2,3,4,4,5,5,6,6,7,8][pick(10)]
 outs=10-inHand;target=148+pick(66)
 score=opening=target-max(7,round((par[inHand-2]+pick(13)-6)*pitches[surfaceType].runs*squeeze()))
 // How long each man has been in: a set batter, or one who has just walked out.
 const been=(b,rate)=>({r:round(b*between(rate-.25,rate+.3)),b})
 const order=batters.slice(),set=order.splice(pick(10-inHand+1),1)[0],fresh=order.slice(9-inHand+0,11)
 const a={...set,...been(12+pick(32),1.45)},z={...fresh[0],...been(pick(4)?3+pick(18):0,1.2)}
 ;[striker,partner]=pick(3)?[a,z]:[z,a]
 bench=fresh.slice(1)
}
function choose(){
 clearCut()
 aimSpot.visible=landMark.visible=false
 $('paceBug').hidden=true;phase='choose';shot=null;elapsed=0;overStart=history.length;feed=[]
 document.body.classList.remove('live','replaying','joy','final')
 document.body.classList.add('selecting')
 $('result').className='';$('review').innerHTML=''
 $('brief').hidden=false
 $('situation').innerHTML='Defend <em>'+(target-score)+'</em> off <em>'+balls+'</em>'
 $('sides').innerHTML=shirtIcon(kits.bowl)+'<b>'+bowlingSide()+'</b><i>v</i>'+shirtIcon(kits.bat)+'<b>'+battingSide()+'</b>'
 $('gear').hidden=$('reroll').hidden=!!history.length
 cover=performance.now();ambience('menu');crowd(true);$('target').textContent=score+'/'+outs+'  ·  Target '+target+'  ·  '+(10-outs)+' wicket'+(outs===9?'':'s')+' left'
 showConditions()
 $('overNum').textContent='Over '+(dayOvers+1-oversLeft+history.length/6)+' of '+dayOvers
 $('summary').textContent=history.length?current().who.name+'  •  '+figures(deliveries.filter(d=>d.over===dayOvers-oversLeft+history.length/6)):''
 for(let [i,b] of Array.from($('options').children).entries()){
  let lock=active===i,quota=remaining[i],a=attack[i]
  b.disabled=(lock||!quota)&&remaining.some((q,j)=>q&&j!==active)||!quota
  b.querySelector('b').textContent=a.who.name;b.querySelector('small').textContent=(styleOf(a.who,i).title||(a.who.arm<0?'Left-arm '+a.name.toLowerCase():a.name))+' · '+a.low+'–'+a.high+' km/h'
  b.querySelector('span').textContent=!quota?'Used up':lock?'Resting':quota+(quota===1?' over':' overs')
 }
}
function pickBowler(i){
 if(phase!=='choose'||paused||!remaining[i]||i===active&&remaining.some((q,j)=>q&&j!==active))return
 active=i;remaining[i]--;around=false;facing=batSide()
 const a=current()
 selection={x:.16,L:5.95,swing:1,speed:a.stock,kind:''}
 const slider=$('speed')
 slider.min=a.low;slider.max=a.high;slider.value=a.stock
 dressFielders();$('bowler').textContent=a.who.name
 $('brief').hidden=true;document.body.classList.remove('selecting')
 sound('tap');next();startMoment()
}
Array.from($('options').children).forEach((b,i)=>b.onclick=()=>pickBowler(i))
$('reroll').onclick=()=>{if(phase==='choose'&&!paused)reset()}
function figures(log){
 const runs=log.reduce((r,b)=>r+(b.runs||0),0),wk=log.filter(b=>b.wicket&&b.wicket!=='Run out').length
 return runs+' run'+(runs===1?'':'s')+', '+wk+' wkt'+(wk===1?'':'s')
}
// How much of his plan his body gives away. tell: small signs while he waits (0 in the older game, js/draft.js turns them on).
let tell=()=>0
const showing=()=>lerp(max(.095,.5*tell()),1,stance.open||0)
function poseHitter(k){k*=showing();hitter.position.set(batSide()*(-.33+(stance.lean*.245+.13*(stance.across||0))*k),0,8.98-stance.depth*.30*k)}
function resetPlayers(){
 endAppeal()
 for(const p of players){p.runningHome=p.turning=0;p.inLeft=null;p.covering=p.receiving=false;p.moving=p.hidden=false;p.party=false;p.act=null;p.palm=null;p.mt=-9;p.fresh=true;p.v=0;p.rt=null;p.push=0;p.fig.armClock=null;p.fig.lastArm=null;p.fig.hold=null;p.fig.palms(false);p.destination=null;p.watch=p.alert=false;p.heading=0;p.diving=p.goT=0;p.batLeft=false;p.snap=true}
 const s=laneSide();// the runner and the umpire keep out of his way
 bowler.position.set(s,0,bowlerZ(0));poseHitter(1)
 runner.position.set(-1.62*s,0,-9.3);ump.position.x=-.25*s;placeKeeper()
 field.forEach(f=>f.position.copy(f.base))
}
let faced=''
const sayOff=()=>{$('timing').className=''}
function next(){
 applyQuality()
 clearCut()
 $('paceBug').hidden=true;phase='ready';elapsed=0;shot=null
 // A left-hander after a right-hander: the field changes over. A spinner keeps the same spin, a quick keeps the same swing.
 if(facing!==batSide()){facing=batSide();if(active===0)selection.swing*=-1}
 arrange()
 $('dock').inert=false;selection.kind=''
 document.body.classList.remove('live','replaying','joy');$('result').className=''
 document.body.classList.toggle('final',balls<=6)
 stance=readBatter();if(freeHit)stance.aggro=1;dust.length=0;sayOff();landMark.visible=false;aimSpot.visible=true;excite=0;view.style.transform=''
 if(striker.id!==faced){faced=striker.id;if(phase==='ready'&&!compact)setTimeout(()=>{if(phase==='ready'&&faced===striker.id&&!showNewMan(striker))say(striker.name+' · '+striker.type+', '+batKinds[striker.type].line,'',2300)},250)}
 resetPlayers();resetCam();dressBatters();pitchMark.visible=false;drawBeam(null)
 hud();updateChoice();ambience('think');if(freeHit)stamp('Free hit','Only a run out counts','bad')
}
function hud(){
 $('total').textContent=score+'/'+outs;$('overs').textContent=(dayOvers-oversLeft+floor(history.length/6))+'.'+(history.length%6)
 const closed=!balls||outs>=10||score>=target
 $('chase').hidden=closed;$('verdict').hidden=!closed
 $('verdict').textContent=outs>=10?'All out':score>=target?'Target reached':timeUp()?'Match drawn':score===target-1?'Match tied':'Innings over'
 $('need').textContent=max(0,target-score);$('left').textContent=balls
 for(let [id,b] of [['striker',striker],['partner',partner]])$(id).innerHTML=b.name+(id==='striker'?'*<i class="nerve" role="img" aria-label="Confidence '+round(nerveOf(b)*100)+' percent" style="--n:'+nerveOf(b).toFixed(2)+'"></i>':'')+' <b>'+b.r+'</b> <small>'+b.b+'</small>'
 $('batKit').innerHTML=shirtIcon(kits.bat)
 const bowled=history.length-overStart
 $('over').innerHTML=feed.map(x=>'<i class="'+(x==='W'?'out':x==='wd'||x==='nb'?'wd':x>=4?'big':'')+'">'+(x===0?'•':x)+'</i>').join('')
  +Array.from({length:max(0,6-bowled)},(_,i)=>'<i class="'+(i?'':'current')+'"></i>').join('')
 drawOdds()
}
const ballIcon={top:'M4 8Q22-2 24 24M18 18l6 6 5-7',flight:'M4 24Q20-10 37 22M28 19l9 4 2-10',cross:'M33 14A12 12 0 1 1 33 13.9M9 14H33M15 9.5v9M21 9.5v9M27 9.5v9',slower:'M4 14h7m6 0h6m6 0h9M31 8l7 6-7 6',bouncer:'M4 6 20 23 38 4M30 4h8v8',slowbouncer:'M4 8l5 5m4 4 5 5m4-3 5-5m4-4 5-5M28 4h9v9',yorker:'M6 3 32 24M32 13v11H20'}
function updateChoice(){
 $('km').textContent=selection.speed
 for(const b of document.querySelectorAll('[data-swing]')){const w=+b.dataset.swing,on=(!selection.kind||bothWays(selection.kind))&&w*batSide()===selection.swing,label=swingName(w);b.lastChild.textContent=label;b.setAttribute('aria-label',label);b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)}
 const two=extrasNow()
 if(two)two.forEach((e,i)=>{const b=$('extra'+i),on=selection.kind===e.id;b.lastChild.textContent=e.name;b.dataset.ball=e.id;b.querySelector('path').setAttribute('d',ballIcon[e.id]);b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',e.full)})
 $('side').lastChild.textContent=around?'Around':'Over';$('side').setAttribute('aria-label','Bowling '+(around?'around':'over')+' the wicket. Tap to change.')
 $('side').classList.toggle('right',laneSide()<0)
 const now=document.querySelector('#shots .selected');$('play').dataset.ball=now?now.lastChild.textContent:''
 for(const b of $('shots').children){const d=b.querySelector('path').getAttribute('d'),at=d.match(/^M(\S+?)[ ,](\d+)/);let o=b.querySelector('.dot');if(!o){o=document.createElementNS('http://www.w3.org/2000/svg','circle');o.setAttribute('class','dot');b.firstChild.append(o)}// the red ball where its path begins
  o.setAttribute('cx',at[1]);o.setAttribute('cy',at[2]);o.setAttribute('r',d===ballIcon.cross?0:5)}
 {const e=$('speed');e.style.setProperty('--v',100*(e.value-e.min)/max(1,e.max-e.min)+'%')}
 placeAim();freshAim=true// the next picture shows it: one picture for a beat of the screen, however often the finger moves
}
$('side').onclick=()=>{if(phase!=='ready'||paused)return
 around=!around;sound('tap')
 resetPlayers();resetCam();updateChoice()}
// Aim by touching the pitch. A small word beside the spot names the length while you move it.
let spotTimer=0
function aimAt(x,L){
 if(phase!=='ready'||paused)return
 selection.x=clamp(x,-.80,1.10);selection.L=clamp(L,.20,10.8);updateChoice()
 const q=project(batSide()*selection.x,0,8.6-selection.L),e=$('spot');e.textContent=(selection.L>9.3&&active?'Bouncer':lengths[lenOf(selection.L)])+' · '+lines[lineOf(selection.x)]
 e.style.left=clamp(q.x,78,W-78)+'px';e.style.top=q.y-58+'px';e.className='show';clearTimeout(spotTimer);spotTimer=setTimeout(()=>e.className='',900)
}
let aiming=false,freshAim=false,sketched=false
// On a slow phone the mark follows the finger by itself, drawn over a picture that stands still for a moment.
function sketchAim(){
 const p=aimSpot.position,q=project(p.x,.012,p.z),far=project(p.x,.012,p.z+aimSpot.scale.z*.1),flat=abs(far.y-q.y)/(.1*q.s)
 c.clearRect(0,0,W,H);const disc=(r,fill,line)=>{c.beginPath();c.ellipse(q.x,q.y,r*q.s,r*q.s*flat,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}else{c.strokeStyle=line;c.lineWidth=max(1.2,.032*q.s);c.stroke()}}
 disc(.15,'#ffffff33');disc(.166,'','#fffffff5');disc(.034,'#c4232f')
}
function aimFrom(e,first){const g=groundAt(e.clientX,e.clientY);if(!g)return false;const L=8.6-g.z;if(first&&(abs(g.x)>1.9||L<-1.6||L>11.5))return false;aimAt(batSide()*g.x,L);return true}
view.addEventListener('pointerdown',e=>{if(phase==='ready'&&!paused&&aimFrom(e,true)){aiming=true;try{view.setPointerCapture(e.pointerId)}catch{}}})
view.addEventListener('pointermove',e=>{if(aiming)aimFrom(e)})
for(const n of ['pointerup','pointercancel'])view.addEventListener(n,()=>{aiming=false})
for(const b of document.querySelectorAll('[data-swing]'))b.onclick=()=>{
 if(phase!=='ready'||paused)return
 selection.swing=+b.dataset.swing*batSide()||0
 // The mark is yours: it stays where you put it, whatever the ball will do.
 if(!bothWays(selection.kind)){selection.kind='';markBack()}updateChoice()
}
// A bouncer or a yorker moves the mark to its place. Choose another ball and it goes back, unless you have moved it yourself.
let aimBack=null
const markBack=()=>{if(aimBack&&selection.L===aimBack.to)selection.L=aimBack.from;aimBack=null}
for(const i of [0,1])$('extra'+i).onclick=()=>{
 if(phase!=='ready'||paused)return
 const id=extrasNow()[i].id,on=selection.kind!==id;selection.kind=on?id:'';sound('tap')
 markBack()
 const to=on?shortKind(id)&&selection.L<9?id==='bouncer'?9.2:9:id==='yorker'&&selection.L>1.9?1:null:null
 if(to)aimBack={from:selection.L,to},selection.L=to
 updateChoice()
}
$('speed').oninput=e=>{if(phase==='ready'&&!paused){selection.speed=+e.target.value;updateChoice()}}
function play(){
 if(phase!=='ready'||paused||mapOpen)return
 if(sketched||aiming){sketched=aiming=freshAim=false;aimSpot.visible=true;c.clearRect(0,0,W,H)}
 sound('tap')
 shot={release:releaseOf(),contact:releaseOf()+.9,duration:1,batSpeed:20,impact:new V(0,.6,8.6),across:0,offset:0,batter:striker,from:clamp(elapsed/.95),tap:null,over:Math.random()<stepsOver?justOver():0}
 $('paceBug').hidden=true
 phase='live';elapsed=0;lastFrame=performance.now()
 document.body.classList.add('live');$('play').blur();$('spot').className='';placeAim()
 $('dock').inert=true
 ambience('ball');clearStamp();dramaStart(shot)
 if(taught<3)say('Tap when the hand is in the ring','',0)
}
let taught=0,sayTimer=0
try{taught=+localStorage.getItem('finisher.taught')||0}catch{}
function say(text,cls,ms){
 clearTimeout(sayTimer);const e=$('timing');e.textContent=text;e.className='show '+cls
 if(ms)sayTimer=setTimeout(()=>e.className='',ms)
}
function tapNow(stamp=performance.now()){
 if(phase==='live'&&!shot.decided){
  const late=(stamp-lastFrame)*.001,slow=lastTold>.034// slow phone: count from the moment the finger came down
  const at=min(shot.release,elapsed+clamp(late,slow?-.16:0,slow?.10:.08)*slowTap)
  if(shot.tap===null&&at>=shot.release-.62){shot.tap=at;sound('tap')}
  return true
 }
 if(phase==='live'&&hurryAppeal(shot))return true
 if(phase==='moment'){if(elapsed>.3)endMoment();return true}
 if((phase==='joy'||phase==='replay'||phase==='finale')&&elapsed>.45){phase==='joy'?afterJoy():phase==='finale'?endFinale():finishReplay();return true}
}
function letGo(){
 const tapped=shot.tap!==null
 commit()
 poseBowler(shot.release,0)
 shot.handAtRelease=bowler.hand.clone()
 const mood=shot;shot=decide()
 for(const k of ['heat','mood'])shot[k]=mood[k]
 if(!shot.pardon)planAppeal(shot)
 shot.didTap=tapped
 $('paceBug').textContent=round(shot.speed*3.6)+' km/h'
 $('paceBug').hidden=false
 planReturn(shot)
 const ms=shot.late
 say(shot.perfect?'Perfect':!tapped?'No tap':ms<0?'Early':'Late',shot.perfect?'good':'',620)
 if(tapped&&taught<3){taught++;try{localStorage.setItem('finisher.taught',taught)}catch{}}
 sound('release');if(shot.speed*3.6>112)sound('whoosh',clamp((shot.speed*3.6-105)/50))
}
addEventListener('pointerdown',e=>{if(!paused&&!e.target.closest?.('#settings,#skip,dialog,#play'))tapNow(e.timeStamp)})
$('play').onclick=play
function settle(){
 if(shot.scored)return
 shot.scored=true
 // After a no ball, and on a free hit, he cannot be out. (A run out still counts.)
 const fell=shot.wicket,saved=shot.pardon&&fell&&fell!=='Run out';if(saved)shot.wicket=''
 const {run,wicket}=shot,why=saved?(shot.noBall?'No ball':'Free hit')+': he is not out':shot.why,note=saved?null:tactic(shot),dead=shot.wide||shot.noBall
 nerveAfter(shot,striker)
 const plan={...shot.plan,len:lenOf(shot.length),line:lineOf(shot.side*(shot.toss?shot.impact.x:shot.pitch.x)),speed:round(shot.speed*3.6)}
 recordBall(shot,note);shot.wicket=fell
 $('paceBug').hidden=true
 if(phase==='live')shot.shownTo=max(0,elapsed-shot.contact-shot.duration)// the result goes on from here. Starting again at the catch showed the keeper gathering it twice
 phase='result';elapsed=0;score+=run+(shot.noBall?1:0);freeHit=!day5&&(shot.noBall||freeHit&&shot.wide)// no free hit in a Test
 // Only balls bowled in the game count for a person, not the score he started with.
 const me=card.bowl[current().who.id]||=[0,0,0],him=card.bat[striker.id]||=[0,0,0]
 me[1]+=run+(shot.noBall?1:0);if(shot.noBall)him[0]+=run;if(!dead){me[0]++;him[0]+=run;him[1]++}if(wicket){
  if(wicket!=='Run out')me[2]++
  const dismissed=card.bat[(shot.dismissed||striker).id]||=[0,0,0]
  dismissed[2]=1
 }
 study({s:plan.swing+1,l:plan.len,n:plan.line,p:paceBin(plan.speed,active),b:active,o:history.length%6,r:wicket?3:shot.wide?1:resultKind(run),u:Math.sign(stance.shown.lean),d:Math.sign(stance.shown.depth),x:round(plan.x*100)/100,y:round(plan.L*10)/10})
 tally.push([stance.guess.s===plan.swing+1,stance.guess.l===plan.len])
 if(shot.noBall){feed.push('nb');striker.r+=run}
 else if(shot.wide)feed.push('wd')
 else{
  balls--;striker.r+=run;striker.b++
  history.push({...plan,height:shot.impact.y,result:wicket?'W':run,dismissal:wicket});feed.push(wicket?'W':run)
 }
 if(wicket){
  outs++
  if(wicket==='Run out'){
   const survivor=shot.dismissed===striker?partner:striker
   const incoming=outs<10?{...bench.shift(),r:0,b:0}:shot.dismissed
   ;[striker,partner]=shot.relay.end>0?[incoming,survivor]:[survivor,incoming]
  }else if(outs<10)striker={...bench.shift(),r:0,b:0}
 }
 if(run%2&&!shot.wide&&wicket!=='Run out')[striker,partner]=[partner,striker]
 if(!dead&&balls&&balls%6===0&&outs<10&&score<target)[striker,partner]=[partner,striker]
 hud()
 const big=streakLine(wicket,run),said=big||note
 document.body.classList.remove('replaying')
 let banner=$('result')
 banner.firstChild.textContent=wicket?wicket.toUpperCase()+'!':shot.noBall?run?'NO BALL + '+run:'NO BALL':shot.wide?'WIDE':['DOT BALL','SINGLE','TWO','','FOUR','','SIX'][run]
 banner.firstChild.style.color=wicket||!run?'var(--lime)':'#fff'
 banner.children[1].textContent=shot.appeal&&!wicket?'':why;banner.lastChild.textContent=said?.[0]||'';banner.lastChild.className=said?.[1]>0?'good':'';banner.className=shot.appeal&&!wicket&&!said?'':'show'+(shot.told?' told':'')
 if(!wicket&&run<4)sound('clap')
 if(run>=4||wicket)excite=1
 if(!balls||outs===10||score>=target){
  if(!day5){records=[...records,history].slice(-40);if(score!==target-1)adjust(score<target-1)}
  if(drafting)draftOver()
  else try{localStorage.setItem('finisher.streak',streak);localStorage.setItem('finisher.level',level)}catch{}
  keepResult(wonIt()?1:score>=target?0:.5,card)
  try{localStorage.setItem(recordsKey,JSON.stringify(records))}catch{}
 }
}
function report(){
 const pct=q=>round(100*q)+'%',n=tally.length||1,row=(name,got,luck)=>'<div class="log"><strong style="width:auto">'+name+'</strong><b style="text-align:right">'+pct(got)+' right <span style="opacity:.65">(luck '+luck+')</span></b></div>'
 let out=row('Guessed your length',tally.filter(t=>t[1]).length/n,'25%')+row('Guessed your movement',tally.filter(t=>t[0]).length/n,'33%')
 // The habit that stands out most, from the last 120 balls.
 const h=seenBalls.slice(-120),what=['a yorker','a full ball','a good-length ball','a short ball'],then=[['dot ball','a run','a boundary','a wicket'],'r'];let best=null
 const look=(key,from,size)=>{for(let a=0;a<size;a++){const next=[0,0,0,0];let m=0;for(let i=1;i<h.length;i++)if(h[i-1][key]===a){next[h[i].l]++;m++}
  if(m<6)continue;const k=next.indexOf(max(...next)),edge=(next[k]/m-.25)*Math.sqrt(m);if(next[k]/m>=.4&&(!best||edge>best.edge))best={edge,text:'After '+from(a)+', you bowled '+what[k]+' <b>'+next[k]+' of '+m+'</b> times.'}}}
 look('l',a=>what[a],4);look('r',a=>['a dot ball','a run','a boundary','a wicket'][a],4)
 return out+'<p>'+(best?best.text:h.length<25?'They need a few more overs to learn your habits.':'No clear habit. You are hard to read.')+'</p>'
}
function modal(done){
 paused=true;if(done)ambience('menu');else audioCtx?.suspend();const menu=$('menu'),win=wonIt(),tie=tiedIt(),level2=timeUp()
 $('label').textContent=done?battingSide()+'  '+score+'/'+outs+'  ·  Target '+target:bowlingSide()+' bowling'
 menu.querySelector('h1').textContent=done?(tie?'Match tied':level2?'Match drawn':win?'You held them':battingSide()+' win'):'Time out'
 let n=win?target-1-score:10-outs,unit=win?'run':'wicket'
 const line=tie?'Both sides finished on '+score+'.':level2?battingSide()+' held on.':(win?bowlingSide():battingSide())+' win by '+n+' '+unit+(n===1?'':'s')+'.'
 const best=bestBall()
 $('details').innerHTML=done?'<p>'+line+'</p>'+overRows()+(best>=0?'<button class="best" data-ball="'+best+'"><span>Your best ball</span><b>'+verdict(deliveries[best])+'</b><small>'+deliveries[best].bowler+' to '+deliveries[best].man+(deliveries[best].note?' · '+deliveries[best].note:'')+'</small></button>':'')+'<div class="eyebrow">How well they read you</div>'+report():
 '<p><b>'+max(0,target-score)+' to defend off '+balls+'.</b> '+conditions()+'.</p>'+overRows()+'<details'+(deliveries.length?'':' open')+'><summary>How to play</summary><p><b>Touch the pitch</b> to choose where the ball should land. Pick the movement and pace, then Bowl. <b>Over / Around</b> changes the side of the stumps you bowl from.</p><p><b>Tap again</b> when the bowling hand is in the ring. Early lands too full, late lands too short.</p><p>Watch the batter’s body before you choose. Tap the small ground to set your own field.</p></details>'
 $('resume').textContent=done?'New match':'Resume';$('again').textContent=done?'Play the same match again':'Start a new match'
 if(!done&&playFps)$('details').insertAdjacentHTML('beforeend','<small>'+pictures[picture].name+' picture · '+playFps+' fps · '+round(quality*100)+'%</small>')
 if(!menu.open)menu.showModal()
}
function closeMenu(restart){
 const again=restart&&phase==='end'
 $('menu').close();paused=false;if(!muted)audioCtx?.resume();lastFrame=performance.now()
 if(restart||phase==='end'){ $('dock').inert=false;reset(again);sync() }
}
$('menu').oncancel=e=>{e.preventDefault();closeMenu(false)}
$('pause').onclick=()=>modal(false);$('resume').onclick=()=>closeMenu(false);$('again').onclick=()=>closeMenu(true)
addEventListener('keydown',e=>{
 if(paused||phase==='choose'||$('book').open)return
 if(mapOpen){if(e.key==='Escape')closeFields();return}
 const step={ArrowUp:[0,-.35],ArrowDown:[0,.35],ArrowLeft:[.06,0],ArrowRight:[-.06,0]}[e.key]
 if(step&&phase==='ready'&&e.target.id!=='speed'){e.preventDefault();aimAt(selection.x+batSide()*step[0],selection.L+step[1]);return}
 if(e.key==='Escape'){modal(false);return}
 if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!tapNow())play()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['live','replay','joy','finale','moment'].includes(phase)&&!paused)modal(false)})

let freeze=0,jolt=0,lastFlight=0
function ring(s,t){
 c.clearRect(0,0,W,H)
 const rel=t-s.release;if(rel<-.62||rel>0||s.decided)return
 const q=project(handX()+armOf()*.06,2.02,-9.34),k=clamp((-tapLead-rel)/.55),r=max(20,q.s*.19),on=abs(rel+tapLead)<=.038*slowTap
 c.globalAlpha=clamp((rel+.62)/.12);c.lineWidth=on?4.5:2.4;c.strokeStyle=on?'#ffcc54':'#fff';c.beginPath();c.arc(q.x,q.y,r,0,tau);c.stroke()
 if(rel<-tapLead){c.globalAlpha*=.8;c.lineWidth=2.2;c.strokeStyle='#ffcc54';c.beginPath();c.arc(q.x,q.y,r*(1+2.3*k),0,tau);c.stroke()}
 c.globalAlpha=1
}
// He slows down into his place. After a pick-up on the run he keeps some of his speed and comes round for the throw.
const goal=new V()
function glideTo(p,a,done,t,r){
 goal.lerpVectors(a.start,a.spot,done);goal.y=0
 bowAt(a.bow,goal)
 const h=t-(p.mt??-9);p.mt=t
 if(a.kind==='pick'){if(r>0)goal.addScaledVector(goal.clone().set(a.dir[0],0,a.dir[1]),(a.on??1)*(1-Math.exp(-r*3.2)));if(p===bowler&&t<.75)p.position.lerp(goal,.2);else p.position.copy(goal);return}
 if(h<=0||h>.3&&p!==bowler)p.position.copy(goal);else p.position.lerp(goal,1-Math.exp(-(h>.3?.017:h)*(p.slot&&a.time<.6?60:15)))// no time to be late at slip
}
// at: ball time. rest: seconds since the ball was fielded.
function moveField(s,at,rest=0){
 const a=s.act,f=s.fielder||s.pursuit
 if(!f)return
 const p=f.p,dest=s.stop||s.path.at(-1)
 if(a?.tip&&rest>a.go){tipRun(s,a,rest);return}
 if(!a){// chasing a ball he will not reach
  const far=hypot(dest.x-f.start.x,dest.z-f.start.z),go=runReach(at+rest*.5)*(p===bowler?.75:1)
  if(p!==bowler||at>.21){p.position.lerpVectors(f.start,dest,clamp(go/max(.001,far)));p.position.y=0;bowAt(s.stopBow,p.position);p.moving=far>go+.15&&go>.02;p.destination=dest}
  return
 }
 const r=at-s.time+rest
 if(a.run2){// a fielder in the deep: he follows his own run
  const c=chaseAt(a,at+rest,p.way||(p.way={}))
  p.position.set(c.x,0,c.z);bowAt(a.bow,p.position);if(a.kind==='pick'&&r>0){const q=(a.on??1)*(1-Math.exp(-r*3.2));p.position.x+=a.dir[0]*q;p.position.z+=a.dir[1]*q}
  p.moving=c.v>1.9;p.watch=rest<=0;p.alert=at>.12
  if(c.v>.05)p.destination=(p.dest||(p.dest=new V())).set(c.x+c.vx,0,c.z+c.vz)
 }else{
  const go=runReach(at),done=a.way<.05?1:max(clamp(go*a.hurry/a.way),a.time<.6&&p.slot?ease(clamp(at/max(.05,a.time-.02))):0)// slip: he goes with the edge
  if(p!==bowler||at>.21||rest){glideTo(p,a,a.way<.01?1:done,at+rest,r);p.destination=a.end;p.moving=done<1&&go>.02&&!(p===keeper&&s.miss)}
 }
 if(r>-(a.run2?a.lead:a.kind==='dive'?a.lead:{take:.24,barrier:.26,pick:.12,leap:.30}[a.kind])){
  p.act=a;p.clock=r;if(a.kind!=='take')p.moving=false
  if(a.kind==='dive'&&r>a.land&&!a.thump){a.thump=true;sound('bounce')}
 }
 s.holder=rest>0&&!a.lost&&!a.tip&&!a.spill?p:null;if(!s.holder)s.grip=null
}
// After the hit. near: 0 wide on the ball, 1 close in on the fielder as the ball gets to him.
// A ball hit back past the bowler is filmed from the other end.
const farEnd=s=>s.path.at(-1).z<-6?1:-1
const followSpot=new V()
function followCam(s,v,near=0,rest=0){
 const a=s.act,on=a?min(1.2,rest*1.7)*(a.kind==='dive'?1:.25)*near:0,high=max(0,v.y-1)
 if(a?.spill&&rest>0&&s.fielder){// dropped: the man stays in the picture with the ball
  const h=s.fielder.p.fig.b.hips.matrixWorld.elements,e=.7*ease(clamp(rest/.7)),x=v.x+a.dir[0]*on,z=v.z+a.dir[1]*on;v=followSpot.set(lerp(x,h[12],e),v.y*(1-e),lerp(z,h[14],e));return lookCam(farEnd(s),v.x,lerp(max(1,v.y*(portrait?.68:.80)),.95,near),v.z,lerp(max(portrait?19:14,high*(portrait?1.35:.95)+(portrait?9:8)),portrait?9.2:5.8,near),portrait?.46:.52)
 }
 const tall=lerp(max(portrait?19:14,high*(portrait?1.35:.95)+(portrait?9:8)),portrait?9.2:5.8,near)
 return lookCam(farEnd(s),v.x+(a?a.dir[0]*on:0),lerp(max(1,v.y*(portrait?.68:.80)),.95,near),v.z+(a?a.dir[1]*on:0),tall,portrait?.46:.52)
}
function render(){
 if(phase!=='ready'||mapOpen)return
 poseHitter(ease(clamp(elapsed/.95)))
 for(const f of field)f.position.lerp(f.base,.16)
 bowler.hidden=ump.hidden=runner.hidden=true;showBall(null);show(0,0,hitter.position,7)
}
// The delivery: wide on the run-up, closing in on the batter as the ball gets there. One slow, straight zoom.
function ballCam(t,s){
 const u=ease(clamp((t-s.release)/(s.contact-s.release))),start=bowlerZ(min(t,s.release))-(portrait?2.6:2.0)
 return pitchCam(lerp(start,portrait?1.6:2.2,1-(1-u)**2),portrait?.24:lowScreen()?lerp(.21,.285,u):.20,portrait?.84:lowScreen()?.83:.92,lerp(portrait?5.2:9,portrait?4.3:6.4,u),lowScreen()?15:undefined)
}
// Down the pitch to a spinner: he is there just before the ball. Out of his ground.
// Use the recorded root every time, including cinematic cuts and arbitrary seeks.
const stepProgress=(s,t)=>s.intent.charge?ease(clamp((t-s.release-.05)/max(.2,s.contact-s.release-.33))):0
function stepOut(s,t){
 if(!s?.intent||t<s.release||hitter.moving)return
 const a=s.intent
 hitter.position.set(a.rootX,0,lerp(a.rootZ,a.meetZ,stepProgress(s,t)))
}
// You hear a foot exactly when it comes down. The microphone is at the stumps: his run is faint and comes nearer,
// only the landing after the jump and the last big step are clear.
function footfalls(k,left){
 if(active===0)return// a spinner walks in: nothing to hear
 const loud=left<.18?1:left<.34?.62:.07+.20*k*k
 for(const n of ['ftL','ftR']){
  const y=k>.02?bowler.fig.b[n].matrixWorld.elements[13]:0;if(!y){bowler[n]=false;continue}
  if(y>.16)bowler[n]=true;else if(y<.12&&bowler[n]){bowler[n]=false;sound('step',loud)}
 }
}
function flight(t){
 const s=shot,m=batSide(),after=t-s.contact,ratio=clamp(after/s.duration),smash=s.wicket==='Bowled'?after-s.duration:s.wicket==='Stumped'?after-s.duration-stumpTime3:-1
 const u=clamp((t-s.release)/(s.scale||1.64),0,s.incoming||1),at=s.time*ratio,v=ball.position
 const placeAt=(a,b)=>{const o=new V();return a<0?incomingPosition(s,max(0,b),o):sample(s,max(0,a),o)}
 if(t<s.release){commit(ease(clamp((t-s.release+.62)/.5)));poseHitter(min(1,(s.from||0)+t/.6));footfalls(clamp(t/s.release),s.release-t)}
 s.direct=null
 let focus=hitter.position,size=8
 const rest=max(0,after-s.duration),a=s.act
 bowler.hidden=runner.hidden=ump.hidden=hitter.hidden=false
 if(t<s.release){setCamera(...ballCam(t,s));focus=new V(bowler.position.x,0,bowlerZ(t)+2);size=10}
 else if(s.padHit||s.wicket==='Bowled'||s.wicket==='Stumped'||after<=0){
  // Everything happens near the batter: stay there and go in a little closer.
  const cam=ballCam(t,s),k=ease(clamp(after/(s.duration+.25))),f=clamp((t-s.release)/.85)
  const closing=s.padHit?lookCam(-1,0,.9,9,portrait?7:5,.52):lookCam(-1,m*.1,.75,10,portrait?6.2:4.2,.52)
  setCamera(...(after<=0?cam:blendCam(cam,closing,k)))
  focus=new V(0,0,lerp(-7,9,f));size=lerp(11,6,f)
 }else{
  s.direct={after,at,rest}
  focus=after<.36?hitter.position:v;size=after<.36?9:13
 }
 if(t>=s.release)aimSpot.visible=false
 if(after>.16)landMark.visible=false
 if(u>=s.first&&!s.bounced){s.bounced=true;const quick=clamp((s.speed*3.6-80)/70);sound('bounce',.25+.75*quick,s.plan.bowler);if(s.speed*3.6>136)jolt=max(jolt,.35+.5*clamp((s.speed*3.6-136)/22));landMark.visible=true;landMark.position.x=s.pitch.x;landMark.position.z=s.pitch.z;puff(s.pitch,surfaceType===3?22:surfaceType===2?15:slippery()?5:9,pitches[surfaceType].dust,.9,.8)}
 if(s.keep&&t>s.release&&after<0)keeper.position.x=lerp(s.keep.from,s.keep.met,ease(clamp((u-s.keep.start)/max(.05,s.incoming-s.keep.start))))
 const backing=t<s.release?0:1.25*ease(clamp((t-s.release-.04)/.80))
 if(t>s.release&&after<0){runner.position.z=-9.3+backing;runner.moving=backing>.02;runner.heading=0}
 stepOut(s,t)
 if(after>=0){
  if(!s.struck){s.struck=true;if(!s.miss){sound(s.edge?'edge':'hit',clamp((s.exitSpeed-8)/28));if(!s.edge&&s.exitSpeed>20){const brute=s.exitSpeed>34;freeze=0;jolt=brute?1.1:s.exitSpeed>30?1:.6;buzz(brute?[60,20,40]:s.exitSpeed>30?35:18);if(brute){sound('boom');excite=1}}}else if(s.padHit)sound('bounce');else if(!s.leave&&!s.duck&&s.intent.power===2)sound('whoosh',.38)}
  if(s.events.length&&at>=s.events[0]&&!s.landed){s.landed=true;sound('turf')}
  moveField(s,at,rest);coverWickets(s,at,rest)
  // The man at your end keeps his bat in the crease until you let go. Then he walks a step or two, ready to run, and goes back if there is nothing.
  const gone=!s.wide&&(s.attempts||s.run===1||s.run===2),turnBack=gone||s.run>=4?0:ease(clamp((after-.30)/.85)),stroll=backing*(1-turnBack)
  // Hit back at the bowler: the man at that end steps out of his way.
  if(!s.run&&s.fielder?.p===bowler){const h=laneSide();runner.position.x=-(1.62+.45*ease(clamp(after/.28)))*h}
  if(!s.padHit&&s.wicket!=='Bowled'&&s.wicket!=='Stumped'){runner.position.z=-9.3+stroll;runner.moving=turnBack>0?turnBack<1:backing<1.2;runner.heading=turnBack>0?PI:0}
  if((s.attempts||s.run===1||s.run===2)&&!s.wide&&at+rest>.36){
   const limit=s.attempts||s.run,progress=clamp((at+rest-(s.relay?.setOff??.36))/(s.relay?.strideTime||2.94),0,limit)
   const travel=runTravel(progress,limit)
   // Each has his own side of the pitch, clear of the man at the stumps.
   const w=laneSide(),again=progress>1,hx=q=>again?-1.55*w:lerp(-.33*m,-1.55*w,clamp(q*4)),rx=q=>again?1.55*w:w*(-1.62+ease(clamp(q*2.4))*3.17)
   // Somebody is picking the ball up just where he comes home: he runs wider there.
   const wide=(x,z,q)=>{const a=s.act;return a?.spot&&hypot(a.spot.x-x,a.spot.z-z)<1.7?Math.sign(x)*.65*ease(clamp((q-.45)/.40)):0}
   // The striker finishes his shot first. He leaves a moment later, runs a touch faster and is home at the same time.
   const wait=clamp((.32*s.time/s.duration-(s.relay?.setOff??.36))/(s.relay?.strideTime||2.94),0,.5),mine=runTravel(progress<1?max(0,progress-wait)/(1-wait):progress,limit),off=progress<1?ease(clamp((after-.32)/.4)):1
   hitter.position.set(lerp(s.intent.rootX,hx(mine),off)+wide(-1.55*w,-9.3,mine),0,lerp(s.intent.meetZ,8.98,off)-18.28*mine);runner.position.set(rx(travel)+wide(1.55*w,9.16,travel),0,-9.3+18.46*travel+stroll*(1-clamp(progress*1.4)))
   const veer=f=>Math.atan2((f(min(1,travel+.01))-f(max(0,travel-.01))),.3692)
   runner.moving=true;hitter.moving=after>.32
   // For a second run he turns with his chest to the ball. So the bat has to be in the hand that is then nearer to the line.
   const ballX=(s.act?.end||s.path.at(-1)).x>0?1:-1;hitter.batLeft=limit>1&&progress>.30&&ballX>0;runner.batLeft=limit>1&&progress>.30&&ballX<0
   // A close one: the man running to that end throws himself in.
   if(s.relay?.close){const q=clamp((progress-(limit-.15))/.15),h=s.relay.runner;h.diving=q;if(q>.62&&!s.slid){s.slid=true;sound('bounce');puff(new V(h.position.x,.05,h.position.z+(s.relay.end)*.7),14,pitches[surfaceType].dust,.9,.8)}}
   // Low into the crease. For a second run he plants his foot, turns there and pushes off again.
   const turned=limit>1?ease(clamp((progress-.92)/.15)):0
   runner.turning=hitter.turning=limit>1?ease(clamp(1-abs(progress-.99)/.11)):0
   runner.runningHome=hitter.runningHome=clamp((progress-(limit-.18))/.18)
   hitter.heading=PI*(1-ballX*turned)-veer(hx);runner.heading=ballX*PI*turned+veer(rx)
  }
 }
 if(smash>=0&&!s.smashed){s.smashed=true;sound('wicket');freeze=.07;jolt=1.7;excite=1;puff(new V(0,.2,10.06),14,'#d6bd8e',1.3,1.3)}
 if(s.run>=4&&!s.wicket&&ratio>(s.run===6?.80:.93)&&!s.roared){s.roared=true;sound('cheer',s.run===6?1:.6);excite=1}
 if(s.miss&&!s.padHit&&!s.wicket&&ratio>=1&&!s.taken){s.taken=true;sound('glove',.25+.75*clamp((s.speed*3.6-80)/70))}
 drawDust(clamp(t-lastFlight,0,.05));lastFlight=t
 // Place the ball. Until the release it lives in his fingers.
 if(t<s.release){}
 else{
  if(after<0)incomingPosition(s,u,v);else sample(s,at,v)
  const seen=!s.beyond||rest<=0||beyondAt(s,rest*(smash>0?1:s.time/s.duration),v)
  showBall(seen?v.clone():null,rest>0||t-s.release<.12?null:i=>after<0?placeAt(-1,u-i*.0042):at-i*.004>0?placeAt(at-i*.004):placeAt(-1,s.incoming-(i*.004-at)),t)
 }
 if(s.appeal){appealScene(s,rest);if(ump.appeal)focus=ump.position}
 show(t,max(0,smash),focus,size,max(0,after-s.duration))
 ring(s,t)
}
// After a wicket: the bowler, then the team round him (see assets/moves/celebrations).
function startJoy(){
 aimSpot.visible=landMark.visible=false
 settle();phase='joy';elapsed=0;resetPlayers()
 document.body.classList.remove('replaying');document.body.classList.add('joy')
 if(!shot.told){stamp(shot.wicket==='LBW'?'LBW!':shot.wicket+'!',shot.batter.name);wicketNoise(0)}// after an LBW the finger goes up here
 gather(shot.relay?.receiver||shot.fielder?.p,false)
 party.length=compact?party.way.run+1.1:outs===10?party.close-.35:party.length
 // Two times in three we also see what it means to the batter.
 if(!compact&&outs<10&&Math.random()<.35){planGrief('out',party.length-.15,party.length+1.45);party.length+=1.45}
}
// The man who took the catch is always one of the first to be there.
function gather(hero,big){
 const near=hero&&hero!==bowler?[hero]:[],men=[bowler,...near,...[keeper].filter(p=>p!==hero),...field.filter(f=>f!==hero)].slice(0,5)
 c.clearRect(0,0,W,H);drawBeam(null);pitchMark.visible=false
 for(const p of men){p.slot=null;p.act=null}
 planParty(bowler,men,big)
}
function celebrate(t){
 for(const p of players)p.hidden=true
 moveParty(t);if(grieving(t)){showBall(null);show(t+.001,0,filmGrief(t),6);return}
 filmParty(t);showBall(null);drawDust(.016);show(t+.001,0,party.film?party.film.focus(t):party.walk?walkFocus(t):new V(0,0,-7),party.film?8:party.walk?7:6)
 if(party.walk)excite=max(excite,.85)
 for(const m of party.meet||[])if(!m.heard&&t>=m.at){m.heard=true;sound('glove',m.how==='both'?.8:.6)}
}
// The last picture of the match belongs to the winners.
function startFinale(){
 const win=wonIt(),held=timeUp(),tight=!balls&&(win?target-1-score<=3:true)
 clearStamp();phase='finale';elapsed=0;resetPlayers();aimSpot.visible=landMark.visible=false;shot=null;excite=1
 document.body.classList.remove('replaying','live');document.body.classList.add('joy');view.style.transform=''
 $('result').innerHTML='<b>'+(win?tight?'You held your nerve!':outs===10?'All out!':'You won it!':held?'Match drawn':balls<=1?'So close':battingSide()+' win')+'</b><span>'+(win?'Won by '+(target-1-score)+' run'+(target-1-score===1?'':'s'):(10-outs)+' wicket'+(outs===9?'':'s')+' left')+'</span><em></em>';$('result').className='show'
 if(win)sound('roar');else sound('cheer',.7)
 if(win){// the whole team walks to the crowd
  c.clearRect(0,0,W,H);drawBeam(null);pitchMark.visible=false
  const men=[bowler,...[...field].sort(()=>Math.random()-.5),keeper];for(const p of men){p.slot=null;p.act=null}
  planWalk(men);if(compact)party.length=2.2;else planGrief('lost',walkCut,walkBack)}else{if(!compact)planGrief('beaten',2.9,4.5);c.clearRect(0,0,W,H);drawBeam(null);pitchMark.visible=false}
}
function finale(t){
 if(party){celebrate(t);return}
 if(grieving(t)){showBall(null);show(0,0,filmGrief(t),6);return}
 for(const p of players)p.hidden=p!==hitter&&p!==runner
 const a=.10*t-.55,R=lerp(4.3,3.7,ease(clamp(t/2.4))),x=sin(a)*R,z=8.2-cos(a)*R
 setCamera(x,1.3,z,Math.atan2(-x,-(8.2-z)),portrait?.38:.34,portrait?1.0:1.4);showBall(null);show(0,0,new V(0,0,8.2),6)
}
function endFinale(){
 if(phase!=='finale')return
 endParty()
 if(startCupFilm())return
 $('result').className='';document.body.classList.remove('joy','final','cupfilm');phase='end';modal(true)
}
function afterJoy(){
 if(phase!=='joy')return
 endParty();arrange()
 $('result').className='';document.body.classList.remove('joy')
 clearCut()
 if(shot.padHit||shot.replayed||compact)advance();else startReplay()
}
function advance(){
 if(!balls||outs===10||score>=target){if(tiedIt()){if(startCupFilm())return;phase='end';document.body.classList.remove('replaying','joy','final');view.style.transform='';modal(true)}else startFinale()}
 else if(balls%6===0&&!shot.wide&&!shot.noBall)choose()
 else{next();startMoment()}
}
function startReplay(){
 aimSpot.visible=landMark.visible=false
 const s=shot
 $('paceBug').hidden=true
 phase='replay';elapsed=0;s.direct=null;resetPlayers();s.replayed=true
 s.replayLength=s.padHit?3.85:s.wicket==='Bowled'?3.1:s.wicket==='Stumped'?3.6:s.act?.kind==='dive'?4.3:s.act&&s.act.kind!=='take'?3.35:2.7
 document.body.classList.add('replaying')
 $('cameraLabel').textContent=s.padHit?'Ball tracking':s.wicket==='Bowled'?(s.miss?'Stump cam · Bowled':'Bat cam · Played on'):s.wicket==='Stumped'?'Side on · Stumped':s.fielder?.p.slot?'Slip cam · Slow motion':'Catch cam · Slow motion'
 $('review').innerHTML=''
 $('striker').textContent=s.batter.name
 $('partner').textContent='v '+current().who.name
 beginCut(s)
}
function replay(t){
 if(shot.cut)return filmAction(shot,t)
 const s=shot,m=batSide(),dest=s.path.at(-1),v=new V()
 runner.hidden=ump.hidden=bowler.hidden=false
 if(s.padHit){
  // Show pad contact before switching to the projected flight.
  if(t<.65){
   $('cameraLabel').textContent='Pad contact'
   const k=clamp(t/.40)
   v.lerpVectors(s.impact,s.pad,k)
   setCamera(...framePlay(lookCam(-1,0,.9,9,portrait?5.7:4,.5),[v,s.pad,new V(0,1.9,9),new V(0,0,10)],portrait?5.7:4))
   showBall(v,null,t*.24);show(s.contact+s.duration*k,0,new V(0,0,9),6)
   return
  }
  t-=.65
  $('cameraLabel').textContent='Ball tracking'
  // Ball tracking: from behind the bowler's stumps, batter taken away.
  setCamera(m*.10,1.75,1.2-.5*ease(clamp(t/2.4)),PI+m*.012,.30,portrait?1.32:1.72)
  hitter.hidden=bowler.hidden=runner.hidden=ump.hidden=true
  const time=1-(1-clamp(t/1.25))**2,n=44,line=[]
  for(let i=0;i<=n;i++){const q=incomingPosition(s,s.incoming*time*i/n,new V());if(!line.length||q.distanceTo(line.at(-1))>.05)line.push(q)}
  const full=t>1.25
  if(full)line.push(s.pad);else line.push(incomingPosition(s,s.incoming*time,new V()).addScaledVector(new V(0,0,.001),1))
  if(s.incoming*time>=s.first&&!s.toss){pitchMark.visible=true;pitchMark.position.set(s.pitch.x,.012,s.pitch.z)}
  if(full){
   const k=clamp((t-1.25)/.63)
   v.lerpVectors(s.pad,s.stump,k)
   v.y+=.5*gravity*((10.06-9.04)/s.vin.z)**2*k*(1-k)
  }else v.copy(line.at(-1))
  drawBeam(line,full?[s.pad,v.clone()]:null);showBall(v,null,t)
  const entries=[['PITCHING',s.toss?'Full toss':s.pitched?m*s.pitch.x>.114?'Outside off':'In line':'Outside leg'],['IMPACT',s.inLine?'In line':'Outside'],['WICKETS',s.hitting?'Hitting':'Missing']]
  const step=t<.72?0:t<1.25?1:t<1.89?2:3
  if(step!==s.stage){s.stage=step;$('review').innerHTML=entries.slice(0,step).map(([label,value])=>'<span>'+label+'<b>'+value+'</b></span>').join('');if(step)sound('tap')}
  show(0,0,new V(0,0,8),6)
 }else if(s.wicket==='Bowled'){
  // Low beside the stumps, very slow.
  const hit=1.42,contact=.82,push=ease(clamp(t/3.1))
  const side=m*(s.miss?1:-1)
  setCamera(side*lerp(2.35,1.95,push),1.04,13.5,-.47*side,.40,portrait?.72:1.12)
  const u=clamp((t-contact)/(hit-contact)),before=min(0,(t-contact)*.13)
  if(t<contact)incomingPosition(s,max(0,s.incoming+before),v)
  else sample(s,s.time*u,v)
  const b=max(0,t-hit)*.46
  if(b>0){
   if(!s.crack){sound('replayWicket');s.crack=true;puff(new V(0,.2,10.06),14,'#d6bd8e',.8,.8)}
   v.x+=m*b;v.z+=b*1.8;v.y=max(radius,v.y+b*1.6-4.9*b*b)
  }
  const poseTime=s.contact+(t<contact?before*s.scale:s.duration*u+b)
  showBall(v,null,t*.4);drawDust(.008);show(poseTime,b,new V(0,0,10),5)
 }else if(s.wicket==='Stumped'){
  // Side on at the crease: the feet, the gloves, the bails.
  const take=1.05,back=t<take?(t-take)*.42:(t-take)*.20,at=s.time+back,rest=max(0,back),b=rest-stumpTime3
  if(at<0)incomingPosition(s,max(0,s.incoming+at/s.scale),v);else sample(s,at,v)
  const push=ease(clamp(t/3.4));setCamera(-m*lerp(5.6,4.6,push),1.0,8.98,m*PI/2,.42,portrait?.62:1.2)
  if(b>0&&!s.crack){sound('replayWicket');s.crack=true}
  stepOut(s,s.contact+at);moveField(s,max(0,at),rest)
  if(at<0)keeper.position.x=s.keep.met
  showBall(v.clone(),null,t*.4);show(s.contact+at,max(0,b),new V(0,0,10),5,rest)
 }else{
  const f=s.fielder.p,a=s.act,deep=a?.kind==='dive'&&!f.slot&&f!==keeper,meet=deep?1.9:1.55,progress=clamp(t/meet),rest=max(0,t-meet)*.62,at=s.time*lerp(max(0,1-(deep?1.1:.62)/s.time),1,progress)
  sample(s,at,v)
  if(f.slot||f===keeper)setCamera(lerp(f.base?.x??0,dest.x,.5)+.5,1.15,dest.z-4.3,PI+.10,.36,portrait?1.0:1.36),hitter.hidden=true
  else if(deep){// low, beside him, running with him into the dive
   moveField(s,at,rest);coverWickets(s,at,rest)
   const w=ease(clamp((at-s.time+a.lead)/a.lead)),g=-.45+min(1.5,rest*2.1)*a.push,x=lerp(f.position.x+a.dir[0]*.6,dest.x+a.dir[0]*g,w),z=lerp(f.position.z+a.dir[1]*.6,dest.z+a.dir[1]*g,w),sd=-a.dir[1]*x+a.dir[0]*z>0?1:-1,R=5.1,q=ease(progress)*.35
   const cx=x+(a.dir[1]*sd)*R+a.dir[0]*R*q,cz=z+(-a.dir[0]*sd)*R+a.dir[1]*R*q;setCamera(cx,lerp(1.5,.95,progress),cz,Math.atan2(x-cx,-(z-cz)),.40,portrait?.86:1.32);hitter.hidden=true
  }else{const a=s.a*rad,r=4.6;setCamera(dest.x-sin(a)*r+cos(a)*.6,1.35,dest.z+cos(a)*r+sin(a)*.6,a-.12,dest.y>1.5?.42:.36,portrait?.95:1.25);if(f===bowler)runner.hidden=ump.hidden=true}
  moveField(s,at,rest);coverWickets(s,at,rest);showBall(v.clone(),null,t*.5);show(s.contact+.46+at+rest,0,new V(dest.x,0,dest.z),6,rest)
  if(t>=meet&&!s.snapped){s.snapped=true;sound('clap')}
 }
}
function finishReplay(){
 if(phase!=='replay')return
 hud()
 $('review').innerHTML=''
 const out=shot.wicket&&!(shot.pardon&&shot.wicket!=='Run out')
 if(shot.cut){if(out)startJoy();else{clearCut();advance()}return}
 if(shot.padHit){if(out)startJoy();else settle()}
 else advance()
}
$('skip').onclick=finishReplay
let lastTold=0,lastGap=0,lastRender=0,evenStep=1/60,owed=0
// A screen shows its pictures at an even beat, but the clock is told in uneven bits. Small differences are spread out, so slow motion glides. No time is lost.
function smoothStep(dt){
 if(dt<=0||dt>.05){owed=0;return dt}
 evenStep+=(dt-evenStep)*.12;owed=clamp(owed+dt-evenStep,-.012,.012)
 const pay=owed*.10;owed-=pay;return max(.001,evenStep+pay)
}
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||paused&&phase!=='choose'||phase==='end')return
 if(phase==='choose'){if((now-lastRender>=30||typeof touring!=='undefined'&&touring)&&!$('menu').open){lastRender=now;coverShot()}return}
 if(now-lastFrame<10)return// a 120 or 144 Hz screen gets every second picture: half the heat. 60 and 90 Hz get them all
 // One long picture is a hiccup: do not jump. Two in a row are a slow phone: tell the true time, or the match runs in slow motion.
 const clock=now,gap=(clock-lastFrame)*.001,told=clamp(gap,0,gap>.1&&lastGap>.08?.3:.1);lastGap=gap;let raw=lastTold=told// the time the screen shows this picture, not the time the work began
 if(jolt>.01){
  jolt*=Math.exp(-raw*7.5)
  view.style.transform=calm?'':'translate('+(sin(clock*.09)*7*jolt)+'px,'+(cos(clock*.113)*6*jolt)+'px) scale('+(1+.022*jolt)+')'
 }else if(jolt){jolt=0;view.style.transform=''}
 if(phase==='ready'){
  if(mapOpen){lastFrame=clock;return}
  const drag=aiming&&lightGround
  if(drag&&freshAim){freshAim=false;sketched=true;sketchAim()}
  if(drag&&sketched?now-lastRender<140:now-lastRender<(freshAim?10:28))return
  if(!drag)sketched=false
  freshAim=false;aimSpot.visible=!sketched
  tuneQuality((clock-lastFrame)*.001);if(paceWindow.queued>1)applyQuality()// far too slow: do not wait for the next ball
  lastRender=now;lastFrame=clock;elapsed+=raw;render();if(sketched)sketchAim();else c.clearRect(0,0,W,H)
  if(balls<=6||heat()>.45){pulse-=raw;if(pulse<=0){const near=clamp(1-abs((target-score)/balls-1.6)/2);pulse=1.05-.38*near;heart(.3+.22*heat())}}
  return
 }
 tuneQuality((clock-lastFrame)*.001);lastFrame=clock;raw=smoothStep(told)
 if(freeze>0){freeze-=raw;return}
 if(phase==='live'){
  const tail=shot.appeal?shot.appeal.end:shot.spill?max(1.5,shot.run?3.4-shot.duration:0):shot.relay?shot.relay.finish:shot.wicket==='Bowled'?(shot.crushed?1.6:1.2):shot.wicket==='Stumped'?1.5:shot.wicket?({dive:shot.act?.after,leap:shot.act?.after||.95,take:shot.act?.after}[shot.act?.kind]||.75):shot.run>=4?(!compact&&!calm&&feature(shot)?1.1:.3):shot.padHit?.8:shot.miss?max(.12,.75-shot.duration):0// time to see where it went
  const end=shot.contact+shot.duration
  const rel=elapsed-shot.release,nearBat=elapsed>shot.contact-.39&&elapsed<shot.contact+.1
  const tight=shot.relay?.close&&abs(elapsed-end-shot.relay.launch-shot.relay.flight)<.35
  const slow=!shot.decided&&rel>-.30?slowTap:nearBat&&!realSpeed?.62:1// only the release is slowed, so that you can time it. The ball never waits for you
  // Never let one long frame jump past a moment the eye must see.
  const key=[shot.release,shot.contact-.2,shot.contact,shot.contact+.08,end].find(v=>v>elapsed)
  elapsed=min(elapsed+raw*slow,key??Infinity)
  // On a slow phone a touch is told only after the picture is done: wait one picture for it before the ball goes.
  if(!shot.decided&&elapsed>=shot.release){if(told>.034&&shot.tap===null&&!shot.waited){shot.waited=true;elapsed=shot.release-1e-4}else letGo()}
  flight(elapsed);dramaRunUp(shot,elapsed);if(shot.decided)dramaBall(shot,elapsed)
  if(shot.decided&&elapsed>=shot.contact+shot.duration+tail){
   if(!compact&&!calm&&feature(shot)){settle();startReplay()}
   else if(shot.pardon&&shot.wicket!=='Run out')settle();else if(shot.wicket==='LBW'&&!compact)startReplay();else if(shot.wicket)startJoy();else settle()
  }
 }else if(phase==='camp'){
  elapsed+=raw;camp.dt=raw;playCamp(elapsed)
 }else if(phase==='moment'){
  elapsed+=raw;if(elapsed>=momentLength)endMoment();else moment(elapsed)
 }else if(phase==='joy'){
  elapsed+=raw;celebrate(elapsed);if(elapsed>=party.length)afterJoy()
 }else if(phase==='finale'){
  elapsed+=raw;finale(elapsed);if(elapsed>=(party?party.length:grief?5.9:4.4))endFinale()
 }else if(phase==='replay'){
  elapsed+=raw;replay(elapsed);if(phase==='replay'&&!(typeof reel!=='undefined'&&reel)&&elapsed>=shot.replayLength)finishReplay()// js/reel.js ends its own film
 }else if(phase==='result'){
  // Life goes on while the result is shown: he gets up, throws the ball in, the batters finish their run.
  elapsed+=raw;if(!shot.relay&&(!shot.padHit||shot.appeal)&&shot.wicket!=='Bowled')flight(shot.contact+shot.duration+(shot.shownTo??0)+elapsed)
  if(elapsed>=(shot.relay?.92:shot.act&&shot.act.kind!=='take'?1.65:1.3))advance()
 }
}
let pulse=0
let compact=store.get('finisher.compact',false),realSpeed=store.get('finisher.pace',true)
function updateBroadcast(){
 $('coverage').textContent=compact?'Compact':'Broadcast'
 $('flightSpeed').textContent=realSpeed?'Real speed':'Slower ball flight'
}
$('coverage').onclick=()=>{compact=!compact;store.set('finisher.compact',compact);updateBroadcast()}
$('flightSpeed').onclick=()=>{realSpeed=!realSpeed;store.set('finisher.pace',realSpeed);updateBroadcast()}
updateBroadcast()
// Sample active play in one-second windows. A brief stall or a slow replay
// shouldn't soften the next delivery. The 30 fps menus are never samples.
const renderScales=[1,1,.90,.80,.70,.60,.50]
let renderTier=0,fullEffects=true,playFps=0
const paceWindow={frames:0,time:0,slow:0,fast:0,crawl:0,film:false,queued:0}
function tuneQuality(dt){
 const a=paceWindow,film=phase==='replay'||phase==='joy'||phase==='finale'||phase==='moment'
 if(dt<=0||dt>.6||freeze>0||(!film&&phase!=='live'&&phase!=='result'&&phase!=='ready'))return
 if(phase!==a.phase){if(film!==a.film||phase==='ready'||a.phase==='ready')a.frames=a.time=0;a.film=film;a.phase=phase}
 a.time+=dt;a.frames++
 if(a.time<1)return
 const fps=a.frames/a.time
 a.frames=a.time=0
 // Two such seconds in a row are no hiccup: the phone cannot draw this. Go down several steps at once.
 a.crawl=fps<18?a.crawl+1:0
 if(a.crawl>=2){a.queued=fps<10?4:3;a.crawl=0;return}
 if(phase==='ready')return// before the ball the game draws only 30 pictures anyway
 if(film){
  // If a close-up struggles, skip the extra effects from the next ball.
  if(fps<36&&fullEffects&&!a.queued)a.queued=1
  return
 }
 playFps=round(fps)
 a.slow=fps<36?a.slow+1:0
 a.fast=fps>=48?a.fast+1:0
 if(a.slow>=2)a.queued=max(a.queued,1)
 else if(a.fast>=5&&a.queued===0)a.queued=-1
}
// Only resize between balls. Trial a higher setting after sustained recovery,
// even if that setting was too costly earlier in the same session.
function applyQuality(){
 const a=paceWindow,step=a.queued
 if(!step)return
 if(picture!=='auto'){a.queued=0;return}// you chose the picture yourself
 a.queued=a.slow=a.fast=a.crawl=a.frames=a.time=0
 const tier=clamp(renderTier+step,0,renderScales.length-1)
 if(tier!==renderTier){autoTier=tier;setTier(tier);store.set('finisher.tier',tier)}
}
function setTier(tier){
 renderTier=tier;fullEffects=tier===0;lightScene(tier>0)
 const next=renderScales[tier]
 realU.uReal.value=next>.70?1:0
 const size=fullEffects?2048:1024
 if(sun.shadow.mapSize.x!==size){
  sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null
 }
 if(next!==quality){
  quality=next;D=min(maxPoints,devicePixelRatio||1)*quality
  gl.setPixelRatio(D)
 }
}
// The picture you choose in the settings. Auto begins high and gives way only when the phone cannot keep up.
const pictures={auto:{name:'Auto'},ultra:{name:'Ultra high',tier:0,points:3},high:{name:'High',tier:0},medium:{name:'Medium',tier:2},low:{name:'Low',tier:5}}
let picture='auto',autoTier=0
function setPicture(id){
 picture=pictures[id]?id:'auto';const p=pictures[picture]
 Object.assign(paceWindow,{frames:0,time:0,slow:0,fast:0,crawl:0,queued:0})
 maxPoints=p.points||2;setTier(p.tier??autoTier);resize();freshAim=true
 for(const b of document.querySelectorAll('[data-picture]'))b.setAttribute('aria-pressed',b.dataset.picture===picture)
}
for(const b of document.querySelectorAll('[data-picture]'))b.onclick=()=>{setPicture(b.dataset.picture);store.set('finisher.picture',picture);sound('tap')}
function coverShot(){
 const t=(performance.now()-cover)*.001,a=sin(t*.16)*.16
 if(!stance)stance={lean:0,depth:0,aggro:.4}
 elapsed=2;shot=null;hitter.hidden=false;hitter.moving=false;
 const m=batSide(),hx=-.33*m;hitter.position.set(hx,0,8.98)
 runner.hidden=bowler.hidden=ump.hidden=true;keeper.receiving=keeper.covering=keeper.moving=false;keeper.position.set(.39*m,0,16.9);keeper.hidden=false;for(const f of field)f.hidden=true
 const x=hx+m*sin(.55+a)*3.4,z=8.98-cos(.55+a)*3.4,at=PI+Math.atan2(x-hx,8.98-z)
 // A new match opens high above the ground, so that you see where you are; then the camera comes down to the batter.
 const near=portrait?[x,1.32,z,at,.235,.80]:[x,1.30,z,at-.36,.36,1.05],high=[-5+t*2,33-t*.8,-70+t*2.2,PI+.05-t*.02,portrait?.20:.32,portrait?.46:.70],down=calm?1:ease(clamp((t-3)/2.6))
 setCamera(...near.map((v,i)=>lerp(high[i],v,i<3?down:ease(down))))
 showBall(null);show(0,0,hitter.position,5)
}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
addEventListener('resize',()=>{resize();render();if(mapOpen)drawMap()})
document.fonts?.load('20px Bar').then(()=>{worn={};dressBatters();dressFielders()})
// Begin where this phone was happy last time. The first time, a small graphics chip begins lower; if it copes, the picture gets better by itself.
{let tier=store.get('finisher.tier',null)
 if(tier===null){const x=gl.getContext(),e=x.getExtension('WEBGL_debug_renderer_info'),chip=e?String(x.getParameter(e.UNMASKED_RENDERER_WEBGL)):''
  tier=/Adreno \(TM\) ([345]\d\d|6[01]\d)\b|Mali-(4\d\d|T\d|G3\d|G5[127])\b|PowerVR/.test(chip)?3:0}
 autoTier=clamp(round(tier)||0,0,renderScales.length-1)}
setPicture(store.get('finisher.picture','auto'));reset();document.body.classList.remove('loading');requestAnimationFrame(frame)
