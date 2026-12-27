"use strict";
// ---------- celebrations: his team mates come to him ----------
// Nobody jumps. They walk in one after the other, from this side and from that, clap hands with him up at the head, look at him, laugh, and walk on past.
// Watched in footage how such a moment runs; the walk is the recorded one (see walk.js), the hands are worked out here so that the palms really meet.
const reachFor=(p,x,y,z)=>{const v=toLocal(p,tvJ.set(x,y,z));return [v.x,v.y,v.z]},tvJ=new V();
// from: the side he comes from (0 is straight ahead of the bowler, plus is his left), away: where he goes afterwards, how: with both hands or with one.
const matesIn=[{from:1.28,away:2.75,how:'both'},{from:-1.32,away:-2.70,how:'one'},{from:1.02,away:2.05,how:'both'}];
const mateGap=.78,mateNear=.68,mateLead=2.0;// seconds between two of them, metres between two men who clap hands, how long before that he sets off
function planMates(q){
 const flip=Math.random()<.5?-1:1,order=Math.random()<.5?['both','one','both']:['both','both','one'];
 q.meet=matesIn.map((m,i)=>({at:q.close+.42+i*mateGap,from:m.from*flip,away:m.away*flip,how:order[i],p:q.men[i+1]})).filter(m=>m.p);
 q.side=flip;return q.meet.at(-1).at+.62;
}
// Where a mate is: in along his line, slower and slower, a short stop, and out round the bowler's shoulder.
function matePlace(m,c,t,out){
 const u=t-m.at,sx=sin(m.from),sz=cos(m.from);
 if(u<=0){const k=min(mateLead+.6,-u),d=mateNear+(k<.55?.34*k+1.22*k*k:.556+1.68*(k-.55));return out.set(c.x+sx*d,0,c.z+sz*d)}
 const w=max(0,u-.10),gone=w<.6?1.1*w*w:.396+1.32*(w-.6),turn=ease(clamp(gone/1.5)),a=lerp(m.from,m.away,turn),d=mateNear+.10*turn+.9*max(0,gone-.55);
 return out.set(c.x+sin(a)*d,0,c.z+cos(a)*d);
}
// Upright walking steps. The legs go by the metres walked, so no foot slides.
function strollP(p,t){
 const x=p.position.x,z=p.position.z,d=p.wx==null||p.wt==null||t<p.wt?0:hypot(x-p.wx,z-p.wz),dt=max(1e-3,t-(p.wt??t));p.wx=x;p.wz=z;p.wt=t;p.way1=(p.way1||0)+min(d,.3);p.pace=lerp(p.pace??1.2,min(2.2,d/dt),.2);
 const o=recorded(track(sadWalk,(p.way1/walkStep)%1),0),k=clamp(p.pace/1.0),s=stand(),swing=(o.RF[2]-o.LF[2])*.34;
 for(const n of ['hip','hipR','LF','RF','LA','RA','LK','RK'])o[n]=mixA(s[n],o[n],k);
 o.fly=true;o.hip[1]+=.008;o.spine[0]=.03;o.head=[-.06,0,0];o.LH=[.09,-.48,.05+swing*k];o.RH=[-.09,-.48,.05-swing*k];o.LE=[.35,-.3,-1];o.RE=[-.35,-.3,-1];o.LW=o.RW=[0,0];return o;
}
// The arms of one man for one clap. u: seconds from the moment the palms meet. me, you: where the two stand. first: he is the bowler.
function clapHands(p,P,u,me,you,how,first){
 const up=ease(clamp((u+.50)/.27)),hit=clamp((u+.15)/.15)**1.5,off=ease(clamp((u-.045)/.17)),down=ease(clamp((u-.20)/.36));if(up<=0||down>=1)return 0;
 const dx=you.x-me.x,dz=you.z-me.z,l=hypot(dx,dz)||1,sx=dz/l,sz=-dx/l,mx=(me.x+you.x)/2,mz=(me.z+you.z)/2,both=how==='both',S=p.fig.shoulder;
 for(const s of both?['L','R']:['R']){// sx,sz: to the left of a man who looks at the other
  const g=s==='L'?1:-1,wide=both?.125:.0,X=mx+sx*g*wide,Z=mz+sz*g*wide,y=(both?1.80:1.90)-.085,near=.028;
  const meet=reachFor(p,X-dx/l*near,y,Z-dz/l*near),cock=[g*(both?.25:.30),both?1.56:1.66,both?.16:.02],let1=[g*(both?.27:.26),1.50,.30],rest=[S[s].x+P[s+'H'][0],S[s].y+P[s+'H'][1],S[s].z+P[s+'H'][2]];
  const h=mixA(mixA(mixA(mixA(rest,cock,up),meet,hit),let1,off),rest,down);P[s+'H']=[h[0]-S[s].x,h[1]-S[s].y,h[2]-S[s].z];
  P[s+'E']=mixA(P[s+'E'],[g*.75,-.75,-.15],up*(1-down));
 }
 const w=up*(1-down),push=hit*(1-off);P.spine=[P.spine[0]-.10*up*(1-hit)*(1-down)+.07*push,P.spine[1]+(both?0:-.28*(up-hit)*(1-down)+.22*push),P.spine[2]];P.head[0]-=.08*w;
 p.joyHands={L:both?[['flat',.5*w],['wide',.5*w],['rest',1-w]]:[['rest',1]],R:[['flat',.5*w],['wide',.5*w],['rest',1-w]],pL:both?[[0,-.05,1],[0,1,.10],w]:null,pR:[[0,-.05,1],[0,1,.10],w]};
 return w;
}
