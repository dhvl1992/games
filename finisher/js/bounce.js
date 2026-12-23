"use strict"
// ---------- how a cricket ball bounces, slides and rolls ----------
// A solid ball of 156 g and 72 mm. The numbers come from measurements, see BALL-PHYSICS.md.
// up:    how much of its falling speed it gets back, measured at a fall of 6.3 m/s. A harder fall gives back a smaller part.
// rub:   sliding friction. It slows the ball and turns it over at the same time.
// soft:  what the grass and the soil swallow on top of that.
const grassUp=()=>(slippery()?.39:.447),fallTest=6.3
const grass=()=>({up:grassUp(),rub:slippery()?.40:.51,soft:.30})
const clay=()=>{const g=pitches[surfaceType];return {up:g.bounce-.10,rub:g.rub,soft:.04}}
// The old table says how fast each pitch is for a normal fast ball. From that follows its friction, and with it every other ball.
for(const g of pitches)g.rub=clamp((1-g.skid)*35/((1+g.bounce)*7.6),.25,.80)
const springy=(up,fall)=>up*clamp(Math.pow(max(.3,fall)/fallTest,-.15),.70,1.16)
// v: speed of the ball.   turn: how fast its skin moves because it spins (x and z). A ball that rolls has turn = v.
function bounceBall(v,turn,on){
 const fall=-v.y,up=springy(on.up,fall),push=(1+up)*fall
 const sx=v.x-turn.x,sz=v.z-turn.z,slide=hypot(sx,sz)
 if(slide>1e-6){
  // It slides until the friction has turned it over. Then it grips, and more friction cannot slow it: a solid ball keeps 5/7 of its speed.
  const j=min(on.rub*push,slide*(2/7)*1.1)/slide
  v.x-=sx*j;v.z-=sz*j;turn.x+=sx*j*2.5;turn.z+=sz*j*2.5
 }
 const flat=hypot(v.x,v.z)
 if(flat>1e-6){const k=1-min(on.soft*push/flat,.24);v.x*=k;v.z*=k}
 v.y=up*fall
}
// On the ground. First it still slides a little, then it rolls. Grass takes about 1.3 m/s from it every second, and the air takes more when it is fast.
function rollBall(v,turn,on,h){
 const sx=v.x-turn.x,sz=v.z-turn.z,slide=hypot(sx,sz)
 if(slide>.25){const j=min(on.rub*gravity*h,slide*2/7)/slide;v.x-=sx*j;v.z-=sz*j;turn.x+=sx*j*2.5;turn.z+=sz*j*2.5}
 const u=hypot(v.x,v.z),k=max(0,1-(skies[weather].roll+.0081*u*u)*h/max(.01,u))
 v.x*=k;v.z*=k;if(slide<=.25){turn.x=v.x;turn.z=v.z}
}
// ---------- after the result is known the ball goes on ----------
// Over the rope: it bounces on, hits the boards and comes to rest, or drops among the people.   Off the stumps: it hops on behind them.
const boardAt=73.2,boardTop=1.05
function goOn(from,speed,turn,rolling,seconds){
 const v=from.clone(),u=speed.clone(),w={...turn},way=[v.clone()],on=grass()
 for(let i=0;i<seconds/dt;i++){
  if(rolling)rollBall(u,w,on,dt);else{u.multiplyScalar(1-.0081*u.length()*dt);u.y-=gravity*dt}
  const was=hypot(v.x,v.z);v.addScaledVector(u,dt);let r=hypot(v.x,v.z)
  if(was<boardAt-radius&&r>=boardAt-radius&&v.y<boardTop){
   const nx=v.x/r,nz=v.z/r,out=u.x*nx+u.z*nz,k=(boardAt-radius-.002)/r;v.x*=k;v.z*=k// cloth and boards give little back
   u.x=(u.x-out*nx)*.7-out*nx*.28;u.z=(u.z-out*nz)*.7-out*nz*.28;w.x=w.z=0;r=boardAt-radius
  }
  if(venue===1&&r>77&&v.y<1.4+(r-77)*.62){way.gone=true;break}// into the stand
  if(v.y<=radius&&!rolling){v.y=radius;bounceBall(u,w,on);if(u.y<.32){rolling=true;u.y=0}}
  way.push(v.clone())
 }
 return way
}
// Where it is "t" seconds after the end of the play. False: it is gone in the crowd.
function beyondAt(s,t,out){
 const b=s.beyond,f=max(0,t)/dt,i=min(floor(f),b.length-1),j=min(i+1,b.length-1)
 out.lerpVectors(b[i],b[j],min(1,f-i));return !(b.gone&&f>=b.length-1)
}
