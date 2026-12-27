"use strict"
// ---------- from the pick-up to the throw: which hand, and which way round ----------
// Said for a man who throws with his right arm; for a left-armer everything is the other way round.
//  - ball on his throwing side, or straight ahead: one hand, his weight is already behind the ball, so he throws on the run
//  - ball on his other side: both hands, and he goes on turnedBy the same way, his back to the target for a moment, until his shoulder points at it
// He never turns back against his own run. The longer way costs him time, and the throw leaves later.
const lefty=p=>p===bowler?armOf()<0:field.indexOf(p)>=0&&field.indexOf(p)<2&&bowlers.filter(b=>b!==(bowlers[active]||bowlers[2]))[field.indexOf(p)]?.arm<0
const turnFree=120*rad,turnRate=520*rad// so much he turns while the arm goes back; the rest at this speed
// How far he turns from the way he runs to the target. Plus: through his left.
function turnToThrow(a,x,z){
 const m=a.lefty?-1:1;let d=m*wrapA(Math.atan2(x-a.end.x,z-a.end.z)-Math.atan2(a.dir[0],a.dir[1]))
 if(d<-60*rad)d+=tau
 return m*d
}
const turnWait=turn=>max(0,abs(turn)-turnFree)/turnRate
// Which hands. "side": where the ball is for him as he looks at the middle, plus is his left.
function chooseHands(a,look){
 a.lefty??=lefty(a.p);const side=(a.dir[0]*cos(look)-a.dir[1]*sin(look))*(a.lefty?-1:1)
 a.one=side<.15&&a.far>1.2
}
// The way he looks from the moment he has the ball. from: where he looked then.
function turnedBy(p,a,r,along){
 if(a.from==null||a.fromBall!==shot){a.from=p.face;a.fromBall=shot;a.total=a.turn+wrapA(along-p.face)}
 return a.from+a.total*ease(clamp((r-.02)/(a.pause+.26)))
}
// The ball is in his throwing hand or, in a dive, in the hand that caught it.
const inLeft=(p,a)=>p.slid||a.kind==='pick'||a.kind==='barrier'?!!a.lefty:!!a.left
