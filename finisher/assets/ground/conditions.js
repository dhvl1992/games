"use strict";
// ---------- pitch, weather, time of day: one place for how each looks and how each plays ----------
// bounce: how much of its falling speed comes back. Tracking of 214 Test matches says .63 on a normal pitch, from .54 to .76 (BALL-PHYSICS.md)   rub: friction, it takes the pace off   uneven: how unpredictable the bounce is
// grip: how much spin turns   seam: sideways movement off the pitch for quicks   help: edge given to [spinner, medium, fast]
// runs: how many runs it is worth to the batters (keeps matches even)
const pitches=[
 {name:'Green',note:'seams',    rub:.36,bounce:.68,uneven:0,  grip:.80,seam:.072,help:[-.06,.15,.15],runs:0.96,clay:'#a9ab78',worn:'#a39a72',dust:'#a8a47c'},
 {name:'Flat', note:'easy to bat',rub:.35,bounce:.64,uneven:0,grip:.72,seam:.010,help:[-.08,-.06,-.04],runs:1.14,clay:'#c0b89f',worn:'#a89c80',dust:'#c2b899'},
 {name:'Dry',  note:'spins',    rub:.42,bounce:.6,uneven:.02,grip:1.24,seam:.016,help:[.12,-.05,-.05],runs:0.92,clay:'#cdb693',worn:'#a88a66',dust:'#cdb48f'},
 {name:'Dusty',note:'spins, uneven',rub:.46,bounce:.57,uneven:.07,grip:1.32,seam:.018,help:[.14,.0,-.06],runs:0.9,clay:'#b8937a',worn:'#94705a',dust:'#c2a084'},
 {name:'Dead', note:'slow, low', rub:.46,bounce:.53,uneven:.01,grip:.78,seam:.010,help:[.0,.0,-.07],runs:1.04,clay:'#bfb084',worn:'#96835c',dust:'#b9a87e'},
 {name:'Hard', note:'fast, bouncy',rub:.29,bounce:.75,uneven:0,grip:.74,seam:.020,help:[-.06,-.01,.33],runs:1.1,clay:'#d3c5a4',worn:'#b5a37f',dust:'#d2c4a4'}
];
// bend: how far a fast ball swings in the air   swing: how much harder that is for the batter   soft: how well it comes off the bat   roll: speed the grass takes from a rolling ball every second, m/s
const skies=[
 {name:'Sunny', note:'spin grips',   bend:1,swing:1,   grip:1.08,soft:1,   roll:1.25,help:[.08,0,0],   cloud:.35,gray:0,  sun:1.05,amb:1,   near:120,far:620},
 {name:'Cloudy',note:'more swing',   bend:1.35,swing:1.32,grip:1,   soft:1,   roll:1.35,help:[0,.09,.03], cloud:1,  gray:.55,sun:.55, amb:1.28,near:120,far:600},
 {name:'Windy', note:'ball drifts',  bend:1.2,swing:1.12,grip:1,   soft:1,   roll:1.30,help:[.02,.02,.02],cloud:.8,gray:.12,sun:.95, amb:1.02,near:140,far:700},
 {name:'Humid', note:'less swing',bend:.8,swing:.80,grip:.96,soft:.95,roll:1.40,help:[.03,.03,.0],cloud:.45,gray:.30,sun:.80,amb:1.14,near:50,far:330}
];
const times=[
 {name:'Day',    top:'#7ba3d8',mid:'#b9d2ea',low:'#f1ebdf',gray:'#a9adb8',clouds:'#ffffff',light:'#fff3dc',power:3.15,amb:1.75,fog:'#dfe3e4',hill:['#a9bacb','#86a08c'],way:[24,34,-27],dark:0},
 {name:'Evening',top:'#7c8bb8',mid:'#f0b982',low:'#ffdf9c',gray:'#a3949a',clouds:'#fff0cf',light:'#ffb966',power:3.15,amb:1.50,fog:'#eec797',hill:['#cda48c','#ab876c'],way:[36,14,-22],dark:.06},
 {name:'Night',  top:'#070c20',mid:'#131c3c',low:'#2c3860',gray:'#171d30',clouds:'#3a4568',light:'#f2f5ff',power:2.75,amb:1.05,fog:'#1a2340',hill:['#1b2342','#131a33'],way:[16,40,-19],dark:1}
];
// The grounds. rise: how steeply the first rows climb (a six lands in them)   mow: 0 rings, 1 stripes, 2 squares, 3 sunrays   shore: where water starts, 0 none, 1 open sea, 2 harbour
// greens: two mowing colours, outside the rope, shade   air: how far you can see, against the numbers of the sky above
const grounds=[
 {name:'Village',       rise:0,  mow:0,shore:0,air:1,  greens:['#a3b98a','#98b07f','#8ba274','#6f8d60']},
 {name:'White Sails',   rise:.62,mow:1,shore:0,air:1.5,greens:['#6d9c4e','#5a8743','#527a3e','#3f5f31']},
 {name:'Snow Peak',     rise:.56,mow:2,shore:0,air:2.6,greens:['#6fa04a','#588a3d','#527a3e','#3d6231']},
 {name:'Flat Mountain', rise:.60,mow:3,shore:0,air:2.4,greens:['#7fa653','#6b9447','#5f8443','#486a35']},
 {name:'Old Fort',      rise:.36,mow:0,shore:1,air:2.8,greens:['#84ad58','#74a04e','#7d9c56','#56783d']},
 {name:'Blue Bay',      rise:.62,mow:1,shore:2,air:2.6,greens:['#74a552','#609246','#5a8444','#446634']}
];
let venue=0,dayTime=0,wind={x:0,z:0};
// Dew settles on a clear or humid night: the ball gets damp and skids on. Nobody plays in rain, and the covers keep pitch and grass dry.
const dewy=()=>dayTime===2&&(weather===0||weather===3);
const slippery=dewy;
function drawConditions(){
 surfaceType=pick(pitches.length);weather=[0,0,0,1,1,2,2,3][pick(8)];dayTime=[0,0,1,2,2][pick(5)];const was=venue;do venue=pick(grounds.length);while(venue===was);// never the same ground twice in a row
 const blow=weather===2?5+Math.random()*3.5:.4,side=Math.random()<.5?-1:1,a=(Math.random()-.5)*1.5;
 wind={x:side*cos(a)*blow,z:sin(a)*blow};
}
