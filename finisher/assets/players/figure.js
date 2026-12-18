"use strict";
const QI=new Q4(),tq=new Q4(),tq2=new Q4(),tm=new THREE.Matrix4(),tm2=new THREE.Matrix4(),te=new THREE.Euler();
const va=new V(),vb=new V(),vc=new V(),vd=new V();
const turnBy=(q,[p=0,y=0,r=0])=>q.setFromEuler(te.set(p,y,r,'YXZ'));
// Rotation that carries a rest direction and bend side onto a new pair.
function aimQ(out,d0,f0,d,f){tm.makeBasis(d0,f0,va.crossVectors(d0,f0).clone());tm2.makeBasis(d,f,va.crossVectors(d,f).clone());tm.transpose();tm2.multiply(tm);return out.setFromRotationMatrix(tm2)}

class Figure{
 constructor(kind,{name='',num='',tone=0,beard=.8,job='field'}={}){
  this.tag=[name,num];
  const kit=kind==='ump'?umpireKit:kits[kind],g=this.root=new THREE.Group();this.job=job;this.kit=kit;
  this.bones=names.map(()=>{const b=new THREE.Bone();g.add(b);return b});this.b=Object.fromEntries(names.map((n,i)=>[n,this.bones[i]]));
  const inv=names.map(n=>new THREE.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2]));
  this.cloth=clothes(kit,skins[tone],shirtText(name,num,'',readable(kit.shirt)));this.face=faceMat(skins[tone],beard);
  const body=this.body=new THREE.SkinnedMesh(bodyGeo,this.cloth);this.parts=[];body.frustumCulled=false;body.castShadow=body.receiveShadow=true;g.add(body);
  g.updateMatrixWorld(true);body.bind(new THREE.Skeleton(this.bones,inv),new THREE.Matrix4());
  const pin=(bone,geo,mat,local)=>{const m=new THREE.Mesh(geo,mat);if(!local)m.position.set(-J[bone][0],-J[bone][1],-J[bone][2]);m.castShadow=true;m.receiveShadow=true;this.b[bone].add(m);this.parts.push(m);return m};
  pin('head',G.head,this.face);
  this.tiny=[];const small=m=>{this.tiny.push(m);this.parts.pop();m.castShadow=false;return m};
  const dark=this.hatMat=job==='bat'||job==='partner'?flat(kit.helm,.42):new THREE.MeshLambertMaterial({color:kit.helm,vertexColors:true}),hairMat=new THREE.MeshLambertMaterial({color:'#17110f',vertexColors:true});
  if(job==='bat'||job==='partner'){pin('head',G.helmet,dark);small(pin('head',G.helmetDark,trimMat));small(pin('head',G.badge,badgeMat));for(const p of G.grille)pin('head',p,steel)}
  else{pin('head',G.hair,hairMat);if(job==='ump')pin('head',G.hat,dark);else if(job!=='pace'){pin('head',G.cap,dark);small(pin('head',G.capBadge,badgeMat))}}
  const shoe=new THREE.MeshLambertMaterial({color:kit.shoe,vertexColors:true}),skinMat=this.skinMat=skinLike(skins[tone]);this.cuffMat=new THREE.MeshLambertMaterial({color:kit.trim,vertexColors:true});
  for(const s of ['L','R']){
   pin('ft'+s,G['shoe'+s],shoe);small(pin('ua'+s,G['cuff'+s],this.cuffMat));
   if(job==='bat'||job==='partner')pin('ha'+s,G['glove'+s],gloveMat,true),small(pin('fa'+s,G['band'+s],gloveMat));else if(job==='keeper')pin('ha'+s,G['mitt'+s],mittMat,true);else pin('ha'+s,G['fist'+s],skinMat,true);
   if(job==='bat'||job==='partner'||job==='keeper')pin('sh'+s,G['pad'+s],padMat.bat);
  }
  if(job==='bat'||job==='partner'){this.bat=new THREE.Mesh(G.bat,batMat);this.bat.castShadow=true;this.bat.receiveShadow=true;g.add(this.bat)}
  this.shoulder={L:new V(),R:new V()};
 }
 // Put on a shirt: colours, pattern, name and number.
 wear(kit,{name='',num='',tone=null}={},front=''){
  const u=this.cloth.userData.u,old=u.uText.value;this.kit=kit;
  u.uShirt.value.set(kit.shirt);u.uSecond.value.set(kit.second);u.uTrim.value.set(kit.trim);u.uTrim2.value.set(kit.stripe);u.uPants.value.set(kit.pants);u.uPat.value=kit.pat;u.uArm.value=kit.arm;
  u.uText.value=shirtText(name,num,front,readable(kit.shirt),readable(kit.pat===1?kit.second:kit.shirt));old.dispose();this.hatMat.color.set(kit.helm);this.cuffMat.color.set(kit.trim);
  if(tone!=null){u.uSkin.value.set(skins[tone]);this.face.userData.u.uSkin.value.set(skins[tone]);this.skinMat?.color.set(skins[tone])}
 }
 // Far players use a lighter body and drop the tiny parts.
 detail(far,shade){if(far!==this.far){this.far=far;for(const m of this.tiny)m.visible=!far;this.body.geometry=far?bodyFar:bodyGeo}if(shade!==this.shade){this.shade=shade;this.body.castShadow=shade;for(const m of this.parts)m.castShadow=shade}}
 // Put the body into a pose. Hands and feet are given as places; elbows and knees follow.
 pose(P){
  const b=this.b,hip=b.hips.position.set(...P.hip),Qh=turnBy(b.hips.quaternion,P.hipR);
  for(const s of ['L','R']){// never let a planted leg stretch: sink the hips instead
   va.copy(Jv['th'+s]).sub(Jv.hips).applyQuaternion(Qh).add(hip);const f=P[s+'F'],r=.838,h=hypot(va.x-f[0],va.z-f[2]);
   const top=f[1]+sqrt(max(.02,r*r-h*h));if(va.y>top&&!P.fly)hip.y-=va.y-top;
  }
  const half=turnBy(tq,[P.spine[0]*.5,P.spine[1]*.5,P.spine[2]*.5]);
  b.spine.position.copy(Jv.spine).sub(Jv.hips).applyQuaternion(Qh).add(hip);b.spine.quaternion.copy(Qh).multiply(half);
  b.chest.position.copy(Jv.chest).sub(Jv.spine).applyQuaternion(b.spine.quaternion).add(b.spine.position);b.chest.quaternion.copy(b.spine.quaternion).multiply(half);
  b.head.position.copy(Jv.head).sub(Jv.chest).applyQuaternion(b.chest.quaternion).add(b.chest.position);turnBy(b.head.quaternion,P.head);
  for(const s of ['L','R']){
   const sg=s==='L'?1:-1,S=this.shoulder[s].copy(Jv['ua'+s]).sub(Jv.chest).applyQuaternion(b.chest.quaternion).add(b.chest.position);
   const T=vb.set(...P[s+'H']);if(P.rel)T.add(S);
   this.limb(b['ua'+s],b['fa'+s],b['ha'+s],S,T,.29,.26,vc.set(...(P[s+'E']||[sg*.5,-.7,-.5])),vd.set(sg,0,0),1);
   const K=va.copy(Jv['th'+s]).sub(Jv.hips).applyQuaternion(Qh).add(hip).clone(),A=vb.set(...P[s+'F']),R=P[s+'A'];
   this.limb(b['th'+s],b['sh'+s],b['ft'+s],K,A,.421,.431,vc.set(...(P[s+'K']||[sin(R[1])+sg*.12,.05,cos(R[1])])),vd.set(0,-1,0),-1);
   turnBy(b['ft'+s].quaternion,[R[0],R[1],0]);
  }
 }
 limb(a,k,e,S,T,l1,l2,pole,d0,bend){
  const d=T.clone().sub(S),len=clamp(d.length(),.12,(l1+l2)*.9985);d.normalize();
  const side=pole.addScaledVector(d,-pole.dot(d));if(side.lengthSq()<1e-5)side.set(0,0,-bend).addScaledVector(d,d.z*bend);side.normalize();
  const x=(l1*l1-l2*l2+len*len)/(2*len),h=sqrt(max(0,l1*l1-x*x));
  const E=S.clone().addScaledVector(d,x).addScaledVector(side,h),W1=S.clone().addScaledVector(d,len);
  const u1=E.clone().sub(S).normalize(),u2=W1.clone().sub(E).normalize(),f0=new V(0,0,1);
  const flex=u=>side.clone().multiplyScalar(-bend).addScaledVector(u,side.dot(u)*bend).normalize();
  a.position.copy(S);k.position.copy(E);e.position.copy(W1);
  const rest=d0.clone();aimQ(a.quaternion,rest,f0,u1,flex(u1));aimQ(k.quaternion,rest,f0,u2,flex(u2));e.quaternion.copy(k.quaternion);
 }
 swingBat(x,y,z,dir,face){// grip place, direction of the blade, direction the blade looks
  const Y=dir.clone().normalize().negate(),Z=face.clone().addScaledVector(Y,-face.dot(Y)).normalize(),X=new V().crossVectors(Y,Z);
  this.bat.position.set(x,y,z);this.bat.quaternion.setFromRotationMatrix(tm.makeBasis(X,Y,Z));
 }
}
