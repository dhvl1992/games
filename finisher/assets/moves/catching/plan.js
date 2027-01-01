"use strict";
// ---------- a ball in the air to a fielder in the deep ----------
// The catch is already certain. This only decides where on its way down a real man would meet the ball, from how hard he has to run:
// plenty of time: under it, two hands.  a hard run: two hands on the run.  not enough time: a dive.  too high for him at the rope: a jump.
// "path" is the way of the ball so far; it is made longer, or for a jump a little shorter.
function letItDrop(path,v,velocity,far,time,start){
 const slack=t=>runReach(t)-far(v),spare=slack(time),way=far(v),dice=Math.random(),from=path.length;let kind='take',one=false,run=false,seat=false,h=between(1.42,1.66);
 if(spare<.9&&way>2){kind='dive';seat=dice<.40;h=seat?between(.86,1.12):between(.30,.80)}
 else if(spare<2.6&&way>4){seat=dice<.28;if(seat){kind='dive';h=between(.86,1.12)}else{run=true;h=between(1.05,1.5)}}// he gets there on his feet: no dive
 let fly=false;
 const outer=hypot(start.x,start.z)||1,out=((v.x*start.side-start.x)*start.x+(v.z-start.z)*start.z)/outer/(way||1),room=rope-hypot(v.x,v.z);
 // Flat out and still not quite there, the ball at head height: he takes off (flying.js).
 if(spare<1.2&&way>6&&v.y>1.6&&dice<.62){kind='dive';fly=true;run=one=seat=false;h=between(1.55,1.88)}
 // It is going over his head and he goes back with it: up with both hands, and down on his back.
 else if(out>.2&&way>1.2&&spare<7&&room>2.4&&v.y>1.8&&dice<.85){
  let k=path.length-1;while(k>2&&path.length-k<26&&path[k].y<2.26)k--;
  if(path[k].y>=2.2&&path[k].y<2.5&&path[k].y>path[min(path.length-1,k+1)].y-.001){path.length=k+1;v.copy(path[k]);return {kind:'leap',fall:true,time:time+(k+1-from)*dt}}
 }
 const edge=kind==='dive'?2.3:run?1.7:.8,w=v.clone(),u=velocity.clone(),steps=[];let stuck=false;
 while(w.y>h&&steps.length<60){
  const n=w.clone().addScaledVector(u,dt);if(hypot(n.x,n.z)>rope-edge){stuck=true;break}
  u.y-=gravity*dt;w.copy(n);steps.push(w.clone());
 }
 if(stuck&&w.y>1.75){// it would clear the rope: he has to go up for it
  let k=path.length-1;while(k>from-26&&k>2&&path[k].y<2.5)k--;
  if(path[k].y>2.24&&path[k].y<2.75){path.length=k+1;v.copy(path[k]);return {kind:'leap',one:true,time:time+(k+1-from)*dt}}
 }
 if(kind==='dive'&&!fly&&w.y>(seat?1.25:1.7)){kind='take';seat=false}
 path.push(...steps);v.copy(w);velocity.copy(u);
 return {kind,one,run,fly,seat,time:time+steps.length*dt};
}
// ---------- the way he runs to it ----------
// Nobody knows at once where a high ball will come down. He needs a moment to read it, sets off for a first guess, and corrects that guess all the way.
// The whole run is worked out once, 60 places a second, so that live play and replay show the same thing.
function chase(a,s,lead,pace){
 const T=max(.05,s.time-lead),n=max(2,Math.ceil(T*60)),air=a.air,D=a.way,hard=a.kind==='dive'||a.run||a.kind==='pick',speed=a.kind==='dive'?6.3:a.run?4.9:5.2;
 const quickest=.22,react=hard?clamp(T-D/speed-.25,quickest,.75):min(T*.3,between(.30,.48)),spare=max(0,(T-react)*6-D);
 const flight=hypot(a.end.x-s.impact.x,a.end.z-s.impact.z)||1,ox=(a.end.x-s.impact.x)/flight,oz=(a.end.z-s.impact.z)/flight;
 const miss=air?min(clamp(flight*.045,.5,2.8)*between(.6,1),.25+spare*.45)*(Math.random()<.6?-1:1):0,side=air?miss*between(-.5,.5):0,ex=ox*miss-oz*side,ez=oz*miss+ox*side;
 const first=D/max(.2,T-react);let x=a.start.x,z=a.start.z,vx=0,vz=0;const X=[x],Z=[z],h=T/n;
 for(let i=1;i<=n;i++){
  const t=i*h,left=max(h,T-t+h),off=1-ease(clamp((t-react)/max(.1,(T-react)*.96)));
  let wx=0,wz=0;
  if(t>react){
   const gx=a.spot.x+ex*off-x,gz=a.spot.z+ez*off-z,d=hypot(gx,gz)||1e-6,need=d/left,v=hard?min(8,need*1.04):min(8,max(need*1.02,min(d*(a.kind==='leap'?2.3:1.9),a.kind==='leap'?first*1.45:max(3.1,first*1.25))));wx=gx/d*v;wz=gz/d*v;
  }
  const dvx=wx-vx,dvz=wz-vz,dv=hypot(dvx,dvz),most=9.5*h,k=dv>most?most/dv:1;vx+=dvx*k;vz+=dvz*k;x+=vx*h;z+=vz*h;X.push(x);Z.push(z);
 }
 // What is still missing is spread over the run, so that he is exactly there.
 const mx=a.spot.x-x,mz=a.spot.z-z,g=clamp(react/T,0,.9);
 for(let i=0;i<=n;i++){const q=ease(clamp((i/n-g)/(1-g)));X[i]+=mx*q;Z[i]+=mz*q}
 const evx=(X[n]-X[n-1])/h,evz=(Z[n]-Z[n-1])/h;
 // After the catch he slows down, and always inside the rope.
 const ev=hypot(evx,evz),room=rope-hypot(a.spot.x,a.spot.z)-.55,slow=max(3.6,(X[n]*evx+Z[n]*evz)>0?ev/max(.12,room):0);
 a.run2={T,h,n,X,Z,react,evx,evz,slow,on:a.kind==='take'||a.kind==='leap'?1:0};
}
// Where he is at time t, and how he moves.   After the catch he runs out his speed.
function chaseAt(a,t,out){
 const c=a.run2;
 if(t>=c.T){const q=c.on*(1-Math.exp(-(t-c.T)*c.slow))/c.slow,e=c.on*Math.exp(-(t-c.T)*c.slow);out.x=c.X[c.n]+c.evx*q;out.z=c.Z[c.n]+c.evz*q;out.vx=c.evx*e;out.vz=c.evz*e}
 else{const f=max(0,t)/c.h,i=min(c.n-1,floor(f)),k=f-i;out.x=lerp(c.X[i],c.X[i+1],k);out.z=lerp(c.Z[i],c.Z[i+1],k);out.vx=(c.X[i+1]-c.X[i])/c.h;out.vz=(c.Z[i+1]-c.Z[i])/c.h}
 out.v=hypot(out.vx,out.vz);return out;
}
// ---------- what will the fielder do with this ball? Chosen once, when the ball leaves the bat ----------
// dive: full flight, then a slide, on his chest or on his side.   leap: off the ground, one hand, only for a ball he cannot reach standing.   take: two hands.
// pick: scoop on the run.   barrier: down on one knee behind the ball.
const ringAt=27.43;// the 30-yard ring, from the nearer wicket
function planCatch(s){
 const f=s.fielder||(s.run===4&&!s.miss?s.pursuit:null);if(!f||s.padHit)return null;
 const p=f.p,end=s.path.at(-1),dx=end.x-f.start.x,dz=end.z-f.start.z,far=hypot(dx,dz),h=end.y,air=!s.bounces&&!s.miss,close=p.slot||p===keeper,pace=p===bowler?.75:1;
 const act={p,kind:'take',end:end.clone(),dir:far>.05?[dx/far,dz/far]:[0,-1],far,back:0,air,lost:false,out:!!s.wicket,wait:0,time:s.time,one:false,run:false};
 const short=far-runReach(s.time)*pace,last=s.path.at(-2)||end,quick=hypot(end.x-last.x,end.z-last.z)/dt;
 if(!s.fielder){// chasing a four: a full dive at the rope, and the ball just beats him
  if(p===bowler||short<.5||short>(crunch()?3.3:2.6))return null;
  act.kind='dive';act.lost=true;act.far=far-short+.5;act.end.set(f.start.x+act.dir[0]*act.far,.10,f.start.z+act.dir[1]*act.far);
 }else if(p===bowler)act.kind=air||far<.6?'take':'pick';
 else if(p===keeper&&s.miss){act.kind=abs(end.x-s.keep.met)>.95?'dive':h>2.24?'leap':'take';act.one=act.kind==='leap'}// side-steps, never crossing his feet. A high one he jumps for
 else if(close)act.kind=air&&p.slot&&h>2.2?'leap':air||s.miss?far>.80?'dive':'take':far<=.95?'take':short>.45&&quick>10?'dive':'pick';// a step and his arms reach that far. A slow ball he walks to
 else if(air&&s.drop){act.kind=s.drop.kind;act.one=!!s.drop.one;act.run=!!s.drop.run;act.fly=!!s.drop.fly;act.fall=!!s.drop.fall;act.seat=!!s.drop.seat}
 else if(air)act.kind=far>1.4&&short>.30&&h<1.30?'dive':'take';
 // Along the ground he runs and picks it up. He dives only for a hard one that running will not reach and that would be past him.
 else act.kind=far>1.4&&short>.55&&quick>13&&h<.7?'dive':far<1.5&&h<.5?'barrier':'pick';
 if(close)act.one=far>1.05;
 const look=p===keeper||p.slot?Math.atan2(-p.position.x*.5,-20):Math.atan2(-f.start.x,9-f.start.z);
 // Out in the deep he runs flat out and dives the way he runs: forwards, both hands. Inside the ring there is no time for that, he goes sideways and one hand shoots out.
 const deep=!close&&p!==bowler&&hypot(end.x,max(0,abs(end.z)-10.06))>ringAt;
 if(s.tipped){act.kind='leap';act.one=act.tip=true}
 else if(s.saved){act.save=act.one=true;act.kind='dive'}
 else if(act.kind==='dive'&&!act.lost&&!act.seat&&!(deep&&air)&&!(act.fly&&flyFit(act)!=null)&&(close?act.end.y<1.6:act.end.y<1.9)&&sideWays(act.dir,look)){
  act.fly=false;act.side=true;act.one=far>1.05||!air;const l=Math.atan2(act.dir[0],act.dir[1]);act.facing=l+(wrapA(look-l)>0?1:-1)*PI/2;// square to the way he goes, chest to the ball
 }
 // After a run he keeps his speed through the dive: run-side.js.
 let fit=act.fly?flyFit(act):null;if(act.fly&&fit==null)act.fly=false;
 if(act.side&&!close&&p!==bowler&&far>2.6){act.one=true;fit=sprintFit(act);if(fit!=null)act.sprint=true}
 if(act.seat){fit=act.end.y>.78&&act.end.y<1.3?seatFit(act):null;if(fit==null)act.seat=false}
 if(act.kind==='dive'&&!act.lost&&!act.save&&!act.fly&&!act.seat&&!act.sprint&&act.end.y>1&&(!close||!act.side)){act.kind='take';act.side=false;act.run=!close}// too high for his chest: on his feet
 // One hand: the one on the side he goes to.
 if((act.kind==='leap'&&act.one)||act.save){const l=act.dir[0]*cos(look)-act.dir[1]*sin(look);act.left=l>(act.save?0:.35)}
 act.back=fit??(act.kind==='dive'?diveFit(act):act.kind==='leap'?min(p.slot?.20:.06,far):act.kind==='pick'?min(.34,far):act.kind==='barrier'?min(.24,far):close?min(far,.12):min(.30,far));
 if(act.kind==='pick'||act.kind==='barrier'){chooseHands(act,look);if(act.kind==='barrier')act.one=false}
 act.spot=new V(act.end.x-act.dir[0]*act.back,0,act.end.z-act.dir[1]*act.back);act.start=f.start.clone();
 // A ball in the air to his hands: he stands behind it, so that it comes to him in front of his chest and not at his nose.
 const behind=act.kind==='take'&&(air||close)&&!act.run&&p!==keeper&&p!==bowler;
 if(behind){const u=hypot(s.impact.x-end.x,s.impact.z-end.z)||1,b=end.y>1.05?.40:close?.16:.30;act.back=b;act.spot.set(end.x-(s.impact.x-end.x)/u*b,0,end.z-(s.impact.z-end.z)/u*b)}
 // Still running when the ball is there: his chest is half turned to it, and he takes it in front of that chest, never beside or behind him.
 const turned=act.kind==='take'&&!close&&p!==bowler&&act.far>1.6;
 if(turned){const go=Math.atan2(act.dir[0],act.dir[1]),to=Math.atan2(s.impact.x-end.x,s.impact.z-end.z);act.toBall=to;act.chest=go+clamp(wrapA(to-go),-.75,.75);act.back=end.y>1.05?.42:.34;act.spot.set(end.x-sin(act.chest)*act.back,0,end.z-cos(act.chest)*act.back)}
 const way=act.way=behind||turned?hypot(act.spot.x-act.start.x,act.spot.z-act.start.z):max(0,act.far-act.back),up=act.up=sqrt(2*clamp(act.end.y-2.10,.14,act.tip?.80:.55)/gravity);
 if(act.fall)act.after=fallAfter(up);
 act.lead={dive:act.lead,leap:up+.24,take:.60,barrier:.26,pick:.12}[act.kind];
 if(!close&&p!==bowler)chase(act,s,{dive:act.lead,leap:0,take:0,barrier:.12,pick:.02}[act.kind],pace);
 // Round the stumps, the batter and the umpire, never through them.
 if(act.kind!=='dive'&&!(p===keeper&&s.miss)){
  let list=solidsOf(s,p);const him=!act.air&&!act.run2&&act.kind!=='take'?besideHim(s,act):null
  if(him)list=[...list.filter(q=>q[2]!==.72),...him]
  act.bow=bowRound(act.start,s.stop||act.spot,list)
  if(s.stop){s.stopBow=act.bow;return null}
  // Beside the batter he steps back with the ball, not on into him.
  if(act.kind==='pick')act.on=freeRun(act.spot,act.dir,1,list),act.on<.4&&him&&(act.on=-.45)
 }
 // Near the bat there is no time to think: straight to it.
 act.hurry=max(1,act.way/max(.01,runReach(max(.02,s.time-(act.kind==='dive'?act.lead:.10)))*pace))*pace;
 if(act.tip)tipAfter(act);
 // A hard one at his body, now and then: it pops out, and he gets it at the third go. Out all the same.
 if(act.kind==='take'&&act.out&&air&&!s.miss&&p!==keeper&&end.y>.8&&end.y<1.6&&(p===bowler||p.slot||!deep&&act.way<1.5)&&floor(s.time*997)%5<2)juggleFit(act,s);
 return act;
}
// The place of a body part in front of a body that is pitched forward by q.
const tipped=(v,q)=>[v[0],v[1]*cos(q)-v[2]*sin(q),v[1]*sin(q)+v[2]*cos(q)];
// Poses here give the hands as places. The rest of the game wants them from the shoulders, so that poses can be mixed.
function fromShoulders(p,P){
 p.fig.pose(P);const S=p.fig.shoulder;
 for(const k of ['L','R'])P[k+'H']=[P[k+'H'][0]-S[k].x,P[k+'H'][1]-S[k].y,P[k+'H'][2]-S[k].z];
 P.rel=true;return P;
}
// Key: hip y,z | pitch | spine pitch, turn | head pitch | front foot y,z, pitch | back foot y,z, pitch | hands: left x,y,z  right x,y,z
function fromKey(k){
 const [hy,hz,q,sp,tw,hd,ly,lz,la,ry,rz,ra,lx,lh,lw,rx,rh,rw]=k,o=stand();
 o.rel=false;o.fly=true;o.hip=[0,hy,hz];o.hipR=[q,tw*.4,0];o.spine=[sp,tw,0];o.head=[hd,0,0];
 o.LF=[.11,ly,lz];o.RF=[-.11,ry,rz];o.LA=[la,.08];o.RA=[ra,-.08];o.LH=[lx,lh,lw];o.RH=[rx,rh,rw];
 o.LK=tipped([.22,.05,1],q);o.RK=tipped([-.22,.05,1],q);o.LE=tipped([.8,-.4,-.35],q);o.RE=tipped([-.8,-.4,-.35],q);return o;
}
