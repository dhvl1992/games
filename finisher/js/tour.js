"use strict"
// ---------- between two overs the camera flies round the ground ----------
// Five seconds of the stadium, then you say who bowls. A tap ends it at once. Not in a quick match, and not for who wants less motion.
let touring=null,tourTurn=pick(3)
const tourLength=5.4,tourEye=new V(0,0,0)
// The best side of each ground, as a bearing (0 is behind the batter): there the camera looks.
const bestSide=[[0,2.2,-1.6],[1.57,4.71,.15],[0,.7,-.7],[0,.8,-.8],[0,.9,-.9],[0,.8,-.8]]
// Each way gives the place of the camera, the place it looks at, and how near: [x,y,z, x,y,z, lens]. k runs from 0 to 1.
const tourWays=[
 // High over the stands, slowly round and down.
 k=>{const a=touring.from+.70*(k-.5),r=lerp(90,76,k);return [sin(a)*r,lerp(70,54,k),cos(a)*r,0,4,0,portrait?.56:.90]},
 // Just over the grass, across to the stand on the other side and up along it.
 k=>{const a=touring.from+.50*(k-.5),r=lerp(46,60,k),b=touring.from+PI+.16-.32*k;return [sin(a)*r,lerp(5.2,15,ease(k)),cos(a)*r,sin(b)*92,lerp(11,13,k),cos(b)*92,portrait?.78:1.05]},
 // From the top row, over the heads of the crowd, down towards the pitch.
 k=>{const a=touring.from-.42*(k-.5),r=lerp(78,62,ease(k)),b=a+PI;return [sin(a)*r,lerp(29,18,ease(k)),cos(a)*r,sin(b)*lerp(76,40,k),lerp(9,4,k),cos(b)*lerp(76,40,k),portrait?.62:.95]}
]
function startTour(){
 if(!history.length||calm||compact||phase!=='choose'||day5&&history.length%60)return
 touring={at:performance.now(),way:tourWays[tourTurn++%tourWays.length],from:bestSide[venue][tourTurn%3]+PI}
 $('moment').innerHTML='<b></b><span></span>';$('moment').firstChild.textContent=grounds[venue].name;$('moment').lastChild.textContent='End of over '+(dayOvers-oversLeft+floor(history.length/6))
 document.body.classList.add('tour')
}
function endTour(){
 if(!touring)return
 touring=null;document.body.classList.remove('tour');cover=performance.now()
}
function tourShot(){
 const t=(performance.now()-touring.at)*.001,k=clamp(t/tourLength);if(k>=1){endTour();return false}
 elapsed=2;shot=null
 hitter.hidden=keeper.hidden=bowler.hidden=ump.hidden=runner.hidden=false;hitter.moving=runner.moving=false;poseHitter(1)
 for(const f of field)f.hidden=false
 const [x,y,z,ax,ay,az,lens]=touring.way(k),d=hypot(ax-x,az-z)
 setCamera(x,y,z,Math.atan2(ax-x,z-az),.50-lens*(y-ay)/d,lens)
 showBall(null);show(0,0,tourEye,40);return true
}
choose=(old=>function(){endTour();old();startTour()})(choose)
pickBowler=(old=>function(i){endTour();old(i)})(pickBowler)
reset=(old=>function(again){endTour();old(again)})(reset)
coverShot=(old=>function(){if(!touring||!tourShot())old()})(coverShot)
addEventListener('pointerdown',e=>{if(touring&&performance.now()-touring.at>350){endTour();e.preventDefault();e.stopPropagation()}},true)
