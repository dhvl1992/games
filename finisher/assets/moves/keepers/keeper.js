"use strict";
// ---------- the wicketkeeper: right down behind the stumps, gloves near the grass, rising as the ball comes ----------
function squatP(b=0){
 const clock=phase==='replay'?poseTime:elapsed
 const tracking=shot?.decided&&(phase==='live'||phase==='replay')
 const progress=tracking?clamp((clock-shot.release)/max(.1,shot.contact-shot.release)):0
 const up=ease(clamp((progress-.08)/.82)),o=stand()
 // Standing back to pace he comes up nearly straight as the ball arrives. Up at the stumps to spin he stays low.
 const top=active===0?.78:active===1?.72:.62,taller=(top-.62)*up
 o.hip=[0,lerp(.50,top,up)+b,-.20+.5*taller];o.hipR=[lerp(.40,.52,up)-1.1*taller,0,0];o.spine=[.46,0,0];o.head=[-.04,0,0];
 o.LF=[.31,.085,.085];o.RF=[-.31,.085,.085];o.LA=[lerp(.34,.05,up),.55];o.RA=[lerp(.34,.05,up),-.55];o.LK=[.37,.1,.94];o.RK=[-.37,.1,.94];
 o.LH=[-.135,lerp(-.46,-.38,up),lerp(.28,.38,up)];o.RH=[.135,lerp(-.46,-.38,up),lerp(.28,.38,up)];o.LE=[.8,-.4,-.3];o.RE=[-.8,-.4,-.3];
 if(tracking){
  const k=ease(clamp((progress-.14)/.86))
  const line=clamp((keeper.position.x-shot.impact.x)*.55,-.30,.30)*k
  const rise=clamp(shot.impact.y-.28,0,.6)*k-taller// the gloves stay on the line of the ball while the body rises
  o.hip[0]=line*.32;o.head[1]=line*.75;o.spine[2]=-line*.4
  o.hip[1]-=.037*sin(PI*clamp(progress/.45))**2
  o.head[0]+=(.16-.14*rise)*k
  for(const key of ['LH','RH']){o[key][0]+=line;o[key][1]+=rise}
 }
 o.LW=o.RW=[-.55,0];// gloves open to the ball
 return o;
}
