"use strict";
// ---------- every ball remembered: what you tried, what he did, why it worked ----------
let deliveries=[],startState=null,reading=0,wheel=false
const shotColour=d=>d.wicket?'#ff6b61':d.runs>=4?'#ffd25e':d.runs?'#8fe3ff':'#ffffff'
const sign=d=>d.noBall?'nb':d.wide?'wd':d.wicket?'W':d.runs||'•'
const verdict=d=>d.noBall?'No ball':d.wide?'Wide':d.wicket||['Dot ball','Single','Two','','Four','','Six'][d.runs]
// One line after the ball, only when your plan or his reading decided it. Never before the ball.
function tactic(s){
 if(s.wicket==='Run out')return ['Quick return',1]
 const last=deliveries.filter(d=>d.id===striker.id&&d.who===current().who.id).slice(-2),mine=s.plan.swing,good=s.wicket||!s.run&&!s.wide,g=stance.guess
 const same=last.length===2&&last.every(d=>d.swing===mine&&d.len===s.plan.len)
 if(s.wicket==='Bowled'&&!s.miss)return ['Deflected off the bat',1]
 const id=s.trick?.id
 if(good&&s.trap?.name&&s.trap.shock>=.7&&(s.wicket||s.miss||s.edge||s.mistimed))return [s.trap.name,3]
 if(good&&id&&(s.wicket||s.miss||s.edge)&&id!=='bouncer')return [{top:'It dropped, and then it climbed',flight:'He came for it',cross:'Off the seam. Who knows where',slower:'He was through the shot too soon'}[id],2]
 if(s.run>=4&&id&&s.trick.seen>1)return ['Too many of those. He knew it',-1]
 if(s.wicket&&stance.panic)return ['His nerve was gone',3]
 if(s.run>=4&&s.bad>.35)return [s.toss?'A full toss. Thank you very much':Math.abs(s.late)>60?'You missed your release':s.length<4.2?'Right in his hitting arc':'Short and wide. Gone',-1]
 if(good){
  if(stance.setup&&stance.real.lean*mine<-.3)return ['You set him up',3]
  if(last.length===2&&last.every(d=>d.len===last[0].len)&&s.plan.len!==last[0].len&&stance.real.depth*feetFor[s.plan.len]<-.2)return ['The change of length beat him',3]
  if(stance.real.lean*mine<-.42)return ['He was moving the wrong way',2]
  if(stance.real.depth*feetFor[s.plan.len]<-.2)return [stance.real.depth<0?'He was stuck on the back foot':'He was too far forward',2]
 }
 if(s.run>=4){
  if(same)return ['Three the same. He was waiting',-1]
  if(g.s===mine+1&&g.l===s.plan.len)return ['He read that one',-1]
 }
 return null
}
function recordBall(s,note){
 const end=s.path.at(-1),r=v=>+v.toFixed(2),n=40
 deliveries.push({over:dayOvers+1-oversLeft+floor(history.length/6),ball:history.length%6+1,id:striker.id,man:striker.name,bat:striker.bat,who:current().who.id,bowler:current().who.name,
  kind:s.trick?.id?extraOf(s.trick.id).full:swingName(batSide()*s.plan.swing),swing:s.plan.swing,len:s.plan.len,length:s.toss?'Full toss':lengths[lenOf(s.length)],speed:round(s.speed*3.6),around:!!s.plan.around,late:!s.didTap?'No tap':s.perfect?'Perfect release':Math.abs(round(s.late))+' ms '+(s.late<0?'early':'late'),
  rpm:round(s.rpm),movement:r(s.curve*s.side),seam:r(s.turn*s.side),contact:s.padHit?'Pad':s.miss?'No bat':s.edge?'Edge':abs(s.offset)>.16?'Off centre':'Blade',
  aim:[r(selection.x),r(8.6-selection.L)],pitch:s.toss?null:[r(batSide()*s.pitch.x),r(s.pitch.z)],path:Array.from({length:n},(_,i)=>{const v=incomingPosition(s,s.incoming*i/(n-1),new V());return [r(batSide()*v.x),r(v.z)]}).concat(s.wicket==='Bowled'?s.path.slice(1).map(v=>[r(batSide()*v.x),r(v.z)]):[]),
  end:[r(batSide()*end.x),r(end.z)],hit:!s.miss,runs:s.run+(s.noBall?1:0),wicket:s.wicket,wide:s.wide,noBall:!!s.noBall,why:s.why,note:note?.[0]||'',worth:(s.wicket?10:s.run||s.wide?0:1)+(note?.[1]>0?note[1]*2:0)+(s.wicket==='Bowled'?3:0)+(!s.run&&s.miss&&!s.wide?1:0)+(s.perfect?1:0),field:copy(fields[fieldPick])})
}
const bead=(d,on)=>'<button class="bead" data-ball="'+deliveries.indexOf(d)+'" aria-label="'+verdict(d)+'" aria-pressed="'+!!on+'" style="--c:'+shotColour(d)+'">'+sign(d)+'</button>'
function overRows(current=null){
 return [...new Set(deliveries.map(d=>d.over))].map(o=>{const log=deliveries.filter(d=>d.over===o),runs=log.reduce((a,d)=>a+d.runs,0),w=log.filter(d=>d.wicket).length;return '<div class="ballrow"><span>'+o+'  '+log[0].bowler+'</span><em>'+runs+(w?' for '+w:'')+'</em><div>'+log.map(d=>bead(d,d===current)).join('')+'</div></div>'}).join('')
}
function openBook(i){if(!deliveries.length)return;wheel=false;showBook(i);if(!$('book').open)$('book').showModal()}
function showBook(i){
 reading=i;const d=deliveries[i]
 $('bookHead').innerHTML='<b style="color:'+shotColour(d)+'">'+verdict(d)+'</b><span>'+d.bowler+' to '+d.man+'</span>'
 $('chart').innerHTML=wheel?wheelSVG(d):pathSVG(d)
 $('seePath').setAttribute('aria-pressed',!wheel);$('seeWheel').setAttribute('aria-pressed',wheel)
 $('bookText').innerHTML='<p>'+[d.length,d.kind,d.speed+' km/h',d.around?'around the wicket':''].filter(Boolean).join(' · ')+'</p><p>'+[d.why,d.late].filter(Boolean).join('. ')+'.</p>'+'<p>'+d.contact+' · '+d.rpm+' rpm · '+Math.abs(round(d.movement*100))+' cm in air'+(d.pitch?' · '+Math.abs(round(d.seam*100))+' cm off pitch':'')+'</p>'+(d.note?'<p class="note">'+d.note+'</p>':'')
 $('bookBalls').innerHTML=overRows(d)
}
// The ball from above, bowler at the bottom. Sideways is drawn bigger than life so that swing can be seen.
function pathSVG(d){
 const m=d.bat,p=(x,z)=>[(150-m*x*62).toFixed(1),(206-(z+9.4)*9.6).toFixed(1)],line=q=>q.path.map(([x,z])=>p(x,z).join()).join(' ')
 const i=deliveries.indexOf(d),before=deliveries.slice(0,i).reverse().find(q=>q.id===d.id&&q.who===d.who),[ax,ay]=p(...d.aim),crease=z=>'<path d="M56 '+p(0,z)[1]+'H244"/>'
 return '<rect x="56" y="4" width="188" height="208" rx="4" fill="#b89b6c" stroke="none"/><g stroke="#fffd" stroke-width="1.6">'+crease(10.06)+crease(8.84)+crease(-8.84)+'</g><g stroke="#ffd79a" stroke-width="4">'+[-.11,0,.11].map(x=>'<path d="M'+p(x,10.06).join(' ')+'v-9"/>').join('')+'</g>'
 +(before?'<polyline points="'+line(before)+'" stroke="#12333d" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 5"/>':'')
 +'<polyline points="'+line(d)+'" stroke="#b3121f" stroke-width="3.4"/><circle cx="'+ax+'" cy="'+ay+'" r="9" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>'
 +(d.pitch?'<circle cx="'+p(...d.pitch)[0]+'" cy="'+p(...d.pitch)[1]+'" r="4.5" fill="#fff" stroke="#b3121f" stroke-width="2"/>':'')
 +'<g fill="#fff" stroke="none" font-family="Bar" font-size="13"><text x="250" y="'+ay+'">Aim</text><path d="M246 '+(ay-4)+'L'+(+ax+11)+' '+ay+'" stroke="#fff8" stroke-width="1"/>'+(before?'<text x="6" y="192">Dotted</text><text x="6" y="207">'+(before.over-1)+'.'+before.ball+'</text>':'')+'</g>'
}
function wheelSVG(d){
 const m=d.bat,S=1.48,p=(x,z)=>[(150-m*x*S).toFixed(1),(108-z*S).toFixed(1)],[bx,by]=p(0,9)
 return '<circle cx="150" cy="108" r="102" fill="#5f8050" stroke="#fffc" stroke-width="1.6"/><circle cx="150" cy="108" r="41" stroke="#fff6" stroke-dasharray="3 4"/><rect x="147.5" y="93" width="5" height="30" fill="#d9c08e" stroke="none"/>'
 +menOf(d.field).map(q=>'<circle cx="'+p(...q)[0]+'" cy="'+p(...q)[1]+'" r="3.4" fill="#10151c" stroke="#fffb" stroke-width="1"/>').join('')
 +deliveries.filter(q=>q.id===d.id&&q.hit).sort((a,b)=>(a===d)-(b===d)).map(q=>{const [x,y]=p(...q.end);return '<path d="M'+bx+' '+by+'L'+x+' '+y+'" stroke="'+shotColour(q)+'" stroke-width="'+(q===d?3.6:1.8)+'" opacity="'+(q===d?1:.45)+'"/>'}).join('')+(d.hit?'':'<text x="150" y="172" text-anchor="middle" fill="#fff" stroke="none" font-family="Bar" font-size="14">No bat on this ball</text>')
}
$('seePath').onclick=()=>{wheel=false;showBook(reading)};$('seeWheel').onclick=()=>{wheel=true;showBook(reading)};$('bookDone').onclick=()=>$('book').close()
for(const id of ['bookBalls','details'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-ball]');if(b)openBook(+b.dataset.ball)})
const bestBall=()=>{let k=-1,w=3;deliveries.forEach((d,i)=>{if(d.worth>=w){w=d.worth;k=i}});return k}
// The same match again: same players, shirts, pitch, weather and target.
function rememberStart(){startState=copy({striker,partner,bench,batters,bowlers,keeperMan,spareMan,kits,surfaceType,weather,dayTime,venue,wind,opening,target,outs})}
function restoreStart(){
 const s=copy(startState);({striker,partner,bench,batters,bowlers,keeperMan,spareMan,kits,surfaceType,weather,dayTime,venue,wind,opening,target,outs}=s)
 score=opening;attack.forEach((a,i)=>a.who=bowlers[i])
}
