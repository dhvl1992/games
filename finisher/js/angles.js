"use strict"
// ---------- what a replay shows ----------
// The same ball once more from its own numbers, seen from the place that shows what you missed: the gap, the edge, the swing, the line.
// A look is one camera: [view, from, slowest moment, to] on the ball's clock. Looks come one after the other, and then the closing scene of js/cinema.js or js/game.js.
// It draws one picture at a time, like live play, so it costs nothing extra. Off in Compact and with less movement.
const lookFast=.62
const lookSpeed=(l,q)=>lerp(l.slow,l.fast??lookFast,ease(clamp(abs(q-l.key)/l.wide)))
const look=(view,from,key,to,slow=.10,wide=.16,fast)=>({view,from,key,to,slow,wide,fast})
// How the ball moved: in the air and off the pitch, in metres. in: towards his legs and the stumps.
function movedBy(s){
 const at=u=>incomingPosition(s,u,new V()),e=s.incoming,a=at(0),b=at(e),f=clamp(s.first/e,.2,.95),p=at(e*f)
 const air=abs(at(e*f*.5).x-(a.x+p.x)/2)*2,early=at(e*f*.93),late=(p.x-early.x)/(e*f*.07)*(e-e*f),turn=b.x-(p.x+late)
 return {air,turn:abs(turn),in:batSide()*(b.x-(a.x+(p.x-a.x)/f))<0}
}
// Level with the crease, the moment the bails go.
const crease=s=>{const hit=s.contact+s.duration+s.relay.broken;return look('crease',hit-.46,hit-.02,hit+.26,.10,.18,.7)}
// No dice of the match are touched: the ball itself decides whether it is one to show.
const lookLuck=s=>{const x=sin(s.speed*913.7+s.impact.x*7717+s.impact.y*331)*43758.5;return x-floor(x)}
let lastLook=-9
function planLooks(s){
 const c=s.contact,out=s.wicket&&!(s.pardon&&s.wicket!=='Run out'),m=movedBy(s),much=s.toss?false:m.air>.42||m.turn>.20,end=!balls||outs>=10||score>=target||s.wicket&&!s.scored&&outs===9
 const bat=(slow=.07)=>look('bat',c-.20,c,c+.11,slow,.12),seam=look('seam',max(s.release+.05,c-.62),c-.13,c+.10,.20,.30,.55),side=look('side',c-.20,c,c+.14,.10,.16),stump=look('stump',c-.40,c+.02,c+.12,.10,.16)
 if(out){
  const list=[]
  if(s.wicket==='Run out')return s.relay?.checked?[crease(s)]:[]
  if((s.wicket==='Bowled'||s.wicket==='LBW')&&much||end)list.push(seam)
  if(s.crushed)list.push(side)
  else if(s.leave)list.push(stump)
  else if(s.wicket!=='Bowled'||!much||end)list.push(bat())
  return list
 }
 if(s.wide||s.noBall||s.pardon&&s.wicket)return []
 const near=s.miss&&nearStumps(s),since=deliveries.length-lastLook,odds=lookLuck(s)
 const yes=p=>odds<(since<3?p*.5:p)+.25*(s.heat||0)
 if(s.relay?.checked)return yes(.9)?[crease(s)]:[]// just home, or not? Look at the line
 if(s.spill)return s.miss?[]:[bat()]
 if(feature(s))return []
 if(s.padHit)return s.appeal?.big&&yes(.8)?[bat()]:[]
 if(s.leave)return near&&yes(.65)?[stump]:[]
 if(s.duck)return yes(.35)?[side]:[]
 if(near)return yes(.65)||much&&yes(.85)?much?s.heat>.5?[seam,bat()]:[seam]:[bat()]:[]
 if(s.run===6)return yes(.9)?[bat(.09),look('rope',c+.02,c,c+s.duration*.80,1,.1,1)]:[]
 if(s.run===4){
  if(s.edge)return yes(.8)?[bat()]:[]
  const sweet=s.exitSpeed>=29
  return yes(sweet?.9:.35)?sweet?[bat(.09),look('rope',c+.02,c,c+s.duration*.93,1,.1,1)]:[bat(.09)]:[]
 }
 return s.edge&&!s.run&&yes(.6)?[bat()]:[]
}
// ---------- the run of the pictures ----------
beginCut=(old=>function(s){
 const list=compact||calm?[]:planLooks(s)
 if(!list.length){old(s);return}
 // The last ball and the big hits: the ball flies for a set time, however far it goes.
 for(const l of list)if(l.view==='rope')l.fast=l.slow=(l.to-l.from)/clamp(l.to-l.from,1.2,1.7)
 lastLook=deliveries.length
 s.film={list,i:0,q:list[0].from,at:0,length:s.replayLength,said:{}};s.cut='angles';s.replayLength=1e9;s.beats={}
 document.body.classList.add('cinema');clearStamp();muffle(true);c.clearRect(0,0,W,H);view.style.transform='';freeze=jolt=0;$('review').innerHTML=''
})(beginCut)
const beginScene=(s,f)=>{// the closing scene: the stumps, the catch, ball tracking
 for(const p of players)p.snap=p.fresh=true
 resetPlayers();elapsed=0;s.film=null;s.cut='';s.replayLength=f.length;s.filmBall=s.lens=s.look=s.cameraSide=s.cameraSide2=s.holder=s.grip=null;s.snapped=s.crack=false
 s.cut=feature(s);document.body.classList.toggle('cinema',!!s.cut)
 if(s.cut){s.replayLength=s.saved?s.tipped?4.1:3.8:cutLength[s.cut];s.beats={};if(s.cut==='hands')s.act.thump=false}else muffle(false)
 replay(0)
}
// A close appeal that was not out is looked at too, with the ball tracking.
const hasScene=s=>!!feature(s)||!!s.padHit||['Caught','Stumped'].includes(s.wicket)&&!s.pardon
filmAction=(old=>function(s,t){
 const f=s.film;if(s.cut!=='angles'||!f){old(s,t);return}
 let dt=min(.1,max(0,t-f.at)),l=f.list[f.i];f.at=t
 for(let n=4,h=dt/n;n--;)f.q+=h*lookSpeed(l,f.q)
 if(f.q>=l.to){
  if(++f.i>=f.list.length){if(hasScene(s))beginScene(s,f);else finishReplay();return}
  l=f.list[f.i];f.q=l.from;for(const p of players)p.snap=p.fresh=true;s.holder=s.grip=null;resetPlayers();drawDust(9)
 }
 f.look=l;f.k=clamp((f.q-l.from)/(l.to-l.from))
 s.filmBall=1;lastFlight=min(lastFlight,f.q);flight(f.q);aimSpot.visible=landMark.visible=false
 // What you hear at the moment itself.
 if(!f.said[f.i]&&f.q>=l.key&&l.view!=='rope'){f.said[f.i]=1;if(l.view==='crease'){muffle(false);sound('replayWicket')}else if(!s.miss){muffle(false);sound(s.edge?'edge':'hit',.7)}}
 if(l.view==='rope'&&!f.said.rope&&f.k>.72){f.said.rope=1;muffle(false);sound('cheer',.6)}
})(filmAction)
// Nobody between the lens and what it shows.
const clearView=(...men)=>{for(const p of men)p.fig.root.visible=false}
directCut=(old=>function(s){
 const f=s.film;if(s.cut!=='angles'||!f){old(s);return}
 const l=f.look,m=batSide(),k=ease(f.k),b=ball.position
 if(l.view==='bat'){// from in front, close: the ball, the edge, the gap
  const at=s.impact.clone().lerp(joint(hitter,'hips'),.22);at.y=clamp(s.impact.y+.10,.50,1.45);clearView(bowler,ump,runner)
  lensAt(at,m*lerp(2.86,2.70,k),4.3,at.y+.10,lerp(1.75,1.35,k),lerp(1.30,1.0,k))
 }else if(l.view==='seam'){// from behind the bowler's arm with a long lens: how it moved
  clearView(bowler,ump,runner);const z=lerp(5.2,7.6,k)
  lensAt(new V(lerp(0,s.impact.x*.5,k),lerp(.85,.80,k),z),PI,z+10.8,lerp(2.5,2.2,k),lerp(3.3,2.35,k),lerp(2.0,1.45,k))
 }else if(l.view==='stump'){// from behind the stumps
  clearView(keeper,...field.filter(p=>p.slot),ump,bowler)
  lensAt(new V(lerp(m*.10,m*.06,k),.66,9.2),m*.16,4.6,.98,lerp(2.1,1.6,k),lerp(1.5,1.1,k))
 }else if(l.view==='side'){// square, low: length and height
  const z=lerp(8.2,8.7,k),tall=s.impact.y>1.2?2.5:1.75;for(const p of players)if(p!==hitter&&p.position.distanceTo(hitter.position)<9)clearView(p)
  lensAt(new V(0,tall*.44,z),m*PI/2,7,.62,tall,2.1)
 }else if(l.view==='crease'){// level with the crease: the bat, the line, the bails
  const e=s.relay.end,home=s.relay.runner,x=home.position.x>0?1:-1;for(const p of players)if(p!==home&&p!==s.relay.receiver&&p.position.z*e>6)clearView(p)
  lensAt(new V(x*.4,.60,e*9.40),x*PI/2,6.6,.62,lerp(1.95,1.6,k),lerp(3.0,2.25,k))
 }else{// from the rope, where the ball is going: it comes at you, and he is small behind it
  const to=s.path.at(-1),d=hypot(to.x,to.z-9)||1,far=max(8,d-(s.run===6?5:1.5)),x=to.x/d*far,z=9+(to.z-9)/d*far
  setCamera(...framePlay([x,s.run===6?3.2:.75,z,Math.atan2(-x,z-9),.5,far/7],[b,new V(hitter.position.x,0,hitter.position.z),new V(hitter.position.x,2,hitter.position.z)],2.6))
 }
})(directCut)
// ---------- when ----------
// A ball that is not a wicket is shown after its result, before the next one. Also the very last ball.
advance=(old=>function(){
 const s=shot
 if(phase==='result'&&s?.decided&&!s.replayed&&!compact&&!calm&&planLooks(s).length){$('result').className='';startReplay();return}
 old()
})(advance)
startJoy=(old=>function(){shot.partied=true;if(shot.wicket==='Run out')shot.replayed=false;old()})(startJoy)
finishReplay=(old=>function(){
 const s=shot
 if(phase==='replay'&&s&&(s.film||s.cut||s.padHit)&&(s.partied||s.scored&&!s.wicket)){hud();$('review').innerHTML='';s.film=null;clearCut();document.body.classList.remove('replaying');advance();return}
 if(phase==='replay'&&s?.film){s.film=null;s.cut='angles'}
 old()
})(finishReplay);$('skip').onclick=()=>finishReplay()
