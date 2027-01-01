"use strict"
// ---------- the scorecard: tap the score ----------
// The two who are in come from the game itself. Everybody who is out is written down when it happens, in card.log,
// which is saved with a Test. What happened before you came is one line: the game never knew those men.
const caughtBy=s=>{const p=s.fielder?.p,i=field.indexOf(p),now=bowlers[active]||bowlers[2];return p===bowler?'&':p===keeper?keeperMan?.name||'':i===0||i===1?bowlers.filter(b=>b!==now)[i]?.name||'':i===2?spareMan?.name||'':''}
const howOut=s=>{
 const b=current().who.name,c=s.wicket==='Caught'?caughtBy(s):''
 return {Bowled:'b '+b,LBW:'lbw b '+b,Stumped:'st '+(keeperMan?.name||'')+' b '+b,Caught:c==='&'?'c & b '+b:'c '+(c?c+' ':'')+'b '+b,'Run out':'run out'}[s.wicket]||s.wicket
}
settle=(old=>function(){
 const s=shot,fresh=s&&!s.scored,before=outs,how=fresh&&s.wicket?howOut(s):'',man=s?.dismissed||striker
 old()
 if(fresh&&outs>before)(card.log??=[]).push({name:man.name,r:man.r,b:man.b,how,at:score+'/'+outs})
 if(fresh&&s.wide)card.wides=(card.wides||0)+1
})(settle)
function scoreTable(){
 const e=x=>String(x).replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;'),row=(c,cls='')=>'<tr class="'+cls+'">'+c.map((x,i)=>(i?'<td>':'<th>')+x+(i?'</td>':'</th>')).join('')+'</tr>'
 const log=card.log||[],early=outs-log.length,inNow=outs<10?[striker,partner]:[partner],rate=(r,b)=>b?Math.round(100*r/b):'-'
 const bats=log.map(m=>row([e(m.name)+'<small>'+e(m.how)+'</small>',m.r,m.b,rate(m.r,m.b)])).join('')+inNow.filter(m=>m&&!log.some(x=>x.name===m.name)).map(m=>row([e(m.name)+'<small>not out</small>',m.r,m.b,rate(m.r,m.b)],'in')).join('')
 const who=(squad?.length?squad:attack.map(a=>a.who)).filter(Boolean),bowl=who.map(m=>{const [b=0,r=0,w=0]=card.bowl[m.id]||[];return row([e(m.name),floor(b/6)+(b%6?'.'+b%6:''),r,w,b?(6*r/b).toFixed(1):'-'])}).join('')
 return '<h1>'+e(battingSide())+' <em>'+score+'/'+outs+'</em></h1><table><tr><th>Batting</th><td>R</td><td>B</td><td>SR</td></tr>'+bats+(early>0?'<tr class="past"><th colspan="4">'+early+' out before you came</th></tr>':'')
  +'</table><table><tr><th>'+e(bowlingSide())+'</th><td>O</td><td>R</td><td>W</td><td>Econ</td></tr>'+bowl+'</table>'
}
if(typeof openSheet==='function'){
 const at=$('score');at.setAttribute('role','button');at.setAttribute('aria-label','Scorecard');at.tabIndex=0
 const open=()=>{if(phase!=='ready'||paused||mapOpen)return;sound('tap');openSheet('<div class="scorecard">'+scoreTable()+'</div><button class="primary shut">OK</button>')}
 at.addEventListener('click',open);at.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();open()}})
 // After the match it waits under the result.
 modal=(old=>function(done){old(done);if(done)$('details').insertAdjacentHTML('beforeend','<details class="scorecard"><summary>Scorecard</summary>'+scoreTable()+'</details>')})(modal)
}
