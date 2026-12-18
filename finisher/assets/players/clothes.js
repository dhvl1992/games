"use strict";
// ---------- cloth and skin are painted by position on the body, so edges are crisp ----------
const paintGL=`
 vec3 q=vRest;float ax=abs(q.x),aw=fwidth(ax)+.0008,ay=fwidth(q.y)+.0008;vec3 col=uPants;float fold=0.;
 if(ax>.17&&q.y>1.26){float sl=smoothstep(uSleeve-aw,uSleeve+aw,ax);col=mix(uShirt,uSkin,sl);
  float b=smoothstep(uSleeve-.030-aw,uSleeve-.030,ax)*(1.-sl);col=mix(col,uTrim,b);
  fold=(1.-sl)*(sin(ax*62.+q.z*26.)*.5+sin(ax*31.-q.y*58.))*.0011;}
 else if(q.y>.874){col=uShirt;
  float side=smoothstep(.118,.118+aw*2.,ax)*(1.-smoothstep(1.24,1.30,q.y));col=mix(col,uTrim,side);
  float neck=length(vec2(q.x,q.z+.008));
  float slope=neck-.070+(1.494-q.y)*.95;float nw=fwidth(slope)+.0006;float up=step(1.455,q.y);col=mix(col,uTrim,(1.-smoothstep(.018-nw,.018+nw,slope))*up);col=mix(col,uSkin,(1.-smoothstep(-nw,nw,slope))*up);
  fold=(sin(q.y*38.+q.x*22.)*.6+sin(q.y*21.-q.x*31.+q.z*18.))*.0016*(1.-smoothstep(1.30,1.45,q.y));
  vec2 uv=vec2(.5-sign(-q.z)*q.x/.30,(q.y-1.06)/.36);
  if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.&&ax<.15){vec4 t=texture2D(uText,vec2(uv.x,uv.y*.5+(q.z<0.?.5:0.)));col=mix(col,t.rgb,t.a);}
  col*=mix(.72,1.,smoothstep(.874,.890,q.y));
 }else{float st=smoothstep(.150,.150+aw*2.,ax);col=mix(uPants,uTrim2,st*step(abs(q.z+.004),.016));
  fold=(sin(q.y*30.+q.x*16.)+sin(q.y*57.+q.z*30.)*.5)*.0016*smoothstep(.84,.70,q.y);}
 diffuseColor.rgb=col;`;
const bumpGL=`
 {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(fold),hy=dFdy(fold);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
 vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}`;
function shirtText(name,num,front,ink){
 const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.fillStyle=ink;g.textAlign='center';
 g.font='26px Bar';g.fillText(name.toUpperCase(),128,30,190);g.font='94px Bar';g.fillText(num,128,114);
 g.font='36px Bar';g.fillText(front,128,172,150);
 const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
const skins=['#a66c49','#94603f','#bd8259','#845437','#d09a74'];
function clothes(kit,skinTone,text){
 const u={uShirt:{value:C(kit.shirt)},uTrim:{value:C(kit.trim)},uTrim2:{value:C(kit.stripe)},uPants:{value:C(kit.pants)},uSkin:{value:C(skinTone)},uSleeve:{value:kit.sleeve||.398},uText:{value:text}};
 const m=new THREE.MeshLambertMaterial();m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;');
  s.fragmentShader='varying vec3 vRest;uniform vec3 uShirt,uTrim,uTrim2,uPants,uSkin;uniform float uSleeve;uniform sampler2D uText;\n'+s.fragmentShader.replace('#include <color_fragment>',paintGL).replace('#include <normal_fragment_maps>',bumpGL)};
 m.customProgramCacheKey=()=>'cloth';return m;
}
function faceMat(skinTone,beard){
 const u={uSkin:{value:C(skinTone)},uMouth:{value:0},uBeard:{value:beard}},m=new THREE.MeshLambertMaterial();m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;');
  s.fragmentShader='varying vec3 vRest;uniform vec3 uSkin;uniform float uMouth,uBeard;\nfloat el(vec2 p,vec2 r){float d=length(p/r);return 1.-smoothstep(1.-fwidth(d),1.+fwidth(d),d);}\n'+s.fragmentShader.replace('#include <color_fragment>',`
  vec3 q=vRest,col=uSkin;float ax=abs(q.x);
  if(q.z>.035){
   float jaw=smoothstep(1.640,1.615,q.y+ax*-.28)*smoothstep(1.565,1.580,q.y);col=mix(col,vec3(.028,.017,.012),jaw*uBeard);
   col=mix(col,vec3(.028,.017,.012),el(vec2(ax-.022,q.y-1.6265),vec2(.024,.0055))*uBeard);
   vec2 e=vec2(ax-.031,q.y-1.6655);col=mix(col,vec3(.80,.77,.72),el(e,vec2(.0150,.0072)));col=mix(col,vec3(.018,.010,.007),el(e,vec2(.0064,.0068)));
   col=mix(col,vec3(.02,.012,.009),el(vec2(ax-.031,q.y-1.6745-.0+(ax-.031)*(ax-.031)*9.),vec2(.0165,.0022)));
   col=mix(col,vec3(.022,.013,.010),el(vec2(ax-.032,q.y-1.6895+(ax-.032)*(ax-.032)*8.),vec2(.0195,.0042)));
   col=mix(col,uSkin*vec3(.80,.55,.52),el(vec2(q.x,q.y-1.611),vec2(.0225,.0062))*(1.-uMouth));
   vec2 m=vec2(q.x,q.y-1.606);float open=el(m,vec2(.026,.004+.0165*uMouth))*step(.01,uMouth);col=mix(col,vec3(.085,.012,.014),open);
   col=mix(col,vec3(.86,.84,.80),open*smoothstep(1.606+.006*uMouth,1.608+.006*uMouth,q.y));
  }
  diffuseColor.rgb=col;`)};
 m.customProgramCacheKey=()=>'face';return m;
}
const flat=(col,rough=.6)=>new THREE.MeshStandardMaterial({color:col,roughness:rough,metalness:.02});
const kits={
 bat:{shirt:'#2f6fb8',trim:'#f08a3c',pants:'#26578f',stripe:'#f08a3c',helm:'#1c3157',shoe:'#f4f2ec',front:'INDIA',ink:'#ffffff'},
 bowl:{shirt:'#f2c53d',trim:'#1f6b4a',pants:'#1f5f45',stripe:'#f2c53d',helm:'#17503a',shoe:'#f4f2ec',front:'XI',ink:'#17503a'},
 ump:{shirt:'#8e2338',trim:'#56162a',pants:'#2b2a38',stripe:'#2b2a38',helm:'#f1ebdf',shoe:'#24222c',front:'',ink:'#fff',sleeve:.70}
};
const batMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),padMat={bat:new THREE.MeshLambertMaterial({color:'#f3f0e8'}),keep:new THREE.MeshLambertMaterial({color:'#f3f0e8'})};
const steel=flat('#8f97a8',.35),gloveMat=new THREE.MeshLambertMaterial({color:'#f2eee4'}),mittMat=new THREE.MeshLambertMaterial({color:'#c9473f'});
