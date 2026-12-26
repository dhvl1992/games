"use strict";
// ---------- around the ground: coconut palms and a few tiled houses ----------
let palmShape,houseShape;// used again by the ground beside the old fort
(function village(){
 const brown=(u,v)=>{const k=.75+.25*abs(sin(v*34));return [.30*k,.22*k,.15*k]};
 const bend=t=>1.5*t*t,parts=[surf(7,12,(u,v)=>{const a=tau*u,r=lerp(.30,.15,v);return [bend(v)+cos(a)*r,v*11,sin(a)*r]},brown,{out:[.4,5,0]})];
 for(let i=0;i<13;i++){
  const a=i*2.4,lift=.55-.95*(i/13),len=3.5+.5*sin(i*3),ca=cos(a),sa=sin(a);
  parts.push(surf(4,9,(u,v)=>{const s=(u-.5)*2,w=.52*Math.pow(sin(PI*clamp(v*.94+.05)),.6)*(1-.45*v),out=v*len*(1-.12*v),y=11+lift*v*len*.9-1.9*v*v*(1-lift*.2)-abs(s)*w*.55;return [1.5+ca*out-sa*s*w,y,sa*out+ca*s*w]},(u,v)=>{const k=.55+.45*(1-abs(u-.5)*1.1)+.12*v;return [.27*k,.36*k,.10*k]},{wrap:false}));
 }
 const palm=new THREE.InstancedMesh(palmShape=fuse(parts),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),18);
 for(let i=0;i<18;i++){const a=tau*(i+.35+rnd()*.5)/18,r=86+rnd()*26,s=.85+rnd()*.5;put.rotation.set(0,rnd()*6.28,0);put.position.set(r*sin(a)+(abs(sin(a))*r<10?14:0),0,r*cos(a));put.scale.set(s,s,s);put.updateMatrix();palm.setMatrixAt(i,put.matrix);palm.setColorAt(i,C('#fff').multiplyScalar(.85+rnd()*.3))}
 palm.frustumCulled=false;still(palm);villageParts.push(palm);
 // A house: plastered walls, a tiled roof that hangs over a small porch.
 const paintBox=(w,h,d,x,y,z,col)=>{const g=new THREE.BoxGeometry(w,h,d).translate(x,y,z),c=C(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){const k=.82+.18*clamp(g.attributes.position.getY(i)/3);a.set([c.r*k,c.g*k,c.b*k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const tiles=(side)=>surf(28,9,(u,v)=>[lerp(-4.1,4.1,u),lerp(5.0,2.65,v)+.07*abs(sin(u*PI*28)),side*lerp(0,3.5,v)],(u,v)=>{const k=.62+.38*abs(sin(u*PI*28))*(.7+.3*abs(sin(v*PI*9)));return [.56*k,.20*k,.085*k]},{wrap:false,out:[0,-9,0]});
 const house=houseShape=fuse([paintBox(7,3,4.6,0,1.5,0,'#e2c795'),paintBox(1.1,2.1,.1,-.6,1.05,-2.33,'#4a3122'),paintBox(1.0,.95,.1,1.9,1.65,-2.33,'#3f5b63'),paintBox(1.0,.95,.1,-2.6,1.65,-2.33,'#3f5b63'),paintBox(7.4,.25,1.6,0,.12,-3,'#b98f63'),...[-3.3,-1.1,1.1,3.3].map(x=>paintBox(.16,2.6,.16,x,1.3,-3.3,'#7a5638')),tiles(1),tiles(-1)]);
 const houses=new THREE.InstancedMesh(house,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),6);
 [.32,1.25,2.3,3.5,4.55,5.75].forEach((a,i)=>{const r=93+i%3*5;put.rotation.set(0,a+(i%2?.35:-.3),0);put.position.set(r*sin(a),0,r*cos(a));put.scale.setScalar(1.05+.15*(i%2));put.updateMatrix();houses.setMatrixAt(i,put.matrix)});
 put.rotation.set(0,0,0);put.scale.setScalar(1);houses.frustumCulled=false;still(houses);villageParts.push(houses);
 groveMats.push(palm.material,houses.material);
})();
