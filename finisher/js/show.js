"use strict";
// ---------- one picture ----------
let lastPose=0,posePhase='',poseTime=0,poseBase=0;
// Breathing and bat taps follow the ball's own clock, so slow motion slows them too. It carries on from the clock before it.
const timedPhase=()=>phase==='live'||phase==='replay'||phase==='result'
const poseClock=t=>timedPhase()?t+poseBase:performance.now()*.001
function show(t,broken=0,focus,size=9,rest=0){
 const now=performance.now()*.001
 const timed=timedPhase(),same=phase===posePhase
 if(phase==='live'&&!same)poseBase=now-t
 // Held picture: nobody moves. Time running backwards: a new scene, so everybody starts from his place in it.
 if(timed&&same&&t<poseTime-1e-6)for(const p of players)p.snap=p.fresh=true
 const dt=clamp(timed&&same?t-poseTime:now-lastPose,0,.1)
 const picDt=clamp(now-lastPose,0,.05);
 // The phone missed a few frames: nothing to melt together, or arms and legs would be stretched on the way.
 if(now-lastPose>.12&&phase==='replay')melt.men.clear();
 posePhase=phase;poseTime=t;lastPose=now
 if(timed&&shot?.decided&&!hitter.moving)stepOut(shot,t)
 if(phase!=='choose')poseBowlerWhen(t,dt);
 const low=(phase==='joy'||phase==='finale')&&grieving(elapsed);if(low){poseGrief(elapsed,dt);if(!grief.men.includes(runner))runner.fig.root.visible=false;if(!grief.men.includes(hitter))hitter.fig.root.visible=false}else if(phase==='finale'&&!party)poseWinners(elapsed,dt);else{poseBatter(t,dt);poseRunner(t,dt)}if(!ump.appeal||!poseAppeal(ump,t,dt))(ump.coach?poseCoach(ump,t,dt):poseUmp(dt));for(const p of [keeper,...field])if(low&&!p.party){if(!grief.men.includes(p))p.fig.root.visible=false}else if(p.party)poseParty(p,elapsed,dt);else if(!p.appeal||!poseAppeal(p,t,dt))poseFielder(p,t,dt);
 if(phase==='live'&&!shot.decided)showBall(bowler.hand,null,0);else if(rest>0&&shot) returnBall(shot,rest);
 if(shot?.direct && (phase==='live'||phase==='result')){
  const d=shot.direct
  setCamera(...directPlay(shot,d.after,d.at,rest,ball.position))
 }
 flowReplay(picDt);
 if(phase==='replay'&&shot?.cut){
  directCut(shot)
  showBall(shot.filmBall?ball.position.clone():null,null,t)
 }
 breakStumps(broken);crowd();cheerStands();moveAir(dt);
 const q=focus||hitter.position;shine(q.x,q.z,size);dustMat.uniforms.uS.value=F*D;
 for(const p of players){// nobody stands right in front of the lens
  const away=hypot(p.position.x-camera.position.x,p.position.z-camera.position.z)*H/F;p.fig.detail(away>34,hypot(p.position.x-q.x,p.position.z-q.z)<size+3);
  const x=p.position.x-camera.position.x,z=p.position.z-camera.position.z;if(hypot(x,z)<1.5&&camera.position.y<2.9)p.fig.root.visible=false}
 if(phase==='live'||phase==='replay'||phase==='result')smear(picDt);else batGhosts.visible=false
 groundBits(t,timed?dt:picDt);contactShade();
 drawPicture();
}
function poseBowlerWhen(t,dt){
 if(ump.coach){bowler.fig.root.visible=false;return}// in the nets there is a coach (js/camp.js)
 if((phase==='joy'||phase==='finale')&&grieving(elapsed)&&!bowler.party)return;
 if(bowler.party){poseParty(bowler,elapsed,dt);return}
 if(bowler.appeal&&poseAppeal(bowler,t,dt))return;
 if(bowler.covering||bowler.act||shot?.fielder?.p===bowler&&t>shot.contact+.25){poseFielder(bowler,t,dt);return}
 poseBowler(shot?t:0,dt);
}
