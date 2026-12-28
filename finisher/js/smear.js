"use strict";
// ---------- motion blur, only where a television camera shows it ----------
// A lens stays open for a moment. A fast bat leaves a smear in that moment.
// Tried and dropped: the bowling arm (he bowls away from the camera, so nothing shows) and the crowd (the camera turns too gently).
// The ball stays sharp, and there is no blur over the whole picture. In slow motion things hardly move from one picture to the next, so the smear goes away by itself.
const smearU={on:{value:1}},openFor=.013;// seconds the lens is open
// The copies are a very simple bat: a blade and a handle, soft at the edges. Many thin ones close together make one smooth smear.
const ghostN=26,ghostGeo=fuse([tinted(new THREE.BoxGeometry(.100,.57,.030).translate(0,-.565,-.004),'#dcb987'),tinted(new THREE.BoxGeometry(.028,.29,.028).translate(0,-.13,0),'#16294a')]),ghostA=new THREE.InstancedBufferAttribute(new Float32Array(ghostN),1);
ghostGeo.setAttribute('a',ghostA);
const batGhosts=new THREE.InstancedMesh(ghostGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uLit:{value:1}},vertexShader:'attribute float a;attribute vec3 color;varying float k;varying vec3 c;void main(){k=a;c=color;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:'varying float k;varying vec3 c;uniform float uLit;void main(){gl_FragColor=vec4(c*uLit,k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),ghostN);
batGhosts.frustumCulled=false;batGhosts.visible=false;batGhosts.renderOrder=3;scene.add(batGhosts);
const wasBat={p:new V(),q:new Q4(),seen:false},nowBat={p:new V(),q:new Q4()},smS=new V(1,1,1),smP=new V(),smQ=new Q4(),smM=new THREE.Matrix4(),toe1=new V(),toe2=new V();
function smear(dt){
 const part=dt>0?min(1,openFor/dt):0,on=smearU.on.value>0&&part>0;batGhosts.visible=false;
 // The bat: thin copies between where it was and where it is.
 const f=hitter.fig,bat=f.bat;
 if(f.root.visible&&bat.visible){
  bat.updateWorldMatrix(true,false);bat.matrixWorld.decompose(nowBat.p,nowBat.q,smS);
  if(wasBat.seen&&on){
   toe1.set(0,-.80,0).applyQuaternion(nowBat.q).add(nowBat.p);toe2.set(0,-.80,0).applyQuaternion(wasBat.q).add(wasBat.p);const way=toe1.distanceTo(toe2);
   if(way*part>.035&&way<1.6){const shown=clamp((way*part-.035)/.07);
    const n=min(ghostN,max(6,Math.ceil(way*part/.022)));batGhosts.count=n;
    for(let i=0;i<n;i++){const k=(i+1)/n*part;smP.lerpVectors(nowBat.p,wasBat.p,k);smQ.copy(nowBat.q).slerp(wasBat.q,k);batGhosts.setMatrixAt(i,smM.compose(smP,smQ,smS));ghostA.array[i]=shown*1.5/n*(1.25-.75*i/n)}
    batGhosts.instanceMatrix.needsUpdate=ghostA.needsUpdate=true;batGhosts.visible=true;batGhosts.material.uniforms.uLit.value=[.92,.86,.80][dayTime]}
  }
  wasBat.p.copy(nowBat.p);wasBat.q.copy(nowBat.q);wasBat.seen=true
 }else wasBat.seen=false;
}
