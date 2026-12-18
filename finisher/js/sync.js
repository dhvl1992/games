"use strict";
// ---------- carry the game between devices ----------
// Everything is saved on this device first. If you are logged in to MyBrain, it is also kept in your own
// database row (table game_saves), so another phone with the same login continues from the same point.
// Joining two devices never loses a ball: balls and results are combined by the time they happened.
const CLOUD={url:'https://yncbwqhytcxkqrlonkkk.supabase.co',key:'sb_publishable_Sf-aeTSLVtF1aR2-KUSWMA_ecVQidxd',login:'sb-yncbwqhytcxkqrlonkkk-auth-token',table:'game_saves',game:'finisher'};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let results=store.get('finisher.games',[]),savedAt=+store.get('finisher.at',0)||0,keepState='local',cloud=null,syncing=null;
if(!Array.isArray(results))results=[];

const pack=()=>({v:1,at:savedAt,level,streak,balls:seenBalls,games:results});
const goodBall=e=>e&&Number.isFinite(e.t)&&[[e.s,3],[e.l,4],[e.n,4],[e.p,3],[e.b,3],[e.o,6],[e.r,4]].every(([x,m])=>Number.isInteger(x)&&x>=0&&x<m);
const join=(a,b,limit)=>{const m=new Map();for(const e of [...a,...b])m.set(e.t,e);return [...m.values()].sort((p,q)=>p.t-q.t).slice(-limit)};
// Returns true when the other save held something new.
function takeIn(o){
 if(!o||o.v!==1||!Array.isArray(o.balls)||!Array.isArray(o.games))return false;
 const balls=join(seenBalls,o.balls.filter(goodBall),500),games=join(results,o.games.filter(g=>g&&Number.isFinite(g.t)&&[0,.5,1].includes(g.r)),1000);
 const same=(a,b)=>a.length===b.length&&a.every((e,i)=>e.t===b[i].t),news=!same(balls,seenBalls)||!same(games,results);
 if(!same(balls,seenBalls)){relearn(balls);store.set(mindKey,seenBalls)}
 results=games;store.set('finisher.games',results);
 let moved=false;
 if(+o.at>savedAt&&Number.isFinite(+o.level)){moved=level!==+o.level;level=clamp(+o.level,-20,24);streak=clamp(+o.streak||0,-50,50);savedAt=+o.at;store.set('finisher.level',level);store.set('finisher.streak',streak);store.set('finisher.at',savedAt)}
 // A fresh match that has not started should fit the newer difficulty.
 if(moved&&phase==='choose'&&!history.length)reset();
 return news||moved;
}
function keepResult(r){savedAt=Date.now();results.push({t:savedAt,r});results=results.slice(-1000);store.set('finisher.games',results);store.set('finisher.at',savedAt);setTimeout(sync,0)}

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
 if(!theirs||theirs.at!==mine.at||theirs.balls?.length!==mine.balls.length||theirs.balls?.at(-1)?.t!==mine.balls.at(-1)?.t||theirs.games?.length!==mine.games.length){
  const put=await db.from(CLOUD.table).upsert({user_id:session.user.id,game:CLOUD.game,data:mine,updated_at:new Date().toISOString()},{onConflict:'user_id,game'});if(put.error)throw put.error;
 }
 keepState='cloud';
}
// Coming back to the game: the other phone may have played meanwhile.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(phase==='choose'||phase==='end'))sync()});

function lifeTime(){const n=r=>results.filter(g=>g.r===r).length;return results.length?'Won <b>'+n(1)+'</b> · Lost <b>'+n(0)+'</b>'+(n(.5)?' · Tied <b>'+n(.5)+'</b>':''):''}
function showKeep(){
 $('tally').innerHTML=lifeTime();
 $('keepNote').innerHTML={cloud:'Saved to your account. Continues on your other phone.',login:'Saved on this phone. <a href="/mybrain/">Log in to MyBrain</a> to continue on your other phone.',setup:'Saved on this phone. One-time setup is missing: see README.',offline:'Saved on this phone. Will sync when you are online.',local:'Saved on this phone.'}[keepState];
}
$('keepSave').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(pack())],{type:'application/json'}));a.download='finisher-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('keepLoad').onclick=()=>$('keepFile').click();
$('keepFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;let ok=false;
 try{const o=JSON.parse(await f.text());ok=o?.v===1&&Array.isArray(o.balls)&&Array.isArray(o.games);if(ok)takeIn(o)}catch{}
 if(ok)await sync();$('tally').innerHTML=lifeTime();$('keepNote').textContent=ok?'Backup restored.':'That is not a Finisher backup file.';
};
