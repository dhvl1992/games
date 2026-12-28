"use strict"
// ---------- contact shade: things that nearly touch keep the light of the sky away from each other ----------
// Every limb is a capsule (a line with a thickness). How much sky a capsule hides from a point can be written down directly,
// so there are no extra pictures to draw, no noise, and it follows every pose. The sun's own shadow stays as it was.
const ocI2=new V(),batTop=new V(),batToe=new V();{const g=hitter.fig.bat.geometry;g.computeBoundingBox();const {min:a,max:b}=g.boundingBox;batToe.set(0,a.y+.05,(a.z+b.z)/2);batTop.set(0,a.y+(b.y-a.y)*.60,0)}
const occMax=16,shadeU={on:{value:1}},occOf=()=>({uOccA:{value:Array.from({length:occMax},()=>new THREE.Vector4())},uOccB:{value:Array.from({length:occMax},()=>new V())},uOccN:{value:0}});
const occGL=`
 if(uOccN>0){float open=1.;vec3 at=-vViewPosition;
  for(int i=0;i<${occMax};i++){if(i>=uOccN)break;vec3 pa=at-uOccA[i].xyz,ba=uOccB[i];vec3 d=ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.)-pa;float l2=max(dot(d,d),1e-7),r=uOccA[i].w;
   open*=1.-.88*clamp(dot(d,normal)*inversesqrt(l2),0.,1.)*min(1.,r*r/l2);}
  open=mix(1.,pow(open,1.25),uOccOn);
  reflectedLight.indirectDiffuse*=open;reflectedLight.directDiffuse*=mix(1.,open,.55);reflectedLight.directSpecular*=open;reflectedLight.indirectSpecular*=open;}`;
const shaded=new Map();// material -> the man who wears it
function shadeMat(m,occ){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(s,r)=>{before?.call(m,s,r);Object.assign(s.uniforms,occ,{uOccOn:shadeU.on});
  s.fragmentShader='uniform vec4 uOccA['+occMax+'];uniform vec3 uOccB['+occMax+'];uniform int uOccN;uniform float uOccOn;\n'+s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>'+occGL)}
 m.customProgramCacheKey=()=>(key?key.call(m):'')+'near';m.needsUpdate=true
}
// Two batters share gloves and pads. Each needs his own, because each has his own arms.
function shadeAll(){
 for(const p of players){
  const f=p.fig;f.occ||(f.occ=occOf());const own=f.ownMats||(f.ownMats=new Map())
  const take=m=>{
   if(m.isMeshBasicMaterial||m.isShaderMaterial||shaded.get(m)===f)return m
   if(own.has(m))return own.get(m)
   let n=m;if(shaded.has(m)){n=m.clone();n.onBeforeCompile=m.plain[0];n.customProgramCacheKey=m.plain[1];n.plain=m.plain;own.set(m,n)}else n.plain=[m.onBeforeCompile,m.customProgramCacheKey]
   shaded.set(n,f);rimmed.add(n);shadeMat(n,f.occ);return n
  }
  f.root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(take):take(o.material)})
 }
}
// What each man is made of: from where, to where (in the frame of a bone, or another bone), how thick.
const occParts=[['hips',[0,.02,0],'chest',[0,.10,0],.125],['head',[0,.06,.01],'head',[0,.12,.01],.10]];
for(const s of ['L','R'])occParts.push(['ua'+s,[0,0,0],'fa'+s,[0,0,0],.047],['fa'+s,[0,0,0],'ha'+s,[0,0,0],.038],['ha'+s,[s==='L'?.03:-.03,0,0],'ha'+s,[s==='L'?.10:-.10,-.01,0],.040],
 ['th'+s,[0,-.05,0],'sh'+s,[0,0,0],.075],['sh'+s,[0,0,0],'ft'+s,[0,.02,0],.055],['ft'+s,[0,-.040,-.045],'ft'+s,[0,-.048,.145],.044]);
const spotN=260,spotA=new Float32Array(spotN*4),spotB=new Float32Array(spotN*4),spotGeo=new THREE.InstancedBufferGeometry(),ocA=new V(),ocB=new V(),ocQ=new Q4(),ocI=new Q4();let spots=0;
spotGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));spotGeo.setIndex([0,2,1,0,3,2]);
for(const [n,a] of [['iA',spotA],['iB',spotB]]){const t=new THREE.InstancedBufferAttribute(a,4);t.setUsage(THREE.DynamicDrawUsage);spotGeo.setAttribute(n,t)}
// On the ground: one soft patch below every limb that is near it.
const spotMesh=new THREE.Mesh(spotGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,uniforms:{uOn:shadeU.on},
 vertexShader:`attribute vec4 iA,iB;varying vec3 w;varying vec4 a;varying vec3 b;varying float far;
 void main(){a=iA;b=iB.xyz-iA.xyz;far=iB.w;vec2 d=b.xz;float l=length(d);vec2 u=l>.001?d/l:vec2(1.,0.);
  vec2 p=(iA.xz+iB.xz)*.5+u*position.x*(l*.5+far)+vec2(-u.y,u.x)*position.z*far;w=vec3(p.x,.007,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec3 w;varying vec4 a;varying vec3 b;varying float far;uniform float uOn;
 void main(){vec3 pa=w-a.xyz;float h=clamp(dot(pa,b)/max(dot(b,b),1e-6),0.,1.);vec3 d=b*h-pa;float l2=max(dot(d,d),1e-6),l=sqrt(l2);
  float o=clamp(d.y/l,0.,1.)*min(1.,a.w*a.w/l2);vec2 q=(a.xz+b.xz*h-w.xz)/far;o*=1.-smoothstep(.45,1.,length(q));gl_FragColor=vec4(vec3(pow(1.-min(.9,o*.8*uOn),.45)),1.);}`}));
spotMesh.frustumCulled=false;spotMesh.renderOrder=1;scene.add(spotMesh);
function spot(a,b,r){
 const low=min(a.y,b.y);if(spots>=spotN||low>1.1)return
 const i=spots++*4;spotA[i]=a.x;spotA[i+1]=a.y;spotA[i+2]=a.z;spotA[i+3]=r;spotB[i]=b.x;spotB[i+1]=b.y;spotB[i+2]=b.z;spotB[i+3]=r*2.2+min(.55,max(.05,low)*1.6)
}
const ballOcc=occOf();for(const m of [leather.material,ridgeMat,seamMat])shadeMat(m,ballOcc);
// Before every picture: where all of it is now, as the camera sees it.
function contactShade(){
 spots=0;let holder=null,close=.16;const view4=camera.matrixWorldInverse,fine=quality>.68
 for(const p of players){
  const f=p.fig,u=f.occ;if(!u)continue;u.uOccN.value=0;if(!f.root.visible)continue
  f.root.updateWorldMatrix(true,false);const R=f.root.matrixWorld,b=f.b;let n=0
  const add=(A,B,r)=>{if(n<occMax){const a=u.uOccA.value[n],w=ocI2.copy(A).applyMatrix4(view4);a.set(w.x,w.y,w.z,r);u.uOccB.value[n++].copy(B).applyMatrix4(view4).sub(w)}}
  for(const [i,o,j,q,r] of occParts){
   ocA.set(...o).applyQuaternion(b[i].quaternion).add(b[i].position).applyMatrix4(R);ocB.set(...q).applyQuaternion(b[j].quaternion).add(b[j].position).applyMatrix4(R)
   const pad=(p===hitter||p===runner||p===keeper)&&i[0]==='s'?1.35:1
   spot(ocA,ocB,r*pad*1.45);if(fine&&!f.far)add(ocA,ocB,r*pad*1.28)
   if(i[0]==='h'&&i[1]==='a'&&ball.visible){const d=ocB.distanceTo(ball.position);if(d<close){close=d;holder=p}}
  }
  if(f.bat?.visible){f.bat.updateWorldMatrix(true,false);ocA.copy(batTop).applyMatrix4(f.bat.matrixWorld);ocB.copy(batToe).applyMatrix4(f.bat.matrixWorld);spot(ocA,ocB,.045);if(fine&&!f.far)add(ocA,ocB,.050)}
  u.uOccN.value=n
 }
 ballOcc.uOccN.value=0
 if(ball.visible){
  const r=radius*ball.scale.x;spot(ball.position,ball.position,r)
  if(holder&&ball.scale.x<1.3){const u=holder.fig.occ;let n=u.uOccN.value;if(n&&n<occMax){const w=ocA.copy(ball.position).applyMatrix4(view4);u.uOccA.value[n].set(w.x,w.y,w.z,radius);u.uOccB.value[n].set(0,0,0);u.uOccN.value=n+1}
   let k=0;for(const s of ['L','R']){const i=occParts.findIndex(x=>x[0]==='ha'+s);if(!n)break;ballOcc.uOccA.value[k].copy(u.uOccA.value[i]);ballOcc.uOccA.value[k].w*=.8;ballOcc.uOccB.value[k++].copy(u.uOccB.value[i])}ballOcc.uOccN.value=k}
 }
 for(const q of sets)for(const s of q.posts){s.updateWorldMatrix(true,false);ocA.set(0,.02,0).applyMatrix4(s.matrixWorld);ocB.set(0,.60,0).applyMatrix4(s.matrixWorld);spot(ocA,ocB,.026)}
 spotGeo.instanceCount=spots;spotGeo.attributes.iA.needsUpdate=spotGeo.attributes.iB.needsUpdate=true
}
shadeAll();
