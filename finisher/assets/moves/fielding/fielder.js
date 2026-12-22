"use strict";
const wrapA=a=>a-tau*round(a/tau);
function settleP(p,P,face,dt,rate=13){// soften changes between poses
 if(!p.P||p.snap||dt<=0){p.P=P;p.face=face;p.snap=false}
 else{const k=1-Math.exp(-dt*rate);p.P=mixP(p.P,P,k);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*11))}
 if((P.run||p!==hitter&&p!==runner&&p!==bowler)&&!P.fly){p.P.run=P.run;const o=plant(p,{...p.P},dt);o.fly=false;place(p,o)}else place(p,p.P);
}
function place(p,P){p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face;p.fig.root.visible=!p.hidden;if(!p.hidden)p.fig.pose(P)}
function toLocal(p,v,out=new V()){const s=sin(p.face),k=cos(p.face),x=v.x-p.position.x,z=v.z-p.position.z;return out.set(x*k-z*s,v.y,x*s+z*k)}

function poseFielder(p,t,dt){
 const now=performance.now()*.001,f=p.phase||(p.phase=rnd()*6),look=p.joy?0:p===keeper||p.slot?Math.atan2(-p.position.x*.5,-20):Math.atan2(-p.position.x,9-p.position.z);
 let P,face=look;
 if(p.joy){
  if(p.moving){P=stride(p,t);face=Math.atan2(p.aim.x-p.position.x,p.aim.z-p.position.z);P.LH=[.30,.18+.06*sin(t*9),.10];P.RH=[-.30,.18-.06*sin(t*9),.10];P.LE=[.8,-.4,-.2];P.RE=[-.8,-.4,-.2]}
  else{P=joyP(t,p.joy);face=p.joyFace||0}
 }else if(p.act){poseAct(p,p.act,p.clock,dt,look);return
 }else if(p.moving&&p.destination){
  face=Math.atan2(p.destination.x-p.position.x,p.destination.z-p.position.z);P=stride(p,t);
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
function poseAct(p,a,r,dt,look){
 const along=Math.atan2(a.dir[0],a.dir[1]),k=a.kind;let P,face=k==='dive'||k==='pick'?along:look;
 if(k==='take')P=takeP(p,a,r);
 else{
  if(k==='pick'||k==='barrier'){const to=throwEnd(a);if(r>.10)face=Math.atan2(to.x-p.position.x,to.z-p.position.z)}
  P=k==='dive'?diveP(a,r):k==='leap'?leapP(a,r):stopP(a,r);
  if(k==='leap')face=a.far>.6?along:look;
  p.fig.root.position.set(p.position.x,0,p.position.z);P=fromShoulders(p,P);P.fly=true;
 }
 // Turn quickly into the dive while he is still on his feet.
 const go=1-Math.exp(-dt*(k==='dive'?r<-a.lead+.07?34:70:r>-.13&&r<.08?55:18));
 if(!p.P||p.snap||dt<=0){p.P=P;p.face=face;p.snap=false}
 else{p.P=mixP(p.P,P,go);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*(k==='dive'?22:12)))}
 place(p,k==='dive'||k==='leap'?p.P:plant(p,{...p.P},dt));if(k==='dive'||k==='leap')p.fresh=true;palmOf(p,a);
}
// Where the ball sits once he has it.
function palmOf(p,a){
 const L=p.fig.b.haL,R=p.fig.b.haR,q=(p.palm||=new V()),w=p.palmL||=new V();
 q.set(-.085,-.012,.03).applyQuaternion(R.quaternion).add(R.position);w.set(.085,-.012,.03).applyQuaternion(L.quaternion).add(L.position);
 if(q.distanceTo(w)<.24&&a.kind!=='leap')q.lerp(w,.5);
 q.applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position);q.y=max(radius,q.y);
}
