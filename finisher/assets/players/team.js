"use strict";
// ---------- everyone on the field ----------
const players=[];
function actor(job,x,z,fig){const p={name:job,position:new V(x,0,z),fig,face:0,dive:0,joy:0};scene.add(fig.root);players.push(p);return p}
const hitter=actor('bat',-.33,9.16,new Figure('bat',{beard:.9,job:'bat'})),
 runner=actor('partner',-1.47,-9.3,new Figure('bat',{beard:.7,job:'partner'})),
 bowler=actor('pace',.74,-15,new Figure('bowl',{beard:.5,job:'pace'})),
 ump=actor('ump',-.25,-12.4,new Figure('ump',{tone:2,beard:.2,job:'ump'})),
 keeper=actor('keeper',.39,16.9,new Figure('bowl',{beard:.5,job:'keeper'}));
const field=[.5,.6,.5,.1,.8,.6,.3,.8,.5].map(beard=>actor('field',0,0,new Figure('bowl',{beard})));
// Fielders without a name wear a number only.
const extras=[['12',2],['6',0],['30',1],['55',3],['22',2],['2',0]];
let worn={};
const wearOnce=(key,fig,...a)=>{const id=JSON.stringify([a[0].name,a[1]?.name,a[1]?.num,a[2]]);if(worn[key]!==id){worn[key]=id;fig.wear(...a)}};
// The strike changes hands, so do the shirts.
function dressBatters(){const t=battingSide().toUpperCase();wearOnce('hit',hitter.fig,kits.bat,striker,t);wearOnce('run',runner.fig,kits.bat,partner,t)}
// The man with the ball wears his own shirt. The two who are resting stand in the field.
function dressFielders(){
 const t=bowlingSide().toUpperCase(),now=bowlers[active]||bowlers[2],rest=bowlers.filter(b=>b!==now);
 wearOnce('bowl',bowler.fig,kits.bowl,now,t);wearOnce('keep',keeper.fig,kits.bowl,keeperMan,t);
 field.forEach((p,i)=>wearOnce('f'+i,p.fig,kits.bowl,i<2?rest[i]:i===2?spareMan:{name:'',num:extras[i-3][0],tone:extras[i-3][1]},t));
}
