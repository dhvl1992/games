"use strict"
// ---------- test mode: open the game with ?test at the end of the address ----------
// The same ball again and again, no luck in it, and the real numbers beside it. Never seen in a normal match.
const testing=/[?&]test\b/.test(location.search)
if(testing){
 const box=document.createElement('div');box.id='lab'
 box.innerHTML='<button id="labSide">Side view: off</button><button id="labLuck">Luck: off</button><pre></pre>';document.body.append(box)
 let side=false,luck=false;const chanceOf=Math.random
 $('labSide').onclick=e=>{side=!side;e.target.textContent='Side view: '+(side?'on':'off')}
 $('labLuck').onclick=e=>{luck=!luck;e.target.textContent='Luck: '+(luck?'on':'off')}
 const plain=decide;decide=()=>{
  if(!luck){Math.random=()=>.5;shot.tap=shot.release-tapLead}
  let s;try{s=plain()}finally{Math.random=chanceOf}
  const f=s.fly,h=q=>(incomingPosition(s,q,new V()).y*100).toFixed(0)+' cm',atStumps=f.way.findIndex(p=>p[1]>=10.06)*fine
  box.lastChild.textContent=[
   'Release        '+(s.speed*3.6).toFixed(0)+' km/h','Before bounce  '+(f.before*3.6).toFixed(0)+' km/h','After bounce   '+(f.after*3.6).toFixed(0)+' km/h',
   s.toss?'Full toss':'Angle in / out '+f.steep.toFixed(0)+' / '+f.climb.toFixed(0)+' deg','Highest point  '+(f.tall*100).toFixed(0)+' cm','At the bat     '+h(s.incoming),'At the stumps  '+h(atStumps),
   'Hand to bat    '+s.incoming.toFixed(2)+' s','On the screen  '+(s.contact-s.release).toFixed(2)+' s',s.miss?'No bat':'Off the bat    '+(s.exitSpeed*3.6).toFixed(0)+' km/h',
   'Batter         '+s.type+', nerve '+round(nerveOf(striker)*100)+'%, trap '+round(s.trap.shock*100)+'%'].join('\n')
  return s
 }
 const seen=ballCam;ballCam=(t,s)=>side?[-13.5,1.15,.6,-PI*1.5,.55,portrait?.36:.62]:seen(t,s)
}
