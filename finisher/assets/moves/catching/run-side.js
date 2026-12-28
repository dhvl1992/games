"use strict";
// ---------- the dive at the end of a run ----------
// He runs across the line of the ball and still comes short. Off one foot his chest turns to the ball, the leading arm goes out
// (running to his left: the left hand), he lands on that side and the grass stops him. The other arm flies up, the legs trail.
// The run gives the speed, gravity the curve, friction the slide (slideRub in flying.js). The shape of the body is the one of side.js.
const sprintUp=.80,sprintDown=.21,sprintOut=1.0;// height of the hips as the foot leaves, as his side meets the ground, and how far ahead of them the hand is
const sprintBoth=.88;// with both hands he cannot reach as far: the upper shoulder is further from the ball
function sprintFit(a){
 const h=clamp(a.end.y,.10,1.62),d=a.dir,E=a.end,b=E.x*d[0]+E.z*d[1],room=-b+sqrt(max(0,b*b+(rope-.4)**2-E.x*E.x-E.z*E.z));
 a.tc=lerp(.30,.20,smooth(.3,1,h));// this long after he takes off the ball is there: a low ball later, on the way down
 a.u=clamp((h-.10-sprintUp)/a.tc+.5*gravity*a.tc,.35,2.7);
 a.tl=(a.u+sqrt(a.u*a.u+2*gravity*(sprintUp-sprintDown)))/gravity;a.lead=a.tc+.17;a.land=a.tl-a.tc;
 for(let v=clamp(1.1*(a.far-1.4)/max(.4,a.time-.75),4,6);v>2;v*=.9){// near the rope he goes at it slower
  a.v=v;a.vs=max(.8,v-slideRub*max(0,gravity*a.tl-a.u));a.ts=a.vs/(slideRub*gravity);
  const back=v*a.lead+(a.one?sprintOut:sprintBoth);if(room>v*a.land+a.vs*a.ts/2+.50&&back<a.far-.3){a.after=a.land+a.ts+.52;a.push=1;a.at=a.tc;a.hold=back;a.left=sin(a.facing)*d[1]-cos(a.facing)*d[0]<0;return back}
 }
 return null;
}
const sprintE=new THREE.Euler(),sprintQ=new THREE.Quaternion(),sprintQ2=new THREE.Quaternion();
// Tilted to his left by "tilt" and turned by "yaw" (plus: towards the way he runs), then bent forward by "pitch".
function leaning(tilt,yaw,pitch){
 sprintQ.setFromEuler(sprintE.set(0,0,-tilt,'YXZ')).multiply(sprintQ2.setFromEuler(sprintE.set(pitch,yaw,0,'YXZ')));sprintE.setFromQuaternion(sprintQ,'YXZ');return [sprintE.x,sprintE.y,sprintE.z];
}
function sprintP(a,r){
 const t=r+a.tc,q=t-a.tl,s=clamp(q,0,a.ts),v=a.v,x0=v*a.lead;
 // The time of the pictures in side.js: flight, slide, getting up.
 const pic=t<0?t:q<0?.28*t/a.tl:q<a.ts?.28+.34*q/a.ts:.62+(q-a.ts)/.52*(sideEnd-.10-.62)*1.0,k=track(sideK,pic);
 const [,, ,pi0,tu,bend,back,nx,ny,nz,fx,fy,fz,lx,ly,lz,ox,oy,oz]=k,p1=clamp((t+.17)/.17),up=ease(clamp((q-a.ts)/.52));
 const x=q<0?x0+v*r:x0+v*a.land+a.vs*s-.5*slideRub*gravity*s*s;
 const hy=t<0?lerp(.905,sprintUp,ease(p1)):q<0?sprintUp+a.u*t-.5*gravity*t*t:max(.188,lerp(.188+(sprintDown-.188)*Math.exp(-q*14),k[0],up));
 // In the air a body keeps turning at one steady rate.
 const tilt=t<0?lerp(.10,.36,p1):q<0?lerp(.36,1.52,t/a.tl):lerp(lerp(1.52,1.60,clamp(q/.1)),k[2],up),yaw=(PI/2)*(1-ease(clamp((t+.15)/(.17+a.tc*.75))))+tu,open=yaw-tu;
 const o=stand();o.rel=false;o.fly=true;o.hip=[x,hy,0];o.hipR=leaning(tilt,yaw,pi0*.6);o.spine=[back,tu*.4,-bend*(1-open/2)];
 const two=a.one?0:ease(clamp((r+.28)/.25))*(1-ease(clamp((q-a.ts)/.30)));if(two){o.spine[1]+=.15*two;o.spine[2]-=.25*two}// the upper shoulder comes over to the ball
 o.head=leaning(tilt*.55,yaw*.55+.45*(1-up),-.05);
 // The near foot stands still until he has pushed. The other one comes through behind him.
 const plantX=x0-v*a.tc-.46,off=ease(clamp(t/.10)),drag=ease(p1);
 o.LF=[lerp(plantX,x+nx,off),max(.085,lerp(.085+.07*ease(clamp((t+.05)/.06)),hy+ny,off)),lerp(.06,nz,off)];
 o.RF=[lerp(x-.62,x+fx,drag),max(.085,lerp(.34,hy+fy,drag)),lerp(-.08,fz,drag)];
 o.LA=leaning(tilt*.7*off,open,.75*ease(clamp((t+.06)/.10)));o.RA=leaning(tilt*.7*drag,open,lerp(1.1,.75,drag));
 const cs=cos(open),sn=sin(open),turn=([x,y,z])=>[x*cs+z*sn,y,z*cs-x*sn];o.LK=turn([.25,-.2,1]);o.RK=turn([-.1,.3,1]);
 // Hands: out of the run to the ball, and never down on the grass with it.
 const near=ease(clamp((r+.24)/.24)),keepUp=1-ease(clamp((r-.03)/.22)),tq=.28*a.tc/a.tl,kq=track(sideK,tq),hq=sprintUp+a.u*a.tc-.5*gravity*a.tc*a.tc;
 const low=[x+lerp(.42,lx,near),hy+lerp(-.06,ly,near),lerp(.16,lz,near)],oth=[x+lerp(.10,ox,near),hy+lerp(.04,oy,near),lerp(.34,oz,near)],goal=[a.back-.08,a.end.y-.02,a.one?.06:-.03],now=[x0+kq[13],hq+kq[14],kq[15]];
 for(const i of [0,1,2])low[i]+=(goal[i]-now[i])*near*keepUp;
 if(two){// both hands close on the ball. He gives a little with the landing and holds it out in front of him, off the grass, with both while he slides
  const draw=ease(clamp((r-.04)/.34))*two;low[0]=lerp(low[0],x+.86,draw);low[1]=lerp(low[1],max(.18,hy-.05),draw);low[2]=lerp(low[2],.10,draw)
  for(const i of [0,1,2])oth[i]=lerp(oth[i],low[i]+[-.03,.07,.10][i],two)}// both hands go if he can
 o.LH=[low[0],max(r>.03?.10:.07,low[1]),low[2]];o.RH=[oth[0],max(.07,oth[1]),oth[2]];o.LE=turn([-.2,-1,-.25]);o.RE=turn([-.6,.2,-.7]);
 const cup=-.6*ease(clamp((r+.15)/.12))*(1-ease(clamp((r-.02)/.08)))+.5*ease(clamp((r-.02)/.08));o.LW=[cup,0];o.RW=[a.one?-.2:lerp(-.2,cup,two),0];
 const end=q-a.ts-.34;
 if(end>0){// one knee, then up; the ball goes up if the man is out
  const s=stand(),e=ease(clamp(end/.42)),u=a.out?1:0;
  s.rel=false;s.fly=true;s.hip=[x,.93,.02];s.LF=[x+.13,.085,-.08];s.RF=[x-.15,.085,.16];s.head=[-.10*u,0,0];s.LA=[0,.2];s.RA=[0,-.2];
  s.LH=u?[x+.26,1.98,.10]:[x+.10,1.10,.34];s.RH=u?[x-.32,1.02,.16]:[x-.10,1.08,.34];s.LW=s.RW=[.3,0];s.LE=[.7,-.3,-.2];s.RE=[-.7,-.5,-.3];
  const w=mixP(o,s,e);w.rel=false;w.fly=true;return a.left?w:mirrorP(w);
 }
 return a.left?o:mirrorP(o);
}
// At the first step of the dive the pose he has from the run is written down again as seen from the way he will face.
function sprintFrom(p,a){
 if(!p.P||p.snap)return;const w=wrapA(p.face-a.facing),c=cos(w),s=sin(w),P={...p.P};
 for(const n of ['hip','LF','RF','LH','RH','LE','RE','LK','RK'])if(P[n])P[n]=[P[n][0]*c+P[n][2]*s,P[n][1],P[n][2]*c-P[n][0]*s];
 for(const n of ['hipR','head','LA','RA'])P[n]=[P[n][0],P[n][1]+w,P[n][2]||0];
 p.P=P;p.face=a.facing;
}
