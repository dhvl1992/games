"use strict"
// ---------- training camp: the batters in the nets ----------
// A short film of what the five kinds of batter have learned about you (js/learn.js). First one of them is beaten, then you see them do
// what they have become better at: the hitter hits, the solid man drops it for a single. If nothing came out of the learning, nobody
// hits anything and no bar grows. The film never promises more than that.
// The flight of the ball and the strokes are those of the match (decide). Only the man with the ball is another: the coach throws it.
let camp=null
const campNets=(()=>{// the cage round the batter: posts, and a net that is only a thin pattern of lines
 const g=new THREE.Group(),s=document.createElement('canvas');s.width=s.height=64
 const p=s.getContext('2d');p.strokeStyle='#f4f1e6';p.lineWidth=3;p.beginPath();p.moveTo(0,0);p.lineTo(64,64);p.moveTo(64,0);p.lineTo(0,64);p.stroke()
 const wall=(w,h,x,y,z,turn,lie=0)=>{const t=new THREE.CanvasTexture(s);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/.16,h/.16);t.anisotropy=4
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(lie,turn,0);g.add(m)}
 const steel=new THREE.MeshStandardMaterial({color:'#27406b',roughness:.5,metalness:.3}),bar=(a,b)=>{const d=new V().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,d.length(),10),steel);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());m.castShadow=true;g.add(m)}
 const X=2.15,h=3.1,z0=1.2,z1=12.4
 for(const x of [-X,X]){wall(z1-z0,h,x,h/2,(z0+z1)/2,PI/2);for(const z of [z0,(z0+z1)/2,z1])bar(new V(x,0,z),new V(x,h,z));bar(new V(x,h,z0),new V(x,h,z1))}
 wall(2*X,h,0,h/2,z1,0);wall(2*X,z1-z0,0,h,(z0+z1)/2,0,PI/2);for(const z of [z0,(z0+z1)/2,z1])bar(new V(-X,h,z),new V(X,h,z))
 // Balls he has hit already.
 const red=new THREE.MeshStandardMaterial({color:'#9a1523',roughness:.45});for(const [x,z] of [[1.9,7.1],[1.72,5.2],[-1.86,6.3],[-1.6,11.9],[1.2,12.1],[1.45,11.7],[-1.95,3.6],[1.95,3.1]]){const b=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),red);b.position.set(x,.037,z);b.castShadow=true;g.add(b)}
 g.visible=false;scene.add(g);return g
})()
const coachMan={name:'COACH',num:'',tone:2,face:5},coachKit={...umpireKit,shirt:'#1f3b63',second:'#1f3b63',trim:'#ffd25e',pants:'#20242e',stripe:'#ffd25e',helm:'#1f3b63',shoe:'#f4f2ec'}
// The coach. He throws as the fielders do; between two balls he waits, and claps when it was good.
function poseCoach(p,t,dt){
 const s=shot,r=s?t-s.release+throwAt:-1,o=stand(),b=poseClock(t);p.hidden=false
 o.hip=[0,.935+.006*sin(b*2.2),0];o.spine=[.06,0,0];o.LH=[-.02,-.30,.24];o.RH=[-.02,-.27,.26];o.LE=[.6,-.7,-.3];o.RE=[-.6,-.7,-.3]
 let P=o
 if(camp.coach==='clap'){const [L,R]=clapLow(.13*abs(sin(PI*2.5*camp.now))**1.3);P.LH=L;P.RH=R;P.LE=[.9,-.6,-.2];P.RE=[-.9,-.6,-.2];P.head=[.06+.08*sin(camp.now*5),0,0];p.fig.palms(true)}
 else if(camp.coach==='joy'){const [L,R]=(camp.learned?clapHigh:clapLow)(.13*abs(sin(PI*2.6*camp.now))**1.3),k=ease(clamp(camp.now/.2));P.LH=mixA(o.LH,L,k);P.RH=mixA(o.RH,R,k);P.LE=camp.learned?[1,-.05,.35]:[.9,-.6,-.2];P.RE=camp.learned?[-1,-.05,.35]:[-.9,-.6,-.2];p.fig.palms(true)}
 else if(r>.05)P=mixP(o,throwP(r),ease(clamp((r-.05)/.2)))
 P.fly=true;p.face=0;p.P=P;place(p,P)
 const h=p.fig.b.haR;p.hand=(p.hand||new V()).set(...gripAt.pace).applyQuaternion(h.quaternion).add(h.position);p.hand.x+=p.position.x;p.hand.z+=p.position.z
}
// One ball for the film. want: 'bowled', 'poor', 'good' or 'single'.
function campBall({man,want,kind}){
 const b=batsAs[man.bats];striker={...camp.keep.striker,...man,bat:man.bat||1,skill:b[1],power:b[2],type:b[3],nerve:.7,r:0,b:0}
 const L={yorker:.78,full:3,good:5.8,short:8.3,trick:5.2}[kind],m=batSide(),hit={yorker:['straight',2],full:['loft',-12],good:['pickup',-32],short:['pull',-72],trick:['straight',4]}[kind],well=want==='good'||want==='single'
 const ready={yorker:.9,full:.6,good:-.2,short:-.9,trick:.1}[kind],seedOld=Math.random;let n=want==='good'?77:want==='poor'?91:55
 Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 try{
  ump.position.set(-.02,0,-10.3);phase='replay';shot={batter:striker,release:1.1,tap:0};poseCoach(ump,1.1,0);const hand=new V(ump.hand.x*m,ump.hand.y,ump.hand.z);let s=null
  for(const x of want==='bowled'?[.02,.07,-.03,.12]:want==='poor'?[.27,.22,.32]:[.03,0,.06,-.03,.09,-.06,.12]){
   hitter.moving=false;stance={lean:0,depth:well?ready:-ready,aggro:want==='good'?.75:.4,pace:current().stock,open:1};poseHitter(1)
   selection={speed:kind==='trick'?112:132,L,x:x*m,swing:0,kind:''};shot={batter:striker,handAtRelease:hand.clone(),release:releaseOf(),tap:releaseOf()-tapLead}
   s=decide(want==='single'?{angle:(kind==='short'?-55:34)+x*90,mode:1,charge:false}:want==='good'?{angle:hit[1]+x*90,mode:2,shot:hit[0],charge:false}:want==='poor'?{angle:28,mode:2,charge:false,miss:true}:{angle:0,mode:1,charge:false,miss:true});s.from=1
   if(well?!s.wicket&&!s.miss&&!s.edge:(want==='bowled')===(s.wicket==='Bowled'))break
  }
  if(well){s.wicket='';s.edge=false}// nobody stands in the field here
  s.man=striker;return s
 }finally{Math.random=seedOld;phase='camp'}
}
// The film, shot by shot: [seconds, which ball, from, speed (1 real time), camera(k: 0 to 1 through the shot, s), what the coach does].
// `from` is counted from the moment the ball leaves his hand.
const campEye=(x,y,z,tx,tz,level,f)=>setCamera(x,y,z,Math.atan2(tx-x,-(tz-z)),level,f)
const campSlow=side=>k=>campEye(side*batSide()*lerp(1.55,1.95,ease(k)),lerp(.62,.85,k),lerp(4.9,4.3,ease(k)),-.05*batSide(),8.7,portrait?.49:.5,portrait?.98:1.4)
const campCuts=[
 {s:2.3,ball:0,from:-3.2,rate:1,cam:k=>campEye(lerp(6.6,5.2,ease(k)),lerp(3.4,2.5,ease(k)),lerp(-1.6,.6,ease(k)),-.3,8,portrait?.36:.34,portrait?.92:1.2)},
 {s:2.1,ball:0,from:-.95,rate:1,cam:k=>campEye(-.72,2.15,lerp(-15.4,-14.7,k),.05,5,portrait?.36:.33,portrait?1.62:2.0)},
 {s:1.2,ball:0,from:1.25,rate:.8,cam:()=>{const h=hitter.fig.b.head.position,q=hitter.position,c=cos(hitter.face),n=sin(hitter.face);campEye(batSide()*1.25,1.35,5.1,q.x+h.x*c+h.z*n,9,portrait?.37:.33,portrait?1.08:1.4)}},
 {s:2.7,ball:1,from:.30,rate:t=>t<1.55?.20:.55,cam:campSlow(1)},
 {s:2.5,ball:2,from:-.05,rate:t=>t<.5?.9:.42,cam:k=>campEye(batSide()*lerp(4.3,4.0,k),1.05,7.4,0,8.5,portrait?.46:.5,portrait?.90:1.5)},
 {s:2.7,ball:3,from:.30,rate:t=>t<1.55?.20:.55,cam:campSlow(1)},
 {s:1.2,ball:3,from:1.9,rate:.5,coach:'joy',cam:k=>campEye(lerp(2.4,2.2,k),1.45,-8.6,-.05,-10.3,portrait?.38:.34,portrait?1.02:1.4)},
 {s:4.8,ball:1,from:-4.4,rate:1,end:true,cam:k=>campEye(batSide()*lerp(.75,.6,ease(k)),1.38,lerp(5.5,5.9,ease(k)),-.28*batSide(),9,portrait?.20:.32,portrait?1.02:1.4)}
]
const campLength=campCuts.reduce((a,q)=>a+q.s,0)
// One man for every kind, from the other teams. grew[kind]: {was, lv: his bar before and after, kind: the ball he waits for}.
function campMen(){const mine=teamOf(board?.team||'jigri')?.men||[],o={};for(const k of campKinds){const all=people.filter(p=>crew[p.id]?.[1]===k&&p.id!==people[0].id),l=all.filter(p=>!mine.includes(p.id)),p=l[pick(l.length)]||all[0]||people[1];o[k]={...manOf(p.id),bats:k}}return o}
function startCamp({grew,learned=true,gen=1,done=null}){
 if(camp)return
 camp={grew,learned,done,cut:-1,at:0,now:0,keep:{striker,stance,shot,phase,selection,active,elapsed}}
 const men=campMen(),gain=k=>grew[k].lv-grew[k].was+(grew[k].g||0),third=['finisher','pace','spin'].sort((a,b)=>gain(b)-gain(a))[0],act=(k,want)=>({man:men[k],want,kind:grew[k].kind})
 active=2;document.body.classList.add('camping');resetPlayers();ump.fig.wear(coachKit,coachMan,'')
 for(const p of players)p.hidden=p!==hitter&&p!==ump
 ump.coach=true;aimSpot.visible=landMark.visible=false;campNets.visible=true;pitchMark.visible=false;c.clearRect(0,0,W,H)
 camp.balls=(learned?[act(third,'bowled'),act('hitter','good'),act('solid','single'),act(third,'good')]:[act(third,'bowled'),act('hitter','poor'),act('solid','bowled'),act(third,'poor')]).map(campBall)
 campBox.innerHTML='<b></b><div class="camp-end">'+campKinds.map((k,n)=>'<div>'+face(men[k])+'<span>'+batsAs[k][0]+'</span>'+campBar(grew[k].was,learned?grew[k].lv:grew[k].was,n)+'</div>').join('')+'</div><button id="campSkip" aria-label="Skip">Skip</button>'
 $('campSkip').onclick=endCamp;campBox.hidden=false;phase='camp';elapsed=0
}
const campBar=(was,lv,n)=>'<div class="grow" role="img" aria-label="'+lv+' of 5">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=was?'on':i<=lv?'new':'')+'" style="--d:'+(.5+.16*n+.28*(i-was))+'s"></i>').join('')+'</div>'
// For looking at it alone: ?camp, or ?camp=none when nothing was learned.
addEventListener('load',()=>{const q=new URLSearchParams(location.search).get('camp');if(q===null)return;const learned=q!=='none';setTimeout(()=>startCamp({learned,grew:{hitter:{was:1,lv:3,kind:'full'},finisher:{was:1,lv:2,kind:'yorker'},pace:{was:1,lv:3,g:.1,kind:'short'},spin:{was:2,lv:3,kind:'good'},solid:{was:1,lv:3,kind:'good'}}}),1200)})
const campBox=document.createElement('div');campBox.id='camp';campBox.hidden=true;document.body.append(campBox)
function playCamp(t){
 let i=0,u=t;while(i<campCuts.length-1&&u>=campCuts[i].s)u-=campCuts[i++].s
 if(t>=campLength){endCamp();return}
 const q=campCuts[i],s=camp.balls[q.ball];camp.now=u;camp.coach=q.coach||'';shot=s
 if(i!==camp.cut){camp.cut=i;if(striker!==s.man||!i){striker=s.man;dressBatters();campBox.firstChild.textContent=q.end?'':striker.name}camp.at=q.from;for(const p of players)p.snap=p.fresh=true;melt.men.clear();hitter.fig.armClock=null;campBox.classList.toggle('end',!!q.end);if(q.coach)sound('clap');if(q.end)sound(camp.learned?'cheer':'tap',.35)}
 else camp.at+=camp.dt*(typeof q.rate==='function'?q.rate(u):q.rate)
 const at=s.release+camp.at,after=at-s.contact,v=ball.position,k=clamp(u/q.s);let broken=0,see=true
 stepOut(s,at);if(at<s.release)poseHitter(1)
 if(at>=s.release){
  const f=clamp((at-s.release)/(s.scale||1.64),0,s.incoming||1)
  if(after<0)incomingPosition(s,f,v);else sample(s,min(s.time,s.time*after/s.duration),v)
  if(f>=s.first&&!s.bounced&&after<0){s.bounced=true;sound('bounce',.7);puff(s.pitch,8,pitches[surfaceType].dust,.8,.7)}
  if(after>=0&&!s.struck){s.struck=true;if(!s.miss)sound(s.edge?'edge':'hit',s.edge?.5:1)}
  if(s.wicket==='Bowled'){broken=max(0,after-s.duration);if(broken>0){if(!s.smashed){s.smashed=true;sound('wicket')}v.x+=.9*broken;v.z+=2.2*broken;v.y=max(radius,v.y+1.4*broken-4.9*broken*broken)}}
  see=after<2.2
 }
 drawDust(camp.dt);q.cam(k,s)
 phase='replay'
 try{
  if(at<s.release){poseCoach(ump,at,0);v.copy(ump.hand)}
  showBall(see?v.clone():null,null,at)
  show(at,broken,q.coach?new V(0,0,-10):new V(0,0,8.6),q.coach?5:9)
 }finally{phase='camp'}
}
function endCamp(){
 if(!camp)return
 const {keep,done}=camp;camp=null;campNets.visible=false;campBox.hidden=true;campBox.className='';document.body.classList.remove('camping')
 ump.coach=false;({striker,stance,shot,selection,elapsed}=keep);worn={};ump.fig.wear(umpireKit,{},'');dressBatters();dressFielders();resetPlayers();active=keep.active;phase=keep.phase;cover=performance.now()
 done?.()
}
