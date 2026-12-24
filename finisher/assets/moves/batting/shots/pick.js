"use strict";
// Decide on the stroke while the ball is coming in. All coordinates here are
// right handed. A fielder saving a boundary cannot change this decision.
function pickShot({angle:a,length,spin,height:h,line:x,power,charge,type}){
 const full=length-(charge?1.3:0)<4.6,attack=power===2
 if(!power)return full?'defend':'block'
 if(charge)return a>23?'inside':a< -42?'pickup':'loft'
 if(spin&&length>1.35&&length<5.2&&h<.8&&h>.19&&a< -50&&x<.48){
  if(!attack&&a< -88)return 'paddle'
  return attack?'slog':'sweep'
 }
 if(full){
  if(a< -46)return attack?'pickup':'flick'
  if(attack)return a>26?'inside':'loft'
  return a>17?'cover':a< -15?'on':'straight'
 }
 if(a>105)return type==='Innovator'&&attack&&h<1.2?'ramp':'late'
 if(a>50&&x>.02)return 'cut'
 if(a< -40)return h<.50?'flick':h>1.16?'hook':'pull'
 if(attack&&h<.75)return 'loft'
 return a>45?'cut':a< -12&&h>.8?'pull':'punch'
}
// A boundary is worth a name: "Pull over midwicket".
function nameShot(s){
 s.shot=s.intent.shot;
 if(s.run>=4&&!s.miss&&!s.edge&&!s.wicket)s.why=shotBook[s.shot].name+' '+s.why[0].toLowerCase()+s.why.slice(1);
}
// Small habits in the way each man stands. They never change, so they say nothing about what he will do next.
const standings=[{wide:0,low:0,bend:0},{wide:.05,low:-.035,bend:.06},{wide:-.045,low:.045,bend:-.10}];
const standingOf=who=>standings[max(0,people.findIndex(p=>p.id===who?.id))%3];
