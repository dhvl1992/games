"use strict";
// ---------- cloth and skin are painted by position on the body, so edges are crisp ----------
// Soft random creases, like cloth pulled over a body.
const creaseGL=`
float ln(float d,float w,float f){return 1.-smoothstep(w-f,w+f,abs(d));}
float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float crease(vec3 p){float a=noise3(p),b=noise3(p*2.1+7.);return (1.-abs(a*2.-1.))*.75+(1.-abs(b*2.-1.))*.25;}
// The folds of shapes.js (foldAt), line by line.
float bp(float x,float w){x/=w;return exp(-x*x);}
float rg(float d,float w){return bp(d,w)-.62*bp(d+1.38*w,w*.72);}
float legFold(vec3 p,float a){float s=p.x<0.?-1.:1.,dx=a-.104,z=p.z,y=p.y,f=smoothstep(-.065,.065,z),q=y+s*.013+.18*dx+.004*sin(38.*dx+z*18.);
 return (.0042*rg(q-.75+.31*dx+.32*z,.018)*bp(dx+.047,.046)+.0062*rg(q-.615-.44*dx,.018)*bp(dx+.027,.056)+.0048*rg(q-.588+.38*dx,.013)*f+.0065*rg(q-.454-.35*dx,.019)
 +.0045*rg(q-.5+.4*dx,.015)*(1.-f)+.0045*rg(q-.224+.3*dx,.013)+.004*rg(q-.15-.4*dx,.014)-.005*bp(dx-.028-sin(y*11.)*.012,.013)*bp(y-.78,.19)*f+.0026*rg(dx+.02-.055*(y-.44),.014)*bp(y-.68,.22)*f
 -.0045*rg(y-.89-.38*a-.39*z,.015)*smoothstep(.015,.10,a)*smoothstep(0.,.05,z))*(y>.8?smoothstep(0.,.03,a):1.);}
float shirtFold(vec3 p,float a){float x=p.x,q=p.y+.009*sin(17.*x+2.)+.011*sin(p.z*24.);
 return (.007*rg(q-1.096-.17*x,.014)+.004*rg(q-1.136+.38*x,.016)*bp(x-.02,.12)+.0068*rg(q-1.19+.55*x,.016)*bp(x-.113,.085)+.006*rg(q-1.182-.60*x,.015)*bp(x+.115,.083)
 +.0055*rg(q-1.242+.12*x-.52*a,.011)*smoothstep(.048,.124,a)+.0036*rg(q-1.27-.69*a,.012)*smoothstep(.064,.14,a))*smoothstep(1.045,1.072,p.y)*(1.-smoothstep(.140,.167,a))*(1.-smoothstep(1.377,1.442,p.y));}
float sleeveFold(vec3 p,float a){float A=atan(p.y-1.43,p.z+.01);
 if(uSleeve>.5&&a>.36)return .0040*rg(a-.425+.045*cos(A),.016)*(.5+.5*sin(A+.4))+.0045*rg(a-.480-.040*sin(A),.015)*(.5+.5*sin(A+2.2))+.0034*rg(a-.565+.050*cos(A+1.),.019)*(.5+.5*sin(A+4.))+.0034*rg(a-.640-.020*sin(A+2.),.015)*(.5+.5*sin(A+5.4));
 return (.004*rg(a-.304+.037*sin(A+.51),.018)+.003*rg(a-.352+.018*cos(2.*A),.015)+.003*sin(4.*A-a*7.)*bp(a-.33,.06))*smoothstep(.177,.20,a)*(1.-smoothstep(.330,.358,a));}
float cr(float near,vec3 p){return near>.01?crease(p):0.;}
`;
const paintGL=`
 vec3 q=vRest;float ax=abs(q.x),aw=fwidth(ax)+.0008,ay=fwidth(q.y)+.0008;vec3 col=uPants;float fold=0.,skin=0.,near=1.-smoothstep(.0012,.0045,ay);
 if(ax>.17&&q.y>1.26){float sl=smoothstep(uSleeve-aw,uSleeve+aw,ax);col=mix(mix(uShirt,uSecond,uArm),uSkin,sl);
  float b=smoothstep(uSleeve-.030-aw,uSleeve-.030,ax)*(1.-sl);col=mix(col,uTrim,b);skin=sl;
  fold=(1.-sl)*cr(near,vec3(ax*9.+q.y*7.,q.y*13.,q.z*13.))*.013;}
 else if(q.y>WAIST){col=uShirt;float mark=0.,e=aw*1.5+.001,f=ay*1.5+.001;
  if(uPat==0)mark=smoothstep(.118,.118+e*2.,ax)*(1.-smoothstep(1.24,1.30,q.y));
  else if(uPat==1){float d=abs(q.y-1.275);mark=1.-smoothstep(.062,.062+f,d);col=mix(col,uTrim,(1.-smoothstep(.076,.076+f,d))*(1.-mark));}
  else if(uPat==2)mark=smoothstep(0.,f,q.y-1.350-ax*.10);
  else if(uPat==3)mark=smoothstep(.43,.47,abs(fract(q.x*19.+.5)-.5))*(1.-smoothstep(1.40,1.44,q.y));
  else if(uPat==4){float d=q.x*1.15+q.y,w=fract(d*9.5);mark=smoothstep(.0,.06,w)*(1.-smoothstep(.46,.52,w))*(1.-smoothstep(1.17,1.18,d))*smoothstep(.98,.99,d);}
  else if(uPat==5)mark=smoothstep(0.,e,ax-.094-.020*sin(q.y*17.));
  else if(uPat==6){float t=abs(fract(q.x*13.+sin(q.y*9.)*.25)-.5)*2.;mark=1.-smoothstep(0.,f*2.,q.y-1.058-.17*t*(.55+.45*sin(q.x*31.+1.)));}
  else{float d=abs(q.x*.95+q.y-1.205);mark=1.-smoothstep(.060,.060+f,d);}
  col=mix(col,uSecond,mark);
  if(q.y>1.26)col=mix(col,mix(uShirt,uSecond,uArm),smoothstep(.17-aw*2.,.17,ax));
  float neck=length(vec2(q.x,q.z+.008));
  float slope=neck-.060+(1.494-q.y)*1.23;float nw=fwidth(slope)+.0006;float up=step(1.455,q.y);col=mix(col,uTrim,(1.-smoothstep(.018-nw,.018+nw,slope))*up);col=mix(col,uSkin,(1.-smoothstep(-nw,nw,slope))*up);
  skin=(1.-smoothstep(-nw,nw,slope))*up;
  // Faint woven chevrons, and real creases: many at the waist and under the arms, few across the shoulders.
  float ch=abs(fract((q.y+abs(q.x)*.55)*17.)-.5);col*=1.+.05*smoothstep(.22,.28,ch)*near-.02;
  float diag=abs(q.x)+.94*(q.y-1.39);
  float weave=abs(fract((ax+q.y*.52)*31.)-.5);
  float jac=ln(weave-.26,.046,min(.35,aw*28.));
  col*=1.+near*(1.-skin)*(.093*jac-.034+.03*sin(1270.*q.y)*sin(1120.*q.x));
  float edge=ln(diag-.145,.002,e)*smoothstep(1.36,1.39,q.y);
  col*=1.-.16*edge*(1.-skin)*(1.-smoothstep(1.44,1.47,q.y));// the shoulder seam is only a stitched line
  float placket=step(0.,q.z)*smoothstep(1.37,1.376,q.y)*(1.-smoothstep(.012,.014,ax))*(1.-skin);
  col*=1.-.07*placket;
  col*=1.-.18*placket*ln(ax-.009,.0006,aw);
  float loose=.25+.9*(1.-smoothstep(1.055,1.19,q.y))+.55*smoothstep(.09,.17,ax)*smoothstep(1.10,1.25,q.y)*(1.-smoothstep(1.36,1.43,q.y));
  fold=cr(near,vec3(q.x*7.+q.y*5.,q.y*15.-ax*9.,q.z*7.))*.018*loose*(1.-skin);
  vec2 uv=vec2(.5-sign(-q.z)*q.x/.30,(q.y-1.06)/.36);
  if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.&&ax<.15){vec4 t=texture2D(uText,vec2(uv.x,uv.y*.5+(q.z<0.?.5:0.)));col=mix(col,t.rgb,t.a);}
  col*=mix(.55,1.,smoothstep(WAIST,WAIST+.014,q.y));// the shadow where the shirt goes in
 }else{float side=.150-.030*smoothstep(.93,1.03,q.y),st=smoothstep(side,side+aw*2.,ax);col=mix(uPants,uTrim2,st*step(abs(q.z+.004),.016));
  float kn=.35+exp(-pow((q.y-.53)/.10,2.))+.9*(1.-smoothstep(.10,.26,q.y))+.6*smoothstep(.78,.86,q.y);fold=cr(near,vec3(q.x*8.+q.y*3.,q.y*19.+ax*9.,q.z*9.))*.015*kn;
  // The waistband: gathered elastic with a seam below it, and the pleats that run down from it.
  float way=atan(q.x,q.z+.002),rib=sin(way*62.),onBand=smoothstep(1.005-ay,1.005+ay,q.y);
  fold+=near*(rib*.0032*onBand+sin(way*31.+1.)*.0045*(1.-onBand)*smoothstep(.90,1.0,q.y));
  col*=1.-near*.13*onBand*(.5-.5*rib);col*=1.-.45*ln(q.y-1.005,.0016,ay)*near-.08*onBand;
  // The fly, and a soft break above the shoe.
  if(q.z>0.)col*=1.-.22*near*ln(q.x-.006,.0012,aw)*smoothstep(.915,.93,q.y)*(1.-onBand);
  fold+=near*sin(q.y*150.+way*2.)*.0035*(1.-smoothstep(.13,.20,q.y));}
 fold*=near*max(smoothstep(.0,.03,abs(ax-.17)),1.-smoothstep(1.21,1.26,q.y))*max(smoothstep(.0,.025,abs(q.y-1.26)),1.-smoothstep(.14,.17,ax))*smoothstep(.0,.008,abs(q.y-WAIST));

 // The big folds can be seen from further away than the fine creases.
 float mid=1.-smoothstep(.007,.016,ay);
 if(mid>.01&&uFold>0.){float h=ax>.17&&q.y>1.26?sleeveFold(q,ax)*(1.-skin):q.y>WAIST?shirtFold(q,ax)*(1.-skin):legFold(q,ax);
  h*=mid*uFold;fold+=h;col*=1.+clamp(h*24.,-.28,.16);}
 if(ax>.39&&q.y>1.26)col*=1.-.23*bp(ax-uSleeve-.008,.016)*skin;// the shadow below the hem
 diffuseColor.rgb=col*mix(vColor,vec3(1.)-(vec3(1.)-vColor)*vec3(.72,.95,1.),skin);`;
const bumpGL=`
 {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(fold),hy=dFdy(fold);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
 vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}`;
// What is printed on a shirt, in millimetres: 300 wide and 360 high, the back above, the front below (see uv in paintGL). So letters keep their own shape.
function shirtText(name,num,front,ink,frontInk=ink){
 const k=document.createElement('canvas');k.width=448;k.height=896;const g=k.getContext('2d');g.scale(448/300,896/720);g.textAlign='center';g.lineJoin='round';
 // tall: height of the capitals. Long words are made narrower to fit. A thin edge keeps them readable where a stripe passes behind.
 const put=(t,x,y,tall,most,wide,edge,col)=>{g.font='bold 100px Bar';const w=g.measureText(t).width;if(!w)return;const s=tall/70;
  g.save();g.translate(x,y);g.scale(min(s*wide,most/w),s);g.lineWidth=edge/s;g.strokeStyle=col==='#ffffff'?'#15171d':'#ffffff';if(edge)g.strokeText(t,0,0);g.fillStyle=col;g.fillText(t,0,0);g.restore()};
 put(name.toUpperCase(),150,56,37,222,1.12,7,ink);put(num,150,264,178,190,1.12,13,ink);
 put(front,150,560,34,205,1.12,4,frontInk);
 g.save();g.translate(219,407);g.scale(1.25,1.45);g.strokeStyle=frontInk;g.lineWidth=1.7;
 g.beginPath();g.moveTo(-10,-9);g.lineTo(10,-9);g.lineTo(9,4);g.lineTo(0,12);g.lineTo(-9,4);g.closePath();g.stroke()
 g.fillStyle=frontInk;g.font='bold 11px Arial';g.fillText('XI',0,4)
 g.restore();
 const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
const foldU={value:1.6};// how deep the folds look
const skins=['#a66c49','#94603f','#bd8259','#845437','#d09a74'];
function clothes(kit,skinTone,text){
 const u={uShirt:{value:C(kit.shirt)},uTrim:{value:C(kit.trim)},uTrim2:{value:C(kit.stripe)},uPants:{value:C(kit.pants)},uSkin:{value:C(skinTone)},uSleeve:{value:kit.sleeve||.398},uSecond:{value:C(kit.second)},uArm:{value:kit.arm||0},uPat:{value:kit.pat||0},uFold:foldU,uText:{value:text}};
 const m=new THREE.MeshPhongMaterial({vertexColors:true,specular:'#3a2a20',shininess:22});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;');
  s.fragmentShader='#define WAIST 1.047\nvarying vec3 vRest;uniform vec3 uShirt,uTrim,uTrim2,uPants,uSkin,uSecond;uniform float uSleeve,uArm,uFold;uniform int uPat;uniform sampler2D uText;\n'+creaseGL+s.fragmentShader.replace('#include <color_fragment>',paintGL).replace('#include <specularmap_fragment>','float specularStrength=mix(.05,1.,skin);').replace('#include <normal_fragment_maps>',bumpGL)};
 m.customProgramCacheKey=()=>'cloth';return m;
}
function faceMat(skinTone,beard){
 const u={uSkin:{value:C(skinTone)},uMouth:{value:0},uBeard:{value:beard}},m=new THREE.MeshPhongMaterial({vertexColors:true,specular:'#2b1d16',shininess:22});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;');
  s.fragmentShader='varying vec3 vRest;uniform vec3 uSkin;uniform float uMouth,uBeard;\n'+creaseGL+'float el(vec2 p,vec2 r){float d=length(p/r);return 1.-smoothstep(1.-fwidth(d),1.+fwidth(d),d);}\n'+s.fragmentShader.replace('#include <color_fragment>',`
  vec3 q=vRest,col=uSkin;float ax=abs(q.x),gr=noise3(q*620.),gl=noise3(q*38.);
  col*=.95+.10*gl;col=mix(col,col*vec3(1.10,.86,.82),exp(-dot(vec2(ax-.045,q.y-1.640),vec2(ax-.045,q.y-1.640))/.0004)*.5);
  vec3 hair=vec3(.026,.017,.013);
  // Beard: along the jaw, up in front of the ear, thin and soft at its edges.
  float line=1.622+smoothstep(.040,.073,ax)*.020-smoothstep(.030,.0,ax)*.034,jaw=smoothstep(line+.015,line-.013,q.y+(gr-.5)*.006)*smoothstep(1.556,1.576,q.y)*smoothstep(-.016,.006,q.z);
  float burn=smoothstep(.056,.066,ax)*smoothstep(-.012,-.004,q.z)*(1.-smoothstep(.008,.020,q.z+(gr-.5)*.006))*smoothstep(1.618,1.634,q.y)*(1.-smoothstep(1.690,1.704,q.y));
  col=mix(col,hair*(.8+.6*gr),max(jaw*.92,burn*.85)*uBeard);
  if(q.z>.035){
   float mo=smoothstep(1.,.65,length(vec2((ax-.016)/.025,(q.y-1.6265+ax*.10)/.0070)));col=mix(col,hair*(.8+.6*gr),mo*uBeard*.9);
   vec2 e=vec2(ax-.031,q.y-1.6655);float sock=exp(-dot(e*vec2(44.,70.),e*vec2(44.,70.)));col*=1.-.38*sock;
   float lid=.0049-e.x*e.x*19.,eye=smoothstep(-.001,.0015,lid-abs(e.y+.0006));col=mix(col,vec3(.49,.45,.39)*(.65+.35*smoothstep(.0,.003,lid-abs(e.y))),eye);
   float ir=length(e-vec2(-.0006,.0003));col=mix(col,vec3(.075,.034,.016),eye*smoothstep(.0063,.0054,ir));col=mix(col,vec3(.006),eye*smoothstep(.0030,.0023,ir));
   col=mix(col,vec3(.85),eye*smoothstep(.0014,.0006,length(e-vec2(-.0024,.0022))));
   col=mix(col,vec3(.018,.011,.009),smoothstep(.0017,.0007,abs(e.y-lid+.0004))*(1.-smoothstep(.013,.017,abs(e.x))));
   col=mix(col,hair,smoothstep(1.,.55,length(vec2((ax-.033)/.0205,(q.y-1.6868+(ax-.030)*(ax-.030)*14.)/.0044))+(gr-.5)*.5)*.92);
   col*=1.-.12*exp(-pow(abs(e.y-lid-.003)*470.,2.))*(1.-smoothstep(.012,.020,abs(e.x)));
   float nose=length(vec2((ax-.009)/.004,(q.y-1.631)/.0027));
   col=mix(col,uSkin*.24,1.-smoothstep(.65,1.3,nose));
   col*=1.-.13*exp(-pow(abs(e.y+.010)*280.,2.))*exp(-pow(abs(e.x)*55.,2.));
   col*=1.-.08*exp(-pow(abs(ax-.040+(q.y-1.60)*.53)*205.,2.))*smoothstep(1.59,1.61,q.y)*(1.-smoothstep(1.61,1.64,q.y));
   float lip=smoothstep(1.,.75,length(vec2(q.x/.0235,(q.y-1.6105)/.0066)));col=mix(col,uSkin*vec3(.80,.56,.54),lip*(1.-uMouth));col=mix(col,vec3(.05,.015,.012),smoothstep(.0014,.0004,abs(q.y-1.6112))*(1.-smoothstep(.012,.023,ax))*(1.-uMouth));
   vec2 m=vec2(q.x,q.y-1.606);float open=el(m,vec2(.026,.004+.0165*uMouth))*step(.01,uMouth);col=mix(col,vec3(.085,.012,.014),open);
   col=mix(col,vec3(.86,.84,.80),open*smoothstep(1.606+.006*uMouth,1.608+.006*uMouth,q.y));
  }
  // Hair cut close at the sides: it grows out of the skin instead of starting at a line.
  float hl=q.y-1.662-clamp((q.z+.02)*1.1,-.075,.082)*.62,reach=mix(.026,.007,smoothstep(-.005,.045,q.z));
  col=mix(col,hair*(.8+.7*gr),smoothstep(-reach,.004,hl+(gr-.5)*.010)*(1.-smoothstep(.0775,.081,ax))*.94);
  col*=vec3(1.)-(vec3(1.)-vColor)*vec3(.72,.95,1.);
  float ear=length(vec2((ax-.083)/.007,(q.y-1.656)/.018));
  col*=1.-.27*(1.-smoothstep(.45,1.,ear))*smoothstep(-.012,.009,q.z);
  diffuseColor.rgb=col*(.97+.06*gr);`)};
 m.customProgramCacheKey=()=>'face';return m;
}
// Hair: fine strands that run back over the head and down the sides, with an uneven edge.
function hairLike(){
 const m=new THREE.MeshPhongMaterial({color:'#ffffff',vertexColors:true,specular:'#2a211b',shininess:16})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;')
  s.fragmentShader='varying vec3 vRest;\n'+creaseGL+s.fragmentShader.replace('#include <color_fragment>',`
  vec3 q=vRest;float fine=noise3(q*640.),side=smoothstep(.045,.070,abs(q.x));
  if(q.y-1.662-clamp((q.z+.02)*1.1,-.075,.082)*.62<.0035+.0085*fine)discard;
  float lock=mix(noise3(vec3(q.x*330.+q.z*50.,q.y*40.,q.z*38.)),noise3(vec3(q.x*40.,q.y*42.+q.z*60.,q.z*330.)),side);
  float tuft=mix(noise3(vec3(q.x*95.+q.z*22.,q.y*16.,q.z*17.)),noise3(vec3(q.x*20.,q.y*18.,q.z*95.)),side);
  diffuseColor.rgb=vec3(.023,.016,.013)*(.45+.95*lock+.75*tuft)*vColor;`)
 }
 m.customProgramCacheKey=()=>'hair';return m
}
const skinLike=col=>new THREE.MeshPhongMaterial({color:col,vertexColors:true,specular:'#2b1d16',shininess:22});
const flat=(col,rough=.6)=>new THREE.MeshStandardMaterial({color:col,vertexColors:true,roughness:rough,metalness:.02});
const white=(col)=>new THREE.MeshLambertMaterial({color:col,vertexColors:true}),padMat={bat:white('#f6f4ee')},gloveMat=white('#f6f4ee'),mittMat=white('#ffffff');
const steel=new THREE.MeshStandardMaterial({color:'#59616f',roughness:.32,metalness:.55,vertexColors:true}),trimMat=white('#ffffff'),badgeMat=new THREE.MeshPhongMaterial({vertexColors:true,specular:'#806030',shininess:40});
