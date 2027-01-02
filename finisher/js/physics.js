"use strict";
let day5=null// the Test match (js/day5.js), or null in every other match
const radius=.036,gravity=9.81,dt=1/120,rope=68.75
const lines=['outside off','off','middle','leg'],lengths=['Yorker','Full','Good','Short']
const lengthZ=[.72,3.25,5.95,8.85]
// Left and right. All of this file is worked out as if the batter were right-handed: plus x is his off side.
// batSide() turns that into real places on the ground, so for a left-hander everything is the other way round.
const batSide=()=>((shot?shot.batter:striker)?.bat)||1
let around=false// bowling around the wicket
// You aim at a spot on the pitch: x metres to the off side of middle stump, L metres in front of the batter.
// What each kind of bowler is for: spin takes the most wickets, medium gives the least away, fast is hard to hit well.
// good: how much harder a good ball is. hit: how fast a good ball leaves the bat. loose: the same for any other ball.
const roles=[{good:.20,hit:1,loose:1},{good:.04,hit:.81,loose:1},{good:.32,hit:.975,loose:1}]
const lineOf=x=>x>.42?0:x>.075?1:x>-.085?2:3,lenOf=L=>L<2?0:L<4.6?1:L<7.4?2:3
// The same length on a smooth 0-3 scale, so a spot between two lengths plays between them.
function lenScale(L){if(L<=lengthZ[0])return 0;for(let i=0;i<3;i++)if(L<lengthZ[i+1])return i+(L-lengthZ[i])/(lengthZ[i+1]-lengthZ[i]);return 3}
// w is the way it moves on the ground. Swing is named for the batter, spin for the bowler's arm.
const swingName=w=>active===1?(armOf()>0?['Off-cutter','Seam up','Leg-cutter']:['Leg-cutter','Seam up','Off-cutter'])[w+1]:active===0?(armOf()>0?[wristSpin()?'Googly':'Off break','Arm ball','Leg break']:['Wrist spin','Arm ball','Orthodox'])[w+1]:w*batSide()>0?'Outswing':w?'Inswing':'Straight'
const between=(a,b)=>a+(b-a)*Math.random(),bell=()=>Math.random()+Math.random()+Math.random()-1.5
const wrap=a=>((a+540)%360)-180
const pos=(a,d,y=0)=>new V(sin(a*rad)*d,y,9-cos(a*rad)*d)
function runReach(seconds){
 const t=max(0,seconds-.21)
 return t<1.02?3.25*t*t:3.38+6.63*(t-1.02)
}
// Only completed deliveries contribute. A new batter has watched from the dugout.
function readOver(log,batter){
 log=log.filter(b=>b.bowler===active)
 const stock=current().stock
 let lean=0,depth=0,pace=stock,weight=0
 for(let i=0;i<min(3,log.length);i++){
  const b=log.at(-1-i),w=[.44,.33,.23][i]*(b.name===batter.name?1:.82)
  lean+=(b.swing*.81+(1.65-b.line)*.17)*w
  depth+=(1.65-b.len)*w
  pace+=(b.speed-stock)*w;weight+=w
 }
 let repeated=0
 for(let i=log.length-1;i>=0;i--){
  const b=log[i],last=log.at(-1)
  if(b.swing!==last.swing||b.line!==last.line||b.len!==last.len||abs(b.speed-last.speed)>8)break
  repeated++
 }
 return {lean:clamp(lean,-1,1),depth:clamp(depth,-1,1),pace,weight,repeated}
}
const tapLead=.07,slowTap=.5
// Tap error in real milliseconds. Early slips out full, late is dragged short.
function tapError(){
 const s=shot
 if(s?.tap==null)return s?.auto??105
 return (s.tap-(s.release-tapLead))/slowTap*1000
}
// Where the ball is across the pitch, f from 0 (his hand) to 1 (the batter), and how fast it goes across.
// Swing: one side of the ball is rough, the other shines, and the air pushes it sideways, just as hard all the way. An even push makes one smooth
// arc (bow 2) from his hand to the bat: it leaves the hand on one side, turns over and goes on the other way. Drift of a spinner comes late (bow 2.65).
const airWay=(s,f)=>lerp(s.origin.x,s.base,f)+s.curve*f**s.bow,airSpeed=(s,f)=>s.base-s.origin.x+s.bow*s.curve*f**(s.bow-1)
// How far a fast ball on a sunny day ends from where it was going when it left his hand, in metres. The sky says how much more (bend in conditions.js); a slower ball and a swing bowler get more too.
const swingAir=.95,swingMost=1.6
function incomingPosition(s,u,out){
 ballTurn=null
 const f=clamp(u/(s.flightTime??s.incoming)),h=max(0,u-s.first),k=clamp(u/fine,0,s.way.length-1.001),i=floor(k),a=s.way[i],b=s.way[i+1]
 const y=lerp(a[0],b[0],k-i),z=lerp(a[1],b[1],k-i)
 return out.set(airWay(s,f)+(h>0&&s.last?s.turn*h/s.last:0),max(radius,y),z)
}
const stumpTime3=.15// from the ball in his gloves to the bails
// Swing across the ball in front of the pad. Use an earlier point on
// the same flight, retaining the time basis for drift and spin.
function meetInFront(s,impact,vin,reach,late=false){
 const time=max(s.first+.025,s.incoming-reach/vin.z)
 if(time>=s.incoming&&!late)return// late: he lets it come on to him
 s.flightTime=s.incoming
 s.incoming=time
 incomingPosition(s,time,impact)
 const i=floor(time/fine),a=s.way[i],b=s.way[i+1]
 const dx=airSpeed(s,time/s.flightTime)/s.flightTime+s.turn/s.last
 vin.set(dx,(b[0]-a[0])/fine,(b[1]-a[1])/fine)
}
// How likely he is to come down the pitch at a spinner, before he sees the ball.
const rushOdds=(belief,type)=>.16+.30*(belief.aggro-.5)+(type==='Destroyer'?.10:type==='Anchor'?-.12:0)
// Does the ball touch the leg you see? He is put in the pose he will have as the ball goes past, and the ball is walked
// back to the stumps beside him. Pad, shoe or thigh: the first one it meets counts. Nothing else decides an LBW.
// If it brushed the bat or a glove on the way (bat: true), he cannot be LBW.
const legParts=[]
function touchLeg(s,ballAt,from,until){
 const f=hitter.fig,was={shot,moving:hitter.moving,face:hitter.face,at:hitter.position.clone(),arm:f.lastArm,hold:f.hold,fix:f.batFix?.clone(),up:elapsed},local=new V(),v=new V()
 if(!legParts.length)for(const side of ['L','R'])for(const n of ['sh','ft','th'])legParts.push([n,n+side,side==='L'?1:-1])
 let hit=null,posed=-9,bat=false
 shot=s;hitter.moving=false
 for(let q=from;q<=until&&!hit;q+=.0015){
  if(q-posed>=.012){posed=q;const t=s.contact+q*(q<0?s.scale:1);stepOut(s,t);solveBatter(t,0);f.root.updateMatrixWorld(true)}
  v.copy(ballAt(q));v.x*=s.side
  // In the bat's own frame: the blade hangs below the handle, both gloves are round the handle.
  f.bat.worldToLocal(local.copy(v));const down=-local.y
  if(hypot(max(0,abs(local.x)-.054),max(0,.28-down,down-.86),max(0,abs(local.z)-.030))<=radius||hypot(local.x,local.z,max(0,-.05-down,down-.19))<=radius+.055)bat=true
  for(const [n,name,out] of legParts){
   local.copy(v);f.b[name].worldToLocal(local);const [jx,jy,jz]=J[name];local.x+=jx;local.y+=jy;local.z+=jz
   const u=abs(local.x-.104*out),y=local.y,z=local.z
   // [half width, bottom, top, back, front] of what he wears there. The pad bends back at its sides.
   const [w,low,top,back,front]=n==='sh'?[z>0?.090:.064,.08,.695,-.062,.100-4.6*min(u,.09)**2]:n==='ft'?[.050,0,.105,-.085,.190]:[.080,.50,.88,-.085,.085]
   if(hypot(max(0,u-w),max(0,low-y,y-top),max(0,back-z,z-front))<=radius){hit={q,part:n,bat,x:s.side*(f.root.position.x+f.b[name].position.x)};break}
  }
 }
 shot=was.shot;hitter.moving=was.moving;hitter.face=was.face;hitter.position.copy(was.at);f.lastArm=was.arm;f.hold=was.hold;if(was.fix)f.batFix.copy(was.fix)
 return hit
}
// ---------- wides, as in twenty-over cricket (law 22) ----------
// Judged where the ball crosses the batting line. x: from middle stump, off side positive. stood: where he stands, and guard is his normal place.
// Off side: past the short white line on the pitch (89 cm). If he steps across, he reaches further, and the line goes with him.
// Leg side: only behind his legs, where they are now and where they are in his normal stance, and not for a ball that is just a little behind them (a real umpire is stricter). Between his legs and the stumps it is never a wide.
// Too high: over his head when he stands up straight.
const guard=-.33,wideOf={off:.89,leg:-.80,high:1.95}
// first: where it was a moment earlier, level with his bat. A ball that swings away only after him is given to the bowler.
function wideCall(x,y,stood,legs,first=x){
 if(y>wideOf.high)return 'Over his head'
 if(x>wideOf.off+max(0,stood-guard))return 'Too far outside off'
 return max(x,first)+radius<min(wideOf.leg,legs())?'Down the leg side':''
}
// How far to the leg side his legs reach at this moment.
function legEdge(s,q){
 const f=hitter.fig,was={shot,moving:hitter.moving,face:hitter.face,at:hitter.position.clone(),arm:f.lastArm,hold:f.hold,fix:f.batFix?.clone()};let least=9
 shot=s;hitter.moving=false;const t=s.contact+q;stepOut(s,t);solveBatter(t,0);f.root.updateMatrixWorld(true)
 for(const n of ['shL','shR','ftL','ftR'])least=min(least,s.side*(f.root.position.x+f.b[n].position.x)-.09)
 shot=was.shot;hitter.moving=was.moving;hitter.face=was.face;hitter.position.copy(was.at);f.lastArm=was.arm;f.hold=was.hold;if(was.fix)f.batFix.copy(was.fix)
 return least
}
// Where a man stands, in words. In a Test the men close in have names of their own.
const postOf=p=>{const d=day5?hypot(p.base.x,p.base.z-9):99;return (d>40?fieldName(p.a):p.a>95&&p.a<125&&d<23?'gully':spotName(p.a,d)).toLowerCase()}
function decide(fixture=null){
 const plan={kind:'',...selection,line:lineOf(selection.x),len:lenOf(selection.L),bowler:active,around,name:striker.name}
 const trick=trickOf(plan),asked=plan.speed;plan.speed=round(plan.speed+trick.pace)
 if(trick.straight)plan.swing=0
 const trap=trapFor(plan,stance),type=striker.type||'Technician'
 const own=craft(plan),calm3=steady()// his nerve, -1 to 1
 const {line,len}=plan,swing=plan.swing,fine=lenScale(plan.L)
 const belief=stance,man=striker,late=tapError()
 const slip0=clamp((abs(late)-38)/115,0,1.25)*Math.sign(late),perfect=!slip0
 const same=history.length&&history.at(-1).bowler===active&&!!history.at(-1).around===around&&history.at(-1).swing===swing&&history.at(-1).line===line&&history.at(-1).len===len&&abs(history.at(-1).speed-plan.speed)<=8
 const familiar=(same?min(1,(belief.repeated-.65)*.40):0)*(level<0?max(.15,1+level/16):1)
 const spin=active===0,seam=active===1,ground=day5?wornPitch():pitches[surfaceType],air1=skies[weather],wet=slippery()
 const m=batSide(),blow=m*wind.x
 const release=releaseOf(),origin=shot.handAtRelease?.clone()||new V(handX(),spin?2.07:2.18,-9.34)
 origin.x*=m
 const bounce=ground.bounce-(wet?.035:0)+trick.bounce
 const speed=(plan.speed+own.pace+(fixture?0:bell()*3.4))/3.6
 const accuracy=own.acc*(.037+max(0,asked-current().stock)*.003+(wet?.017:0))*(perfect?.7:1)+.17*abs(slip0)
 let length=plan.L+own.acc*bell()*(perfect?.34:.60)+slip0*(len===3?1.5:2.3)-wind.z*.035
 if(fixture)length=plan.L
 const toss=length<.12
 if(toss)length=min(length,-.35)
 // Drift acts in flight. Seam and spin change lateral velocity at the bounce.
 const rpm=spin?(swing?1550:925)+bell()*120:630+bell()*60
 const seamTilt=(spin?42:16)*swing+bell()*(wet?9:5)
 const air=(seam?.164:.12)*air1.swing*(1+(current().stock-plan.speed)*.011)
 // felt: what the batter has to deal with. He sees most of a swing coming and moves with it; the ball itself (curve) goes much further.
 // A ball that already leaves him from the hand (left arm to a right-hander) swings little further away: the seam points along its path.
 const felt=(spin?-.036*swing*rpm/1550:trick.straight?0:seam?.045*swing:air*clamp(seamTilt/16,-1.25,1.25))*(spin?trick.more:1)*own.mov+blow*.009
 const curve=active===2&&swing&&!trick.straight?clamp(swingAir*air1.bend*(1+(current().stock-plan.speed)*.011)*clamp(seamTilt/16,-1.15,1.15)*own.mov*(swing>0&&origin.x<0?.42:1),-swingMost,swingMost)+blow*.009:felt
 const grip=ground.grip*air1.grip*(dewy()?.74:1)
 const spinTurn=swing*(.234+(84-plan.speed)*.003)*grip*rpm/1550
 const seamTurn=ground.seam*(seam?1:.7)*(.5*sin(seamTilt*rad*3)+bell()*.75)
 // Medium: cutters. They do little in the air and a lot off the pitch.
 const cut3=seam&&!trick.straight?swing*.10*clamp(grip,.8,1.3):0
 const turn=toss?0:((trick.straight?0:spin?spinTurn*trick.more:seamTurn*(seam?.6:1)+cut3)*own.mov+bell()*.014)*clamp(length/4,0,1.32)
 // Against spin a man who wants to hit comes down the pitch to meet it. If he misses it he is a long way from home.
 const charge=fixture?.charge??(spin&&!toss&&length>1.9&&length<5.4&&belief.aggro>.5&&(belief.rush??Math.random())<rushOdds(belief,type)+(trick.id==='flight'?.34:0)),meet=charge?7.3:8.6
 // From his hand to the bat in one flight. Everything else asks this path.
 const lively=bounce+bell()*(.05+ground.uneven),fly=flyIn(origin,speed,8.6-length,{dip:trick.dip,top:trick.top,up:lively,rub:ground.rub*(wet?.78:1),meet})
 let incoming=fly.incoming
 const {way}=fly,first=toss?incoming+9:fly.first,last=toss?0:max(.02,incoming-first),skid=fly.after/fly.before
 // Work back from the spot: where must the ball be heading so that it lands there?
 const reachK=clamp(first/incoming),land=plan.x+bell()*accuracy+blow*(spin?.020:.013)// the wind is yours to allow for
 // For a short ball he comes in closer to the stumps, or every one of them would slip down the leg side.
 const bow=active===2&&swing&&!trick.straight?own.bow||2:2.65
 const base=toss?land:clamp(lerp(origin.x+(land-origin.x-curve*reachK**bow)/reachK,land-curve*reachK**(bow-1),.45*clamp((length-5)/4)),-1.9-abs(curve),2+abs(curve))
 const incomingData={rpm,seamTilt,speed,origin,first,last,incoming,way,base,curve,felt,bow,turn,skid}
 const pitch=incomingPosition(incomingData,first,new V())
 const impact=incomingPosition(incomingData,incoming,new V())
 const vin=new V(airSpeed(incomingData,1)/incoming+(toss?0:turn/last),fly.vy,fly.vz)
 const scale=realSpeed?1:1.5
 // The foot plant commits before the late swing. Repeating the same ball rewards anticipation.
 const expectation=belief.lean*.16+(trick.id&&!trick.straight?(felt+turn)*min(.8,.34*trick.seen):0)
 // After the bounce there is a moment to correct. Against pace there is none.
 const correct=toss?.6:clamp((last-.15)/.5)*.6*man.skill
 // Compare the batter's expectation with what the ball actually did.
 // The correction budget depends on how much time he has after the bounce.
 const confidence=abs(belief.lean)**2
 const movement=felt+turn
 const surprise=clamp(abs(movement-expectation)/.305)*(1-correct)
 const wrongPace=abs(incoming-incoming*plan.speed/max(60,belief.pace))
 const heightError=abs(impact.y-(belief.expectedHeight??impact.y))
 const fooled=clamp(.4*wrongPace/.13+.35*surprise+.25*heightError/.65)
 const recovery=clamp(correct+.11*calm3+(type==='Technician'?.09:type==='Destroyer'?-.08:0))
 trap.shock=clamp(trap.shock*(.82+.52*fooled)*(1-.22*recovery))
 const pressure=ground.help[active]+air1.help[active]+(dewy()&&active===2?.06:0)
 // How well he guessed. A right guess is a boundary ball, a wrong one is your wicket ball.
 const feet=clamp((1.65-fine),-1,1),guess=.5*max(0,belief.lean*swing)+.5*max(0,belief.depth*feet)+(abs(belief.lean)<.1&&!swing&&!trick.id?.35:0)+tune.again*familiar+(trick.seen>1?.45:0)+(belief.guess?.n===line&&belief.lineSure>.25?.45*belief.lineSure:0)
 // The spot he waits for (habit, js/mind.js). There: he is ready. Somewhere else: he stands in the wrong place, worst of all across his stumps for a straight one.
 const spot=belief.spot||{x:0,L:0,sure:0},far=hypot((plan.x-spot.x)/.17,(plan.L-spot.L)/1.3),ready=spot.sure*Math.exp(-.5*far*far),moved=belief.across||0,caught=spot.sure*clamp((far-1.6)/1.6)*(moved&&plan.x<.14?1:.6)
 const early=belief.pace+5*belief.aggro-plan.speed
 // A hitter is through his shot too soon. A patient man waits for the slow ball and puts it away.
 const speedError=early/33*(early>0?.35+.95*belief.aggro:.8)
 const sitting=clamp((current().stock-plan.speed)/(current().stock-current().low))*(1-belief.aggro)
 const footError=abs(belief.depth-clamp((1.65-fine),-1,1))
 const wrongFoot=belief.setup&&belief.lean*swing<-.42// you set him up for the other one
 // A bad ball: let go too early or too late, a full toss, a straight half-volley, or short and wide. He was waiting for it.
 const slot=!trick.id&&length>2.1&&length<4.1&&abs(movement)<.09&&abs(impact.x)<.45,width=length>6.6&&impact.x>.44&&impact.y<1.35
 const bad=clamp(max(0,abs(slip0)-.12)*1.05+(toss?.45:0)+(slot?.38:0)+(width?.42:0))
 // At his throat there is no good shot, only a brave one.
 const throat=clamp((impact.y-1.18)/.45)*clamp((plan.speed-100)/40)
 // A good ball, let go at the right moment. Fast: no time. Spin: which way? Medium: nothing to hit.
 const good=perfect&&!bad&&!toss&&length>(spin?1.9:4)&&length<(spin?5.6:8)?1:0
 const sting=good*roles[active].good+(active===2?.22*clamp((plan.speed-132)/22):0)*(1-bad)
 const difficulty=clamp(own.hard+trick.strange+sting-.34*bad*(type==='Destroyer'?1.3:1)+.24*throat-.13*calm3+.42*trap.shock*(type==='Technician'?1.2:type==='Destroyer'?1.15:1)+(type==='Anchor'&&(target-score)/balls>2?.10:0)-(type==='Finisher'&&balls<=6?.12:0)+(wrongFoot?.21:0)+tune.base-level*.025-tune.guess*guess+pressure+.46*surprise+.21*footError+.25*abs(speedError)-.29*familiar-(trick.id?0:.38)*sitting-(toss?.42:0)+(perfect?day5?.16:.05:0)+.26*(1-man.skill)-.12*ready+.20*caught)
 const timing=bell()*tune.noise*(1-.09*calm3)*(type==='Technician'?.88:type==='Innovator'?1.08:1)*(.44+.62*difficulty-.12*familiar)+speedError*.42
 let across=(movement-expectation)*(1-.6*correct)*hands()*(.20+.21*confidence+(wrongFoot?.055:0))*(toss?.4:1)*(day5?1.3:1)+bell()*tune.noise*(.040+.030*difficulty-.01*familiar+.022*(1-man.skill))
 across+=timing*.025
 // Once he knows you keep going wide he steps across: easier to reach, and he can hit it to the leg side.
 const across1=max(line===0&&belief.guess?.n===0?clamp((belief.lineSure-.15)*1.7):0,moved&&Math.random()<.5?.85*moved*Math.exp(-.5*far*far):0)
 const stretch=clamp((impact.x-.36)/.42)*(type==='Finisher'?1.4:1)*(1-.85*across1),jamLen=length>.1&&length<1.5
 let offset=timing*.134+bell()*(.05+.05*footError)+(jamLen&&belief.depth<.35?.06:0)+throat*between(-.03,.19)+(toss?0:clamp((lively-.5*(.63+ground.bounce))*8,-1,1)*.07*(1-correct))
 let miss=abs(across)>.091||offset>.234||offset<-.24||impact.x>.80+max(0,belief.lean*.245+.13*moved)&&Math.random()<.35+.6*(1-belief.aggro)||impact.x<-.80
 if(!miss&&!toss&&guess<.12){
  // Wrong foot, wrong pace: the bat comes down late on a full straight ball, or is through it too soon.
  const beaten=tune.gate*(footError*.36+abs(speedError)*1.5+surprise*.30)*(1.3-.45*man.skill)*(length<4.4?1.25:.7)*(perfect?1.2:.8)*(1-.8*bad)+(day5?.22*clamp((expectation-movement)/.16)*(1.3-.45*man.skill):0)// in a Test the one that comes back into him gets through
  miss=abs(impact.x)<.3&&Math.random()<beaten*(own.sees??1)+.10*caught+.26*max(0,trick.strange-.1)+.34*trap.shock*(1-.8*bad)
 }
 // Too high to play: he gets under it. Only a man full of himself takes it on.
 let duck=!fixture&&!toss&&impact.y>1.60&&(impact.y>1.88||Math.random()>.18+.55*belief.aggro+.25*calm3)
 if(duck)miss=true
 const wideEdge=.054+.008*min(0,calm3)-(type==='Anchor'?-.006:0)-(day5?length<2.2?-.022:[.004,.018,.023][active]:0)// a shaken man plays with hard hands
 let edge=!miss&&abs(across)>wideEdge
 // Select a shot with the chase, field and anticipated line in mind.
 const ballLine=lerp(impact.x,impact.x-movement+expectation,.51)
 // In a Test he may lift his bat and let it go. He judges where he thinks it is going, and he can be wrong.
 const judged=!!day5&&!fixture&&!toss&&!duck&&!charge&&leavesIt(ballLine,length,impact.y,spin)
 if(judged){miss=true;edge=false}
 const natural=(length>7?(ballLine>.16?84:-76):clamp(ballLine*183-tune.work*clamp((.13-ballLine)/.1),-64,70))-across1*(Math.random()<.65?115:0)
 let mode=belief.aggro>.56?2:belief.aggro>.2?1:0
 if((bad>.4||trick.id==='flight')&&belief.aggro>.14&&mode<2&&Math.random()<.45+.5*bad)mode=day5&&belief.aggro<.42?1:2// in a Test he puts the bad ball away along the ground
 if(charge)mode=2
 const jam=length>=.12&&length<1.65&&belief.depth<.35
 const human=!fixture&&!day5// a Test has its own head (js/day5.js)
 let angle=natural,top=-Infinity,room=0
 for(let i=0;i<9;i++){
  let a=natural+(type==='Innovator'?between(-95,95):between(-52,52))
  let gap=min(...field.filter(f=>!f.slot).map(f=>abs(wrap(f.a-a))+clamp((hypot(f.base.x,f.base.z-9)-38)/4,0,10)))// a man on the rope still leaves one or two
  let points=min(tune.gap,gap)*1.2-abs(a-natural)*.20+between(0,10)
  if(human)a=humanSide(a,{length,line:impact.x,toss})
  if(points>top){top=points;angle=a;room=clamp((gap-6)/22)}
 }
 if(fixture){angle=fixture.angle;mode=fixture.mode;miss=fixture.miss;edge=!!fixture.edge;across=fixture.across||0;offset=fixture.offset||0}
 const ask=()=>pickShot({angle,length,spin,height:impact.y,line:impact.x,power:mode,charge,type,quick:plan.speed>=118})
 let strain=0,fit=1,choice=null
 if(human){
  const card=strengthOf(man),hidden=toss||!trick.id?0:(secret[trick.id]||0)*(Math.random()<.16+.26*man.skill+.22*trick.seen+.10*(card.body.trick-3)?0:1)
  mode=2;fit=bigFit({stroke:ask(),length,line:impact.x,height:impact.y,spin,speed:plan.speed,toss,away:max(0,movement),bad,card})
  // He has studied you and waits for one ball (js/learn.js). If it comes he has all the time in the world. If not, he is the wrong way round.
  const wait=belief.study,same=wait&&wait.k===kindBowled(trick.id,length),hid=same?hidden*(1-wait.commit):hidden
  if(wait&&!toss)fit=clamp(fit+(same?.30:-.30)*wait.commit)
  choice=weigh({fit:clamp(fit-hid),hidden:hid,gap:room,type,man,aggro:belief.aggro,panic:belief.panic})
  mode=charge?2:choice.way
  if(mode===2)strain=toss?0:strainOf({fit,hidden:hid,man,type})
  if(wait&&mode<2){if(same){across*=1-.35*wait.commit;offset*=1-.35*wait.commit}else{across+=bell()*.045*wait.commit;offset+=bell()*.07*wait.commit}}
 }
 let stroke=fixture?.shot||ask()
 // A punch is never a big shot: it goes along the ground, for one or two into a gap. A man who wants more
 // goes across the line to leg, or cuts the wide one. If neither fits, he takes the single.
 if(stroke==='punch'&&mode===2&&!fixture){
  angle=impact.x>.16?between(56,82):between(-72,-44)
  stroke=ask()
  if(stroke==='punch'){mode=1;strain=0}
 }
 if(human&&mode===2&&fit>.8&&strain<.25){across*=.65;offset*=.55}// his ball: he has all the time in the world
 if(strain){
  // He goes for it all the same: late, off the middle, or through it before the ball is there.
  across+=bell()*.075*strain;offset+=bell()*.19*strain
  if(!duck&&!judged){miss||=abs(across)>.091||offset>.234||offset<-.24;edge=!miss&&abs(across)>wideEdge}
 }
 // Nobody blocks a ball at his head: he goes under it.
 if(stroke==='block'&&!fixture&&!toss&&impact.y>1.35){duck=miss=true;edge=false}
 const intent=Object.freeze({shot:stroke,power:mode,angle,charge,side:m,lean:belief.lean,depth:belief.depth,
  rootX:m*(-.33+belief.lean*.245+.13*moved),rootZ:8.98-belief.depth*.30,meetZ:charge?meet+.38:8.98-belief.depth*.30})
 const sweep=shotBook[stroke].knee
 if(!toss&&drives[stroke]){
  // Meet a drive in front of the stride along the actual incoming flight.
  meetInFront(incomingData,impact,vin,driveReach(stroke,angle,impact.x-intent.side*intent.rootX,impact.y)-(intent.meetZ-impact.z),!!drives[stroke].near)
  incoming=incomingData.incoming
 }
 if(!toss&&!drives[stroke]&&(sweep||stroke==='pull'||stroke==='hook')){
  const advance=swings[stroke].ball[0]-(intent.meetZ-impact.z)
  meetInFront(incomingData,impact,vin,sweep?clamp(advance,.36,.87):clamp(advance,.32,.82))
  incoming=incomingData.incoming
 }
 let contact=release+incoming*scale
 // Low balls often meet the toe, even with perfect timing. Use the same
 // longitudinal impact position for energy transfer and visible contact.
 const along=strikeLength(impact.y,offset)-.64
 const centre=clamp(1-.72*(across/.092)**2-.48*(along/.22)**2)
 let solid=clamp(centre*(1-.28*difficulty)+.07*familiar)
 let batMass=.40+.54*solid
 let restitution=(.16+.34*solid)*(1-.14*clamp(abs(along)/.22)**2)
 let transfer=(1+restitution)/(1+.156/batMass)
 const desiredSpeed=([15.5,31.2,38.4][mode]+familiar*.9+(spin?1.6:0)+(toss?1.5:0)+tune.drive*guess)*air1.soft*(.80+.20*man.power)*(1-tune.wide*stretch)*(1+.05*calm3+.10*bad)*(good?roles[active].hit:roles[active].loose)*(type==='Anchor'?.93:1)*(charge?1.06:1)*own.tame*(1-.40*strain)*(human&&mode===1&&!bad&&Math.random()<softHands(man)?between(.32,.46):1)
 let elevation=[-6,1,31][mode]+between(-2.4,2.4)+offset*52
 if(mode===2&&strain)elevation+=(Math.random()<.72?38:-22)*strain*Math.random()// under it, or on top of it
 if(mode===2&&jam)elevation-=14
 // A cut is hit down, over the top of the ball. Only a chest-high one is sent up and over.
 if(stroke==='cut')elevation=mode===1?min(elevation,-18):mode===2?lerp(8,elevation,smooth(1.0,1.3,impact.y)):elevation
 if(stroke==='paddle')elevation=min(3,elevation)
 if(stroke==='ramp')elevation=clamp(elevation+8,24,52)
 let desired=pos(angle,cos(elevation*rad),sin(elevation*rad));desired.z-=9
 const slip=.52
 let normal=desired.clone().multiplyScalar(desiredSpeed).addScaledVector(vin,-slip).normalize()
 let idealSpeed=desiredSpeed*desired.dot(normal)
 let pop=0
 if(drives[stroke]?.dead){
  // A defence kills the ball: the hands are ahead of the blade, so the face
  // looks down at the pitch, and they give way a little as the ball arrives.
  // In a Test he can be deceived even in defence: off the bat and the pad it pops up for the men close in.
  // The bat itself is held as always: only the ball goes up (see below), or his hands would have to go through his body.
  if(day5&&Math.random()<popUp(fooled,spin,throat))pop=between(26,44)
  const down=((stroke==='block'?35+18*smooth(.95,1.45,impact.y):17+19*clamp((impact.y-.14)/.20))+between(-2,2))*rad,flat=hypot(normal.x,normal.z)
  normal.set(normal.x/flat*cos(down),-sin(down),normal.z/flat*cos(down))
  idealSpeed=between(4,6.5)
 }
 let batSpeed=vin.dot(normal)+(idealSpeed-vin.dot(normal))/1.255
 batSpeed*=1-.22*difficulty-(jam?(mode===2?.36:.16):0)
 batSpeed+=between(-1.3,1.3)
 normal.applyAxisAngle(new V(0,1,0),-(across*2.8+timing*.11))
 let strike=strikePlan(intent,impact,normal,batSpeed,across,offset,miss,edge)
 batSpeed=strike.velocity.dot(strike.n)
 const relative=batSpeed-vin.dot(normal)
 // A check of the launch direction alone would allow an impossible
 // first contact score. Check the moving face in the final physics tick.
 if(!miss&&strike.valid&&relative>0)strike.valid=clearApproach(strike,vin)
 if(!miss&&(!strike.valid||relative<=0)){
  miss=true;edge=false
  strike=strikePlan(intent,impact,normal,batSpeed,across,offset,true,false)
 }
 let velocity=vin.clone()
 if(!miss){
  let impulse=transfer*relative
  velocity.multiplyScalar(slip).addScaledVector(normal,impulse+(1-slip)*vin.dot(normal))
  if(drives[stroke]?.dead)velocity.multiplyScalar(.62)// soft hands take the rest out of it
  if(pop){const up=clamp(pop+between(-6,38),22,82)*rad,go=between(4.1,7),flat=max(.01,hypot(velocity.x,velocity.z));velocity.set(velocity.x/flat*cos(up)*go,sin(up)*go,velocity.z/flat*cos(up)*go)}
  if(edge){
   // Thin edges preserve more forward momentum. Thicker ones deflect across the cordon.
   const thickness=clamp(1-(abs(across)-wideEdge)/radius)
   const tangent=clamp(.95-.30*thickness-.09*abs(offset)/.24,.55,.95)
   const glance=Math.sign(across)*((day5?.115:.07)+.42*thickness)+normal.x*.10
   velocity.set(vin.x*.5+vin.z*glance,vin.y*.46+(pop?sin(pop*rad):normal.y)*5+offset*8+(day5&&length>2.2?1.1:0),vin.z*tangent)
  }
 }
 // Check pad impact before the stumps. He always plays a shot.
 const stumpTime=(10.06-impact.z)/vin.z
 const predict=t=>impact.clone().addScaledVector(vin,t).add(new V(0,-gravity*t*t/2,0))
 const stump=predict(stumpTime)
 // Far from the stumps and he lets it go: no shot at all.
 const leave=judged||miss&&!duck&&!toss&&!charge&&(impact.x>.50||impact.x<-.62)
 const seen={intent,charge,leave,shot:stroke,strike,scale,...incomingData,side:m,batter:striker,type,decided:true,miss,edge:false,offset,across,batSpeed,contact,release,duration:1,run:0,wicket:'',impact:new V(m*impact.x,impact.y,impact.z),vin}
 const leg=miss&&!duck&&abs(impact.x)<.8?touchLeg(seen,predict,-min(.045,toss?1:.7*(incoming-first)),stumpTime):null
 const padHit=!!leg,pad=predict(leg?leg.q:stumpTime),footX=leg?leg.x:0
 let padTime=.004
 // The front pad can be ahead of the bat: then the ball stops there, a moment earlier.
 if(leg?.q<=0){meetInFront(incomingData,impact,vin,(.004-leg.q)*vin.z);incoming=incomingData.incoming;contact=release+incoming*scale}
 else if(leg)padTime=max(.004,leg.q)
 const pitched=toss||pitch.x>=-.114,inLine=abs(pad.x)<=.114||judged&&pad.x>0,hitting=abs(stump.x)<=.15&&stump.y<=.747&&stump.y>=0
 // Only a true centre strike gets the extra carry.
 if(!miss&&!edge&&solid>.80)velocity.multiplyScalar(1+.06*clamp((solid-.80)/.15))
 let exitSpeed=velocity.length()
 let a=wrap(Math.atan2(velocity.x,-velocity.z)/rad)
 let path=[impact.clone()],v=impact.clone(),rolling=false,bounces=0
 let turn3={x:0,z:0},rolled=0,turns=[0],headings=[0]
 let events=[],run=0,wicket='',why='',time=0,fielder=null
 // The keeper gets up as the ball pitches and shuffles across to its line. A deflection off the bat finds him already on his way.
 // With a slip beside him he side-steps one metre that way. For more he dives, and what is nearer to slip is slip's ball.
 const slipX=field[0].slot?slipSpots()[0][0]:9
 const [kx,kz]=keeperSpot(),away=(kz-impact.z)/vin.z,line3=clamp(impact.x+vin.x*away,kx-2.6,kx+(slipX<9?1:2.6)),from3=min(first,incoming*.7),gone3=clamp((incoming-from3)/(incoming-from3+away)),met=lerp(kx,line3,gone3)
 // Past the bat a short ball has lost its backspin and its pace: it dips, and the keeper takes it. Only now and then one still sails over him.
 const past=max(.05,(kz-10.3)/vin.z),high=miss&&!padHit?predict(away).y:0,most=between(1.75,2.62)+(Math.random()<.04?.6:0),sink=high>most?min(6.5,2*(high-most)/past**2):0
 const keep={from:m*kx,met:m*met,line:m*line3,start:from3,height:max(.12,predict(away).y-.5*sink*past*past),away}
 let runners=[...field,bowler,keeper].map(p=>({p,start:p===bowler?new V(lane(),0,-7.4):p===keeper?new V(m*met,0,kz):p.position.clone()}))
 let closest=Infinity,saved=false,tipped=false,lastGap=null,pursuit=null,catchY=0,drop=null
 if(padHit){
  time=padTime;path.push(pad)
  if(leg.bat)why='Bat first, then pad'
  else if(pitched&&inLine&&hitting){wicket='LBW';why='Trapped in front'}
  else why=!pitched?'Pitched outside leg':!inLine?'Impact outside the line':'Missing the stumps'
 }

 // The keeper and the slips let the ball come to them. The result is already known; this is only how it looks.
 function letItCome(){
  const air=!bounces&&!miss,S=fielder.start,off=()=>hypot(m*v.x-S.x,v.z-S.z+.28)
  for(let k=0,was=off();k<60;k++){
   const n=v.clone().addScaledVector(velocity,dt);n.y-=.5*gravity*dt*dt
   if(air&&n.y<.13&&velocity.y<0||n.z>S.z-.22||off()>was)break
   was=off();velocity.y-=rolling?0:gravity*dt;v.copy(n)
   if(v.y<radius){v.y=radius;if(!rolling&&velocity.y<-.3)bounceBall(velocity,turn3,grass());else velocity.y=0}
   path.push(v.clone());time+=dt
  }
 }
 // Resolve the first event in time. A ball over the rope on the full is a six.
 if(!padHit)for(let i=1;i<=1200;i++){
  time=i*dt
  if(!rolling){
   let drag=1-.0081*velocity.length()*dt
   velocity.multiplyScalar(drag);velocity.y-=(gravity+(v.z>10.3?sink:0))*dt;velocity.x+=blow*.16*dt;velocity.z+=wind.z*.16*dt
  }else{
   rollBall(velocity,turn3,grass(),dt)
  }
  const prev=path.at(-1),oldZ=v.z
  v.addScaledVector(velocity,dt)
  if(v.y<=radius&&!rolling){
   // A lively piece of grass, a soft one: no two bounces are quite the same.
   const on=abs(v.x)<1.55&&abs(v.z)<10?clay():grass();on.up*=1+bell()*.07
   bounceBall(velocity,turn3,on);v.y=radius
   if(velocity.y<.32){rolling=true;velocity.y=0}
   bounces++;events.push(time)
  }
  path.push(v.clone());rolled+=hypot(turn3.x,turn3.z)*dt/radius;turns.push(rolled);headings.push(Math.atan2(turn3.x,turn3.z))
  // Interpolate both misses and played-on shots at the actual wicket plane.
  if(oldZ<10.06&&v.z>=10.06){
   const frac=(10.06-oldZ)/(v.z-oldZ),cross=prev.clone().lerp(v,frac)
   const post=clamp(round(cross.x/.114),-1,1)
   const hitsPost=abs(cross.x-post*.114)<=.0185+radius&&cross.y<=.70+radius
   const hitsBail=abs(cross.x)<=.126&&abs(cross.y-.722)<=radius+.0085
   if(hitsPost||hitsBail){
    stump.copy(cross);path[path.length-1]=cross;time-=(1-frac)*dt
    wicket='Bowled';why=miss?'Beaten by the ball':'Played on';break
   }
  }
  if(hypot(v.x,v.z)>=rope){
   // A ball along the ground that he only just misses: now and then a full dive at the rope keeps it in, and they run two.
   if(!miss&&lastGap&&Math.random()<(crunch()?.9:.75)){
    path.length=turns.length=headings.length=lastGap.i+1;v.copy(path[lastGap.i]);time=lastGap.i*dt;events=events.filter(e=>e<=time);
    fielder=pursuit=lastGap.f;saved=true;run=2;why='Two runs saved at the rope';break
   }
   // On its way for six, but low, and a man is there: he jumps and knocks it back.
   const tip=!miss&&!bounces&&tipChance(path,runners,m,i)
   if(tip&&Math.random()<(crunch()?.95:.8)){
    path.length=turns.length=headings.length=tip.i+1;v.copy(path[tip.i]);time=tip.i*dt
    fielder=pursuit=tip.f;saved=tipped=true;run=2;why='A six knocked back at the rope';break
   }
   if(!miss){
    run=bounces?4:6;why=(run===6?'Over ':'Through ')+fieldName(a).toLowerCase()
   }else why='Left alone'
   break
  }
  let best=Infinity,candidate=null
  for(let f of runners){
   if(f.p===keeper&&miss&&m*v.x>slipX+(day5?.9:-.7)||day5&&miss&&f.p.slot&&m*v.x<slipX+.9)continue// past the bat it is the keeper's ball
   let gap=hypot(m*v.x-f.start.x,v.z-f.start.z)
   let reach=runReach(time)*(f.p===bowler?.75:1)+(f.p===keeper?.92:f.p.slot?.98:.83)
   if(f.p.slot)reach+=kz>12?.95:-.12
   else if(day5&&hypot(f.start.x,f.start.z-9)<8.5)reach*=clamp((23-velocity.length())/11,.10,1)// close to the bat: no time for a hard one
   if(f.p===keeper)reach+=miss?.95+2.4*time:kz<12?-.32:1.35// his arms, and his feet if the bat never touched it
   if(gap-reach<best){best=gap-reach;candidate=f}
  }
  if(best<closest){closest=best;pursuit=candidate}
  if(bounces&&v.y<.5&&best<(lastGap?.gap??(crunch()?2:1.7))&&hypot(v.x,v.z)>rope-15&&hypot(v.x,v.z)<rope-.35&&field.includes(candidate.p)&&!candidate.p.slot)lastGap={gap:best,i,f:candidate}
  if(best<=0&&v.y<(candidate.p===keeper&&miss?2.78:candidate.p.slot||candidate.p===keeper?2.5:2.04)){
   fielder=candidate;catchY=v.y
   let where=fielder.p===keeper?'the keeper':fielder.p===bowler?'the bowler':fielder.p.slot||postOf(fielder.p)
   if(miss)why=duck?'He had to duck':'Past the bat'
   else if(!bounces){wicket='Caught';why=(edge?'Edged to ':'Taken by ')+where}
   else{
    let distance=min(hypot(v.x,v.z+10),hypot(v.x,v.z-10))
    let returnTime=time+.58+distance/27
    run=returnTime<3.05?0:returnTime<5.78?1:2
    why=run===0?'Stopped by '+where:run===1?'Strike rotated':'Back for the second'
   }
   if(fielder.p.slot||fielder.p===keeper)letItCome()
   else if(!bounces&&!miss&&fielder.p!==bowler){drop=letItDrop(path,v,velocity,q=>hypot(m*q.x-candidate.start.x,q.z-candidate.start.z),time,{x:candidate.start.x,z:candidate.start.z,side:m});time=drop.time}
   break
  }
 }
 if(!why){run=miss?0:2;why=miss?'Through to the keeper':'Back for the second'}
 if(run===2&&score===target-1){run=1;why='The winning single'}
 const passing=(8.84-impact.z)/vin.z,at=predict(passing),wideWhy=miss&&!padHit&&!wicket?wideCall(at.x,at.y,m*intent.rootX,()=>legEdge(seen,passing),impact.x):'',wide=!!wideWhy
 if(wide){run=1;why=wideWhy}
 // A fast yorker that he does not get his bat to: on his toes, or under his bat. Only how it looks (see solveBatter).
 const crushed=!spin&&speed>33&&length>=.12&&length<1.65&&miss&&!wide&&!duck&&!leave&&!charge&&(padHit?pad.y<.36:wicket==='Bowled'||abs(at.x-m*intent.rootX)<.42)
 if(charge&&miss&&!wicket&&!padHit&&!duck&&fielder?.p===keeper){wicket='Stumped';why='A long way down the pitch'}
 if(leave&&!wide&&!padHit)why='Left alone'
 // Real time, always: past the bat, off the stumps, along the ground. Only a ball that rolls for very long is hurried a little.
 const duration=max(.02,time<4.6?time:4.6+(time-4.6)*.6)
 // What the ball does after the result: past the rope, or off the stumps.
 const side3=Math.sign(stump.x)||(Math.random()<.5?-1:1),beyond=wicket==='Bowled'?goOn(path.at(-1),new V(side3*between(.6,1.9),between(1.5,2.4),clamp(vin.z*.24,4,8)),{x:0,z:0},false,1.6):padHit?goOn(pad,new V(vin.x*.3+(pad.x-footX+.05)*9+between(-.5,.5),between(.2,1.1),-vin.z*between(.05,.13)),{x:0,z:0},false,2.6):!fielder&&hypot(v.x,v.z)>=rope-1?goOn(path.at(-1),velocity,turn3,rolling,3.4):null
 // Now put it on the real ground.
 if(m<0){for(const q of new Set([origin,pitch,impact,pad,stump,vin,...path,...(beyond||[])]))q.x*=-1;incomingData.base*=-1;incomingData.curve*=-1;incomingData.turn*=-1;a=wrap(-a)}
 const done={fit,strain,choice,intent,strike,scale,trick,trap,fly,type,bad,throat,duck,leave,charge,keep,nerveThen:calm3,breakPost:clamp(round(stump.x/.114),-1,1),...incomingData,side:m,length,run,wicket,why,a,wide,toss,late,perfect,batter:striker,decided:true,contact,release,pitch,impact,vin,plan,
  across,offset,meant:angle,normal,batSpeed,edge,miss,exitSpeed,path,beyond,turns,headings,time,duration,events,
  fielder,pursuit,saved,tipped,crushed,catchY,drop,bounces,padHit,stump,pad,pitched,inLine,hitting,scored:false}
 nameShot(done);done.act=planCatch(done)
 if(!fixture){mayDrop(done);overStep(done)}
 return done
}
// ---------- a catch that goes down ----------
// Decided here, as the ball leaves the bat, by how hard the catch is and by nothing else: not the score, not the over.
let spillOdds=s=>{const a=s.act,k=a.kind;return a.seat||a.fly||k==='leap'?.34:k==='dive'?.32:s.fielder.p.slot?.24:a.run?.20:s.fielder.p===keeper?.12:s.fielder.p===bowler?.22:.07}
const luck=(s,k)=>{const x=(abs(s.time)*997.31+abs(s.exitSpeed)*61.7+abs(s.impact.x)*313.3)*k;return x-floor(x)}// this ball's own number from 0 to 1
function mayDrop(s){
 const a=s.act;if(s.wicket!=='Caught'||!a||luck(s,1)>=spillOdds(s))return
 s.wicket='';s.spill=true;a.out=false;a.spill=true;a.juggle=null;if(a.kind==='take')a.after=undefined
 // A high ball gives them time to cross. After a quick one nobody moves.
 s.run=s.time>1.7&&score+1<=target?1:0
 s.why='Dropped by '+(s.fielder.p===keeper?'the keeper':s.fielder.p===bowler?'the bowler':s.fielder.p.slot||postOf(s.fielder.p))
 // It pops out of his hands, a little forward and to one side, and rolls away from him.
 const e=s.path.at(-1),w=s.path.at(-3)||s.impact,d=hypot(e.x-w.x,e.z-w.z)||1,side=luck(s,7)<.5?-1:1,x=(e.x-w.x)/d,z=(e.z-w.z)/d,go=a.kind==='take'?-.7:1.1
 s.beyond=goOn(e,new V(x*go+z*side*.8,a.kind==='dive'?.9:1.5,z*go-x*side*.8),{x:0,z:0},false,4)
}
// ---------- no ball ----------
// Now and then he starts his run a little too far forward and lands just over the line (see poseBowler). Nothing else changes, and nobody is told before.
// After it comes a free hit: then only a run out counts.
let freeHit=false,stepsOver=0// how often he lands over the line. Off for now: see LATER.md
function overStep(s){
 s.over=shot?.over||0;s.noBall=s.over>0
 s.pardon=s.noBall||freeHit
 if(s.noBall&&s.wide){s.wide=false;s.run=0}
 if(s.noBall&&s.why&&!s.run)s.why='His foot was over the line'
}
let ballTurn=null// how the ball has turned over since it was hit
function sample(s,time,out){
 let at=clamp(time/s.time)*(s.path.length-1),i=min(floor(at),s.path.length-2)
 const n=s.turns?.length-1
 if(n>0){const k=min(i,n),l=min(i+1,n);ballTurn={angle:lerp(s.turns[k],s.turns[l],at-i),way:s.headings[l]*s.side}}
 return out.lerpVectors(s.path[i],s.path[i+1],at-i)
}
