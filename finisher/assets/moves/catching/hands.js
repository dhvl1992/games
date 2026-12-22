"use strict";
// ---------- catches on his feet, ground stops and the throw ----------
// One hand, one leg, everything stretched upwards.
function leapP(a,r){
 const D=a.back,h=a.end.y,lift=max(.10,h-1.93);
 return fromKey(track([
  [-.40,[.66,-.05,.36,.30,0,-.45, .085,.16,0, .10,-.24,.4, .16,.80,.34, -.14,.85,.34]],
  [-.18,[.72,.02,.22,.10,0,-.60, .085,.14,.1, .16,-.26,.7, .22,1.20,.30, -.16,1.35,.34]],
  [0,[.98+lift,D-.20,.02,-.10,.18,-.75, .12+lift,D-.26,.85, .42+lift,D-.52,1.1, .34,1.45+lift*.6,D+.02, -.02,h,D]],
  [.20,[.74,D-.10,.30,.18,.1,-.10, .085,D+.10,0, .10,D-.34,.4, .16,1.22,D+.22, -.06,1.40,D+.22]],
  [.48,[.90,D-.06,.08,.05,0,-.05, .085,D+.08,0, .085,D-.20,.1, .12,1.18,D+.22, -.08,1.20,D+.22]],
  [.85,[.93,D-.06,.02,-.05,-.1,-.15, .085,D+.06,0, .085,D-.20,.1, .30,1.02,D+.10, -.22,a.out?1.96:1.25,D+.04]]],r));
}
// Down on one knee, the leg behind the hands: nothing gets through.
const barrierK=(D,h)=>[
 [-.42,[.66,-.12,.48,.36,0,.05, .085,.10,0, .10,-.12,.2, .10,.45,.30, -.10,.45,.30]],
 [-.12,[.36,-.14,.55,.42,0,.35, .085,.10,0, .11,-.30,1.1, .07,h+.05,D+.04, -.07,h+.05,D+.04]],
 [.05,[.34,-.14,.60,.44,0,.45, .085,.10,0, .11,-.30,1.1, .055,h,D, -.055,h,D]]];
const pickK=(D,h)=>[
 [-.22,[.72,-.04,.50,.32,-.1,.10, .085,.26,0, .20,-.42,.8, .20,.62,.30, -.12,.45,.32]],
 [0,[.45,-.02,.96,.56,-.15,.30, .085,.36,-.05, .12,-.36,.7, .16,h+.14,D+.02, -.03,h,D]]];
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
const stopP=(a,r)=>withWrist(track(throwWrist,r),fromKey(track([...(a.kind==='pick'?pickK(a.back,a.end.y):barrierK(a.back,a.end.y)),...(r>.1||a.kind==='pick'?throwK:[[.22,throwK[0][1]],...throwK.slice(1)])],r)));
// A standing catch: soft hands, in to the chest, then the ball goes up.
function takeP(p,a,r){
 const R=toLocal(p,a.end),h=R.y,low=clamp((1.15-h)/.9),soft=stand(),o=mixP(Object.assign(soft,{hip:[0,.875,-.05],hipR:[.14,0,0],spine:[.16,0,0],LF:[.23,.085,.05],RF:[-.23,.085,-.03],LK:[.3,0,1],RK:[-.3,0,1]}),p===keeper?squatP():crouchP('slip'),low),S=p.fig.shoulder,deep0=clamp((.62-h)/.5);
 if(deep0){o.hip=mixA(o.hip,[0,.40,-.20],deep0);o.hipR=mixA(o.hipR,[.78,0,0],deep0);o.spine=mixA(o.spine,[.62,0,0],deep0);o.LF=mixA(o.LF,[.30,.085,.06],deep0);o.RF=mixA(o.RF,[-.30,.085,.02],deep0);o.LK=[.7,.1,.9];o.RK=[-.7,.1,.9]}
 o.hip[0]=clamp(R.x*.55,-.45,.45);o.LF[0]+=o.hip[0]*.8;o.RF[0]+=o.hip[0]*.8;
 if(h>1.75){const up=min(.35,h-1.75)*clamp(1-abs(r)/.22);o.hip[1]+=up;o.LF[1]+=up;o.RF[1]+=up;o.LA[0]=o.RA[0]=.5;o.fly=true}
 const give=ease(clamp(r/.16)),rise=ease(clamp((r-.12)/.35)),up=a.out?ease(clamp((r-.42)/.35)):0;
 o.hip=mixA(o.hip,[0,.92,0],rise);o.spine=mixA(o.spine,[.02,0,0],rise);o.hipR=mixA(o.hipR,[.02,0,0],rise);
 o.head=mixA([-clamp((h-1.4)*.9,-.45,.75),clamp(R.x*.7,-.6,.6),0],[.02,0,0],rise);
 const wx=lerp(R.x,0,rise),wy=lerp(h-.10*give,1.16,rise),wz=lerp(R.z-.16*give,.36,rise),apart=p===keeper?.075:.05;
 const deep=mixA([wx,wy,wz],[-.22,1.98,.06],up);
 o.LH=mixA([wx-S.L.x+apart,wy-S.L.y-.03,wz-S.L.z],[.10,-.42,.10],up);o.RH=[deep[0]-S.R.x-apart*(1-up),deep[1]-S.R.y-.03,deep[2]-S.R.z];
 const cup=-.65*ease(clamp((r+.20)/.15))*(1-rise)+.25*rise;o.LW=o.RW=[cup,0];// palms open to the ball, then the fingers close on it
 if(h>1.35){o.LE=[.9,-.5,.1];o.RE=[-.9,-.5,.1]}
 return o;
}
