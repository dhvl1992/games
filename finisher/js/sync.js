"use strict";
// ---------- carry the game between devices ----------
// Everything is saved on this device first. If you are logged in to MyBrain, it is also kept in your own
// database row (table game_saves), so another phone with the same login continues from the same point.
// Joining two devices never loses a ball: balls and results are combined by the time they happened.
const CLOUD={url:'https://yncbwqhytcxkqrlonkkk.supabase.co',key:'sb_publishable_Sf-aeTSLVtF1aR2-KUSWMA_ecVQidxd',login:'sb-yncbwqhytcxkqrlonkkk-auth-token',table:'game_saves',game:'finisher'};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let results=store.get('finisher.games',[]),savedAt=+store.get('finisher.at',0)||0,keepState='local',cloud=null,syncing=null;
if(!Array.isArray(results))results=[];
// Names people were given in the game: {id:{n:name,t:when}}. The newest one wins on every phone.
let given={};
const cleanName=v=>String(v??'').replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,12);
const cleanNames=o=>{const r={};for(const p of people){const e=o?.[p.id],n=cleanName(e?.n);if(n&&Number.isFinite(e.t))r[p.id]={n,t:e.t}}return r};
function useNames(o){for(const [id,e] of Object.entries(cleanNames(o)))if(!given[id]||e.t>given[id].t)given[id]=e;for(const p of people)if(given[p.id])p.name=given[p.id].n;store.set('finisher.names',given)}
useNames(store.get('finisher.names',{}));
function rename(id,name){
 name=cleanName(name);const p=people.find(q=>q.id===id);
 if(!name)return 'A name is needed.';if(people.some(q=>q!==p&&q.name.toLowerCase()===name.toLowerCase()))return name+' is already playing.';
 useNames({[id]:{n:name,t:Date.now()}});freshNames();return '';
}
// Put changed names on the players already chosen for this match.
function freshNames(){
 const by=Object.fromEntries(people.map(p=>[p.id,p.name]));for(const m of [striker,partner,...bench,...batters])if(m&&by[m.id])m.name=by[m.id];
 dressBatters();dressFielders();if(phase==='choose')choose();
}
// What each person did in one match: bat [runs, balls, out], bowl [balls, runs, wickets].
const cleanCard=c=>{const part=o=>{const r={};for(const p of people){const v=o?.[p.id];if(Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=0&&n<400))r[p.id]=v}return r};return {bat:part(c?.bat),bowl:part(c?.bowl)}};
function lifeStats(){
 const all=Object.fromEntries(people.map(p=>[p.id,{id:p.id,name:p.name,runs:0,faced:0,outs:0,best:0,balls:0,gave:0,wickets:0}]));
 for(const g of results){
  for(const [id,[r,b,o]] of Object.entries(g.c?.bat||{})){const s=all[id];if(s){s.runs+=r;s.faced+=b;s.outs+=o;s.best=max(s.best,r)}}
  for(const [id,[b,r,w]] of Object.entries(g.c?.bowl||{})){const s=all[id];if(s){s.balls+=b;s.gave+=r;s.wickets+=w}}
 }
 return Object.values(all);
}

let pack=()=>({v:1,at:savedAt,level,streak,balls:seenBalls,games:results,names:given,draft:packDiary()});
const goodBall=e=>e&&Number.isFinite(e.t)&&[[e.s,3],[e.l,4],[e.n,4],[e.p,3],[e.b,3],[e.o,6],[e.r,4]].every(([x,m])=>Number.isInteger(x)&&x>=0&&x<m);
const join=(a,b,limit)=>{const m=new Map();for(const e of [...a,...b])m.set(e.t,e);return [...m.values()].sort((p,q)=>p.t-q.t).slice(-limit)};
// Returns true when the other save held something new.
function takeIn(o){
 if(!o||o.v!==1||!Array.isArray(o.balls)||!Array.isArray(o.games))return false;
 const xp=takeDiary(o.draft);// first, so that a player added on the other phone is known here
 const balls=join(seenBalls,o.balls.filter(goodBall),500),games=join(results,o.games.filter(g=>g&&Number.isFinite(g.t)&&[0,.5,1].includes(g.r)).map(g=>g.c?{t:g.t,r:g.r,c:cleanCard(g.c)}:{t:g.t,r:g.r}),3000),before=JSON.stringify(given);
 const same=(a,b)=>a.length===b.length&&a.every((e,i)=>e.t===b[i].t),news=!same(balls,seenBalls)||!same(games,results);
 if(!same(balls,seenBalls)){relearn(balls);store.set(mindKey,seenBalls)}
 results=games;store.set('finisher.games',results);
 useNames(o.names);const renamed=before!==JSON.stringify(given);if(renamed)freshNames();
 let moved=false;
 if(+o.at>savedAt&&Number.isFinite(+o.level)){moved=level!==+o.level;level=clamp(+o.level,-20,24);streak=clamp(+o.streak||0,-50,50);savedAt=+o.at;store.set('finisher.level',level);store.set('finisher.streak',streak);store.set('finisher.at',savedAt)}
 // A fresh match that has not started should fit the newer difficulty.
 if(moved&&phase==='choose'&&!history.length)reset();
 return news||moved||renamed||xp;
}
// Saved on this phone at once. The account copy is made when the next match is about to start, or when you leave the game.
function keepResult(r,c){savedAt=Date.now();results.push({t:savedAt,r,c:cleanCard(c)});results=results.slice(-3000);store.set('finisher.games',results);store.set('finisher.at',savedAt)}

async function openCloud(){
 if(cloud)return cloud;
 if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='/mybrain/vendor/supabase.js';s.onload=ok;s.onerror=()=>no(new Error('library'));document.head.append(s)});
 return cloud=supabase.createClient(CLOUD.url,CLOUD.key,{auth:{autoRefreshToken:false}});
}
function sync(){return syncing||(syncing=run().catch(e=>{console.warn('[finisher] sync',e);keepState=/game_saves|PGRST205|42P01/.test((e.code||'')+(e.message||''))?'setup':'offline'}).finally(()=>{syncing=null;showKeep()}))}
async function run(){
 let login=null;try{login=localStorage.getItem(CLOUD.login)}catch{}
 if(!location.protocol.startsWith('http')){keepState='local';return}
 if(!login){keepState='login';return}
 const db=await openCloud(),{data:{session}}=await db.auth.getSession();
 if(!session){keepState='login';return}
 const got=await db.from(CLOUD.table).select('data').eq('game',CLOUD.game).maybeSingle();if(got.error)throw got.error;
 takeIn(got.data?.data);
 const mine=pack(),theirs=got.data?.data;
 if(!theirs||theirs.at!==mine.at||theirs.balls?.length!==mine.balls.length||theirs.balls?.at(-1)?.t!==mine.balls.at(-1)?.t||theirs.games?.length!==mine.games.length||JSON.stringify(cleanNames(theirs.names))!==JSON.stringify(cleanNames(mine.names))){
  const put=await db.from(CLOUD.table).upsert({user_id:session.user.id,game:CLOUD.game,data:mine,updated_at:new Date().toISOString()},{onConflict:'user_id,game'});if(put.error)throw put.error;
 }
 keepState='cloud';
}
// Coming back to the game: the other phone may have played meanwhile.
document.addEventListener('visibilitychange',()=>{if(phase==='end'||phase==='choose'&&!document.hidden)sync()});

const lifeTime=()=>{const n=r=>results.filter(g=>g.r===r).length;return results.length?'Won <b>'+n(1)+'</b>  Lost <b>'+n(0)+'</b>'+(n(.5)?'  Tied <b>'+n(.5)+'</b>':''):'No matches yet'};
function showKeep(){
 $('keepNote').innerHTML={cloud:'Saved to your account. Your other phone continues from here.',login:'Saved on this phone. <a href="/mybrain/">Log in to MyBrain</a> to continue on your other phone.',setup:'Saved on this phone. One-time setup is missing: see README.',offline:'Saved on this phone. No internet just now.',local:'Saved on this phone.'}[keepState];
}
// ---------- settings: people, their records, and saving ----------
function showPeople(){
 $('tally').innerHTML=lifeTime();
 const rate=(a,b,k)=>b?(a/b*k).toFixed(k===100?0:1):'–',list=lifeStats().sort((a,b)=>b.runs+b.wickets*20-a.runs-a.wickets*20);
 $('people').innerHTML='<tr><th>Name</th><th>Runs</th><th>SR</th><th>Wkts</th><th>Econ</th></tr>'+list.map(s=>'<tr><td><input data-id="'+s.id+'" value="'+s.name+'" maxlength="12" aria-label="Name" autocomplete="off" spellcheck="false"></td><td>'+s.runs+'</td><td>'+rate(s.runs,s.faced,100)+'</td><td>'+s.wickets+'</td><td>'+rate(s.gave,s.balls,6)+'</td></tr>').join('');
}
$('people').onchange=e=>{const id=e.target.dataset.id;if(!id)return;const wrong=rename(id,e.target.value);$('nameNote').textContent=wrong||'Renamed. Old records stay with the player.';e.target.value=people.find(p=>p.id===id).name};
$('people').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('gear').onclick=()=>{$('nameNote').textContent='Tap a name to change it.';showPeople();showKeep();$('setup').showModal();document.activeElement?.blur()};
$('setupDone').onclick=()=>$('setup').close();
$('keepNow').onclick=async()=>{$('keepNote').textContent='Saving…';await sync();showPeople();showKeep()};
$('keepSave').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(pack())],{type:'application/json'}));a.download='finisher-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('keepLoad').onclick=()=>$('keepFile').click();
$('keepFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;let ok=false;
 try{const o=JSON.parse(await f.text());ok=o?.v===1&&Array.isArray(o.balls)&&Array.isArray(o.games);if(ok)takeIn(o)}catch{}
 if(ok)await sync();showPeople();$('keepNote').textContent=ok?'Backup restored.':'That is not a Finisher backup file.';
};
