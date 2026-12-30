"use strict"
// Re-time only the recorded action. No changes to delivery, score or fielding decisions.
function feature(s){
 if(s.noBall)return 'foot'
 if(s.spill&&s.fielder)return 'hands'
 if(s.pardon&&s.wicket||s.padHit||s.wide)return ''
 if(s.wicket==='Bowled')return 'stumps'
 if(s.wicket==='Caught'&&s.fielder&&['leap','dive'].includes(s.act?.kind))return 'hands'
 if(s.saved)return 'hands'
 if(!s.wicket&&!s.edge&&s.run>=4&&
    (score+(s.scored?0:s.run)>=target||s.run===6&&(s.exitSpeed>=34||balls<=6)))return 'drive'
 return ''
}
const cutLength={foot:3.3,stumps:3.12,hands:4.32,drive:3.65}
function clearCut(){
 document.body.classList.remove('cinema');muffle(false)
 hitter.fig.face.userData.u.uMouth.value=0
 if(shot?.cut==='hands'){shot.fielder.p.fig.face.userData.u.uMouth.value=0;shot.fielder.p.fig.palms(false)}
}
function beginCut(s){
 s.cut=feature(s)
 if(!s.cut||compact||calm){s.cut='';return}
 s.replayLength=s.saved?s.tipped?4.1:3.8:cutLength[s.cut];s.beats={};s.lens=s.look=s.cameraSide=s.cameraSide2=null
 if(s.cut==='hands')s.act.thump=false
 document.body.classList.add('cinema');clearStamp();muffle(true)
 c.clearRect(0,0,W,H);view.style.transform='';freeze=jolt=0
}
function beat(s,id,on,clip,power=1){
 if(on&&!s.beats[id]){s.beats[id]=true;muffle(false);sound(clip,power)}
}
// Zoom by physical height, allowing space on either side on narrow phones.
function lensAt(center,angle,r,y,height,width){
 const f=r/max(height,width*H/W)
 setCamera(center.x+sin(angle)*r,y,center.z+cos(angle)*r,-angle,.5-(y-center.y)*f/r,f)
}
// Of the two sides of a man, film from the one nearer the middle: never from behind the boards.
function infield(p,angle,r){
 const out=a=>hypot(p.x+sin(a)*r,p.z+cos(a)*r)
 return (q=>out(q+angle)<=out(q-angle)?1:-1)
}
function joint(p,key,offset=0){
 const b=p.fig.b[key]
 return new V(0,offset,0).applyQuaternion(b.quaternion).add(b.position).applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position)
}
function filmAction(s,t){
 const m=batSide(),v=new V()
 let pose=s.contact,rest=0,broken=0,focus=hitter.position
 runner.hidden=ump.hidden=bowler.hidden=false
 if(s.cut==='foot'){// a no ball: the same action once more, slower and slower until the foot is down
  const r=t<1.7?-.40*(1-t/1.7)**1.6:.012*(t-1.7);pose=s.release+r;ump.hidden=true
  if(r>0)incomingPosition(s,r,v)
  s.filmBall=null;ball.visible=false;s.lens=t;show(pose,0,new V(lane(),0,-8.9),4,0)
  if(r<=0&&bowler.hand)v.copy(bowler.hand)
  s.filmBall=v;ball.visible=true;ball.position.copy(v)
  return
 }
 if(s.cut==='stumps'){
  const hit=1.16,k=clamp((t-.64)/.52),pre=min(0,t-.64)*.14
  if(t<.64)incomingPosition(s,max(0,s.incoming+pre),v)
  else sample(s,s.time*k,v)
  broken=max(0,t-hit)*.24+max(0,t-1.96)*.66
  pose+=t<.64?pre*s.scale:s.duration*k+broken
  if(broken){
   if(s.beyond)beyondAt(s,broken,v)
   if(!s.beats.wood)puff(new V(s.breakPost*.114,.16,10.06),16,'#d6bd8e',1,1)
   beat(s,'wood',true,'replayWicket')
  }
 }else if(s.cut==='hands'){
  const meet=1.54,delta=t-meet
  // Ease into contact and accelerate back to real time through the recovery.
  const r=delta<0?delta*.15-.34*delta*delta:delta*.17+.36*delta*delta
  const at=max(0,s.time+min(0,r));rest=max(0,r)
  sample(s,at,v);if(s.spill&&rest>0&&s.beyond)beyondAt(s,rest,v);moveField(s,at,rest);coverWickets(s,at,rest)
  const f=s.fielder.p
  if(f.act)f.snap=true
  f.fig.palms(r>-.38&&r<(s.act.tip?.35:.022))
  focus=f.position;pose+=.46+at+rest
  beat(s,'catch',delta>=0,'glove',s.spill?.5:1)
  if(s.spill){if(delta>.1&&!s.beats.oh){s.beats.oh=true;muffle(false);gasp(.9)}}else beat(s,'rise',rest>.65,'cheer',.74)
 }else{
  const dt=t-.77,q=dt<0?dt*.12-.19*dt*dt:.12*dt+.22*dt*dt
  if(q<0)incomingPosition(s,max(0,s.incoming+q),v)
  else sample(s,min(s.time,q),v)
  pose+=q<0?q*s.scale:q
  beat(s,'bat',dt>=0,'hit',1);beat(s,'stands',t>1.8,'cheer',1)
 }
 // Camera placement reads the unscaled physical position. Enlarge only once, after the cut.
 s.filmBall=s.cut==='drive'&&t>1.8?null:v
 ball.visible=!!s.filmBall;ball.position.copy(v)
 drawDust(.008);s.lens=t;show(pose,broken,focus,5,rest)
}
// Called after IK so the camera follows the actual glove, helmet and chest.
function directCut(s){
 const t=s.lens,m=batSide(),head=joint(hitter,'head',.12)
 if(s.cut==='foot'){// side on: the whole man, then close on the shoe and the line
  const k=ease(clamp((t-1.35)/.75)),v=laneSide()
  lensAt(new V(lane(),lerp(1.12,.24,k),lerp(-9.0,-8.80,k)),v*PI/2,lerp(7,5.2,k),lerp(.95,.42,k),lerp(2.75,.80,k),lerp(1.9,.80,k));return
 }
 if(s.cut==='stumps'){
  if(t<.91)lensAt(new V(.02*m,.79,9.03),m*2.01,4.1,.54,1.96,1.28)
  else if(t<2.02){
   const k=ease(clamp((t-.91)/1.11))
   lensAt(new V(.04*m,.49+.16*k,10.06+.13*k),m*(.73-.23*k),2.7,.39,1.23,.94)
  }else{
   const k=ease(clamp((t-2.02)/1.1))
   lensAt(head.add(new V(0,-.14,0)),m*(.77+.44*k),3.4,1.43,1.03-.26*k,.68)
  }
 }else if(s.cut==='hands'){
  const p=s.fielder.p,a=s.act,dive=a.kind==='dive'
  // A dive is filmed along its flight, a leap from the side he looks to.
  if(!dive&&s.look==null)s.look=p.face
  const face=dive?Math.atan2(a.dir[0],a.dir[1]):t<2.05?s.look:p.face
  // Remove foreground obstructions from the tight telephoto shot.
  for(const extra of players)if(extra!==p&&extra.position.distanceTo(p.position)<5.5)extra.fig.root.visible=false
  if(s.cameraSide==null)s.cameraSide=infield(p.position,1.32,5.8)(face)
  if(t>=2.05&&s.cameraSide2==null)s.cameraSide2=infield(p.position,1.36,4.6)(face)
  const h=joint(p,'head',.11),hand=p.palm||a.end
  // Close on the final catch pose, compensating for the reach of the skinned arms.
  if(p.palm&&p.act&&!(a.spill&&p.clock>.02)&&!(a.tip&&(p.act!==a||p.clock>.012))&&!(s.saved&&p.clock>s.relay?.launch)){
   const weight=ease(clamp((p.clock+.075)/.075))
   ball.position.lerp(p.palm,weight)
  }
  const w=a.tip?0:ease(clamp((t-2.48)/1.07))*(s.saved?.25:1)
  if(a.tip&&t>=1.9){// wide enough for the man and the ball he knocked back
   const chest=joint(p,'chest'),gap=hypot(chest.x-ball.position.x,chest.z-ball.position.z),center=chest.lerp(ball.position,.42);center.y=1.45
   s.wide3=max(s.wide3||0,gap);lensAt(center,face+s.cameraSide*1.15,8,1.5,3.7,s.wide3+2.2);return
  }
  if(t<1.17){
   const center=joint(p,'chest'),lead=a.end.clone().sub(center).multiplyScalar(.38)
   center.add(lead.clampLength(0,.85))// a little ahead of him, but he stays in the picture while he runs
   lensAt(center,face+s.cameraSide*1.32,5.8,1.08,3.5,3.24)
  }else if(t<2.05){
   const center=h.clone().lerp(ball.position,.59)
   const gap=h.distanceTo(ball.position)
   lensAt(center,face+s.cameraSide*.53,3.25,dive?max(.29,center.y+.92):max(.5,center.y-.55),max(1.03,gap+.52),max(.96,gap+.43))
  }else{
   const center=h.clone().lerp(hand,.38);center.y=max(.64,center.y-.14)
   lensAt(center,face+s.cameraSide2*(1.36-w*1.07),4.6,1.04,2.54-w*.84,2.7-w*1.35)
   if(!a.spill)p.fig.face.userData.u.uMouth.value=w*(.58+.18*sin(t*14))
  }
 }else{
  const centre=hitter.position.clone().lerp(s.impact,.42)
  centre.y=.91
  // Keep both pads, the toe and the entire contact window in one shot.
  if(t<1.43)lensAt(centre,m*2.27,4.15,.82,2.54,2.18)
  else if(t<2.47){
   const k=ease(clamp((t-1.43)/1.04))
   centre.y+=.2*k
   lensAt(centre,m*(2.27-.58*k),4.15,.82-.33*k,2.54+.39*k,2.18+.12*k)
  }else{
   // A second angle on the same player, acknowledging the stands.
   const k=ease(clamp((t-2.47)/.69)),p=stand(),punch=sin(PI*clamp((t-2.81)/.59))
   p.hip[1]+=.038*k-.046*punch;p.hipR=[.06-.13*k,.1,0]
   p.spine=[.08-.18*k+.19*punch,0,.06*k];p.head=[-.29+.23*k+.14*punch,-.22*m,.06]
   p.LH=[.3,.03+.48*k-.38*punch,.23];p.RH=[-.32,-.22+.48*k,.28]
   p.LE=[.6,-.4,-.32];p.RE=[-.58,-.36,-.29]
   hitter.face=2.53*m;place(hitter,m<0?mirrorP(p):p)
   const grip=hitter.fig.b[m<0?'haL':'haR'].position
   hitter.fig.swingBat(grip.x,grip.y,grip.z,new V(-m*.49,.56+.34*k,.16),new V(0,.12,1))
   hitter.fig.face.userData.u.uMouth.value=.1+.8*punch
   const center=joint(hitter,'chest',.11);center.y+=.1
   lensAt(center,hitter.face+.32*m,4.1,.94,2.14,2.22)
  }
 }
}

