"use strict";
const radius=.036,gravity=9.81,dt=1/120,rope=68.75
const lines=['outside off','off','middle','leg'],lengths=['Yorker','Full','Good','Short']
const lengthZ=[.72,3.25,5.95,8.85]
// Left and right. All of this file is worked out as if the batter were right-handed: plus x is his off side.
// batSide() turns that into real places on the ground, so for a left-hander everything is the other way round.
const batSide=()=>((shot?shot.batter:striker)?.bat)||1
let around=false// bowling around the wicket
// You aim at a spot on the pitch: x metres to the off side of middle stump, L metres in front of the batter.
const lineOf=x=>x>.42?0:x>.075?1:x>-.085?2:3,lenOf=L=>L<2?0:L<4.6?1:L<7.4?2:3
// The same length on a smooth 0-3 scale, so a spot between two lengths plays between them.
function lenScale(L){if(L<=lengthZ[0])return 0;for(let i=0;i<3;i++)if(L<lengthZ[i+1])return i+(L-lengthZ[i])/(lengthZ[i+1]-lengthZ[i]);return 3}
// w is the way it moves on the ground. Swing is named for the batter, spin for the bowler's arm.
const swingName=w=>active===0?(armOf()>0?['Off break','Arm ball','Leg break']:['Wrist spin','Arm ball','Orthodox'])[w+1]:w*batSide()>0?'Outswing':w?'Inswing':'Straight'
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
const releases=[1.30,1.62,1.90],tapLead=.07,slowTap=.5
// Tap error in real milliseconds. Early slips out full, late is dragged short.
function tapError(){
 const s=shot
 if(s?.tap==null)return s?.auto??105
 return (s.tap-(s.release-tapLead))/slowTap*1000
}
function incomingPosition(s,u,out){
 ballTurn=null
 const f=clamp(u/s.incoming),h=max(0,u-s.first)
 const y=h>0?radius+h*(s.rebound-.5*gravity*h):s.origin.y+u*(s.fall-.5*gravity*u)
 const z=s.origin.z+s.speed*(min(u,s.first)+s.skid*h)
 return out.set(lerp(s.origin.x,s.base,f)+s.curve*f**2.65+(h>0&&s.last?s.turn*h/s.last:0),max(radius,y),z)
}
function decide(){
 const plan={...selection,line:lineOf(selection.x),len:lenOf(selection.L),bowler:active,around,name:striker.name}
 const {line,len,swing}=plan,fine=lenScale(plan.L)
 const belief=stance,man=striker,late=tapError()
 const slip0=clamp((abs(late)-38)/115,0,1.25)*Math.sign(late),perfect=!slip0
 const same=history.length&&history.at(-1).bowler===active&&!!history.at(-1).around===around&&history.at(-1).swing===swing&&history.at(-1).line===line&&history.at(-1).len===len&&abs(history.at(-1).speed-plan.speed)<=8
 const familiar=(same?min(1,(belief.repeated-.65)*.40):0)*(level<0?max(.15,1+level/16):1)
 const spin=active===0,seam=active===1,ground=pitches[surfaceType],air1=skies[weather],wet=slippery()
 const m=batSide(),blow=m*wind.x
 const release=releases[active],origin=shot.handAtRelease?.clone()||new V(handX(),spin?2.07:2.18,-9.34)
 origin.x*=m
 const bounce=ground.bounce-(wet?.035:0)
 const speed=(plan.speed+bell()*3.4)/3.6
 const accuracy=(.037+max(0,plan.speed-current().stock)*.003+(wet?.017:0))*(perfect?.7:1)+.17*abs(slip0)
 let length=plan.L+bell()*(perfect?.34:.60)+slip0*(len===3?1.5:2.3)-wind.z*.035
 const toss=length<.12
 if(toss)length=min(length,-.35)
 // Drift acts in flight. Seam and spin change lateral velocity at the bounce.
 const rpm=spin?(swing?1550:925)+bell()*120:630+bell()*60
 const seamTilt=(spin?42:16)*swing+bell()*(wet?9:5)
 const air=(seam?.164:.12)*air1.swing*(1+(current().stock-plan.speed)*.011)
 const curve=(spin?-.036*swing*rpm/1550:air*clamp(seamTilt/16,-1.25,1.25))+blow*.009
 const grip=ground.grip*air1.grip*(dewy()?.74:1)
 const spinTurn=swing*(.234+(84-plan.speed)*.003)*grip*rpm/1550
 const seamTurn=ground.seam*(seam?1:.7)*(.5*sin(seamTilt*rad*3)+bell()*.75)
 const turn=toss?0:((spin?spinTurn:seamTurn)+bell()*.014)*clamp(length/4,0,1.32)
 const first=(8.6-origin.z-length)/speed,fall=(radius-origin.y+.5*gravity*first*first)/first
 // The pitch: how steeply it comes down decides how much speed the friction takes. A short or a slow ball loses more, a full one skids on.
 const down=max(0,gravity*first-fall),lively=bounce+bell()*(.066+ground.uneven),skid=clamp(1-ground.rub*(wet?.78:1)*(1+lively)*down/speed,.70,.97)
 const last=toss?0:length/(speed*skid),incoming=toss?(8.6-origin.z)/speed:first+last
 // Work back from the spot: where must the ball be heading so that it lands there?
 const reachK=clamp(first/incoming),land=plan.x+bell()*accuracy+blow*(spin?.020:.013)// the wind is yours to allow for
 const base=toss?land:clamp(origin.x+(land-origin.x-curve*reachK**2.65)/reachK,-1.9,2.0)
 const rebound=down*lively
 const incomingData={rpm,seamTilt,speed,origin,first,last,incoming,fall,rebound,base,curve,turn,skid}
 const pitch=incomingPosition(incomingData,first,new V())
 const impact=incomingPosition(incomingData,incoming,new V())
 const vin=new V((base-origin.x+2.65*curve)/incoming+(toss?0:turn/last),toss?fall-gravity*incoming:rebound-gravity*last,toss?speed:speed*skid)
 const scale=typeof realSpeed!=='undefined'&&realSpeed?1:1.64,contact=release+incoming*scale
 // The foot plant commits before the late swing. Repeating the same ball rewards anticipation.
 const expectation=belief.lean*.16
 const confidence=abs(belief.lean)**2
 const movement=curve+turn
 const surprise=clamp(abs(movement-expectation)/.305)
 const pressure=ground.help[active]+air1.help[active]+(dewy()&&active===2?.06:0)
 // How well he guessed. A right guess is a boundary ball, a wrong one is your wicket ball.
 const feet=clamp((1.65-fine),-1,1),guess=.5*max(0,belief.lean*swing)+.5*max(0,belief.depth*feet)+(abs(belief.lean)<.1&&!swing?.35:0)+tune.again*familiar+(belief.guess?.n===line&&belief.lineSure>.25?.45*belief.lineSure:0)
 const early=belief.pace+5*belief.aggro-plan.speed
 // A hitter is through his shot too soon. A patient man waits for the slow ball and puts it away.
 const speedError=early/33*(early>0?.35+.95*belief.aggro:.8)
 const sitting=clamp((current().stock-plan.speed)/(current().stock-current().low))*(1-belief.aggro)
 const footError=abs(belief.depth-clamp((1.65-fine),-1,1))
 const wrongFoot=belief.setup&&belief.lean*swing<-.42// you set him up for the other one
 const difficulty=clamp((wrongFoot?.21:0)+tune.base-level*.025-tune.guess*guess+pressure+.46*surprise+.21*footError+.25*abs(speedError)-.29*familiar-.38*sitting-(toss?.42:0)+(perfect?.05:0)+.26*(1-man.skill))
 const timing=bell()*tune.noise*(.44+.62*difficulty-.12*familiar)+speedError*.42
 let across=(movement-expectation)*(.20+.21*confidence+(wrongFoot?.055:0))*(toss?.4:1)+bell()*tune.noise*(.040+.030*difficulty-.01*familiar+.022*(1-man.skill))
 across+=timing*.025
 // Once he knows you keep going wide he steps across: easier to reach, and he can hit it to the leg side.
 const across1=line===0&&belief.guess?.n===0?clamp((belief.lineSure-.15)*1.7):0
 const stretch=clamp((impact.x-.36)/.42)*(1-.85*across1),jamLen=length>.1&&length<1.5
 let offset=timing*.134+bell()*(.05+.05*footError)+(jamLen&&belief.depth<.35?.06:0)
 let miss=abs(across)>.091||offset>.234||offset<-.24||impact.x>.80&&Math.random()<.35+.6*(1-belief.aggro)||impact.x<-.47
 if(!miss&&!toss&&guess<.12){
  // Wrong foot, wrong pace: the bat comes down late on a full straight ball, or is through it too soon.
  const beaten=tune.gate*(footError*.36+abs(speedError)*1.5+surprise*.30)*(1.3-.45*man.skill)*(length<4.4?1.25:.7)*(perfect?1.2:.8)
  miss=abs(impact.x)<.3&&Math.random()<beaten
 }
 let edge=!miss&&abs(across)>.054
 // Select a shot with the chase, field and anticipated line in mind.
 const required=(target-score)/balls
 const ballLine=lerp(impact.x,base+expectation,.51)
 const natural=(length>7?(ballLine>.16?84:-76):clamp(ballLine*183-tune.work*clamp((.13-ballLine)/.1),-64,70))-across1*(Math.random()<.65?115:0)
 mode=belief.aggro>.56?2:belief.aggro>.2?1:0
 const jam=length>=.12&&length<1.65&&belief.depth<.35
 let angle=natural,top=-Infinity
 for(let i=0;i<9;i++){
  let a=natural+between(-52,52)
  let gap=min(...field.filter(f=>!f.slot).map(f=>abs(wrap(f.a-a))+clamp((hypot(f.base.x,f.base.z-9)-38)/4,0,10)))// a man on the rope still leaves one or two
  let points=min(tune.gap,gap)*1.2-abs(a-natural)*.20+between(0,10)
  if(points>top){top=points;angle=a}
 }
 let centre=clamp(1-.72*(across/.092)**2-.48*(offset/.22)**2)
 let solid=clamp(centre*(1-.28*difficulty)+.07*familiar)
 let batMass=.40+.54*solid
 let restitution=(.16+.34*solid)*(1-.14*clamp(abs(offset)/.22)**2)
 let transfer=(1+restitution)/(1+.156/batMass)
 const desiredSpeed=([15.5,30.4,37.6][mode]+familiar*.9+(spin?1.6:0)+(toss?1.5:0)+tune.drive*guess)*air1.soft*(.80+.20*man.power)*(1-tune.wide*stretch)
 let elevation=[-6,1,31][mode]+between(-2.4,2.4)+offset*52
 if(mode===2&&jam)elevation-=14
 let desired=pos(angle,cos(elevation*rad),sin(elevation*rad));desired.z-=9
 const slip=.52
 let normal=desired.clone().multiplyScalar(desiredSpeed).addScaledVector(vin,-slip).normalize()
 const idealSpeed=desiredSpeed*desired.dot(normal)
 let batSpeed=vin.dot(normal)+(idealSpeed-vin.dot(normal))/1.255
 batSpeed*=1-.22*difficulty-(jam?(mode===2?.36:.16):0)
 batSpeed+=between(-1.3,1.3)
 normal.applyAxisAngle(new V(0,1,0),-(across*2.8+timing*.11))
 let relative=batSpeed-vin.dot(normal)
 if(relative<=0)miss=true
 let velocity=vin.clone()
 if(!miss){
  let impulse=transfer*relative
  velocity.multiplyScalar(slip).addScaledVector(normal,impulse+(1-slip)*vin.dot(normal))
  if(edge){
   // Thin edges preserve more forward momentum. Thicker ones deflect across the cordon.
   const thickness=clamp(1-(abs(across)-.054)/radius)
   const tangent=clamp(.94-.36*thickness-.09*abs(offset)/.24,.44,.94)
   const glance=Math.sign(across)*(.07+.42*thickness)+normal.x*.10
   velocity.set(vin.x*.5+vin.z*glance,vin.y*.46+normal.y*5+offset*8,vin.z*tangent)
  }
 }
 // Check pad impact before the stumps. He always plays a shot.
 const padTime=(9.04-impact.z)/vin.z,stumpTime=(10.06-impact.z)/vin.z
 const predict=t=>impact.clone().addScaledVector(vin,t).add(new V(0,-gravity*t*t/2,0))
 const pad=predict(padTime),stump=predict(stumpTime)
 const footX=-.118+belief.lean*.188+clamp(base*.28,-.04,.08)
 const padHit=miss&&pad.y>=0&&pad.y<.69&&(abs(pad.x-footX)<.087||abs(pad.x-(footX-.23))<.085)
 const pitched=toss||pitch.x>=-.114,inLine=abs(pad.x)<=.114,hitting=abs(stump.x)<=.15&&stump.y<=.747&&stump.y>=0
 let exitSpeed=velocity.length()
 let a=wrap(Math.atan2(velocity.x,-velocity.z)/rad)
 let path=[impact.clone()],v=impact.clone(),rolling=false,bounces=0
 let turn3={x:0,z:0},rolled=0,turns=[0],headings=[0]
 let events=[],run=0,wicket='',why='',time=0,fielder=null
 let runners=[...field,bowler,keeper].map(p=>({p,start:p===bowler?new V(lane(),0,-7.4):p.position.clone()}))
 let closest=Infinity,pursuit=null,catchY=0,drop=null
 if(padHit){
  time=padTime;path.push(pad)
  if(pitched&&inLine&&hitting){wicket='LBW';why='Trapped in front'}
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
   velocity.multiplyScalar(drag);velocity.y-=gravity*dt;velocity.x+=blow*.16*dt;velocity.z+=wind.z*.16*dt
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
   if(!miss){
    run=bounces?4:6;why=(run===6?'Over ':'Through ')+fieldName(a).toLowerCase()
   }else why='Left alone'
   break
  }
  let best=Infinity,candidate=null
  for(let f of runners){
   let gap=hypot(m*v.x-f.start.x,v.z-f.start.z)
   let reach=runReach(time)*(f.p===bowler?.75:1)+(f.p===keeper?.92:f.p.slot?.98:.83)
   if(gap-reach<best){best=gap-reach;candidate=f}
  }
  if(best<closest){closest=best;pursuit=candidate}
  if(best<=0&&v.y<(candidate.p.slot||candidate.p===keeper?1.74:2.04)){
   fielder=candidate;catchY=v.y
   let where=fielder.p===keeper?'the keeper':fielder.p===bowler?'the bowler':fielder.p.slot||fieldName(fielder.p.a).toLowerCase()
   if(miss)why='Past the bat'
   else if(!bounces){wicket='Caught';why=(edge?'Edged to ':'Taken by ')+where}
   else{
    let distance=min(hypot(v.x,v.z+10),hypot(v.x,v.z-10))
    let returnTime=time+.58+distance/27
    run=returnTime<3.05?0:returnTime<5.78?1:2
    why=run===0?'Stopped by '+where:run===1?'Strike rotated':'Back for the second'
   }
   if(fielder.p.slot||fielder.p===keeper)letItCome()
   else if(!bounces&&!miss&&fielder.p!==bowler){drop=letItDrop(path,v,velocity,q=>hypot(m*q.x-candidate.start.x,q.z-candidate.start.z),time);time=drop.time}
   break
  }
 }
 if(!why){run=miss?0:2;why=miss?'Through to the keeper':'Back for the second'}
 if(run===2&&score===target-1){run=1;why='The winning single'}
 const wide=miss&&!padHit&&!wicket&&(impact.x>.80||impact.x<-.47)
 if(wide){run=1;why=impact.x>0?'Too far outside off':'Down the leg side'}
 // Near the bat it is shown a little slower. A long hit runs only a touch faster than life, so that it hangs in the air and falls like a real ball.
 const duration=time<1?clamp(time*1.8,.46,1.5):max(1.5,min(time,2.7+(time-2.7)*.62))
 // What the ball does after the result: past the rope, or off the stumps.
 const side3=Math.sign(stump.x)||(Math.random()<.5?-1:1),beyond=wicket==='Bowled'?goOn(path.at(-1),new V(side3*between(.6,1.9),between(1.5,2.4),clamp(vin.z*.24,4,8)),{x:0,z:0},false,1.6):!fielder&&!padHit&&hypot(v.x,v.z)>=rope-1?goOn(path.at(-1),velocity,turn3,rolling,3.4):null
 // Now put it on the real ground.
 if(m<0){for(const q of new Set([origin,pitch,impact,pad,stump,vin,...path,...(beyond||[])]))q.x*=-1;incomingData.base*=-1;incomingData.curve*=-1;incomingData.turn*=-1;a=wrap(-a)}
 const done={scale,breakPost:clamp(round(stump.x/.114),-1,1),...incomingData,side:m,length,run,wicket,why,a,wide,toss,late,perfect,batter:striker,decided:true,contact,release,pitch,impact,vin,plan,
  across,offset,meant:angle,normal,batSpeed,edge,miss,exitSpeed,path,beyond,turns,headings,time,duration,events,
  fielder,pursuit,catchY,drop,bounces,padHit,stump,pad,pitched,inLine,hitting,scored:false}
 done.act=planCatch(done);nameShot(done)
 return done
}
let ballTurn=null// how the ball has turned over since it was hit
function sample(s,time,out){
 let at=clamp(time/s.time)*(s.path.length-1),i=min(floor(at),s.path.length-2)
 const n=s.turns?.length-1
 if(n>0){const k=min(i,n),l=min(i+1,n);ballTurn={angle:lerp(s.turns[k],s.turns[l],at-i),way:s.headings[l]*s.side}}
 return out.lerpVectors(s.path[i],s.path[i+1],at-i)
}
