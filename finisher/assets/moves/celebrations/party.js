"use strict";
// ---------- celebrations: who does what, and when ----------
// After a wicket: the bowler alone first, then the team.   After the match: the winners.
const joyKey={calm:1.35,twirl:1.5,archer:1.34,finger:1.4,salute:.9}// the high point of each, for the Action Lab
let party=null,lastSolo='',lastGroup='';
const choices=(list,last)=>{const q=list.filter(x=>x!==last);return q[floor(Math.random()*q.length)]};
function planParty(who,men,big=false){
 const own=['calm','twirl','archer','finger','salute'],men3=attack.map(a=>a.who).filter((q,k,all)=>q&&all.findIndex(z=>z.id===q.id)===k),taken=new Set();
 // Every bowler has his own, always the same: you get to know it. In one side no two have the same.
 for(const q of men3){let k=max(0,people.findIndex(z=>z.id===q.id))%own.length;while(taken.has(own[k])&&taken.size<own.length)k=(k+1)%own.length;taken.add(own[k]);if(q.id===current().who.id)lastSolo=own[k]}
 const way=soloWay[lastSolo],close=way.run+way.last;
 lastGroup=big?'huddle':choices(['five','huddle'],lastGroup);
 party={who,men,big,solo:lastSolo,group:lastGroup,c:new V(0,0,-6.9),run:way.run,way,close,length:close+(big?2.6:1.35)};
 for(const p of men){p.party=true;p.fresh=true}return party;
}
function endParty(){if(party)for(const p of party.men){p.party=false;p.joyHands=null;p.fig.lids=0;p.fig.palms(false);p.fig.face.userData.u.uMouth.value=0}party=null;endGrief()}
// Everybody's place at time t.
const seat=new V();
function moveParty(t){
 if(party.walk)return moveWalk(t);
 const q=party,near=q.group==='five'?.60:.50,close=ease(clamp((t-q.close-1.15)/.35)),r=q.group==='five'?lerp(.60,.50,close):near;
 q.men.forEach((p,i)=>{
  ringSpot(i,r,q.c,seat);p.hidden=false;
  if(i===0){// the bowler runs up the pitch and stops, then steps back into the ring
   const k=clamp(t/q.run),march=q.solo==='salute',gone=march?min(t,q.run)/marchBeat*marchStep:0,z=march?q.c.z-.05-(q.run/marchBeat*marchStep-gone):lerp(q.c.z-q.way.from,q.c.z-.15,1-(1-k)**1.5),w=ease(clamp((t-q.close+.40)/.45));
   p.position.set(lerp(0,seat.x,w),0,lerp(z,seat.z,w));p.moving=!march&&t<q.run-.06;p.aim=seat.clone().setZ(q.c.z+3);
  }else{// the others come from where they stood
   const from=[0,1,-1,1.55,-1.55][i],d0=7.5+i*.7,go=ease(clamp((t-q.close+1.75-.08*i)/(1.75-.08*i))),d=lerp(d0,0,go);
   p.position.set(seat.x+from*d*.62,0,seat.z-d*(i<3?.62:.18));p.moving=d>.22;p.aim=q.c;
  }
 });
}
function poseParty(p,t,dt){
 if(party.walk)return poseWalk(p,t,dt);
 const q=party,i=q.men.indexOf(p),mouth=p.fig.face.userData.u.uMouth;let P,face=Math.atan2(q.c.x-p.position.x,q.c.z-p.position.z);
 p.joyHands=null;if(i===0&&t>q.close-.3)p.fig.lids=0;
 const shout=ease(clamp((t-.12-.1*i)/.3));mouth.value=shout*(.75+.25*sin(t*13+i*2));if(p.fig.face.userData.u.uMood)p.fig.face.userData.u.uMood.value=1;
 if(p.moving){
  P=stride(p,t);
  if(i===0&&q.solo==='finger'){P.RH=[-.06,.53,.08];P.joy=1}
  else if(p===keeper){P.LH=[.20,.46+.03*sin(t*9),.10];P.RH=[-.20,.46-.03*sin(t*9),.10]}// both gloves in the air
  else if(i%2===0){P.LH=[.30,.24+.06*sin(t*9),.12];P.RH=[-.30,.24-.06*sin(t*9),.12]}
  P.LE=[.8,-.4,-.3];P.RE=[-.8,-.4,-.3];P.head=[-.15,0,0];face=i===0?0:Math.atan2(q.c.x-p.position.x,q.c.z-p.position.z);if(P.joy){p.joyHands=handsOf.finger(0);P.RE=[-.8,-.2,-.2]}
 }else if(i===0&&t<q.close-.25){
  const u=t-q.run,m=q.solo;if(u<0){P=marchP(t);face=0}else{P=soloP(m,u);face=q.way.turn}
  p.now=['bowler-joy-'+m,u-joyKey[m],q];p.fig.palms(false);p.joyHands=handsOf[m](max(0,u));
  if(m==='calm'){const k=ease(clamp((u-.62)/.3));mouth.value*=1-k;p.fig.lids=k}else if(m==='salute'){mouth.value=u>1.5?mouth.value:.05;p.fig.lids=0}else if(m==='twirl'||m==='archer')mouth.value=.10
 }
 else{
  if(i===0)face=0;p.fig.root.position.set(p.position.x,0,p.position.z);p.face=lerp(p.face,face,.5);
  P=fromShoulders(p,groupP(p,i,max(0,t-q.close),q.group,q.c,q.men));P.fly=true;
  p.fig.palms(q.group==='five'&&t>q.close-.1&&t<q.close+1.35);
 }
 settleP(p,P,face,dt,p.moving?13:i===0&&t<q.close-.25?q.solo==='salute'?30:lerp(9,30,clamp((t-q.run+.06)/.30)):22);
}
// The camera: low and close for the man, then back and round for the team.
function filmParty(t){
 if(party.walk)return filmWalk(t);
 const q=party,k=ease(clamp((t-q.close+.55)/.8)),sw=lerp(-.34,.40,ease(clamp(t/q.length))),R=lerp(lerp(4.6,3.5,ease(clamp(t/1.1))),4.1,k),x=q.c.x+sin(sw)*R,z=q.c.z+cos(sw)*R,aim=q.c.z-.1;
 setCamera(x,lerp(1.05,1.42,k),z,Math.atan2(q.c.x-x,-(aim-z)),portrait?lerp(.40,.36,k):lerp(.40,.30,k),portrait?lerp(lerp(1.05,q.way.zoom,ease(clamp((t-q.run+.35)/.8))),.96,k):lerp(1.5,1.42,k));
}
