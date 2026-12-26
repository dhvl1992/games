// The fast and medium actions, both arms: does every joint move like a body, and is each action still itself?
()=>{
 const out={rows:{},failures:[]},keep=[active,around,bowlers.slice(),shot]
 around=false;shot=null
 for(const type of [2,1,0])for(const st of bowlingStyles[type].filter(s=>s.real))for(const arm of [1,-1]){
  active=type;bowlers[type]={...people[0],arm,style:st.name};bowler.fresh=bowler.snap=true
  const F=[],b=bowler.fig.b,D=240
  for(let k=-170;k<=200;k++){const rel=k/D;poseBowler(st.release+rel,1/D);const w=n=>b[n].position.clone().add(new V(0,0,bowler.position.z))
   const R=arm>0?'R':'L',L=arm>0?'L':'R';F.push({rel,hand:w('ha'+R),elbow:w('fa'+R),up:w('ua'+R),front:w('ha'+L),frontElbow:w('fa'+L),head:w('head'),hips:w('hips'),back:w('ft'+R),lead:w('ft'+L),ball:bowler.hand.clone(),x:bowler.position.x})}
  const at=t=>F[Math.round(t*D)+170],m={step:0,elbow:0,front:0,frontElbow:0,foot:0}
  for(let i=1;i<F.length;i++){const a=F[i-1],c=F[i],by=k=>c[k].clone().sub(c.hips).distanceTo(a[k].clone().sub(a.hips))
   m.step=max(m.step,by('hand'));m.elbow=max(m.elbow,by('elbow'));m.front=max(m.front,by('front'));m.frontElbow=max(m.frontElbow,by('frontElbow'));m.foot=max(m.foot,by('back'),by('lead'))}
  const r=at(0),bend=q=>q.up.clone().sub(q.elbow).angleTo(q.hand.clone().sub(q.elbow))/rad
  Object.assign(m,{high:r.ball.y,wide:arm*(r.ball.x-r.x),told:abs(r.ball.x-handX()),straight:bend(r),bent:min(...F.filter(q=>q.rel<-.3&&q.rel>-.42).map(bend)),backDown:at(-.235).back.y,frontDown:at(-.105).lead.y,frontUp:at(-.16).lead.y,ahead:r.ball.z-at(-.05).lead.z,jump:max(...F.filter(q=>q.rel<-.25).map(q=>q.hips.y)),frontReach:at(-.35).front.z-at(-.35).head.z,ballHigh:at(-.42).ball.y-at(-.42).head.y})
  for(const k in m)m[k]=+m[k].toFixed(3)
  out.rows[st.name+(arm>0?' R':' L')]=m
  const bad=!Object.values(m).every(Number.isFinite)||m.step>.095||m.elbow>.07||m.front>.075||m.frontElbow>.065||m.foot>.09||m.high<1.9||m.high>2.25||m.told>.03||m.straight<165||m.backDown>.13||m.frontDown>.13||m.ahead<0||m.ahead>.35
   ||st.name==='hammer'&&(m.bent<165||m.frontReach<.35||m.ballHigh<.15)||st.name!=='hammer'&&m.bent>110
  if(bad)out.failures.push([st.name,arm,m])
 }
 [active,around,,shot]=keep;bowlers=keep[2]
 return out
}
