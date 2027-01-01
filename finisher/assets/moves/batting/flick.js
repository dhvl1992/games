"use strict"
// Flick. The joints were read from photographs at the bowler's end. The bat goes
// up as the back foot goes back, then the front foot comes into the line of the
// ball with the head well over it. The bat comes down past the leg side of the
// front pad, the full face looks to leg at the ball, and the wrists carry it up
// beside the front shoulder. Rows as in square-cut.js.
const flickShot={
 knees:[[24,23],[32,30],[30,24],[17,39]],
 start:-.540,lift:-.380,top:-.170,plant:-.090,heelUp:.060,finish:.300,hold:.930,
 step:{by:[-.140,.240],from:-.540,to:-.360},near:true,meet:.970,sweet:[.970,.45,.085],tipSpeed:32,
 room:[-.75,.75],stretch:0,level:1.00,chestLead:.70,
 pelvis:[[.035,.906,-.319],[.030,.870,-.100],[.235,.845,.150],[.280,.880,.195]],
 neck:[[.014,.262],[.080,.330],[.120,.310],[.160,.150]],
 hips:[2.369,0,60,70],chest:[9.693,-18,95,97],
 tilt:[5.527,8,-18,-10],
 front:[[.19,-.22,0,15],[.380,.220,.03,55],[.440,.310,0,76],[.440,.310,0,76]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 // After the ball the back foot comes round on its toe and drags in behind him.
 swivel:{from:-.060,to:.300,back:60,heel:.45,front:76,toe:0,open:[0,0],drag:[.04,.16]},
 // pin: the last moment (seconds) before the ball where the bat is free. Until then it comes straight down and turns to leg only at the ball.
 pin:.006,late:[-.67,1.02],
 // elbow: where the front elbow is, seen from the shoulder: a little in front, below it and to leg, so that the forearm goes straight down to the grip.
 elbow:[[-.17,[.2,-.2,0,0]],[-.08,[.14,-.16,-.20,20]],[-.03,[.20,-.11,-.20,35]],[.06,[.20,-.11,-.20,35]],[.16,[.1,-.1,-.25,0]]],
 // The front elbow stays in front of his chest and below the shoulder until the ball, both arms reach out to the bowler.
 bend:[[-.54,[.4,-.5,.3]],[-.17,[.5,-.8,0]],[-.07,[.6,-1,-.1]],[.06,[.6,-1,-.25]],[.15,[.3,-.9,-.5]],[.30,[-.1,-.6,-.8]]],high:-9,glide:.4,
 lead:[[.4,-.5,.3],[.45,-.6,-.7],[.45,-.6,-.8],[-.1,-.6,-.8]],
 trail:[[-1,-.3,-.3],[-.3,-1,0],[0,-1,.1],[.4,-.9,.3]],
 from:[-.60,1.34,-.10],hit:[.32,-.90,.25],follow:.50,
 gloves:y=>.93+.32*(y-.40),
 track:[
  [-.320,[-.24,1.00, .14],[-.76,.55, .36],[-.35,-.10, .93]],
  [-.170,[-.10, .94, .22],[-.70,.64, .30],[-.35,-.35, .87]],
  [-.089,[ .28, .92, .25],[-.95,-.10,.30],[ .15,-.90, .40]],
  [-.043,[ .46, .96, .11],[-.24,-.78,.30],[ .55,-.60,-.50]],
  [ .062,[ .64,1.00,.08],[ .72,-.66,-.22],[.10,-.20,-.97]],
  [ .125,[ .60,1.04,.03],[ .68,.60,-.42],[.10,-.60,-.80]],
  [ .300,[ .46,1.08,-.01],[ .02,1,-.05],[.75,0,-.66]]]
}
