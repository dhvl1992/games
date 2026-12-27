"use strict"
// ---------- drama: how big is this ball, and make it feel that big ----------
// Nothing here changes what happens to the ball. It only decides what you hear and see.

// Your chance to win. Fitted to 240 matches of this game: when it says 80%, about 8 in 10 were won.
let firstNeed=30
function chance(){
 const need=target-score,w=10-outs
 if(balls===18)firstNeed=need// how strong this chase began
 if(need<=0)return 0
 if(!balls||w<=0)return need===1?.5:1
 return 1/(1+Math.exp(-(.712*(need-.5-(1.306+.0194*firstNeed)*balls)/Math.sqrt(balls+.6)+4.41/w-2.40)))
}
// 0 calm, 1 the whole ground holds its breath. A close match near the end.
function heat(){
 const close=1-abs(2*chance()-1),late=1-balls/18
 return clamp(close*(.25+.95*late)+(balls<=6?.12:0))
}
const inRow=test=>{let n=0;for(let i=history.length-1;i>=0&&test(history[i]);i--)n++;return n}
const thisOver=test=>min(inRow(test),history.length-overStart)
const wasOut=h=>h.result==='W'&&h.dismissal!=='Run out'
// The line before a big ball. Empty for an ordinary one.
function bigBall(){
 const need=target-score
 if(thisOver(wasOut)===2)return ['Hat-trick ball',need+' to defend off '+balls]
 if(balls===1&&need<=7)return ['Last ball',need===1?'Scores level':need===2?'2 wins it. 1 ties it':'They need '+need]
 if(outs===9&&heat()>.3)return ['One wicket to win','They need '+need+' off '+balls]
 if(balls<=3&&heat()>.62)return [need+' off '+balls,'']
 if(balls===6&&heat()>.42)return ['Last over',need+' to defend']
 return null
}

// ---------- sounds of a crowd that cares ----------
// One clap by many hands: short pieces of the real applause, not quite together.
function clapTogether(vol){
 if(muted||!audioCtx||!buffers.claps)return
 const now=audioCtx.currentTime
 for(let i=0;i<9;i++){
  const s=audioCtx.createBufferSource(),g=audioCtx.createGain(),t=now+Math.random()*.022
  s.buffer=buffers.claps;s.playbackRate.value=between(.86,1.12)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*20,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+between(.09,.15))// the recording is quiet
  s.connect(g).connect(master);s.start(t,between(.3,1.6),.15)
 }
}
// A gasp: the crowd recording, dark and short, falling away.
function gasp(vol){
 if(muted||!audioCtx||!buffers.cheer)return
 const t=audioCtx.currentTime,s=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain()
 s.buffer=buffers.cheer;s.playbackRate.setValueAtTime(.92,t);s.playbackRate.linearRampToValueAtTime(.66,t+.9)
 f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(760,t);f.frequency.exponentialRampToValueAtTime(330,t+.9)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.10);g.gain.exponentialRampToValueAtTime(.0001,t+1.05)
 s.connect(f).connect(g).connect(master);s.start(t,.7,1.2)
}
// The dhol: a deep left hand and a sharp right one.
function dhol(bars,vol=.5,wait=0){
 if(muted||!audioCtx)return
 const step=.115
 for(let b=0;b<bars;b++)for(const [i,ch] of [...'D.ttD.t.DDt.D.tt'].entries()){
  if(ch==='.')continue
  const at=wait+(b*16+i)*step+Math.random()*.008,v=vol*(b===bars-1?1-i/22:1)
  if(ch==='D'){tone('sine',148,62,v,.24,at);tone('triangle',96,58,v*.45,.18,at)}
  stick(ch==='D'?900:2300,v*(ch==='D'?.28:.5),ch==='D'?.05:.06,at)
 }
}
function stick(freq,vol,len,wait){
 const t=audioCtx.currentTime+wait,s=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain()
 s.buffer=noiseBuffer;f.type='bandpass';f.frequency.value=freq;f.Q.value=2.2
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 s.connect(f).connect(g).connect(master);s.start(t,Math.random()*.5);s.stop(t+len+.02)
}
const heart=v=>{tone('sine',68,42,v,.15);tone('sine',60,38,v*.72,.16,.19)}

// ---------- the big word, at the very moment it happens ----------
let stampTimer=0
function stamp(word,small='',kind='good'){
 const e=$('stamp');clearTimeout(stampTimer)
 e.innerHTML='<b></b><span></span>';e.firstChild.textContent=word;e.lastChild.textContent=small
 e.className='';void e.offsetWidth;e.className='show '+kind
 stampTimer=setTimeout(()=>e.className='',1500)
}
const clearStamp=()=>{clearTimeout(stampTimer);$('stamp').className=''}

// ---------- one ball ----------
function dramaStart(s){s.heat=heat();s.clapAt=.12;s.fuss=s.heat>.32||thisOver(wasOut)>0||thisOver(h=>!h.result)>2}
// Clapping as he runs in, faster and faster. Then silence, and only a heart.
function dramaRunUp(s,t){
 if(!s.fuss)return
 const left=s.release-t
 if(left>.42&&t>=s.clapAt){
  const k=clamp(t/(s.release-.42));clapTogether((.10+.16*s.heat)*(.5+.5*k));s.clapAt=t+lerp(.40,.15,k)
 }
 if(left<=.36&&!s.held){s.held=true;ambience('hush');heart(.24+.12*s.heat)}
}
function dramaBall(s,t){
 const after=t-s.contact,ended=after-s.duration+1e-4
 if(s.told)return
 const tell=(...a)=>{s.told=true;stamp(...a)}
 if(s.wicket==='Bowled'){if(ended>=0){tell('Bowled!',s.batter.name);wicketNoise(.26)}}
 else if(s.wicket==='Stumped'){if(ended>=stumpTime3){tell('Stumped!',s.batter.name);wicketNoise(.26)}}
 else if(s.wicket==='Caught'){if(ended>=.05){tell('Caught!',s.batter.name);wicketNoise(.10)}}
 else if(s.wicket==='Run out'){tell('Run out!',s.dismissed.name);wicketNoise(.26)}
 else if(s.saved&&ended>=.05)tell('Saved!',s.tipped?'Two instead of six':'Two instead of four')
 else if(s.run===6&&ended>=0)tell('Six',carry(s)+' metres','bad')
 else if(s.run===4&&ended>=0)tell('Four','','bad')
 else if(!s.gasped&&!s.wicket&&!s.wide&&!s.run&&after>.16&&(s.edge||s.padHit||s.duck||s.miss&&nearStumps(s))){
  s.gasped=true;gasp(.5+.4*s.heat)
 }
}
// The crack of the stumps is heard alone first. Then everybody.
function wicketNoise(wait){
 clip('cheer',1,1,wait);clip('claps',.45,1,wait+.75);dhol(2,.34,wait+.45);buzz([30,40,90]);excite=1
}
const nearStumps=s=>{const v=incomingPosition(s,s.incoming,new V());return abs(v.x)<.42&&v.y<1.05}
// How far it would have flown: carry on from the rope down to the ground.
function carry(s){
 const b=sample(s,s.time,new V()),a=sample(s,s.time-.06,new V()),vx=(b.x-a.x)/.06,vy=(b.y-a.y)/.06,vz=(b.z-a.z)/.06
 const more=(vy+Math.sqrt(max(0,vy*vy+19.62*max(0,b.y))))/9.81
 return round(hypot(b.x+vx*more,b.z+vz*more-8.84))
}

// ---------- a breath before the balls that decide the match ----------
let momentAt=-1// one breath per ball, also after a wide
function startMoment(){
 const words=!compact&&balls!==momentAt&&bigBall()
 if(!words)return
 momentAt=balls;phase='moment';elapsed=0;$('dock').inert=true
 document.body.classList.add('moment');aimSpot.visible=false
 $('moment').innerHTML='<b></b><span></span>';$('moment').firstChild.textContent=words[0];$('moment').lastChild.textContent=words[1]
 ambience('hush');beatAt=.15;skyWas=sky.intensity;if(dayTime===2)sky.intensity*=1.7// floodlight on their faces
 lastFrame=performance.now()
}
let beatAt=0,skyWas=0
const momentLength=2.9
function moment(t){
 const cut=momentLength/2,m=batSide()
 for(const p of players)p.hidden=true
 bowler.fig.face.userData.u.uMouth.value=0;showBall(null)
 if(t>=beatAt){heart(.34);beatAt=t+lerp(.86,.58,heat())}
 if(t<cut){// him: gloves, bat, eyes behind the grille
  const k=t/cut,a=m*lerp(.42,.30,k),r=lerp(2.05,1.72,k),h=hitter.position,x=h.x+sin(a)*r,z=h.z-cos(a)*r
  poseHitter(1);hitter.hidden=false
  setCamera(x,1.42,z,Math.atan2(h.x-x,z-h.z),portrait?.40:.42,portrait?1.02:1.5)
 }else{// and you: ball in hand at the top of your mark
  const k=(t-cut)/cut,b=bowler.position,a=lerp(-.34,-.20,k),r=lerp(2.15,1.85,k),x=b.x+sin(a)*r,z=b.z+cos(a)*r
  bowler.hidden=false;if(bowler.hand)showBall(bowler.hand.clone().add(new V(0,.050,.045)),null,0)// up in his fingers
  setCamera(x,1.50,z,Math.atan2(b.x-x,z-b.z),portrait?.40:.42,portrait?1.02:1.5)
 }
 show(0,0,t<cut?hitter.position:bowler.position,5)
}
function endMoment(){
 if(phase!=='moment')return
 sky.intensity=skyWas;document.body.classList.remove('moment');phase='ready';elapsed=1;$('dock').inert=false;aimSpot.visible=true
 for(const p of players)p.hidden=false
 resetPlayers();resetCam();updateChoice();ambience('think')
}
// Two in two, dots in a row: said once, after the ball, in the small line.
function streakLine(wicket,run){
 if(wicket&&thisOver(wasOut)===2)return ['Two in two!',4]
 if(wicket&&thisOver(wasOut)===3)return ['Hat-trick!',9]
 const dots=thisOver(h=>h.result===0)
 if(!wicket&&!run&&dots>=3)return [dots+' dots in a row',2]
 return null
}
// The thin line under the score: whose match is it now? Gold is you.
function drawOdds(){
 const p=chance(),e=$('odds')
 e.firstChild.style.width=100*p+'%';e.setAttribute('aria-label','Your chance to win: '+round(p*100)+' percent')
}
