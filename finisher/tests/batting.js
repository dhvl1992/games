// Run in the browser console at ?batlab, or with tests/check.py.
// The instant path evaluates both hand and body solvers without warming the
// elbow history. The time series and replay tests below take the full path.
(count=100)=>{
 const {fixtures,load,inspect}=window.batLab
 const cases={slog:0,sweep:1,loft:2,cut:4,defend:5,punch:6,hook:7,cover:8,flick:9,
  inside:2,block:6,pull:13,straight:8,on:9,late:12,pickup:13,paddle:1,ramp:4}
 const gaps=[],failures=[],counts={},times=[]
 const fail=(what,data)=>{if(failures.length<20)failures.push([what,data])}
 let maxArm=0,minShin=Infinity,maxTurn=0
 let worst=0,misses=0,maxSeek=0,minToe=Infinity,maxSlide=0,minPre=Infinity
 for(const [name,i] of Object.entries(cases)){
  counts[name]=0
  for(let k=0;k<count;k++){
   const side=k%2?1:-1
   const s=load(i,side,{shot:name,seed:k,mode:shotBook[name].hold?0:['sweep','paddle','late','cut','punch','flick'].includes(name)?1:2,
    stance:{lean:sin(k)*.37,depth:cos(k)*.32},ball:{x:fixtures[i][4]+sin(k*3)*.06,L:fixtures[i][3]+cos(k*7)*.12},
    offset:sin(k*.7)*.095,across:cos(k*1.7)*.048})
   const a=inspect(0,true),gap=abs(a.gap)
   if(!Number.isFinite(gap+s.exitSpeed+a.floorY))throw Error('Invalid pose '+name+'/'+k)
   if(s.miss){misses++;if(a.gap<0)fail('miss touched',[name,k,a.gap]);continue}
   counts[name]++;gaps.push(gap)
   if(gap>worst)worst=gap
   if(gap>.005||a.floorY<-.005)fail('impact',[name,k,a.gap,a.floorY])
  }
 }
 // The sweeps meet the ball in front, and a seek gives the same pose. Their arms are checked below.
 const shots={0:'slog',1:'sweep',14:'slog',17:'paddle'}
 for(const [id,name] of Object.entries(shots))for(const side of [-1,1]){
  const s=load(+id,side),f=hitter.fig,b=f.bat
  if(s.shot!==name)fail('wrong stroke',[id,s.shot])
  if(!(s.first<s.incoming&&s.incoming<s.flightTime))fail('meet in front',id)
  for(const [time,point] of [[s.first,s.pitch],[s.incoming,s.impact]]){
   if(incomingPosition(s,time,new V()).distanceTo(point)>.0001)fail('flight',[id,side,time])
  }
  let finish
  for(let j=-54;j<=54;j++){
   inspect(j/120)
   if(j===21)finish=[b.position,f.b.faL.position,f.b.faR.position].map(v=>v.clone())
  }
  // Seek back to the exact +175 ms pose in the review image.
  inspect(.175)
  const pose=[b.position,f.b.faL.position,f.b.faR.position]
  if(pose.some((v,k)=>v.distanceTo(finish[k])>.001))fail('finish seek',[id,side])
 }
 // In a drive the back foot rolls up on its toe, so there the tip of the shoe must stay.
 const feet=s=>['ftL','ftR'].map((k,n)=>drives[s.shot]&&(n===1)===(batSide()===1)?new V(0,-.085,.172).applyQuaternion(hitter.fig.b[k].quaternion).add(hitter.fig.b[k].position):drives[s.shot]?.swivel?new V(0,-.085,-.07).applyQuaternion(hitter.fig.b[k].quaternion).add(hitter.fig.b[k].position):joint(hitter,k))
 for(const [i,row] of fixtures.entries())for(const side of [-1,1]){
  const s=load(i,side),b=hitter.fig.bat
  if(side>0)times.push([row[0],round(s.incoming*1000),round(s.impact.y*100)])
  if(i===3&&s.wicket!=='Stumped')fail('stumping',s.wicket)
  if((i===15||i===16)&&(!s.edge||s.miss))fail('edge',[i,side])
  let plant,hit,rotation
  for(let j=-36;j<=36;j++){
   const a=inspect(j/120)
   if(j===-6)plant=feet(s)
   if(j>=-6&&j<=6)feet(s).forEach((x,n)=>maxSlide=max(maxSlide,x.distanceTo(plant[n])))
   if(j<0)minPre=min(minPre,a.gap)
   for(const k of ['L','R']){
    const bone=key=>hitter.fig.b[key+k].position
    maxArm=max(maxArm,abs(bone('fa').distanceTo(bone('ha'))-.26))
    const knee=bone('sh'),shin=bone('ft').clone().sub(knee)
    const line=new THREE.Line3(knee,knee.clone().add(shin)),near=new V()
    for(let y=.27;y<=.85;y+=.02){
     const point=new V(0,-y,0).applyQuaternion(b.quaternion).add(b.position)
     line.closestPointToPoint(point,true,near)
     minShin=min(minShin,near.distanceTo(point))
    }
   }
   if(j===0){
    rotation=b.quaternion.clone()
    hit=a.grip
    if(!s.miss&&abs(a.gap)>.005||s.miss&&a.gap<0)fail('contact',[i,side,a.gap])
   }
   if(!Number.isFinite(a.floorY+a.gap))throw Error('Invalid frame '+i+'/'+j)
   minToe=min(minToe,a.floorY)
  }
  // Arbitrary reverse seek, saved boundary, restart, three different playback rates.
  s.run=s.run>=4?1:4
  for(const hz of [30,60,120]){
   phase=hz===60?'live':'replay'
   hitter.fig.armClock=null
   for(let j=-round(.18*hz);j<0;j++)poseBatter(s.contact+j/hz,1/hz)
   const a=inspect(0)
   maxSeek=max(maxSeek,hit.distanceTo(a.grip))
   maxTurn=max(maxTurn,b.quaternion.angleTo(rotation)/rad)
  }
 }
 if(maxArm>.021||minShin<.11||maxTurn>1)fail('joints',{maxArm,minShin,maxTurn})
 if(maxSeek>.005||minToe<-.005||maxSlide>.01||minPre<-.005)fail('motion',{maxSeek,minToe,maxSlide,minPre})
 // Measure the rendered glove relative to its moving forearm. Comparing
 // endpoints alone cannot distinguish a full spin from a stationary hand.
 const wrists={poses:0,span:0,step:0,turn:0,grip:0,arm:0,seek:0},solid={gap:9,at:'',ticks:0}
 const referenceNames=['late','cut','cover','cover','straight','on','loft','pull','flick']
 const reviews=batLab.references.map((_,i)=>[fixtures.length+i,null,referenceNames[i]])
 for(const [key,i] of Object.entries(cases))reviews.push([i,key,null])
 for(const [i,key,expected] of reviews)for(const side of [-1,1]){
  const s=load(i,side,key?{shot:key}:{}),f=hitter.fig,prior={}
  let hold
  for(let j=-66;j<=72;j++){
   const t=j/120
   poseBatter(s.contact+t*(t<0?s.scale:1),0)
   if(j===0&&expected&&s.swing.reference!==expected)fail('reference',[i,expected,s.swing.reference])
   if(j===27)hold=[f.b.haL.quaternion.clone(),f.b.haR.quaternion.clone()]
   // His own body is solid: no elbow and no forearm inside it.
   bodyNow(f)
   for(const k of ['L','R']){
    const E=f.b['fa'+k].position,g=min(bodyGap(E),bodyGap(E.clone().lerp(f.b['ha'+k].position,.5)),bodyGap(E.clone().lerp(f.b['ha'+k].position,.8)))
    if(g<.03)solid.ticks++;if(g<solid.gap){solid.gap=g;solid.at=s.shot+' '+k+' '+t.toFixed(2)}
   }
   for(const k of ['L','R']){
    const palm=f.b['ha'+k],q=palm.quaternion.clone(),old=prior[k]
    const arm=palm.position.clone().sub(f.b['fa'+k].position)
    wrists.arm=max(wrists.arm,abs(arm.length()-.26))
    arm.normalize()
    const z=new V(0,0,1).applyQuaternion(q)
    z.addScaledVector(arm,-arm.dot(z)).normalize()
    const pivot=new V(k==='L'?.052:-.052,0,.020).applyQuaternion(q).add(palm.position)
    const grip=new V(0,(side===1)===(k==='L')?0:-.125,0).applyQuaternion(f.bat.quaternion).add(f.bat.position)
    wrists.grip=max(wrists.grip,pivot.distanceTo(grip))
    const curr=prior[k]={arm,q,z,sum:0,lo:0,hi:0}
    if(!old)continue
    const u=old.z.applyQuaternion(new Q4().setFromUnitVectors(old.arm,arm))
    const roll=Math.atan2(arm.dot(u.clone().cross(z)),u.dot(z))/rad
    curr.sum=old.sum+roll
    curr.lo=min(old.lo,curr.sum);curr.hi=max(old.hi,curr.sum)
    wrists.span=max(wrists.span,curr.hi-curr.lo)
    wrists.step=max(wrists.step,abs(roll))
    wrists.turn=max(wrists.turn,old.q.angleTo(q)/rad)
   }
   wrists.poses++
  }
  inspect(.225)
  wrists.seek=max(wrists.seek,...hold.map((q,n)=>q.angleTo(f.b[n?'haR':'haL'].quaternion)/rad))
 }
 if(!Object.values(wrists).every(Number.isFinite)||wrists.span>180||wrists.step>15||
    wrists.turn>36||wrists.grip>.001||wrists.arm>.021||wrists.seek>.1)fail('wrist motion',wrists)
 if(!(solid.gap>.012)||solid.ticks>12)fail('arm in body',solid)
 // Legs: knees by rule, hips on top of them, no spring. Degrees and centimetres.
 // The sweep goes down on one knee. A man coming down the pitch is walking until just before the ball.
 const legs={stance:[180,0],driveFront:[180,0],driveBack:[180,0],any:[180,0],driveFinish:[180,0],defendFront:[180,0],cutFront:[180,0],loftFront:[180,0],loftBack:[180,0],hook:[180,0],lateFront:[180,0],insideBack:[180,0],defendBack:[180,0],hipLow:Infinity,hipSpeed:0,loftHip:0,defendHip:0,defendLow:Infinity,sweepSpeed:0,sweepHip:Infinity,poses:0}
 const span=(k,v)=>{legs[k][0]=min(legs[k][0],v);legs[k][1]=max(legs[k][1],v)}
 const frontFoot=['straight','cover','on']
 const legCases=[...fixtures.keys(),...batLab.references.map((_,i)=>fixtures.length+i)].map(i=>[i,{}])
 for(const [name,i] of Object.entries(cases))for(let k=0;k<6;k++)legCases.push([i,{shot:name,seed:k,stance:{lean:sin(k*2)*.37,depth:cos(k*2)*.32,aggro:.3+.13*k}}])
 for(const [i,options] of legCases)for(const side of [-1,1]){
  const s=load(i,side,options),b=hitter.fig.b,front=side>0?'L':'R',back=side>0?'R':'L',low=!!shotBook[s.shot].knee,past=[]
  const knee=k=>180-b['th'+k].position.clone().sub(b['sh'+k].position).angleTo(b['ft'+k].position.clone().sub(b['sh'+k].position))/rad
  if(s.duck||s.leave)continue
  for(let j=-90;j<=96;j++){
   const t=j/120;poseBatter(s.contact+(t<0?t*s.scale:t),0);legs.poses++
   const F=knee(front),B=knee(back),hip=b.hips.position.y*100,walking=s.charge&&t<-.05
   past.push(hip);const speed=past.length>12?abs(hip-past[past.length-13]):0
   if(low){legs.sweepSpeed=max(legs.sweepSpeed,speed);legs.sweepHip=min(legs.sweepHip,hip);continue}
   const pace=s.shot==='defend'?'defendHip':s.shot==='loft'?'loftHip':'hipSpeed';legs[pace]=max(legs[pace],speed);const depth=s.shot==='defend'||s.shot==='loft'?'defendLow':'hipLow';legs[depth]=min(legs[depth],hip)
   if(walking)continue
   // Only the front knee of a straight or an on drive bends deeply after impact.
   // Playing the forward defence both knees bend more: he gets down to the ball.
   if(s.shot==='defend'&&j>-70){span('defendFront',F);span('defendBack',B);continue}
   // The cut ends with the weight on a bent front knee.
   if(s.shot==='cut'&&j>-60){span('cutFront',F);span('any',B);continue}
   // The lofted drive goes down on its back knee and clears a bent front one.
   if(s.shot==='loft'&&j>-70){span('loftFront',F);span('loftBack',B);continue}
   // The hook lifts its front knee and stands on a bent back leg.
   if(s.shot==='hook'&&j>-50){span('hook',F);span('hook',B);continue}
   // Inside-out he drives up off a bent back leg.
   if(s.shot==='inside'&&j>-60){span('loftFront',F);span('insideBack',B);continue}
   // The late cut stays down on its front knee.
   if(s.shot==='late'&&j>-50){span('lateFront',F);span('any',B);continue}
   span((s.shot==='straight'||s.shot==='on')&&j>0?'driveFinish':'any',F)
   // After a flick, and all through a pick-up, the back knee folds behind a firm front leg.
   if(!(s.shot==='flick'&&j>0||s.shot==='pickup'))span('any',B);else if(B>55)span('any',B)
   if(j===-90&&!s.charge){span('stance',F);span('stance',B)}
   if(j===0&&frontFoot.includes(s.shot)){span('driveFront',F);span('driveBack',B)}
  }
 }
 const inside=(k,lo,hi)=>legs[k][0]>=lo&&legs[k][1]<=hi
 if(!inside('stance',15,25)||!inside('driveFront',20,35)||!inside('driveBack',10,25)||!inside('any',8,36)||!inside('driveFinish',33,65)||!inside('cutFront',10,50)||!inside('loftFront',15,65)||!inside('loftBack',15,98)||!inside('hook',8,80)||!inside('lateFront',20,50)||!inside('insideBack',12,85)||!inside('defendFront',15,62)||!inside('defendBack',15,48)||
    legs.hipLow<78||legs.hipSpeed>6||legs.defendHip>11||legs.loftHip>10||legs.defendLow<66||legs.sweepSpeed>14||legs.sweepHip<46)fail('legs',legs)
 // The straight drive has a 186 ms downswing. Sample the rendered toe
 // throughout it, since checking only the strike can miss an earlier spike.
 const straightChecks=[]
 for(const side of [1,-1]){
  const s=load(fixtures.length+referenceNames.indexOf('straight'),side),f=hitter.fig
  const front=f.b[side===1?'ftL':'ftR'],rear=f.b[side===1?'ftR':'ftL']
  const yaw=b=>new THREE.Euler().setFromQuaternion(b.quaternion,'YXZ').y/rad
  const m={plant:0,toe:0,hip:0,chest:0,hand:0,tip:0,split:0,joint:0,drift:0}
  const lead=side===1?'L':'R'
  Object.assign(m,{elbowRise:Infinity,shinSlope:Infinity,headSide:Infinity,armClearance:Infinity,elbowStep:0,bladeLean:0})
  let prior,anchor,support,held,impactLegs,plantLegs,topX
  const rearSide=side===1?'R':'L'
  Object.assign(m,{before:0,loading:0,kneeTravel:0,heelLift:0,headForward:0,advance:Infinity,kneeLead:Infinity,rearDrop:Infinity,heelRise:Infinity,retreat:0})
  for(let j=-45;j<=223;j++){
   const t=j/240
   poseBatter(s.contact+t*(t<0?s.scale:1),0)
   const hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const hip=yaw(f.b.hips),chest=yaw(f.b.chest)
   m.split=max(m.split,abs(chest-hip))
   for(const k of ['L','R'])for(const [a,b,c] of [['ua','fa','ha'],['th','sh','ft']]){
    const v=key=>f.b[key+k].position
    m.joint=max(m.joint,v(a).clone().sub(v(b)).angleTo(v(c).clone().sub(v(b)))/rad)
   }
   const toe=new V(0,-.085,.172).applyQuaternion(rear.quaternion).add(rear.position)
   // Contact is tick zero. Check the full 100 ms from foot plant.
   if(j===-24){anchor=front.position.clone();support=toe.clone()}
   if(anchor){
    m.plant=max(m.plant,anchor.distanceTo(front.position),abs(front.position.y-.085))
    m.toe=max(m.toe,support.distanceTo(toe),abs(toe.y))
   }
   if(prior){
    const rates={hand:hand.distanceTo(prior.hand)*240,tip:tip.distanceTo(prior.tip)*240,
     hip:abs(hip-prior.hip)*240,chest:abs(chest-prior.chest)*240}
    for(const k of Object.keys(rates))if(rates[k]>m[k]&&(j<=0||k==='tip')){
     m[k]=rates[k];m[k+'Tick']=j
    }
    if(!j){m.atHit=rates.tip;m.gripAtHit=rates.hand}
   }
   // Judge the held front view from the actual bones. A correct grip
   // alone also allows the forearm to lie horizontally across the face.
   const elbow=f.b['fa'+lead].position,wrist=f.b['ha'+lead].position
   const helmet=new V(0,.12,0).applyQuaternion(f.b.head.quaternion).add(f.b.head.position)
   const near=new THREE.Line3(elbow,wrist).closestPointToPoint(helmet,true,new V())
   if(j>=0)m.armClearance=min(m.armClearance,near.distanceTo(helmet))
   if(j>0)m.elbowStep=max(m.elbowStep,elbow.distanceTo(prior.elbow))
   if(j>=56){
    m.elbowRise=min(m.elbowRise,elbow.y-wrist.y)
    m.shinSlope=min(m.shinSlope,front.position.z-f.b['sh'+lead].position.z)
    m.headSide=min(m.headSide,helmet.z-hand.z)
    m.bladeLean=max(m.bladeLean,abs(hand.z-tip.z))
   }
   // Measure the transfer in the direction of play for either hand.
   // Support points alone cannot tell a balanced finish from a stiff one.
   const pelvis=side*f.b.hips.position.x,backKnee=f.b['sh'+rearSide].position.y
   const heel=new V(0,-.085,-.055).applyQuaternion(rear.quaternion).add(rear.position)
   const knee=f.b['sh'+lead].position
   const bend=180-f.b['th'+lead].position.clone().sub(knee).angleTo(front.position.clone().sub(knee))/rad
   const forward=side*(knee.x-front.position.x)
   if(j===-45)topX=pelvis
   if(j===-24){
    m.atPlant=bend
    plantLegs={pelvis,forward,heel:heel.y,head:side*helmet.x,furthest:pelvis}
   }
   if(plantLegs){
    plantLegs.furthest=max(plantLegs.furthest,pelvis)
    m.retreat=max(m.retreat,plantLegs.furthest-pelvis)
   }
   if(!j){
    impactLegs={pelvis,backKnee,heel:heel.y}
    m.before=pelvis-topX
    m.loading=pelvis-plantLegs.pelvis
    m.atContact=bend
    m.kneeTravel=forward-plantLegs.forward
    m.heelLift=heel.y-plantLegs.heel
    m.headForward=side*helmet.x-plantLegs.head
   }
   if(j>=56){
    m.advance=min(m.advance,pelvis-impactLegs.pelvis)
    m.kneeLead=min(m.kneeLead,side*(f.b['sh'+lead].position.x-front.position.x))
    m.rearDrop=min(m.rearDrop,impactLegs.backKnee-backKnee)
    m.heelRise=min(m.heelRise,heel.y-impactLegs.heel)
   }
   if(j===56)held={hand,tip}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
   prior={hip,chest,hand,tip,elbow:elbow.clone()}
  }
  const hit=inspect(0)
  m.gap=abs(hit.gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='straight'||s.miss||m.gap>.005||
   m.plant>.01||m.toe>.01||m.drift>.01||m.split>35||m.joint>175||
   m.elbowRise<.16||m.shinSlope<.075||m.headSide<.10||m.bladeLean>.045||
   m.atPlant<25||m.atPlant>31||m.atContact-m.atPlant<4||m.atContact>35||
   m.loading<.05||m.kneeTravel<.055||m.heelLift<.07||m.headForward<.05||m.retreat>.002||
   m.before<1.5*m.advance||m.advance<.05||m.kneeLead<.13||m.rearDrop<.08||m.heelRise<.01||
   m.armClearance<.235||m.elbowStep>.035||
   m.hipTick>=m.chestTick||m.chestTick>=m.handTick||m.handTick>=m.tipTick||m.gripAtHit>=m.hand||
   abs(m.atHit-19.2)>.2||m.tip>19.5||abs(m.tipTick)>1)fail('straight drive',[side,m])
  straightChecks.push(m)
 }
 // The cover and on drives over their whole range of directions, both hands. Same order of
 // work as the straight drive: foot, weight, hips, chest, hands, bat.
 const coverChecks=[]
 for(const side of [1,-1])for(const [stroke,angle,ball] of [
  ...[[18,{x:.12}],[24,{}],[42,{}],[42,{x:.28}],[42,{L:3.1}],[62,{x:.30}]].map(q=>['cover',...q]),
  ...[[-16,{x:.05}],[-30,{}],[-30,{x:-.14}],[-30,{L:3.1}],[-45,{x:-.16}],[-45,{x:.08}]].map(q=>['on',...q])]){
  const off=stroke==='cover',s=load(fixtures.length+(off?2:5),side,{angle,shot:stroke,ball}),f=hitter.fig,b=f.b
  const lead=side===1?'L':'R',rear=side===1?'R':'L',a=driveAxes(s.strike.turn)
  const line=v=>a.into([side*v.x,v.y,v.z])[0]// how far along the line of the stroke
  const yaw=q=>new THREE.Euler().setFromQuaternion(q.quaternion,'YXZ').y/rad
  const m={turn:s.strike.turn/rad,plant:0,hip:0,chest:0,hand:0,tip:0,jump:0,elbowStep:0,helmet:Infinity,joint:0,drift:0,atHit:0}
  let prior,anchor,planted,held
  for(let j=-60;j<=223;j++){
   const t=j/240
   poseBatter(s.contact+t*(t<0?s.scale:1),0)
   const hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const elbow=b['fa'+lead].position.clone(),hip=yaw(b.hips),chest=yaw(b.chest)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(j>-24)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const k of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){
    const v=key=>b[key+k].position
    m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)
   }
   if(j===-24){anchor=b['ft'+lead].position.clone();planted=line(b.hips.position)}
   if(anchor)m.plant=max(m.plant,anchor.distanceTo(b['ft'+lead].position))
   if(prior){
    const rates={hip:abs(hip-prior.hip)*240,chest:abs(chest-prior.chest)*240,hand:hand.distanceTo(prior.hand)*240,tip:tip.distanceTo(prior.tip)*240}
    if(j>-44)for(const k of Object.keys(rates))if(rates[k]>m[k]&&(j<=0||k==='tip')){m[k]=rates[k];m[k+'Tick']=j}
    if(!j)m.atHit=rates.tip
    m.jump=max(m.jump,hand.distanceTo(prior.hand))
    m.elbowStep=max(m.elbowStep,elbow.distanceTo(prior.elbow))
   }
   if(!j){m.weight=line(b.hips.position)-planted;m.headLine=s.strike.ball.z-crown.z}
   if(j===120){held={hand,tip};const w=tip.clone().sub(hand);m.lean=Math.atan2(w.z,-w.y)/rad;m.ahead=Math.atan2(side*w.x,-w.y)/rad;m.front=line(hand)-line(crown);m.elbow=elbow.y-hand.y;const h=b['ha'+lead].position;m.forearm=Math.atan2(h.z-elbow.z,elbow.y-h.y)/rad}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
   prior={hip,chest,hand,tip,elbow}
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!==stroke||s.miss||m.gap>.005||m.plant>.01||m.weight<.05||
   m.hipTick>=m.chestTick||m.chestTick>=m.handTick||m.handTick>=m.tipTick||abs(m.tipTick)>4||m.tip>21||
   m.jump>.05||m.elbowStep>.06||m.helmet<.16||m.joint>177||m.drift>.012||
   (off?m.lean<0||m.lean>45:m.lean<-35||m.lean>8)||m.ahead<0||m.ahead>45||m.front<.1||m.elbow<0)fail(stroke+' drive',[side,angle,ball,m])
  m.stroke=stroke;m.angle=angle
  // The squarer he drives, the further out the blade stops.
  // Its elbow, gloves and blade finish in one line, seen by the bowler.
  if(!off&&(abs(m.forearm)>22||abs(m.lean)>10))fail('on drive line',[side,angle,ball,m.forearm,m.lean])
  // On the on drive the head stays over the ball, not the leg side of it.
  if(!off&&abs(m.headLine)>.16)fail('on drive head',[side,angle,ball,m.headLine])
  if(angle===62&&m.lean<=coverChecks.at(-5).lean+8)fail('cover finish',[side,m])
  coverChecks.push(m)
 }
 // The forward defence: a dead bat. Nothing moves on after the ball, the face
 // looks down, the bat is close to the pad and the ball drops in front of him.
 const defence=[]
 for(const side of [1,-1])for(const [angle,ball] of [[0,{L:3.5,x:.02}],[4,{L:4.3,x:.04}],[30,{L:3.6,x:.20}],[-25,{L:3.4,x:-.12}],[0,{L:.9,x:.02}],[5,{L:2.4,x:.05}]]){
  const s=load(8,side,{angle,mode:0,shot:'defend',ball}),f=hitter.fig,b=f.b,lead=side===1?'L':'R'
  const m={plant:0,give:0,tip:0,elbowStep:0,helmet:Infinity,joint:0,pad:Infinity}
  let prior,anchor,hit
  for(let j=-70;j<=200;j++){
   const t=j/240
   poseBatter(s.contact+t*(t<0?s.scale:1),0)
   const hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const elbow=b['fa'+lead].position.clone(),foot=b['ft'+lead].position.clone(),knee=b['sh'+lead].position
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   for(const k of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){
    const v=key=>b[key+k].position
    m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)
   }
   if(j===-31)anchor=foot
   if(anchor)m.plant=max(m.plant,anchor.distanceTo(foot))
   if(j===-14)m.early=side*(hand.x-knee.x)// 60 ms before the ball
   if(prior){m.tip=max(m.tip,tip.distanceTo(prior.tip)*240);m.elbowStep=max(m.elbowStep,elbow.distanceTo(prior.elbow))}
   if(!j){
    hit={hand,tip};m.face=Math.atan2(side*(hand.x-tip.x),hand.y-tip.y)/rad
    // The gloves are ahead of the front knee, the front forearm hangs down to them
    // and the back elbow is tucked in: nearer the body than the gloves are.
    const rear=side===1?'R':'L',wrist=b['ha'+lead].position,tuck=b['fa'+rear].position
    m.ahead=side*(hand.x-knee.x);m.hang=Math.atan2(hypot(wrist.x-elbow.x,wrist.z-elbow.z),elbow.y-wrist.y)/rad;m.tuck=b['ha'+rear].position.z-tuck.z
    // Seen by the bowler: elbow, gloves and toe of the bat hang in one line.
    const drop=(elbow.y-hand.y)/(elbow.y-tip.y);m.line=hand.z-lerp(elbow.z,tip.z,drop)
    m.elbow=elbow.y-hand.y;m.head=side*(crown.x-foot.x);m.headLine=s.strike.ball.z-crown.z
    const blade=new THREE.Line3(hand,tip),near=new V()
    for(let u=0;u<=1;u+=.05){const q=foot.clone().lerp(knee,u);blade.closestPointToPoint(q,true,near);m.pad=min(m.pad,near.distanceTo(q))}
   }
   if(hit){m.give=max(m.give,hand.distanceTo(hit.hand),tip.distanceTo(hit.tip));m.helmet=min(m.helmet,hand.distanceTo(crown))}
   prior={tip,elbow}
  }
  m.gap=abs(inspect(0).gap)
  m.hop=0;m.far=0
  // It drops at his feet: a small hop, and it hardly rolls away in the first second.
  for(let t=.12;t<=1;t+=.04){const v=sample(s,min(t,s.time),new V());m.hop=max(m.hop,v.y);m.far=max(m.far,s.impact.distanceTo(v))}
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='defend'||s.miss||m.gap>.005||m.plant>.01||m.give>.08||m.face<14||m.face>40||
   m.elbow<.02||m.head<-.12||abs(m.headLine)>.22||m.pad<.10||m.pad>.36||m.helmet<.26||m.joint>177||m.tip>17||m.elbowStep>.07||m.hop>.75||m.far>4||m.ahead<0||m.hang>50||m.tuck<-.115||abs(m.line)>.23)fail('forward defence',[side,angle,ball,m])
  defence.push(m)
 }
 // Any ball he may block: the front elbow never jumps, before or after it.
 for(let k=0;k<60;k++){
  const side=k%2?1:-1,ball={L:.6+(k*7%40)/10.5,x:-.2+(k*11%17)/35},s=load(8,side,{angle:-40+(k*13%80),mode:0,shot:'defend',ball,seed:k})
  let q=null,m=0
  for(let j=-60;j<=200&&!s.miss;j++){poseBatter(s.contact+j/240*(j<0?s.scale:1),0);const e=hitter.fig.b[side===1?'faL':'faR'].position.clone();if(q)m=max(m,e.distanceTo(q));q=e}
  if(m>.075)fail('defence elbow',[side,ball,m])
 }
 // The back-foot defence: back and tall, the ball met late under his eyes, dead bat.
 const backward=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[5.2,6,7,8,5.6,6.6][k+6],x:[0,.12,-.1,.05,.28,-.2][k+6]}:{L:4.8+(k*7%40)/9,x:-.22+(k*11%17)/32}
  const s=load(6,side,{angle:k<0?4:-40+(k*13%90),mode:0,shot:'block',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.impact.y>1.35)continue
  const m={high:s.impact.y,level:s.impact.y-s.strike.grip.y,elbowStep:0,helmet:Infinity,joint:0,give:0,hop:0,far:0};let q=null,hit=null,start=null
  for(let j=-140;j<=200;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(!start)start={rear:side*b['ft'+rear].position.x,hip:side*b.hips.position.x}
   if(q)m.elbowStep=max(m.elbowStep,elbow.distanceTo(q));q=elbow
   if(j>-40)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   if(!j){
    hit={hand,tip};m.face=Math.atan2(side*(hand.x-tip.x),hand.y-tip.y)/rad
    m.back=start.rear-side*b['ft'+rear].position.x;m.weight=start.hip-side*b.hips.position.x
    m.eyes=s.strike.ball.x-side*crown.x;m.hips=b.hips.position.y;m.ahead=side*(hand.x-b.hips.position.x);m.elbow=elbow.y-hand.y
   }
   if(hit)m.give=max(m.give,hand.distanceTo(hit.hand),tip.distanceTo(hit.tip))
  }
  m.gap=abs(inspect(0).gap)
  for(let t=.12;t<=1;t+=.04){const v=sample(s,min(t,s.time),new V());m.hop=max(m.hop,v.y);m.far=max(m.far,s.impact.distanceTo(v))}
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='block'||m.gap>.005||m.back<.08||m.weight<.07||abs(m.eyes)>.36||m.hips<.88||m.ahead<.25||
   m.face<24||m.face>62||m.elbow<-.34||m.helmet<.16||m.joint>177||m.give>.19||m.elbowStep>.09||m.far>4)fail('back-foot defence',[side,ball,m])
  if(k<0)backward.push(m)
 }
 // The square cut: back foot back, room for the arms, the ball met late with the
 // bat pointing back and out, one whip through point, the finish over the front shoulder.
 const cuts=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[6.6,5.6,7.4,8.2,6.6,4.9][k+6],x:[.38,.30,.45,.34,.20,.40][k+6]}:{L:4.6+(k*7%40)/10,x:.08+(k*11%17)/36}
  const s=load(k%3?6:4,side,{angle:k<0?[80,72,95,65,60,85][k+6]:50+k*17%52,mode:1+abs(k%2),shot:'cut',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.edge||s.impact.y>1.5)continue
  const m={high:s.impact.y,level:s.impact.y-s.strike.grip.y,wide:s.strike.ball.z,tip:0,late:0,elbowStep:0,helmet:Infinity,joint:0,drift:0,slow:Infinity};let q=null,held=null
  for(let j=-60;j<=200;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   const before=q?.look
   if(q){const v=tip.distanceTo(q.tip)*240;m.tip=max(m.tip,v);if(v===m.tip)m.tipTick=j;if(j>-6&&j<=12)m.slow=min(m.slow,v);m.elbowStep=max(m.elbowStep,elbow.distanceTo(q.elbow))}
   q={tip,elbow,look:before}
   if(j>-50)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   // The face: to the off side, then down over the ball, then at the bowler.
   const look=new V(0,0,1).applyQuaternion(f.bat.quaternion)
   if(q.look)m.roll=max(m.roll||0,q.look.angleTo(look)/rad);q.look=look
   // Wound up: the back foot well back and across, the bat round to the leg side, the face upright. Then the slap.
   if(j===-34){m.wound=hand.z-tip.z;m.faceUp=abs(look.y);m.turned=-new THREE.Euler().setFromQuaternion(b.chest.quaternion,'YXZ').y/rad*side}
   if(j===-30)m.rest=0
   if(j===-8)m.faceOff=look.z
   if(j===23)m.faceDown=-look.y
   if(j===47)m.faceBowler=side*look.x
   if(!j){m.behind=side*(hand.x-tip.x);m.out=tip.z-hand.z;m.across=b['ft'+rear].position.z-b['ft'+lead].position.z;m.deep=-side*b['ft'+rear].position.x;m.stride=side*(b['ft'+lead].position.x-b['ft'+rear].position.x);m.eyes=s.strike.ball.x-side*b.hips.position.x;m.arm=b['ha'+lead].position.distanceTo(f.shoulder[lead])}
   if(j===120){held={hand,tip};m.over=hand.z-tip.z;m.up=tip.y-hand.y}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='cut'||m.gap>.005||m.faceOff<.6||m.wound<.15||m.faceUp>.25||m.across<.1||m.deep<.4||m.faceDown<.7||m.faceBowler<.85||m.stride<.55||m.eyes>.02||m.out<.08||m.over<.15||m.up<.15||m.arm<.25||
   m.tip>34||m.tipTick<-14&&m.tip>27.5||m.tipTick>14||s.batSpeed>9&&m.slow<3||m.helmet<.12||m.joint>177||m.elbowStep>.095||m.drift>.012)fail('square cut',[side,ball,m])
  if(k<0)cuts.push(m)
 }
 // The pull: back and across, the ball hit out in front with the chest open, the face
 // rolled over to the ground, then the body swivels until the front foot is on its heel.
 const pulls=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[8.2,7.6,8.6,7.9,8.4,7.4][k+6],x:[0,.1,-.12,.05,.22,-.05][k+6]}:{L:7.2+(k*7%40)/22,x:-.22+(k*11%17)/36}
  const s=load(k%3?13:6,side,{angle:k<0?[-80,-65,-95,-50,-72,-105][k+6]:-45-k*17%62,mode:1+abs(k%2),shot:'pull',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.edge||s.impact.y>1.55||s.impact.y<1)continue
  const m={high:s.impact.y,level:s.impact.y-s.strike.grip.y,wide:s.strike.ball.z,tip:0,elbowStep:0,helmet:Infinity,joint:0,drift:0,slow:Infinity,back:0};let q=null,held=null,spot=null
  const toe=()=>new V(0,-.085,.172).applyQuaternion(b['ft'+rear].quaternion).add(b['ft'+rear].position)
  const yaw=x=>new THREE.Euler().setFromQuaternion(x.quaternion,'YXZ').y/rad*side
  for(let j=-60;j<=200;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position),look=new V(0,0,1).applyQuaternion(f.bat.quaternion)
   if(q){const v=tip.distanceTo(q.tip)*240;m.tip=max(m.tip,v);if(v===m.tip)m.tipTick=j;if(j>-6&&j<=12)m.slow=min(m.slow,v);m.elbowStep=max(m.elbowStep,elbow.distanceTo(q.elbow))}
   q={tip,elbow}
   if(j>-50)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   if(j===-24)spot=toe()
   if(spot)m.back=max(m.back,spot.distanceTo(toe()))
   if(j===-40){m.wound=hand.y;m.behind=side*(b.hips.position.x-hand.x);m.trail=hand.z-tip.z;m.shut=yaw(b.chest)}
   if(!j){m.front=side*(hand.x-b.hips.position.x);m.open=yaw(b.chest);m.arm=b['ha'+lead].position.distanceTo(f.shoulder[lead])}
   if(j===17)m.faceDown=-look.y
   if(j===120){held={hand,tip};m.up=tip.y-hand.y;m.over=hand.y-b.chest.position.y;m.turned=yaw(b.hips);const F=b['ft'+lead],T=new V(0,-.085,.172).applyQuaternion(F.quaternion).add(F.position);m.toeUp=T.y}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='pull'||m.gap>.005||m.wound<1.25||m.behind<.03||m.level>.12||m.level<-.16||m.trail<.1||m.shut>-10||m.front<.25||m.open<60||m.arm<.25||m.faceDown<.7||
   m.up<.6||m.over<.1||m.turned<70||m.toeUp<.03||m.back>.012||m.tip>36.5||m.tipTick<-14&&m.tip>27.5||m.tipTick>14||s.batSpeed>9&&m.slow<4.5||m.helmet<.12||m.joint>177||m.elbowStep>.095||m.drift>.012)fail('pull',[side,ball,m])
  if(k<0)pulls.push(m)
 }
 // The flick: back foot, then the front foot into the line with the head over it, the
 // gloves near the belt whatever the height of the ball, the face to leg, the bat up at the end.
 const flicks=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[4,3.2,4.6,2.4,5.4,6.4][k+6],x:[-.05,.1,-.2,-.05,.05,-.15][k+6]}:{L:2.2+(k*7%40)/8.2,x:-.30+(k*11%17)/36}
  const s=load(k%3?13:9,side,{angle:k<0?[-70,-60,-85,-75,-55,-80][k+6]:-46-k*17%50,mode:1,shot:'flick',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.edge||s.impact.y>1.15||s.impact.y<.15)continue
  const m={high:s.impact.y,wide:s.strike.ball.z,hands:s.strike.grip.y,tip:0,elbowStep:0,helmet:Infinity,joint:0,drift:0,slow:Infinity,plant:0,fix:0};let q=null,held=null,foot=null
  const yaw=x=>new THREE.Euler().setFromQuaternion(x.quaternion,'YXZ').y/rad*side
  for(let j=-90;j<=200;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position),front=b['ft'+lead].position
   if(q){const v=tip.distanceTo(q.tip)*240;m.tip=max(m.tip,v);if(v===m.tip)m.tipTick=j;if(j>-6&&j<=6)m.slow=min(m.slow,v);m.elbowStep=max(m.elbowStep,elbow.distanceTo(q.elbow))}
   q={tip,elbow}
   if(j>-55){const v=f.batFix.length();if(v>m.fix){m.fix=v;m.fixTick=j}}
   m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   if(j===-24)foot=front.clone()
   if(foot&&j<=6)m.plant=max(m.plant,foot.distanceTo(front))
   if(j===-40){m.back=tip.y-hand.y;m.behind=side*(hand.x-tip.x)}
   if(!j){m.head=b.head.position.z-front.z;m.line=s.impact.z?front.z-s.strike.ball.z:0;m.arm=b['ha'+lead].position.distanceTo(f.shoulder[lead]);m.chest=yaw(b.chest);m.face=-s.strike.n.z}
   if(j===120){held={hand,tip};m.up=tip.y-hand.y;m.front=side*(hand.x-b.hips.position.x);m.legSide=b.hips.position.z-hand.z}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='flick'||m.gap>.005||m.hands>1.26||m.hands<.78||m.back<.15||m.behind<.35||m.plant>.012||m.arm<.22||m.face<.45||
   m.up<.7||m.front<.1||m.tip>36||m.slow<3||m.helmet<.14||m.joint>177||m.elbowStep>.095||m.fix>.10||m.drift>.012)fail('flick',[side,ball,m])
  if(k<0)flicks.push(m)
 }
 // The pick-up: a straight front leg under him, the ball beside the ribs, then he turns
 // right round, the front leg swings away to leg and the bat ends behind his neck.
 const pickups=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[7.2,6.6,6,5.7,7.5,6.9][k+6],x:[-.05,.1,-.2,-.05,.05,-.15][k+6]}:{L:5.6+(k*7%40)/20,x:-.30+(k*11%17)/36}
  const s=load(k%3?13:9,side,{angle:k<0?[-70,-60,-85,-75,-55,-80][k+6]:-46-k*17%50,mode:2,shot:'pickup',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.edge||s.impact.y>1.25||s.impact.y<.60)continue
  const m={high:s.impact.y,wide:s.strike.ball.z,hands:s.strike.grip.y,tip:0,elbowStep:0,helmet:Infinity,joint:0,drift:0,slow:Infinity,plant:0,fix:0};let q=null,held=null,foot=null
  const yaw=x=>new THREE.Euler().setFromQuaternion(x.quaternion,'YXZ').y/rad*side
  for(let j=-90;j<=200;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position),front=b['ft'+lead].position
   if(q){const v=tip.distanceTo(q.tip)*240;m.tip=max(m.tip,v);if(v===m.tip)m.tipTick=j;if(j>-6&&j<=6)m.slow=min(m.slow,v);m.elbowStep=max(m.elbowStep,elbow.distanceTo(q.elbow))}
   q={tip,elbow}
   if(j>-55){const v=f.batFix.length();if(v>m.fix){m.fix=v;m.fixTick=j}}
   m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   if(j===-24)foot=front.clone()
   if(foot&&j<=6)m.plant=max(m.plant,foot.distanceTo(front))
   if(j===-40){m.back=tip.y-hand.y;m.behind=side*(hand.x-tip.x)}
   if(!j){m.head=b.head.position.z-front.z;m.line=s.impact.z?front.z-s.strike.ball.z:0;m.arm=b['ha'+lead].position.distanceTo(f.shoulder[lead]);m.chest=yaw(b.chest);m.face=-s.strike.n.z;m.knee=180-['th','sh','ft'].map(q=>b[q+lead].position).reduce((_,__,___,[x,y,z])=>x.clone().sub(y).angleTo(z.clone().sub(y))/rad,0);m.stance=front.z}
   if(j===120){held={hand,tip};m.round=side*(hand.x-tip.x);m.turned=yaw(b.chest);if(m.turned<0)m.turned+=360;m.swing=m.stance-front.z}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='pickup'||m.gap>.005||m.hands>1.36||m.hands<.92||m.back<.15||m.behind<.35||m.plant>.012||m.arm<.22||m.face<.45||
   m.knee>22||m.round<.3||m.turned<100||m.swing<.2||m.tip>36||m.slow<3||m.helmet<.14||m.joint>177||m.elbowStep>.095||m.fix>.10||m.drift>.012)fail('pickup',[side,ball,m])
  if(k<0)pickups.push(m)
 }
 // The lofted drive: the front foot lands to leg of the ball and its knee goes out over
 // it, the back knee drops and points down the pitch, both arms reach down to
 // the ball with the front elbow under the shoulder, and the bat stops up in front of him.
 const lofts=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[3.6,2.4,1.2,4.4,5,3][k+6],x:[0,.1,-.1,.15,-.15,.25][k+6]}:{L:.8+(k*7%40)/9,x:-.25+(k*11%17)/32}
  const s=load(k%3?8:2,side,{angle:k<0?[-4,12,-25,20,-38,24][k+6]:-44+k*17%68,mode:2,shot:'loft',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.edge||s.impact.y>.92||s.impact.y<.06)continue
  const m={high:s.impact.y,wide:s.strike.ball.z,hands:s.strike.grip.y,tip:0,elbowStep:0,helmet:Infinity,joint:0,drift:0,slow:Infinity,plant:0,fix:0};let q=null,held=null,foot=null
  const yaw=x=>new THREE.Euler().setFromQuaternion(x.quaternion,'YXZ').y/rad*side
  for(let j=-90;j<=200;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),tip=new V(0,-.85,0).applyQuaternion(f.bat.quaternion).add(hand)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position),front=b['ft'+lead].position
   if(q){const v=tip.distanceTo(q.tip)*240;m.tip=max(m.tip,v);if(v===m.tip)m.tipTick=j;if(j>-6&&j<=6)m.slow=min(m.slow,v);m.elbowStep=max(m.elbowStep,elbow.distanceTo(q.elbow))}
   q={tip,elbow}
   if(j>-55){const v=f.batFix.length();if(v>m.fix){m.fix=v;m.fixTick=j}}
   m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   if(j===-24)foot=front.clone()
   if(foot&&j<=6)m.plant=max(m.plant,foot.distanceTo(front))
   if(j===-40){m.back=tip.y-hand.y;m.behind=side*(hand.x-tip.x)}
   if(!j){m.head=b.head.position.z-front.z;m.line=s.impact.z?front.z-s.strike.ball.z:0;m.arm=b['ha'+lead].position.distanceTo(f.shoulder[lead]);m.chest=yaw(b.chest);m.face=s.strike.n.x;m.knee=180-['th','sh','ft'].map(q=>b[q+lead].position).reduce((_,__,___,[x,y,z])=>x.clone().sub(y).angleTo(z.clone().sub(y))/rad,0);m.clear=s.strike.ball.z-front.z;m.stride=side*(front.x-b['ft'+rear].position.x);m.bend=max(...['L','R'].map(n=>180-b['ua'+n].position.clone().sub(b['fa'+n].position).angleTo(b['ha'+n].position.clone().sub(b['fa'+n].position))/rad));m.elbow=b['ua'+lead].position.y-b['fa'+lead].position.y;m.rear=abs(b['sh'+rear].position.z-b['ft'+rear].position.z);m.splay=b['ft'+lead].position.z-b['sh'+lead].position.z}
   if(j===120){held={hand,tip};m.over=hand.y-b.head.position.y;m.ahead=side*(hand.x-b.head.position.x);m.on=side*(tip.x-hand.x);m.elbows=min(...['L','R'].map(n=>hand.y-b['fa'+n].position.y));m.up=tip.y-hand.y;m.low=b['sh'+rear].position.y;m.lean=b.head.position.z-b.hips.position.z}
   if(held)m.drift=max(m.drift,hand.distanceTo(held.hand),tip.distanceTo(held.tip))
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='loft'||m.gap>.005||m.hands>1.32||m.hands<.60||m.back<.15||m.behind<.35||m.plant>.012||m.arm<.17||m.face<.45||
   m.knee<25||m.clear<(m.wide<.3?-.2:.03)||m.stride<.55||m.splay<.01||abs(m.over)>.22||m.up<.5||m.ahead<.2||m.on<.35||m.elbows<.05||m.elbow<.05||m.bend>92||m.rear>.1||m.low>.42||m.lean<.2||m.tip>42||s.batSpeed>9&&m.slow<4||m.helmet<.14||m.joint>177||m.elbowStep>.095||m.fix>.12||m.drift>.012)fail('loft',[side,ball,m])
  if(k<0)lofts.push(m)
 }
 // Back-foot punch: weight back on a flat back foot, the front elbow high and at about
 // a right angle at the ball and at the finish, the back one lower. The hands push on and the bat stops, still hanging down.
 const punches=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[5.2,6,7,6.4,5.6,6.6][k+6],x:[0,.12,-.1,.3,.2,-.2][k+6]}:{L:4.8+(k*7%30)/9,x:-.18+(k*11%17)/32}
  const s=load(6,side,{angle:k<0?[4,-8,16,38,-20,0][k+6]:-34+(k*13%76),mode:1,shot:'punch',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.impact.y>1.35)continue
  const m={high:s.impact.y,elbowStep:0,helmet:Infinity,shin:Infinity,joint:0,fix:0,slip:0,nod:0,level:-1};let q=null,foot=null,head0=null,start=null
  const heel=()=>new V(0,-.085,-.07).applyQuaternion(b['ft'+rear].quaternion).add(b['ft'+rear].position)
  for(let j=-140;j<=160;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),down=new V(0,-1,0).applyQuaternion(f.bat.quaternion),tip=hand.clone().addScaledVector(down,.85)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(!start)start={rear:side*b['ft'+rear].position.x}
   if(q){const d=elbow.distanceTo(q);if(d>m.elbowStep){m.elbowStep=d;m.stepAt=j}}q=elbow
   if(j>-55&&f.batFix.length()>m.fix){m.fix=f.batFix.length();m.fixAt=j}
   if(j>-40)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R']){
    for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
    const shin=new THREE.Line3(b['sh'+n].position,b['ft'+n].position)
    if(j>-55)for(let y=.27;y<=.85;y+=.04){const p=hand.clone().addScaledVector(down,y);m.shin=min(m.shin,shin.closestPointToPoint(p,true,new V()).distanceTo(p))}
   }
   if(j===-20)foot=b['ft'+rear].position.clone()
   if(j>=-20)m.slip=max(m.slip,foot.distanceTo(b['ft'+rear].position))
   if(!j){
    head0=b.head.position.clone()
    const turn=k=>180-b['ua'+k].position.clone().sub(b['fa'+k].position).angleTo(b['ha'+k].position.clone().sub(b['fa'+k].position))/rad
    m.back=start.rear-side*b['ft'+rear].position.x;m.weight=.5*side*(b['ft'+lead].position.x+b['ft'+rear].position.x)-side*b.hips.position.x
    m.heel=heel().y;m.over=s.strike.ball.z-b.head.position.z;m.front=s.strike.ball.x-side*b['ft'+lead].position.x
    m.elbow=elbow.y-b['fa'+rear].position.y;m.hands=hand.y-s.impact.y;m.slant=abs(tip.z-hand.z);m.face=s.strike.n.x;m.bend=turn(lead);m.bendBack=turn(rear)
   }
   if(j>0){m.nod=max(m.nod,head0.distanceTo(b.head.position))}
   if(j>0)m.level=max(m.level,down.y)
   if(j===72){m.push=side*hand.x-s.strike.grip.x;m.bendEnd=180-b['ua'+lead].position.clone().sub(b['fa'+lead].position).angleTo(b['ha'+lead].position.clone().sub(b['fa'+lead].position))/rad}
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='punch'||m.gap>.005||m.elbowStep>.095||m.helmet<.13||m.shin<.075||m.joint>176||m.fix>.15||m.slip>.01||m.nod>.12||m.level>-.85||
   m.back<.12||m.weight<.005||m.heel>.02||abs(m.over)>.2||m.front<.1||m.elbow<.10||m.hands<.26||m.hands>.55||m.slant>.3||m.face<.8||m.bend<57||m.bend>118||m.bendEnd<65||m.bendEnd>118||m.bendBack>115||m.push<.02)fail('punch',[side,ball,m])
  if(k<0)punches.push(m)
 }
 // Hook: long arms and a level bat at the ball, the body leaning back. Then on
 // the back leg alone, the hips over that foot, the front knee up and the bat right
 // round over the front shoulder. After that the front foot comes down again.
 const hooks=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[9,8.6,9.4,8.9,9.2,9.6][k+6],x:[-.05,.1,0,.2,-.2,.05][k+6]}:{L:8.4+(k*7%30)/22,x:-.2+(k*11%17)/40}
  const s=load(7,side,{angle:k<0?[-75,-60,-90,-50,-100,-80][k+6]:-48-(k*13%56),mode:2,shot:'hook',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.impact.y>1.85||s.impact.y<1.35)continue
  const bend=k=>180-b['ua'+k].position.clone().sub(b['fa'+k].position).angleTo(b['ha'+k].position.clone().sub(b['fa'+k].position))/rad
  const m={high:s.impact.y,elbowStep:0,helmet:Infinity,joint:0,fix:0,hipSpeed:0};let q=null
  for(let j=-140;j<=230;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hip=b.hips.position.clone(),hand=f.bat.position.clone(),down=new V(0,-1,0).applyQuaternion(f.bat.quaternion),tip=hand.clone().addScaledVector(down,.85)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(q){const d=elbow.distanceTo(q[0]);if(d>m.elbowStep){m.elbowStep=d;m.stepAt=j}m.hipSpeed=max(m.hipSpeed,hip.distanceTo(q[1])*240)}q=[elbow,hip]
   if(j>-55)m.fix=max(m.fix,f.batFix.length())
   if(j>-40)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R'])for(const [x,y,z] of [['ua','fa','ha'],['th','sh','ft']]){const v=key=>b[key+n].position;m.joint=max(m.joint,v(x).clone().sub(v(y)).angleTo(v(z).clone().sub(v(y)))/rad)}
   if(!j){m.front=bend(lead);m.back=bend(rear);m.level=abs(down.y);m.lean=(b.head.position.z-hip.z);const z=new V(0,0,1).applyQuaternion(b.chest.quaternion);m.chest=Math.atan2(side*z.x,z.z)/rad}
   if(j===92){m.knee=b['sh'+lead].position.y;m.foot=b['ft'+lead].position.y;m.over=hypot(hip.x-b['ft'+rear].position.x,hip.z-b['ft'+rear].position.z);m.hang=down.y;m.behind=side*(b.head.position.x-tip.x)}
   if(j===228)m.land=b['ft'+lead].position.y
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='hook'||m.gap>.005||m.elbowStep>.10||m.helmet<.13||m.joint>177||m.fix>.25||m.hipSpeed>8.5||m.front<8||m.front>88||m.back>90||m.level>.45||m.lean<.05||m.chest<60||
   m.knee<.55||m.knee>.95||m.foot<.25||m.over>.32||m.hang>-.2||m.behind<.1||m.land>.14)fail('hook',[side,ball,m])
  if(k<0)hooks.push(m)
 }
 // Late cut: off a bent front knee with the head forward, the front arm long. The blade
 // hangs down and back from the gloves with the face open to the off side. It stays
 // compact and comes up again in front of him.
 const lates=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[5.3,6.2,7,4.8,5.8,6.6][k+6],x:[.36,.3,.5,.25,.15,.6][k+6]}:{L:4.7+(k*7%30)/9.5,x:.12+(k*11%17)/36}
  const s=load(6,side,{angle:k<0?[128,118,140,112,135,120][k+6]:108+(k*13%40),mode:1,shot:'late',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.impact.y>1.35)continue
  const bend=(a,c,e)=>{const v=n=>b[n].position;return 180-v(a).clone().sub(v(c)).angleTo(v(e).clone().sub(v(c)))/rad}
  const m={high:s.impact.y,elbowStep:0,helmet:Infinity,shin:Infinity,joint:0,fix:0,slip:0};let q=null,foot=null
  for(let j=-140;j<=160;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),down=new V(0,-1,0).applyQuaternion(f.bat.quaternion),tip=hand.clone().addScaledVector(down,.85)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(q){const d=elbow.distanceTo(q);if(d>m.elbowStep){m.elbowStep=d;m.stepAt=j}}q=elbow
   if(j>-40&&j<=0)m.leg=max(m.leg||0,-down.z)// the blade does not swing round behind him
   if(j>-55)m.fix=max(m.fix,f.batFix.length())
   if(j>-40)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R']){
    m.joint=max(m.joint,180-bend('ua'+n,'fa'+n,'ha'+n),180-bend('th'+n,'sh'+n,'ft'+n))
    const shin=new THREE.Line3(b['sh'+n].position,b['ft'+n].position)
    if(j>-55)for(let y=.27;y<=.85;y+=.04){const p=hand.clone().addScaledVector(down,y);m.shin=min(m.shin,shin.closestPointToPoint(p,true,new V()).distanceTo(p))}
   }
   if(j===-20)foot=b['ft'+lead].position.clone()
   if(j>=-20)m.slip=max(m.slip,foot.distanceTo(b['ft'+lead].position))
   if(!j){
    m.arm=bend('ua'+lead,'fa'+lead,'ha'+lead);m.knee=bend('th'+lead,'sh'+lead,'ft'+lead);m.head=side*(b.head.position.x-b.hips.position.x)
    m.hands=b.head.position.y-hand.y;m.hang=down.y;m.trail=side*(hand.x-tip.x);m.open=s.strike.n.z;m.late=s.strike.ball.x-side*b['ft'+lead].position.x
   }
   if(j===110)m.up=down.y
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='late'||m.gap>.005||m.elbowStep>.095||m.helmet<.13||m.shin<.065||m.joint>177||m.fix>.2||m.slip>.05||m.arm>108||m.knee<30||m.head<.15||
   (m.high<.9&&m.hands<.08)||m.hang>-.25||m.trail<.05||m.open<.75||m.late>.75||abs(m.up)>.45||m.leg>.6)fail('late',[side,ball,m])
  if(k<0)lates.push(m)
 }
 const chestTurn=(b,side)=>{const z=new V(0,0,1).applyQuaternion(b.chest.quaternion);return Math.atan2(side*z.x,z.z)/rad}
 // Inside-out: he makes room to leg and leans out. The bat slants out to off at the
 // ball. The front elbow is high and points at the bowler, the forearm straight down from it. Then the hands cross him to the leg side
 // of his head, the same face of the bat to the bowler, and it stops over the helmet.
 const insides=[]
 for(let k=-6;k<60;k++){
  const side=k%2?1:-1,ball=k<0?{L:[3.2,2.4,3.9,1.6,4.3,2.9][k+6],x:[.02,.1,-.1,.2,.15,-.2][k+6]}:{L:1.2+(k*7%30)/9.2,x:-.2+(k*11%17)/36}
  const s=load(8,side,{angle:k<0?[40,34,30,50,45,28][k+6]:27+(k*13%36),mode:2,shot:'inside',ball,seed:max(0,k)}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.impact.y>.85)continue
  const bend=(a,c,e)=>{const v=n=>b[n].position;return 180-v(a).clone().sub(v(c)).angleTo(v(e).clone().sub(v(c)))/rad}
  const m={high:s.impact.y,elbowStep:0,helmet:Infinity,shin:Infinity,joint:0,fix:0,slip:0,face:1};let q=null,foot=null
  for(let j=-140;j<=160;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const elbow=b['fa'+lead].position.clone(),hand=f.bat.position.clone(),down=new V(0,-1,0).applyQuaternion(f.bat.quaternion),tip=hand.clone().addScaledVector(down,.85)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(q){const d=elbow.distanceTo(q);if(d>m.elbowStep){m.elbowStep=d;m.stepAt=j}}q=elbow
   if(j>-55)m.fix=max(m.fix,f.batFix.length())
   if(j>-90)m.helmet=min(m.helmet,new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown))
   for(const n of ['L','R']){
    m.joint=max(m.joint,180-bend('ua'+n,'fa'+n,'ha'+n),180-bend('th'+n,'sh'+n,'ft'+n))
    const shin=new THREE.Line3(b['sh'+n].position,b['ft'+n].position)
    if(j>-55)for(let y=.27;y<=.85;y+=.04){const p=hand.clone().addScaledVector(down,y);m.shin=min(m.shin,shin.closestPointToPoint(p,true,new V()).distanceTo(p))}
   }
   if(j===-20)foot=b['ft'+lead].position.clone()
   if(j>=-20)m.slip=max(m.slip,foot.distanceTo(b['ft'+lead].position))
   if(!j){
    m.arm=bend('ua'+lead,'fa'+lead,'ha'+lead);m.back=bend('ua'+rear,'fa'+rear,'ha'+rear)
    m.hang=down.y;m.room=s.strike.ball.z-b['ft'+lead].position.z;m.over=hand.z-b.head.position.z;m.closed=chestTurn(b,side);m.slant=Math.atan2(tip.z-hand.z,hand.y-tip.y)/rad;m.lean=b.head.position.z-b.hips.position.z;m.drop=b['ha'+rear].position.y-b['fa'+rear].position.y;m.point=side*(elbow.x-b['ua'+lead].position.x);m.level=elbow.y-b['ua'+lead].position.y;m.hangs=elbow.y-b['ha'+lead].position.y
   }
   if(j===110){m.above=hand.y-b.head.position.y;m.flat=down.y;m.behind=side*(b.head.position.x-tip.x);m.opened=chestTurn(b,side);m.cross=b.head.position.z-hand.z;m.over2=tip.y-crown.y}
   // On the way up the blade points at the bowler for a moment. After that he sees the face.
   // Seen by the bowler, the front shoulder, elbow, gloves and bat are one line until it points at him.
   if(j>=0&&j<=20&&j%5===0){
    const F=b['ua'+lead].position,E=b['fa'+lead].position,H=f.bat.position,ay=H.y-F.y,az=H.z-F.z,size=hypot(ay,az),way=new V(0,-1,0).applyQuaternion(f.bat.quaternion)
    m.kink=max(m.kink??0,Math.abs((E.y-F.y)*az-(E.z-F.z)*ay)/size)
    m.corner=max(m.corner??0,Math.acos(clamp((ay*way.y+az*way.z)/size/hypot(way.y,way.z),-1,1))/rad)
   }
   if(j>=40&&j<=150)m.face=min(m.face,side*new V(0,0,1).applyQuaternion(f.bat.quaternion).x)
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||s.shot!=='inside'||m.gap>.005||m.elbowStep>.095||m.helmet<.13||m.shin<.08||m.joint>177||m.fix>.2||m.slip>.05||m.arm>128||m.back>112||m.drop<-.20||m.kink>.10||m.corner>32||m.point<.12||m.level<-.27||m.hangs<.11||m.face<.45||m.over2<.1||
   m.slant<18||m.slant>50||m.lean<.2||m.room<.3||m.over<-.08||m.over>.4||m.closed>80||m.opened<85||m.cross<.05||m.above<.10||m.behind>.45)fail('inside',[side,ball,m])
  if(k<0)insides.push(m)
 }
 // Slog sweep: the front foot lands to leg of the ball, the back knee is on the ground, the head
 // stays still, the bat goes from low to high with long arms and ends behind his head.
 // The placed sweep: a longer stride, the chest far forward, the bat level and never above the shoulders.
 // The paddle: upright, the ball to leg of the front pad, long arms down, and the bat stops low.
 const slogs=[]
 for(const name of ['slog','sweep','paddle'])for(let k=0;k<48;k++){
  const side=k%2?1:-1,s=load(name==='slog'?0:1,side,{shot:name,seed:k,mode:name==='slog'?2:1,...(name==='paddle'?{angle:-90-k*13%36}:{}),ball:{L:1.4+(k*7%30)/8.4,x:-.15+(k*11%17)/36}}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.shot!==name||s.impact.y>.82)continue
  const bend=(a,c,e)=>{const v=n=>b[n].position;return 180-v(a).clone().sub(v(c)).angleTo(v(e).clone().sub(v(c)))/rad}
  const m={high:s.impact.y,elbowStep:0,helmet:Infinity,shin:Infinity,joint:0,fix:0,slip:0,knee:0,still:0,long:180};let q=null,foot=null,still=null
  for(let j=-140;j<=160;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const E=['L','R'].map(n=>b['fa'+n].position.clone()),hand=f.bat.position.clone(),down=new V(0,-1,0).applyQuaternion(f.bat.quaternion),tip=hand.clone().addScaledVector(down,.85)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(q)E.forEach((e,n)=>{const d=e.distanceTo(q[n]);if(d>m.elbowStep){m.elbowStep=d;m.stepAt=j}});q=E
   if(j>-55)m.fix=max(m.fix,f.batFix.length())
   if(j>-90){const d=new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown);if(d<m.helmet){m.helmet=d;m.helmetAt=j}}
   for(const n of ['L','R']){
    m.joint=max(m.joint,180-bend('ua'+n,'fa'+n,'ha'+n))
    const shin=new THREE.Line3(b['sh'+n].position,b['ft'+n].position)
    if(j>-55)for(let y=.27;y<=.85;y+=.04){const p=hand.clone().addScaledVector(down,y);m.shin=min(m.shin,shin.closestPointToPoint(p,true,new V()).distanceTo(p))}
   }
   if(j===-20)foot=b['ft'+lead].position.clone()
   if(j>=-20&&j<=30)m.slip=max(m.slip,foot.distanceTo(b['ft'+lead].position))
   // The knee joint is about 8 cm above the ground when the pad touches it.
   if(j>=0)m.knee=max(m.knee,b['sh'+rear].position.y);m.low=min(m.low??9,b['sh'+rear].position.y)
   if(j===-12)still=b.head.position.clone()
   if(j>=-12&&j<=35)m.still=max(m.still,still.distanceTo(b.head.position))
   if(j===-12)m.under=tip.y
   if(name==='sweep'&&j>=-20)m.peak=max(m.peak??-9,max(tip.y,hand.y)-max(b.uaL.position.y,b.uaR.position.y))
   if(!j){m.level=down.y;m.ahead=side*(b.head.position.x-b.hips.position.x);m.reach=side*(hand.x-b['ua'+lead].position.x);m.clear=s.strike.ball.z-b['ft'+lead].position.z;m.over=b.head.position.z-b.hips.position.z;m.stride=side*(b['ft'+lead].position.x-b['ft'+rear].position.x);m.arm=bend('ua'+lead,'fa'+lead,'ha'+lead);m.hit=tip.y}
   if(j===24){m.rise=tip.y-m.under;m.out=hand.z-tip.z;m.backArm=bend('ua'+rear,'fa'+rear,'ha'+rear)}
   if(j===70){m.rest=hand.y;m.dips=down.y}
   if(j===110){m.behind=side*(b.head.position.x-tip.x);m.wrap=tip.z-hand.z;m.top=hand.y-b['ua'+lead].position.y}
  }
  m.gap=abs(inspect(0).gap);slogs.push(m)
  if(!Object.values(m).every(Number.isFinite)||m.gap>.005||m.elbowStep>.095||m.helmet<.13||m.shin<.08||m.joint>177||m.fix>.2||m.slip>.05||m.knee>.15||m.low<.03)fail(name,[side,m])
  if(name==='slog'&&(m.still>.09||m.clear<.25||m.over<.1||m.stride<.7||m.arm>115||m.rise<.3||m.out<.4||m.backArm>70||m.behind<0||m.wrap<.4||m.top<.1))fail('slog',[side,m])
  if(name==='sweep'&&(m.still>.12||m.stride<.95||m.ahead<.28||m.reach<.28||m.level<-.55||m.arm>95||m.out<.3||m.peak>.08||m.behind<.2||m.wrap>-.2))fail('sweep',[side,m])
  if(name==='paddle'&&(m.still>.10||m.stride<.75||m.ahead<.10||m.ahead>.32||m.clear>.12||m.arm>90||m.rest>.75||m.dips>-.25||m.wrap>-.55))fail('paddle',[side,m])
 }
 // Reverse ramp: an open stance, the front knee down (or a half squat for a high ball), the bat
 // comes from low on the leg side, lifts the ball, and he turns his back to the bowler.
 for(let k=0;k<48;k++){
  const side=k%2?1:-1,s=load(4,side,{shot:'ramp',seed:k,mode:2,angle:112+k*17%40,ball:{L:5.4+(k*7%30)/12,x:-.02+(k*11%17)/50}}),f=hitter.fig,b=f.b,lead=side===1?'L':'R',rear=side===1?'R':'L'
  if(s.miss||s.shot!=='ramp'||s.impact.y>1.2)continue
  const bend=(a,c,e)=>{const v=n=>b[n].position;return 180-v(a).clone().sub(v(c)).angleTo(v(e).clone().sub(v(c)))/rad}
  const m={high:s.impact.y,elbowStep:0,helmet:Infinity,shin:Infinity,joint:0,fix:0,slip:0,low:9};let q=null,foot=null
  for(let j=-140;j<=160;j++){
   poseBatter(s.contact+j/240*(j<0?s.scale:1),0)
   const E=['L','R'].map(n=>b['fa'+n].position.clone()),hand=f.bat.position.clone(),down=new V(0,-1,0).applyQuaternion(f.bat.quaternion),tip=hand.clone().addScaledVector(down,.85)
   const crown=new V(0,.12,0).applyQuaternion(b.head.quaternion).add(b.head.position)
   if(q)E.forEach((e,n)=>{const d=e.distanceTo(q[n]);if(d>m.elbowStep){m.elbowStep=d;m.stepAt=j}});q=E
   if(j>-55&&f.batFix.length()>m.fix){m.fix=f.batFix.length();m.fixAt=j}
   if(j>-90){const d=new THREE.Line3(hand,tip).closestPointToPoint(crown,true,new V()).distanceTo(crown);if(d<m.helmet){m.helmet=d;m.helmetAt=j}}
   for(const n of ['L','R']){
    m.joint=max(m.joint,180-bend('ua'+n,'fa'+n,'ha'+n),180-bend('th'+n,'sh'+n,'ft'+n))
    const shin=new THREE.Line3(b['sh'+n].position,b['ft'+n].position)
    if(j>-55)for(let y=.27;y<=.85;y+=.04){const p=hand.clone().addScaledVector(down,y),d=shin.closestPointToPoint(p,true,new V()).distanceTo(p);if(d<m.shin){m.shin=d;m.shinAt=j}}
   }
   if(j===-20)foot=b['ft'+rear].position.clone()
   if(j>=-20&&j<=40)m.slip=max(m.slip,foot.distanceTo(b['ft'+rear].position))
   if(j>=-8)m.low=min(m.low,b['sh'+lead].position.y)
   if(j===-40){m.open=chestTurn(b,side);m.leg=hand.z-tip.z;m.floor=tip.y}
   if(!j){m.wide=b['ft'+rear].position.z-b['ft'+lead].position.z;m.knee=b['sh'+lead].position.y;m.up=b['sh'+rear].position.y-m.knee;m.under=hand.y-tip.y;m.lift=s.strike.n.y}
   if(j===110){m.round=chestTurn(b,side);m.over=hand.y-b.head.position.y;m.wrap=hand.z-tip.z}
  }
  m.gap=abs(inspect(0).gap)
  if(!Object.values(m).every(Number.isFinite)||m.gap>.005||m.elbowStep>.11||m.helmet<.13||m.shin<.07||m.joint>177||m.fix>.2||m.slip>.05||m.low<.03||m.wide<.85||m.knee>(m.high<.7?.18:.42)||m.up<.15||m.open<66||m.leg<.3||m.floor<-.02||m.lift<.3||m.round>-50||m.over<.1||m.wrap<.3)fail('ramp',[side,m])
 }
 // After the ball the arms and the bat go up as one piece: for the first 40 ms the bat turns
 // little more than the arms do, neither arm folds, and the bat never speeds up
 // past the hit. (The ramp is a soft touch and then a free swing, so there it may, a little.)
 const unit={}
 for(const name of ['straight','cover','on','loft','inside','slog','sweep','paddle','ramp','flick','pickup','punch','cut','late','pull','hook'])for(let k=0;k<8;k++){
  const side=k%2?1:-1,i=cases[name],s=load(i,side,{shot:name,seed:k,mode:['late','cut','punch','flick','sweep','paddle'].includes(name)?1:2,ball:{x:fixtures[i][4]+sin(k*3)*.05,L:fixtures[i][3]+cos(k*7)*.12}}),f=hitter.fig
  if(s.miss||s.shot!==name)continue
  const lead=side===1?'L':'R',rear=side===1?'R':'L',at=t=>{poseBatter(s.contact+t,0);const h=f.bat.position.clone(),d=new V(0,-1,0).applyQuaternion(f.bat.quaternion),F=f.shoulder[lead].clone(),B=f.shoulder[rear].clone()
   return {tip:h.clone().addScaledVector(d,.85),d,arm:h.clone().sub(F.clone().add(B).multiplyScalar(.5)),front:h.distanceTo(F),back:h.clone().addScaledVector(d,.125).distanceTo(B)}}
  const a=at(0),b=at(.04),m={apart:(a.d.angleTo(b.d)-a.arm.angleTo(b.arm))/rad,front:b.front-a.front,back:b.back-a.back,again:0};let q=at(.02)
  const hit=at(.004).tip.distanceTo(a.tip)*250
  for(let t=.024;t<.4;t+=.004){const w=at(t);m.again=max(m.again,w.tip.distanceTo(q.tip)*250/hit);q=w}
  unit[name]=mixUnit(unit[name],m)
  if(m.apart>44||min(m.front,m.back)<-.13||m.again>(name==='ramp'?1.6:1.4))fail('one piece',[name,side,k,m])
 }
 function mixUnit(o,m){return o?{apart:max(o.apart,m.apart),front:min(o.front,m.front),back:min(o.back,m.back),again:max(o.again,m.again)}:m}
 gaps.sort((a,b)=>a-b)
 return {unit,counts,wrists,solid,legs,straightChecks,coverChecks,defence,backward,cuts,pulls,flicks,pickups,lofts,punches,hooks,lates,insides,maxArm,minShin,maxTurn,misses,median:gaps[floor(.5*gaps.length)],p95:gaps[floor(.95*gaps.length)],worst,maxSeek,minToe,maxSlide,minPre,failures,times}
}
