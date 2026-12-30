// Every team bowls to every other team. No taps, no pictures: the same decisions, nerve and field as in a real match.
// Returns for each pair [won, played] on other pitches, [won, played] on dry ones, and one letter for each result: these letters are `played` in js/league.js.
(matches=40)=>{
 const random=Math.random,keep=diary.offset,out={},dry={};let n=77
 Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 diary.offset=5
 try{
  for(const a of teams)for(const b of teams){if(a===b)continue
   const r=[0,0,0,0,'']
   for(let j=0;j<matches;j++){
    redraft=false;newMind();seenBalls=[];drawMatch();board.team=a.id;board.rival=b.id;meetThem();while(board.mine.length<3)board.mine.push(myBest());dealTeams();squad.sort((p,q)=>(p.craft==='death')-(q.craft==='death'))// the last over is for him
    if(new Set([...squad,keeperMan,spareMan,...batters].map(m=>m.id)).size!==16||batters.length!==11||squad.length!==3)throw Error('One man in two places: '+a.id+' '+b.id)
    if(board.his.some(m=>m.id==='dhaval')||batters.some(m=>m.id==='dhaval'))throw Error('You bat against yourself')
    balls=18;history=[];fieldPick=1;around=false
    for(let k=0;balls&&outs<10&&score<target&&k<40;k++){
     const m=squad[floor((18-balls)/6)];active=m.kind;bowlers=[squad[0],squad[1],squad[2]];bowlers[active]=m;attack[active].who=m
     shot=null;arrange();stance=readBatter();commit()
     // He bowls what his card says he is good at, most of the time.
     const c=m.craft,own=Math.random()<.6,L=!own?between(2.5,8.5):c==='yorker'?between(.4,1.2):c==='cutter'?between(6.5,7.8):between(4.6,7)
     selection={x:between(-.1,.24),L,speed:current().stock,swing:pick(3)-1,kind:own&&k%2&&(c==='slow'||c==='mystery')?extraBalls[active][c==='slow'?0:1].id:''}
     shot={release:releaseOf(),batter:striker,auto:bell()*65};shot=decide()
     const {run,wicket,plan,wide}=shot;nerveAfter(shot,striker);score+=run
     if(!wide){balls--;history.push({...plan,result:wicket?'W':run})}
     if(wicket){outs++;if(outs<10)striker={...bench.shift(),r:0,b:0}}
     if(!wide&&((run%2!==0)!==(balls%6===0)))[striker,partner]=[partner,striker]
    }
    r[4]+=marginLetter(marginOf())
    const won=score<target-1?1:0,d=['Dry','Dusty'].includes(pitches[surfaceType].name)?2:0;r[d]+=won;r[d+1]++
   }
   out[a.id+'_'+b.id]=r
  }
 }finally{Math.random=random;diary.offset=keep;reset()}
 return out
}
