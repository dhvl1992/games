"use strict"
// Cover drive, from five photographs: stance, top, contact, just after, finish.
// Written as a drive along its own line (see straight.js) and then turned to
// the off side. Rows are setup, top, contact and finish. Metres and degrees.
const coverDrive={
 knees:[[24,23],[28,25],[34,15],[35,20]],
 start:-.440,lift:-.415,top:-.186,plant:-.100,heelUp:.100,finish:.300,wrap:.460,brake:2,hold:.930,
 chestLead:.80,sweet:[.942,.320,.085],tipSpeed:19.2,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.371,.832,-.336],[.430,.850,-.300]],
 neck:[[.014,.262],[.224,.186],[.375,.155],[.300,.215]],
 hips:[2.369,9.916,31.296,46],chest:[9.693,-16.678,44,66],
 tilt:[5.527,14.181,-15.019,-14],
 front:[[.19,-.22,0,15],[.60,-.105,.03,57],[.69,-.085,0,82],[.69,-.085,0,82]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.24,66],
 lead:[[.4,-.5,.3],[.8,-.4,.5],[.8,.8,.3],[1,.05,.35]],
 trail:[[-1,-.3,-.3],[-1,.2,0],[-.5,-1,.3],[.1,-.6,.8]],
 // Hands go out after the ball at chin height, then above the helmet.
 topHand:[.082,1.227,.077],via:[1.10,1.20,.15],finishHand:[.70,1.66,.12],
 raised:[-.252,.966,.05],down:[-.995,0,.10],hit:[-.10,-.99,.05],
 through:[.90,.30,.25],end:[-.92,.16,-.34]
}
// How far to the off side he turns: half from where he wants to hit it,
// half from where the ball is. The front foot then goes beside the ball.
function driveTurn(shot,angle,z){
 if(shot!=='cover')return 0
 const line=Math.atan2(z-drivePivot[1],.92)-.264
 return clamp(.35*angle*rad+.5*line,.10,.62)
}
// How far in front of the stumps' line of his feet the bat meets the ball.
function driveReach(shot,angle,z){
 const D=drives[shot],a=driveTurn(shot,angle,z)
 return a?clamp(drivePivot[0]+(D.sweet[0]-drivePivot[0]-(z-drivePivot[1])*sin(a))/cos(a),.55,.95):D.sweet[0]
}
