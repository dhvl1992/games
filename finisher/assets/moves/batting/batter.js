"use strict";
// ---------- the batter ----------

const dirs={up:[-.52,.84,.10],half:[-.97,-.22,.10]};
// Everything below is worked out for a right-hander. For a left-hander the finished pose is mirrored.
// The elbow solver has memory. Integrate bend directions on contact-relative
// ticks so frame rate and replay speed cannot pick different elbow branches.
// The game's own move first, then what was changed in the Action Lab on top of it (js/moves-live.js).
function poseBatter(t,dt){tickBatter(batterTime(t),dt);editBatter(t)}
function tickBatter(t,dt){
 const p=hitter,f=p.fig,s=shot,rel=s?(t-s.contact)/(t<s.contact?s.scale||1:1):-9
 if(!s?.decided||t<=0||p.moving||rel<-.6-1e-7||rel>1.08){
  f.armClock=null
  return solveBatter(t,dt)
 }
 const hz=120,index=floor(rel*hz+1e-6)
 // A replay can seek to the frame just before impact. Cache elbow poles, grip
 // frames and blade correction so reverse seeks also reproduce wrist roll.
 const samples=s.armTicks??=new Map()
 let state=f.armClock
 // Rebuild from the same trigger on a seek. A short warm-up selected different elbows.
 if(!state||state.shot!==s||state.phase!==phase||index<state.tick){
  state=f.armClock={shot:s,phase,tick:-round(.6*hz)-1}
  f.lastArm=null;f.hold=null;f.batFix=null
  const saved=samples.get(index-1)
  if(saved){
   state.tick=index-1
   f.lastArm=saved.last;f.hold=saved.hold;f.batFix=saved.fix.clone()
  }
 }
 while(state.tick<index){
  state.tick++
  solveBatter(s.contact+state.tick/hz*(state.tick<0?s.scale:1),1/hz)
  samples.set(state.tick,{last:f.lastArm,hold:f.hold,fix:f.batFix.clone()})
 }
 const remainder=rel-index/hz
 if(remainder>1e-7||state.last>rel){
  const saved=f.hold,previous=f.lastArm,soft=f.batFix?.clone()
  solveBatter(t,max(0,remainder))
  f.hold=saved;f.lastArm=previous;if(soft)f.batFix.copy(soft)
 }
 state.last=rel
}
// A big swing does not stop dead: a tenth of a second after the ball it begins to run out, slower and slower, and stands still after a second.
const ownFinish=new Set(['pickup','hook','cut'])// their long finish is in the recording already
const ringOut=rel=>{const x=rel-.10;return x<=0?rel:.10+.31*(1-(1-clamp(x/.93))**3)}
// A quick ball gives him less time than his swing likes. He has to do the first part faster.
const hurry=(s,rel)=>{const T=s.incoming;return T<.62&&rel<-.28?lerp(-.62,-.28,clamp((rel+T)/max(.02,T-.28))):rel}
function solveBatter(t,dt){
 const m=batSide(),p=hitter,f=p.fig,now=poseClock(t),live=shot&&t>0&&shot.decided,s=shot;
 if(p.moving){runWithBat(p,t,dt);return}
 p.face=m*PI/2;
 const k=s?(s.from==null?1:min(1,s.from+t/.6)):ease(clamp(elapsed/.95)),rel=live?hurry(s,(t-s.contact)/(t<s.contact?s.scale:1)):-9,idle=ease(clamp((-.62-rel)/.2));
 const out=showing(),L=stance.lean*k*out,Dp=stance.depth*k*out,A=(.32+(stance.aggro-.32)*out)*k;
 const tap=idle*max(0,sin(now*(2.6+5.4*A)))*(sin(now*(.6+1.2*A))>-.4?1:0),sway=idle*(stance.fake?sin(now*3.3)*.022:sin(now*1.3)*.012),breath=idle*sin(now*2.4)*.006;
 const W=standingOf(s?.batter||striker),P={rel:false,hip:[.02+.075*Dp+sway,.92,-.03],hipR:[.25+W.bend*.4,.12-.18*L,0],spine:[.27+W.bend,.12,0],head:[.16,1.36,0],neck:[.022,-.012,.024],// he pushes his head out over the line of the ball
  LF:[.23+W.wide+.05*Dp,.085,.03+.15*L],RF:[-.21-W.wide+.03*Dp,.085,-.02],LA:[0,.38-.35*L],RA:[0,.02],LK:[.25,0,1],RK:[-.12,0,1]};
 // Knees in degrees [front, back]: about 20 when he waits, a little more when he is keen or stands low. The hips follow (legs.js).
 let knees=[19-W.low*70+3*A+sway*180+breath*150+6*Dp,19-W.low*70+3*A-sway*180+breath*150-6*Dp].map(k=>clamp(k,15,25)),low=0;
 // He waits with his hands at the belt and the bat behind him. The keener he is to hit, the higher it is.
 let hand=[-.02+.03*Dp,.785+W.low*.9-W.bend*.35+.14*A-.02*abs(Dp)+.012*tap,.235-W.bend*.1],dir=new V(-.86+.10*A,-.46+1.05*A+.16*tap*(.5+A),.20).normalize().toArray(),face=[.25-.45*A,-.80+.55*A,.50+.35*A];// lifted straight back from the ground, the hitting face looks down and a little to the off side
 // The trigger: as you come into your action he takes a small step back and across, and the bat starts to rise. Everybody does it, so it tells you nothing.
 const cue=shot&&(phase==='live'||phase==='replay')?(t-shot.release+.36)/.24:-1,trig=ease(clamp(cue)),hop=sin(PI*clamp(cue));
 if(trig>0){P.RF=[P.RF[0]-.07*trig,P.RF[1]+.05*hop,P.RF[2]+.08*trig];P.hip=[P.hip[0]-.02*trig,P.hip[1],P.hip[2]+.045*trig];knees=[knees[0]+2*trig,knees[1]+3*trig];hand=[hand[0]-.02*trig,hand[1]+.07*trig,hand[2]];dir=new V(...dir).lerp(new V(-.62,.62,.30),.45*trig).normalize().toArray()}
 // Small signs while he waits. Feet and weight: forward or back. Front foot and where he stands: which side.
 // And now and then his eyes go to the place he really wants to hit, also when his feet are bluffing.
 const sign=tell()*idle*k*(1-(stance.open||0));
 if(sign>.01){
  const d=stance.depth,l=stance.lean,eyes=stance.real?.lean??l,beat=(performance.now()*.001+(stance.beat||0))%3.4,look=ease(clamp((beat-1.5)/.22))*ease(clamp((2.45-beat)/.25));
  P.hip[0]+=.055*d*sign;P.hip[1]-=.012*abs(d)*sign;P.spine[2]-=.10*d*sign;P.hipR[1]-=(l<0?.10:.20)*l*sign;P.LA[1]-=.38*l*sign;
  P.LF[0]+=.045*max(0,d)*sign;P.RF[0]-=.05*max(0,-d)*sign;P.LA[0]-=.16*max(0,-d)*sign;P.RA[0]+=.22*max(0,d)*sign;
  P.RF[1]+=.022*max(0,d)*sign;P.LF[1]+=.012*max(0,-d)*sign;
  P.head[1]-=(.62*eyes)*look*sign;P.head[0]-=.05*look*abs(eyes)*sign;
  // Down the pitch at a spinner: his back foot keeps sliding a little to the leg side.
  const slide=stance.itch&&active===0?ease(clamp((beat-.25)/.30))*ease(clamp((1.45-beat)/.35)):0;
  P.RF[2]+=.15*slide*sign;P.RF[1]+=.02*sin(PI*slide)*sign;P.RA[1]-=.30*slide*sign;P.hip[2]+=.03*slide*sign;
  // Hands: high when he is after a big one, low and quiet when he only wants to keep it out.
  const keen=clamp((stance.aggro-.38)/.3,-1,1);
  hand[1]+=(keen>0?.045:.03)*keen*sign;dir=new V(...dir).add(new V(0,.20*keen*sign,0)).normalize().toArray();
  knees=[knees[0]+5*d*sign,knees[1]-5*d*sign].map(q=>clamp(q,12,28));
 }
 let bat=null;
 if(live&&s.duck){// under it: knees and head go down, the bat drops out of the way, and then he looks up at you
  const d=ease(clamp((rel+.30)/.22)),up=ease(clamp((rel-.42)/.55)),q=d*(1-up*.85)
  low=q;P.hip=mixA(P.hip,[-.06,.47,-.10],q);P.hipR=mixA(P.hipR,[.62,.25,0],q);P.spine=mixA(P.spine,[.86,.10,0],q);P.head=mixA(P.head,[.72,.55,.12],q);P.neck=mixA(P.neck,[.03,-.05,.02],q)
  P.LF=mixA(P.LF,[.27,.085,.04],q);P.RF=mixA(P.RF,[-.25,.085,-.04],q);P.head=mixA(P.head,[.05,1.42,0],up)
  hand=mixA(hand,[.13,.42,.36],q);dir=new V(...mixA(dir,[-.90,-.20,.34],q)).normalize().toArray()
 }else if(live&&s.leave){// nothing to hit: he steps across, and the bat goes up out of the way. His eyes follow it into the gloves
  const d=ease(clamp((rel+.34)/.26)),down=ease(clamp((rel-.55)/.5)),q=d*(1-.75*down),wideOff=s.impact.x*m>0
  P.LF=mixA(P.LF,[.30,.085,.10],q);P.hip=mixA(P.hip,[.07,.90,.02],q);knees=mixA(knees,[16,18],q);P.hipR=mixA(P.hipR,[.10,.10,0],q);P.spine=mixA(P.spine,[.10,wideOff?-.12:.25,0],q)
  const after3=ease(clamp((rel+.02)/.22))*(1-down);P.head=mixA(P.head,[.24,lerp(1.1,wideOff?-.75:2.2,after3),0],d)
  hand=mixA(hand,[-.04,1.56,.20],q);dir=new V(...mixA(dir,[-.42,.88,.12],q)).normalize().toArray();face=mixA(face,[.2,-.2,.95],q)
 }else if(live){
  // Legs and feet come from real batting (motion.js), the swing from physics (swing.js), worked out once for this ball.
  const B=shotBook[s.shot],I=s.strike.ball;
  const key=s.shot,S3=swings[key],aim=s.strike.ball;
  const rows=shotMotion[S3.feet||key],big=s.intent.power===2
  const reference=referenceStroke(key,s.intent)
  const short=reference?0:B.hold?.05:big?0:B.short||0
  const soft=drives[reference]?.dead||ownFinish.has(key)?rel:ringOut(rel),at=rel>0&&short?short*(1-Math.exp(-rel/short)):soft
  const k=ease(clamp((rel+.58)/.24)),mv=(a,b)=>mixA(a,b,k)
  // First his feet go to the ball, and the body with them.
  // Move across early enough to reach a wide cut with both gloves. A low
  // loft needs the rear knee behind the blade, even when the toe is digging it out.
  const stretch=B.back?clamp((I.z-1.06)/.38):0
  const clear=key==='loft'||key==='inside'?1-smooth(.19,.57,I.y):0
  const fx=I.x-S3.ball[0],fz=I.z-S3.ball[1],sx=clamp(fx*.8,B.back?-.34:-.14,.30),sz=clamp(fz*.8,-.46,.50);
  const bodyAt=(rel,at,sw)=>{
   if(drives[reference]){
    const pose={}
    driveBody(drives[reference],pose,rel,s.strike,sw.move)
    return pose
   }
   const r=track(rows,at),go=ease(clamp((rel+.50)/.34)),front=[(sx+.24*stretch)*go,(sz+.24*stretch)*go],rear=B.back?front:[sx*go*.35,sz*go*.45],body=[lerp(rear[0],front[0],.62),lerp(rear[1],front[1],.62)],P={};
   P.hip=[r[0]+body[0],r[1],r[2]+body[1]];P.hipR=r.slice(3,6);P.spine=r.slice(6,9);
   P.LF=[r[9]+front[0],r[10],r[11]+front[1]];P.RF=[r[12]+rear[0],r[13],r[14]+rear[1]];P.LA=r.slice(15,17);P.RA=r.slice(17,19);P.LK=[.25,0,1];P.RK=[-.12,0,1];// only the feet come from the video, never the knees (legs.js)
   const turn=sw?turnAt(sw,at,S3.hips):S3.hips[1],chest=sw?turnAt(sw,at,S3.chest):S3.chest[1];P.hipR[1]=turn;P.spine[1]=clamp(chest-turn,-.78,.78);
   const lean=sw?leanAt(sw,at,S3.lean):S3.lean[1],side=sw?leanAt(sw,at,S3.side):S3.side[1];P.hipR[0]=lean*.55;P.spine[0]=lean*.45;P.hipR[2]=side*.4;P.spine[2]=side*.6;
   if(B.knee){
    // A sweep needs room *beside* the front pad. The back toe bears
    // weight while the knee lowers. Keep the knee pole on the bowler side.
    const plant=smooth(-.46,-.14,rel),down=lerp(clamp((rel+.76)/.70),smooth(-.78,-.03,rel),.4),up=smooth(.24,.80,rel)
    const grip=s.strike.grip
    const z=clamp(grip.z-.36,-.62,.16),shift=clamp(grip.x-.365,-.21,.22)
    const wide=key==='slog'?.06:0
    P.LF=mixA([.23,.085,.03],[.33+shift,.085,z-.09-wide],plant)
    P.LF[1]+=.072*sin(PI*plant)
    P.RF=mixA([-.28,.085,.06],[-.55+shift,.173,z+.08],down)
    P.RF[1]+=.058*sin(PI*down)
    P.LA=[0,lerp(.38,1.18,plant)];P.RA=[.62*down,lerp(.04,1.38,down)]
    P.RK=mixA([0,0,1],[1,-.65,.12],down);P.LK=mixA([.25,0,1],[.86,.28,.23],plant)
    const pelvis=[-.24+shift,clamp(grip.y-.30,.50,.53)+.08*up,z]
    P.hip=mixA([0,.85,-.02],pelvis,down)
    P.low=down
   }else{
    // Lock the supporting feet through impact. Transition out only as the
    // body starts to recover. Heel and knee direction come from the same frame.
    const lock=smooth(-.19,-.075,rel)*(1-smooth(.14,.38,rel))
    if(lock){
     const planted=track(rows,-.025)
     for(const [name,index,shift] of [['LF',9,front],['RF',12,rear]]){
      const y=planted[index+1],target=[planted[index]+shift[0],y<.115?.085:y,planted[index+2]+shift[1]]
      P[name]=mixA(P[name],target,lock)
     }
     P.LA=mixA(P.LA,planted.slice(15,17),lock);P.RA=mixA(P.RA,planted.slice(17,19),lock)
    }
   }
   if(reference)referenceFeet(P,reference,s.strike.grip,rel)
   if(clear){
    const safe=clear*smooth(-.42,-.15,rel)
    P.RK=mixA(P.RK,[-.94,-.35,.65],safe)
    P.RF[0]-=.13*safe
    P.RF[2]-=.18*safe
   }
   // What the arms still miss: he steps closer with both feet, and bends or straightens his back. Never by dropping the hips.
   if(sw){
    const [dx,bend,dz]=sw.move,w=smooth(-.52,-.15,rel),b=smooth(-.40,-.06,rel)*(1-.6*smooth(.05,.45,rel))
    for(const F of ['LF','RF','hip'])P[F]=[P[F][0]+dx*w,P[F][1],P[F][2]+dz*w]
    P.hipR[0]+=bend*.45*b;P.spine[0]+=bend*.55*b
   }
   let [front3,back3,heel]=B.knee?[31,16,0]:kneesAt(key,rel)
   // Digging out a yorker: a longer stride and a little more knee, before he bends his back.
   const dig=B.back||B.knee?0:(1-smooth(.12,.48,I.y))*smooth(-.56,-.08,rel)
   if(dig){front3=lerp(front3,34.5,dig);back3=lerp(back3,24.5,dig);P.RF=[P.RF[0]-.20*dig,P.RF[1],P.RF[2]]}
   P.knees=[front3,back3]
   if(!B.knee){
    P.RF[1]=max(P.RF[1],.085+heel);P.RA=[max(P.RA[0],heel*5.2),P.RA[1]]
    P.LK=kneeOver(P.LA[1],.12);if(!clear)P.RK=kneeOver(P.RA[1],-.06);else P.RK=mixA(kneeOver(P.RA[1],-.06),P.RK,clear)
    strideLimit(P,.80+.18*dig)
   }
   return P;
  };
  let sw=s.swing;
  if(!sw||sw.key!==key||sw.m!==m){
   // The incoming physics uses canonical world axes. In the local rig +x is forward.
   const n=s.strike.n,go=V3(...S3.v).normalize().lerp(n,.45).normalize(),C=new V();
   const mids=mv3=>{const q=bodyAt(0,0,{S:S3,T:.2,move:mv3});standOn(q,q.knees,q.low||0);const M=m<0?mirrorP(Object.assign(stand(),q)):Object.assign(stand(),q);f.pose({...M,rel:true,fly:true,LH:[.1,-.4,.2],RH:[-.1,-.4,.2]});C.copy(f.shoulder.L).add(f.shoulder.R).multiplyScalar(.5);C.x*=m;return C};
   const move=[0,0,0]// [closer to the bowler, back bent more, to the off side]
   // Keep a small elbow bend on high hooks, where the bottom wrist
   // has to reach above the shoulder as well as across the body.
   const highHook=key==='hook'&&I.y>1.5
   const armLimit=(highHook||reference) ? .535 : .554
   const speed=clamp(s.batSpeed||18,6,31);let plan;
   // Both hands must reach the handle at the ball. He steps to it, and bends his back for a low one.
   const straight=S3.lean[1],least=-.10-straight,most=max(.10,1.12-straight)
   for(let i=0;i<14;i++){
    const C=mids(move),need=new V(),room=s.strike.grip.x-C.x-(B.back?.30:.34)
    for(const [k,at] of [[m>0?'L':'R',0],[m>0?'R':'L',.125]]){const S=f.shoulder[k].clone();S.x*=m;const g=s.strike.grip.clone().addScaledVector(s.strike.d,at).sub(S),r=g.length(),e=r-clamp(r,.245,armLimit);if(abs(e)>need.length())need.copy(g).multiplyScalar(e/max(.001,r))}
    if(need.length()<.003&&room>-.02)break
    // A sweeping man is down already: his hips may still slide.
    move[0]=clamp(move[0]+need.x*.9+min(0,room+.01)*.6,-.40,.40)
    move[1]=clamp(move[1]-need.y*1.5,least,most)
    move[2]=clamp(move[2]+need.z*.9,-.50,.55)
   }
   if(drives[key]){
    move[1]=0
    new V(...move).clampLength(0,.06).toArray(move)
   }
   plan=planSwing(S3,mids(move).clone(),s.strike,go,speed);
   sw=s.swing=Object.assign(plan,{key,m,move,reference});
   // How far each hand is from its shoulder at the ball: front, back.
   sw.reach=[[m>0?'L':'R',0],[m>0?'R':'L',.125]].map(([k,at])=>{const S=f.shoulder[k].clone();S.x*=m;return s.strike.grip.clone().addScaledVector(s.strike.d,at).distanceTo(S)})
  }
  const o=bodyAt(soft,at,sw);for(const j of ['hip','hipR','spine','LF','RF','LA','RA','LK','RK'])P[j]=mv(P[j]||o[j],o[j]);
  knees=mixA(knees,o.knees,k);low=o.low||0;P.kick=o.kick;if(low)P.hip=o.hip;
  P.fly=true;
  // A ball only placed: the bat stays low where the shot went. The full swing is for the big ones.
  const rest=B.low&&!drives[reference]&&!big&&rel>0?[B.low,ease(clamp((rel-.03)/.24)),P.hip]:null;
  bat={sw,at,rest,from:[hand,dir,face]};
  // His eyes stay on the ball, and still on the spot for a moment after he has hit it.
  const eye=(q,k)=>{P.head=mixA(P.head,q,k)};
  const look=incomingPosition(s,clamp(s.incoming+min(0,rel)+.045,0,s.incoming),new V())
  const forward=max(.38,s.intent.meetZ-look.z),across=m*(look.x-s.intent.rootX)-P.hip[2]
  const tilt=Math.atan2(P.hip[1]+.57-look.y,hypot(forward,across))
  eye([clamp(tilt,-.22,.8),clamp(Math.atan2(forward,across),.53,2.1),0],smooth(-.55,-.14,rel));
  const over=ease(clamp((rel+.30)/.26))*(1-ease(clamp((rel-.14)/.26)));P.neck=mixA(P.neck,[.045,-.035,.045],over);
  if(drives[reference]){
   const focus=smooth(-.32,-.10,rel)
   P.neck=mixA(P.neck,[.016,.01,-.018],focus)
   eye(drives[reference].look?[...drives[reference].look,0]:[drives[reference].lookDown||.51,1.25-.5*s.strike.turn,0],focus)
  }
  const gone=(s.miss||s.edge)?-.5:PI/2-m*s.a*rad;
  eye([(s.shot==='loft'||s.shot==='hook')&&!s.miss?-.24:drives[reference]?.dead&&!s.miss?.46:.05,clamp(gone,-.8,2.6),0],ease(clamp((rel-.13)/.34)));
  // After a six he holds the pose, then a short nod.   Caught: he watches it into the hands, and his head drops.   Hit on the pad: he looks up the pitch at the umpire.
  if(s.run===6)P.head[0]+=.20*sin(PI*clamp((rel-1.05)/.4))
  if(s.wicket==='Caught'){const g=ease(clamp((rel-s.duration-.12)/.4));P.head=mixA(P.head,[.62,P.head[1]*.6,0],g);P.spine[0]+=.14*g}
  if(s.padHit&&!s.crushed)eye([.02,1.42,0],ease(clamp((rel-s.duration-.10)/.25)));
  // A yorker on his toes, or under his bat: the bat is jammed down late, the front foot jumps away, he folds up, hops on the other leg, and leans on his bat.
  if(s.crushed){
   const heard=max(.03,min(.09,s.duration)),q=rel-heard
   if(bat.at>heard)bat.at=heard+.04*(1-Math.exp(-(bat.at-heard)/.04))
   bat.down=ease(clamp((q-.02)/.50))
   if(q>0){
    const fold=ease(clamp(q/.36)),land=ease(clamp((q-1.02)/.36)),up=fold*(1-land),hop=(a,h)=>h*sin(PI*clamp((q-a)/.27)),rise=hop(.26,.11)+hop(.62,.075),late2=ease(clamp((q-1.25)/.7))
    P.kick={by:up,foot:[.05,-.02,-.30],toe:1.15,over:[.03,.06]};P.kick.foot[1]=.36+rise
    const near=ease(clamp((q-.04)/.26)),gap=max(0,P.LF[0]-P.RF[0]-.34)*.72;// the back foot comes in under him
    P.RF=[P.RF[0]+gap*near+.05*ease(clamp((q-.62)/.27)),.085+rise+.05*sin(PI*near),P.RF[2]+.07*fold]
    P.LF=mixA(P.LF,[P.RF[0]+.36,.085,P.RF[2]+.03],ease(clamp(q/.5)))
    P.hipR=mixA(P.hipR,[lerp(.70,.46,late2),.28,-.06],fold);P.spine=mixA(P.spine,[lerp(.68,.50,late2),.06,0],fold)
    P.head=mixA(P.head,[lerp(.34,.10,late2),lerp(.25,s.wicket==='Bowled'?-.95:.55,late2),0],fold);P.neck=mixA(P.neck,[0,0,0],fold)
    P.RA=mixA(P.RA,[.25*clamp(rise*14),.25],fold);knees=mixA(knees,[24,30],fold)
   }
  }
  // Bowled: the bat drops, he looks back, then down.
  const g=s.crushed?0:s.wicket==='Bowled'||s.wicket==='Stumped'?ease(clamp((rel-s.duration-.16)/.60)):0;
  if(!s.crushed&&(s.wicket==='Bowled'||s.wicket==='Stumped')){// he hears it: the swing dies out, the hands come down, and the body turns after them
   const heard=max(.06,s.duration);if(bat.at>heard)bat.at=heard+.05*(1-Math.exp(-(bat.at-heard)/.05));bat.down=ease(clamp((rel-heard-.03)/.55))}
  if(g){const g2=ease(clamp((rel-s.duration-.75)/.6));P.hip=mixA(P.hip,[.12,.90,-.02],g);P.hipR=mixA(P.hipR,[.14,.45,0],g);P.spine=mixA(P.spine,[.34,-.2+.25*g2,0],g);P.head=mixA(P.head,[lerp(.35,.62,g2),lerp(-1.05,.30,g2),0],g);P.RA=mixA(P.RA,[0,.1],g);P.RF[1]=lerp(P.RF[1],.085,g);knees=mixA(knees,[15,16],g)}
 }
 standOn(P,knees,low);kneeUp(P,knees);P.fly=true
 const progress=s?.charge?stepProgress(s,t):0
 if(progress>0&&progress<1){// down the pitch: long front foot, the back foot closes behind it, front foot again
  const w=progress,D=s.intent.rootZ-s.intent.meetZ,step=(foot,plan)=>{let at=0,up=0;for(const [a,b,from,to] of plan){const q=clamp((w-a)/(b-a));if(w>=a){at=lerp(from,to,ease(q));up=.10*sin(PI*q)}}foot[0]+=(at-w)*D;foot[1]+=up;return foot}
  P.LF=step([...P.LF],[[.02,.36,0,.52],[.66,1,.52,1]]);P.RF=step([...P.RF],[[.32,.68,0,.62],[.88,1,.62,1]]);P.hip=[P.hip[0],P.hip[1]-.03*sin(PI*w),P.hip[2]];P.spine=[P.spine[0]+.10*sin(PI*w),P.spine[1],P.spine[2]];heelUp(P)
 }
 // Legs, trunk and head first. Then the arms, which hang on the chest.
 const M=m<0?mirrorP(P):P;f.root.position.set(p.position.x,0,p.position.z);f.root.rotation.y=p.face;f.root.visible=!p.hidden;
 f.pose({...M,rel:true,LH:[.1,-.4,.2],RH:[-.1,-.4,.2]});
 swingArms(f,M,m,bat,rel,[hand,dir,face],dt);
 f.baseP={...M};f.baseG=f.bat.position.clone();f.baseQ=f.bat.quaternion.clone()
 const S=f.shoulder;p.P={...M,rel:true,LH:[M.LH[0]-S.L.x,M.LH[1]-S.L.y,M.LH[2]-S.L.z],RH:[M.RH[0]-S.R.x,M.RH[1]-S.R.y,M.RH[2]-S.R.z]};p.snap=false;// from here he can go into the run without a jump
}
const elbowFront=[[-.62,[.12,-.95,.30]],[-.34,[.20,-.65,.80]],[-.08,[.25,-.38,.86]],[0,[.30,-.12,.86]],[.12,[.28,-.36,.80]],[.24,[.20,-.52,.78]],[4,[.20,-.52,.78]]];
const elbowBack=[[-.62,[-.05,-.95,-.35]],[-.34,[-.05,-.75,-.65]],[-.06,[.05,-.95,-.25]],[.08,[.30,-.90,-.25]],[.26,[.45,-.70,-.55]],[4,[.45,-.70,-.55]]];
const goal2=new V(),mid=new V(),chestF=new V(),chestL=new V();
// The swing: hands travel with the chest, meet the ball, and finish round the body. Both hands stay on the handle.
function swingArms(f,P,m,bat,rel,idle,soften=1/60){
 const top=m>0?'L':'R',low=m>0?'R':'L',X=v=>[v[0]*m,v[1],v[2]];// the tables are for a right-hander
 const frame=()=>{mid.copy(f.shoulder.L).add(f.shoulder.R).multiplyScalar(.5);chestF.set(0,0,1).applyQuaternion(f.b.chest.quaternion);chestF.y=0;chestF.normalize();chestL.set(chestF.z,0,-chestF.x).multiplyScalar(m)};
 const byChest=v=>[chestF.x*v[0]+chestL.x*v[2],v[1],chestF.z*v[0]+chestL.z*v[2]],from=v=>[v[0]-mid.x,v[1]-mid.y,v[2]-mid.z];
 frame();let hand,d,fc;
 const solve=()=>{
  if(!bat){hand=new V(...X(idle[0]));d=new V(...X(idle[1])).normalize();fc=new V(...X(idle[2]));return}
  const q=swingAt(bat.sw,bat.at,new V(mid.x*m,mid.y,mid.z),bat.from);
  if(bat.rest){const [[lh,ld],g,hip]=bat.rest;q.hand.lerp(new V(hip[0]+lh[0],lh[1],hip[2]+lh[2]),g);q.d=between3(q.d,new V(...ld).normalize(),g)}
  hand=q.hand;d=q.d;fc=q.n;for(const v of [hand,d,fc])v.x*=m;
  // While he goes up as one piece, neither arm folds nor stretches.
  if(q.hold){
   const at0=hand.clone()
   for(let i=0;i<4;i++)for(const [k,at,l] of [[top,0,bat.sw.reach[0]],[low,.125,bat.sw.reach[1]]]){
    const a=hand.clone().addScaledVector(d,at).sub(f.shoulder[k]);hand.addScaledVector(a,(l/a.length()-1)*q.hold*.5)
   }
   hand.sub(at0).clampLength(0,.07).add(at0)
  }
  if(bat.down){// beaten: the hands come down in front of him, always round the side he faces, and the bat hangs
   const w=bat.down,v=hand.clone().sub(mid),a0=clamp(Math.atan2(v.dot(chestL),v.x*chestF.x+v.z*chestF.z),-1.25,1.25),r0=max(.30,hypot(v.x,v.z)),a=a0*(1-w),r=lerp(r0,.33,w),keep=1-smooth(0,.35,w)
   goal2.copy(mid).addScaledVector(chestF,cos(a)*r).addScaledVector(chestL,sin(a)*r);goal2.y=mid.y+lerp(v.y,-.47,w)
   hand.lerp(goal2,1-keep);const hang=new V(...byChest([.42,-.90,-.10])).normalize();d=between3(d,hang,w);fc=fc.clone().lerp(new V(...byChest([.90,.42,0])),w).normalize()
  }
 };
 solve();
 const near=bat?1-ease(clamp((abs(rel)-.02)/.05)):0;// at the ball itself the bat must be where the ball is
 // Elbows: the front one likes to lead, the back one to stay close. The wrists decide the rest (see grip.js).
 const lead=rel>-9&&bat?rel:-9,wantT=new V(...byChest(track(elbowFront,lead))).normalize(),wantL=new V(...byChest(track(elbowBack,lead))).normalize();
 // The lead arm opens to leg, the trailing elbow stays below the grip.
 // Blend out of the waiting pose before starting the downswing.
 const sweep=bat&&!drives[bat.sw.reference]&&shotBook[bat.sw.key].knee?smooth(-.48,-.22,rel):0
 const drive=drives[bat?.sw.reference]
 if(drive){
  const {mix}=drivePhase(drive,rel),aim=driveAxes(bat.sw.strike.turn)
  wantT.set(...X(aim.out(drive.bend?track(drive.bend,rel):mix(drive.lead)))).normalize()
  wantL.set(...X(aim.out(mix(drive.trail)))).normalize()
 }else if(bat?.sw.reference){
  const raised=smooth(-.27,-.06,rel)*(1-smooth(.14,.39,rel))
  wantT.lerp(new V(...byChest([.22,.33,.93])),raised).normalize()
  wantL.lerp(new V(...byChest([.07,-.93,-.48])),raised).normalize()
 }
 if(sweep){
  wantT.lerp(new V(...byChest([.19,-.47,.85])),sweep).normalize()
  wantL.lerp(new V(...byChest([.08,-.93,-.58])),sweep).normalize()
 }
 const down=bat?.down||0
 if(down){wantT.lerp(new V(...byChest([-.10,-.62,.78])),down).normalize();wantL.lerp(new V(...byChest([-.10,-.62,-.78])),down).normalize()}
 const interval=f.lastArm==null?0:rel-f.lastArm
 const jump=f.lastArm==null||interval<0||interval>.12;f.lastArm=rel
 const prior=jump?null:f.hold,step=clamp(soften*21,.01,.48)
 const hold=f.hold={}
 const crown=new V(0,.12,0).applyQuaternion(f.b.head.quaternion).add(f.b.head.position)
 P.rel=false;P.fly=true;
 const place2=()=>{
  const constrained=bat?smooth(.005,.023,abs(rel)):1
  const reach=bat?smooth(.0042,.012,abs(rel)):1
  bodyNow(f)
  const freeHands=()=>{
   // The strike arc already solved for both grips. Project only free poses.
   for(let i=0;i<4;i++){
    for(const depth of [0,.125]){
     const away=hand.clone().addScaledVector(d,depth).sub(crown)
     const gap=away.length(),space=drive ? .298 : bat?.sw.reference ? .365 : .32
     if(gap<space){
      if(!drive?.round)away.x=m*max(.16,m*away.x)// round: he has turned his back, the hands may be behind the helmet
      hand.addScaledVector(away.normalize(),(space-gap)*constrained)
     }
     // Round his body, never through it: a glove and a wrist need this much.
     if(bat)hand.addScaledVector(chestF,outFront(away.copy(hand).addScaledVector(d,depth),chestF,.095)*constrained)
    }
    for(const s of [top,low]){const S=f.shoulder[s],g=hand.clone().addScaledVector(d,s===top?0:.125),e=g.distanceTo(S);if(e>.575)hand.addScaledVector(S.clone().sub(g).normalize(),(e-.575)*reach);else if(e<.25)hand.addScaledVector(g.sub(S).normalize(),(.25-e)*constrained)}
   }
   // A helmet correction can put the opposite hand outside its reach.
   // Finish with both reach limits, in batting order on either side.
   if(bat&&reach){
    for(let i=0;i<3;i++)for(const s of [top,low]){
     const delta=hand.clone().addScaledVector(d,s===top?0:.125).sub(f.shoulder[s])
     const length=delta.length()
     if(length>.563)hand.addScaledVector(delta,(.563/length-1)*reach)
    }
   }
  }
  freeHands()
  const normal=fc.clone().addScaledVector(d,-fc.dot(d)).normalize()
  const clearance=bladeFloor(hand,d,normal)
  if(clearance<.002)hand.y+=.002-clearance
  const arms=()=>[top,low].map(s=>{
   const grip=hand.clone().addScaledVector(d,s===top?0:.125)
   const follow=drive&&!drive.track&&s===top?max(0,rel+(drive.high||0))*(1-down):0
   const r=holdArm(f,s,grip,d,s===top?wantT:wantL,prior?.[s],lead<-.5,drive?2.4:sweep,drive?.dead&&rel>.02&&!down?0:step,crown,follow,drive?.aside,drive?.track?20:0,drive?.bend&&s===top?drive.glide||1:0,drive?.cock&&s===top&&rel>drive.top&&rel<=.1?track(drive.cock,rel)[0]*rad:0,drive?.cock&&s===top?24*smooth(-.09,-.03,rel)*(1-smooth(...drive.free,rel)):0,drive?.cock?drive.lean*smooth(0,.03,rel):0,drive?.side||0,drive?.elbow&&s===top?track(drive.elbow,rel).map((v,i)=>i?v:v*m):null)
   hold[s]=r.pole
   P[s+'H']=r.W.toArray()
   P[s+'E']=r.pole.toArray()
   return r
  })
  // With his shoulders turned away, the straight line to the bat can cross his own chest. Then no elbow helps: the hands go a wider way round.
  for(let i=0,all=arms();bat&&constrained&&i<4;i++,all=arms()){
   const r=all[0].least>all[1].least?all[0]:all[1];if(r.least<.004)break
   hand.addScaledVector(chestF,min(.07,r.least*1.2+.004)*constrained);freeHands()
  }
  f.pose(P)};
 place2();
 const plain=d.clone(),p0=hitter.position;
 if(bat||m){// joints and body have the last word, except at the moment of contact
  const free=1-near,head=new V(),spine=new V(),pt=new V(),u=new V();
  for(let i=0;i<4;i++){
   const old=d.clone();
   // Wrists: the handle never lines up with the forearm, and never folds back over it.
   // In a drive the reference arc controls the shaft. Steering
   // the blade from each wrist here can reverse a correction in one tick.
   if(!drive)for(const s of [top,low]){u.copy(f.b['ha'+s].position).sub(f.b['fa'+s].position).normalize();
    const a=u.angleTo(d),lo=.55,hi=2.2;if(a<lo||a>hi){const side=d.clone().addScaledVector(u,-d.dot(u));if(side.lengthSq()<1e-4)side.set(0,1,0).addScaledVector(u,-u.y);side.normalize();const b=a<lo?lo:hi;d.lerp(u.clone().multiplyScalar(cos(b)).addScaledVector(side,sin(b)),.6*free).normalize()}}
   // The blade goes round the head and the trunk, never through them.
   head.set(0,.12,0).applyQuaternion(f.b.head.quaternion).add(f.b.head.position);
   for(let r=.12;r<=.84;r+=.12){pt.copy(hand).addScaledVector(d,r);
    // Deep in his crease the bat goes up and over the stumps behind him, not through them.
    if(r>.3){const z=p0.z-pt.x*m,x=abs(p0.x+pt.z*m);if(z>9.88&&z<10.2&&x<.23&&pt.y<.84)d.y+=(.84-pt.y)/r*free}
    const h=pt.distanceTo(head);if(h<.25)d.addScaledVector(pt.clone().sub(head).normalize(),(.25-h)/max(.3,r)*free);
    const A=f.b.hips.position,C=f.b.chest.position,ax=C.clone().sub(A),t=clamp(pt.clone().sub(A).dot(ax)/ax.lengthSq(),-.1,1.5);spine.copy(A).addScaledVector(ax,t);
    if(r>=.24&&free>0){
     // Clearance from the padded shin and thigh, including the blade edges.
     for(const leg of ['L','R'])for(const bone of ['th','sh']){
      const a=f.b[bone+leg].position,b=f.b[(bone==='th'?'sh':'ft')+leg].position
      const line=b.clone().sub(a),k=clamp(pt.clone().sub(a).dot(line)/line.lengthSq())
      const delta=pt.clone().sub(a).addScaledVector(line,-k),gap=delta.length()
      if(gap<.154)d.addScaledVector(delta.normalize(),(.154-gap)*free/max(.35,r))
     }
    }
    const e=pt.distanceTo(spine);if(e<.22)d.addScaledVector(pt.clone().sub(spine).normalize(),(.22-e)/max(.3,r)*free);d.normalize()}
   if(old.angleTo(d)<.01)break;place2();
  }
  // These corrections come and go softly, or the bat would jump.
  const fix=f.batFix||(f.batFix=new V());if(jump)fix.copy(d).sub(plain);else fix.lerp(u.copy(d).sub(plain),1-Math.exp(-soften*21));fix.multiplyScalar(free);
  d.copy(plain).add(fix).normalize();place2();
 }
 f.swingBat(hand.x,hand.y,hand.z,d,fc);closeHand(f,top,hand,d,prior,hold,soften)
 closeHand(f,low,hand.clone().addScaledVector(d,.125),d,prior,hold,soften)
}
const heldH={}
function batInHand(p,dir,left=false){
 if(p.goT>0&&p.goT<.4){const w=p.goT/.4,q=new V(0,-1,0).applyQuaternion(p.fig.bat.quaternion);dir=q.lerp(new V(...dir).normalize(),clamp(w*.6)).normalize().toArray()}
 // The fist closes round the handle as in a stroke (grip.js): the bat follows the forearm, it does not hang from it.
 const f=p.fig,k=left?'L':'R',sg=left?1:-1,b=f.b['ha'+k],a=b.position.clone().sub(f.b['fa'+k].position).normalize(),d=new V(...dir).normalize()
 const o=handOn(a,d,b.position,sg,heldH),at=b.position.clone().addScaledVector(o.X,PALM).addScaledVector(o.Z,DEEP),look=o.Z.clone()
 f.swingBat(at.x,at.y,at.z,d,look);b.quaternion.setFromRotationMatrix(tm.makeBasis(o.X.multiplyScalar(sg),o.Y,o.Z))
}

// Running with a bat, from a film of a real batter: one hand, elbow bent, the bat nearly level in front of him at the waist, and it swings with that arm.
// p.turning (0 to 1): he turns for another run, low, his chest to the ball, the toe of the bat on the ground over the line. p.runningHome: the last strides.
function runWithBat(p,t,dt){
 p.goT=(p.goT||0)+dt;const fresh=p.goT<.26;// out of the shot and into the run without a jump
 let P=stride(p,t);const k=p.runningHome||0,T=p.turning||0,arm=clamp(P.RH[2]/.21,-1,1),pump=clamp(P.LH[2]/.21,-1,1)
 P.hipR[0]+=.24*k;P.spine[0]+=.30*k;P.hip[1]-=.10*k
 // Which hand has it. He changes over in front of his body, on the run, with both hands on it for a moment.
 const want=p.batLeft?1:0;p.inLeft=fresh||p.inLeft==null?0:clamp(p.inLeft+clamp(want-p.inLeft,-dt/.30,dt/.30));const left=p.inLeft>.5,both=1-abs(p.inLeft*2-1),m=left?1:-1,swing=left?pump:arm
 const X=left?'L':'R',O=left?'R':'L'
 P[X+'H']=[m*(.07+.03*swing),-.37+.05*swing,.21+.13*swing];P[X+'E']=[m*.75,-.55,-.65]
 let dir=[m*lerp(-.34,.10,swing*.5+.5),lerp(-.16,-.36,swing*.5+.5),.92]
 // Only walking up: the arm is long and the bat hangs beside his leg.
 const slow=p===runner?1-smooth(1.9,3.6,p.v):0;if(slow>0){P[X+'H']=mixA(P[X+'H'],[m*.09,-.45,.10+.08*swing],slow);dir=mixA(dir,[m*.16,-.93,.30+.12*swing],slow)}
 if(both>0){const q=ease(both);P[X+'H']=mixA(P[X+'H'],[-m*.10,-.36,.33],q);P[O+'H']=mixA(P[O+'H'],[m*.05,-.40,.36],q);dir=mixA(dir,[-m*.1,-.2,1],q)}
 // Home: he leans and stretches for the line, the toe of the bat runs along the ground in front of him.
 if(k>0){P[X+'H']=mixA(P[X+'H'],[m*.03,-.40,.38],k);dir=mixA(dir,[-m*.05,-.62,.80],k)}
 // Home: both feet down, still low over the bat, looking up for the umpire.
 p.home=p.v<.9&&!T?(p.home||0)+dt:0;const e=ease(clamp(p.home/.32))
 if(e>0){const S=stand();S.hip=[0,.87,0];S.hipR=[.22,0,0];S.spine=[.26,0,0];S.head=[-.06,0,0];S.LF=[.14,.085,.20];S.RF=[-.14,.085,-.20];S.LK=[.2,0,1];S.RK=[-.2,0,1];S[X+'H']=[m*.06,-.44,.34];S[O+'H']=[-m*.10,-.40,.26];const run=P.run;P=mixP(P,S,e);P.run=run&&e<.6}
 if(T>0){// the turn: feet wide across his way, hips down, bat over the line on that side, the other arm out for balance
  const q=ease(T),S=stand();S.hip=[m*.05,.66,-.06];S.hipR=[.42,0,0];S.spine=[.40,m*-.12,0];S.head=[-.42,0,0]
  S.LF=[.36,.085,.08];S.RF=[-.36,.085,.08];S.LA=[0,.55];S.RA=[0,-.55];S.LK=[.55,0,1];S.RK=[-.55,0,1]
  S[X+'H']=[m*.16,-.44,.24];S[X+'E']=[m*.7,-.4,-.6];S[O+'H']=[-m*.26,-.30,.22];S[O+'E']=[-m*.8,-.5,-.3]
  const run=P.run;P=mixP(P,S,q);P.run=run&&q<.5;dir=mixA(dir,[m*.62,-.62,.30],q)
 }
 if(p.diving>0){// full length for the line: the bat first, sliding along the ground
  const q=p.diving,e=ease(clamp(q*1.5)),up=sin(PI*clamp(q*1.25)),S=stand();S.hip=[0,lerp(.74,.17,ease(clamp(q*1.15)))+.10*up,0];S.hipR=[lerp(.7,1.44,e),0,0];S.spine=[-.10*e,0,0];S.head=[-.70*e,0,0]
  S.LF=[.12,.13+.16*up,-.80];S.RF=[-.10,.12+.24*up,-.76];S.LA=S.RA=[1.25,0];S.LK=[.2,-.8,.3];S.RK=[-.2,-.8,.3];S[X+'H']=[m*-.04,-.06,.54];S[O+'H']=[-m*.06,-.10,.50];S[X+'E']=[m*.6,.3,-.1];S[O+'E']=[-m*.6,.3,-.1]
  P=mixP(P,S,e);P.run=false;P.fly=true;settleP(p,P,p.heading||0,dt,45);if(!p.hidden)batInHand(p,onGround(p,mixA([m*-.12,-.55,.80],[m*-.02,-.06,1],e),left,max(k,e)),left);return
 }
 // He keeps an eye on the ball, as far as his neck goes. Behind his back he looks where he runs.
 if(ball.visible&&!p.home){const v=toLocal(p,ball.position,new V()),yaw=Math.atan2(v.x,v.z),w=.85*(1-smooth(1.5,2.5,abs(yaw)))*(1-k)*smooth(.2,.6,p.goT),to=clamp(yaw,-1.05,1.05)*w,was=fresh?0:p.eye||0;p.eye=was+clamp(to-was,-6*dt,6*dt);P.head=[P.head[0],P.head[1]+p.eye,P.head[2]]}else p.eye=0
 if(fresh)P.run=false
 settleP(p,P,p.heading||0,dt,fresh?9:T>0?24:18)
 if(p.goT<.6&&!p.hidden)armsOut(p.fig)
 if(!p.hidden)batInHand(p,onGround(p,dir,left,max(T,k)),left)
}
// Out of a big follow-through into the run: his arms come round his body, never through it.
function armsOut(f){
 bodyNow(f);const front=new V(0,0,1).applyQuaternion(f.b.chest.quaternion);front.y=0;front.normalize()
 for(const s of ['L','R']){
  const S=f.b['ua'+s].position.clone(),e=f.b['fa'+s],h=f.b['ha'+s],W=h.position.clone(),out=outFront(W,front,.075);W.addScaledVector(front,out)
  const axis=W.clone().sub(S).normalize(),pole=e.position.clone().sub(S);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const bad=q=>{const len=clamp(W.distanceTo(S),.19,.549),x=(.0841-.0676+len*len)/(2*len),E=S.clone().addScaledVector(axis,x).addScaledVector(q,sqrt(max(0,.0841-x*x)));return max(0,.044-bodyGap(E))+max(0,.040-bodyGap(E.clone().lerp(W,.5)))}
  let best=pole,least=bad(pole);if(!out&&least<.002)continue
  for(let i=1;i<=12&&least>.002;i++)for(const w of [1,-1]){const q=pole.clone().applyAxisAngle(axis,w*i*.26),v=bad(q);if(v<least-.001){least=v;best=q}}
  f.limb(f.b['ua'+s],e,h,S,W,.29,.26,best,new V(s==='L'?1:-1,0,0),1,.185);h.position.copy(W)
 }
}
// w 1: the toe of the bat touches the ground, however high his hand is. w 0: it only never goes below.
function onGround(p,dir,left,w){
 const y=p.fig.b['ha'+(left?'L':'R')].position.y,d=new V(...dir).normalize(),down=clamp((y-.035)/.865,-.2,.97),want=w>0?lerp(-d.y,down,ease(clamp(w*1.3))):min(-d.y,down)
 const side=hypot(d.x,d.z)||1,h=sqrt(max(0,1-want*want));return [d.x/side*h,-want,d.z/side*h]
}
function poseRunner(t,dt){
 const p=runner;let P,face=.25,d=[-.10,-.93,.34];
 if(p.moving){runWithBat(p,t,dt);return}
 else{P=stand();P.hip=[0,.90,-.04];P.hipR=[.16,0,0];P.spine=[.18,0,0];P.head=[-.02,.12,0];P.LF=[.14,.085,.12];P.RF=[-.14,.085,-.12];P.RH=[-.04,-.44,.28];P.LH=[-.02,-.42,.24]}
 settleP(p,P,face,dt,14);if(!p.hidden)batInHand(p,d);
}
function poseUmp(dt){const P=stand();P.LH=[-.15,-.40,-.17];P.RH=[.13,-.42,-.19];P.LE=[.8,-.2,-.5];P.RE=[-.8,-.2,-.5];P.spine=[.10,0,0];P.hip=[0,.94,0];P.head=[.04,0,0]
 const s=shot,since=s?.decided&&phase!=='ready'?poseTime-s.release:-1,no=s?.noBall?ease(clamp((since-.30)/.35)):0,out=s?.wide?ease(clamp((poseTime-s.contact-.25)/.4)):0,arm=max(no,out)// one arm out: no ball. Both: wide
 if(arm>0){P.RH=mixA(P.RH,[-.53,.02,.05],arm);P.RE=mixA(P.RE,[-.3,-1,-.2],arm)}if(out>0){P.LH=mixA(P.LH,[.53,.02,.05],out);P.LE=mixA(P.LE,[.3,-1,-.2],out)}
 settleP(ump,P,0,dt)}
