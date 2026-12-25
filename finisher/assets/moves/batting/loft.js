"use strict"
// Lofted drive. The joints were read from photographs at the bowler's end. The
// front foot lands to leg of the ball, which clears the front leg and gives the
// arms room. The front knee bends outwards over the foot, the back knee drops, and
// the head leans over to the ball. The bat comes down behind the hands, goes
// through under the ball and ends over his head. Rows as in square-cut.js.
const loftedDrive={
 knees:[[24,23],[38,32],[42,54],[48,84]],low:[[54,66],[58,92]],
 start:-.540,lift:-.420,top:-.180,plant:-.100,heelUp:.060,finish:.340,hold:.930,
 step:{by:[-.060,.100],from:-.540,to:-.420},near:true,meet:.900,sweet:[.900,.40,.085],tipSpeed:38,
 room:[-.75,.75],stretch:0,level:.99,cap:.90,chestLead:.70,
 pelvis:[[.035,.906,-.319],[.080,.850,-.250],[.280,.780,-.190],[.320,.760,-.180]],
 neck:[[.014,.262],[.070,.390],[.130,.420],[-.050,.360]],
 hips:[2.369,0,38,60],chest:[9.693,-14,42,76],
 tilt:[5.527,0,-22,-12],
 front:[[.19,-.22,0,15],[.480,-.170,.03,35],[.620,-.190,0,48],[.620,-.190,0,48]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.220,to:.340,back:76,heel:1.05,front:48,toe:0,open:[0,0],hop:0,splay:62},
 lead:[[.4,-.5,.3],[.5,-.5,-.4],[.6,-.5,-.7],[.8,-.5,-.4]],
 trail:[[-1,-.3,-.3],[-.5,-.9,.3],[-.2,-1,.1],[.8,-.5,.4]],
 from:[-.50,1.22,-.05],hit:[.35,-.92,.16],upright:true,follow:.30,
 gloves:y=>min(y+.60,.90+.58*(y-.30)),
 track:[
  [-.330,[-.16,1.00, .05],[-.75,.48, .45],[-.35,.10, .93]],
  [-.170,[-.12,1.12, .08],[-.60,.76, .25],[ .10,-.20, .97]],
  [-.056,[ .34, .86, .10],[-.92,-.30,.24],[ .30,-.94, .10]],
  [ .072,[ .66,1.08, .11],[ .74,-.64,.10],[ .65,.75, 0]],
  [ .146,[ .66,1.34, .12],[ .55,.83,-.05],[-.83,.55, 0]],
  [ .210,[ .50,1.53, .16],[-.30,.95,-.02],[-.95,-.30,0]],
  [ .340,[ .37,1.64, .26],[-.80,.60, .05],[-.60,-.80,0]]]
}
