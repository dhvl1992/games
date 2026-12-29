"use strict";
// ---------- 1. on his seat: he runs in under it, one leg goes out in front, he takes it at his chest, slides on his seat and rolls over backwards ----------
// The run gives the speed, the grass takes it away (slideRub in flying.js). Everything is told from his own hips, so it stays a body all the way round.
// Row: height of the hips | pitch, back, head | left thigh, knee | right thigh, knee | left hand x,y,z | right hand x,y,z   (thigh: how far it is folded up to the chest)
const seatDown=.24,seatAhead=.36;
const seatK=h=>[
 [-.34,[.89,.12,.10,-.30, .70,1.30, -.10,.30, .20,.22,.30, -.20,.22,.30]],
 [-.14,[.83,-.02,.12,-.28, 1.20,.75, -.10,.40, .10,.34,.36, -.10,.34,.36]],
 [0,[h,-.22,.16,-.12, 1.32,.30, .30,1.30, .06,.40,.30, -.06,.40,.30]],
 [.13,[lerp(h,.19,.62),-.34,.24,0, 1.30,.18, .95,2.0, .06,.37,.25, -.06,.37,.25]],
 [seatDown,[.17,-.44,.32,.10, 1.20,.16, 1.45,2.2, .06,.36,.24, -.06,.36,.24]]];
// The roll, from the moment his back goes down. Second number: how far his hips have gone back.
const rollK=[
 [0,[.17,0,-.52,.36,.12, 1.18,.22, 1.45,2.2, .06,.36,.24, -.06,.36,.24]],
 [.20,[.19,-.16,-1.40,.46,.35, 1.55,.60, 1.75,1.5, .20,.44,.30, -.16,.48,.38]],
 [.36,[.40,-.36,-2.15,.60,.70, 1.80,.35, 1.85,.70, .34,.66,.22, -.34,.60,.44]],
 [.50,[.62,-.60,-2.90,.72,.85, 1.95,.35, 1.95,.60, .34,.62,.24, -.44,.42,.46]],
 [.66,[.68,-.80,-3.75,.66,.70, 2.00,1.15, 1.90,1.0, .32,.56,.34, -.42,.40,.36]],
 [.84,[.57,-.88,-4.60,.46,.25, 1.80,1.75, 1.70,1.65, .26,.46,.46, -.34,.40,.26]],
 [1.04,[.53,-.88,-5.25,.18,-.15, 1.10,1.66, 1.02,1.60, .24,.34,.56, -.24,.42,.28]],
 [1.40,[.55,-.88,-6.20,-.06,-.12, .10,1.68, .08,1.66, .34,.34,.22, -.22,1.04,.08]]];
function seatFit(a){
 const h=clamp(a.end.y-.40,.44,.76),d=a.dir,E=a.end,b=E.x*d[0]+E.z*d[1],room=-b+sqrt(max(0,b*b+(rope-.4)**2-E.x*E.x-E.z*E.z));
 for(let v=clamp(1.1*(a.far-1)/max(.4,a.time-.7),2.8,4.6);v>2.2;v*=.9){// near the rope he goes at it slower
  const vs=max(1.1,v-1.2),ts=vs/(slideRub*gravity),back=v*.34+seatAhead;
  if(room>v*seatDown+vs*ts/2+.75&&back<a.far-.2){a.v=v;a.vs=vs;a.ts=ts;a.h0=h;a.lead=.34;a.land=seatDown;a.roll=seatDown+ts*.62;a.after=a.roll+1.75;a.push=1;a.hold=back;return back}
 }
 return null;
}
function seatP(a,r){
 const z0=a.back-seatAhead,s=clamp(r-seatDown,0,a.ts),hzRun=r<seatDown?z0+a.v*r:z0+a.v*seatDown+a.vs*s-.5*slideRub*gravity*s*s,u=r-a.roll;
 let hy,hz=hzRun,q,k;
 if(u<0){k=track(seatK(a.h0),r);if(r>seatDown){const m=track(rollK,0).slice(),e=ease(clamp((r-seatDown)/(a.roll-seatDown)));m.splice(1,1);k=mixA(k,m,e)}hy=k[0];k=k.slice(1)}
 else{k=track(rollK,u);hy=k[0];hz+=k[1];k=k.slice(2)}
 q=k[0];const [,sp,hd,lf,lk,rf,rk,lx,ly,lz,rx,ry,rz]=k,turn=q<-PI?tau:0,L=legAt(lf-q,lk,.25),R=legAt(rf-q,rk,.25),at=(x,y,z,low=.07)=>{const v=tipped([x,y,z],q);return [x,max(low,hy+v[1]),hz+v[2]]};
 const o=stand();o.rel=false;o.fly=true;o.hip=[0,hy,hz];o.hipR=[q+turn,0,0];o.spine=[sp,0,0];o.head=[q+turn+sp+hd,0,0];
 // The leg he sits down on stays where he put it until his weight has gone past.
 const plant=z0-a.v*.26+.40,off=ease(clamp((r+.12)/.26));
 o.LF=[.11,max(.085,hy+L[0]),hz+L[1]];o.RF=[-.11,max(.085,hy+R[0]),hz+R[1]];
 if(off<1){o.RF[1]=lerp(.085,o.RF[1],off);o.RF[2]=lerp(plant,o.RF[2],off)}
 o.LA=[L[2]+turn,.08];o.RA=[off<1?lerp(0,R[2],off):R[2]+turn,-.08];
 const sit=ease(clamp((r+.06)/.28))*(1-ease(clamp((u-.05)/.2)));o.LK=tipped([.15,.05,1],q);o.RK=tipped([lerp(-.2,-.9,sit),.05,1],q);
 o.LH=at(lx,ly,lz);o.RH=at(rx,ry,rz,.20);// the ball never touches the grass
 // To the ball, and into the chest with it.
 const near=ease(clamp((r+.22)/.22))*(1-ease(clamp((r-.02)/.2)));for(const [H,x] of [[o.LH,.055],[o.RH,-.055]]){H[0]=lerp(H[0],x,near);H[1]=lerp(H[1],a.end.y-.02,near);H[2]=lerp(H[2],a.back,near)}
 o.LE=tipped([.8,-.5,-.2],q);o.RE=tipped([-.8,-.5,-.2],q);
 const cup=-.6*ease(clamp((r+.15)/.12))*(1-ease(clamp((r-.02)/.08)))+.5*ease(clamp((r-.02)/.08));o.LW=o.RW=[cup,0];
 if(!a.out&&u>1.04)o.RH=mixA(o.RH,[-.12,hy+.35,hz+.30],ease(clamp((u-1.04)/.3)));
 return o;
}
// He has gone once round: the same place is a whole turn further on. The pose he had is counted from there too.
function sameTurn(was,now){for(const n of ['hipR','head','LA','RA'])if(was[n]){const k=tau*round((was[n][0]-now[n][0])/tau);if(k)was[n]=[was[n][0]-k,...was[n].slice(1)]}}

// ---------- 2. he juggles it: it pops out of both hands, he gets one hand under it, and holds it the third time ----------
// Between the touches the ball only falls. All of it is worked out once.
function juggleFit(a,s){
 const p=a.p,f=a.toBall??Math.atan2(p===bowler||p.slot?-a.spot.x*(p.slot?.5:1):s.impact.x-a.end.x,p===bowler?9-a.spot.z:p.slot?-20:s.impact.z-a.end.z),S=a.spot,put=(x,y,z)=>new V(S.x+x*cos(f)+z*sin(f),y,S.z-x*sin(f)+z*cos(f)),m=between(-.30,-.22);
 const P=[a.end.clone(),put(m,between(1.66,1.80),.44),put(-.02,between(1.36,1.48),.36)],top=[max(P[0].y,P[1].y)+between(.16,.26),P[1].y+between(.14,.22)],T=[0];
 for(let i=0;i<2;i++)T.push(T[i]+sqrt(2*(top[i]-P[i].y)/gravity)+sqrt(2*(top[i]-P[i+1].y)/gravity));
 a.juggle={P,T,up:[0,1].map(i=>sqrt(2*gravity*(top[i]-P[i].y))),done:T[2],last:{...a,end:P[2],juggle:null,run2:null}};a.after=T[2]+1.25;
}
function juggleBall(a,r,out){
 const {P,T,up}=a.juggle,i=r<T[1]?0:1,t=max(0,r-T[i]),k=t/(T[i+1]-T[i]);
 return out.set(lerp(P[i].x,P[i+1].x,k),P[i].y+up[i]*t-.5*gravity*t*t,lerp(P[i].z,P[i+1].z,k));
}
function juggleP(p,a,r){
 const J=a.juggle;if(r<=0)return takeP(p,a,r);
 const L=J.last,o=mixP(takeP(p,a,min(r,.05)),takeP(p,L,r-J.done),ease(clamp((r-.05)/.30)));if(r>=J.done)return o;
 // Hands a little lower between the touches. The right one goes up under it alone, then both.
 const S=p.fig.shoulder,q=toLocal(p,J.P[1]),v=toLocal(p,juggleBall(a,r,tv),fb),one=ease(clamp((r-.14)/(J.T[1]-.14)))*(1-ease(clamp((r-J.T[1]-.05)/.26))),wait=sin(PI*clamp((r-J.T[1])/(J.done-J.T[1]))),d=.10*sin(PI*clamp((r-J.T[1]+.30)/.30));
 o.LH=mixA(o.LH,[.14-S.L.x+.10,1.12-S.L.y,.34],one);o.RH=mixA(o.RH,[q.x-S.R.x,q.y-S.R.y-.05-d,q.z-S.R.z],one);o.LH[1]-=.10*wait;o.RH[1]-=.10*wait*(1-one);
 o.hip[0]+=q.x*.35*one;o.hip[1]-=.05*sin(PI*clamp(r/.3))+.04*wait;o.spine=[o.spine[0]-.06*one,o.spine[1],-(q.x)*.25*one];
 o.head=[clamp(-Math.atan2(v.y-1.58,.55),-.8,.5),clamp(Math.atan2(v.x,.6),-.6,.6),0];o.RW=[lerp(o.RW[0],-.75,one),0];return o;
}
