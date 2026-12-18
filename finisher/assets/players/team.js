"use strict";
// ---------- everyone on the field ----------
const players=[];
function actor(job,x,z,fig){const p={name:job,position:new V(x,0,z),fig,face:0,dive:0,joy:0};scene.add(fig.root);players.push(p);return p}
const hitter=actor('bat',-.33,9.16,new Figure('bat',{name:batters[0].name,num:batters[0].num,tone:0,beard:.9,job:'bat'})),
 runner=actor('partner',-1.47,-9.3,new Figure('bat',{name:batters[1].name,num:batters[1].num,tone:2,beard:.7,job:'partner'})),
 bowler=actor('pace',.74,-15,new Figure('bowl',{name:bowlers[2].name,num:bowlers[2].num,tone:0,beard:.35,job:'pace'})),
 ump=actor('ump',-.25,-12.4,new Figure('ump',{tone:2,beard:.2,job:'ump'})),
 keeper=actor('keeper',.39,16.9,new Figure('bowl',{name:keeperName.name,num:keeperName.num,tone:0,beard:.5,job:'keeper'}));
// Two bowlers who are resting also field: they are named in dressBowlers(). The rest wear a number.
const field=[['','',0,.5],['','',1,.6],[fielderNames[0].name,fielderNames[0].num,2,.5],['','12',2,.1],['','6',0,.8],['','30',1,.6],['','55',3,.3],['','22',2,.8],['','8',0,.5]].map(([name,num,tone,beard])=>actor('field',0,0,new Figure('bowl',{name,num,tone,beard})));
