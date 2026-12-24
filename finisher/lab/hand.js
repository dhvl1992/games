"use strict"
// ---------- everybody without a bat: bowlers, keepers, fielders ----------
// The line belongs to a hand (or to both). A hand keeps its own small movements and its own timing:
// only the difference between your curve and the curve of the original is added, so an untouched line changes nothing.
const toolHands=()=>tool==='both'?['L','R']:tool==='L'||tool==='R'?[tool]:[]
const armLen=(i,s)=>{const F=RAW[i],C=chestOf(F);return vec(F[s+'H']).distanceTo(armRoot[s].clone().applyQuaternion(C.q).add(C.at))}
// The point the line is drawn for: the wrist, or halfway between the gloves.
const lineAt=m=>{const T=toolHands();if(!T.length)return m.b.hips.position.clone();const v=new V();for(const s of T)v.add(m.b['ha'+s].position);return v.multiplyScalar(1/T.length)}
const planStill=()=>({S:S0,J:S0.map((_,i)=>i),body:S0.map(()=>zero(9)),step:new V(),back:new V(),pts:null,same:true})

function planHand(L){
 const pts=pointsOf(L),[a,b]=spline(pts),[a0,b0]=spline(pointsOf(line0())),S=[],J=[],DA=vec(L.A).sub(origin.A),DE=vec(L.E).sub(origin.E)
 for(let i=0;i<N;i++){
  J.push(i);S.push(S0[i].clone())
  if(i<TOP)S[i].addScaledVector(DA,ease(clamp(1-(TOP-i)/14)))
  else if(i<=HIT){const s=HIT===TOP?1:part1[i-TOP];S[i].add(a.at(s)).sub(a0.at(s))}
  else if(i<=END){const s=part2[i-HIT];S[i].add(b.at(s)).sub(b0.at(s))}
  else S[i].add(DE)
 }
 // No corners in the difference. The key moment stays exactly where you put it.
 const D=S.map((p,i)=>p.clone().sub(S0[i]).toArray()),key=D[HIT].slice();soft(i=>D[i],(i,v)=>D[i]=v,2)
 const e=key.map((x,n)=>x-D[HIT][n]);for(let i=0;i<N;i++)S[i]=S0[i].clone().add(vec(D[i].map((x,n)=>x+e[n]*Math.exp(-(((i-HIT)/6)**2)))))
 const same=S.every((p,i)=>p.distanceTo(S0[i])<1e-4);let body
 if(same)body=S.map(()=>zero(9))
 else{
  const sol={},m=marks0.indexOf(HIT);sol[HIT]=bodyHand(HIT,S[HIT],zero(9),null)
  for(const dir of [1,-1])for(let k=m+dir;k>=0&&k<marks0.length;k+=dir){const i=marks0[k],b=sol[marks0[k-dir]];sol[i]=bodyHand(i,S[i],b,b)}
  body=through(marks0.map(i=>[i,sol[i]]));soft(i=>body[i].slice(),(i,a)=>body[i]=a,2)
 }
 return {S,J,body,step:new V(),back:new V(),pts,hit:0,same}
}
// The body for a moved hand: [chest bend, turn, tilt, hips turn, x, y, z]. As little as possible moves; the arm must reach and the legs must stay on their feet.
function bodyHand(i,S,start,prev){
 const F=FR[i],d=S.clone().sub(S0[i]),C0=chestOf(F)
 const aim=toolHands().map(s=>[s,vec(F[s+'H']).add(d),vec(F[s+'H']).sub(C0.at).applyQuaternion(C0.q.clone().invert()),max(.535,armLen(i,s))])
 const legs=['L','R'].map(s=>[s,vec(F[s+'F']),max(.838,socket(F,s).distanceTo(vec(F[s+'F'])))])
 const res=p=>{
  const P={hip:[F.hip[0]+p[4],F.hip[1]+p[5],F.hip[2]+p[6]],hipR:[F.hipR[0],F.hipR[1]+p[3],F.hipR[2]],spine:[F.spine[0]+p[0],F.spine[1]+p[1],F.spine[2]+p[2]]},C=chestOf(P),r=[]
  for(const [s,W,g0,far] of aim){const sh=armRoot[s].clone().applyQuaternion(C.q).add(C.at),l=W.distanceTo(sh),g=W.clone().sub(C.at).applyQuaternion(C.q.clone().invert()).sub(g0);r.push(max(0,l-far)*42,max(0,.22-l)*30,g.x*.9,g.y*.75,g.z*.9)}
  for(const [s,f,far] of legs){const a=socket(P,s).distanceTo(f);r.push(max(0,a-far)*42,max(0,.32-a)*20)}
  r.push(p[0]*.55,p[1]*.45,p[2]*.9,(p[3]-.4*p[1])*.8,p[3]*.2,p[4]*3.5,p[5]*5,p[6]*3.5)
  const B=F.spine;r.push(max(0,abs(P.spine[1])-max(.78,abs(B[1])))*20,max(0,abs(P.spine[2])-max(.48,abs(B[2])))*20,max(0,P.spine[0]-max(1.2,B[0]))*20,max(0,min(-.43,B[0])-P.spine[0])*20)
  if(prev)for(let k=0;k<7;k++)r.push((p[k]-prev[k])*(k>3?1.6:.45))
  return r}
 return settle(start.slice(0,7),res).concat([0,0])
}
// One picture. Limits are those of a body, or what the game's own move already uses.
function poseHand(i,R,D){
 const F=FR[i],P={rel:false,fly:true},over={},b=R.body[i],d=k=>D[k]||zero(parts[k]?.size||9),say=(n,x)=>{if(x>.002)over[n]=max(over[n]||0,x)}
 const h=d('hip'),c=d('chest'),e=d('head'),w=d('wrist'),mine=toolHands(),go=R.S[i].clone().sub(S0[i])
 for(const k of ['hip','hipR','spine','head','LF','RF','LA','RA','LK','RK'])P[k]=F[k].slice()
 for(const k of ['neck','LW','RW'])if(F[k])P[k]=F[k]
 for(let n=0;n<3;n++){P.hip[n]+=b[4+n]+h[n];P.hipR[n]+=h[3+n];P.spine[n]+=b[n]+c[n];P.head[n]+=e[n]}P.hipR[1]+=b[3]
 const S=P.spine,B=F.spine;say('The back cannot bend more',max(S[0]-max(1.22,B[0]),min(-.44,B[0])-S[0]));say('The back cannot turn more',abs(S[1])-max(.80,abs(B[1])));say('The back cannot tilt more',abs(S[2])-max(.5,abs(B[2])))
 for(const s of ['L','R']){
  const f=d(s+'F'),A=P[s+'A'],p=P[s+'F'],low=min(.085,p[1]);for(let n=0;n<3;n++)p[n]+=f[n]
  say('The foot is on the ground',low-p[1]);p[1]=max(low,p[1]);A[1]+=f[3];A[0]+=f[4];A[2]=(A[2]||0)+f[5];p[1]+=max(0,f[4])*.17
  const K=P[s+'K'],a=f[3]*.6;P[s+'K']=[K[0]*cos(a)+K[2]*sin(a),K[1],K[2]*cos(a)-K[0]*sin(a)]
 }
 moveKnees(P,d,say)
 for(let r=0;r<6;r++)for(const s of ['L','R']){
  const a=socket(P,s),f=vec(P[s+'F']),l=a.distanceTo(f),most=max(LEG,socket(F,s).distanceTo(vec(F[s+'F'])))
  if(l>most){if(!r)say('The leg is straight',l-most);const u=f.sub(a).multiplyScalar((l-most)/l);for(let n=0;n<3;n++)P.hip[n]+=u.getComponent(n)}
 }
 // Hands: the ones on the line go with it. The others stay with the chest.
 const C0=chestOf(F),C=chestOf(P),turn=C.q.clone().multiply(C0.q.clone().invert())
 for(const s of ['L','R']){
  const sh=armRoot[s].clone().applyQuaternion(C.q).add(C.at),W=vec(F[s+'H']),on=mine.includes(s)
  if(on)W.add(go);else W.sub(C0.at).applyQuaternion(turn).add(C.at)
  const o=on||!mine.length?w.slice(2):d('other');W.x+=o[0];W.y+=o[1];W.z+=o[2]
  if(on&&R.fix)W.addScaledVector(R.fix[s],Math.exp(-(((i-HIT)/6)**2)))
  const l=W.distanceTo(sh),most=max(ARM,armLen(i,s))
  const least=min(.19,armLen(i,s))
  if(l>most){say('The arm is straight',l-most);W.addScaledVector(sh.clone().sub(W).normalize(),l-most)}
  else if(l<least){say('The elbow is fully bent',least-l);W.addScaledVector(W.clone().sub(sh).normalize(),least-l)}
  P[s+'H']=W.toArray()
  const ax=W.clone().sub(sh).normalize(),pole=vec(F[s+'E']).applyQuaternion(turn),m=d('el'+s);pole.addScaledVector(ax,-pole.dot(ax));if(pole.lengthSq()<1e-6)pole.set(0,-1,0).addScaledVector(ax,ax.y);pole.normalize()
  if(m[1]||m[2]||m[3])bendElbow(pole,m,ax,W.distanceTo(sh))
  P[s+'E']=pole.toArray()
 }
 man.pose(P)
 if(hypot(...e)>.01)say('The neck cannot turn more',nf.set(0,0,1).applyQuaternion(man.b.head.quaternion).angleTo(cf.set(0,0,1).applyQuaternion(man.b.chest.quaternion))-1.305)
 return {keep:null,over,P,mid:lineAt(man)}
}
