"use strict";
// ---------- the wicketkeeper: right down behind the stumps, gloves near the grass, rising as the ball comes ----------
function squatP(b=0){
 const o=stand(),up=shot?.decided&&phase!=='choose'?ease(clamp((elapsed-shot.release)/.45)):0;
 o.hip=[0,lerp(.40,.56,up)+b,-.20];o.hipR=[lerp(.40,.52,up),0,0];o.spine=[.46,0,0];o.head=[-.04,0,0];
 o.LF=[.25,lerp(.13,.09,up),.04];o.RF=[-.25,lerp(.13,.09,up),.04];o.LA=[lerp(.34,.05,up),.55];o.RA=[lerp(.34,.05,up),-.55];o.LK=[.75,.1,.8];o.RK=[-.75,.1,.8];
 o.LH=[-.135,lerp(-.46,-.38,up),lerp(.28,.38,up)];o.RH=[.135,lerp(-.46,-.38,up),lerp(.28,.38,up)];o.LE=[.8,-.4,-.3];o.RE=[-.8,-.4,-.3];
 if(shot?.decided&&phase==='live'){
  const k=ease(clamp((elapsed-shot.release)/max(.1,shot.contact-shot.release)))
  const line=clamp((keeper.position.x-shot.impact.x)*.55,-.30,.30)*k
  const rise=clamp(shot.impact.y-.28,0,.6)*k
  o.hip[0]=line*.32;o.head[1]=line*.75;o.spine[2]=-line*.4
  for(const key of ['LH','RH']){o[key][0]+=line;o[key][1]+=rise}
 }
 o.LW=o.RW=[-.55,0];// gloves open to the ball
 return o;
}
