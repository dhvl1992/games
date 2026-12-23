"use strict";
// ---------- shots off the front foot ----------
// How he moves is in motion.js, taken from real batting. Here is only what each shot is.
// like: which stroke he borrows, seen where the ball is [x in front of him, y up, z to the off side]   hold: no follow-through, the bat stops at the ball
// short: how long the follow-through goes on when the ball is only placed, in seconds   low: where the bat rests then [hands from the hips x, height, z], [which way it points]
const shotBook={
 defend:{name:'Forward defence',hold:true},
 straight:{name:'Straight drive'},
 cover:{name:'Cover drive'},
 on:{name:'On drive'},
 flick:{name:'Flick',short:.20},
 loft:{name:'Lofted drive'},
 slog:{name:'Slog sweep',knee:true},
 paddle:{name:'Paddle sweep',knee:true,short:.065,low:[[.36,.56,-.12],[.42,-.32,-.81]]},
 pickup:{name:'Pick-up over leg'},
 inside:{name:'Inside-out loft'},
 ramp:{name:'Ramp',back:true,short:.075},
 sweep:{name:'Sweep',knee:true,short:.10,low:[[.36,.60,-.22],[.45,-.42,-.80]]}
};
