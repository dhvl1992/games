"use strict"
// ---------- the batters learn you ----------
// Your last ten matches are kept (records, js/game.js). From them comes a bowler who bowls as you do: the same balls in the same campTimes.
// All five kinds of batter practise against him with a genetic algorithm, in a second thread (js/brain.js), each kind in a family of its own.
// They do not become alike: every kind has its own limits (campRange), which do not overlap where it matters, and its own reward (campJob).
// A hitter gets better at hitting, a solid man at staying in and giving the strike away. Nobody gets a better body (batCards).
// They keep it only if the side also does better against matches of yours it did not practise on. js/camp.js shows what came out.
const campKey='finisher.camp.v2',campEvery=10
let campBook=null
const camps=()=>{if(!campBook){const o=store.get(campKey,null);campBook=o&&typeof o==='object'&&!Array.isArray(o)?o:{};if(!campBook.types||typeof campBook.types!=='object')campBook.types={};campBook.since=clamp(round(+campBook.since)||0,0,999);campBook.gen=clamp(round(+campBook.gen)||0,0,999)}return campBook}
// What his kind has learned so far. Only the tail never trains.
const kindOfMan=m=>strengthOf(m).kind,campOf=m=>!day5&&m&&camps().types[kindOfMan(m)]||null,mindOf=m=>campOf(m)?.mind||strengthOf(m).mind
// ---------- your balls, sorted by the moment ----------
const ballNames=['yorker','full','good','short','trick'],campTimes=['four','dots','wkt','else']
const isTrick=new Set(['slower','slowbouncer','top','flight','cross'])
const kindBowled=(id,L)=>isTrick.has(id)?'trick':id==='bouncer'?'short':id==='yorker'?'yorker':ballKind(L,false)
// What has just happened: hit for four or six, two dots, a wicket, or nothing special.
function momentNow(h=history){const a=h.at(-1)?.result,b=h.at(-2)?.result;return a==='W'?'wkt':a>=4?'four':a===0&&b===0?'dots':'else'}
const ballsIn=games=>games.flatMap(g=>(Array.isArray(g)?g:[]).filter(b=>b&&Number.isFinite(b.L)&&Number.isFinite(b.x)&&attack[b.bowler]).map((b,i,l)=>({c:momentNow(l.slice(0,i)),x:b.x,L:b.L,v:b.speed,w:b.swing||0,t:b.kind||'',b:b.bowler,k:kindBowled(b.kind,b.L),
 e:{s:(b.swing||0)+1,l:b.len,n:b.line,p:paceBin(b.speed,b.bowler),b:b.bowler,o:i%6,r:resultKind(b.result),u:0,d:0,x:b.x,y:b.L}})))
const habitTable=D=>Object.fromEntries(campTimes.map(c=>{const n=ballNames.map(k=>.6+D.filter(d=>d.c===c&&d.k===k).length),s=n.reduce((a,b)=>a+b,0);return [c,n.map(v=>+(v/s).toFixed(3))]}))
const guessFrom=row=>{const top=row.indexOf(max(...row));return {k:ballNames[top],sure:clamp((row[top]-.2)/.8)}}
// A man waits for a ball he can do something with. So a hitter looks for another ball than a man who loves pace.
const likes=(body,k)=>.4+.2*body[k]
// The ball a kind waits for most: a clear habit, that comes up often, and that suits him.
const mainHabit=(tab,D,body=batCards.finisher.body)=>campTimes.map(c=>{const g=guessFrom(tab[c]);return {...g,w:D.filter(d=>d.c===c).length*g.sure*likes(body,g.k)**2}}).sort((a,b)=>b.w-a.w)[0]
const waitFeet={yorker:1,full:.65,good:-.35,short:-1}
readBatter=(old=>function(){
 const s=old(),m=campOf(striker);s.study=null
 if(m?.tab){const g=guessFrom(m.tab[momentNow()]);if(Math.random()<clamp(m.trust*g.sure*1.4*min(1.15,likes(strengthOf(striker).body,g.k)))){s.study={k:g.k,commit:m.commit};const f=waitFeet[g.k];if(f!=null){s.depth=lerp(s.depth,f,m.commit);s.real.depth=lerp(s.real.depth,f,m.commit);s.shown.depth=s.depth}}}
 return s
})(readBatter)
// ---------- the five families ----------
const campKinds=['hitter','finisher','pace','spin','solid'],mindParts=['daring','patience','respect','form','keep','rotate'],learnKeys=[...mindParts,'trust','commit']
// The limits of each kind. How daring he is never crosses into the next kind, whatever he learns.
const around1=(v,d=1.3)=>[max(0,v-d),min(6,v+d)],campRange=Object.fromEntries(campKinds.map(k=>{const m=batCards[k].mind,r={};for(const q of mindParts)r[q]=around1(m[q]);r.trust=[0,1];r.commit=[0,k==='solid'?.8:1];return [k,r]}))
Object.assign(campRange.hitter,{daring:[4.6,6],rotate:[0,2]});campRange.finisher.daring=[3.5,4.5];campRange.pace.daring=campRange.spin.daring=[2.2,3.4];Object.assign(campRange.solid,{daring:[.2,1.8],rotate:[3,6],keep:[3.6,6]})
// His job, ball by ball: what he gets for runs, a boundary, a single, a dot, and what his wicket costs.
const campJob={hitter:{four:1.2,one:-.2,dot:-.3,out:-3.5},finisher:{four:.5,one:.2,dot:-.5,out:-5.5},pace:{four:.5,one:.1,dot:-.4,out:-5.5},spin:{four:.4,one:.3,dot:-.4,out:-5.5},solid:{four:0,one:1.9,dot:-.6,out:-8}}
const jobWorth=(k,run,out)=>{const j=campJob[k];return out?j.out:run+(run>=4?j.four:run===1?j.one:run?0:j.dot)}

// ---------- one practice match (only in the second thread) ----------
// A whole side bats, one man of every kind in any order. So a single is worth something only if the next man can use the strike.
function practiceMatch(job,seed,sum){
 const R=Math.random;let n=seed*7919+17;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<9;i++)Math.random()
 try{
  const wk=3+seed%3,D=job.balls;venue=-1;drawConditions();level=0;board.team=teams[pick(teams.length)].id;do board.rival=teams[pick(teams.length)].id;while(board.rival===board.team)
  meetThem();board.mine=shuffled(board.pool).slice(0,3);outs=10-wk;dealTeams();history=[];relearn(D.map(d=>d.e))
  const order=shuffled(campKinds),mk=(m,k)=>{const b=batsAs[k];return {...m,id:'',bats:k,bat:pick(4)?1:-1,skill:b[1],power:b[2],type:b[3],r:0,b:pick(5),nerve:clamp(.42+.2*b[1]+bell()*.05)}}
  const [a,z,...rest]=order.map(k=>mk(striker,k));bench=[...rest,...bench.slice(3)];striker=a;partner=z;fieldPick=1;around=false;score=150;balls=18;target=150+job.need+(seed%5)-2;freeHit=false
  for(let o=0,g=0;o<3&&balls>0&&outs<10&&score<target;o++){
   const me=board.mine[o];active=me.kind;bowlers=[me,me,me];attack[active].who=me
   for(let i=0;i<6&&balls>0&&outs<10&&score<target&&g++<50;){
    shot=null;arrange();const c=momentNow();stance=readBatter();commit()
    let L=D.filter(d=>d.c===c);if(job.free||L.length<4||Math.random()<.1)L=D;const same=L.filter(d=>d.b===active);if(same.length>3)L=same
    const q=job.free?{x:between(-.02,.24),L:[between(4.8,6.5),between(2.3,3.8),between(.6,1.3),between(7.3,8.8)][[0,0,0,1,2,3][pick(6)]],w:pick(3)-1,t:Math.random()<.1?'slower':''}:L[pick(L.length)],t=isTrick.has(q.t)?q.b===active?q.t:active?'slower':'top':q.t
    selection={x:q.x,L:q.L,speed:q.b===active?q.v:current().stock-pick(3)*3,swing:mayBowl(q.w*batSide())?q.w:0,kind:t};shot={release:releaseOf(),batter:striker,auto:bell()*50};shot=decide()
    const {run,wicket,wide}=shot,own=sum[striker.bats];nerveAfter(shot,striker);score+=run
    if(own&&!wide&&striker.type!=='Tailender'){own[0]++;own[1]+=jobWorth(striker.bats,run,wicket&&wicket!=='Run out');own[2]+=shot.intent.power===2;own[3]+=run===1;own[4]+=run>=4;own[5]+=wicket?1:0}
    study({s:shot.plan.swing+1,l:lenOf(shot.length),n:shot.plan.line,p:paceBin(shot.plan.speed,active),b:active,o:i,r:wicket?3:resultKind(run),u:0,d:0,x:shot.plan.x,y:shot.plan.L},false)
    if(!wide){i++;balls--;striker.b++;history.push({...shot.plan,len:lenOf(shot.length),result:wicket?'W':run,name:striker.name})}
    if(wicket){outs++;if(outs<10)striker=bench.shift()||mk(partner,'solid')}
    if(!wide&&run%2)[striker,partner]=[partner,striker]}
   [striker,partner]=[partner,striker]}
  return score>=target?1:0
 }finally{Math.random=R}
}
// A job: one side, so many matches. Back come the share it won, and for every kind what he did: balls, worth, big hits, singles, boundaries, wickets.
function practice(job){
 for(const p of people)if(crew[p.id])lastOf(p.id)// the same form for everybody, in every match
 campBook={types:job.types||{},since:0,gen:0};const sum=Object.fromEntries(campKinds.map(k=>[k,[0,0,0,0,0,0]]));let w=0
 for(let i=0;i<job.n;i++)w+=practiceMatch(job,job.seed+i,sum)
 return {w:w/job.n,sum}
}

// ---------- the learning, in small steps between your balls ----------
const campPlan={pop:14,gens:7,n:24,exam:600,gain:.04}
const fix=v=>+v.toFixed(3),asMind=(k,u,tab)=>{const g={};for(const q of learnKeys){const [a,b]=campRange[k][q];g[q]=fix(lerp(a,b,u[q]))}return {mind:Object.fromEntries(mindParts.map(q=>[q,g[q]])),trust:g.trust,commit:g.commit,tab}}
const asSide=(us,tab)=>Object.fromEntries(campKinds.map(k=>[k,asMind(k,us[k],tab)]))
const gauss=()=>sqrt(-2*Math.log(1-Math.random()))*cos(tau*Math.random()),each=f=>Object.fromEntries(campKinds.map(k=>[k,f(k)])),parts=f=>Object.fromEntries(learnKeys.map(q=>[q,f(q)]))
function campStart(){
 const games=records.filter(g=>Array.isArray(g)&&g.length>3).slice(-campEvery);if(games.length<8)return null
 const early=ballsIn(games.slice(0,-3)),late=ballsIn(games.slice(-3));if(early.length<40||late.length<12)return null
 // They go on from where the last camp left them.
 const was=camps().types,m=each(k=>parts(q=>{const [a,b]=campRange[k][q],v=mindParts.includes(q)?(was[k]?.mind||batCards[k].mind)[q]:was[k]?.[q]??.5;return clamp((v-a)/(b-a))}))
 return {v:2,early,late,tab:habitTable(early),all:habitTable([...early,...late]),need:0,t:0,m,sd:each(()=>parts(()=>.28)),crowd:null,got:[],old:Object.keys(was).length?was:null}
}
const trainer={
 worker:null,ready:false,busy:0,job:0,state:null,tries:0,
 // Never while the ball is in play or a film runs.
 may(){return !document.hidden&&(phase==='choose'||phase==='ready'||phase==='end'||paused)&&!camp&&!(typeof touring!=='undefined'&&touring)},
 due(){const b=camps();return drafting&&!b.due&&b.since>=campEvery-3},
 tick(){
  const b=camps();if(!this.due()){if(this.worker&&!this.busy)this.stop();return}
  if(this.busy||!this.may()||this.tries>2)return
  if(!this.state){this.state=b.work?.v===2?b.work:campStart();if(!this.state){b.since=0;keepCamp();return}}
  if(!this.worker){this.wake();return}
  if(this.ready)this.step()
 },
 wake(){
  this.ready=false;const w=this.worker=new Worker(new URL('js/brain.js?nolive',document.baseURI))
  w.onmessage=e=>{const d=e.data;if(d.ready){this.ready=true;return}if(d.error||d.id!==this.job){if(d.error){console.warn('camp',d.error);this.fail()}return}this.busy=0;this.take(d.out)}
  w.onerror=()=>this.fail()
  w.postMessage({load:[...document.scripts].map(s=>s.src).filter(s=>s&&!/moves-live|bat-lab|reel|mp4|tour|camp\.js|wide\.js/.test(s))})
 },
 fail(){this.tries++;this.stop()},
 stop(){this.worker?.terminate();this.worker=null;this.ready=false;this.busy=0},
 send(job){this.busy=1;this.worker.postMessage({id:++this.job,need:this.state.need,...job})},
 step(){
  const s=this.state,P=campPlan
  // First: how many runs make an even match for him?
  if(!s.need){const i=s.got.length,need=[24,32,40][i];if(i<3){this.send({balls:s.early,need,n:60,seed:9e5,types:s.old});return}
   const w=s.got.map(g=>g.w);s.need=w[1]>.5?round(lerp(32,40,clamp((w[1]-.5)/max(.05,w[1]-w[2])))):round(lerp(24,32,clamp((w[0]-.5)/max(.05,w[0]-w[1]))));s.got=[]}
  if(s.t<P.gens){
   if(!s.crowd){s.crowd=[];s.seed=pick(1e6)*10;for(let i=0;i<P.pop/2;i++){const z=each(()=>parts(gauss));for(const q of [1,-1])s.crowd.push(each(k=>parts(p=>clamp(s.m[k][p]+q*z[k][p]*s.sd[k][p]))))}s.got=[]}
   const i=s.got.length
   if(i<P.pop*3){const k=i%3;this.send({balls:s.early,free:k===2,n:P.n,seed:s.seed+k*5000,types:asSide(s.crowd[floor(i/3)],s.tab)});return}
   // Every kind is judged in its own family: mostly by how well he did his own job, and by whether the side won.
   const even=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length,d=sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)||1;return a.map(v=>(v-m)/d)},of=j=>[0,1,2].map(k=>s.got[j*3+k]),half=P.pop/2
   const side=even(s.crowd.map((_,j)=>{const g=of(j);return .35*(g[0].w+g[1].w)+.3*g[2].w})),w=Array.from({length:half},(_,r)=>Math.log(half+.5)-Math.log(r+1)),W=w.reduce((a,b)=>a+b,0)
   for(const k of campKinds){
    const own=even(s.crowd.map((_,j)=>{const g=of(j).map(x=>x.sum[k]);return g.reduce((a,x)=>a+x[1],0)/max(1,g.reduce((a,x)=>a+x[0],0))})),score=own.map((v,j)=>.7*v+.3*side[j])
    const best=s.crowd.map((_,j)=>j).sort((a,b)=>score[b]-score[a]).slice(0,half)
    for(const q of learnKeys){const was=s.m[k][q],mid=best.reduce((a,j,r)=>a+w[r]/W*s.crowd[j][k][q],0);s.sd[k][q]=max(.05,.55*s.sd[k][q]+.45*sqrt(best.reduce((a,j,r)=>a+w[r]/W*(s.crowd[j][k][q]-was)**2,0)));s.m[k][q]=.25*was+.75*mid}
   }
   s.t++;s.crowd=null;s.got=[];camps().work=s;keepCamp();return
  }
  // The exam: your three latest matches, which they have not practised on. Before and after, the same seeds.
  const i=s.got.length,rounds=P.exam/50
  if(i<rounds*2){this.send({balls:s.late,n:50,seed:3e6+floor(i/2)*50,types:i%2?asSide(s.m,s.tab):s.old});return}
  const half=o=>s.got.filter((_,j)=>j%2===o),won=o=>half(o).reduce((a,g)=>a+g.w,0)/rounds,perBall=(o,k,n=1)=>{const g=half(o).map(x=>x.sum[k]);return g.reduce((a,x)=>a+x[n],0)/max(1,g.reduce((a,x)=>a+x[0],0))}
  const gain=won(1)-won(0),learned=gain>P.gain,b=camps(),D=[...s.early,...s.late],now=asSide(s.m,s.all)
  // The bar of each kind grows by how much better he does his own job. For a solid man that is the singles he takes without getting out more.
  const grew=each(k=>{const was=s.old?.[k]?.lv||1,g=k==='solid'?3*(perBall(1,k,3)-perBall(0,k,3))-20*max(0,perBall(1,k,5)-perBall(0,k,5)):perBall(1,k)-perBall(0,k);return {was,lv:learned?min(5,was+(g>.25?2:g>.06?1:0)):was,g:fix(g),kind:mainHabit(s.all,D,batCards[k].body).k}})
  for(const k of campKinds)Object.assign(now[k],{lv:grew[k].lv,kind:grew[k].kind})
  b.due={learned,gain:fix(gain),grew,types:learned?now:null};b.work=null;this.state=null;keepCamp();this.stop();drawCampButton()
 },
 take(out){this.state.got.push(out);this.tick()}
}
const keepCamp=()=>store.set(campKey,camps())
function campAfterMatch(){if(day5)return;camps().since++;keepCamp()}
// From the other phone.
function takeCamp(o){
 if(!o||typeof o!=='object'||!o.types||typeof o.types!=='object')return
 const b=camps(),in01=v=>Number.isFinite(v)&&v>=0&&v<=1,types={}
 for(const k of campKinds){const m=o.types[k];if(m?.mind&&mindParts.every(q=>m.mind[q]>=0&&m.mind[q]<=6)&&in01(m.trust)&&in01(m.commit)&&ballNames.includes(m.kind)&&m.tab&&campTimes.every(c=>Array.isArray(m.tab[c])&&m.tab[c].length===5&&m.tab[c].every(in01)))types[k]={mind:Object.fromEntries(mindParts.map(q=>[q,m.mind[q]])),trust:m.trust,commit:m.commit,kind:m.kind,tab:m.tab,lv:clamp(round(+m.lv)||1,1,5)}}
 if(Object.keys(types).length===campKinds.length){b.types=types;b.gen=clamp(round(+o.gen)||1,0,999);keepCamp()}
}
// ---------- on the screen: one small button with a ring that fills. Gold: somebody has trained ----------
const netIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V4h16v17M4 4l16 17M20 4 4 21M4 12.5 12 4l8 8.5-8 8.5z"/></svg>'
const campButton=document.createElement('button');campButton.id='campGo'
function drawCampButton(){
 const b=camps(),go=!!b.due&&b.since>=campEvery,k=clamp(b.since/campEvery)
 campButton.className=go?'go':'';campButton.style.setProperty('--k',k);campButton.innerHTML=netIcon;campButton.hidden=!go&&!b.since
 campButton.setAttribute('aria-label',go?'Training camp: watch':'Training camp after '+max(1,campEvery-b.since)+' more matches')
}
function watchCamp(){
 const b=camps(),d=b.due;if(!d||b.since<campEvery||camp||paused||phase!=='choose'||board.done)return
 b.due=null;b.since=0;if(d.learned){b.types=d.types;b.gen++}
 keepCamp();sound('tap');startCamp({grew:d.grew,learned:d.learned,gen:b.gen,done(){drawCampButton();showDraft()}})
}
campButton.onclick=()=>{if(campButton.classList.contains('go'))watchCamp();else{sound('tap');openSheet('<div class="campwait">'+netIcon+'<b>'+min(camps().since,campEvery)+' / '+campEvery+'</b><p>All batters train against your bowling every '+campEvery+' matches.</p></div><button class="primary shut">OK</button>')}}
if(drafting&&typeof document.querySelector('#brief nav')?.prepend==='function'){
 // You have played before this came: the first camp is near.
 if(!store.get(campKey,null)&&records.length>=campEvery){camps().since=campEvery-3;keepCamp()}
 // ?campdemo on a phone with no matches yet: ten made-up matches of a bowler with clear habits, to try the camp at once.
 if(/[?&]campdemo\b/.test(location.search)&&!records.length){
  const where={yorker:1,good:5.6,short:8,trick:5.4},then={four:'yorker',dots:'trick',wkt:'short',else:'good'}
  for(let m=0;m<10;m++){const h=[];for(let i=0;i<18;i++){const k=Math.random()<.85?then[momentNow(h)]:'good',b=1+floor(i/6)%2,L=where[k]+bell()*.5,r=Math.random();h.push({x:between(0,.2),L,speed:attack[b].stock,swing:0,kind:k==='trick'?'slower':'',bowler:b,len:lenOf(L),line:1,result:r<.07?'W':r<.27?4:r<.62?1:0})}records.push(h)}
  camps().since=campEvery
 }
 levelBox.after(campButton);drawCampButton();setInterval(()=>trainer.tick(),700)
 choose=(old=>function(){old();drawCampButton()})(choose)
}
const campEyeIcon='<svg class="watch" viewBox="0 0 24 16" role="img" aria-label="he has studied you"><path d="M1 8Q12-4 23 8 12 20 1 8z"/><circle cx="12" cy="8" r="3.6"/></svg>'
