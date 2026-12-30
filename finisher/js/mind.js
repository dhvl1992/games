"use strict";
// ---------- the batters' memory of you ----------
// Same idea as Pentagon Duel: what do you do after your last two balls, after your last ball, and what is your favourite?
// Here several such tables watch you side by side, and the one that has been reading you best lately gets the most say.
// It only ever sees balls already bowled. The guess is made before you choose.
class Reader{
 constructor(K,field){this.K=K;this.f=field;this.views=[
  (h,n)=>h.length>1?[h.at(-2)[field],h.at(-1)[field]]:null,
  (h,n)=>h.length?[h.at(-1)[field]]:null,
  (h,n)=>h.length?[h.at(-1)[field],h.at(-1).r]:null,
  (h,n)=>h.length?[n.b,h.at(-1)[field]]:null,
  (h,n)=>h.length?[h.at(-1).l,h.at(-1).s]:null,
  (h,n)=>[n.b,n.o],
  ()=>[]
 ].map(key=>({key,rows:new Map(),score:0}))}
 odds(view,h,n){const k=view.key(h,n);if(!k)return null;const row=view.rows.get(k.join());if(!row)return null;
  const sum=row.reduce((a,b)=>a+b,0);if(sum<1.6)return null;return {p:row.map(v=>(v+.3)/(sum+.3*this.K)),sum}}
 guess(h,n){
  const p=Array(this.K).fill(.12/this.K);let W=.12;
  for(const v of this.views){const o=this.odds(v,h,n);if(!o)continue;const w=Math.exp(clamp(v.score,-4,4)*.9)*min(1,o.sum/5);W+=w;for(let i=0;i<this.K;i++)p[i]+=w*o.p[i]}
  for(let i=0;i<this.K;i++)p[i]/=W;
  const top=p.indexOf(max(...p));return {p,top,sure:clamp((p[top]-1/this.K)/(1-1/this.K))}
 }
 learn(h,n,x){
  for(const v of this.views){
   const o=this.odds(v,h,n);v.score=v.score*.95+(o?Math.log(o.p[x]*this.K)*.35:0);
   const k=v.key(h,n);if(!k)continue;const id=k.join(),row=v.rows.get(id)||Array(this.K).fill(0);
   for(let i=0;i<this.K;i++)row[i]*=.95;row[x]+=1;v.rows.set(id,row);// old habits fade, so a new trick works until he has seen it
  }
 }
}
const feetFor=[1,.65,-.35,-1],mindKey='finisher.mind.v1'
let seenBalls=[],readers,against,readScore
function newMind(){readers={s:new Reader(3,'s'),l:new Reader(4,'l'),p:new Reader(3,'p'),n:new Reader(4,'n')};against={s:[1,2],l:[1,2]};readScore={s:0,l:0,n:0}}
const paceBin=(speed,b)=>{const a=attack[b],k=(speed-a.low)/(a.high-a.low);return k<.35?0:k>.8?2:1}
const paceOf=(bin,b)=>[lerp(attack[b].low,attack[b].stock,.25),attack[b].stock,attack[b].high-1][bin]
// One ball: s movement, l length, n line, p pace, b bowler, o ball of the over, r result, u/d the body sign you were shown.
function study(e,keep=true){
 for(const k of ['s','l','p','n'])readers[k].learn(seenBalls,e,e[k]);
 if(e.u){const went=(e.s-1)*e.u<0;against.s=against.s.map(v=>v*.955);against.s[went?0:1]++}
 if(e.d){const went=feetFor[e.l]*e.d<0;against.l=against.l.map(v=>v*.955);against.l[went?0:1]++}
 if(!e.t)e.t=max(Date.now(),(seenBalls.at(-1)?.t||0)+1);// when it was bowled: lets two phones join their memories
 seenBalls.push(e);if(seenBalls.length>500)seenBalls.shift();
 if(keep)try{localStorage.setItem(mindKey,JSON.stringify(seenBalls))}catch{}
}
function loadMind(old){
 newMind();let all=[];
 try{all=JSON.parse(localStorage.getItem(mindKey)||'[]')}catch{}
 // First time: start from the matches already played on this phone.
 if(!Array.isArray(all)||!all.length)all=(old||[]).flat().filter(b=>b&&attack[b.bowler]).map((b,i)=>({t:i+1+Math.random(),s:b.swing+1,l:b.len,n:b.line,p:paceBin(b.speed,b.bowler),b:b.bowler,o:i%6,r:resultKind(b.result)}));
 relearn(all);
}
function relearn(all){
 newMind();seenBalls=[];for(const e of all)if(e&&e.s>=0&&e.s<3&&e.l>=0&&e.l<4&&e.n>=0&&e.n<4&&e.p>=0&&e.p<3)study(e,false);
}
// Where do you keep landing it? He looks at your last 18 balls, also those of the match before, and finds the spot where most of them fell.
// A ball with another movement, another pace or from another kind of bowler counts less. sure: 0 no pattern, 1 always the same place.
function habit(b){
 const h=seenBalls.slice(-18).filter(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)),n=h.length;if(n<4)return {x:0,L:0,sure:0}
 const age=h.map((e,i)=>.95**(n-1-i)*(e.b===b?1:.75)),all=age.reduce((a,v)=>a+v,0);let best=null
 for(const c of h){
  let sum=0,x=0,L=0
  h.forEach((e,i)=>{const w=age[i]*Math.exp(-(((e.x-c.x)/.15)**2)-((e.y-c.y)/1.1)**2)*(e.s===c.s?1:.85)*(e.p===c.p?1:.85);sum+=w;x+=w*e.x;L+=w*e.y})
  if(!best||sum>best.sum)best={sum,x:x/sum,L:L/sum}
 }
 return {x:best.x,L:best.L,sure:clamp((best.sum/all-.42)/.43)*clamp((n-2)/6)}
}
const resultKind=r=>r==='W'?3:r>=4?2:r>0?1:0
// What he is planning this ball. It is never written on screen: only his body shows it.
function readBatter(){
 const seen=readOver(history,striker),m=striker.mind,required=(target-score)/balls,now={b:active,o:history.length%6};
 const set=v=>abs(v)<.22?0:clamp(v)-clamp(-v),s={...seen},S=readers.s.guess(seenBalls,now),L=readers.l.guess(seenBalls,now),P=readers.p.guess(seenBalls,now),N=readers.n.guess(seenBalls,now);
 const trust=k=>Math.random()<clamp(.12+k*1.9+level*.012,.08,.88)*(level<0?max(.12,1+level/13):1);
 s.odds={s:S.p,l:L.p,p:P.p,sureS:S.sure,sureL:L.sure};s.guess={s:S.top,l:L.top,n:N.top};s.lineSure=N.sure;s.spot=habit(active);s.across=s.spot.sure*clamp((s.spot.x-.14)/.16);
 s.lean=trust(S.sure)?(S.top-1)*clamp(.5+S.sure*.8):set(m.lean+seen.lean*.25+bell()*1.05);
 s.depth=trust(L.sure)?set(feetFor[L.top]*clamp(.6+L.sure*.7)):set(m.depth+seen.depth*.2+bell()*1.05);
 s.pace=lerp(seen.pace,P.p.reduce((a,v,i)=>a+v*paceOf(i,active),0),.75);
 s.aggro=clamp(m.fire+(required-1.7)*.16+(6-outs)*.035+bell()*.5+.14*steady()+({Destroyer:.16,Anchor:-.12,Finisher:balls<=6?.2:0}[striker.type]||0));
 // A man who has lost his nerve either freezes or swings at everything.
 s.panic=nerveOf(striker)<.26&&Math.random()<.45;if(s.panic)s.aggro=Math.random()<.6?1:0;
 if(required<=1&&balls>1)s.aggro=min(s.aggro,.3);
 if(balls===1&&required>1)s.aggro=1;
 // A batter who has seen the same ball twice from this bowler sets himself for a third. That is your chance to change it.
 const spell=history.filter(b=>b.bowler===active&&b.name===striker.name).slice(-3),again=k=>spell.length>1&&spell.every(b=>b[k]===spell[0][k]),sure=spell.length===3;
 // This is learned from earlier deliveries only. A rise off the pitch
 // or a ball skidding on after this length can now defeat his first move.
 const heights=spell.filter(b=>Number.isFinite(b.height))
 if(heights.length>=2)s.expectedHeight=heights.reduce((sum,b)=>sum+b.height,0)/heights.length
 s.setup=false;
 if(again('swing')&&spell[0].swing){s.setup=true;s.lean=lerp(s.lean,spell[0].swing,sure?.93:.65)}
 if(again('len'))s.depth=lerp(s.depth,feetFor[spell[0].len],sure?.85:.58);
 // If you always bowl away from what his body says, he starts to show one thing and play another.
 const most=clamp(.24+level*.014,.10,.42),lie=q=>clamp((q[0]/(q[0]+q[1])-.42)/.42)*most;
 s.fake=0;s.real={lean:s.lean,depth:s.depth};
 if(s.lean&&Math.random()<lie(against.s)){s.real.lean=-s.lean;s.fake=1}
 if(s.depth&&Math.random()<lie(against.l)){s.real.depth=-s.depth;s.fake=1}
 // He makes up his mind to charge before the ball. His back foot can show it. One time in five he only pretends.
 s.rush=Math.random();s.itch=active===0&&s.aggro>.5&&s.rush<rushOdds(s,striker.type)*1.25;
 s.shown={lean:s.lean,depth:s.depth};s.beat=performance.now()%3400/1000;
 return s;
}
// Until the ball is let go he shows you very little. Then he moves for real.
function commit(k=1){if(stance)stance.open=k;if(stance?.real&&stance.fake){stance.lean=lerp(stance.shown.lean,stance.real.lean,k);stance.depth=lerp(stance.shown.depth,stance.real.depth,k)}}
// Between matches only: a win makes the next one a little tighter, a loss a little kinder. Streaks move it faster.
let streak=0
function adjust(won){streak=won?max(1,streak+1):min(-1,streak-1);level=clamp(level+(won?1:-1)*tune.step[min(3,abs(streak))-1],-30,24)}
const squeeze=()=>level>=0?1/(1+.065*level):1-.065*level
