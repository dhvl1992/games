"use strict";
// ---------- the batter ----------
const dirs={up:[-.52,.84,.10],half:[-.97,-.22,.10]};
// Everything below is worked out for a right-hander. For a left-hander the finished pose is mirrored.
function poseBatter(t,dt){
 const m=batSide(),p=hitter,f=p.fig,now=performance.now()*.001,live=shot&&t>0&&shot.decided,s=shot;
 if(p.moving){const P=stride(p,t);P.RH=[-.06,-.30,.22];settleP(p,P,p.heading||0,dt,18);batInHand(p,[.12,-.55,.82]);return}
 p.face=m*PI/2;
 const k=s?(s.from==null?1:min(1,s.from+t/.6)):ease(clamp(elapsed/.95)),rel=live?t-s.contact:-9,idle=ease(clamp((-.62-rel)/.2));
 const L=stance.lean*k,Dp=stance.depth*k,A=stance.aggro*k;
 const tap=idle*max(0,sin(now*(2.6+5.4*A)))*(sin(now*(.6+1.2*A))>-.4?1:0),sway=idle*(stance.fake?sin(now*3.3)*.022:sin(now*1.3)*.012),breath=idle*sin(now*2.4)*.006;
 const W=standingOf(striker),P={rel:false,hip:[.02+.075*Dp+sway,.815+W.low-.03*A+breath-.02*abs(Dp),-.07],hipR:[.36+W.bend*.4,.12-.18*L,0],spine:[.40+W.bend,.10,0],head:[.16,1.36,0],
  LF:[.27+W.wide+.05*Dp,.085,.03+.15*L],RF:[-.25-W.wide+.03*Dp,.085,-.02],LA:[0,.38-.35*L],RA:[0,.02],LK:[.25,0,1],RK:[-.12,0,1]};
 let hand=[-.03+.03*Dp,.80+.13*A+.012*tap,.31],dir=new V(-.20-.62*A-.16*tap*(.5+A),-.97+.50*A,.02).normalize().toArray(),face=[.96,-.1,.25];
 if(live){
  const B=shotBook[s.shot],I=new V(p.position.z-s.impact.z,s.impact.y,m*(s.impact.x-p.position.x)),high=clamp((I.y-.55)/.55),off=clamp((I.z-.28)/.35);
  // u: from the ball up the blade to his hands. A level bat reaches out to the ball, an upright one hangs over it.
  const flat=B.flat>.5?max(B.flat*.92,ease(high)*B.flat):max(B.flat,ease(high)*.42),lead=B.back?-clamp((I.x-.40)*1.1,.02,.45):B.hold?.10:-.06;
  const u=new V(lerp(lead,lerp(-.86,-.34,off),flat),lerp(.965,B.knee?.30:.14,flat),lerp(-.22,lerp(-.42,-.92,off),flat)).normalize();
  const miss=s.miss?(s.wicket==='Bowled'?.13:.10)*(s.across>=0?-1:1):s.edge?-.048*Math.sign(s.across||1):0;
  const aim=I.clone();aim.z+=miss;if(s.miss)aim.y+=.05;
  const Hc=aim.clone().addScaledVector(u,.64);Hc.y=max(Hc.y,.50);
  const D0=aim.clone().sub(Hc).normalize(),n=s.miss?new V(1,0,.1):new V(-s.normal.z,max(-.2,s.normal.y*.6),s.normal.x*m);
  const lift=[[-.23,1.10+B.lift*(B.knee?2:1),.17],dirs.up,[-.2,-.1,.97]],level=flat>.5;
  // A push stops at the ball: the hands stay with it.
  const swing=B.hold?[[.09,[Hc.x+.05,Hc.y+.01,Hc.z],D0.toArray(),[1,0,.1]],[.30,[Hc.x+.06,Hc.y+.02,Hc.z],D0.toArray(),[1,-.1,.1]]]:B.swing;
  const go=(i,c0,mid)=>track([[-.62,[hand,dir,face][i]],[-.36,lift[i]],[-.17,lift[i].map((q,j)=>q+(i===0&&j===1?.02:0))],[-.075,mid],[0,c0],...swing.map(k=>[k[0],k[i+1]]),[4,swing.at(-1)[i+1]]],rel);
  hand=go(0,Hc.toArray(),[lerp(-.12,Hc.x,.35),lerp(1.02+B.lift*.5,Hc.y,.45),lerp(.22,Hc.z,.5)]);
  dir=go(1,D0.toArray(),level?[-.75,.05,.66]:dirs.half);
  face=go(2,n.toArray(),level?[.6,0,.75]:[.15,-.9,.42]);
  // From the ground up: foot down, then hips, then shoulders, then hands, then the bat.
  const step=ease(clamp((rel+.46)/.28)),air=sin(PI*clamp((rel+.46)/.28)),drive=ease(clamp((rel+.17)/.34)),chest=ease(clamp((rel+.13)/.40));
  const toBall=clamp(I.z-.20,-.12,.42),[a0,a1]=B.at,[e0,e1]=B.end,R0=[P.RF[0],P.RF[2]],L0=[P.LF[0],P.LF[2]],r0=P.hipR,q0=P.spine,h0=P.hip;
  if(B.knee){// the sweep: right down on the back knee
   const st=ease(clamp((rel+.44)/.30));
   P.LF=[lerp(P.LF[0],clamp(I.x+.02,B.step-.20,B.step+.06),st),.085+.07*sin(PI*clamp((rel+.44)/.30)),lerp(P.LF[2],toBall*.45,st)];P.LA=[-.15*air,lerp(P.LA[1],.75,st)];
   P.RF=[lerp(P.RF[0],-.34,st),lerp(.085,.10,st),P.RF[2]];P.RA=[1.25*st,.05];P.RK=mixA(P.RK,[.35,-1,.25],st);P.LK=mixA(P.LK,[1,.4,.35],st);
   P.hip=mixA(P.hip,[B.hips[0],B.hips[1],B.hips[2]+toBall*.35],st);
  }else{
   const w=track([[-.52,[.5]],[-.34,[B.back?.62:.36]],[-.15,[B.back?lerp(.2,B.w[0],.5):lerp(.5,B.w[0],.6)]],[0,[B.w[0]]],[.26,[B.w[1]]],[4,[B.w[1]]]],rel)[0];
   const leg=track([[-.52,[.73]],[-.30,[.745]],[-.04,[B.leg[0]]],[.06,[B.leg[0]]],[.30,[B.leg[1]]],[4,[B.leg[1]]]],rel)[0],go=ease(clamp((rel+.52)/.24));
   if(B.back){
    // Back foot goes back and across, then the front foot comes with it.
    const f2=ease(clamp((rel+.32)/.26)),a2=sin(PI*clamp((rel+.32)/.26)),op=B.open?ease(clamp((rel+.24)/(B.kick?.50:.26))):0,ku=B.open?sin(PI*clamp((rel+.24)/(B.kick?.50:.26))):0;
    const bx=clamp(I.x-B.ball-.09-B.w[0]*(B.wide-.18),-.46,.34),bz=clamp(I.z-B.side,-.16,.46),fx=bx+B.wide;
    const at=[lerp(R0[0],bx,step),lerp(R0[1],bz,step)],turn=.02+(B.open?.95:.35)*drive*(B.w[1]>B.w[0]||B.open?1:0);
    let q=onToes(at,.02,turn,(B.heel||0)*step+(B.open?.42:0)*drive);q.F[1]+=.05*air;P.RF=q.F;P.RA=q.A;
    const L=[lerp(L0[0],fx,f2),lerp(L0[1],bz-.04,f2)],lx=lerp(L[0],fx-.02,op),lz=lerp(L[1],B.open||0,op),yaw=lerp(P.LA[1],B.open?1.25:.55,B.open?op:f2);
    P.hip=hipOver([lx,.085,lz],P.RF,w,leg,B.out);
    q=freeLeg(P.hip,1,[lx,lz],yaw,yaw,(B.heel||0)*f2+(B.open?0:.30*f2));q.F[1]+=.05*a2*(B.open?0:1)+(B.kick||.07)*ku;if(B.open)q.A[0]-=.35*ku;P.LF=q.F;P.LA=q.A;
   }else{
    // A stride to the ball, heel first. The back foot stays where it is and turns up on its toes as the weight goes through.
    const fx=clamp(I.x+.04,B.step-.16,B.step+.14);
    P.LF=[lerp(L0[0],fx,step),.085+.075*air,lerp(L0[1],clamp(I.z-(B.clear?.62:.32),B.clear?-.20:-.16,B.clear?.30:.34),step)];P.LA=[-.32*air,lerp(P.LA[1],B.clear?1.15:.85,step)];
    P.hip=hipOver([P.LF[0],.085,P.LF[2]],[R0[0],.085,R0[1]],w,leg,B.out);
    const q=freeLeg(P.hip,-1,R0,.02,.02+(B.hold?.25:.95)*drive,.12*step+(B.hold?.1:.55)*drive);P.RF=q.F;P.RA=q.A;
   }
   P.hip=mixA(h0,P.hip,go);P.fly=true;// the legs are already worked out: nothing may pull the hips down
   P.LK=mixA(P.LK,[sin(P.LA[1])+.10,.05,cos(P.LA[1])],step);P.RK=mixA(P.RK,[sin(P.RA[1])*1.1-.10,.05,cos(P.RA[1])],drive);
  }
  // The turn: wound up a little against the hips, then hips first and shoulders after them.
  const coil=clamp((rel+.52)/.22)*(1-drive);
  P.hipR=mixA(mixA(r0,a0,ease(clamp((rel+.44)/.30))),e0,ease(clamp((rel+.18)/.25)));P.hipR[1]-=.10*coil;
  P.spine=mixA(mixA(q0,a1,ease(clamp((rel+.38)/.30))),e1,ease(clamp((rel+.12)/.24)));P.spine[1]-=.26*coil*(1-chest);
  const away=(s.miss||s.edge)?-.9:PI/2-m*s.a*rad;
  P.head=mixA(P.head,[.42,1.30,0],ease(clamp((rel+.25)/.25)));P.head=mixA(P.head,[(s.shot==='loft'||s.shot==='hook')&&!s.miss?-.22:.05,clamp(away,-1.2,2.4),0],ease(clamp((rel-.12)/.30)));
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
 if(live){// the last few centimetres come from the hips and the trunk
  const w=ease(clamp((rel+.24)/.20))*(1-ease(clamp((rel-.06)/.26)));
  for(let i=0;i<2&&w>0;i++){const S=f.shoulder[low],g=h.clone().addScaledVector(d,.125),e=max(g.distanceTo(S),h.distanceTo(f.shoulder[top]))-.53;if(e<=0)break;const go=g.sub(S).normalize().multiplyScalar(min(e*1.1,.17)*w);P.hip=[P.hip[0]+go.x,P.hip[1]+clamp(go.y,-.05,0),P.hip[2]+go.z];f.pose(P)}
 }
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
 if(p.moving){P=stride(p,t);P.RH=[-.06,-.30,.22];face=p.heading||0;d=[.12,-.55,.82]}
 else{P=stand();P.hip=[0,.90,-.04];P.hipR=[.16,0,0];P.spine=[.18,0,0];P.head=[-.02,.12,0];P.LF=[.14,.085,.12];P.RF=[-.14,.085,-.12];P.RH=[-.04,-.44,.28];P.LH=[-.02,-.42,.24]}
 settleP(p,P,face,dt,14);if(!p.hidden)batInHand(p,d);
}
function poseUmp(dt){const P=stand();P.LH=[-.15,-.40,-.17];P.RH=[.13,-.42,-.19];P.LE=[.8,-.2,-.5];P.RE=[-.8,-.2,-.5];P.spine=[.10,0,0];P.hip=[0,.94,0];P.head=[.04,0,0];settleP(ump,P,0,dt)}
