"use strict"
// ---------- the appeal: every ball that hits the pad ----------
// Ball on pad, everybody turns to the umpire and shouts, he thinks, and his answer tells you what happened and why.
// Nothing here decides an LBW. That is touchLeg and decide in physics.js.
// Seconds after the pad. The order and the times are taken from real appeals: arms up after half a second, then the umpire.
const appealWay={
 big:{cut:1.45,call:2.15,end:3.05},// close to the stumps: the whole side
 small:{cut:1.05,call:1.50,end:2.10},// only the bowler and the keeper hope
 compact:{cut:9,call:1.05,end:1.60}
}
// A close one looks and sounds the same whether it is out or not, so nobody knows before the umpire.
const closeCall=s=>!!s.wicket||s.why!=='Bat first, then pad'&&s.pitched&&abs(s.stump.x)<.34&&s.stump.y<1.0&&abs(s.pad.x)<.26
function planAppeal(s){
 if(!s.padHit)return
 const big=closeCall(s),near=[...field].filter(f=>f.slot||hypot(f.position.x,f.position.z-9)<17)
 const way=appealWay[compact?'compact':big?'big':'small'],wait=s.crushed&&!compact?.75:0// a yorker on his toes: first you see him hop
 s.appeal={big,close:.40+wait,cut:way.cut+wait,call:way.call+wait,end:way.end+wait,men:[bowler,keeper,...(big?near:[])]}
}
// At once to the answer. The answer itself is never skipped.
function hurryAppeal(s){
 const a=s?.appeal,at=s?.decided?elapsed-s.contact-s.duration:-1
 if(!a||a.called||at<.5||at>=a.call)return false
 elapsed=s.contact+s.duration+a.call;return true
}
function endAppeal(){document.body.classList.remove('appeal');for(const p of players)if(p.appeal){p.appeal=null;p.joyHands=null;const u=p.fig.face?.userData.u;if(u?.uMouth)u.uMouth.value=0}}
// t: seconds after the ball met the pad. Called while the ball is live and while its result is shown.
function appealScene(s,t){
 const a=s.appeal;if(t<.16)return
 if(!a.shouted){
  a.shouted=true;document.body.classList.add('appeal');a.z=bowler.position.z;a.x=bowler.position.x;s.gasped=true
  sound('appeal',a.big?1:.6);if(a.big)gasp(.45+.4*s.heat);stamp('Howzat?','','bad')
  a.men.forEach((p,i)=>p.appeal={from:i?.10+.07*i:0,i,a})
 }
 // The bowler stops, turns round and goes a step or two backwards while he asks.
 bowler.position.set(a.x,0,a.z+.55*(1-Math.exp(-(t-.16)*3.2)))
 const now=t>=a.cut
 if(now){// the umpire alone, with a long lens
  if(!a.stare){a.stare=true;ump.appeal={ump:true,a};ump.snap=true}
  const k=ease(clamp((t-a.cut)/(a.end-a.cut))),u=ump.position,z=u.z+7.5,x=u.x+.9
  bowler.hidden=runner.hidden=hitter.hidden=true;showBall(null);landMark.visible=false
  setCamera(x,1.62,z,Math.atan2(u.x-x,z-u.z),portrait?.44:.46,lerp(portrait?3.5:4.3,portrait?3.8:4.7,k))
 }else if(!compact&&t>=a.close){// he turns, and the picture goes close: the bowler in front, the batter and the keeper above him, as on television
  const k=ease(clamp((t-a.close)/(a.cut-a.close))),b=bowler.position,x=b.x*.55,z=b.z-lerp(5.3,4.7,k),y=2.95
  ump.hidden=runner.hidden=true;landMark.visible=false
  setCamera(x,y,z,PI-Math.atan2(b.x*.72-x,b.z-z),portrait?.235:.20,portrait?1.40:1.36)
 }
 if(t>=a.call&&!a.called){
  a.called=s.told=true
  if(s.wicket){stamp('LBW!',s.batter.name);wicketNoise(0)}
  else{stamp('Not out',s.why,'bad');if(a.big)gasp(.7+.4*s.heat)}
 }
}
// Pose: arms up and wide, knees bent, chest open. The keeper reaches straight up, the others in between.
function poseAppeal(p,t,dt){
 const s=shot,me=p.appeal,a=me.a,at=t-s.contact-s.duration
 if(me.ump)return poseDecision(p,a,at,dt)
 const u=at-.16-me.from
 if(u<0)return false
 const up=ease(clamp(u/.34)),i=me.i,sway=sin(u*7+i),tired=ease(clamp((at-a.call-.15)/.5)),lost=s.wicket?0:tired
 const [wide,high,low]=i===0?[.40,.37,.10]:p===keeper?[.17,.52,.03]:[[.30,.43,.05],[.13,.52,.05],[.36,.34,.05]][i%3]
 const o=stand(),hop=p===keeper?.05*sin(PI*clamp((u-.12)/.30)):0
 o.hip=[0,.925-low*up+.012*sway*up+hop,0];o.hipR=[-.04,0,0];o.spine=[lerp(.10,-.16,up),0,.04*sway];o.head=[lerp(.05,-.14,up),0,0]
 o.LF=[.24,.085+hop,.10];o.RF=[-.24,.085+hop,-.06];o.LK=[.25,0,1];o.RK=[-.25,0,1]
 const L=[wide+.02*sway,high+.02*sway,.13],R=[-wide-.02*sway,high-.02*sway,.13],rest=[.12,-.46,.10],head=[.05,-.02,.17]
 // Not out: both hands go to his head, or just fall.
 const after=i===0&&a.big?head:rest
 o.LH=mixA(mixA(rest,L,up),after,lost);o.RH=mixA(mixA([-.12,-.46,.10],R,up),[-after[0],after[1],after[2]],lost)
 o.LE=[.9,-.35,-.25];o.RE=[-.9,-.35,-.25]
 p.joyHands={L:[['wide',1-lost],['rest',lost]],R:[['wide',1-lost],['rest',lost]]}
 const m=p.fig.face?.userData.u;if(m?.uMouth)m.uMouth.value=up*(1-lost)*(.82+.18*sin(u*17+i))
 p.moving=false;p.now=null;settleP(p,o,Math.atan2(ump.position.x-p.position.x,ump.position.z-p.position.z),dt,16)
 return true
}
// The umpire stands still. Then one finger, or a slow shake of the head.
function poseDecision(p,a,at,dt){
 const s=shot,o=stand(),d=at-a.call,go=ease(clamp((d+.26)/.42))
 o.hip=[0,.94,0];o.LF=[.13,.085,0];o.RF=[-.13,.085,0];o.LH=[-.15,-.40,-.17];o.LE=[.8,-.2,-.5];o.RH=[.13,-.42,-.19];o.RE=[-.8,-.2,-.5]
 o.head=[.05+.03*sin(at*1.7),0,0];p.joyHands={L:[['rest',1]],R:[['rest',1]]}
 if(s.wicket){
  // The hand comes round to the front first and then goes up beside his hat.
  const side=[-.24,-.12,.34],top=[-.10,.50,.14],mid=ease(clamp((d+.26)/.20)),end=ease(clamp((d+.10)/.26))
  o.RH=mixA(mixA(o.RH,side,mid),top,end);o.RE=mixA(o.RE,[-.9,-.3,.1],mid);o.head[0]=.02
  p.joyHands.R=[['rest',1-go],['point',go]]
 }else o.head[1]=.46*sin(max(0,d+.20)*7.2)*clamp((d+.20)/.2)*(1-ease(clamp((d-1.1)/.4)))
 const m=p.fig.face?.userData.u;if(m?.uMouth)m.uMouth.value=0
 p.now=null;settleP(p,o,0,dt,22);return true
}
