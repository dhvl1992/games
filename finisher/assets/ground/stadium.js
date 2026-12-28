"use strict";
// ---------- stands: rows of seats or a grass bank full of people, LED boards. The five grounds are in venues.js ----------
const standU={uSoftSeats:{value:0},uT:{value:0},uJump:{value:0},uNight:{value:0},uSeat:{value:[C('#1a264d'),C('#1a264d'),C('#1a264d'),C('#1a264d')]}};
const standMat=new THREE.MeshLambertMaterial();
standMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,standU);
 s.vertexShader='attribute vec3 info;varying vec3 vI;varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vS=uv;vI=info;');
 s.fragmentShader='varying vec3 vI;varying vec2 vS;uniform float uT,uJump,uNight,uSoftSeats;uniform vec3 uSeat[4];\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`
 // u: once round the ground. v: rows from the front. Each cell is one seat; most have a person in it.
 // info: grass bank or seats, how full it is, how dark it is under a roof
 vec2 g=vec2(vS.x*1500.,vS.y),cell=floor(g),f=fract(g);float k=hash(cell),fine=max(fwidth(g.x),fwidth(g.y));
 float bk=fract(floor(vS.x*44.)*.382+floor(vS.y/15.)*.47);vec3 seat=bk<.25?uSeat[0]:bk<.5?uSeat[1]:bk<.75?uSeat[2]:uSeat[3];
 seat=mix(seat,mix(vec3(.23,.36,.13),vec3(.17,.29,.10),vnoise(vec2(vS.x*260.,vS.y*.5))),vI.x);
 // On the small background texture individual, high-contrast seats shimmer.
 // Blend shirts by section in stadium coordinates so they stay put during a pan.
 vec3 c;
 if(uSoftSeats>.5){
  float warmth=vnoise(g*vec2(.86,.72)+3.);
  vec3 crowdTone=mix(vec3(.065,.11,.22),vec3(.43,.27,.16),warmth);
  c=mix(seat*.80,crowdTone,.39*vI.y)*(.68+.58*vnoise(g*.91));
 }else{
 vec3 shirt=.85*(k<.25?vec3(.10,.22,.55):k<.42?vec3(.85,.40,.12):k<.55?vec3(.92,.92,.88):k<.68?vec3(.18,.42,.78):k<.78?vec3(.70,.12,.16):k<.86?vec3(.95,.75,.25):vec3(.25,.25,.30));
 vec3 skin=vec3(.55,.36,.24)*(.75+.5*hash(cell+3.));float up=uJump*abs(sin(uT*7.+k*40.))*.35;
 float there=step(hash(cell+9.),vI.y*mix(1.,smoothstep(.30,.62,vnoise(vec2(vS.x*130.,vS.y*.35))),vI.x));
 float body=smoothstep(.36,.30,length((f-vec2(.5,.30+up))*vec2(1.,1.4))),head=smoothstep(.17,.12,length(f-vec2(.5,.70+up)));
 c=mix(seat*(.8+.2*f.y),shirt,body*there);c=mix(c,skin,head*there);
 // From far away single people blur together: specks of shirts that stay about two pixels big, thinner where fewer people sit.
 float full=mix(.52,.42,vI.x)*vI.y/.86;if(vI.x>.5)full*=smoothstep(.25,.7,vnoise(vec2(vS.x*130.,vS.y*.35)));
 float lod=max(0.,log2(max(fine,.01)*2.2)),l0=floor(lod);vec3 far=vec3(0.);
 for(int i=0;i<2;i++){float n=exp2(l0+float(i));vec2 q=floor(g/vec2(n,max(1.,n*.55)));float z=hash(q+n*3.1),z2=hash(q+n*5.7+2.);
  vec3 w=z<.24?vec3(.16,.28,.62):z<.38?vec3(.86,.42,.16):z<.60?vec3(.90,.89,.84):z<.74?vec3(.24,.46,.76):z<.84?vec3(.68,.14,.17):z<.92?vec3(.90,.70,.24):vec3(.26,.22,.24);
  vec3 one=mix(seat,w,smoothstep(full+.16,full-.16,z2)*.85+full*.12)*(.86+.28*z);far+=one*(i==0?1.-(lod-l0):lod-l0);}
 c=mix(c,far,smoothstep(.12,.40,fine));
 }
 float stair=abs(fract(vS.x*44.)-.5)*2.;c=mix(c,vec3(.52,.53,.56),smoothstep(.955,.97,stair)*.75*(1.-vI.x));c*=vI.z;c*=mix(.78,1.,uNight);
 c*=.82+.18*vnoise(vec2(vS.x*90.,vS.y*.2));
 diffuseColor.rgb=c;`);
};
// Join parts that carry seats (position, normal, uv, info).
function joinSeats(list){
 const g=new THREE.BufferGeometry(),idx=[];let base=0;for(const p of list){for(const i of p.index.array)idx.push(i+base);base+=p.attributes.position.count}
 for(const [k,from,s] of [['position','position',3],['normal','normal',3],['uv','uv',2],['info','color',3]]){const a=new Float32Array(base*s);let o=0;for(const p of list){a.set(p.attributes[from].array,o);o+=p.attributes[from].array.length}g.setAttribute(k,new THREE.BufferAttribute(a,s))}
 g.setIndex(idx);return g;
}
// Everything below goes round the pitch from bearing a0 to a1 (0 is behind the batter, PI behind the bowler).
const steps=(a0,a1)=>max(6,round(abs(a1-a0)/tau*220)),whole=(a0,a1)=>abs(a1-a0)>6.28;
// Rows of seats from r0,y0 up to r1,y1. y may be a function of the bearing.
const val=(y,a)=>typeof y==='function'?y(a):y;
const rows=(a0,a1,r0,r1,y0,y1,n,{bank=0,full=.86,dark=1}={})=>surf(steps(a0,a1),bank?6:4,(u,v)=>{const a=lerp(a0,a1,u),r=lerp(r0,val(r1,a),v);return [r*sin(a),lerp(val(y0,a),val(y1,a),v),r*cos(a)]},(u,v)=>[bank,full,lerp(1,dark,v)],{wrap:whole(a0,a1),uv:(u,v)=>[lerp(a0,a1,u)/tau+2,v*n],out:[0,-300,0]});
// A band: an upright or leaning wall, a floor or a roof, from (r0,y0) to (r1,y1).
const band=(a0,a1,r0,y0,r1,y1,col,{m=1,out=[0,-300,0]}={})=>{const c=typeof col==='string'?C(col).toArray():col;return surf(steps(a0,a1),m,(u,v)=>{const a=lerp(a0,a1,u),r=lerp(val(r0,a),val(r1,a),v);return [r*sin(a),lerp(val(y0,a),val(y1,a),v),r*cos(a)]},c,{wrap:whole(a0,a1),out})};
// The two ends of a stand, closed with a wall.
const ends=(a0,a1,line,col)=>[a0,a1].map(a=>surf(line.length-1,1,(u,v)=>{const [r,y]=line[round(u*(line.length-1))];return [r*sin(a),y*v,r*cos(a)]},C(col).toArray(),{wrap:false}));
// LED boards in front of the crowd, in place of the cloth fence.
const led=canvasMap(2048,64,(g,w,h)=>{
 const words=['FINISHER','  SIX!  ','FINAL THREE','  FOUR  ','DEFEND IT','  OUT!  '];
 for(let i=0;i<6;i++){const x=i*w/6,gr=g.createLinearGradient(x,0,x+w/6,0);gr.addColorStop(0,i%2?'#0b1a4a':'#c2131d');gr.addColorStop(1,i%2?'#13307a':'#ff4a2a');g.fillStyle=gr;g.fillRect(x,0,w/6,h);g.fillStyle='#fff';g.font='italic bold 40px Arial';g.textAlign='center';g.fillText(words[i],x+w/12,46)}
});
led.wrapS=THREE.RepeatWrapping;led.repeat.set(-16,1);
const stadiumBoards=new THREE.Mesh(new THREE.CylinderGeometry(73.2,73.2,.95,240,1,true),new THREE.MeshBasicMaterial({map:led,side:THREE.DoubleSide}));

stadiumBoards.position.y=.5;stadiumBoards.visible=false;still(stadiumBoards);
const lights=new THREE.InstancedMesh(new THREE.BoxGeometry(1.2,.25,.6),lampOn,72);lights.frustumCulled=false;lights.visible=false;scene.add(lights);
function cheerStands(){standU.uT.value=performance.now()*.001;standU.uJump.value=excite}
