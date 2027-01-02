// The fielders: do the dives move like a body, does the hand meet the ball, and how often does each thing happen?
()=>{
 const out={moves:{},failures:[],balls:{}},keep=[shot,phase,active,around,balls,stance,elapsed,selection],D=240,p=field[4],was=p.slot
 phase='live';shot=null
 for(const [name,more] of Object.entries({
  'side low':{side:true,end:[1.9,.30,0],dir:[1,0],one:true},'side low, right':{side:true,end:[-1.9,.30,0],dir:[-1,0],one:true},'side high':{side:true,end:[1.6,1.25,0],dir:[1,0],one:true},
  'side near, two hands':{side:true,end:[1,.7,0],dir:[1,0]},'side late':{side:true,end:[1.9,.5,0],dir:[1,0],one:true,time:.42},rope:{end:[0,.06,3],dir:[0,1],save:true,one:true},slide:{end:[0,.42,3],dir:[0,1]},
  'run and side, left':{side:true,sprint:true,end:[4,.5,0],dir:[1,0],one:true},'run and side, right':{side:true,sprint:true,end:[-4,.5,0],dir:[-1,0],one:true},'run and side, high':{side:true,sprint:true,end:[4,1.5,0],dir:[1,0],one:true},'run and side, two hands':{side:true,sprint:true,end:[4,.8,0],dir:[1,0]},'run and side, grass':{side:true,sprint:true,end:[4,.08,0],dir:[1,0],one:true}})){
  const a={p,kind:'dive',facing:0,back:0,one:false,out:false,time:2,...more};a.end=new V(...more.end);a.far=hypot(a.end.x,a.end.z);if(a.sprint){a.far=14;a.time=3}a.back=a.sprint?sprintFit(a):diveFit(a)
  p.position.set(a.end.x-a.dir[0]*a.back,0,a.end.z-a.dir[1]*a.back);p.face=0;p.slot=1;p.act=null;const F=[],b=p.fig.b
  for(let k=round(-a.lead*D);k<=(a.sprint?a.after:1.9)*D;k++){const r=k/D,P=fromShoulders(p,diveP(a,r));P.fly=true;p.snap=false;poseTime+=1/D;place(p,P);palmOf(p,a);F.push({r,palm:p.palm.clone(),...Object.fromEntries(['haL','haR','faL','faR','shL','shR','ftL','ftR','hips','head'].map(n=>[n,b[n].position.clone()]))})}
  const m={hand:0,elbow:0,knee:0,foot:0,hips:0,low:9},T={}
  for(let i=1;i<F.length;i++){const q=F[i-1],c=F[i],by=k=>c[k].distanceTo(q[k])*D
   const put=(k,v)=>{if(v>m[k]){m[k]=v;T[k]=+c.r.toFixed(2)}}
   for(const [k,v] of [['hand',['haL','haR']],['elbow',['faL','faR']],['knee',['shL','shR']],['foot',['ftL','ftR']],['hips',['hips']]])for(const n of v)put(k,by(n))
   for(const n of ['haL','haR','ftL','ftR','shL','shR','head'])if(c[n].y<m.low){m.low=c[n].y;T.low=n+' '+c.r.toFixed(2)}}
  const hit=F.find(f=>f.r>=0);m.miss=hit.palm.distanceTo(a.end);for(const k in m)m[k]=+m[k].toFixed(2);m.when=T;T.off=hit.palm.clone().sub(a.end).toArray().map(x=>+x.toFixed(2));T.fit=[a.at,a.push,a.hold,a.back].map(x=>+x.toFixed(2));out.moves[name]=m
  if((!Object.values(m).every(v=>typeof v==='object'||Number.isFinite(v))||m.miss>.12||m.hand>17||m.elbow>(name[0]==="r"?17:13)||m.foot>13||m.knee>(name[0]==="r"?18:15)||m.hips>8||m.low<.03)&&a.side||m.miss>.2&&a.save)out.failures.push(name)
 }
 // The two great catches (flying.js): free fall while he is in the air, the ball in his hands and never on the grass, joints inside what a body can do.
 for(const [name,h,far] of [['fly',1.6,14],['fly high',1.85,16],['fly slow',1.7,8],['fall',2.25,.06],['fall high',2.45,.06],['seat',.95,14],['seat high',1.2,12],['seat low, slow',.8,6]]){
  const seat=name[0]==='s',fly=name[1]==='l',a={p,kind:fly||seat?'dive':'leap',fly,seat,fall:!fly&&!seat,out:true,time:3,far,dir:[0,1],end:new V(0,h,3)};
  if(fly)a.back=flyFit(a);else if(seat)a.back=seatFit(a);else{a.back=.06;a.up=sqrt(2*clamp(h-2.10,.14,.55)/gravity);a.lead=a.up+.24;a.after=fallAfter(a.up)}
  p.position.set(0,0,3-a.back);p.face=0;p.slot=null;p.act=null;p.slid=null;p.snap=p.fresh=true;p.feet=null;const F=[],b=p.fig.b;
  for(let k=round(-a.lead*D);k<=a.after*D;k++){const r=k/D;p.clock=r;poseAct(p,a,r,1/D,0);F.push({r,palm:p.palm.clone(),...Object.fromEntries(['haL','haR','faL','faR','shL','shR','ftL','ftR','hips','head'].map(n=>[n,b[n].position.clone()]))})}
  const m={hand:0,elbow:0,knee:0,foot:0,hips:0,low:9,ball:9},T={};
  for(let i=6;i<F.length;i++){const q=F[i-1],c=F[i];for(const [k,v] of [['hand',['haL','haR']],['elbow',['faL','faR']],['knee',['shL','shR']],['foot',['ftL','ftR']],['hips',['hips']]])for(const n of v){const x=c[n].distanceTo(q[n])*D;if(x>m[k]){m[k]=x;T[k]=+c.r.toFixed(2)}}
   for(const n of ['haL','haR','ftL','ftR','shL','shR','head','hips'])m.low=min(m.low,c[n].y);if(c.r>.02&&c.palm.y<m.ball){m.ball=c.palm.y;T.ball=+c.r.toFixed(2)}}
  const hit=F.find(f=>f.r>=0);m.miss=hit.palm.distanceTo(a.end);
  // How fast his hips gain speed downwards, in the middle of the flight: it has to be gravity.
  if(fly){const e=12,i0=F.findIndex(f=>f.r>=-a.tc+.10),i1=F.findIndex(f=>f.r>=a.land-.06);m.fall=0;for(let i=i0;i<i1;i++){const v=-(F[i+e].hips.y-2*F[i].hips.y+F[i-e].hips.y)*(D/e)**2;m.fall=max(m.fall,abs(v-gravity))}}
  for(const k in m)m[k]=+m[k].toFixed(2);m.when=T;out.moves[name]=m;
  if(!Object.values(m).every(v=>typeof v==='object'||Number.isFinite(v))||m.miss>.12||m.hand>17.5||m.elbow>19||m.foot>14||m.knee>13||m.hips>8||m.low<.01||m.ball<.06||m.fall>.5)out.failures.push(name)
 }
 // The juggled catch (great.js): his hands are at the ball each of the three times, and between them it only falls.
 for(const [name,x,h] of [['juggle',.1,1.2],['juggle, high',-.3,1.5],['juggle, low',.2,.9]]){
  const a={p,kind:'take',air:true,out:true,time:1,far:.4,back:.3,dir:[0,1],end:new V(x,h,.32),spot:new V()},s={time:1,impact:new V(0,1,20)},b=p.fig.b,m={hand:0,elbow:0,ball:0},T={},touch=[],was={},v=new V();let old=null;a.toBall=0;juggleFit(a,s);const J=a.juggle
  p.position.set(0,0,0);p.face=0;p.slot=1;p.act=null;p.slid=null;p.snap=p.fresh=true;p.feet=null;ball.position.copy(a.end)
  for(let k=round(-.4*D);k<=(a.after+.2)*D;k++){const r=k/D;poseAct(p,a,r,1/D,0,r);const at=J.T.findIndex(t=>abs(t-r)<.5/D);if(at>=0)touch.push(min(...['haL','haR'].map(n=>b[n].getWorldPosition(new V()).distanceTo(J.P[at]))))
   for(const [n,js] of [['hand',['haL','haR']],['elbow',['faL','faR']]])for(const j of js){const q=b[j].position.clone();if(was[j]&&r>-.3){const w=q.distanceTo(was[j])*D;if(w>m[n]){m[n]=w;T[n]=+r.toFixed(2)}}was[j]=q}
   if(r>=0&&r<=J.done){juggleBall(a,r,v);if(old)m.ball=max(m.ball,v.distanceTo(old)*D);old=v.clone()}}
  m.touch=max(...touch);for(const n in m)m[n]=+m[n].toFixed(2);m.when=T;out.moves[name]=m;p.act=null;if(touch.length!==3||!(m.touch<.22&&m.hand<13&&m.elbow<13&&m.ball<6))out.failures.push(name)
 }
 // A six knocked back (saves.js): run, jump, landing, after the ball, pick up. Speeds over the ground, his run included; the ball never jumps.
 const free=Math.random;let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)// the same men every time
 for(const [name,h,x] of [['tip',2.6,0],['tip high',2.9,5],['tip low',2.25,-4]]){
  const s={time:3,impact:new V(0,1,9),wicket:'',run:2,path:[new V(x,h,-66)],relay:null},a={p,kind:'leap',tip:true,one:true,out:false,lost:false,time:3,end:new V(x,h,-66),start:new V(0,0,-57)}
  const X=a.end.x,Z=a.end.z+57;a.far=hypot(X,Z);a.dir=[X/a.far,Z/a.far];a.back=.06;a.spot=new V(a.end.x-a.dir[0]*.06,0,a.end.z-a.dir[1]*.06);a.way=a.far-.06;a.up=sqrt(2*clamp(h-2.10,.14,.80)/gravity);a.lead=a.up+.24
  chase(a,s,0,1);tipAfter(a);s.act=a;s.fielder=s.pursuit={p,start:a.start};const keep=shot;p.act=null;p.slot=null;p.snap=p.fresh=true;p.feet=null;p.slid=null;p.position.copy(a.start)
  const m={hand:0,elbow:0,knee:0,foot:0,hips:0,ball:0,low:9,out:0},T={},b=p.fig.b,was={},see=new V();shot=s
  for(let k=0;k<=(3+a.regain+.35)*D;k++){
   const t=k/D,at=min(3,t),rest=max(0,t-3),r=t-3;moveField(s,at,rest);if(r<=0)ball.position.set(x*t/3,h+(3-t)*4,-66*t/3);else if(r<a.regain)tipBall(a,r,ball.position);(poseTime+=1/D,poseFielder(p,t,1/D))
   if(r<-.6)continue
   if(k===3*D)m.miss=p.palm.distanceTo(a.end);if(abs(r-a.regain)<.6/D)m.gather=p.palm.distanceTo(a.next.end);m.out=max(m.out,hypot(p.position.x,p.position.z))
   for(const [n,js] of [['hand',['haL','haR']],['elbow',['faL','faR']],['knee',['shL','shR']],['foot',['ftL','ftR']],['hips',['hips']]])for(const j of js){const q=b[j].position.clone().applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position);if(was[j]&&r>-.5){const v=q.distanceTo(was[j])*D;if(v>m[n]){m[n]=v;T[n]=+r.toFixed(2)}m.low=min(m.low,q.y)}was[j]=q}
   if(r>.01&&r<a.regain){if(was.ball)m.ball=max(m.ball,ball.position.distanceTo(was.ball)*D);was.ball=ball.position.clone()}
  }
  shot=keep;p.act=null;p.snap=true;for(const k in m)m[k]=+m[k].toFixed(2);m.when=T;out.moves[name]=m
  if(!Object.values(m).every(v=>typeof v==='object'||Number.isFinite(v))||m.miss>.14||m.gather>.25||m.hand>18.5||m.elbow>25||m.foot>23||m.knee>18||m.hips>9||m.low<.01||m.ball>10||m.out>rope)out.failures.push(name)
 }
 Math.random=free
 // After a dive he gets up and throws: his hips may not jump back to where the dive began.
 for(const more of [{end:[0,.42,3],dir:[0,1]},{end:[0,.05,3],dir:[0,1],save:true,one:true},{side:true,facing:0,end:[1.9,.3,0],dir:[1,0],one:true}]){
  const a={p,kind:'dive',back:0,one:false,out:false,time:2,...more,target:new V(20,1,-30)};a.end=new V(...more.end);a.far=hypot(a.end.x,a.end.z);a.back=diveFit(a);a.launch=max(1.05,a.after)+throwAt
  p.position.set(a.end.x-a.dir[0]*a.back,0,a.end.z-a.dir[1]*a.back);p.act=null;p.slid=null;p.snap=true;let last=null,most=0,when=0
  for(let k=-15;k<200;k++){poseAct(p,a,k/60,1/60,0);const h=p.fig.b.hips.position.clone().applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position);if(last&&k>5){const v=h.distanceTo(last)*60;if(v>most){most=v;when=k/60}}last=h}
  out.moves['up and throw '+(a.save?'rope':a.side?'side':'slide')]={hips:+most.toFixed(2),when:+when.toFixed(2)};if(most>6)out.failures.push('jump after the dive')
 }
 // The two throws: from gathering the ball to standing still again.
 for(const quick of [false,true]){
  const a={p,kind:'pick',back:.34,dir:[0,1],far:2,end:new V(0,.05,.3),time:2,quick,target:new V(0,1,30)};p.position.set(0,0,0);p.face=0;p.act=null;p.slid=null;p.snap=p.fresh=true;p.feet=null;const F=[],D=120
  for(let k=-20;k<230;k++){poseAct(p,a,k/D,1/D,0);const q=p.fig.b;F.push({r:k/D,palm:p.palm.clone(),up:q.uaR.position.clone(),...Object.fromEntries(['haL','haR','faL','faR','shL','shR','ftL','ftR','hips'].map(n=>[n,q[n].position.clone()]))})}
  const m={},T={};for(const n of ['haR','haL','faR','faL','shR','shL','ftR','ftL','hips']){m[n]=0;for(let i=26;i<F.length;i++){const v=F[i][n].distanceTo(F[i-1][n])*D;if(v>m[n]){m[n]=+v.toFixed(1);T[n]=+F[i].r.toFixed(2)}}}
  const go=F.find(f=>f.r>=letGoAt(a)-1e-6);m.reach=+go.palm.distanceTo(go.up).toFixed(2);m.ahead=+(go.palm.z-go.up.z).toFixed(2);m.when=T;out.moves['throw '+(quick?'quick':'long')]=m
  if(m.haR>26||m.haL>13||m.faR>14||m.faL>12||m.shR>13||m.shL>12||m.ftR>14||m.ftL>12||m.hips>5||m.reach<.5||m.ahead<.12)out.failures.push('throw')
 }
 // From the pick-up to the throw: a right arm turns through his left when the ball is on his left, a left arm the other way; he ends facing the target
 // with the ball in his throwing hand, and nothing on the way flies off.
 for(const [name,deg,lefty] of [['left',-90],['right',90],['ahead',-20],['away',170],['away, other way',-150],['left-armer, right',90,true],['left-armer, left',-90,true]]){
  const T=deg*rad,a={p,kind:'pick',back:.34,dir:[0,1],far:9,end:new V(0,.05,.34),time:2,lefty:!!lefty},m={hand:0,elbow:0,foot:0};a.target=new V(sin(T)*30,1,.34+cos(T)*30);chooseHands(a,wrapA(T));
  a.turn=turnToThrow(a,a.target.x,a.target.z);a.pause=turnWait(a.turn);p.position.set(0,0,0);p.face=0;p.act=null;p.slid=null;p.snap=p.fresh=true;p.feet=null;const D=120,b=p.fig.b,was={};let turned=0,last=0,hand=null
  for(let k=-20;k<(letGoAt(a)+.4)*D;k++){const r=k/D;poseTime+=1/D;poseAct(p,a,r,1/D,0);if(r>0)turned+=wrapA(p.face-last);last=p.face
   for(const [n,js] of [['hand',['haL','haR']],['elbow',['faL','faR']],['foot',['ftL','ftR']]])for(const j of js){const q=b[j].position.clone();if(was[j]&&r>.02)m[n]=max(m[n],q.distanceTo(was[j])*D);was[j]=q}
   if(abs(r-letGoAt(a))<.5/D)hand=p.palm.distanceTo(b['ha'+(lefty?'L':'R')].getWorldPosition(new V()))}
  m.turned=turned/rad;m.off=abs(wrapA(p.face-T))/rad;m.late=a.pause;m.palm=hand;for(const n in m)m[n]=+m[n].toFixed(2);m.one=!!a.one;out.moves['gather '+name]=m
  if(m.off>3||m.palm>.16||m.hand>27||m.elbow>16||m.foot>16||abs(m.turned-(a.turn/rad))>4||(lefty?a.turn>70*rad:a.turn<-70*rad))out.failures.push('gather '+name)
 }
 // The five celebrations: everyone has his own, nothing breaks, no foot goes into the ground and no joint flies off.
 {const keep=[shot,phase,elapsed,attack.map(a=>a.who),performance.now],seen=new Set(),still=gl.render;let now=1e6;performance.now=()=>now;gl.render=()=>{}
  for(let n=0;n<5;n++){
   attack.forEach((a,i)=>a.who=people[(n+i)%people.length]);shot={batter:striker,wicket:'Bowled',told:true};if(party)endParty();resetPlayers();for(const q of players)q.snap=q.fresh=true;phase='joy';elapsed=0;gather(field[2],false)
   const all=attack.map((a,i)=>{const w=active;active=i;const s=planParty(bowler,party.men).solo;active=w;return s});if(new Set(all).size<new Set(attack.map(a=>a.who.id)).size)out.failures.push('two men with one celebration')
   planParty(bowler,party.men);seen.add(party.solo);let top=0,low=9;const was={},b=bowler.fig.b
   for(let i=0;i<(party.close-.3)*60;i++){elapsed=i/60;now+=1000/60;celebrate(elapsed);for(const j of ['haL','haR','ftL','ftR']){const q=b[j].position.clone().applyQuaternion(bowler.fig.root.quaternion).add(bowler.fig.root.position);if(was[j]&&i>12)top=max(top,q.distanceTo(was[j])*60);was[j]=q;low=min(low,q.y)}}
   out.moves['joy '+party.solo]={hand:+top.toFixed(1),low:+low.toFixed(2)};if(!(top<22&&low>.03))out.failures.push('joy '+party.solo)
  }
  // His mates: the palms really meet, nobody's hands fly, no foot slides.
  for(let n=0;n<4;n++){
   planParty(bowler,party.men);const W=(p,j)=>p.fig.b[j].position.clone().applyQuaternion(p.fig.root.quaternion).add(p.fig.root.position),was={},m={gap:0,hand:0,slide:0}
   for(let i=0;i<party.length*60;i++){elapsed=i/60;now+=1000/60;celebrate(elapsed)
    for(const e of party.meet){if(abs(elapsed-e.at)<.5/60)for(const [a,b] of e.how==='both'?[['L','R'],['R','L']]:[['R','R']])m.gap=max(m.gap,W(bowler,'ha'+a).distanceTo(W(e.p,'ha'+b)));if(elapsed>e.at-1.6)for(const j of ['haL','haR','ftL','ftR']){const k=party.men.indexOf(e.p)+j,q=W(e.p,j),v=was[k]?q.distanceTo(was[k])*60:0;if(j[0]==='h')m.hand=max(m.hand,v);else if(q.y<.095&&was[k]?.y<.095)m.slide=max(m.slide,v);was[k]=q}}
   }
   for(const k in m)m[k]=+m[k].toFixed(2);out.moves['high five '+n]=m;if(m.gap>.24||m.hand>13||m.slide>2.6)out.failures.push('high five')
  }
  if(seen.size<5)out.failures.push('not five celebrations');endParty();[shot,phase,elapsed]=keep;attack.forEach((a,i)=>a.who=keep[3][i]);performance.now=keep[4];gl.render=still;resetPlayers()
 }
 // A few thousand balls.
 const random=Math.random;let n=77;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const c={palms:0,turned:0,gap:0,tips:0,fly:0,fallen:0,balls:0,fours:0,saved:0,side:0,slide:0,sprint:0,seat:0,juggled:0,throws:0,direct:0,runouts:0,byDirect:0,stumped:0,caught:0,errors:0,walks:0,stumps:9,batter:9,beside:0,touch:9}
 level=0;streak=0;newMind();lastKits=[];drawMatch();history=[]
 for(let k=0;k<3000||(!c.tips||c.palms<115)&&k<15000;k++){// it plays on until there are catches enough to judge, and a six knocked back
  balls=18;active=k%3;shot=null;fieldPick=k%4;around=false;arrange();stance=readBatter();commit()
  selection={x:between(-.24,.32),L:between(1,8),speed:current().stock,swing:pick(3)-1,kind:''};shot={release:releaseOf(),batter:striker,auto:bell()*65}
  const s=shot=decide();c.balls++;if(s.run===4&&!s.wicket)c.fours++;if(s.saved)c.saved++;if(s.wicket==='Stumped')c.stumped++;if(s.wicket==='Caught')c.caught++
  const a=s.act;if(a?.side&&a.air&&a.p!==bowler&&!a.p.slot&&a.p!==keeper&&hypot(a.end.x,max(0,abs(a.end.z)-10.06))>ringAt)c.errors++// in the deep he dives the way he runs
  if(a?.seat)c.seat++;if(a?.juggle){c.juggled++;if(s.wicket!=='Caught'||a.juggle.done<.8||a.juggle.done>1.5)c.errors++}
  if(a?.kind==='dive'&&!a.lost)c[a.fly?'fly':a.sprint?'sprint':a.side?'side':'slide']++;if(a?.fall)c.fallen++
  if(s.tipped){c.tips++;if(!a?.tip||s.run!==2||s.wicket||hypot(a.end.x,a.end.z)>rope||hypot(...a.from)>rope||hypot(a.next.end.x,a.next.end.z)>rope)c.errors++}
  else if(s.saved&&(!a||!a.save||s.run!==2||hypot(a.end.x,a.end.z)>rope))c.errors++
  planReturn(s);const r=s.relay
  // Real hands: at the catch the palm looks at the ball that comes, and the ball is in the fingers.
  if(a&&s.wicket==='Caught'&&a.p!==keeper&&a.p!==bowler&&c.palms<120){
   const p=a.p,f=p.fig,m=a.left?1:-1,H=m>0?f.b.haL:f.b.haR,u=s.path.at(-1),v=s.path.at(-5);p.act=null;p.snap=p.fresh=true;p.feet=null
   for(let i=-24;i<=0;i++){const t=s.time+i/60;moveField(s,t,0);sample(s,t,ball.position);poseTime+=1/60;poseFielder(p,s.contact+t,1/60)}
   if(v){c.palms++;const n=new V(0,0,1).applyQuaternion(H.quaternion).applyQuaternion(f.root.quaternion),d=n.dot(v.clone().sub(u).normalize());if(d<(a.kind==='dive'?-.25:.15))c.turned++;const g=p.palm.distanceTo(a.end);if(g>c.gap){c.gap=g;c.gapOf=[a.kind,a.one,a.roll,a.fly,a.fall,a.side,p.slot||0,+s.time.toFixed(2),+a.way.toFixed(2),a.end.toArray().map(x=>+x.toFixed(2)),p.palm.toArray().map(x=>+x.toFixed(2)),p.position.toArray().map(x=>+x.toFixed(2)),a.spot.toArray().map(x=>+x.toFixed(2))]}}
   p.act=null;p.snap=p.fresh=true
  }
  if(r?.close||r?.direct){c.throws++;if(r.direct)c.direct++;const g=runTravel((s.time+r.launch+r.flight+(r.direct?0:.18)-r.setOff)/r.strideTime,s.attempts),z=r.runner===hitter?8.98-18.28*g:-9.3+18.46*g;if(r.end*z<8.84){c.runouts++;if(r.direct)c.byDirect++}}
  // Everybody is solid: nobody goes through the stumps, and the man after the ball goes round the batter.
  if(a&&!s.miss&&(r||a.p===keeper||a.p===bowler)&&c.walks<260){
   c.walks++;hitter.position.set(s.intent.rootX,0,s.intent.meetZ);hitter.moving=false;const men=[...new Set([a.p,keeper,bowler,...(r?r.roles.map(q=>q.p):[])])],B=!s.run&&shotBook[s.shot]?outlineOf(s):null;for(const p of men){p.act=null;p.mt=-9}
   if(a.p===bowler)bowler.position.copy(a.start);// here nobody bowls, so he would still stand at the top of his run-up, behind the stumps
   for(let t=0;t<s.time+(r?1.6:1);t+=.03){moveField(s,min(t,s.time),max(0,t-s.time));coverWickets(s,min(t,s.time),max(0,t-s.time))
    for(const p of men){if(p.act?.kind==='dive')continue;const q=p.position,d=hypot(q.x,abs(q.z)-10.06);if(d<c.stumps){c.stumps=d}
     if(B&&p===a.p&&!a.run2)for(const o of B)c.batter=min(c.batter,gapTo(o,q.x,q.z))}}
   // Bending down beside the batter: his feet and his head outside the batter's real arms, legs and bat.
   if(!s.run&&!a.run2&&a.kind==='pick'&&hypot(a.end.x-s.intent.rootX,a.end.z-s.intent.meetZ)<2.4){c.beside++;const body=outlineOf(s);for(const q of body)c.touch=min(c.touch,gapTo(q,a.spot.x,a.spot.z)-.20,gapTo(q,a.end.x-a.dir[0]*(a.back-.36),a.end.z-a.dir[1]*(a.back-.36))-.11)}
   for(const p of men){p.act=null;p.moving=p.covering=p.receiving=false;p.snap=p.fresh=true}
  }
 }
 if(c.seat<1)out.failures.push('new catches')
 if(c.walks<100||c.stumps<.30||c.batter<.15||c.touch<-.02)out.failures.push('solid bodies')
 // Joints: over real balls no arm inside the body, no elbow and no knee turned further than a shoulder or a hip allows. A few moments of change are allowed.
 {const j=out.joints={grass:9,frames:0,arm:0,elbow:0,knee:0,deep:0},put=(a,b)=>a.clone().sub(b);level=0;newMind()
  for(let k=0;k<600&&j.frames<9000;k++){balls=12;active=k%3;fieldPick=k%4;shot=null;arrange();stance=readBatter();commit();selection={x:between(-.24,.4),L:between(1,8),speed:current().stock,swing:pick(3)-1,kind:''};shot={release:releaseOf(),batter:striker,auto:bell()*60};const s=shot=decide(),a=s.act;if(!a)continue
   planReturn(s);const p=a.p,f=p.fig,b=f.b;p.snap=p.fresh=true;p.act=null;p.rt=null;p.mt=-9;p.feet=null
   for(let t=max(0,s.time-.8);t<s.time+1.6;t+=1/60){moveField(s,min(t,s.time),max(0,t-s.time));sample(s,min(t,s.time),ball.position);poseTime+=1/60;p.clock=t-s.time;poseFielder(p,s.contact+t,1/60);j.frames++;for(const q of ['L','R'])j.grass=min(j.grass,lowestOf(f.hand?[f.hand[q]]:b['ha'+q].children.filter(m=>m.isMesh),b['ha'+q]),b['fa'+q].position.y-.05,f.shoulder[q].y-.06);bodyNow(f)
    for(const q of ['L','R']){const sg=q==='L'?1:-1,E=b['fa'+q].position,W=b['ha'+q].position,T=b['th'+q].position,K=b['sh'+q].position,g=min(bodyGap(E),bodyGap(E.clone().lerp(W,.5)),bodyGap(W))
     j.deep=max(j.deep,-g);if(g<.012)j.arm++;let z=jointTurn(b.chest.quaternion,put(E,f.shoulder[q]),put(W,E),sg,false);if(z.fold>.45&&abs(z.turn)>1.8)j.elbow++
     z=jointTurn(b.hips.quaternion,put(K,T),put(b['ft'+q].position,K),sg,true);if(z.fold>.5&&(z.turn<-.90||z.turn>1.08))j.knee++}}
   p.act=null;p.moving=false;p.snap=p.fresh=true}
  if(j.grass<-.004||j.frames<4000||j.arm>j.frames*.004||j.elbow>j.frames*.004||j.knee>j.frames*.002)out.failures.push('joints')}
 // Running with the bat: level at the waist in a sprint, on the ground in the turn, never under it, and no arm inside the body.
 {const h=hitter,was=[h.moving,h.position.clone(),h.heading,h.face,h.P],q=out.bat={level:[1,-1],low:9,inside:9,turns:[]};shot=null;h.moving=true;h.hidden=false
  for(const left of [false,true]){h.goT=h.v=0;h.inLeft=null;h.rt=null;h.snap=h.fresh=true;h.home=h.diving=h.runningHome=h.turning=0;h.batLeft=left
   for(let i=0;i<150;i++){const t=i/60,run=i<100;h.position.set(0,0,-8+6*min(t,1.66));h.heading=0;h.turning=run?0:ease(clamp((i-100)/12));runWithBat(h,t,1/60)
    const f=h.fig,d=new V(0,-1,0).applyQuaternion(f.bat.quaternion),y=f.bat.position.y+.86*d.y,X=left?'L':'R',E=f.b['fa'+X].position;bodyNow(f)
    q.low=min(q.low,y);q.inside=min(q.inside,bodyGap(E),bodyGap(E.clone().lerp(f.b['ha'+X].position,.5)))
    if(i>50&&run)q.level=[min(q.level[0],d.y),max(q.level[1],d.y)]
    if(i===149)q.turns.push(+y.toFixed(3))}}
  if(q.low<.0||q.level[0]<-.55||q.level[1]>.1||q.turns.some(y=>y>.09)||q.inside<.02)out.failures.push('running with the bat')
  h.moving=was[0];h.position.copy(was[1]);h.heading=was[2];h.face=was[3];h.turning=0;h.inLeft=null;h.batLeft=false;h.snap=h.fresh=true}
 out.balls=c;if(c.errors||c.palms<60||c.turned>c.palms*.06||c.gap>.26||!c.saved||!c.tips||!c.side||!c.direct||c.saved>c.fours*.35)out.failures.push('how often')
 Math.random=random;p.slot=was;[shot,phase,active,around,balls,stance,elapsed,selection]=keep;return out
}
