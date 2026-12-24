"use strict"
// ---------- moves made in the Action Lab, on top of the game's own ----------
// A move is only a difference: how far every part of the body is from the game's own pose, 60 rows a second. So the batter still finds
// every ball, a left-hander is the mirror image, and the game works the same when there is no move at all.
// Where moves come from: this phone (made here and switched on) and the account (table game_actions, only the live ones).
const liveMoves={all:{},
 from:{cloud:[],here:[]},
 // several moves for one action: a random one each time
 fill(){const all={},add=m=>{if(m?.d?.v===1&&Array.isArray(m.d.rows)&&m.d.rows.length===m.d.n&&m.d.cols.every(c=>Number.isInteger(c)&&c>=0&&c<54))(all[m.who+'-'+m.action]??=[]).push(m.d)}
  const mine=new Set(this.from.here.map(m=>m.id));this.from.here.filter(m=>m.live).forEach(add);this.from.cloud.filter(m=>!mine.has(m.id)).forEach(add);this.all=all},
 local(){let list=[];try{list=JSON.parse(localStorage.getItem('finisher.lab'))||[]}catch{}this.from.here=Array.isArray(list)?list.map(m=>({id:m.id,who:m.who,action:m.action,live:!!m.live&&!m.gone,d:m.data?.d})):[];try{this.from.cloud=JSON.parse(localStorage.getItem('finisher.moves'))||[]}catch{}this.fill()},
 async cloud(){
  try{
   const r=await fetch(CLOUD.url+'/rest/v1/game_actions?select=id,who,action,d:data->d&live=is.true&game=eq.'+CLOUD.game,{headers:{apikey:CLOUD.key}});if(!r.ok)return
   const list=await r.json();if(!Array.isArray(list))return;this.from.cloud=list;try{localStorage.setItem('finisher.moves',JSON.stringify(list))}catch{}this.fill()
  }catch{}// no internet: the ones from last time
 },
 pick(name){const a=this.all[name];return a?a[floor(Math.random()*a.length)]:null}
}
// One move for the whole ball, the same in the replay.   by: what it belongs to (the ball, the catch, the party)
const chosenMoves=new WeakMap(),moveFor=(by,name)=>{
 if(!liveMoves.all[name])return null;let m=chosenMoves.get(by);if(!m)chosenMoves.set(by,m={});return name in m?m[name]:m[name]=liveMoves.pick(name)
}
// The row at a moment.   rel: seconds from the key moment (bat meets ball, release, catch)
function moveRow(d,rel,hold=0){
 const R=new Float32Array(54);let f=d.key+rel*60,k=1
 if(d.still)f=d.key
 else{if(f<0||f>d.n-1+hold*60)return null;const last=d.n-1;k=ease(clamp(f/7))*(hold?1-ease(clamp((f-last)/(hold*60))):ease(clamp((last-f)/7)));f=min(f,last-.001)}
 const i=floor(f),q=f-i,a=d.rows[i],b=d.rows[min(d.n-1,i+1)];d.cols.forEach((c,n)=>{R[c]=(a[n]+(b[n]-a[n])*q)*.001*k});return R
}
const moveParts=['hip','hipR','spine','head','LF','RF','LA','RA','LK','RK','LE','RE']
function movedBody(P,R){
 const o={...P};moveParts.forEach((k,p)=>{
  let v=P[k]||(k==='LK'?[.1,0,1]:k==='RK'?[-.1,0,1]:k==='LE'?[.5,-.7,-.5]:k==='RE'?[-.5,-.7,-.5]:null)
  if(k[1]==='E'||k[1]==='K'){const l=hypot(...v)||1;v=v.map(x=>x/l)}
  o[k]=[0,1,2].map(n=>(v[n]||0)+R[p*3+n])})
 return o
}
// Everybody without a bat.   now: [action, seconds from the key moment, what it belongs to, left-handed]
function editPose(p,P){
 const w=p.now;p.now=null;if(!w)return P;const d=moveFor(w[2]||p,w[0]),R=d&&moveRow(d,w[1]);if(!R)return P
 let Q=w[3]?mirrorP(P):P;const rel=Q.rel,add=(k,n)=>[0,1,2].map(i=>Q[k][i]+R[n+i])
 if(rel){Q=Object.assign(movedBody(Q,R),{LH:add('LH',36),RH:add('RH',39)})}
 else{// hands are places here: keep them where they were from the shoulders
  const f=p.fig;f.pose(Q);const S=['L','R'].map(s=>f.shoulder[s].clone());Q={...movedBody(Q,R),LH:[Q.LH[0]-S[0].x+R[36],Q.LH[1]-S[0].y+R[37],Q.LH[2]-S[0].z+R[38]],RH:[Q.RH[0]-S[1].x+R[39],Q.RH[1]-S[1].y+R[40],Q.RH[2]-S[1].z+R[41]],rel:true}
 }
 Q.fly=true;for(const s of ['L','R'])Q[s+'F'][1]=max(min(.085,P[(w[3]?(s==='L'?'R':'L'):s)+'F'][1]),Q[s+'F'][1])
 return w[3]?mirrorP(Q):Q
}
// A move that stops early (d.stop): from the ball on the batter's own time runs out softly, so body and bat stop together.
// Not when he misses or is bowled: then the game's own move and his reaction are shown.
const stopMove=()=>{const s=shot;if(!s?.decided||hitter.moving||s.duck||s.leave||s.miss||s.edge||s.wicket==='Bowled'||s.wicket==='Stumped')return null;const d=moveFor(s,'batter-'+s.shot);return d?.stop>0?d:null}
function batterTime(t){const d=t>(shot?.contact??1e9)&&stopMove();return d?shot.contact+d.stop*(1-Math.exp((shot.contact-t)/d.stop)):t}
// The batter: body, bat and both gloves. The bat stays where the game put it at the ball, whatever the move does.
function editBatter(t){
 const s=shot,f=hitter.fig;if(!s?.decided||t<=0||hitter.moving||s.duck||s.leave||hitter.hidden||!f.baseP)return
 const d=moveFor(s,'batter-'+s.shot);if(!d||d.stop&&!stopMove())return
 const rel=(t-s.contact)/(t<s.contact?s.scale||1:1),R=moveRow(d,rel,d.stop?600:.7);if(!R)return
 const m=batSide(),flip=v=>m<0?new V(-v.x,v.y,v.z):v,B=m<0?mirrorP(f.baseP):f.baseP,P=movedBody(B,R)
 if(d.stop&&rel>.1)P.head=mixA(P.head,[.05,clamp(PI/2-m*s.a*rad,-.8,2.6),0],ease(clamp((rel-.1)/.34)))// he stands still, his eyes follow the ball
 const spin=new V(R[39],R[40],R[41]),a=spin.length(),dq=a>1e-6?new Q4().setFromAxisAngle(spin.divideScalar(a),a):new Q4()
 const at=q=>new V(...q),g0=flip(f.baseG.clone()),g=g0.clone().add(at([R[36],R[37],R[38]]))
 const blade=new V(0,-1,0).applyQuaternion(f.baseQ),look=new V(0,0,1).applyQuaternion(f.baseQ),dir=flip(blade).applyQuaternion(dq),face=flip(look).applyQuaternion(dq)
 // How far the move would take the blade off this ball at the hit: taken back softly around it.
 const K=moveRow(d,0),sk=at([K[39],K[40],K[41]]),ak=sk.length(),qk=ak>1e-6?new Q4().setFromAxisAngle(sk.divideScalar(ak),ak):new Q4(),b=s.strike.ball.clone().sub(s.strike.grip),near=Math.exp(-((rel/.1)**2))
 g.addScaledVector(b.clone().applyQuaternion(qk).sub(b).add(at([K[36],K[37],K[38]])),-near)
 P.rel=false;P.fly=true;const hand=s=>at(B[s+'H']).sub(g0).applyQuaternion(dq).add(at(s==='L'?[R[42],R[43],R[44]]:[R[45],R[46],R[47]]))
 const L=hand('L'),RH=hand('R')
 const put=()=>{P.LH=L.clone().add(g).toArray();P.RH=RH.clone().add(g).toArray();f.pose(m<0?mirrorP(P):P)}
 put()
 for(let i=0;i<3;i++){let far=0;for(const [h,s] of [[L,m<0?'R':'L'],[RH,m<0?'L':'R']]){const v=h.clone().add(g).sub(flip(f.shoulder[s].clone())),l=v.length();if(l>.548){far=1;g.addScaledVector(v,-(l-.548)/l*smooth(0,.03,abs(rel)))}}if(!far)break}
 put()
 const hand1=flip(g.clone()),d1=flip(dir.clone());f.swingBat(hand1.x,hand1.y,hand1.z,d1,flip(face.clone()))
 // The gloves remember the picture before, so that they do not jump on the handle.
 const top=m>0?'L':'R',low=m>0?'R':'L',keep={},was=f.labHold,h=was&&was.s===s?rel-was.rel:-1,prior=h>=0&&h<.1?was.keep:null;closeHand(f,top,hand1,d1,prior,keep,max(h,1/240));closeHand(f,low,hand1.clone().addScaledVector(d1,.125),d1,prior,keep,max(h,1/240));f.labHold={s,rel,keep}
}
liveMoves.local()
addEventListener('load',()=>{if(!/[?&](batlab|test|nolive)/.test(location.search))liveMoves.cloud()})

// ---------- opening the lab from the settings or the pause menu ----------
// It opens on what you have just seen: the last shot, or the bowler you have chosen. The game waits underneath.
const labAt=()=>shot?.decided&&shotBook[shot.shot]&&!shot.duck&&!shot.leave?'batter-'+shot.shot:'batter-cover'
document.addEventListener('click',e=>{
 if(!e.target.closest?.('.openLab'))return
 const f=document.createElement('iframe');f.title='Action Lab';f.allow='clipboard-write; clipboard-read';f.src='lab.html?v='+(document.currentScript?.src||document.querySelector('script[src*="moves-live"]').src).split('v=')[1]+'#'+labAt()
 $('lab').replaceChildren(f);$('lab').showModal()
})
const shutLab=()=>{if($('lab').open)$('lab').close();$('lab').replaceChildren();liveMoves.local()}
addEventListener('message',e=>{if(e.origin===location.origin&&e.data==='lab-close')shutLab()})
addEventListener('DOMContentLoaded',()=>$('lab').addEventListener('cancel',e=>{e.preventDefault();shutLab()}))
