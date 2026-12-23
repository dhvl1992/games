"use strict";
// ---------- the bowler ----------
// Which side of the stumps he runs up on (plus is on the left as you look down the pitch), and where his hand lets go.
const armOf=()=>bowlers[active]?.arm||1,laneSide=()=>around?-armOf():armOf(),lane=()=>laneSide()*(around?.66:.74),handX=()=>lane()+armOf()*(styleOf().hand[0]-.27);
// Everyone bowls in his own way: one style as a fast bowler, one as a medium pacer, one as a spinner (see styles/).
const styleOf=(who=bowlers[active],type=active)=>bowlingStyles[type][max(0,people.findIndex(p=>p.id===who?.id))%3];
const Z0=-9.34,paceV=()=>styleOf().v;
const runOut=(t,v)=>t<=0?0:t<.7?v*t*t/1.4:v*(t-.35);
// Where the body is, in the run-up and in the action.
function bowlerZ(t){
 const body=styleOf().legs.body,g0=body[0][0],rel=t-releases[active],v=paceV();
 return rel<g0?Z0+body[0][1][0]-(runOut(releases[active]+g0,v)-runOut(t,v)):Z0+track(body,rel)[0];
}
// The wrist: bent back behind the ball through the swing, then it whips over as he lets go.
const wristKeys2=[[-.6,[0,0]],[-.30,[-.35,0]],[-.10,[-.75,0]],[-.02,[-.45,0]],[.05,[.85,0]],[.20,[.55,0]],[.60,[.10,0]],[3,[.10,0]]];
function poseBowler(t,dt){
 const rel=t-releases[active],st=styleOf(),{body,back:backKeys,front}=st.legs,g0=body[0][0],v=st.v,T0=releases[active]+g0,p=bowler,o=stand();
 const run=q=>{const s=runOut(q,v),C=strideLen(v);return [runP((s-runOut(T0,v))/C+.80,q<.7?v*max(.8,q/.7):v),s]};
 const w=ease(clamp((rel-g0+.09)/.16));
 p.position.x=lerp(laneSide()*1.0,lane(),clamp(t/releases[active]));p.hidden=false;
 const [running]=run(t);
 p.position.z=bowlerZ(t);
 const ready=stand();ready.RH=[-.02,-.28,.26];ready.LH=[-.06,-.26,.28]
 const start=ease(clamp(t/.32)),R=mixP(ready,running,start)
 R.hip[1]-=.032*sin(PI*start);R.hipR[0]+=.095*sin(PI*start)
 const gz=p.position.z-Z0,bz=track(body,max(rel,g0)),bf=track(backKeys,rel),ff=track(front,rel),k=track(st.keys,rel);
 const back=rel<g0?gz-body[0][1][0]:0;
 o.hip=[0,bz[1],0];o.hipR=k.slice(0,3);o.spine=k.slice(3,6);o.head=[lerp(.02,.30,ease(clamp(rel/.25))*(1-clamp((rel-.5)/.4))),.05,-.10*ease(clamp((rel+.2)/.2))*(1-clamp(rel/.3))];
 const wide=.06*ease(clamp((rel-.5)/.4));o.RF=[-.06-wide,bf[1],bf[0]-gz+back];o.LF=[.05+wide,ff[1],ff[0]-gz+back];o.RA=[bf[2],-ease(clamp((rel+.45)/.15))+.90*ease(clamp((rel+.105)/.17))];o.LA=[ff[2],-.12];
 o.fly=rel<body[5][0]+.01||rel>.1&&rel<.44;
 // Pelvis leads the chest into the delivery. Preserve the style's exact release.
 const load=active===0?0:sin(PI*clamp((rel+.29)/.29))**2
 o.hipR[1]+=.042*load;o.spine[1]-=.042*load
 const a=(load?track(st.keys,rel-.012*load)[6]:k[6])*rad,r=.545;o.RH=[-.06+k[7]*-.55,-cos(a)*r,-sin(a)*r].map(q=>q*k[8]);o.RE=[-.5,.1,-.4];o.LH=[k[9],k[10],k[11]];o.LE=[.5,-.4,-.5];o.RW=track(wristKeys2,rel);o.LW=[.15,0];
 if(st.hold){const c=ease(clamp(t/.3));R.RH=mixA(R.RH,[.09,-.24,.27],c);R.LH=mixA(R.LH,[-.12,-.25,.27],c)}// both hands round the ball
 const blend=w<1?mixP(R,o,w):o;blend.fly=true;
 const left=armOf()<0,pose=left?mirrorP(blend):blend;
 p.face=0;p.P=pose;place(p,pose);
 // Where the ball sits: in the fingers of his bowling hand.
 const h=left?p.fig.b.haL:p.fig.b.haR;p.hand=(p.hand||new V()).set(left?.085:-.085,0,.022).applyQuaternion(h.quaternion).add(h.position);p.hand.x+=p.position.x;p.hand.z+=p.position.z;
}
