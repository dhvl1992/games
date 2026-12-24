"use strict";
// ---------- celebrations: feelings, and the side that lost ----------
// The sad walk and the joy leap come from recordings of real people: Carnegie Mellon motion capture, takes 82_10 and 142_09 (see MOTION-CREDITS.md).
// Which takes to use, and who feels what, was a friend's work.
// Row: part of the stride (walk) or seconds, way gone (leap) | hip place, hip turn, back | left hand, right hand (from the shoulder) | elbows | left foot, right foot | ankles | knees
const sadWalk=[
[0,[0,.95,0,0,.06,-.04,-.02,.11,.03,0,-.52,-.19,-.03,-.53,.04,-.03,-.93,-.36,-.08,-.99,-.13,.07,.11,.21,-.02,.12,-.36,-.26,-.15,.18,.17,.01,-.86,.51,.05,-.91,-.4]],
[.083,[0,.95,0,0,-.02,.01,-.01,.13,-.04,.04,-.53,-.14,-.04,-.53,-.02,.06,-.97,-.27,-.09,-.97,-.19,.05,.11,.1,-.05,.16,-.43,-.15,-.09,.45,.37,-.05,-.9,.43,.03,-.92,-.38]],
[.167,[0,.97,0,0,-.02,.07,-.03,.09,-.1,.07,-.55,-.04,-.04,-.53,-.05,.08,-1,-.12,-.06,-.98,-.19,.04,.12,-.01,-.09,.24,-.4,-.08,-.12,.9,.42,-.06,-.96,.29,0,-1,-.09]],
[.25,[0,.98,0,0,-.01,.09,-.06,.03,-.11,.05,-.53,.11,-.02,-.53,-.06,.08,-1.01,.04,-.03,-.98,-.18,.03,.13,-.1,-.09,.25,-.29,0,-.14,.77,.1,-.07,-.99,.17,-.02,-.99,.2]],
[.333,[0,.97,0,0,-.02,.11,-.07,-.02,-.13,.01,-.48,.21,-.02,-.54,-.07,.03,-.99,.17,0,-.98,-.21,.03,.14,-.19,-.07,.17,-.09,.09,-.18,.26,-.11,-.06,-1,.05,-.01,-.92,.4]],
[.417,[0,.98,0,0,-.02,.11,-.06,-.05,-.13,-.03,-.44,.26,-.01,-.53,-.09,-.01,-.98,.24,.03,-.97,-.25,.03,.15,-.27,-.05,.1,.17,.18,-.23,-.27,-.03,-.05,-.99,-.14,.02,-.92,.41]],
[.5,[0,.97,0,0,-.01,.12,-.05,-.09,-.13,-.05,-.44,.26,0,-.54,-.1,-.04,-.97,.23,.05,-.96,-.27,.04,.17,-.36,-.04,.09,.23,.31,-.35,-.37,-.03,-.03,-.95,-.31,.04,-.91,.41]],
[.583,[0,.96,0,0,.04,.06,-.05,-.12,-.05,-.05,-.48,.2,0,-.54,-.1,-.07,-.98,.15,.05,-.97,-.24,.04,.21,-.43,-.03,.08,.13,.76,-.51,-.1,.04,-.02,-.96,-.27,.05,-.91,.41]],
[.667,[0,.97,0,0,.09,0,-.04,-.1,.03,-.04,-.53,.1,-.01,-.55,-.08,-.09,-.99,.05,.03,-.98,-.22,.05,.27,-.39,-.01,.09,.02,1.08,-.51,-.05,.02,.02,-1,0,.07,-.96,.25]],
[.75,[0,.97,0,0,.1,0,-.04,-.02,.02,-.02,-.54,0,-.02,-.55,-.04,-.07,-.99,-.05,-.03,-.98,-.2,.05,.23,-.23,0,.09,-.08,.65,-.19,-.03,-.01,.05,-.96,.27,.09,-.98,.13]],
[.833,[0,.96,0,0,.11,-.02,-.02,.04,.02,.01,-.54,-.1,-.03,-.53,.01,-.02,-.97,-.2,-.08,-.98,-.18,.06,.13,.02,0,.09,-.18,-.01,-.1,-.01,-.01,.05,-.89,.45,.09,-.99,-.04]],
[.917,[0,.96,0,0,.09,-.03,-.02,.09,.04,.01,-.52,-.17,-.04,-.52,.04,-.01,-.94,-.33,-.1,-.98,-.14,.07,.13,.24,-.01,.1,-.27,-.38,.04,-.01,.09,.01,-.85,.52,.06,-.94,-.34]],
[1,[0,.95,0,0,.06,-.04,-.02,.11,.03,0,-.52,-.19,-.03,-.53,.04,-.03,-.93,-.36,-.08,-.99,-.13,.07,.11,.21,-.02,.12,-.36,-.26,-.15,.18,.17,.01,-.86,.51,.05,-.91,-.4]]];
const sadStride=1.22;
const joyLeap=[
[0,[0,0,1.01,0,0,-.08,-.07,-.1,.17,.09,.18,.02,.35,-.11,-.01,.4,.8,-.25,.54,-.7,-.17,.7,.03,.21,.26,0,.2,-.33,-.26,.21,.44,-.23,-.01,-.76,.65,.08,-.97,-.23]],
[.076,[.11,0,.97,0,0,-.14,-.1,-.12,.18,.07,.18,.05,.32,-.13,.03,.37,.83,-.2,.52,-.79,-.04,.62,.02,.14,.24,.01,.2,-.43,-.11,.06,.57,-.28,-.07,-.82,.57,.09,-.92,-.38]],
[.153,[.24,0,.94,0,0,-.16,-.11,-.15,.13,.04,.17,.09,.29,-.16,.09,.32,.83,-.15,.53,-.88,.1,.47,.01,.11,.11,-.01,.22,-.51,.01,-.07,.86,-.49,-.11,-.85,.52,.06,-.9,-.44]],
[.229,[.36,0,.93,0,0,-.26,-.07,-.16,.09,.02,.15,.16,.26,-.18,.18,.27,.83,.01,.56,-.89,.34,.29,.01,.1,0,-.04,.29,-.5,.07,-.06,.97,-.5,-.13,-.91,.39,-.06,-.97,-.22]],
[.306,[.45,0,1,0,0,-.35,-.07,-.15,-.01,.1,.11,.22,.23,-.19,.26,.22,.76,.22,.61,-.82,.55,.11,.03,.13,-.09,-.04,.38,-.37,.21,-.13,1.05,-.5,-.13,-.99,.11,-.14,-.98,.14]],
[.382,[.54,0,1.09,0,0,-.27,-.06,-.13,-.23,.19,.04,.28,.2,-.2,.32,.18,.62,.44,.65,-.75,.66,-.03,.02,.21,-.13,-.05,.44,-.24,.52,.07,.78,-.29,-.12,-.99,-.01,-.13,-.91,.39]],
[.459,[.64,0,1.12,0,0,-.23,-.02,-.12,-.36,.21,-.02,.32,.19,-.21,.36,.14,.46,.61,.64,-.72,.69,-.1,-.02,.25,-.14,-.09,.41,-.13,.47,.28,.46,-.08,-.16,-.99,-.03,-.08,-.86,.51]],
[.535,[.74,0,1.1,0,0,-.21,0,-.12,-.42,.24,-.07,.34,.17,-.21,.37,.11,.32,.7,.64,-.73,.67,-.13,-.05,.24,-.14,-.1,.33,-.01,.54,.42,.31,.04,-.18,-.98,-.03,-.04,-.82,.57]],
[.612,[.83,0,1.04,0,0,-.19,.01,-.12,-.43,.23,-.1,.34,.16,-.22,.37,.1,.25,.74,.63,-.75,.65,-.14,-.05,.19,-.22,-.1,.23,.15,.6,.12,.22,-.09,-.16,-.96,-.23,-.04,-.79,.61]],
[.688,[.94,0,.98,0,0,-.21,.06,-.16,-.4,.18,-.11,.33,.16,-.22,.36,.1,.23,.72,.65,-.77,.62,-.13,-.05,.18,-.34,-.09,.17,.26,.45,.08,-.02,-.21,-.16,-.89,-.43,-.08,-.76,.64]],
[.765,[1.06,0,.95,0,0,-.18,.06,-.21,-.41,.22,-.1,.32,.17,-.22,.35,.11,.26,.71,.65,-.79,.61,-.11,-.04,.2,-.44,-.06,.13,.2,.61,.1,-.02,-.2,-.15,-.83,-.54,-.06,-.8,.6]],
[.841,[1.18,0,.96,0,0,-.08,.02,-.24,-.44,.27,-.1,.31,.17,-.2,.35,.12,.3,.72,.62,-.81,.59,-.05,-.03,.24,-.47,-.05,.13,.09,1.03,.45,-.04,-.13,-.14,-.9,-.41,.01,-.86,.5]],
[.918,[1.28,0,.98,0,0,-.02,0,-.24,-.34,.23,-.06,.3,.18,-.17,.35,.14,.41,.71,.58,-.79,.61,.03,-.02,.3,-.4,-.05,.13,-.01,1.05,.5,-.03,-.12,-.03,-.99,-.09,.03,-.94,.35]],
[.994,[1.37,0,.99,0,0,.06,-.05,-.2,-.19,.15,-.01,.3,.17,-.12,.34,.15,.55,.66,.5,-.77,.62,.12,.01,.32,-.26,-.04,.14,-.09,.98,.5,-.01,-.15,.12,-.96,.26,.05,-.98,.2]],
[1.071,[1.45,0,.99,0,0,.11,-.09,-.18,-.01,.05,.03,.28,.18,-.07,.31,.15,.65,.54,.53,-.73,.59,.34,.07,.27,-.09,-.03,.15,-.16,.57,.5,-.02,-.2,.21,-.83,.51,.08,-.99,.07]],
[1.147,[1.53,0,.99,0,0,.11,-.09,-.21,.23,-.06,.09,.27,.31,-.02,.32,.27,.63,.36,.69,-.52,.52,.67,.15,.18,.11,-.02,.16,-.24,.02,.43,0,-.24,.19,-.79,.59,.1,-.99,-.06]],
[1.224,[1.62,0,.98,0,0,.11,-.1,-.23,.32,-.07,.12,.09,.42,.01,.22,.42,.67,.17,.72,-.37,.51,.77,.2,.14,.23,-.04,.18,-.31,-.33,.25,.12,-.26,.16,-.82,.54,.07,-.98,-.17]],
[1.3,[1.73,0,.97,0,0,.08,-.11,-.24,.25,-.04,.11,-.12,.39,.01,0,.45,.7,-.24,.67,-.36,.27,.89,.17,.11,.17,-.06,.2,-.39,-.26,.18,.29,-.33,.12,-.87,.48,.04,-.97,-.25]]];
const recorded=(k,i)=>{const o={rel:true};for(const [n,c] of throwParts){o[n]=k.slice(i,i+c);i+=c}return o};
// Slow steps, head down, one arm hanging still. way: metres walked.
function sadWalkP(way){const o=recorded(track(sadWalk,(way/sadStride)%1),0);o.head=[.42,0,0];o.spine[0]+=.12;return o}
// He bounds forward and throws both arms up.
const joyGone=t=>track(joyLeap,max(0,t))[0];
function joyLeapP(t){
 const o=recorded(track(joyLeap,max(0,t)),1);o.head=[-.12,0,0];o.fly=true;
 const up=ease(clamp((t-.25)/.25))*(1-ease(clamp((t-1.05)/.2)));o.RH=mixA(o.RH,[-.20,.47,.12],up*.75);o.LH=mixA(o.LH,[.22,.40,.14],up*.75);return o;
}
// The corners of the mouth.   m: 1 a smile, -1 a sad face
const feel=(p,m,mouth=0,lids=0)=>{const u=p.fig.face.userData.u;if(u.uMood)u.uMood.value=m;u.uMouth.value=mouth;p.fig.lids=lids};
const plainFaces=()=>{for(const p of players)feel(p,0)};

// A short look at the other side, in the middle of the joy.
// kind: 'out' the batter walks off | 'lost' the last batter is down, his partner comes to him | 'beaten' the bowler and his men
let grief=null;
function planGrief(kind,from,to){
 grief={kind,from,to,on:false,men:kind==='beaten'?[bowler,keeper,...field.slice(0,2)]:kind==='lost'?[hitter,runner]:[hitter]};
 for(const p of grief.men)p.was=[p.position.clone(),p.face];return grief;
}
function endGrief(){if(grief)for(const p of grief.men)if(p.was){p.position.copy(p.was[0]);p.face=p.was[1];p.snap=p.fresh=true;p.was=null;p.rt=null}grief=null;plainFaces()}
const grieving=t=>!!grief&&t>=grief.from&&t<grief.to;
const griefSpot={out:new V(1.5,0,9.2),lost:new V(0,0,8.2),beaten:new V(0,0,-4.6)};
function walkOff(p,at,dir,way,dt,shake=0){
 p.position.set(at.x+sin(dir)*way,0,at.z+cos(dir)*way);const P=sadWalkP(way);P.head[1]=shake;P.fly=true;feel(p,-1,0,.35);p.now=['fielder-sad',0];settleP(p,P,dir,dt,30);
}
function poseGrief(T,dt){
 const g=grief,t=T-g.from,at=griefSpot[g.kind];
 if(!g.on){g.on=true;for(const p of g.men){p.snap=p.fresh=true;p.hidden=false;p.moving=false;p.fig.palms(false)}}
 if(g.kind==='out'){// he cannot believe it: a shake of the head, and off he goes
  walkOff(hitter,at,.62,.4+.95*t,dt,.30*sin(t*7.4)*ease(clamp((t-.15)/.25))*(1-ease(clamp((t-.95)/.3))));{const q=ease(clamp((t-.7)/.5));if(q>0){const P={...hitter.P};P.RH=mixA(P.RH,[-.05,-.33,.16],q);place(hitter,P)}batInHand(hitter,mixA([-.16,-.93,.30],[.10,-.18,-.97],q))}// the bat goes under his arm
 }else if(g.kind==='lost'){
  const h=hitter,r=runner,P=stand(),c=ease(clamp((t-.75)/.4));P.rel=false;P.fly=true;h.position.copy(at);
  // Down on one knee, both hands on the handle, forehead on his gloves.
  P.hip=[0,.50,-.10];P.hipR=[.22,0,0];P.spine=[.50+.03*sin(t*2.2),0,0];P.head=[.62,0,0];P.LF=[.15,.085,.26];P.RF=[-.12,.11,-.50];P.RA=[1.05,-.05];P.LK=[.25,.3,1];P.RK=[-.10,-.6,1];
  P.RH=[-.02,.86,.44];P.LH=[.03,.93,.43];P.RE=[-.8,-.5,.1];P.LE=[.8,-.5,.1];h.fig.root.position.set(at.x,0,at.z);feel(h,-1,0,.6);settleP(h,P,PI+.35,dt,30);batInHand(h,[.02,-1,.05]);
  // His partner walks up and puts a hand on his shoulder.
  const way=min(1.05,1.0*t),end=way>=1.05,d=-2.2;r.position.set(at.x+.62+(1.05-way)*sin(d+PI),0,at.z+.30+(1.05-way)*cos(d+PI));let Q=sadWalkP(way);
  if(end||c>0){const S=stand();S.rel=false;S.hip=[0,.925,0];S.spine=[.20,0,0];S.head=[.40,0,0];S.LH=[.24,.90,.14];r.fig.root.position.copy(r.position);S.RH=reachFor(r,at.x+.17,1.06,at.z+.02);S.LF=[.12,.085,.08];S.RF=[-.12,.085,-.08];Q=mixP(Q,fromShoulders(r,S),end?1:c*.0);}
  Q.fly=true;feel(r,-1,0,.3);settleP(r,Q,Math.atan2(at.x-r.position.x,at.z-r.position.z),dt,end?9:30);batInHand(r,[-.10,-.95,.20],true);
 }else{
  const b=bowler,P=stand(),up=ease(clamp((t-.05)/.35)),sink=ease(clamp((t-1.0)/.5));b.position.copy(at);P.rel=false;P.fly=true;
  // Hands go to the head, he looks up, then he bends over with his hands on his knees.
  const A=mixP(P,{...P,hip:[0,.93,0],hipR:[0,0,0],spine:[-.10,0,.02],head:[-.20,.12*sin(t*3),0],LF:[.18,.085,.05],RF:[-.18,.085,-.04],LH:[.115,1.74,-.01],RH:[-.115,1.74,-.01],LE:[1,-.1,.15],RE:[-1,-.1,.15]},up);
  const B={...P,hip:[0,.82,-.16],hipR:[.52,0,0],spine:[.52,0,0],head:[.55,0,0],LF:[.19,.085,.05],RF:[-.19,.085,.02],LK:[.2,0,1],RK:[-.2,0,1],LH:[.20,.62,.20],RH:[-.20,.62,.20],LE:[1,.1,-.3],RE:[-1,.1,-.3]};
  b.fig.root.position.copy(at);const O=mixP(A,B,sink);O.rel=false;O.fly=true;feel(b,-1,.25*up*(1-sink),.15+.4*sink);settleP(b,fromShoulders(b,O),0,dt,14);
  [[keeper,1.5,-3.2,-.9],[field[0],-1.7,-2.4,1.1],[field[1],-.9,-5.2,.35]].forEach(([p,x,z,d],i)=>walkOff(p,tvG.set(at.x+x,0,at.z+z),d,.2*i+.8*t,dt));
 }
}
const tvG=new V();
function filmGrief(T){
 const g=grief,t=T-g.from,at=griefSpot[g.kind];
 for(const p of players)p.hidden=!g.men.includes(p)&&!p.party;// the winners go on behind him
 if(g.kind==='out'){// low, just ahead of him, letting him come closer
  const a=.62,d=4.9+.70*t,x=at.x+sin(a)*d+.9,z=at.z+cos(a)*d-.6,w=.4+.95*t,X=at.x+sin(a)*w,Z=at.z+cos(a)*w;
  setCamera(x,1.02,z,Math.atan2(X-x,-(Z-z)),portrait?.40:.42,portrait?1.10:1.32);return at;
 }
 const lost=g.kind==='lost',a=lost?PI+.75-.10*t:.18-.10*t,R=(lost?4.5:4.4)-.22*t,X=at.x+(lost?.22:0),x=X+sin(a)*R,z=at.z+cos(a)*R;
 setCamera(x,lost?.95:1.15,z,Math.atan2(X-x,-(at.z-z)),lost?.44:portrait?.40:.44,portrait?(lost?1.05:1.0):lost?1.4:1.25);return at;
}
