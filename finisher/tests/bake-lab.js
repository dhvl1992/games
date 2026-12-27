// Run at ?batlab by bake-lab.py: records every action of the Action Lab from the game's own code, 60 pictures a second.
// Everything is for a right-hander, seen from the player: x to his left, y up, z in front.  (Batter: x to the bowler, z to the off side.)
()=>{
 const out={},r=(a,n=4)=>Array.from(a,x=>+(+x).toFixed(n)),keys=['hip','hipR','spine','head','LF','RF','LA','RA','LK','RK','LE','RE']
 const take=(f,P,p)=>{const o={};for(const k of keys)o[k]=r(P[k]||(k==='LK'?[.1,0,1]:k==='RK'?[-.1,0,1]:k==='LE'?[.5,-.7,-.5]:[-.5,-.7,-.5]));for(const k of ['LA','RA'])while(o[k].length<3)o[k].push(0)
  if(P.neck)o.neck=r(P.neck);if(P.LW)o.LW=r(P.LW);if(P.RW)o.RW=r(P.RW);if(!P.fly)o.hip=r(f.b.hips.position.toArray())
  for(const s of ['L','R']){const S=f.shoulder[s],h=P[s+'H'];o[s+'H']=r(p!==hitter?f.b['ha'+s].position.toArray():h)}return o}
 // ---------- batter ----------
 const fixture={slog:0,sweep:1,loft:2,cut:4,defend:5,punch:6,hook:7,cover:8,flick:9,inside:2,block:6,pull:13,straight:8,on:9,late:12,pickup:13,paddle:1,ramp:4}
 const refs={late:'Late cut',cut:'Square cut',cover:'Cover drive',straight:'Straight drive',on:'On drive',pull:'Pull',loft:'Big shot'},all=[...batLab.fixtures,...batLab.references]
 for(const key in shotBook){
  const gentle=['sweep','paddle','late','cut','punch','flick','cover','straight','on'].includes(key),i=refs[key]?all.findIndex(x=>x[0]===refs[key]):fixture[key]
  const s=refs[key]&&key!=='cut'?batLab.load(i,1,{shot:key}):key==='cut'?batLab.load(all.findIndex(x=>x[0]===refs.cut),1,{shot:key,mode:1}):key==='block'?batLab.load(6,1,{shot:key,mode:0,angle:4,ball:{L:5.2,x:0}}):key==='defend'?batLab.load(8,1,{shot:key,mode:0,angle:4,ball:{L:3.1,x:.02}}):batLab.load(i,1,{shot:key,mode:shotBook[key].hold?0:gentle?1:2}),f=hitter.fig,F=[]
  if(s.shot!==key||s.miss)throw Error('no '+key)
  for(let j=-45;j<=45;j++){poseBatter(s.contact+j/60*(j<0?s.scale:1),0);const o=take(f,f.baseP,hitter);o.g=r(f.bat.position.toArray(),5);o.q=r(f.bat.quaternion.toArray(),6);F.push(o)}
  out['batter-'+key]={tool:'bat',key:45,ball:r(s.strike.ball.toArray()),hold:!!shotBook[key].hold,frames:F}
 }
 // ---------- the others: catch every pose on its way to the figure ----------
 const real=place;let got=null,me=null
 place=(p,P)=>{real(p,P);if(p===me){got=take(p.fig,P,p);got.at=[p.position.x,p.position.z,p.face]}}
 const film=(name,p,n0,n1,key,tool,go,more={})=>{
  me=p;p.P=null;p.snap=p.fresh=true;p.act=null;p.moving=false;p.hidden=false;p.feet=null;const F=[]
  for(let j=-12;j<0;j++)go(n0/60,1/60)
  for(let j=n0;j<=n1;j++){got=null;go(j/60,1/60);if(!got)throw Error('no pose '+name);F.push(got)}
  const [x0,z0,f0]=F[0].at;for(const o of F)o.at=r([o.at[0]-x0,o.at[1]-z0,o.at[2]]);
  out[name]={tool,key:key-n0,frames:F,...more}
 }
 shot=null;phase='live';elapsed=2
 const styles=[...bowlingStyles[0].map((s,i)=>[0,i,s]),...bowlingStyles[1].map((s,i)=>[1,i,s]),...bowlingStyles[2].map((s,i)=>[2,i,s])]
 for(const [type,i,s] of styles){
  active=type;around=false;bowlers[type]={...people.find((p,k)=>k%3===i%3),arm:1,style:s.name};bowlers[type].id=people.find((p,k)=>k%3===i%3).id
  film('bowler-bowl-'+s.name,bowler,-50,60,0,'R',(rel,dt)=>poseBowler(s.release+rel,dt),{marks:[-33,0,36],lock:true})
 }
 const man=field[4],at=(x=0,z=0)=>{man.position.set(x,0,z);man.slot=null;man.watch=false}
 const acting=(name,p,act,n0,n1,marks,more={})=>{p.position.set(0,0,0);p.face=0;const a={p,dir:[0,1],back:0,far:0,one:false,out:false,time:2,up:.3,...act};if(a.kind==='dive')a.back=a.sprint?sprintFit(a):diveFit(a);
  film(name,p,n0,n1,0,act.tool||'both',(q,dt)=>{poseAct(p,a,q,dt,0)},{marks,lock:true,ball:r(a.end.toArray()),...more})}
 at();const E=(x,y,z)=>new V(x,y,z)
 acting('fielder-catch-low',man,{kind:'take',end:E(.10,.55,.42)},-30,48,[-22,0,30])
 acting('fielder-catch-chest',man,{kind:'take',end:E(.08,1.35,.45)},-30,48,[-22,0,30])
 acting('fielder-catch-high',man,{kind:'take',end:E(.05,1.90,.30)},-30,48,[-22,0,30])
 acting('fielder-dive-slide',man,{kind:'dive',end:E(0,.42,3),far:3},-24,78,[-14,0,26])
 acting('fielder-dive-run',man,{kind:'dive',side:true,sprint:true,facing:0,one:true,dir:[1,0],tool:'L',end:E(3.4,.55,0),far:14,time:3},-26,84,[-18,0,20])
 acting('fielder-dive-side',man,{kind:'dive',side:true,facing:0,one:true,dir:[1,0],tool:'L',end:E(1.9,.5,0),far:1.9},-26,78,[-18,0,20])
 acting('fielder-dive-rope',man,{kind:'dive',save:true,one:true,tool:'R',end:E(0,.05,3),far:3},-24,78,[-14,0,26])
 acting('fielder-leap',man,{kind:'leap',one:true,tool:'R',end:E(0,2.5,.1),far:.1,back:.06,up:.29},-36,60,[-26,0,24])
 acting('fielder-pick',man,{kind:'pick',hold:true,one:true,tool:'R',end:E(0,.05,.34),far:.34,back:.34},-24,14,[-14,0,10])
 acting('fielder-barrier',man,{kind:'barrier',hold:true,end:E(0,.05,.24),far:.24,back:.24},-30,14,[-20,0,10])
 keeper.position.set(0,0,0);acting('keeper-keep-take',keeper,{kind:'take',end:E(.12,.85,.45)},-30,48,[-22,0,30])
 film('fielder-throw',man,8,90,36,'R',(q,dt)=>{man.position.set(0,0,0);man.face=0;place(man,throwP(q))},{marks:[-26,0,22],lock:true})
 film('fielder-throw-quick',man,8,90,36,'R',(q,dt)=>{man.position.set(0,0,0);man.face=0;place(man,throwP(q,true))},{marks:[-26,0,22],lock:true})
 const still=(name,p,P)=>film(name,p,0,60,30,null,()=>{p.position.set(0,0,0);p.face=0;const q=P();q.fly=q.fly;place(p,q)},{still:true})
 still('fielder-ready',man,()=>crouchP('field'));still('fielder-slip',man,()=>crouchP('slip'));still('keeper-keep-crouch',keeper,()=>squatP(0))
 film('fielder-run',man,0,40,20,null,q=>{man.position.set(0,0,q*5.5);man.face=0;const P=runP(q*60/40,5.5);P.fly=true;place(man,P)},{still:true,cycle:true})
 film('fielder-sad',man,0,80,40,null,q=>{man.position.set(0,0,q*60/80*sadStride);man.face=0;const P=sadWalkP(q*60/80*sadStride);P.fly=true;place(man,P)},{still:true,cycle:true})
 const joy=Object.fromEntries(Object.entries(joyKey).map(([k,v])=>[k,round(v*60)]))
 for(const k in joy)film('bowler-joy-'+k,bowler,0,round(soloWay[k].last*60)-15,joy[k],k==='finger'||k==='calm'?'both':k==='archer'?'L':'R',q=>{bowler.position.set(0,0,0);bowler.face=0;place(bowler,soloP(k,q))},{marks:[0,joy[k],round(soloWay[k].last*60)-20].map(x=>x-joy[k])})
 place=real
 for(const [n,o] of Object.entries(out)){const k=o.key;o.top=o.marks?k+o.marks[0]:null;o.end=o.marks?k+o.marks[2]:null;delete o.marks}
 return out
}
