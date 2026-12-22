"use strict";
// ---------- celebrations: the batters, when they win it ----------
// The one who hit it lifts bat and helmet-high fist to the crowd; his partner runs over and they embrace.
function poseWinners(t,dt){
 const h=hitter,r=runner,meet=1.75,near=ease(clamp((t-meet+.25)/.35));
 h.position.set(-.36*near,0,8.2);r.position.set(lerp(2.0,.36,ease(clamp(t/meet))),0,lerp(1.2,8.2,ease(clamp(t/meet))));
 h.hidden=r.hidden=false;r.moving=t<meet-.10;h.moving=false;r.aim=h.position;
 const up=ease(clamp((t-.12)/.40))*(1-near),pump=.05*sin(t*9)*up;
 let P=stand();P.hip=[0,.93+.02*sin(t*9)*up,0];P.spine=[-.18*up,0,0];P.head=[-.34*up,0,0];P.LF=[.19,.085,.06];P.RF=[-.19,.085,-.06];
 P.RH=mixA([-.10,-.40,.22],[-.17,.47+pump,.05],up);P.LH=mixA([.10,-.38,.20],[.30,.42-pump,.02],up);P.LE=[.9,-.3,-.2];P.RE=[-.9,-.3,-.2];
 const hug=(p,o,s)=>{// one arm over the shoulder, one round the back
  p.fig.root.position.set(p.position.x,0,p.position.z);const q=stand();q.rel=false;q.hip=[0,.915+.012*sin(t*7),.02];q.hipR=[.10,0,0];q.spine=[.14,0,.05*s];q.head=[.06,-.35*s,0];q.LF=[.15,.085,.08];q.RF=[-.15,.085,-.08];
  q.LH=reachFor(p,o.position.x+s*.10,1.46,o.position.z+.10);q.RH=[-.26,.92,.26];q.LE=[.7,-.2,-.5];q.RE=[-.7,-.5,-.3];return fromShoulders(p,q)};
 let fh=PI,fr=Math.atan2(h.position.x-r.position.x,h.position.z-r.position.z);
 if(near>0){h.face=lerp(h.face,PI/2,.12);P=mixP(P,hug(h,r,1),near);fh=lerp(PI,PI/2,near)}
 settleP(h,P,fh,dt,16);batInHand(h,up>.3?[-.10,.96,.10]:[.10,-.90,.35]);
 let Q;if(r.moving){Q=stride(r,t);Q.RH=[-.20,.40,.10];Q.LH=[.26,.20,.16]}else Q=hug(r,h,-1);
 settleP(r,Q,fr,dt,16);batInHand(r,r.moving?[-.12,.95,.05]:[.10,-.90,.35]);
 for(const p of [h,r])p.fig.face.userData.u.uMouth.value=ease(clamp((t-.1)/.3))*.9;
}
