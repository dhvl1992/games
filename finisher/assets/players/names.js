"use strict";
// ---------- who plays ----------
// Everybody in ten teams (who is in which, and what each one is good at, is in js/draft.js). Nobody bats and bowls in the same match.
// Names can be changed inside the game (settings on the first screen). The id never changes: stats belong to the id,
// so a renamed player keeps everything he has done.   tone = skin shade 0-4 (see clothes.js), face = 0-5 (see faces.js)
// Everyone is right-handed unless it says so:  {bat:-1} bats left, {arm:-1} bowls left.
const person=(name,num,tone,face,hands={})=>({id:name.toLowerCase(),name,num,tone,face,bat:1,arm:1,...hands});
const people=[
 person('Dhaval','18',0,0),person('Kamal','14',1,4,{bat:-1,arm:-1}),person('Jatin','21',2,1),person('Pritesh','9',0,3,{arm:-1}),person('Mitul','4',3,0),
 person('Rahul','11',0,4),person('Jay','8',2,3),person('Nimit','41',4,5),person('Kiran','23',1,1),person('Divyesh','10',0,1),
 person('Jigar','4',2,0,{bat:-1,arm:-1}),person('Parth','15',3,4),person('Swapnil','19',1,3),person('Arnav','32',4,0),person('Jimmy','17',0,5),
 person('Vishal','5',2,4),person('Dipesh','27',3,1,{arm:-1}),person('Chandu','36',1,0,{id:'chandrahas'}),person('Mitesh','12',4,3),person('Jugal','20',1,3,{bat:-1}),
 person('Dhavu-Evil','66',3,5,{id:'dhavuevil'}),person('Vansh','3',0,0),person('Heet','99',4,1),person('Nilu','24',2,0),person('Ronu','28',3,3,{bat:-1}),
 person('Vaibhav','13',1,5,{bat:-1,arm:-1}),person('Chintu','45',4,4),person('SK','1',2,5),person('Mahesh','30',0,1,{arm:-1}),person('Yogesh','26',3,0),
 // New men go at the end: the pictures (portraits.webp) and the bowling actions go by the place in this list.
 person('Hiren','16',3,5),person('Yogin','6',0,1),person('Tejas','33',1,0),person('Devo','29',2,4),person('Shanky','55',1,3),
 person('Jaylo','22',2,4),person('Sunit','31',0,0),person('Vansh.T','35',1,1,{id:'vansht'}),person('Jigney','37',4,4),person('Chavda','40',2,3),
 person('Yug','77',0,4),person('Jayesh','25',1,0),person('Vipul','42',2,1),person('Pragnesh','44',0,3),person('Mitesh.S','50',3,4,{id:'miteshs'}),
 person('Ashish','63',1,5),person('Akshay','34',1,4)
];
// How good each batting position is.  skill and power 0-1.
// lean, depth, fire are natural habits: side he expects, front or back foot, how early he attacks.
const place11=(skill,power,lean,depth,fire)=>({skill,power,mind:{lean,depth,fire}});
const positions=[
 place11(.97,.84,-.2,-.3,.30),place11(.95,.9,.25,.2,.45),place11(.93,.85,0,.35,.35),place11(.90,.95,.3,-.2,.6),place11(1,1,.1,-.25,.42),place11(.84,.8,-.35,0,.35),
 place11(.78,.86,-.3,.25,.55),place11(.55,.9,.3,.3,.8),place11(.36,.45,0,-.4,.3),place11(.22,.5,-.2,-.1,.6),place11(.15,.4,.25,.15,.45)
];
// This match: filled by drawSides().
let batters=[],bowlers=[],keeperMan=null,spareMan=null;
function drawSides(){
 const p=people.slice();for(let i=p.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]]}
 // Each bowls what he is: spin, medium, fast. Every other match the fast bowler is a left-armer, and every other match the spinner.
 for(const k of [2,0,1]){const arm=Math.random()<.5?-1:1,his=m=>typeof crew==='undefined'||tags[crew[m.id]?.[0]]?.[0]===k,ok=(m,i)=>his(m)&&![2,0,1].slice(0,[2,0,1].indexOf(k)).includes(i);let at=k===1?-1:p.findIndex((m,i)=>ok(m,i)&&m.arm===arm);if(at<0)at=p.findIndex(ok);[p[k],p[at]]=[p[at],p[k]]}
 bowlers=p.slice(0,3);keeperMan=p[3];spareMan=p[4];
 batters=p.slice(5,16).map((m,i)=>({...m,...positions[i],type:['Anchor','Destroyer','Technician','Innovator','Finisher','Technician','Destroyer','Destroyer'][i]||'Tailender'}));
}
// The match (js/draft.js) gives the two teams their names, and the word on the shirt.
let drafting=false,captains=null;
const battingSide=()=>captains?captains.bat().name:batters[0].name+' XI',bowlingSide=()=>captains?captains.bowl().name:bowlers[2].name+' XI';
const shirtWord=batting=>(captains?(batting?captains.bat():captains.bowl()).shirt:batting?battingSide():bowlingSide()).toUpperCase();
