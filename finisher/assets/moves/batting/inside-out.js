"use strict"
// Inside-out loft, from a video of the shot seen from the bowler's end; the side view
// of the legs comes from a chart. He makes room to leg of the ball and leans out over it.
// The bat comes down inside and slants out to the off side at the ball, away from his
// body. The front elbow is high, level with the shoulder, and points at the bowler; the
// forearm hangs straight down from it. Then the chest turns to the bowler and the hands
// go across him, up past the leg side of his head. The same face stays to the bowler and
// the bat stops over the helmet. Rows as in square-cut.js.
const insideOut={
 knees:[[24,23],[34,38],[28,52],[16,46]],
 start:-.540,lift:-.420,top:-.180,plant:-.100,heelUp:.080,finish:.360,hold:.930,
 near:true,meet:.850,sweet:[.740,.45,.085],tipSpeed:38,long:y=>.04-.08*smooth(.42,.62,y),
 // Room for the arms: a little less for a low ball, which he has to reach down to.
 apart:y=>.02+.06*smooth(.16,.42,y),
 room:[-.75,.75],stretch:0,level:1.00,ahead:0,chestLead:.60,
 pelvis:[[.035,.906,-.319],[.150,.860,-.300],[.320,.850,-.290],[.360,.880,-.260]],
 neck:[[.014,.262],[.030,.340],[.110,.405],[-.170,.200]],
 hips:[2.369,0,40,86],chest:[9.693,-26,60,112],
 tilt:[5.527,4,-34,-16],
 front:[[.19,-.22,0,15],[.540,-.190,.03,50],[.620,-.190,0,62],[.620,-.190,0,62]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.25,62],
 lead:[[.4,-.5,.3],[.6,-.5,.2],[1,.7,.1],[.6,.5,-.6]],
 trail:[[-1,-.3,-.3],[-.8,-.6,.2],[.1,-1,-.6],[.4,-1,.1]],
 from:[-.30,1.26,-.55],hit:[.08,-.82,.56],
 track:[
  [-.330,[-.12,1.12, .23],[-.40,.90,-.02],[-.10,-.05,.99]],
  [-.150,[-.18,1.19, .38],[-.60,.78,-.14],[ .05,-.25,.96]],
  [-.056,[ .22,1.00, .22],[-.95,-.10, .05],[ .05,-.90, .40]],
  [ .040,[ .87,1.14, .13],[ .45,-.62, .64],[ .84,.54,-.07]],
  [ .080,[ .82,1.30, .04],[ .80,-.20, .57],[ .30,.95,-.09]],
  [ .130,[ .68,1.54,-.12],[ .35, .55, .76],[ .75,.45,-.48]],
  [ .195,[ .50,1.73,-.27],[-.15, .45, .88],[ .90,.36, 0]],
  [ .340,[ .36,1.80,-.34],[-.50, .40, .77],[ .80,.15,.46]]]
}
