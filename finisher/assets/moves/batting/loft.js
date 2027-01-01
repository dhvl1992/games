"use strict"
// Lofted drive. The joints were read from a chart with a front and a side view.
// The front foot lands on its heel to leg of the ball, which clears the front leg.
// The back foot steps across less than the front one, so the bat comes down outside it.
// The back knee bends and points down the pitch with the heel up. He stays tall and
// leans only to the side. The front arm is nearly straight at the ball, and the bat
// goes on forwards and stops up in front of him. Rows as in square-cut.js.
const loftedDrive={
 knees:[[24,23],[38,34],[42,48],[46,74]],low:[[54,64],[50,82]],tall:[[34,40],[40,60]],
 start:-.540,lift:-.420,top:-.180,plant:-.100,heelUp:.060,finish:.280,hold:.930,
 step:{by:[.030,.380],rear:[.030,.210],from:-.540,to:-.420},near:true,meet:.900,sweet:[.765,.40,.085],tipSpeed:39.5,wrists:.08,ahead:.07,
 room:[-.75,.75],stretch:0,back:.285,choke:.10,level:1.02,cap:.94,chestLead:.70,heelFirst:.35,
 pelvis:[[.035,.906,-.319],[.060,.860,-.080],[.180,.860,.140],[.190,.850,.140]],
 neck:[[.014,.262],[.030,.340],[-.100,.240],[-.150,.250]],
 hips:[2.369,4,60,80],chest:[9.693,-10,90,110],
 tilt:[5.527,0,-32,-12],
 front:[[.19,-.22,0,15],[.500,-.050,.03,60],[.620,.020,0,78],[.620,.020,0,78]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 swivel:{from:-.260,to:.160,back:90,turned:-.050,heel:1.20,front:78,toe:0,open:[0,0],hop:0,splay:30},
 lead:[[.4,-.5,.3],[.4,-.9,-.1],[.3,-1,-.2],[.3,-1,-.2]],
 trail:[[-1,-.3,-.3],[-.6,-.8,-.3],[-.4,-1,.3],[.3,-1,.2]],
 from:[-.50,1.30,-.05],hit:[.35,-.92,.16],upright:true,follow:.30,leg:.12,
 // leg: how much further he stands to leg of the gloves (metres), so the front leg keeps out of the line of the ball.
 // The gloves well above a low ball, so that the bat hangs nearly straight for the bowler. A higher one needs more slant.
 gloves:y=>min(y+.62,.99+.72*(y-.30)),
 track:[
  [-.330,[-.22,1.06, .24],[-.70,.60, .38],[-.35,.10, .93]],
  [-.145,[-.10,1.14, .42],[-.60,.78, .16],[ .10,-.10, .98]],
  [-.056,[ .24, .92, .40],[-.92,-.30,.30],[ .30,-.94, .10]],
  [ .072,[ .66,1.16, .04],[ .95,-.22,-.12],[ .22,.97, 0]],
  [ .150,[ .70,1.36,-.10],[ .80, .44,-.40],[-.42,.90,.12]],
  [ .260,[ .80,1.47,-.20],[ .58, .64,-.50],[-.62,.75,.24]]]
}
