"use strict"
// Hook, for a ball between the shoulder and the head. The joints were read from a
// chart with a front and a side view. He goes back and across, leans back,
// and hits with long arms and a level bat. Then he turns on the ball
// of his back foot, the front knee comes up (kick) and goes down again, and the bat
// goes right round over the front shoulder. Rows as in square-cut.js.
const hookShot={
 knees:[[24,23],[34,34],[24,30],[26,46]],
 start:-.540,lift:-.420,top:-.165,plant:-.090,heelUp:.060,finish:.380,hold:.930,
 step:{by:[-.160,.360],from:-.540,to:-.300},near:true,meet:.950,sweet:[.950,1,.300],tipSpeed:27,
 room:[-.75,.75],stretch:0,level:1.47,cap:1.52,chestLead:.70,
 pelvis:[[.035,.906,-.319],[-.170,.870,.020],[-.060,.890,.070],[-.110,.900,.060]],
 neck:[[.014,.262],[.020,.200],[-.150,.220],[-.200,.260]],
 hips:[2.369,-8,84,112],chest:[9.693,-26,122,146],
 tilt:[5.527,2,-14,-4],
 front:[[.19,-.22,0,15],[.200,.020,.02,32],[.220,-.140,0,58],[.220,-.140,0,58]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.120,to:.300,back:86,heel:.45,front:96,toe:0,open:[.02,-.09],hop:0},
 kick:{from:.050,to:.300,down:.500,flat:.925,over:[.20,-.12],foot:[.30,.35,-.16],toe:.35},
 lead:[[.4,-.5,.3],[.5,-.6,-.4],[.5,-.4,-.8],[.2,-1,-.4]],
 trail:[[-1,-.3,-.3],[-.3,-.9,.4],[.1,-.9,.4],[.5,-.4,.3]],
 from:[-.72,1.46,-.30],hit:[.82,-.10,.50],flatHigh:true,
 // He keeps the same distance from the hands, whichever way he hits, and is closer to a higher ball.
 along:(x,y)=>x+.470+1.1*max(0,y-1.5)+.3*max(0,1.42-y),
 track:[
  [-.320,[-.18,1.16, .37],[-.32,.86, .38],[-.10,0,1]],
  [-.178,[-.32,1.40, .36],[-.52,.84, .10],[-.30,0,.95]],
  [-.078,[-.02,1.42, .35],[-.52,.14, .84],[.80,-.20,.50]],
  [ .048,[ .50,1.49, .02],[ .70,.10,-.70],[-.45,.45,-.55]],
  [ .098,[ .46,1.53,-.16],[ .06,.36,-.93],[-.90,.10,-.10]],
  [ .152,[ .27,1.56,-.22],[-.62,.70,-.30],[-.70,-.65,-.20]],
  [ .215,[ .00,1.60,-.14],[-.86,.28, .42],[-.30,-.80,.40]],
  [ .380,[-.10,1.54,-.10],[-.60,-.60,.50],[-.40,-.50,-.60]]]
}
