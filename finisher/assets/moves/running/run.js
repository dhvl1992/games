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

