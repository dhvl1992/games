"use strict"
// Slog sweep, from a slow-motion video of the shot seen from the bowler's end. Depth is
// worked out from the length of the arms and legs. The front foot goes a long way down the
// pitch and out to leg, clear of the ball. The back foot moves a little across, its heel comes
// up and the back knee goes to the ground (kneel). The head stays still over the ball. The
// bat comes from high behind him, down and round with long arms, from low to high. Arms and
// bat reach out to leg in one line, then the bat goes up and ends behind his head.
// Rows as in square-cut.js.
const slogSweep={
 knees:[[24,23],[34,40],[60,60],[60,60]],
 start:-.560,lift:-.440,top:-.240,plant:-.170,heelUp:.060,finish:.350,hold:.930,
 near:true,meet:1.120,sweet:[1.220,.35,.085],tipSpeed:38,ahead:.02,
 room:[-.75,.75],stretch:0,level:.70,chestLead:.70,heelFirst:.30,
 kneel:{from:-.400,to:-.060,pole:[.35,-1,-.12]},
 step:{by:[0,.480],from:-.560,to:-.440},
 pelvis:[[.035,.906,-.319],[.130,.700,-.070],[.250,.555,-.020],[.230,.560,.000]],
 neck:[[.014,.262],[.090,.340],[.080,.330],[-.040,.280]],
 hips:[2.369,12,84,118],chest:[9.693,-16,106,150],
 tilt:[5.527,4,-24,-6],
 front:[[.19,-.22,0,15],[.600,-.060,.03,84],[.660,-.100,0,96],[.660,-.100,0,96]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.340,to:.300,turned:-.080,lifted:-.070,back:72,heel:1.05,front:126,toe:0,open:[0,0],hop:0},
 lead:[[.4,-.5,.3],[.3,-.7,.6],[.8,-.1,-.5],[.3,-1,-.5]],
 // elbow: the front elbow points down at the ball, seen from the shoulder (see flick.js).
 elbow:[[-.15,[.1,-.24,-.12,0]],[-.07,[.1,-.24,-.12,40]],[.05,[.1,-.24,-.12,40]],[.14,[.1,-.24,-.12,0]]],
 trail:[[-1,-.3,-.3],[-.5,-1,.1],[.1,-1,.3],[.5,-.8,.3]],
 from:[-.65,.98,-.17],hit:[.70,-.48,.50],
 gloves:y=>.70+.35*(y-.38),
 track:[
  [-.330,[ .10,1.05, .52],[-.30,.94, .12],[ .10,-.05,.99]],
  [-.240,[ .15, .88, .60],[-.55,.83,-.04],[ .05,.05,.99]],
  [-.175,[ .22, .77, .62],[-.80,.58,-.08],[ .02,.15,.98]],
  [-.130,[ .28, .70, .58],[-.97,.14, .12],[ .12,.10,.98]],
  [-.087,[ .36, .67, .50],[-.76,-.30,.56],[ .58,.05,.80]],
  [-.050,[ .46, .67, .37],[-.34,-.62,.70],[ .88,.05,.46]],
  [ .029,[ .66, .70, .03],[ .95,-.22,-.12],[ .02,.35,-.93]],
  [ .073,[ .68, .80,-.10],[ .76,.18,-.61],[-.55,.35,-.75]],
  [ .130,[ .62, .95,-.22],[ .34,.42,-.84],[-.88,.10,-.45]],
  [ .206,[ .50,1.14,-.26],[ .06,.74,-.67],[-.97,-.05,-.20]],
  [ .250,[ .40,1.24,-.18],[-.50,.84,-.20],[-.50,-.10,.85]],
  [ .300,[ .22,1.27,-.17],[-.82,.36, .44],[ .47,0,.88]],
  [ .350,[ .12,1.23,-.11],[-.36,-.06,.93],[ .93,0,.36]]]
}
