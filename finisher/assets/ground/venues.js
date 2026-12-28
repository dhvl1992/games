"use strict";
// ---------- the five grounds. Each is built the first time a match is played there ----------
// Bearings: 0 is behind the batter (the best view on the start card and on television), PI is behind the bowler.
// All five are our own inventions: ideas from beautiful places, no real ground, name or badge.
const rise=(i,r1)=>1.4+(r1-77)*grounds[i].rise;
const both=f=>[f(1),f(-1)].flat();
// Every ground: seats (list of rows), parts (list of painted pieces) and extra meshes.
function makeGround(seats,parts,extra){
 const g=new THREE.Group();g.add(new THREE.Mesh(joinSeats(seats),standMat),new THREE.Mesh(fuse(parts),partMat),...extra);
 for(const m of g.children){m.matrixAutoUpdate=false;m.updateMatrix();m.frustumCulled=false}
 scene.add(g);return g;
}
const wood=['#5f8a3c','#4d7634','#6f9444','#3f682f','#7d9a48'];
const builders=[null,
// 1. White Sails: two big stands under white shells, open ends with fig trees, a city behind.
()=>{
 const seats=[rows(0,tau,77,98,1.4,rise(1,98),30)],parts=[band(0,tau,77,0,77,1.4,'#24395c'),band(0,tau,98,rise(1,98),101,rise(1,98),'#8d949e')],sail=C('#f4f5f2').toArray();
 for(const [a0,a1] of [[.52,2.62],[3.66,5.76]]){
  const mid=(a0+a1)/2,half=(a1-a0)/2,arc=a=>Math.pow(max(0,1-((a-mid)/half)**2),.55);
  const y0=rise(1,98)+3,top=a=>y0+4+11*arc(a),r1=a=>104+15*arc(a);
  seats.push(rows(a0,a1,102,r1,y0,top,22,{dark:.7}));
  parts.push(band(a0,a1,102,y0-3,102,y0,'#d9dde2'),band(a0,a1,102.05,y0-1.9,102.05,y0-1.1,'#c8262f'),band(a0,a1,a=>r1(a)+.3,0,a=>r1(a)+.3,a=>top(a)+4*arc(a),'#cfd4da',{m:3}));
  // The shells: three white sails side by side. Each rises from the back wall, swells, and hangs over the seats with a high curved edge.
  for(let k=0;k<3;k++){
   const w=(a1-a0)/3,b0=a0+k*w-.045,b1=a0+(k+1)*w+.045,n=48,tall=k===1?1:.80;
   parts.push(surf(n,16,(u,v)=>{const a=lerp(b0,b1,u),hump=Math.pow(sin(PI*clamp(u,.001,.999)),.75),s=sin(v*PI*.5),r=lerp(126+4*hump,97+5*(1-hump),v),y=lerp(17+7*hump*tall,26+27*hump*tall,s)-3*hump*v*v;return [r*sin(a),y,r*cos(a)]},(u,v)=>{const q=round(u*n)%6===0?.80:v>.96?.86:1;return sail.map(x=>x*q)},{wrap:false,out:[0,-60,0]}));
  }
  for(let i=0;i<=12;i++){const a=lerp(a0+.04,a1-.04,i/12);parts.push(standAt(tube(.5,.35,24+10*arc(a),0,0,0,'#e7eaec',8),a,r1(a)+4))}
 }
 // The old scoreboard in front of the fig trees.
 parts.push(standAt(fuse([block(17,1.4,2,0,14.5,0,'#29452f'),block(16,8.5,1,0,15.9,0,'#1c3324'),block(17,.6,2,0,24.4,0,'#e8e2cf'),...Array.from({length:24},(_,i)=>block(1.35,.95,.1,-6.7+(i%8)*1.9,17+floor(i/8)*2.3,-.56,i%5===2?'#e6b43c':'#e9e6da')),block(1,15,1,-7.5,0,.3,'#6d5a44'),block(1,15,1,7.5,0,.3,'#6d5a44')]),.33,101));
 const tall=[];
 for(let i=0;i<120;i++){const a=(i+rnd()*.8)/120*tau,core=max(Math.exp(-((turnTo(a,.35)/.42)**2)),.75*Math.exp(-((turnTo(a,2.95)/.5)**2)),.5*Math.exp(-((turnTo(a,-.75)/.35)**2)));
  const r=230+rnd()*250,h=14+rnd()*24+core*(55+rnd()*105),w=13+rnd()*15+core*8;tall.push([a,r,w,w*(.7+rnd()*.5),h,['#aeb6bf','#8d99a8','#c9c4b8','#7f8b98','#b6a48f','#d4d8db'][i%6]]);
  if(core>.5&&i%2)tall.push([a,r,w*.6,w*.5,h*1.18,'#9fb0c0'])}
 return {group:makeGround(seats,parts,[city(tall),crowns([...scatter(26,-.62,.60,104,124,13,21),...scatter(22,2.55,3.7,104,124,12,19),...scatter(60,0,tau,140,215,9,16)],wood)]),seats:['#1f3f73','#23508c','#1f3f73','#c9ced6'],lit:[]}
},
// 2. Snow Peak: a red pavilion with three curved roofs, seats in bright blocks, firs and white mountains.
()=>{
 const y1=rise(2,93),seats=[rows(0,tau,77,93,1.4,y1,22)],red='#b3161b',dark='#6e0f14',cream='#ecdcb8',parts=[band(0,tau,77,0,77,1.4,'#7a1216'),band(0,tau,93,y1,96,y1,'#8d8377'),band(0,tau,96,0,96,y1+1.1,'#9a2a22')];
 // Red roofs on slim posts over the stands left and right.
 for(const [a0,a1] of [[.42,1.02],[1.22,1.92],[4.36,5.06],[5.26,5.86]]){
  parts.push(band(a0,a1,83,y1+5.2,91,y1+8.4,red,{m:4}),band(a0,a1,91,y1+8.4,98,y1+5.6,dark,{m:4}),band(a0,a1,82.9,y1+4.5,83,y1+5.3,cream));
  for(let i=0;i<=5;i++)parts.push(standAt(tube(.22,.22,8,0,y1-1,0,cream,6),lerp(a0+.02,a1-.02,i/5),92));
 }
 // The pavilion.
 const hall=(w,d,y,h,n)=>[block(w,h,d,0,y,0,cream),...Array.from({length:n},(_,i)=>block(w/n*.62,h*.52,.2,(i+.5-n/2)*w/n,y+h*.24,-d/2-.08,pane)),...Array.from({length:n+1},(_,i)=>block(.55,h,.6,(i-n/2)*w/n,y,-d/2-.9,red)),block(w+1.6,.35,2.2,0,y,-d/2-1,'#f3e9cf'),block(w+1.6,.8,.12,0,y+.35,-d/2-2,red)];
 const roof=(w,d,w2,d2,y,h)=>[hip(w,d,w2,d2,y,y+h,red,{sag:.75,lift:1.7,ribs:128}),hip(w+.3,d+.3,w-1,d-1,y-.5,y,'#e0a63a',{lift:1.7}),block(w2+.8,.5,d2+.8,0,y+h-.1,0,'#e0a63a')];
 const wing=s=>standAt(fuse([...hall(17,10,y1-1,6.5,6),...roof(22,15,9,3,y1+6,4.6)]),s*.30,101);
 parts.push(standAt(fuse([block(38,y1,14,0,0,2,'#a34a36'),...hall(34,13,y1-1,7,11),...roof(41,20,25,9,y1+6.4,4.2),...hall(24,9,y1+10.2,5,8),...roof(30,15,15,6,y1+15.6,3.8),...hall(13,6,y1+19,3.8,4),...roof(18,11,6,1.6,y1+23,5.4),tube(.35,.05,4.5,0,y1+28.4,0,'#e0a63a',8)]),0,103),wing(1),wing(-1));
 // Coloured flags along the top rail.
 for(let i=0;i<48;i++){const a=(i+.5)/48*tau;if(turnTo(a,0)<.36)continue;parts.push(standAt(fuse([tube(.06,.05,3.6,0,y1,0,'#ddd6c6',5),tinted(new THREE.PlaneGeometry(1.7,1).translate(.9,y1+3.1,0),['#f2a51c','#d3222a','#f4f1e6','#1b8f8a','#2b5cb0'][i%5])]),a,95.5))}
 const peak=(a,r)=>{const x=r*sin(a),z=r*cos(a),far=smooth(215,470,r),k=ridges(x*.0046+7,z*.0046+3,4),front=smooth(135,330,r)*36*(.45+swell(x*.013,z*.013)),big=.74+.46*Math.exp(-((turnTo(a,.18)/.6)**2))+.3*Math.exp(-((turnTo(a,-.75)/.35)**2))+.2*Math.exp(-((turnTo(a,2.6)/.6)**2));return front+far*big*(58+165*Math.pow(k,1.5)+14*ridges(x*.021,z*.021,3))*(1-.5*smooth(590,700,r))};
 return {group:makeGround(seats,parts,[land(peak,{r1:700,snow:84,tree:58,far:2300,rock:['#7d8190','#4a4d5c'],green:['#40602f','#24402a'],town:.05,n:340,m:64}),planted(firShape,[...scatter(120,0,tau,106,136,12,24),...scatter(130,0,tau,136,240,13,26,8)].filter(([a,r])=>r>112||turnTo(a,0)>.42),['#ffffff','#dcebd8','#f1f6d8'])]),seats:['#d8571c','#c21f26','#11807c','#e3a21b'],lit:[[.44,1.9,84,y1+5],[4.38,5.84,84,y1+5]]}
},
// 3. Flat Mountain: a brick pavilion with a clock, white balconies, grass under old oaks, a wall of rock behind.
()=>{
 const y1=rise(3,97),seats=[],parts=[band(0,tau,77,0,77,1.4,'#e8e6df')],white='#eef0ee',brick='#9a4f38';
 // Seats left and right, grass at the two other places.
 for(const [a0,a1] of [[-.42,.42],[.95,2.75],[3.25,5.35]])seats.push(rows(a0,a1,77,97,1.4,y1,28)),parts.push(band(a0,a1,97,y1,100,y1,'#b9bab6'),...ends(a0,a1,[[77,1.4],[97,y1],[100,y1]],'#cfcfc9'));
 for(const [a0,a1] of [[.42,.95],[2.75,3.25],[5.35,tau-.42]])seats.push(rows(a0,a1,77,86,1.4,rise(3,86),12,{bank:1,full:.8})),parts.push(band(a0,a1,86,rise(3,86),110,rise(3,86)-2,'#567c39'),band(a0,a1,110,rise(3,86)-2,128,0,'#4e7335'));
 // White balconies in three floors.
 for(const [a0,a1] of [[1.05,2.6],[3.4,5.2]]){
  for(let f=0;f<2;f++){const y=y1+.4+f*7;seats.push(rows(a0,a1,100,107,y+1,y+4.6,7,{dark:.7}));parts.push(band(a0,a1,99.6,y-.3,99.6,y+1.3,white),band(a0,a1,99.6,y-.3,109,y-.3,white),band(a0,a1,109,y,109,y+7,'#c9beab'))}
  parts.push(band(a0,a1,97.5,y1+15.6,111,y1+17.2,white,{m:2}),band(a0,a1,97.5,y1+14.9,97.5,y1+15.6,'#23663f'),band(a0,a1,109.4,0,109.4,y1+16,'#b8785c'),...ends(a0,a1,[[100,y1+4],[107,y1+15.5],[109,y1+15.5]],white));
  for(let i=0;i<=16;i++)parts.push(standAt(tube(.2,.2,15.4,0,y1,0,white,6),lerp(a0+.01,a1-.01,i/16),99.2));
 }
 // The pavilion behind the batter.
 const row=(n,w,y,h,z,x0=0)=>Array.from({length:n},(_,i)=>block(w,h,.2,x0+(i+.5-n/2)*w*1.9,y,z,pane));
 const gable=(w,d,y,h,x)=>[-1,1].map(s=>surf(2,2,(u,v)=>[x+s*lerp(w/2+.8,0,v),y+h*v,lerp(-d/2-1,d/2+1,u)],C('#3d6b52').toArray(),{wrap:false,out:[x,y-9,0]}));
 const tooth=(w,d,y,h,x)=>tinted(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,h)]),{depth:.3,bevelEnabled:false}).translate(x,y,-d/2),brick);
 const flat=g=>{if(!g.index){g.setIndex([...Array(g.attributes.position.count).keys()])}return g};
 const wing=x=>[block(13,14,13,x,y1-2,0,brick),...row(3,1.7,y1+1,2.7,-6.6,x),...row(3,1.7,y1+6.4,2.7,-6.6,x),...gable(13,13,y1+12,6.5,x),flat(tooth(13,13,y1+12,6.2,x)),block(13.4,.5,13.4,x,y1+4.7,0,white)];
 parts.push(standAt(fuse([block(54,y1-1,13,0,0,2,'#8b4632'),block(30,10,11,0,y1-2,0,brick),...row(9,1.6,y1+.6,2.6,-5.6),...row(9,1.6,y1+4.6,2.6,-5.6),block(31,.4,4,0,y1+3.6,-6.5,white),block(31,1,.15,0,y1+4,-8.4,white),...Array.from({length:10},(_,i)=>block(.3,7.4,.3,-14.8+i*3.29,y1-.4,-8.3,white)),block(32,.4,4.6,0,y1+7,-6.4,white),hip(33,13,26,1,y1+8.2,y1+13.5,'#3d6b52',{ribs:96}),...wing(-20.5),...wing(20.5),
  block(6.4,25,6.4,0,y1-2,0,brick),block(7.2,.7,7.2,0,y1+15.6,0,white),tinted(new THREE.CylinderGeometry(2.1,2.1,.3,28).rotateX(PI/2).translate(0,y1+19.4,-3.3),[2.2,2.4,2]),tinted(new THREE.CylinderGeometry(2.5,2.5,.2,28).rotateX(PI/2).translate(0,y1+19.4,-3.2),white),block(.22,1.7,.1,0,y1+19.4,-3.55,'#1d2126'),block(1.2,.22,.1,.55,y1+19.3,-3.55,'#1d2126'),block(7.2,.7,7.2,0,y1+22.8,0,white),hip(8,8,.1,.1,y1+23.5,y1+31,'#3d6b52',{sag:.2}),tube(.1,.05,3,0,y1+31,0,'#d9b04a',6)]),0,107));
 const wall=(a,r)=>{
  const low=smooth(150,430,r)*46*(.55+.9*roundSwell(a,4,r*.008)),d=turnTo(a,.05),edge=.80+.10*roundSwell(a,7,3)+.05*sin(a*23),flank=1-smooth(edge-.05,edge+.10,d),face=smooth(425,452,r+22*(roundSwell(a,16,1)-.5));
  const skirt=smooth(330,440,r)*46*(1-smooth(1.0,1.7,d)),tooth=turnTo(a,-1.22),cone=118*Math.pow(max(0,1-hypot(tooth*430,(r-470)*.9)/165),1.25)*(.85+.3*roundRidges(a,6,r*.01)),c2=turnTo(a,1.42),dome=92*Math.pow(max(0,1-hypot(c2*430,(r-480)*.9)/150),.8);
  return low+max(skirt+face*flank*(78+7*roundSwell(a,9,8)),skirt*.3+cone,skirt*.3+dome);
 };
 return {group:makeGround(seats,parts,[land(wall,{r1:640,tree:74,far:2100,rock:['#a3978a','#5e5752'],green:['#5b7a3c','#34522d'],layers:1,town:.05,n:420,m:60}),crowns([...scatter(12,.50,.92,96,112,13,18,2),...scatter(12,-.92,-.50,96,112,13,18,2),...scatter(12,2.78,3.22,96,112,13,18),...scatter(110,0,tau,122,240,9,17)],wood)]),seats:['#2f6a4c','#ece9df','#2f6a4c','#3a7b59'],lit:[[1.08,2.57,98,y1+14.8],[3.43,5.17,98,y1+14.8]]}
},
// 4. Old Fort: grass banks, a stone fort with a clock tower and red roofs, palms, and the sea on three sides.
()=>{
 const y1=rise(4,87),seats=[rows(0,tau,77,87,1.4,y1,13,{bank:1,full:.82})],parts=[band(0,tau,77,0,77,1.4,'#f1eee4'),band(0,tau,87,y1,93,y1-.4,'#6f9450'),band(0,tau,93,y1-.4,105,0,'#628746')];
 const white='#f2ede0',stone=(u,v,p)=>{const k=.72+.34*swell(p[0]*.9+p[2]*.7,p[1]*1.3)-.16*v+.10*swell(p[0]*.13,p[2]*.13);return [.50*k,.43*k,.33*k]};
 // The rampart: leaning stone walls, corner towers, small teeth along the top.
 const A=1.02,wallR=a=>113+5*cos(a*3.1),wallY=11;
 const face=(r0,r1,y0,yy)=>surf(110,8,(u,v)=>{const a=lerp(-A,A,u),r=wallR(a)+lerp(r0,r1,v);return [r*sin(a),lerp(y0,yy,v),r*cos(a)]},stone,{wrap:false,out:[0,-300,0]});
 parts.push(face(0,2.2,0,wallY),band(-A,A,a=>wallR(a)+2.2,wallY,a=>wallR(a)+26,wallY-.6,'#7c9455',{m:3}),...ends(-A,A,[[118,wallY],[143,wallY]],'#8a775c'));
 for(let i=0;i<64;i++){const a=lerp(-A,A,(i+.5)/64);parts.push(standAt(block(2.1,1.5,1.1,0,wallY,0,i%3?'#8f7c60':'#a08c6d'),a,wallR(a)+2.8))}
 for(const a of [-A,-.52,.52,A]){const r=wallR(a)+4;parts.push(standAt(surf(26,8,(u,v)=>{const q=tau*u,w=lerp(9.5,7.2,v);return [w*sin(q),v*(wallY+2.2),w*cos(q)]},(u,v,p)=>stone(u,v,[p[0]+a*200,p[1],p[2]]),{out:[0,5,0]}),a,r),standAt(tinted(new THREE.CylinderGeometry(7.2,7.2,.3,26).translate(0,wallY+2.1,0),'#8c8a5c'),a,r))}
 // The gate and the clock tower.
 parts.push(standAt(fuse([block(9,8,1.2,0,0,-1.6,white),block(4.4,5.4,.3,0,0,-2.4,'#3b2a20'),block(10.4,1,2,0,8,-1.6,'#d8cfb8'),block(8.4,17,8.4,0,wallY,6,white),block(9.4,.8,9.4,0,wallY+17,6,'#d8cfb8'),block(7,6,7,0,wallY+17.8,6,white),...[0,1,2].map(i=>block(1.5,2.8,.2,0,wallY+2+i*4.6,1.7,pane)),tinted(new THREE.CylinderGeometry(2.2,2.2,.3,28).rotateX(PI/2).translate(0,wallY+20.8,2.4),[2.2,2.4,2]),block(.24,1.7,.1,0,wallY+20.8,2.2,'#1d2126'),block(1.3,.24,.1,.6,wallY+20.7,2.2,'#1d2126'),hip(9,9,.2,.2,wallY+23.8,wallY+30,'#b1492a',{sag:.15,ribs:64,z:6}),tube(.1,.05,2.6,0,wallY+30,6,'#d9b04a',6)]),.20,wallR(.2)));
 // The lighthouse at the corner of the wall.
 parts.push(standAt(fuse([tube(3.4,2.1,24,0,wallY,0,'#f7f5ee',22),tube(2.9,2.9,.6,0,wallY+24,0,'#c9402c',22),tube(1.7,1.7,2.6,0,wallY+24.6,0,[2,3.4,2],16),tinted(new THREE.SphereGeometry(2.1,18,8,0,tau,0,PI/2).translate(0,wallY+27.2,0),'#c9402c')]),-.80,wallR(-.8)+13));
 // A long house with a veranda beside the pitch.
 const veranda=(w,n)=>fuse([block(w,1.2,9,0,0,0,'#cdbf9f'),block(w-1,5,6,0,1.2,1.4,white),...Array.from({length:n},(_,i)=>block(1.6,2.6,.15,(i+.5-n/2)*w/n,2.3,-1.65,pane)),...Array.from({length:n+1},(_,i)=>block(.45,4.6,.45,(i-n/2)*(w-1)/n,1.2,-4,white)),hip(w+3,13,w-8,1.2,5.6,10,'#b1492a',{ribs:150})]);
 parts.push(standAt(veranda(44,13),1.72,97,1.5),standAt(veranda(34,10),-1.62,97,1.5));
 const homes=new THREE.InstancedMesh(houseShape,plantMat,46);for(let i=0;i<46;i++){const a=lerp(-.94,.94,(i+rnd()*.7)/46),r=wallR(a)+11+rnd()*13;put.position.set(r*sin(a),wallY-.4,r*cos(a));put.rotation.set(0,a+(rnd()-.5)*.8,0);put.scale.set(.95+rnd()*.35,1.15+rnd()*.7,1);put.updateMatrix();homes.setMatrixAt(i,put.matrix);homes.setColorAt(i,C(['#ffffff','#f4e4c8','#ffd9b8','#e6eef2'][i%4]))}
 const coast=(a,r)=>smooth(620,760,r)*30*Math.pow(max(0,cos(turnTo(a,2.1))),.7)*(.4+roundSwell(a,6,2))+smooth(190,420,r)*28*smooth(1.9,2.5,turnTo(a,0))*(.4+roundSwell(a,7,r*.01));
 return {group:makeGround(seats,parts,[homes,land(coast,{r0:180,r1:900,far:1500,town:.16,tree:90,green:['#5d8240','#35592f'],m:30,n:200}),planted(palmShape,[...scatter(26,-A,A,100,109,1,1.45),...scatter(15,-A,A,126,140,.8,1.2,wallY-1),...scatter(46,A+.1,tau-A-.1,97,130,.95,1.6)]),crowns([...scatter(34,1.9,4.38,118,190,8,14)],wood)]),seats:['#4d7f8e','#e9e2cf','#4d7f8e','#c46a3a'],lit:[]}
},
// 5. Blue Bay: a white ring roof, open on one side to blue water, a cable bridge, boats and green hills.
()=>{
 const y1=rise(5,98),open=.74,a0=open,a1=tau-open,seats=[rows(a0,a1,77,98,1.4,y1,30),rows(-open,open,77,84,1.4,rise(5,84),10,{bank:1,full:.86})],white='#f6f8f9',parts=[band(0,tau,77,0,77,1.4,'#16506b'),band(-open,open,84,rise(5,84),92,rise(5,84),'#d8d2c4'),band(-open,open,92,rise(5,84),100,0,'#8f9aa0'),band(a0,a1,98,y1,103,y1,'#9aa7b0'),...ends(a0,a1,[[77,1.4],[98,y1],[103,y1]],'#e3e8ea')];
 // The ring: a thin wing on leaning white legs. It dips towards the open side.
 const lift=a=>{const k=clamp((turnTo(a,0)-open)/1.1);return ease(k)};
 const yb=a=>y1+5+8*lift(a),n=300;
 parts.push(surf(n,8,(u,v)=>{const a=lerp(a0-.05,a1+.05,u),q=tau*v,r=lerp(102,99,lift(a))+lerp(9,15,lift(a))*cos(q),y=yb(a)+1.0*sin(q)-(r-99)*.16;return [r*sin(a),y,r*cos(a)]},(u,v)=>{const k=round(u*n)%5===0?.84:1;return [.92*k,.95*k,.97*k]},{wrap:false,out:[0,-60,0]}));
 for(let i=0;i<=44;i++){const a=lerp(a0+.01,a1-.01,i/44),h=yb(a)-y1+.4;parts.push(standAt(tube(.28,.2,h,0,0,0,white,6).rotateX(-.30).translate(0,y1-.3,3.2),a,99));if(i%2===0)parts.push(standAt(block(.7,y1+6,1.2,0,0,0,'#d4dce0'),a,104.5))}
 parts.push(band(a0,a1,104,0,104,y1+2,(u,v)=>v>.55&&round(u*200)%3?[.16,.38,.50]:[.86,.89,.91],{m:6}));
 // The bridge crosses the water behind the batter.
 const zb=305,deck=x=>24-14*(x/330)**2,P=[-95,95],top=88,bits=[surf(80,4,(u,v)=>{const x=lerp(-330,330,u),q=[[-5,0],[5,0],[5,-2.2],[-5,-2.2],[-5,0]][round(v*4)];return [x,deck(x)+q[1],zb+q[0]]},C('#dfe5e8').toArray(),{wrap:false})];
 for(const px of P){for(const s of [-1,1])bits.push(surf(6,10,(u,v)=>{const q=tau*u,w=lerp(2.6,1.3,v);return [px+w*cos(q),lerp(-1,top,v),zb+s*lerp(9,.6,v)+w*.8*sin(q)]},C(white).toArray(),{out:[px,40,zb+s*5]}));bits.push(block(3,2,3,px,top-1,zb,[2,3,2]));
  for(let i=1;i<=13;i++)for(const s of [-1,1]){const x=px+s*i*7,y0=deck(x),yt=top-3-i*1.3;bits.push(surf(1,1,(u,v)=>[lerp(px,x,v),lerp(yt,y0,v)+(u-.5)*.55,zb],[.93,.95,.97],{wrap:false,out:[px,0,zb+20]}))}}
 for(let x=-320;x<=320;x+=40)if(P.every(p=>abs(p-x)>12))bits.push(block(3,deck(x),5,x,-1,zb,'#cfd7db'));
 for(let x=-300;x<=300;x+=15)bits.push(block(.7,.7,.7,x,deck(x)+4,zb-5,[2,3,2]),block(.2,4,.2,x,deck(x),zb-5,'#dfe5e8'));
 // Sailing boats.
 for(let i=0;i<26;i++){const a=-.62+1.24*(i+rnd()*.6)/26,r=132+rnd()*rnd()*230,s=.9+rnd()*.7,hull=['#f7f7f4','#20466b','#c23a2c','#f7f7f4'][i%4],sheet=['#ffffff','#fff7e6','#f0b23a','#ffffff','#e14b3c'][i%5];
  const tri=(x0,x1,h)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,1.7,0,x1,1.7,0,0,h,0],3));g.setIndex([0,1,2]);g.computeVertexNormals();return tinted(g,sheet)};
  bits.push(standAt(fuse([hip(6.4,2,7.6,2.5,0,1.3,hull),tube(.08,.05,10,0,1,0,'#d9d3c6',5),tri(.2,3.3,10.4),tri(-.2,-3.4,8.6)]).scale(s,s,s),a,r,.1,rnd()*2-1))}
 const far=(a,r)=>{const d=turnTo(a,0),k=smooth(330,470,r),bay=smooth(.55,.95,d);return max(k*(26+98*roundRidges(a,5,r*.004))*(.55+.75*Math.exp(-((turnTo(a,.42)/.5)**2))+.35*Math.exp(-((turnTo(a,-.62)/.35)**2))),bay*smooth(170,420,r)*70*roundRidges(a,3,r*.006))*(.9+.2*roundSwell(a,30,r*.05))};
 return {group:makeGround(seats,[...parts,...bits],[land(far,{r0:165,r1:760,far:1700,tree:120,town:.15,green:['#5f8a45','#335c37'],m:50,n:300}),crowns([...scatter(70,.85,tau-.85,112,170,9,16)],wood)]),seats:['#1d7fa6','#2b97b8','#e8eef0','#1d7fa6'],lit:[[a0+.05,a1-.05,a=>lerp(94,85,lift(a)),a=>yb(a)-.6+(99-lerp(94,85,lift(a)))*.16-.6]]}
}];
const built=[];
function dressVenue(){
 gl.toneMappingExposure=dayTime+1;// which look, see look.js
 const g=grounds[venue],s=venue>0,t=times[dayTime],w=skies[weather];
 if(s&&!built[venue])built[venue]=builders[venue]();
 built.forEach((b,i)=>{if(b)b.group.visible=i===venue});
 for(const m of villageParts)m.visible=!s;farHill.visible=nearHill.visible=!s;
 ['uA','uB','uOut','uShade'].forEach((k,i)=>groundU[k].value.set(g.greens[i]));groundU.uMow.value=g.mow;groundU.uShore.value=g.shore;
 // Floodlights stand behind the seats; by day they are just grey frames.
 towers.scale.setScalar(s?1.45:1);towers.visible=s||dayTime>0;
 for(const t of towers.children)t.children.forEach(c=>{if(c.isSprite)c.visible=dayTime>0});
 lampOn.color.set(dayTime>0?'#ffffff':'#c6cad3');
 stadiumBoards.visible=s;stadiumBoards.material.color.set(dayTime===2?'#ffffff':'#d4d4d4');
 standU.uNight.value=partU.uNight.value=airU.uNight.value=dayTime===2?1:dayTime===1?.35:0;
 rimU.value.set(['#5a5246','#8a5a34','#5e6a86'][dayTime]).multiplyScalar(s?1.2:1);rimAll();
 // Light and air for the mountains: the same sun, but under the night sky only moonlight reaches them.
 airU.uSun.value.copy(sunWay).normalize();airU.uHaze.value.copy(scene.fog.color).lerp(skyU.uMid.value,.55);
 airU.uLight.value.copy(sun.color).multiplyScalar([.95,.95,.045][dayTime]*(1-.55*w.gray));airU.uAmb.value.copy(skyU.uMid.value).lerp(C('#fff'),dayTime===2?.02:.35).multiplyScalar([.42,.36,.9][dayTime]);
 partU.uUnder.value.set(dayTime===2?'#8f97a8':'#ffffff').lerp(sun.color,.3).multiplyScalar([.42,.34,.40][dayTime]);
 lights.visible=false;
 if(!s)return;
 const b=built[venue];b.seats.forEach((h,i)=>standU.uSeat.value[i].set(h));
 // Lamps under the edge of the roof.
 const spots=b.lit,n=spots.length;lights.visible=n>0&&dayTime>0;
 for(let i=0;i<72;i++){const l=spots[i%max(1,n)];if(!l)break;const k=floor(i/n)/(72/n-1),a=lerp(l[0],l[1],k);const r=val(l[2],a);put.position.set(r*sin(a),val(l[3],a),r*cos(a));put.rotation.set(0,a,0);put.scale.setScalar(1);put.updateMatrix();lights.setMatrixAt(i,put.matrix)}lights.instanceMatrix.needsUpdate=true;
}
const dressPitch0=dressPitch;dressPitch=function(){dressPitch0();dressVenue()};
