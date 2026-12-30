"use strict";
// ---------- the end of a league: the cup, or the long walk back ----------
// Won: the team on its podium, the captain lifts the cup, a flash, sparks and smoke, a wall of paper, faces, and fireworks after dark.
// Lost in the semi-final or the final: the men walk off in slow motion. One thanks the crowd, one hides his face, one has his arms folded.
// Who stands where and what they do was studied in footage of real matches. The steps are the recorded sad walk (feelings.js).
let trophy=null,paper=null,podium=null,glow=null,smoke=null;
// How polished gold looks from every side, painted once: a bright sky above, a dark band, light from the grass below.
const goldBall=()=>canvasMap(128,128,(g,w,h)=>{
 const a=g.createLinearGradient(0,0,0,h);[[0,'#fff6cf'],[.20,'#ffe08a'],[.40,'#f0b02e'],[.52,'#7a4708'],[.60,'#b8760f'],[.80,'#f6c348'],[1,'#8a5a12']].forEach(q=>a.addColorStop(...q));g.fillStyle=a;g.fillRect(0,0,w,h);
 for(const [x,y,r,v] of [[.33,.24,.20,1],[.74,.30,.10,.8],[.60,.78,.13,.35]]){const b=g.createRadialGradient(x*w,y*h,0,x*w,y*h,r*w);b.addColorStop(0,'rgba(255,255,240,'+v+')');b.addColorStop(1,'rgba(255,255,240,0)');g.fillStyle=b;g.fillRect(0,0,w,h)}
});
// Our own cup: a tall bowl on a stem, two handles, a dark foot.
function makeCup(){
 const g=new THREE.Group(),gold=new THREE.MeshMatcapMaterial({matcap:goldBall(),side:THREE.DoubleSide}),dark=new THREE.MeshStandardMaterial({color:'#2a1c18',roughness:.45});
 const line=[[.001,.10],[.085,.10],[.088,.118],[.040,.135],[.022,.17],[.020,.215],[.034,.235],[.022,.255],[.030,.285],[.075,.325],[.112,.395],[.130,.475],[.138,.545],[.150,.560],[.146,.566],[.128,.550],[.118,.475],[.098,.40],[.05,.335],[.001,.32]].map(p=>new THREE.Vector2(...p));
 g.add(new THREE.Mesh(new THREE.LatheGeometry(line,40),gold));
 for(const s of [-1,1]){const arc=new THREE.CatmullRomCurve3([[.10,.36],[.17,.36],[.222,.42],[.224,.49],[.185,.535],[.135,.525]].map(([x,y])=>new V(s*x,y,0)));g.add(new THREE.Mesh(new THREE.TubeGeometry(arc,24,.0115,8),gold))}
 const foot=new THREE.Mesh(new THREE.CylinderGeometry(.098,.112,.10,32),dark);foot.position.y=.05;g.add(foot);const band=new THREE.Mesh(new THREE.CylinderGeometry(.1075,.1085,.028,32),gold);band.position.y=.055;g.add(band);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scale.setScalar(.82);g.visible=false;scene.add(g);return g;
}
// Paper in the colours of the kit: first thrown up, then it comes down like snow for as long as the picture lasts.
const papers=1500;
function makePaper(){
 const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.070,.100),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),papers);m.frustumCulled=false;m.visible=false;scene.add(m);
 m.bits=Array.from({length:papers},()=>({x:between(-5.2,5.2),z:between(-3.2,3.4),late:Math.random()*1.5,top:between(3.4,7.6),turn:between(2,7),lean:Math.random()*tau,fall:between(.85,1.55)}));return m;
}
function blowPaper(t){
 paper.visible=t>0;if(t<=0)return;
 paper.bits.forEach((b,i)=>{
  const u=t-b.late;if(u<=0){put.scale.setScalar(0);put.updateMatrix();paper.setMatrixAt(i,put.matrix);return}
  const rise=1-Math.exp(-2.4*u),down=b.fall*max(0,u-.8),y=1.2+(b.top-1.2)*rise-down%7.4,lands=y<.03;
  filmAt(b.x*(.35+.65*rise)+.25*sin(u*2.2+b.lean),b.z*(.3+.7*rise)-.6+.2*sin(u*1.7+b.lean*2),put.position);put.position.y=max(.02,y+(y<0?7.4:0));
  put.rotation.set(b.lean+u*b.turn,b.lean*3,u*b.turn*.6);put.scale.setScalar(1);put.updateMatrix();paper.setMatrixAt(i,put.matrix);
 });paper.instanceMatrix.needsUpdate=true;
}
// The stage: two steps, a wall behind in the colours of the kit, and the board in front.
function makePodium(){
 const g=new THREE.Group(),dark=new THREE.MeshLambertMaterial({color:'#15171f'}),box=(w,h,d,x,y,z,m=dark)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b);return b};
 box(7.4,.30,3.5,0,.15,-.35);box(7.4,.34,1.15,0,.47,-1.5);
 const word=canvasMap(2048,256,(c2,w,h)=>{c2.fillStyle='#12141c';c2.fillRect(0,0,w,h);c2.fillStyle='#ffffff';c2.font='italic 236px Sport, Arial';c2.textAlign='center';c2.textBaseline='middle';c2.fillText('CHAMPIONS',w/2,h/2+10)});
 const front=new THREE.Mesh(new THREE.PlaneGeometry(7.2,.90),new THREE.MeshBasicMaterial({map:word}));front.position.set(0,.45,1.66);g.add(front);box(7.3,.92,.10,0,.45,1.60);
 g.wall=new THREE.Mesh(new THREE.PlaneGeometry(8.2,3.3),new THREE.MeshBasicMaterial());g.wall.position.set(0,1.95,-2.35);g.add(g.wall);box(8.3,3.4,.12,0,1.95,-2.44);
 g.visible=false;scene.add(g);return g;
}
function paintPodium(){
 const k=kits.bowl;podium.wall.material.map?.dispose();
 podium.wall.material.map=canvasMap(1024,412,(c2,w,h)=>{const a=c2.createLinearGradient(0,0,w,h);a.addColorStop(0,k.shirt);a.addColorStop(1,k.pants);c2.fillStyle=a;c2.fillRect(0,0,w,h);
  [[.10,.9,.62,k.second],[.92,.05,.55,k.second],[.52,1.1,.5,'#ffd25e'],[.16,.0,.30,'#ffffff'],[.86,.98,.28,k.shirt]].forEach(([x,y,q,col],i)=>{c2.globalAlpha=.55;c2.lineWidth=h*(.16-.02*i);c2.strokeStyle=col;c2.beginPath();c2.arc(x*w,y*h,q*h,0,tau);c2.stroke()});c2.globalAlpha=1});
 podium.wall.material.needsUpdate=true;
 for(let i=0;i<papers;i++)paper.setColorAt(i,C([k.shirt,k.second,'#ffd25e','#ffffff','#f3b9d6','#ffffff'][i%6]));paper.instanceColor.needsUpdate=true;
}
// Points of light: the jets behind the stage and the fireworks. Every spark knows its own path, so nothing has to be remembered. Five points in a row, each a moment later and fainter, make the glowing tail.
const tail=5,sparks=640*tail,softDot=()=>canvasMap(64,64,(g,w)=>{const a=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);a.addColorStop(0,'rgba(255,255,255,1)');a.addColorStop(.25,'rgba(255,255,255,.75)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,w,w)});
function makeGlow(){
 const g=new THREE.BufferGeometry();for(const k of ['position','color'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(sparks*3),3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({size:.2,map:softDot(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,fog:false}));p.frustumCulled=false;p.visible=false;scene.add(p);
 p.own=Array.from({length:sparks/tail},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);return p;
}
function setSpark(i,v,r,g,b){const a=glow.geometry.attributes;a.position.setXYZ(i,v.x,v.y,v.z);a.color.setXYZ(i,r,g,b)}
function drawJets(t){
 glow.visible=t>0&&t<4.6;if(!glow.visible)return;glow.material.size=.15;
 const v=filmV4,power=clamp(t/.12)*(1-ease(clamp((t-2.5)/1.1)));
 for(let i=0;i<sparks;i++){
  const n=floor(i/tail),e=i%tail,[a,b,q,w]=glow.own[n],life=.75+.55*b,u0=(t+a*life)%life,u=max(0,u0-e*.011),on=(t-u0>0&&t-u0<3.1?power+.25:0)*(1-e/tail),jet=n%6-2.5,h=(11.5+4.5*q)*u-6.6*u*u,f=(1-u/life)**1.4*on;
  filmAt(jet*1.45+(w-.5)*.75*u,-2.9+(b-.5)*.6*u,v);v.y=.3+max(0,h);setSpark(i,v,2.2*f,1.5*f,.62*f);
 }
 glow.geometry.attributes.position.needsUpdate=glow.geometry.attributes.color.needsUpdate=true;
}
const shells=7;
function drawFireworks(t){
 glow.visible=t>0;if(t<=0)return;glow.material.size=1.25;const v=filmV4,each=floor(sparks/tail/shells);
 for(let i=0;i<sparks;i++){
  const n=floor(i/tail),d=i%tail,s=min(shells-1,floor(n/each)),[a,b,q,w]=glow.own[n],[r1,r2,r3]=glow.own[s*7+3],at=s*.44,u=t-at,x=[0,-23,21,-9,27,-28,8][s]+(r1-.5)*6,top=[62,50,56,76,45,66,54][s]+r2*5,z=-80-r3*10,tint=[[1,.16,.10],[1,.62,.12],[.18,.42,1],[.16,1,.34],[1,.20,.62]][s%5];let f=0;
  if(u<0)v.set(0,-50,0);
  else if(u<.55){const k=u/.55,trail=k-.07*q-.02*d;filmAt(x+.4*(w-.5),z,v);v.y=max(0,top*(1-(1-trail)**2));f=trail>0&&n%3===0?1.1:0}
  else{const e=max(0,u-.55-d*.055*clamp((u-.55)*3)),th=tau*a,ph=Math.acos(2*b-1),R=(q>.42?19:11*q/.42+3)*(1-Math.exp(-2.3*e));filmAt(x+R*sin(ph)*cos(th),z+R*sin(ph)*sin(th),v);v.y=top+R*cos(ph)-2.1*e*e;f=2.3*Math.exp(-.85*e)*(.7+.3*sin(e*31+w*40))*(1-d/tail)**1.3}
  setSpark(i,v,tint[0]*f,tint[1]*f,tint[2]*f);
 }
 glow.geometry.attributes.position.needsUpdate=glow.geometry.attributes.color.needsUpdate=true;
}
// White smoke from the jets: soft clouds that rise, spread and fade.
function makeSmoke(){const map=softDot();return Array.from({length:22},(q,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,color:'#f4eef0',transparent:true,opacity:0,depthWrite:false,fog:false}));m.own=[(i%6-2.5)*1.45+between(-.5,.5),between(0,1.1),between(.8,1.5),between(-.3,.3)];m.visible=false;scene.add(m);return m})}
function drawSmoke(t){for(const m of smoke){const [x,late,up,side]=m.own,u=t-late;m.visible=u>0&&u<6.5;if(!m.visible)continue;filmAt(x+side*u,-3.0,m.position);m.position.y=1.2+3.4*(1-Math.exp(-up*u))+.25*u;m.scale.setScalar(2.2+1.25*u);m.material.opacity=.50*clamp(u/.35)*(1-clamp((u-1.6)/4.6))}}
// A place on the ground: to his right, and ahead of him, for a man who looks along "way".
const filmO=new V();let filmWay=0;
const filmAt=(x,z,out)=>{const s=sin(filmWay),c=cos(filmWay);return out.set(filmO.x+s*z+c*x,0,filmO.z+c*z-s*x)};
// The man who wears your name is the captain. If nobody does, it is the bowler of the last ball.
function captainFig(){const you=board.you.id,rest=bowlers.filter(b=>b!==(bowlers[active]||bowlers[2]));return bowlers[active]?.id===you?bowler:rest[0]?.id===you?field[0]:rest[1]?.id===you?field[1]:spareMan?.id===you?field[2]:bowler}
function planCupFilm(won){
 trophy??=makeCup();
 if(won){paper??=makePaper();podium??=makePodium();glow??=makeGlow();smoke??=makeSmoke();paintPodium()}
 const cap=captainFig(),men=[cap,...[bowler,field[0],field[1],field[2],keeper,...field.slice(3)].filter(p=>p!==cap)],stand=Math.random()<.5?3.56:5;
 filmO.set(sin(stand)*(won?47:44),0,cos(stand)*(won?47:44));filmWay=won?stand+PI:stand+PI-.42;
 for(const p of men){p.slot=null;p.act=null;p.party=true;p.fresh=p.snap=true;p.stepAt=Math.random()}
 wonFilm.length=dayTime===2?wonLength:skyAt;
 party={men,big:true,film:won?wonFilm:lostFilm,won,stand,length:won?wonFilm.length:lostFilm.length};return party;
}
function endCupFilm(){for(const p of players)p.fig.root.position.y=0;for(const o of [trophy,paper,podium,glow,...(smoke||[])])if(o)o.visible=false}

// ---------- won ----------
// [to the side, ahead, height of his step, how he is glad, his own beat]. The captain is the first. The front row is down on one knee.
const winners=[[0,-.05,.30,'cup',0],[-.72,-.10,.30,'point',1.9],[.74,-.12,.30,'fists',2.05],[-1.95,.80,.30,'knee',2.1],[1.92,.78,.30,'knee',2.3],[-.66,.86,.30,'knee',2.2],[-1.62,-.20,.30,'jump',2.0],[.68,.88,.30,'knee',1.95],[1.66,-.22,.30,'jump',2.15],[-.95,-1.35,.64,'fists',2.25],[.98,-1.36,.64,'jump',2.1]];
const liftAt=2.5,bangAt=2.95,wideAt=4.7,signAt=6.6,heroAt=11.0,skyAt=15.0,wonLength=18.8;
const wonFilm={length:wonLength,
 // Time runs slower while the paper falls, and at half speed close to the cup.
 clock:t=>t<signAt?t:t<heroAt?signAt+(t-signAt)*.72:signAt+(heroAt-signAt)*.72+(t-heroAt)*.5,
 move(t){party.men.forEach((p,i)=>{p.hidden=false;p.moving=false;filmAt(winners[i][0],winners[i][1],p.position)})},
 pose(p,T,dt){
  const t=this.clock(T),i=party.men.indexOf(p),[x,,step,kind,beat]=winners[i],P=stand(),glad=ease(clamp((t-liftAt-.05-.05*(i%3))/.32)),s=PI*beat*t+i*1.3;let face=filmWay-.10*x;P.fly=true;P.rel=false;
  const hop=beat&&kind!=='knee'?max(0,sin(s))**.8*glad:0,air=.20*hop,sink=beat&&kind!=='knee'?.09*max(0,-sin(s))*glad:0;
  P.hip=[0,.935+air-sink,0];P.LF=[.15,.085+air,.04];P.RF=[-.15,.085+air,-.05];P.LA=[.5*hop,.2];P.RA=[.5*hop,-.2];P.LK=[.2,0,1];P.RK=[-.2,0,1];P.spine=[-.03-.05*glad,0,0];
  if(kind==='cup'){
   // He waits with it before his chest, dips a little, and up it goes, straight above his head.
   const k=ease(clamp((t-liftAt)/.42)),dip=ease(clamp((t-liftAt+.45)/.3))*(1-k),sway=.05*sin(t*3.6)*k,h=lerp(1.06-.07*dip,1.925+.03*abs(sin(t*5.2))*k,k),z=lerp(.34,.12,k)+.13*sin(PI*k);
   P.hip=[sway*.5,.925-.05*dip+.03*k,0];P.LF=[.19,.085+.03*k,.05];P.RF=[-.19,.085+.03*k,-.04];P.LA=[.35*k,.2];P.RA=[.35*k,-.2];P.spine=[.02-.12*k,0,-sway];P.head=[lerp(.10,-.36,k),0,0];
   P.LH=[.105+sway,h,z];P.RH=[-.105+sway,h,z];P.LE=[1,-.3,-.15];P.RE=[-1,-.3,-.15];this.cup=[sway,h-.105,z,sway*.8];
  }else{
   const to=Math.atan2(party.men[0].position.x-p.position.x,party.men[0].position.z-p.position.z),look=clamp(wrapA(to-filmWay),-1.1,1.1)*(1-.65*glad);P.head=[-.10-.14*glad,look*.6,.05*sin(t*4+i)];
   const clap=.12*abs(sin(PI*2.6*t+i)),low=kind==='knee'?-.42+.03*abs(sin(s)):P.hip[1]-.935;
   if(kind==='knee'){P.hip=[0,.52+.03*abs(sin(s))*glad,-.08];P.LF=[.17,.085,.27];P.RF=[-.12,.11,-.48];P.RA=[1.05,-.05];P.LK=[.25,.3,1];P.RK=[-.10,-.6,1];P.spine=[.04-.08*glad,.10*sin(t*1.7+i),0]}
   const f=.08*sin(t*9+i),up=kind==='knee'?i%2?[[.27,1.34+f*.5,.34],[-.27,1.66-f,.24]]:[[.26,1.36-f*.5,.34],[-.26,1.36+f*.5,.34]]:kind==='fists'?[[.33,1.80+f,.12],[-.33,1.80-f,.12]]:kind==='point'?[[.24,1.16,.26],[-.20,1.98,.16]]:[[.30,1.93,.06],[-.30,1.93,.06]];
   const L=mixA([.12+clap*.5,1.14,.35],up[0],glad),R=mixA([-.12-clap*.5,1.14,.35],up[1],glad);P.LH=[L[0],L[1]+low,L[2]];P.RH=[R[0],R[1]+low,R[2]];P.LE=[.9,-.35,-.1];P.RE=[-.9,-.35,-.1];
  }
  p.fig.palms(kind==='jump');feel(p,1,glad*(.65+.3*sin(t*8+i*2)),0);p.fig.root.position.copy(p.position);
  settleP(p,fromShoulders(p,P),face,dt,kind==='cup'?40:30);p.fig.root.position.y=step;
  if(kind==='cup'){const [cx,cy,cz,lean]=this.cup;trophy.visible=true;trophy.position.set(p.position.x+cos(face)*cx+sin(face)*cz,step+cy,p.position.z-sin(face)*cx+cos(face)*cz);trophy.rotation.set(0,face,-lean,'YXZ')}
 },
 look(T){
  const t=this.clock(T),v=filmV,a=filmV2,sky=T>=skyAt;excite=1;
  podium.visible=true;podium.position.copy(filmO);podium.rotation.y=filmWay;
  if(sky)drawFireworks(T-skyAt+.35);else drawJets(t-bangAt);drawSmoke(sky?-1:T-bangAt);blowPaper(T<signAt-.05?0:t-signAt+1.6);
  // The flash: white for a blink. Not for people who asked for calm pictures.
  c.clearRect(0,0,W,H);const white=T>=bangAt&&T<bangAt+.5&&!calm?(1-(T-bangAt)/.5)**2*.85:0;if(white>.01){c.fillStyle='rgba(255,250,240,'+white+')';c.fillRect(0,0,W,H)}
  const from=(x,y,z,ax,az,level,f)=>{filmAt(x,z,v);filmAt(ax,az,a);setCamera(v.x,y,v.z,Math.atan2(a.x-v.x,-(a.z-v.z)),level,f)};
  if(T<wideAt){const q=ease(clamp(T/wideAt)),k=T>bangAt?Math.exp(-(T-bangAt)*3.2)*.035:0;from(lerp(-.9,-.35,q)+k*sin(T*61),1.62+k*cos(T*53),lerp(7.0,6.0,q),0,0,portrait?.60:.63,portrait?lerp(1.42,1.55,q):lerp(1.7,1.85,q))}
  else if(T<signAt){const q=(T-wideAt)/(signAt-wideAt);from(lerp(1.6,1.2,q),1.15,lerp(10.6,10.2,q),0,-.3,portrait?.64:.72,portrait?1.16:1.45)}
  else if(T<heroAt){const q=ease(clamp((T-signAt)/(heroAt-signAt-.3)));from(lerp(-.15,.25,q),lerp(1.75,1.55,q),lerp(6.0,12.2,q),0,0,portrait?lerp(.56,.58,q):lerp(.58,.62,q),portrait?lerp(1.45,1.02,q):lerp(1.75,1.55,q))}
  // Low and close, slowly round him: the cup against the falling paper.
  else if(!sky){const q=(T-heroAt)/(skyAt-heroAt),b=lerp(.60,-.12,q),R=portrait?3.0:2.9;from(sin(b)*R,1.42,-.05+cos(b)*R,0,-.05,portrait?.74:.84,portrait?1.36:1.45)}
  // From behind the ropes, high enough to see the sky above the stand.
  else{const q=(T-skyAt)/(wonLength-skyAt);from(lerp(-1.2,1.2,q),5.2,19.5,0,-40,portrait?.83:.88,portrait?.98:1.0)}
 },
 focus:()=>filmAt(0,0,filmV3)
};
const filmV=new V(),filmV2=new V(),filmV3=new V(),filmV4=new V();

// ---------- lost ----------
// high: he claps above his head, for the people.  low: a few slow claps.  face: a hand over his mouth and eyes.  fold: arms folded.  down: nothing, he looks at the grass.
const losers=[[-.62,-3.1,'down'],[.52,0,'high'],[.42,-3.3,'low'],[-.75,-.9,'low'],[1.25,-4.9,'face'],[.15,-6.2,'fold'],[-1.35,-5.3,'down'],[1.05,-7.9,'down'],[-.70,-8.3,'face'],[.35,-9.9,'down'],[-1.7,-9.6,'down']];
const lostCut=5.9,slowWalk=.74,lostPace=1.02;
const lostFilm={length:12.4,
 move(T){const t=T*slowWalk;party.men.forEach((p,i)=>{const [x,z]=losers[i];p.hidden=false;p.moving=false;filmAt(x+.04*sin(t*.8+i*2),z+lostPace*t,p.position)})},
 pose(p,T,dt){
  const t=T*slowWalk,i=party.men.indexOf(p),kind=losers[i][2],P=recorded(track(sadWalk,(p.stepAt+lostPace*t/1.02)%1),0),u=t+i*.7;P.fly=true;
  P.head=[.40+.05*sin(u*.9),.10*sin(u*.5),0];P.spine[0]+=.09;let lids=.45;
  if(kind==='high'){// both arms go up, he claps, and lets them fall
   const on=ease(clamp((t-.5)/.6))*(1-ease(clamp((t-4.3)/.8))),w=.15*abs(sin(PI*1.55*t)),[L,R]=clapHigh(w);P.LH=mixA(P.LH,L,on);P.RH=mixA(P.RH,R,on);P.LE=mixA(P.LE,[1,-.05,.35],on);P.RE=mixA(P.RE,[-1,-.05,.35],on);P.head=[lerp(.38,-.06,on),.30*sin(t*.7)*on,0];P.spine[0]-=.12*on;lids=.2;
  }else if(kind==='low'){const on=ease(clamp(sin(u*.75)*2+.7)),[L,R]=clapLow(.12*abs(sin(PI*1.35*u)));P.LH=mixA(P.LH,L,on);P.RH=mixA(P.RH,R,on);P.LE=mixA(P.LE,[.9,-.6,-.2],on);P.RE=mixA(P.RE,[-.9,-.6,-.2],on);P.head[0]-=.18*on}
  else if(kind==='face'){const wipe=.03*sin(u*1.6);P.RH=[.135+wipe,.145,.225];P.RE=[-.55,-.85,.35];P.head=[.46,-.05,0];lids=.9}
  else if(kind==='fold'){P.LH=[-.315,-.235,.165];P.RH=[.325,-.275,.195];P.LE=[.75,-.7,.35];P.RE=[-.75,-.7,.35];P.head=[.12,.55*sin(u*.45),0];lids=.15}
  // At the end the captain looks up once, to where the cup is.
  if(i===0){const q=ease(clamp((T-8.6)/1.3));P.head=[lerp(P.head[0],-.02,q),lerp(P.head[1],.42,q),0];P.spine[0]-=.08*q;lids=lerp(lids,.12,q)}
  p.fig.palms(kind==='high'||kind==='low'||kind==='face');feel(p,-1,0,lids);settleP(p,P,filmWay+.05*sin(i*2.3),dt,60);
 },
 look(T){
  const t=T*slowWalk,v=filmV,a=filmV2;excite=.10;
  if(T<lostCut){// he stands still, they come to him and pass
   filmAt(-.10,6.9,v);filmAt(.0,-3+lostPace*t*.35,a);setCamera(v.x,1.38,v.z,Math.atan2(a.x-v.x,-(a.z-v.z)),portrait?.41:.36,portrait?1.32:1.55);return;
  }
  // Close to the captain, going back with him.
  const q=(T-lostCut)/(lostFilm.length-lostCut);filmAt(lerp(-.15,-.45,q),-3.1+lostPace*t+lerp(2.75,3.15,q),v);filmAt(-.28,-3.2+lostPace*t,a);setCamera(v.x,1.46,v.z,Math.atan2(a.x-v.x,-(a.z-v.z)),portrait?.37:.33,portrait?1.02:1.35);
 },
 focus:T=>filmAt(0,-2.2+lostPace*T*slowWalk,filmV3)
};
