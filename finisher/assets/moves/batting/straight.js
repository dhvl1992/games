"use strict"
// Straight drive only, from batting_shots.json. Canonical right-handed
// coordinates in metres. The rig mirrors the final pose once.
// Rows are setup, top, contact and held finish. Rotations are in degrees.
// The held pose follows the later front-view reference. The head goes
// beside the bat and the front foot opens before it takes the weight.
const straightDrive={
 start:-.440,lift:-.415,top:-.186,plant:-.100,heelUp:.100,finish:.230,hold:.930,
 sweet:[.942,.320,.085],tipSpeed:19.2,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.371,.832,-.336],[.419,.865,-.270]],
 neck:[[.014,.262],[.224,.186],[.359,.118],[.154,.27]],
 hips:[2.369,9.916,31.296,45.081],chest:[9.693,-16.678,48,65],
 tilt:[5.527,14.181,-15.019,-26],
 front:[[.19,-.22,0,15],[.60,-.105,.03,57],[.69,-.085,0,86],[.69,-.085,0,86]],
 // Rear shoe rolls continuously from the top through contact.
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.26,71],
 lead:[[.4,-.5,.3],[.8,-.4,.5],[.8,.8,.3],[.70,1.6,-.25]],
 trail:[[-1,-.3,-.3],[-1,.2,0],[-.5,-1,.3],[.2,-1,.4]],
 topHand:[.082,1.227,.077],finishHand:[.975,1.35,-.041],
 raised:[-.252,.966,.05],down:[-.995,0,.10],hit:[-.072,-.995,-.063],
 through:[.277,-.961,.02],end:[.59,-.81,-.008]
}
function drivePhase(t){
 t=min(t,straightDrive.hold)
 const i=t<straightDrive.top?0:t<0?1:2
 const u=i===0?clamp((t-straightDrive.start)/(straightDrive.top-straightDrive.start)):i===1?clamp(1-t/straightDrive.top):clamp(t/straightDrive.finish)
 const mix=(rows,k=ease(u))=>mixA(rows[i],rows[i+1],k)
 // Give the hips and then the chest a head start on the hands.
 // The shift vanishes at the top and at contact, preserving both poses.
 const turn=(rows,power,lead=0)=>{
  const v=i===1?(u+lead*u*(1-u))**power:u
  return lerp(rows[i],rows[i+1],ease(v))*rad
 }
 return {i,u,mix,turn}
}
// Fit the reference stance to the solved handle. Allow movement across
// the crease before planting. Keep both supports fixed through contact.
function driveBody(P,t,strike,move){
 const {i,u,mix,turn}=drivePhase(t)
 const across=strike.grip.z-.124
 const forward=strike.ball.x-straightDrive.sweet[0]
 const shift=smooth(straightDrive.start,straightDrive.top,t)
 const hip=mix(straightDrive.pelvis,i===1?u**1.15:ease(u))
 hip[0]+=forward*shift-.022*shift
 hip[1]-=.021*shift
 hip[1]+=clamp((strike.grip.y-.937)*.52,-.09,.055)*shift
 hip[2]+=.33+(across-.33)*shift
 // Like the main leg solver, apply a reach adjustment to the whole base.
 const dx=clamp(move[0],-.06,.06)*shift,dz=clamp(move[2],-.06,.06)*shift
 hip[0]+=dx
 hip[2]+=dz
 const yaw=turn(straightDrive.hips,1.1,.8),chest=turn(straightDrive.chest,1.3,.60)
 const [x,z]=mix(straightDrive.neck,i===1?u**1.35:ease(u))
 // The game has three spine links. Share lean between pelvis and trunk.
 const lean=Math.asin(hypot(x,z)/.52),side=Math.atan2(x,z)-yaw
 P.hip=hip
 // The knee is already bent on landing. Load the front leg during
 // the downswing, then let the remaining movement settle into the hold.
 const load=smooth(straightDrive.plant,0,t)
 const follow=smooth(0,straightDrive.finish,t)
 if(t<straightDrive.plant)P.knees=mixA([24,23],[28,25],shift)
 else if(t<0)P.knees=mixA([28,25],[34,17],load)
 else P.knees=mixA([34,17],[57,33],follow)
 // Keep the pelvis more level at impact. Giving this part of the lean to
 // the trunk lets standOn carry the hips forward over the planted shoe.
 const flex=lean*sin(side)*.72*smooth(straightDrive.top,0,t)*(1-follow)
 P.hipR=[lean*cos(side)*.66,yaw,-lean*sin(side)*.88+flex]
 P.spine=[lean*.40,clamp(chest-yaw,-35*rad,35*rad),-turn(straightDrive.tilt,1)*.85-flex]
 const advance=t<straightDrive.top?smooth(straightDrive.lift,straightDrive.top,t):smooth(straightDrive.top,straightDrive.plant,t)
 const front=t<straightDrive.top?mixA(straightDrive.front[0],straightDrive.front[1],advance):mixA(straightDrive.front[1],straightDrive.front[2],advance)
 const roll=smooth(straightDrive.top,straightDrive.heelUp,t)
 const rear=mixA(straightDrive.rearStart,straightDrive.rearEnd,roll)
 for(const [leg,[x,z,rise,angle]] of [['L',front],['R',rear]]){
  const yaw=angle*rad,pitch=Math.atan2(rise,.155)
  const lift=leg==='L'&&t<straightDrive.top?.048*sin(PI*advance):0
  if(leg==='R'){
   // Rotate about the tip of the sole. Changing just ankle height makes
   // the back shoe float. This point is 17.2 cm ahead of the ankle.
   const reach=.172*cos(pitch)-.085*sin(pitch)
   const toeX=straightDrive.rearStart[0]+.073+.172*sin(straightDrive.rearStart[3]*rad)
   const toeZ=straightDrive.rearStart[1]+.172*cos(straightDrive.rearStart[3]*rad)
   P.RF=[toeX-reach*sin(yaw)+forward*shift,.085*cos(pitch)+.172*sin(pitch),toeZ-reach*cos(yaw)+.33+(across-.33)*shift]
  }else P.LF=[x+forward*shift,.085+rise+lift,z+.33+(across-.33)*shift]
  P[leg+'F'][0]+=dx
  P[leg+'F'][2]+=dz
  P[leg+'A']=[pitch,yaw]
  // Follow the planted foot while keeping the bent knee inside the bat path.
  P[leg+'K']=[sin(yaw),.15,cos(yaw)-(leg==='L'?.16*follow:0)]
 }
}
// Follow the two estimated arcs by angular distance. Each segment transports
// the face from impact so the blade never flips during the high backlift.
function driveSwing(sw,t,from){
 const s=sw.strike
 if(abs(t)<=.006)return strikeAt(s,t)
 const before=t<0
 const mid=new V(...(before?straightDrive.down:straightDrive.through)).normalize()
 const end=new V(...(before?straightDrive.raised:straightDrive.end)).normalize()
 const u=before?clamp(1-t/straightDrive.top):clamp(t/straightDrive.finish)
 const a=s.d.angleTo(mid),b=mid.angleTo(end)
 const arc=(a+b)*(before?1-u**1.13:1-(1-u)**5)
 const first=between3(s.d,mid,clamp(arc/max(a,.001)))
 const d=arc<=a?first.clone():between3(mid,end,clamp((arc-a)/max(b,.001)))
 const n=s.n.clone().applyQuaternion(new Q4().setFromUnitVectors(s.d,first))
 n.applyQuaternion(new Q4().setFromUnitVectors(first,d))
 const hand=new V(...(before?straightDrive.topHand:straightDrive.finishHand))
 hand.x+=s.ball.x-straightDrive.sweet[0]
 hand.z+=s.grip.z-.124
 hand.lerp(s.grip,before?.9*ease(u)+.1*u:1-ease(u))
 if(before)hand.z+=.045*sin(PI*u)**2
 else{
  // Take the handle around the outside of the peak, then hold it still.
  hand.z+=.060*sin(PI*u)**2+.045*ease(u)
  hand.x+=.036*sin(PI*u)**2
 }
 if(t<straightDrive.top){
  const lift=smooth(straightDrive.start,straightDrive.top,t)
  hand.lerp(new V(...from[0]),1-lift)
  const idle=new V(...from[1]).normalize(),face=new V(...from[2])
  const turn=new Q4().setFromUnitVectors(d,idle),start=n.clone().applyQuaternion(turn)
  const roll=Math.atan2(idle.dot(start.clone().cross(face)),start.dot(face))
  turn.slerp(new Q4(),lift)
  d.applyQuaternion(turn)
  n.applyQuaternion(turn).applyAxisAngle(d,roll*(1-lift))
 }
 if(abs(t)<.036){
  const q=strikeAt(s,t),w=1-smooth(.006,before?.036:.018,abs(t))
  hand.lerp(q.hand,w);d.lerp(q.d,w).normalize();n.lerp(q.n,w).normalize()
 }
 return {hand,d,n}
}
