"use strict"
// Inside-out loft. The joints were read from a chart with a front and a side view.
// He makes room to leg of the ball and stays side-on, with the head over his hands.
// The front arm hangs nearly straight and the bat comes down upright, from inside
// the line, and goes out to extra cover. Then the chest opens, the back heel comes
// up and the hands finish above his head, the bat level over the helmet. It stops
// there and does not drop behind his back. Rows as in square-cut.js.
const insideOut={
 knees:[[24,23],[34,36],[30,50],[14,46]],
 start:-.540,lift:-.420,top:-.180,plant:-.100,heelUp:.080,finish:.360,hold:.930,
 near:true,meet:.850,sweet:[.460,.45,.085],tipSpeed:38,choke:.16,
 // Room for the arms: a little less for a low ball, which he has to reach down to.
 apart:y=>.06+.10*smooth(.16,.42,y),
 room:[-.75,.75],stretch:0,level:1.00,chestLead:.60,
 pelvis:[[.035,.906,-.319],[.150,.860,-.300],[.320,.850,-.290],[.360,.880,-.260]],
 neck:[[.014,.262],[.030,.340],[-.090,.365],[-.120,.200]],
 hips:[2.369,2,32,68],chest:[9.693,-22,34,84],
 tilt:[5.527,4,-26,-10],
 front:[[.19,-.22,0,15],[.540,-.190,.03,50],[.620,-.190,0,62],[.620,-.190,0,62]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.25,62],
 lead:[[.4,-.5,.3],[.6,-.5,.2],[.3,-1,-.3],[.7,.2,-.6]],
 trail:[[-1,-.3,-.3],[-1,-.2,.2],[-.6,-.8,.1],[.1,-.6,.7]],
 from:[-.35,1.38,-.12],hit:[.24,-.97,.02],
 track:[
  [-.330,[-.10,1.08, .10],[-.35,.90, .20],[-.20,-.05,.97]],
  [-.150,[-.08,1.14, .16],[-.45,.88, .12],[-.05,-.05,.99]],
  [-.056,[ .32, .97, .20],[-.90,-.28, .25],[ .25,-.95, .10]],
  [ .062,[ .82,1.12, .18],[ .80,-.05,.58],[ .05,1,0]],
  [ .130,[ .82,1.42, .14],[ .48, .78,.38],[-.75,.60,-.25]],
  [ .210,[ .68,1.64, .08],[-.40, .88,.16],[-.90,-.40,-.10]],
  [ .340,[ .56,1.72, .04],[-.96, .14,.16],[-.12,-1,0]]]
}
