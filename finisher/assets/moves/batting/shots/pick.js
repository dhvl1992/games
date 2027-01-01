"use strict";
// Decide on the stroke while the ball is coming in. All coordinates here are
// right handed. A fielder saving a boundary cannot change this decision.
// Waist height. The pick-up meets the ball between here and the ribs.
const pullFrom=1.12,pickupFrom=.72
// The pitch of the ball decides. Only a full ball that is still below the knee can be driven along the ground.
const driveTo=.48
function pickShot({angle:a,length,spin,height:h,line:x,power,charge,type,quick=!spin}){
 const full=length-(charge?1.3:0)<4.6,attack=power===2
 // A defence goes by the height of the ball: under the middle of the thigh he comes forward, above it he goes back.
 // A shorter one that stays low is kept out on the front foot too.
 if(!power)return h<(full?.58:.42)?'defend':'block'
 if(charge)return a>23?'inside':a< -42?(h<pickupFrom?'flick':'pickup'):'loft'
 if(spin&&length>1.35&&length<5.2&&h<.8&&h>.19&&a< -50&&x<.48){
  if(!attack&&a< -88)return 'paddle'
  return attack?'slog':'sweep'
 }
 if(full){
  if(a< -46)return attack&&h>pickupFrom?'pickup':'flick'
  if(attack)return a>26?'inside':'loft'
  // Good length, and it has climbed over the knee: he goes back and punches it, or works it off his legs.
  if(h>driveTo)return a< -15?'flick':'punch'
  return a>17?'cover':a< -15?'on':'straight'
 }
 if(a>105)return type==='Innovator'&&attack&&quick&&h<1.2?'ramp':'late'
 if(a>50&&x>.02)return 'cut'
 // A pull is for a short ball between the elbow and the head. Lower than that he works
 // it off his legs, or picks it up and over. Higher, he hooks.
 if(a< -40)return h<pullFrom?(attack&&h>pickupFrom?'pickup':'flick'):h>1.50?'hook':'pull'
 if(attack&&h<.75)return 'loft'
 return a>45?'cut':a< -12&&h>pullFrom?'pull':'punch'
}
// A boundary is worth a name: "Pull over midwicket".
function nameShot(s){
 s.shot=s.intent.shot;
 if(s.run>=4&&!s.miss&&!s.edge&&!s.wicket)s.why=shotBook[s.shot].name+' '+s.why[0].toLowerCase()+s.why.slice(1);
}
// Small habits in the way each man stands. They never change, so they say nothing about what he will do next.
const standings=[{wide:0,low:0,bend:0},{wide:.05,low:-.035,bend:.06},{wide:-.045,low:.045,bend:-.10}];
const standingOf=who=>standings[max(0,people.findIndex(p=>p.id===who?.id))%3];
