"use strict";
// ---------- a ball in the air to a fielder in the deep ----------
// The catch is already certain. This only lets the ball fall on to where a real man would take it: over his head at the rope,
// in front of his face when he is waiting under it, or low and far in front when he has to throw himself.
function letItDrop(v,velocity,far,time){
 const slack=t=>runReach(t)-far(v),spare=slack(time),way=far(v),edgeGap=rope-hypot(v.x,v.z),steps=[],dice=Math.random();
 let kind='take',roll=false,h=1.62;
 const tight=spare<1.1&&way>2.2,race=way>5&&spare<6.5;
 if(edgeGap>2.6&&(tight||race&&dice<.55)){kind='dive';roll=Math.random()<.5;h=roll?between(1.25,1.62):between(.34,.66)}
 else if(edgeGap<4||dice>.88){kind='leap';h=9}
 while(v.y>h&&steps.length<60){
  const n=v.clone().addScaledVector(velocity,dt);if(hypot(n.x,n.z)>rope-(kind==='dive'?2.3:.9))break;
  velocity.y-=gravity*dt;v.copy(n);steps.push(v.clone());
 }
 if(kind==='dive'&&!roll&&v.y>1)roll=true;if(kind==='take'&&v.y>1.76)kind='leap';
 // He reads it late, then has to sprint: that is what makes it a dive.
 const wait=kind==='dive'?clamp((slack(time+steps.length*dt)+(roll?1.6:1.4))/6.6,0,.95):0;
 return {kind,roll,wait,steps};
}
// ---------- what will the fielder do with this ball? Chosen once, when the ball leaves the bat ----------
// dive: full flight, then a slide or a forward roll.   leap: up with one hand.   take: standing catch.
// pick: scoop on the run.   barrier: down on one knee behind the ball.
function planCatch(s){
 const f=s.fielder||(s.run===4&&!s.miss?s.pursuit:null);if(!f||s.padHit)return null;
 const p=f.p,end=s.path.at(-1),dx=end.x-f.start.x,dz=end.z-f.start.z,far=hypot(dx,dz),h=end.y,air=!s.bounces&&!s.miss,close=p.slot||p===keeper,pace=p===bowler?.75:1;
 const act={p,kind:'take',end:end.clone(),dir:far>.05?[dx/far,dz/far]:[0,-1],far,back:0,roll:false,air,lost:false,out:!!s.wicket,wait:0,time:s.time};
 const short=far-runReach(s.time)*pace,last=s.path.at(-2)||end,quick=hypot(end.x-last.x,end.z-last.z)/dt;
 if(!s.fielder){// chasing a four: a full dive at the rope, and the ball just beats him
  if(p===bowler||short<.5||short>2.6)return null;
  act.kind='dive';act.lost=true;act.far=far-short+.5;act.end.set(f.start.x+act.dir[0]*act.far,.10,f.start.z+act.dir[1]*act.far);
 }else if(p===bowler)act.kind=air||far<.6?'take':'pick';
 else if(close)act.kind=far>.60?'dive':'take';
 else if(air&&s.drop){act.kind=s.drop.kind;act.wait=s.drop.wait}
 else if(air)act.kind=h>1.72?'leap':far>1.4&&short>.30&&h<1.30?'dive':'take';
 else act.kind=far>1.4&&short>.30&&quick>7&&h<.7&&Math.random()<.5?'dive':far<1.5&&h<.5?'barrier':'pick';
 act.roll=act.kind==='dive'&&!act.lost&&(s.drop&&!close?s.drop.roll:act.end.y>.95);
 act.back=act.kind==='dive'?diveFit(act):act.kind==='leap'?min(.42,far):act.kind==='pick'?min(.34,far):act.kind==='barrier'?min(.24,far):close?min(far,.12):min(.30,far);
 act.spot=new V(act.end.x-act.dir[0]*act.back,0,act.end.z-act.dir[1]*act.back);act.start=f.start.clone();
 // He is in place a little before the ball, so that he can load his legs.
 const lead={dive:act.lead,leap:.24,take:.10,barrier:.16,pick:.03}[act.kind],way=act.far-act.back;
 act.hurry=max(1,way/max(.01,runReach(max(.02,s.time-lead-act.wait))*pace))*pace;act.way=way;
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
