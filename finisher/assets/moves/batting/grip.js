"use strict";
// ---------- two hands on a bat ----------
// Measured from pictures of real batting (pose keypoints):
//  - the thumb and first finger of both hands are on the blade side of the handle
//  - the glove carries on in the line of the forearm; the handle runs slantwise through the palm, up to 45 degrees
//  - the elbows go where the wrists can stay like that
const PALM=.052,DEEP=.020,SLANT=.785;
const g1=new V(),g2=new V(),g3=new V(),g4=new V();
// Where the hand is when a forearm that points along "a" holds a handle that points along "d" (to the blade) at place "at".
function handOn(a,d,at,sg,out){
 const al=a.angleTo(d),r=g1.copy(a).addScaledVector(d,-a.dot(d));if(r.lengthSq()<1e-5)r.set(0,0,1).addScaledVector(d,-d.z);r.normalize();
 const slant=clamp2(PI/2-al,-.15,SLANT);// how far the fingers lean towards the blade
 out.X=(out.X||new V()).copy(r).multiplyScalar(cos(slant)).addScaledVector(d,sin(slant));
 out.Y=(out.Y||new V()).copy(d).multiplyScalar(cos(slant)).addScaledVector(r,-sin(slant));// thumb side
 out.Z=(out.Z||new V()).crossVectors(out.X,out.Y).multiplyScalar(sg);// the way the palm looks
 out.W=(out.W||new V()).copy(at).addScaledVector(out.X,-PALM).addScaledVector(out.Z,-DEEP);
 out.kink=a.angleTo(out.X);return out;
}
const tryH={},bestH={},upA=new V(),axis=new V(),pa=new V(),pb=new V(),E1=new V(),aa=new V(),cq=new Q4(),loc=new V();
// Find the elbow. want: where it would like to point.
// low: he is only waiting, so the elbow hangs.
function holdArm(f,s,at,d,want,prior,low,sweep,step,head,follow=0,aside=.08){
 const sg=s==='L'?1:-1,S=f.shoulder[s],L1=.29,L2=.26;cq.copy(f.b.chest.quaternion).invert();
 const spine0=f.b.hips.position,spine1=f.b.chest.position;let best=1e9,ang=0;
 // Transport the bend direction itself. A saved angle flips its elbow
 // when the wrist passes through the preferred direction.
 const reference=prior||want
 const solve=(th,out)=>{
  aa.copy(at).sub(S).normalize();
  for(let i=0;i<3;i++){
   handOn(aa,d,at,sg,out);axis.copy(out.W).sub(S);const len=clamp2(axis.length(),.185,.5495);axis.normalize();
   pa.copy(reference).addScaledVector(axis,-reference.dot(axis));if(pa.lengthSq()<1e-4)pa.set(0,-1,0).addScaledVector(axis,axis.y);pa.normalize();pb.crossVectors(axis,pa);
   const x=(L1*L1-L2*L2+len*len)/(2*len),h=sqrt(max(0,L1*L1-x*x));
   E1.copy(S).addScaledVector(axis,x).addScaledVector(pa,h*cos(th)).addScaledVector(pb,h*sin(th));aa.copy(S).addScaledVector(axis,len).sub(E1).normalize();out.h=h;
  }
  return out};
 // The lead elbow folds after a straight drive. Sample the same number
 // of candidates closer to the previous bend to avoid a sudden sideways hop.
 const divisions=follow>0&&prior?60:15
 const lift=smooth(.04,.175,follow)
 for(let k=0;k<30;k++){
  const th=(k-15)*PI/divisions,o=solve(th,tryH);
  upA.copy(E1).sub(S).normalize();loc.copy(upA).applyQuaternion(cq);
  const back=max(0,-loc.z-.70),cross=max(0,-sg*loc.x-.72);
  // Turning the forearm: easy while the thumb is on the shoulder's side of it, impossible when it is half a turn away.
  g2.copy(S).sub(E1);g2.addScaledVector(aa,-g2.dot(aa));g3.copy(o.Y).addScaledVector(aa,-o.Y.dot(aa));const bent=min(1,g2.length()/.22),twist=g2.lengthSq()>1e-5?g2.angleTo(g3):0;
  g4.copy(spine1).sub(spine0);const t=clamp(g2.copy(E1).sub(spine0).dot(g4)/g4.lengthSq(),0,1.3),far=g3.copy(spine0).addScaledVector(g4,t).distanceTo(E1);
  const forearm=g2.copy(o.W).sub(E1)
  const near=clamp(g3.copy(head).sub(E1).dot(forearm)/max(.001,forearm.lengthSq()))
  const headGap=g3.copy(E1).addScaledVector(forearm,near).distanceTo(head)
  const alignment=cos(th)*pa.dot(want)+sin(th)*pb.dot(want)
  // Prefer a steep forearm with the elbow above the top glove. These
  // offsets are in metres and mirror across the pitch for a left-hander.
  // Score the elbow candidates, leaving the handle and arm lengths fixed.
  const shape=lift*(52*max(0,.21+o.W.y-E1.y)+(aside<.05?30:12)*abs(E1.z-o.W.z+aside)+6*abs(sg*(E1.x-o.W.x)+.12))
  const c=shape+max(0,.266-headGap)*85+o.kink*2.2+max(0,twist-1.75)*bent*1.1+(back+cross)*9+(1-alignment)*(1.6+sweep)+max(0,.21-far)*30+max(0,E1.y-S.y-.16)*2.0+(low?max(0,E1.y-S.y+.20)*7:0)+(prior?abs(th)*.24:0);
  if(c<best){best=c;ang=th}
 }
 let angle=prior?clamp2(ang,-step,step):ang
 // Allow a faster correction when a forearm would cross the grille.
 if(prior&&angle!==ang){
  solve(angle,bestH)
  const arm=g2.copy(bestH.W).sub(E1)
  const u=clamp(g3.copy(head).sub(E1).dot(arm)/max(.001,arm.lengthSq()))
  const gap=g3.copy(E1).addScaledVector(arm,u).distanceTo(head)
  angle=lerp(angle,clamp2(ang,-step*1.35,step*1.35),1-smooth(.19,.245,gap))
 }
 solve(angle,bestH)
 return {W:bestH.W.clone(),pole:pa.clone().multiplyScalar(cos(angle)).addScaledVector(pb,sin(angle))}
}
// Keep a separate moving frame on each forearm. Carry the last palm
// along the arm before measuring pronation. A shaft pointing straight
// down the forearm has no reliable twist, so keep the previous roll there.
function closeHand(f,s,at,d,prior,hold,dt){
 const sg=s==='L'?1:-1,hb=f.b['ha'+s],upper=f.b['ua'+s],elbow=f.b['fa'+s]
 const a=hb.position.clone().sub(elbow.position).normalize()
 const o=handOn(a,d,at,sg,{}),last=prior?.['palm'+s]
 const X=o.X,Y=o.Y,Z=o.Z
 let roll=0
 if(last){
  const turn=new Q4().setFromUnitVectors(last.a,a)
  const z=last.z.clone().applyQuaternion(turn)
  const target=Z.clone().addScaledVector(a,-a.dot(Z)).normalize()
  const angle=abs(a.dot(d))>.99999?0:Math.atan2(a.dot(z.clone().cross(target)),z.dot(target))
  // Limit the angular speed and the full range, including a reversal.
  const step=dt*12
  roll=clamp2(last.roll+clamp2(angle,-step,step),last.hi-2.56,last.lo+2.56)
  z.applyAxisAngle(a,roll-last.roll)
  const bend=clamp2(Math.asin(clamp2(a.dot(d),-1,1)),-.68,1.30)
  const flex=clamp2(bend-clamp2(bend,-.15,SLANT),last.flex-step,last.flex+step)
  o.flex=flex
  Z.copy(z)
  X.copy(a).applyAxisAngle(z,-sg*flex)
  Y.crossVectors(Z,X).multiplyScalar(sg)
  o.W.copy(at).addScaledVector(X,-PALM).addScaledVector(Z,-DEEP)
 }
 hold['palm'+s]={a,flex:o.flex||0,z:Z.clone(),roll,lo:min(last?.lo??0,roll),hi:max(last?.hi??0,roll)}
 // Closing the glove changes the wrist target. Re-project the elbow
 // onto the two-link solution, retaining its pole and the grip orientation.
 const shoulder=upper.position.clone()
 const pole=elbow.position.clone().sub(shoulder)
 f.limb(upper,elbow,hb,shoulder,o.W,.29,.26,pole,new V(sg,0,0),1,.185)
 hb.quaternion.setFromRotationMatrix(tm.makeBasis(o.X.multiplyScalar(sg),o.Y,o.Z));hb.position.copy(o.W)
}
