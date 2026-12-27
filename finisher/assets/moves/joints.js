"use strict"
// ---------- what a joint can do ----------
// A pose says where the hands and feet are. That leaves one freedom for each arm and leg: the elbow or the knee can swing round the line from
// shoulder to hand, or from hip to foot. Here it takes the place nearest to what the pose asked for that a real shoulder or hip allows:
//  - no arm inside his own body
//  - an elbow folds the way the upper arm is turned: 90 degrees in and 90 out from how it hangs, not more
//  - a knee points where the hip lets it: 40 degrees in, 50 out, and the foot goes with the knee
// Everything is measured from the chest or the pelvis, so it holds lying down as well as standing.
const jq=new Q4(),jarc=new Q4(),jdown=new V(0,-1,0),ju=new V(),jv=new V(),jr=new V(),jw=new V(),jc=new V(),jT={turn:0,fold:0,x:0,y:0,z:0}
// up, low: the two bones, as directions in the world of the figure. knee: it folds backwards. Inwards is minus, outwards plus, in radians.
function jointTurn(q,up,low,sg,knee){
 jq.copy(q).invert();ju.copy(up).applyQuaternion(jq).normalize();jv.copy(low).applyQuaternion(jq).normalize()
 jr.set(0,0,1).applyQuaternion(jarc.setFromUnitVectors(jdown,ju));jw.copy(jv).addScaledVector(ju,-jv.dot(ju))
 jT.fold=ju.angleTo(jv);jT.x=ju.x*sg;jT.y=ju.y;jT.z=ju.z;const l=jw.length();if(l<.12){jT.turn=0;return jT}
 jw.divideScalar(knee?-l:l);jT.turn=-sg*Math.atan2(ju.dot(jc.crossVectors(jr,jw)),jr.dot(jw));return jT
}
const over1=(v,lo,hi)=>max(0,lo-v,v-hi)
const jE=new V(),jm=new V(),jdir=new V(),jup=new V(),jlow=new V(),ja=new V(),jb=new V(),jp=new V(),jn=new V(),jg=new V(),jold=new V(),jfoot=new Q4()
// Where the middle joint is when it has swung by th.
function swingJoint(S,T,l1,l2,th){
 jdir.copy(T).sub(S);const len=clamp2(jdir.length(),.185,(l1+l2)*.9985);jdir.normalize();const x=(l1*l1-l2*l2+len*len)/(2*len),h=sqrt(max(0,l1*l1-x*x))
 return jE.copy(S).addScaledVector(jdir,x).addScaledVector(ja,h*cos(th)).addScaledVector(jb,h*sin(th))
}
function swingAxes(S,T,mid){// ja: where it points now
 jdir.copy(T).sub(S).normalize();ja.copy(mid).sub(S);ja.addScaledVector(jdir,-ja.dot(jdir));if(ja.lengthSq()<1e-6)ja.set(0,-1,.2).addScaledVector(jdir,jdir.y-.2*jdir.z);ja.normalize();jb.crossVectors(jdir,ja)
}
// The nearest angle at which "bad" is nought, or the least bad one.
function leastBad(bad,near){
 let best=0,low=bad(0);if(low<.004&&abs(near)<.01)return 0;low+=0
 for(let i=1;i<=18;i++)for(const w of [1,-1]){const th=w*i*PI/18,c=bad(th)+abs(th)*.05+abs(wrapA(th-near))*.03;if(c<low){low=c;best=th}}
 if(best){let a=0,b=best;if(bad(best)<.02){a=best-Math.sign(best)*PI/18;for(let i=0;i<4;i++){const m=(a+b)/2;if(bad(m)<.02)b=m;else a=m}best=b}}
 return best
}
function outOfBody(W,room,front){// a hand inside him comes out on the nearest side, a little to the front
 for(let i=0;i<5;i++){
  const g=bodyGap(W);if(g>=room)return
  const h=.012;jg.set(bodyGap(jp.set(W.x+h,W.y,W.z))-g,bodyGap(jp.set(W.x,W.y+h,W.z))-g,bodyGap(jp.set(W.x,W.y,W.z+h))-g).divideScalar(h).addScaledVector(front,.7).normalize()
  W.addScaledVector(jg,min(.09,room-g+.002))
 }
}
function naturalJoints(p){
 const f=p.fig,b=f.b,state=f.joint||(f.joint={L:null,R:null,l:null,r:null,t:0}),dt=poseTime-state.t,flow=dt>=0&&dt<.1&&!p.snap;state.t=poseTime;bodyNow(f)
 // From where the elbow or knee really was a moment ago (seen from the chest or pelvis) to the best place now: at the speed of a limb, and by the free way round.
 const goOn=(key,q,bad)=>{
  const old=flow&&state[key],now=jdir.clone(),was=old?jm.copy(old[0]).applyQuaternion(q).applyQuaternion(jarc.setFromUnitVectors(jw.copy(old[1]).applyQuaternion(q).normalize(),now)):null,at=was&&hypot(was.dot(ja),was.dot(jb))>.05?Math.atan2(was.dot(jb),was.dot(ja)):null,want=leastBad(bad,at??0);let th=want
  if(at!=null){
   let d=wrapA(want-at);if(abs(d)>1.2){const other=d-Math.sign(d)*tau;if(max(bad(at+d/3),bad(at+d*2/3))>max(bad(at+other/3),bad(at+other*2/3))+.15)d=other}
   const most=dt*(bad(at+clamp2(d,-dt*18,dt*18))>.12?45:18);th=wrapA(at+clamp2(d,-most,most))
  }
  jq.copy(q).invert();state[key]=[ja.clone().multiplyScalar(cos(th)).addScaledVector(jb,sin(th)).applyQuaternion(jq),now.applyQuaternion(jq)];return th
 }
 jn.set(0,0,1).applyQuaternion(b.chest.quaternion);const front=jn.clone()
 for(const s of ['L','R']){
  const sg=s==='L'?1:-1,S=f.shoulder[s],ua=b['ua'+s],fa=b['fa'+s],ha=b['ha'+s],W=ha.position.clone();outOfBody(W,.050,front)
  const bad=th=>{
   const E=swingJoint(S,W,.29,.26,th),q=jointTurn(b.chest.quaternion,jup.copy(E).sub(S),jlow.copy(W).sub(E),sg,false)
   const fold=clamp((q.fold-.30)/.25),turn=q.turn,z=q.z,x=q.x
   return (max(0,.036-bodyGap(E))+max(0,.034-bodyGap(jm.copy(E).lerp(W,.5)))+max(0,.030-bodyGap(jm.copy(E).lerp(W,.8))))*22+fold*over1(turn,-1.50,1.50)*1.6+max(0,-z-.84)*3+max(0,-x-.84)*3
  }
  swingAxes(S,W,fa.position)
  // The straight way from shoulder to hand can cross his chest. Then the hand has to go further round.
  for(let i=0;i<4;i++){
   let inside=9;for(let k=0;k<12;k++){const E=swingJoint(S,W,.29,.26,k*PI/6);inside=min(inside,max(0,.034-bodyGap(E))+max(0,.032-bodyGap(jm.copy(E).lerp(W,.5))))}
   if(inside<.003)break;W.addScaledVector(front,inside+.01);swingAxes(S,W,fa.position)
  }
  const th=goOn(s,b.chest.quaternion,bad)
  if(abs(th)>.002||W.distanceToSquared(ha.position)>1e-7){
   jold.copy(ha.position).sub(fa.position).normalize();const q=ha.quaternion.clone(),pole=swingJoint(S,W,.29,.26,th).clone().sub(S)
   f.limb(ua,fa,ha,S.clone(),W,.29,.26,pole,new V(sg,0,0),1,.185)
   ha.quaternion.copy(jfoot.setFromUnitVectors(jold,jlow.copy(ha.position).sub(fa.position).normalize()).multiply(q))
  }
 }
 for(const s of ['L','R']){
  const sg=s==='L'?1:-1,key=s==='L'?'l':'r',th0=b['th'+s],sh=b['sh'+s],ft=b['ft'+s],S=th0.position.clone(),A=ft.position.clone(),other=b['sh'+(s==='L'?'R':'L')].position
  const bad=th=>{
   const K=swingJoint(S,A,.421,.431,th),q=jointTurn(b.hips.quaternion,jup.copy(K).sub(S),jlow.copy(A).sub(K),sg,true),fold=clamp((q.fold-.26)/.25)
   return fold*(over1(q.turn,-.68,.86)*1.6+over1(q.x,-.36,.78)*3+max(0,.11-K.distanceTo(other))*6)+max(0,.078-K.y)*6
  }
  swingAxes(S,A,sh.position)
  const th=goOn(key,b.hips.quaternion,bad)
  if(abs(th)>.002){const pole=swingJoint(S,A,.421,.431,th).clone().sub(S),q=ft.quaternion.clone();f.limb(th0,sh,ft,S,A,.421,.431,pole,new V(0,-1,0),-1,.24);ft.quaternion.copy(q)}
  // The foot turns with the knee: 40 degrees between them, no more.
  jlow.copy(ft.position).sub(sh.position).normalize();const bent=clamp((jup.copy(sh.position).sub(S).normalize().angleTo(jlow)-.30)/.3)
  if(bent>0){
   jm.set(0,0,1).applyQuaternion(ft.quaternion);jm.addScaledVector(jlow,-jm.dot(jlow));jup.addScaledVector(jlow,-jup.dot(jlow))
   if(jm.length()>.25&&jup.length()>.1){const a=Math.atan2(jlow.dot(jc.crossVectors(jm.normalize(),jup.normalize())),jm.dot(jup)),more=abs(a)-.68
    if(more>0)ft.quaternion.premultiply(jq.setFromAxisAngle(A.y<.17?jc.set(0,Math.sign(jlow.y)||-1,0):jlow,Math.sign(a)*more*bent))}
  }
 }
}
