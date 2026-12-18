"use strict";
// ---------- trees ----------
const groveMats=[];
(function grove(){
 const leafy=new THREE.IcosahedronGeometry(1,2),P=leafy.attributes.position,v=new V();
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const k=1+.10*sin(v.x*5.1+1)*sin(v.y*4.3)+.08*sin(v.z*7.2+v.x*3.);P.setXYZ(i,v.x*k,v.y*k,v.z*k)}
 // Smooth the facets: an icosahedron centred on zero can use its own direction as the normal.
 const N=leafy.attributes.normal;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();N.setXYZ(i,v.x,v.y,v.z)}
 const trees=[];
 for(let i=0;i<92;i++){
  const a=tau*(i+rnd()*.9)/92,r=96+rnd()*rnd()*95,h=6.5+rnd()*6.5;
  if(abs(sin(a))*r<9&&r<110)continue;
  trees.push([r*sin(a),r*cos(a),h]);
 }
 const per=5,leaf=new THREE.InstancedMesh(leafy,new THREE.MeshLambertMaterial(),trees.length*per),
  trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.34,1,7),new THREE.MeshLambertMaterial({color:'#6b5560'}),trees.length),
  pool=new THREE.InstancedMesh(new THREE.CircleGeometry(1,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#3d5140',transparent:true,opacity:.26,depthWrite:false}),trees.length);
 const tones=['#7d9a63','#6f8f5c','#8aa56b','#64835a','#94a96c','#7a8f6d'];
 trees.forEach(([x,z,h],i)=>{
  put.rotation.set(0,rnd()*6,0);put.position.set(x,h*.24,z);put.scale.set(h*.11,h*.55,h*.11);put.updateMatrix();trunk.setMatrixAt(i,put.matrix);
  put.position.set(x-h*.16,.03,z+h*.18);put.scale.set(h*.62,1,h*.55);put.updateMatrix();pool.setMatrixAt(i,put.matrix);
  const tone=C(tones[floor(rnd()*6)]);
  for(let j=0;j<per;j++){
   const a=j*2.4+rnd(),q=j?h*.24:0,s=h*(j?.235+rnd()*.08:.33);
   put.position.set(x+cos(a)*q,h*(j?.52+rnd()*.22:.70),z+sin(a)*q);put.scale.set(s*1.12,s*.86,s*1.12);put.updateMatrix();
   leaf.setMatrixAt(i*per+j,put.matrix);leaf.setColorAt(i*per+j,tone.clone().multiplyScalar(.90+rnd()*.2));
  }
 });
 for(const m of [leaf,trunk,pool]){m.frustumCulled=false;still(m)}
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
