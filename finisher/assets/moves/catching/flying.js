"use strict";
// ---------- two great catches, worked out from physics ----------
// Nothing here is drawn after a film frame by frame. The run gives the speed, gravity gives the curve, a body in the air keeps turning at one steady rate,
// and the grass stops him by friction. Only the joints (knees, back, head, arms) are ours, inside what a body can do.
const slideRub=.65;// rub: a man in cricket clothes sliding on grass
// A leg from its angles. thigh: from straight down, forwards is plus. fold: how far the knee is bent. Gives the ankle from the hip, and the pitch of the foot.
const legAt=(thigh,fold,toe=0)=>{const s=thigh-fold;return [-.421*cos(thigh)-.431*cos(s),.421*sin(thigh)+.431*sin(s),-s+toe]};
const at2=(K,t)=>track(K.map(([a,...v])=>[a,v]),t);

// ---------- 1. the flying catch: flat out, off one leg, the ball in both hands in the air, then chest and arms on the grass ----------
const reach=.80,upFrom=.97,downTo=.30;// hands this far ahead of the hips at the ball: arms long; height of the hips as the toes leave the ground, and as the chest meets it
function flyFit(a){
 const v=a.v=clamp(1.15*(a.far-1.5)/max(.4,a.time-.75),3.4,6),h=a.end.y;
 a.tc=.21;// this long after he takes off the ball is there
 a.u=clamp((h-.74-upFrom)/a.tc+.5*gravity*a.tc,1.3,2.5);// so he must go up this fast
 a.over=h-(upFrom+a.u*a.tc-.5*gravity*a.tc*a.tc);// hands above the hips at the ball
 a.tl=(a.u+sqrt(a.u*a.u+2*gravity*(upFrom-downTo)))/gravity;// back to the ground
 a.vs=max(.9,v-slideRub*(gravity*a.tl-a.u));// what is left of his speed after he hits the ground
 a.ts=a.vs/(slideRub*gravity);
 a.lead=a.tc+.17;a.land=a.tl-a.tc;a.after=a.land+a.ts+1.05;a.push=1;
 // All of it, body included, has to stay inside the rope.
 const d=a.dir,E=a.end,b=E.x*d[0]+E.z*d[1],room=-b+sqrt(max(0,b*b+(rope-.4)**2-E.x*E.x-E.z*E.z)),need=v*a.land+a.vs*a.ts/2+.55;
 const back=v*a.lead+reach;if(room<need||back>a.far-.3)return null;
 return back;
}
function flyP(a,r){
 const t=r+a.tc,q=t-a.tl,z0=a.back-reach,zl=z0+a.v*a.land,s=clamp(q,0,a.ts),rise=clamp((q-a.ts-.08)/.80),up=ease(clamp(rise*2)),stand2=ease(clamp(rise*2-1)),turn=(1.50-.36)/a.tl;
 // Hips: a last low step, the free curve, then the ground.
 const k=clamp((t+.17)/.17),hy=t<0?.905+.065*k*k-.055*sin(PI*k):q<0?upFrom+a.u*t-.5*gravity*t*t:.165+(downTo-.165)*Math.exp(-q*13),hz=q<0?z0+a.v*r:zl+a.vs*s-.5*slideRub*gravity*s*s;
 const pitch=t<0?lerp(.18,.36,k):q<0?.36+turn*t:lerp(1.50,1.58,clamp(q/.12));
 const [arch,look]=at2([[-.17,.14,-.10],[0,-.06,-.40],[a.tc,-.26,-.52],[a.tl-.06,-.40,.10],[a.tl+.16,-.34,.34],[a.tl+a.ts+.1,-.30,.10]],t);
 // Push leg and swing leg. In the air both trail behind the body and the heels come up.
 const line=-(pitch-.30),[pt,pf]=at2([[-.17,.30,.42],[-.06,-.12,.22],[0,-.46,.10],[a.tc,line-.42,.78],[a.tl,line-.50,1.05],[a.tl+.18,line-.36,1.55],[a.tl+a.ts+.1,line-.28,1.0]],t),[st,sf]=at2([[-.17,-.38,1.30],[.03,.95,1.45],[a.tc*.6,.42,1.5],[a.tc,line-.05,1.40],[a.tl,line-.30,.62],[a.tl+.20,line-.34,1.20],[a.tl+a.ts+.1,line-.28,.75]],t);
 const A=legAt(pt,pf,t<0?.10:.45),B=legAt(st,sf,.35);
 let py=hy+A[0],pz=hz+A[1];
 if(t<0){// the foot he pushes from stands still, the heel comes up
  const O=legAt(-.46,.10),e=ease(clamp((t+.13)/.13));py=lerp(.085,upFrom+O[0],e*e);pz=lerp(hz+A[1],z0-a.v*a.tc+O[1],ease(clamp((t+.17)/.05)))
 }
 // Hands: from the run up to the ball, then ahead of him to break the fall. The ball never touches the grass.
 const near=ease(clamp((r+.28)/.28)),go=ease(clamp(r/max(.12,a.land-.02))),run=sin((t+.17)*9)*.16*(1-near);
 let hx=lerp(.20,.055,near),y=lerp(hy+.12,a.end.y,near),z=lerp(hz+.24+run,a.back,near);
 if(r>0){y=lerp(hy+a.over*(1-.10*go),.13,go**1.6);z=hz+lerp(reach,.92,go);hx=lerp(.055,.085,go)}
 const o=fromKey([hy,hz,pitch,arch,0,look, max(.09,hy+B[0]),hz+B[1],B[2], max(t<0?.085:.09,py),pz,A[2], hx,y,z, -hx,y,lerp(z,hz+.24-run,1-near)]);
 const low=ease(clamp((q+.05)/.12))*(1-up);o.LE=mixA(o.LE,[.75,-.85,-.1],low);o.RE=mixA(o.RE,[-.75,-.85,-.1],low);// elbows out and down: they take the fall with the chest
 const cup=-.6*ease(clamp((r+.15)/.12))*(1-ease(clamp((r-.02)/.08)))+.5*ease(clamp((r-.02)/.08));o.RW=o.LW=[cup,0];
 if(rise>0){// up on his knees, and the ball goes up
  const s2=stand(),Z=hz-.02;s2.rel=false;s2.fly=true;s2.hip=[0,.56,Z];s2.hipR=[.10,0,0];s2.spine=[-.10,0,0];s2.head=[-.22,0,0];s2.LF=[.15,.11,Z-.44];s2.RF=[-.15,.11,Z-.44];s2.LA=[1.25,.1];s2.RA=[1.25,-.1];
  s2.LK=[.2,-.8,1];s2.RK=[-.2,-.8,1];s2.LH=[.40,.92,Z+.20];s2.RH=[-.22,1.62,Z+.06];s2.LW=s2.RW=[.3,0];s2.LE=[.8,-.5,-.3];s2.RE=[-1,-.5,0];
  if(a.spill){s2.spine=[.24,0,0];s2.head=[.50,0,0];s2.LH=[.19,.60,Z+.30];s2.RH=[-.19,.60,Z+.30];s2.RE=[-.8,-.5,-.3]}// it went down: hands on his thighs, head low
  // Through all fours: he pushes the ground away first.
  const m=stand();m.rel=false;m.fly=true;m.hip=[0,.56,Z-.04];m.hipR=[1.12,0,0];m.spine=[.10,0,0];m.head=[.45,0,0];m.LF=[.14,.11,Z-.50];m.RF=[-.14,.11,Z-.50];m.LA=[1.3,.05];m.RA=[1.3,-.05];m.LK=[.1,-.8,1];m.RK=[-.1,-.8,1];m.LH=[.20,.09,Z+.52];m.RH=a.spill?[-.20,.09,Z+.52]:[-.09,.40,Z+.36];m.LE=[.8,-.5,-.3];m.RE=[-1,-1,-1];m.LW=m.RW=[0,0];
  const w=mixP(mixP(o,m,up),s2,stand2);w.RH=[w.RH[0]-.04*sin(PI*stand2),w.RH[1],w.RH[2]+.26*sin(PI*stand2)];w.rel=false;w.fly=true;return w;
 }
 return o;
}

// ---------- 2. over his head: up with both hands, he comes down on his heels leaning back, sits, and rolls onto his back ----------
// Keys count from the landing. hip y,z | pitch, back | head | left foot y,z,pitch | right foot | left hand x,y,z | right hand x,y,z
const fallK=[
 [0,[.88,-.08,-.12,-.06,-.15, .085,.12,-.15, .085,.02,-.10, .10,1.42,.24, -.10,1.42,.26]],
 [.14,[.66,-.24,-.16,.20,.05, .085,.14,-.20, .085,.06,-.15, .30,1.02,.02, -.08,1.20,.26]],
 [.30,[.30,-.48,-.30,.44,.10, .085,.10,-.10, .12,.12,-.15, .36,.30,-.62, -.08,.84,.02]],// hips drop under gravity, the free hand feels for the ground
 [.40,[.155,-.58,-.50,.46,.05, .16,.02,-.35, .30,.10,-.50, .38,.07,-.80, -.08,.68,-.16]],
 [.58,[.150,-.70,-1.12,.40,-.75, .62,-.20,-1.0, .78,-.10,-1.2, .44,.07,-1.02, -.10,.62,-.72]],
 [.78,[.200,-.78,-1.62,.34,-1.25, 1.00,-.72,-1.8, .98,-.50,-1.7, .46,.07,-1.22, -.14,.70,-1.10]],// legs go over his hips and swing back
 [1.05,[.150,-.76,-1.48,.14,-1.15, .62,-.10,-1.3, .74,-.22,-1.3, .48,.07,-1.20, -.16,.78,-1.16]],
 [1.35,[.145,-.74,-1.44,.10,-1.10, .30,.00,-.55, .46,-.02,-.9, .48,.08,-1.16, -.18,.80,-1.14]],
 [2.0,[.145,-.74,-1.44,.10,-1.08, .12,.02,-.15, .13,-.06,-.15, .46,.08,-1.16, -.18,.80,-1.12]]];// feet flat, knees up, ball to the sky
const fallAfter=u=>u+1.55;
function fallP(a,r,v){
 const o=leapP(a,r,0),u=a.up,both=ease(clamp((r+.22)/.20));
 // Both hands go up to it.
 if(r<u+.08){o.LH=mixA(o.LH,[.045,o.RH[1]-.01,o.RH[2]],both);o.RH=mixA(o.RH,[-.045,o.RH[1],o.RH[2]],both);o.LE=mixA(o.LE,[.8,-.3,.1],both);o.LW=mixA([...o.LW],[...o.RW],both)}
 if(r<u*.75)return o;
 const [hy,hz,q,sp,hd,ly,lz,la,ry,rz,ra,lx,lh,lw,rx,rh,rw]=(k=>{if(a.spill){const g=ease(clamp((r-u-.25)/.5));k=[...k];k[15]=lerp(k[15],-.42,g);k[16]=lerp(k[16],.08,g);k[17]=lerp(k[17],-1.10,g)}return k})(track(fallK,max(0,r-u))),D=a.back,// nothing in his hand: it falls on the grass
  f=fromKey([hy,hz+D,q,sp,0,hd, ly,lz+D,la, ry,rz+D,ra, lx,lh,lw+D, rx,rh,rw+D]);
 const low=ease(clamp((r-u-.2)/.2));f.LK=mixA([.22,.05,1],[.25,1,.35],low);f.RK=mixA([-.22,.05,1],[-.25,1,.35],low);f.LE=mixA([.7,-.4,-.4],[.8,.1,.6],low);f.RE=mixA([-.7,-.4,-.4],[-.9,-.2,.3],low);f.LW=[.1,0];f.RW=[.35,0];
 const w=mixP(o,f,ease(clamp((r-u*.75)/(u*.25+.05))));w.rel=false;w.fly=true;return w;
}
