"use strict";
// ---------- where the power comes from ----------
// The feet and the legs come from video (motion.js). The swing itself is worked out for every ball with physics:
//   ground -> hips -> chest -> arms -> bat.   The arms and the bat are two rods with a hinge, the wrists.
//   The chest pulls the arms round. The wrists stay cocked at first, so the heavy bat trails behind. Then they let go, the bat
//   is thrown past the hands, and it is fastest at the ball. How hard he has to pull is solved from the speed the bat needs.
// One turn about one axis: the bat goes up once, comes down once, and never turns back.
// All for a right-hander: x to the bowler, y up, z to the off side.  Turns: 0 side-on, + opens to the bowler.
// ball: where the feet expect the ball   d: which way the bat points at the hit   v: which way it travels when he misses
// top, end: [hands from between the shoulders, the way the bat points] at the top of the backswing and after the finish
// lean, side: how far his trunk leans to where he looks, and away from the bowler, at the same three moments
// hips, chest: turn at the top, at the hit, at the finish
const V3=(...a)=>new V(...a);
const upright={lean:[.48,.68,.34],side:[-.06,-.26,-.06],hips:[-.02,.50,.95],chest:[-.42,.32,1.02],top:[[-.27,-.10,.24],[-.28,.93,-.12]],end:[[.42,.01,.21],[.10,.94,-.34]]};
const swings={
 cover:{...upright,ball:[.38,.75],d:[-.06,-.95,.28],v:[.75,.1,.6]},
 straight:{...upright,ball:[.38,.45],d:[-.04,-.98,.14],v:[1,.1,0]},
 on:{...upright,ball:[.38,.25],d:[-.04,-.98,.12],v:[.85,.1,-.4],hips:[-.02,.62,1.12],chest:[-.40,.46,1.28],end:[[.44,.01,.14],[.02,.92,-.40]]},
 loft:{...upright,ball:[.38,.50],d:[.02,-.96,.24],v:[.95,.35,0],lean:[.42,.32,-.02],side:[0,.04,.14],hips:[-.08,.68,1.40],chest:[-.55,.48,1.62],top:[[-.29,-.02,.22],[-.10,.97,-.22]],end:[[.43,.055,-.16],[-.62,.55,-.55]]},
 flick:{...upright,ball:[.38,.20],d:[.10,-.95,.20],v:[.55,.15,-.8],lean:[.44,.42,.18],side:[-.02,-.04,0],hips:[.02,.62,1.05],chest:[-.32,.50,1.22],end:[[.38,.03,-.19],[-.05,.88,-.48]]},
 sweep:{ball:[1.04,.20],d:[.62,-.50,.60],v:[.45,.05,-.9],lean:[.46,.46,.26],side:[-.04,-.06,.04],hips:[.20,.99,1.39],chest:[-.18,1.27,1.98],top:[[-.24,-.06,.26],[-.45,.84,.06]],end:[[.35,-.18,-.30],[-.42,.08,-.90]]},
 pull:{ball:[.96,.10],d:[.66,-.22,.72],v:[.45,.0,-.9],lean:[.38,.20,.08],side:[0,.10,.10],hips:[-.04,1.05,1.40],chest:[-.40,1.28,2.06],top:[[-.27,-.02,.24],[-.40,.90,-.02]],end:[[.35,-.03,-.31],[-.70,.50,-.52]]},
 cut:{ball:[.38,.95],d:[-.42,-.38,.82],v:[.75,-.02,.6],lean:[.38,.40,.22],side:[.04,.06,.04],hips:[.04,.22,.48],chest:[-.62,-.02,.62],top:[[-.28,.02,.20],[-.18,.95,-.22]],end:[[.22,.12,.28],[.30,.88,-.34]]},
 late:{ball:[.38,.90],d:[-.52,-.46,.72],v:[.6,-.12,.75],lean:[.36,.46,.38],side:[.04,.06,.04],hips:[.10,.20,.25],chest:[-.40,-.18,.05],top:[[-.26,-.02,.22],[-.30,.93,-.10]],end:[[.18,.06,.32],[.40,.86,.18]]},
 punch:{ball:[.38,.70],d:[-.08,-.93,.34],v:[.95,.05,.2],lean:[.36,.30,.14],side:[0,.02,.02],hips:[.04,.24,.42],chest:[-.42,.08,.46],top:[[-.27,-.06,.24],[-.30,.93,-.08]],end:[[.30,-.02,.26],[.62,.74,.10]]}
};
// Borrow only the footwork of the nearest recorded stroke.
Object.assign(swings,{
 slog:{...swings.sweep,feet:'sweep',d:[.68,-.33,.65],v:[.48,.36,-.86],hips:[.06,1.01,1.57],chest:[-.32,1.25,2.22],end:[[.33,-.06,-.32],[-.72,.54,-.43]]},
 paddle:{...swings.sweep,feet:'sweep',v:[.15,-.05,-.96],hips:[.18,.89,1.12],chest:[-.09,1.18,1.64],end:[[.39,-.24,-.11],[.52,-.31,-.80]]},
 inside:{...swings.loft,feet:'loft',ball:[.4,.76],d:[-.14,-.85,.5],v:[.75,.48,.6],chest:[-.65,.28,1.1],end:[[.34,.24,.16],[.2,.87,-.44]]},
 pickup:{...swings.flick,feet:'flick',v:[.44,.52,-.8],hips:[.14,.85,1.48],end:[[.37,.09,-.26],[-.61,.48,-.62]]},
 ramp:{...swings.late,feet:'late',d:[.2,-.3,.9],v:[.12,.78,.2],end:[[.21,.18,.26],[.45,.76,.46]]},
 hook:{...swings.pull,feet:'pull',d:[.65,.1,.75],lean:[.22,-.08,.14],side:[0,0,.13],end:[[.34,.03,-.33],[-.88,.25,-.34]]},
 defend:{...swings.straight,feet:'straight',lean:[.52,.81,.67],hips:[0,.26,.38],chest:[-.21,.18,.38],end:[[.26,-.3,.19],[.08,-.95,.21]]},
 block:{...swings.punch,feet:'punch',hips:[.03,.14,.21],chest:[-.17,.10,.25],end:[[.24,-.22,.18],[.04,-.96,.22]]}
})
const swingKey=k=>swings[k]?k:'straight';
// How far the hips and the chest have turned. The hips go first, the chest follows, the arms and the bat come after that.
function turnAt(sw,t,row){
 const [a,b,c]=row,T=sw.T,q=row===sw.S.hips?.34*T:.20*T;// q: this much earlier than the bat
 const u=t+q,back=ease(clamp((t+.60)/max(.1,.60-T-q)));if(u<=-T)return lerp(.05,a,back);
 const v0=(b-a)/T*1.35,v1=v0*.9;// speed as he goes through the ball
 if(u<0){const k=clamp((u+T)/T),k2=k*k,k3=k2*k;return a+(b-a)*(3*k2-2*k3)+T*v0*(k3-k2)}
 return b+(c-b)*(1-Math.exp(-u*v1/max(.05,c-b)));
}
const leanAt=(sw,t,row)=>t<0?lerp(row[0],row[1],ease(clamp((t+sw.T+.04)/(sw.T+.04)))):lerp(row[1],row[2],ease(clamp(t/.40)));
// Two rods, in one plane, from rest at the top (-A, -B) to the ball (0, 0).
// All the muscles work harder together when he needs more speed: the same movement in less time. So one solution gives every speed.
function twoRods(A,B,lag,L,speed){
 const m=1.18,lc=.40,J1=1.9+m*L*L,J2=.255,K=m*L*lc,h=1/400,sweet=.64,cock=A-B;
 const go=(wrist,out)=>{
  let a=-A,b=-B,va=0,vb=0,t=0,n=0;
  while(a<0&&n<400){
   const free=clamp(((A+a)/A-.22)/.30),held=b-a-cock,Tc=190*ease(clamp(t/.09)),Tw=lerp(-held*300-(vb-va)*12,wrist,free);
   const s=sin(a-b+lag),c0=cos(a-b+lag),r1=Tc-Tw-K*s*vb*vb,r2=Tw+K*s*va*va,D=J1*J2-K*K*c0*c0;
   va+=(r1*J2-K*c0*r2)/D*h;vb+=(J1*r2-K*c0*r1)/D*h;a+=va*h;b+=vb*h;t+=h;n++;
   if(out)out.push([t,a,b,va,vb]);
  }
  return {b,va,vb,t};
 };
 let lo=-60,hi=110,wrist,r;for(let i=0;i<14;i++){wrist=(lo+hi)/2;r=go(wrist);if(r.b>0)hi=wrist;else lo=wrist}// how much the wrists help, so that the bat is square at the ball
 const out=[[0,-A,-B,0,0]];r=go(wrist,out);const T0=out.at(-1)[0],over=out.at(-1)[1],off=out.at(-1)[2],v=r.va*L+r.vb*sweet,fast=clamp(speed/v,T0/.36,T0/.13);
 return {T:T0/fast,pull:190*fast*fast,wrist:wrist*fast*fast,rows:out.map(q=>{const k=(q[0]/T0)**2;return [(q[0]-T0)/fast,q[1]-over*k,q[2]-off*k]}),va:r.va*fast,vb:r.vb*fast,miss:off};
}
const spin=(v,axis,a)=>v.clone().applyAxisAngle(axis,a);
const between3=(a,b,k)=>{const w=a.angleTo(b);if(w<1e-3||k<=0)return a.clone();if(k>=1)return b.clone();const s=sin(w);return a.clone().multiplyScalar(sin((1-k)*w)/s).addScaledVector(b,sin(k*w)/s)};
// Plan the whole swing for this ball.  C: between his shoulders at the hit.  aim: the middle of the blade then.  n: where the blade looks.
function planSwing(S,C,strike,go,speed){
 const H0=strike.grip,d0=strike.d,n=strike.n,arm=H0.clone().sub(C)
 const way=go.clone().addScaledVector(d0,-go.dot(d0)).normalize(),axis=d0.clone().cross(way).normalize();
 // Seen along the axis: how far the arms are ahead of the bat at the hit.
 const flat=v=>v.clone().addScaledVector(axis,-v.dot(axis)),fa=flat(arm),fb=flat(d0),lag=Math.atan2(fb.clone().cross(fa).dot(axis),fa.dot(fb));
 const top=[V3(...S.top[0]),V3(...S.top[1]).normalize()],end=[V3(...S.end[0]),V3(...S.end[1]).normalize()];
 // How far round from one to the other, always the way he swings.
 const round3=(from,to,least)=>{const p=flat(from),q=flat(to);let w=Math.atan2(p.clone().cross(q).dot(axis),p.dot(q));while(w<least)w+=tau;while(w>least+tau)w-=tau;return w};
 let A=round3(top[0],arm,.35),B=round3(top[1],d0,.9);if(A>3.4)A=1.4;if(B>4.6)B=2.6;
 // A push needs only half a backlift.
 const amp=clamp(speed/17,.5,1);if(amp<1){A*=amp;B*=amp;top[0]=between3(spin(arm,axis,-A),top[0],.25+.75*amp).setLength(top[0].length());top[1]=between3(spin(d0,axis,-B),top[1],.25+.75*amp)}
 const rods=twoRods(A,B,lag,max(.25,fa.length()),speed);
 let A2=round3(arm,end[0],.2),B2=round3(d0,end[1],.6);if(A2>4)A2=1.5;if(B2>5.4)B2=2.6;
 return {S,strike,H0,D0:d0,n,axis,arm,rods,A,B,T:rods.T,after:{A:A2,B:B2,va:rods.va*.93,vb:rods.vb*.84},top,end};
}
// Where hands and bat are at time t, when the shoulders are at C.  from: how he stood before [hand, bat, face]
function swingAt(sw,t,C,from){
 if(sw.reference)return referenceAt(sw,t,C,from)
 if(shotBook[sw.key].knee||sw.key==='pull'||sw.key==='hook')return crossBatAt(sw,t,C,from)
 const {T,axis}=sw;let A,B;
 if(t<0){const R=sw.rods.rows,i=clamp(floor((t+T)/T*(R.length-1)),0,R.length-2),k=clamp((t-R[i][0])/(R[i+1][0]-R[i][0]));A=lerp(R[i][1],R[i+1][1],k);B=lerp(R[i][2],R[i+1][2],k)}
 else{const f=sw.after;A=f.A*(1-Math.exp(-t*f.va/f.A));B=f.B*(1-Math.exp(-t*f.vb/f.B))}// his muscles stop it: the faster it is, the harder they brake
 let arm=spin(sw.arm,axis,A),d=spin(sw.D0,axis,B),n=spin(sw.n,axis,B);const was=d.clone();
 const high=t<0?ease(clamp((-B/sw.B-.42)/.56)):0,low=t>0?ease(clamp((t-.05)/.36)):0;
 if(high){arm=between3(arm,sw.top[0],high).setLength(lerp(arm.length(),sw.top[0].length(),high));d=between3(d,sw.top[1],high)}
 if(low){arm=between3(arm,sw.end[0],low).setLength(lerp(arm.length(),sw.end[0].length(),low));d=between3(d,sw.end[1],low)}
 n.applyQuaternion(new Q4().setFromUnitVectors(was.normalize(),d.normalize()));
 // After contact carry the grip forward before the arms fold.
 // A rigid orbit about the chest can sweep hands through the face.
 if(t>.006){
  const through=new V(.43,clamp(sw.arm.y+.09,-.32,-.05),clamp(sw.arm.z,.06,.26))
  through.lerp(sw.end[0],smooth(.055,.255,t))
  arm.lerp(through,smooth(.006,.071,t))
 }
 let hand=C.clone().add(arm);
 // From his stance to the top: one lift, straight there.
 const lift=ease(clamp((t+.60)/max(.12,.57-T)));
 if(lift<1){hand=V3(...from[0]).lerp(hand,lift);d=between3(V3(...from[1]).normalize(),d,lift);n=between3(V3(...from[2]).normalize(),n.normalize(),lift)}
 // Ease into the common contact arc; no jump at t=0, even in slow motion.
 const blend=1-smooth(.006,.048,abs(t))
 if(blend>0){
  const q=strikeAt(sw.strike,t)
  hand.lerp(q.hand,blend);d=between3(d,q.d,blend);n=between3(n,q.n,blend)
 }
 return {hand,d,n};
}

// Across the front leg: lower the hands outside the pad, then wrap around
// the lead shoulder. A placed sweep rolls over and a slog keeps climbing.
function crossBatAt(sw,t,C,from){
 const standing=sw.key==='pull'||sw.key==='hook'
 const s=sw.strike,power=sw.S===swings.slog,soft=sw.S===swings.paddle
 const top=C.clone().add(new V(.10,-.06,.32)),out=C.clone().add(new V(.27,standing?.01:-.17,.32))
 const end=C.clone().add(V3(...sw.S.end[0]))
 const high=new V(-.59,.73,.35).normalize(),level=new V(-.64,.06,.77).normalize()
 // Preserve the exact impact velocity, then decelerate the wrists.
 const time=abs(t)<=.008?t:Math.sign(t)*(.008+.023*Math.tanh((abs(t)-.008)/.023))
 const q=strikeAt(s,time)
 let hand,d
 if(t<0){
  const lift=smooth(-.51,-.24,t),drop=smooth(-.24,-.063,t),release=smooth(-.095,-.012,t)
  hand=V3(...from[0]).lerp(top,lift).lerp(out,drop).lerp(q.hand,release)
  d=between3(between3(between3(V3(...from[1]),high,lift),level,drop),q.d,release)
 }else{
  const around=smooth(.012,soft?.135:.093,t),finish=smooth(.072,.255,t)
  const drive=C.clone().add(new V(.43,standing?.02:power?-.115:-.23,-.10))
  hand=q.hand.lerp(drive,around).lerp(end,finish)
  const through=new V(.7,standing?.08:power?.26:-.19,-.67).normalize()
  d=between3(between3(q.d,through,around),sw.end[1],finish)
 }
 const face=q.n.applyQuaternion(new Q4().setFromUnitVectors(q.d,d))
 return {hand,d,n:face}
}
