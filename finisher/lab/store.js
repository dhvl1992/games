"use strict"
// ---------- your moves: first on this phone, then in your account ----------
// A move: {id, who, action, name, data:{line,tune,d}, live, t: when it was changed, up: which change the account has, gone: deleted}
// d is the only part the game reads (js/moves-live.js). Table: supabase-game-actions.sql
const CLOUD={url:'https://yncbwqhytcxkqrlonkkk.supabase.co',key:'sb_publishable_Sf-aeTSLVtF1aR2-KUSWMA_ecVQidxd',login:'sb-yncbwqhytcxkqrlonkkk-auth-token',table:'game_actions',game:'finisher'}
const shelf={
 list:[],dropped:new Set(),state:'local',busy:null,again:false,note(){},
 read(){try{const l=JSON.parse(localStorage.getItem('finisher.lab'));this.list=Array.isArray(l)?l.filter(m=>m&&m.id&&m.data):[]}catch{this.list=[]}},
 write(){try{localStorage.setItem('finisher.lab',JSON.stringify(this.list));return true}catch{return false}},
 of(who,action){return this.list.filter(m=>m.who===who&&m.action===action&&!m.gone).sort((a,b)=>a.made-b.made)},
 put(m){m.t=Date.now();const i=this.list.findIndex(x=>x.id===m.id);if(i<0)this.list.push(m);else this.list[i]=m;const ok=this.write();this.sync();return ok},
 drop(id){const m=this.list.find(x=>x.id===id);if(!m)return;m.gone=true;m.live=false;this.put(m)},
 sync(){if(this.busy){this.again=true;return this.busy}return this.busy=this.run().catch(e=>{console.warn('[lab]',e);const x=(e.code||'')+(e.message||'');this.state=/42P01|PGRST205|schema cache/.test(x)?'setup':/42501|row-level/.test(x)?'guest':'offline'}).finally(()=>{this.busy=null;this.note();if(this.again){this.again=false;this.sync()}})},
 async run(){
  let login=null;try{login=localStorage.getItem(CLOUD.login)}catch{}
  if(!login){this.state='login';return}
  if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='/mybrain/vendor/supabase.js';s.onload=ok;s.onerror=()=>no(Error('library'));document.head.append(s)})
  const db=this.db??=supabase.createClient(CLOUD.url,CLOUD.key,{auth:{autoRefreshToken:false}}),{data:{session}}=await db.auth.getSession();if(!session){this.state='login';return}
  const table=()=>db.from(CLOUD.table),must=r=>{if(r.error)throw r.error;return r.data}
  const theirs=must(await table().select('id,who,action,name,data,live,created_at').eq('game',CLOUD.game).eq('user_id',session.user.id)),seen=new Map(theirs.map(m=>[m.id,m]))
  for(const m of [...this.list]){
   const o=seen.get(m.id)
   if(m.gone){if(o)must(await table().delete().eq('id',m.id));this.dropped.add(m.id);this.list=this.list.filter(x=>x!==m);continue}
   if(!o&&m.up){this.list=this.list.filter(x=>x!==m);continue}// deleted on the other phone
   if(m.up!==m.t&&!(o&&o.data.t>m.t)){const t=m.t;must(await table().upsert({id:m.id,user_id:session.user.id,game:CLOUD.game,who:m.who,action:m.action,name:m.name,data:{...m.data,t},live:!!m.live}));m.up=t}
  }
  for(const o of theirs){// new or newer from the other phone
   const m=this.list.find(x=>x.id===o.id),t=+o.data?.t||0;if(!o.data||m&&m.t>=t||!m&&this.dropped.has(o.id))continue
   const {t:_,...data}=o.data,n={id:o.id,who:o.who,action:o.action,name:o.name,data,live:o.live,made:Date.parse(o.created_at),t,up:t};if(m)Object.assign(m,n);else this.list.push(n)
  }
  this.write();this.state='cloud'
 },
 words(){return {cloud:'Saved in your account',login:'Saved on this phone. Log in to MyBrain to keep it in your account',setup:'Saved on this phone. Run supabase-game-actions.sql once',guest:'Saved on this phone. This login may not edit',offline:'Saved on this phone. No internet just now',local:'Saved on this phone'}[this.state]}
}
shelf.read()
