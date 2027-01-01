"use strict"
// Forward defence, from photographs of the stance, stride, bat coming down and
// contact. A long stride on to the heel, the front knee bends, the back stays
// up and the head is over the ball. The hands lead, so the face looks down, and the bat is dead.
// Same table as the drives (see straight.js). Metres and degrees.
const forwardDefence={
 knees:[[24,23],[28,25],[52,38],[54,39]],
 tall:[[44,30],[45,31]],
 range:[-.16,.34],start:-.520,lift:-.490,top:-.270,plant:-.130,heelUp:.060,finish:.160,hold:.930,
 heelFirst:.36,close:[-.100,.010],aside:.045,chestLead:.60,sweet:[.68,.320,.075],tipSpeed:6,
 // After the ball the hands give this much and the blade stays as it was.
 dead:[-.012,-.010,0],high:-9,early:1.35,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.370,.815,-.336],[.370,.810,-.336]],
 neck:[[.014,.262],[.230,.210],[.270,.220],[.270,.220]],
 hips:[2.369,8,24,25],chest:[9.693,-12,42,42],
 tilt:[5.527,10,-18,-19],
 front:[[.19,-.22,0,15],[.62,-.110,.03,50],[.700,-.095,0,76],[.700,-.095,0,76]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.25,60],
 lead:[[.4,-.5,.3],[.7,-.5,.5],[1,0,-.1],[1,0,-.1]],
 // elbow: the front elbow level with the shoulder and out to the bowler, seen from the shoulder, so the forearm hangs down to the grip (see flick.js).
 elbow:[[-.25,[.26,.02,.16,0]],[-.13,[.26,.02,.16,40]],[4,[.26,.02,.16,40]]],
 trail:[[-1,-.3,-.3],[-1,.2,0],[-.5,-.5,-1],[-.5,-.5,-1]],
 topHand:[.060,1.050,.110],finishHand:[.97,.96,.10],
 raised:[-.27,.96,.05],down:[-.985,-.10,.05],from:[.04,1.10,-.16],hit:[-.58,-.80,.06],through:[0,-1,0],end:[0,-1,0]
}
