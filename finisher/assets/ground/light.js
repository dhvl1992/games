"use strict";
// ---------- the light of a television picture ----------
// 1. Light that comes back: from the grass, from the stands, and at night from the other three lamp towers. Without it a man with the sun behind him has a black face.
// 2. The look of the picture: one for day, one for evening, one for night. It is worked out while each point is drawn, so it needs no second pass over the screen.
const lightU={uBack:{value:1},uSunUp:{value:new V()},uBounce:{get value(){return [.22,.30,0][dayTime]}},uSide:{get value(){return [.08,.15,0][dayTime]}},uTower:{get value(){return dayTime===2?.78:0}}};
const lightGL=more=>`
 if(uBack>.5){vec3 was=irradiance,nw=inverseTransformDirection(normalize(normal),viewMatrix);
  #if NUM_DIR_LIGHTS>0
  vec3 sunC=directionalLights[0].color;
  irradiance+=sunC*uBounce*(.5-.5*nw.y)*vec3(.95,1.,.72);// off the grass and the pitch
  irradiance+=sunC*uSide*(1.-abs(nw.y)*.6);// off the full stands
  #endif
  if(uTower>0.){vec4 a=vec4(dot(nw,vec3(.60,.53,.60)),dot(nw,vec3(.60,.53,-.60)),dot(nw,vec3(-.60,.53,-.60)),dot(nw,vec3(-.60,.53,.60)));a=max(a*.85+.15,0.);irradiance+=vec3(.95,.98,1.)*uTower*dot(a,vec4(.75,.35,.75,.75));}${more>1?'\n  irradiance=was+(irradiance-was)*'+more.toFixed(2)+';':''}
 }`;
const lightened=new Set();
function backLight(m,more=1){
 if(!m||lightened.has(m)||m.isMeshBasicMaterial||m.isShaderMaterial)return;lightened.add(m);
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(s,r)=>{before?.call(m,s,r);Object.assign(s.uniforms,lightU);s.fragmentShader='uniform float uBack,uBounce,uSide,uTower;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',lightGL(more)+'\n#include <lights_fragment_maps>')};
 m.customProgramCacheKey=()=>(key?key.call(m):'')+'back'+more;m.needsUpdate=true
}
for(const p of players){backLight(p.fig.face,1.6);p.fig.root.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>backLight(m))})}// a cap and a grille shade the face, so it gets a little more
for(const m of [leather.material,ridgeMat,seamMat,stumpMat])backLight(m);
