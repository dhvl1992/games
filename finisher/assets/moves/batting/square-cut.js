"use strict"
// Square cut. The joints were read from photographs at both ends and turned
// into metres with the length of the leg. He goes back and makes room, meets
// the ball late beside his back hip with the bat pointing back and out, and
// the blade whips round through point and over the front shoulder.
// Body as in straight.js. The bat does not swing in one plane, so it follows
// its own rows: [seconds, gloves (x from the ball, y, z from the body), blade, face].
// The face looks to the off side until the ball. Then the wrists roll over and it
// looks at the ground, and as the back hand comes through the bat goes up and the
// face looks at the bowler.
const squareCut={
 knees:[[24,23],[38,34],[26,31],[40,14]],low:[[44,34],[46,28]],
 start:-.540,lift:-.400,top:-.150,plant:-.075,heelUp:.060,finish:.310,hold:.930,
 // The back foot goes well back and across, towards the ball. The weight and the
 // shoulders wind up over it, the bat round behind him to the leg side (top).
 // Then the hips let go first and it all comes back like a rubber band.
 step:{by:[-.250,.150],from:-.540,to:-.300},near:true,meet:-.380,sweet:[-.180,.940,.085],tipSpeed:25.5,
 // How far across he may go: never so far that the arms have no room.
 room:[-.16,1.08],stretch:.135,chestLead:.70,look:[.42,.35],
 pelvis:[[.035,.906,-.319],[-.190,.860,-.250],[-.110,.860,-.250],[.030,.890,-.260]],
 neck:[[.014,.262],[-.030,.250],[.005,.160],[.110,.050]],
 hips:[2.369,-12,12,24],chest:[9.693,-30,30,44],
 tilt:[5.527,0,-12,-6],
 front:[[.19,-.22,0,15],[.235,-.220,.02,26],[.250,-.220,0,36],[.250,-.220,0,36]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 lead:[[.4,-.5,.3],[.5,-.6,-.4],[.7,.15,-.5],[.5,-.3,-.7]],
 trail:[[-1,-.3,-.3],[-1,.1,.3],[-.5,-.9,.1],[.2,-.9,.5]],
 // late: the slope the blade already has for this ball just before it (height and direction at a normal ball, and how strongly).
 late:[-.22,1.2,-.85],
 from:[.25,1.36,-.90],hit:[-.67,-.21,.71],
 track:[
  [-.290,[-.16,1.10, .08],[-.45,.88,-.10],[-.10,.05,1]],
  [-.145,[-.18,1.14, .04],[-.62,.74,-.30],[-.50,-.25,.83]],
  [-.049,[ .05,1.15, .03],[-.82,.46, .18],[-.02,-.48,.88]],
  [ .070,[ .39,1.07, .15],[ .58,-.21,.79],[.25,-.96,-.20]],
  [ .128,[ .46,1.23, .11],[ .62,.55,.45],[.62,-.78,.05]],
  [ .195,[ .50,1.36, .02],[-.05,.97,.05],[1,-.05,.05]],
  [ .310,[ .44,1.46,-.20],[-.35,.62,-.70],[.90,.40,-.10]]]
}
// Room between him and the ball: arms nearly straight, less for a low one. Inside-out he
// makes room for every ball (apart).
const makeRoom=(D,y)=>D.apart?D.apart(y):D.stretch*smooth(.72,1.02,y)
// Slanted out to the ball, the gloves are to leg of it. The body goes part of the way with them.
const bodyAcross=(D,ball,grip)=>D.follow?D.follow*(ball-grip-.10)-(D.leg||0):0
// He stays further behind a ball that climbs, so his arms can straighten.
const stayBack=(D,y)=>(D.back||0)*smooth(.28,.60,y)
// Gloves further towards the bowler: the body goes with them.
const bodyAlong=(D,x,y)=>D.along?clamp(D.along(x,y),-.22,.26):D.follow?clamp((x+.34)*.75,-.15,.25):clamp((x-.44)*.95,0,.22)
// Like track, but it does not slow down at every row: one whip, not five stops.
function flow(rows,t){
 const n=rows.length
 if(t<=rows[0][0])return rows[0][1].slice()
 if(t>=rows[n-1][0])return rows[n-1][1].slice()
 let i=0;while(t>rows[i+1][0])i++
 const slope=(a,b,k)=>(rows[b][1][k]-rows[a][1][k])/(rows[b][0]-rows[a][0])
 const speed=(j,k)=>{
  if(!j||j===n-1)return 0
  const h0=rows[j][0]-rows[j-1][0],h1=rows[j+1][0]-rows[j][0]
  return (slope(j-1,j,k)*h1+slope(j,j+1,k)*h0)/(h0+h1)
 }
 const h=rows[i+1][0]-rows[i][0],u=(t-rows[i][0])/h,u2=u*u,u3=u2*u
 return rows[i][1].map((x,k)=>(2*u3-3*u2+1)*x+(u3-2*u2+u)*h*speed(i,k)+(3*u2-2*u3)*rows[i+1][1][k]+(u3-u2)*h*speed(i+1,k))
}
// The bat along its own rows, meeting the ball exactly as the strike planned it.
function trackSwing(D,sw,t,stance){
 const s=sw.strike
 if(abs(t)<=.006)return strikeAt(s,t)
 const rows=sw.path??=(()=>{
  const out=[],rise=s.grip.y-(D.level??1.07),forward=s.ball.x-D.sweet[0]-stayBack(D,s.ball.y)+bodyAlong(D,s.grip.x-s.ball.x,s.ball.y),reach=makeRoom(D,s.ball.y),across=clamp(s.grip.z-.124+bodyAcross(D,s.ball.z,s.grip.z)-reach,...D.room)+reach
  const add=(at,h,d,n)=>out.push([at,[...h.toArray(),...d.toArray(),...n.toArray()]])
  add(0,s.grip,s.d,s.n)
  for(const side of [-1,1]){
   const {hand,d,n}=strikeAt(s,side*(side<0&&D.pin||.014))
   add(side*(side<0&&D.pin||.014),hand,d,n)
   const marks=D.track.filter(r=>r[0]*side>0).sort((a,b)=>side*(a[0]-b[0]))
   for(const [at,h,dir,face] of marks){
    // To a ball at the chest the blade comes down flatter, clear of the helmet.
    const flat=D.stretch&&at<0&&at>-.1?max(0,rise):0
    const low=D.gloves&&at>0&&at<.1?max(dir[1],s.d.y-.08):dir[1]// a level bat does not dip after the ball
    // late: just before the ball the blade already has the slope that this ball needs, higher balls a flatter one.
    const late=D.late&&at<0&&at>-.05?(s.d.y-D.late[0])*D.late[1]:0
    const next=new V(dir[0]+(D.late&&at<0&&at>-.05?(s.d.x-(D.late[2]??.55))*D.late[1]*.5:0),low+late-.75*flat,dir[2]+.65*flat).normalize()
    const look=new V(...face);look.addScaledVector(next,-look.dot(next)).normalize()
    const w=side<0?1-smooth(-.06,-.14,at):1-smooth(.06,.30,at)*.7
    add(at,new V(h[0]+forward,side<0?min(h[1]+rise*w,max(h[1],D.cap||9)):h[1]+rise*w,h[2]+across+.35*flat),next,look)
   }
  }
  return out.sort((a,b)=>a[0]-b[0])
 })()
 const r=flow(rows,t)
 const hand=new V(...r.slice(0,3)),d=new V(...r.slice(3,6)).normalize(),n=new V(...r.slice(6))
 n.addScaledVector(d,-n.dot(d)).normalize()
 if(t<rows[0][0])liftBat({start:D.start,top:rows[0][0]},t,stance,hand,d,n)
 return {hand,d,n}
}
