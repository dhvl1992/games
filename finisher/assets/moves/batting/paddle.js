"use strict"
// Paddle sweep, from a slow-motion video of one real shot seen from the bowler's end. Depth
// is worked out from the length of the arms and legs. The front foot lands in line, inside
// the ball, and the back knee goes to the ground. He stays upright, the head over the front
// foot. The bat does not come round from the side: it falls over in front of him from high.
// It meets the ball outside the front pad, on the leg side, with both arms long and pointing
// down, and only helps it on its way. It stops there, low, pointing down and out to leg.
// Rows as in square-cut.js.
const paddleSweep={
 knees:[[24,23],[34,40],[60,60],[60,60]],
 start:-.560,lift:-.440,top:-.220,plant:-.150,heelUp:.060,finish:.220,hold:.930,
 near:true,meet:1.140,sweet:[1.240,.35,.085],tipSpeed:24,ahead:.01,
 room:[-.95,.75],stretch:0,level:.58,chestLead:.70,heelFirst:.30,
 kneel:{from:-.400,to:-.080,pole:[.35,-1,.06]},
 step:{by:[0,.560],from:-.560,to:-.440},
 pelvis:[[.035,.906,-.319],[.150,.690,.160],[.260,.525,.285],[.270,.525,.270]],
 neck:[[.014,.262],[.100,.220],[.200,.000],[.200,.010]],
 hips:[2.369,12,84,98],chest:[9.693,-2,104,124],
 tilt:[5.527,4,-14,-12],
 front:[[.19,-.22,0,15],[.620,.260,.03,84],[.690,.275,0,92],[.690,.275,0,92]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.340,to:.300,turned:-.080,lifted:-.080,back:80,heel:1.10,front:98,toe:0,open:[0,0],hop:0},
 lead:[[.4,-.5,.3],[.3,-.7,.6],[.5,-.7,-.6],[.4,-.7,-.7]],
 trail:[[-1,-.3,-.3],[-.5,-1,.1],[.4,-1,.5],[.4,-1,.5]],
 from:[-.70,.96,.40],hit:[.78,-.48,-.38],gloves:y=>.58+.40*(y-.35),
 track:[
  [-.250,[ .28,1.03, .80],[-.25,.96,-.06],[ .96,.25,.10]],
  [-.190,[ .34,1.02, .68],[-.25,.96, .06],[ .95,.25,.15]],
  [-.144,[ .42, .97, .53],[-.10,.90, .40],[ .90,.20,-.25]],
  [-.090,[ .52, .84, .38],[ .32,.80, .48],[ .55,.10,-.75]],
  [-.045,[ .62, .68, .20],[ .84,.28, .42],[ .25,.05,-.95]],
  [ .045,[ .76, .53, .02],[ .62,-.56,-.52],[-.20,.45,-.85]],
  [ .090,[ .75, .52,-.03],[ .44,-.55,-.70],[-.45,.55,-.70]],
  [ .140,[ .74, .52,-.06],[ .32,-.47,-.80],[-.60,.60,-.55]],
  [ .220,[ .72, .52,-.08],[ .25,-.40,-.87],[-.65,.65,-.45]]]
}
