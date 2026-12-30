"use strict";
// ---------- celebrations: who does what, and when ----------
// After a wicket: the bowler alone first, then the team.   After the match: the winners.
const joyKey={calm:1.35,twirl:1.5,archer:1.34,finger:1.4,salute:.9}// the high point of each, for the Action Lab
let party=null,lastSolo='';
function planParty(who,men,big=false){
 const own=['calm','twirl','archer','finger','salute'],men3=attack.map(a=>a.who).filter((q,k,all)=>q&&all.findIndex(z=>z.id===q.id)===k),taken=new Set();
 // Every bowler has his own, always the same: you get to know it. In one side no two have the same.
 for(const q of men3){let k=max(0,people.findIndex(z=>z.id===q.id))%own.length;while(taken.has(own[k])&&taken.size<own.length)k=(k+1)%own.length;taken.add(own[k]);if(q.id===current().who.id)lastSolo=own[k]}
 const way=soloWay[lastSolo],close=way.run+way.last;
 party={who,men,big,solo:lastSolo,c:new V(0,0,-6.9),stand:new V(0,0,-7.05),run:way.run,way,close};party.length=planMates(party);
 for(const p of men){p.party=true;p.fresh=p.snap=true;p.wx=p.wt=p.lx=p.lz=p.head1=null;p.way1=Math.random()}return party;
}
function endParty(){if(party?.film)endCupFilm();if(party)for(const p of party.men){p.party=false;p.joyHands=null;p.wx=p.wt=p.lx=p.lz=p.head1=null;p.fig.lids=0;p.fig.palms(false);p.fig.face.userData.u.uMouth.value=0}party=null;endGrief()}
// Everybody's place at time t.
const seat=new V();
function moveParty(t){
 if(party.film)return party.film.move(t);
 if(party.walk)return moveWalk(t);
 const q=party;
 q.men.forEach((p,i)=>{
  p.moving=false;p.hidden=false;
  if(i===0){// the bowler runs up the pitch, stops, has his moment, and then turns to his mates
   const k=clamp(t/q.run),march=q.solo==='salute',gone=march?min(t,q.run)/marchBeat*marchStep:0;
   p.position.set(0,0,march?q.c.z-.05-(q.run/marchBeat*marchStep-gone):lerp(q.c.z-q.way.from,q.c.z-.15,1-(1-k)**1.5));p.moving=!march&&t<q.run-.06;p.aim=seat.set(0,0,q.c.z+3).clone();return
  }
  const m=q.meet[i-1];
  if(m){matePlace(m,q.stand,t,p.position);p.hidden=t<m.at-mateLead}
  else{const u=max(0,t-q.close+1.2);p.position.set(q.stand.x-q.side*(3.1-.75*u),0,q.stand.z-3.6+.55*u);p.hidden=u<=0}// one more, behind them, clapping
 });
}
function poseParty(p,t,dt){
 if(party.film)return party.film.pose(p,t,dt);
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
 else if(i===0){// one after the other: he turns to each, and their palms meet
  const next=q.meet.reduce((a,m)=>abs(t-m.at)<abs(t-a.at)?m:a),u=t-next.at,go=ease(clamp((t-q.close+.25)/.5));
  P=stand();P.hip=[0,.925+.008*sin(t*5),0];P.LF=[.17,.085,.05];P.RF=[-.17,.085,-.05];P.LK=[.15,0,1];P.RK=[-.15,0,1];P.LH=[.12,-.46,.10];P.RH=[-.12,-.46,.10];P.LE=[.5,-.4,-.7];P.RE=[-.5,-.4,-.7];
  face=next.from*.80*go;P.spine[1]=.14*Math.sign(next.from)*go;p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face;
  clapHands(p,P,u,p.position,next.p.position,next.how,true);P.head=[-.05,clamp(wrapA(Math.atan2(next.p.position.x-p.position.x,next.p.position.z-p.position.z)-p.face),-.9,.9),0];
  mouth.value=.35+.35*sin(t*9)**2;
 }else{
  const m=q.meet[i-1],b=q.men[0].position,dx=p.position.x-(p.lx??p.position.x),dz=p.position.z-(p.lz??p.position.z);if(hypot(dx,dz)>.0015&&hypot(dx,dz)<.4)p.head1=Math.atan2(dx,dz);p.lx=p.position.x;p.lz=p.position.z;
  const to=Math.atan2(b.x-p.position.x,b.z-p.position.z),u=m?t-m.at:9,look=m?ease(clamp((u+1.0)/.3))*(1-ease(clamp((u-.22)/.45))):0;
  P=strollP(p,t);face=to+wrapA((p.head1??to)-to)*(1-look);p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face;
  P.head=[-.05,clamp(wrapA(to-p.face),-1,1)*(u<1.1?1:.35),0];
  const w=m?clapHands(p,P,u,p.position,b,m.how):0;
  if(!w&&(!m||u>.5||u<-.9)&&p!==keeper){// on the way there and afterwards he claps for him
   const on=m?ease(clamp(u>0?(u-.55)/.25:(-u-.9)/.25)):1,[L,R]=clapLow(.11*abs(sin(PI*2.3*t+i*1.7))**1.2);P.LH=mixA(P.LH,L,on);P.RH=mixA(P.RH,R,on);P.LE=mixA(P.LE,[.9,-.6,-.2],on);P.RE=mixA(P.RE,[-.9,-.6,-.2],on);p.joyHands={L:[['flat',on],['rest',1-on]],R:[['flat',on],['rest',1-on]]}
  }
  mouth.value=.25+.35*sin(t*8+i*2)**2;
 }
 settleP(p,P,face,dt,p.moving?13:i===0?t<q.close-.25?q.solo==='salute'?30:lerp(9,30,clamp((t-q.run+.06)/.30)):lerp(8,34,clamp((t-q.close+.25)/.55)):40);
}
// The camera: low and close for the man. When his mates come it stays with their heads and hands.
function filmParty(t){
 if(party.film)return party.film.look(t);
 if(party.walk)return filmWalk(t);
 const q=party,k=ease(clamp((t-q.close+.35)/.8)),sw=lerp(lerp(-.34,.22,ease(clamp(t/q.close))),-.10*q.side+.05*sin(t*.9),k),R=lerp(lerp(4.6,3.5,ease(clamp(t/1.1))),3.0,k),g=q.meet.map(m=>Math.exp(-(((t-m.at)/.42)**2))),mid=.30*k*q.meet.reduce((a,m,i)=>a+g[i]*Math.sign(m.from),0)/(.25+g.reduce((a,b)=>a+b,0)),X=q.c.x+mid,x=X+sin(sw)*R,z=q.c.z+cos(sw)*R,aim=q.c.z-.1;// a little to the side of the man who is with him
 setCamera(x+.012*sin(t*2.3)*k,lerp(1.05,1.50,k)+.01*sin(t*3.1)*k,z,Math.atan2(X-x,-(aim-z)),portrait?lerp(.40,.37,k):lerp(.40,.34,k),portrait?lerp(lerp(1.05,q.way.zoom,ease(clamp((t-q.run+.35)/.8))),1.12,k):lerp(1.5,1.62,k));
}
