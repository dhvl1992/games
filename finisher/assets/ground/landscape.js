"use strict";
// ---------- what stands around a ground: mountains, a city, trees. Used by venues.js ----------
// Smooth random hills for shapes that are built once.
const dice=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const swell=(x,y)=>{const i=floor(x),j=floor(y),f=ease(x-i),g=ease(y-j);return lerp(lerp(dice(i,j),dice(i+1,j),f),lerp(dice(i,j+1),dice(i+1,j+1),f),g)};
const ridges=(x,y,n=5)=>{let s=0,k=.5,q=1;for(let i=0;i<n;i++){const v=1-abs(2*swell(x*q+i*17,y*q+i*9)-1);s+=v*v*k;k*=.5;q*=2.03}return s};
// The same all the way round, without a seam: k bumps per radian, s picks another pattern.
const roundSwell=(a,k,s=0)=>swell(sin(a)*k+s+60,cos(a)*k+s*.7+60),roundRidges=(a,k,s=0,n=5)=>ridges(sin(a)*k+s+60,cos(a)*k+s*.7+60,n);
// How far a bearing is from another one, 0 to PI.
const turnTo=(a,b)=>abs(((a-b+PI)%tau+tau)%tau-PI);
// Land: a ring of hills. Rock, forest and snow are painted per pixel; far slopes fade into the air.
const airU={uSun:{value:new V()},uLight:{value:new THREE.Color()},uAmb:{value:new THREE.Color()},uHaze:{value:new THREE.Color()},uNight:{value:0}};
function land(height,{r0=130,r1=640,snow=1e4,tree=60,far=1500,rock=['#6f6a66','#4d4a4b'],green=['#4c6a35','#2f4a2a'],layers=0,town=0,n=260,m=44}={}){
 const geo=surf(n,m,(u,v)=>{const a=tau*u,r=lerp(r0,r1,v);return [r*sin(a),height(a,r)-.6,r*cos(a)]},1,{out:[0,-900,0]});
 const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...airU,uSnow:{value:snow},uTree:{value:tree},uFar:{value:far},uLay:{value:layers},uTown:{value:town},uR1:{value:C(rock[0])},uR2:{value:C(rock[1])},uG1:{value:C(green[0])},uG2:{value:C(green[1])}},
  vertexShader:'varying vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 vW,vN;uniform vec3 uSun,uLight,uAmb,uHaze,uR1,uR2,uG1,uG2;uniform float uSnow,uTree,uFar,uLay,uTown,uNight;\n'+noiseGL+`
float rough(vec2 q){return vnoise(q)*.5+vnoise(q*2.1+5.)*.3+vnoise(q*4.7+9.)*.2;}
void main(){
 vec3 n0=normalize(vN);if(n0.y<0.)n0=-n0;float r=length(vW.xz),b=atan(vW.x,vW.z)*420.;vec2 q=vec2(b,vW.y*1.25+r*.35)*.050;
 float k=rough(q),kx=rough(q+vec2(.22,0.)),ky=rough(q+vec2(0.,.22));
 vec2 side=normalize(vW.xz);vec3 t=vec3(side.y,0.,-side.x);
 vec3 n=normalize(n0-t*(kx-k)*2.6+vec3(0.,1.,0.)*(k-ky)*1.6);
 float steep=1.-n0.y,cliff=smoothstep(.30,.52,steep+(k-.5)*.35);
 vec3 rock=mix(uR2,uR1,smoothstep(.25,.75,k));
 if(uLay>0.){float gully=vnoise(vec2(b*.16,vW.y*.012))*.6+vnoise(vec2(b*.45,vW.y*.03))*.4,bed=vnoise(vec2(b*.01,vW.y*.22));rock*=mix(1.,.45+.95*smoothstep(.25,.75,gully),uLay)*(.84+.32*bed);}
 float leaf=rough(vec2(b,vW.y*1.6+r*.5)*.19);vec3 green=mix(uG2,uG1,smoothstep(.32,.68,leaf))*(.82+.36*k);
 vec3 c=mix(green,rock,max(cliff,smoothstep(uTree-14.,uTree+22.,vW.y+(k-.5)*46.)));
 float white=smoothstep(-8.,10.,vW.y-uSnow+(k-.5)*70.)*smoothstep(.86,.60,steep+(k-.5)*.5);
 c=mix(c,vec3(.90,.94,1.),white);
 vec3 lit=uAmb*(.72+.28*n.y)+uLight*max(dot(n,uSun),0.);
 vec3 glow=vec3(0.);
 if(uTown>0.){vec2 g=vec2(b*.17,r*.12),i=floor(g),f=fract(g)-.5;float z=hash(i),near=step(z,uTown*smoothstep(uTree,8.,vW.y)*step(.35,vnoise(i*.13)));
  float box=step(abs(f.x),.27)*step(abs(f.y),.24);c=mix(c,mix(vec3(.86,.82,.76),vec3(.62,.30,.20),step(f.y,-.02)),near*box);glow+=near*uNight*smoothstep(.28,.05,length(f))*vec3(1.,.66,.30)*1.3;}
 c*=lit;
 float air=1.-exp(-length(vW-cameraPosition)/uFar);c=mix(c,uHaze,air)+glow;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 return new THREE.Mesh(geo,mat);
}
// Painted parts. A colour above 1 is a window: dark glass by day, lit at night.
const partMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),partU={uNight:{value:0},uUnder:{value:new THREE.Color()}};
partMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,partU);
 s.vertexShader='varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vUp=normal.y;');
 s.fragmentShader='varying float vUp;uniform vec3 uUnder;uniform float uNight;\n'+s.fragmentShader.replace('#include <color_fragment>','float pane=step(1.5,vColor.r);diffuseColor.rgb*=mix(vColor,vec3(.10,.15,.20),pane);')
  .replace('#include <emissivemap_fragment>',// light from the grass and the crowd reaches the underside of a roof
   'totalEmissiveRadiance+=diffuseColor.rgb*uUnder*clamp((gl_FrontFacing?-vUp:vUp)*1.6,0.,1.);totalEmissiveRadiance+=pane*uNight*vec3(1.,.70,.36)*(vColor.g-1.);');
};
const tinted=(g,col)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),c=Array.isArray(col)?col:C(col).toArray();for(let i=0;i<n;i++){const k=c[0]>1.5?1:.80+.20*clamp((g.attributes.normal.getY(i)+1)*.5+.25);a.set([c[0]*k,c[1]*k,c[2]*k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const pane=[2,2,2],faint=[2,1.45,2];
const block=(w,h,d,x,y,z,col)=>tinted(new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z),col);
const tube=(r0,r1,h,x,y,z,col,n=14)=>tinted(new THREE.CylinderGeometry(r1,r0,h,n).translate(x,y+h/2,z),col);
// Put a building at a bearing and a distance. Its front (-z) then looks at the pitch.
const standAt=(g,a,r,y=0,turn=0)=>g.rotateY(a+turn).translate(r*sin(a),y,r*cos(a));
// A roof with four sides, from the gutter up to the ridge. sag bends it, lift raises the corners as on a pagoda.
function hip(w,d,w2,d2,y0,y1,col,{sag=0,lift=0,ribs=0,x=0,z=0}={}){
 const at=u=>{const q=((u*4+.5)%4),s=floor(q),f=(q-s)*2-1;return s===0?[f,-1]:s===1?[1,f]:s===2?[-f,1]:[-1,-f]},c=C(col).toArray();
 return surf(ribs||48,8,(u,v)=>{const [a,b]=at(u),k=Math.pow(abs(a*b),5);return [x+a*lerp(w,w2,v)/2,lerp(y0,y1,Math.pow(v,1+sag))+lift*k*(1-v)*(1-v),z+b*lerp(d,d2,v)/2]},(u,v)=>{const k=ribs?(round(u*ribs)%2?1:.72):1;return c.map(q=>q*k*(.86+.14*v))},{out:[x,y0-20,z]});
}
// Towers of a city. Windows are drawn per pixel and light up at night.
const cityMat=new THREE.MeshLambertMaterial(),shapeBox=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
cityMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,partU);
 s.vertexShader='varying vec3 vC,vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vC=(instanceMatrix*vec4(position,1.)).xyz;vO=normal;');
 s.fragmentShader='varying vec3 vC,vO;uniform float uNight;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 g=vec2((abs(vO.x)>.5?vC.z:vC.x)*.30,vC.y*.27),f=fract(g),id=floor(g);float aa=max(fwidth(g.x),fwidth(g.y)),wall=step(abs(vO.y),.5);
 float win=smoothstep(.10,.16,f.x)*smoothstep(.96,.90,f.x)*smoothstep(.22,.28,f.y)*smoothstep(.96,.90,f.y);win=mix(win,.55,smoothstep(.3,.9,aa))*wall;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.24,.32)*(.7+.6*hash(id)),win*.75);`)
 .replace('#include <emissivemap_fragment>','float on=step(.52,hash(id+floor(vC.xz*.02)));totalEmissiveRadiance+=win*mix(on,.42,smoothstep(.4,1.,aa))*uNight*mix(vec3(1.,.72,.38),vec3(.75,.86,1.),step(.8,hash(id.yx)))*.62;');
};
function city(list){// [bearing, distance, width, depth, height, colour]
 const m=new THREE.InstancedMesh(shapeBox,cityMat,list.length);
 list.forEach(([a,r,w,d,h,col],i)=>{put.position.set(r*sin(a),0,r*cos(a));put.rotation.set(0,0,0);put.scale.set(w,h,d);put.updateMatrix();m.setMatrixAt(i,put.matrix);m.setColorAt(i,C(col))});return m;
}
// Trees: wide crowns made of the same leaf clumps as in the village, tall firs, and palms.
const roundLeaf=(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,n=g.attributes.normal,v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g})();
const woodMat=leafMat.clone();woodMat.onBeforeCompile=leafMat.onBeforeCompile;
function crowns(list,tones){// [bearing, distance, height]
 const all=[];
 for(const [a,r,h] of list){const x=r*sin(a),z=r*cos(a),tone=C(tones[floor(rnd()*tones.length)]),wide=.27+rnd()*.1;
  for(let j=0;j<8;j++){const low=j<5,b=j*(low?tau/5:tau/3)+rnd(),q=h*(low?wide:wide*.4),s=h*(low?.24:.25)*(.85+rnd()*.35);all.push([x+cos(b)*q,h*(low?.45+rnd()*.14:.72+rnd()*.14),z+sin(b)*q,s*1.15,s*.92,tone.clone().multiplyScalar(low?.8+rnd()*.2:.98+rnd()*.2)])}}
 const m=new THREE.InstancedMesh(roundLeaf,woodMat,all.length);all.forEach(([x,y,z,w,h,tone],i)=>{put.position.set(x,y,z);put.rotation.set(0,rnd()*6,0);put.scale.set(w,h,w);put.updateMatrix();m.setMatrixAt(i,put.matrix);m.setColorAt(i,tone)});return m;
}
const plantMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
const firShape=(()=>{const parts=[tube(.05,.03,.2,0,0,0,'#4b3a2e',6)];
 for(let i=0;i<6;i++){const y=.12+i*.145,w=.235*(1-i*.145),h=.27-.012*i;parts.push(surf(14,2,(u,v)=>{const a=tau*u,z=w*(1-v)*(1+.16*sin(a*7+i*2)*(1-v));return [z*sin(a),y+h*v-.03*sin(a*7+i*2)*(1-v),z*cos(a)]},(u,v)=>{const k=.55+.6*v+.12*sin(u*44);return [.085*k,.18*k,.085*k]},{out:[0,y,0]}))}
 return fuse(parts)})();
function planted(shape,list,tones=['#ffffff']){// [bearing, distance, height, y]
 const m=new THREE.InstancedMesh(shape,plantMat,list.length);list.forEach(([a,r,h,y=0],i)=>{put.position.set(r*sin(a),y,r*cos(a));put.rotation.set(0,rnd()*tau,0);put.scale.set(h,h*(.9+rnd()*.2),h);put.updateMatrix();m.setMatrixAt(i,put.matrix);m.setColorAt(i,C(tones[i%tones.length]).multiplyScalar(.8+rnd()*.35))});return m;
}
// n places between two bearings and two distances
const scatter=(n,a0,a1,r0,r1,h0,h1,y=0)=>Array.from({length:n},(_,i)=>[lerp(a0,a1,(i+rnd()*.9)/n),lerp(r0,r1,rnd()),lerp(h0,h1,rnd()),y]);
groveMats.push(woodMat,plantMat);
