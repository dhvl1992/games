"use strict";
// ---------- running: bowlers, batters and fielders all use this stride ----------
// Built from the joint angles of a real runner. One leg, from the moment the toes leave the ground until the foot lands again:
// [part of the swing, [thigh: + in front, how far the knee is folded]] in degrees.
const swingK=[[0,[-25,18]],[.17,[-12,80]],[.375,[26,118]],[.58,[54,96]],[.72,[56,58]],[.86,[47,28]],[1,[35,22]]];
// Hand and elbow through one stride, averaged from six strides of real runners: Carnegie Mellon motion capture, takes 127_06, 16_55, 09_01, 09_05, 09_08 (see MOTION-CREDITS.md).
// Each: middle, then how it swings once and twice per stride.
const runArm=[[[.01,-.33,.02],[.02,-.01,-.07],[-.04,.04,.13],[0,-.02,-.01],[.01,-.05,.01]],[[.16,-.77,-.5],[-.12,.12,-.18],[.01,-.19,.3],[0,.01,-.04],[.01,-.05,0]]];
// u: where in the stride (left foot lands at 0, right at .5).   v: metres a second.
function runP(u,v){
 const k=clamp((v-1.5)/5),o=stand(),s=lerp(.40,.27,k),sweep=s*strideLen(v),front=.42*sweep,back=-.58*sweep;// he lands close under himself and pushes far behind
 const w=tau*u,sw=cos(w+.3),hip=.905-.015*k-(.020+.020*k)*cos(2*(w-PI*s)),toe=.085+.115;
 const leg=(q,big,fold)=>{const [a,b]=track(swingK,q),th=a*big*rad,sh=th-b*fold*rad;return [.421*sin(th)+.431*sin(sh),hip-.025-.421*cos(th)-.431*cos(sh),sh]};
 const foot=p=>{p-=floor(p);
  if(p<s){const q=p/s,late=ease(clamp((q-.45)/.55));return [lerp(front,back,q),lerp(.085,toe,late),.95*late-.10*(1-clamp(q*5))]}// on the ground: the heel comes up, the toes push
  const q=(p-s)/(1-s),big=lerp(.62,1,k),fold=lerp(.74,1,k),e=ease(q),[z,y,sh]=leg(q,big,fold),A=leg(0,big,fold),B=leg(1,big,fold);
  return [z+(back-A[0])*(1-e)+(front-B[0])*e,max(.09,y+(toe-A[1])*(1-e)+(.085-B[1])*e),lerp(-sh+.25,-.10,ease(clamp((q-.55)/.45)))+(.70+A[2])*(1-ease(clamp(q/.25)))]};// in the air: heel up to the seat, knee through, reach
 const l=foot(u),r=foot(u+.5);
 o.hip=[.012*sin(w),hip,0];o.head=[-.02,0,0];
 o.LF=[.05,l[1],l[0]];o.RF=[-.05,r[1],r[0]];o.LA=[l[2],.03];o.RA=[r[2],-.03];
 // Hips, chest and arms move as in the recordings. A faster runner moves them more.
 const big=lerp(1,1.45,clamp((v-3.5)/3)),a=q=>runArm.map(([m,...c])=>m.map((x,i)=>x+big*(c[0][i]*cos(q)+c[1][i]*sin(q))+c[2][i]*cos(2*q)+c[3][i]*sin(2*q))),[L,LE]=a(w),[R,RE]=a(w+PI);
 o.hipR=[.16+.09*k,big*(.06*cos(w)+.06*sin(w)),big*(-.04*cos(w)+.09*sin(w))*.8];o.spine=[.20+.11*k+.02*sin(2*w),big*(.11*cos(w)-.12*sin(w)),big*(.03*cos(w)-.13*sin(w))*.8];
 o.LH=[L[0]+.05,L[1],L[2]];o.RH=[-R[0]-.05,R[1],R[2]];o.LE=LE;o.RE=[-RE[0],RE[1],RE[2]];
 return o;
}
const strideLen=v=>1.15+1.75*clamp(v/6.4,.35,1.1);


// A runner covers ground with his feet: the stride follows the distance he has really moved, never a clock.
// He leans in when he speeds up and sits back when he slows down.
function stride(p,t){
 const h=t-(p.rt??t),x=p.position.x-(p.rx??p.position.x),z=p.position.z-(p.rz??p.position.z);let d=hypot(x,z);if(d>1.5||h<0||h>.3)d=0;
 p.rt=t;p.rx=p.position.x;p.rz=p.position.z;
 const old=p.v??3;if(h>0&&h<=.3)p.v=lerp(old,min(8,d/h),1-Math.exp(-h*10));else p.v=old;
 p.ph=(p.ph??rnd())+d/strideLen(p.v);const P=runP(p.ph,p.v),push=h>0?clamp((p.v-old)/h*.022,-.20,.24):0;
 p.push=lerp(p.push||0,push,1-Math.exp(-13.4*clamp(h,0,.1)));P.hipR[0]+=p.push;P.hip[1]-=abs(p.push)*.12;P.run=true;return P;
}
