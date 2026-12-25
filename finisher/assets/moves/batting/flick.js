"use strict"
// Flick. The joints were read from photographs at the bowler's end. The bat goes
// up as the back foot goes back, then the front foot comes into the line of the
// ball with the head well over it. The bat comes down past the leg side of the
// front pad, the full face looks to leg at the ball, and the wrists carry it up
// beside the front shoulder. Rows as in square-cut.js.
const flickShot={
 knees:[[24,23],[32,30],[30,24],[17,39]],
 start:-.540,lift:-.380,top:-.170,plant:-.090,heelUp:.060,finish:.300,hold:.930,
 step:{by:[-.140,.240],from:-.540,to:-.360},near:true,meet:.800,sweet:[.800,.45,.085],tipSpeed:32,
 room:[-.75,.75],stretch:0,level:1.00,chestLead:.70,
 pelvis:[[.035,.906,-.319],[.030,.870,-.100],[.235,.845,.150],[.280,.880,.195]],
 neck:[[.014,.262],[.080,.330],[.215,.310],[.160,.150]],
 hips:[2.369,0,38,70],chest:[9.693,-18,62,82],
 tilt:[5.527,8,-18,-10],
 front:[[.19,-.22,0,15],[.380,.220,.03,55],[.440,.310,0,76],[.440,.310,0,76]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 // After the ball the back foot comes round on its toe and drags in behind him.
 swivel:{from:-.060,to:.300,back:60,heel:.45,front:76,toe:0,open:[0,0],drag:[.04,.16]},
 lead:[[.4,-.5,.3],[.45,-.6,-.7],[.45,-.6,-.8],[-.1,-.6,-.8]],
 trail:[[-1,-.3,-.3],[-.3,-1,0],[0,-1,.1],[.4,-.9,.3]],
 from:[-.60,1.34,-.10],hit:[.32,-.90,.25],follow:.50,
 gloves:y=>.93+.32*(y-.40),
 track:[
  [-.320,[-.24,1.00, .14],[-.74,.52, .43],[-.35,.05, .93]],
  [-.170,[-.10, .92, .22],[-.64,.60, .48],[-.30,.10, .95]],
  [-.074,[ .25, .89, .29],[-.76,-.06,.65],[ .62,-.10, .78]],
  [ .055,[ .50,1.00, .06],[ .72,-.66,-.22],[.10,-.20,-.97]],
  [ .125,[ .54,1.04,.00],[ .68,.60,-.42],[.10,-.60,-.80]],
  [ .300,[ .46,1.08,-.01],[ .02,1,-.05],[.75,0,-.66]]]
}
