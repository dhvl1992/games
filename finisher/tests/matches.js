// Seven deterministic bowling policies. Exercise real decision, nerve,
// keeper, field and pursuit code. No rendering, saves, DRS or human taps.
(matches=200,adaptive=false)=>{
 const result={},random=Math.random
 const strategies=['express','cutters','wrist','repeat','length','changes','mixed']
 for(const [index,name] of strategies.entries()){
  level=0;streak=0;newMind();seenBalls=[];let wins=0,draws=0,wickets=0,runs=0,deliveries=0,edges=0,misses=0
  for(let j=0;j<matches;j++){
   let n=9001+index*500+j
   Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
   if(!adaptive){level=0;newMind();seenBalls=[]}
   lastKits=[];drawMatch()
   const order=[[2,1,2],[1,0,1],[0,2,0],[2,0,2],[1,2,1],[0,1,2],[2,1,0]][index]
   balls=18;history=[];fieldPick=1;around=false
   const start=score
   for(let k=0;balls&&outs<10&&score<target&&k<40;k++){
    active=order[floor((18-balls)/6)]
    shot=null;arrange();stance=readBatter();commit()
    const mix=index===6,pattern=index===3
    const L=mix?between(.5,9):pattern||index===4?5.95:[3,5.8,6.2,3.6,7.6,.8][k%6]
    selection={x:mix?between(-.24,.32):.06,L,speed:current().stock,swing:pattern?1:pick(3)-1,
     kind:index===5&&k%3===2?extraBalls[active][1].id:''}
    shot={release:releaseOf(),batter:striker,auto:bell()*65}
    shot=decide()
    if(shot.noBall){score+=shot.run+1;continue}
    const {run,wicket,plan,edge,wide,miss}=shot
    if(!Number.isFinite(run+shot.exitSpeed+shot.contact))throw Error(name+' '+j+' '+k)
    deliveries++;if(edge)edges++;if(miss)misses++
    if(adaptive)study({s:plan.swing+1,l:lenOf(shot.length),n:plan.line,p:paceBin(shot.speed*3.6,active),b:active,o:history.length%6,r:wicket?3:resultKind(run),u:Math.sign(stance.shown.lean),d:Math.sign(stance.shown.depth)},false)
    nerveAfter(shot,striker);score+=run
    if(!wide){balls--;history.push({...plan,height:shot.impact.y,result:wicket?'W':run})}
    if(wicket){wickets++;outs++;if(outs<10)striker={...bench.shift(),r:0,b:0}}
    if(!wide&&((run%2!==0)!==(balls%6===0)))[striker,partner]=[partner,striker]
   }
   if(adaptive&&score!==target-1)adjust(score<target-1)
   runs+=score-start
   if(score<target-1)wins++
   if(score===target-1)draws++
  }
  result[name]={matches,wins,draws,wickets,runs,deliveries,edges,misses}
 }
 Math.random=random
 return result
}
