"use strict"
// ---------- a batter learns you ----------
// Your last ten matches are kept (records, js/game.js). From them comes a bowler who bowls as you do: the same balls in the same campTimes.
// One batter practises against him with a genetic algorithm, in a second thread (js/brain.js). What he cannot learn is a better body:
// only how he decides, how much he trusts his guess of your next ball, and how early he commits himself to it.
// He keeps it only if he also does better against matches of yours he did not practise on. js/camp.js shows what came out.
const campKey='finisher.camp.v1',campEvery=10
let campBook=null
const camps=()=>{if(!campBook){const o=store.get(campKey,null);campBook=o&&typeof o==='object'&&!Array.isArray(o)?o:{};for(const k of ['men','met'])if(!campBook[k]||typeof campBook[k]!=='object')campBook[k]={};campBook.since=clamp(round(+campBook.since)||0,0,999)}return campBook}
const campOf=id=>!day5&&id&&camps().men[id]||null,mindOf=man=>campOf(man.id)?.mind||strengthOf(man).mind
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
// The ball he waits for most: the habit that comes up most often and is the clearest.
const mainHabit=(tab,D)=>campTimes.map(c=>({...guessFrom(tab[c]),n:D.filter(d=>d.c===c).length})).sort((a,b)=>b.n*b.sure-a.n*a.sure)[0]
const waitFeet={yorker:1,full:.65,good:-.35,short:-1}
readBatter=(old=>function(){
 const s=old(),m=campOf(striker.id);s.study=null
 if(m?.tab){const g=guessFrom(m.tab[momentNow()]);if(Math.random()<clamp(m.trust*g.sure*1.4)){s.study={k:g.k,commit:m.commit};const f=waitFeet[g.k];if(f!=null){s.depth=lerp(s.depth,f,m.commit);s.real.depth=lerp(s.real.depth,f,m.commit);s.shown.depth=s.depth}}}
 return s
})(readBatter)

// ---------- one practice match (only in the second thread) ----------
function practiceMatch(job,seed){
 const R=Math.random;let n=seed*7919+17;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<9;i++)Math.random()
 try{
  const wk=3+seed%3,D=job.balls,man=job.man;drawConditions();level=0;board.team=teams[pick(8)].id;do board.rival=teams[pick(8)].id;while(board.rival===board.team)
  meetThem();board.mine=shuffled(board.pool).slice(0,3);outs=10-wk;dealTeams();history=[];relearn(D.map(d=>d.e))
  const b=batsAs[man.bats],mk=m=>({...m,id:man.id,bats:man.bats,bat:man.bat,skill:b[1],power:b[2],type:b[3],r:0,b:pick(8),nerve:clamp(.42+.2*b[1]+bell()*.05)})
  striker=mk(striker);partner=mk(partner);bench=bench.map(mk);fieldPick=1;around=false;score=150;balls=18;target=150+job.need+(seed%5)-2;const need=target-150;freeHit=false
  for(let o=0,g=0;o<3&&balls>0&&outs<10&&score<target;o++){
   const me=board.mine[o];active=me.kind;bowlers=[me,me,me];attack[active].who=me
   for(let i=0;i<6&&balls>0&&outs<10&&score<target&&g++<50;){
    shot=null;arrange();const c=momentNow();stance=readBatter();commit()
    let L=D.filter(d=>d.c===c);if(job.free||L.length<4||Math.random()<.1)L=D;const same=L.filter(d=>d.b===active);if(same.length>3)L=same
    const q=job.free?{x:between(-.02,.24),L:[between(4.8,6.5),between(2.3,3.8),between(.6,1.3),between(7.3,8.8)][[0,0,0,1,2,3][pick(6)]],w:pick(3)-1,t:Math.random()<.1?'slower':''}:L[pick(L.length)],t=isTrick.has(q.t)?q.b===active?q.t:active?'slower':'top':q.t
    selection={x:q.x,L:q.L,speed:q.b===active?q.v:current().stock-pick(3)*3,swing:mayBowl(q.w*batSide())?q.w:0,kind:t};shot={release:releaseOf(),batter:striker,auto:bell()*50};shot=decide()
    const {run,wicket,wide}=shot;nerveAfter(shot,striker);score+=run
    study({s:shot.plan.swing+1,l:lenOf(shot.length),n:shot.plan.line,p:paceBin(shot.plan.speed,active),b:active,o:i,r:wicket?3:resultKind(run),u:0,d:0,x:shot.plan.x,y:shot.plan.L},false)
    if(!wide){i++;balls--;striker.b++;history.push({...shot.plan,len:lenOf(shot.length),result:wicket?'W':run,name:striker.name})}
    if(wicket){outs++;if(outs<10)striker=bench.shift()||mk(partner)}
    if(!wide&&run%2)[striker,partner]=[partner,striker]}
   [striker,partner]=[partner,striker]}
  return [score>=target?1:0,min(1,(score-150)/need)]
 }finally{Math.random=R}
}
// A job: one way of thinking, so many matches. Back come the share he won and how near he came.
function practice(job){
 for(const p of people)if(crew[p.id])lastOf(p.id)// the same form for everybody, in every match
 campBook={men:job.mind?{[job.man.id]:job.mind}:{},met:{},since:0};let w=0,r=0
 for(let i=0;i<job.n;i++){const q=practiceMatch(job,job.seed+i);w+=q[0];r+=q[1]}
 return [w/job.n,r/job.n]
}

// ---------- the learning, in small steps between your balls ----------
const learnable={daring:[0,6],patience:[0,6],respect:[0,6],form:[0,6],keep:[0,6],trust:[0,1],commit:[0,1]},learnKeys=Object.keys(learnable)
const campPlan={pop:14,gens:7,n:24,exam:600,gain:.05}
const unitOf=u=>{const o={};for(const k of learnKeys){const [a,b]=learnable[k];o[k]=lerp(a,b,u[k])}return o}
const asMind=(u,tab)=>{const g=unitOf(u),f=v=>+v.toFixed(3);return {mind:{daring:f(g.daring),patience:f(g.patience),respect:f(g.respect),form:f(g.form),keep:f(g.keep)},trust:f(g.trust),commit:f(g.commit),tab}}
const gauss=()=>sqrt(-2*Math.log(1-Math.random()))*cos(tau*Math.random())
// Who goes to the camp? One you have met often, and not one who has just been there.
function campHero(){
 const b=camps(),all=people.filter(p=>crew[p.id]&&p.id!==people[0].id&&teams.some(t=>t.id!==store.get('finisher.team','')&&t.men.includes(p.id)))
 return all.map(p=>[(b.met[p.id]||0)+Math.random()*1.5-(b.last===p.id?99:0)-(b.men[p.id]?2:0),p.id]).sort((x,y)=>y[0]-x[0])[0]?.[1]
}
function campStart(){
 const games=records.filter(g=>Array.isArray(g)&&g.length>3).slice(-campEvery);if(games.length<8)return null
 const id=campHero(),early=ballsIn(games.slice(0,-3)),late=ballsIn(games.slice(-3)),m=manOf(id);if(!m||early.length<40||late.length<12)return null
 const tab=habitTable(early),own=mindOf(m),u={};for(const k of learnKeys)u[k]=k==='trust'||k==='commit'?.5:clamp(own[k]/6)
 return {id,early,late,tab,all:habitTable([...early,...late]),need:0,t:0,m:u,sd:Object.fromEntries(learnKeys.map(k=>[k,.30])),crowd:null,got:[],old:campOf(id)||null}
}
const trainer={
 worker:null,ready:false,busy:0,job:0,state:null,tries:0,
 // Never while the ball is in play or a film runs.
 may(){return !document.hidden&&(phase==='choose'||phase==='ready'||phase==='end'||paused)&&!camp&&!(typeof touring!=='undefined'&&touring)},
 due(){const b=camps();return drafting&&!b.due&&b.since>=campEvery-3},
 tick(){
  const b=camps();if(!this.due()){if(this.worker&&!this.busy)this.stop();return}
  if(this.busy||!this.may()||this.tries>2)return
  if(!this.state){this.state=b.work&&manOf(b.work.id)?b.work:campStart();if(!this.state){b.since=0;keepCamp();return}}
  if(!this.worker){this.wake();return}
  if(this.ready)this.step()
 },
 wake(){
  this.ready=false;const w=this.worker=new Worker(new URL('js/brain.js?nolive',document.baseURI))
  w.onmessage=e=>{const d=e.data;if(d.ready){this.ready=true;return}if(d.error||d.id!==this.job){if(d.error){console.warn('camp',d.error);this.fail()}return}this.busy=0;this.take(d.out)}
  w.onerror=()=>this.fail()
  w.postMessage({load:[...document.scripts].map(s=>s.src).filter(s=>s&&!/moves-live|bat-lab|reel|mp4|tour|camp\.js/.test(s))})
 },
 fail(){this.tries++;this.stop()},
 stop(){this.worker?.terminate();this.worker=null;this.ready=false;this.busy=0},
 send(job){const s=this.state,m=manOf(s.id);this.busy=1;this.worker.postMessage({id:++this.job,man:{id:m.id,bats:m.bats,bat:m.bat},need:s.need,...job})},
 step(){
  const s=this.state,P=campPlan
  // First: how many runs make an even match for him?
  if(!s.need){const i=s.got.length,need=[24,32,40][i];if(i<3){this.send({balls:s.early,need,n:60,seed:9e5,mind:null});return}
   const w=s.got.map(g=>g[0]);s.need=w[1]>.5?round(lerp(32,40,clamp((w[1]-.5)/max(.05,w[1]-w[2])))):round(lerp(24,32,clamp((w[0]-.5)/max(.05,w[0]-w[1]))));s.got=[]}
  if(s.t<P.gens){
   if(!s.crowd){s.crowd=[];s.seed=pick(1e6)*10;for(let i=0;i<P.pop/2;i++){const z=Object.fromEntries(learnKeys.map(k=>[k,gauss()]));for(const q of [1,-1])s.crowd.push(Object.fromEntries(learnKeys.map(k=>[k,clamp(s.m[k]+q*z[k]*s.sd[k])])))}s.got=[]}
   const i=s.got.length
   if(i<P.pop*3){const k=i%3;this.send({balls:s.early,free:k===2,n:P.n,seed:s.seed+k*5000,mind:asMind(s.crowd[floor(i/3)],s.tab)});return}
   // The better half shows the way; how far they stand apart says how far to look next time.
   const score=s.crowd.map((u,j)=>{const g=[0,1,2].map(k=>s.got[j*3+k]),f=q=>q[0]+.25*q[1];return .35*(f(g[0])+f(g[1]))+.3*f(g[2])}),half=P.pop/2
   const best=s.crowd.map((u,j)=>j).sort((a,b)=>score[b]-score[a]).slice(0,half),w=best.map((_,r)=>Math.log(half+.5)-Math.log(r+1)),W=w.reduce((a,b)=>a+b,0),mid={},sd={}
   for(const k of learnKeys){mid[k]=best.reduce((a,j,r)=>a+w[r]/W*s.crowd[j][k],0);sd[k]=max(.05,.55*s.sd[k]+.45*sqrt(best.reduce((a,j,r)=>a+w[r]/W*(s.crowd[j][k]-s.m[k])**2,0)))}
   for(const k of learnKeys)s.m[k]=.25*s.m[k]+.75*mid[k]
   s.sd=sd;s.t++;s.crowd=null;s.got=[];camps().work=s;keepCamp();return
  }
  // The exam: your three latest matches, which he has not practised on. Before and after, the same seeds.
  const i=s.got.length,parts=P.exam/50
  if(i<parts*2){this.send({balls:s.late,n:50,seed:3e6+floor(i/2)*50,mind:i%2?asMind(s.m,s.tab):s.old});return}
  const mean=o=>s.got.filter((_,j)=>j%2===o).reduce((a,g)=>a+g[0],0)/parts,gain=mean(1)-mean(0),learned=gain>P.gain,h=mainHabit(s.all,[...s.early,...s.late]),b=camps()
  b.due={id:s.id,kind:h.k,learned,gain:+gain.toFixed(3),before:1,after:learned?clamp(1+round(gain/.06),2,5):1,mind:learned?{...asMind(s.m,s.all),kind:h.k}:null}
  b.work=null;this.state=null;keepCamp();this.stop();drawCampButton()
 },
 take(out){this.state.got.push(out);this.tick()}
}
const keepCamp=()=>store.set(campKey,camps())
function campAfterMatch(){
 if(day5)return
 const b=camps();b.since++;for(const m of board.his||[])b.met[m.id]=min(99,(b.met[m.id]||0)+1);keepCamp()
}
// From the other phone.
function takeCamp(o){
 if(!o||typeof o!=='object'||!o.men||typeof o.men!=='object')return
 const b=camps(),in01=v=>Number.isFinite(v)&&v>=0&&v<=1,men={}
 for(const [id,m] of Object.entries(o.men).slice(0,60))if(/^\w{1,24}$/.test(id)&&m?.mind&&['daring','patience','respect','form','keep'].every(k=>m.mind[k]>=0&&m.mind[k]<=6)&&in01(m.trust)&&in01(m.commit)&&ballNames.includes(m.kind)&&m.tab&&campTimes.every(c=>Array.isArray(m.tab[c])&&m.tab[c].length===5&&m.tab[c].every(in01)))men[id]={mind:m.mind,trust:m.trust,commit:m.commit,kind:m.kind,tab:m.tab}
 b.men=men;keepCamp()
}
// ---------- on the screen: one small button with a ring that fills. Gold: somebody has trained ----------
const netIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V4h16v17M4 4l16 17M20 4 4 21M4 12.5 12 4l8 8.5-8 8.5z"/></svg>'
const campButton=document.createElement('button');campButton.id='campGo'
function drawCampButton(){
 const b=camps(),go=!!b.due&&b.since>=campEvery,k=clamp(b.since/campEvery)
 campButton.className=go?'go':'';campButton.style.setProperty('--k',k);campButton.innerHTML=netIcon;campButton.hidden=!go&&!b.since
 campButton.setAttribute('aria-label',go?'Training camp: watch '+(manOf(b.due.id)?.name||''):'Training camp after '+max(1,campEvery-b.since)+' more matches')
}
function watchCamp(){
 const b=camps(),d=b.due;if(!d||b.since<campEvery||camp||paused||phase!=='choose'||board.done)return
 const m=manOf(d.id);b.due=null;b.since=0;b.last=d.id;if(!m){keepCamp();drawCampButton();return}
 if(d.learned)b.men[d.id]=d.mind
 keepCamp();sound('tap')
 startCamp(m,{...d,done(){// and now you meet him
  const t=teams.find(t=>t.id!==board.team&&t.men.includes(d.id));if(t&&playMode==='quick'){board.stage='rival';board.rival=t.id;board.hero=d.id;wearKits()}
  drawCampButton();showDraft()}})
}
campButton.onclick=()=>{if(campButton.classList.contains('go'))watchCamp();else{sound('tap');openSheet('<div class="campwait">'+netIcon+'<b>'+min(camps().since,campEvery)+' / '+campEvery+'</b><p>A rival batter trains against your bowling every '+campEvery+' matches.</p></div><button class="primary shut">OK</button>')}}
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
const campEyeIcon='<svg class="watch" viewBox="0 0 24 16" role="img" aria-label="he has studied you"><path d="M1 8Q12-4 23 8 12 20 1 8z"/><circle cx="12" cy="8" r="3.6"/></svg>',campMark=id=>campOf(id)?campEyeIcon:''
