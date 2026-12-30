"use strict";
// ---------- the bowler ----------
// Which side of the stumps he runs up on (plus is on the left as you look down the pitch), and where his hand lets go.
const armOf=()=>bowlers[active]?.arm||1,laneSide=()=>around?-armOf():armOf(),lane=()=>laneSide()*(around?.66:.74),handX=()=>lane()+armOf()*(styleOf().hand[0]-.27);
// Everyone bowls in his own way: one style as a fast bowler, one as a medium pacer, one as a spinner (see styles/).
// Some fast actions belong to a left arm, some to a right arm.   who.style: a test or the lab asks for one by name.
const styleOf=(who=bowlers[active],type=active)=>{
 const all=bowlingStyles[type];if(who?.style){const s=all.find(s=>s.name===who.style);if(s)return s}
 const arm=who?.arm||1,list=all.filter(s=>!s.side||s.side===arm),same=all.some(s=>s.side)?people.filter(p=>p.arm===arm):people;
 return list[max(0,same.findIndex(p=>p.id===who?.id))%list.length]};
const Z0=-9.34,paceV=()=>styleOf().v,releaseOf=()=>styleOf().release;
// How far he has run after t seconds, and where in his stride he is.
const runRow=(k,t)=>{const r=styleOf().steps[k],f=clamp(t*60,0,r.length-1.001),i=floor(f);return lerp(r[i],r[i+1],f-i)};
const runOff=.44;// from here he runs out his speed, off the pitch
function offWay(rel){const [v,slow]=styleOf().off,q=max(0,rel-runOff);return {z:v*slow*(1-Math.exp(-q/slow)),v:v*Math.exp(-q/slow)}}
// Where the body is, in the run-up, in the action and after it.
function bowlerZ(t){
 const st=styleOf(),body=st.legs.body,g0=body[0][0],rel=t-st.release;
 if(rel<g0)return Z0+body[0][1][0]-(st.steps.S.at(-1)-runRow('S',t));
 return Z0+(st.off&&rel>runOff?track(body,runOff)[0]+offWay(rel).z:track(body,rel)[0]);
}
// The wrist: bent back behind the ball through the swing, then it whips over as he lets go.
const wristKeys2=[[-.6,[0,0]],[-.30,[-.35,0]],[-.10,[-.75,0]],[-.02,[-.45,0]],[.05,[.85,0]],[.20,[.55,0]],[.60,[.10,0]],[3,[.10,0]]];
// How much further he must land for the whole shoe to be just over the line. Every bowler puts his foot down at his own place.
const heel=.11,justOver=()=>-8.84+.03+heel-Z0-track(styleOf().legs.front,0)[0];
function poseBowler(t,dt){
 const st=styleOf(),rel=t-st.release,{body,back:backKeys,front}=st.legs,g0=body[0][0],v=st.v,p=bowler,o=stand();
 const w=ease(clamp((rel-g0+.09)/.16)),u=runRow('U',min(t,st.steps.T/60)),vNow=(runRow('S',t+.02)-runRow('S',t-.02))/.04;
 p.hidden=false;p.position.z=bowlerZ(t);const over=(shot?.over||0)*ease(clamp(t/.6));// a no ball: the same run and the same action, begun a little too far forward. Put on at the end, below
 const gone=st.off&&rel>runOff?offWay(rel):null,D=st.off?st.off[0]*st.off[1]:1;
 p.position.x=lerp(laneSide()*1.0,lane(),clamp(t/st.release))+(gone?laneSide()*1.5*ease(clamp(gone.z/D*1.1)):0);// he leaves the pitch: nobody may run on it
 const running=runP(u-st.steps.U.at(-1)+.80+(t>st.steps.T/60?(t-st.steps.T/60)*v/strideLen(v):0),t>st.steps.T/60?v:max(1.2,vNow));
 const ready=stand();ready.RH=[-.02,-.28,.26];ready.LH=[-.06,-.26,.28]
 const start=ease(clamp(t/.32)),R=mixP(ready,running,start)
 R.hip[1]-=.032*sin(PI*start);R.hipR[0]+=.095*sin(PI*start)
 // Hips first, then the chest, the arm last (see chain in base.js). At the release itself all three have arrived.
 const early=ease(clamp((rel+.40)/.12)),kh=track(st.keys,rel+early*leads('hips')*.55),ks=track(st.keys,rel+early*leads('trunk')*.27),k=[...track(st.keys,rel).slice(0,6),...track(st.arm,rel)];
 const gz=p.position.z-Z0,bz=track(body,max(rel,g0)),bf=track(backKeys,rel),ff=track(front,rel);
 const back=rel<g0?gz-body[0][1][0]:0;
 o.hip=[0,bz[1]-(st.soft||0)*ease(clamp((rel+.16)/.08))*(1-ease(clamp((rel-.05)/.1))),0];o.hipR=[k[0],kh[1],k[2]];o.spine=[k[3],ks[4],k[5]];o.head=[lerp(.02,.30,ease(clamp(rel/.25))*(1-clamp((rel-.5)/.4))),.05,-.10*ease(clamp((rel+.2)/.2))*(1-clamp(rel/.3))];
 const wide=.06*ease(clamp((rel-.5)/.4));o.RF=[-.06-wide,bf[1],bf[0]-gz+back];o.LF=[.05+wide-(st.cross||0)*sin(PI*clamp((rel+.36)/.28))**2,ff[1],ff[0]-gz+back];o.RA=[bf[2],-ease(clamp((rel+.45)/.15))+.90*ease(clamp((rel+.105)/.17))];o.LA=[ff[2],-.12];
 o.fly=rel<body[5][0]+.01||rel>.1&&rel<.44;
 // The stretch: his front foot is down and the hips have started, the shoulders stay closed a moment longer.
 const load=sin(PI*clamp((rel+.27)/.27))**2
 o.spine[1]-=(active?.30:.24)*load
 const a=track(st.arm,rel-.012*(active?load:0))[0]*rad,r=.545;o.RH=[-.06+k[7]*-.55,-cos(a)*r,-sin(a)*r].map(q=>q*k[8]);o.RE=st.real?[-1,0,0]:[-.5,.1,-.4];o.LH=[k[9],k[10],k[11]];o.LE=[.5,-.4,-.5];
 if(st.ball){const b=track(st.ball,rel);o.RH=mixA(o.RH,b.slice(0,3),b[6]);o.RE=mixA(o.RE,b.slice(3,6),b[6])}// the ball on its way to the swing, with a bent arm
 if(st.other){const q=track(st.other,rel);o.LH=q.slice(0,3);o.LE=q.slice(3)}
 o.RW=track(wristKeys2,rel);o.LW=[.15,0];
 if(st.hold){const c=ease(clamp(t/.3));R.RH=mixA(R.RH,[.09,-.24,.27],c);R.LH=mixA(R.LH,[-.12,-.25,.27],c)}// both hands round the ball
 if(st.early&&w<1){const c=ease(clamp((rel-g0+.09+st.early)/.16));for(const h of ['LH','RH','LE','RE'])R[h]=mixA(R[h]||(h==='LE'?[.5,-.7,-.5]:[-.5,-.7,-.5]),o[h],c)}// his arms start before he leaves the ground
 let blend=w<1?mixP(R,o,w):o,face=0;
 if(gone){// four to six steps, slower and slower, then he stands and watches
  const on=ease(clamp((rel-runOff)/.16)),still=1-ease(clamp((gone.v-.35)/.9)),run=runP(.5+gone.z/strideLen(max(1.6,gone.v)),max(1.3,gone.v)),S=stand();
  S.LH=[.06,-.47,.10];S.RH=[-.06,-.47,.10];S.LF=[.13,.085,.06];S.RF=[-.13,.085,-.06];
  const s=shot;if(s?.decided&&s.run>=4&&!s.wicket){// hit for four or six: hands on his hips, a slow shake of the head
   S.LH=[.10,-.37,.03];S.RH=[-.10,-.37,.03];S.LE=[1,-.1,-.5];S.RE=[-1,-.1,-.5];S.head=[.16,.20*sin(poseClock(t)*3.1),0];S.spine=[.10,0,0]
  }
  run.hipR[0]+=.10*(1-clamp((rel-runOff)/.9));
  blend=mixP(mixP(blend,run,on),S,still);blend.LK=blend.RK=undefined;face=laneSide()*.20*on*(1-still);
 }
 blend.fly=true;
 const left=armOf()<0,pose=left?mirrorP(blend):blend;
 p.position.z+=over;p.face=face;p.P=pose;p.now=['bowler-bowl-'+st.name,rel,shot||p,left];place(p,pose);// moves of the Action Lab go on top
 // Where the ball sits: in the fingers of his bowling hand.
 const h=left?p.fig.b.haL:p.fig.b.haR;palmDownPitch(p.fig,left?'L':'R',rel,active===0);p.hand=(p.hand||new V()).set(...(g=>[left?-g[0]:g[0],g[1],g[2]])(gripAt[active===0?'spin':'pace'])).applyQuaternion(h.quaternion).add(h.position);p.hand.x+=p.position.x;p.hand.z+=p.position.z;
}
