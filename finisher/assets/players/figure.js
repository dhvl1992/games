"use strict";
const QI=new Q4(),tq=new Q4(),tq2=new Q4(),tm=new THREE.Matrix4(),tm2=new THREE.Matrix4(),te=new THREE.Euler();
const va=new V(),vb=new V(),vc=new V(),vd=new V();
const turnBy=(q,[p=0,y=0,r=0])=>q.setFromEuler(te.set(p,y,r,'YXZ'));
// Rotation that carries a rest direction and bend side onto a new pair.
function aimQ(out,d0,f0,d,f){tm.makeBasis(d0,f0,va.crossVectors(d0,f0).clone());tm2.makeBasis(d,f,va.crossVectors(d,f).clone());tm.transpose();tm2.multiply(tm);return out.setFromRotationMatrix(tm2)}

// ---------- what joints can do ----------
const clamp2=(v,a,b)=>max(a,min(b,v)),nf=new V(),cf=new V();
// A neck turns about 75 degrees away from the chest, not more. The rest has to come from the shoulders.
function neck(head,chest,most=1.31){
 const a=nf.set(0,0,1).applyQuaternion(head).angleTo(cf.set(0,0,1).applyQuaternion(chest));
 if(a>most)head.slerp(QI.copy(chest),1-most/a);
}
// A wrist: [bent back (minus) or forward (plus), tilted].  75 degrees back, 80 forward.
const wristTurn=(w,sg)=>[0,(w[1]||0)*sg,-clamp2(w[0],-1.3,1.4)*sg];

class Figure{
 constructor(kind,{name='',num='',tone=0,beard=.8,job='field'}={}){
  this.tag=[name,num];
  const kit=kind==='ump'?umpireKit:kits[kind],g=this.root=new THREE.Group();this.job=job;this.kit=kit;
  this.bones=names.map(()=>{const b=new THREE.Bone();g.add(b);return b});this.b=Object.fromEntries(names.map((n,i)=>[n,this.bones[i]]));
  const inv=names.map(n=>new THREE.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2]));
  this.cloth=clothes(kit,skins[tone],shirtText(name,num,'',readable(kit.shirt)));this.face=faceMat(skins[tone],beard);if(kind==='ump')this.cloth.userData.u.uFold={value:1};// a stiffer shirt
  const body=this.body=new THREE.SkinnedMesh((this.shape=kind==='ump'?umpBody:[bodyGeo,bodyFar])[0],this.cloth);this.parts=[];body.frustumCulled=false;body.castShadow=body.receiveShadow=true;g.add(body);
  g.updateMatrixWorld(true);body.bind(new THREE.Skeleton(this.bones,inv),new THREE.Matrix4());
  const pin=(bone,geo,mat,local)=>{const m=new THREE.Mesh(geo,mat);if(!local)m.position.set(-J[bone][0],-J[bone][1],-J[bone][2]);m.castShadow=true;m.receiveShadow=true;this.b[bone].add(m);this.parts.push(m);return m};
  pin('head',G.head,this.face);
  this.tiny=[];const small=m=>{this.tiny.push(m);this.parts.pop();m.castShadow=false;return m};
  const dark=this.hatMat=job==='bat'||job==='partner'?flat(kit.helm,.42):new THREE.MeshLambertMaterial({color:kit.helm,vertexColors:true}),hairMat=hairLike();
  if(job==='bat'||job==='partner'){pin('head',G.helmet,dark);small(pin('head',G.helmetDark,trimMat));small(pin('head',G.badge,badgeMat));for(const p of G.grille)pin('head',p,steel)}
  else{pin('head',G.hair,hairMat);if(job==='ump')pin('head',G.hat,dark);else if(job!=='pace'){pin('head',G.cap,dark);small(pin('head',G.capBadge,badgeMat))}}
  const shoe=new THREE.MeshLambertMaterial({color:kit.shoe,vertexColors:true}),skinMat=this.skinMat=skinLike(skins[tone]);this.cuffMat=new THREE.MeshLambertMaterial({color:kit.trim,vertexColors:true});
  for(const s of ['L','R']){
   pin('ft'+s,G['shoe'+s],shoe);small(pin('ua'+s,G['cuff'+s],this.cuffMat));
   if(job==='bat'||job==='partner')this.parts.push(batGlove(this,s,gloveMat));else if(job==='keeper')pin('ha'+s,G['mitt'+s],mittMat,true);else (this.hand||(this.hand={}))[s]=pin('ha'+s,handShape.near[s],skinMat,true);
   if(job==='bat'||job==='partner'||job==='keeper')pin('sh'+s,G[(job==='keeper'?'keep':'pad')+s],padMat.bat);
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
 // Flat hands for a high five, or fists again.
 palms(open){this.flatHands=open}
 // Far players use a lighter body and drop the tiny parts.
 detail(far,shade){if(far!==this.far){this.far=far;for(const m of this.tiny)m.visible=!far;this.body.geometry=this.shape[far?1:0];if(this.hand)for(const s of ['L','R'])this.hand[s].geometry=handShape[far?'far':'near'][s]}if(shade!==this.shade){
  // The engine skips the bones for one frame when a shadow goes away, and the body is left behind its head. Bring them along.
  if(!shade){this.root.updateMatrixWorld(true);this.body.skeleton.update()}
  this.shade=shade;this.body.castShadow=shade;for(const m of this.parts)m.castShadow=shade}}
 // Put the body into a pose. Hands and feet are given as places; elbows and knees follow.
 pose(P){
  const b=this.b,hip=b.hips.position.set(...P.hip),Qh=turnBy(b.hips.quaternion,P.hipR);
  for(const s of ['L','R']){// never let a planted leg stretch: sink the hips instead
   va.copy(Jv['th'+s]).sub(Jv.hips).applyQuaternion(Qh).add(hip);const f=P[s+'F'],r=.838,h=hypot(va.x-f[0],va.z-f[2]);
   const top=f[1]+sqrt(max(.02,r*r-h*h));if(va.y>top&&!P.fly)hip.y-=va.y-top;
  }
  // The back bends forward 70 degrees, backwards 25, and turns 45 to each side.
  const half=turnBy(tq,[clamp2(P.spine[0],-.44,1.22)*.5,clamp2(P.spine[1],-.80,.80)*.5,clamp2(P.spine[2],-.5,.5)*.5]);
  b.spine.position.copy(Jv.spine).sub(Jv.hips).applyQuaternion(Qh).add(hip);b.spine.quaternion.copy(Qh).multiply(half);
  b.chest.position.copy(Jv.chest).sub(Jv.spine).applyQuaternion(b.spine.quaternion).add(b.spine.position);b.chest.quaternion.copy(b.spine.quaternion).multiply(half);
  b.head.position.copy(Jv.head).sub(Jv.chest).applyQuaternion(b.chest.quaternion).add(b.chest.position);if(P.neck)b.head.position.add(nf.set(...P.neck));turnBy(b.head.quaternion,P.head);neck(b.head.quaternion,b.chest.quaternion);
  for(const s of ['L','R']){
   const sg=s==='L'?1:-1,S=this.shoulder[s].copy(Jv['ua'+s]).sub(Jv.chest).applyQuaternion(b.chest.quaternion).add(b.chest.position);
   const T=vb.set(...P[s+'H']);if(P.rel)T.add(S);
   // A shoulder lets the upper arm go about 55 degrees behind the body and 55 across it. Past that the elbow swings out and down.
   const arm=vc.set(...(P[s+'E']||[sg*.5,-.7,-.5])).clone(),goal=T.clone();
   for(let i=0;i<7;i++){
    this.limb(b['ua'+s],b['fa'+s],b['ha'+s],S,goal,.29,.26,arm.clone(),vd.set(sg,0,0),1,.185);
    const u=nf.copy(b['fa'+s].position).sub(S).applyQuaternion(QI.copy(b.chest.quaternion).invert()).normalize(),behind=-u.z-.82,cross=-sg*u.x-.82;if(behind<=.01&&cross<=.01)break;
    arm.normalize().add(cf.set(sg*(.18+.9*max(0,cross)),-.12,.30*(behind>0?1:0)+.10).applyQuaternion(b.chest.quaternion).multiplyScalar(1.1));
   }
   if(P[s+'W'])b['ha'+s].quaternion.multiply(turnBy(tq2,wristTurn(P[s+'W'],sg)));
   const K=va.copy(Jv['th'+s]).sub(Jv.hips).applyQuaternion(Qh).add(hip).clone(),A=vb.set(...P[s+'F']),R=P[s+'A'];
   this.limb(b['th'+s],b['sh'+s],b['ft'+s],K,A,.421,.431,vc.set(...(P[s+'K']||[sin(R[1])+sg*.12,.05,cos(R[1])])),vd.set(0,-1,0),-1,.24);
   turnBy(b['ft'+s].quaternion,[R[0],R[1],R[2]||0]);
   // An ankle in the air: the toes point down at most 50 degrees and pull up 25.
   if(A.y>.20||P[s+'F'][1]>.20){
    const q=b['ft'+s].quaternion,shin=nf.copy(b['ft'+s].position).sub(b['sh'+s].position).normalize(),toe=cf.set(0,0,1).applyQuaternion(q),a=toe.angleTo(shin),ok=clamp2(a,.70,2.0),free=clamp((P[s+'F'][1]-.20)/.10);
    if(abs(a-ok)>.01){const ax=toe.cross(shin);if(ax.lengthSq()>1e-4)q.premultiply(QI.setFromAxisAngle(ax.normalize(),(a-ok)*free))}
   }
  }
 }
 limb(a,k,e,S,T,l1,l2,pole,d0,bend,least){// least: an elbow or a knee folds only so far
  const d=T.clone().sub(S),len=clamp2(d.length(),least,(l1+l2)*.9985);d.normalize();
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
