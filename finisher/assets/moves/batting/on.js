"use strict"
// On drive, from photographs of the stance, stride, downswing, contact and
// finish. The point of it: the foot, the head and the bat are all in line with
// the ball, so the bat comes straight past the front pad, never round it.
// Written as a drive along its own line (see straight.js), turned to leg.
// Rows are setup, top, contact and finish. Metres and degrees.
const onDrive={
 knees:[[24,23],[27,24],[33,16],[31,33]],
 range:[-.42,-.07],start:-.440,lift:-.415,top:-.186,plant:-.100,heelUp:.140,finish:.250,hold:.930,
 heelFirst:.34,dip:.09,chestLead:.80,sweet:[.942,.320,.085],tipSpeed:19.2,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.371,.832,-.336],[.450,.850,-.290]],
 neck:[[.014,.262],[.215,.225],[.320,.235],[.235,.215]],
 hips:[2.369,8,27,40],chest:[9.693,-18,36,50],
 tilt:[5.527,14.181,-15.019,-14],
 front:[[.19,-.22,0,15],[.60,-.105,.03,50],[.69,-.085,0,70],[.69,-.085,0,70]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.27,72],
 lead:[[.4,-.5,.3],[.7,-.5,.5],[.8,.8,.3],[.75,1.5,0]],
 trail:[[-1,-.3,-.3],[-1,.35,0],[-.5,-1,.3],[.2,-1,.4]],
 // The hands stay low behind the back hip while he strides.
 topHand:[-.010,1.075,.105],finishHand:[1.10,1.37,.010],
 raised:[-.37,.92,.06],down:[-.995,0,.08],hit:[-.05,-.997,-.03],
 through:[.28,-.96,.0],
 // The bat stops out in front, a little further round the squarer he hits it.
 stop(turn){const w=clamp((-turn-.10)/.28);return [.68+.10*w,-.73,-.02-.10*w]}
}
