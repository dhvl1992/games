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
function holdArm(f,s,at,d,want,snap,low){
 const sg=s==='L'?1:-1,S=f.shoulder[s],L1=.29,L2=.26,st=(f.hold||={})[s]||={};cq.copy(f.b.chest.quaternion).invert();
 const spine0=f.b.hips.position,spine1=f.b.chest.position;let best=1e9,ang=0;
 const solve=(th,out)=>{
  aa.copy(at).sub(S).normalize();
  for(let i=0;i<3;i++){
   handOn(aa,d,at,sg,out);axis.copy(out.W).sub(S);const len=clamp2(axis.length(),.185,.5495);axis.normalize();
   pa.copy(want).addScaledVector(axis,-want.dot(axis));if(pa.lengthSq()<1e-4)pa.set(0,-1,0).addScaledVector(axis,axis.y);pa.normalize();pb.crossVectors(axis,pa);
   const x=(L1*L1-L2*L2+len*len)/(2*len),h=sqrt(max(0,L1*L1-x*x));
   E1.copy(S).addScaledVector(axis,x).addScaledVector(pa,h*cos(th)).addScaledVector(pb,h*sin(th));aa.copy(S).addScaledVector(axis,len).sub(E1).normalize();out.h=h;
  }
  return out};
 for(let k=0;k<30;k++){
  const th=(k-15)*PI/15,o=solve(th,tryH);
  upA.copy(E1).sub(S).normalize();loc.copy(upA).applyQuaternion(cq);
  const back=max(0,-loc.z-.70),cross=max(0,-sg*loc.x-.72);
  // Turning the forearm: easy while the thumb is on the shoulder's side of it, impossible when it is half a turn away.
  g2.copy(S).sub(E1);g2.addScaledVector(aa,-g2.dot(aa));g3.copy(o.Y).addScaledVector(aa,-o.Y.dot(aa));const bent=min(1,g2.length()/.22),twist=g2.lengthSq()>1e-5?g2.angleTo(g3):0;
  g4.copy(spine1).sub(spine0);const t=clamp(g2.copy(E1).sub(spine0).dot(g4)/g4.lengthSq(),0,1.3),far=g3.copy(spine0).addScaledVector(g4,t).distanceTo(E1);
  const c=o.kink*2.2+max(0,twist-1.75)*bent*1.1+(back+cross)*9+abs(th)*.42+max(0,.21-far)*30+max(0,E1.y-S.y-.16)*2.0+(low?max(0,E1.y-S.y+.20)*7:0)+(st.th!=null&&!snap?abs(wrapA(th-st.th))*.22:0);
  if(c<best){best=c;ang=th}
 }
 st.th=st.th==null||snap?ang:st.th+clamp2(wrapA(ang-st.th)*.45,-.20,.20);solve(st.th,bestH);
 return {W:bestH.W.clone(),pole:pa.clone().multiplyScalar(cos(st.th)).addScaledVector(pb,sin(st.th))};
}
// Close the glove round the handle.
function closeHand(f,s,at,d){
 const sg=s==='L'?1:-1,hb=f.b['ha'+s],a=g4.copy(hb.position).sub(f.b['fa'+s].position).normalize().clone(),o=handOn(a,d,at,sg,{});
 // Closing the glove changes the wrist target. Re-project the elbow
 // onto the two-link solution, retaining its pole and the grip orientation.
 const upper=f.b['ua'+s],elbow=f.b['fa'+s],shoulder=upper.position.clone()
 const pole=elbow.position.clone().sub(shoulder)
 f.limb(upper,elbow,hb,shoulder,o.W,.29,.26,pole,new V(sg,0,0),1,.185)
 hb.quaternion.setFromRotationMatrix(tm.makeBasis(o.X.multiplyScalar(sg),o.Y,o.Z));hb.position.copy(o.W);return o.kink;
}
