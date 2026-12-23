"use strict";
// ---------- pitch, weather, time of day: one place for how each looks and how each plays ----------
// bounce: how much of its falling speed comes back. Tracking of 214 Test matches says .63 on a normal pitch, from .54 to .76 (BALL-PHYSICS.md)   rub: friction, it takes the pace off   uneven: how unpredictable the bounce is
// grip: how much spin turns   seam: sideways movement off the pitch for quicks   help: edge given to [spinner, medium, fast]
// runs: how many runs it is worth to the batters (keeps matches even)
const pitches=[
 {name:'Green',note:'seams',    rub:.36,bounce:.68,uneven:0,  grip:.80,seam:.072,help:[-.06,.15,.15],runs:0.96,clay:'#a9b98a',worn:'#b7b58c',dust:'#a3ab74'},
 {name:'Flat', note:'easy to bat',rub:.35,bounce:.64,uneven:0,grip:.72,seam:.010,help:[-.08,-.06,-.04],runs:1.14,clay:'#d9cfb0',worn:'#c9bb95',dust:'#cbb991'},
 {name:'Dry',  note:'spins',    rub:.42,bounce:.6,uneven:.02,grip:1.24,seam:.016,help:[.12,-.05,-.05],runs:0.92,clay:'#d8c08f',worn:'#b99a68',dust:'#cdb183'},
 {name:'Wet',  note:'slow, seams',rub:.4,bounce:.58,uneven:.04,grip:.92,seam:.058,help:[.0,.13,.04],runs:0.96,clay:'#a68f68',worn:'#8a744f',dust:'#8f7a55'},
 {name:'Dusty',note:'spins, uneven',rub:.46,bounce:.57,uneven:.07,grip:1.32,seam:.018,help:[.14,.0,-.06],runs:0.9,clay:'#d39a6a',worn:'#bd7f4e',dust:'#d09460'},
 {name:'Dead', note:'slow, low', rub:.46,bounce:.53,uneven:.01,grip:.78,seam:.010,help:[.0,.0,-.07],runs:1.04,clay:'#c2b48e',worn:'#97835c',dust:'#b7a67d'},
 {name:'Hard', note:'fast, bouncy',rub:.29,bounce:.75,uneven:0,grip:.74,seam:.020,help:[-.06,-.01,.33],runs:1.1,clay:'#e2d8c0',worn:'#cbbd9c',dust:'#d8cdb2'}
];
// swing: movement in the air   slick: wet ball, hard to hold and to spin   soft: how well it comes off the bat   roll: speed the grass takes from a rolling ball every second, m/s
const skies=[
 {name:'Sunny', note:'spin grips',   swing:1,   grip:1.08,slick:0,soft:1,   roll:1.25,help:[.08,0,0],   cloud:.35,gray:0,  sun:1.05,amb:1,   near:120,far:620},
 {name:'Cloudy',note:'more swing',   swing:1.32,grip:1,   slick:0,soft:1,   roll:1.35,help:[0,.09,.03], cloud:1,  gray:.55,sun:.55, amb:1.28,near:120,far:600},
 {name:'Windy', note:'ball drifts',  swing:1.12,grip:1,   slick:0,soft:1,   roll:1.30,help:[.02,.02,.02],cloud:.8,gray:.12,sun:.95, amb:1.02,near:140,far:700},
 {name:'Humid', note:'less swing',swing:.80,grip:.96,slick:0,soft:.95,roll:1.40,help:[.03,.03,.0],cloud:.45,gray:.30,sun:.80,amb:1.14,near:50,far:330},
 {name:'Rain',  note:'slippery ball',swing:.92, grip:.72, slick:1,soft:.97, roll:1.90,help:[-.03,.02,.07],cloud:1.1,gray:.85,sun:.36,amb:1.30,near:45,far:300}
];
const times=[
 {name:'Day',    top:'#7ba3d8',mid:'#b9d2ea',low:'#f1ebdf',gray:'#a9adb8',clouds:'#ffffff',light:'#fff3dc',power:3.15,amb:1.75,fog:'#dfe3e4',hill:['#a9bacb','#86a08c'],way:[24,34,-27],dark:0},
 {name:'Evening',top:'#7c8bb8',mid:'#f0b982',low:'#ffdf9c',gray:'#a3949a',clouds:'#fff0cf',light:'#ffb966',power:3.15,amb:1.50,fog:'#eec797',hill:['#cda48c','#ab876c'],way:[36,14,-22],dark:.06},
 {name:'Night',  top:'#070c20',mid:'#131c3c',low:'#2c3860',gray:'#171d30',clouds:'#3a4568',light:'#f2f5ff',power:2.75,amb:1.05,fog:'#1a2340',hill:['#1b2342','#131a33'],way:[16,40,-19],dark:1}
];
let venue=0,dayTime=0,wind={x:0,z:0};
// Dew settles on a clear or humid night: the ball gets wet and skids on.
const dewy=()=>dayTime===2&&(weather===0||weather===3);
const slippery=()=>dewy()||skies[weather].slick>0;
function drawConditions(){
 surfaceType=pick(pitches.length);weather=[0,0,1,1,2,2,3,4][pick(8)];dayTime=[0,0,1,2,2][pick(5)];venue=Math.random()<(dayTime===2?.7:.4)?1:0;
 // A wet pitch needs a wet or grey sky; baked ones do not come with rain.
 if(surfaceType===3&&(weather===0||weather===2))weather=[1,3,4][pick(3)];
 if((surfaceType===2||surfaceType===4)&&weather===4)weather=[0,2][pick(2)];
 const blow=weather===2?5+Math.random()*3.5:weather===4?1.5+Math.random()*1.5:.4,side=Math.random()<.5?-1:1,a=(Math.random()-.5)*1.5;
 wind={x:side*cos(a)*blow,z:sin(a)*blow};
}
