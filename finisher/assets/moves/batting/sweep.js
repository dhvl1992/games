"use strict"
// Sweep along the ground, from a slow-motion video of one real shot seen from the bowler's
// end and from the off side. A long front stride in line with the ball, the back knee and
// shin on the ground, the hips low and the chest leaning far forward, so the head is over
// the front knee. He meets the ball a long way in front with nearly straight arms and a
// nearly level bat that points at the bowler. The bat goes on round to leg, stays below the
// shoulders and ends pointing back past his front side. Rows as in square-cut.js.
const placedSweep={
 knees:[[24,23],[34,44],[70,60],[70,60]],
 start:-.560,lift:-.440,top:-.220,plant:-.150,heelUp:.060,finish:.340,hold:.930,
 near:true,meet:1.500,sweet:[1.535,.35,.085],back:.050,tipSpeed:26,ahead:.02,
 room:[-.75,.75],stretch:0,level:.50,chestLead:.70,heelFirst:.30,
 kneel:{from:-.400,to:-.080,pole:[.35,-1,0]},
 step:{by:[0,.270],from:-.560,to:-.440},
 pelvis:[[.035,.906,-.319],[.190,.660,.020],[.340,.516,.060],[.340,.525,.040]],
 neck:[[.014,.262],[.230,.240],[.360,.150],[.310,.130]],
 hips:[2.369,20,82,104],chest:[9.693,-4,106,138],
 tilt:[5.527,4,-10,-4],
 front:[[.19,-.22,0,15],[.800,-.020,.03,84],[.900,-.030,0,88],[.900,-.030,0,88]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.340,to:.300,turned:-.080,lifted:-.080,back:84,heel:1.15,front:96,toe:0,open:[0,0],hop:0},
 lead:[[.4,-.5,.3],[.3,-.7,.6],[.3,-.8,-.5],[.2,-.8,-.7]],
 trail:[[-1,-.3,-.3],[-.5,-1,.1],[.2,-1,.4],[.4,-.8,.4]],
 from:[-.86,.78,-.05],hit:[.94,-.26,.20],gloves:y=>.50+.50*(y-.35),
 track:[
  [-.260,[ .32,1.02, .60],[-.15,.98, .08],[ .10,0,.99]],
  [-.180,[ .50, .84, .68],[-.30,.91,-.24],[ .10,.25,.96]],
  [-.140,[ .62, .75, .66],[-.55,.80,-.05],[ .10,.12,.98]],
  [-.105,[ .78, .60, .58],[-.62,.40, .60],[ .60,0,.75]],
  [-.070,[ .94, .53, .47],[-.40,.00, .90],[ .90,.10,.42]],
  [-.035,[1.06, .50, .32],[ .30,-.32,.88],[ .92,.20,-.30]],
  [ .060,[1.12, .52,-.02],[ .74,-.02,-.66],[-.62,.35,-.70]],
  [ .110,[1.00, .54,-.10],[ .28,.12,-.94],[-.92,.25,-.28]],
  [ .170,[ .84, .57,-.17],[-.20,.24,-.94],[-.94,.20,.24]],
  [ .230,[ .72, .60,-.20],[-.58,.30,-.74],[-.75,.10,.62]],
  [ .340,[ .66, .62,-.20],[-.80,.33,-.48],[-.50,0,.85]]]
}
