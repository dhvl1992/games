"use strict";
// ---------- faces ----------
// Six textured heads from Mint (mint.gg, realistic male heads, CC0: free to use and change), chosen by a friend.
// Each was wrapped again on one clean sheet with most of the picture on the face, and the studio light painted on the cheeks was taken off.
// Who has which face: the last number of a person in names.js, 0-5.
// 0 clean shaven   1 full beard   2 short hair, no beard   3 light stubble, side parting   4 stubble, wavy hair   5 fringe
const faceCentre=[0,1.655,-.008],faceW=73,faceH=61;
const faceKit=faceSheets.map(sheet=>{
 const raw=new Int16Array(Uint8Array.from(atob(sheet.pos),c=>c.charCodeAt(0)).buffer);
 const make=(step,hat)=>{// step 1: near, step 3: far away.   hat: the hair is pressed flat under a cap or helmet
  const w=(faceW-1)/step+1,h=(faceH-1)/step+1,p=new Float32Array(w*h*3),t=new Float32Array(w*h*2),ix=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,j=(y*step*faceW+x*step)*3;let X=raw[j]/1e5+faceCentre[0],Y=raw[j+1]/1e5+faceCentre[1],Z=raw[j+2]/1e5+faceCentre[2];
   if(hat){const k=ease(clamp((Y-1.682)/.085));X*=1-.21*k;Z*=1-.20*k;Y-=max(0,Y-1.70)*.34}
   p.set([X,Y,Z],i*3);t.set([x/(w-1),y/(h-1)],i*2);
   if(x<w-1&&y<h-1)ix.push(i,i+w,i+1,i+1,i+w,i+w+1);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();
  const n=g.attributes.normal;// the two edges of the sheet meet at the back of the head
  for(let y=0;y<h;y++){const a=y*w,b=a+w-1,v=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return g;
 };
 const map=new THREE.TextureLoader().load('data:image/webp;base64,'+sheet.map);map.flipY=false;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.wrapS=THREE.RepeatWrapping;
 return {near:make(1),far:make(3),nearHat:make(1,true),farHat:make(3,true),map,skin:C(sheet.skin),lip:sheet.lip,eye:sheet.eye};
});
function photoFace(u){
 const m=new THREE.MeshPhongMaterial({specular:'#2a1c15',shininess:20});m.userData.u=u;
 Object.assign(u,{uTint:{value:C('#ffffff')},uLip:{value:1.606},uEye:{value:new THREE.Vector2(.115,.514)},uBlink:{value:0},uMood:{value:0}});
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vRest;uniform float uMouth,uLip,uMood;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vRest=position;// the jaw drops when he shouts
   float jaw=smoothstep(uLip+.008,uLip-.006,position.y)*smoothstep(.012,.060,position.z);transformed.y-=.016*jaw*uMouth;transformed.z-=.005*jaw*uMouth;
   // A smile pulls the corners of the mouth up and out, sorrow pulls them down. The brows go with it.
   float ax=abs(position.x),lipY=position.y-uLip,front=smoothstep(.02,.055,position.z),corner=smoothstep(.006,.021,ax)*(1.-smoothstep(.024,.042,ax))*exp(-lipY*lipY/.00022)*front;
   transformed.y+=.0062*uMood*corner;transformed.x+=sign(position.x)*.0028*max(0.,uMood)*corner;
   float brow=exp(-pow((lipY-.082)/.010,2.))*(1.-smoothstep(.010,.034,ax))*front;transformed.y+=.0050*max(0.,-uMood)*brow;`);
  s.fragmentShader='varying vec3 vRest;uniform float uMouth,uLip,uBlink;uniform vec2 uEye;uniform vec3 uTint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 col=texture2D(map,vMapUv).rgb;
   vec2 e=vec2(abs(vMapUv.x-.5)-uEye.x,vMapUv.y-uEye.y);float eye=1.-smoothstep(.75,1.15,length(e/vec2(.040,.024)));
   // Blink: the upper lid comes down, with the lashes on its edge.
   float edge=mix(-.026,.015,uBlink)-.9*e.x*e.x/.04;float lid=eye*step(.02,uBlink)*(1.-smoothstep(edge-.002,edge+.002,e.y));
   vec3 lidSkin=texture2D(map,vec2(vMapUv.x,uEye.y-.031)).rgb*.86;
   col=mix(col,lidSkin,lid);col*=1.-.75*lid*smoothstep(edge-.006,edge-.001,e.y);
   col*=mix(uTint,vec3(1.),.55*eye*(1.-lid));
   float x=vRest.x/.024,y=vRest.y-uLip-.001*x*x+.003*uMouth,gap=length(vec2(x,y/(.0008+.0082*uMouth)));
   float open=(1.-smoothstep(.85,1.05,gap))*smoothstep(.05,.30,uMouth)*step(.05,vRest.z);
   col=mix(col,mix(vec3(.05,.008,.010),vec3(.62,.58,.52),smoothstep(.0010,.0022,y-.0030*uMouth)),open);
   diffuseColor.rgb*=col;`);
 };
 m.customProgramCacheKey=()=>'photoFace';return m;
}
const NoFace=Figure;
Figure=class FacePlayer extends NoFace{
 constructor(kind,options={}){
  super(kind,options);
  const old=this.face;this.face=this.headMesh.material=photoFace(old.userData.u);old.dispose();
  if(this.hairMesh)this.b.head.remove(this.hairMesh);this.parts=this.parts.filter(p=>p!==this.hairMesh);
  this.bare=this.job==='pace';this.blinkAt=Math.random()*4;
  this.setFace(options.face||0,skins[options.tone||0]);
 }
 setFace(id,skin){
  const f=faceKit[id]||faceKit[0],u=this.face.userData.u;this.look=f;
  if(this.face.map!==f.map){const first=!this.face.map;this.face.map=f.map;if(first)this.face.needsUpdate=true}
  const c=C(skin);u.uTint.value.setRGB(c.r/f.skin.r,c.g/f.skin.g,c.b/f.skin.b);u.uLip.value=f.lip;u.uEye.value.set(...f.eye);
  this.headMesh.geometry=this.headShape();
 }
 headShape(){const f=this.look;return this.far?(this.bare?f.far:f.farHat):this.bare?f.near:f.nearHat}
 detail(far,shade){super.detail(far,shade);this.headMesh.geometry=this.headShape()}
 wear(k,who={},front=''){super.wear(k,who,front);if(who.face!=null)this.setFace(who.face,skins[who.tone??0])}
 pose(P){
  super.pose(P);
  // Every few seconds he blinks, never in step with the others.
  const t=performance.now()*.001;if(t>this.blinkAt+.16||t<this.blinkAt-9)this.blinkAt=t+1.6+Math.random()*3.8;
  const q=(t-this.blinkAt)/.16;this.face.userData.u.uBlink.value=max(this.lids||0,q>0&&q<1?sin(PI*q)**.6:0);// lids: half closed when he looks down

 }
};
