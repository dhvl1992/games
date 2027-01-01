"use strict"
// Pull. The joints were read from two sets of photographs: the legs and the
// swivel from one, the hands and the path of the bat from the other. He goes
// back and across into the line of the ball, hits it out in front with long
// arms and the chest open, and the whole body swivels on the back foot until
// the front foot is only on its heel. Rows as in square-cut.js.
// The face looks where the ball goes, then rolls over to the ground, and looks
// to the leg side when the bat is up.
const pullShot={
 knees:[[24,23],[34,34],[18,22],[9,13]],
 start:-.540,lift:-.420,top:-.165,plant:-.090,heelUp:.060,finish:.330,hold:.930,
 step:{by:[-.160,.360],from:-.540,to:-.300},near:true,meet:.940,sweet:[.940,1,.300],tipSpeed:25.5,wrists:.12,
 room:[-.75,.75],stretch:0,level:1.12,cap:1.48,chestLead:.70,
 pelvis:[[.035,.906,-.319],[-.170,.870,.020],[-.060,.890,.070],[-.110,.900,.060]],
 neck:[[.014,.262],[.050,.200],[.150,.060],[-.030,.010]],
 hips:[2.369,-8,46,84],chest:[9.693,-26,78,116],
 tilt:[5.527,2,-10,0],
 front:[[.19,-.22,0,15],[.200,.060,.02,32],[.220,-.005,0,58],[.220,-.005,0,58]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 // Both feet turn with him: the back one on its toe, the front one on its heel.
 swivel:{from:-.120,to:.300,back:78,heel:.20,front:112,toe:.42,open:[.02,-.09]},
 lead:[[.4,-.5,.3],[.5,-.6,-.4],[.2,-.7,-.7],[.2,-.7,-.6]],
 trail:[[-1,-.3,-.3],[-.3,-.9,.4],[.1,-.9,.4],[.2,-.9,-.1]],
 from:[-.72,1.38,-.30],hit:[.82,-.25,.50],flatHigh:true,
 track:[
  [-.320,[-.18,1.13, .37],[-.32,.86, .38],[-.10,0,1]],
  [-.178,[-.40,1.37, .41],[-.70,.42,-.52],[-.45,0,.89]],
  [-.082,[ .01,1.30, .35],[-.56,.10, .82],[.80,-.20,.50]],
  [ .072,[ .43,1.21,-.08],[ .64,.03,-.77],[-.10,-.95,-.20]],
  [ .142,[ .30,1.36,-.26],[ .05,.50,-.86],[-.10,-.86,-.50]],
  [ .330,[ .10,1.60,-.30],[-.20,.97,-.10],[-.30,-.10,-.95]]]
}
