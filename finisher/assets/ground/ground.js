"use strict";
// ---------- ground: everything on the grass is computed per pixel, so lines stay sharp at any distance ----------
const noiseGL=`
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const groundU={uA:{value:C('#a3b98a')},uB:{value:C('#98b07f')},uOut:{value:C('#8ba274')},uShade:{value:C('#6f8d60')},uPitch:{value:C('#d8d0a8')},uWorn:{value:C('#c4b285')},uGlow:{value:C('#bcd')},uKind:{value:0},uMow:{value:0},uShore:{value:0},uT:{value:0},uLot:{value:0},uNight:{value:0},uReal:{value:1}};
const groundMat=new THREE.MeshLambertMaterial();
groundMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,groundU);
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='varying vec3 vW;uniform vec3 uA,uB,uOut,uShade,uPitch,uWorn,uGlow;uniform int uKind,uMow,uShore;uniform float uT,uNight,uLot,uReal;\n'+noiseGL+`
float edge(float d,float w){float a=max(fwidth(d),.0015);return clamp((w-d)/a+.5,0.,1.)*min(1.,w*2.2/a);}
float bar(vec2 p,vec2 m,vec2 h){vec2 d=abs(p-m)-h;return max(d.x,d.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`
 float rise=0.;// how high the soil stands here, in metres
 vec2 p=vW.xz;float r=length(p),near=1.-smoothstep(6.,30.,length(vW-cameraPosition));
 float soft=vnoise(p*.055)*.6+vnoise(p*.21+7.)*.4,ray=sin(atan(p.x,p.y)*22.),band=uMow==1?smoothstep(-.2,.2,sin(p.x*.40)):uMow==2?.5+.25*(smoothstep(-.2,.2,sin((p.x+p.y)*.36))+smoothstep(-.2,.2,sin((p.x-p.y)*.36)))*2.-.5:uMow==3?mix(smoothstep(-.35,.35,sin(r*.62)),smoothstep(-.12,.12,ray),smoothstep(26.6,27.2,r)):smoothstep(-.35,.35,sin(r*.62));
 vec3 g=mix(uA,uB,band*.75);
 g=mix(g,uShade,smoothstep(.50,.95,soft)*.34);
 g=mix(g,uOut,smoothstep(70.,76.,r));
 g=mix(g,uShade,smoothstep(74.,130.,r)*.55);
 // Long soft shade from the trees on one side, as in late afternoon.
 float tree=smoothstep(.46,.66,vnoise(p*.075+vec2(3.,11.)))*smoothstep(28.,64.,dot(p,normalize(vec2(.75,-.66))));
 if(uMow==0&&uShore==0)g*=1.-.20*tree;
 float blade=vnoise(p*vec2(46.,17.))*.6+vnoise(p*vec2(19.,61.)+9.)*.4;
 g*=1.+near*(blade-.5)*.22+(vnoise(p*3.1)-.5)*.055;
 // How big one screen point is on the grass: fine detail shows only where it can be seen, also through a long lens.
 float px=max(max(fwidth(p.x),fwidth(p.y)*.6),.0008);
 // The square: older strips beside today's one, cut shorter and a little bleached, some more used than others.
 if(abs(p.x)<14.&&abs(p.y)<12.2){float s=p.x/3.05+.5,id=floor(s),f=abs(fract(s)-.5)*2.,ends=1.-smoothstep(11.0,11.7,abs(p.y)+(vnoise(p*1.7)-.5)*.5),old=step(.5,abs(id))*step(abs(id),4.)*ends;
  float used=hash(vec2(id,7.)),worn=old*(1.-smoothstep(.86,1.02,f+(vnoise(p*3.)-.5)*.10))*(.12+.34*used)*(.72+.56*vnoise(p*vec2(1.6,.45)+id*5.));
  worn+=old*used*.30*(1.-smoothstep(.3,1.5,length((vec2(abs(fract(s)-.5)*3.05,abs(p.y))-vec2(.35,8.8))*vec2(1.2,.9))+(vnoise(p*4.)-.5)));
  g=mix(g,mix(uPitch,uA,.42)*.92,clamp(worn,0.,.7));}
 // Red earth: bare all around the pitch in the village; in a stadium the grass comes up to the strip and only its edge is dusty.
 if(uKind==3){float bare=uMow==0&&uShore==0?1.-smoothstep(13.,25.,length(p*vec2(1.25,.82))+(vnoise(p*.35)-.5)*9.):(1.-smoothstep(1.5,3.1,abs(p.x)+(vnoise(p*1.3)-.5)*1.3))*(1.-smoothstep(11.2,14.,abs(p.y)+(vnoise(p*.9)-.5)*2.))*.62;vec3 earth=uWorn*(.80+.26*vnoise(p*.8)+near*(vnoise(p*38.)-.5)*.14);g=mix(g,earth,bare*.93);}
 if(uKind==4)g=mix(g,uPitch*.80,smoothstep(.55,.78,vnoise(p*.42+5.))*(1.-smoothstep(6.,17.,r))*.35);
 // The strip. Its edge is where the mower stopped: soft and a bit ragged, not cut with a knife.
 float strip=bar(p,vec2(0.),vec2(1.52,11.1)),fray=(vnoise(p*vec2(5.,1.3))-.5)*.07+(vnoise(p*vec2(38.,16.))-.5)*.10*(1.-smoothstep(.01,.05,px));
 float on=1.-smoothstep(-.10,.07,strip+fray);
 vec3 clay=uPitch;
 if(on>0.){
  // Rolled lengthwise again and again: long pale and dark lanes, dry roots pressed flat, specks of soil.
  float lane=vnoise(vec2(p.x*3.4,p.y*.10))*.6+vnoise(vec2(p.x*9.,p.y*.22)+4.)*.4,cloud=vnoise(p*vec2(1.5,.55)+3.)*.62+vnoise(p*vec2(4.6,2.3)+8.)*.38;
  float s1=1.-smoothstep(.010,.035,px),s2=1.-smoothstep(.003,.012,px),s3=1.-smoothstep(.0012,.005,px);
  float root=(vnoise(p*vec2(34.,11.))-.5)*s1*.55+(vnoise(p*vec2(120.,38.)+3.)-.5)*s2*.8+(vnoise(p*vec2(290.,130.))-.5)*s3*.5,grain=(vnoise(p*21.)-.5)*s1*.5+(vnoise(p*74.)-.5)*s2*.8;
  float lanes=uKind==5?.20:uKind==1?.10:uKind==3?.06:.13;
  clay*=1.+(lane-.5)*lanes+(cloud-.5)*.12+(uKind==3?grain*.20:root*(uKind==0?.34:.20)+grain*.07);
  // Studs: where batters stand and bowlers land the top breaks. Dark ragged scuffs, pale crumbs beside them.
  vec2 e=vec2(p.x,abs(p.y)-8.72);float zone=max(exp(-dot(e*vec2(1.15,1.9),e*vec2(1.15,1.9))),.75*exp(-dot((e-vec2(0.,1.55))*vec2(.95,1.5),(e-vec2(0.,1.55))*vec2(.95,1.5))));
  zone=max(zone,.62*exp(-dot((vec2(abs(p.x)-.62,e.y+1.2))*vec2(3.2,.75),(vec2(abs(p.x)-.62,e.y+1.2))*vec2(3.2,.75))));// the bowlers' way through, beside the danger area
  float use=uKind==0?.45:uKind==1?.50:uKind==2?.95:uKind==3?1.:uKind==4?1.:.42,rag=vnoise(p*vec2(3.1,5.4)+17.+uLot)*.55+vnoise(p*vec2(8.5,13.)+2.)*.30+vnoise(p*vec2(27.,33.))*.15;
  float cut=smoothstep(.0,.11+px*2.,zone*use*.52-(1.-rag)*.66+.13);
  clay=mix(clay,uWorn,clamp(zone*use*.75,0.,.6)*(.6+.8*cloud));
  if(uKind==0){// a thick mat of short live grass, straw showing where the ball and the roller have been
   float straw=smoothstep(.35,.75,lane*.45+cloud*.55),tuft=vnoise(p*vec2(6.,2.6)+31.);
   vec3 mat=mix(uA*vec3(.86,.90,.80),uPitch,.42+.34*straw);mat*=1.+root*.42+(tuft-.5)*.10;clay=mix(clay,mat,.86-.45*zone);}
  else if(uKind==1)clay=mix(clay,mix(clay,uA,.45),smoothstep(.62,.86,cloud)*.18);
  else if(uKind==4)clay=mix(clay,mix(uPitch,uA,.40),smoothstep(.58,.82,vnoise(p*vec2(1.9,.8)+40.))*.30);
  if(uKind==2||uKind==4||uKind==5){// cracks: long crooked ones along the pitch, short ones that branch off across it; open here, closed there
   float wide=uKind==2?.0115:uKind==4?.0065:.0038,open=uKind==2?.34:uKind==4?.50:.46,all=0.;
   for(int i=0;i<2;i++){vec2 q=i==0?p:p.yx+31.;float lot=i==0?.74:1.15,id=floor(q.x/lot);
    for(int j=-1;j<=1;j++){float c=id+float(j),z=hash(vec2(c+uLot,float(i)+3.)),s=q.y;
     float there=smoothstep(open,open+.13,vnoise(vec2(s*(i==0?.42:.95)+z*30.,c*4.7+float(i)*11.)));if(there<=0.)continue;
     float mid=(c+.25+.5*z)*lot+(vnoise(vec2(s*(i==0?.55:1.1)+z*9.,c*7.3))-.5)*.62+(vnoise(vec2(s*2.7+z*9.,c*3.1+9.))-.5)*(i==0?.20:.30)+(vnoise(vec2(s*9.5,c*5.7+z*9.))-.5)*.060+(vnoise(vec2(s*31.,c*2.3))-.5)*.016;
     float w=wide*(i==0?1.:.62)*there*(.40+1.2*vnoise(vec2(s*2.6,c)));
     all=max(all,(1.-smoothstep(w*.5,w+px*1.0,abs(q.x-mid)*.86))*min(1.,w*3.2/px)*there);}}
   clay=mix(clay,uWorn*vec3(.36,.33,.31),all*(uKind==2?.90:uKind==4?.66:.45));rise-=all*(uKind==2?.007:.004);}
  if(uKind==3){// the top has gone to powder: pale loose dust, crumbs with their own small shadow, bare darker soil between
   float loose=vnoise(p*vec2(2.4,1.3)+12.)*.5+vnoise(p*vec2(8.,5.))*.3+vnoise(p*24.)*.2;
   clay=mix(clay,uWorn,(1.-smoothstep(.28,.60,loose))*.34);clay=mix(clay,uPitch*1.20,smoothstep(.50,.74,loose)*.60);
   float c1=vnoise(p*64.)*.6+vnoise(p*131.+5.)*.4,c2=vnoise(p*64.+vec2(.4,-.4))*.6+vnoise(p*131.+vec2(5.5,4.5))*.4;clay*=1.+(c1-c2)*.55*s2;clay=mix(clay,uWorn*.62,smoothstep(.70,.80,vnoise(p*vec2(17.,14.)+6.))*.40*s1);}
  clay=mix(clay,uWorn*(uKind==3?.74:.52),cut*(uKind==0?.38:.58));
 }
 if(on>0.&&near>.01)rise+=near*on*(1.-smoothstep(.004,.016,px))*((vnoise(p*vec2(70.,55.))-.5)*.0022+(vnoise(p*vec2(23.,14.)+6.)-.5)*.0040);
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
 // Chalk, rubbed thin where people walk.
 float rub=smoothstep(.42,.80,vnoise(p*vec2(9.,11.)+3.)*.6+vnoise(p*31.)*.4)*(1.-smoothstep(.004,.03,px)*.5)*step(r,14.);
 g=mix(g,vec3(.93,.93,.88),w*(.95-.38*rub));
 // The sea or a harbour outside the ground: sand, surf, then deeper and deeper water with small waves.
 if(uShore>0&&r>104.){
  float side=p.y/r,edge=(uShore==1?mix(900.,140.,smoothstep(-.45,.30,side)):mix(900.,112.,smoothstep(.30,.62,side)))+(vnoise(p*.021+4.)-.5)*(uShore==1?34.:10.),d=r-edge;
  g=mix(g,vec3(.70,.58,.38)*(.93+.14*vnoise(p*.7)),smoothstep(-13.,-9.,d)*(uShore==1?1.:.0));
  if(d>-2.){
   float far=smoothstep(120.,500.,length(vW-cameraPosition)),w1=vnoise(p*vec2(.11,.23)+uT*.45),w2=vnoise(p*vec2(.45,.8)-uT*.8);
   vec3 water=mix(uShore==1?vec3(.045,.40,.42):vec3(.035,.20,.33),uShore==1?vec3(.012,.135,.30):vec3(.014,.09,.21),smoothstep(0.,uShore==1?150.:60.,d+30.*(vnoise(p*.03)-.5)));
   water*=.80+.40*mix(w1*.6+w2*.4,.5,far*.7);water=mix(water,uGlow,(.10+.30*far)*smoothstep(.35,.75,w1*.55+w2*.45+far*.2));
   float roll=sin(d*.20-uT*.55+3.*vnoise(p*.035)),foam=uShore==1?smoothstep(.80,.97,roll+.35*(vnoise(p*.35)-.5))*(1.-smoothstep(20.,85.,d))*smoothstep(.30,.55,vnoise(p*.05+2.)):0.;
   foam=max(foam,(1.-smoothstep(.3,2.6,abs(d-1.4-sin(uT*.5)*.9)))*(uShore==1?.95:.35));
   g=mix(g,mix(water,vec3(.90,.94,.94),foam*(.65+.35*vnoise(p*1.3))),smoothstep(-2.,0.,d));
   g*=1.-.55*uNight;}
 }
 if(uShore==0||r<112.)g*=mix(1.,1.-.70*smoothstep(62.,100.,r),uNight);
 diffuseColor.rgb=g;`)
 // Cracks and crumbs have a sunny side and a dark side.
 .replace('#include <emissivemap_fragment>',`if(uReal>.5&&near>.01){vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition),g1=cross(gy,normal),g2=cross(normal,gx);float gd=dot(gx,g1);vec3 tilt=sign(gd)*(dFdx(rise)*g1+dFdy(rise)*g2)/max(abs(gd),1e-9);tilt*=min(1.,.9/max(length(tilt),1e-4));normal=normalize(normal-tilt*near);}
#include <emissivemap_fragment>`);
};
const ground=new THREE.Mesh(new THREE.CircleGeometry(1180,96).rotateX(-PI/2),groundMat);ground.receiveShadow=true;still(ground);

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
