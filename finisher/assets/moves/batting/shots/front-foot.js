"use strict";
// ---------- shots off the front foot ----------
// Places are for a right-hander, from the point between his feet: x towards the bowler, y up, z to the off side.
// step: where the front foot goes (z follows the ball).   w: weight on the front foot when bat meets ball, and at the finish.   leg: how straight the carrying leg is then (.84 straight, .74 bent)
// at / end: turn of hips and turn of spine when bat meets ball and at the finish [forward, round, sideways; minus leans to the bowler].   out: how far his seat is behind his feet
// flat: 1 is a level bat, 0 an upright one.   swing: after the ball is hit [seconds, hands, which way the bat points, which way its face looks]
// hold: no follow-through, the bat stops at the ball.   lift: how high the bat goes back.
const shotBook={
 defend:{name:'Push',step:.62,w:[.72,.72],leg:[.735,.735],out:-.07,flat:0,lift:0,at:[[.30,.22,-.14],[.40,.02,-.14]],end:[[.29,.26,-.14],[.38,.04,-.13]],hold:true},
 straight:{name:'Straight drive',step:.70,w:[.76,.90],leg:[.735,.80],out:-.06,flat:0,lift:.05,at:[[.26,.36,-.16],[.34,.02,-.16]],end:[[.16,.95,-.04],[.14,.34,-.02]],
  swing:[[.07,[.52,.98,.16],[.45,-.88,.04],[.9,.4,.1]],[.17,[.56,1.24,.10],[.86,-.50,0],[.5,.86,0]],[.32,[.46,1.42,.07],[.80,-.58,-.06],[.58,.80,0]]]},
 cover:{name:'Cover drive',step:.74,w:[.78,.88],leg:[.715,.75],out:-.05,flat:0,lift:.05,at:[[.36,.24,-.18],[.42,-.04,-.16]],end:[[.28,.66,-.10],[.26,.36,-.06]],
  swing:[[.07,[.52,.92,.36],[.45,-.72,.52],[.7,.2,.68]],[.17,[.58,1.14,.34],[.62,.02,.78],[.4,.7,-.4]],[.32,[.46,1.36,.18],[.42,.80,.42],[.2,.3,-.9]],[.55,[.34,1.40,.02],[-.36,.86,-.34],[-.3,.3,-.9]]]},
 on:{name:'On drive',step:.60,w:[.74,.88],leg:[.75,.825],out:-.06,flat:0,lift:.05,at:[[.24,.48,-.12],[.32,.06,-.12]],end:[[.10,1.20,0],[.08,.46,0]],
  swing:[[.07,[.48,.98,.10],[.50,-.82,-.26],[.8,.3,-.5]],[.17,[.44,1.32,.02],[.66,.42,-.60],[.3,.6,-.7]],[.32,[.18,1.50,-.08],[-.50,-.10,-.84],[-.3,.9,.1]]]},
 flick:{name:'Flick',step:.52,w:[.70,.80],leg:[.76,.825],out:-.06,flat:.12,lift:0,at:[[.24,.36,-.10],[.34,0,-.10]],end:[[.12,1.05,0],[.14,.46,0]],
  swing:[[.06,[.42,.98,.14],[.55,-.62,-.52],[.3,.3,-.9]],[.15,[.38,1.18,.02],[.34,.22,-.92],[-.4,.8,.1]],[.30,[.24,1.34,-.06],[-.10,.90,-.40],[-.9,-.1,.2]]]},
 loft:{name:'Lofted drive',step:.56,clear:-.16,w:[.58,.74],leg:[.77,.83],out:-.06,flat:0,lift:.16,at:[[.20,.52,-.04],[.26,.04,-.04]],end:[[0,1.30,.02],[-.06,.58,-.06]],
  swing:[[.06,[.52,1.02,.18],[.62,-.76,.04],[.75,.6,.1]],[.14,[.58,1.38,.10],[.82,.56,0],[-.4,.9,0]],[.24,[.28,1.62,-.02],[.12,.98,-.10],[-.95,.1,-.1]],[.42,[.04,1.58,-.12],[-.84,-.16,-.50],[-.2,.9,-.3]]]},
 sweep:{name:'Sweep',step:.62,knee:true,hips:[.12,.50,.02],flat:1,lift:-.10,at:[[.30,.36,0],[.30,.12,0]],end:[[.14,.92,0],[.08,.58,0]],
  swing:[[.07,[.46,.84,.12],[.84,-.10,-.52],[-.1,.5,-.85]],[.17,[.24,1.02,-.08],[.08,.34,-.93],[-.8,.5,.1]],[.34,[.05,1.14,-.10],[-.58,.76,-.28],[-.6,-.5,.6]]]}
};
