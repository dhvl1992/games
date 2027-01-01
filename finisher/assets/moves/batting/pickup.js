"use strict"
// Pick-up over leg. The joints were read from photographs at the bowler's end.
// The front foot comes forward and the leg straightens over it, so the weight is
// on a firm front leg while the bat is still up. Then the body turns and the bat
// meets the ball beside the ribs. He keeps turning: the front leg swings away to
// leg onto its heel and the bat ends round behind his neck. Rows as in square-cut.js.
const pickupShot={
 knees:[[24,23],[26,30],[10,42],[17,42]],
 start:-.540,lift:-.420,top:-.190,plant:-.110,heelUp:.060,finish:.330,hold:.930,
 step:{by:[.08,.120],from:-.540,to:-.420},near:true,meet:.950,sweet:[.950,.45,.085],tipSpeed:30,
 room:[-.75,.75],stretch:0,level:1.22,chestLead:.70,
 pelvis:[[.035,.906,-.319],[.070,.895,-.100],[.290,.920,.080],[.180,.905,.080]],
 neck:[[.014,.262],[.060,.340],[.080,.240],[-.070,.270]],
 hips:[2.369,4,56,104],chest:[9.693,-16,80,128],
 tilt:[5.527,4,-32,-4],
 front:[[.19,-.22,0,15],[.380,.130,.03,40],[.420,.190,0,54],[.420,.190,0,54]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.300,to:.460,back:84,heel:.60,front:104,toe:.42,open:[-.02,-.42],hop:.08},
 lead:[[.4,-.5,.3],[.4,-.7,-.5],[.3,-.9,-.5],[.2,-1,-.3]],
 trail:[[-1,-.3,-.3],[-.7,-.7,-.4],[-.2,-1,.6],[.5,-.3,.6]],
 // The bat comes straight down and turns to leg only at the ball (late), with the front elbow pointing down (elbow). See flick.js.
 late:[-.30,.8,.80],
 elbow:[[-.17,[.1,-.2,-.1,0]],[-.09,[0,-.25,-.15,60]],[.05,[0,-.25,-.15,60]],[.15,[.1,-.2,-.1,0]]],
 from:[-.60,1.45,-.10],hit:[.75,-.40,.40],follow:.50,
 gloves:y=>1.08+.50*(y-.75),
 track:[
  [-.330,[-.16,1.00, .02],[-.88,.44, .15],[-.10,.10,1]],
  [-.152,[-.04,1.12, .22],[-.66,.72, .20],[-.10,.10,1]],
  [-.092,[ .24,1.00, .22],[-.88,-.30,.36],[ .15,-.90, .40]],
  [-.046,[ .42,1.06, .14],[-.10,-.74,.52],[ .55,-.55,-.50]],
  [ .068,[ .46,1.32, .05],[ .60,.18,-.78],[-.60,.30,-.70]],
  [ .140,[ .36,1.47,-.06],[-.35,.72,-.60],[-.80,-.50,-.10]],
  [ .212,[ .30,1.54,-.12],[-.86,.50,.10],[-.40,-.70,.50]],
  [ .330,[ .24,1.53,-.08],[-.77,-.19,.61],[-.50,-.50,-.60]]]
}
