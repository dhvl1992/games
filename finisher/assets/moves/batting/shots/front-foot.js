"use strict";
// ---------- shots off the front foot ----------
// How he moves is in motion.js, taken from real batting. Here is only what each shot is.
// like: which stroke he borrows, seen where the ball is [x in front of him, y up, z to the off side]   hold: no follow-through, the bat stops at the ball
const shotBook={
 defend:{name:'Push',hold:true,like:b=>b.z>.55?'cover':'straight'},
 straight:{name:'Straight drive'},
 cover:{name:'Cover drive'},
 on:{name:'On drive'},
 flick:{name:'Flick',like:b=>b.y>.68?'flick':'on'},
 loft:{name:'Lofted drive'},
 sweep:{name:'Sweep',knee:true}
};
