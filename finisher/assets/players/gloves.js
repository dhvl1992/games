"use strict";
// ---------- batting gloves that close on the handle ----------
// One soft skin per hand on three bones: the cuff goes with the forearm, the palm with the hand, and the fingers with the handle itself.
// grip.js lets the handle lie across the palm at any angle up to 45 degrees; the fingers take that angle from the bat, so they fit in every stroke.
// Shapes: x from the wrist to the knuckles, z where the palm looks, y to the thumb and the blade. The handle passes through "handleIn".
const handleIn=[.052,0,.020];
G.gripL=(()=>{
 const white='#f8f7f2',cream='#e2e0d8',mesh='#c3cad0',list=[],add=(g,c)=>list.push(tint(g,c));
 // First round a handle that stands on the origin: wrist towards +x, handle cap +y. A strip of padding, swept along the bent joints.
 const strip=(pts,r,w,c,cap=.1,n=12)=>{const path=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
  add(surf(10,n,(u,t)=>{const p=path.getPoint(t),d=path.getTangent(t),out=new V(d.z,0,-d.x).normalize(),span=new V().crossVectors(out,d).normalize(),q=clamp(min(t,1-t)/cap),k=sqrt(max(.0001,1-(1-q)**2));
   return p.addScaledVector(out,k*r*sgnPow(cos(u*tau),.84)).addScaledVector(span,k*w*sgnPow(sin(u*tau),.84)).toArray()},(u,t)=>.72+.28*smooth(0,cap,min(t,1-t))),c)};
 const foam=(p,size,c,turn=[0,0,0],power=.7,n=10)=>add(pillow(p,size,{power,turn,n}),c);
 foam([.052,0,-.004],[.030,.036,.026],cream,[0,-.24,0],.79,12);foam([.034,.004,-.014],[.031,.043,.021],white,[0,-.33,0],.81,12);foam([.022,.003,-.024],[.030,.045,.0125],mesh,[0,-.17,0]);
 foam([.027,.002,-.032],[.029,.043,.008],navyPad,[0,-.23,0]);
 for(let j=-1;j<=1;j++){foam([.022,.0275*j+.002,-.037],[.0165,.0127,.0085],white,[0,-.2,0]);foam([.050,.0275*j+.002,-.034],[.0115,.0120,.0075],white,[0,-.42,0],.7,8)}
 for(let i=0;i<4;i++){// a leather core round the rubber, then three pads: to the first joint, to the second, to the tip
  const y=[.0360,.0125,-.0112,-.0350][i],on=(a,r)=>[r*cos(a),y,r*sin(a)],arc=(a,b,r,n=7)=>Array.from({length:n},(_,k)=>on(lerp(a,b,k/(n-1)),r)),end=[1.39,1.08,.94,1.19][i],R=[.0373,.0388,.0390,.0380][i];
  strip([[.033,y,-.022],[.015,y,-.028],...arc(-1.49,-tau+end,.0283,9)],.0112,.01165,cream,.08,16);
  strip(arc(-1.31,-4.05,.034),.006,.0111,navyPad,.1,14);
  for(const [a,b] of [[-1.29,-2.31],[-2.33,-3.19],[-3.21,-4.05]])strip(arc(a,b,R,5),.0078,.0112,white,.2,8);
  strip(arc(-4.02,-tau+end,.028,5),.0109,.011,white,.2,8)
 }
 // The thumb crosses the first finger on the blade side.
 strip([[.060,-.020,.000],[.043,-.030,.014],[.032,-.040,.023],[.017,-.048,.034],[-.004,-.046,.041],[-.021,-.038,.036]],.0135,.0132,white,.16,12);
 strip([[.049,-.026,.021],[.040,-.034,.028],[.031,-.042,.034],[.022,-.047,.040]],.0052,.0116,navyPad,.1,8);
 strip([[.024,-.047,.041],[.013,-.050,.045],[-.002,-.049,.050],[-.017,-.041,.044]],.005,.011,cream,.1,8);
 const g=fuse(list),p=g.attributes.position,c=g.attributes.color;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hypot(x,z);if(r<.0177){const k=.0177/max(.0001,r);p.setX(i,x*k);p.setZ(i,z*k)}}// no leather inside the rubber
 g.rotateZ(PI);g.rotateY(-.367);g.translate(...handleIn);
 // The cuff: two padded rolls and the wrist band, and soft towelling that runs into the heel of the hand, so no skin shows.
 const prof=[[-.112,.030,cream],[-.110,.0405,white],[-.103,.0440,white],[-.090,.0445,white],[-.084,.0432,navyPad],[-.081,.0440,navyPad],[-.061,.0436,navyPad],[-.058,.0425,navyPad],[-.054,.0440,white],[-.046,.0448,white],[-.036,.0435,white],[-.031,.0425,cream],[-.024,.0440,white],[-.012,.0445,white],[.000,.0430,cream],[.016,.0385,cream],[.026,.012,cream]],col=prof.map(q=>C(q[2]).toArray());
 const cuff=surf(24,prof.length-1,(u,v)=>{const [x,r]=prof[round(v*(prof.length-1))],a=tau*u,k=smooth(-.05,.0,x);return [x,cos(a)*r*(1+.06*k),sin(a)*r*lerp(.95,.86,k)-.002*k]},(u,v)=>col[round(v*(prof.length-1))],{out:[-.05,0,0]});
 const all=fuse([g,cuff]),n=all.attributes.position.count,own=p.count,I=new Uint16Array(n*4),W=new Float32Array(n*4),q=all.attributes.position;
 for(let i=0;i<n;i++){const x=q.getX(i),z=q.getZ(i),arm=i<own?0:1-smooth(-.040,.012,x),f=i<own?smooth(-.008,.030,x):0;I.set([0,1,2,0],i*4);W.set([arm,(1-arm)*(1-f),(1-arm)*f,0],i*4)}
 all.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));all.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));return all})();
G.gripR=mirror(G.gripL);

const gvA=new V(),gvB=new V(),gvC=new V(),gvD=new V(),gvE=new V(),palmC=.052/hypot(.052,.020),palmS=.020/hypot(.052,.020),gqA=new Q4(),gmA=new THREE.Matrix4();
// The bone of the fingers. Every time the picture is worked out it looks where the handle is, also in replays and in the Action Lab.
class FingerBone extends THREE.Bone{
 constructor(f,s){super();this.f=f;this.s=s;this.rest=new V(handleIn[0]*(s==='L'?1:-1),0,handleIn[2])}
 updateMatrixWorld(force){
  const hand=this.parent,bat=this.f.bat,rest=this.rest;
  if(bat&&hand){
   gqA.copy(hand.quaternion).invert();
   const d=gvA.set(0,-1,0).applyQuaternion(bat.quaternion).applyQuaternion(gqA),at=gvB.copy(bat.position).sub(hand.position).applyQuaternion(gqA),along=gvC.copy(rest).sub(at).dot(d);
   at.addScaledVector(d,along);// the place on the handle nearest to the middle of the fist
   const off=at.distanceTo(rest),on=(1-smooth(.018,.05,off))*(along>-.08&&along<.30?1:0);// a hand that has let go stays half closed, as it is
   // A forearm turns only so far. When the bat has gone further, the fist closes round it the other way up instead of tearing.
   this.over=this.over?d.y<.17:d.y<-.17;if(this.over)d.negate();
   gvC.set(0,1,0).lerp(d,on).normalize();
   // The wrist side of the fist always looks to the wrist.
   const sg=this.s==='L'?1:-1,u=gvD.copy(rest).addScaledVector(gvC,-rest.dot(gvC));if(u.lengthSq()<1e-6)u.set(0,0,1);u.normalize();const w=gvE.crossVectors(u,gvC),x=gvA.copy(u).multiplyScalar(sg*palmC).addScaledVector(w,-palmS);
   this.quaternion.setFromRotationMatrix(gmA.makeBasis(x,gvC,new V().crossVectors(x,gvC)));this.position.copy(rest).lerp(at,on);this.updateMatrix()
  }
  super.updateMatrixWorld(true)
 }
 updateWorldMatrix(up,down){super.updateWorldMatrix(up,down)}
}
// Put a glove on: s 'L' or 'R'.
function batGlove(f,s,mat){
 const sg=s==='L'?1:-1,fingers=new FingerBone(f,s),T=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);f.b['ha'+s].add(fingers);
 const m=new THREE.SkinnedMesh(G['grip'+s],mat),fa=J['fa'+s],ha=J['ha'+s];
 m.frustumCulled=false;m.castShadow=m.receiveShadow=true;f.root.add(m);
 m.bind(new THREE.Skeleton([f.b['fa'+s],f.b['ha'+s],fingers],[T(ha[0]-fa[0],ha[1]-fa[1],ha[2]-fa[2]),T(0,0,0),T(-handleIn[0]*sg,0,-handleIn[2])]),new THREE.Matrix4());
 (f.gloves||(f.gloves={}))[s]=m;return m
}
