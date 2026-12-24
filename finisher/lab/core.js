"use strict"
// ---------- one action in two layers ----------
// Simple:   a line for the bat or the hand: start, the key moment (ball, release, catch), finish. Always one fitted curve. The body is worked out from it.
// Advanced: one part at a time, on top. The line stays, and so does every other part.
// Everything here belongs to the action that is open. openFilm() at the bottom fills it in.   Players without a bat: hand.js
const FPS=60,deg=rad,vec=a=>new V(...a),qua=a=>new Q4(...a)
let who='',FILM=null,N=0,HIT=0,TOP=0,END=0,RAW=[],FR=[],bat=false,tool='',still=false,lock=false,S0=[],H0=[],part1=[],part2=[],origin=null,marks0=[],moments=[],kernel=[],swing={},gameFilm=[],ball0=null,man=null,bones=[]
const soft=(get,set,w)=>{const a=Array.from({length:N},(_,i)=>get(i));for(let i=0;i<N;i++){const o=a[i].map(()=>0);let s=0;for(let k=-3*w|0;k<=3*w;k++){const j=clamp(i+k,0,N-1),g=Math.exp(-k*k/(2*w*w));s+=g;a[j].forEach((v,n)=>o[n]+=v*g)}set(i,o.map(v=>v/s))}}

// ---------- the bat ----------
let home=new V(),MID=.64,faceOff=new V()// home: from the hands to the ball, in the bat's own frame.  MID: from the hands to the middle of the blade
const down=q=>new V(0,-1,0).applyQuaternion(q)
const len0=(a,b)=>{const L=[0];for(let i=a;i<b;i++)L.push(L.at(-1)+S0[i].distanceTo(S0[i+1])+1e-6);return L.map(x=>x/L.at(-1))}
const lookup=(T,s,a)=>{let i=0;while(i<T.length-2&&T[i+1]<s)i++;return a+i+clamp((s-T[i])/max(1e-6,T[i+1]-T[i]))}
const mixV=(A,t)=>{const i=clamp(floor(t),0,N-2);return A[i].clone().lerp(A[i+1],clamp(t-i))}
const mixN=(k,t)=>{const i=clamp(floor(t),0,N-2);return mixA(FR[i][k],FR[i+1][k],clamp(t-i))}
const mixQ=t=>{const i=clamp(floor(t),0,N-2);return qua(RAW[i].q).slerp(qua(RAW[i+1].q),clamp(t-i))}

// ---------- the line: the calmest curve through five points ----------
// A start, m1 bend, S middle of the bat at the ball, m2 bend, E finish. The bends are kept relative to the straight line between their
// neighbours, so when you move the start or the finish the whole curve goes with it and keeps its shape.
const safe=c=>c.lengthSq()<1e-6?c.set(0,.001,0):c
// u: how far along the straight line between its two ends a point belongs
const bendAt=(a,b,r,c0,u=.5)=>{if(c0.length()<.2)return a.clone().lerp(b,u).add(r);const c=safe(b.clone().sub(a)),q=new Q4().setFromUnitVectors(c0.clone().normalize(),c.clone().normalize());return a.clone().lerp(b,u).add(r.clone().applyQuaternion(q).multiplyScalar(c.length()/c0.length()))}
const bendOf=(a,b,m,c0,u=.5)=>{if(c0.length()<.2)return m.clone().sub(a.clone().lerp(b,u));const c=safe(b.clone().sub(a)),q=new Q4().setFromUnitVectors(c.clone().normalize(),c0.clone().normalize());return m.clone().sub(a.clone().lerp(b,u)).applyQuaternion(q).multiplyScalar(c0.length()/c.length())}
// ib: which point is the ball
function spline(P,ib=P.ib??(P.length-1)/2){
 const n=P.length,t=[0];for(let i=1;i<n;i++)t.push(t[i-1]+max(.02,sqrt(P[i].distanceTo(P[i-1]))))
 // natural cubic: no corner and no sudden change of bend anywhere
 const M=['x','y','z'].map(c=>{const a=[],b=[],d=[],r=[];for(let i=1;i<n-1;i++){a.push(t[i]-t[i-1]);b.push(2*(t[i+1]-t[i-1]));d.push(t[i+1]-t[i]);r.push(6*((P[i+1][c]-P[i][c])/(t[i+1]-t[i])-(P[i][c]-P[i-1][c])/(t[i]-t[i-1])))}
  for(let i=1;i<b.length;i++){const w=a[i]/b[i-1];b[i]-=w*d[i-1];r[i]-=w*r[i-1]}const m=Array(b.length);for(let i=b.length-1;i>=0;i--)m[i]=(r[i]-(i<b.length-1?d[i]*m[i+1]:0))/b[i];return [0,...m,0]})
 const at=u=>{let i=0;while(i<n-2&&t[i+1]<u)i++;const h=t[i+1]-t[i],A=(t[i+1]-u)/h,B=1-A;return new V(...['x','y','z'].map((c,k)=>A*P[i][c]+B*P[i+1][c]+((A**3-A)*M[k][i]+(B**3-B)*M[k][i+1])*h*h/6))}
 const leg=(i,j)=>{const K=70,p=Array.from({length:K+1},(_,k)=>at(lerp(t[i],t[j],k/K))),L=[0];for(let k=1;k<=K;k++)L.push(L[k-1]+p[k].distanceTo(p[k-1]));return {p,L,all:L[K],at:s=>{const d=clamp(s)*L[K];let k=0;while(k<K-1&&L[k+1]<d)k++;return p[k].clone().lerp(p[k+1],clamp((d-L[k])/max(1e-6,L[k+1]-L[k])))}}}
 return Object.assign([leg(0,ib),leg(ib,n-1)],{t,at})
}
// The original shot as five points: the two bends that fit it best.
function findOrigin(){
 const A=S0[TOP],B=S0[HIT],E=S0[END],pick=(a,b)=>{const L=len0(a,b),i=lookup(L,.5,a);return mixV(S0,i)};let m1=pick(TOP,HIT),m2=pick(HIT,END)
 const cost=(x,y)=>{const [d,f]=spline([A,x,B,y,E]);let s=0;for(let i=TOP;i<=END;i++){const p=S0[i];let b=9;for(const q of i<=HIT?d.p:f.p)b=min(b,q.distanceToSquared(p));s+=b}return s}
 let best=cost(m1,m2);if(bat)for(let step=.12;step>.006;step*=.6)for(let r=0;r<3;r++)for(const which of [0,1])for(const c of ['x','y','z'])for(const g of [-1,1]){const x=m1.clone(),y=m2.clone();(which?y:x)[c]+=g*step;const e=cost(x,y);if(e<best){best=e;m1=x;m2=y}}
 return {A,B,E,m1,m2,c1:safe(B.clone().sub(A)),c2:safe(E.clone().sub(B)),fit:sqrt(best/(END-TOP+1))}
}
const line0=()=>still?{}:({A:origin.A.toArray(),ball:(bat?ball0:origin.B).toArray(),E:origin.E.toArray(),pre:[[.5,...bendOf(origin.A,origin.B,origin.m1,origin.c1).toArray()]],post:[[.5,...bendOf(origin.B,origin.E,origin.m2,origin.c2).toArray()]],follow:1,foot:[0,0],power:.5})
const pointsOf=(L,off=faceOff)=>{const A=vec(L.A),S=bat?vec(L.ball).sub(off):vec(L.ball),E=vec(L.E);return Object.assign([A,...L.pre.map(([u,...r])=>bendAt(A,S,vec(r),origin.c1,u)),S,...L.post.map(([u,...r])=>bendAt(S,E,vec(r),origin.c2,u)),E],{ib:L.pre.length+1})}
// The other way: places of points -> a line. An old line had one point on each side, m1 and m2.
function lineFrom(L,P,ib){
 const S=P[ib],E=P.at(-1),put=(a,b,p,c0)=>{const c=b.clone().sub(a),u=clamp(p.clone().sub(a).dot(c)/max(1e-6,c.lengthSq()),.05,.95);return [u,...bendOf(a,b,p,c0,u).toArray()]}
 return {...L,A:P[0].toArray(),E:E.toArray(),pre:P.slice(1,ib).map(p=>put(P[0],S,p,origin.c1)),post:P.slice(ib+1,-1).map(p=>put(S,E,p,origin.c2))}
}
const newLine=L=>{if(!L||L.pre)return L;const {m1,m2,...o}=L;return {...o,pre:[[.5,...m1]],post:[[.5,...m2]]}}
// Move the points between until the curve is as close as it can be to another one.   want: [25 places before the ball or null, 25 after it or null]
function refit(P,ib,want,free){
 const cost=()=>{const c=spline(P,ib);let s=0;want.forEach((w,n)=>w&&w.forEach((p,i)=>s+=p.distanceToSquared(c[n].at(i/24))));return s}
 let best=cost();for(let step=.08;step>.004;step*=.6)for(let r=0;r<2;r++)for(const n of free)for(const k of ['x','y','z'])for(const g of [-1,1]){P[n][k]+=g*step;const e=cost();if(e<best)best=e;else P[n][k]-=g*step}
 return best
}
const samples=leg=>Array.from({length:25},(_,i)=>leg.at(i/24))
const fresh=()=>({v:2,line:line0(),tune:{}})

// ---------- parts for the advanced mode ----------
// sliders [label, index, low, high], move: can be dragged to another place
// move: which numbers hold forward, up, off side.  turns: [label, number, low, high] about three axes.
const MOVE=[1,2,3],limb=n=>({name:n,size:4,move:MOVE,reach:.25}),foot=n=>({name:n,size:6,move:[0,1,2],reach:.35,turns:[['Lift heel',4,-10,45],['Turn toes',3,-50,50],['Roll',5,-25,25]]})
const parts={},allParts={
 face:{name:'Bat',size:3,turns:[['Lean front',1,-35,35],['Open face',0,-60,60],['Lean side',2,-35,35]]},
 wrist:{name:'Hands',size:5,move:[2,3,4],reach:.25},
 elL:limb('Front elbow'),elR:limb('Back elbow'),
 head:{name:'Head',size:3,turns:[['Look down',0,-40,40],['Turn',1,-60,60],['Tilt',2,-25,25]]},
 chest:{name:'Chest',size:3,turns:[['Bend front',0,-35,45],['Turn',1,-45,45],['Tilt',2,-28,28]]},
 hip:{name:'Hips',size:6,move:[0,1,2],reach:.25,turns:[['Bend front',3,-30,30],['Turn',4,-45,45],['Tilt',5,-20,20]]},
 other:{name:'Left hand',size:3,move:[0,1,2],reach:.35},
 LF:foot('Front foot'),knL:limb('Front knee'),RF:foot('Back foot'),knR:limb('Back knee')
}
const isBody=k=>k==='hip'||k==='LF'||k==='RF'
const zero=n=>Array(n).fill(0)
// tune: part -> {all:[numbers for the whole shot], pins:[[frame,[numbers]]]}
function findKernel(){// influence of one moment on the frames round it: minimise bending with a pull back to zero
 const w=(.10*FPS)**4/4,A=Array.from({length:N},(_,i)=>{const r=new Float64Array(N);r[i]=1;return r}),B=Array.from({length:N},(_,i)=>{const r=new Float64Array(N);r[i]=1;return r})
 for(let i=1;i<N-1;i++)for(const [a,x] of [[i-1,1],[i,-2],[i+1,1]])for(const [b,y] of [[i-1,1],[i,-2],[i+1,1]])A[a][b]+=w*x*y
 for(let i=0;i<N;i++){const p=A[i][i];for(let j=0;j<N;j++){A[i][j]/=p;B[i][j]/=p}for(let k=0;k<N;k++)if(k!==i){const f=A[k][i];if(f)for(let j=0;j<N;j++){A[k][j]-=f*A[i][j];B[k][j]-=f*B[i][j]}}}
 return B
}
function solveSmall(M,y){const n=y.length,a=M.map((r,i)=>[...r,y[i]]);for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(abs(a[k][i])>abs(a[p][i]))p=k;[a[i],a[p]]=[a[p],a[i]];for(let k=0;k<n;k++)if(k!==i){const f=a[k][i]/a[i][i];for(let j=i;j<=n;j++)a[k][j]-=f*a[i][j]}}return a.map((r,i)=>r[n]/r[i])}
const findSwing=()=>{for(const k of ['LF','RF']){let a=N,b=0;for(let i=1;i<N;i++){const p=FR[i-1][k],q=FR[i][k];if(hypot(q[0]-p[0],q[2]-p[2])*FPS>.25){a=min(a,i-1);b=max(b,min(i,HIT-4))}}swing[k]=!bat?null:a<b?[a,b]:[max(2,HIT-25),HIT-11]}}
const landed=(k,i)=>!swing[k]?1:ease(clamp((i-swing[k][0])/(swing[k][1]-swing[k][0])))// 0 before the step, 1 after it
function curve(k,tune){
 const T=tune[k],n=parts[k].size,out=Array.from({length:N},()=>zero(n));if(!T)return out
 const foot=k==='LF'||k==='RF';if(T.all)for(let i=0;i<N;i++){const w=foot?landed(k,i):T.fade?fadeAt(T.fade,i):1;for(let c=0;c<n;c++)out[i][c]=(T.all[c]||0)*w}
 const P=T.pins||[];if(P.length){const M=P.map(p=>P.map(q=>kernel[p[0]][q[0]]));for(let c=0;c<n;c++){const w=solveSmall(M,P.map(p=>(p[1][c]||0)-out[p[0]][c]));for(let i=0;i<N;i++){let s=0;P.forEach((p,j)=>s+=w[j]*kernel[i][p[0]]);if(foot&&c<3&&swing[k]){const [a,b]=swing[k];// a foot on the ground must not slide
    const near=P.reduce((x,p)=>abs(p[0]-i)<abs(x[0]-i)?p:x),same=(i<=a&&near[0]<=a)||(i>=b&&near[0]>=b);s=same?(near[1][c]||0)-out[near[0]][c]:i>a&&i<b?s:0}out[i][c]+=0;(out[i].add||=zero(n))[c]=s}}
  for(let i=0;i<N;i++)if(out[i].add){out[i]=out[i].map((x,c)=>x+out[i].add[c])}}
 return out
}
// How much of a whole-shot change his body can take at each of the six moments, joined smoothly.
const fadeAt=(F,i)=>{let k=0;while(k<moments.length-2&&moments[k+1][1]<i)k++;const a=moments[k][1],b=moments[k+1][1];return lerp(F[k],F[k+1],ease(clamp((i-a)/(b-a))))}
const curves=tune=>Object.fromEntries(Object.keys(parts).map(k=>[k,curve(k,tune)]))

// ---------- the man ----------
const LEG=.8462,ARM=.5495,armRoot={L:Jv.uaL.clone().sub(Jv.chest),R:Jv.uaR.clone().sub(Jv.chest)}
const turnVec=v=>new Q4().setFromAxisAngle(hypot(...v)>1e-6?new V(...v).normalize():new V(0,1,0),hypot(...v))
const chestOf=P=>{const Q=turnBy(new Q4(),P.hipR),h=turnBy(new Q4(),[clamp2(P.spine[0],-.44,1.22)*.5,clamp2(P.spine[1],-.80,.80)*.5,clamp2(P.spine[2],-.5,.5)*.5])
 const s=Jv.spine.clone().sub(Jv.hips).applyQuaternion(Q).add(vec(P.hip)),q=Q.clone().multiply(h),at=Jv.chest.clone().sub(Jv.spine).applyQuaternion(q).add(s);return {q:q.multiply(h),at}}
const socket=(P,k)=>Jv['th'+k].clone().sub(Jv.hips).applyQuaternion(turnBy(new Q4(),P.hipR)).add(vec(P.hip))

// ---------- the body from the line ----------
// Unknown at each moment: chest bend, turn, tilt; hips turn, x, y, z; and where the hands are behind the bat (two angles).
// Wanted: the hands in front of the chest as in the real shot, arms that reach, wrists in their range, hips that follow the chest,
// legs that reach, and as little change as possible from the moment before.
const eyes=h=>{const a=new V(0,1,0).cross(h);if(a.lengthSq()<1e-3)a.set(1,0,0);a.normalize();return [a,h.clone().cross(a).normalize()]}
// When the bat stops early the whole man stops: from the ball on his own time runs out softly, after K pictures.
let baseTime=[]
const rowOf=(A,t)=>{const i=min(N-1,floor(t)),q=t-i;if(q<1e-6||i>=N-1)return A[i];const a=A[i],b=A[i+1],o={};for(const k in a)o[k]=k==='q'?qua(a.q).slerp(qua(b.q),q).toArray():mixA(a[k],b[k],q);return o}
const outOfTime=K=>Array.from({length:N},(_,i)=>i<=HIT||!K?i:HIT+K*(1-Math.exp(-(i-HIT)/K)))
function bodyKey(i,j,S,h0,start,prev,want,coil){
 const F=rowOf(FR,baseTime[i]),[e1,e2]=eyes(h0),q0=mixQ(j),d0=down(q0),jr=clamp(round(j),0,N-1),off={L:vec(RAW[jr].LH).sub(vec(RAW[jr].g)).applyQuaternion(qua(RAW[jr].q).invert()),R:vec(RAW[jr].RH).sub(vec(RAW[jr].g)).applyQuaternion(qua(RAW[jr].q).invert())}
 const C0=chestOf(FR[jr]),g0=vec(RAW[jr].g).sub(C0.at).applyQuaternion(C0.q.clone().invert()),feet={L:vec(F.LF).add(want.L),R:vec(F.RF).add(want.R)}
 const w0=off.L.clone().applyQuaternion(qua(RAW[jr].q)).add(vec(RAW[jr].g)).sub(armRoot.L.clone().applyQuaternion(C0.q).add(C0.at)).angleTo(d0)
 const res=p=>{
  const P={hip:[F.hip[0]+p[4],F.hip[1]+p[5],F.hip[2]+p[6]],hipR:[F.hipR[0],F.hipR[1]+p[3],F.hipR[2]],spine:[F.spine[0]+p[0],F.spine[1]+p[1],F.spine[2]+p[2]]}
  const h=h0.clone().applyAxisAngle(e1,p[7]).applyAxisAngle(e2,p[8]),d=h.clone().negate(),q=new Q4().setFromUnitVectors(d0,d).multiply(q0),g=S.clone().addScaledVector(h,MID),C=chestOf(P),r=[]
  const gc=g.clone().sub(C.at).applyQuaternion(C.q.clone().invert()).sub(g0);r.push(gc.x*2.2,gc.y*1.6,gc.z*2.2)
  let wrist=0;for(const s of ['L','R']){const sh=armRoot[s].clone().applyQuaternion(C.q).add(C.at),W=off[s].clone().applyQuaternion(q).add(g),l=W.distanceTo(sh);r.push(max(0,l-.518)*42,max(0,.25-l)*30);if(s==='L')wrist=W.clone().sub(sh).angleTo(d)
   const a=socket(P,s).distanceTo(feet[s]);r.push(max(0,a-.838)*42,max(0,.60-a)*8)}
  r.push((wrist-w0)*.45,max(0,.17-wrist)*8,max(0,wrist-2.3)*8)
  r.push(p[0]*.55,(p[1]-coil)*.42,p[2]*.9,(p[3]-.40*(p[1]-coil*.2))*.8,p[3]*.12,(p[4]-want.hx)*4,p[5]*7,(p[6]-want.hz)*4,p[7]*.42,p[8]*.42)
  r.push(max(0,P.spine[0]-1.15)*20,max(0,-.40-P.spine[0])*20,max(0,abs(P.spine[1])-.76)*20,max(0,abs(P.spine[2])-.46)*20)
  // the blade goes round the head and the body
  const head=C.at.clone().add(new V(0,.40,.03).applyQuaternion(C.q));for(const u of [0,.35,.65,1]){const x=g.clone().addScaledVector(d,.85*u);r.push(max(0,.27-x.distanceTo(head))*14);if(u)r.push(max(0,.21-x.distanceTo(C.at))*10)}
  r.push(max(0,.02-(g.y+d.y*.85))*20)
  if(prev)for(let k=0;k<9;k++)r.push((p[k]-prev[k])*(k>3&&k<7?2.2:.55))
  return r}
 return settle(start.slice(),res)
}
function settle(p,res){// the smallest sum of squares, by damped steps
 let r=res(p),E=r.reduce((s,x)=>s+x*x,0),lam=.02
 for(let it=0;it<9;it++){
  const J=p.map((_,k)=>{const q=p.slice();q[k]+=1e-3;const s=res(q);return s.map((x,n)=>(x-r[n])*1e3)}),M=J.map((a,x)=>J.map((b,y)=>{let s=x===y?lam:0;for(let n=0;n<a.length;n++)s+=a[n]*b[n];return s})),y=J.map(a=>-a.reduce((s,x,n)=>s+x*r[n],0)),dp=solveSmall(M,y)
  const n=p.map((x,k)=>x+clamp(dp[k],-.4,.4)),rn=res(n),En=rn.reduce((s,x)=>s+x*x,0);if(En<E){const done=E-En<1e-6*E;p=n;r=rn;E=En;lam*=.4;if(done)break}else{lam*=6;if(lam>1e3)break}}
 return p
}
// One curve per number, through the moments that were solved: no corners in time either.
function through(keys){// keys [[frame,[..]]...] -> per frame, natural cubic, then a light blur
 const n=keys.length,m=keys[0][1].length,out=Array.from({length:N},()=>zero(m)),x=keys.map(k=>k[0])
 for(let c=0;c<m;c++){const y=keys.map(k=>k[1][c]),b=[],r=[],d=[],a=[];for(let i=1;i<n-1;i++){a.push(x[i]-x[i-1]);d.push(x[i+1]-x[i]);b.push(2*(x[i+1]-x[i-1]));r.push(6*((y[i+1]-y[i])/(x[i+1]-x[i])-(y[i]-y[i-1])/(x[i]-x[i-1])))}
  for(let i=1;i<b.length;i++){const w=a[i]/b[i-1];b[i]-=w*d[i-1];r[i]-=w*r[i-1]}const M=Array(n).fill(0);for(let i=b.length-1;i>=0;i--)M[i+1]=(r[i]-(i<b.length-1?d[i]*M[i+2]:0))/b[i]
  for(let f=0;f<N;f++){if(f<=x[0]){out[f][c]=y[0];continue}if(f>=x[n-1]){out[f][c]=y[n-1];continue}let i=0;while(x[i+1]<f)i++;const h=x[i+1]-x[i],A=(x[i+1]-f)/h,B=1-A;out[f][c]=A*y[i]+B*y[i+1]+((A**3-A)*M[i]+(B**3-B)*M[i+1])*h*h/6}}
 return out
}
// Speed along the line: one calm hill, highest at the ball. V m/s at the ball, len metres, T seconds -> how steep the hill is.
const hill=(()=>{const I=a=>{let s=0;for(let k=0;k<200;k++)s+=sin(PI/2*(k+.5)/200)**a;return s/200},memo=[];for(let a=.35;a<26;a+=.05)memo.push([I(a),a]);return {steep:x=>memo.reduce((b,m)=>abs(m[0]-x)<abs(b[0]-x)?m:b)[1],top:memo[0][0],low:memo.at(-1)[0]}})()
const climbed=a=>{const L=[0];for(let k=0;k<400;k++)L.push(L[k]+sin(PI/2*(k+.5)/400)**a);return u=>{const x=clamp(u)*400,i=min(399,floor(x));return lerp(L[i],L[i+1],x-i)/L[400]}}
const CALM=[6,3]
function plan(L){
 if(still)return planStill();if(!bat)return planHand(L)
 let off=faceOff.clone(),R
 for(let turn=0;turn<2;turn++){
  const pts=pointsOf(L,off),[dn,up]=spline(pts),T1=(HIT-TOP)/FPS,T2=(END-HIT)/FPS,early=(L.follow??1)<.995,push=lerp(FILM.hold?2:9,FILM.hold?10:27,L.power)
  // Stopping early: how far the bat still goes (at least 12 cm: it gives with the ball), and how long that takes.
  const far=early?min(up.all,max(.12,L.follow*up.all)):up.all,Ts=early?clamp(far/(push*.3),.05,T2):T2,part=far/max(1e-6,up.all)
  const hit=early?clamp(push,dn.all/T1/hill.top,max(dn.all/T1/hill.top,min(dn.all/T1/hill.low,far/Ts/.2))):clamp(push,max(dn.all/T1,up.all/T2)/hill.top,min(dn.all/T1,up.all/T2)/hill.low),fall=climbed(hill.steep(dn.all/T1/hit)),rise=climbed(hill.steep(far/Ts/hit)),K=early?(Ts+.05)*FPS:0;baseTime=outOfTime(K)
  // Where the middle of the bat is, frame by frame. It gathers speed down to the ball and gives it away after it: one push, no second one.
  const t0=max(0,min(6,TOP-8)),S=[],J=[],D=vec(L.A).sub(S0[TOP]),D2=vec(L.E).sub(S0[END])
  for(let i=0;i<N;i++){
   if(i<TOP){S.push(S0[i].clone().addScaledVector(D,ease(clamp((i-t0)/(TOP-t0)))));J.push(i)}
   else if(i<=HIT){const s=fall((i-TOP)/(HIT-TOP));S.push(dn.at(s));J.push(i===HIT?HIT:lookup(part1,s,TOP))}
   else if(early){const s=part*(1-rise(1-clamp((i-HIT)/(Ts*FPS))));S.push(up.at(s));J.push(lookup(part2,s,HIT))}
   else if(i<=END){const s=1-rise(1-(i-HIT)/(END-HIT));S.push(up.at(s));J.push(i===END?END:lookup(part2,s,HIT))}
   else{S.push(S0[i].clone().add(D2));J.push(i)}}
  {const a=J.map(x=>[x]);soft(i=>a[i],(i,v)=>J[i]=v[0],2.5);const e=J[HIT]-HIT;for(let i=0;i<N;i++)J[i]-=e*Math.exp(-(((i-HIT)/6)**2))}// the bat turns as calmly as it moves
  soft(i=>S[i].toArray(),(i,a)=>{if(i<TOP-1)S[i]=vec(a)},2)
  // The hands are the calm end of the bat: smooth their path, then let the bat point from the line to the hands.
  const H=S.map((_,i)=>mixV(H0,J[i]).normalize()),hh=H[HIT].clone()
  for(let r=0;r<CALM[0];r++){const G=S.map((p,i)=>p.clone().addScaledVector(H[i],MID).toArray());soft(i=>G[i],(i,v)=>G[i]=v,CALM[1]);for(let i=0;i<N;i++){const k=ease(clamp((i-TOP+8)/8));H[i].lerp(vec(G[i]).sub(S[i]).normalize(),k).normalize()}
   const fix=new Q4().setFromUnitVectors(H[HIT],hh),id=new Q4();for(let i=0;i<N;i++)H[i].applyQuaternion(id.clone().slerp(fix,Math.exp(-(((i-HIT)/7)**2))))}
  // The front foot goes to the ball, the weight goes with it.
  const dx=L.ball[0]-ball0.x,dz=L.ball[2]-ball0.z,step=new V(clamp(dx*.75,-.22,.24)+L.foot[0],0,clamp(dz*.8,-.40,.34)+L.foot[1]),F1=vec(FR[HIT].LF).add(step),F2=vec(FR[HIT].RF),wide=hypot(F1.x-F2.x,F1.z-F2.z),drag=max(0,1-.92/wide),back=new V((F1.x-F2.x)*drag,0,(F1.z-F2.z)*drag)
  const want=i=>({L:step.clone().multiplyScalar(landed('LF',i)),R:back.clone().multiplyScalar(landed('RF',i)),hx:step.x*.55*landed('LF',i),hz:step.z*.75*landed('LF',i)})
  const coil=i=>-(L.power-.5)*.75*(i<=HIT?1-ease(clamp((i-TOP-4)/(HIT-TOP-6))):0)
  const sol={},mid=marks0.indexOf(HIT);sol[HIT]=bodyKey(HIT,HIT,S[HIT],H[HIT],zero(9),null,want(HIT),0)
  for(const dir of [1,-1])for(let k=mid+dir;k>=0&&k<marks0.length;k+=dir){const i=marks0[k],b=sol[marks0[k-dir]];sol[i]=bodyKey(i,J[i],S[i],H[i],b,b,want(i),coil(i))}
  const body=through([[max(0,TOP-19),zero(9)],[max(1,TOP-13),zero(9)],...marks0.map(i=>[i,sol[i]]),[N-1,sol[END]]]);soft(i=>body[i].slice(),(i,a)=>body[i]=a,1.6)
  R={ball:L.ball,B:baseTime,stop:K/FPS,S,H,J,body,step,back,pts,dn,up,hit}
  // The ball must sit on the face: where the face looks at the hit moves the middle of the bat a little.
  const q1=batTurn(R,HIT).q;off=new V(home.x,0,home.z).applyQuaternion(q1)
 }
 return R
}
function batTurn(R,i,w=[0,0],roll=0){
 const j=R.J[i],b=R.body[i],h0=R.H[i],[e1,e2]=eyes(h0),h=h0.clone().applyAxisAngle(e1,b[7]).applyAxisAngle(e2,b[8]),q0=mixQ(j)
 if(w[0]||w[1]){const a=R.S[max(0,i-1)],c=R.S[min(N-1,i+1)],v=c.clone().sub(a).addScaledVector(h,-c.clone().sub(a).dot(h));if(v.lengthSq()<1e-6)v.copy(eyes(h)[0]);v.normalize();const side=h.clone().cross(v);h.applyAxisAngle(side,w[0]);h.applyAxisAngle(v,w[1])}
 const q=new Q4().setFromUnitVectors(down(q0),h.clone().negate()).multiply(q0);if(roll)q.multiply(new Q4().setFromAxisAngle(new V(0,1,0),roll))
 return {q,h}
}
const SHIN=Jv.ftL.distanceTo(Jv.shL),THIGH=Jv.shL.distanceTo(Jv.thL),UPPER=Jv.faL.distanceTo(Jv.uaL),FORE=Jv.haL.distanceTo(Jv.faL)
const kneeOf=(H,F,pole)=>{const ax=F.clone().sub(H),l=clamp(ax.length(),.2,THIGH+SHIN-.0005);ax.normalize();const p=vec(pole);p.addScaledVector(ax,-p.dot(ax)).normalize();const a=(THIGH*THIGH-SHIN*SHIN+l*l)/(2*l);return H.clone().addScaledVector(ax,a).addScaledVector(p,sqrt(max(0,THIGH*THIGH-a*a)))}
const tuned=D=>['wrist','chest','hip'].some(k=>D[k].some(x=>abs(x)>1e-4))
function moveKnees(P,d,say){
 // A knee that is moved: the foot stays, the shin swings, and the hips go along as little as they can.
 for(const s of ['L','R']){const m=d('kn'+s);if(!(m[1]||m[2]||m[3]))continue;const F0=vec(P[s+'F']),H=socket(P,s),K0=kneeOf(H,F0,P[s+'K']),K1=K0.clone().add(new V(m[1],m[2],m[3])).sub(F0).setLength(SHIN).add(F0),go=K1.clone().sub(H);go.setLength(go.length()-THIGH).clampLength(0,.14);say('The hips cannot follow the knee more',go.length()-.139)
  for(let n=0;n<3;n++)P.hip[n]+=go.getComponent(n);const H1=H.add(go),ax=F0.clone().sub(H1).normalize(),k=K1.sub(H1);k.addScaledVector(ax,-k.dot(ax));if(k.lengthSq()>1e-6)P[s+'K']=k.normalize().toArray()}
}
// An elbow can only swing round the line from the shoulder to the hand.
function bendElbow(pole,m,ax,l){
 const a=(UPPER*UPPER-FORE*FORE+l*l)/(2*l),r=sqrt(max(1e-4,UPPER*UPPER-a*a)),old=pole.clone();pole.multiplyScalar(r).add(new V(m[1],m[2],m[3]));pole.addScaledVector(ax,-pole.dot(ax));pole.lengthSq()>1e-6?pole.normalize():pole.copy(old)
}
// One frame.  R: the plan from the line.  D: the advanced numbers of this frame.
function poseFrame(i,R,D,mem){
 if(!bat)return poseHand(i,R,D)
 const F=rowOf(FR,R.B[i]),P={rel:false,fly:true},over={},b=R.body[i],j=R.J[i],d=k=>D[k]||zero(parts[k]?.size||9),h=d('hip'),c=d('chest'),e=d('head'),say=(n,x)=>{if(x>.002)over[n]=max(over[n]||0,x)}
 for(const k of ['hip','hipR','spine','head','neck','LF','RF','LA','RA','LK','RK'])P[k]=F[k].slice()
 for(let n=0;n<3;n++){P.hip[n]+=b[4+n]+h[n];P.hipR[n]+=h[3+n];P.spine[n]+=b[n]+c[n];P.head[n]+=e[n]}P.hipR[1]+=b[3]
 P.head[1]+=clamp(b[1]+b[3],-.5,.5)*.35*(i>HIT+4?1:0)*clamp((i-HIT-4)/14)
 const S=P.spine;say('His back cannot bend more',max(S[0]-1.22,-.44-S[0]));say('His back cannot turn more',abs(S[1])-.80);say('His back cannot tilt more',abs(S[2])-.50)
 const go={L:R.step.clone().multiplyScalar(landed('LF',i)),R:R.back.clone().multiplyScalar(landed('RF',i))}
 for(const s of ['L','R']){const f=d(s+'F'),A=P[s+'A'],p=P[s+'F'],m=go[s];p[0]+=m.x+f[0];p[1]+=f[1];p[2]+=m.z+f[2];say('The foot is on the ground',.085-p[1]);p[1]=max(.085,p[1]);A[1]+=f[3];A[0]+=f[4];A[2]=(A[2]||0)+f[5];p[1]+=max(0,f[4])*.17
  const K=P[s+'K'],a=d('kn'+s)[0]*(s==='L'?1:1)+f[3]*.6;P[s+'K']=[K[0]*cos(a)+K[2]*sin(a),K[1],K[2]*cos(a)-K[0]*sin(a)]}
 moveKnees(P,d,say)
 const w=d('wrist'),e2=d('face'),B=batTurn(R,i,w,e2[0]),q=B.q,hand=B.h;for(const [a,x,s] of [[e2[1],2,-1],[e2[2],0,1]])if(a){const t=new Q4().setFromAxisAngle(new V(x?0:1,0,x?1:0),a*s);q.premultiply(t);hand.applyQuaternion(t)}
 const g=R.S[i].clone().addScaledVector(hand,MID)
 // Hands that are moved: the blade keeps pointing from them to the line. What is left over slides the bat up or down along itself.
 if(w[2]||w[3]||w[4]){const G=g.clone().add(new V(w[2],w[3],w[4])),h1=G.clone().sub(R.S[i]).normalize(),x=G.distanceTo(R.S[i])-MID;q.premultiply(new Q4().setFromUnitVectors(hand,h1));hand.copy(h1);g.copy(R.S[i]).addScaledVector(h1,MID+clamp(x,-.10,.10))}
 // Near the hit the blade is drawn onto the ball again. Which spot of the blade meets it may change.
 if(R.fix)g.addScaledVector(R.fix,Math.exp(-(((i-HIT)/7)**2)))
 const dir=down(q),jr=clamp(round(j),0,N-1),Q=qua(RAW[jr].q).invert(),off=s=>vec(RAW[jr][s+'H']).sub(vec(RAW[jr].g)).applyQuaternion(Q).applyQuaternion(q)
 // If a tuned part takes the hands out of reach, he leans a little (at most 3 cm) before the arms or the wrists have to give.
 if(D.wrist||D.chest||D.hip){let left=.03;for(let r=0;r<4&&left>0;r++){const C=chestOf(P);for(const s of ['L','R']){const sh=armRoot[s].clone().applyQuaternion(C.q).add(C.at),w=g.clone().add(off(s)).sub(sh),l=w.length(),x=l>.528?l-.528:l<.225?l-.225:0,m=clamp(x,-left,left);if(abs(m)>1e-4&&tuned(D)){w.multiplyScalar(m/l);P.hip[0]+=w.x;P.hip[1]+=w.y*.6;P.hip[2]+=w.z;left-=abs(m)}}}}
 for(let r=0;r<6;r++)for(const s of ['L','R']){const a=socket(P,s),f=vec(P[s+'F']),l=a.distanceTo(f);if(l>LEG){if(!r)say('The leg is straight',l-LEG);const u=f.sub(a).multiplyScalar((l-LEG)/l);for(let n=0;n<3;n++)P.hip[n]+=u.getComponent(n)}else if(l<.30&&!r)say('The knee is fully bent',.30-l)}
 const C=chestOf(P),sh={L:armRoot.L.clone().applyQuaternion(C.q).add(C.at),R:armRoot.R.clone().applyQuaternion(C.q).add(C.at)}
 for(let r=0;r<6;r++)for(const s of ['L','R']){const w=g.clone().add(off(s)),l=w.distanceTo(sh[s]);const l1=l>.525?.525+.0245*(1-Math.exp(-(l-.525)/.0245)):l;if(l1<l-1e-6){if(!r)say('The arm is straight',l-ARM);g.addScaledVector(sh[s].clone().sub(w).normalize(),l-l1)}else if(l<.20){if(!r)say('The elbow is fully bent',.20-l);g.addScaledVector(w.sub(sh[s]).normalize(),.20-l)}}
 const toe=g.clone().addScaledVector(dir,.85);say('The bat is on the ground',.008-toe.y)
 const carry=C.q.clone().multiply(chestOf({hip:mixN('hip',j),hipR:mixN('hipR',j),spine:mixN('spine',j)}).q.invert())
 for(const s of ['L','R']){const w=g.clone().add(off(s)),ax=w.clone().sub(sh[s]).normalize(),pole=vec(mixN(s+'E',j)).applyQuaternion(carry);pole.addScaledVector(ax,-pole.dot(ax)).normalize().applyAxisAngle(ax,d('el'+s)[0]*(s==='L'?1:-1));const m=d('el'+s);if(m[1]||m[2]||m[3])bendElbow(pole,m,ax,w.distanceTo(sh[s]));P[s+'H']=w.toArray();P[s+'E']=pole.toArray()}
 man.pose(P);man.bat.position.copy(g);man.bat.quaternion.copy(q)
 for(const s of ['L','R']){const a=man.b['ha'+s].position.clone().sub(man.b['fa'+s].position).angleTo(dir);say('The wrist is straight',(.15-a)*.5);say('The wrist cannot bend more',(a-2.45)*.5)}
 const keep={};closeHand(man,'L',g,dir,mem||null,keep,1/FPS);closeHand(man,'R',g.clone().addScaledVector(dir,.125),dir,mem||null,keep,1/FPS)
 const n=nf.set(0,0,1).applyQuaternion(man.b.head.quaternion).angleTo(cf.set(0,0,1).applyQuaternion(man.b.chest.quaternion));if(hypot(...e)>.01)say('His neck cannot turn more',n-1.305)
 return {P,keep,over,grip:g,dir,toe,mid:g.clone().addScaledVector(dir,MID)}
}
const record=r=>({p:bones.map(b=>b.position.toArray()),q:bones.map(b=>b.quaternion.toArray()),bp:bat?r.grip.toArray():null,bq:bat?man.bat.quaternion.toArray():null,toe:r.toe?.toArray(),mid:r.mid.toArray(),keep:r.keep,over:r.over,P:r.P,sh:{L:man.shoulder.L.toArray(),R:man.shoulder.R.toArray()}})
function buildShot(R,K){
 const film=[],at=i=>{const D={};for(const k in K)D[k]=K[k][i];return D};let mem=null
 // Measure once, at the key moment, how far a tuned part has taken the bat or the hand off the ball, and draw it back softly.
 R.fix=null
 if(bat){const r=poseFrame(HIT,R,at(HIT)),m=vec(R.ball).sub(home.clone().applyQuaternion(man.bat.quaternion).add(r.grip));m.addScaledVector(r.dir,-m.dot(r.dir));if(m.length()>1e-4)R.fix=m}
 else if(lock){const r=poseHand(HIT,R,at(HIT)),f={};let any=0;for(const s of toolHands()){f[s]=vec(RAW[HIT][s+'H']).sub(vec(r.P[s+'H']));any=max(any,f[s].length())}if(any>1e-4)R.fix=f}
 for(let i=0;i<N;i++){const r=poseFrame(i,R,at(i),mem);mem=r.keep;film.push(record(r))}
 return calmElbows(film)
}
// An elbow can snap to the other side when the arm folds. Where it moves far quicker than in the original, its way round is spread over more pictures.
const elbowMost={},quickest=(f,b)=>{let m=0;for(let i=1;i<N;i++)m=max(m,hypot(...f[i].p[b].map((x,n)=>x-f[i-1].p[b][n])));return m}
function calmElbows(film){
 const bad=[];for(const s of ['L','R']){const b=names.indexOf('fa'+s),most=(elbowMost[s]??=quickest(gameFilm,b))*1.35+.04;for(let i=1;i<N;i++)if(hypot(...film[i].p[b].map((x,n)=>x-film[i-1].p[b][n]))>most)bad.push([s,i-.5])}
 if(!bad.length)return film
 for(const s of ['L','R']){
  const at=bad.filter(x=>x[0]===s).map(x=>x[1]);if(!at.length)continue
  const E=film.map(f=>vec(f.P[s+'E']).normalize()),W=i=>max(...at.map(k=>1-ease(clamp((abs(i-k)-5)/6))))
  for(let r=0;r<14;r++){const O=E.map(e=>e.clone());for(let i=1;i<N-1;i++){const w=W(i);if(w)E[i].lerp(O[i-1].clone().add(O[i]).add(O[i+1]).normalize(),w).normalize()}}
  film.forEach((f,i)=>{if(W(i))f.P[s+'E']=E[i].toArray()})
 }
 let mem=null
 return film.map(f=>{
  man.pose(f.P);if(!bat)return record({mid:lineAt(man),over:f.over,P:f.P})
  const g=vec(f.bp),q=qua(f.bq),d=down(q),keep={};man.bat.position.copy(g);man.bat.quaternion.copy(q);closeHand(man,'L',g,d,mem,keep,1/FPS);closeHand(man,'R',g.clone().addScaledVector(d,.125),d,mem,keep,1/FPS);mem=keep
  return record({grip:g,toe:vec(f.toe),mid:vec(f.mid),keep,over:f.over,P:f.P})
 })
}
// The move exactly as the game plays it, to compare with.
function findGame(){
 const film=[];let mem=null
 for(let i=0;i<N;i++){
  const F=RAW[i],P={rel:false,fly:true};for(const k in F)if(k!=='g'&&k!=='q'&&k!=='at')P[k]=F[k].slice();man.pose(P)
  if(!bat){film.push(record({mid:lineAt(man),over:{},P}));continue}
  const q=qua(F.q),g=vec(F.g),d=down(q),keep={};man.bat.position.copy(g);man.bat.quaternion.copy(q)
  closeHand(man,'L',g,d,mem,keep,1/FPS);closeHand(man,'R',g.clone().addScaledVector(d,.125),d,mem,keep,1/FPS);mem=keep
  film.push(record({grip:g,toe:g.clone().addScaledVector(d,.85),mid:g.clone().addScaledVector(d,MID),keep,over:{},P}))
 }
 return film
}
const wa=new V(),wb=new V(),ra=new Q4(),rb=new Q4()
function showFilm(film,t){
 const i=clamp(floor(t),0,N-2),k=clamp(t-i),A=film[i],B=film[i+1]
 bones.forEach((b,n)=>{b.position.copy(wa.fromArray(A.p[n])).lerp(wb.fromArray(B.p[n]),k);b.quaternion.copy(ra.fromArray(A.q[n])).slerp(rb.fromArray(B.q[n]),k)})
 if(!bat)return
 man.bat.position.copy(wa.fromArray(A.bp)).lerp(wb.fromArray(B.bp),k);man.bat.quaternion.copy(ra.fromArray(A.bq)).slerp(rb.fromArray(B.bq),k)
}
const speeds=film=>film.map((f,i)=>i?hypot(...f.mid.map((x,n)=>x-film[i-1].mid[n]))*FPS:0)
const missBy=(film,L)=>!bat?0:home.clone().applyQuaternion(ra.fromArray(film[HIT].bq)).add(wa.fromArray(film[HIT].bp)).distanceTo(vec(L.ball))
// How calm it is: the average jerk of all joints and the bat (m per frame cubed).
function jerk(film){let s=0,n=0;for(let i=max(2,TOP);i<min(END,N-1);i++)for(const get of [...(bat?[f=>f.bp]:[]),...bones.map((_,b)=>f=>f.p[b])]){let e=0;for(let c=0;c<3;c++)e+=(get(film[i+1])[c]-3*get(film[i])[c]+3*get(film[i-1])[c]-get(film[i-2])[c])**2;s+=e;n++}return sqrt(s/n)*1000}

// ---------- open an action ----------
function partsFor(){
 const A={...allParts},no=!tool,two=tool==='both'
 if(bat){A.wrist={...A.wrist,name:'Hands'};delete A.other;return A}
 delete A.face;if(no||two)delete A.other
 A.wrist={...A.wrist,name:no||two?'Both hands':tool==='L'?'Left hand':'Right hand'};if(A.other&&tool==='L')A.other={...A.other,name:'Right hand'}
 for(const [k,n] of [['elL','Left elbow'],['elR','Right elbow'],['LF','Left foot'],['RF','Right foot'],['knL','Left knee'],['knR','Right knee']])A[k]={...A[k],name:n}
 return A
}
function openFilm(w,film,figure){
 delete elbowMost.L;delete elbowMost.R;who=w;FILM=film;man=figure;bones=man.bones;RAW=film.frames;N=RAW.length;HIT=film.key;tool=film.tool||'';bat=tool==='bat';still=!!film.still;lock=!!film.lock
 for(const k in parts)delete parts[k];Object.assign(parts,partsFor())
 FR=RAW.map(f=>JSON.parse(JSON.stringify(f)));if(bat)for(const k of ['hip','hipR','spine','head','LE','RE','neck'])soft(i=>RAW[i][k],(i,v)=>FR[i][k]=v,k[1]==='E'?3:1.8)
 findSwing();if(man.bat)man.bat.visible=bat
 if(bat){
  ball0=vec(film.ball);const q=qua(RAW[HIT].q);home=ball0.clone().sub(vec(RAW[HIT].g)).applyQuaternion(q.clone().invert());MID=-home.y;faceOff=new V(home.x,0,home.z).applyQuaternion(q)
  S0=RAW.map(f=>vec(f.g).addScaledVector(down(qua(f.q)),MID));H0=RAW.map(f=>down(qua(f.q)).negate())
  TOP=HIT-18;for(let i=HIT-31;i<=HIT-9;i++)if(S0[i].y>S0[TOP].y)TOP=i
  END=HIT+(film.hold?14:27)
 }else{
  ball0=film.ball?vec(film.ball):null;TOP=film.top??0;END=film.end??N-1
  S0=RAW.map(f=>{const v=new V(),T=toolHands();if(!T.length)return vec(f.hip);for(const s of T)v.add(vec(f[s+'H']));return v.multiplyScalar(1/T.length)})
 }
 if(still){moments=[['Start',0],['End',N-1]];marks0=[0,HIT,N-1];kernel=findKernel();gameFilm=findGame();return}
 part1=len0(TOP,HIT);part2=len0(HIT,END)
 const a=HIT-TOP,b=END-HIT,u=bat?[0,.22,.44,.67,.83]:[0,.25,.5,.75],v=bat?[.11,.22,.37,.55,.78,1]:[.25,.5,.75,1]
 marks0=[...new Set([...(bat?[]:[0]),...u.map(x=>TOP+round(a*x)),HIT,...v.map(x=>HIT+round(b*x)),...(bat?[]:[N-1])])].sort((x,y)=>x-y)
 const K=bat?['Stance','Back-lift','Down','Hit','Through','Finish']:w==='bowler'&&lock?['Run-up','Load','Arm over','Release','Follow','End']:lock?['Start','Ready','Reach',ball0?'Ball':'Release','Gather','End']:['Start','Begin','Rise','Peak','Hold','End']
 moments=[[K[0],max(0,min(6,TOP-4))],[K[1],TOP],[K[2],round(lerp(TOP,HIT,.6))],[K[3],HIT],[K[4],round(lerp(HIT,END,.37))],[K[5],END]].filter(([,f],i,A)=>!i||f>A[i-1][1])
 kernel=findKernel();origin=findOrigin();gameFilm=findGame()
}

// ---------- what the game needs: only the difference to its own move ----------
// Numbers are thousandths. cols: which numbers are not always zero.   How it is put back: js/moves-live.js
const bodyCols=['hip','hipR','spine','head','LF','RF','LA','RA','LK','RK','LE','RE']
function difference(line,tune){
 // The ball point in the lab is only for trying: in the game the ball comes where it comes.
 const L=bat?{...line,ball:ball0.toArray()}:line,R=plan(L),f=buildShot(R,curves(tune)),unit=a=>vec(a).normalize().toArray()
 const rows=f.map((x,i)=>{
  const g=gameFilm[i],B=bat?rowOf(RAW,R.B[i]):RAW[i],row=[]
  for(const k of bodyCols){const way=k[1]==='E'||k[1]==='K',a=way?unit(x.P[k]):x.P[k];let b=way?unit(B[k]):B[k];if(k[1]==='E'&&!bat){const ax=vec(B[k[0]+'H']).sub(vec(g.sh[k[0]])).normalize(),v=vec(b);b=v.addScaledVector(ax,-v.dot(ax)).normalize().toArray()}for(let n=0;n<3;n++)row.push((a[n]||0)-(b[n]||0))}
  if(bat){
   const dq=qua(x.bq).multiply(qua(B.q).invert());if(dq.w<0)dq.set(-dq.x,-dq.y,-dq.z,-dq.w)
   const l=hypot(dq.x,dq.y,dq.z),a=l>1e-7?2*Math.atan2(l,dq.w)/l:0;for(let n=0;n<3;n++)row.push(x.bp[n]-B.g[n]);row.push(dq.x*a,dq.y*a,dq.z*a)
   for(const s of ['L','R']){const o=vec(B[s+'H']).sub(vec(B.g)).applyQuaternion(dq);for(let n=0;n<3;n++)row.push(x.P[s+'H'][n]-x.bp[n]-o.getComponent(n))}
  }else for(const s of ['L','R'])for(let n=0;n<3;n++)row.push(x.P[s+'H'][n]-x.sh[s][n]-(B[s+'H'][n]-g.sh[s][n]))
  return row.map(v=>round(v*1000)||0)})
 const cols=rows[0].map((_,c)=>c).filter(c=>rows.some(r=>r[c]))
 return {v:1,bat:bat?1:0,...(R.stop?{stop:+R.stop.toFixed(4)}:{}),key:HIT,n:N,still:still?1:0,cols,rows:rows.map(r=>cols.map(c=>r[c]))}
}
