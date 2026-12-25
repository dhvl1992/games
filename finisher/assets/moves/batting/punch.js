"use strict"
// Back-foot punch. The joints were read from a chart with a front and a side view.
// He goes back like in the back-foot defence, with the weight on a flat back foot,
// but opens his chest to the bowler, and meets the ball well in front of him. So the
// front arm has room: the elbow is high and bent at a right angle, with the forearm
// hanging down to the bat, and the back elbow is tucked in. The hands go on with the
// ball (carry) and the bat stops there, still hanging down. Rows as in square-cut.js.
const punchShot={
 knees:[[24,23],[21,22],[16,16],[24,9]],
 start:-.540,lift:-.400,top:-.200,plant:-.120,heelUp:.060,finish:.220,hold:.930,
 step:{by:[-.205,.290],rear:[-.250,.230],from:-.540,to:-.330},
 near:true,sweet:[.300,.870,.075],tipSpeed:22,carry:.35,choke:.26,splice:.10,room:[-.75,.75],stretch:0,level:1.25,chestLead:.60,lookDown:.62,aside:.060,
 pelvis:[[.035,.906,-.319],[-.190,.895,-.020],[-.240,.900,.160],[-.225,.905,.165]],
 neck:[[.014,.262],[.040,.170],[.270,.050],[.270,.055]],
 hips:[2.369,4,64,66],chest:[9.693,-14,98,100],
 tilt:[5.527,3,-32,-32],
 front:[[.19,-.22,0,15],[-.010,-.220,.02,35],[-.125,-.115,0,58],[-.125,-.115,0,58]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 lead:[[.4,-.5,.3],[.5,-.6,.3],[.3,.55,-.8],[.3,.55,-.8]],
 trail:[[-1,-.3,-.3],[-1,-.4,0],[-.15,-1,-.10],[-.10,-1,-.10]],
 from:[-.46,1.36,-.14],hit:[.05,-1,.02],
 track:[
  [-.200,[-.44,1.27, .42],[-.44,.80, .36],[-.30,-.05,.95]],
  [-.080,[-.12,1.21, .44],[-.72,-.16,.65],[ .20,-.98,.10]],
  [-.036,[ .08,1.23, .26],[-.55,-.74,.40],[ .80,-.60, 0]],
  [ .070,[ .45,1.19, .03],[ .24,-.96,.04],[ .97,.24, 0]],
  [ .150,[ .52,1.21, .03],[ .36,-.92,.06],[ .92,.36, 0]],
  [ .240,[ .54,1.22, .03],[ .40,-.91,.06],[ .91,.40, 0]]]
}
