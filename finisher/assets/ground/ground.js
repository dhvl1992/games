"use strict";
// ---------- ground: everything on the grass is computed per pixel, so lines stay sharp at any distance ----------
const noiseGL=`
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const groundU={uA:{value:C('#a3b98a')},uB:{value:C('#98b07f')},uOut:{value:C('#8ba274')},uShade:{value:C('#6f8d60')},uPitch:{value:C('#d8d0a8')},uWorn:{value:C('#c4b285')}};
const groundMat=new THREE.MeshLambertMaterial();
groundMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,groundU);
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='varying vec3 vW;uniform vec3 uA,uB,uOut,uShade,uPitch,uWorn;\n'+noiseGL+`
float edge(float d,float w){float a=max(fwidth(d),.0015);return clamp((w-d)/a+.5,0.,1.)*min(1.,w*2.2/a);}
float bar(vec2 p,vec2 m,vec2 h){vec2 d=abs(p-m)-h;return max(d.x,d.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 p=vW.xz;float r=length(p),near=1.-smoothstep(6.,30.,length(vW-cameraPosition));
 float soft=vnoise(p*.055)*.6+vnoise(p*.21+7.)*.4,band=smoothstep(-.35,.35,sin(r*.62));
 vec3 g=mix(uA,uB,band*.75);
 g=mix(g,uShade,smoothstep(.50,.95,soft)*.34);
 g=mix(g,uOut,smoothstep(70.,76.,r));
 g=mix(g,uShade,smoothstep(74.,130.,r)*.55);
 // Long soft shade from the trees on one side, as in late afternoon.
 float tree=smoothstep(.46,.66,vnoise(p*.075+vec2(3.,11.)))*smoothstep(28.,64.,dot(p,normalize(vec2(.75,-.66))));
 g*=1.-.20*tree;
 float blade=vnoise(p*vec2(46.,17.))*.6+vnoise(p*vec2(19.,61.)+9.)*.4;
 g*=1.+near*(blade-.5)*.22+(vnoise(p*3.1)-.5)*.055;
 // The strip and the worn landing spots.
 float strip=bar(p,vec2(0.),vec2(1.52,11.1)),fray=(vnoise(p*9.)-.5)*.035;
 float on=1.-smoothstep(-.03,.05,strip+fray);
 vec3 clay=uPitch*(1.+(vnoise(p*vec2(5.,1.3))-.5)*.10+near*(vnoise(p*55.)-.5)*.08);
 float foot=max(1.-smoothstep(.1,1.25,length((abs(p)-vec2(.55,8.7))*vec2(1.5,.8))),0.);
 clay=mix(clay,uWorn,foot*.55*(.6+.6*vnoise(p*4.)));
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
const fence=new THREE.Mesh(new THREE.CylinderGeometry(73.2,73.2,1.05,180,1,true),clothMat);fence.position.y=.53;still(fence);
const rim=new THREE.Mesh(new THREE.TorusGeometry(73.2,.06,6,180).rotateX(PI/2),new THREE.MeshLambertMaterial({color:'#4b4d66'}));rim.position.y=1.08;still(rim);
for(const z of [-1,1]){
 const s=new THREE.Mesh(new THREE.BoxGeometry(11,5.4,.25),new THREE.MeshLambertMaterial({color:'#44475f'}));s.position.set(0,3.1,75.5*z);still(s);
 for(const x of [-4.6,0,4.6]){const l=new THREE.Mesh(new THREE.BoxGeometry(.14,3,.14),s.material);l.position.set(x,.6,75.8*z);still(l)}
}
