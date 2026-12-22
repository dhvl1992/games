"use strict";
// ---------- waiting for the ball: slips and fielders ----------
function crouchP(type,b=0){
 const o=stand();
 if(type==='keeper')return squatP(b);
 if(type==='slip'){o.hip=[0,.64+b,-.20];o.hipR=[.62,0,0];o.spine=[.42,0,0];o.head=[-.02,0,0];o.LF=[.27,.085,.02];o.RF=[-.27,.085,.02];o.LA=[0,.4];o.RA=[0,-.4];o.LK=[.35,0,1];o.RK=[-.35,0,1];o.LH=[-.12,-.40,.26];o.RH=[.12,-.40,.26];o.LE=[.8,-.4,-.3];o.RE=[-.8,-.4,-.3]}
 else{o.hip=[0,.80+b,-.14];o.hipR=[.42,0,0];o.spine=[.36,0,0];o.head=[.02,0,0];o.LF=[.25,.085,0];o.RF=[-.25,.085,0];o.LA=[0,.35];o.RA=[0,-.35];o.LK=[.25,0,1];o.RK=[-.25,0,1];o.LH=[-.02,-.46,.16];o.RH=[.02,-.46,.16]}
 return o;
}
