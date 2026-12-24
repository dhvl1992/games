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
 if(P.neck)o.neck=flipX(P.neck);
 for(const [a,b] of ['LR','RL']){for(const k of ['F','H','E','K'])if(P[b+k])o[a+k]=flipX(P[b+k]);o[a+'A']=[P[b+'A'][0],-P[b+'A'][1],-(P[b+'A'][2]||0)];if(P[b+'W'])o[a+'W']=P[b+'W'];else delete o[a+'W']}
 return o;
}

// ---------- power comes up from the ground ----------
// Every hard movement starts in the feet. Each part follows the one below it by this many seconds; the bat or the ball is last.
const chain={feet:0,knees:.02,hips:.04,trunk:.08,shoulders:.12,elbow:.16,wrist:.19,ball:.21};
// How much earlier than the hand a part moves.
const leads=part=>chain.wrist-chain[part];
