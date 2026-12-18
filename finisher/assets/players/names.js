"use strict";
// ---------- who plays: change any name, shirt number or habit here ----------
// tone = skin shade 0-4 (see clothes.js)
const SIDE='Dhaval XI';
const bowlers=[{name:'Jatin',num:'21',tone:2},{name:'Kamal',num:'14',tone:1},{name:'Dhaval',num:'18',tone:0}];// spinner, medium, fast
const keeperName={name:'Pritesh',num:'9'},fielderNames=[{name:'Nimit',num:'41'}];
// Batters in batting order.  skill and power 0-1.
// lean, depth, fire are his natural habits: side he expects, front or back foot, how early he attacks.
const man=(name,num,skill,power,lean,depth,fire)=>({name,num,skill,power,mind:{lean,depth,fire}});
const batters=[
 man('Mitul','4',.97,.84,-.2,-.3,.30),man('Rahul','11',.95,.9,.25,.2,.45),man('Kiran','23',.93,.85,0,.35,.35),man('Divyesh','10',.90,.95,.3,-.2,.6),
 man('Jigar','7',1,1,.1,-.25,.42),man('Parth','15',.84,.8,-.35,0,.35),man('Swapnil','19',.78,.86,-.3,.25,.55),
 man('Arnav','32',.55,.9,.3,.3,.8),man('Jay','8',.36,.45,0,-.4,.3),man('Jimmy','17',.22,.5,-.2,-.1,.6),man('Vishal','5',.15,.4,.25,.15,.45)
];
