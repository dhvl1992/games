"use strict";
// ---------- the wicketkeeper ----------
// Between balls he stands and knocks his gloves together. When you start to run he goes down: a full squat, gloves together near the grass.
// He stays down until the ball pitches. Then his legs push him up, only as high as the ball comes, gloves together on its line.
function squatP(b=0){
 const clock=phase==='replay'?poseTime:elapsed,s=shot,tracking=s?.decided&&s.keep&&(phase==='live'||phase==='replay')
 const down=phase==='ready'?0:phase==='live'&&clock<1.1?ease(clamp((clock-.25)/.7)):1
 const u=tracking?(clock-s.release)/(s.scale||1):0,end=tracking?s.incoming+s.keep.away:1
 const up=tracking?ease(clamp((u-s.keep.start)/max(.16,min(.55,end-.10-s.keep.start)))):0,h=tracking?s.keep.height:.5
 // How tall for this ball: he does not stand up to a low one.
 const top=clamp(.40+.42*h,.48,.90),tall=(top-.42)/.50*up,o=stand()
 o.hip=[0,lerp(.42,top,up)+b,-.17+.12*tall];o.hipR=[lerp(.44,.16,tall),0,0];o.spine=[lerp(.40,.18,tall),0,0];o.head=[lerp(-.22,.02,tall),0,0]
 o.LF=[lerp(.27,.24,tall),.085,.06];o.RF=[-o.LF[0],.085,.06];o.LA=[lerp(.40,.02,tall),.45];o.RA=[o.LA[0],-.45];o.LK=[.42,.1,.92];o.RK=[-.42,.1,.92]
 const low=[0,-.52,.30]
 // From the shoulders: the gloves go to the height of the ball, together, in front of him.
 const chest=o.hip[1]+.50-.10*(1-tall),want=clamp(h-chest,-.60,.30),y=lerp(low[1],want,up),z=lerp(low[2],want<-.40?.30:.40,up)
 o.LH=[-.125,y,z];o.RH=[.125,y,z];o.LE=[.8,-.5,-.25];o.RE=[-.8,-.5,-.25]
 o.LW=o.RW=[lerp(-.45,-.6,up),0]// gloves open to the ball
 if(tracking){// eyes on it all the way
  const v=toLocal(keeper,ball.position,tv);o.head[1]=clamp(Math.atan2(v.x,max(1,v.z)),-.6,.6);o.head[0]+=.12*clamp((1.2-h)/.9)*up
 }
 if(down<1){// up on his feet, loose, a knock of the gloves now and then
  const now=poseClock(clock),q=now%5.2,knock=q<1.0?abs(sin(q*PI*3))*ease(clamp(q/.15))*(1-ease(clamp((q-.8)/.2))):0,on=q<1.2?ease(clamp(q/.2))*(1-ease(clamp((q-.95)/.25))):0,w=stand()
  w.hip=[.03*sin(now*.8),.915,0];w.hipR=[.04,0,.02*sin(now*.8)];w.spine=[.06,0,0];w.LF=[.17,.085,.03];w.RF=[-.17,.085,-.03]
  w.LH=mixA([.10,-.50,.10],[-.10+.13*knock,-.30,.34],on);w.RH=mixA([-.10,-.50,.10],[.10-.13*knock,-.30,.34],on);w.LE=[.8,-.4,-.4];w.RE=[-.8,-.4,-.4];w.LW=w.RW=[0,0]
  return mixP(w,o,down)
 }
 return o
}
