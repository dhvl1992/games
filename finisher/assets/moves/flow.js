"use strict";
// ---------- in a slow-motion replay one move flows into the next ----------
// At full speed nobody sees where the run ends and the dive begins. In slow motion that change was one hard jump of a foot or a hand.
// When a joint jumps, it keeps its old place and speed for a moment, and the difference melts away. The ball in the hand comes along.
const melt={shot:null,cam:new V(),men:new Map()};
const fa=new V(),fb=new V(),fq=new Q4(),fr=new Q4(),fi=new THREE.Matrix4(),noTurn=new Q4();
// spring: he also keeps his speed. The difference dies out like a soft spring (this many times a second), so he gathers pace like a man, not at once.
function flowOn(p,dt,last=.24,calm=true,spring=0){
 const f=p.fig,root=f.root,joints=f.bat?[...f.bones,f.bat]:f.bones;root.updateMatrixWorld(true);
 let m=melt.men.get(p);if(!m){m={age:9,j:joints.map(()=>({raw:new V(),step:new V(),off:new V(),turn:new Q4(),off0:new V(),turn0:new Q4(),spin:new Q4(),swing:0})),new:true};melt.men.set(p,m)}
 m.age+=dt;fi.copy(root.matrixWorld).invert();root.getWorldQuaternion(fr);let palm=null,near=.25;
 // The whole man jumps together: if one joint does, all are carried, so that his limbs keep their length.
 let jump=false,far=0;const now=joints.map((b,i)=>{const w=new V().setFromMatrixPosition(b.matrixWorld),j=m.j[i],q=b.getWorldQuaternion(new Q4());
  if(!m.new&&!m.just){const d=fa.copy(w).sub(j.raw),stray=fb.copy(d).sub(j.step).length();far=max(far,stray);if(stray>.012+1.2*j.step.length()||q.angleTo(j.spin)>.14+2.5*j.swing)jump=calm}
  return [w,q]});
 if(far>1.2){m.new=true;jump=false}// he was put somewhere else on purpose
 const after=m.just&&!jump;m.just=jump;if(jump)m.age=0;const t=m.age,left=m.new?0:spring?(1+spring*t)*Math.exp(-spring*t):m.new?0:1-ease(clamp(t/last));
 // His pace is carried by the whole man as one piece, by the hips: a foot or a hand on its own would come loose.
 if(after&&spring){const h=names.indexOf('hips');(m.pull||(m.pull=new V())).copy(m.j[h].step).sub(fa.copy(now[h][0]).sub(m.j[h].raw)).divideScalar(max(.004,dt))}
 joints.forEach((b,i)=>{
  const j=m.j[i],[w,q]=now[i];
  if(m.new){j.off.set(0,0,0);j.off0.set(0,0,0);j.turn0.identity();j.turn.identity();j.step.set(0,0,0);j.swing=0}
  else{
   if(jump){// what the eye saw last, and where it was going, against where the new move wants him
    j.off0.copy(j.raw).add(j.off).add(j.step).sub(w);j.turn0.copy(j.turn).multiply(j.spin).multiply(fq.copy(q).invert())}
   else{j.step.copy(w).sub(j.raw);j.swing=q.angleTo(j.spin)}
   j.off.copy(j.off0).multiplyScalar(left);if(spring&&m.pull&&!jump)j.off.addScaledVector(m.pull,t*Math.exp(-spring*t));j.turn.copy(noTurn).slerp(j.turn0,left);
  }
  j.raw.copy(w);j.spin.copy(q);
  if(p.palm&&(i===names.indexOf('haL')||i===names.indexOf('haR'))){const d=w.distanceTo(p.palm);if(d<near){near=d;palm=j.off}}
  j.at=(j.at||new V()).copy(w).add(j.off);if(spring||j.off.lengthSq()<1e-8&&abs(j.turn.w)>.99999)return;
  b.position.copy(w).add(j.off).applyMatrix4(fi);b.quaternion.copy(fr).invert().multiply(fq.copy(j.turn).multiply(q));
 });
 if(spring&&!m.new&&t<.9)keepLimbs(f,m,now,joints);
 if(palm)p.palm.add(palm);m.new=false;root.updateMatrixWorld(true)
}
// Arms and legs keep their length on the way, and the bat stays in his hand.
const limbs=[];
function keepLimbs(f,m,now,joints){
 if(!limbs.length)for(const s of ['L','R'])for(const [a,b] of [['th','sh'],['sh','ft'],['ua','fa'],['fa','ha']])limbs.push([names.indexOf(a+s),names.indexOf(b+s)]);
 for(const [a,b] of limbs){const A=m.j[a].at,B=m.j[b].at,long=now[a][0].distanceTo(now[b][0]);B.sub(A).setLength(long).add(A);if(f.b.ftL===joints[b]||f.b.ftR===joints[b])B.y=max(B.y,min(.085,now[b][0].y))}// never into the ground
 if(f.bat){const k=joints.length-1,L=names.indexOf('haL'),R=names.indexOf('haR'),h=now[k][0].distanceTo(now[L][0])<now[k][0].distanceTo(now[R][0])?L:R;m.j[k].at.copy(now[k][0]).sub(now[h][0]).applyQuaternion(m.j[k].turn).add(m.j[h].at)}
 joints.forEach((b,i)=>{b.position.copy(m.j[i].at).applyMatrix4(fi);b.quaternion.copy(fr).invert().multiply(fq.copy(m.j[i].turn).multiply(now[i][1]))})
}
// The batter in live play: from the shot into the run, from one part of the swing into the next. Around the ball itself nothing is touched: there bat and ball must meet.
function flowLive(dt){
 const s=shot;if((phase!=='live'&&phase!=='result')||!s?.decided||hitter.diving>0){if(melt.live){melt.men.delete(hitter);melt.live=null}return}
 if(melt.live!==s){melt.live=s;melt.men.delete(hitter)}
 const rel=elapsed+(phase==='result'?s.contact+s.duration+(s.shownTo??0):0)-s.contact
 if(hitter.fig.root.visible)flowOn(hitter,dt,0,rel<-.24||rel>.09&&(!hitter.moving||(hitter.goT||0)<.10),rel>0?11:26)
}
function flowReplay(dt){
 if(phase!=='replay'||!shot||shot.padHit){melt.shot=null;flowLive(dt);return}
 if(melt.shot!==shot){melt.shot=shot;melt.men.clear()}
 const p=shot.cut==='hands'||!shot.cut&&shot.act?shot.fielder?.p:hitter;if(p?.fig.root.visible)flowOn(p,dt)
}
