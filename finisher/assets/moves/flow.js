"use strict";
// ---------- in a slow-motion replay one move flows into the next ----------
// At full speed nobody sees where the run ends and the dive begins. In slow motion that change was one hard jump of a foot or a hand.
// When a joint jumps, it keeps its old place and speed for a moment, and the difference melts away. The ball in the hand comes along.
const melt={shot:null,cam:new V(),men:new Map()};
const fa=new V(),fb=new V(),fq=new Q4(),fr=new Q4(),fi=new THREE.Matrix4(),noTurn=new Q4();
function flowOn(p,dt){
 const f=p.fig,root=f.root;root.updateMatrixWorld(true);
 let m=melt.men.get(p);if(!m){m={age:9,j:f.bones.map(()=>({raw:new V(),step:new V(),off:new V(),turn:new Q4(),off0:new V(),turn0:new Q4(),spin:new Q4(),swing:0})),new:true};melt.men.set(p,m)}
 m.age+=dt;fi.copy(root.matrixWorld).invert();root.getWorldQuaternion(fr);let palm=null,near=.25;
 // The whole man jumps together: if one joint does, all are carried, so that his limbs keep their length.
 let jump=false,far=0;const now=f.bones.map((b,i)=>{const w=new V().setFromMatrixPosition(b.matrixWorld),j=m.j[i],q=b.getWorldQuaternion(new Q4());
  if(!m.new&&!m.just){const d=fa.copy(w).sub(j.raw),stray=fb.copy(d).sub(j.step).length();far=max(far,stray);if(stray>.012+1.2*j.step.length()||q.angleTo(j.spin)>.14+2.5*j.swing)jump=true}
  return [w,q]});
 if(far>1.2){m.new=true;jump=false}// he was put somewhere else on purpose
 m.just=jump;if(jump)m.age=0;const left=m.new?0:1-ease(clamp(m.age/.24));
 f.bones.forEach((b,i)=>{
  const j=m.j[i],[w,q]=now[i];
  if(m.new){j.off.set(0,0,0);j.off0.set(0,0,0);j.turn0.identity();j.turn.identity();j.step.set(0,0,0);j.swing=0}
  else{
   if(jump){// what the eye saw last, and where it was going, against where the new move wants him
    j.off0.copy(j.raw).add(j.off).add(j.step).sub(w);j.turn0.copy(j.turn).multiply(j.spin).multiply(fq.copy(q).invert())}
   else{j.step.copy(w).sub(j.raw);j.swing=q.angleTo(j.spin)}
   j.off.copy(j.off0).multiplyScalar(left);j.turn.copy(noTurn).slerp(j.turn0,left);
  }
  j.raw.copy(w);j.spin.copy(q);
  if(p.palm&&(i===names.indexOf('haL')||i===names.indexOf('haR'))){const d=w.distanceTo(p.palm);if(d<near){near=d;palm=j.off}}
  if(j.off.lengthSq()<1e-8&&abs(j.turn.w)>.99999)return;
  b.position.copy(w).add(j.off).applyMatrix4(fi);b.quaternion.copy(fr).invert().multiply(fq.copy(j.turn).multiply(q));
 });
 if(palm)p.palm.add(palm);m.new=false;root.updateMatrixWorld(true)
}
function flowReplay(dt){
 if(phase!=='replay'||!shot||shot.padHit){melt.shot=null;return}
 if(melt.shot!==shot){melt.shot=shot;melt.men.clear()}
 const p=shot.cut==='hands'||!shot.cut&&shot.act?shot.fielder?.p:hitter;if(p?.fig.root.visible)flowOn(p,dt)
}
