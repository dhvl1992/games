"use strict";
let bench=[],tally=[]
// Every match is the last three overs. Runs to defend for an even match, from simulated matches: [wickets in hand 2 to 8].
const par=[16,23,27,29,32,34,37]
// Each man: [angle, metres] from the batter. 0 is straight back past the bowler, plus is the off side, minus the leg side.
// All follow the rules: at most 5 outside the circle and 5 on the leg side.
const fields=[
 {name:'Attack',slips:2,at:[[-24,71],[30,68],[72,28],[112,27],[-38,28],[-72,60],[-128,27]]},
 {name:'Balanced',slips:1,at:[[-21,72],[19,71],[62,28],[84,60],[128,27],[-40,29],[-68,62],[-122,52]]},
 {name:'Defend',slips:0,at:[[-16,72],[20,71],[46,29],[78,61],[118,27],[-34,29],[-60,64],[-92,27],[-128,50]]},
 {name:'Yorker',slips:0,at:[[-12,73],[14,73],[-42,69],[46,69],[18,31],[74,28],[112,27],[-72,28],[-146,46]]},
 {name:'Off side',slips:1,at:[[24,71],[50,69],[84,62],[38,30],[66,28],[104,27],[136,54],[-30,29]]},
 {name:'Leg side',slips:0,at:[[-20,72],[-56,66],[-96,58],[-36,28],[-80,27],[25,70],[58,28],[92,27],[128,27]]},
 {name:'Short ball',slips:1,at:[[-20,71],[-58,66],[-92,59],[-126,52],[-40,28],[130,53],[60,28],[100,27]]},
 {name:'Spin',slips:1,at:[[-14,72],[24,71],[-62,62],[62,28],[92,27],[-38,28],[-52,6],[48,7]]}
]
let fieldPick=1,feed=[]
// One place to tune the contest.
const tune={base:-.32,guess:.35,drive:4,noise:.55,wide:.15,gate:.30,work:45,again:.60,gap:34,step:[1,2,3]}
const attack=[
 {name:'Spinner',low:72,high:98,stock:84,run:4.6,num:21},
 {name:'Medium',low:105,high:132,stock:122,run:8.8,num:14},
 {name:'Fast',low:133,high:154,stock:144,run:12.6,num:18}
]
let target,surfaceType,weather,remaining,active,overStart,opening
const oversLeft=3,pick=n=>floor(Math.random()*n)
const current=()=>attack[active]
const conditions=()=>pitches[surfaceType].name+' pitch · '+skies[weather].name+' · '+times[dayTime].name
let score,outs,balls,striker,partner,history,stance,mode,phase,shot,paused=false,elapsed=0,muted=false,lastFrame=0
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
  if(i<plan.slips){p.slot=['first slip','second slip'][i];p.base=new V(m*(i?3.65:1.96),0,i?15.8:16.35);p.a=175}
  else{const [a,d]=plan.at[i-plan.slips];p.slot=null;p.a=a;p.base=pos(m*a,d)}
  if(jump)p.position.copy(p.base)
 })
 $('fieldset').innerHTML=fieldMap(plan)+'<span>'+plan.name+'</span>'
}
// A tiny map of a field: the batter is at the top, as you see him.
function fieldMap(plan){
 const m=batSide(),dot=(x,z,r=2.6)=>'<circle cx="'+(-m*x/68.75*25+28).toFixed(1)+'" cy="'+(-z/68.75*25+28).toFixed(1)+'" r="'+r+'" fill="#ffd25e" stroke="none"/>'
 const men=[...[[1.96,16.35],[3.65,15.8]].slice(0,plan.slips),...plan.at.map(([a,d])=>{const p=pos(a,d);return [p.x,p.z]})]
 return '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26.5" fill="#0f131880" stroke="#fffc"/><circle cx="28" cy="28" r="11" fill="none" stroke="#fff6"/><rect x="26.6" y="23.5" width="2.8" height="9" rx="1" fill="#fffc" stroke="none"/>'+men.map(m=>dot(...m)).join('')+'</svg>'
}
function closeFields(){$('fieldList').hidden=true;$('dock').hidden=false}
$('fieldset').onclick=()=>{if(phase!=='ready'||paused)return;$('fieldList').innerHTML=fields.map((f,i)=>'<button data-field="'+i+'" aria-pressed="'+(i===fieldPick)+'">'+fieldMap(f)+'<span>'+f.name+'</span></button>').join('');$('fieldList').hidden=false;$('dock').hidden=true;sound('tap')}
$('fieldList').onclick=e=>{const b=e.target.closest('button');if(!b)return;fieldPick=+b.dataset.field;arrange(false);closeFields();sound('tap')}
// Pitch, weather and time on the first screen: an icon, its name, and what it does.
const marks={
 pitch:'<path d="M8 3h8l4 18H4zM8 7h8M6 16h12"/>',
 sky:['<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>','<path d="M7 18.5a4 4 0 0 1 .3-8 5.2 5.2 0 0 1 10 1.2 3.4 3.4 0 0 1 .2 6.8z"/>','<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>','<path d="M12 3.5q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11zM9.5 15a2.6 2.6 0 0 0 2.5 2.5"/>','<path d="M7 14a4 4 0 0 1 .3-8 5.2 5.2 0 0 1 10 1.2A3.4 3.4 0 0 1 17.5 14zM8 17l-1 3.5M12.5 17l-1 3.5M17 17l-1 3.5"/>'],
 time:['<circle cx="12" cy="12" r="4.5" fill="currentColor"/>','<path d="M3 17h18M6.5 17a5.5 5.5 0 0 1 11 0M12 5v3M4.5 9.5l2 1.5M19.5 9.5l-2 1.5M7 21h10"/>','<path d="M19.5 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9.5 10z"/>']
}
function showConditions(){
 const cell=(d,name,note)=>'<div><svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg><b>'+name+'</b><small>'+note+'</small></div>',p=pitches[surfaceType],w=skies[weather]
 $('sky').innerHTML=cell(marks.pitch,p.name,p.note)+cell(marks.sky[weather],w.name,w.note)+cell(marks.time[dayTime],times[dayTime].name,dewy()?'dew: ball skids':dayTime===2?'under lights':'red ball')
 // The arrow points the way the wind blows, as you see it from behind the bowler.
 $('wind').hidden=weather!==2;$('wind').innerHTML='<svg viewBox="0 0 24 24" style="transform:rotate('+round(Math.atan2(-wind.x,wind.z)/rad)+'deg)"><path d="M12 21V4M6 10l6-6 6 6"/></svg>Wind'
}
function reset(){
 closeFields()
 drawSides();drawKits();attack.forEach((a,i)=>a.who=bowlers[i]);card={bat:{},bowl:{}}
 drawConditions()
 const inHand=[2,3,4,4,5,5,6,6,7,8][pick(10)]
 outs=10-inHand;balls=oversLeft*6;target=148+pick(66)
 score=opening=target-max(7,round((par[inHand-2]+pick(13)-6)*pitches[surfaceType].runs*squeeze()))
 remaining=[1,2,1].sort(()=>Math.random()-.5);active=-1
 // How long each man has been in: a set batter, or one who has just walked out.
 const been=(b,rate)=>({r:round(b*between(rate-.25,rate+.3)),b})
 const order=batters.slice(),set=order.splice(pick(10-inHand+1),1)[0],fresh=order.slice(9-inHand+0,11)
 const a={...set,...been(12+pick(32),1.45)},z={...fresh[0],...been(pick(4)?3+pick(18):0,1.2)}
 ;[striker,partner]=pick(3)?[a,z]:[z,a]
 bench=fresh.slice(1);fieldPick=1;excite=0;tally=[]
 history=[];mode=1;paused=false;shot=null;arrange()
 dressPitch();dressBatters();active=-1;dressFielders();choose()
}
function choose(){
 aimSpot.visible=landMark.visible=false
 phase='choose';shot=null;elapsed=0;overStart=history.length;feed=[]
 document.body.classList.remove('live','replaying','joy','final')
 document.body.classList.add('selecting')
 $('result').className='';$('review').innerHTML=''
 $('brief').hidden=false
 $('situation').innerHTML='Defend <em>'+(target-score)+'</em> off <em>'+balls+'</em>'
 $('sides').innerHTML=shirtIcon(kits.bowl)+'<b>'+bowlingSide()+'</b><i>v</i>'+shirtIcon(kits.bat)+'<b>'+battingSide()+'</b>'
 $('gear').hidden=$('reroll').hidden=!!history.length
 cover=performance.now();crowd(true);$('target').textContent=score+'/'+outs+'  ·  Target '+target+'  ·  '+(10-outs)+' wicket'+(outs===9?'':'s')+' left'
 showConditions()
 $('overNum').textContent='Over '+(21-oversLeft+history.length/6)+' of 20'
 $('summary').textContent=history.length?current().who.name+'  •  '+figures(history.slice(-6)):''
 for(let [i,b] of Array.from($('options').children).entries()){
  let lock=active===i,quota=remaining[i],a=attack[i]
  b.disabled=(lock||!quota)&&remaining.some((q,j)=>q&&j!==active)||!quota
  b.querySelector('b').textContent=a.who.name;b.querySelector('small').textContent=(a.who.arm<0?'Left-arm '+a.name.toLowerCase():a.name)+' · '+a.low+'–'+a.high+' km/h'
  b.querySelector('span').textContent=!quota?'Used up':lock?'Resting':quota+(quota===1?' over':' overs')
 }
}
function pickBowler(i){
 if(phase!=='choose'||paused||!remaining[i]||i===active&&remaining.some((q,j)=>q&&j!==active))return
 active=i;remaining[i]--;around=false;facing=batSide()
 const a=current()
 selection={x:.16,L:5.95,swing:1,speed:a.stock}
 const slider=$('speed')
 slider.min=a.low;slider.max=a.high;slider.value=a.stock
 dressFielders();$('bowler').textContent=a.who.name
 $('brief').hidden=true;document.body.classList.remove('selecting')
 sound('tap');next()
}
Array.from($('options').children).forEach((b,i)=>b.onclick=()=>pickBowler(i))
$('reroll').onclick=()=>{if(phase==='choose'&&!paused)reset()}
function figures(log){
 const runs=log.reduce((r,b)=>r+(Number(b.result)||0),0),wk=log.filter(b=>b.result==='W').length
 return runs+' run'+(runs===1?'':'s')+', '+wk+' wkt'+(wk===1?'':'s')
}
function poseHitter(k){hitter.position.set(batSide()*(-.33+stance.lean*.245*k),0,9.16-stance.depth*.30*k)}
function resetPlayers(){
 for(const p of players){p.moving=p.hidden=false;p.joy=0;p.reach=null;p.dive=0;p.destination=null;p.heading=0;p.snap=true}
 const s=laneSide();// the runner and the umpire keep out of his way
 bowler.position.set(s,0,bowlerZ(0));poseHitter(1)
 runner.position.set(-1.47*s,0,-9.3);ump.position.x=-.25*s;keeper.position.set(.39*batSide(),0,16.9)
 field.forEach(f=>f.position.copy(f.base))
}
const sayOff=()=>{$('timing').className=''}
function next(){
 phase='ready';elapsed=0;shot=null
 // A left-hander after a right-hander: the field changes over. A spinner keeps the same spin, a quick keeps the same swing.
 if(facing!==batSide()){facing=batSide();if(active===0)selection.swing*=-1}
 arrange()
 $('dock').inert=false
 document.body.classList.remove('live','replaying','joy');$('result').className=''
 document.body.classList.toggle('final',balls<=6)
 stance=readBatter();dust.length=0;sayOff();landMark.visible=false;aimSpot.visible=true;excite=0;view.style.transform=''
 resetPlayers();resetCam();dressBatters();pitchMark.visible=false;drawBeam(null)
 hud();updateChoice();mood(balls<=6?.034:.02)
}
function hud(){
 $('total').textContent=score+'/'+outs;$('overs').textContent=(20-oversLeft+floor(history.length/6))+'.'+(history.length%6)
 $('need').textContent=max(0,target-score);$('left').textContent=balls
 for(let [id,b] of [['striker',striker],['partner',partner]])$(id).innerHTML=b.name+(id==='striker'?'*':'')+' <b>'+b.r+'</b> <small>'+b.b+'</small>'
 $('batKit').innerHTML=shirtIcon(kits.bat)
 const bowled=history.length-overStart
 $('over').innerHTML=feed.map(x=>'<i class="'+(x==='W'?'out':x==='wd'?'wd':x>=4?'big':'')+'">'+(x===0?'•':x)+'</i>').join('')
  +Array.from({length:max(0,6-bowled)},(_,i)=>'<i class="'+(i?'':'current')+'"></i>').join('')
}
function updateChoice(){
 $('km').textContent=selection.speed
 for(const b of document.querySelectorAll('[data-swing]')){const w=+b.dataset.swing,on=w*batSide()===selection.swing,label=swingName(w);b.lastChild.textContent=label;b.setAttribute('aria-label',label);b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)}
 $('side').lastChild.textContent=around?'Around':'Over';$('side').setAttribute('aria-label','Bowling '+(around?'around':'over')+' the wicket. Tap to change.')
 placeAim();render()
}
$('side').onclick=()=>{if(phase!=='ready'||paused)return
 const was=handX();around=!around;sound('tap')
 // From the other side the ball comes at another angle. Move the spot so that it still reaches him on the same line.
 selection.x=clamp(selection.x+batSide()*(handX()-was)*selection.L/17.94,-.80,1.10)
 resetPlayers();resetCam();updateChoice()}
// Aim by touching the pitch. A small word beside the spot names the length while you move it.
let spotTimer=0
function aimAt(x,L){
 if(phase!=='ready'||paused)return
 closeFields()
 selection.x=clamp(x,-.80,1.10);selection.L=clamp(L,.20,9.4);updateChoice()
 const q=project(batSide()*selection.x,0,8.6-selection.L),e=$('spot');e.textContent=lengths[lenOf(selection.L)]+' · '+lines[lineOf(selection.x)]
 e.style.left=clamp(q.x,78,W-78)+'px';e.style.top=q.y-58+'px';e.className='show';clearTimeout(spotTimer);spotTimer=setTimeout(()=>e.className='',900)
}
let aiming=false
function aimFrom(e,first){const g=groundAt(e.clientX,e.clientY);if(!g)return false;const L=8.6-g.z;if(first&&(abs(g.x)>1.9||L<-1.6||L>11.5))return false;aimAt(batSide()*g.x,L);return true}
view.addEventListener('pointerdown',e=>{if(phase==='ready'&&!paused&&aimFrom(e,true)){aiming=true;try{view.setPointerCapture(e.pointerId)}catch{}}})
view.addEventListener('pointermove',e=>{if(aiming)aimFrom(e)})
for(const n of ['pointerup','pointercancel'])view.addEventListener(n,()=>{aiming=false})
for(const b of document.querySelectorAll('[data-swing]'))b.onclick=()=>{
 if(phase!=='ready'||paused)return
 selection.swing=+b.dataset.swing*batSide()||0;updateChoice()
}
$('speed').oninput=e=>{if(phase==='ready'&&!paused){selection.speed=+e.target.value;updateChoice()}}
function play(){
 if(phase!=='ready'||paused)return
 sound('tap');closeFields()
 shot={release:releases[active],contact:releases[active]+.9,duration:1,batSpeed:20,impact:new V(0,.6,8.6),across:0,offset:0,batter:striker,from:clamp(elapsed/.95),tap:null}
 phase='live';elapsed=0;lastFrame=performance.now()
 document.body.classList.add('live');$('play').blur();$('spot').className='';placeAim()
 $('dock').inert=true
 mood(balls<=6?.075:.045)
 if(taught<3)say('Tap when the hand is in the ring','',0)
}
let taught=0,sayTimer=0
try{taught=+localStorage.getItem('finisher.taught')||0}catch{}
function say(text,cls,ms){
 clearTimeout(sayTimer);const e=$('timing');e.textContent=text;e.className='show '+cls
 if(ms)sayTimer=setTimeout(()=>e.className='',ms)
}
function tapNow(){
 if(phase==='live'&&!shot.decided){
  const at=min(shot.release,elapsed+min(.04,(performance.now()-lastFrame)*.001*slowTap))
  if(shot.tap===null&&at>shot.release-.40){shot.tap=at;sound('tap')}
  return true
 }
 if((phase==='joy'||phase==='replay')&&elapsed>.45){phase==='joy'?afterJoy():finishReplay();return true}
}
function letGo(){
 const tapped=shot.tap!==null
 commit()
 shot=decide()
 const ms=shot.late
 say(shot.perfect?'Perfect':!tapped?'No tap':ms<0?'Early':'Late',shot.perfect?'good':'',620)
 if(tapped&&taught<3){taught++;try{localStorage.setItem('finisher.taught',taught)}catch{}}
 sound('release')
}
addEventListener('pointerdown',e=>{if(!paused&&!e.target.closest?.('#settings,#skip,dialog,#play,#fieldList'))tapNow()})
$('play').onclick=play
function settle(){
 if(shot.scored)return
 shot.scored=true
 const {run,wicket,why,plan}=shot
 phase='result';elapsed=0;score+=run
 // Only balls bowled in the game count for a person, not the score he started with.
 const me=card.bowl[current().who.id]||=[0,0,0],him=card.bat[striker.id]||=[0,0,0]
 me[1]+=run;if(!shot.wide){me[0]++;him[0]+=run;him[1]++}if(wicket){me[2]++;him[2]=1}
 study({s:plan.swing+1,l:plan.len,n:plan.line,p:paceBin(plan.speed,active),b:active,o:history.length%6,r:wicket?3:shot.wide?1:resultKind(run),u:Math.sign(stance.shown.lean),d:Math.sign(stance.shown.depth)})
 tally.push([stance.guess.s===plan.swing+1,stance.guess.l===plan.len])
 if(shot.wide)feed.push('wd')
 else{
  balls--;striker.r+=run;striker.b++
  history.push({...plan,result:wicket?'W':run,dismissal:wicket});feed.push(wicket?'W':run)
 }
 if(wicket){
  outs++
  if(outs<10)striker={...bench.shift(),r:0,b:0}
 }
 if(run%2&&!shot.wide)[striker,partner]=[partner,striker]
 if(!shot.wide&&balls&&balls%6===0&&outs<10&&score<target)[striker,partner]=[partner,striker]
 hud()
 document.body.classList.remove('replaying')
 let banner=$('result')
 banner.firstChild.textContent=wicket?wicket.toUpperCase()+'!':shot.wide?'WIDE':['DOT BALL','SINGLE','TWO','','FOUR','','SIX'][run]
 banner.firstChild.style.color=wicket||!run?'var(--lime)':'#fff'
 banner.lastChild.textContent=why;banner.className='show'
 if(!wicket)sound(run>=4?'cheer':'clap')
 if(run>=4||wicket)excite=1
 if(!balls||outs===10||score>=target){
  records=[...records,history].slice(-40);if(score!==target-1)adjust(score<target-1)
  keepResult(score<target-1?1:score===target-1?.5:0,card)
  try{localStorage.setItem('finisher.streak',streak);localStorage.setItem('finisher.level',level)}catch{}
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
 paused=true;audioCtx?.suspend();const menu=$('menu'),win=score<target-1,tie=score===target-1
 $('label').textContent=done?battingSide()+'  '+score+'/'+outs+'  ·  Target '+target:bowlingSide()+' bowling'
 menu.querySelector('h1').textContent=done?(tie?'Match tied':win?'You held them':battingSide()+' win'):'Time out'
 let n=win?target-1-score:10-outs,unit=win?'run':'wicket'
 const line=tie?'Both sides finished on '+score+'.':(win?bowlingSide():battingSide())+' win by '+n+' '+unit+(n===1?'':'s')+'.'
 let seq=''
 for(let j=0;j<history.length;j+=6){
  const log=history.slice(j,j+6)
  seq+='<div class="log"><strong>'+(21-oversLeft+j/6)+'  '+attack[log[0].bowler].who.name+'</strong><div>'+log.map(b=>'<i class="'+(b.result==='W'?'out':'')+'">'+(b.result===0?'•':b.result)+'</i>').join('')+'</div><b>'+figures(log)+'</b></div>'
 }
 $('details').innerHTML=done?'<p>'+line+'</p>'+seq+'<div class="eyebrow">How well they read you</div>'+report():
 '<p><b>'+max(0,target-score)+' to defend off '+balls+'.</b> '+conditions()+'.</p><p><b>Touch the pitch</b> to choose where the ball should land. Pick the movement and pace, then Bowl. <b>Over / Around</b> changes the side of the stumps you bowl from.</p><p><b>Tap again</b> when the bowling hand is in the ring. Early lands too full, late lands too short.</p><p>Watch the batter’s body before you choose. Tap the small ground to change the field.</p>'
 $('resume').textContent=done?'New match':'Resume';$('again').hidden=done
 if(!menu.open)menu.showModal()
}
function closeMenu(restart){
 $('menu').close();paused=false;if(!muted)audioCtx?.resume();lastFrame=performance.now()
 if(restart||phase==='end'){ $('dock').inert=false;reset();sync() }
}
$('menu').oncancel=e=>{e.preventDefault();closeMenu(false)}
$('pause').onclick=()=>modal(false);$('resume').onclick=()=>closeMenu(false);$('again').onclick=()=>closeMenu(true)
addEventListener('keydown',e=>{
 if(paused||phase==='choose')return
 const step={ArrowUp:[0,-.35],ArrowDown:[0,.35],ArrowLeft:[.06,0],ArrowRight:[-.06,0]}[e.key]
 if(step&&phase==='ready'&&e.target.id!=='speed'){e.preventDefault();aimAt(selection.x+batSide()*step[0],selection.L+step[1]);return}
 if(e.key==='Escape'){modal(false);return}
 if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!tapNow())play()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['live','replay','joy'].includes(phase)&&!paused)modal(false)})

// A short wooden impact and a filtered crowd swell, synthesized locally.
let audioCtx,master,noiseBuffer
let bed
function mood(v){
 if(!audioCtx)return
 if(!bed){
  const s=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter();bed=audioCtx.createGain();bed.gain.value=0
  s.buffer=noiseBuffer;s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.5
  s.connect(f).connect(bed).connect(master);s.start()
 }
 bed.gain.setTargetAtTime(v,audioCtx.currentTime,.5)
}
function tone(type,from,to,vol,len,wait=0){
 if(muted||!audioCtx)return
 const t=audioCtx.currentTime+wait,o=audioCtx.createOscillator(),g=audioCtx.createGain()
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(master);o.start(t);o.stop(t+len+.02)
}
const buzz=p=>{if(!muted)try{navigator.vibrate?.(p)}catch{}}
function sound(event){
 if(muted||!window.AudioContext)return
 if(!audioCtx){
  audioCtx=new AudioContext();master=audioCtx.createGain();master.connect(audioCtx.destination)
  noiseBuffer=audioCtx.createBuffer(1,3*audioCtx.sampleRate,audioCtx.sampleRate)
  let data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rnd()*2-1
 }
 if(audioCtx.state==='suspended')audioCtx.resume()
 let t=audioCtx.currentTime
 let [freq,vol,length]=({edge:[2040,.36,.095],turf:[310,.11,.11],tap:[440,.025,.08],hit:[1150,.68,.16],bounce:[295,.24,.13],wicket:[2700,.47,.19],cheer:[980,.23,2.5],roar:[820,.62,3.6],roar2:[1500,.26,2.8],step:[190,.10,.06],release:[1900,.06,.12],clap:[700,.09,1.1]})[event]
 let source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),env=audioCtx.createGain()
 source.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=length<1?.65:1.56
 source.connect(filter).connect(env).connect(master)
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+(length>1?.19:.004));env.gain.exponentialRampToValueAtTime(.0001,t+length)
 source.start(t);source.stop(t+length)
 if(event==='wicket'){[980,1310,760,1120].forEach((f,i)=>tone('triangle',f,f*.6,.3-.05*i,.13,i*.045));tone('sine',150,48,.55,.3);buzz([45,30,110])}
 if(event==='hit')tone('sine',190,70,.4,.12)
 if(event==='hit'||event==='wicket'){
  let wood=audioCtx.createOscillator(),g=audioCtx.createGain();wood.frequency.value=event==='hit'?410:740;wood.frequency.exponentialRampToValueAtTime(115,t+.08);g.gain.value=.33;g.gain.exponentialRampToValueAtTime(.001,t+.105)
  wood.connect(g).connect(master);wood.start();wood.stop(t+.11)
 }
}
$('audio').onclick=()=>{
 muted=!muted;if(master)master.gain.value=muted?0:1
 buzz(0);$('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')
 $('audio').setAttribute('aria-label',muted?'Enable sound':'Mute sound');sound('tap')
}

let freeze=0,jolt=0,lastFlight=0
function ring(s,t){
 c.clearRect(0,0,W,H)
 const rel=t-s.release;if(rel<-.62||rel>0||s.decided)return
 const q=project(handX()+armOf()*.06,2.02,-9.34),k=clamp((-tapLead-rel)/.55),r=max(17,q.s*.19),on=abs(rel+tapLead)<.024
 c.globalAlpha=clamp((rel+.62)/.12);c.lineWidth=on?4.5:2.4;c.strokeStyle=on?'#ffcc54':'#fff';c.beginPath();c.arc(q.x,q.y,r,0,tau);c.stroke()
 if(rel<-tapLead){c.globalAlpha*=.8;c.lineWidth=2.2;c.strokeStyle='#ffcc54';c.beginPath();c.arc(q.x,q.y,r*(1+2.3*k),0,tau);c.stroke()}
 c.globalAlpha=1
}
function moveField(s,at){
 const f=s.fielder||s.pursuit
 if(!f)return
 const dest=s.path.at(-1),p=f.p
 const distance=hypot(dest.x-f.start.x,dest.z-f.start.z)
 const reach=runReach(at)*(p===bowler?.75:1)
 if(p!==bowler||at>.21){
  p.position.lerpVectors(f.start,dest,clamp(reach/max(.001,distance)));p.position.y=0
  p.moving=distance>reach+.15&&reach>.02
  p.destination=dest
 }
 if(s.fielder&&at>=s.time-.22){
  p.reach=dest;p.moving=false
  if(p.slot)p.dive=ease(clamp((at-s.time+.22)/.22))
 }
}
function follow(s,v){
 const a=s.a*rad,dist=hypot(v.x-s.impact.x,v.z-s.impact.z),back=clamp(20-dist*.2,9,14)
 setCamera(v.x-sin(a)*back,3.2+max(0,v.y-2)*.86,v.z+cos(a)*back,a,.34+.16*clamp(v.y/5),portrait?.82:.98)
}
function render(){
 if(phase!=='ready')return
 poseHitter(ease(clamp(elapsed/.95)))
 for(const f of field)f.position.lerp(f.base,.16)
 bowler.hidden=ump.hidden=runner.hidden=true;showBall(null);show(0,0,hitter.position,7)
}
function bowlerZ(t){const rel=t-releases[active],v=paceV(),T0=releases[active]-.55;return rel<-.55?Z0+bodyZ[0][1][0]-(runOut(T0,v)-runOut(t,v)):Z0+track(bodyZ,rel)[0]}
const runCam=t=>{const z=min(bowlerZ(t),Z0-.1);const s=laneSide();return portrait?[s*1.75,2.35,z-6.3,PI+s*.07,.345,1.02]:[s*2.35,2.2,z-5.9,PI+s*.10,.30,1.25]}
function flight(t){
 const s=shot,m=batSide(),cross=m!==laneSide(),after=t-s.contact,ratio=clamp(after/s.duration),smash=s.wicket==='Bowled'?after-s.duration:-1
 const u=clamp((t-s.release)/1.64,0,s.incoming||1),at=s.time*ratio,v=ball.position
 const placeAt=(a,b)=>{const o=new V();return a<0?incomingPosition(s,max(0,b),o):sample(s,max(0,a),o)}
 if(t<s.release){commit(ease(clamp((t-s.release+.62)/.5)));poseHitter(min(1,(s.from||0)+t/.6));const beat=floor((runOut(t,paceV())/strideLen(paceV()))*2);if(t<s.release-.3&&beat!==s.beat){s.beat=beat;sound('step')}}
 const quick=(s.edge||s.miss)||s.fielder?.p.slot||s.fielder?.p===keeper
 let focus=hitter.position,size=8
 if(t<s.release){setCamera(...runCam(t));bowler.hidden=runner.hidden=ump.hidden=hitter.hidden=false;focus=new V(bowler.position.x,0,bowlerZ(t)+2);size=10}
 else if(after<(quick?.20:.50)||s.padHit||s.wicket==='Bowled'){
  const f=ease(clamp((t-s.release)/.85)),[x,y,z,ya,lev,zoom]=runCam(s.release),close=s.wicket==='Bowled'&&after>0?ease(clamp(after/(s.duration+.12))):0
  const g=cross?ease(clamp((f-.42)/.58)):f// pass the bowler on his own side first
  const X=lerp(x,m*home.x,g),Y=lerp(y,home.y,f)+.55*sin(PI*f),Z=lerp(z,home.z,f)
  setCamera(lerp(X,m*2.55,close),lerp(Y,1.20,close),lerp(Z,5.05,close),lerp(lerp(ya,PI+m*homeAngle(),g),PI+m*(portrait?.56:.50),close),lerp(lerp(lev,portrait?.37:.30,f),portrait?.42:.38,close),lerp(lerp(zoom,homeZoom()*(portrait?1.06:1.08),f),portrait?.88:1.16,close))
  focus=new V(0,0,lerp(-7,9,f));size=lerp(11,6,f)
  if(f>=1)bowler.hidden=ump.hidden=runner.hidden=true
 }else if((s.edge||s.miss)&&v.z<18||s.fielder?.p.slot||s.fielder?.p===keeper){
  setCamera(v.x*.8+m*.25,1.5,9.9,PI,.36,portrait?.95:1.3);hitter.hidden=true;focus=new V(m*1.5,0,15.5)
 }else{bowler.hidden=runner.hidden=ump.hidden=hitter.hidden=false;follow(s,v);focus=v;size=13}
 if(u>=s.first&&!s.bounced){s.bounced=true;sound('bounce');landMark.visible=true;landMark.position.x=s.pitch.x;landMark.position.z=s.pitch.z;puff(s.pitch,surfaceType===4?22:surfaceType===2?15:slippery()?5:9,pitches[surfaceType].dust,.9,.8)}
 if(after>=0){
  if(!s.struck){s.struck=true;if(!s.miss){sound(s.edge?'edge':'hit');if(!s.edge&&s.exitSpeed>20){freeze=.055;jolt=s.exitSpeed>30?1:.6;buzz(s.exitSpeed>30?35:18)}}else if(s.padHit)sound('bounce')}
  if(s.events.length&&at>=s.events[0]&&!s.landed){s.landed=true;sound('turf')}
  moveField(s,at)
  if((s.run===1||s.run===2)&&!s.wide&&after>.50){
   const progress=clamp((at-.5)/2.8,0,s.run),travel=1-abs(progress-1),out=progress<1
   const w=laneSide();hitter.position.set(lerp(-.33*m,-1.53*w,clamp(travel*5)),0,9.16-18.46*travel);runner.position.set(w*(-1.47+clamp(travel*4)*2.5),0,-9.3+18.46*travel)
   runner.moving=hitter.moving=true;hitter.heading=out?PI:0;runner.heading=out?0:PI
  }
 }
 if(smash>=0&&!s.smashed){s.smashed=true;sound('wicket');sound('roar');sound('roar2');freeze=.13;jolt=1.7;excite=1;puff(new V(0,.2,10.06),14,'#d6bd8e',1.3,1.3)}
 if(s.run>=4&&!s.wicket&&ratio>.72&&!s.roared){s.roared=true;sound('cheer');excite=1}
 drawDust(clamp(t-lastFlight,0,.05));lastFlight=t
 // Place the ball. Until the release it lives in his fingers.
 if(t<s.release){}
 else{
  if(after<0)incomingPosition(s,u,v);else sample(s,at,v)
  if(!s.gap)s.gap=(bowler.hand||s.origin).clone().sub(s.origin)
  v.addScaledVector(s.gap,max(0,1-(t-s.release)/.20))
  if(smash>0){const f=min(smash,.9);v.x+=m*f;v.z+=f*1.8;v.y=max(radius,v.y+f*1.6-4.9*f*f)}
  showBall(v.clone(),smash>0||t-s.release<.12?null:i=>after<0?placeAt(-1,u-i*.0042):at-i*.004>0?placeAt(at-i*.004):placeAt(-1,s.incoming-(i*.004-at)),t)
 }
 show(t,max(0,smash),focus,size)
 ring(s,t)
}
let mates=[]
function startJoy(){
 aimSpot.visible=landMark.visible=false
 settle();phase='joy';elapsed=0;resetPlayers()
 document.body.classList.remove('replaying');document.body.classList.add('joy')
 if(shot.wicket!=='Bowled'){sound('roar');sound('roar2');buzz([30,40,90])}
 const hero=shot.wicket==='Caught'&&!field.includes(shot.fielder.p)?null:shot.fielder?.p
 mates=[...(hero&&hero!==bowler?[hero]:[]),...field.filter(f=>f!==hero)].slice(0,4)
 mates.forEach((m,i)=>{m.joy=2+i*.9;m.slot=null;m.reach=null;m.dive=0})
 c.clearRect(0,0,W,H);drawBeam(null);pitchMark.visible=false
 bowler.joy=1
}
function celebrate(t){
 const run=ease(clamp(t/.85))
 setCamera(lerp(-.7,.45,ease(clamp(t/2.5))),1.45,-2.2-.12*t,0,portrait?.40:.36,portrait?1.02*(1+.05*t):1.34*(1+.04*t))
 bowler.position.set(.02,0,lerp(-11,-6.6,run));bowler.moving=t<.72
 const spots=[[-.98,-7.2],[1.02,-7.35],[-1.75,-8.2],[1.85,-8.3]]
 mates.forEach((m,i)=>{const k=ease(clamp((t-.05-.1*i)/.95)),[x,z]=spots[i];m.aim=new V(x,0,z);m.position.set(lerp(x*4.2,x,k),0,lerp(z-4,z,k));m.moving=k<.96;m.joyFace=x<0?.45:-.45})
 runner.hidden=hitter.hidden=ump.hidden=keeper.hidden=true;bowler.hidden=false;bowler.reach=null
 for(const p of [bowler,...mates])p.fig.face.userData.u.uMouth.value=ease(clamp((t-.1)/.3))
 showBall(null);drawDust(.016);show(t+.001,0,new V(0,0,-7),6)
}
function afterJoy(){
 if(phase!=='joy')return
 arrange();for(const p of [bowler,...field])p.fig.face.userData.u.uMouth.value=0
 $('result').className='';document.body.classList.remove('joy')
 if(shot.padHit||shot.replayed)advance();else startReplay()
}
function advance(){
 if(!balls||outs===10||score>=target){phase='end';document.body.classList.remove('replaying','joy','final');view.style.transform='';modal(true)}
 else if(balls%6===0&&!shot.wide)choose()
 else next()
}
function startReplay(){
 aimSpot.visible=landMark.visible=false
 const s=shot
 phase='replay';elapsed=0;resetPlayers();s.replayed=true
 s.replayLength=s.padHit?3.2:s.wicket==='Bowled'?3.1:2.4
 document.body.classList.add('replaying')
 $('cameraLabel').textContent=s.padHit?'Ball tracking':s.wicket==='Bowled'?'Stump cam · Slow motion':s.fielder?.p.slot?'Slip cam · Slow motion':'Catch cam · Slow motion'
 $('review').innerHTML=''
 sound('clap')
}
function replay(t){
 const s=shot,m=batSide(),dest=s.path.at(-1),v=new V()
 runner.hidden=ump.hidden=bowler.hidden=false
 if(s.padHit){
  // Ball tracking: from behind the bowler's stumps, batter taken away.
  setCamera(m*.10,1.75,1.2-.5*ease(clamp(t/2.4)),PI+m*.012,.30,portrait?1.32:1.72)
  hitter.hidden=bowler.hidden=runner.hidden=ump.hidden=true
  const time=1-(1-clamp(t/1.25))**2,n=44,line=[]
  for(let i=0;i<=n;i++){const q=incomingPosition(s,s.incoming*time*i/n,new V());if(!line.length||q.distanceTo(line.at(-1))>.05)line.push(q)}
  const full=t>1.25
  if(full)line.push(s.pad);else line.push(incomingPosition(s,s.incoming*time,new V()).addScaledVector(new V(0,0,.001),1))
  if(s.incoming*time>=s.first&&!s.toss){pitchMark.visible=true;pitchMark.position.set(s.pitch.x,.012,s.pitch.z)}
  if(full)v.lerpVectors(s.pad,s.stump,clamp((t-1.25)/.63));else v.copy(line.at(-1))
  drawBeam(line,full?[s.pad,v.clone()]:null);showBall(v,null,t)
  const entries=[['PITCHING',s.toss?'Full toss':s.pitched?m*s.pitch.x>.114?'Outside off':'In line':'Outside leg'],['IMPACT',s.inLine?'In line':'Outside'],['WICKETS',s.hitting?'Hitting':'Missing']]
  const step=t<.72?0:t<1.25?1:t<1.89?2:3
  if(step!==s.stage){s.stage=step;$('review').innerHTML=entries.slice(0,step).map(([label,value])=>'<span>'+label+'<b>'+value+'</b></span>').join('');if(step)sound('tap')}
  show(0,0,new V(0,0,8),6)
 }else if(s.wicket==='Bowled'){
  // Low beside the stumps, very slow.
  const hit=1.36,k=clamp((t-.3)/1.06),push=ease(clamp(t/3.1))
  setCamera(m*lerp(1.75,1.45,push),lerp(.78,.62,push),lerp(12.7,12.45,push),-.60*m,.40,portrait?.98:1.30)
  if(t<.78)incomingPosition(s,max(0,s.incoming-.085*(1-clamp(t/.78))),v);else sample(s,s.time*clamp((t-.78)/.58),v)
  const b=t>hit?(t-hit)*.46:0
  if(b>0){if(!s.crack){sound('wicket');s.crack=true;puff(new V(0,.2,10.06),14,'#d6bd8e',.8,.8)}v.x+=m*b;v.z+=b*1.8;v.y=max(radius,v.y+b*1.6-4.9*b*b)}
  showBall(v,null,t*.4);drawDust(.008);show(s.contact+(t<hit?(k-.74)*.30*1:s.duration+b)-(t<hit?0:0),b,new V(0,0,10),5)
 }else{
  const f=s.fielder.p,progress=clamp(t/1.78),at=s.time*lerp(max(0,1-.62/s.time),1,progress)
  sample(s,at,v)
  if(f.slot||f===keeper)setCamera(lerp(f.base?.x??0,dest.x,.5)+.5,1.15,dest.z-4.3,PI+.10,.36,portrait?1.0:1.36),hitter.hidden=true
  else{const a=s.a*rad,r=4.6;setCamera(dest.x-sin(a)*r+cos(a)*.6,1.35,dest.z+cos(a)*r+sin(a)*.6,a-.12,dest.y>1.5?.42:.36,portrait?.95:1.25);if(f===bowler)runner.hidden=ump.hidden=true}
  moveField(s,at);const held=progress>=1&&f.fig;showBall(v.clone(),null,t*.5);show(s.contact+.46+at,0,new V(dest.x,0,dest.z),6)
  if(t>=1.78&&!s.snapped){s.snapped=true;sound('clap')}
 }
}
function finishReplay(){
 if(phase!=='replay')return
 $('review').innerHTML=''
 if(shot.padHit){if(shot.wicket)startJoy();else settle()}
 else advance()
}
$('skip').onclick=finishReplay
let lastRender=0
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||paused&&phase!=='choose'||phase==='end')return
 if(phase==='choose'){if(now-lastRender>=30&&!$('menu').open){lastRender=now;coverShot()}return}
 const clock=performance.now(),raw=clamp((clock-lastFrame)*.001,0,.1)
 if(jolt>.01){
  jolt*=Math.exp(-raw*7.5)
  view.style.transform=calm?'':'translate('+(sin(clock*.09)*7*jolt)+'px,'+(cos(clock*.113)*6*jolt)+'px) scale('+(1+.022*jolt)+')'
 }else if(jolt){jolt=0;view.style.transform=''}
 if(phase==='ready'){
  if(now-lastRender<28)return
  lastRender=now;lastFrame=clock;elapsed+=raw;render();c.clearRect(0,0,W,H)
  if(balls<=6){pulse-=raw;if(pulse<=0){const near=clamp(1-abs((target-score)/balls-1.6)/2);pulse=1.05-.38*near;tone('sine',68,42,.5,.15);tone('sine',60,38,.36,.16,.19)}}
  return
 }
 lastFrame=clock;tuneQuality(raw)
 if(freeze>0){freeze-=raw;return}
 if(phase==='live'){
  const tail=shot.wicket==='Bowled'?1.2:shot.wicket?.35:shot.run>=4?.3:0
  const end=shot.contact+shot.duration
  const rel=elapsed-shot.release,nearBat=elapsed>shot.contact-.39&&elapsed<shot.contact+.1
  const slow=!shot.decided&&rel>-.30?slowTap:nearBat?.62:shot.smashed&&elapsed<end+.45?.55:1
  // Never let one long frame jump past a moment the eye must see.
  const key=[shot.release,shot.contact-.2,shot.contact,shot.contact+.08,end].find(v=>v>elapsed)
  elapsed=min(elapsed+raw*slow,key??Infinity)
  if(!shot.decided&&elapsed>=shot.release)letGo()
  flight(elapsed)
  if(shot.decided&&elapsed>=shot.contact+shot.duration+tail){
   if(shot.padHit)startReplay();else if(shot.wicket)startJoy();else settle()
  }
 }else if(phase==='joy'){
  elapsed+=raw;celebrate(elapsed);if(elapsed>=2.5)afterJoy()
 }else if(phase==='replay'){
  elapsed+=raw;replay(elapsed);if(elapsed>=shot.replayLength)finishReplay()
 }else if(phase==='result'){
  elapsed+=raw;if(elapsed>=1.3)advance()
 }
}
let pulse=0,slowFrames=0
// If the phone struggles, draw fewer pixels rather than fewer frames.
function tuneQuality(dt){slowFrames=dt>.027?slowFrames+1:max(0,slowFrames-.6);if(slowFrames>40&&quality>.55&&dt<.095){quality*=.82;slowFrames=0;gl.setPixelRatio(min(2,devicePixelRatio||1)*quality);D=gl.getPixelRatio();gl.setSize(W,H,false);if(quality<.7&&sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}}}
function coverShot(){
 const t=(performance.now()-cover)*.001,a=sin(t*.16)*.16
 if(!stance)stance={lean:0,depth:0,aggro:.4}
 elapsed=2;shot=null;hitter.hidden=false;hitter.moving=false;
 const m=batSide(),hx=-.33*m;hitter.position.set(hx,0,9.16)
 runner.hidden=bowler.hidden=ump.hidden=true;keeper.position.set(.39*m,0,16.9);keeper.hidden=false;for(const f of field)f.hidden=true
 const x=hx+m*sin(.55+a)*3.4,z=9.16-cos(.55+a)*3.4,at=PI+Math.atan2(x-hx,9.16-z)
 if(portrait)setCamera(x,1.32,z,at,.235,.80);else setCamera(x+.0,1.30,z,at-.36,.36,1.05)
 showBall(null);show(0,0,hitter.position,5)
}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
addEventListener('resize',()=>{resize();render()})
document.fonts?.load('20px Bar').then(()=>{worn={};dressBatters();dressFielders()})
resize();reset();document.body.classList.remove('loading');requestAnimationFrame(frame)
sync()
