"use strict";
// ---------- smooth movement through key poses ----------
function track(keys,t){
 const n=keys.length;if(t<=keys[0][0])return keys[0][1].slice();if(t>=keys[n-1][0])return keys[n-1][1].slice();
 let i=0;while(t>keys[i+1][0])i++;
 const [t0,a]=keys[i],[t1,b]=keys[i+1],h=t1-t0,u=(t-t0)/h,p=keys[i-1],q=keys[i+2],u2=u*u,u3=u2*u;
 return a.map((x,k)=>{
  const s=(b[k]-x)/h,s0=p?(x-p[1][k])/(t0-p[0]):0,s1=q?(q[1][k]-b[k])/(q[0]-t1):0;
  const m0=p&&s0*s>0?2*s0*s/(s0+s):0,m1=q&&s1*s>0?2*s1*s/(s1+s):0;// no overshoot
  return (2*u3-3*u2+1)*x+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*b[k]+(u3-u2)*h*m1;
 });
}
const mixA=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
function mixP(a,b,k){const o={rel:b.rel,fly:a.fly||b.fly};for(const n in b)if(Array.isArray(b[n]))o[n]=a[n]?mixA(a[n],b[n],k):b[n].slice();return o}
const stand=()=>({rel:true,hip:[0,.945,0],hipR:[0,0,0],spine:[.05,0,0],head:[0,0,0],LF:[.12,.085,0],RF:[-.12,.085,0],LA:[0,.2],RA:[0,-.2],LH:[.09,-.50,.07],RH:[-.09,-.50,.07],LE:[.5,-.2,-.8],RE:[-.5,-.2,-.8],LK:[.1,0,1],RK:[-.1,0,1]});

// The same pose for a left-hander: left and right change places.
const flipX=v=>[-v[0],v[1],v[2]],flipTurn=v=>[v[0],-v[1],-v[2]];
function mirrorP(P){
 const o={...P,hip:flipX(P.hip),hipR:flipTurn(P.hipR),spine:flipTurn(P.spine),head:flipTurn(P.head)};
 for(const [a,b] of ['LR','RL']){for(const k of ['F','H','E','K'])if(P[b+k])o[a+k]=flipX(P[b+k]);o[a+'A']=[P[b+'A'][0],-P[b+'A'][1]]}
 return o;
}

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

function crouchP(type,b=0){
 const o=stand();
 if(type==='keeper'){o.hip=[0,.50+b,-.16];o.hipR=[.42,0,0];o.spine=[.42,0,0];o.head=[.02,0,0];o.LF=[.21,.12,.02];o.RF=[-.21,.12,.02];o.LA=[.28,.5];o.RA=[.28,-.5];o.LK=[.62,0,.8];o.RK=[-.62,0,.8];o.LH=[-.12,-.36,.36];o.RH=[.12,-.36,.36];o.LE=[.8,-.4,-.3];o.RE=[-.8,-.4,-.3]}
 else if(type==='slip'){o.hip=[0,.64+b,-.20];o.hipR=[.62,0,0];o.spine=[.42,0,0];o.head=[-.02,0,0];o.LF=[.27,.085,.02];o.RF=[-.27,.085,.02];o.LA=[0,.4];o.RA=[0,-.4];o.LK=[.35,0,1];o.RK=[-.35,0,1];o.LH=[-.12,-.40,.26];o.RH=[.12,-.40,.26];o.LE=[.8,-.4,-.3];o.RE=[-.8,-.4,-.3]}
 else{o.hip=[0,.80+b,-.14];o.hipR=[.42,0,0];o.spine=[.36,0,0];o.head=[.02,0,0];o.LF=[.25,.085,0];o.RF=[-.25,.085,0];o.LA=[0,.35];o.RA=[0,-.35];o.LK=[.25,0,1];o.RK=[-.25,0,1];o.LH=[-.02,-.46,.16];o.RH=[.02,-.46,.16]}
 return o;
}
