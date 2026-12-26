"use strict";
// ---------- bowling styles: spin ----------  
// Key: hip pitch,yaw,roll | spine pitch,yaw,roll | bowling arm: angle (0 down, 90 behind, 180 up, 270 in front), how wide, how straight | other hand x,y,z
const spinEnd=[[.72,[.05,.30,0, .10,.10,0, 366,-.15,.95, .14,-.42,.02]],[1.05,[.03,.05,0, .05,0,0, 364,.02,1, .10,-.48,.06]],[3,[.03,.05,0, .05,0,0, 364,.02,1, .10,-.48,.06]]];
// Tall and side-on, high arm, spins right round on his front toe.
const pivotKeys=[[-.60,[.04,-.20,0, .06,-.20,0, -50,0,.60, .02,-.14,.30]],[-.44,[0,-.80,0, -.04,-.20,0, -70,0,.60, .06,.10,.30]],[-.28,[-.06,-1.32,0, -.12,-.20,.04, -30,.05,.85, .12,.46,.20]],[-.18,[-.05,-1.18,0, -.14,-.20,.02, 20,.06,1, .14,.54,.34]],[-.09,[-.03,-.78,-.04, -.10,-.10,-.08, 82,.10,1, .12,.42,.46]],[-.045,[.02,-.42,-.08, 0,.04,-.16, 134,.10,1, .10,.06,.36]],[0,[.06,-.05,-.10, .10,.20,-.20, 186,.06,1, .06,-.28,.12]],[.10,[.12,.50,-.05, .26,.30,-.08, 262,-.25,1, .10,-.34,-.14]],[.22,[.14,1.0,0, .30,.30,0, 320,-.70,1, .16,-.20,-.34]],[.42,[.10,.95,0, .20,.20,0, 352,-.70,.90, .20,-.20,-.25]],...spinEnd];
// Rounder arm and a loose wrist: the ball starts low by the hip and he finishes across himself.
const wristKeys=[[-.60,[.06,-.10,0, .10,-.10,0, -30,.05,.80, .08,-.18,.30]],[-.44,[0,-.55,0, 0,-.20,0, 0,.15,.95, .10,.12,.34]],[-.28,[-.05,-1.05,0, -.10,-.25,.06, 42,.25,1, .16,.40,.32]],[-.18,[-.04,-.95,0, -.14,-.25,.06, 66,.35,1, .18,.44,.42]],[-.09,[-.02,-.60,-.02, -.10,-.12,.02, 96,.48,1, .14,.32,.46]],[-.045,[.04,-.34,-.04, .02,.04,-.04, 138,.52,1, .10,0,.36]],[0,[.10,0,-.05, .16,.24,-.06, 188,.48,1, .06,-.30,.12]],[.10,[.18,.45,-.02, .38,.42,0, 258,-.05,1, .10,-.32,-.18]],[.22,[.20,.80,0, .46,.46,0, 312,-.80,.95, .18,-.10,-.38]],[.42,[.12,.72,0, .28,.28,0, 346,-.80,.80, .22,-.16,-.28]],...spinEnd];
// Leans back, holds the ball up by his ear for a beat, then lets the arm go all the way round.
const loopKeys=[[-.60,[0,-.35,0, 0,-.25,0, -70,.15,.66, .06,.05,.32]],[-.44,[-.08,-.95,0, -.14,-.22,.04, -104,.38,.68, .08,.40,.24]],[-.28,[-.14,-1.35,0, -.26,-.18,.08, -100,.40,.70, .12,.54,.10]],[-.18,[-.10,-1.20,0, -.26,-.18,.05, -36,.22,.90, .14,.54,.26]],[-.10,[-.05,-.85,-.03, -.18,-.10,-.06, 58,.10,1, .12,.46,.42]],[-.045,[.02,-.44,-.08, 0,.04,-.16, 130,.08,1, .10,.08,.36]],[0,[.06,-.05,-.12, .10,.20,-.24, 184,0,1, .04,-.28,.12]],[.10,[.14,.44,-.08, .30,.30,-.10, 260,-.25,1, .10,-.34,-.14]],[.22,[.16,.80,0, .36,.30,0, 318,-.60,1, .16,-.16,-.36]],[.42,[.10,.75,0, .22,.20,0, 350,-.60,.90, .20,-.20,-.25]],...spinEnd];
// The four from film first, so that both left-arm actions go to left-armers; then the three of our own, for either arm.
const spinStyles=[...turnStyles,
 {name:'pivot',legs:spinLegs,keys:pivotKeys,v:3.1,run:5,rise:.10,hold:true,hand:[.11,2.08,.04]},
 {name:'wrist',legs:spinLegs,keys:wristKeys,v:3.5,run:5.6,rise:.12,hand:[-.16,1.97,.10]},
 {name:'loop',legs:spinLegs,keys:loopKeys,v:2.8,run:4.6,rise:.08,hold:true,hand:[.18,2.09,.02]}
];
const bowlingStyles=[spinStyles,mediumStyles,fastStyles];
// The feet first: a pace bowler's front foot is down an eighth of a second after his back foot.
const plantTime=t=>t<-.29?t+.04:t<-.1?lerp(-.25,-.12,(t+.29)/.19):t<-.05?lerp(-.12,-.07,(t+.1)/.05):t<0?t*1.4:t;
// Stretch the leap of each style: as high as he likes, and as long in the air as gravity then makes it.
bowlingStyles.forEach((list,type)=>{for(const st of list){
 const re=type?plantTime:t=>t,move=rows=>rows.map(([t,k])=>[re(t),k]),legs={body:move(st.legs.body),back:move(st.legs.back),front:move(st.legs.front)};const armRows=st.keys;if(!st.real)st.keys=move(st.keys);
 const {body,back,front}=legs,land=body[2][0],zl=body[2][1][0],yl=body[2][1][1],t0=body[0][0],T=sqrt(8*st.rise/9.81),air=st.air=T/(land-t0),rise=st.rise;
 const time=t=>t<land?land+(t-land)*air:t,far=z=>z<zl?zl+(z-zl)*air:z;
 const y=t=>{const k=(t-land+T)/T;return lerp(.90,yl,k)+rise*4*k*(1-k)},old=t=>track(body,t)[1];
 const fly=[0,.2,.4,.6,.8].map(k=>{const t=t0+(land-t0)*k;return [time(t),[far(track(body,t)[0]),y(time(t))]]});
 const lift=(rows,front)=>rows.map(([t,[z,h,p]])=>[time(t),[t<land?far(z):z,t<land-.02&&t>t0+.03?max(.085,h+(y(time(t))-old(t))*(front&&t<t0+.12?.3:.8)):h,p]]);
 st.legs={body:[...fly,...body.slice(2)],back:lift(back),front:lift(front,true)};if(!st.real)st.keys=st.keys.map(([t,k])=>[time(t),k]);
 const was=st.real?-9:armRows[2][0];st.arm=armRows.map(([t,k])=>[t<was?was+(t-was)*air:t,k.slice(6)]);// the arm keeps its own, rounder clock
 // The run-up: he starts slowly with short steps and builds up. How far he is and which foot is down, sixty places a second.
 const g0=st.legs.body[0][0],way=st.run+st.legs.body[0][1][0]+.34,up=type?1.15:.6,S=[0],U=[0];
 for(let i=1;S.at(-1)<way&&i<600;i++){const v=st.v*lerp(.30,1,ease(clamp(i/60/up)))*min(1,i/9);S.push(S.at(-1)+v/60);U.push(U.at(-1)+v/60/strideLen(v))}
 st.steps={S,U,T:S.length-1};st.release=st.steps.T/60-g0;
}});
