"use strict";
// ---------- the batter ----------
const dirs={up:[-.52,.84,.10],half:[-.97,-.22,.10]};
// Everything below is worked out for a right-hander. For a left-hander the finished pose is mirrored.
function poseBatter(t,dt){
 const m=batSide(),p=hitter,f=p.fig,now=performance.now()*.001,live=shot&&t>0&&shot.decided,s=shot;
 if(p.moving){const P=runP(t*2.25,5.6);P.RH=[-.06,-.30,.22];settleP(p,P,p.heading||0,dt,18);batInHand(p,[.12,-.55,.82]);return}
 p.face=m*PI/2;
 const k=s?(s.from==null?1:min(1,s.from+t/.6)):ease(clamp(elapsed/.95)),rel=live?t-s.contact:-9,idle=ease(clamp((-.62-rel)/.2));
 const L=stance.lean*k,Dp=stance.depth*k,A=stance.aggro*k;
 const tap=idle*max(0,sin(now*(2.6+5.4*A)))*(sin(now*(.6+1.2*A))>-.4?1:0),sway=idle*(stance.fake?sin(now*3.3)*.022:sin(now*1.3)*.012),breath=idle*sin(now*2.4)*.006;
 const P={rel:false,hip:[.02+.075*Dp+sway,.845-.03*A+breath-.02*abs(Dp),-.06],hipR:[.34,.12-.18*L,0],spine:[.40,.10,0],head:[.16,1.36,0],
  LF:[.23+.05*Dp,.085,.03+.15*L],RF:[-.21+.03*Dp,.085,-.02],LA:[0,.38-.35*L],RA:[0,.02],LK:[.25,0,1],RK:[-.12,0,1]};
 let hand=[-.03+.03*Dp,.80+.13*A+.012*tap,.31],dir=new V(-.20-.62*A-.16*tap*(.5+A),-.97+.50*A,.02).normalize().toArray(),face=[.96,-.1,.25];
 if(live){
  const I=new V(p.position.z-s.impact.z,s.impact.y,m*(s.impact.x-p.position.x)),front=s.length<4.6,high=ease(clamp((I.y-.55)/.55)),off=clamp((I.z-.28)/.35);
  const u=new V(lerp(-.10,lerp(-.86,-.34,off),high),lerp(.965,.14,high),lerp(-.22,lerp(-.42,-.92,off),high)).normalize();
  const miss=s.miss?(s.wicket==='Bowled'?.13:.10)*(s.across>=0?-1:1):s.edge?-.048*Math.sign(s.across||1):0;
  const aim=I.clone();aim.z+=miss;if(s.miss)aim.y+=.05;
  const Hc=aim.clone().addScaledVector(u,.64);Hc.y=max(Hc.y,.56);
  const D0=aim.clone().sub(Hc).normalize(),n=s.miss?new V(1,0,.1):new V(-s.normal.z,max(-.2,s.normal.y*.6),s.normal.x);
  const fin=[[[.47,Math.max(.80,Hc.y+.05),.27],[.34,-.92,.10],[.9,.3,.1]],[[.40,1.36,.06],[.42,.88,-.20],[-.6,.5,.55]],[[.10,1.50,-.12],[-.70,-.05,-.70],[.1,.9,-.3]]][mode];
  const lift=[[-.23,1.10+.06*(mode===2),.17],dirs.up,[-.2,-.1,.97]];
  const go=(i,c0,mid,after)=>track([[-.62,[hand,dir,face][i]],[-.36,lift[i]],[-.17,lift[i].map((q,j)=>q+(i===0&&j===1?.02:0))],[-.075,mid],[0,c0],[.06,after],[mode?.27:.20,fin[i]],[4,fin[i]]],rel);
  const H=go(0,Hc.toArray(),[lerp(-.12,Hc.x,.35),lerp(1.02,Hc.y,.45),lerp(.22,Hc.z,.5)],[Hc.x+.14,Hc.y+.10,Hc.z-.01]);
  const Dv=go(1,D0.toArray(),high>.5?[-.75,.05,.66]:dirs.half,high>.5?[.80,.15,.35-.5*(1-off)]:[.62,-.72,D0.z*.6]);
  const Fv=go(2,n.toArray(),high>.5?[.6,.0,.75]:[.15,-.9,.42],high>.5?[.5,.2,-.8]:[.72,.62,.1]);
  hand=H;dir=Dv;face=Fv;
  // Feet commit before the bat comes down.
  const st=ease(clamp((rel+.44)/.30)),up=sin(PI*clamp((rel+.44)/.30)),sw=ease(clamp((rel+.12)/.16)),fi=ease(clamp(rel/.30)),big=[.35,.8,1][mode];
  const toBall=clamp(I.z-.20,-.12,.42);
  if(front){P.LF=[lerp(P.LF[0],clamp(I.x-.02,.42,.70),st),.085+.07*up,lerp(P.LF[2],toBall*.75,st)];P.hip=mixA(P.hip,[.26,.80,-.04+toBall*.35],st);P.LA=[-.15*up,lerp(P.LA[1],.75,st)];P.RA=[.75*fi*big,.02+.5*fi*big];P.RF=[P.RF[0]+.05*fi*big,.085+.10*fi*big,P.RF[2]+.02*fi]}
  else{P.RF=[lerp(P.RF[0],-.46,st),.085+.05*up,lerp(P.RF[2],toBall*.25,st)];P.LF=[lerp(P.LF[0],-.06,ease(clamp((rel+.36)/.3))),.085+.05*sin(PI*clamp((rel+.36)/.3)),lerp(P.LF[2],toBall*.4,st)];P.hip=mixA(P.hip,[-.20,.89,-.02+toBall*.2],st)}
  P.hipR=mixA(P.hipR,[.26,.30,0],st);P.hipR=mixA(P.hipR,[.08,.50+.72*big,0],fi);
  P.spine=mixA(P.spine,[.36,.06,.10],st);P.spine=mixA(P.spine,[.12,.20+.55*big,-.10*big],fi);
  const away=(s.miss||s.edge)?-.9:PI/2-m*s.a*rad;
  P.head=mixA(P.head,[.42,1.30,0],ease(clamp((rel+.25)/.25)));P.head=mixA(P.head,[s.exitSpeed>30&&!s.miss?-.12:.05,clamp(away,-1.2,2.4),0],ease(clamp((rel-.07)/.32)));
  // Bowled: the bat drops, he looks back, then down.
  const g=s.wicket==='Bowled'?ease(clamp((rel-s.duration-.10)/.55)):0;
  if(g){const g2=ease(clamp((rel-s.duration-.75)/.6));P.hip=mixA(P.hip,[.12,.90,-.02],g);P.hipR=mixA(P.hipR,[.14,.45,0],g);P.spine=mixA(P.spine,[.34,-.2+.25*g2,0],g);P.head=mixA(P.head,[lerp(.35,.62,g2),lerp(-1.05,.30,g2),0],g);P.RA=mixA(P.RA,[0,.1],g);P.RF[1]=lerp(P.RF[1],.085,g);
   hand=mixA(hand,[.18,.80,.34],g);dir=mixA(dir,[.10,-.98,.16],g);face=mixA(face,[.9,0,.3],g)}
 }
 // Two hands on one handle: for a right-hander the left hand is on top. Keep the grip within reach.
 let d=new V(...dir).normalize();
 P.LH=hand;P.RH=[hand[0]+d.x*.125,hand[1]+d.y*.125,hand[2]+d.z*.125];P.LE=[.55,.15,.35];P.RE=[-.6,-.55,-.2];
 if(live&&rel>.05){P.LE=mixA(P.LE,[.5,-.2,.7],clamp(rel/.3));P.RE=mixA(P.RE,[-.3,-.8,.2],clamp(rel/.3))}
 const top=m>0?'L':'R',low=m>0?'R':'L';
 if(m<0){Object.assign(P,mirrorP(P));hand=flipX(hand);face=flipX(face);d.x*=-1}
 f.root.position.set(p.position.x,0,p.position.z);f.root.rotation.y=p.face;f.root.visible=!p.hidden;
 f.pose(P);
 const h=new V(...hand);
 for(let i=0;i<3;i++)for(const q of ['L','R']){const S=f.shoulder[q],g=h.clone().addScaledVector(d,q===top?0:.125),e=g.distanceTo(S);if(e>.545)h.addScaledVector(S.clone().sub(g).normalize(),e-.545)}
 P[top+'H']=h.toArray();P[low+'H']=h.clone().addScaledVector(d,.125).toArray();P.hip=f.b.hips.position.toArray();f.pose(P);
 const fc=new V(...face);f.swingBat(h.x,h.y,h.z,d,fc);
 grip(f,top,d,fc,h);grip(f,low,d,fc,h.clone().addScaledVector(d,.125));
 p.P={...P,rel:true,LH:[0,-.4,.2],RH:[0,-.4,.2]};
}
// Wrap a glove round the handle: fingers across it, back of the hand outwards.
function grip(f,side,d,fc,at){
 const b=f.b['ha'+side],k=f.b['fa'+side],sg=side==='L'?1:-1,Y=d.clone().negate(),X=at.clone().sub(k.position).normalize();
 X.addScaledVector(Y,-X.dot(Y));if(X.lengthSq()<.01)X.copy(fc).addScaledVector(Y,-fc.dot(Y));X.normalize().multiplyScalar(sg);
 const Z=new V().crossVectors(X,Y);b.quaternion.setFromRotationMatrix(tm.makeBasis(X,Y,Z));
 b.position.copy(at).addScaledVector(X,-sg*.052).addScaledVector(Z,-.020);
}
function batInHand(p,dir){const f=p.fig,b=f.b.haR;f.swingBat(b.position.x-.02,b.position.y+.02,b.position.z+.02,new V(...dir),new V(1,.2,0))}

function poseRunner(t,dt){
 const p=runner;let P,face=.25,d=[-.10,-.93,.34];
 if(p.moving){P=runP(t*2.25+.3,5.6);P.RH=[-.06,-.30,.22];face=p.heading||0;d=[.12,-.55,.82]}
 else{P=stand();P.hip=[0,.90,-.04];P.hipR=[.16,0,0];P.spine=[.18,0,0];P.head=[-.02,.12,0];P.LF=[.14,.085,.12];P.RF=[-.14,.085,-.12];P.RH=[-.04,-.44,.28];P.LH=[-.02,-.42,.24]}
 settleP(p,P,face,dt,14);if(!p.hidden)batInHand(p,d);
}
function poseUmp(dt){const P=stand();P.LH=[-.15,-.40,-.17];P.RH=[.13,-.42,-.19];P.LE=[.8,-.2,-.5];P.RE=[-.8,-.2,-.5];P.spine=[.10,0,0];P.hip=[0,.94,0];P.head=[.04,0,0];settleP(ump,P,0,dt)}
