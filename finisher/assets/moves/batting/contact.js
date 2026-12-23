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
function strikePlan(intent,impact,normal,batSpeed,across,offset,miss,edge){
 const S=swings[intent.shot],sweep=shotBook[intent.shot].knee
 const ball=new V(intent.meetZ-impact.z,impact.y,impact.x-intent.side*intent.rootX)
 const n=new V(-normal.z,normal.y,normal.x).normalize()
 const preferred=V3(...S.d).normalize()
 const base=preferred.clone().addScaledVector(n,-preferred.dot(n)).normalize()
 const width=(miss?.16:edge?clamp(abs(across),.057,.083):min(.052,abs(across)))*Math.sign(across||1)
 // A yorker must meet the toe. The width, bow and back also need clearance.
 const length=clamp(max(.64+offset,.894-ball.y),.355,.832)
 const hit=miss?null:bladeDepth(width,length)
 const depth=hit?.depth??.055
 const shoulder=new V(.10,sweep?.96:1.23,ball.z*.63+.08)
 let best=Infinity,choice
 for(let i=-32;i<=32;i++){
  const d=base.clone().applyAxisAngle(n,i*.056),x=n.clone().cross(d)
  const grip=ball.clone().addScaledVector(d,-length).addScaledVector(x,-width).addScaledVector(n,-depth)
  const floorY=bladeFloor(grip,d,n)
  const reach=grip.distanceTo(shoulder)
  const c=d.distanceToSquared(preferred)+5*(reach-.44)**2+9*max(0,-grip.x-.16)**2+
   (sweep?5*max(0,-d.y-.48)**2:0)+1e5*max(0,.003-floorY)**2
  if(c<best){choice={grip,d,x,floorY};best=c}
 }
 const {grip,d,x,floorY}=choice
 const valid=!!hit&&floorY>=0
 const point=hit?x.clone().multiplyScalar(hit.point.x).addScaledVector(d,-hit.point.y).addScaledVector(n,hit.point.z):d.clone().multiplyScalar(length)
 const axis=d.clone().cross(n).normalize(),rate=clamp(batSpeed,-3,32)
 const omega=axis.clone().multiplyScalar(rate*.72/.64),translation=n.clone().multiplyScalar(rate*.28)
 const velocity=omega.clone().cross(point).add(translation)
 return {ball,grip,d,n,x,point,length,width,axis,omega,translation,velocity,valid}
}
// Rigid motion at the strike. Its derivative at t=0 is exactly the velocity
// used for the impulse. Distances are in metres and t is physical time.
function strikeAt(plan,t){
 const a=plan.omega.dot(plan.axis)*t
 return {hand:plan.grip.clone().addScaledVector(plan.translation,t),
  d:spin(plan.d,plan.axis,a),n:spin(plan.n,plan.axis,a)}
}
