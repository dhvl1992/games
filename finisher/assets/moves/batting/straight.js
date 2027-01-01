"use strict"
// Straight drive only, from batting_shots.json. Canonical right-handed
// coordinates in metres. The rig mirrors the final pose once.
// Rows are setup, top, contact and held finish. Rotations are in degrees.
// The held pose follows the later front-view reference. The head goes
// beside the bat and the front foot opens before it takes the weight.
const straightDrive={
 knees:[[24,23],[28,25],[34,17],[57,33]],
 start:-.440,lift:-.415,top:-.205,plant:-.100,heelUp:.100,finish:.230,hold:.930,
 sweet:[.942,.320,.085],tipSpeed:19.2,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.371,.832,-.336],[.419,.865,-.270]],
 neck:[[.014,.262],[.224,.186],[.359,.135],[.154,.27]],
 hips:[2.369,9.916,31.296,45.081],chest:[9.693,-16.678,48,65],
 tilt:[5.527,14.181,-15.019,-26],
 front:[[.19,-.22,0,15],[.60,-.105,.03,57],[.69,-.085,0,86],[.69,-.085,0,86]],
 // Rear shoe rolls continuously from the top through contact.
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.26,71],
 lead:[[.4,-.5,.3],[.8,-.4,.5],[.8,.8,.3],[.70,1.6,-.25]],
 // Seen from the side the front arm is an L: the blade, the grip and the forearm are one nearly straight line, and the elbow is the corner that pulls it.
 // The elbow goes down a little, then forward, then up to the shoulder at the ball.
 bend:[[-.44,[.4,-.5,.3]],[-.205,[.8,-.4,.5]],[-.13,[1,.1,.3]],[-.06,[.8,-.1,.1]],[0,[.8,.4,-.1]],[.07,[.3,1,.3]],[.15,[.5,1.2,.3]],[.25,[.70,1.6,-.25]]],high:-.10,
 // cock: the angle in degrees between the blade and the forearm. lag: how long the blade waits behind the hands. upright: the front shin at the ball.
 // inside: how much closer to the body the hands pass at the ball (metres), so that the elbow, the grip and the toe of the bat are one line for the bowler.
 // free: when the elbow may leave that line, near the finish. lean: how much it leans away from the face until then.
 // around: how far the hands swing out after the ball. headAway: how soon the head is beside the bat, so that the straight arm does not touch the helmet (seconds).
 // reach: how far the hands push out to the bowler after the ball (metres). settle: less lets the bat rise more slowly. So from the side the grip stays a touch in front of the line.
 cock:[[-.205,[123]],[-.14,[165]],[-.05,[162]],[0,[175]],[.1,[165]]],lag:1.45,upright:.05,inside:.04,free:[.12,.25],lean:.25,around:-.14,headAway:.08,reach:.15,settle:3.4,
 trail:[[-1,-.3,-.3],[-1,.2,0],[-.5,-1,.3],[.2,-1,.4]],
 topHand:[.082,1.227,.077],finishHand:[.975,1.35,-.041],
 raised:[-.252,.966,.05],down:[-.995,0,.10],hit:[-.072,-.97,.24],
 through:[.277,-.961,.02],end:[.59,-.81,-.008]
}
// A cover drive or an on drive is the same drive, aimed elsewhere. So the whole man is worked
// out as if he drives straight, about the back foot, and then turned by
// strike.turn: plus to the off side, minus to leg, nought for the straight drive.
const drivePivot=[-.19,.11]
const drives={get straight(){return straightDrive},get cover(){return coverDrive},get on(){return onDrive},get defend(){return forwardDefence},get block(){return backDefence},get cut(){return squareCut},get pull(){return pullShot},get flick(){return flickShot},get pickup(){return pickupShot},get loft(){return loftedDrive},get punch(){return punchShot},get hook(){return hookShot},get late(){return lateCut},get inside(){return insideOut},get slog(){return slogSweep},get sweep(){return placedSweep},get paddle(){return paddleSweep},get ramp(){return reverseRamp}}
function driveAxes(a){
 const c=cos(a),s=sin(a),[ox,oz]=drivePivot
 const into=v=>[v[0]*c+v[2]*s,v[1],v[2]*c-v[0]*s],out=v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c]
 const move=(f,v)=>{const q=f([v[0]-ox,v[1],v[2]-oz]);return [q[0]+ox,q[1],q[2]+oz]}
 return {into,out,at:v=>move(into,v),back:v=>move(out,v)}
}
function drivePhase(D,t){
 t=min(t,D.hold)
 const i=t<D.top?0:t<0?1:2
 const u=i===0?clamp((t-D.start)/(D.top-D.start)):i===1?clamp(1-t/D.top):clamp(t/D.finish)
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
function driveBody(D,P,t,strike,step){
 const {i,u,mix,turn}=drivePhase(D,t)
 const aim=driveAxes(strike.turn),grip=aim.at(strike.grip.toArray()),ball=aim.at(strike.ball.toArray()),move=aim.into(step)
 const across=D.room?clamp(grip[2]-.124+bodyAcross(D,ball[2],grip[2])-makeRoom(D,ball[1]),...D.room):grip[2]-.124+(D.close?lerp(...D.close,smooth(.14,.36,ball[1])):0)+(D.inside||0)
 const forward=ball[0]-(D.toes?backReach(ball[1]):D.sweet[0])-stayBack(D,ball[1])+(D.track?bodyAlong(D,grip[0]-ball[0],ball[1]):0)
 const shift=smooth(D.start,D.top,t)
 const hip=mix(D.pelvis,i===1?u**1.15:ease(u))
 hip[0]+=forward*shift-.022*shift
 hip[1]-=.021*shift
 hip[1]+=(D.kneel?clamp((grip[1]-D.level)*.5,-.01,.05)+(D.kneel.rise||0)*smooth(.60,1.10,ball[1]):clamp((grip[1]-.937)*(D.rise?.52+D.rise*2:.52),-.09,.055+(D.rise||0)))*shift
 hip[2]+=.33+(across-.33)*shift
 // Like the main leg solver, apply a reach adjustment to the whole base.
 const dx=clamp(move[0],-.06,.06)*shift,dz=clamp(move[2],-.06,.06)*shift
 hip[0]+=dx
 hip[2]+=dz
 const yaw=turn(D.hips,1.1,.8),chest=turn(D.chest,1.3,D.chestLead||.60)
 let [x,z]=mix(D.neck,i===1?u**1.35:ease(u))
 // The head goes beside the bat early, while the chest stays forward over the ball.
 if(D.headAway&&i===2)z=mix(D.neck,ease(clamp(t/D.headAway)))[1]
 // The game has three spine links. Share lean between pelvis and trunk.
 const lean=Math.asin(hypot(x,z)/.52)*(1-(D.tall?.25*smooth(.50,.72,ball[1])*smooth(D.top,0,t):0)),side=Math.atan2(x,z)-yaw
 P.hip=hip
 // The knee is already bent on landing. Load the front leg during
 // the downswing, then let the remaining movement settle into the hold.
 // To a ball that climbs he stands taller.
 const tall=D.tall?smooth(.50,.72,ball[1]):0,down=D.low?1-smooth(.35,.85,ball[1]):0
 const bent=i=>tall?mixA(D.knees[i],D.tall[i-2],tall):down?mixA(D.knees[i],D.low[i-2],down):D.knees[i]
 const load=smooth(D.dead?D.lift:D.plant,D.dead?-.04:0,t)
 const follow=smooth(0,D.finish,t)
 if(t<(D.dead?D.lift:D.plant))P.knees=mixA(D.knees[0],D.knees[1],shift)
 else if(t<0)P.knees=mixA(D.knees[1],bent(2),load)
 else P.knees=mixA(bent(2),bent(3),follow)
 // Keep the pelvis more level at impact. Giving this part of the lean to
 // the trunk lets standOn carry the hips forward over the planted shoe.
 const flex=lean*sin(side)*.72*smooth(D.top,0,t)*(1-follow)
 P.hipR=[lean*cos(side)*.66,yaw,-lean*sin(side)*.88+flex]
 P.spine=[lean*.40,clamp(chest-yaw,-35*rad,35*rad),-turn(D.tilt,1)*.85-flex]
 const advance=t<D.top?smooth(D.lift,D.top,t):smooth(D.top,D.plant,t)
 const front=t<D.top?mixA(D.front[0],D.front[1],advance):mixA(D.front[1],D.front[2],advance)
 const roll=smooth(D.top,D.heelUp,t)
 const rear=mixA(D.rearStart,D.rearEnd,roll)
 for(const [leg,[x,z,rise,angle]] of [['L',front],['R',rear]]){
  const yaw=angle*rad,pitch=Math.atan2(rise,.155)
  const lift=leg==='L'&&t<D.top?.048*sin(PI*advance):0
  if(leg==='R'&&D.step){
   // Back and across: a short step off the ground, then flat.
   const q=clamp((t-D.step.from)/(D.step.to-D.step.from)),k=ease(q)
   P.RF=[D.rearStart[0]+(D.step.rear||D.step.by)[0]*k+forward*shift,.085+.045*sin(PI*q),D.rearStart[1]+(D.step.rear||D.step.by)[1]*k+.33+(across-.33)*shift]
  }else if(leg==='R'){
   // Rotate about the tip of the sole. Changing just ankle height makes
   // the back shoe float. This point is 17.2 cm ahead of the ankle.
   const reach=.172*cos(pitch)-.085*sin(pitch)
   const toeX=D.rearStart[0]+.073+.172*sin(D.rearStart[3]*rad)
   const toeZ=D.rearStart[1]+.172*cos(D.rearStart[3]*rad)
   P.RF=[toeX-reach*sin(yaw)+forward*shift,.085*cos(pitch)+.172*sin(pitch),toeZ-reach*cos(yaw)+.33+(across-.33)*shift]
  }else P.LF=[x+forward*shift,.085+rise+lift,z+.33+(across-.33)*shift]
  P[leg+'F'][0]+=dx
  P[leg+'F'][2]+=dz
  P[leg+'A']=[pitch,yaw]
  // Some strides land on the heel and then the sole comes down.
  if(leg==='L'&&D.heelFirst){
   const up=D.heelFirst*smooth(D.lift,D.top,t)*(1-smooth(D.top,D.plant,t))
   P.LA[0]-=up;P.LF[1]+=.055*sin(up)+.085*(cos(up)-1)
  }
  // Follow the planted foot while keeping the bent knee inside the bat path.
  P[leg+'K']=[sin(yaw),.15,cos(yaw)-(leg==='L'?.16*follow-(D.upright||0)*load*(1-follow):0)]
 }
 if(D.toes){
  // Up on both toes. The soles turn about the toe, so the shoes do not slide.
  const up=D.toes*climb(ball[1])*smooth(D.top,-.04,t),pitch=Math.asin(up/.172),slip=.172*(1-cos(pitch))+.085*sin(pitch)
  for(const k of ['L','R']){
   const yaw=P[k+'A'][1]
   P[k+'F']=[P[k+'F'][0]+slip*sin(yaw),P[k+'F'][1]+up-.085*(1-cos(pitch)),P[k+'F'][2]+slip*cos(yaw)]
   P[k+'A']=[P[k+'A'][0]+pitch,yaw]
  }
 }
 if(D.swivel){
  // The back foot turns about its toe and the front foot about its heel.
  const w=D.swivel,k=smooth(w.from,w.to,t),after=smooth(0,w.to,t)
  const y0=P.RA[1],y1=lerp(y0,w.back*rad,w.turned==null?k:smooth(w.from,w.turned,t)),up=w.heel*(w.lifted==null?k:smooth(w.from,w.lifted,t)),reach=.172*cos(up)-.085*sin(up)
  P.RF=[P.RF[0]+.172*sin(y0)-reach*sin(y1),P.RF[1]+.085*(cos(up)-1)+.172*sin(up),P.RF[2]+.172*cos(y0)-reach*cos(y1)]
  if(w.drag){const q=smooth(.06,w.to,t);P.RF=[P.RF[0]+w.drag[0]*q,P.RF[1],P.RF[2]+w.drag[1]*q]}
  P.RA=[up,y1]
  P.RK=[sin(y1),.15,cos(y1)]
  const f1=lerp(P.LA[1],w.front*rad,after),toe=w.toe*after
  P.LF=[P.LF[0]+w.open[0]*after,P.LF[1]+.055*sin(toe)+.085*(cos(toe)-1)+(w.hop??.03)*sin(PI*after),P.LF[2]+w.open[1]*after]
  P.LA=[P.LA[0]-toe,f1]
  // A knee pushed out to leg over its foot, to clear the way for the bat.
  const knee=f1+(w.splay||0)*rad*smooth(D.lift,D.plant,t)
  P.LK=[sin(knee),.15,cos(knee)]
 }
 if(D.kneel){
  // Down on one knee, nearly always the back one: it points at the ground in front of its own foot, and the
  // hips come from the table, because they no longer stand on two legs.
  const down=smooth(D.kneel.from,D.kneel.to,t)
  P.low=down
  if(D.kneel.leg==='L'){
   // The front knee instead. The shoe turns on its toe, which stays where it is.
   const y0=P.LA[1],y1=lerp(y0,D.kneel.turn*rad,down),up=D.kneel.pitch*down,reach=.172*cos(up)-.085*sin(up)
   P.LF=[P.LF[0]+.172*sin(y0)-reach*sin(y1),P.LF[1]+.085*(cos(up)-1)+.172*sin(up),P.LF[2]+.172*cos(y0)-reach*cos(y1)]
   P.LA=[up,y1]
   P.LK=mixA(P.LK,D.kneel.pole,down)
  }else P.RK=mixA(P.RK,D.kneel.pole,down)
 }
 // How far the front foot is off the ground after the ball (legs.js, kneeUp).
 if(D.kick){const k=D.kick;P.kick={by:smooth(k.from,k.to,t)*(1-smooth(k.down,k.flat,t)),foot:k.foot,toe:k.toe,over:k.over}}
 // Turn him to the line of the stroke while the front foot goes there.
 const a=strike.turn*smooth(D.start,D.top,t)
 if(!a)return
 const line=driveAxes(a)
 for(const k of ['hip','LF','RF'])P[k]=line.back(P[k])
 for(const k of ['LK','RK'])P[k]=line.out(P[k])
 for(const k of ['hipR','LA','RA'])P[k][1]-=a
}
// From the stance to the top: one lift of the hands, the blade and the face.
function liftBat(D,t,from,hand,d,n){
 const lift=smooth(D.start,D.top,t)
 hand.lerp(new V(...from[0]),1-lift)
 const idle=new V(...from[1]).normalize(),face=new V(...from[2])
 const turn=new Q4().setFromUnitVectors(d,idle),start=n.clone().applyQuaternion(turn)
 const roll=Math.atan2(idle.dot(start.clone().cross(face)),start.dot(face))
 turn.slerp(new Q4(),lift)
 d.applyQuaternion(turn)
 n.applyQuaternion(turn).applyAxisAngle(d,roll*(1-lift))
}
// Follow the estimated arcs by angular distance. Each segment transports
// the face from impact so the blade never flips during the high backlift.
function driveSwing(D,sw,t,stance,C){
 if(D.dead||t<=.006||t>=.34)return batPath(D,sw,t,stance)
 return oneUnit(D,sw,t,stance,C)
}
// After the ball the shoulders, both arms and the bat go on together: the elbows and the
// wrists keep the shape they had at the ball while the arms rise. Only then do the wrists
// fold. So the bat waits on its own path: at first it turns no further than the arms have
// turned, and a little more, as its own speed at the ball dies in the wrists. It never stops.
const wrists=.22 // D.wrists: less for a shot whose bat ran away from the arms
function oneUnit(D,sw,t,stance,C){
 const s=sw.strike,[from,to]=D.together||[.020,.280],hold=1-smooth(from,to,t),loose=D.wrists||wrists,spinning=s.omega.dot(s.axis)
 // The hands start at once, a little ahead of the bat.
 const hand=batPath(D,sw,t+(D.ahead??.05)*smooth(.006,.07,t)*(1-smooth(.14,.34,t)),stance).hand
 if(!hold)return {...batPath(D,sw,t,stance),hand}
 const turned=sw.arm.angleTo(hand.clone().sub(C))+spinning*.006+loose*(1-Math.exp(-spinning*(t-.006)/loose))+(D.wrists?4:5.5)*(t-.006)
 // How far the blade has turned along its path, every 4 ms.
 const arc=sw.arc??=(()=>{let was=s.d,sum=0;return Array.from({length:87},(_,i)=>{const {d}=batPath(D,sw,i*.004,stance);sum+=was.angleTo(d);was=d;return sum})})()
 let i=0;while(i<86&&arc[i+1]<=turned)i++
 const a=min(t,.004*(i+(i<86?(turned-arc[i])/max(1e-6,arc[i+1]-arc[i]):0)))
 const {d,n}=batPath(D,sw,lerp(t,a,hold),stance)
 return {hand,d,n,hold:hold*smooth(.006,.022,t)}
}
function batPath(D,sw,t,stance){
 if(D.track)return trackSwing(D,sw,t,stance)
 const s=sw.strike
 if(abs(t)<=.006)return strikeAt(s,t)
 const aim=driveAxes(s.turn),vec=v=>new V(...aim.into(v.toArray())),spot=v=>new V(...aim.at(v.toArray()))
 const d0=vec(s.d),n0=vec(s.n),grip=spot(s.grip),ball=spot(s.ball)
 const from=[aim.at(stance[0]),aim.into(stance[1]),aim.into(stance[2])]
 const before=t<0
 // plane: the blade comes down along the pitch, not along the line of the stroke, so the bowler sees it end on.
 const along=v=>D.plane?aim.into(v):v
 const mid=before?new V(...along(D.down)).normalize():D.dead?d0.clone():new V(...D.through).normalize()
 const end=!before&&D.dead?d0.clone():new V(...(before?along(D.raised):D.stop?D.stop(s.turn):D.end)).normalize()
 const u=before?clamp(1-t/D.top):clamp(t/D.finish)
 const a=d0.angleTo(mid),b=mid.angleTo(end)
 const arc=(a+b)*(before?D.dead?1-ease(u):1-u**(D.lag||1.13):1-(1-u)**(D.settle||5))
 const first=between3(d0,mid,clamp(arc/max(a,.001)))
 const d=arc<=a?first.clone():between3(mid,end,clamp((arc-a)/max(b,.001)))
 const n=n0.clone().applyQuaternion(new Q4().setFromUnitVectors(d0,first))
 n.applyQuaternion(new Q4().setFromUnitVectors(first,d))
 const shift=v=>{const q=new V(...v);q.x+=ball.x-(D.toes?backReach(ball.y):D.sweet[0]);q.z+=grip.z-.124+(D.inside||0);return q}
 const hand=!before&&D.dead?grip.clone().add(new V(...D.dead)):shift(before?D.topHand:D.rest?D.rest(s.turn):D.finishHand)
 if(before){
  hand.lerp(grip,D.dead?ease(clamp(u*(D.early||1))):.9*ease(u)+.1*u)
  hand.z+=(D.tuck??.045)*sin(PI*u)**2
  if(D.dip)hand.y-=D.dip*sin(PI*u)**2
 }else{
  hand.lerp(grip,D.dead?1-ease(u):(1-u)**2)
  // Take the handle around the outside of the peak, then hold it still.
  // A dead bat has nowhere to go: it only gives a little.
  if(!D.dead){
   hand.z+=(D.around??.060)*sin(PI*u)**2+.045*ease(u)
   hand.x+=(D.reach??.036)*sin(PI*(D.reach?u**.8:u))**2
  }
 }
 if(t<D.top)liftBat(D,t,from,hand,d,n)
 if(abs(t)<.036){
  const q=strikeAt(s,t),w=1-smooth(.006,before?D.plane||.036:.018,abs(t))
  hand.lerp(spot(q.hand),w);d.lerp(vec(q.d),w).normalize();n.lerp(vec(q.n),w).normalize()
 }
 return {hand:new V(...aim.back(hand.toArray())),d:new V(...aim.out(d.toArray())),n:new V(...aim.out(n.toArray()))}
}
