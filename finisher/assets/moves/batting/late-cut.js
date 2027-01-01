"use strict"
// Late cut, off the front foot. The joints were read from a chart with a front and
// a side view. He strides to the ball with a bent front knee and his head over it,
// waits, and lets it come level with his front foot. Then he dabs down with an open
// face: the gloves are low and ahead, the blade hangs down and back from them. It
// goes no further than the ball needs, and stops low, pointing to third man.
// Rows as in square-cut.js.
const lateCut={
 knees:[[24,23],[33,31],[46,34],[30,26]],
 start:-.540,lift:-.420,top:-.165,plant:-.120,heelUp:.060,finish:.420,hold:.930,
 near:true,meet:.470,sweet:[.470,.860,.085],tipSpeed:28,choke:.18,
 room:[-.75,1.25],stretch:0,along:x=>x-.26,level:1.14,chestLead:.60,
 // The higher the ball, the more the blade lies back, so the gloves stay low.
 trailing:true,gloves:y=>y+.64*clamp(.80-.65*(y-.6),.35,.67),
 pelvis:[[.035,.906,-.319],[.080,.850,-.410],[.120,.830,-.460],[.090,.860,-.440]],
 neck:[[.014,.262],[.120,.200],[.300,.220],[.190,.190]],
 hips:[2.369,8,34,36],chest:[9.693,4,56,54],
 tilt:[5.527,0,-14,-6],
 front:[[.19,-.22,0,15],[.310,-.300,.03,44],[.370,-.320,0,58],[.370,-.320,0,58]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.17,-.22,.10,14],
 lead:[[.4,-.5,.3],[.5,-.6,-.2],[.5,.7,-.4],[.4,-.7,-.2]],
 // pin and late as in flick.js: the blade stays out to the off side until just before the ball, not behind him.
 pin:.006,late:[-.67,.6,-.74],
 elbow:[[-.17,[.2,-.2,.1,0]],[-.09,[.2,-.17,.12,30]],[.06,[.2,-.17,.12,30]],[.20,[.15,-.2,.1,15]],[.9,[.15,-.2,.1,15]]],
 trail:[[-1,-.3,-.3],[-1,-.4,0],[-.6,-.8,-.1],[-.6,-.8,0]],
 from:[.10,1.30,-.35],hit:[-.40,-.91,.02],
 track:[
  [-.330,[ .12,1.04, .02],[-.66,.68, .30],[-.20,-.05,.95]],
  [-.150,[ .24,1.10, .06],[-.78,.60, .06],[-.10,-.05,.99]],
  [-.045,[ .42,1.16, .10],[-.88,.10, .16],[-.12,-.20,.96]],
  [-.020,[ .66,1.08, .18],[-.78,-.52, .04],[-.10,0,.99]],
  [ .060,[ .60,1.07, .16],[-.45,-.72,.53],[-.10,.55,.80]],
  [ .130,[ .60,1.03, .18],[-.38,-.50,.78],[-.10,.80,.55]],
  [ .250,[ .56,1.02, .16],[-.34,-.24,.91],[-.10,.96,.20]],
  [ .420,[ .50,1.02, .12],[-.36,-.12,.93],[-.05,.98,.10]]]
}
