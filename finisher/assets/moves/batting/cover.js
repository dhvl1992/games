"use strict"
// Cover drive, from photographs of the stance, top, contact and finish. He
// checks the bat after the ball: high front elbow, blade still in front of him.
// Written as a drive along its own line (see straight.js) and then turned to
// the off side. Rows are setup, top, contact and finish. Metres and degrees.
const coverDrive={
 knees:[[24,23],[28,25],[34,15],[34,19]],
 range:[.10,.62],start:-.440,lift:-.415,top:-.205,plant:-.100,heelUp:.100,finish:.260,hold:.930,
 chestLead:.80,sweet:[.934,.320,.085],tipSpeed:19.2,
 pelvis:[[.035,.906,-.319],[.195,.850,-.321],[.371,.832,-.336],[.430,.850,-.300]],
 neck:[[.014,.262],[.224,.186],[.274,.20],[.281,.263]],
 hips:[2.369,9.916,31.296,42],chest:[9.693,-16.678,44,56],
 tilt:[5.527,14.181,-15.019,-14],
 front:[[.19,-.22,0,15],[.60,-.105,.03,57],[.69,-.085,0,82],[.69,-.085,0,82]],
 rearStart:[-.19,-.22,0,-3],rearEnd:[-.19,-.22,.24,66],
 lead:[[.4,-.5,.3],[.8,-.4,.5],[.8,.8,.3],[.75,1.5,0]],
 trail:[[-1,-.3,-.3],[-1,.2,0],[-.5,-1,.3],[.2,-1,.4]],
 // The same arm as in the straight drive (see there): the blade, the grip and the forearm are one nearly straight line that the elbow pulls.
 // From the side the grip is a touch nearer the bowler than that line, for the bowler a touch nearer the body.
 bend:[[-.44,[.4,-.5,.3]],[-.205,[.8,-.4,.5]],[-.13,[1,.1,.3]],[-.06,[.8,-.1,.256]],[0,[.8,.4,.256]],[.07,[.3,1,.3]],[.15,[.5,1.2,.3]],[.25,[.6,1.5,.1]]],high:-9,
 cock:[[-.205,[123]],[-.14,[167]],[-.05,[155]],[0,[160]],[.1,[165]]],lag:1.413,upright:.02,inside:.041,free:[9,10],lean:.087,side:.1,around:-.116,headAway:.185,reach:.295,settle:3.52,
 // side: how strongly the elbow stays behind the blade's line, seen from the side.
 // rise: how much taller he stands to a higher ball.
 rise:.112,from:[-.30,.85,-.27],
 topHand:[.082,1.227,.077],finishHand:[.993,1.274,-.195],
 raised:[-.252,.966,.05],down:[-.995,0,.10],hit:[0,-.98,.26],
 through:[.250,-.965,.02],
 // How far the toe swings out before the bat stops. Through mid-off the blade
 // stays nearly upright. The squarer he drives, the further out it goes.
 stop(turn){const w=clamp((turn-.24)/.36);return [.42+.20*w,-.84,-.03+.22*w]}
}
// How far he turns to the line of the stroke: half from where he wants to hit it,
// half from where the ball is. The front foot then goes beside the ball.
function driveTurn(shot,angle,z){
 const range=drives[shot]?.range
 if(!range)return 0
 const line=Math.atan2(z-drivePivot[1],.92)-.264
 return clamp(.35*angle*rad+.5*line,...range)
}
// How far in front of the stumps' line of his feet the bat meets the ball.
function driveReach(shot,angle,z,y){
 const D=drives[shot],a=driveTurn(shot,angle,z)
 if(D.near)return D.toes?backReach(y):D.meet??D.sweet[0]
 return a?clamp(drivePivot[0]+(D.sweet[0]-drivePivot[0]-(z-drivePivot[1])*sin(a))/cos(a),.55,.98):D.sweet[0]
}
