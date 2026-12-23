"use strict";
// ---------- ground: everything on the grass is computed per pixel, so lines stay sharp at any distance ----------
const noiseGL=`
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const groundU={uA:{value:C('#a3b98a')},uB:{value:C('#98b07f')},uOut:{value:C('#8ba274')},uShade:{value:C('#6f8d60')},uPitch:{value:C('#d8d0a8')},uWorn:{value:C('#c4b285')},uGlow:{value:C('#bcd')},uKind:{value:0},uVenue:{value:0},uDamp:{value:0},uNight:{value:0}};
const groundMat=new THREE.MeshLambertMaterial();
groundMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,groundU);
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='varying vec3 vW;uniform vec3 uA,uB,uOut,uShade,uPitch,uWorn,uGlow;uniform int uKind,uVenue;uniform float uDamp,uNight;\n'+noiseGL+`
// Cracked earth: distance to the nearest edge between random plates.
float crack(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hash(i+g),hash(i+g+37.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float edge(float d,float w){float a=max(fwidth(d),.0015);return clamp((w-d)/a+.5,0.,1.)*min(1.,w*2.2/a);}
float bar(vec2 p,vec2 m,vec2 h){vec2 d=abs(p-m)-h;return max(d.x,d.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 p=vW.xz;float r=length(p),near=1.-smoothstep(6.,30.,length(vW-cameraPosition));
 float soft=vnoise(p*.055)*.6+vnoise(p*.21+7.)*.4,band=uVenue==1?smoothstep(-.2,.2,sin(p.x*.40)):smoothstep(-.35,.35,sin(r*.62));
 vec3 g=mix(uA,uB,band*.75);
 g=mix(g,uShade,smoothstep(.50,.95,soft)*.34);
 g=mix(g,uOut,smoothstep(70.,76.,r));
 g=mix(g,uShade,smoothstep(74.,130.,r)*.55);
 // Long soft shade from the trees on one side, as in late afternoon.
 float tree=smoothstep(.46,.66,vnoise(p*.075+vec2(3.,11.)))*smoothstep(28.,64.,dot(p,normalize(vec2(.75,-.66))));
 if(uVenue==0)g*=1.-.20*tree;
 float blade=vnoise(p*vec2(46.,17.))*.6+vnoise(p*vec2(19.,61.)+9.)*.4;
 g*=1.+near*(blade-.5)*.22+(vnoise(p*3.1)-.5)*.055;
 // A dusty ground is bare red earth all around the pitch, with grass only further out.
 if(uKind==4){float bare=1.-smoothstep(13.,25.,length(p*vec2(1.25,.82))+(vnoise(p*.35)-.5)*9.);vec3 earth=vec3(.56,.245,.115)*(.90+.22*vnoise(p*.8)+near*(vnoise(p*38.)-.5)*.14);g=mix(g,earth,bare*.93);}
 if(uKind==5)g=mix(g,uPitch*.80,smoothstep(.52,.72,vnoise(p*.42+5.))*(1.-smoothstep(9.,20.,r))*.6);
 // The strip and the worn landing spots.
 float strip=bar(p,vec2(0.),vec2(1.52,11.1)),fray=(vnoise(p*9.)-.5)*.035;
 float on=1.-smoothstep(-.03,.05,strip+fray);
 vec3 clay=uPitch*(1.+(vnoise(p*vec2(5.,1.3))-.5)*.10+near*(vnoise(p*55.)-.5)*.08);
 float foot=max(1.-smoothstep(.1,1.25,length((abs(p)-vec2(.55,8.7))*vec2(1.5,.8))),0.);
 clay=mix(clay,uWorn,foot*.55*(.6+.6*vnoise(p*4.)));
 if(on>0.){
  float patchy=vnoise(p*vec2(1.7,.5)+3.)*.65+vnoise(p*vec2(5.,2.2))*.35,fine=max(fwidth(p.x),fwidth(p.y));
  if(uKind==0){// grass left on, a paler bowled-on lane down the middle
   vec3 turf=mix(uA*.70,mix(uPitch,vec3(.62,.60,.40),.45),.18+.62*smoothstep(1.35,.15,abs(p.x+.05)));clay=mix(clay,turf,.55+.40*patchy);clay*=1.+near*(vnoise(p*vec2(60.,24.))-.5)*.22;}
  else if(uKind==1){// rolled smooth
   clay*=1.+.030*sin(p.x*8.5)+.02*(patchy-.5);clay=mix(clay,uA,smoothstep(.62,.80,patchy)*.16);}
  else if(uKind==2||uKind==6||uKind==5){
   float size=uKind==2?3.1:uKind==6?2.1:1.5,wide=uKind==2?.052:uKind==6?.020:.026;vec2 k=p*vec2(size*1.15,size*.62)+vnoise(p*5.)*.22;
   float c1=1.-smoothstep(wide*.4,wide+fine*size*.8,crack(k)),c2=uKind==2?(1.-smoothstep(.02,.05+fine*6.,crack(k*2.3+9.)))*.5:0.,broken=smoothstep(.28,.55,vnoise(p*1.9+2.));
   clay=mix(clay,uWorn*.42,max(c1*(uKind==2?.85:.55),c2*.5)*broken);
   if(uKind==2)clay=mix(clay,uWorn,smoothstep(.45,.8,patchy)*.35);
   if(uKind==5){float stain=smoothstep(.66,.80,vnoise(p*vec2(3.4,2.1)+21.)*.8+vnoise(p*9.)*.2);clay=mix(clay,uWorn*.48,stain*.60);clay=mix(clay,uShade,smoothstep(.62,.85,patchy)*.30);}}
  else if(uKind==4){clay=mix(clay,uWorn,patchy*.55);float loose=vnoise(p*vec2(9.,5.))*.5+vnoise(p*23.)*.5;clay=mix(clay,uPitch*1.22,smoothstep(.55,.8,loose)*.40);}
  else{clay*=.82+.30*patchy;}
 }
 g=mix(g,clay,on);
 // White lines.
 vec2 q=vec2(abs(p.x),abs(p.y));float w=0.;
 w=max(w,edge(bar(q,vec2(0.,10.06),vec2(1.32,0.)),.027));
 w=max(w,edge(bar(q,vec2(0.,8.84),vec2(1.83,0.)),.027));
 w=max(w,edge(bar(q,vec2(1.32,10.05),vec2(0.,1.21)),.027));
 w=max(w,edge(bar(q,vec2(.89,8.98),vec2(0.,.14)),.02));
 vec2 cp=vec2(p.x,p.y-clamp(p.y,-10.06,10.06));
 w=max(w,edge(abs(length(cp)-27.4),.045)*.62);
 w=max(w,edge(abs(r-12.5),.04)*.0);
 g=mix(g,vec3(.93,.93,.88),w*.94);
 // Water: darker ground, and shallow pools that mirror the sky when seen from a low angle.
 if(uDamp>0.){
  vec3 look=normalize(cameraPosition-vW);float lay=vnoise(p*vec2(.62,.36)+11.)*.7+vnoise(p*2.3)*.3,pool=smoothstep(uKind==3&&on>.5?.50:.745,uKind==3&&on>.5?.61:.80,lay)*step(.4,uDamp)*(1.-smoothstep(30.,60.,r)),graze=pow(1.-max(look.y,0.),3.);
  g*=1.-.16*uDamp;g=mix(g,g*(.66+.14*uNight),pool);g=mix(g,uGlow,(pool*.36+.05*uDamp)*graze);
 }
 g*=mix(1.,1.-.70*smoothstep(62.,100.,r),uNight);
 diffuseColor.rgb=g;`);
};
const ground=new THREE.Mesh(new THREE.CircleGeometry(900,72).rotateX(-PI/2),groundMat);ground.receiveShadow=true;still(ground);

// ---------- boundary ----------
const ropeMesh=new THREE.Mesh(new THREE.TorusGeometry(68.75,.085,8,220).rotateX(PI/2),new THREE.MeshLambertMaterial({color:'#f7f3ea'}));ropeMesh.position.y=.07;still(ropeMesh);
// A low cloth fence in the colours of your picture: crimson panels, thin white joints, slate rim.
const clothMat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
clothMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vU=uv;');
 s.fragmentShader='varying vec2 vU;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`
 float k=vU.x*72.,f=fract(k),id=floor(k),j=min(f,1.-f),aa=fwidth(k);
 vec3 col=mix(vec3(.29,.016,.036),vec3(.19,.010,.040),step(.5,hash(vec2(id,3.))));
 col*=.86+.25*vU.y;col=mix(vec3(.82,.78,.76),col,smoothstep(.012,.012+aa,j));
 diffuseColor.rgb=col;`);
};
const fence=new THREE.Mesh(new THREE.CylinderGeometry(73.2,73.2,1.05,180,1,true),clothMat);fence.position.y=.53;still(fence);villageParts.push(fence);
const rim=new THREE.Mesh(new THREE.TorusGeometry(73.2,.06,6,180).rotateX(PI/2),new THREE.MeshLambertMaterial({color:'#4b4d66'}));rim.position.y=1.08;still(rim);
// Sight screens: boards painted white for the red ball, covered in black for the white ball (see dressPitch).
const screenMat=new THREE.MeshLambertMaterial({color:'#ffffff'});
screenMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vB=position;');
 s.fragmentShader='varying vec3 vB;\n'+s.fragmentShader.replace('#include <color_fragment>',`float b=fract(vB.y*2.6),aa=fwidth(vB.y*2.6),up=abs(fract(vB.x/2.2)-.5)*2.2;diffuseColor.rgb*=mix(.80,1.,smoothstep(.04,.10+aa,b))*mix(.86,1.,smoothstep(.04,.08,up))*(.92+.08*smoothstep(-2.7,2.7,vB.y));`);
};
for(const z of [-1,1]){
 const s=new THREE.Mesh(new THREE.BoxGeometry(11,5.4,.25),screenMat);s.position.set(0,3.1,75.5*z);still(s);
 for(const x of [-4.6,0,4.6]){const l=new THREE.Mesh(new THREE.BoxGeometry(.14,3,.14),s.material);l.position.set(x,.6,75.8*z);still(l)}
}
