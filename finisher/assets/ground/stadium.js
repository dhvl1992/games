"use strict";
// ---------- the stadium: tiered stands full of people, a lit facade, LED boards, a roof ----------
// The village ground and the stadium share the field. dressVenue() shows one or the other.
const standU={uT:{value:0},uJump:{value:0},uNight:{value:0}};
const standMat=new THREE.MeshLambertMaterial();
standMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,standU);
 s.vertexShader='varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vS=uv;');
 s.fragmentShader='varying vec2 vS;uniform float uT,uJump,uNight;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`
 // u: once round the ground. v: rows from the front. Each cell is one seat; most have a person in it.
 vec2 g=vec2(vS.x*1500.,vS.y),cell=floor(g),f=fract(g);float k=hash(cell),fine=max(fwidth(g.x),fwidth(g.y));
 vec3 seat=vec3(.10,.15,.30),shirt=.85*(k<.25?vec3(.10,.22,.55):k<.42?vec3(.85,.40,.12):k<.55?vec3(.92,.92,.88):k<.68?vec3(.18,.42,.78):k<.78?vec3(.70,.12,.16):k<.86?vec3(.95,.75,.25):vec3(.25,.25,.30));
 vec3 skin=vec3(.55,.36,.24)*(.75+.5*hash(cell+3.));float up=uJump*abs(sin(uT*7.+k*40.))*.35;
 float there=step(hash(cell+9.),.86);
 float body=smoothstep(.36,.30,length((f-vec2(.5,.30+up))*vec2(1.,1.4))),head=smoothstep(.17,.12,length(f-vec2(.5,.70+up)));
 vec3 c=mix(seat*(.8+.2*f.y),shirt,body*there);c=mix(c,skin,head*there);
 // From far away single people blur together, first into small groups of shirts, then into blocks between the stairs.
 vec3 avg=mix(seat,vec3(.45,.36,.32),.6),far=avg;
 for(int i=0;i<2;i++){float n=i==0?12.:4.;vec2 q=floor(g/vec2(n,n*.5));float z=hash(q+n);
  vec3 w=z<.22?vec3(.16,.26,.55):z<.40?vec3(.78,.42,.20):z<.56?vec3(.84,.82,.78):z<.70?vec3(.24,.42,.70):z<.82?vec3(.60,.18,.20):vec3(.22,.22,.28);
  far=mix(mix(far,w,i==0?.16:.24),far,smoothstep(.25,.8,fine/n*(i==0?1.:1.6)));}
 c=mix(c,far,smoothstep(.12,.40,fine));
 float stair=abs(fract(vS.x*44.)-.5)*2.;c=mix(c,vec3(.52,.53,.56),smoothstep(.955,.97,stair)*.75);c*=mix(.78,1.,uNight);
 c*=.82+.18*vnoise(vec2(vS.x*90.,vS.y*.2));
 diffuseColor.rgb=c;`);
};
const stadium=new THREE.Group();
(function build(){
 const N=240;
 // A sloped tier: radius r0 to r1, height y0 to y1, with "rows" rows of seats.
 const tier=(r0,r1,y0,y1,rows)=>surf(N,12,(u,v)=>{const a=tau*u,r=lerp(r0,r1,v),y=lerp(y0,y1,v);return [r*sin(a),y,r*cos(a)]},1,{uv:(u,v)=>[u,v*rows],out:[0,y0-50,0]});
 const lower=new THREE.Mesh(tier(77,98,1.4,14.5,30),standMat),upper=new THREE.Mesh(tier(101,121,17.5,34,26),standMat);
 // Walls: the front of each tier and the facade between them, with a red light band.
 const wallMat=new THREE.MeshLambertMaterial({vertexColors:true});
 const wall=(r,y0,y1,col)=>surf(N,4,(u,v)=>{const a=tau*u;return [r*sin(a),lerp(y0,y1,v),r*cos(a)]},col,{out:[0,-60,0]});
 const ring=(r0,r1,y,col)=>surf(N,1,(u,v)=>{const a=tau*u,r=lerp(r0,r1,v);return [r*sin(a),y,r*cos(a)]},col,{out:[0,y-40,0]});
 const navy=[.10,.13,.24];
 const walls=new THREE.Mesh(fuse([wall(77,0,1.4,navy),ring(98,101,14.5,navy),wall(101,14.5,17.5,(u,v)=>v>.35&&v<.6?[.95,.16,.18]:navy),wall(121,34,36.5,navy)]),wallMat);
 // The roof hangs over the top tier.
 const roof=new THREE.Mesh(surf(N,2,(u,v)=>{const a=tau*u,r=lerp(108,128,v),y=lerp(38.5,36.5,v);return [r*sin(a),y,r*cos(a)]},[.20,.22,.28],{out:[0,90,0]}),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
 const bulbs=new THREE.InstancedMesh(new THREE.BoxGeometry(1.2,.25,.6),lampOn,72);
 for(let i=0;i<72;i++){const a=tau*i/72;put.position.set(109*sin(a),38.2,109*cos(a));put.rotation.set(0,a,0);put.scale.setScalar(1);put.updateMatrix();bulbs.setMatrixAt(i,put.matrix)}
 stadium.add(lower,upper,walls,roof,bulbs);stadium.userData.bulbs=bulbs;
 // LED boards in front of the crowd, in place of the cloth fence.
 const led=canvasMap(2048,64,(g,w,h)=>{
  const words=['FINISHER','  SIX!  ','FINAL THREE','  FOUR  ','DEFEND IT','  OUT!  '];
  for(let i=0;i<6;i++){const x=i*w/6,gr=g.createLinearGradient(x,0,x+w/6,0);gr.addColorStop(0,i%2?'#0b1a4a':'#c2131d');gr.addColorStop(1,i%2?'#13307a':'#ff4a2a');g.fillStyle=gr;g.fillRect(x,0,w/6,h);g.fillStyle='#fff';g.font='italic bold 40px Arial';g.textAlign='center';g.fillText(words[i],x+w/12,46)}
 });
 led.wrapS=THREE.RepeatWrapping;led.repeat.set(-16,1);
 const boards=new THREE.Mesh(new THREE.CylinderGeometry(73.2,73.2,.95,240,1,true),new THREE.MeshBasicMaterial({map:led,side:THREE.DoubleSide}));boards.position.y=.5;stadium.add(boards);
 stadium.userData.boards=boards;
 for(const m of stadium.children){m.matrixAutoUpdate=false;m.updateMatrix();m.frustumCulled=false}
 stadium.visible=false;scene.add(stadium);
})();
const villageGreens=['#a3b98a','#98b07f','#8ba274','#6f8d60'],stadiumGreens=['#628f48','#56813f','#527a3e','#446634'];
function dressVenue(){
 const s=venue===1;stadium.visible=s;
 for(const m of villageParts)m.visible=!s;
 farHill.visible=nearHill.visible=!s;
 ['uA','uB','uOut','uShade'].forEach((k,i)=>groundU[k].value.set((s?stadiumGreens:villageGreens)[i]));groundU.uVenue.value=venue;
 // Floodlights stand on the roof; by day they are just grey frames.
 towers.scale.setScalar(s?1.45:1);towers.visible=s||dayTime>0;
 for(const t of towers.children)t.children.forEach(c=>{if(c.isSprite)c.visible=dayTime>0});
 stadium.userData.bulbs.visible=dayTime>0;lampOn.color.set(dayTime>0?'#ffffff':'#c6cad3');
 standU.uNight.value=dayTime===2?1:0;
 rimU.value.set(['#5a5246','#8a5a34','#5e6a86'][dayTime]).multiplyScalar(s?1.2:1);rimAll();
 stadium.userData.boards.material.color.set(dayTime===2?'#ffffff':'#d4d4d4');
}
const dressPitch0=dressPitch;dressPitch=function(){dressPitch0();dressVenue()};
function cheerStands(){standU.uT.value=performance.now()*.001;standU.uJump.value=excite}
