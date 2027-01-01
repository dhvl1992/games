"use strict"
// Open ?batlab for deterministic, isolated experiments. No match is settled or recorded.
if(new URLSearchParams(location.search).has('batlab')){
 paused=true;muted=true;realSpeed=true;level=0
 const fixtures=[
  // description, bowler, km/h before variation, length, line, movement, kind, target angle, commitment
  ['Flighted 76',0,86,3.65,-.20,1,'flight',-72,2],
  ['Leg break 85',0,85,3.5,-.20,1,'',-67,1],
  ['Charge',0,86,3.6,.12,1,'flight',12,2,true],
  ['Stumping',0,86,3.6,.1,1,'flight',18,2,true,true],
  ['Quick spin',0,94,4.8,.2,0,'top',55,1],
  ['Yorker',2,145,.72,.05,0,'',0,0],
  ['Good length',2,145,5.95,.22,0,'',23,1],
  ['Bouncer',2,145,9.8,-.16,0,'bouncer',-72,2],
  ['Outswing',2,135,4,.20,1,'',35,1],
  ['Off-cutter',1,125,4,-.04,-1,'',-52,1],
  ['Slower ball',1,130,5.8,.16,0,'slower',20,2],
  ['Low full toss',2,142,-.55,0,0,'',0,2],
  ['Wide',2,139,7,.49,0,'',92,1],
  ['Body',2,141,7.9,-.16,0,'',-75,1],
  ['Low slog',0,86,2.32,-.21,1,'flight',-68,2],
  ['Outside edge',2,141,4.2,.18,1,'',28,1],
  ['Inside edge',1,125,4,.05,-1,'',-18,1],
  ['Paddle',0,85,3.5,-.20,1,'',-98,1]
 ]
 // Reference reel in clip order. Use the normal shot picker even here.
 // [label, delivery, target angle, commitment]
 const references=[
  ['Late cut',6,114,1],['Square cut',4,72,2],['Cover drive',8,42,1],
  ['Off drive',8,21,1],['Straight drive',8,1,1],['On drive',9,-30,1],
  ['Big shot',9,-13,2],['Pull',13,-75,2],['Leg glance',9,-72,1]
 ]
 const seeded=(n,fn)=>{
  const random=Math.random
  Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
  try{return fn()}finally{Math.random=random}
 }
 seeded(212,()=>{lastKits=[];drawMatch();surfaceType=1;weather=0;dayTime=0;wind={x:0,z:0};dressPitch();dressBatters()})
 const load=(i=0,side=1,options={})=>seeded(2026+(options.seed||0),()=>{
  const clip=references[i-fixtures.length]
  if(clip){
   i=clip[1]
   options={angle:clip[2],mode:clip[3],...options}
   // Full balls, below the knee: only those are driven along the ground.
   if(['Cover drive','Off drive','On drive'].includes(clip[0]))options.ball={L:2.9,...options.ball}
   if(clip[0]==='Straight drive')options.ball={L:2.9,x:-.06,swing:0,...options.ball}
   if(clip[0]==='Pull')options.ball={L:8.3,x:-.05,...options.ball}
  }
  const [,b,speed,L,x,swing,kind,angle,attack,charge=false,miss=false]=fixtures[i]
  active=b;phase='replay';score=158;target=200;balls=16;outs=2;history=[]
  striker={...striker,bat:side,skill:.91,power:.95,nerve:.75,type:'Technician'}
  selection={speed,L,x,swing,kind,...options.ball}
  shot=null;stance={lean:0,depth:0,aggro:.8,pace:current().stock,open:1,...options.stance}
  arrange();resetPlayers();poseBase=0
  shot={batter:striker,handAtRelease:new V(-.46*side,active?2.18:2.07,-9.34),release:releaseOf(),tap:releaseOf()-tapLead}
  const deflect=i===15?.068:i===16?-.068:0
  shot=decide({charge,miss,angle,mode:attack,edge:!!deflect,across:deflect,...options})
  return shot
 })
 function inspect(t,instant=false){
  const s=shot,at=s.contact+(t<0?t*s.scale:t)
  stepOut(s,at);if(instant)solveBatter(at,0);else poseBatter(at,0)
  const v=t<0?incomingPosition(s,max(0,s.incoming+t),new V()):sample(s,min(t,s.time),new V())
  const f=hitter.fig,b=f.bat
  f.root.updateMatrixWorld(true)
  const local=b.worldToLocal(v.clone()),grip=b.localToWorld(new V()),toe=b.localToWorld(new V(0,-.85,0))
  const sweet=b.localToWorld(new V(0,-.64,.021)),normal=b.localToWorld(new V(0,0,1)).sub(grip)
  // Independent distance to the actual rendered triangles, in metres.
  const g=b.geometry,points=g.attributes.position,tri=new THREE.Triangle(),near=new V(),out=new V()
  let distance=Infinity,floorY=Infinity
  for(let i=0;i<g.groups[2].start;i+=3){
   tri.setFromAttributeAndIndices(points,g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))
   tri.closestPointToPoint(local,out)
   const d=out.distanceToSquared(local)
   if(d<distance){distance=d;near.copy(out)}
  }
  for(let i=0;i<points.count;i++)floorY=min(floorY,b.localToWorld(out.fromBufferAttribute(points,i)).y)
  return {v,local,grip,toe,sweet,normal,floorY,gap:sqrt(distance)-radius,near:b.localToWorld(near)}
 }
 window.batLab={load,inspect,fixtures,references}
 const box=document.createElement('aside')
 box.id='batlab'
 box.innerHTML='<section><select id="case"></select><button id="hand">Right</button><select id="stroke"><option value="">Auto shot</option></select><select id="steps"><option value="">Footwork</option><option value="in">Stand</option><option value="out">Charge</option></select><button id="go">Play</button><select id="rate"><option>0.1</option><option selected>0.25</option><option>0.5</option><option>1</option></select><button id="back">−1</button><button id="forward">+1</button><button id="zero">Hit</button><button id="angle">Side</button><button id="bones">Guides</button><input type="range" id="seek" min="-144" max="144" value="0"></section><pre></pre>'
 document.body.append(box)
 document.body.classList.remove('selecting')
 document.body.classList.add('inspecting')
 const group=document.createElement('optgroup')
 group.label='Reference strokes'
 references.forEach(([label],i)=>group.append(new Option(label,i+fixtures.length)))
 fixtures.forEach(([name],i)=>$('case').add(new Option(name,i)))
 $('case').append(group)
 for(const [key,stroke] of Object.entries(shotBook))$('stroke').add(new Option(stroke.name,key))
 let side=1,angle=0,guides=false,tick=0,playing=false,last=0
 const names=['Side','Bowler','Behind','Above','Orbit'],canvas=document.createElement('canvas')
 box.append(canvas);const pen=canvas.getContext('2d')
 let orbit=2.28
 function paint(){
  const t=tick*fine,s=shot,a=inspect(t),p=hitter.position
  const shift=clamp(s.strike.ball.z*.48,-.1,.69)
  const center=new V(p.x+side*shift,1.06,p.z-.25),theta=[1.58,PI,0,0,orbit][angle]*side
  const loc=new V(4*sin(theta),0,4*cos(theta))
  if(angle===3)loc.set(0,4,.001)
  setCamera(...loc.add(center).toArray(),0,.5,min(1.36,W/H*1.42))
  camera.lookAt(center);camera.updateMatrixWorld()
  for(const player of players)player.fig.root.visible=player===hitter
  aimSpot.visible=landMark.visible=false;showBall(a.v,null,s.incoming+t);shine(p.x,p.z,6);contactShade();gl.render(scene,camera)
  canvas.width=W;canvas.height=H
  function dot(point,color,from){
   const pt=v=>{const u=v.clone().project(camera);return [(u.x+1)*W/2,(1-u.y)*H/2]}
   pen.beginPath();pen.fillStyle=pen.strokeStyle=color
   if(from){pen.moveTo(...pt(from));pen.lineTo(...pt(point));pen.stroke()}
   else{pen.arc(...pt(point),4,0,tau);pen.fill()}
  }
  if(guides){
   for(const k of ['L','R'])for(const chain of [['th','sh','ft'],['ua','fa','ha']]){
    const [a,b,c]=chain.map(j=>joint(hitter,j+k));dot(b,'#fff',a);dot(c,'#fff',b)
   }
   dot(a.grip,'orange',a.toe);dot(a.sweet,'cyan');dot(s.impact,'yellow');dot(a.near,a.gap<-.005?'red':'lime')
   let prev=null
   for(let i=-35;i<30;i++){const q=i<0?incomingPosition(s,max(0,s.incoming+i*fine),new V()):sample(s,min(i*fine,s.time),new V());if(prev)dot(q,'white',prev);prev=q}
  }
  $('seek').value=tick
  const f=hitter.fig,b=f.b
  const knee=k=>round(b['th'+k].position.clone().sub(b['sh'+k].position).angleTo(b['ft'+k].position.clone().sub(b['sh'+k].position))/rad)
  const yawOf=bone=>round(new THREE.Euler().setFromQuaternion(bone.quaternion,'YXZ').y/rad)
  const left=b.ftL.position,right=b.ftR.position,base=left.clone().sub(right)
  const weight=clamp(b.hips.position.clone().sub(right).dot(base)/base.lengthSq())
  const vec=v=>v.toArray().map(x=>x.toFixed(2)).join(' ')
  box.querySelector('pre').textContent=[shotBook[s.shot].name+' · '+round(s.speed*3.6)+' km/h · '+round(t*1000)+' ms',
   'Blade gap '+round(a.gap*1000)+' mm · floor '+round(a.floorY*1000)+' mm',
   'Ball '+vec(a.v)+' · '+(s.miss?'miss':s.edge?'edge':round(s.exitSpeed*3.6)+' km/h out'),
   ...(guides?['Grip '+vec(a.grip),'Face '+vec(a.normal),'Blade local '+vec(a.local),
   'Hip / chest '+yawOf(b.hips)+'° / '+yawOf(b.chest)+'°',
   'Knees L / R '+knee('L')+'° / '+knee('R')+'°',
   'Front load (est.) '+round((side===1?weight:1-weight)*100)+'% · strike '+s.batSpeed.toFixed(1)+' m/s']:[])].join('\n')
 }
 const stop=()=>{playing=false;$('go').textContent='Play'}
 const seek=n=>{stop();tick=clamp(n,-144,144);paint()}
 const chooseCase=()=>{
  const options={}
  if($('stroke').value)options.shot=$('stroke').value
  if($('steps').value)options.charge=$('steps').value==='out'
  load(+$('case').value,side,options);seek(0)
 }
 $('stroke').onchange=$('steps').onchange=chooseCase
 $('case').onchange=chooseCase
 $('hand').onclick=e=>{side*=-1;e.target.textContent=side===1?'Right':'Left';chooseCase()}
 $('angle').onclick=e=>{angle=(angle+1)%names.length;e.target.textContent=names[angle];paint()}
 $('bones').onclick=()=>{guides=!guides;paint()}
 $('seek').oninput=e=>seek(+e.target.value)
 $('back').onclick=()=>seek(round(tick)-1);$('forward').onclick=()=>seek(round(tick)+1);$('zero').onclick=()=>seek(0)
 canvas.onpointermove=e=>{if(angle===4&&e.buttons){orbit+=e.movementX*.012;paint()}}
 function loop(now){
  if(!playing)return
  tick=min(144,tick+min(100,now-last)*.24*Number($('rate').value));last=now;paint()
  if(tick>=144)stop();else requestAnimationFrame(loop)
 }
 $('go').onclick=()=>{if(playing)return stop();if(tick>=0)tick=-144;playing=true;last=performance.now();$('go').textContent='Pause';requestAnimationFrame(loop)}
 chooseCase();addEventListener('resize',paint)
}
