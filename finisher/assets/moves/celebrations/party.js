"use strict";
// ---------- celebrations: who does what, and when ----------
// After a wicket: the bowler alone first, then the team.   After the match: the winners.
const joyKey={roar:26/60,sky:34/60,wide:27/60,ear:40/60,jump:31/60,wings:30/60,leap:27/60}// the high point of each, for the Action Lab
let party=null,lastSolo='',lastGroup='';
const choices=(list,last)=>{const q=list.filter(x=>x!==last);return q[floor(Math.random()*q.length)]};
function planParty(who,men,big=false){
 const own=['roar','sky','wide','ear','jump','wings','leap'];lastSolo=own[max(0,people.findIndex(p=>p.id===current().who.id))%own.length];// every bowler has his own, always the same: you get to know it
 lastGroup=big?'huddle':choices(['five','huddle'],lastGroup);
 party={who,men,big,solo:lastSolo,group:lastGroup,c:new V(0,0,-6.9),run:.62,close:big?2.35:2.15,length:big?5.6:4.7};
 for(const p of men){p.party=true;p.fresh=true}return party;
}
function endParty(){if(party)for(const p of party.men){p.party=false;p.fig.palms(false);p.fig.face.userData.u.uMouth.value=0}party=null;endGrief()}
// Everybody's place at time t.
const seat=new V();
function moveParty(t){
 if(party.walk)return moveWalk(t);
 const q=party,near=q.group==='five'?.60:.50,close=ease(clamp((t-q.close-1.15)/.35)),r=q.group==='five'?lerp(.60,.50,close):near;
 q.men.forEach((p,i)=>{
  ringSpot(i,r,q.c,seat);p.hidden=false;
  if(i===0){// the bowler runs up the pitch and stops, then steps back into the ring
   const k=clamp(t/q.run),jump=q.solo==='leap',z=lerp(q.c.z-(jump?5.6:4.3),q.c.z-(jump?1.75:.15),1-(1-k)**1.5)+(jump?joyGone(t-q.run):0),w=ease(clamp((t-q.close+.45)/.45));
   p.position.set(lerp(q.solo==='wings'?.5*sin(t*2.6)*(1-w):0,seat.x,w),0,lerp(z,seat.z,w));p.moving=t<q.run-.06;p.aim=seat.clone().setZ(q.c.z+3);
  }else{// the others come from where they stood
   const from=[0,1,-1,1.55,-1.55][i],d0=6.5+i*.7,go=ease(clamp((t-.25-.06*i)/(q.close-.25-.06*i+.05))),d=lerp(d0,0,go);
   p.position.set(seat.x+from*d*.62,0,seat.z-d*(i<3?.62:.18));p.moving=d>.22;p.aim=q.c;
  }
 });
}
function poseParty(p,t,dt){
 if(party.walk)return poseWalk(p,t,dt);
 const q=party,i=q.men.indexOf(p),mouth=p.fig.face.userData.u.uMouth;let P,face=Math.atan2(q.c.x-p.position.x,q.c.z-p.position.z);
 const shout=ease(clamp((t-.12-.1*i)/.3));mouth.value=shout*(.75+.25*sin(t*13+i*2));if(p.fig.face.userData.u.uMood)p.fig.face.userData.u.uMood.value=1;
 if(p.moving){
  P=stride(p,t);const wing=i===0&&q.solo==='wings';
  if(wing){P.LH=[.52,.04+.08*sin(t*7),-.04];P.RH=[-.52,.04-.08*sin(t*7),-.04];P.spine[2]+=.12*sin(t*5)}
  else if(p===keeper){P.LH=[.20,.46+.03*sin(t*9),.10];P.RH=[-.20,.46-.03*sin(t*9),.10]}// both gloves in the air
  else if(i%2===0){P.LH=[.30,.24+.06*sin(t*9),.12];P.RH=[-.30,.24-.06*sin(t*9),.12]}
  P.LE=[.8,-.4,-.3];P.RE=[-.8,-.4,-.3];P.head=[-.15,0,0];face=i===0?0:Math.atan2(q.c.x-p.position.x,q.c.z-p.position.z);
 }else if(i===0&&t<q.close-.30){P=q.solo==='leap'?joyLeapP(t-q.run):soloP(q.solo,t-q.run);face=0;p.now=['bowler-joy-'+q.solo,t-q.run-joyKey[q.solo],q];p.fig.palms(q.solo==='ear'&&t>q.run+.15)}
 else{
  if(i===0)face=0;p.fig.root.position.set(p.position.x,0,p.position.z);p.face=lerp(p.face,face,.5);
  P=fromShoulders(p,groupP(p,i,max(0,t-q.close),q.group,q.c,q.men));P.fly=true;
  p.fig.palms(q.group==='five'&&t>q.close-.1&&t<q.close+1.35);
 }
 settleP(p,P,face,dt,p.moving?13:22);
}
// The camera: low and close for the man, then back and round for the team.
function filmParty(t){
 if(party.walk)return filmWalk(t);
 const q=party,k=ease(clamp((t-q.close+.55)/.8)),sw=lerp(-.34,.40,ease(clamp(t/q.length))),R=lerp(lerp(4.6,3.5,ease(clamp(t/1.1))),4.1,k),x=q.c.x+sin(sw)*R,z=q.c.z+cos(sw)*R,aim=q.c.z-.1;
 setCamera(x,lerp(1.05,1.42,k),z,Math.atan2(q.c.x-x,-(aim-z)),portrait?lerp(.40,.36,k):lerp(q.solo==='leap'?.45:.40,.30,k),portrait?lerp(1.05,.96,k):lerp(1.5,1.42,k));
}
