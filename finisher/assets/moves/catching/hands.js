"use strict";
// ---------- catches on his feet, ground stops and the throw ----------
// A jump for a ball above his reach. Off the left leg, right hand up. "up" is how long he rises: gravity decides it from the height, and he falls as long.
function leapP(a,r,v=0){
 const w=ease(clamp((v-1)/1.6)),foot=clamp(.02-v*(r+a.up+.07),-.36,.40);// running in: he plants the left foot and goes over it
 const D=a.back,h=a.end.y,u=a.up,lift=4.905*u*u,q=clamp(r/u,-1,1),air=lift*(1-q*q),hip=.97+air;
 const o=fromKey(track([
  [-u-.24,[lerp(.80,.88,w),-.10*(1-w),lerp(.26,.16,w),.20,.05,-.45, .085,lerp(.10,.40,w),0, lerp(.10,.24,w),-.24,.55, .22,.90,.14, -.24,.92,.06]],
  [-u-.10,[lerp(.70,.80,w),-.02,lerp(.34,.20,w),lerp(.30,.18,w),.05,-.60, .085,.12,.05, lerp(.10,.34,w),lerp(-.20,-.12,w),.60, .34,.84,-.16, -.32,a.fall?1.04:.86,a.fall?.08:-.12]],// knees bend, arms swing back
  [-u,[.95,.06,.12,.04,.12,-.80, .15,.06,.75, .36,.12,.10, .30,1.20,.26, -.20,a.fall?1.76:1.62,.30]],// up on the toes of the left foot, right knee drives
  [-u*.45,[hip,D-.16,.02,-.08,.18,-.88, .16+air,.02,1.05, .50+air,.10,.30, .40,1.30+air,.18, -.10,lerp(1.9,h,a.fall?.58:.72),D-.02]],
  [0,[hip,D-.10,-.02,-.14,.20,-.85, .17+lift,D-.22,1.10, .40+lift,D-.26,.85, .46,1.20+lift,.04, -.03,h,D]],
  [u*.55,[hip,D-.06,.08,.02,.12,-.45, .14+air,D-.04,.60, .22+air,D-.26,.70, .36,1.16+air,.14, -.08,h-.16,D+.04]],
  [u,[.92,D-.04,.18,.14,.05,-.20, .10,D+.10,.10, .12,D-.26,.45, .22,1.20,.22, -.12,1.72,D+.12]],
  [u+.14,[.72,D+.02,.34,.26,0,-.10, .085,D+.14,0, .085,D-.24,.30, .10,1.06,D+.26, -.09,1.18,D+.26]],// knees take the landing, ball into the chest
  [u+.42,[.88,D+.08,.10,.06,0,-.04, .085,D+.16,0, .085,D-.16,.05, .07,1.14,D+.34, -.07,1.16,D+.34]],
  [u+.80,[.93,D+.06,.02,-.03,-.1,-.12, .085,D+.14,0, .085,D-.14,0, .28,1.02,D+.16, -.20,a.out?1.96:1.25,D+.10]]],r));
 if(w>0&&r<-u+.02)o.LF[2]=lerp(o.LF[2],foot,w);
 const cup=-.55*ease(clamp((r+.12)/.10))*(1-ease(clamp((r-.01)/.06)))+.5*ease(clamp((r-.01)/.06));o.RW=[cup,0];o.LW=[.2,0];o.RE=[-.2,-.5,1];return o;
}
// Down on one knee, the leg behind the hands: nothing gets through.
const barrierK=(D,h)=>[
 [-.42,[.66,-.12,.48,.36,0,.05, .085,.10,0, .10,-.12,.2, .10,.45,.30, -.10,.45,.30]],
 [-.12,[.36,-.14,.55,.42,0,.35, .085,.10,0, .11,-.30,1.1, .07,h+.05,D+.04, -.07,h+.05,D+.04]],
 [.05,[.34,-.14,.60,.44,0,.45, .085,.10,0, .11,-.30,1.1, .055,h,D, -.055,h,D]]];
// On the run. A ball on the grass: he bends down to it. One that has bounced up: he stays upright, and his hands are at its height.
const pickK=(D,h,one)=>{
 const u=smooth(.40,1.05,h),q=(a,b)=>lerp(a,b,u);return [
 [-.22,[q(.72,.90),-.04,q(.50,.12),q(.32,.08),-.1,q(.10,-.10), .085,.26,0, q(.20,.12),q(-.42,-.28),q(.8,.4), q(.20,.13),q(.62,h-.10),q(.30,.36), q(-.12,-.11),q(.45,h-.10),q(.32,.36)]],
 [0,[q(.45,.91),-.02,q(.96,.10),q(.56,.05),q(-.15,0),q(.30,-.12), .085,q(.36,.28),-.05, q(.12,.085),q(-.36,-.26),q(.7,.3), ...(one?[q(.34,.30),q(.52,h),q(D-.30,.10), q(-.03,-.06),h,D]:[.055,h,D, -.055,h,D])]]]};
// Turn, step, arm back, over the top. "z" is where his feet are in his own frame.
const throwAt=.60,throwK=[
 [.22,[.80,.02,.30,.14,-.45,.05, .085,.18,0, .10,-.28,.3, .10,1.05,.24, -.12,1.02,.18]],
 [.42,[.84,.04,.05,-.02,-1.25,-.05, .30,.36,-.1, .085,-.26,.0, .30,1.45,.48, -.44,1.42,-.40]],
 [.53,[.82,.16,.10,.02,-.75,-.05, .085,.52,0, .10,-.28,.5, .32,1.25,.42, -.40,1.78,-.18]],
 [throwAt,[.80,.24,.26,.20,.15,-.05, .085,.52,0, .14,-.24,.8, .28,.95,.12, -.24,1.82,.52]],
 [.76,[.76,.32,.52,.46,.55,-.10, .085,.52,0, .34,-.12,1.2, .30,.85,-.02, .16,.78,.66]],
 [1.05,[.88,.36,.16,.10,.10,0, .085,.52,0, .085,.20,.2, .24,.70,.40, -.10,.72,.52]]];
const withWrist=(w,o)=>{o.RW=w;o.LW=[w[0]<0&&w[0]>-.6?w[0]:.1,0];return o};
const throwWrist=[[-.2,[-.2,0]],[0,[-.5,0]],[.12,[.4,0]],[.40,[-.4,0]],[.54,[-.9,0]],[throwAt+.03,[.8,0]],[.8,[.4,0]],[1.2,[.1,0]]];
const stopP=(a,r)=>withWrist(track(throwWrist,r),fromKey(track([...(a.kind==='pick'?pickK(a.back,a.end.y,a.one):barrierK(a.back,a.end.y)),...(r>.1||a.kind==='pick'?throwK:[[.22,throwK[0][1]],...throwK.slice(1)])],r)));
// The normal catch: two hands. They wait in front of the chest, go to the ball together, give with it, and bring it in to the body.
function takeP(p,a,r){
 if(r<=0||!a.grab)a.grab=toLocal(p,a.end).toArray();
 const [X,h,Z]=a.grab,low=clamp((1.15-h)/.9),soft=stand(),o=mixP(Object.assign(soft,{hip:[0,.875,-.05],hipR:[.14,0,0],spine:[.16,0,0],LF:[.23,.085,.05],RF:[-.23,.085,-.03],LK:[.3,0,1],RK:[-.3,0,1]}),p===keeper?squatP():crouchP('slip'),low),S=p.fig.shoulder,deep0=clamp((.62-h)/.5);
 if(deep0){o.hip=mixA(o.hip,[0,.40,-.20],deep0);o.hipR=mixA(o.hipR,[.78,0,0],deep0);o.spine=mixA(o.spine,[.62,0,0],deep0);o.LF=mixA(o.LF,[.30,.085,.06],deep0);o.RF=mixA(o.RF,[-.30,.085,.02],deep0);o.LK=[.7,.1,.9];o.RK=[-.7,.1,.9]}
 const stumping=p===keeper&&shot?.wicket==='Stumped',reach=a.run2?ease(clamp((r+.42)/.34)):1,give=ease(clamp(r/.16))*(stumping?.25:1),rise=ease(clamp((r-(stumping?.34:.14))/.35)),up=a.out?ease(clamp((r-(p===keeper?.52:.80))/.35)):0;
 o.hip[0]=clamp(X*.55,-.45,.45)*reach;o.LF[0]+=o.hip[0]*.8;o.RF[0]+=o.hip[0]*.8;
 if(h>1.85){const lift=min(.22,h-1.85)*ease(clamp(1-abs(r)/.22));o.hip[1]+=lift;o.LF[1]+=lift*.5;o.RF[1]+=lift*.5;o.LA[0]=o.RA[0]=lift*2.6}
 o.hip[1]-=.05*sin(PI*clamp((r+.02)/.30))**2;// the knees give a little with the ball
 o.hip=mixA(o.hip,[0,.92,0],rise);o.spine=mixA(o.spine,[.02,0,0],rise);o.hipR=mixA(o.hipR,[.02,0,0],rise);
 o.head=mixA([-clamp((h-1.4)*.9,-.45,.75),clamp(X*.7,-.6,.6),0],[.10*(1-up),0,0],rise);
 // Where the ball is taken, in front of the chest first and at the end.
 const wx=lerp(lerp(0,X,reach),0,rise),wy=lerp(lerp(1.20,h,reach)-.11*give,1.17,rise),wz=lerp(lerp(.40,Z,reach)-.17*give,.33,rise),apart=(p===keeper?.085:.078)+.05*(1-reach);
 const ball=mixA([wx,wy,wz],[-.22,1.98,.06],up);
 o.LH=mixA([wx-S.L.x+apart,wy-S.L.y-.03,wz-S.L.z],[.10,-.42,.10],up);o.RH=[ball[0]-S.R.x-apart*(1-up),ball[1]-S.R.y-.03,ball[2]-S.R.z];
 if(stumping&&r>0){// take and break in one move: the gloves never come back to him, they go straight through the bails, then up
  const g=ease(clamp(r/stumpTime3))*(1-ease(clamp((r-.46)/.30))),q=toLocal(p,new V(0,.73,10.03)),past=ease(clamp((r-stumpTime3)/.16)),way=X>q.x?-1:1,at=[clamp(q.x+way*.24*past,-.6,.6),q.y+.10*past,min(q.z,.74)];
  o.hip=mixA(o.hip,[at[0]*.5,.74,.20],g);o.hipR=mixA(o.hipR,[.50,0,0],g);o.spine=mixA(o.spine,[.34,0,0],g);o.LF=mixA(o.LF,[.22,.085,.22],g);p.fig.pose(o);
  o.LH=mixA(o.LH,[at[0]-S.L.x+.07,at[1]-S.L.y,at[2]-S.L.z],g);o.RH=mixA(o.RH,[at[0]-S.R.x-.07,at[1]-S.R.y,at[2]-S.R.z],g)
 }
 const cup=-.65*ease(clamp((r+.32)/.2))*(1-rise)+.25*rise;o.LW=o.RW=[cup,0];// palms open to the ball, then the fingers close on it
 if(h>1.35){o.LE=[.9,-.5,.1];o.RE=[-.9,-.5,.1]}
 if(a.spill&&r>.12){// it is on the grass: he looks at it, then both hands go to his head
  const see=ease(clamp((r-.12)/.3)),g=ease(clamp((r-.75)/.4));o.head=mixA(o.head,[.55,0,0],see);o.head=mixA(o.head,[.30,0,0],g);o.LH=mixA(o.LH,[.02,.22,.06],g);o.RH=mixA(o.RH,[-.02,.22,.06],g);o.LE=mixA(o.LE||[.9,-.5,.1],[1,.1,.2],g);o.RE=mixA(o.RE||[-.9,-.5,.1],[-1,.1,.2],g)
 }
 return o;
}
