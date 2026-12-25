"use strict"
// Inside-out loft, from a video of two such shots seen from the bowler's end; the side
// view comes from a chart. He makes room to leg of the ball and leans out over it. The
// bat starts up beside his head, comes down inside and slants out to the off side at the
// ball, away from his body. Then the chest turns to the bowler and the hands go across
// him, up past the leg side of his head, and the bat goes over the front shoulder.
// Rows as in square-cut.js.
const insideOut={
 knees:[[24,23],[34,36],[30,50],[14,46]],
 start:-.540,lift:-.420,top:-.180,plant:-.100,heelUp:.080,finish:.360,hold:.930,
 near:true,meet:.850,sweet:[.460,.45,.085],tipSpeed:38,choke:.16,
 // Room for the arms: a little less for a low ball, which he has to reach down to.
 apart:y=>.02+.06*smooth(.16,.42,y),
 room:[-.75,.75],stretch:0,level:1.00,chestLead:.60,
 pelvis:[[.035,.906,-.319],[.150,.860,-.300],[.320,.850,-.290],[.360,.880,-.260]],
 neck:[[.014,.262],[.030,.340],[-.070,.425],[-.170,.200]],
 hips:[2.369,0,40,86],chest:[9.693,-26,46,116],
 tilt:[5.527,4,-34,-16],
 front:[[.19,-.22,0,15],[.540,-.190,.03,50],[.620,-.190,0,62],[.620,-.190,0,62]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.25,62],
 lead:[[.4,-.5,.3],[.6,-.5,.2],[.5,.6,-.6],[.4,.6,-.7]],
 trail:[[-1,-.3,-.3],[-1,-.2,.2],[-.6,-.8,.1],[.4,.2,.8]],
 from:[-.30,1.26,-.55],hit:[.08,-.82,.56],
 track:[
  [-.330,[-.12,1.12, .18],[-.40,.90,-.02],[-.10,-.05,.99]],
  [-.150,[-.18,1.19, .31],[-.60,.78,-.14],[ .05,-.25,.96]],
  [-.056,[ .22,1.00, .16],[-.95,-.10,-.22],[ .05,-.90, .40]],
  [ .055,[ .64,1.17, .00],[ .55,-.10, .83],[ .15,.98, .02]],
  [ .110,[ .62,1.48,-.24],[ .30, .90, .24],[-.78,.50,-.35]],
  [ .170,[ .52,1.68,-.32],[-.30, .95,-.08],[-.95,-.22,-.15]],
  [ .340,[ .36,1.76,-.34],[-.90, .10,-.42],[-.12,-1,0]]]
}
