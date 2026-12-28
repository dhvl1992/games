"use strict";
// ---------- the dive to the side ----------
// For a man who stands and waits: slip, keeper, point. His chest stays towards the ball, he goes down on his side,
// the low arm reaches along the grass and the other arm flies up. Read off film, one row for each moment (see MOTION-BIBLE.md).
// Everything is for a dive to his left, in metres from the hips. Time 0 is the last push of the near foot.
// Row: hip height, hip travel | roll, pitch, turn | side bend, back | near foot out,up,front | far foot out,up,front | low hand out,up,front | other hand out,up,front
const sideK=[
 [-.30,[.64,0,.05,.50,0, 0,.34, .27,-.555,.08, -.27,-.555,.08, .14,.06,.46, -.08,.06,.46]],
 [-.16,[.60,.16,.42,.42,.15, .10,.26, .20,-.515,.08, -.44,-.505,.02, .62,.02,.38, .22,.10,.44]],
 [0,[.66,.55,.95,.20,.22, .10,.10, -.29,-.575,.02, -.73,-.36,-.10, 1.00,.08,.22, .30,.58,.38]],
 [.11,[.56,.96,1.28,.12,.18, .06,.04, -.62,-.40,0, -.78,-.10,-.14, 1.05,-.06,.18, .33,.74,.20]],
 [.20,[.37,1.28,1.48,.08,.12, 0,.02, -.76,-.21,0, -.76,.06,-.14, 1.02,-.27,.16, .36,.70,.12]],
 [.28,[.20,1.50,1.60,.05,.06, -.10,.02, -.78,-.09,.02, -.68,.24,-.16, .97,-.12,.16, .46,.60,.16]],
 [.42,[.16,1.68,1.60,.02,0, -.16,.04, -.76,-.06,.04, -.58,.30,-.06, .90,-.07,.22, .60,.44,.28]],
 [.62,[.17,1.76,1.48,.06,0, -.10,.10, -.72,-.07,.06, -.52,.10,.12, .84,.12,.30, .66,.02,.40]],
 [.86,[.40,1.80,.92,.40,0, .05,.24, -.34,-.30,-.18, -.30,-.30,.34, .62,.30,.36, .62,-.27,.34]],
 [1.08,[.57,1.76,.34,.36,0, .05,.18, -.02,-.47,-.36, -.26,-.485,.36, .34,.56,.34, .24,.02,.40]]];
const sideEnd=1.08,sideReach=k=>k[1]+k[13];
// Can this ball be met by a dive to the side? He must be more or less side-on to the way he goes.
const sideWays=(dir,face)=>abs(dir[0]*sin(face)+dir[1]*cos(face))<.72;
function sideFit(a){
 const h=clamp(a.end.y,.08,1.6);let at=-.06;
 while(at<.17){const k=track(sideK,at);if(k[0]+k[14]<=h)break;at+=.01}
 at=min(at,a.time-.30);at=max(-.10,at);
 const k=track(sideK,at);a.at=at;a.push=clamp((a.far-k[13])/k[1],.15,1.35);a.hold=k[1]*a.push+k[13]-(a.one?0:.10);
 a.lead=min(a.time-.06,at+.26);a.land=.27-at;a.after=1.12;a.left=sin(a.facing)*a.dir[1]-cos(a.facing)*a.dir[0]<0;
 return min(a.hold,a.far);
}
function sideP(a,r){
 const t=r+a.at,k=track(sideK,t),at0=track(sideK,a.at),m=a.push;
 const [hy0,hu,ro,pi0,tu,bend,back,nx,ny,nz,fx,fy,fz,lx,ly,lz,ox,oy,oz]=k;
 const dy=a.end.y-(at0[0]+at0[14]),swell=ease(clamp((r+.22)/.20))*(1-ease(clamp(r/.30))),after=max(0,hu-at0[1]);
 const hy=max(.188,hy0+dy*.88*swell),u=(hu-after)*m+after*max(m,.75)+(a.back-a.hold);
 const o=stand(),off=ease(clamp((t+.05)/.10)),near=ease(clamp((r+.14)/.14))*(1-ease(clamp((r-.04)/.20)));
 o.rel=false;o.fly=true;o.hip=[u,hy,0];o.hipR=[pi0,tu,-ro];o.spine=[back,tu*.4,-bend];o.head=[.05,tu,-ro*.62];
 // The near foot holds the ground until he has pushed.
 const hold=[.22,.085,.05];o.LF=[lerp(hold[0],u+nx,off),max(.085,lerp(hold[1],hy+ny,off)),lerp(hold[2],nz,off)];
 const drag=ease(clamp((t+.16)/.14));o.RF=[lerp(-.27,u+fx,drag),max(.085,lerp(.085,hy+fy,drag)),lerp(.05,fz,drag)];
 o.LA=[.75*off,.3,-ro*.8*off];o.RA=[.75*drag,-.2,-ro*.8*drag];o.LK=[.25,-.2,1];o.RK=[-.1,.3,1];
 const low=[u+lx,hy+ly,lz],oth=[u+ox,hy+oy,oz],goal=[a.back-.08,a.end.y-.02,a.one?.06:-.03],now=[at0[1]*m+a.back-a.hold+at0[13],max(.155,at0[0]+dy*.88)+at0[14],at0[15]];
 for(const i of [0,1,2])low[i]+=(goal[i]-now[i])*near;
 if(!a.one){const q=ease(clamp((r+.30)/.16))*(1-ease(clamp((t-.32)/.40)));for(const i of [0,1,2])oth[i]=lerp(oth[i],low[i]+[-.03,.07,.10][i],q);o.spine[2]-=.25*q}// both hands go if he can
 o.LH=[low[0],max(.07,low[1]),low[2]];o.RH=[oth[0],max(.07,oth[1]),oth[2]];o.LE=[-.2,-1,-.25];o.RE=[-.6,.2,-.7];
 const cup=-.6*ease(clamp((r+.15)/.12))*(1-ease(clamp((r-.02)/.08)))+.5*ease(clamp((r-.02)/.08));o.LW=[cup,0];o.RW=[a.one?-.2:cup,0];
 if(t>sideEnd-.10){// one knee, then up; the ball goes up if the man is out
  const s=stand(),e=ease(clamp((t-sideEnd+.10)/.42)),up=a.out?1:0;
  s.rel=false;s.fly=true;s.hip=[u,.93,.02];s.LF=[u+.13,.085,-.08];s.RF=[u-.15,.085,.16];s.head=[-.10*up,0,0];s.LA=[0,.2];s.RA=[0,-.2];
  s.LH=up?[u+.26,1.98,.10]:[u+.10,1.10,.34];s.RH=up?[u-.32,1.02,.16]:[u-.10,1.08,.34];s.LW=s.RW=[.3,0];s.LE=[.7,-.3,-.2];s.RE=[-.7,-.5,-.3];
  const w=mixP(o,s,e);w.rel=false;w.fly=true;return a.left?w:mirrorP(w);
 }
 return a.left?o:mirrorP(o);
}
