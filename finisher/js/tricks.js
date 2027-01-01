"use strict"
// ---------- five balls for every bowler, and the nerve of the man facing them ----------
// The first three move left, straight, right (selection.swing). The other two are a kind of their own.
// Fast lives from pace and carry, medium from what the ball does off the pitch, spin from flight.
const extraBalls=[
 [{id:'top',name:'Top spin',full:'Top spinner'},{id:'flight',name:'Flighted',full:'Flighted ball'}],
 [{id:'cross',name:'Cross seam',full:'Cross-seam ball'},{id:'slower',name:'Slower',full:'Slower ball'}],
 [{id:'slower',name:'Slower',full:'Slower ball'},{id:'bouncer',name:'Bouncer',full:'Bouncer'}]
]
// Balls that only some men have (js/draft.js says who).
const ownBalls=[{id:'yorker',name:'Yorker',full:'Yorker'},{id:'slowbouncer',name:'Slow bouncer',full:'Slower bouncer'}]
// What is on the buttons now. In ?classic everybody has the same five; js/draft.js gives each man only his own.
let extrasNow=()=>extraBalls[active],mayBowl=w=>true,wristSpin=()=>false
const bothWays=id=>id==='flight'||id==='yorker'// these still swing or turn the way you chose
const shortKind=id=>id==='bouncer'||id==='slowbouncer'
// What this bowler does better or worse than others with this ball. In ?classic everyone is equal; js/draft.js gives each man his own.
// acc: spread of his aim   mov: swing, seam and spin   pace: km/h   hard: how hard he is to hit   tame: how much of a big hit gets through
const plainHand={acc:1,mov:1,pace:0,hard:0,tame:1}
let craft=plan=>plainHand
const extraOf=id=>[...extraBalls.flat(),...ownBalls].find(b=>b.id===id)||null
const spellTo=(n=3)=>history.filter(b=>b.bowler===active&&b.name===striker.name).slice(-n)
// pace: km/h more or less than chosen.   dip: air force from spin, down is plus (times speed squared).   top: how fast the skin turns forward, m/s.
// strange: how hard it is to pick.
function trickOf(plan){
 const id=plan.kind,quick=active===2
 const o={id,pace:0,bounce:0,dip:active?-.0004:.0012,top:active?-2.2:2.5,straight:false,more:1,strange:0,seen:0}
 if(!id)return o
 o.seen=spellTo(4).filter(b=>b.kind===id).length
 if(id==='top')Object.assign(o,{pace:-2,dip:.0046,top:6.2,bounce:.03,straight:true,strange:.24})// it drops on him, and then it climbs
 if(id==='flight')Object.assign(o,{pace:-10,dip:.0034,top:3.4,more:1.15,strange:.15})// come and get it
 if(id==='cross')Object.assign(o,{dip:0,top:0,bounce:(Math.random()<.5?-1:1)*between(.07,.13),straight:true,strange:.14})// lands on seam or on leather
 if(id==='slower')Object.assign(o,{pace:quick?-31:-20,dip:.0022,top:2,straight:true,strange:.12})// the same arm, but it never arrives
 if(id==='bouncer')Object.assign(o,{pace:3,bounce:.02,straight:true,strange:.04})
 if(id==='yorker')Object.assign(o,{pace:1,strange:.02})
 if(id==='slowbouncer')Object.assign(o,{pace:quick?-27:-17,bounce:.05,dip:.0012,top:1,straight:true,strange:.12})// he is through the pull before it is there
 o.strange*=1-.4*min(2,o.seen)// he has seen it already
 return o
}
// ---------- the set-up ----------
// How far this ball is from what he had made up his mind for. Nobody tells you; the word after the ball does.
function trapFor(plan,belief){
 const p=belief.odds;let shock=0,name=''
 if(p){
  const bits=(-Math.log(p.s[plan.swing+1]+.04)-1.07)*.8-Math.log(p.l[plan.len]+.04)-1.24+(-Math.log(p.p[paceBin(plan.speed,active)]+.04)-1.07)*.6
  shock=clamp(bits/3)*clamp(max(p.sureS,p.sureL)*1.5)
 }
 const h=spellTo(3),n=h.length,last=h.at(-1),run=test=>{let k=0;for(let i=n-1;i>=0&&test(h[i]);i--)k++;return k}
 const try1=(k,line,most=1)=>{const v=most*(k>=3?.95:k===2?.72:k===1?.30:0);if(v>shock){shock=v;name=line}}
 if(n){
  if(plan.len<=0)try1(run(b=>b.len===3),'Back, back, and then the toes')
  else if(plan.len===3)try1(run(b=>b.len<=1),'He was coming forward. It came at his throat')
  if(['slower','slowbouncer'].includes(plan.kind))try1(run(b=>!['slower','slowbouncer'].includes(b.kind)&&b.speed>=attack[active].stock-4),'He was ready for pace. It never came')
  if(last.swing&&plan.swing!==last.swing&&!plan.kind)try1(run(b=>b.swing===last.swing),plan.swing?'He played for the other way':'He played for turn that never came',.8)
 }
 return {shock,name}
}
// ---------- kinds of batters ----------
const batKinds={
 Anchor:{line:'takes no risks'},// few edges, but a rising rate hurts him
 Technician:{line:'waits for his ball'},// clean timing; a change of length is what undoes him
 Destroyer:{line:'hits anything loose'},// makes up his mind early
 Innovator:{line:'plays all round the ground'},
 Finisher:{line:'loves the last over'},// dislikes it wide
 Tailender:{line:'swings and hopes'}
}
// ---------- nerve: 1 he feels unbeatable, 0 he only wants to get away from you ----------
function nerveOf(man){return man.nerve??=clamp(.42+.20*man.skill+(man.b>10?.07:0)+(Math.random()-.5)*.10)}
// A good player still gets something on it: his hands follow the ball, some days better than others.
const hands=()=>between([.22,.18,.52][active],1)// against pace there is no time for that
const steady=()=>clamp((nerveOf(striker)-.55)*2.2,-1,1)
function shake(man,by){if(man&&man.skill!=null)man.nerve=clamp(nerveOf(man)+by,.06,.97)}
function nerveAfter(s,man){
 if(s.wide)return shake(man,.02)
 if(s.wicket)return shake(partner,-.08)
 if(s.edge)return shake(man,-.065)
 if(s.run>=4)return shake(man,s.run===6?.10:.07)
 if(s.leave)return
 if(s.duck)return shake(man,-.08)
 if(s.miss)return shake(man,nearStumps(s)?-.15:-.12)
 if(abs(s.offset)>.16)return shake(man,-.07)
 shake(man,s.run?.02:s.intent.power===0&&balls>6?.005:-.035)
}
