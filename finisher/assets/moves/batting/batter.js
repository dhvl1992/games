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
function solveBatter(t,dt){
 const m=batSide(),p=hitter,f=p.fig,now=poseClock(t),live=shot&&t>0&&shot.decided,s=shot;
 if(p.moving){runWithBat(p,t,dt);return}
 p.face=m*PI/2;
 const k=s?(s.from==null?1:min(1,s.from+t/.6)):ease(clamp(elapsed/.95)),rel=live?t-s.contact:-9,idle=ease(clamp((-.62-rel)/.2));
 const L=stance.lean*k,Dp=stance.depth*k,A=stance.aggro*k;
 const tap=idle*max(0,sin(now*(2.6+5.4*A)))*(sin(now*(.6+1.2*A))>-.4?1:0),sway=idle*(stance.fake?sin(now*3.3)*.022:sin(now*1.3)*.012),breath=idle*sin(now*2.4)*.006;
 const W=standingOf(s?.batter||striker),P={rel:false,hip:[.02+.075*Dp+sway,.872+W.low*.7-.03*A+breath-.02*abs(Dp),-.06],hipR:[.25+W.bend*.4,.12-.18*L,0],spine:[.27+W.bend,.12,0],head:[.16,1.36,0],neck:[.022,-.012,.024],// he pushes his head out over the line of the ball
  LF:[.23+W.wide+.05*Dp,.085,.03+.15*L],RF:[-.21-W.wide+.03*Dp,.085,-.02],LA:[0,.38-.35*L],RA:[0,.02],LK:[.25,0,1],RK:[-.12,0,1]};
 // He waits with his hands at the belt and the bat behind him. The keener he is to hit, the higher it is.
 let hand=[-.02+.03*Dp,.785+W.low*.9-W.bend*.35+.14*A-.02*abs(Dp)+.012*tap,.235-W.bend*.1],dir=new V(-.86+.10*A,-.46+1.05*A+.16*tap*(.5+A),.20).normalize().toArray(),face=[.25-.45*A,-.80+.55*A,.50+.35*A];// lifted straight back from the ground, the hitting face looks down and a little to the off side
 let bat=null;
 if(live){
  const B=shotBook[s.shot],I=new V(p.position.z-s.impact.z,s.impact.y,m*(s.impact.x-p.position.x)),high=clamp((I.y-.55)/.55),off=clamp((I.z-.28)/.35);
  // u: from the ball up the blade to his hands. A level bat reaches out to the ball, an upright one hangs over it.
  const flat=B.flat>.5?max(B.flat*.92,ease(high)*B.flat):max(B.flat,ease(high)*.42),lead=B.back?-clamp((I.x-.40)*1.1,.02,.45):B.hold?.10:-.06;
  const u=new V(lerp(lead,lerp(-.86,-.34,off),flat),lerp(.965,B.knee?.30:.14,flat),lerp(-.22,lerp(-.42,-.92,off),flat)).normalize();
  const miss=s.miss?(s.wicket==='Bowled'?.13:.10)*(s.across>=0?-1:1):s.edge?-.054*Math.sign(s.across||1):-s.across*.65;
  const aim=I.clone();aim.z+=miss;if(s.miss)aim.y+=.05;
  const Hc=aim.clone().addScaledVector(u,.64);Hc.y=max(Hc.y,.50);
  const D0=aim.clone().sub(Hc).normalize(),n=s.miss?new V(1,0,.1):new V(-s.normal.z,max(-.2,s.normal.y*.6),s.normal.x*m);
  bat={B,Hc,D0,n,was:[hand,dir,face]};
  // Measured follow-through medians (s). Group similar strokes where labels differ.
  bat.finish=({cover:.458,straight:.458,on:.461,cut:.445,hook:.458,flick:.457})[s.shot]||.456;
  bat.settle=B.hold||s.wicket?0:ease(clamp((rel-bat.finish)/.53))
  // From the ground up: foot down, then hips, then shoulders, then hands, then the bat.
  const step=ease(clamp((rel+.46)/.28)),air=sin(PI*clamp((rel+.46)/.28)),drive=ease(clamp((rel+.17)/.34)),chest=ease(clamp((rel+.13)/.40));
  const toBall=clamp(I.z-.20,-.12,.42),[a0,a1]=B.at,[e0,e1]=B.end,R0=[P.RF[0],P.RF[2]],L0=[P.LF[0],P.LF[2]],r0=P.hipR,q0=P.spine,h0=P.hip;
  if(B.knee){// the sweep: right down on the back knee
   const st=ease(clamp((rel+.44)/.30));
   P.LF=[lerp(P.LF[0],clamp(I.x+.02,B.step-.20,B.step+.06),st),.085+.07*sin(PI*clamp((rel+.44)/.30)),lerp(P.LF[2],toBall*.45,st)];P.LA=[-.15*air,lerp(P.LA[1],.75,st)];
   P.RF=[lerp(P.RF[0],-.34,st),lerp(.085,.10,st),P.RF[2]];P.RA=[1.25*st,.05];P.RK=mixA(P.RK,[.35,-1,.25],st);P.LK=mixA(P.LK,[1,.4,.35],st);
   P.hip=mixA(P.hip,[B.hips[0],B.hips[1],B.hips[2]+toBall*.35],st);
  }else{
   const w=track([[-.52,[.5]],[-.34,[B.back?.62:.36]],[-.15,[B.back?lerp(.2,B.w[0],.5):lerp(.5,B.w[0],.6)]],[0,[B.w[0]]],[.26,[B.w[1]]],[4,[B.w[1]]]],rel)[0];
   const leg=track([[-.52,[.785]],[-.30,[.785]],[-.04,[B.leg[0]]],[.06,[B.leg[0]]],[.30,[B.leg[1]]],[4,[B.leg[1]]]],rel)[0],go=ease(clamp((rel+.52)/.24));
   if(B.back){
    // Back foot goes back and across, then the front foot comes with it.
    const f2=ease(clamp((rel+.32)/.26)),a2=sin(PI*clamp((rel+.32)/.26)),op=B.open?ease(clamp((rel+.24)/(B.kick?.50:.26))):0,ku=B.open?sin(PI*clamp((rel+.24)/(B.kick?.50:.26))):0;
    const bx=clamp(I.x-B.ball-.09-B.w[0]*(B.wide-.18),-.46,.34),bz=clamp(I.z-B.side,-.16,.46),fx=bx+B.wide;
    const at=[lerp(R0[0],bx,step),lerp(R0[1],bz,step)],turn=.02+(B.open?.95:.35)*drive*(B.w[1]>B.w[0]||B.open?1:0);
    let q=onToes(at,.02,turn,(B.heel||0)*step+(B.open?.42:0)*drive);q.F[1]+=.05*air;P.RF=q.F;P.RA=q.A;
    const L=[lerp(L0[0],fx,f2),lerp(L0[1],bz-.04,f2)],lx=lerp(L[0],fx-.02,op),lz=lerp(L[1],B.open||0,op),yaw=lerp(P.LA[1],B.open?1.25:.55,B.open?op:f2);
    P.hip=hipOver([lx,.085,lz],P.RF,w,leg,B.out);
    q=freeLeg(P.hip,1,[lx,lz],yaw,yaw,(B.heel||0)*f2+(B.open?0:.30*f2));q.F[1]+=.05*a2*(B.open?0:1)+(B.kick||.07)*ku;if(B.open)q.A[0]-=.35*ku;P.LF=q.F;P.LA=q.A;
   }else{
    // A stride to the ball, heel first. The back foot stays where it is and turns up on its toes as the weight goes through.
    const fx=clamp(I.x-.10,B.step-.24,B.step+.04);
    P.LF=[lerp(L0[0],fx,step),.085+.075*air,lerp(L0[1],clamp(I.z-(B.clear?.46:.32),B.clear?-.20:-.16,B.clear?.40:.34),step)];P.LA=[-.32*air,lerp(P.LA[1],B.clear?1.15:.85,step)];
    P.hip=hipOver([P.LF[0],.085,P.LF[2]],[R0[0],.085,R0[1]],w,leg,B.out);
    const q=freeLeg(P.hip,-1,R0,.02,.02+(B.hold?.25:.95)*drive,.12*step+(B.hold?.1:.55)*drive);P.RF=q.F;P.RA=q.A;
   }
   P.hip=mixA(h0,P.hip,go);P.fly=true;// the legs are already worked out: nothing may pull the hips down
   P.LK=mixA(P.LK,[sin(P.LA[1])+.10,.05,cos(P.LA[1])],step);P.RK=mixA(P.RK,[sin(P.RA[1])*1.1-.10,.05,cos(P.RA[1])],drive);
  }
  // The turn: wound up a little against the hips, then hips first and shoulders after them.
  const coil=clamp((rel+.52)/.22)*(1-drive);
  P.hipR=mixA(mixA(r0,a0,ease(clamp((rel+.44)/.30))),e0,ease(clamp((rel+.18)/.25)));P.hipR[1]-=.10*coil;
  P.spine=mixA(mixA(q0,a1,ease(clamp((rel+.38)/.30))),e1,ease(clamp((rel+.12)/.24)));P.spine[1]-=.26*coil*(1-chest);
  // His eyes stay on the ball, and still on the spot for a moment after he has hit it.
  const eye=(q,k)=>{P.head=mixA(P.head,q,k)};
  eye([.42,1.22,0],ease(clamp((rel+.25)/.25)));
  const over=ease(clamp((rel+.30)/.26))*(1-ease(clamp((rel-.14)/.26)));P.neck=mixA(P.neck,[.045,-.035,.045],over);
  const gone=(s.miss||s.edge)?-.5:PI/2-m*s.a*rad;
  eye([(s.shot==='loft'||s.shot==='hook')&&!s.miss?-.24:.05,clamp(gone,-.8,2.6),0],ease(clamp((rel-.13)/.34)));
  // Unload the shoulders after the blade finishes, eyes still on the ball.
  const relax=bat.settle
  P.spine[1]*=1-.22*relax;P.spine[0]+=.065*relax;P.hipR[1]*=1-.12*relax
  P.head[0]+=.08*relax
  // Bowled: the bat drops, he looks back, then down.
  const g=s.wicket==='Bowled'?ease(clamp((rel-s.duration-.10)/.55)):0;
  if(g){const g2=ease(clamp((rel-s.duration-.75)/.6));P.hip=mixA(P.hip,[.12,.90,-.02],g);P.hipR=mixA(P.hipR,[.14,.45,0],g);P.spine=mixA(P.spine,[.34,-.2+.25*g2,0],g);P.head=mixA(P.head,[lerp(.35,.62,g2),lerp(-1.05,.30,g2),0],g);P.RA=mixA(P.RA,[0,.1],g);P.RF[1]=lerp(P.RF[1],.085,g);
   bat.down=g}
 }
 // Legs, trunk and head first. Then the arms, which hang on the chest.
 const M=m<0?mirrorP(P):P;f.root.position.set(p.position.x,0,p.position.z);f.root.rotation.y=p.face;f.root.visible=!p.hidden;
 f.pose({...M,rel:true,LH:[.1,-.4,.2],RH:[-.1,-.4,.2]});
 swingArms(f,M,m,bat,rel,[hand,dir,face],dt);
 p.P={...M,rel:true,LH:[0,-.4,.2],RH:[0,-.4,.2]};
}
const elbowFront=[[-.62,[.12,-.95,.30]],[-.34,[.30,-.60,.75]],[-.08,[.45,.10,.85]],[0,[.45,.45,.75]],[.08,[.40,.75,.50]],[.24,[.55,.35,.75]],[4,[.55,.30,.75]]];
const elbowBack=[[-.62,[-.05,-.95,-.35]],[-.34,[-.05,-.75,-.65]],[-.06,[.05,-.95,-.25]],[.08,[.30,-.90,-.25]],[.26,[.45,-.70,-.55]],[4,[.45,-.70,-.55]]];
const mid=new V(),chestF=new V(),chestL=new V();
// The swing: hands travel with the chest, meet the ball, and finish round the body. Both hands stay on the handle.
function swingArms(f,P,m,bat,rel,idle,dt){
 const top=m>0?'L':'R',low=m>0?'R':'L',X=v=>[v[0]*m,v[1],v[2]];// the tables are for a right-hander
 const frame=()=>{mid.copy(f.shoulder.L).add(f.shoulder.R).multiplyScalar(.5);chestF.set(0,0,1).applyQuaternion(f.b.chest.quaternion);chestF.y=0;chestF.normalize();chestL.set(chestF.z,0,-chestF.x).multiplyScalar(m)};
 const byChest=v=>[chestF.x*v[0]+chestL.x*v[2],v[1],chestF.z*v[0]+chestL.z*v[2]],from=v=>[v[0]-mid.x,v[1]-mid.y,v[2]-mid.z];
 frame();let hand,d,fc;
 const solve=()=>{
  if(!bat){hand=new V(...X(idle[0]));d=new V(...X(idle[1])).normalize();fc=new V(...X(idle[2]));return}
  const {B,Hc,D0,n,was}=bat,level=B.flat>.5,high=B.lift*(B.knee?1.2:1);
  const hold=[[.10,[.03,.01,0],0,0],[.34,[.04,.02,0],0,0]];
  const rows=[[-.62,from(X(was[0])),X(was[1]),X(was[2])],
   [-.36,byChest([.23,-.21+high,-.20]),X([-.50,.86,.08]),X([-.2,-.1,.97])],
   [-.17,byChest([.24,-.20+high,-.22]),X([-.62,.76,.12]),X([-.3,-.15,.94])],
   [-.07,mixA(byChest([.20,-.30,-.22]),from(X([Hc.x,Hc.y,Hc.z])),.42),X(level?[-.80,.05,.60]:[-.93,-.34,.12]),X(level?[.6,0,.75]:[.1,-.85,.5])],
   [0,from(X([Hc.x,Hc.y,Hc.z])),X(D0.toArray()),X(n.toArray())]];
  if(B.hold)for(const [t,o] of hold)rows.push([t,from(X([Hc.x+o[0],Hc.y+o[1],Hc.z])),X(D0.toArray()),X([1,-.1,.1])]);
  else for(const k of B.swing){
   // Keep fast hand acceleration around contact. Stretch only the deceleration tail.
   const c=k[1]==='c',v=k.slice(c?2:1),end=B.swing.at(-1)[0]
   const peak=level?.14:.15,split=min(peak,end*.65)
   const when=k[0]<=split?k[0]*.52:split*.52+(bat.finish-split*.52)*(k[0]-split)/(end-split)
   rows.push([when,...(c?v.map(byChest):[X(v[0]),X(v[1]),X(v[2])])])}
  rows.push([5,...rows.at(-1).slice(1)]);
  const at=i=>track(rows.map(r=>[r[0],r[i]]),rel);
  hand=new V(...at(1)).add(mid);d=new V(...at(2)).normalize();fc=new V(...at(3));
  if(bat.settle){
   hand.y-=.19*bat.settle
   hand.lerp(mid.clone().addScaledVector(chestF,.32),.20*bat.settle)
   d.applyAxisAngle(chestL,.29*bat.settle);fc.applyAxisAngle(chestL,.29*bat.settle)
  }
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
 const lead=rel>-9&&bat?rel:-9,wantT=new V(...byChest(track(elbowFront,lead))).normalize(),wantL=new V(...byChest(track(elbowBack,lead))).normalize();
 const interval=f.lastArm==null?0:rel-f.lastArm
 f.armStep=rel===-9?clamp(dt,0,.08):clamp(interval,0,.08)
 const jump=f.lastArm==null||interval<0||interval>.12;f.lastArm=rel;let first=true;
 P.rel=false;P.fly=true;
 // Repeated IK passes refine a single frame. Spend the smoothing interval once.
 const place2=()=>{
  for(let i=0;i<4;i++)for(const s of ['L','R']){const S=f.shoulder[s],g=hand.clone().addScaledVector(d,s===top?0:.125),e=g.distanceTo(S);if(e>.575)hand.addScaledVector(S.clone().sub(g).normalize(),e-.575);else if(e<.20)hand.addScaledVector(g.sub(S).normalize(),.20-e)}
  for(const s of [top,low]){const r=holdArm(f,s,hand.clone().addScaledVector(d,s===top?0:.125),d,s===top?wantT:wantL,jump&&first,lead<-.5,first?f.armStep:0);P[s+'H']=r.W.toArray();P[s+'E']=r.pole.toArray()}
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
