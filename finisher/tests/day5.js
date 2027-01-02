// Test matches played without pictures: two bowlers with a plan, one who bowls the same ball for ever.
// Also: twenty-two different men, the save and the way back, and everything as before when it is over.
(matches=12)=>{
 const random=Math.random,quiet=muted,mode=playMode,keep=[localStorage.getItem('finisher.day5.v1'),localStorage.getItem('finisher.day5.results')],was=JSON.stringify([fields,wideOf,times.map(t=>t.way)]),out={}
 muted=true;$('menu').close?.();paused=false;reset()
 const play=(size,same,N)=>{const r={won:0,drawn:0,lost:0,wickets:0,balls:0,runs:0,behind:0,runouts:0}
  for(let j=0;j<N;j++){let n=6001+j*77;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
   newMind();seenBalls=[];const T=teams.length;board.team=teams[j%T].id;board.rival=teams[(j%T+1+j*3%(T-1))%T].id// every team in turn: what one ball can do depends on who bowls it
   startDay5(size)
   const all=[...squad,...batters,keeperMan,spareMan].map(m=>m.id);if(new Set(all).size!==18||squad.length!==5||batters.length!==11||bench.length!==9-outs)throw Error('Teams '+all)
   if(!squad.some(m=>m.kind===2)||!squad.some(m=>m.kind===0)||batters.some(m=>m.id==='dhaval'))throw Error('Attack')
   while(balls&&outs<10&&score<target){
    if(phase==='choose'){let b=-1,v=-9;squad.forEach((m,i)=>{const q=fitOf(m)+(m.kind===2?.15:0);if(i!==day5.last&&q>v){v=q;b=i}});pickBowler(b);if(phase==='choose')throw Error('Nobody bowls')}
    phase='ready';if(broken(fields[fieldPick]))throw Error('Field '+fields[fieldPick].name+' '+broken(fields[fieldPick]))
    const q=(history.length+j)%9,fast=active===2;let x,L,swing=pick(3)-1,kind=''
    if(same){x=.1;L=5.9;swing=1}else if(!active){x=between(.02,.3);L=between(3,5.2)}else if(q<5){x=between(.05,.25);L=between(5,7)}else if(q<7){x=.05;L=8.6;kind=fast?'bouncer':''}else{x=.08;L=q===7?1:3.4;swing=-1}
    if(fast&&!kind&&!same)x-=.17*swing
    selection={x,L,speed:current().stock,swing,kind};shot={release:releaseOf(),batter:striker,auto:bell()*50};stance=readBatter();commit();shot=decide();planReturn(shot);const s=shot
    if(s.relay){const q=s.relay,g=runTravel((s.time+q.launch+q.flight+(q.direct?0:.18)-q.setOff)/q.strideTime,s.attempts),z=q.runner===hitter?8.98-18.28*g:-9.3+18.46*g;if((q.direct||q.close)&&q.end*z<8.84)r.runouts++}
    if(!Number.isFinite(s.run+s.contact+s.exitSpeed))throw Error('Numbers')
    if(s.leave&&s.wicket==='Caught')throw Error('Caught off a leave')
    nerveAfter(s,striker);score+=s.run+(s.noBall?1:0);const fell=s.pardon?'':s.wicket
    if(s.wide||s.noBall)continue
    study({s:s.plan.swing+1,l:lenOf(s.length),n:s.plan.line,p:1,b:active,o:history.length%6,r:fell?3:resultKind(s.run),u:0,d:0,x:s.plan.x,y:s.plan.L},false)
    r.balls++;balls--;striker.b++;history.push({...s.plan,result:fell?'W':s.run,dismissal:fell})
    if(fell){r.wickets++;if(fell==='Caught'&&s.edge)r.behind++;outs++;if(outs<10)striker={...bench.shift(),r:0,b:0}}else if(s.run%2)[striker,partner]=[partner,striker]
    if(balls%6===0&&balls&&outs<10&&score<target){[striker,partner]=[partner,striker];shot=null;choose()}
   }
   r.runs+=score-opening;r[wonIt()?'won':score>=target?'lost':'drawn']++;phase='choose'
  }return r}
 try{
  out.quick=play('quick',false,matches);out.same=play('quick',true,Math.ceil(matches/2));out.full=play('full',false,Math.ceil(matches/4))
  // Save in the middle of an over, leave, come back.
  startDay5('medium');pickBowler(0);for(let i=0;i<3;i++){balls--;history.push({result:0,len:2,line:1,speed:140,bowler:active,swing:1,name:striker.name})}
  shot=null;next();const a=[score,outs,balls,target,striker.id,partner.id,bench.length,active,manNo,venue].join();reset()
  if(day5||oversLeft!==3||dayOvers!==20||JSON.stringify([fields,wideOf,times.map(t=>t.way)])!==was)throw Error('Something of the Test was left behind')
  resumeDay5();const b=[score,outs,balls,target,striker.id,partner.id,bench.length,active,manNo,venue].join();if(a!==b||phase!=='ready')throw Error('Came back different '+a+' / '+b+' '+phase)
  // The end: out of time is a draw, all out is a win.
  balls=0;outs=8;if(wonIt()||!timeUp())throw Error('Draw');outs=10;if(!wonIt()||timeUp())throw Error('Win');out.saved=true
 }finally{Math.random=random;reset();playMode=mode;muted=quiet;['finisher.day5.v1','finisher.day5.results'].forEach((k,i)=>keep[i]==null?localStorage.removeItem(k):localStorage.setItem(k,keep[i]))
  newMind();seenBalls=[];toRivals();showDraft()}
 return out
}
