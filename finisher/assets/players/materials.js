"use strict";
// ---------- what things are made of ----------
// The colours stay in kits.js, clothes.js and faces.js. Here is only how each surface takes the light: how rough it is, how much it mirrors the sky,
// and the fine grain you see from near. The sky it mirrors is worked out from today's light, so there is no picture to load.
// rough: 0 a mirror, 1 chalk   f0: how much it mirrors when seen straight on   fuzz: soft light on the edge of cloth
// grain: 0 none, 1 pores, 2 woven thread, 3 leather   deep: how far that grain goes, in metres   blood: red light inside thin skin
const stuff={
 skin:  {rough:.50,f0:.028,fuzz:0,  grain:1,deep:.00016,blood:.55},
 cloth: {rough:.90,f0:.012,fuzz:.16,grain:2,deep:.00022,blood:0},
 pad:   {rough:.50,f0:.040,fuzz:0,  grain:3,deep:.00030,blood:0},
 glove: {rough:.56,f0:.040,fuzz:0,  grain:3,deep:.00026,blood:0},
 shoe:  {rough:.40,f0:.042,fuzz:0,  grain:3,deep:.00016,blood:0},
 shell: {rough:.20,f0:.045,fuzz:0,  grain:0,deep:0,     blood:0},
 metal: {rough:.26,f0:.42, fuzz:0,  grain:0,deep:0,     blood:0},
 willow:{rough:.48,f0:.040,fuzz:0,  grain:0,deep:0,     blood:0},
 rubber:{rough:.62,f0:.035,fuzz:0,  grain:3,deep:.00012,blood:0},
 ball:  {rough:.24,f0:.045,fuzz:0,  grain:0,deep:0,     blood:0},
 wood:  {rough:.36,f0:.040,fuzz:0,  grain:0,deep:0,     blood:0}
};
const realU={uReal:groundU.uReal,uSkyC:{value:sky.color},uDirt:{value:sky.groundColor},uSkyP:{get value(){return sky.intensity/PI}},uLamps:{get value(){return dayTime===2?1:0}}};
const realGL=`
uniform float uReal,uSkyP,uLamps;uniform vec3 uSkyC,uDirt;varying vec3 vObj;
float mh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float mn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}
// The ground below, the full stands round it, the sky above, and at night four towers of lamps.
vec3 around(vec3 d,float r){
 float s=mix(.05,.75,r);vec3 low=mix(uDirt,uSkyC,.35)*.55,c=mix(uDirt*.42,mix(low,uSkyC,smoothstep(.16-s,.30+s,d.y)),smoothstep(-s,s,d.y))*uSkyP;
 if(uLamps>.5){float k=mix(900.,14.,sqrt(r)),l=0.;vec2 a=normalize(d.xz+1e-5);
  l+=pow(max(0.,dot(d,vec3(.632,.282,.721))),k)+pow(max(0.,dot(d,vec3(.633,.282,-.721))),k)+pow(max(0.,dot(d,vec3(-.632,.282,-.722))),k)+pow(max(0.,dot(d,vec3(-.635,.282,.719))),k);c+=vec3(.92,.96,1.)*l*mix(5.,.10,sqrt(r));}
 return c;}
`;
const kindGL=(kind,k)=>{
 const n=(v,d=5)=>v.toFixed(d),std=k.std;
 // Where bare skin and cloth share one material, "skin" says which is which.
 const pick=(a,b)=>k.mixed?'mix('+n(a)+','+n(b)+',skin)':n(a),S=stuff.skin;
 const height=(g,p)=>g===1?'(mn('+p+'*vec3(1150.))*.65+mn('+p+'*vec3(430.))*.8)':g===2?'(.5+.25*sin('+p+'.x*3300.)*sin('+p+'.y*3300.)+.25*sin(('+p+'.y+'+p+'.z)*3300.))':'(1.-abs(mn('+p+'*vec3(420.))*2.-1.)*.8+mn('+p+'*vec3(950.))*.4)';
 return {
 bump:k.grain?`
 {float px=length(fwidth(vObj)),seen=uReal*(1.-smoothstep(.0004,.0016,px));
  if(seen>.01){float ht=${k.mixed?'mix('+height(2,'vObj')+'*'+n(k.deep)+','+height(1,'vObj')+'*'+n(S.deep)+',skin)':height(k.grain,'vObj')+'*'+n(k.deep)}*seen;
   vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition),g1=cross(gy,normal),g2=cross(normal,gx);float gd=dot(gx,g1);
   normal=normalize(abs(gd)*normal-sign(gd)*(dFdx(ht)*g1+dFdy(ht)*g2));}}`:'',
 light:`
 if(uReal>.5){vec3 Nw=normalize(normal),Vw=normalize(vViewPosition);float nv=clamp(dot(Nw,Vw),.02,1.);
  float rg=${std&&!k.keep?n(k.rough):pick(k.rough,S.rough)},f0=${pick(k.f0,S.f0)};
  ${kind==='skin'||k.mixed?'float oily=mn(vObj*vec3(46.));rg=clamp(rg+(oily-.5)*.16*'+(k.mixed?'skin':'1.')+',.2,1.);':''}
  ${kind==='willow'?'rg=mix(.62,.34,smoothstep(.18,.55,dot(diffuseColor.rgb,vec3(.33))));':''}
  // How much a surface this rough gives back of what is all round it.
  vec4 qr=rg*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float qa=min(qr.x*qr.x,exp2(-9.28*nv))*qr.x+qr.y;vec2 ab=vec2(-1.04,1.04)*qa+qr.zw;
  vec3 back=inverseTransformDirection(reflect(-Vw,Nw),viewMatrix);
  vec3 F=vec3(f0*ab.x+ab.y*min(1.,f0*24.));${kind==='metal'?'F=mix(diffuseColor.rgb,vec3(1.),.35)*(ab.x*.8+ab.y);':''}
  reflectedLight.indirectSpecular=around(back,rg)*F;
  #if NUM_DIR_LIGHTS>0
  {vec3 L=directionalLights[0].direction,Hv=normalize(L+Vw),beam=directLight.color;float nl=dot(Nw,L),nh=clamp(dot(Nw,Hv),0.,1.),vh=clamp(dot(Vw,Hv),0.,1.),pl=clamp(nl,0.,1.);
   float a2=rg*rg;a2*=a2;float dn=nh*nh*(a2-1.)+1.,D=a2/(PI*dn*dn),G=.5/(pl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(pl*pl*(1.-a2)+a2)+1e-4);
   reflectedLight.directSpecular=beam*pl*min(D*G,24.)*(f0+(1.-f0)*pow(1.-vh,5.))${kind==='metal'?'*1.6':''};
   ${k.fuzz?`{float cl=${k.mixed?'(1.-skin)':'1.'}*${n(k.fuzz)},sn=sqrt(1.-nh*nh);reflectedLight.directSpecular+=diffuseColor.rgb*beam*pl*cl*2.*pow(sn,3.)/(4.*(pl+nv-pl*nv)+.05)*.32;reflectedLight.indirectSpecular+=diffuseColor.rgb*uSkyC*uSkyP*cl*pow(1.-nv,3.)*.5;}`:''}
   ${k.blood||k.mixed?`{float sk=${k.mixed?'skin':'1.'}*${n(S.blood)};float soft=max(0.,(nl+.30)/1.30)-pl;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.30,.16)*directionalLights[0].color*RECIPROCAL_PI*max(0.,soft)*sk*.55;}`:''}
  }
  #endif
 }`}};
const madeOf=new Set();
function makeReal(m,kind,more={}){
 if(madeOf.has(m)||m.isMeshBasicMaterial||m.isShaderMaterial)return;madeOf.add(m);
 const k={...stuff[kind],...more},gl2=kindGL(kind,k),before=m.onBeforeCompile,key=m.customProgramCacheKey,plain=m.isMeshLambertMaterial;
 m.onBeforeCompile=(s,r)=>{before?.call(m,s,r);Object.assign(s.uniforms,realU);
  s.vertexShader='varying vec3 vObj;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vObj=position;');
  s.fragmentShader=realGL+s.fragmentShader.replace('#include <emissivemap_fragment>',gl2.bump+'\n#include <emissivemap_fragment>').replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+gl2.light);
  s.fragmentShader=s.fragmentShader.replace('outgoingLight+=uRim','outgoingLight+=(uReal>.5?.6:1.)*uRim');// the real edge light takes over a part of the painted one
  if(plain)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(uReal>.5)outgoingLight+=reflectedLight.directSpecular+reflectedLight.indirectSpecular;\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>(key?key.call(m):'')+'real'+kind+(k.mixed?'M':'')+(k.std?'S':'');m.needsUpdate=true
}
for(const p of players){
 const f=p.fig,hard=p===hitter||p===runner;
 makeReal(f.cloth,'cloth',{mixed:true});makeReal(f.face,'skin');makeReal(f.skinMat,'skin');
 makeReal(f.hatMat,hard?'shell':'cloth');makeReal(f.cuffMat,'cloth');
 for(const m of [f.fabric,f.piping,f.neckline])makeReal(m,'cloth',{std:true});
 makeReal(f.leather,p===keeper?'glove':'shoe',{std:true});makeReal(f.pads,'pad',{std:true});
 f.b.ftL.children.forEach(o=>o.material&&makeReal(o.material,'shoe'))
}
makeReal(gloveMat,'glove');makeReal(mittMat,'glove');makeReal(padMat.bat,'pad');makeReal(steel,'metal',{std:true});
makeReal(batMat[0],'willow',{std:true});makeReal(gripMat,'rubber',{std:true});makeReal(leather.material,'ball',{std:true});makeReal(stumpMat,'wood',{std:true});
