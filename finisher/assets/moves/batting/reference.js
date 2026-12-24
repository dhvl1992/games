"use strict"
// Poses traced by eye from the supplied 30 fps clip. Depth is estimated.
// Each row is [grip from shoulder midpoint (m), direction to toe] in
// right-handed rig coordinates. Load, leading hands, extension, hold, settle.
// Impact is deliberately absent. The strike solver owns that part of the arc.
const strokePoses={
 late:[ // frames 49, 53, 59, 71, 92. Open face and soft hands.
  [-.14,-.13,.32,-.26,.93,.26], [.03,.02,.40,-.82,.36,.44],
  [.26,.11,.36,-.14,-.73,.67], [.30,.07,.32,.11,-.56,.82], [.31,-.08,.29,.28,-.14,.94]],
 cut:[ // 124, 128, 136, 145, 162. Extend wide, then fold high.
  [-.18,.02,.32,-.57,.78,.23], [.02,.03,.43,-.88,.15,.46],
  [.36,.01,.27,.62,.15,.77], [.37,.19,.21,.51,.78,-.36], [.35,.19,.04,.36,-.07,-.93]],
 cover:[ // 201, 205, 209, 215, 241. Reach over the front pad.
  [-.24,-.12,.26,-.25,.95,.17], [.04,-.22,.36,-.88,.18,.43],
  [.42,-.09,.22,.78,-.39,.49], [.39,.16,.23,.84,.02,.55], [.35,.05,.21,.48,.79,.36]],
 off:[ // 278, 280, 284, 288, 304. Straighter through extra cover.
  [-.24,-.10,.25,-.29,.94,.12], [.04,-.21,.32,-.92,.12,.36],
  [.43,-.10,.15,.87,-.37,.31], [.42,.14,.12,.90,.41,.16], [.39,.12,.08,.74,.56,-.38]],
 straight:[ // 356, 360, 366, 373, 397. Present the full face down the pitch.
  [-.22,-.11,.27,-.13,.98,.13], [.02,-.23,.33,-.94,.18,.24],
  [.44,-.09,.12,.90,-.43,.06], [.43,.17,.11,.99,.04,.02], [.39,.11,.09,.88,.44,-.18]],
 on:[ // 437, 441, 445, 452, 475. Pivot on the back toe.
  [-.21,-.11,.28,-.21,.97,.13], [.04,-.22,.32,-.92,.20,.30],
  [.45,-.06,.04,.80,-.29,-.52], [.40,.13,-.19,.48,.77,-.42], [.36,.13,-.18,-.35,.18,-.92]],
 loft:[ // Big shot, 517, 520, 525, 532, 558. Long rising arc.
  [-.22,-.07,.30,-.29,.93,.23], [.06,-.17,.36,-.83,.23,.51],
  [.45,.01,-.02,.80,.28,-.53], [.37,.175,-.25,.01,.94,-.33], [.32,.20,-.23,-.89,.14,-.43]],
 pull:[ // 590, 594, 598, 603, 626. Keep the swing flat as the chest turns.
  [-.08,-.08,.34,-.55,.79,.28], [.20,.08,.37,-.57,.18,.80],
  [.43,.02,-.11,.70,.05,-.71], [.33,.01,-.32,-.49,.04,-.87], [.29,-.17,-.31,-.73,-.36,-.57]],
 flick:[ // Leg glance, 672, 676, 682, 688, 704. Deflect then check.
  [-.18,-.16,.25,-.38,.91,.15], [.04,-.18,.34,-.91,.23,.33],
  [.43,-.02,.06,.62,-.38,-.69], [.39,.09,-.09,.45,.54,-.71], [.35,.03,-.13,.15,.95,-.24]]
}
function referenceStroke(key,intent){
 if(key==='cover'&&intent.angle<30)return 'off'
 if(key==='cut'&&intent.power<2)return null
 return strokePoses[key]?key:null
}
// Transport the face along each segment, starting at impact. A rotation
// straight from contact to a high backlift becomes ambiguous near 180°.
function poseTrack(sw,name){
 const [load,lead,out,high,rest]=strokePoses[name]
 const rows=[[0,[...sw.arm.toArray(),...sw.D0.toArray(),...sw.n.toArray()]]]
 for(const side of [-1,1]){
  const strike=strikeAt(sw.strike,side*.022)
  let d=strike.d,n=strike.n
  const h=sw.arm.clone().addScaledVector(sw.strike.translation,side*.022)
  const add=(t,row)=>rows.push([t,[...row,...n.toArray()]])
  add(side*.022,[...h.toArray(),...d.toArray()])
  const duration=clamp(sw.T,.205,.34)
  const marks=side<0?[[-duration*.39,lead],[-duration,load]]:
   [[.085,out],[.21,high],[name==='cut'?.36:.52,rest]]
  for(const [t,row] of marks){
   const next=new V(...row.slice(3)).normalize()
   n.applyQuaternion(new Q4().setFromUnitVectors(d,next))
   d=next
   add(t,[...row.slice(0,3),...d.toArray()])
  }
 }
 return rows.sort((a,b)=>a[0]-b[0])
}
function referenceAt(sw,t,C,from){
 if(abs(t)<=.008)return strikeAt(sw.strike,t)
 const rows=sw.path??=poseTrack(sw,sw.reference)
 const T=-rows[0][0]
 let armTime=t,batTime=t
 if(t<-.022){
  // Use the two rods' separate progress curves. The wrists stay cocked
  // while the hands lead. Fade into the measured rigid strike near zero.
  const rods=sw.rods.rows,u=clamp(1+t/T)*(rods.length-1),i=floor(u)
  const [,a,b]=mixA(rods[i],rods[min(i+1,rods.length-1)],u-i)
  const weight=.36*smooth(.022,.112,-t)
  armTime=lerp(t,T*clamp(a/sw.A,-1,0),weight)
  batTime=lerp(t,T*clamp(b/sw.B,-1,0),weight)
 }
 const arm=track(rows,armTime),blade=track(rows,batTime)
 const hand=C.clone().add(new V(...arm.slice(0,3))),d=new V(...blade.slice(3,6)).normalize(),n=new V(...blade.slice(6)).normalize()
 if(t<-T){
  const lift=smooth(-.57,-T,t)
  hand.lerp(new V(...from[0]),1-lift)
  const idle=new V(...from[1]).normalize(),face=new V(...from[2])
  const turn=new Q4().setFromUnitVectors(d,idle)
  const start=n.clone().applyQuaternion(turn)
  const roll=Math.atan2(idle.dot(start.clone().cross(face)),start.dot(face))
  const q=new Q4().slerp(turn,1-lift)
  d.applyQuaternion(q)
  n.applyQuaternion(q).applyAxisAngle(d,roll*(1-lift))
 }
 if(abs(t)<.044){
  const exact=strikeAt(sw.strike,t),w=smooth(.008,.044,abs(t))
  hand.lerp(exact.hand,1-w)
  d.lerp(exact.d,1-w).normalize()
  n.lerp(exact.n,1-w).normalize()
 }
 return {hand,d,n}
}
// Fit the base of support to the stroke before solving reach. In particular
// a late cut needs a step across, otherwise the far shoulder cannot follow.
function referenceFeet(P,key,grip,t){
 const plant=smooth(-.44,-.12,t),heel=smooth(.055,.22,t)
 const foot=(leg,x,z,yaw,rise,w)=>{
  const F=P[leg+'F'],A=P[leg+'A']
  const target=[x,.085+.085*rise,z]
  P[leg+'F']=mixA(F,target,w)
  P[leg+'A']=mixA(A,[rise*.61,yaw],w)
 }
 if(key==='late'||key==='cut'){
  const late=key==='late',x=grip.x-.33,z=grip.z-(late?.49:.40)
  foot('L',x+(late?.21:.30),z-(late?.08:.20),.45,0,plant)
  foot('R',x-(late?.23:.31),z+.13,.24,late?.25:0,plant)
  P.hip=mixA(P.hip,[x,late?.88:.78,z],plant)
  return
 }
 if(key==='pull'){
  foot('L',.25,grip.z-.19,1.41,0,plant)
  foot('R',-.23,grip.z+.27,1.14,.72*heel,plant)
  P.RK=mixA(P.RK,[.80,.02,.40],plant)
  return
 }
 if(key==='loft')return
 const across=key==='cover'||key==='off'
 const short=key==='flick'
 const x=short?.24:.43,z=clamp(grip.z-(across?.28:.46),-.42,.38)
 foot('L',x,z,key==='on'?1.04:.65,0,plant)
 foot('R',short?-.23:-.38,z+(across?-.23:.07),.56,heel*(short?.32:.75),plant)
 P.LK=mixA(P.LK,[.85,.04,.54],plant)
}
