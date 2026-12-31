"use strict"
// ---------- Test match: the last innings of the last day ----------
// They need too many runs, so they bat for time. You win only if you take the wickets left. Three outcomes: won, lost or drawn.
// The day has 60 overs. Full is all of it, Medium the last 30, Quick the last 15. Nothing is ever forced: leaves, edges and LBWs come out of physics.js.
const daySizes={
 quick:{name:'Quick',overs:15,down:6,need:[80,108],about:'15–20 min'},
 medium:{name:'Medium',overs:30,down:3,need:[135,172],about:'35 min'},
 full:{name:'Full',overs:60,down:0,need:[245,290],about:'1 hour or more'}
}
const dayKey='finisher.day5.v1',dayBook='finisher.day5.results'
// ---------- the fields ----------
const oneDayFields=fields.slice(),dayFields=[
 {name:'New ball',slips:3,at:[[106,17],[70,28],[26,30],[-26,30],[-66,28],[-140,60]]},
 {name:'All out attack',slips:4,at:[[106,16],[62,27],[-66,3.6],[-24,30],[-72,27]]},
 {name:'Balanced',slips:2,at:[[106,19],[74,28],[32,30],[-26,30],[-62,28],[-98,28],[-140,60]]},
 {name:'Straight',slips:1,at:[[84,28],[44,28],[16,32],[-16,32],[-44,27],[-66,3.8],[-90,27],[-138,58]]},
 {name:'Short ball',slips:2,at:[[82,28],[22,31],[-22,31],[-64,3.8],[-128,8],[-88,60],[-138,60]]},
 {name:'Save runs',slips:1,at:[[88,60],[60,30],[26,62],[-18,62],[-46,30],[-78,60],[-134,58],[122,50]]},
 {name:'Close in',slips:1,at:[[74,3.7],[-64,3.6],[-122,7.5],[58,27],[22,30],[-24,30],[-62,28],[-98,28]]},
 {name:'Spin',slips:1,at:[[-64,3.6],[80,27],[50,28],[20,31],[-18,64],[-44,28],[-74,60],[-112,28]]}
]
const useFields=list=>{fields.splice(0,fields.length,...list)}
// ---------- the grounds: every one plays its own way on the fifth day ----------
const dayGround=[[3,[0,3]],[0,[1,1,2]],[5,[0,1]],[2,[0,0]],[3,[3,0]],[0,[2,1]]]// [pitch, weathers]
const dayWear=()=>clamp((dayOvers-ceil5(balls/6))/60)// 0 when the innings begins, 1 at the end of the day
const ceil5=x=>Math.ceil(x-1e-9)
function wornPitch(){
 const p=pitches[surfaceType],w=.35+.65*dayWear()
 return {...p,uneven:p.uneven+.035*w,grip:p.grip*(1+.16*w),seam:p.seam*(1-.25*w),help:[p.help[0]+.07*w,p.help[1],p.help[2]]}
}
// The ball: swings while it is new, does little when it is soft, and goes the other way, late and quick, when it is old.
const ballAge=()=>dayOvers-oversLeft+history.length/6
const swingLeft=age=>age<18?lerp(1.22,.62,ease(clamp(age/18))):lerp(.62,1.12,ease(clamp((age-32)/12)))
const reversing=()=>ballAge()>38
// ---------- the bowlers ----------
const fitOf=m=>day5.fit[m.id]??1,tiredOf=()=>day5?1-fitOf(squad[manNo]||squad[0]):0
const costs=[.055,.085,.15]
craft=(old=>plan=>{
 const o=old(plan);if(!day5)return o
 const tired=clamp(1-fitOf(current().who)),age=ballAge(),close=field.filter(f=>hypot(f.base.x,f.base.z-9)<7).length,r={...o}
 if(active===2){r.mov*=swingLeft(age);if(reversing())r.bow=2.9}else if(active===1)r.mov*=lerp(1.1,.9,clamp(age/30))+.2*dayWear()
 r.pace-=9*tired;r.acc*=1+.7*tired
 // A man who has just walked in is the one to get. After forty balls he sees it like a football.
 // The same length again and again: he has it covered. Most of all the yorker.
 const last=history.slice(-12),same=last.length<6?0:clamp((last.filter(h=>h.len===plan.len).length/last.length-(plan.len?.55:.25))/.4);r.sees=(active?plan.len?1:.62:.45)*(1-(plan.len?.25:.85)*same)
 r.hard+=[-.28,.18,.17][active]-(plan.len?.05:.35)*same+day5.edge-.12*tired+.02*min(3,close)+(striker.b<10?.10:striker.b>45?-.05:0)
 return r
})(craft)
// ---------- the batters ----------
// wait: how often he lets a ball outside off go. push: how much he wants to score.
const temper={Anchor:{name:'The Wall',wait:.88,push:.07},Technician:{name:'Technician',wait:.74,push:.15},Finisher:{name:'Survivor',wait:.62,push:.18},Innovator:{name:'Counterattacker',wait:.50,push:.24},Destroyer:{name:'Counterattacker',wait:.44,push:.26},Tailender:{name:'Tailender',wait:.34,push:.12}}
const quietFor=()=>{let n=0;for(let i=history.length-1;i>=0;i--){const h=history[i];if(h.name!==striker.name)continue;if(h.result)break;n++}return n}
readBatter=(old=>function(){
 const s=old();if(!day5)return s
 const t=temper[striker.type]||temper.Technician,left=10-outs,need=target-score,rate=need/max(1,balls)*6,quick=t.push>.2
 let push=t.push
 if(rate<4.2&&left>3||rate<3)push+=.09// the runs are there: he looks for them
 if(balls<=60&&rate>5.5||left<=2&&rate>3.5)push-=.07// only the clock matters now
 push+=min(.22,max(0,quietFor()-7)*(quick?.022:.009))// you keep him quiet, and he gets itchy
 // Wickets have just gone down: heads down, no risks.
 const fell=history.slice(-36).filter(h=>h.result==='W').length;push-=.05*min(2,fell)
 const tail=partner.type==='Tailender'&&striker.type!=='Tailender',o=history.length%6
 if(tail&&o>=4)push+=.14// the set man wants the strike for the next over
 s.aggro=clamp(push-.045+bell()*.21+.10*steady(),balls>60?.15:.02,1)
 s.panic=s.panic&&(quick||striker.type==='Tailender')&&Math.random()<.4;if(s.panic)s.aggro=.8
 s.itch=s.itch&&s.aggro>.5;s.wait=min(.94,t.wait*(1-.35*clamp((.5-nerveOf(striker))/.4))*(1+.10*min(2,fell)))
 return s
})(readBatter)
// Beaten? He taps the pitch and starts again. It takes much more to break a man here.
shake=(old=>(man,by)=>old(man,day5&&by<0?by*.5:by))(shake)
// Nobody gives his wicket away for a run here. If the throw could be close, they do not go.
planReturn=(old=>function(s){
 old(s);if(!day5)return
 while(s.relay&&s.run>0&&s.relay.margin>-.45){s.run--;s.relay=null;s.attempts=0;if(!s.run)s.why='No run there';old(s)}
})(planReturn)
// Does he let it go? line: where he thinks it will pass him, off side plus.
function leavesIt(line,length,height,spin){
 const seen=line+bell()*.05,on=stance.aggro>.56?.1:stance.aggro>.2?.6:1
 if(length<(spin?3.2:2.6))return false
 const wide=smooth(.15,.34,seen),high=length>6.4&&height>.98&&seen>-.12?.45:0
 return seen<1.3&&Math.random()<stance.wait*on*max(wide,high)
}
const popUp=(fooled,spin,throat)=>clamp(.015+(spin?.30:.09)*fooled+.22*throat)
// ---------- your chance, and how big the moment is ----------
const perBall=1/25
chance=(old=>function(){
 if(!day5)return old()
 const w=10-outs,need=target-score;if(need<=0)return 0;if(w<=0)return 1;if(!balls)return 0
 const m=balls*perBall;let p=Math.exp(-m),sum=0;for(let k=0;k<w;k++){sum+=p;p*=m/(k+1)}
 return clamp((1-sum)*clamp(.25+need/max(1,balls*.45)))
})(chance)
heat=(old=>function(){
 if(!day5)return old()
 const w=10-outs,late=1-clamp(balls/150)
 return clamp((1-abs(2*chance()-1))*late*.8+(w===1?.34:w===2?.14:0)+(balls<=12?.16:0))
})(heat)
bigBall=(old=>function(){
 if(!day5)return old()
 const w=10-outs,once=k=>!day5.said[k]&&(day5.said[k]=1)
 if(thisOver(wasOut)===2)return ['Hat-trick ball',w+' to get']
 if(balls===1)return ['Last ball',w===1?'One wicket wins it':'']
 if(w===1&&once('nine'))return ['Last man in',oversWord(balls)+' left']
 if(balls===6&&w<3&&once('last'))return ['Last over',w===1?'One wicket wins it':w+' wickets to get']
 return null
})(bigBall)
const oversWord=b=>b%6?floor(b/6)+'.'+b%6+' overs':b/6+(b===6?' over':' overs')
// So near: the slips and the bowler throw up their arms, and then their hands go to their heads (the pose is in appeal.js).
dramaBall=(old=>function(s,t){
 old(s,t);if(!day5||s.rued||s.wicket||s.padHit||s.wide||s.run||s.leave||s.duck||t<s.contact+.12)return
 s.rued=true;if(!(s.miss&&nearStumps(s)||s.edge&&s.fielder?.p!==keeper))return
 ;[bowler,...field.filter(f=>f.slot||hypot(f.base.x,f.base.z-9)<9)].forEach((p,i)=>{if(p!==s.fielder?.p)p.appeal={from:.05*(i%4)-s.duration+.10,i:0,a:{big:true,call:.42-s.duration+.05*(i%3)}}})
})(dramaBall)
// ---------- the light: the sun goes down while you bowl ----------
const dayTimes=times.slice(0,2).map(t=>({...t}))
function dayLight(){
 const k=ease(clamp((dayOvers-balls/6-40)/18)),[a,b]=dayTimes,mix=(p,q)=>Array.isArray(p)?p.map((v,i)=>typeof v==='number'?lerp(v,q[i],k):mix(v,q[i])):typeof p==='number'?lerp(p,q,k):p[0]==='#'?'#'+C(p).lerp(C(q),k).getHexString():p
 dayTime=k>.5?1:0
 times[dayTime]=Object.fromEntries(Object.keys(a).map(n=>[n,n==='name'?[a,b][dayTime].name:mix(a[n],b[n])]));times[1-dayTime]={...dayTimes[1-dayTime]}
}
// ---------- twenty-two of the thirty ----------
const whites=(name,trim)=>({name,shirt:'#f3efe2',second:'#f3efe2',trim,pants:'#efeadb',stripe:'#efeadb',helm:trim,shoe:'#f4f2ec',pat:0,arm:0})
function dayTeams(){
 const you=people[0],mine=[abilities(you),...teamMen(teamOf(board.team)).filter(m=>m.id!==you.id)],his=teamMen(teamOf(board.rival)).filter(m=>m.id!==you.id),used=new Set([...mine,...his].map(m=>m.id))
 const rest=shuffled(people.filter(p=>crew[p.id]&&!used.has(p.id))).map(abilities)
 mine.splice(11);his.splice(11)
 // You need two quicks, a medium pacer and a spinner. The rest is luck.
 for(const [k,n] of [[2,2],[1,1],[0,1]])while(mine.length<11&&mine.filter(m=>m.kind===k).length<n){const i=rest.findIndex(m=>m.kind===k);if(i<0)break;mine.push(...rest.splice(i,1))}
 while(mine.length<11)mine.push(rest.shift());while(his.length<11)his.push(rest.shift())
 // Five of them bowl.
 const best=(k,n)=>mine.filter(m=>m.kind===k).sort((a,b)=>bowlWorth(b)-bowlWorth(a)).slice(0,n),five=[...best(2,2),...best(1,1),...best(0,1)]
 five.push(mine.filter(m=>!five.includes(m)).sort((a,b)=>bowlWorth(b,five)-bowlWorth(a,five))[0]);squad=five.sort((a,b)=>b.kind-a.kind)
 const others=mine.filter(m=>!five.includes(m));keeperMan=others[0];spareMan=others[1]
 const rank={solid:0,spin:1,pace:1,finisher:2,hitter:3},order=his.map(m=>[rank[m.bats]+Math.random()*.9,m]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 batters=order.map((m,i)=>{const b=batsAs[m.bats],p=positions[i];return i<7?{...m,...p,skill:min(1,b[1]+.02),power:b[2],type:b[3]}:{...m,...p,type:i<8?'Destroyer':'Tailender'}})
}
function startDay5(size){
 const z=daySizes[size];leaveDay5()
 day5={size,fit:{},figs:{},edge:.26,plan:{},said:{},prev:-1,last:-1,ask:true}
 oversLeft=z.overs;dayOvers=60;useFields(dayFields);loadDayField();Object.assign(wideOf,{off:1.22,leg:-1.0,high:2.15})
 do venue=pick(grounds.length);while(venue===day5venue);day5venue=venue
 const [pitch,sky]=dayGround[venue],blow=(weather=sky[pick(sky.length)])===2?5+Math.random()*3:.4;surfaceType=pitch
 {const side=Math.random()<.5?-1:1,a=(Math.random()-.5)*1.5;wind={x:side*cos(a)*blow,z:sin(a)*blow}}
 kits={bowl:whites('White navy','#1d3767'),bat:whites('White maroon','#7d1f33')}
 dayTeams();outs=z.down
 const need=z.need[0]+pick(z.need[1]-z.need[0]+1),gone=dayOvers-oversLeft
 score=opening=gone?round(gone*between(3.5,4.2)):0;target=score+need
 // One man has been there a long time. The other has just come.
 const order=batters.slice(),in7=order.splice(0,outs+2),setAt=outs?pick(outs===3?4:5):0,set=in7.splice(setAt,1)[0],fresh=in7.pop(),been=(m,b,rate)=>({...m,r:round(b*rate*between(.8,1.15)),b,...(b>30?{nerve:.80}:{})})
 ;[striker,partner]=outs?[been(set,round(gone*between(1.4,2.2)),.46),been(fresh,3+pick(14),.35)]:[been(set,0,0),been(fresh,0,0)];bench=order
 balls=oversLeft*6;history=[];deliveries=[];card={bat:{},bowl:{}};forgetReel();freeHit=false;faced='';shot=null;around=false;excite=0;tally=[];momentAt=-1;fieldPick=0
 beginDay5()
}
let day5venue=-1
function loadDayField(){try{const f=JSON.parse(localStorage.getItem('finisher.field5'));if(f&&f.slips>=0&&f.slips<5&&Array.isArray(f.at)&&f.at.length===9-f.slips&&f.at.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)))fields.push({name:'My field',slips:f.slips,at:f.at})}catch{}}
function beginDay5(){
 bowlers=[squad[0],squad[1],squad[2]];attack.forEach(a=>a.who=squad[0]);remaining=squad.map(()=>99);manNo=day5.last;active=history.length?(squad[manNo]||squad[0]).kind:-1;board.done=true;board.quick=false;board.cup=false
 document.body.classList.add('day5');dayLight();arrange();dressPitch();dressBatters();dressFielders();choose()
}
// Everything back as it was for the short matches.
function leaveDay5(){
 if(!day5)return
 day5=null;oversLeft=3;dayOvers=20;useFields(oneDayFields);Object.assign(wideOf,{off:.89,leg:-.80,high:1.95});times[0]=dayTimes[0];times[1]=dayTimes[1];document.body.classList.remove('day5','change')
}
reset=(old=>function(again){leaveDay5();old(again)})(reset)
// ---------- over by over: two men bowl in turns, and you change them when you like ----------
const nextMan=()=>{const i=day5.prev;return i>=0&&i!==day5.last&&fitOf(squad[i])>.22?i:-1}
choose=(old=>function(){
 if(!day5){old();return}
 const d=day5,over=history.length&&history.length%6===0&&d.counted!==history.length
 if(over){// the over is done: he is tired, the others have had a rest
  d.counted=history.length;d.prev=d.last;d.last=manNo
  squad.forEach((m,i)=>d.fit[m.id]=clamp(fitOf(m)+(i===manNo?-costs[m.kind]:.045)))
  dayLight();dressPitch()
 }
 manNo=d.last;old();document.body.classList.remove('change')
 const go=nextMan(),stop=d.ask||history.length%60===0||go<0;d.ask=false
 $('situation').innerHTML='<em>'+(10-outs)+'</em> wicket'+(outs===9?'':'s')+' in <em>'+floor(balls/6)+'</em> over'+(balls===6?'':'s')
 $('target').textContent=score+'/'+outs+'  ·  They need '+(target-score)
 if(stop)keepDay5();else pickBowler(go)
})(choose)
pickBowler=(old=>function(i){
 if(!day5){old(i);return}
 if(phase!=='choose'||paused||!squad[i]||i===day5.last)return
 const k=squad[i].kind;setDayField(k);old(i);if(phase==='choose')return
 setDayField(k);if(phase==='ready')arrange()
})(pickBowler)
// The field you chose for this kind of bowler stays. Until then it suits the ball he has in his hand.
function setDayField(k){
 const age=ballAge(),name=day5.plan[k]||(k===0?dayWear()>.4?'Close in':'Spin':k===1?'Balanced':age<16?'New ball':reversing()?'Straight':'Balanced'),i=fields.findIndex(f=>f.name===name);fieldPick=max(0,i)
}
useField=(old=>function(){const was=mapOpen;old();if(day5&&was)day5.plan[active]=fields[fieldPick].name})(useField);$('mapDone').onclick=()=>useField()
// Before the first ball of an over his name is a button.
next=(old=>function(){old();if(!day5)return;document.body.classList.toggle('change',history.length%6===0&&!feed.length);keepDay5()})(next)
$('bowler').addEventListener('click',e=>{
 if(!day5||!document.body.classList.contains('change')||phase!=='ready'||paused||mapOpen)return
 e.preventDefault();sound('tap');day5.ask=true;choose()
})
const figsOf=m=>{const d=deliveries.filter(q=>q.who===m.id),b=d.filter(q=>!q.wide&&!q.noBall).length;return floor(b/6)+(b%6?'.'+b%6:'')+'–'+d.reduce((a,q)=>a+q.runs,0)+'–'+d.filter(q=>q.wicket&&q.wicket!=='Run out').length}
showSpell=(old=>function(){
 if(!day5){old();return}
 const age=floor(ballAge()),drinks=history.length&&history.length%60===0
 draftBox.innerHTML='<div class="pickhead"><b>'+(history.length?'Who bowls?':'Who bowls first?')+'</b><span class="left">'+(drinks?'Drinks · ':'')+'Ball '+age+' overs old</span></div><div id="cards" class="five">'
  +squad.map((m,i)=>cardOf(m,i,i===day5.last?'rest':'','<span class="kind">'+kindIcon[m.kind]+'</span><span class="fit" role="img" aria-label="Fresh '+round(100*fitOf(m))+' percent"><i style="width:'+round(100*fitOf(m))+'%"></i></span>'+(history.length?'<span class="figs">'+figsOf(m)+'</span>':''))).join('')+'</div>'
})(showSpell)
// ---------- on the screen ----------
hud=(old=>function(){
 old();const gap=$('chase').childNodes[1];if(!day5){gap.textContent=' off ';return}
 $('need').textContent=10-outs;gap.textContent=(outs===9?' wkt in ':' wkts in ');$('left').textContent=floor(balls/6)+(balls%6?'.'+balls%6:'')
 $('batKit').innerHTML='';$('overs').textContent='needs '+max(0,target-score)
})(hud)
function showTest(){
 const b=board,saved=savedDay5(),r=store.get(dayBook,null)
 $('sides').innerHTML='<b>'+teamOf(b.team).name+'</b><i>v</i><b>'+teamOf(b.rival).name+'</b>'
 draftBox.innerHTML='<p class="plan">Last day. They bat for a draw. Get them all out.</p>'
  +(saved?'<button id="day5on" class="primary">Go on<small>'+daySizes[saved.day5.size].name+' · '+saved.score+'/'+saved.outs+' · '+oversWord(saved.balls)+' left</small></button>':'')
  +'<div class="sizes">'+Object.entries(daySizes).map(([k,z])=>'<button data-size="'+k+'"><b>'+z.name+'</b><span><em>'+(10-z.down)+'</em> wickets<br><em>'+z.overs+'</em> overs</span><small>'+z.about+'</small></button>').join('')+'</div>'
  +(r?'<p class="plan">Won '+r.w+'  ·  Drawn '+r.d+'  ·  Lost '+r.l+'</p>':'')
}
draftBox.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||paused||phase!=='choose'||board?.done||performance.now()-wentAt<400)return
 if(b.dataset.size){
  if(savedDay5()&&!b.dataset.sure){b.dataset.sure=1;b.querySelector('small').textContent='Ends the saved one. Tap again';b.classList.add('sure');return}
  wentAt=performance.now();sound('tap');dropDay5();startDay5(b.dataset.size)
 }else if(b.id==='day5on'){wentAt=performance.now();sound('tap');resumeDay5()}
})
// ---------- it saves itself before every ball ----------
const dayState=['score','outs','balls','target','opening','surfaceType','weather','venue','wind','kits','history','striker','partner','bench','batters','squad','keeperMan','spareMan','card','fieldPick','around']
const dayRead={score:()=>score,outs:()=>outs,balls:()=>balls,target:()=>target,opening:()=>opening,surfaceType:()=>surfaceType,weather:()=>weather,venue:()=>venue,wind:()=>wind,kits:()=>kits,history:()=>history,striker:()=>striker,partner:()=>partner,bench:()=>bench,batters:()=>batters,squad:()=>squad,keeperMan:()=>keeperMan,spareMan:()=>spareMan,card:()=>card,fieldPick:()=>fieldPick,around:()=>around}
function keepDay5(){
 if(!day5||!balls||outs>=10||score>=target)return
 const o={v:1,day5,manNo,teams:[board.team,board.rival]};for(const k of dayState)o[k]=dayRead[k]()
 const n=deliveries.length;o.deliveries=deliveries.map((d,i)=>i>n-13?d:{...d,path:[],field:null})
 store.set(dayKey,o)
}
const savedDay5=()=>{const o=store.get(dayKey,null);return o?.v===1&&daySizes[o.day5?.size]&&o.balls>0&&Array.isArray(o.squad)&&Array.isArray(o.history)?o:null},dropDay5=()=>store.set(dayKey,null)
function resumeDay5(){
 const o=savedDay5();if(!o){showDraft();return}
 leaveDay5();day5=o.day5;oversLeft=daySizes[day5.size].overs;dayOvers=60;useFields(dayFields);loadDayField();Object.assign(wideOf,{off:1.22,leg:-1.0,high:2.15});forgetReel()
 board.team=o.teams[0];board.rival=o.teams[1]
 ;({score,outs,balls,target,opening,surfaceType,weather,venue,wind,kits,history,striker,partner,bench,batters,squad,keeperMan,spareMan,card,fieldPick,around}=o)
 deliveries=o.deliveries;for(const d of deliveries)d.field||=copy(fields[0])
 freeHit=false;faced='';shot=null;excite=0;tally=[];momentAt=-1
 const mid=history.length%6,man=o.manNo;day5.ask=true;day5.said||={};beginDay5()
 if(mid&&man>=0){// in the middle of an over the same man goes on
  const last=day5.last;day5.last=-1;pickBowler(man);day5.last=last;around=!!o.around
  overStart=history.length-mid;const now=dayOvers-oversLeft+floor(history.length/6)+1;feed=deliveries.filter(d=>d.over===now).map(d=>d.noBall?'nb':d.wide?'wd':d.wicket?'W':d.runs)
  document.body.classList.remove('change');resetPlayers();resetCam();updateChoice();hud()
 }
}
// ---------- the end ----------
draftOver=(old=>function(){
 if(!day5){old();return}
 const how=wonIt()?'w':score>=target?'l':'d',r=store.get(dayBook,null)||{w:0,d:0,l:0},k={quick:1,medium:2,full:4}[day5.size],mine=diary.mine(),w=deliveries.filter(d=>d.wicket&&d.wicket!=='Run out').length
 r[how]++;store.set(dayBook,r);dropDay5()
 gained={was:diary.xp,list:[w&&[w+' wicket'+(w===1?'':'s'),w*pay.wicket],how==='w'?['Win',pay.win*(k+1)]:how==='d'?['Draw',pay.win*k/2]:['Played',pay.played]].filter(Boolean).map(x=>[x[0],round(x[1])])}
 mine.xp+=gained.list.reduce((s,x)=>s+x[1],0);mine.games++;diary.at=Date.now();diary.save()
})(draftOver)
function testRecord(){
 const rows=squad.map(m=>'<div><b>'+m.name+'</b><span>'+figsOf(m)+'</span></div>').join(''),r=store.get(dayBook,null)
 return '<div class="beats bowled"><h2>Bowling<span>overs – runs – wickets</span></h2>'+rows+(r?'<p>Tests: won '+r.w+', drawn '+r.d+', lost '+r.l+'</p>':'')+'</div>'
}
modal=(old=>function(done){
 old(done);if(!day5){return}
 if(done){$('redraft').hidden=true;$('again').hidden=true}
 else{
  $('again').hidden=false;$('again').textContent='Leave. Go on another day'
  const p=$('details').querySelector('p');if(p)p.innerHTML='<b>'+(10-outs)+' wicket'+(outs===9?'':'s')+' to get, '+oversWord(balls)+' left.</b> '+conditions()+'.'
 }
})(modal)
