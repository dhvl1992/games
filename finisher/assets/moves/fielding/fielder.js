"use strict";
const wrapA=a=>a-tau*round(a/tau);
function settleP(p,P,face,dt,rate=13){// soften changes between poses
 if(!p.P||p.snap||dt<=0){p.P=P;p.face=face;p.snap=false}
 else{const k=1-Math.exp(-dt*rate);p.P=mixP(p.P,P,k);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*11))}
 if((P.run||p!==hitter&&p!==runner&&p!==bowler)&&!P.fly){p.P.run=P.run;const o=plant(p,{...p.P},dt);o.fly=false;place(p,o)}else place(p,p.P);
}
function place(p,P){p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face;p.fig.root.visible=!p.hidden;if(!p.hidden)p.fig.pose(P)}
function toLocal(p,v,out=new V()){const s=sin(p.face),k=cos(p.face),x=v.x-p.position.x,z=v.z-p.position.z;return out.set(x*k-z*s,v.y,x*s+z*k)}

// Eyes on the ball. The neck turns as far as it can, the rest is up to the body.
function watchBall(p,P){
 const v=toLocal(p,ball.position,tv),far=hypot(v.x,v.z),yaw=clamp(Math.atan2(v.x,v.z),-1.25,1.25);P.head=[clamp(-Math.atan2(v.y-1.62,max(.6,far)),-.95,.45),yaw,0];return P;
}
const tv=new V();
function poseFielder(p,t,dt){
 const now=performance.now()*.001,f=p.phase||(p.phase=rnd()*6),look=p.joy?0:p===keeper||p.slot?Math.atan2(-p.position.x*.5,-20):Math.atan2(-p.position.x,9-p.position.z);
 let P,face=look;
 if(p.joy){
  if(p.moving){P=stride(p,t);face=Math.atan2(p.aim.x-p.position.x,p.aim.z-p.position.z);P.LH=[.30,.18+.06*sin(t*9),.10];P.RH=[-.30,.18-.06*sin(t*9),.10];P.LE=[.8,-.4,-.2];P.RE=[-.8,-.4,-.2]}
  else{P=joyP(t,p.joy);face=p.joyFace||0}
 }else if(p.act){poseAct(p,p.act,p.clock,dt,look,t);return
 }else if(p.moving&&p.destination){
  face=Math.atan2(p.destination.x-p.position.x,p.destination.z-p.position.z);P=stride(p,t);if(p.watch)watchBall(p,P);
 }else if(p.watch&&p.alert){// he reads it: up on his toes, small steps, facing the ball
  const o=stand();o.hip=[0,.885+.012*sin(now*9+f),-.05];o.hipR=[.16,0,0];o.spine=[.14,0,0];o.LF=[.20,.085,.04];o.RF=[-.20,.085,-.04];o.LK=[.25,0,1];o.RK=[-.25,0,1];o.LH=[-.02,-.30,.30];o.RH=[.02,-.30,.30];o.LE=[.7,-.6,-.2];o.RE=[-.7,-.6,-.2];
  P=watchBall(p,o);face=Math.atan2(ball.position.x-p.position.x,ball.position.z-p.position.z);
 }else{
  P=crouchP(p===keeper?'keeper':p.slot?'slip':'field',.012*sin(now*2+f));
  P.hip[0]+=.02*sin(now*.9+f);
 }
 settleP(p,P,face,dt);
}
function joyP(t,kind){
 const o=stand(),w=t*5.4+kind,j=max(0,sin(w)),land=max(0,-sin(w));
 o.fly=j>.02;o.hip=[0,.945+.30*j-.13*land,0];o.LF=[.15,.085+.30*j,-.04-.16*j];o.RF=[-.15,.085+.30*j,.02-.22*j];o.LA=[.75*j,.2];o.RA=[.85*j,-.2];
 o.spine=[-.10+.16*land,0,.05*sin(w*.5)];o.hipR=[.06*land,.15*sin(w*.5),0];o.head=[-.16,0,0];
 const pump=.10*sin(w+.6);
 if(kind>1.5){o.LH=[.20,.46+pump,.10];o.RH=[-.20,.46-pump*.3,.10];o.LE=[.9,-.1,-.3];o.RE=[-.9,-.1,-.3]}
 else{o.RH=[-.10,.40+pump*1.4,.22];o.RE=[-.8,-.2,.3];o.LH=[.30,-.16,.20];o.LE=[.8,-.6,-.3]}
 return o;
}

// A fielder dealing with the ball. The dive has its own path, so it is hardly smoothed.
const throwEnd=a=>new V(0,.95,(a.end.z>0?1:-1)*10.2);
function poseAct(p,a,r,dt,look,t0=0){
 const along=Math.atan2(a.dir[0],a.dir[1]),k=a.kind;let P,face=k==='dive'||k==='pick'?along:look;
 if(k==='take'){
  P=takeP(p,a,r);
  if(a.run2){
   const c=p.way,w=ease(clamp((c.v-1.3)/1.4));
   if(r<0)face=p.look0=Math.atan2(ball.position.x-p.position.x,ball.position.z-p.position.z);else if(r<.8)face=p.look0??p.face;// he does not spin round with the ball in his hands
   if(r<.05&&c.v>1.3||r>=.05&&a.ran){a.ran=true;const S=stride(p,t0),go=Math.atan2(c.vx,c.vz);if(c.v>.3)face+=wrapA(go-face)*w;// taken on the run: the legs keep running under the hands
    for(const q of ['hip','hipR','LF','RF','LA','RA'])P[q]=mixA(P[q],S[q],w);P.LK=mixA(P.LK||[.1,0,1],[.1,0,1],w);P.RK=mixA(P.RK||[-.1,0,1],[-.1,0,1],w);if(w>.5)P.run=true}
   if(r<0)watchBall(p,P);
  }
 }
 else{
  if(k==='pick'||k==='barrier'){const to=throwEnd(a);if(r>.10)face=Math.atan2(to.x-p.position.x,to.z-p.position.z)}
  P=k==='dive'?diveP(a,r):k==='leap'?leapP(a,r,a.run2?hypot(a.run2.evx,a.run2.evz):0):stopP(a,r);
  if(k==='leap')face=look;// he turns to the ball and goes straight up
  p.fig.root.position.set(p.position.x,0,p.position.z);P=fromShoulders(p,P);P.fly=true;
 }
 // Turn quickly into the dive while he is still on his feet.
 const go=1-Math.exp(-dt*(k==='dive'?r<-a.lead+.07?34:70:r>-.13&&r<.08?55:18));
 if(!p.P||p.snap||dt<=0){p.P=P;p.face=face;p.snap=false}
 else{p.P=mixP(p.P,P,go);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*(k==='dive'?22:12)))}
 const off=k==='dive'||k==='leap'&&r<a.up+.02;place(p,off?p.P:plant(p,{...p.P},dt));if(off)p.fresh=true;palmOf(p,a);
}
// Where the ball sits once he has it.
function palmOf(p,a){
 const L=p.fig.b.haL,R=p.fig.b.haR,q=(p.palm||=new V()),w=p.palmL||=new V();
 q.set(-.085,-.012,.03).applyQuaternion(R.quaternion).add(R.position);w.set(.085,-.012,.03).applyQuaternion(L.quaternion).add(L.position);
 if(q.distanceTo(w)<.24&&a.kind!=='leap')q.lerp(w,.5);
 q.applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position);q.y=max(radius,q.y);
}
