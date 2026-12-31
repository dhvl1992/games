"use strict";
// ---------- stumps, ball trail, dust ----------
const stumpMat=new THREE.MeshStandardMaterial({color:'#f0dba6',roughness:.55}),lampMat=()=>new THREE.MeshStandardMaterial({color:'#d9774a',roughness:.4,emissive:'#ff2c12',emissiveIntensity:0});
const stumpGeo=new THREE.CapsuleGeometry(.0185,.67,4,12).translate(0,.355,0),topGeo=new THREE.CylinderGeometry(.0195,.0195,.055,12).translate(0,.672,0),bailGeo=new THREE.CapsuleGeometry(.0085,.092,3,8).rotateZ(PI/2);
const sets=[-10.06,10.06].map(z=>{const lamp=lampMat(),g=new THREE.Group();g.position.z=z;
 const posts=[-1,0,1].map(i=>{const s=new THREE.Group(),a=new THREE.Mesh(stumpGeo,stumpMat),b=new THREE.Mesh(topGeo,lamp);a.castShadow=b.castShadow=true;s.add(a,b);s.position.x=i*.114;g.add(s);return s});
 const bails=[-1,1].map(k=>{const b=new THREE.Mesh(bailGeo,lamp);b.castShadow=true;g.add(b);return b});scene.add(g);return {g,posts,bails,lamp}});
const bailLight=new THREE.PointLight('#ff3a1c',0,5,1.6);bailLight.position.set(0,.8,10);scene.add(bailLight);
// b = seconds since the ball hit. The struck stump cartwheels away, the others lean, the bails fly.
function breakStumps(b){
 const again=phase==='replay'&&shot?.film?.look?.view==='crease',runBreak=(again||phase==='live'||phase==='result')&&shot?.relay?.broken!=null
 const q=sets[runBreak&&shot.relay.end<0?0:1]
 for(const other of sets)if(other!==q){
  other.lamp.emissiveIntensity=0
  other.bails.forEach((obj,i)=>{obj.position.set((2*i-1)*.057,.722,0);obj.rotation.set(0,0,0)})
  other.posts.forEach((obj,i)=>{obj.position.set((i-1)*.114,0,0);obj.rotation.set(0,0,0)})
 }
 if(again)b=runBreak?shot.direct.rest-shot.relay.broken:0
 else if(runBreak)b=max(.001,shot.direct.rest-shot.relay.broken+(phase==='result'?elapsed:0))
 bailLight.position.z=q.g.position.z
 const hit=b>0?(shot?.breakPost??0):9,lit=b>0&&b<1.6&&(b<.55||floor(b*9)%2===0);
 q.lamp.emissiveIntensity=lit?2.4:0;bailLight.intensity=lit?.9*max(0,1-b*.6):0;
 q.posts.forEach((s,j)=>{const i=j-1;s.position.set(i*.114,0,0);s.rotation.set(0,0,0);if(!(b>0)||runBreak||shot?.wicket==='Stumped')return;
  if(i===hit){const L=.78,f=min(b,L),y=2.35*f-.5*9.81*f*f*.62,a=-(min(b,L+.05))*8.4;
   // Turn about the middle of the stump, not its foot.
   s.rotation.set(-a,0,.35*min(b*2,1));put.position.set(i*.114+.55*f,max(.03,.355+y),.95*f);va.set(0,.355,0).applyEuler(s.rotation);s.position.copy(put.position).sub(va);
   if(b>L){s.rotation.set(PI/2*1.0+.12,.4,0);s.position.set(i*.114+.55*L,.03,.95*L-.2)}
  }else{const e=ease(clamp(b/.15)),w=1+.22*sin(b*27)*Math.exp(-b*5);s.rotation.set(.16*e*w,0,(i===0?.10:i*-.20)*e*w)}});
 q.bails.forEach((m,j)=>{const k=j*2-1;m.rotation.set(0,0,0);m.position.set(k*.057,.722,0);if(!(b>0))return;
  const f=min(b,1.25);m.position.set(k*.057+(k>0?.75:-.35)*f,max(.012,.722+(k>0?3.3:2.5)*f-4.905*f*f),(.7+.3*k)*f);m.rotation.set(f*21,f*9,f*17*k)});
}
const trail=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:'#fff3e0',transparent:true,opacity:.16,depthWrite:false}),14);trail.frustumCulled=false;scene.add(trail);
// From far away the ball is drawn bigger so that you can see it. Then it must also stand on the grass, not half in it.
const onGrass=(y,big)=>y+radius*(big-1)*(1-ease(clamp((y-.25)/1.4)));
// Its shadow on the ground tells the eye how high it is.
const under=new THREE.Mesh(new THREE.CircleGeometry(1,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#0c1408',transparent:true,opacity:.3,depthWrite:false}));under.renderOrder=2;scene.add(under);
const rollAxis=new V();
let held3=null;const tq3=new THREE.Quaternion(),tq4=new THREE.Quaternion();
function showBall(v,back,spin){// back(i) gives earlier places for a short blur
 ball.visible=!!v;trail.visible=!!(v&&back);under.visible=false;if(!v)return;
 ball.position.copy(v);const far=camera.position.distanceTo(v)*H/F,big=shot?.cut&&phase==='replay'&&far<9?1:clamp(far*.0036/.036*(portrait?1.25:1.1),1,8);ball.scale.setScalar(big);ball.position.y=onGrass(v.y,big);
 if(big>1.02){const h=max(0,v.y-radius);under.visible=true;under.position.set(v.x,.022,v.z);under.scale.setScalar(radius*big*(1.05+min(1.2,h*.10)));under.material.opacity=.55/(1+h*.18)}
 const last=tq3.copy(ball.quaternion)
 ball.rotation.set(-spin*(shot?.rpm||600)*tau/60,(shot?.seamTilt||0)*rad,.2);
 if(ballTurn)ball.quaternion.premultiply(tq2.setFromAxisAngle(rollAxis.set(cos(ballTurn.way),0,-sin(ballTurn.way)),ballTurn.angle));
 // In a hand it does not spin: it turns only as the hand turns.
 const p=shot?.grip&&phase!=='ready'?shot.grip:null
 if(!p)held3=null
 else{
  tq4.copy(p.fig.root.quaternion).multiply((p.act?.side&&p.act.left?p.fig.b.haL:p.fig.b.haR).quaternion)
  if(held3?.p!==p||held3.s!==shot)held3={p,s:shot,q:tq4.clone().invert().multiply(last)}
  ball.quaternion.copy(tq4).multiply(held3.q)
 }
 leather.castShadow=big<3;ballDetail(big);
 if(back)for(let i=0;i<14;i++){const q=back(i+1);put.position.copy(q);put.position.y=onGrass(q.y,big);put.rotation.set(0,0,0);put.scale.setScalar(.034*big*(1-i/15));put.updateMatrix();trail.setMatrixAt(i,put.matrix)}
 trail.instanceMatrix.needsUpdate=true;
}
const DN=90,dustGeo=new THREE.BufferGeometry(),dustP=new Float32Array(DN*3).fill(-9),dustA=new Float32Array(DN*4),dustZ=new Float32Array(DN);
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustP,3));dustGeo.setAttribute('tint',new THREE.BufferAttribute(dustA,4));dustGeo.setAttribute('big',new THREE.BufferAttribute(dustZ,1));
const dustMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uS:{value:900}},vertexShader:'attribute vec4 tint;attribute float big;varying vec4 k;uniform float uS;void main(){k=tint;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=uS*big/-m.z;gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k.rgb,k.a*smoothstep(1.,.1,d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
const dustCloud=new THREE.Points(dustGeo,dustMat);dustCloud.frustumCulled=false;scene.add(dustCloud);
const dust=[];
function puff(v,n,col,up=1,wide=1){const t=C(col).lerp(C('#fff6e4'),.42);// dust in the air catches the light: paler than the ground it came from
 for(let i=0;i<n&&dust.length<DN;i++)dust.push({p:v.clone(),v:new V((Math.random()*2-1)*wide,(.3+Math.random()*1.3)*up,(Math.random()*1.6-.6)*wide),age:0,life:.45+Math.random()*.65,t})}
function drawDust(dt){
 for(let i=dust.length-1;i>=0;i--){const d=dust[i];d.age+=dt;if(d.age>d.life){dust.splice(i,1);continue}d.v.y-=1.6*dt;d.v.multiplyScalar(Math.exp(-3.2*dt));d.p.addScaledVector(d.v,dt);d.p.y=max(.02,d.p.y)}
 for(let i=0;i<DN;i++){const d=dust[i];dustP[i*3+1]=-9;if(d){d.p.toArray(dustP,i*3);const q=d.age/d.life;dustA.set([d.t.r,d.t.g,d.t.b,.40*(1-q)*min(1,.4+q*6)],i*4);dustZ[i]=.09+.30*sqrt(q)}}
 dustGeo.attributes.position.needsUpdate=dustGeo.attributes.tint.needsUpdate=dustGeo.attributes.big.needsUpdate=true;
}
// Ball-tracking line for leg before.
let beam=null;const beamMat=new THREE.MeshBasicMaterial({color:'#e6344a',transparent:true,opacity:.88}),ghostMat=new THREE.MeshBasicMaterial({color:'#f3c24b',transparent:true,opacity:.8});
const pitchMark=new THREE.Mesh(new THREE.CircleGeometry(.11,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#f3c24b',transparent:true,opacity:.85}));pitchMark.visible=false;scene.add(pitchMark);
function drawBeam(points,guess){
 if(beam){for(const m of beam){scene.remove(m);m.geometry.dispose()}beam=null}if(!points)return;
 const tube=(p,m)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),max(8,p.length*2),.034,8),m);scene.add(t);return t};
 beam=[];if(points.length>2)beam.push(tube(points,beamMat));if(guess&&guess[0].distanceTo(guess[1])>.03)beam.push(tube(guess,ghostMat));
}
