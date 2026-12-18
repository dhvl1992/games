"use strict";
const wrapA=a=>a-tau*round(a/tau);
function settleP(p,P,face,dt,rate=13){// soften changes between poses
 if(!p.P||p.snap||dt<=0){p.P=P;p.face=face;p.snap=false}
 else{const k=1-Math.exp(-dt*rate);p.P=mixP(p.P,P,k);p.P.fly=P.fly;p.face+=wrapA(face-p.face)*(1-Math.exp(-dt*11))}
 place(p,p.P);
}
function place(p,P){p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face;p.fig.root.visible=!p.hidden;if(!p.hidden)p.fig.pose(P)}
function toLocal(p,v,out=new V()){const s=sin(p.face),k=cos(p.face),x=v.x-p.position.x,z=v.z-p.position.z;return out.set(x*k-z*s,v.y,x*s+z*k)}

function poseFielder(p,t,dt){
 const now=performance.now()*.001,f=p.phase||(p.phase=rnd()*6),look=p.joy?0:p===keeper||p.slot?Math.atan2(-p.position.x*.5,-20):Math.atan2(-p.position.x,9-p.position.z);
 let P,face=look;
 if(p.joy){
  if(p.moving){P=runP(t*1.9+f,5);face=Math.atan2(p.aim.x-p.position.x,p.aim.z-p.position.z);P.LH=[.30,.18+.06*sin(t*9),.10];P.RH=[-.30,.18-.06*sin(t*9),.10];P.LE=[.8,-.4,-.2];P.RE=[-.8,-.4,-.2]}
  else{P=joyP(t,p.joy);face=p.joyFace||0}
 }else if(p.reach){
  face=Math.atan2(hitter.position.x-p.position.x,9-p.position.z);const keep=p.face;p.face=p.P?p.face:face;
  const R=toLocal(p,p.reach),S=p.fig.shoulder;p.face=keep;
  if(p.dive>0){
   const d=R.x>=0?1:-1,k=p.dive,c0=crouchP('slip');
   P=mixP(c0,{...c0,hip:[R.x-d*.95,max(.24,R.y*.75+.06),R.z*.5],hipR:[.10,0,-d*1.32],spine:[.05,0,-d*.15],head:[0,d*.25,-d*.5],LF:[R.x-d*1.72,max(.16,R.y*.5),-.16],RF:[R.x-d*1.66,max(.22,R.y*.5+.18),-.05],LA:[1.1,0],RA:[1.1,0],LE:[0,-.3,-.9],RE:[0,-.3,-.9]},k);
   P.fly=k>.25;const g=ease(clamp(k*1.6));
   P.LH=mixA(c0.LH,[R.x-S.L.x-.0*d,R.y-S.L.y+.03,R.z-S.L.z+.02],g);P.RH=mixA(c0.RH,[R.x-S.R.x,R.y-S.R.y-.04,R.z-S.R.z+.02],g);
  }else{
   const h=R.y,low=clamp((1.15-h)/.9),o=mixP(stand(),crouchP(p===keeper&&h<.8?'keeper':'slip'),low);
   o.hip[0]=clamp(R.x*.55,-.45,.45);o.LF[0]+=o.hip[0]*.8;o.RF[0]+=o.hip[0]*.8;if(h>1.75){const up=min(.35,h-1.75);o.hip[1]+=up;o.LF[1]+=up;o.RF[1]+=up;o.LA[0]=o.RA[0]=.5;o.fly=true}
   const lookUp=clamp((h-1.4)*.9,-.2,.75);o.head=[-lookUp,clamp(R.x*.7,-.6,.6),0];
   o.LH=[R.x-S.L.x+.045,R.y-S.L.y-.03,R.z-S.L.z];o.RH=[R.x-S.R.x-.045,R.y-S.R.y-.03,R.z-S.R.z];P=o;
  }
 }else if(p.moving&&p.destination){
  face=Math.atan2(p.destination.x-p.position.x,p.destination.z-p.position.z);P=runP(t/ (strideLen(6)/6)+f,6);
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
