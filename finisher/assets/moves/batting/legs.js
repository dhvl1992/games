"use strict"
// ---------- the batter's legs ----------
// The video gives where the feet go and when. It has no depth, so it cannot give a knee.
// Here the knees come from rules, and the height of the hips follows from the knees:
//   each foot on its place + how far each knee is bent  ->  there is only one place left for the hips.
// Right-hander: LF is the front foot, RF the back foot.
const THIGH=.421,SHIN=.431
// How long a leg is, from the hip socket to the ankle, when the knee is bent this much (degrees).
const legLength=bend=>sqrt(THIGH*THIGH+SHIN*SHIN+2*THIGH*SHIN*cos(bend*rad))
// Knees in degrees [front, back], and how far the back heel comes off the ground (m): while he loads, at the ball, at the finish.
const drive=[[26,18,.02],[31,16,.075],[24,14,.10]],behind=[[20,24,0],[18,21,.01],[16,18,.02]]
const kneeBook={
 cover:drive,straight:drive,on:drive,loft:[[26,18,.02],[31,16,.075],[22,14,.11]],inside:drive,
 flick:[[24,20,.01],[26,18,.04],[20,16,.06]],pickup:[[24,20,.01],[26,18,.05],[20,16,.09]],
 defend:[[27,18,.03],[33,17,.08],[32,17,.08]],
 punch:behind,block:behind,ramp:[[24,26,0],[25,24,0],[20,20,.02]],
 cut:[[22,26,0],[22,24,.01],[18,20,.03]],late:[[20,26,0],[20,24,.02],[18,20,.02]],
 pull:[[20,24,.01],[18,22,.03],[15,18,.08]],hook:[[18,22,.01],[16,18,.03],[14,17,.07]]
}
// The three moments, joined without corners: loaded at -.20 s, the ball at 0, finished at +.45 s.
function kneesAt(shot,t){
 const [a,b,c]=kneeBook[shot]||drive,k=smooth(-.24,-.05,t),q=smooth(.04,.48,t)
 return a.map((v,i)=>lerp(lerp(v,b[i],k),c[i],q))
}
// The knee goes where the toes point.
const kneeOver=(yaw,out)=>[sin(yaw)+out,.05,cos(yaw)]
// Put the hips on the two legs.  knees: [front, back] in degrees.  P.hip says only how far to the side he would like to be.
function standOn(P,knees,low=0){
 const Q=turnBy(new Q4(),P.hipR),socket=k=>Jv['th'+k].clone().sub(Jv.hips).applyQuaternion(Q)
 const wish=new V(...P.hip),a=new V(...P.LF).sub(socket('L')),b=new V(...P.RF).sub(socket('R'))
 const LF=legLength(knees[0]),LB=legLength(knees[1]),line=a.clone().sub(b),far=max(.05,line.length()),u=line.divideScalar(far)
 const side=new V(-u.z,0,u.x).normalize(),up=side.clone().cross(u);if(up.y<0)up.negate()
 // Where the two legs meet: a circle about the line between the feet. He stands at the top of it, a little to one side.
 const s=(far*far+LB*LB-LF*LF)/(2*far),r=sqrt(max(.16,LB*LB-s*s)),c=b.clone().addScaledVector(u,s)
 const over=clamp(wish.clone().sub(c).dot(side),-.13,.13)
 const hip=c.addScaledVector(side,over).addScaledVector(up,sqrt(r*r-over*over))
 P.hip=low?mixA(hip.toArray(),P.hip,low):hip.toArray()
 return P
}
// He stands on the back leg alone and the front knee comes up. On one leg the hips must
// be over that foot, so they go there first. The front foot is measured from the hips.
function kneeUp(P,knees){
 const {by,foot,toe,over}=P.kick||{by:0};if(!by)return
 const S=Jv.thR.clone().sub(Jv.hips).applyQuaternion(turnBy(new Q4(),P.hipR)),leg=legLength(knees[1])
 const x=lerp(P.hip[0],P.RF[0]+over[0],by),z=lerp(P.hip[2],P.RF[2]+over[1],by)
 P.hip=[x,P.RF[1]-S.y+sqrt(max(.16,leg*leg-(x+S.x-P.RF[0])**2-(z+S.z-P.RF[2])**2)),z]
 P.LF=mixA(P.LF,[x+foot[0],foot[1],z+foot[2]],by)
 P.LA=[lerp(P.LA[0],toe,by),P.LA[1]]
}
// A stride longer than his legs allow: the back foot comes along.
function strideLimit(P,most=.80){
 const x=P.LF[0]-P.RF[0],z=P.LF[2]-P.RF[2],l=hypot(x,z);if(l<=most)return
 const k=1-most/l;P.RF=[P.RF[0]+x*k,P.RF[1],P.RF[2]+z*k]
}
// On the move the leg left behind is too long for the hips to stay level: its heel comes up.
function heelUp(P){
 const Q=turnBy(new Q4(),P.hipR),most=legLength(10)
 for(const [F,A,k] of [['LF','LA','L'],['RF','RA','R']]){
  const S=Jv['th'+k].clone().sub(Jv.hips).applyQuaternion(Q).add(new V(...P.hip)),h=hypot(S.x-P[F][0],S.z-P[F][2]);if(h>=most)continue
  const y=S.y-sqrt(most*most-h*h);if(y>P[F][1]){P[A]=[P[A][0]+(y-P[F][1])*4,P[A][1]];P[F]=[P[F][0],y,P[F][2]]}
 }
}
