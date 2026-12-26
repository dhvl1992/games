"use strict"
// Reverse ramp over the slips, from a slow-motion video of one real shot seen from the
// bowler's end. Depth is worked out from the length of the arms and legs. He jumps open:
// chest to the bowler, feet about a metre apart across the pitch. The front knee goes to the
// ground on the leg side, the back leg stays up on the off side. The bat hangs low to leg,
// drops under the ball and lifts it. Then he spins round to off with the bat, until his back
// is to the bowler and the bat is over his shoulder. To a ball at the waist or higher he
// stays in a half squat (rise). Rows as in square-cut.js.
const reverseRamp={
 knees:[[24,23],[50,50],[60,60],[60,60]],
 start:-.580,lift:-.480,top:-.260,plant:-.250,heelUp:.060,finish:.275,hold:.930,
 near:true,round:true,meet:.820,sweet:[.835,.35,.085],tipSpeed:26,ahead:.01,
 room:[-.75,1.25],stretch:0,level:.65,chestLead:.60,
 kneel:{leg:'L',from:-.270,to:-.030,pole:[.10,-1,.30],pitch:1.10,turn:6,rise:.20},
 step:{by:[.250,.220],from:-.560,to:-.380},
 pelvis:[[.035,.906,-.319],[.000,.760,-.520],[.050,.545,-.370],[.040,.560,-.370]],
 neck:[[.014,.262],[.260,.040],[.140,.170],[.020,.110]],
 hips:[2.369,76,34,-54],chest:[9.693,84,42,-88],
 tilt:[5.527,0,6,0],
 front:[[.19,-.22,0,15],[.020,-.960,0,70],[.020,-.980,0,60],[.020,-.980,0,60]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,12],
 lead:[[.4,-.5,.3],[.6,-.3,-.7],[.4,-1,-.2],[-.60,-.60,.55]],
 trail:[[-1,-.3,-.3],[.2,-.5,.8],[.2,-.6,.4],[-.50,-.60,-.60]],
 from:[-.67,.94,-.65],hit:[.70,-.50,.50],gloves:y=>.65+.55*(y-.45),
 track:[
  [-.306,[ .40, .56,-.56],[ .25,-.47,-.84],[ .85,.52,-.05]],
  [-.206,[ .40, .50,-.55],[ .22,-.50,-.84],[ .85,.52,-.09]],
  [-.156,[ .42, .48,-.42],[ .28,-.50,-.82],[ .80,.60,-.09]],
  [-.106,[ .46, .48,-.22],[ .58,-.50,-.64],[ .60,.79,-.08]],
  [-.062,[ .50, .53,-.03],[ .80,-.58,-.13],[ .50,.76, .20]],
  [-.031,[ .48, .58, .04],[ .80,-.56, .20],[ .35,.70, .50]],
  [ .040,[ .46, .78, .22],[ .64,-.32, .70],[-.05,.88, .42]],
  [ .084,[ .38, .96, .25],[ .30,-.03, .95],[-.10,.99, .05]],
  [ .128,[ .20,1.20, .18],[-.30, .50, .80],[-.05,.85,-.53]],
  [ .175,[ .02,1.36,-.02],[-.40, .90, .15],[-.05,-.10,-.99]],
  [ .275,[-.18,1.42,-.24],[-.45, .55,-.70],[-.20,-.75,-.60]]]
}
