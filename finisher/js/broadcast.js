"use strict"
// Fit the lens to the subjects after evaluating the ball and the hands.
// Re-centre in camera space. Both axes respect the portrait score strip.
function framePlay(cam, points, minHeight=0){
 const [x,y,z,angle,,lens]=cam
 let lo=Infinity,hi=-Infinity
 for(const v of points){
  const delta=wrapA(Math.atan2(v.x-x,z-v.z)-angle)
  lo=min(lo,delta);hi=max(hi,delta)
 }
 const yaw1=angle+(lo+hi)/2
 let top=Infinity,bottom=-Infinity,wide=.0001,depth=Infinity
 for(const v of points){
  const dx=v.x-x,dz=z-v.z,d=max(.2,dx*sin(yaw1)+dz*cos(yaw1))
  depth=min(depth,d)
  wide=max(wide,abs(dx*cos(yaw1)-dz*sin(yaw1))/d)
  const slope=(y-v.y)/d
  top=min(top,slope);bottom=max(bottom,slope)
 }
 const f=min(lens,.38*W/H/wide,.59/max(.001,bottom-top),depth/max(.01,minHeight))
 return [x,y,z,yaw1,(lowScreen()?.44:.496)-f*(top+bottom)/2,f]
}
function directPlay(s,after,at,rest,v){
 const r=s.relay,a=s.act
 if(r&&rest>=r.launch){
  // A cut to the wicket, never a spin around the ball.
  const q=r.receiver.position,post=new V(0,.38,10.06*r.end)
  const k=clamp((rest-r.launch)/r.flight),near=ease(clamp((k-.45)/.55))
  const eye=lookCam(-r.end,0,1,post.z,lerp(14,7,near),.5)
  const subjects=[v,post,q.clone().setY(1.9),r.runner.position.clone().setY(1.65)]
  if(k>.65)subjects.push(r.runner.position)
  if(r.close&&k>.82){
   const side=r.runner.position.x>0?-1:1
   return framePlay([side*12,1.36,r.end*8.84,-side*PI/2,.5,1.42],subjects,portrait?7:4)
  }
  const view=framePlay(eye,subjects,portrait?8:5),was=s.lastView
  // Same tower: swing across to the wicket. Another tower: a clean cut.
  const swing=(rest-r.launch)/.42
  if(!was||swing>=1||Math.hypot(was[0]-view[0],was[2]-view[2])>=6)return view
  return keepBall([...blendCam(was,view,ease(clamp(swing)))],v)// the ball always stays in the picture while it swings
 }
 const end=s.path.at(-1)
 const close=(s.edge||s.miss||s.fielder?.p.slot||s.fielder?.p===keeper)&&abs(end.x)<7&&end.z<27
 const ahead=sample(s,min(s.time,at+.11),new V())
 if(close){
  const cam=blendCam(ballCam(s.contact,s),lookCam(-1,end.x,.9,end.z,portrait?9:6,.5),ease(clamp(after/.38)))
  const subjects=[v,ahead,new V(0,1.9,9),new V(0,0,10)]
  if(s.fielder)subjects.push(s.fielder.p.position.clone().setY(1.85))
  return s.lastView=framePlay(cam,subjects,portrait?8:5)
 }
 const approach=a?ease(clamp((at-s.time+.85)/.8)):.45*ease(clamp((at-s.time+.8)/.8))
 const follow=followCam(s,v,approach,rest)
 const cam=farEnd(s)<0?blendCam(ballCam(s.contact,s),follow,ease(clamp((after-.04)/.32))):after<.34?ballCam(s.contact,s):follow
 const subjects=[v,ahead]
 if(approach>.2&&s.fielder){
  const p=s.fielder.p.position.clone()
  if(a?.spill&&rest>0){const h=s.fielder.p.fig.b.hips.matrixWorld.elements,e=ease(clamp(rest/.7));p.x=lerp(p.x,h[12],e);p.z=lerp(p.z,h[14],e);ahead.lerp(v,e)}// after a dropped dive: where he lies now, not where he jumped
  subjects.push(p,p.clone().setY(2))
 }
 const chase=framePlay(cam,subjects,portrait?8:5)
 // First you see him finish the shot, with the ball leaving in the same picture. Then the camera goes with the ball.
 const hold=ease(clamp((after-.24)/.26))
 if(hold>=1||farEnd(s)>=0&&after>=.34)return s.lastView=chase
 const h=hitter.position,from=ballCam(s.contact,s),near=ease(clamp(after/.30)),both=keepBall([...blendCam(from,framePlay(from,[v,h.clone().setY(2.15),h],portrait?4.3:3.4),near)],v)
 return s.lastView=farEnd(s)>=0?both:keepBall([...blendCam(both,chase,hold)],v)
}
// Turn a view just so much that the ball stays in the picture.
function keepBall(cam,v){
 const x=v.x-cam[0],z=cam[2]-v.z,room=Math.atan(.42*W/H/cam[5]),aside=wrapA(Math.atan2(x,z)-cam[3])
 cam[3]+=aside-clamp(aside,-room,room)
 const up=cam[5]*(cam[1]-v.y)/Math.hypot(x,z)+cam[4]
 cam[4]+=clamp(up,.16,.9)-up
 return cam
}

function runTravel(progress,limit){
 const k=1-abs(clamp(progress,0,limit)-1)
 return lerp(k,.5-.5*cos(PI*k),.45)
}
// Cover the two wickets and back up the selected throw.
function planReturn(s){
 const first=s.act,a=first?.next||first,late=first?.regain||0// late: he had to run after the ball he knocked back
 if(!a||a.lost||a.spill||s.wicket||s.miss||s.run>=4)return
 if(!s.run){
  if(a.kind==='pick'||a.kind==='barrier')a.hold=true
  return
 }
 if(a.kind!=='pick'&&a.kind!=='barrier'&&a.kind!=='dive')return
 const used=new Set([a.p])
 a.quick=a.kind!=='dive'&&min(hypot(a.end.x,a.end.z-10.06),hypot(a.end.x,a.end.z+10.06))<(a.one?58:36)// close in, or with the ball on his throwing side: he throws on the run, no wind-up
 a.pause=0;a.turn=null;a.from=null
 const base=a.kind==='dive'?max(1.05,a.after||1.1)+throwAt:late+letGoAt(a),turns=a.kind!=='dive'// a dive has its own way up
 if(a.lefty==null)a.lefty=lefty(a.p)
 const strideTime=2.80+(slippery()?.08:0)
 s.attempts=s.run
 // Now and then they hesitate over the call. Then a good throw has a real chance.
 const setOff=.36+(!day5&&Math.random()<.3?.15+.5*Math.random():0)
 const reserve=(preferred,to)=>{
  const p=preferred&&!used.has(preferred)?preferred:field.filter(f=>!used.has(f)).sort((l,r)=>l.position.distanceToSquared(to)-r.position.distanceToSquared(to))[0]
  used.add(p)
  return {p,to,from:p===bowler?new V(lane(),0,-7.4):p.position.clone()}
 }
 const options=[1,-1].map(end=>{
  // Behind the stumps as the ball sees them: it comes in over the bails to his hands.
  const stump=new V(0,0,end*10.06),to=stump.clone().addScaledVector(stump.clone().sub(a.end).setY(0).normalize(),.70)
  const cover=reserve(end>0?keeper:bowler,to)
  // The end he has to turn the long way for takes longer.
  const turn=turns?turnToThrow(a,to.x,to.z):0,pause=turns?turnWait(turn):0,launch=base+pause
  const distance=a.end.distanceTo(to),flight=clamp(distance/31,.24,2.55)
  const runnerAtEnd=(s.run===1)===(end>0)?runner:hitter
  const ready=cover.from.distanceTo(to)/5.9+.65
  const arrival=max(ready,s.time+launch+flight)
  const margin=setOff+strideTime*s.run-arrival-.18+(runnerAtEnd===hitter?.06:0)
  return {end,cover,flight,margin,runner:runnerAtEnd,turn,pause,launch}
 })
 const chosen=options.sort((b,c)=>c.margin-b.margin)[0]
 const {end,cover,flight,launch}=chosen
 const behind=cover.to.clone().sub(a.end).setY(0).normalize().multiplyScalar(5).add(cover.to)
 const backup=reserve(null,behind)
 const targetPoint=cover.to.clone().setY(1.02)
 const dir=a.end.clone().sub(cover.to).setY(0).normalize()
 targetPoint.addScaledVector(dir,.46)
 a.target=targetPoint
 a.launch=launch
 if(turns){a.turn=chosen.turn;a.pause=chosen.pause}
 // Close to the stumps with one of them struggling: he throws at the stumps himself.
 const near=a.end.distanceTo(new V(0,0,end*10.06)),direct=abs(chosen.margin)<.42&&near<34&&near>4&&Math.random()<.6
 const finish=max(launch+flight+(direct?.75:.52),setOff+s.run*strideTime-s.time+.12)
 s.relay={margin:chosen.margin,direct,strideTime,setOff,close:abs(chosen.margin)<.52,end,receiver:cover.p,runner:chosen.runner,roles:[...options.map(o=>o.cover),backup],flight,launch,finish}
}
function coverWickets(s,at,rest){coverRoles(s,at,rest);keepApart(s,rest)}
// ---------- nobody walks through anything ----------
// What stands still and is in the way, seen from above: both sets of stumps, the umpire, and the two batters while they stay at home. [x, z, room for a body beside it]
const stumpRoom=.46;
// Where the batter's body is after his shot: a front-foot shot takes him forward of his mark, a back-foot shot behind it.
const bodyOf=s=>[s.intent.rootX+.13*batSide(),s.intent.meetZ+(shotBook[s.shot]?.back?.38:-.42)]
function solidsOf(s,self){
 const list=[[0,10.06,stumpRoom],[0,-10.06,stumpRoom],[ump.position.x,ump.position.z,.62]]
 if(!s.run&&s.intent)list.push([...bodyOf(s),.72],[runner.position.x,-8.4,.72])
 else if(self===bowler)list.push([runner.position.x,-8.2,.72])
 else if(s.intent&&self===keeper)list.push([...bodyOf(s),.62])
 return list
}
// A straight run from a to b, with a bow round what is in the way. Same start, same end. Null: the way is free.
function bowRound(a,b,list){
 const dx=b.x-a.x,dz=b.z-a.z,L=hypot(dx,dz);if(L<.3)return null
 const ux=dx/L,uz=dz/L,n=48;let best=null
 for(const side of [1,-1]){
  const off=new Array(n+1).fill(0)
  for(let pass=0;pass<6;pass++){
   let clear=true
   for(const [x,z,r] of list){
    const room=min(r,hypot(x-a.x,z-a.z)-.02,hypot(x-b.x,z-b.z)-.02);if(room<=.05)continue
    let deep=0;for(let i=0;i<=n;i++){const l=L*i/n,q=hypot(a.x+ux*l-uz*off[i]-x,a.z+uz*l+ux*off[i]-z);deep=max(deep,room-q)}
    if(deep<.01)continue
    clear=false
    const along=clamp((x-a.x)*ux+(z-a.z)*uz,.05,L-.05),lat=-(x-a.x)*uz+(z-a.z)*ux,need=(lat*side+room)*(1+.10*pass)+.02
    const wide=room*.55,reach=max(1.5,need*2.4),before=min(reach,along-min(wide,along*.5)),after=min(reach,L-along-min(wide,(L-along)*.5))
    for(let i=1;i<n;i++){const d=L*i/n-along,e=max(0,abs(d)-min(wide,(d<0?along:L-along)*.5)),k=1-ease(clamp(e/max(.01,d<0?before:after)));off[i]=side*max(off[i]*side,need*k)}
   }
   if(clear)break
  }
  const far=max(...off.map(abs));if(!best||far<best.far)best={far,off}
 }
 return best.far<.01?null:{off:best.off,px:-uz,pz:ux,ux,uz,L,x:a.x,z:a.z}
}
// Adds the bow to somebody on the straight line.
function bowAt(w,p){
 if(!w)return
 const f=clamp(((p.x-w.x)*w.ux+(p.z-w.z)*w.uz)/w.L)*(w.off.length-1),i=min(w.off.length-2,floor(f)),o=lerp(w.off[i],w.off[i+1],f-i);p.x+=w.px*o;p.z+=w.pz*o
}
// Where the batter's body and bat really are after his shot, seen from above: he is put in that pose for a moment. [x1, z1, x2, z2, radius]
function outlineOf(s){
 const f=hitter.fig,was={shot,moving:hitter.moving,face:hitter.face,at:hitter.position.clone(),arm:f.lastArm,hold:f.hold,fix:f.batFix?.clone()},out=[]
 shot=s;hitter.moving=false
 for(const rel of [.35,s.time,s.time+.8]){
  hitter.position.set(s.intent.rootX,0,s.intent.meetZ);f.lastArm=null;f.hold=null;solveBatter(s.contact+rel,0)
  const b=f.b,at=v=>{const w=v.clone().applyQuaternion(f.root.quaternion).add(f.root.position);return [w.x,w.z]},put=(u,v,r)=>out.push([...at(u),...at(v),r]),blade=k=>f.bat.position.clone().addScaledVector(new V(0,-1,0).applyQuaternion(f.bat.quaternion),k)
  for(const k of ['L','R']){put(b['th'+k].position,b['sh'+k].position,.085);put(b['sh'+k].position,b['ft'+k].position,.085);put(b['ua'+k].position,b['fa'+k].position,.05);put(b['fa'+k].position,b['ha'+k].position,.05)}
  put(b.hips.position,b.chest.position,.14);put(b.head.position,b.head.position,.13);put(blade(.1),blade(.84),.05)
 }
 shot=was.shot;hitter.moving=was.moving;hitter.face=was.face;hitter.position.copy(was.at);f.lastArm=was.arm;f.hold=was.hold;if(was.fix)f.batFix.copy(was.fix)
 return out
}
const gapTo=(q,x,z)=>{const dx=q[2]-q[0],dz=q[3]-q[1],l=dx*dx+dz*dz,k=l>1e-8?clamp(((x-q[0])*dx+(z-q[1])*dz)/l):0;return hypot(x-q[0]-dx*k,z-q[1]-dz*k)-q[4]}
// The ball lies near the batter. From which side can a man bend down for it without touching him? His feet and his head both need a free place.
function besideHim(s,a){
 if(s.run||!s.intent||!shotBook[s.shot]||hypot(a.end.x-s.intent.rootX,a.end.z-s.intent.meetZ)>5)return null
 const body=outlineOf(s),free=(x,z)=>min(...body.map(q=>gapTo(q,x,z))),own=Math.atan2(-a.dir[0],-a.dir[1]);let best=null
 for(let i=0;i<32;i++)for(const back of [.34,.44,.54,.60]){
  const t=own+(i-16)*PI/16,ux=sin(t),uz=cos(t),x=a.end.x+ux*back,z=a.end.z+uz*back
  const tight=max(0,.34-free(x,z))+max(0,.27-free(x-ux*.36,z-uz*.36))+max(0,.62-hypot(x,z-10.06)),cost=12*tight+abs(i-16)*.02+(back-.34)*.5+.05*hypot(x-a.start.x,z-a.start.z)
  if(!best||cost<best.cost)best={cost,tight,ux,uz,x,z,back}
 }
 // Right under him: nobody can get at it. The fielder stops beside him and the ball stays where it is.
 const under=best.tight>.13;if(under){best.back=1.0;best.x=a.end.x+best.ux*1.0;best.z=a.end.z+best.uz*1.0;s.stop=new V(best.x,0,best.z)}
 a.back=best.back;a.spot.set(best.x,0,best.z);a.dir=[-best.ux,-best.uz];a.way=max(.05,hypot(a.spot.x-a.start.x,a.spot.z-a.start.z))
 const list=[];for(const q of body)for(const k of [0,.5,1])list.push([lerp(q[0],q[2],k),lerp(q[1],q[3],k),q[4]+.36])
 return list
}
// A throw takes a long stride. He shortens it when somebody or the stumps are in front of him.
function shortStride(s,p,P,face){
 const x=P.hip[0]*cos(face)+P.hip[2]*sin(face),z=P.hip[2]*cos(face)-P.hip[0]*sin(face),D=hypot(x,z);if(D<.12)return P
 const list=solidsOf(s,p);for(const m of [hitter,runner,s.relay?.receiver])if(m&&m!==p&&!m.hidden)list.push([m.position.x,m.position.z,.66])
 const k=freeRun(p.position,[x/D,z/D],D,list.map(q=>[q[0],q[1],q[2]+.16]))/D-1;if(k>-.01)return P
 const lx=P.hip[0]*k,lz=P.hip[2]*k;for(const j of ['hip','LF','RF'])P[j]=[P[j][0]+lx,P[j][1],P[j][2]+lz]
 return P
}
// How far he may run on from here before he meets something.
function freeRun(p,dir,most,list){
 for(const [x,z,r] of list){const ax=x-p.x,az=z-p.z,l=ax*dir[0]+az*dir[1],side=abs(ax*dir[1]-az*dir[0]),room=min(r,hypot(ax,az));if(l>0&&side<room)most=min(most,max(0,l-sqrt(room*room-side*side)))}
 return most
}
// Two men never stand in one place. The man with the ball goes first, then the one at the stumps; the others step out of his way.
const clearOf=.92
// The place of a running batter nearest to p: the bat goes in front of him, and in a dive all of him is on the ground.
function runnerAt(r,p){
 const o=r.position;if(!r.moving)return [o.x,o.z]
 const d=r.diving||0,h=r.heading||0,k=clamp((p.x-o.x)*sin(h)+(p.z-o.z)*cos(h),-.75*d,.62+.75*d);return [o.x+sin(h)*k,o.z+cos(h)*k]
}
function keepApart(s,rest=0){
 const a=s.act,first=a?.p||(s.fielder||s.pursuit)?.p,second=s.relay?.receiver,men=[first,second,keeper,bowler,...field].filter((p,i,all)=>p&&!p.hidden&&all.indexOf(p)===i)
 for(let i=1;i<men.length;i++){
  const p=men[i].position
  for(const other of [hitter,runner,...men.slice(0,i)]){
   const o=other.position;let x=o.x,z=o.z,room=clearOf
   if(other===hitter||other===runner){[x,z]=runnerAt(other,p);room=.80}
   if(other===first&&a?.kind==='dive'&&other.act===a){// all of him: from his feet to his hands
    const long=(a.back+.7)*ease(clamp((other.clock+a.lead)/a.lead)),k=clamp((p.x-x)*a.dir[0]+(p.z-z)*a.dir[1],0,long);x+=a.dir[0]*k;z+=a.dir[1]*k;room=.72
   }
   let dx=p.x-x,dz=p.z-z;const d=hypot(dx,dz);if(d>=room)continue
   // Straight in his way he goes to the side, not along with him.
   const g=other.destination,gx=g&&other.moving?g.x-o.x:0,gz=g&&other.moving?g.z-o.z:0,l=hypot(gx,gz)
   if(l>.3){const side=(gx*dz-gz*dx)>=0?1:-1;dx+=-gz/l*side*.5;dz+=gx/l*side*.5}
   if(hypot(dx,dz)<.02)dx=1
   const n=hypot(dx,dz),k=room-d;p.x+=dx/n*k;p.z+=dz/n*k
  }
 }
 // The man with the ball makes room for the runners too, as soon as he has it.
 const free=!first||a?.kind==='dive'?0:rest>0||!a?.spot?ease(clamp((rest-.10)/.35)):clamp(hypot(first.position.x-a.spot.x,first.position.z-a.spot.z)/.4)
 if(free&&!first.hidden)for(const other of [hitter,runner]){const p=first.position,[x,z]=runnerAt(other,p),dx=p.x-x,dz=p.z-z,d=hypot(dx,dz),room=a?.bow!==undefined&&!s.run&&other===hitter?0:.84;if(d<room&&d>.02){const k=(room-d)*free/d;p.x+=dx*k;p.z+=dz*k}}
 for(const m of men){
  if(m.act?.kind==='dive')continue
  const p=m.position,z=p.z-(p.z>0?1:-1)*10.06,d=hypot(p.x,z);if(d<stumpRoom-.04&&d>.01){const k=(stumpRoom-.04)/d;p.x*=k;p.z+=z*(k-1)}
 }
}
function coverRoles(s,at,rest){
 const r=s.relay
 if(!r)return
 const t=at+rest
 for(const role of r.roles){
  const {p,to}=role
  if(!role.started){
   if(t<(p===bowler?.28:.17))continue
   role.started=true;role.from.copy(p.position);role.t=t
  }
  const d=role.from.distanceTo(to)
  const travel=runReach(t-role.t+.21)
  const k=clamp(travel/max(.05,d))
  p.position.lerpVectors(role.from,to,k)
  if(role.bow===undefined)role.bow=bowRound(role.from,to,solidsOf(s,p).map(q=>abs(abs(q[1])-10.06)<.01?[q[0],q[1],.58]:q))
  bowAt(role.bow,p.position)
  p.covering=true;p.moving=k<1;p.destination=to;p.watch=true;p.alert=true
  if(!p.moving){
   p.receiving=p===r.receiver
   p.lookAtThrow=s.act.end
   p.gatherTime=rest-r.launch-r.flight
  }
 }
}
function receivePose(p,dt){
 const q=p.lookAtThrow,face=Math.atan2(q.x-p.position.x,q.z-p.position.z)
 const tuck=ease(clamp(p.gatherTime/.26)),P=stand()
 P.hip=[0,.82-.10*tuck,-.06];P.hipR=[.18,0,0];P.spine=[.2+.1*tuck,0,0]
 P.LF=[.24,.085,.08];P.RF=[-.22,.085,-.06]
 P.LH=[-.11,-.24-.18*tuck,.46-.22*tuck];P.RH=[.11,-.24-.18*tuck,.46-.22*tuck]
 P.LE=[.8,-.4,-.3];P.RE=[-.8,-.4,-.3]
 if(shot.relay.close&&!shot.relay.direct&&p.gatherTime>0){
  const d=toLocal(p,new V(0,.72,10.06*shot.relay.end)),k=ease(clamp(p.gatherTime/.15))
  P.hipR[0]+=.30*k;P.spine[0]+=.28*k;P.hip[1]-=.06*k// down to the bails with both hands
  for(const arm of ['RH','LH'])P[arm]=mixA(P[arm],[d.x+(arm==='RH'?.21:-.21),-.42,d.z],k)
 }
 settleP(p,P,face,dt,21);palmOf(p,{kind:'take'})
}
const stumpGoal=new V()
// The bails are off. Is he home?  Worked out on the same clock as the throw, independent of render speed.  extra: from the hands to the bails.
function checkRun(s,rest,extra){
 const r=s.relay;r.checked=true;r.broken=rest;sound('wicket')
 const ground=runTravel((s.time+r.launch+r.flight+extra-r.setOff)/r.strideTime,s.attempts)
 const z=r.runner===hitter?8.98-18.28*ground:-9.3+18.46*ground
 if(r.end*z<8.84){
  s.wicket='Run out';s.run=s.attempts-1
  s.dismissed=r.runner===hitter?s.batter:partner
  s.why=(r.direct?'Direct hit. ':'')+s.dismissed.name+' short of the crease'
  s.replayed=true
 }else if(!s.told)stamp('Safe!',(r.runner===hitter?s.batter:partner).name+' is home','bad')
}
// Evaluate after poses. The throwing palm and the receiving palm are in world space.
function returnBall(s,rest){
 const r=s.relay,tip=s.act?.tip?s.act:null,a=tip?.next||s.act,p=s.holder
 if(tip&&rest<tip.regain){showBall(tipBall(tip,rest,ball.position).clone(),null,rest);return}
 const J=a?.juggle;if(J&&rest>0&&rest<J.done){s.grip=null;showBall(juggleBall(a,rest,ball.position).clone(),null,rest);return}
 if(!p?.palm)return
 if(!r||rest<r.launch){
  ball.position.lerpVectors(J?J.P[2]:a.end,p.palm,clamp((rest-(tip?.regain||J?.done||0))/.07))
  if(r)r.from=p.palm.clone()
  s.grip=p
  showBall(ball.position.clone(),null,0);return
 }
 const k=clamp((rest-r.launch)/r.flight),from=r.from||p.palm
 s.grip=k>=1&&!r.direct&&r.receiver.receiving?r.receiver:null
 const dest=r.direct?stumpGoal.set(0,.52,r.end*10.06):r.receiver.receiving&&r.receiver.palm?r.receiver.palm:a.target
 const pos=from.clone().lerp(dest,k)
 pos.y+=4.905*r.flight*r.flight*k*(1-k)
 if(!r.sent){sound('release');r.sent=true}
 if(r.direct){
  if(k>=1){
   if(!r.taken){r.taken=true;r.gather=rest;checkRun(s,rest,0)}
   // off the stumps it runs away on the other side
   const q=rest-r.gather,go=2.2*(1-Math.exp(-q*1.9)),dx=dest.x-from.x,dz=dest.z-from.z,d=hypot(dx,dz)||1
   pos.set(dest.x+dx/d*go+.25*go,max(radius,.52+.9*q-4.905*q*q),dest.z+dz/d*go)
  }
  showBall(pos,null,rest);return
 }
 if(k>=1&&!r.taken&&r.receiver.receiving){sound('glove');r.taken=true;r.gather=rest}
 if(r.close&&r.taken){
  const sweep=clamp((rest-r.gather)/.18)
  pos.lerp(new V(0,.72,r.end*10.06),ease(sweep))
  if(sweep>=1&&!r.checked){
   checkRun(s,rest,.18)
  }
 }
 showBall(pos,null,rest)
}
