"use strict"
// All vectors here are local to a right handed batter (forward, up, off).
// The face is the first group of batGeo. Pre-index by stations along the
// blade so a match simulation never has to draw a player or run arm IK.
let faceRows
function bladeGap(local,nearest){
 if(!faceRows){
  faceRows=new Map()
  const g=hitter.fig.bat.geometry,vertex=i=>new V().fromBufferAttribute(g.attributes.position,g.index.getX(i))
  for(let i=0;i<g.groups[0].count;i+=3){
   const tri=new THREE.Triangle(vertex(i),vertex(i+1),vertex(i+2))
   const row=round(min(-tri.a.y,-tri.b.y,-tri.c.y)*1000)
   if(!faceRows.has(row))faceRows.set(row,[])
   faceRows.get(row).push(tri)
  }
 }
 let best=Infinity
 const p=new V()
 for(const [row,list] of faceRows){
  if(abs(row*.001+local.y)>.068)continue
  for(const tri of list){
   tri.closestPointToPoint(local,p)
   const d=p.distanceToSquared(local)
   if(d<best){best=d;nearest.copy(p)}
  }
 }
 return sqrt(best)-radius
}
// The sphere is tangent to the curved face, including on a thin edge.
function bladeDepth(x,length){
 const probe=new V(x,-length,0),nearest=new V()
 let lo=0,hi=.07
 if(bladeGap(probe,nearest)>0)return null
 for(let i=0;i<12;i++){
  probe.z=(hi+lo)/2
  if(bladeGap(probe,nearest)>0)hi=probe.z;else lo=probe.z
 }
 return {depth:hi,point:nearest.clone()}
}
function bladeFloor(hand,d,n){
 // Conservative support plane of the entire blade, including its back.
 const sideY=n.z*d.x-n.x*d.z
 return hand.y+min(.262*d.y,.85*d.y)-.054*abs(sideY)+min(-.046*n.y,.026*n.y)
}
const strikeLength=(height,offset)=>clamp(max(.64+offset,.894-height),.355,.832)
function strikePlan(intent,impact,normal,batSpeed,across,offset,miss,edge){
 const S=swings[intent.shot],sweep=shotBook[intent.shot].knee
 const ball=new V(intent.meetZ-impact.z,impact.y,impact.x-intent.side*intent.rootX)
 const n=new V(-normal.z,normal.y,normal.x).normalize()
 const drive=drives[intent.shot],turn=driveTurn(intent.shot,intent.angle,ball.z),aim=driveAxes(turn)
 // To a ball at the chest or the shoulder the bat comes level, with the hands up beside it.
 const high=drive?.flatHigh?smooth(1.0,1.22,ball.y):0
 const preferred=V3(...(drive?aim.out(drive.hit):S.d)).normalize()
 if(high)preferred.lerp(new V(-n.z,0,n.x).normalize(),high).normalize()
 // The gloves stay at their own height and the blade slants out to a higher ball.
 if(drive?.gloves){
  const down=clamp((drive.gloves(ball.y)-ball.y)/.64,-.2,.97),level=sqrt(1-down*down),flat=hypot(n.x,n.z)
  preferred.set(-n.z/flat*level,-down,n.x/flat*level)
  if((drive.trailing?-preferred.x:drive.upright?preferred.z:preferred.x)<0){preferred.x*=-1;preferred.z*=-1}
 }
 const base=preferred.clone().addScaledVector(n,-preferred.dot(n)).normalize()
 const width=(miss?.16:edge?clamp(abs(across),.057,.083):min(.052,abs(across)))*Math.sign(across||1)
 // long: the gloves higher, so the ball is met nearer the toe (inside-out).
 // A yorker must meet the toe. The width, bow and back also need clearance.
 const length=strikeLength(ball.y,offset)-(drive?.toes?.21*climb(ball.y):0)-(drive?.choke||0)*smooth(.32,.55,ball.y)+(drive?.long?.(ball.y)||0)-(drive?.splice||0)*smooth(.95,1.20,ball.y)
 const hit=miss?null:bladeDepth(width,length)
 const depth=hit?.depth??.055
 const shoulder=drive?new V(...aim.out(drive.from||[-.30,1.18,-.24])).add(new V(ball.x,0,ball.z)):new V(.10,sweep?.96:1.23,ball.z*.63+.08)
 let best=Infinity,choice
 for(let i=-32;i<=32;i++){
  const d=base.clone().applyAxisAngle(n,i*.056),x=n.clone().cross(d)
  const grip=ball.clone().addScaledVector(d,-length).addScaledVector(x,-width).addScaledVector(n,-depth)
  const floorY=bladeFloor(grip,d,n)
  const reach=grip.distanceTo(shoulder)
  const c=d.distanceToSquared(preferred)+(drive?.gloves?drive.upright?1:.2:5-4.8*high)*(reach-.44)**2+9*max(0,-grip.x-.16)**2+
   (sweep?5*max(0,-d.y-.48)**2:0)+1e5*max(0,.003-floorY)**2
  if(c<best){choice={grip,d,x,floorY};best=c}
 }
 const {grip,d,x,floorY}=choice
 const valid=!!hit&&floorY>=0
 const point=hit?x.clone().multiplyScalar(hit.point.x).addScaledVector(d,-hit.point.y).addScaledVector(n,hit.point.z):d.clone().multiplyScalar(length)
 const axis=d.clone().cross(n).normalize(),rate=clamp(batSpeed,-3,32)
 // A controlled drive slows the grip and releases the blade.
 // Limit the actual 85 cm toe speed, retaining softer and missed strokes.
 // A punch carries the hands along with the blade.
 const lever=max(.50,length),carry=drive?drive.carry??.10:.28
 const speed=drive?min(rate,drive.tipSpeed/(carry+.85*(1-carry)/lever)):rate
 const omega=axis.clone().multiplyScalar(speed*(1-carry)/lever)
 const translation=n.clone().multiplyScalar(speed*carry)
 const velocity=omega.clone().cross(point).add(translation)
 return {ball,grip,d,n,x,point,length,width,axis,omega,translation,velocity,valid,turn}
}
// Rigid motion at the strike. Its derivative at t=0 is exactly the velocity
// used for the impulse. Distances are in metres and t is physical time.
function strikeAt(plan,t){
 const a=plan.omega.dot(plan.axis)*t
 return {hand:plan.grip.clone().addScaledVector(plan.translation,t),
  d:spin(plan.d,plan.axis,a),n:spin(plan.n,plan.axis,a)}
}

// The contact pose is solved at a known time. Reject an approach that was
// already inside the face before then. Subdivide the last 1/240 s, where
// one displayed frame can span several ball diameters.
function clearApproach(plan,vin){
 const incoming=new V(-vin.z,vin.y,vin.x)
 const nearest=new V()
 for(let j=4;j>=1;j--){
  const t=-j/960,q=strikeAt(plan,t)
  const v=plan.ball.clone().addScaledVector(incoming,t).sub(q.hand)
  const local=new V(v.dot(plan.x),-v.dot(q.d),v.dot(q.n))
  if(local.z<0||bladeGap(local,nearest)<-.001)return false
 }
 return true
}
