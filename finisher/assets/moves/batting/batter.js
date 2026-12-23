"use strict";
// ---------- the batter ----------
const dirs={up:[-.52,.84,.10],half:[-.97,-.22,.10]};
// Everything below is worked out for a right-hander. For a left-hander the finished pose is mirrored.
// The elbow solver has memory. Integrate its pole angles on contact-relative
// ticks so frame rate and replay speed cannot pick different elbow branches.
function poseBatter(t,dt){
 const p=hitter,f=p.fig,s=shot,rel=s?t-s.contact:-9
 if(!s?.decided||t<=0||p.moving||rel<-.6-1e-7||rel>1.08){
  f.armClock=null
  return solveBatter(t,dt)
 }
 const hz=60,index=floor(rel*hz+1e-6)
 let state=f.armClock
 // Limit catch-up after seeking or resuming from a long pause.
 if(!state||state.shot!==s||state.phase!==phase||index<state.tick||index-state.tick>7){
  state=f.armClock={shot:s,phase,tick:max(-37,index-4)}
  f.lastArm=null;f.hold=null
 }
 while(state.tick<index){
  state.tick++
  solveBatter(s.contact+state.tick/hz,1/hz)
 }
 const remainder=rel-index/hz
 if(remainder>1e-7||state.last>rel){
  const saved=f.hold,previous=f.lastArm
  f.hold={L:{...saved.L},R:{...saved.R}}
  solveBatter(t,max(0,remainder))
  f.hold=saved;f.lastArm=previous
 }
 state.last=rel
}
// A quick ball gives him less time than his swing likes. He has to do the first part faster.
const hurry=(s,rel)=>{const T=s.contact-s.release;return T<.62&&rel<-.28?lerp(-.62,-.28,clamp((rel+T)/max(.02,T-.28))):rel}
function solveBatter(t,dt){
 const m=batSide(),p=hitter,f=p.fig,now=poseClock(t),live=shot&&t>0&&shot.decided,s=shot;
 if(p.moving){runWithBat(p,t,dt);return}
 p.face=m*PI/2;
 const k=s?(s.from==null?1:min(1,s.from+t/.6)):ease(clamp(elapsed/.95)),rel=live?hurry(s,t-s.contact):-9,idle=ease(clamp((-.62-rel)/.2));
 const out=showing(),L=stance.lean*k*out,Dp=stance.depth*k*out,A=(.32+(stance.aggro-.32)*out)*k;
 const tap=idle*max(0,sin(now*(2.6+5.4*A)))*(sin(now*(.6+1.2*A))>-.4?1:0),sway=idle*(stance.fake?sin(now*3.3)*.022:sin(now*1.3)*.012),breath=idle*sin(now*2.4)*.006;
 const W=standingOf(s?.batter||striker),P={rel:false,hip:[.02+.075*Dp+sway,.872+W.low*.7-.03*A+breath-.02*abs(Dp),-.06],hipR:[.25+W.bend*.4,.12-.18*L,0],spine:[.27+W.bend,.12,0],head:[.16,1.36,0],neck:[.022,-.012,.024],// he pushes his head out over the line of the ball
  LF:[.23+W.wide+.05*Dp,.085,.03+.15*L],RF:[-.21-W.wide+.03*Dp,.085,-.02],LA:[0,.38-.35*L],RA:[0,.02],LK:[.25,0,1],RK:[-.12,0,1]};
 // He waits with his hands at the belt and the bat behind him. The keener he is to hit, the higher it is.
 let hand=[-.02+.03*Dp,.785+W.low*.9-W.bend*.35+.14*A-.02*abs(Dp)+.012*tap,.235-W.bend*.1],dir=new V(-.86+.10*A,-.46+1.05*A+.16*tap*(.5+A),.20).normalize().toArray(),face=[.25-.45*A,-.80+.55*A,.50+.35*A];// lifted straight back from the ground, the hitting face looks down and a little to the off side
 let bat=null;
 if(live&&s.duck){// under it: knees and head go down, the bat drops out of the way, and then he looks up at you
  const d=ease(clamp((rel+.30)/.22)),up=ease(clamp((rel-.42)/.55)),q=d*(1-up*.85)
  P.hip=mixA(P.hip,[-.06,.47,-.10],q);P.hipR=mixA(P.hipR,[.62,.25,0],q);P.spine=mixA(P.spine,[.86,.10,0],q);P.head=mixA(P.head,[.72,.55,.12],q);P.neck=mixA(P.neck,[.03,-.05,.02],q)
  P.LF=mixA(P.LF,[.27,.085,.04],q);P.RF=mixA(P.RF,[-.25,.085,-.04],q);P.head=mixA(P.head,[.05,1.42,0],up)
  hand=mixA(hand,[.13,.42,.36],q);dir=new V(...mixA(dir,[-.90,-.20,.34],q)).normalize().toArray()
 }else if(live){
  // The whole stroke comes from real batting (motion.js). Here it is only moved a little, so that the bat meets this ball.
  const B=shotBook[s.shot],I=new V(p.position.z-s.impact.z,s.impact.y,m*(s.impact.x-p.position.x));
  const miss=s.miss?(s.wicket==='Bowled'?.13:.10)*(s.across>=0?-1:1):s.edge?-.054*Math.sign(s.across||1):-s.across*.65;
  const aim=I.clone();aim.z+=miss;if(s.miss)aim.y+=.05;
  const rows=shotMotion[B.like?B.like(I):s.shot],at=B.hold?(rel<0?rel:.045*(1-Math.exp(-rel*16))):rel,r=track(rows,at),h=track(rows,0),v=(a,i)=>new V(a[i],a[i+1],a[i+2]);
  const H0=v(h,31),D0=v(h,34).normalize(),off=aim.clone().sub(H0).addScaledVector(D0,-.64);
  // First his feet go to the ball, and the body with them.
  const sx=clamp(off.x*.75,B.back?-.34:-.14,.30),sz=clamp(off.z*.8,-.40,.42),go=ease(clamp((rel+.50)/.34)),front=[sx*go,sz*go],rear=B.back?front:[sx*go*.35,sz*go*.45],body=[lerp(rear[0],front[0],.62),lerp(rear[1],front[1],.62)];
  // What is left the hands and the wrists do.
  const rest=off.clone().sub(new V(lerp(B.back?sx:sx*.35,sx,.62),0,lerp(B.back?sz:sz*.45,sz,.62))),reach=rest.clone().multiplyScalar(.55).clampLength(0,.26),H1=H0.clone().add(new V(lerp(B.back?sx:sx*.35,sx,.62),0,lerp(B.back?sz:sz*.45,sz,.62))).add(reach),D1=aim.clone().sub(H1).normalize();H1.copy(aim).addScaledVector(D1,-.64);
  const shift=H1.clone().sub(H0),bend=new Q4().setFromUnitVectors(D0,D1),n=s.miss?new V(1,0,.1):new V(-s.normal.z,max(-.2,s.normal.y*.6),s.normal.x*m);
  const near=rel<0?ease(clamp((rel+.36)/.32)):1-ease(clamp((rel-.05)/.34)),q=QI.identity().clone().slerp(bend,near);
  const k=ease(clamp((rel+.58)/.24)),mv=(a,b)=>mixA(a,b,k),hand1=v(r,31).add(new V(body[0],0,body[1]).lerp(shift,near)),d1=v(r,34).normalize().applyQuaternion(q),f1=v(r,37).normalize().applyQuaternion(q);
  f1.lerp(n,rel<0?ease(clamp((rel+.12)/.10)):1-ease(clamp((rel-.03)/.12))).normalize();
  P.hip=mv(P.hip,[r[0]+body[0],r[1]+clamp(rest.y*.16,-.05,.05)*near,r[2]+body[1]]);P.hipR=mv(P.hipR,r.slice(3,6));P.spine=mv(P.spine,r.slice(6,9));
  P.LF=mv(P.LF,[r[9]+front[0],r[10],r[11]+front[1]]);P.RF=mv(P.RF,[r[12]+rear[0],r[13],r[14]+rear[1]]);P.LA=mv(P.LA,r.slice(15,17));P.RA=mv(P.RA,r.slice(17,19));P.LK=mv(P.LK,r.slice(19,22));P.RK=mv(P.RK,r.slice(22,25));
  // Legs do not stretch: the hips sink a little, then the back foot is dragged along.
  for(let i=0;i<2;i++)for(const [F,sg] of [[P.LF,1],[P.RF,-1]]){
   const x=P.hip[0]+sg*.09*cos(P.hipR[1]),z=P.hip[2]-sg*.09*sin(P.hipR[1]),y=P.hip[1]-.05,far=hypot(x-F[0],y-F[1],z-F[2])-.836;if(far<=0)continue
   const low=min(far*1.1,i?.05:.035);P.hip[1]-=low;const flat=hypot(x-F[0],z-F[2])||1,pull=max(0,hypot(x-F[0],y-low-F[1],z-F[2])-.836)*1.1;F[0]+=(x-F[0])/flat*pull;F[2]+=(z-F[2])/flat*pull}
  P.fly=true;
  bat={B,Hc:H1,D0:D1,n,hand:mixA(hand,hand1.toArray(),k),d:new V(...dir).lerp(d1,k).normalize().toArray(),face:new V(...face).lerp(f1,k).normalize().toArray(),LE:r.slice(25,28),RE:r.slice(28,31),k};
  // His eyes stay on the ball, and still on the spot for a moment after he has hit it.
  const eye=(q,k)=>{P.head=mixA(P.head,q,k)};
  eye([.42,1.22,0],ease(clamp((rel+.25)/.25)));
  const over=ease(clamp((rel+.30)/.26))*(1-ease(clamp((rel-.14)/.26)));P.neck=mixA(P.neck,[.045,-.035,.045],over);
  const gone=(s.miss||s.edge)?-.5:PI/2-m*s.a*rad;
  eye([(s.shot==='loft'||s.shot==='hook')&&!s.miss?-.24:.05,clamp(gone,-.8,2.6),0],ease(clamp((rel-.13)/.34)));
  // Bowled: the bat drops, he looks back, then down.
  const g=s.wicket==='Bowled'?ease(clamp((rel-s.duration-.10)/.55)):0;
  if(g){const g2=ease(clamp((rel-s.duration-.75)/.6));P.hip=mixA(P.hip,[.12,.90,-.02],g);P.hipR=mixA(P.hipR,[.14,.45,0],g);P.spine=mixA(P.spine,[.34,-.2+.25*g2,0],g);P.head=mixA(P.head,[lerp(.35,.62,g2),lerp(-1.05,.30,g2),0],g);P.RA=mixA(P.RA,[0,.1],g);P.RF[1]=lerp(P.RF[1],.085,g);
   bat.down=g}
 }
 // Legs, trunk and head first. Then the arms, which hang on the chest.
 const M=m<0?mirrorP(P):P;f.root.position.set(p.position.x,0,p.position.z);f.root.rotation.y=p.face;f.root.visible=!p.hidden;
 f.pose({...M,rel:true,LH:[.1,-.4,.2],RH:[-.1,-.4,.2]});
 swingArms(f,M,m,bat,rel,[hand,dir,face]);
 p.P={...M,rel:true,LH:[0,-.4,.2],RH:[0,-.4,.2]};
}
const elbowFront=[[-.62,[.12,-.95,.30]],[-.34,[.30,-.60,.75]],[-.08,[.45,.10,.85]],[0,[.45,.45,.75]],[.08,[.40,.75,.50]],[.24,[.55,.35,.75]],[4,[.55,.30,.75]]];
const elbowBack=[[-.62,[-.05,-.95,-.35]],[-.34,[-.05,-.75,-.65]],[-.06,[.05,-.95,-.25]],[.08,[.30,-.90,-.25]],[.26,[.45,-.70,-.55]],[4,[.45,-.70,-.55]]];
const mid=new V(),chestF=new V(),chestL=new V();
// The swing: hands travel with the chest, meet the ball, and finish round the body. Both hands stay on the handle.
function swingArms(f,P,m,bat,rel,idle){
 const top=m>0?'L':'R',low=m>0?'R':'L',X=v=>[v[0]*m,v[1],v[2]];// the tables are for a right-hander
 const frame=()=>{mid.copy(f.shoulder.L).add(f.shoulder.R).multiplyScalar(.5);chestF.set(0,0,1).applyQuaternion(f.b.chest.quaternion);chestF.y=0;chestF.normalize();chestL.set(chestF.z,0,-chestF.x).multiplyScalar(m)};
 const byChest=v=>[chestF.x*v[0]+chestL.x*v[2],v[1],chestF.z*v[0]+chestL.z*v[2]],from=v=>[v[0]-mid.x,v[1]-mid.y,v[2]-mid.z];
 frame();let hand,d,fc;
 const solve=()=>{
  if(!bat){hand=new V(...X(idle[0]));d=new V(...X(idle[1])).normalize();fc=new V(...X(idle[2]));return}
  hand=new V(...X(bat.hand));d=new V(...X(bat.d)).normalize();fc=new V(...X(bat.face));
  if(bat.down){const g=bat.down;hand.lerp(new V(...X([.18,.80,.34])),g);d.lerp(new V(...X([.10,-.98,.16])),g).normalize();fc.lerp(new V(...X([.9,0,.3])),g)}
 };
 solve();
 const near=bat?1-ease(clamp((abs(rel)-.02)/.05)):0;// at the ball itself the bat must be where the ball is
 if(bat){// the last few centimetres come from the hips
  const w=ease(clamp((rel+.24)/.20))*(1-ease(clamp((rel-.02)/.26))),ball0=new V(...X([bat.Hc.x,bat.Hc.y,bat.Hc.z])),d0=new V(...X(bat.D0.toArray()));
  if(w>0)for(let i=0;i<2;i++){const S=f.shoulder[low],g=ball0.clone().addScaledVector(d0,.125),e=max(g.distanceTo(S),ball0.distanceTo(f.shoulder[top]))-.545;if(e<=0)break;
   const go=g.sub(S).normalize().multiplyScalar(min(e*1.1,.24)*w);P.hip=[P.hip[0]+go.x,P.hip[1]+clamp(go.y,-.09,.03),P.hip[2]+go.z];f.pose({...P,rel:true,LH:[.1,-.4,.2],RH:[-.1,-.4,.2]});frame();solve()}
 }
 // Elbows: the front one likes to lead, the back one to stay close. The wrists decide the rest (see grip.js).
 // front elbow: hangs while he waits, leads high through the ball, stays up at the finish.  back elbow: close to the ribs, then under the hands.
 const lead=rel>-9&&bat?rel:-9,blend=(w,e)=>bat?w.lerp(new V(...X(e)),bat.k).normalize():w,wantT=blend(new V(...byChest(track(elbowFront,lead))).normalize(),bat?.LE),wantL=blend(new V(...byChest(track(elbowBack,lead))).normalize(),bat?.RE);
 const interval=f.lastArm==null?0:rel-f.lastArm
 const jump=f.lastArm==null||interval<0||interval>.12;f.lastArm=rel;let first=true;
 P.rel=false;P.fly=true;
 const place2=()=>{
  for(let i=0;i<4;i++)for(const s of ['L','R']){const S=f.shoulder[s],g=hand.clone().addScaledVector(d,s===top?0:.125),e=g.distanceTo(S);if(e>.575)hand.addScaledVector(S.clone().sub(g).normalize(),e-.575);else if(e<.20)hand.addScaledVector(g.sub(S).normalize(),.20-e)}
  for(const s of [top,low]){const r=holdArm(f,s,hand.clone().addScaledVector(d,s===top?0:.125),d,s===top?wantT:wantL,jump&&first,lead<-.5);P[s+'H']=r.W.toArray();P[s+'E']=r.pole.toArray()}
  first=false;f.pose(P)};
 place2();
 if(bat||m){// joints and body have the last word, except at the moment of contact
  const free=1-near,head=new V(),spine=new V(),pt=new V(),u=new V();
  for(let i=0;i<4;i++){
   const old=d.clone();
   // Wrists: the handle never lines up with the forearm, and never folds back over it.
   for(const s of ['L','R']){u.copy(f.b['ha'+s].position).sub(f.b['fa'+s].position).normalize();
    const a=u.angleTo(d),lo=.55,hi=2.2;if(a<lo||a>hi){const side=d.clone().addScaledVector(u,-d.dot(u));if(side.lengthSq()<1e-4)side.set(0,1,0).addScaledVector(u,-u.y);side.normalize();const b=a<lo?lo:hi;d.lerp(u.clone().multiplyScalar(cos(b)).addScaledVector(side,sin(b)),.6*free).normalize()}}
   // The blade goes round the head and the trunk, never through them.
   head.set(0,.12,0).applyQuaternion(f.b.head.quaternion).add(f.b.head.position);
   for(let r=.12;r<=.84;r+=.12){pt.copy(hand).addScaledVector(d,r);
    const h=pt.distanceTo(head);if(h<.25)d.addScaledVector(pt.clone().sub(head).normalize(),(.25-h)/max(.3,r)*free);
    const A=f.b.hips.position,C=f.b.chest.position,ax=C.clone().sub(A),t=clamp(pt.clone().sub(A).dot(ax)/ax.lengthSq(),-.1,1.5);spine.copy(A).addScaledVector(ax,t);
    const e=pt.distanceTo(spine);if(e<.22)d.addScaledVector(pt.clone().sub(spine).normalize(),(.22-e)/max(.3,r)*free);d.normalize()}
   if(old.angleTo(d)<.01)break;place2();
  }
 }
 f.swingBat(hand.x,hand.y,hand.z,d,fc);closeHand(f,top,hand,d);closeHand(f,low,hand.clone().addScaledVector(d,.125),d);
}
function batInHand(p,dir){const f=p.fig,b=f.b.haR;f.swingBat(b.position.x-.02,b.position.y+.02,b.position.z+.02,new V(...dir),new V(1,.2,0))}

// The bat goes in one hand and that arm still pumps, a little shorter. Near the crease he stretches low and slides it in.
function runWithBat(p,t,dt){
 let P=stride(p,t);const k=p.runningHome||0,arm=clamp(P.RH[2]/.21,-1,1)
 P.hipR[0]+=.24*k;P.spine[0]+=.30*k;P.hip[1]-=.10*k
 P.RH=mixA([-.10,lerp(-.36,-.20,clamp(arm*.5+.5)),.12+.15*arm],[-.08,-.42,.42],k)
 // Home: both feet down, still low over the bat, looking up for the umpire.
 p.home=p.v<.9?(p.home||0)+dt:0;const e=ease(clamp(p.home/.32))
 if(e>0){const S=stand();S.hip=[0,.87,0];S.hipR=[.22,0,0];S.spine=[.26,0,0];S.head=[-.06,0,0];S.LF=[.14,.085,.20];S.RF=[-.14,.085,-.20];S.LK=[.2,0,1];S.RK=[-.2,0,1];S.RH=[-.06,-.44,.34];S.LH=[.10,-.40,.26];const run=P.run;P=mixP(P,S,e);P.run=run&&e<.6}
 settleP(p,P,p.heading||0,dt,18)
 if(!p.hidden)batInHand(p,mixA([.14,-.80+.26*arm,.58],[.08,-.62,.78],k))
}
function poseRunner(t,dt){
 const p=runner;let P,face=.25,d=[-.10,-.93,.34];
 if(p.moving){runWithBat(p,t,dt);return}
 else{P=stand();P.hip=[0,.90,-.04];P.hipR=[.16,0,0];P.spine=[.18,0,0];P.head=[-.02,.12,0];P.LF=[.14,.085,.12];P.RF=[-.14,.085,-.12];P.RH=[-.04,-.44,.28];P.LH=[-.02,-.42,.24]}
 settleP(p,P,face,dt,14);if(!p.hidden)batInHand(p,d);
}
function poseUmp(dt){const P=stand();P.LH=[-.15,-.40,-.17];P.RH=[.13,-.42,-.19];P.LE=[.8,-.2,-.5];P.RE=[-.8,-.2,-.5];P.spine=[.10,0,0];P.hip=[0,.94,0];P.head=[.04,0,0];settleP(ump,P,0,dt)}
