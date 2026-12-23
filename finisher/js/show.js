"use strict";
// ---------- one picture ----------
let lastPose=0;
function show(t,broken=0,focus,size=9,rest=0){
 const now=performance.now()*.001,dt=clamp(now-lastPose,0,.1);lastPose=now;
 if(phase!=='choose')poseBowlerWhen(t,dt);
 if(phase==='finale'&&!party)poseWinners(elapsed,dt);else{poseBatter(t,dt);poseRunner(t,dt)}poseUmp(dt);for(const p of [keeper,...field])if(p.party)poseParty(p,elapsed,dt);else poseFielder(p,t,dt);
 if(phase==='live'&&!shot.decided)showBall(bowler.hand,null,0);else if(rest>0&&shot) returnBall(shot,rest);
 if(shot?.direct && (phase==='live'||phase==='result')){
  const d=shot.direct
  setCamera(...directPlay(shot,d.after,d.at,rest,ball.position))
 }
 if(phase==='replay'&&shot?.cut){
  directCut(shot)
  if(ball.visible)showBall(ball.position,null,t)
 }
 breakStumps(broken);crowd();cheerStands();moveAir(dt);
 const q=focus||hitter.position;shine(q.x,q.z,size);dustMat.uniforms.uS.value=F*D;
 for(const p of players){// nobody stands right in front of the lens
  const away=hypot(p.position.x-camera.position.x,p.position.z-camera.position.z)*H/F;p.fig.detail(away>34,hypot(p.position.x-q.x,p.position.z-q.z)<size+3);
  const x=p.position.x-camera.position.x,z=p.position.z-camera.position.z;if(hypot(x,z)<1.5&&camera.position.y<2.9)p.fig.root.visible=false}
 gl.render(scene,camera);
}
function poseBowlerWhen(t,dt){
 if(bowler.party){poseParty(bowler,elapsed,dt);return}
 if(bowler.covering||bowler.act||shot?.fielder?.p===bowler&&t>shot.contact+.25){poseFielder(bowler,t,dt);return}
 poseBowler(shot?t:0,dt);
}
