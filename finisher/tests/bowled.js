()=>{
 // Bowled: he looks back at the stumps, and his arms and his bat come down in front of him, never through him.
 const out={failures:[],balls:0,arm:9,bat:9,jump:0,shots:{}},R=Math.random,want={straight:4,loft:4,cover:4,on:3,flick:3,slog:4,pull:3,cut:3,inside:3,defend:3}
 for(let k=0;k<4000&&Object.keys(want).some(q=>(out.shots[q]||0)<want[q]);k++){
  let n=k*7919+13;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<4;i++)Math.random()
  level=0;newMind();if(k%40===0){lastKits=[];drawMatch()}balls=12;active=k%3;fieldPick=k%4;shot=null;arrange();stance=readBatter();commit()
  selection={x:between(-.10,.12),L:between(-.5,8),speed:current().stock,swing:pick(3)-1,kind:''};shot={release:releaseOf(),batter:striker,auto:bell()*60}
  const s=shot=decide();if(!s.miss||s.padHit||s.wide||s.leave||(out.shots[s.shot]||0)>=(want[s.shot]||0))continue
  out.shots[s.shot]=(out.shots[s.shot]||0)+1;out.balls++;s.wicket='Bowled';s.decided=true;phase='live'
  const p=hitter,f=p.fig;p.snap=p.fresh=true;p.moving=false;p.position.set(0,0,8.98);let last=null
  for(let u=-.6;u<s.duration+1.8;u+=1/60){
   poseTime=s.contact+u;stepOut(s,s.contact+u);poseBatter(s.contact+u,u<-.59?0:1/60);if(u<.02)continue;bodyNow(f)
   for(const q of ['L','R']){const E=f.b['fa'+q].position,W=f.b['ha'+q].position;out.arm=min(out.arm,bodyGap(E)-.040,bodyGap(E.clone().lerp(W,.5))-.034,bodyGap(W)-.030)}
   const down=new V(0,-1,0).applyQuaternion(f.bat.quaternion);for(let r=.2;r<.85;r+=.1)out.bat=min(out.bat,bodyGap(f.bat.position.clone().addScaledVector(down,r)))
   const h=f.b.haL.position.clone();if(last&&u>s.duration+.03)out.jump=max(out.jump,h.distanceTo(last));last=h}
 }
 Math.random=R;if(out.balls<25||out.arm<-.012||out.bat<.02||out.jump>.10)out.failures.push('bowled');return out
}
