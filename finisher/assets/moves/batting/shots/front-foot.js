"use strict";
// ---------- shots off the front foot ----------
// Places are for a right-hander, from the point between his feet: x towards the bowler, y up, z to the off side.
// step: where the front foot goes (z follows the ball).   w: weight on the front foot when bat meets ball, and at the finish.   leg: how straight the carrying leg is then (.84 straight, .74 bent)
// at / end: turn of hips and turn of spine when bat meets ball and at the finish [forward, round, sideways; minus leans to the bowler].   out: how far his seat is behind his feet
// flat: 1 is a level bat, 0 an upright one.   swing: after the ball is hit [seconds, hands from the middle of the shoulders, which way the bat points, which way its face looks]
//        with 'c' the three are measured by the chest: [in front of it, up, to its left]. So the hands always finish with the body.
// hold: no follow-through, the bat stops at the ball.   lift: how high the bat goes back.
const shotBook={
 defend:{name:'Push',step:.62,w:[.72,.72],leg:[.775,.775],out:-.07,flat:0,lift:0,at:[[.34,.22,-.14],[0.57,0.02,0.12]],end:[[.33,.26,-.14],[.44,.04,-.13]],hold:true},
 straight:{name:'Straight drive',step:.70,w:[.76,.90],leg:[.775,.81],out:-.06,flat:0,lift:.05,at:[[.34,.36,-.18],[0.59,0.02,0.10]],end:[[.20,.90,-.04],[.20,.34,-.02]],
  swing:[[.07,[.36,-.42,.16],[.45,-.88,.04],[.9,.4,.1]],[.17,[.50,-.06,.05],[.95,.28,0],[-.28,.95,0]],[.30,'c',[.36,.24,.03],[.32,.94,.05],[-.94,.32,0]],[.70,'c',[.34,.18,.04],[.45,.88,.10],[-.88,.45,0]]]},
 cover:{name:'Cover drive',step:.74,w:[.78,.88],leg:[.76,.785],out:-.05,flat:0,lift:.05,at:[[.42,.24,-.18],[0.67,-0.04,0.10]],end:[[.34,.66,-.10],[.36,.36,-.06]],
  swing:[[.07,[.38,-.46,.26],[.45,-.72,.52],[.7,.2,.68]],[.17,[.46,-.14,.26],[.70,.12,.70],[.2,.95,-.3]],[.30,'c',[.36,.22,-.06],[.28,.95,-.10],[-.9,.3,.3]],[.50,'c',[.25,.22,.13],[-.58,.70,.42],[-.78,-.60,-.08]]]},
 on:{name:'On drive',step:.60,w:[.74,.88],leg:[.785,.815],out:-.06,flat:0,lift:.05,at:[[.24,.48,-.12],[0.43,0.06,0.14]],end:[[.10,1.20,0],[.08,.46,0]],
  swing:[[.07,[.38,-.42,.06],[.55,-.80,-.25],[.8,.4,-.4]],[.17,[.46,-.10,-.10],[.74,.40,-.55],[-.2,.9,.3]],[.32,'c',[.32,.28,.06],[-.10,.97,.20],[-.95,-.1,-.2]],[.50,'c',[.18,.37,.07],[-.90,.20,.12],[-.4,-.9,0]]]},
 flick:{name:'Flick',step:.52,w:[.70,.80],leg:[.79,.815],out:-.06,flat:.12,lift:0,at:[[.24,.36,-.10],[0.45,0.00,0.16]],end:[[.12,1.05,0],[.14,.46,0]],
  swing:[[.06,[.36,-.44,.04],[.60,-.58,-.55],[.3,.6,-.7]],[.15,[.42,-.18,-.10],[.62,.20,-.76],[-.5,.8,-.2]],[.30,'c',[.36,.14,.06],[.12,.95,.28],[-.9,.1,-.3]]]},
 loft:{name:'Lofted drive',step:.56,clear:-.16,w:[.58,.74],leg:[.79,.815],out:-.06,flat:0,lift:.16,at:[[.32,.52,-.08],[0.53,0.04,0.22]],end:[[.16,1.24,.02],[.10,.58,-.06]],
  swing:[[.06,[.36,-.40,.10],[.62,-.76,.04],[.75,.6,.1]],[.13,[.50,-.04,.04],[.90,.42,0],[-.4,.9,0]],[.22,'c',[.36,.28,.0],[.20,.97,.08],[-.95,.2,0]],[.36,'c',[.26,.38,.03],[-.74,.66,.12],[-.65,-.75,0]],[.55,'c',[.18,.39,.06],[-.92,-.10,.20],[.2,-.95,0]]]},
 sweep:{name:'Sweep',step:.62,knee:true,hips:[.12,.50,.02],flat:1,lift:-.10,at:[[.30,.36,0],[0.41,0.12,0.26]],end:[[.14,.92,0],[.08,.58,0]],
  swing:[[.07,[.36,-.34,.02],[.78,-.12,-.60],[-.1,.5,-.85]],[.17,[.32,-.10,-.16],[.30,.34,-.88],[-.8,.5,-.1]],[.34,'c',[.24,.30,.08],[-.60,.76,.20],[-.75,-.6,0]]]}
};
