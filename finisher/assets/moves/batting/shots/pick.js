"use strict";
// ---------- which shot is this? ----------
// The ball decides: how full it was, how high it came, and where it was hit. A miss or an edge shows the shot he meant to play.
function pickShot(s){
 const ang=s.miss||s.edge?s.meant:s.a*s.side,full=s.length<4.6,spin=s.plan.bowler===0,h=s.impact.y,wide=s.side*s.impact.x;
 if(full){
  if(ang<-58&&spin&&h<.80&&mode)return 'sweep';
  if(ang<-46)return 'flick';
  if(mode===2&&abs(ang)<80)return 'loft';
  if(!mode&&s.run<4&&abs(ang)<62)return 'defend';
  return ang>17?'cover':ang<-15?'on':'straight';
 }
 if(ang>108)return 'late';
 if(ang>50&&wide>.02)return 'cut';
 if(ang<-40)return h<.50?'flick':mode===2?'hook':'pull';
 if(mode===2)return h<.75?'loft':ang>45?'cut':ang<-12?'hook':'punch';// a high ball is hit off the back foot
 return !mode&&s.run<4?'block':'punch';
}
// A boundary is worth a name: "Pull over midwicket".
function nameShot(s){
 s.shot=pickShot(s);
 if(s.run>=4&&!s.miss&&!s.edge&&!s.wicket)s.why=shotBook[s.shot].name+' '+s.why[0].toLowerCase()+s.why.slice(1);
}
// Small habits in the way each man stands. They never change, so they say nothing about what he will do next.
const standings=[{wide:0,low:0,bend:0},{wide:.05,low:-.035,bend:.06},{wide:-.045,low:.045,bend:-.10}];
const standingOf=who=>standings[max(0,people.findIndex(p=>p.id===who?.id))%3];
