"use strict";
// ---------- the bowler ----------
// Which side of the stumps he runs up on (plus is on the left as you look down the pitch), and where his hand lets go.
const armOf=()=>bowlers[active]?.arm||1,laneSide=()=>around?-armOf():armOf(),lane=()=>laneSide()*(around?.66:.74),handX=()=>lane()-armOf()*.27;
const Z0=-9.34,paceV=()=>[3.9,5.4,6.3][active];
const runOut=(t,v)=>t<=0?0:t<.7?v*t*t/1.4:v*(t-.35);
const bodyZ=[[-.55,[-3.15,.90]],[-.42,[-2.38,1.07]],[-.29,[-1.58,.90]],[-.10,[-.58,.875]],[0,[-.12,.93]],[.18,[.55,.80]],[.40,[1.25,.80]],[.62,[1.80,.87]],[.9,[2.25,.92]],[1.3,[2.42,.94]],[3,[2.42,.94]]];
const backFoot=[[-.55,[-3.35,.40,.8]],[-.42,[-2.25,.46,.3]],[-.29,[-1.33,.085,0]],[-.10,[-1.33,.10,.15]],[-.02,[-1.25,.17,.8]],[.10,[-.55,.42,1.1]],[.24,[.55,.46,.5]],[.40,[1.50,.13,-.1]],[.44,[1.56,.085,0]],[.66,[1.56,.085,0]],[.82,[2.05,.22,.5]],[1.05,[2.40,.085,0]],[3,[2.40,.085,0]]];
const frontFoot=[[-.55,[-3.25,.10,.4]],[-.45,[-3.0,.20,.9]],[-.30,[-1.05,.56,.2]],[-.19,[-.15,.44,-.2]],[-.10,[.42,.10,-.25]],[-.05,[.42,.085,0]],[.20,[.42,.085,.0]],[.30,[.50,.17,.8]],[.50,[1.62,.36,.5]],[.70,[2.45,.10,-.1]],[.74,[2.46,.085,0]],[3,[2.46,.085,0]]];
//                 hip pitch,yaw,roll | spine pitch,yaw,roll | bowling arm angle, across | other hand x,y,z
const turnKeys=[[-.55,[.05,-.15,0, .05,-.2,0, -10,.05, .10,-.12,.32]],[-.42,[-.02,-.75,0, -.05,-.2,0, -8,.02, .10,.10,.32]],[-.29,[-.10,-1.12,0, -.18,-.15,.05, 12,.0, .16,.46,.18]],[-.18,[-.06,-.98,-.02, -.24,-.18,.02, 34,.05, .20,.56,.40]],[-.09,[-.06,-.62,-.06, -.22,-.08,-.12, 78,.08, .14,.46,.52]],[-.045,[.04,-.34,-.10, -.02,.06,-.20, 132,.07, .12,.08,.40]],[0,[.14,-.08,-.12, .22,.18,-.24, 188,.04, .10,-.30,.16]],[.09,[.28,.14,-.08, .52,.40,-.14, 264,-.10, .12,-.34,-.16]],[.20,[.42,.34,-.02, .66,.50,0, 322,-.34, .20,-.16,-.40]],[.36,[.34,.36,0, .50,.34,0, 352,-.42, .28,-.12,-.36]],[.62,[.16,.12,0, .24,.05,0, 372,-.20, .18,-.36,.02]],[.95,[.04,0,0, .06,0,0, 366,.02, .10,-.48,.06]],[3,[.04,0,0, .06,0,0, 366,.02, .10,-.48,.06]]];
function poseBowler(t,dt){
 const rel=t-releases[active],v=paceV(),T0=releases[active]-.55,p=bowler,o=stand();
 const run=q=>{const s=runOut(q,v),C=strideLen(v);return [runP((s-runOut(T0,v))/C+.80,q<.7?v*max(.4,q/.7):v),s]};
 const z1=Z0+bodyZ[0][1][0],w=ease(clamp((rel+.64)/.16));
 p.position.x=lerp(laneSide()*1.0,lane(),clamp(t/releases[active]));p.hidden=false;
 const [R,s]=run(t);
 p.position.z=rel<-.55?z1-(runOut(T0,v)-s):Z0+track(bodyZ,rel)[0];
 if(t<=0){R.hip[1]=.93;Object.assign(R,stand());R.RH=[-.02,-.28,.26];R.LH=[-.06,-.26,.28]}
 const gz=p.position.z-Z0,bz=track(bodyZ,max(rel,-.55)),bf=track(backFoot,rel),ff=track(frontFoot,rel),k=track(turnKeys,rel);
 const back=rel<-.55?gz-bodyZ[0][1][0]:0;
 o.hip=[0,bz[1],0];o.hipR=k.slice(0,3);o.spine=k.slice(3,6);o.head=[lerp(.02,.30,ease(clamp(rel/.25))*(1-clamp((rel-.5)/.4))),.05,-.10*ease(clamp((rel+.2)/.2))*(1-clamp(rel/.3))];
 o.RF=[-.06,bf[1],bf[0]-gz+back];o.LF=[.05,ff[1],ff[0]-gz+back];o.RA=[bf[2],rel<-.02?-1.0*ease(clamp((rel+.45)/.15)):-.1];o.LA=[ff[2],-.12];
 o.fly=rel<-.28||rel>.1&&rel<.44;
 const a=k[6]*rad,r=.545;o.RH=[-.06+k[7]*-.55,-cos(a)*r,-sin(a)*r];o.RE=[-.5,.1,-.4];o.LH=[k[8],k[9],k[10]];o.LE=[.5,-.4,-.5];
 const blend=w<1?mixP(R,o,w):o;blend.fly=true;
 if(rel<-.55){const b=R.LH;blend.RH=mixA(blend.RH,[-.02,-.22,.20+.07*sin(t*9)],.0)}
 const left=armOf()<0,pose=left?mirrorP(blend):blend;
 p.face=0;p.P=pose;place(p,pose);
 // Where the ball sits: in the fingers of his bowling hand.
 const h=left?p.fig.b.haL:p.fig.b.haR;p.hand=(p.hand||new V()).set(left?.085:-.085,0,.022).applyQuaternion(h.quaternion).add(h.position);p.hand.x+=p.position.x;p.hand.z+=p.position.z;
}
