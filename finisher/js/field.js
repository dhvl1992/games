"use strict";
// ---------- set the field: rise above the real ground and drag your men ----------
// Places are kept as the batter sees them: [angle from straight, metres from him]. Minus is his leg side.
// Ready-made fields.
const fields=[
 {name:'Attack',slips:2,at:[[-24,71],[30,68],[72,28],[112,27],[-38,28],[-72,60],[-128,27]]},
 {name:'Balanced',slips:1,at:[[-21,72],[19,71],[62,28],[84,60],[128,27],[-40,29],[-68,62],[-122,52]]},
 {name:'Defend',slips:0,at:[[-16,72],[20,71],[46,29],[78,61],[118,27],[-34,29],[-60,64],[-92,27],[-128,50]]},
 {name:'Yorker',slips:0,at:[[-12,73],[14,73],[-42,69],[46,69],[18,31],[74,28],[112,27],[-72,28],[-146,46]]},
 {name:'Off side',slips:1,at:[[24,71],[50,69],[84,62],[38,30],[66,28],[104,27],[136,54],[-30,29]]},
 {name:'Leg side',slips:0,at:[[-20,72],[-56,66],[-96,58],[-36,28],[-80,27],[25,70],[58,28],[92,27],[128,27]]},
 {name:'Short ball',slips:1,at:[[-20,71],[-58,66],[-92,59],[-126,52],[-40,28],[130,53],[60,28],[100,27]]},
 {name:'Spin',slips:1,at:[[-14,72],[24,71],[-62,62],[62,28],[92,27],[-38,28],[-52,6],[48,7]]}
]
let mapOpen=false,draft=null,draftPick=1,held=-1,heldAt=null,mapS=1,mapX=0,mapY=0
const mapCam=new THREE.PerspectiveCamera(20,1,1,900)
const copy=o=>JSON.parse(JSON.stringify(o)),mineKey=()=>day5?'finisher.field5':'finisher.field'
try{const f=JSON.parse(localStorage.getItem('finisher.field'));if(f&&[0,1,2].includes(f.slips)&&Array.isArray(f.at)&&f.at.length===9-f.slips&&f.at.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)))fields.push({name:'My field',slips:f.slips,at:f.at})}catch{}
// Where the keeper stands: fifteen metres back to the fast man, ten to the medium pacer, right up behind the stumps to a spinner.
// First slip stands two metres wide of him and a metre deeper, so that the keeper can dive across in front of him. Second slip is level with the keeper.
const keeperAt=[[.17,10.74],[.34,20.4],[.42,25]],slipsAt=[[[1.75,12.3],[3.35,11.7],[4.9,11.0],[6.4,10.2]],[[2.30,21.4],[3.95,20.5],[5.6,19.6],[7.2,18.6]],[[2.40,26.0],[4.05,25.1],[5.7,24.2],[7.35,23.2]]]
// He moves over for the angle: a ball slanted in from wide of the stumps goes on slanting past the bat.
const keeperSpot=()=>{const [x,z]=keeperAt[active]||keeperAt[2],angle=laneSide()*batSide();return [x-angle*([.10,.55,.85][active]||0),z]}
const slipSpots=()=>{const k=keeperSpot()[0];return (slipsAt[active]||slipsAt[2]).map(([x,z],i)=>[max(x,k+[1.55,1.95,1.95][active]+1.65*i),z])}// a third and a fourth slip only in a Test
const placeKeeper=()=>{const [x,z]=keeperSpot();keeper.position.set(x*batSide(),0,z)}
const menOf=plan=>[...slipSpots().slice(0,plan.slips),...plan.at.map(([a,d])=>{const p=pos(a,d);return [p.x,p.z]})]
const toScreen=(x,z)=>[mapX-batSide()*x*mapS,mapY-z*mapS]
function spotName(a,d){
 const k=abs(a),far=d<13?0:d<42?1:2,row=(a>0?[[14,'Silly mid-off','Mid-off','Long-off'],[40,'Silly mid-off','Extra cover','Deep extra cover'],[70,'Short cover','Cover','Deep cover'],[100,'Silly point','Point','Deep point'],[132,'Gully','Backward point','Deep backward point'],[181,'Slip','Short third','Third man']]
  :[[30,'Silly mid-on','Mid-on','Long-on'],[70,'Short leg','Midwicket','Deep midwicket'],[104,'Short leg','Square leg','Deep square leg'],[135,'Leg gully','Backward square leg','Deep backward square'],[181,'Leg slip','Short fine leg','Fine leg']]).find(r=>k<r[0])
 return row[far+1]
}
// Why a man cannot stand there. Empty when the field is allowed.
function broken(plan,k=-1){
 const men=menOf(plan)
 if(k>=0){
  const [x,z]=men[k]
  if(hypot(x,z)>67.8)return 'Keep him inside the rope'
  if(abs(x)<2.2&&abs(z)<12.5||hypot(x,z-9)<4)return 'Keep the pitch clear'
  if(hypot(x-keeperSpot()[0],z-keeperSpot()[1])<2.6)return 'The keeper is there'
  if(men.some(([X,Z],i)=>i!==k&&hypot(X-x,Z-z)<3))return 'Two men in one place'
 }
 // A Test has no circle, and only one of the rules for the leg side.
 if(!day5&&men.filter(([x,z])=>hypot(x,max(0,abs(z)-10.06))>27.5).length>5)return 'Only 5 men outside the circle'
 if(!day5&&men.filter(([x])=>x<0).length>5)return 'Only 5 men on the leg side'
 if(men.filter(([x,z])=>x<0&&z>9).length>2)return 'Only 2 men behind him on the leg side'
 return ''
}
function openField(){
 if(phase!=='ready'||paused||mapOpen)return
 draftPick=fieldPick;draft=copy(fields[fieldPick]);held=-1;mapOpen=true;sound('tap')
 document.body.classList.add('mapping');$('spot').className='';showPlans();mapHint();drawMap()
}
function closeFields(){if(!mapOpen)return;mapOpen=false;document.body.classList.remove('mapping');resetPlayers();resetCam();render()}
function useField(){
 if(!mapOpen)return
 if(draft.name==='My field'){const i=fields.findIndex(f=>f.name==='My field');if(i<0)fields.push(draft);else fields[i]=draft;fieldPick=fields.findIndex(f=>f.name==='My field');try{localStorage.setItem(mineKey(),JSON.stringify({slips:draft.slips,at:draft.at}))}catch{}}
 else fieldPick=draftPick
 arrange();sound('tap');closeFields()
}
// One picture of the ground from high above, with nobody on it.
function drawMap(){
 const bar=$('mapbar').getBoundingClientRect(),top=portrait?66:14,room=portrait?bar.top-top-4:H-28,wide=portrait?W-12:bar.left-20
 mapS=min(wide,room)/143;mapX=portrait?W/2:10+wide/2;mapY=top+room/2
 const h=330;mapCam.fov=2*Math.atan(H/2/(mapS*h))/rad;mapCam.aspect=W/H;mapCam.up.set(0,0,1);mapCam.position.set((mapX-W/2)/mapS,h,(mapY-H/2)/mapS);mapCam.lookAt(mapCam.position.x,0,mapCam.position.z);mapCam.updateProjectionMatrix();mapCam.updateMatrixWorld()
 const {near,far}=scene.fog,off=[...players.map(p=>p.fig.root),aimSpot,landMark,ball,leaves],was=off.map(o=>o.visible)
 off.forEach(o=>o.visible=false);scene.fog.near=2e3;scene.fog.far=3e3;gl.render(scene,mapCam);scene.fog.near=near;scene.fog.far=far;off.forEach((o,i)=>o.visible=was[i])
 $('map').setAttribute('viewBox','0 0 '+W+' '+H);showMen()
}
function showMen(){
 const kit=kits.bowl,m=batSide(),men=menOf(draft),r=portrait?10.5:9.5
 const [cx]=toScreen(0,0),r30=27.43*mapS,y0=mapY-10.06*mapS
 let out='<rect x="'+(cx-r30)+'" y="'+(y0-r30)+'" width="'+2*r30+'" height="'+(2*r30+20.12*mapS)+'" rx="'+r30+'" class="ring"/>'
 // Where this batter has already hit you.
 for(const d of deliveries)if(d.id===striker.id&&d.hit){const [x,y]=toScreen(d.end[0],d.end[1]),[a,b]=toScreen(0,9);out+='<path d="M'+a+' '+b+'L'+x+' '+y+'" stroke="'+shotColour(d)+'" class="shot"/>'}
 const word=(x,z,t)=>{const [a,b]=toScreen(x,z);return '<text x="'+a+'" y="'+b+'">'+t+'</text>'}
 out+=word(50,-34,'Off')+word(-50,-34,'Leg')
 const [kx,ky]=toScreen(...keeperSpot());out+='<circle cx="'+kx+'" cy="'+ky+'" r="'+r*.5+'" class="fixed"/>'
 const [bx,by]=toScreen(0,9);out+='<circle cx="'+bx+'" cy="'+by+'" r="'+r*.5+'" fill="'+kits.bat.shirt+'" class="bat"/>'
 men.forEach(([x,z],i)=>{
  const lock=i<draft.slips,[X,Y]=i===held&&heldAt?heldAt:toScreen(x,z)
  out+='<g class="man'+(lock?' lock':'')+(i===held?' held':'')+(i===held&&heldBad?' bad':'')+'" style="transform:translate('+X+'px,'+Y+'px)"><circle r="'+(lock?r*.5:r)+'" fill="'+kit.shirt+'"/>'+(lock?'':'<circle r="'+r*.42+'" fill="'+kit.second+'" stroke="none"/>')+'</g>'
 })
 $('map').innerHTML=out
}
function showPlans(){$('plans').innerHTML=fields.map((f,i)=>'<button data-plan="'+i+'" aria-pressed="'+(draft.name===f.name)+'">'+f.name+'</button>').join('')+(draft.name==='My field'&&!fields.some(f=>f.name==='My field')?'<button aria-pressed="true">My field</button>':'')}
let heldBad='',lastGood=null
function mapHint(text,bad){const e=$('mapHint');e.textContent=text||(deliveries.some(d=>d.id===striker.id&&d.hit)?'Drag a man. Lines: '+striker.name+'’s shots':'Drag a man to move him.');e.className=bad?'bad':''}
$('fieldset').onclick=openField;$('mapDone').onclick=useField;$('mapClose').onclick=()=>{sound('tap');closeFields()}
$('plans').onclick=e=>{const b=e.target.closest('[data-plan]');if(!b)return;draftPick=+b.dataset.plan;draft=copy(fields[draftPick]);held=-1;sound('tap');showMen();showPlans();mapHint()}
$('map').addEventListener('pointerdown',e=>{
 if(!mapOpen)return
 let best=30;held=-1
 menOf(draft).forEach(([x,z],i)=>{if(i<draft.slips)return;const [X,Y]=toScreen(x,z),d=hypot(X-e.clientX,Y-e.clientY);if(d<best){best=d;held=i}})
 if(held<0)return
 lastGood=copy(draft);heldBad='';heldAt=null;try{$('map').setPointerCapture(e.pointerId)}catch{}
 const [a,d]=draft.at[held-draft.slips];mapHint(spotName(a,d)+' · '+round(d)+' m');showMen()
})
$('map').addEventListener('pointermove',e=>{
 if(held<0||!lastGood)return
 // His marker rides a little above the finger, so you can see where he goes.
 const lift=e.pointerType==='touch'?34:0,X=e.clientX,Y=e.clientY-lift,x=batSide()*(mapX-X)/mapS,z=(mapY-Y)/mapS
 const a=Math.atan2(x,9-z)/rad,d=hypot(x,9-z),next=copy(lastGood);next.at[held-next.slips]=[+a.toFixed(1),+d.toFixed(1)]
 heldAt=[X,Y];heldBad=broken(next,held)
 if(!heldBad){draft=next;draft.name='My field'}
 mapHint(heldBad||spotName(a,d)+' · '+round(d)+' m',!!heldBad);showMen()
})
for(const n of ['pointerup','pointercancel'])$('map').addEventListener(n,()=>{if(held<0)return;held=-1;heldAt=null;lastGood=null;heldBad='';showMen();showPlans();buzz(12)})
