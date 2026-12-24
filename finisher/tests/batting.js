// Run in the browser console at ?batlab, or with tests/check.py.
// The instant path evaluates both hand and body solvers without warming the
// elbow history. The time series and replay tests below take the full path.
(count=100)=>{
 const {fixtures,load,inspect}=window.batLab
 const cases={slog:0,sweep:1,loft:2,cut:4,defend:5,punch:6,hook:7,cover:8,flick:9,
  inside:2,block:6,pull:13,straight:8,on:9,late:12,pickup:9,paddle:1,ramp:4}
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
 // Include the load and the held finish. Check both arms in the same
 // space as the helmet, independent of camera and batting side.
 const arms={grip:Infinity,forearm:Infinity,forward:Infinity,separation:Infinity,step:0}
 const shots={0:'slog',1:'sweep',14:'slog',17:'paddle'}
 for(const [id,name] of Object.entries(shots))for(const side of [-1,1]){
  const s=load(+id,side),f=hitter.fig,b=f.bat,last={}
  if(s.shot!==name)fail('wrong stroke',[id,s.shot])
  if(!(s.first<s.incoming&&s.incoming<s.flightTime))fail('meet in front',id)
  for(const [time,point] of [[s.first,s.pitch],[s.incoming,s.impact]]){
   if(incomingPosition(s,time,new V()).distanceTo(point)>.0001)fail('flight',[id,side,time])
  }
  let finish
  for(let j=-54;j<=54;j++){
   inspect(j/120)
   if(j===21)finish=[b.position,f.b.faL.position,f.b.faR.position].map(v=>v.clone())
   const head=new V(0,.12,0).applyQuaternion(f.b.head.quaternion).add(f.b.head.position)
   const mid=f.shoulder.L.clone().lerp(f.shoulder.R,.5)
   if(j===0||j>=18){
    arms.forward=min(arms.forward,side*(b.position.x-mid.x))
    if(b.position.y>mid.y+.01)fail('high handle',[id,side,j])
   }
   arms.separation=min(arms.separation,f.b.faL.position.distanceTo(f.b.faR.position))
   for(const k of ['L','R']){
    const elbow=f.b['fa'+k].position,wrist=f.b['ha'+k].position
    const grip=new V(0,k===(side===1?'L':'R')?0:-.125,0).applyQuaternion(b.quaternion).add(b.position)
    const near=new THREE.Line3(elbow,wrist).closestPointToPoint(head,true,new V())
    arms.grip=min(arms.grip,grip.distanceTo(head))
    arms.forearm=min(arms.forearm,near.distanceTo(head))
    if(last[k])arms.step=max(arms.step,elbow.distanceTo(last[k]))
    last[k]=elbow.clone()
   }
  }
  // Seek back to the exact +175 ms pose in the review image.
  inspect(.175)
  const pose=[b.position,f.b.faL.position,f.b.faR.position]
  if(pose.some((v,k)=>v.distanceTo(finish[k])>.001))fail('finish seek',[id,side])
 }
 if(arms.grip<.29||arms.forearm<.245||arms.forward<.25||arms.separation<.18||arms.step>.11)fail('sweep arms',arms)
 const feet=()=>['ftL','ftR'].map(k=>joint(hitter,k))
 for(const [i,row] of fixtures.entries())for(const side of [-1,1]){
  const s=load(i,side),b=hitter.fig.bat
  if(side>0)times.push([row[0],round(s.incoming*1000),round(s.impact.y*100)])
  if(i===3&&s.wicket!=='Stumped')fail('stumping',s.wicket)
  if((i===15||i===16)&&(!s.edge||s.miss))fail('edge',[i,side])
  let plant,hit,rotation
  for(let j=-36;j<=36;j++){
   const a=inspect(j/120)
   if(j===-6)plant=feet()
   if(j>=-6&&j<=6)feet().forEach((x,n)=>maxSlide=max(maxSlide,x.distanceTo(plant[n])))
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
 gaps.sort((a,b)=>a-b)
 return {counts,arms,maxArm,minShin,maxTurn,misses,median:gaps[floor(.5*gaps.length)],p95:gaps[floor(.95*gaps.length)],worst,maxSeek,minToe,maxSlide,minPre,failures,times}
}
