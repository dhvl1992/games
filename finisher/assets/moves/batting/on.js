"use strict"
// On drive, from photographs of the stance, stride, downswing, contact and
// finish. The point of it: the foot, the head and the bat are all in line with
// the ball, so the bat comes straight past the front pad, never round it.
// Written as a drive along its own line (see straight.js), turned to leg.
// Rows are setup, top, contact and finish. Metres and degrees.
const onDrive={
 knees:[[24,23],[27,24],[33,16],[50,24]],
 range:[-.42,-.07],start:-.440,lift:-.415,top:-.205,plant:-.100,heelUp:.140,finish:.250,hold:.930,
 aside:.01,heelFirst:.34,dip:0,plane:.022,tuck:-.035,chestLead:.80,sweet:[.898,.320,.085],tipSpeed:19.2,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.371,.832,-.336],[.450,.850,-.290]],
 neck:[[.014,.262],[.215,.225],[.226,.28],[.175,.285]],
 hips:[2.369,8,27,42],chest:[9.693,-18,36,58],
 tilt:[5.527,14.181,-15.019,-25],
 front:[[.19,-.22,0,15],[.60,-.105,.03,50],[.69,-.085,0,70],[.69,-.085,0,70]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.25,68],
 lead:[[.4,-.5,.3],[.7,-.5,.5],[.8,.8,.3],[.70,1.6,-.25]],
 trail:[[-1,-.3,-.3],[-1,.35,0],[-.5,-1,.3],[.2,-1,.4]],
 // The same arm as in the straight drive (see there): the blade, the grip and the forearm are one nearly straight line that the elbow pulls.
 bend:[[-.44,[.4,-.5,.3]],[-.205,[.8,-.4,.5]],[-.13,[1,.1,.3]],[-.06,[.9,.25,0]],[0,[.8,.4,.1]],[.07,[.3,1,.3]],[.15,[.5,1.2,.3]],[.25,[.70,1.6,-.25]]],high:-.10,
 cock:[[-.205,[123]],[-.14,[153]],[-.05,[166]],[0,[178]],[.1,[165]]],lag:1.15,upright:.05,inside:.015,free:[9,10],lean:.1,side:.2,glide:.3,around:-.05,headAway:.10,reach:.15,settle:3.2,
 from:[-.30,1.30,-.15],
 // The hands stay low behind the back hip while he strides.
 topHand:[-.010,1.075,.105],
 raised:[-.37,.92,.0],down:[-.995,0,-.045],hit:[-.13,-.98,.106],
 through:[.28,-.96,.0],
 // Seen by the bowler the elbow, the gloves and the blade finish in one upright
 // line, whichever way he has turned. The squarest hits lean a few degrees.
 // So the gloves come in to leg, under the elbow.
 rest(turn){return [1.05,1.40,.079+driveAxes(turn).into([.15,0,-.22])[2]]},
 stop(turn){
  const out=.70,lean=-.12*clamp((-turn-.18)/.22)
  return driveAxes(turn).into([out,-.74,lean])
 }
}
