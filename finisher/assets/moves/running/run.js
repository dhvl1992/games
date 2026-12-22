"use strict";
// ---------- running: bowlers, batters and fielders all use this stride ----------
function runP(u,v){
 const k=clamp(v/6.4,.35,1.1),C=1.15+1.75*k,s=.27,a=s*C/2,o=stand();
 const foot=p=>{p-=floor(p);
  if(p<s){const q=p/s,late=ease(clamp((q-.55)/.45));return [a-2*a*q,.085+.10*late,.75*late-.12*(1-clamp(q*4))]}
  const q=(p-s)/(1-s),e=ease(q);return [lerp(-a-.10*sin(PI*q),a,e)+.10*sin(PI*q)*q,.085+.10*(1-e)+(.40*k)*sin(PI*Math.pow(q,.72)),lerp(.95,-.12,e)]};
 const l=foot(u),r=foot(u+.5),w=tau*u,sw=cos(w+.3);
 o.hip=[.015*sin(w),.885-.02*k+.035*k*cos(2*w-2.4),0];o.hipR=[.10+.05*k,-.16*sw,.04*sw];o.spine=[.10+.06*k,.42*sw,-.04*sw];o.head=[.03,0,0];
 o.LF=[.07,l[1],l[0]];o.RF=[-.07,r[1],r[0]];o.LA=[l[2],.05];o.RA=[r[2],-.05];
 const arm=q=>[-.02-.06*max(0,q),-.27+.13*max(0,q)+.02*max(0,-q),.07+.29*q*(.6+.5*k)];
 const L=arm(-sw),R=arm(sw);o.LH=[.04-L[0]*-1,L[1],L[2]];o.RH=[-.04-L[0],R[1],R[2]];o.LE=[.35,-.5,-.8];o.RE=[-.35,-.5,-.8];
 return o;
}
const strideLen=v=>1.15+1.75*clamp(v/6.4,.35,1.1);


// A runner covers ground with his feet: the stride follows the distance he has really moved, never a clock.
// He leans in when he speeds up and sits back when he slows down.
function stride(p,t){
 const h=t-(p.rt??t),x=p.position.x-(p.rx??p.position.x),z=p.position.z-(p.rz??p.position.z);let d=hypot(x,z);if(d>1.5||h<0||h>.3)d=0;
 p.rt=t;p.rx=p.position.x;p.rz=p.position.z;
 const old=p.v??3;if(h>0&&h<=.3)p.v=lerp(old,min(8,d/h),1-Math.exp(-h*10));else p.v=old;
 p.ph=(p.ph??rnd())+d/strideLen(p.v);const P=runP(p.ph,p.v),push=h>0?clamp((p.v-old)/h*.022,-.20,.24):0;
 p.push=lerp(p.push||0,push,.2);P.hipR[0]+=p.push;P.hip[1]-=abs(p.push)*.12;P.run=true;return P;
}
