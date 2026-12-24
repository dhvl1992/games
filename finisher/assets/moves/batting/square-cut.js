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
 knees:[[24,23],[24,18],[35,14],[42,9]],low:[[44,34],[46,28]],
 start:-.540,lift:-.420,top:-.250,plant:-.130,heelUp:.060,finish:.310,hold:.930,
 step:{by:[-.210,.080],from:-.540,to:-.330},near:true,sweet:[-.100,.940,.085],tipSpeed:25.5,
 // How far across he may go: never so far that the arms have no room.
 room:[-.02,1.02],stretch:.115,chestLead:.70,look:[.42,.35],
 pelvis:[[.035,.906,-.319],[-.040,.900,-.300],[.050,.880,-.320],[.080,.890,-.320]],
 neck:[[.014,.262],[.030,.120],[.090,.205],[.110,.090]],
 hips:[2.369,-6,6,20],chest:[9.693,-28,2,40],
 tilt:[5.527,0,-4,-2],
 front:[[.19,-.22,0,15],[.280,-.270,.02,30],[.270,-.270,0,38],[.270,-.270,0,38]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 lead:[[.4,-.5,.3],[.5,-.6,-.1],[.5,-.6,-.3],[.3,-.5,-.8]],
 trail:[[-1,-.3,-.3],[-.9,-.5,.1],[-.5,-.9,.1],[.2,-.9,.5]],
 from:[.25,1.36,-.90],hit:[-.67,-.21,.71],
 track:[
  [-.250,[ .00,1.12,-.02],[-.50,.84,-.05],[.10,.10,1]],
  [-.070,[ .20,1.10, .07],[-.85,.35,-.28],[.05,-.15,1]],
  [ .070,[ .41,1.06, .08],[ .58,-.21,.79],[.25,-.96,-.20]],
  [ .128,[ .50,1.25, .04],[ .62,.55,.45],[.62,-.78,.05]],
  [ .195,[ .53,1.38,-.05],[-.05,.97,.05],[1,-.05,.05]],
  [ .310,[ .44,1.46,-.20],[-.35,.62,-.70],[.90,.40,-.10]]]
}
// Room between him and the ball: arms nearly straight, less for a low one.
const makeRoom=(D,y)=>D.stretch*smooth(.72,1.02,y)
// Gloves further towards the bowler: the body goes with them.
const bodyAlong=x=>clamp((x-.35)*.9,0,.20)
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
  const out=[],rise=s.grip.y-1.07,forward=s.ball.x-D.sweet[0]+bodyAlong(s.grip.x),reach=makeRoom(D,s.ball.y),across=clamp(s.grip.z-.124-reach,...D.room)+reach
  const add=(at,h,d,n)=>out.push([at,[...h.toArray(),...d.toArray(),...n.toArray()]])
  add(0,s.grip,s.d,s.n)
  for(const side of [-1,1]){
   const {hand,d,n}=strikeAt(s,side*.014)
   add(side*.014,hand,d,n)
   const marks=D.track.filter(r=>r[0]*side>0).sort((a,b)=>side*(a[0]-b[0]))
   for(const [at,h,dir,face] of marks){
    // To a ball at the chest the blade comes down flatter, clear of the helmet.
    const flat=at<0&&at>-.1?max(0,rise):0
    const next=new V(dir[0],dir[1]-.75*flat,dir[2]+.65*flat).normalize()
    const look=new V(...face);look.addScaledVector(next,-look.dot(next)).normalize()
    const w=side<0?1-smooth(-.07,-.25,at):1-smooth(.06,.30,at)*.7
    add(at,new V(h[0]+forward,h[1]+rise*w,h[2]+across),next,look)
   }
  }
  return out.sort((a,b)=>a[0]-b[0])
 })()
 const r=flow(rows,t)
 const hand=new V(...r.slice(0,3)),d=new V(...r.slice(3,6)).normalize(),n=new V(...r.slice(6))
 n.addScaledVector(d,-n.dot(d)).normalize()
 if(t<D.top)liftBat(D,t,stance,hand,d,n)
 return {hand,d,n}
}
