"use strict";
// ---------- people watching ----------
let excite=0,cheering=false;
const folk=[];
for(let g=0;g<26;g++){
 const a0=tau*(g+rnd()*.5)/26,n=3+floor(rnd()*5);
 for(let i=0;i<n;i++){const a=a0+(i-n/2)*.0145+rnd()*.005,r=75.2+rnd()*3;if(abs(r*sin(a))<7)continue;folk.push({x:r*sin(a),z:r*cos(a),h:.9+rnd()*.18,f:rnd()*tau})}
}
const crowdBody=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.2,.62,3,8).translate(0,1.02,0),new THREE.MeshLambertMaterial(),folk.length),
 crowdLeg=new THREE.InstancedMesh(new THREE.CylinderGeometry(.15,.13,.75,8).translate(0,.37,0),new THREE.MeshLambertMaterial({color:'#3c3a50'}),folk.length),
 crowdHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6).translate(0,1.66,0),new THREE.MeshLambertMaterial(),folk.length),
 crowdArm=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.05,.46,2,5).translate(0,-.26,0),new THREE.MeshLambertMaterial({color:'#9a6242'}),folk.length*2);
folk.forEach((m,i)=>{
 crowdBody.setColorAt(i,C(['#f2ebe0','#8e2338','#56365f','#e7c27a','#c9d3dd','#5c6f8c','#b5536a'][floor(rnd()*7)]));
 crowdHead.setColorAt(i,C(['#8a5636','#6d4028','#a56d48'][floor(rnd()*3)]));
});
for(const m of [crowdBody,crowdLeg,crowdHead,crowdArm]){m.frustumCulled=false;scene.add(m);villageParts.push(m)}
function crowd(force){
 if(!force&&!excite&&!cheering)return;
 cheering=excite>0;
 const now=performance.now()*.001;
 folk.forEach((m,i)=>{
  const hop=excite*abs(sin(now*7+m.f))*.28,up=excite*(.75+.25*sin(now*9+m.f)),turn=Math.atan2(-m.x,-m.z);
  put.position.set(m.x,hop,m.z);put.rotation.set(0,turn,0);put.scale.setScalar(m.h);put.updateMatrix();
  crowdBody.setMatrixAt(i,put.matrix);crowdLeg.setMatrixAt(i,put.matrix);crowdHead.setMatrixAt(i,put.matrix);
  for(const k of [0,1]){
   const side=k?1:-1,ca=cos(turn),sa=sin(turn);
   put.position.set(m.x+side*.23*m.h*ca,hop+1.4*m.h,m.z-side*.23*m.h*sa);put.rotation.set(0,turn,side*(.12+2.75*up),'YXZ');put.updateMatrix();crowdArm.setMatrixAt(i*2+k,put.matrix);
  }
 });
 for(const m of [crowdBody,crowdLeg,crowdHead,crowdArm])m.instanceMatrix.needsUpdate=true;
}
