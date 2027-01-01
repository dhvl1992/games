"use strict"
// Back-foot defence. The joints were read from nine photographs (bowler's end
// and side) and turned into metres with the length of the leg; the bat came out
// at 86 cm. He goes back and stays tall, meets the ball late under his eyes and
// holds the bat dead with the face down. Same table as the drives (straight.js).
// To a ball at the chest he goes up on his toes, takes it higher on the blade
// and further in front (climb).
// x is measured from where the bat meets the ball, z from the gloves at .124.
const backDefence={
 knees:[[24,23],[21,19],[17,12],[17,12]],
 range:[-.10,.16],start:-.540,lift:-.400,top:-.270,plant:-.150,heelUp:.060,finish:.160,hold:.930,
 // At the ball the front shoulder is up and the back one down (tilt).
 // The back foot goes first, the front foot follows it.
 step:{by:[-.205,.290],from:-.540,to:-.330,turn:6},
 near:true,toes:.075,chestLead:.60,sweet:[-.050,.870,.075],tipSpeed:6,
 dead:[-.012,-.010,0],high:-9,choke:.16,dip:.200,lookDown:.72,aside:.060,
 pelvis:[[.035,.906,-.319],[-.170,.900,-.080],[-.275,.900,-.020],[-.275,.900,-.020]],
 neck:[[.014,.262],[.040,.170],[.295,.105],[.300,.108]],
 hips:[2.369,6,31,32],chest:[9.693,-10,59,60],
 tilt:[5.527,3,-40,-40],
 front:[[.19,-.22,0,15],[.040,-.080,.02,35],[-.015,-.040,0,54],[-.015,-.040,0,54]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,0,-3],
 lead:[[.4,-.5,.3],[.5,-.6,.5],[1,0,-.1],[1,0,-.1]],
 // elbow: as in the forward defence.
 elbow:[[-.25,[.24,-.08,-.03,0]],[-.13,[.24,-.08,-.03,25]],[4,[.24,-.08,-.03,25]]],
 trail:[[-1,-.3,-.3],[-1,-.3,0],[-.15,-1,-.20],[-.15,-1,-.20]],
 topHand:[-.200,1.100,.180],finishHand:[.30,1.41,.12],
 raised:[-.24,.97,.03],down:[-.86,.50,.05],from:[.00,1.34,-.02],hit:[-.57,-.82,.02],through:[0,-1,0],end:[0,-1,0]
}
const climb=y=>smooth(.88,1.32,y)
const backReach=y=>backDefence.sweet[0]+.24*climb(y)
