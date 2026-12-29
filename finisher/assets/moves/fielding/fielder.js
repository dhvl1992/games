"use strict";
const wrapA=a=>a-tau*round(a/tau);
function settleP(p,P,face,dt,rate=13){// soften changes between poses
 // Once he is running the pose follows the stride at once. Smoothing it would take a third off his arm swing.
 p.runFor=P.run?min(1,(p.runFor||0)+dt):0;
 if(!p.P||p.snap){p.P=P;p.face=face;p.snap=false}
 else{const k=1-Math.exp(-dt*(rate+clamp((p.runFor-.05)/.3)*90));p.P=mixP(p.P,P,k);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*11))}
 if((P.run||p!==hitter&&p!==runner&&p!==bowler)&&!P.fly){p.P.run=P.run;const o=plant(p,{...p.P},dt);o.fly=false;place(p,o)}else place(p,p.P);
}
function place(p,P){dressHands(p);p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face;p.fig.root.visible=!p.hidden;if(!p.hidden){const E=editPose(p,P);p.fig.pose(E);const own=p!==hitter&&p!==runner&&phase!=='joy'&&phase!=='finale'&&(p!==bowler||p.act||p.receiving);if(own&&p.fig.b.hips.position.y<.7)shouldersUp(p,E);palmsToBall(p,E);posedPalms(p);if(own){naturalJoints(p);handsUp(p)}}}// batting, bowling and celebrations have their own rules// editPose: js/moves-live.js
function toLocal(p,v,out=new V()){const s=sin(p.face),k=cos(p.face),x=v.x-p.position.x,z=v.z-p.position.z;return out.set(x*k-z*s,v.y,x*s+z*k)}

// Eyes on the ball. The neck turns as far as it can, the rest is up to the body.
function watchBall(p,P){
 const v=toLocal(p,ball.position,tv),far=hypot(v.x,v.z),yaw=clamp(Math.atan2(v.x,v.z),-1.25,1.25);P.head=[clamp(-Math.atan2(v.y-1.62,max(.6,far)),-.95,.45),yaw,0];return P;
}
const tv=new V();
function poseFielder(p,t,dt){
 if(p.receiving&&shot?.relay){receivePose(p,dt);return}
 const now=poseClock(t),f=p.phase||(p.phase=rnd()*6),look=p===keeper||p.slot?Math.atan2(-p.position.x*.5,-20):Math.atan2(-p.position.x,9-p.position.z);
 let P,face=look;
 if(p.act){poseAct(p,p.act,p.clock,dt,look,t);return
 }else if(p.moving&&p.destination){
  face=Math.atan2(p.destination.x-p.position.x,p.destination.z-p.position.z);P=stride(p,t);p.now=['fielder-run',0];if(p.watch)watchBall(p,P);
 }else if(p.watch&&p.alert){// he reads it: up on his toes, small steps, facing the ball
  const o=stand();o.hip=[0,.885+.012*sin(now*9+f),-.05];o.hipR=[.16,0,0];o.spine=[.14,0,0];o.LF=[.20,.085,.04];o.RF=[-.20,.085,-.04];o.LK=[.25,0,1];o.RK=[-.25,0,1];o.LH=[-.02,-.30,.30];o.RH=[.02,-.30,.30];o.LE=[.7,-.6,-.2];o.RE=[-.7,-.6,-.2];
  P=watchBall(p,o);face=Math.atan2(ball.position.x-p.position.x,ball.position.z-p.position.z);
 }else{
  p.now=[p===keeper?'keeper-keep-crouch':p.slot?'fielder-slip':'fielder-ready',0];P=crouchP(p===keeper?'keeper':p.slot?'slip':'field',.012*sin(now*2+f));
  P.hip[0]+=.02*sin(now*.9+f);
 }
 settleP(p,P,face,dt);
}
const leftHand=(a,P)=>a.left?mirrorP(P):P;
// A fielder dealing with the ball. The dive has its own path, so it is hardly smoothed.
const throwEnd=a=>a.target||new V(0,.95,(a.end.z>0?1:-1)*10.2);
function poseAct(p,a,r,dt,look,t0=0){
 const along=Math.atan2(a.dir[0],a.dir[1]),k=a.kind;p.runFor=0;
 // The jump begins from where his feet really are, also in the middle of a step.
 if(p.doing!==a){if(k==='leap'&&p.P&&!p.snap&&!p.fresh&&p.feet)for(const n of ['L','R']){const o=p.feet[n],s=sin(p.face),c=cos(p.face),x=o.x-p.position.x,z=o.z-p.position.z;if(hypot(x,z)<.8)p.P[n+'F']=[x*c-z*s,p.P[n+'F'][1],x*s+z*c]}if(a.sprint)sprintFrom(p,a);p.doing=a}
 if(k==='leap'||k==='take'||k==='dive')p.fig.palms(r>-.32&&r<(a.tip?.35:.022))
 let P,thrown=false,pushing=false,q0=0,face=a.side?a.facing:k==='dive'||k==='pick'?along:look;
 if(k==='take'){
  P=a.juggle?juggleP(p,a,r):takeP(p,a,r);
  if(a.run2){
   const c=p.way,w=ease(clamp((c.v-1.3)/1.4));
   if(a.chest!=null){// he comes round to the ball as he runs, and turns to it fully once he slows down
    const go=Math.atan2(c.vx,c.vz),near=ease(clamp((r+.75)/.5)),base=r<0&&c.v>.3?go+wrapA(a.chest-go)*near:a.chest;face=base+wrapA(a.toBall-base)*(1-w)*(r<0?near:ease(clamp((r-.05)/.4)))
   }else if(r<0)face=p.look0=Math.atan2(ball.position.x-p.position.x,ball.position.z-p.position.z);else if(r<.8)face=p.look0??p.face;// he does not spin round with the ball in his hands
   if(r<.05&&c.v>1.3||r>=.05&&a.ran){a.ran=true;const S=stride(p,t0),go=Math.atan2(c.vx,c.vz);if(c.v>.3&&a.chest==null)face+=wrapA(go-face)*w;// taken on the run: the legs keep running under the hands
    for(const q of ['hip','hipR','LF','RF','LA','RA'])P[q]=mixA(P[q],S[q],w);P.LK=mixA(P.LK||[.1,0,1],[.1,0,1],w);P.RK=mixA(P.RK||[-.1,0,1],[-.1,0,1],w);if(w>.5)P.run=true}
   if(r<0)watchBall(p,P);
  }
 }
 else{
  if(k==='pick'||k==='barrier'){const to=throwEnd(a);if(!a.hold&&r>.10)face=Math.atan2(to.x-p.position.x,to.z-p.position.z)}
  P=k==='dive'?diveP(a,r):k==='leap'?a.fall?fallP(a,r):leftHand(a,(a.tip?tipP:leapP)(a,r,a.run2?hypot(a.run2.evx,a.run2.evz):0)):stopP(a,a.hold?min(.22,r):max(min(.22,r),throwTime(a,r)));
  if((k==='pick'||k==='barrier')&&a.lefty)P=mirrorP(P);
  if(k==='dive'&&a.launch&&r>a.launch-throwAt+.15){
   if(!p.slid&&p.P&&!p.snap){// he throws from where the dive took him, not from where it began
    const [x,,z]=p.P.hip,s=sin(p.face),c=cos(p.face);p.slid=[x*c+z*s,z*c-x*s];for(const n of ['hip','LF','RF'])p.P[n]=[p.P[n][0]-x,p.P[n][1],p.P[n][2]-z]
   }
   const q=throwEnd(a);face=Math.atan2(q.x-p.position.x,q.z-p.position.z)
   P=stopP(a,r-a.launch+throwAt)
  }else p.slid=null
  if(k==='leap')face=look;// he turns to the ball and goes straight up
  p.fig.root.position.set(p.position.x,0,p.position.z);P=fromShoulders(p,P);P.fly=true;
  // The ball is in his hand: from here on the body moves as the recorded thrower did.
  const q=k==='dive'?(a.launch?r-a.launch+throwAt:-1):k==='leap'||a.hold?-1:throwTime(a,r),w=k==='dive'?+!!p.slid:ease(clamp((q-.07)/.25));q0=q;
  if(w>0){const T=throwP(q,a.quick);P=mixP(P,a.lefty?mirrorP(T):T,w);P.rel=P.fly=true;if(shot?.fielder?.p===p)P=shortStride(shot,p,P,p.face);thrown=q>.12;pushing=q>.24&&q<.86}
 }
 p.now=thrown?[a.quick?'fielder-throw-quick':'fielder-throw',q0-.60,a]:k==='take'?[p===keeper?'keeper-keep-take':a.end.y<.95?'fielder-catch-low':a.end.y<1.65?'fielder-catch-chest':'fielder-catch-high',r,a]:[a.seat?'fielder-seat':a.fly?'fielder-fly':a.tip?'fielder-tip':a.fall?'fielder-fall':k==='dive'?(a.sprint?'fielder-dive-run':a.side?'fielder-dive-side':a.save?'fielder-dive-rope':'fielder-dive-slide'):'fielder-'+k,r,a]
 // Turn quickly into the dive while he is still on his feet.
 const go=1-Math.exp(-dt*(thrown?lerp(k==='dive'?9:18,80,ease(clamp((q0-.12)/.28))):k==='dive'?r<-a.lead+.07&&!a.fly&&!a.seat?34:70:a.soft&&r<.08?lerp(9,55,clamp((r+.30)/.30)**2):r>-.13&&r<.08?55:18));
 if(!p.P||p.snap){p.P=P;p.face=face;p.snap=false}
 else{if(a.seat)sameTurn(p.P,P);p.P=mixP(p.P,P,go);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*(k==='dive'?22:12)))}
 const at=k==='dive'&&p.slid;if(at){p.position.x+=at[0];p.position.z+=at[1]}
 if(a.turn!=null&&!a.hold&&r>0&&(k==='pick'||k==='barrier'))p.face=turnedBy(p,a,r,along);
 const off=k==='dive'||k==='leap'&&(a.fall||r<a.up+.02);place(p,off?p.P:plant(p,{...p.P},dt,pushing));if(off)p.fresh=true;palmOf(p,a);if(at){p.position.x-=at[0];p.position.z-=at[1]}
}
// Where the ball sits once he has it.
function palmOf(p,a){
 const other=inLeft(p,a),L=other?p.fig.b.haR:p.fig.b.haL,R=other?p.fig.b.haL:p.fig.b.haR,k=other?-1:1,q=(p.palm||=new V()),w=p.palmL||=new V();
 const both=L.position.distanceTo(R.position)<.24&&a.kind!=='leap'&&!a.save&&!(a.side&&a.one)||a.fall&&L.position.distanceTo(R.position)<.24;
 // Between the fingers where the hand really holds it. In gloves it lies a little deeper.
 const [gx,gy,gz]=!p.fig.hand?[-.085,-.012,.03]:!both?gripAt.one2:gripAt[(a.end?cupOf(a):p.cup3||'under')+'2'];
 q.set(gx*k,gy,gz).applyQuaternion(R.quaternion).add(R.position);w.set(-gx*k,gy,gz).applyQuaternion(L.quaternion).add(L.position);
 if(a.seat)q.lerp(w,.5*(1-smooth(.14,.34,L.position.distanceTo(R.position)))*(1-ease(clamp((p.clock-a.roll)/.14))));else if(both)q.lerp(w,.5);
 q.applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position);q.y=max(radius,q.y);
}
