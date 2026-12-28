"use strict";
// ---------- trees ----------
const groveMats=[];
// Leaves: each clump is a rough ball. The shader breaks its edge into leaf shapes and speckles it with light.
const leafMat=new THREE.MeshLambertMaterial();
leafMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vL,vNv,vP;varying float vR;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vL=position;vR=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71)*40.;vNv=normalMatrix*mat3(instanceMatrix)*normal;vP=-(modelViewMatrix*instanceMatrix*vec4(position,1.)).xyz;`);
 s.fragmentShader='varying vec3 vL,vNv,vP;varying float vR;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 lp=vec2(atan(vL.x,vL.z)*2.6+vR,vL.y*3.4+vR);float big=vnoise(lp*1.5),fine=vnoise(lp*4.2+3.);
 float rim=abs(dot(normalize(vNv),normalize(vP)));if(rim<(.25*big+.75*fine)*.62-.04)discard;
 diffuseColor.rgb*=(.62+.42*smoothstep(-.8,.7,vL.y))*(.66+.80*smoothstep(.30,.75,fine*.65+big*.35));
 diffuseColor.rgb+=vec3(.10,.085,.0)*smoothstep(.62,.85,fine)*smoothstep(-.1,.8,vL.y);`);
};
(function grove(){
 const leafy=new THREE.IcosahedronGeometry(1,1),P=leafy.attributes.position,N=leafy.attributes.normal,v=new V();
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();N.setXYZ(i,v.x,v.y,v.z)}
 const trees=[],clumps=[];
 for(let i=0;i<96;i++){
  const a=tau*(i+rnd()*.9)/96,r=94+rnd()*rnd()*95,h=7+rnd()*rnd()*9;
  if(abs(sin(a))*r<9&&r<110)continue;
  trees.push([r*sin(a),r*cos(a),h]);
 }
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.36,1,7),new THREE.MeshLambertMaterial(),trees.length),
  pool=new THREE.InstancedMesh(new THREE.CircleGeometry(1,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#33462f',transparent:true,opacity:.30,depthWrite:false}),trees.length);
 const tones=['#7c9447','#66843f','#92a24c','#56753c','#a59f4b','#708c45'];
 trees.forEach(([x,z,h],i)=>{
  put.rotation.set(0,rnd()*6,(rnd()-.5)*.10);put.position.set(x,h*.28,z);put.scale.set(h*.10,h*.62,h*.10);put.updateMatrix();trunk.setMatrixAt(i,put.matrix);trunk.setColorAt(i,C(['#5f4a3c','#6b5443','#54463d'][i%3]));
  put.rotation.set(0,0,0);put.position.set(x-h*.16,.03,z+h*.18);put.scale.set(h*.62,1,h*.55);put.updateMatrix();pool.setMatrixAt(i,put.matrix);
  // Wide neem and mango crowns: a ring of clumps, then smaller ones on top.
  const tone=C(tones[floor(rnd()*6)]),wide=.28+rnd()*.10;
  for(let j=0;j<11;j++){const low=j<6,a=j*(low?tau/6:tau/5)+rnd()*.8,q=h*(low?wide:wide*.48)*(.75+rnd()*.4),s=h*(low?.19:.21)*(.85+rnd()*.35);clumps.push([x+cos(a)*q,h*(low?.56+rnd()*.14:.76+rnd()*.14),z+sin(a)*q,s*1.2,s*.88,tone.clone().multiplyScalar(low?.82+rnd()*.2:.98+rnd()*.2)])}
 });
 // Bushes behind the fence hide where the ground meets the trees.
 for(let i=0;i<120;i++){const a=tau*(i+rnd())/120,r=80+rnd()*12,s=.9+rnd()*1.3;if(abs(sin(a))*r<8)continue;clumps.push([r*sin(a),s*.45,r*cos(a),s*1.5,s*.8,C(tones[floor(rnd()*6)]).multiplyScalar(.62+rnd()*.25)])}
 const leaf=new THREE.InstancedMesh(leafy,leafMat,clumps.length);
 clumps.forEach(([x,y,z,w,h,tone],i)=>{put.rotation.set(rnd()*3,rnd()*6,0);put.rotation.set(0,rnd()*6,0);put.position.set(x,y,z);put.scale.set(w,h,w);put.updateMatrix();leaf.setMatrixAt(i,put.matrix);leaf.setColorAt(i,tone)});
 for(const m of [leaf,trunk,pool]){m.frustumCulled=false;still(m);villageParts.push(m)}
 groveMats.push(leaf.material,trunk.material);
})();

// ---------- sky and far hills ----------
const skyU={uTop:{value:C('#8d86b8')},uMid:{value:C('#c9bcd6')},uLow:{value:C('#f3dfd2')},uCloud:{value:.5},uPuff:{value:C('#fff')},uNight:{value:0}};
const dome=new THREE.Mesh(new THREE.SphereGeometry(1200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 uTop,uMid,uLow,uPuff;uniform float uCloud,uNight;\n'+noiseGL+`void main(){vec3 n=normalize(d);float y=max(n.y,0.);
 vec3 k=mix(uLow,uMid,smoothstep(0.,.20,y));k=mix(k,uTop,smoothstep(.14,.75,y));
 vec2 q=n.xz/(y+.22);float m=vnoise(q*1.3)*.5+vnoise(q*2.9+4.)*.3+vnoise(q*6.3)*.2;
 if(uNight>0.){vec2 s=vec2(atan(n.x,n.z)*46.,n.y*60.),c=floor(s);float h=hash(c);k+=step(.965,h)*smoothstep(.16,.02,length(fract(s)-.5))*uNight*smoothstep(.10,.3,y)*vec3(.75,.80,.95);}
 k=mix(k,uPuff,smoothstep(.50,.80,m)*uCloud*smoothstep(.03,.2,y));
 gl_FragColor=vec4(k,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
dome.renderOrder=-1;scene.add(dome);
scene.fog=new THREE.Fog('#e6d6d6',120,620);
function hills(r,h,color,off){
 const n=160,pos=[],idx=[];
 for(let i=0;i<=n;i++){const a=tau*i/n,y=h*(.45+.28*sin(a*3+off)+.17*sin(a*7+off*2)+.10*sin(a*13+off));pos.push(r*sin(a),-2,r*cos(a),r*sin(a),y,r*cos(a));if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,fog:false}));still(m);return m;
}
const farHill=hills(560,74,'#b9a9c4',1.3),nearHill=hills(430,40,'#a09ab0',4.1);
