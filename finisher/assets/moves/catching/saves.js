"use strict";
// ---------- saving a boundary ----------
// A ball about to fly over the rope, low enough for a man who is really there: he jumps, one hand, and knocks it back into the field.
// He cannot hold it, so nobody is out. Then he lands, gets his balance, runs to it and throws.
// The last over, or few runs to get: everybody throws himself a little further.
const crunch=()=>balls<=6||target-score<=12;
const tipLow=2.2,tipHigh=2.92;// from a full stretch on his toes, to the highest a good athlete gets one hand
// path: the way of the ball up to the rope. men: who could be there. Gives the moment and the man, or null.
function tipChance(path,men,m,last){
 const more=crunch()?2.2:1.6;// his arm and one last long step, on top of what he can run
 let best=null;
 for(let k=last;k>last-90&&k>0;k--){
  const q=path[k],d=hypot(q.x,q.z);if(d>rope-.50)continue;if(d<rope-5||q.y>tipHigh)break;if(q.y<tipLow)continue;
  for(const f of men){
   if(!field.includes(f.p)||f.p.slot)continue;
   const gap=hypot(m*q.x-f.start.x,q.z-f.start.z)-runReach(k*dt)*.97;
   if(gap<more&&gap<(best?.gap??9)-.05)best={gap,i:k,f};
  }
 }
 return best;
}
// What comes after the knock: where the ball goes, when he sets off after it, when he has it again. All worked out once.
function tipAfter(a){
 const e=a.end,d=hypot(e.x,e.z)||1,turn=(Math.random()<.5?-1:1)*between(.15,.45),ix=-e.x/d,iz=-e.z/d,dx=ix*cos(turn)-iz*sin(turn),dz=iz*cos(turn)+ix*sin(turn),far=between(3.9,4.8);
 const end=new V(e.x+dx*far,radius,e.z+dz*far),from=chaseAt(a,a.run2.T+a.up+.42,{}),x=end.x-from.x,z=end.z-from.z,way=hypot(x,z),run=max(.3,way-.34);
 a.go=a.up+.42;a.runs=.40+run/4.9;a.regain=a.go+a.runs;a.rise=between(1.4,2);
 a.next={p:a.p,kind:'pick',end,dir:[x/way,z/way],far:way,back:.34,out:false,lost:false,soft:true,wait:0,time:9,one:false,run:false,roll:false};
 a.from=[from.x,from.z];a.to=[end.x-x/way*.34,end.z-z/way*.34];
 a.drop=(a.rise+sqrt(a.rise*a.rise+2*gravity*(e.y-radius)))/gravity;// in the air until here
}
// The ball after the knock: a free fall, two small bounces, and it rolls out.
function tipBall(a,r,out){
 const e=a.end,b=a.next.end,T=a.drop,q=clamp((r-T)/max(.2,a.regain-T)),k=r<T?.74*r/T:.74+.26*(1-(1-q)**2);
 let y=e.y+a.rise*r-.5*gravity*r*r,t=r-T,v=gravity*T-a.rise;
 for(let i=0;t>=0&&i<3;i++){v*=.36;const air=2*v/gravity;y=radius;if(t<air&&i<2){y+=v*t-.5*gravity*t*t;break}t-=air}
 return out.set(lerp(e.x,b.x,k),max(radius,y),lerp(e.z,b.z,k));
}
// He runs after it and picks it up on the way through. rest: seconds since the knock.
function tipRun(s,a,rest){
 const p=a.p,N=a.next,q=clamp((rest-a.go)/a.runs),r=rest-a.regain,run=hypot(a.to[0]-a.from[0],a.to[1]-a.from[1])||.01,e=min(1.6,3.2*a.runs/run),k=q*q*(3-e+(e-2)*q),on=r>0?1-Math.exp(-r*3.2):0;
 p.position.set(lerp(a.from[0],a.to[0],k)+N.dir[0]*on,0,lerp(a.from[1],a.to[1],k)+N.dir[1]*on);
 p.watch=false;p.destination=N.end;p.moving=r<-.30;
 if(r>-.30){p.act=N;p.clock=r}else p.act=null;
 s.holder=r>=0?p:null;if(!s.holder)s.grip=null;
}
// The jump is the one from hands.js. New is what he does with the ball, and how he comes down: arm through, one hand near the grass, off again.
// Seconds after the landing. hip y,z | pitch, spine, turn, head | left foot | right foot | left hand x,y,z | right hand x,y,z
const tipK=[
 [0,[.90,-.06,.16,.16,.20,-.25, .085,.14,.05, .16,-.26,.6, .52,1.12,.06, -.16,1.12,.50]],
 [.14,[.60,-.02,.46,.36,.10,-.50, .085,.16,0, .10,-.36,.85, .44,.42,.34, -.24,.72,.52]],
 [.42,[.76,.06,.44,.20,-.10,-.40, .085,.16,0, .13,-.40,1.0, .26,.95,.34, -.32,.78,-.12]]];
function tipP(a,r,v){
 const o=leapP(a,r,v);if(r<=0)return o;
 const D=a.back,u=a.up,q=clamp(r/u),air=4.905*u*u*(1-q*q),s=ease(q);
 const f=r<u?fromKey([.92+.05*(1-q)+air,D-.08+.02*q,lerp(.02,.16,s),lerp(-.16,.16,s),lerp(.24,.20,s),lerp(-.75,-.25,s), .10+air+.06*(1-q),lerp(D-.20,D+.14,s),lerp(1.0,.05,s), .16+air+.24*(1-q),D-.26,lerp(.85,.6,s),
   lerp(.46,.52,s),lerp(1.24,1.12,s)+air,lerp(.04,D+.06,s), lerp(-.03,-.16,s),lerp(a.end.y-air,1.12,s)+air,D+.62*sin(PI/2*min(1,q*1.5))-.12*s])
  :fromKey(track(tipK,r-u).map((x,i)=>[1,7,10,14,17].includes(i)?x+D:x));
 f.RE=mixA([-.4,-.5,.6],[-.7,-.3,-.6],ease(clamp((r-u)/.34)));f.LE=mixA([.8,-.4,-.3],[.7,-.3,-.6],ease(clamp((r-u)/.34)));f.RW=[.45*(1-s),0];f.LW=[.2,0];
 const w=mixP(o,f,ease(clamp(r/.09)));w.rel=false;w.fly=true;return w;
}
