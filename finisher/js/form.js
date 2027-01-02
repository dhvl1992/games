"use strict"
// ---------- form: everybody's last five ----------
// A batter carries his last five scores, a bowler his last five figures. Yours are real. Men who did not meet you play on in the background:
// their next score is one they have really made in this game (js/form-data.js). A Test does not count: its scores are of another kind.
// Form is a nudge, not a verdict: he comes in a little surer or a little shakier, a bowler lands it a little better or worse.
const formKey='finisher.form.v1',lastFive=5
let formBook=null
const readBat=x=>({r:parseInt(x),out:!x.endsWith('*')}),readBowl=x=>{const [w,r]=x.split('/').map(Number);return {w,r}}
const goodScore=x=>/^\d{1,3}\*?$/.test(x),goodFigure=x=>/^\d{1,2}\/\d{1,3}$/.test(x)
// A man who is new here borrows from one who plays like him.
function madeBy(id,k){
 const own=madeScores[id]?.[k];if(own)return own.split(' ')
 const me=crew[id]||[],like=Object.keys(madeScores).find(o=>madeScores[o][k]&&crew[o]?.[1-k]===me[1-k])||'kamal'
 return madeScores[like][k].split(' ')
}
const nextMade=(id,k)=>{const l=madeBy(id,k);return l[pick(l.length)]}
function book(){
 if(!formBook){const o=store.get(formKey,null);formBook=o&&typeof o==='object'&&!Array.isArray(o)?o:{}}
 return formBook
}
const lastOf=id=>{const b=book();let m=b[id];if(!Array.isArray(m?.[0])||!Array.isArray(m?.[1])){m=b[id]=[0,1].map(k=>Array.from({length:lastFive},()=>nextMade(id,k)));store.set(formKey,b)}return m}
const addTo=(id,k,x)=>{const l=lastOf(id)[k];l.push(x);while(l.length>lastFive)l.shift()}
// -1 cold, 0 as usual, 1 hot. The last match counts most.
const fiveWeights=[.10,.14,.19,.25,.32]
function batForm(id){
 return clamp(1.5*lastOf(id)[0].reduce((s,x,i)=>{const {r,out}=readBat(x),v=clamp((r-19)/17,-1,1);return s+fiveWeights[i]*(out||v>0?v:v*.45)},0)+.08,-1,1)// a few not out is no failure
}
function bowlForm(id){
 return clamp(1.3*lastOf(id)[1].reduce((s,x,i)=>{const {w,r}=readBowl(x);return s+fiveWeights[i]*clamp(w*.7-.38-(r-9.5)/14,-1,1)},0),-1,1)
}
// He walks in with it. What happens in the middle counts for more, ball after ball (nerveAfter).
nerveOf=(old=>man=>{
 if(man.nerve!=null)return man.nerve
 old(man);if(drafting&&!day5&&crew[man.id])man.nerve=clamp(man.nerve+.11*batForm(man.id))
 return man.nerve
})(nerveOf)
// After your match: your men and theirs get what they made. About half of the others have played somewhere too.
function bookMatch(){
 if(day5)return
 const played=new Set(),idOf=name=>people.find(p=>p.name===name)?.id,log=card.log||[]
 const put=(id,k,x)=>{if(id&&crew[id]&&!played.has(id+k)){played.add(id+k);addTo(id,k,x)}}
 for(const m of log)put(idOf(m.name),0,min(m.r,999)+'')
 for(const m of [striker,partner])if(m&&!log.some(x=>x.name===m.name)&&(m.b||m.r))put(m.id,0,m.r+'*')
 for(const [id,[,r,w]] of Object.entries(card.bowl))put(id,1,w+'/'+r)
 for(const p of people)if(crew[p.id])for(const k of [0,1])if(!played.has(p.id+k)&&Math.random()<.5)addTo(p.id,k,nextMade(p.id,k))
 store.set(formKey,formBook)
}
// From the other phone: the newer one is right.
function takeForm(o){
 if(!o||typeof o!=='object')return
 const b=book();for(const [id,m] of Object.entries(o).slice(0,80))if(/^\w{1,24}$/.test(id)&&Array.isArray(m)&&Array.isArray(m[0])&&Array.isArray(m[1])&&m[0].length===lastFive&&m[1].length===lastFive&&m[0].every(goodScore)&&m[1].every(goodFigure))b[id]=[m[0].slice(),m[1].slice()]
 store.set(formKey,b)
}
// ---------- as on television: no numbers to study, only what you can see at a glance ----------
const batMood=x=>{const {r,out}=readBat(x);return r>=25?'hot':r<=7&&out?'cold':''},bowlMood=x=>{const {w,r}=readBowl(x);return w>=2||w&&r<9?'hot':!w&&r>12?'cold':''}
const fiveChips=(id,k)=>'<div class="five" role="img" aria-label="Last five: '+lastOf(id)[k].join(', ')+'">'+lastOf(id)[k].map(x=>'<i class="'+(k?bowlMood:batMood)(x)+'">'+x+'</i>').join('')+'</div>'
const formArrow=(id,k)=>{const f=(k?bowlForm:batForm)(id);return f>.38?'<u class="up" role="img" aria-label="in form"></u>':f<-.38?'<u class="dn" role="img" aria-label="out of form"></u>':''}
// The pitch as you see it when you bowl, he stands at the far end. Red: he hits it. Blue: bowl there.
const heatShades=['#1f6fe0','#3d8bef','#86b7ee','#c9ab78','#f0913f','#e5402c']
function heatPitch(m){
 const b=strengthOf({id:m.id,bats:m.bats}).body,at=y=>{const k=y/150;return [60-lerp(25,56,k),60+lerp(25,56,k)]},rows=[['yorker',8,32],['full',32,62],['good',62,102],['short',102,146]],w=campOf(m.id),spot=w&&rows.find(r=>r[0]===w.kind)// where he waits for you, if he has studied you
 return '<div class="heat"><svg viewBox="0 0 120 152" role="img" aria-label="'+rows.map(([k])=>k+' '+(b[k]>3?'strong':b[k]<3?'weak':'fair')).join(', ')+'">'
  +rows.map(([k,y,z])=>{const [a,c]=at(y),[d,e]=at(z-2);return '<path fill="'+heatShades[b[k]]+'" d="M'+a+' '+y+'H'+c+'L'+e+' '+(z-2)+'H'+d+'z"/>'}).join('')
  +(w&&spot?'<g class="eye" transform="translate(60 '+((spot[1]+spot[2])/2-1)+')"><path d="M-15 0Q0-12 15 0 0 12-15 0z"/><circle r="4.6"/></g>':'')+'<path stroke="#fffdf8" stroke-width="2.2" stroke-linecap="round" d="M55 1v11M60 1v11M65 1v11"/></svg>'
  +'<div>'+[['turn',kindIcon[0],'Spin'],['trick',slowIcon,'Slower']].map(([k,i,w])=>'<span style="--h:'+heatShades[b[k]]+'">'+i+w+(k==='trick'&&campOf(m.id)?.kind==='trick'?campEyeIcon:'')+'</span>').join('')+'<small><i style="background:'+heatShades[5]+'"></i>Strong</small><small><i style="background:'+heatShades[0]+'"></i>Weak</small></div></div>'
}
const slowIcon='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.6 2.4"/></svg>'
// A new man comes in: his name and his last five, for a moment.
const strap=document.createElement('div');strap.id='newman';document.body.append(strap);let strapTimer=0
function showNewMan(m){
 if(!drafting||day5||!crew[m.id]||m.type==='Tailender')return false
 strap.innerHTML='<b>'+m.name+formArrow(m.id,0)+campMark(m.id)+'</b>'+fiveChips(m.id,0);strap.className='on';clearTimeout(strapTimer);strapTimer=setTimeout(()=>strap.className='',2600)
 return true
}
