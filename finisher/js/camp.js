"use strict"
// ---------- training camp: a batter in the nets ----------
// A short film of what a batter has learned about you. `camp.kind` is the ball he studied, `camp.learned` is what really came out of the
// learning: if nothing did, he does not hit the last ball either. The film never promises more than that.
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
// One ball for the film. want: 'bowled', 'poor' or 'good'.
function campBall(want){
 const kind=camp.kind,L={yorker:.78,full:3,good:5.8,short:8.3,trick:5.2}[kind],m=batSide(),hit={yorker:['straight',2],full:['loft',-12],good:['pickup',-32],short:['pull',-72],trick:['straight',4]}[kind]
 const ready={yorker:.9,full:.6,good:-.2,short:-.9,trick:.1}[kind],seedOld=Math.random;let n=want==='good'?77:want==='poor'?91:55
 Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 try{
  ump.position.set(-.02,0,-10.3);phase='replay';shot={batter:striker,release:1.1,tap:0};poseCoach(ump,1.1,0);const hand=new V(ump.hand.x*m,ump.hand.y,ump.hand.z);let s=null
  for(const x of want==='bowled'?[.02,.07,-.03,.12]:want==='poor'?[.27,.22,.32]:[.03,0,.06,-.03,.09,-.06,.12]){
   hitter.moving=false;stance={lean:0,depth:want==='good'?ready:-ready,aggro:want==='good'?.75:.45,pace:current().stock,open:1};poseHitter(1)
   selection={speed:kind==='trick'?112:132,L,x:x*m,swing:0,kind:''};shot={batter:striker,handAtRelease:hand.clone(),release:releaseOf(),tap:releaseOf()-tapLead}
   s=decide(want==='good'?{angle:hit[1]+x*90,mode:2,shot:hit[0],charge:false}:want==='poor'?{angle:28,mode:2,charge:false,miss:true}:{angle:0,mode:1,charge:false,miss:true});s.from=1
   if(want==='good'?!s.wicket&&!s.miss&&!s.edge:(want==='bowled')===(s.wicket==='Bowled'))break
  }
  if(want==='good'){s.wicket='';s.edge=false}// nobody stands in the field here
  return s
 }finally{Math.random=seedOld;phase='camp'}
}
// The film, shot by shot: [seconds, which ball, from, speed (1 real time), camera(k: 0 to 1 through the shot, s), what the coach does].
// `from` is counted from the moment the ball leaves his hand.
const campEye=(x,y,z,tx,tz,level,f)=>setCamera(x,y,z,Math.atan2(tx-x,-(tz-z)),level,f)
const campCuts=[
 {s:2.6,ball:0,from:-3.2,rate:1,cam:k=>campEye(lerp(6.6,5.2,ease(k)),lerp(3.4,2.5,ease(k)),lerp(-1.6,.6,ease(k)),-.3,8,portrait?.36:.34,portrait?.92:1.2)},
 {s:2.15,ball:0,from:-.95,rate:1,cam:k=>campEye(-.72,2.15,lerp(-15.4,-14.7,k),.05,5,portrait?.36:.33,portrait?1.62:2.0)},
 {s:1.5,ball:0,from:1.25,rate:.8,cam:(k,s)=>{const h=hitter.fig.b.head.position,q=hitter.position,c=cos(hitter.face),n=sin(hitter.face),hx=q.x+h.x*c+h.z*n;campEye(batSide()*1.25,1.35,lerp(5.0,5.2,k),hx,9,portrait?.37:.33,portrait?1.08:1.4)}},
 {s:2.0,ball:1,from:-.10,rate:.62,cam:k=>campEye(batSide()*lerp(4.3,4.0,k),1.05,7.4,0,8.7,portrait?.46:.5,portrait?.95:1.5)},
 {s:1.4,ball:1,from:9,rate:0,coach:'clap',cam:k=>campEye(lerp(2.3,2.15,k),1.5,-8.6,-.05,-10.3,portrait?.33:.32,portrait?1.15:1.5)},
 {s:1.3,ball:2,from:-.85,rate:1,cam:k=>campEye(-.72,2.15,lerp(-15.0,-14.6,k),.05,5,portrait?.36:.33,portrait?1.62:2.0),until:.42},
 {s:2.7,ball:2,from:.42,rate:t=>t<1.35?.20:.55,cam:k=>campEye(batSide()*lerp(1.55,1.95,ease(k)),lerp(.62,.85,k),lerp(4.9,4.3,ease(k)),-.05*batSide(),8.7,portrait?.49:.5,portrait?.98:1.4)},
 {s:1.5,ball:2,from:1.9,rate:.5,coach:'joy',cam:k=>campEye(lerp(2.4,2.2,k),1.45,-8.6,-.05,-10.3,portrait?.38:.34,portrait?1.02:1.4)},
 {s:3.9,ball:2,from:-4.4,rate:1,end:true,cam:k=>campEye(batSide()*lerp(.75,.6,ease(k)),1.38,lerp(5.5,5.9,ease(k)),-.28*batSide(),9,portrait?.31:.32,portrait?1.02:1.4)}
]
const campLength=campCuts.reduce((a,q)=>a+q.s,0)
function startCamp(man,{kind='yorker',learned=true,before=1,after=4,done=null}={}){
 if(camp)return
 camp={kind,learned,before,after,done,cut:-1,at:0,now:0,keep:{striker,stance,shot,phase,selection,active,elapsed,bat:kits.bat}}
 const b=batsAs[man.bats];active=2;striker={...striker,...man,id:man.id,bat:man.bat||1,skill:b[1],power:b[2],type:b[3],nerve:.7,r:0,b:0}
 document.body.classList.add('camping');resetPlayers();dressBatters();ump.fig.wear(coachKit,coachMan,'')
 for(const p of players)p.hidden=p!==hitter&&p!==ump
 ump.coach=true;aimSpot.visible=landMark.visible=false;campNets.visible=true;pitchMark.visible=false;c.clearRect(0,0,W,H)
 camp.balls=[campBall('bowled'),campBall('poor'),campBall(learned?'good':'bowled')]
 campBox.innerHTML='<b>'+man.name+'</b><div class="camp-end">'+campCard(kind,before,learned?after:before,learned)+'</div><button id="campSkip" aria-label="Skip">Skip</button>'
 $('campSkip').onclick=endCamp;campBox.hidden=false;phase='camp';elapsed=0
}
// The last picture: the pitch, and his eye on the place where he now waits for you. Below it the bar that grew.
function campCard(kind,before,after,learned){
 const at=y=>{const k=y/150;return [60-lerp(25,56,k),60+lerp(25,56,k)]},rows=[['yorker',8,32],['full',32,62],['good',62,102],['short',102,146]],hot=rows.find(r=>r[0]===kind),mid=hot?(hot[1]+hot[2])/2-1:78
 const eye='<g class="eye" transform="translate(60 '+mid+')"><path d="M-17 0Q0-14 17 0Q0 14-17 0z"/><circle r="5.4"/></g>'+(kind==='trick'?'<g class="slow" transform="translate(60 118)"><circle r="12"/><path d="M0-7V0l5 3"/></g>':'')
 return '<svg viewBox="0 0 120 152" role="img" aria-label="He studied: '+kind+'">'+rows.map(([k,y,z])=>{const [a,c]=at(y),[d,e]=at(z-2);return '<path class="'+(k===kind?learned?'hot':'cold':'')+'" d="M'+a+' '+y+'H'+c+'L'+e+' '+(z-2)+'H'+d+'z"/>'}).join('')+'<path class="st" d="M55 1v11M60 1v11M65 1v11"/>'+(learned?eye:'')+'</svg>'
  +'<div class="grow" role="img" aria-label="'+after+' of 5">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=before?'on':i<=after?'new':'')+'" style="--d:'+(.5+.28*(i-before))+'s"></i>').join('')+'</div>'
}
// For looking at it alone: ?camp, or ?camp=short, ?camp=yorker,none
addEventListener('load',()=>{const q=new URLSearchParams(location.search).get('camp');if(q===null)return;const [kind,none]=q.split(',');setTimeout(()=>startCamp(manOf('mitul'),{kind:['yorker','full','good','short','trick'].includes(kind)?kind:'yorker',learned:none!=='none'}),1200)})
const campBox=document.createElement('div');campBox.id='camp';campBox.hidden=true;document.body.append(campBox)
function playCamp(t){
 let i=0,u=t;while(i<campCuts.length-1&&u>=campCuts[i].s)u-=campCuts[i++].s
 if(t>=campLength){endCamp();return}
 const q=campCuts[i],s=camp.balls[q.ball];camp.now=u;camp.coach=q.coach||'';shot=s
 if(i!==camp.cut){camp.cut=i;camp.at=q.from;for(const p of players)p.snap=p.fresh=true;melt.men.clear();hitter.fig.armClock=null;campBox.classList.toggle('end',!!q.end);if(q.coach)sound('clap');if(q.end)sound(camp.learned?'cheer':'tap',.35)}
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
