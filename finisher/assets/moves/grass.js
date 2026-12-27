"use strict"
// ---------- the grass is solid ----------
// Lying, sliding or bending down, no shoulder, elbow, wrist or finger goes into the ground. Real skin is measured, not only the joints.
const grassTop=.008,gUp=new V(0,1,0),gA=new V(),gB=new V(),gC=new V(),gT=new V(),gQ=new Q4(),gQ2=new Q4(),gE=new THREE.Euler()
// First the trunk: when a shoulder would be in the ground, the back lifts it, turning about the hips. The legs stay where they are.
function shouldersUp(p,P){
 const f=p.fig,b=f.b
 for(let n=0;n<2;n++){
  let low=null;for(const s of ['L','R'])if(!low||f.shoulder[s].y<low.y)low=f.shoulder[s]
  const need=.078-low.y;if(need<.004)return
  gA.copy(low).sub(b.hips.position);gC.crossVectors(gA,gUp);const arm=gC.length();if(arm<.12)return
  gQ.setFromAxisAngle(gC.divideScalar(arm),min(.45,need/arm))
  const turn=k=>{gE.setFromQuaternion(gQ2.setFromEuler(gE.set(P[k][0],P[k][1],P[k][2]||0,'YXZ')).premultiply(gQ),'YXZ');return [gE.x,gE.y,gE.z]}
  P.hipR=turn('hipR');P.head=turn('head');f.pose(P)
 }
}
// The outermost points of a hand or a glove in all its finger poses: enough to know how deep it reaches.
const outer=new Map()
function outerOf(g){
 if(outer.has(g))return outer.get(g)
 const P=g.attributes.position,M=g.morphAttributes.position||[],set=new Set(),v=new V()
 for(let m=-1;m<M.length;m++)for(let k=0;k<26;k++){
  const y=1-2*(k+.5)/26,r=sqrt(1-y*y),a=k*2.4;gB.set(r*cos(a),y,r*sin(a));let best=-9,at=0
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(m>=0){v.x+=M[m].getX(i);v.y+=M[m].getY(i);v.z+=M[m].getZ(i)}const d=v.dot(gB);if(d>best){best=d;at=i}}
  set.add(at)
 }
 const list=[...set];outer.set(g,list);return list
}
// The lowest point of a hand, from the wrist (in gT). Gives its height.
function lowestOf(meshes,bone){
 let low=9
 for(const m of meshes){
  const g=m.geometry,P=g.attributes.position,M=g.morphAttributes.position||[],I=m.morphTargetInfluences||[]
  for(const i of outerOf(g)){
   gA.fromBufferAttribute(P,i);for(let j=0;j<I.length;j++)if(I[j]>.01){gA.x+=M[j].getX(i)*I[j];gA.y+=M[j].getY(i)*I[j];gA.z+=M[j].getZ(i)*I[j]}
   if(m.parent===bone)gA.applyQuaternion(m.quaternion).add(m.position);gA.applyQuaternion(bone.quaternion);if(bone.position.y+gA.y<low){low=bone.position.y+gA.y;gT.copy(gA)}
  }
 }
 return low
}
function handsUp(p){
 const f=p.fig,b=f.b
 for(const s of ['L','R']){
  const ha=b['ha'+s],fa=b['fa'+s];if(ha.position.y>.24&&fa.position.y>.06)continue
  const S=f.shoulder[s],W=ha.position.clone(),sg=s==='L'?1:-1,parts=f.gloveParts?.[s]||((f.gloveParts||(f.gloveParts={}))[s]=f.hand?[f.hand[s]]:ha.children.filter(m=>m.isMesh&&m.geometry.attributes.position))
  const reach=(to,pole)=>{const q=ha.quaternion.clone(),was=jold.copy(ha.position).sub(fa.position).normalize().clone();f.limb(b['ua'+s],fa,ha,S.clone(),to,.29,.26,pole,new V(sg,0,0),1,.185);ha.quaternion.copy(jfoot.setFromUnitVectors(was,jlow.copy(ha.position).sub(fa.position).normalize()).multiply(q))}
  // The elbow: it swings round the line from shoulder to hand just as far as it must, and stays on the side it chose.
  const side=f.elbowSide||(f.elbowSide={L:[0,-9],R:[0,-9]}),hold=.062
  if(W.y<.045||fa.position.y<hold){
   for(let n=0;n<3;n++){
    W.y=max(W.y,.047);swingAxes(S,W,fa.position);const E=swingJoint(S,W,.29,.26,0),c=E.y,h=gA.copy(E).sub(S).dot(ja),mid=c-h*ja.y,A=h*hypot(ja.y,jb.y)
    if(c>=hold){reach(W.clone(),E.clone().sub(S));break}
    if(mid+A<hold){W.y+=(hold-mid-A)*2+.002;reach(W.clone(),fa.position.clone().sub(S));continue}
    const top=Math.atan2(jb.y,ja.y),half=Math.acos(clamp2((hold-mid)/max(1e-5,A),-1,1)),one=wrapA(top-half),two=wrapA(top+half),was=abs(poseTime-side[s][1])<.6?side[s][0]:0
    const th=was?(was<0?one:two):abs(one)<=abs(two)?one:two;side[s]=[th===one?-1:1,poseTime]
    reach(W.clone(),swingJoint(S,W,.29,.26,th).clone().sub(S));break
   }
   W.copy(ha.position)
  }
  // The fingers: the hand bends up at the wrist by the smallest turn that brings it onto the grass, and what is left the arm lifts.
  let low=lowestOf(parts,ha)
  if(low<grassTop){
   const fo=gB.copy(ha.position).sub(fa.position).normalize(),F1=jc.set(sg,0,0).applyQuaternion(ha.quaternion),q0=ha.quaternion.clone(),axis=gC.set(F1.x+.6*fo.x,0,F1.z+.6*fo.z).cross(gUp)
   if(axis.lengthSq()>1e-4){
    axis.normalize();const at=th=>{ha.quaternion.copy(q0).premultiply(gQ.setFromAxisAngle(axis,th));return lowestOf(parts,ha)}
    let most=0;for(let i=1;i<=8;i++){const th=i*.16;if(gA.copy(F1).applyQuaternion(gQ.setFromAxisAngle(axis,th)).angleTo(fo)>max(1.25,F1.angleTo(fo)))break;most=th}
    let best=0,high=low,lo=0,hi=-1;for(let i=1;i<=4&&most;i++){const th=most*i/4,y=at(th);if(y>=grassTop){hi=th;break}lo=th;if(y>high){high=y;best=th}}
    if(hi>0){for(let i=0;i<5;i++){const m=(lo+hi)/2;if(at(m)>=grassTop)hi=m;else lo=m}best=hi}
    low=at(best)
   }
  }
  for(let n=0;n<2&&low<grassTop;n++){const pole=fa.position.clone().sub(S);W.copy(ha.position);W.y+=grassTop-low+.002;reach(W,pole);low=lowestOf(parts,ha)}
 }
}
