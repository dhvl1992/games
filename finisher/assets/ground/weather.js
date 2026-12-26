"use strict";
// ---------- dress the ground for today's conditions (the numbers live in conditions.js) ----------
// Floodlight towers, lit in the evening and at night.
const lampOn=new THREE.MeshBasicMaterial({color:'#ffffff',fog:false}),towers=new THREE.Group();
(function(){
 const steel=new THREE.MeshLambertMaterial({color:'#6d7387'}),k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(235,242,255,.85)');r.addColorStop(.3,'rgba(200,216,255,.28)');r.addColorStop(1,'rgba(180,200,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const halo=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(k),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true});
 for(const a of [.72,2.42,3.86,5.56]){
  const t=new THREE.Group(),x=90*sin(a),z=90*cos(a);t.position.set(x,0,z);t.rotation.y=Math.atan2(-x,-z);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.35,.7,25,8),steel);pole.position.y=12.5;t.add(pole);
  const board=new THREE.Mesh(new THREE.BoxGeometry(8.4,4.6,.4),steel);board.position.y=26.5;t.add(board);
  const lamps=new THREE.InstancedMesh(new THREE.CircleGeometry(.62,14),lampOn,15);for(let i=0;i<15;i++){put.position.set((i%5-2)*1.6,26.5+(floor(i/5)-1)*1.45,.24);put.rotation.set(0,0,0);put.scale.setScalar(1);put.updateMatrix();lamps.setMatrixAt(i,put.matrix)}t.add(lamps);
  const s=new THREE.Sprite(halo);s.position.set(0,26.5,1.2);s.scale.set(30,24,1);t.add(s);towers.add(t);
 }
 scene.add(towers);
})();
// Wind: a few dry leaves crossing the pitch, so you can see which way it blows.
const leaves=new THREE.InstancedMesh(new THREE.PlaneGeometry(.10,.06),new THREE.MeshLambertMaterial({color:'#c9974a',side:THREE.DoubleSide}),34),leafAt=Array.from({length:34},()=>({x:rnd()*16-8,y:rnd()*2.3,z:rnd()*19-1,s:rnd()*6,v:.6+rnd()*.5}));
leaves.frustumCulled=false;leaves.visible=false;scene.add(leaves);
let airClock=0;
function moveAir(dt){
 airClock+=dt;groundU.uT.value=airClock;
 if(leaves.visible){leafAt.forEach((l,i)=>{
  l.x+=wind.x*l.v*dt*.75;l.z+=wind.z*l.v*dt*.75;l.y+=sin(airClock*2.3+l.s)*dt*.5;if(abs(l.x)>8)l.x-=16*Math.sign(l.x);if(l.z>18)l.z-=19;if(l.z<-1)l.z+=19;
  put.position.set(l.x,clamp(l.y,.04,2.6),l.z);put.rotation.set(airClock*3+l.s,airClock*2+l.s*2,l.s);put.scale.setScalar(1);put.updateMatrix();leaves.setMatrixAt(i,put.matrix)});leaves.instanceMatrix.needsUpdate=true}
}
function dressPitch(){
 const t=times[dayTime],w=skies[weather],p=pitches[surfaceType],gray=C(t.gray),tint=h=>C(h).lerp(gray,w.gray*.8);
 skyU.uTop.value.copy(tint(t.top));skyU.uMid.value.copy(tint(t.mid));skyU.uLow.value.copy(tint(t.low));skyU.uCloud.value=w.cloud;skyU.uPuff.value.copy(tint(t.clouds));skyU.uNight.value=t.dark>.5?1-w.gray:0;
 sun.color.set(t.light).lerp(C('#e9edf5'),w.gray*.6);
 // Floodlights shine whatever the clouds do.
 const lit=dayTime===2?lerp(1,w.sun,.25):w.sun;sun.intensity=t.power*lit;sky.intensity=t.amb*(dayTime===2?1:w.amb);
 sky.color.copy(tint(t.mid)).lerp(C('#fff'),dayTime===2?.35:.6);sky.groundColor.set(dayTime===2?'#4c5a56':'#8d9c72');
 scene.fog.color.copy(tint(t.fog));scene.fog.near=w.near*grounds[venue].air;scene.fog.far=w.far*grounds[venue].air;
 farHill.material.color.copy(tint(t.hill[0]));nearHill.material.color.copy(tint(t.hill[1]));sunWay.set(...t.way);
 for(const m of groveMats)m.color.setScalar(1-.66*t.dark-(dayTime===2?0:.16*w.gray));
 screenMat.color.set(dayTime===2?'#20232e':'#ffffff');
 towers.visible=dayTime>0;
 leaves.visible=weather===2;
 groundU.uPitch.value.set(p.clay);groundU.uWorn.value.set(p.worn);groundU.uKind.value=surfaceType;groundU.uLot.value=((target||0)*7+(opening||0)*3)%37;// other cracks and scuffs in every match
 groundU.uNight.value=t.dark;groundU.uGlow.value.copy(tint(t.mid));
 // A white ball under lights, red by day.
 dressBall(dayTime===2);
}
