"use strict";
// ---------- hands with real fingers (hands-data.js) ----------
// The skin is bent into each finger pose once, when the game loads. After that a hand only mixes between ready shapes, which costs a phone almost nothing.
// In the game's frame of a right hand: fingers along -x, thumb up (+y), palm looks along +z, the wrist at 0. Metres.
const fingerPoses=Object.keys(handData.poses),handShape={},gripAt={};
(()=>{
 const raw=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),M=Object.fromEntries(fingerPoses.map(n=>[n,raw(handData.poses[n],Int16Array)]));
 for(const n in handData.grips){const g=handData.grips[n];gripAt[n]=[-(g[1]+4.7)*.01,g[0]*.01,g[2]*.01]}// where the middle of the ball is
 for(const k of ['near','far']){
  const d=handData[k],p=raw(d.p,Int16Array),q=raw(d.n,Int8Array),b=raw(d.b,Uint8Array),w=raw(d.w,Uint8Array),c=raw(d.c,Uint8Array),t=raw(d.t,Uint16Array),N=p.length/3;
  const bend=m=>{const P=new Float32Array(N*3),Q=new Float32Array(N*3);
   for(let i=0;i<N;i++){let x=0,y=0,z=0,a=0,e=0,f=0;const X=p[3*i]*.001,Y=p[3*i+1]*.001,Z=p[3*i+2]*.001,A=q[3*i],E=q[3*i+1],F=q[3*i+2];
    for(let j=0;j<4;j++){const v=w[4*i+j]/255/2000;if(!v)continue;const o=b[4*i+j]*12;
     x+=v*(m[o]*X+m[o+3]*Y+m[o+6]*Z+m[o+9]);y+=v*(m[o+1]*X+m[o+4]*Y+m[o+7]*Z+m[o+10]);z+=v*(m[o+2]*X+m[o+5]*Y+m[o+8]*Z+m[o+11]);
     a+=v*(m[o]*A+m[o+3]*E+m[o+6]*F);e+=v*(m[o+1]*A+m[o+4]*E+m[o+7]*F);f+=v*(m[o+2]*A+m[o+5]*E+m[o+8]*F)}
    const l=hypot(a,e,f)||1;P[3*i]=-(y+4.7)*.01;P[3*i+1]=x*.01;P[3*i+2]=z*.01;Q[3*i]=-e/l;Q[3*i+1]=a/l;Q[3*i+2]=f/l}
   return [P,Q]};
  const base=bend(M.rest),others=fingerPoses.slice(1).map(n=>bend(M[n]).map((a,i)=>a.map((v,j)=>v-base[i][j]))),col=Float32Array.from({length:N*3},(_,i)=>c[i]/100);
  for(const s of ['R','L']){
   const turn=a=>s==='R'?a:a.map((v,i)=>i%3?v:-v),g=new THREE.BufferGeometry(),A=a=>new THREE.BufferAttribute(turn(a),3);
   g.setAttribute('position',A(base[0]));g.setAttribute('normal',A(base[1]));g.setAttribute('color',new THREE.BufferAttribute(col,3));
   g.setIndex(new THREE.BufferAttribute(s==='R'?t:t.map((v,i)=>t[i%3===1?i+1:i%3===2?i-1:i]),1));
   g.morphAttributes.position=others.map(o=>A(o[0]));g.morphAttributes.normal=others.map(o=>A(o[1]));g.morphTargetsRelative=true;
   g.boundingSphere=new THREE.Sphere(new V((s==='R'?-1:1)*.07,0,.02),.17);
   (handShape[k]||(handShape[k]={}))[s]=g;
  }
 }
})();
// A finger pose is a mix: [[name,share],...]. Closing on a ball goes 0 open, 1 half, 2 shut.
const closing=(kind,c)=>c<1?[[kind+'0',1-c],[kind+'1',c]]:[[kind+'1',2-c],[kind+'2',c-1]];
function shapeHand(mesh,mix,rate=1){
 const v=mesh.morphTargetInfluences,to=mesh.aim||(mesh.aim=new Float32Array(v.length));to.fill(0);
 for(const [n,k] of mix){const i=fingerPoses.indexOf(n)-1;if(i>=0)to[i]+=k}
 for(let i=0;i<v.length;i++){v[i]+=(to[i]-v[i])*rate;if(v[i]<.002)v[i]=0}
}
// ---------- what are his hands doing now? ----------
const calmHand=[['rest',1]],runHand=[['loose',1]],fistHand=[['fist',1]],flatHand=[['flat',1]],readyHand=[['rest',.45],['wide',.55]];
function dressHands(p){
 const f=p.fig,H=f.hand;if(!H)return;
 const a=p.act,r=p.clock,s=shot,quick=p.snap||!f.dressed;f.dressed=true;let L=calmHand,R=calmHand,rate=.28;
 const holds=(phase==='live'||phase==='replay'||phase==='result'||phase==='joy')&&s?.grip===p,near=f.b.haL.position.distanceTo(f.b.haR.position)<.24,left=!!a?.left&&!p.slid;
 if(p===bowler&&!a&&!p.receiving&&!p.party&&p.now?.[0]?.startsWith('bowler-bowl')){
  const rel=p.now[1],kind=active===0?'spin':'pace',B=rel<-.012?[[kind,1]]:rel<.30?[[kind+'Go',1]]:calmHand;
  if(armOf()<0){L=B;R=rel<0?runHand:calmHand}else{R=B;L=rel<0?runHand:calmHand}if(rel>-.05&&rel<.1)rate=.8;
 }else if(a?.end&&r>-.5){
  const two=cupOf(a),have=holds||r>=-.02&&r<.06&&!a.lost&&!a.tip,c=have?r<.06?1+clamp((r+.02)/.035):2:clamp((r+.10)/.08)*.35,single=a.one||a.kind==='leap'&&!a.fall||!near;
  if(r<.06||have){
   const main=single?closing('one',c):closing(two,c),other=single?r<0?[['one0',1]]:calmHand:main;
   if(left){L=main;R=other}else{R=main;L=other}rate=r>-.06&&r<.08?.75:.35;
  }else{L=R=r<.35?readyHand:calmHand}// it is gone: the fingers stay open a moment
 }else if(p.receiving){L=R=closing(p.cup3||'under',holds?2:.1);rate=.6}
 else if(holds){R=closing('one',2);L=runHand}
 else if(p.joyHands){L=p.joyHands.L;R=p.joyHands.R}
 else if(f.flatHands)L=R=flatHand;
 else if(p.party)L=R=fistHand;
 else if(p.moving)L=R=runHand;
 else if(p.slot||p.alert)L=R=readyHand;
 if(quick)rate=1;
 shapeHand(H.L,L,rate);shapeHand(H.R,R,rate);
}
// ---------- palms to the ball ----------
// Fingers show which way a palm looks. Around the moment of a catch both hands turn to where the ball comes from and stand round it, as hands do.
// Two shapes: fingers up with the thumbs together (pair), or a bowl with the little fingers together (under). One hand alone: one.
const cupOf=a=>a.kind==='take'?a.end.y<1.2?'under':'pair':a.fall?'pair':'under';
const cupTurn={pair:[-.06,.59,.11],under:[-.55,.55,-PI+.065],one:[-.06,.03,-.13]};
const hx=new V(),hy=new V(),hz=new V(),hb=new V(),hm=new THREE.Matrix4(),hq=new Q4(),hq2=new Q4(),he=new THREE.Euler(),hA=[new V(),new V(),new V()],turnBack=new Q4();
// One hand in the catching frame C (columns: across, along the fingers, towards the ball). Gives its turn and its wrist for a ball at B.
function handAt(side,kind,C,B,outQ,outW,lift=0){
 const [a,b,c]=cupTurn[kind],m=side==='R'?1:-1,g=handData.grips[kind+'2'];hq.setFromEuler(he.set(a+lift,b*m,c*m,'XYZ'));
 const T=hA[0].set(m,0,0).applyQuaternion(hq).applyMatrix4(C),F1=hA[1].set(0,1,0).applyQuaternion(hq).applyMatrix4(C),N=hA[2].set(0,0,1).applyQuaternion(hq).applyMatrix4(C);
 outW.copy(B).addScaledVector(F1,-(g[1]+4.7)*.01).addScaledVector(T,-g[0]*.01).addScaledVector(N,-g[2]*.01);
 return outQ.setFromRotationMatrix(hm.makeBasis(F1.clone().multiplyScalar(-m),T,N));
}
const palmQ={L:new Q4(),R:new Q4()},palmW={L:new V(),R:new V()},catchFrame=new THREE.Matrix4();
function palmsToBall(p,P){
 const f=p.fig,a=p.act,b=f.b;if(!f.hand)return;
 let w=0,kind='',B=hb,back=0;const r=p.clock,one=a&&(a.one||a.kind==='leap'&&!a.fall),main=a?.left&&!p.slid?'L':'R';
 if(a&&a.end&&['take','dive','leap','pick','barrier'].includes(a.kind)&&!a.lost&&!(a.hold&&r>.1)){
  w=ease(clamp((r+.26)/.18))*(1-ease(clamp((r-(a.tip?.02:.10))/.26)));kind=one?'one':cupOf(a);
 }else if(p.receiving&&p.gatherTime>-.4&&!shot?.relay?.close){w=ease(clamp((p.gatherTime+.4)/.25));kind=(b.haL.position.y+b.haR.position.y)/2<1.15?'under':'pair';p.cup3=kind}
 if(w<.01)return;
 // Where the ball comes from, in his own frame.
 turnBack.copy(f.root.quaternion).invert();
 if(a){const w0=shot?.path;if(w0?.length>3&&shot.act===a){const u=w0.at(-1),v=w0.at(-4);hz.copy(v).sub(u)}else hz.set(-a.dir[0],.5,-a.dir[1])}else hz.copy(p.lookAtThrow).sub(p.position).setY(3);
 if(hz.lengthSq()<1e-8)hz.set(0,1,0);hz.applyQuaternion(turnBack).normalize();
 // Along the fingers: on with the forearms, but square to the ball.
 const fore=s=>hx.copy(b['ha'+s].position).sub(b['fa'+s].position).normalize();
 if(one)hy.copy(fore(main));else{hy.copy(fore('L'));hy.add(fore('R'));const flat=a?.kind==='dive'?1.2:0;hy.z+=flat;hy.y+=flat?0:kind==='under'?-.8:.8;hy.normalize()}// elbows wide: the two forearms point at each other, the fingers still go on
 const mid=B.set(0,0,0);if(one)mid.copy(b['ha'+main].position);else mid.copy(b.haL.position).add(b.haR.position).multiplyScalar(.5);mid.addScaledVector(hy,.075);
 // Flat out he cannot turn his palms back at himself: they look up, and the ball drops into them.
 if(a?.kind==='dive'){if(!one)hz.x*=.3;const t=hz.dot(hy);if(t<.25)hz.addScaledVector(hy,-t);hz.y+=.8;hz.addScaledVector(hy,-hz.dot(hy)).normalize()}
 const into=hy.dot(hz);hy.addScaledVector(hz,-into);const along=hy.length();if(along<.5)hy.add(hx.set(0,kind==='under'?-1:1,0).addScaledVector(hz,-hz.y*(kind==='under'?-1:1)).multiplyScalar(.5-along));hy.normalize();
 if(kind==='under')hy.negate();hx.crossVectors(hy,hz).normalize();hy.crossVectors(hz,hx);catchFrame.makeBasis(hx,hy,hz);
 // The hands meet the ball where it is, and take what is left with them afterwards.
 if(a){const gap=a.gap3||(a.gap3=new V());if(r<=.004){gap.copy(a.end).sub(f.root.position).applyQuaternion(turnBack).sub(mid).clampLength(0,.16);mid.addScaledVector(gap,ease(clamp((r+.10)/.10)))}else mid.addScaledVector(gap,1-ease(clamp((r-.03)/.30)))}
 const Q={...P},keep={};
 for(const s of one?[main]:['L','R']){
  handAt(s,kind,catchFrame,mid,palmQ[s],palmW[s],a?.kind==='dive'&&!one?.35:0);const h=b['ha'+s];palmW[s].y=max(palmW[s].y,.045);palmW[s].lerpVectors(h.position,palmW[s],w);// never into the grass
 keep[s]=h.quaternion.clone();
  const S=f.shoulder[s];Q[s+'H']=P.rel?[palmW[s].x-S.x,palmW[s].y-S.y,palmW[s].z-S.z]:palmW[s].toArray();Q[s+'W']=null;
 }
 f.pose(Q);
 for(const s in keep){// a wrist bends 75 degrees and no more
  const h=b['ha'+s],m=s==='R'?-1:1,F1=hx.set(m,0,0).applyQuaternion(palmQ[s]),fo=hy.copy(h.position).sub(b['fa'+s].position).normalize(),an=F1.angleTo(fo);
  if(an>1.3)palmQ[s].premultiply(hq2.setFromAxisAngle(hz.crossVectors(F1,fo).normalize(),an-1.3));
  h.quaternion.copy(keep[s].slerp(palmQ[s],w));
 }
}
// The bowler lets go with his fingers behind the ball: the palm looks down the pitch. A spinner's looks a little across it and rolls over.
function palmDownPitch(f,side,rel,spin){
 const h=f.b['ha'+side],m=side==='R'?-1:1,w=ease(clamp((rel+.20)/.13))*(1-ease(clamp((rel-.03)/.16)));if(!f.hand||w<.01)return;
 const F1=hx.set(m,0,0).applyQuaternion(h.quaternion),N=hz.set(spin?-m*lerp(-.55,.75,clamp((rel+.10)/.14)):0,0,1);N.addScaledVector(F1,-N.dot(F1)).normalize();
 h.quaternion.slerp(hq.setFromRotationMatrix(hm.makeBasis(F1.clone().multiplyScalar(m),hy.crossVectors(N,F1).multiplyScalar(m),N)),w);
}
// In a celebration: turn a hand so that its palm and its fingers point where they should.
function posedPalms(p){
 const q=p.joyHands,f=p.fig;if(!q||!f.hand)return;
 for(const s of ['L','R']){
  const g=q['p'+s];if(!g||g[2]<.01)continue;const m=s==='R'?-1:1,h=f.b['ha'+s],F1=hx.set(...g[1]).normalize(),fo=hy.copy(h.position).sub(f.b['fa'+s].position).normalize(),an=F1.angleTo(fo);
  if(an>1.25)F1.applyQuaternion(hq2.setFromAxisAngle(hz.crossVectors(F1,fo).normalize(),an-1.25));
  const N=hz.set(...g[0]);N.addScaledVector(F1,-N.dot(F1)).normalize();h.quaternion.slerp(hq.setFromRotationMatrix(hm.makeBasis(F1.clone().multiplyScalar(m),hy.crossVectors(N,F1).multiplyScalar(m),N)),g[2]);
 }
}
