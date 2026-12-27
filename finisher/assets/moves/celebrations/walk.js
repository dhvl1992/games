"use strict";
// ---------- celebrations: the victory walk ----------
// The match is won. The whole team walks to the crowd, in small loose groups, and claps with the hands above the head.
// The groups, the distances and the clapping were studied in footage of a real team. The steps are from a recorded walk (see feelings.js).
// One line for each man: [to the side, ahead (metres), what he does, his pace of clapping].
//   high: claps above his head.  low: claps before his chest.  wave: an arm up to the crowd.  walk: just walks.  arm: his arm round the man beside him.
const walkers=[
 [.10,3.30,'high',2.5],[1.28,3.05,'high',2.35],[-1.20,3.55,'arm',0],[-.70,3.52,'mate',0],[-2.75,3.85,'high',2.6],
 [-1.75,.55,'low',2.7],[-.72,.35,'walk',0],[.38,0,'low',2.45],[2.30,.85,'low',2.8],[1.42,-.35,'high',2.3],[3.05,.10,'wave',0]];
let walkWay=5;const walkFrom=43,walkPace=1.10,walkStep=1.04,walkCut=3.7,walkBack=5.1,walkLength=8.6;// the side of the ground they go to, and when the pictures change
const walkAt=(x,z,out)=>{const s=sin(walkWay),c=cos(walkWay);return out.set(s*(walkFrom+z)+c*x,0,c*(walkFrom+z)-s*x)};
function planWalk(men){
 walkWay=Math.random()<.5?3.56:5;// both have a full stand on every ground
 party={men,walk:true,big:true,length:walkLength};
 men.forEach((p,i)=>{p.party=true;p.fresh=p.snap=true;p.stepAt=i===3?men[2].stepAt:Math.random()});return party;
}
function moveWalk(t){party.men.forEach((p,i)=>{const [x,z]=walkers[i];p.hidden=false;p.moving=false;walkAt(x+.05*sin(t*.7+i*2),z+walkPace*t,p.position)})}
// Hands from the shoulders. w: how far the palms are apart, 0 when they meet.
const clapHigh=w=>[[-.137+w,.50-.10*w,.13],[.137-w,.50-.10*w,.13]],clapLow=w=>[[-.150+w,-.15,.36-.10*w],[.150-w,-.13,.36-.10*w]];
function poseWalk(p,t,dt){
 const i=party.men.indexOf(p),[,,kind,beat]=walkers[i],o=recorded(track(sadWalk,(p.stepAt+walkPace*t/walkStep)%1),0),swing=(o.RF[2]-o.LF[2])*.24,u=p.fig.face.userData.u;
 // Upright and proud, not like the man who is out: chest open, eyes on the stands, arms that swing against the legs.
 o.fly=true;o.hip[1]+=.012;o.spine[0]=.02;o.head=[-.10+.03*sin(t*1.3+i),.22*sin(t*.55+i*1.9),0];
 o.LH=[.085,-.485,.03+swing];o.RH=[-.085,-.485,.03-swing];o.LE=[.35,-.3,-1];o.RE=[-.35,-.3,-1];o.LW=o.RW=[0,0];
 if(beat){
  // He does not clap all the time: some seconds, then his arms come down for a while.
  const on=i===0?1:kind==='high'?ease(clamp((sin(t*.62+i*2.1)+.93)/.10)):ease(clamp((sin(t*.5+i*1.7)+.85)/.22)),w=.13*abs(sin(PI*beat*t+i))**1.3,[L,R]=(kind==='high'?clapHigh:clapLow)(w),up=kind==='high';
  o.LH=mixA(o.LH,L,on);o.RH=mixA(o.RH,R,on);o.LE=mixA(o.LE,up?[1,-.05,.35]:[.9,-.6,-.2],on);o.RE=mixA(o.RE,up?[-1,-.05,.35]:[-.9,-.6,-.2],on);if(up)o.spine[0]-=.05*on;
 }else if(kind==='wave'){const s=sin(t*5.2);o.RH=[-.17-.10*s,.50-.02*abs(s),.06];o.RE=[-1,-.1,.1]}
 else if(kind==='arm'||kind==='mate'){// over the shoulder, round the back
  const q=party.men[kind==='arm'?3:2],s=kind==='arm'?1:-1;p.fig.root.position.set(p.position.x,0,p.position.z);p.fig.root.rotation.y=p.face=walkWay;
  const c=cos(walkWay),n=sin(walkWay),far=s*(s>0?.13:-.02),v=reachFor(p,q.position.x+c*far+n*(s>0?.05:-.09),s>0?1.49:1.10,q.position.z-n*far+c*(s>0?.05:-.09)),S=o.LH;
  if(!p.snap){p.fig.pose({...o});const g=p.fig.shoulder[s>0?'L':'R'];if(s>0){o.LH=[v[0]-g.x,v[1]-g.y,v[2]-g.z];o.LE=[.6,.1,-.8]}else{o.RH=[v[0]-g.x,v[1]-g.y,v[2]-g.z];o.RE=[-.6,-.5,-.7]}}
  if(kind==='arm'){const f=.5+.5*sin(t*3.1);o.RH=mixA([-.24,.28,.20],[-.22,.44,.10],f);o.RE=[-.8,-.6,.1]}// the other fist goes up
 }
 p.fig.palms(!!beat||kind==='wave');feel(p,1,kind==='low'||kind==='walk'?0:.35+.25*sin(t*3+i),0);
 settleP(p,o,walkWay,dt,60);
}
// First from behind and above: the team, their long shadows, and the people on their feet. Then from in front, as they come closer.
function filmWalk(t){
 const v=walkSpotAt;
 if(t<walkBack){const k=t/walkCut;walkAt(.25,lerp(-9.6,-7.0,k),v);const x=v.x,z=v.z;setCamera(x,lerp(6.3,5.6,k),z,PI-walkWay,portrait?.17:.15,portrait?1.30:1.5);return}
 const q=(t-walkBack)/(walkLength-walkBack);walkAt(lerp(.4,-.6,q),lerp(8.2,8.4,q)+walkPace*t,v);walkAt(-.52,3.4+walkPace*t,seat);
 setCamera(v.x,1.42,v.z,Math.atan2(seat.x-v.x,-(seat.z-v.z)),portrait?.34:.32,portrait?.92:1.35);
}
const walkSpotAt=new V(),walkFocus=t=>walkAt(.2,2+walkPace*t,new V());
