"use strict";
// ---------- what flies up, and what stays pressed down ----------
// Nothing here is staged. Every picture looks where feet, knees, hands and chests really touch the ground and how fast they go.
// On the pitch that throws up dust and crumbs of soil, on the grass it throws up blades. A slide leaves a pressed track. The surface decides how much.
const bitsOn={on:true},bitN=150,markN=70;
const bitMesh=new THREE.InstancedMesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,0,.5,0,.18,.35,0,-.2]),3)),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),bitN);
bitMesh.geometry.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0]),3));bitMesh.geometry.setIndex([0,1,2]);
bitMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(bitN*3),3);bitMesh.frustumCulled=false;bitMesh.count=0;scene.add(bitMesh);
// Pressed grass is a little lighter one way and darker the other. A soft streak that darkens is enough for the eye.
const markA=new THREE.InstancedBufferAttribute(new Float32Array(markN),1),markGeo=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);markGeo.setAttribute('a',markA);
const markMesh=new THREE.InstancedMesh(markGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 vertexShader:'attribute float a;varying float k;varying vec2 q;varying vec3 w;void main(){k=a;q=uv*2.-1.;vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*p;}',
 fragmentShader:'varying float k;varying vec2 q;varying vec3 w;\n'+noiseGL+'void main(){float e=1.-smoothstep(.35,1.,abs(q.y)+.35*(vnoise(w.xz*26.)-.5)),l=1.-smoothstep(.6,1.,abs(q.x));float d=k*e*l*(.65+.7*vnoise(w.xz*vec2(41.,37.)));gl_FragColor=vec4(vec3(1.)-vec3(.30,.21,.34)*d,1.);}'}),markN);
markMesh.frustumCulled=false;markMesh.count=0;markMesh.renderOrder=1;scene.add(markMesh);
const bits=[],pressed=[],touch=new Map(),bitC=new THREE.Color(),bitV=new V();let bitSeed=7,bitTime=0,bitPhase='',bitShot=null;
const rb=()=>{bitSeed=(Math.imul(bitSeed,1664525)+1013904223)>>>0;return bitSeed/4294967296};
const dusty=[.25,.5,1,1.6,.6,.45];// green, flat, dry, dusty, dead, hard
const onSoil=(x,z)=>abs(x)<1.55&&abs(z)<11.2||venue===0&&surfaceType===3&&hypot(x*1.25,z*.82)<16;
// n pieces from a place, thrown the way w (metres a second) and up
function throwUp(x,z,n,wx,wz,up,soil){
 for(let i=0;i<n&&bits.length<bitN;i++){
  const s=rb(),c=soil?C(pitches[surfaceType].worn).multiplyScalar(.75+.5*s):C(grounds[venue].greens[floor(rb()*2)]).lerp(bitC.set('#d9dd9a'),.15+.55*rb()).multiplyScalar(.8+.6*s);
  bits.push({p:new V(x+(rb()-.5)*.14,.02+rb()*.04,z+(rb()-.5)*.14),v:new V(wx*(.4+.8*rb())+(rb()-.5)*1.1,up*(.35+.9*rb()),wz*(.4+.8*rb())+(rb()-.5)*1.1),r:new V(rb()*6,rb()*6,rb()*6),w:new V((rb()-.5)*26,(rb()-.5)*18,(rb()-.5)*26),long:soil?.010+.012*rb():.045+.050*rb(),wide:soil?1.3:.34,age:0,life:soil?.8:1.5,c})}
}
function groundBits(t,dt,focus){
 // A new ball, or the same one shown again: the grass stands up.
 if(phase==='replay'&&bitPhase!=='replay'||shot!==bitShot&&phase==='ready'){bits.length=0;pressed.length=0;touch.clear()}
 bitPhase=phase;bitShot=shot;
 if(!bitsOn.on){bitMesh.count=markMesh.count=0;return}
 const few=quality>.68?1:.5,step=min(dt,.05);
 if(step>1e-5)for(const p of players){
  const f=p.fig;if(!f.root.visible||f.far||hypot(p.position.x-camera.position.x,p.position.z-camera.position.z)*H/F>34){touch.delete(p);continue}
  let m=touch.get(p);if(!m){m={};touch.set(p,m)}
  f.root.updateMatrixWorld(true);
  const hip=bitV.setFromMatrixPosition(f.b.hips.matrixWorld),hx=hip.x,hz=hip.z,run=m.hip?hypot(hx-m.hip[0],hz-m.hip[1])/step:0,gx=m.hip?(hx-m.hip[0])/step:0,gz=m.hip?(hz-m.hip[1])/step:0;m.hip=[hx,hz];
  if(run>13){touch.delete(p);continue}// he was put somewhere else
  for(const s of ['L','R']){// feet
   const e=f.b['ft'+s].matrixWorld.elements,x=e[12],y=e[13],z=e[14],k='ft'+s;
   if(y>.165)m[k]=1;
   else if(m[k]&&y<.125){m[k]=0;const soil=onSoil(x,z),land=p===bowler&&phase==='live'&&shot&&abs(t-shot.release)<.22;
    if(soil){const d=dusty[surfaceType]*(land?1.5:run>3?.6:.0);if(d>.12){puff(new V(x,.05,z),round(11*d*few),pitches[surfaceType].dust,.75,.85);throwUp(x,z,round(7*d*few),gx*.35,gz*.35,1.6,true)}}
    else if(run>3.6)throwUp(x,z,round((run>5.5?6:4)*few),-gx*.22,-gz*.22,2.2,false)}
  }
  for(const [k,low,width,thick] of [['hips',.27,.34,1],['chest',.30,.38,1.2],['shL',.16,.13,.5],['shR',.16,.13,.5],['faL',.12,.09,.4],['faR',.12,.09,.4]]){// what slides
   const e=f.b[k].matrixWorld.elements,x=e[12],y=e[13],z=e[14],o=m[k+'s'];
   if(y>low){m[k+'s']=null;continue}
   if(!o){m[k+'s']=[x,z,0];if(thick>=1&&run>1.5){const soil=onSoil(x,z);throwUp(x,z,round(16*few),gx*.35,gz*.35,2.6,soil);if(soil)puff(new V(x,.05,z),round(10*dusty[surfaceType]),pitches[surfaceType].dust,.5,.9)}continue}
   const way=hypot(x-o[0],z-o[1]),fast=way/step;
   if(way<.10)continue;
   if(fast<14||o[2]){const soil=onSoil(x,z);
    if(pressed.length>=markN)pressed.shift();
    pressed.push({x:(x+o[0])/2,z:(z+o[1])/2,l:way+.12,w:width,a:Math.atan2(-(z-o[1]),x-o[0]),k:thick>=1?.62:.22,age:0});
    if(run>1.2)throwUp(x,z,round((thick>=1?5:2)*few),gx*.5,gz*.5,1.9+.14*run,soil);
    if(soil&&rb()<.7*dusty[surfaceType])puff(new V(x,.05,z),2,pitches[surfaceType].dust,.4,.7)}
   m[k+'s']=[x,z,1]
  }
 }
 // Fly, turn over, fall, lie for a moment.
 for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.age+=step;if(b.age>b.life){bits.splice(i,1);continue}
  const drag=Math.exp(-(b.wide<1?2.6:.8)*step);b.v.x=b.v.x*drag+wind.x*.02*step;b.v.z=b.v.z*drag+wind.z*.02*step;b.v.y=(b.v.y-9.8*step)*(b.wide<1&&b.v.y<0?Math.exp(-5*step):1);
  b.p.addScaledVector(b.v,step);if(b.p.y<.012){b.p.y=.012;b.v.set(0,0,0);b.w.set(0,0,0);b.r.x=b.r.z=0}else b.r.addScaledVector(b.w,step)}
 bits.forEach((b,i)=>{put.position.copy(b.p);put.rotation.set(b.r.x,b.r.y,b.r.z);const e=b.long*min(1,(b.life-b.age)*5);put.scale.set(e,e,e*b.wide*1.6);put.updateMatrix();bitMesh.setMatrixAt(i,put.matrix);bitMesh.setColorAt(i,b.c)});
 bitMesh.count=bits.length;bitMesh.instanceMatrix.needsUpdate=bitMesh.instanceColor.needsUpdate=true;
 for(let i=pressed.length-1;i>=0;i--){pressed[i].age+=step;if(pressed[i].age>9)pressed.splice(i,1)}
 pressed.forEach((k,i)=>{put.position.set(k.x,.006,k.z);put.rotation.set(0,k.a,0);put.scale.set(k.l,1,k.w);put.updateMatrix();markMesh.setMatrixAt(i,put.matrix);markA.array[i]=k.k*min(1,(9-k.age)/3)});
 markMesh.count=pressed.length;markMesh.instanceMatrix.needsUpdate=markA.needsUpdate=true;put.scale.setScalar(1);put.rotation.set(0,0,0)
}
