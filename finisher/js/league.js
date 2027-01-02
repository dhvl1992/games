// ---------- the league: your team meets every other team once, the best four play the semi-finals, then the final ----------
// Two points for a win, one for a tie. Level on points: the better run difference, then the match between the two.
// The other teams' matches are not made up: `played` holds 40 results for each pair, played out by the game itself with the same
// rules (tests/teams.js), one letter each. The league takes one of them by chance. Kept on this phone.
const marginABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'// Z is a tie: letters before it, the bowling side lost; after it, won
const marginLetter=n=>marginABC[clamp(n,-25,25)+25]
// By how much the bowling side won, in runs. A chase that ended early counts about the runs still possible.
const marginOf=()=>score<target-1?target-1-score:score===target-1?0:-1-round(balls*1.5)
const played={// bowling team_batting team
 jigri_nirma:'VZhTSeTWVMldWqVjeVWVajZWhQlZNTVcskVasKYl',
 jigri_anytime:'WkWpaYVZcSdYqdiTehYgTMYNfPacVbSVWQYPTVWT',
 jigri_desad:'mQcYWrjWVQbWnjTVVdieJVSSTanabYQVefSjPiWQ',
 jigri_jamai:'dVSaSSVdcVeKYPNYWbVNnbWZMaZWVWVNMgcZcQVW',
 jigri_chand:'etdZKgTcdYjeaTfeWSYcWPZbSWTmanaTNYVWdVYY',
 jigri_legends:'TQPSZQYQaoSkVYhPWVWTVZWKVaSdVWZcVaSSoTTS',
 jigri_samba:'WgZVWWhWMVhKZYVhTgaWWWSQJQihYHYVNVSYTecV',
 jigri_gec:'STnYdlWTkZgTWmyWVaPSNcaYYhfaSTPTSnffHVQV',
 jigri_jijaji:'VSSfYYQPYKcEKZnVcVWQfbbTNWVahNsVTdSZpQdN',
 nirma_jigri:'QYSPSeVSNYWWiZpkToTStYTYQTQWVSNcNgPSSmmW',
 nirma_anytime:'TWbYSQSZWhTZTVmdbVVghZWMSWKTTYfaWVTVVYYj',
 nirma_desad:'TYbfTkTVgggWTdWaNnTfWgZVWaSSfbSgcMtSWWTg',
 nirma_jamai:'eaVVaWYbVTTPQWPWhjeTTSYSiScTQnVWgTbQJWvb',
 nirma_chand:'QlSjeaSlYefQajTYaeThgZjgkVhZWrkWSZbkcjbQ',
 nirma_legends:'enTcfhHVVSaTSiWQSTVVhkVWVfWTdSWYbZbSPVWG',
 nirma_samba:'sVTlcVSMPVPkhSTZPoWNWdWWVgVPJPPTYKQWYdcS',
 nirma_gec:'VhTNTPWQNThWQVVTcYxVYiPZfPGKWVVWWbYcSPsW',
 nirma_jijaji:'VPVeVTTqbcnZYNPbWTlbgPVPMTSYVMSnmQSSHbbc',
 anytime_jigri:'VeTNYhTTaNkTakjcMNYcQGYcPTYTaWYQVjYsMQTW',
 anytime_nirma:'ZVhfYhbcPdYcSkGmsYfZTeWJeVYVVqjvqlaacTVk',
 anytime_desad:'fEbameaWhdQTQcYWWmVYeilWipiiYQtYeYVWvWSZ',
 anytime_jamai:'KTTWbdYlWiWnjSYMWSTTlVYVTayYVQWHNVYKdTQQ',
 anytime_chand:'lfcZjmcZhZTSoYgaYeWntWYqheskpPimTpSZkdZf',
 anytime_legends:'lWVTWNSgdxZVSYanmSdcQSYVVWWWpcWVSTWWaWfV',
 anytime_samba:'cKMiQPfbSrcTWVYZxYiSdVyoTVVppYVdKbpVWWZN',
 anytime_gec:'VTZTVcVgKYSoNZgmdVVVTPEPQKkjacTecWycScbV',
 anytime_jijaji:'eQYYmcVTWiKeNVYcMVjsVWineiWglYYrYeWYmliN',
 desad_jigri:'QdcfWWZVTVVZPeZMSQTVWZScgSaQmcfYdTJSaHfb',
 desad_nirma:'TYlPbZcYcYoiPZWWbghaQVcNeNbWWcYZKVSmYWPQ',
 desad_anytime:'VPWYTTWNaePSVVYYKZVMSZiYabZErQTdWPMajPWP',
 desad_jamai:'SZaTWZaKWYZYlgQVTWiTWiTVsVbZYTWSicYVMJTa',
 desad_chand:'edVnTfSnZxhlgZacSbdeZVgTidSacoWhPbnYYgYQ',
 desad_legends:'fPiNdYYWNaSSmVneTZSnVWWZQSVmYhcQSYSaiTSV',
 desad_samba:'GWVfVWWWVfkPceVTYoYTrcVKWfKbSfieQMQdThYh',
 desad_gec:'WdQKZVcbWNWaWeSdTdVgYjageQoQdaolbNjQTVZT',
 desad_jijaji:'eSSVdPVgSTiScVejdWdNVJhWeVTZVVQNQPjVZWVf',
 jamai_jigri:'cWTWZZebYYPWEYWVWdQVegcVaaaNPVviVakNcWGM',
 jamai_nirma:'kSfSmccidbZVYSWvaTPgbPTkaelYZYWccWYZYWcV',
 jamai_anytime:'fYTTqVYYjYThkWYbVfVVfYbbTfacYVeNViQVTSVf',
 jamai_desad:'bVYSYMgQoWZdtbSubjaeancsVknoVmYaVfVQTimN',
 jamai_chand:'jkZlNjgwWlZgVkSWKagaViZWZnYPVbWkVWWqeccn',
 jamai_legends:'YQSYYWhaWQbHceVMQTbWffTSfakTTcmWcTTVcahN',
 jamai_samba:'KMVlbVaWTYgpTjbSNbTYVWTSVNEWVbSYYPYxWVVl',
 jamai_gec:'WVVPQVcYSbSWVjYWbdVYZnTbdgEWGTeaTVybayTd',
 jamai_jijaji:'YSWYTWYVVahSpVgTWTYhZSiQWaWbSSerbWQVeVTQ',
 chand_jigri:'PghSTfTNkSbTWYfVPVSVVTTQWsdaWioZdrNbgmdb',
 chand_nirma:'mSWWYVbWYsliYVYrVjTaafjgPTTTVekcTQYcmNWq',
 chand_anytime:'aWacZPPYQYWcQsliYYfWQWQYaTWixYZTxWPVVWaV',
 chand_desad:'NZWTlprTYjhkcWjQVYayPVZTVZWmaddWdljGVSrb',
 chand_jamai:'bYckddZYVnNjVfcWYYkrTZWTTijhVTGaWpTYjSfn',
 chand_legends:'dVpTYVSYaVYbgVWiVdPNcSYWfdVWYlkTmZVbMhja',
 chand_samba:'bNYWMmhTTWVaVVaVcekVTiVWecWYThQqWZYNWPYg',
 chand_gec:'YVfdZsVjgmQYQfaTPbgalhWYmaarWjYWhgPYWokd',
 chand_jijaji:'JfsZYYPWgnYlcWauVhuSgbVTZqehNwQMZfYhTbZS',
 legends_jigri:'fMVGicqTVWyiibnVhTNrQWVTVcbbkYYNcbYWYaWi',
 legends_nirma:'YmfZncmhYZWcuhWmmkQfuYWPWhoVVYgNWcbWgcbY',
 legends_anytime:'oalVsWVhYSZgTWbMPNdTjYiWiWNvbwNbZTibgoYW',
 legends_desad:'YVffTVQYQWZVcacomVYfcmVfaeTYYcZkiWVckTZY',
 legends_jamai:'WTVZfYbTmYTWVTiPWWTSTTQZodPiWTTYWjcTaNWT',
 legends_chand:'NTdgWchYfehlWjbWqpjWZYTrWblgYYPbYVjjbSas',
 legends_samba:'bWhWWtQdeaNfWeYlZTNKQWwWiWiaVYhTfhcgVVgV',
 legends_gec:'ZqfZYWdTdcYVmcZbTdVPZPbtTSbYVNKhWlihTonK',
 legends_jijaji:'SWdWgcTGWifTcjgnZYSdYcoKTjZdVTtaegVVWdWY',
 samba_jigri:'QvTYPWQclVabQeSPWYYVkhSVSNSZnlNVjTZcQaVM',
 samba_nirma:'ZWSnVlagVfZZiphskdPcbaYZVScgSWeJimnWWobS',
 samba_anytime:'idWYSPdWeWVSfWTScTlYYQdffVZbVVmTYdWkTZVV',
 samba_desad:'VYVokWWQcVeViTcerSbfaWgZaPlYTaafZrSeWhYQ',
 samba_jamai:'QWbcWjgVTVVVhZTSbJWylcfKbTQWSQwTYTPhWbfV',
 samba_chand:'YmTdjrVhlqhQjeVeZVTQcYYkoYQqVSWZjkZqNSVV',
 samba_legends:'iWfgSYWQNVTeYSYVTYaVeSZJKTVmTVTZVVYWibGe',
 samba_gec:'SHYpwVVWdZaYTeVNlTMTKTSZTHZWWfaWZabWWSWP',
 samba_jijaji:'iWWbbeaiiVbVeYeWTZuWYomPkmZVwbVTYTfdcYTl',
 gec_jigri:'MbYZSTYWVVVaamWSaTbafTTlVYlVjSviTdeSWVWY',
 gec_nirma:'dWeZbYggWaKTmWeVWNeaZSgbTaVbiJVZWkVlTVYa',
 gec_anytime:'kNlqVWWTjqSVSSSSdhibPMWjYNYdSbSVTGJVWpZQ',
 gec_desad:'mYTgbYfTlNSmllZVaTTjTNQkbYSgYWjeZGfWceeN',
 gec_jamai:'kGWYWPaeKWVrMZZKWhWNQZMSTytfYZaVdTNhHPVT',
 gec_chand:'ZoTQZgkQggTgTnZetfnSTjnWTVebcnTbVVQYWWhf',
 gec_legends:'abeNVfSTZYNbWWTeTSZVvVQSWaNYYWTaNWVkVQVg',
 gec_samba:'SjaVTbVQgZNMSZZeTfTdZSYbMMclhYqSTYZiYTjV',
 gec_jijaji:'cYeMVafTPbZaWScQSfccgNchVTQaZYWcSbVMTTMy',
 jijaji_jigri:'mVNdSTZMSKQhVWTVYNYYlWTQcYTHVdYrVWaSQcYg',
 jijaji_nirma:'YTigYhYQdQdPVaaNcjifYPiWWVeGdSbPTppafmeV',
 jijaji_anytime:'WSSSKTTTpWQYQVeVTwgSWWncfyVYlfrWMQebrGcq',
 jijaji_desad:'SncTQVMTTZiVVMWjWVjioYZPclrfpTbeSdniTWYS',
 jijaji_jamai:'VKadWWWPTHWWrVTPWcSNJZTVYGNNPWiWbQSgZPgm',
 jijaji_chand:'iZgQiVbYoZSSfiQeSaYQdaSYaZYdhWeYNYQhaVaY',
 jijaji_legends:'WWVcbYegeZWVNWdQVSTSkTTPWTQVQhHTMZYpVVWY',
 jijaji_samba:'YeiaYTVmfVPVVPVYPZmaQQTjVdqVZQbiYcWpeaqW',
 jijaji_gec:'YsEVaZWcYhVVwYqVrYehuVWThdiaPVSQQbQSWbfV'
}
// cup: {team, kits: {team: shirt name}, rounds: [[[a,b],...] x9], games: [[a,b,by]], semis: [[a,b,by?]], final: [a,b,by?], champion}. by: runs a won by, 0 a tie.
const cupKey='finisher.league.v1',cupIds=()=>cup?[...new Set(cup.rounds.flat(2))]:teams.map(t=>t.id)
let cup=(o=>o&&Array.isArray(o.rounds)&&Array.isArray(o.games)&&teamsKnown(o)?o:null)(store.get(cupKey,null)),playMode=cup&&!cup.champion?'league':'quick'
function teamsKnown(o){return typeof o.team==='string'&&o.rounds.length>6&&o.rounds.every(r=>Array.isArray(r)&&r.length&&r.every(g=>Array.isArray(g)&&g.length===2&&g.every(id=>typeof id==='string')))}
const keepCup=()=>store.set(cupKey,cup)
// Everybody meets everybody once: one stays, the others go round the table.
function newCup(team,shirt=cupShirt){
 let l=shuffled(teams.map(t=>t.id));const rounds=[],n=l.length-1
 for(let k=0;k<n;k++){rounds.push(l.slice(0,l.length/2).map((a,i)=>[a,l[n-i]]));l=[l[0],l[n],...l.slice(1,n)]}
 cup={team,rounds,games:[],semis:null,final:null,champion:''};dealKits(shirt)
}
// A new team in the game comes into a league that is already running, as long as the semi-finals have not begun. What was played stays.
// You meet it like everybody else. The matches it has missed are spread over the rounds that are left.
function joinCup(){
 if(!cup||cup.semis||cup.champion)return
 const old=cupIds(),late=teams.map(t=>t.id).filter(id=>!old.includes(id));if(!late.length)return
 const all=[...old,...late],met=(a,b)=>cup.games.some(g=>g.includes(a)&&g.includes(b)),left=[]
 all.forEach((a,i)=>all.slice(i+1).forEach(b=>{if(!met(a,b))left.push([a,b])}))
 const rounds=shuffled(left.filter(g=>g.includes(cup.team))).map(g=>[g]),busy=(r,g)=>r.reduce((n,q)=>n+10*q.filter(id=>g.includes(id)).length,r.length)
 for(const g of shuffled(left.filter(g=>!g.includes(cup.team)))){let best=rounds[0];for(const r of rounds)if(busy(r,g)<busy(best,g))best=r;best.push(g)}
 cup.rounds=[...cup.rounds.slice(0,cupRound()),...rounds]
 if(cup.kits){const mine=shirtOf(cup.team),worn=Object.values(cup.kits),free=kitsBeside(mine).filter(k=>!worn.includes(k.name));late.forEach((id,i)=>cup.kits[id]=(free[i]||shirts.find(k=>!Object.values(cup.kits).includes(k.name))).name)}
 keepCup()
}
// ---------- kits: you choose yours, the others get theirs by chance, and everybody keeps his for the whole league ----------
let cupShirt=shirts[floor(Math.random()*shirts.length)].name,cupAgain=false
const shirtOf=id=>shirts.find(k=>k.name===cup?.kits?.[id])
// Only shirts that nobody mixes up with yours, and that stand out from the grass.
const kitsBeside=mine=>shuffled(shirts.filter(k=>k!==mine&&apart(k.shirt,'#93ab78')>=.62&&apart(k.shirt,mine.shirt)>.7&&apart(k.shirt,mine.shirt)+.35*apart(k.pants,mine.pants)>=.9))
function dealKits(name){
 const mine=shirts.find(k=>k.name===name)||shirts[0],free=kitsBeside(mine)
 cup.kits={[cup.team]:mine.name};cupIds().filter(id=>id!==cup.team).forEach((id,i)=>cup.kits[id]=free[i].name);keepCup()
}
// The shirts of the next match: the league's, or the two drawn for a quick one.
let drawnKits=null
function wearKits(){const a=board.cup&&shirtOf(board.team),b=board.cup&&shirtOf(board.rival);kits=a&&b?{bowl:a,bat:b}:drawnKits||kits}
const kitRack=()=>'<div class="rack">'+shirts.map((k,i)=>'<button data-shirt="'+k.name+'" aria-label="'+k.name+'" aria-pressed="'+(k.name===cupShirt)+'"><i style="background-position:'+(i%5)*25+'% '+floor(i/5)*100/3+'%"></i></button>').join('')+'</div>'
// One of the results these two have really had. Either of them may bowl last.
function playOut(a,b){const swap=Math.random()<.5,s=played[swap?b+'_'+a:a+'_'+b],n=marginABC.indexOf(s[pick(s.length)])-25;return swap?-n:n}
function cupTable(){
 const row=Object.fromEntries(cupIds().map(id=>[id,{id,p:0,w:0,l:0,pts:0,by:0}]))
 for(const [a,b,n] of cup.games){const x=row[a],y=row[b];x.p++;y.p++;x.by+=n;y.by-=n;if(n>0){x.w++;y.l++;x.pts+=2}else if(n<0){y.w++;x.l++;y.pts+=2}else{x.pts++;y.pts++}}
 const met=(a,b)=>{const g=cup.games.find(g=>g.includes(a)&&g.includes(b));return !g?0:g[0]===a?g[2]:-g[2]}
 return Object.values(row).sort((x,y)=>y.pts-x.pts||y.by-x.by||met(y.id,x.id))
}
const cupRound=()=>{let n=cup.games.length,i=0;while(i<cup.rounds.length&&n>=cup.rounds[i].length)n-=cup.rounds[i++].length;return i},placeOf=id=>cupTable().findIndex(r=>r.id===id)+1
// A tie in a semi-final or the final: the better place in the table goes through.
const through=([a,b,n])=>n>0||n===0&&placeOf(a)<placeOf(b)?a:b
// Your next match, or null when the league has no more for you.
function cupNext(){
 if(!cup||cup.champion)return null
 const mine=l=>l.find(g=>g.includes(cup.team)&&g[2]==null),g=cup.final?mine([cup.final]):cup.semis?mine(cup.semis):mine(cup.rounds[cupRound()])
 return g?{rival:g[0]===cup.team?g[1]:g[0],name:cup.final?'Final':cup.semis?'Semi-final':'Match '+(cupRound()+1)+' of '+cup.rounds.length}:null
}
// Your match is over: n is what you won by. The others play theirs, and the league goes on to the next stage.
function cupResult(n){
 const set=g=>{g[2]=g.includes(cup.team)?(g[0]===cup.team?n:-n):playOut(g[0],g[1]);return g}
 if(cup.final)set(cup.final)
 else if(cup.semis)cup.semis.forEach(set)
 else cup.games.push(...cup.rounds[cupRound()].map(g=>set(g.slice())))
 for(;;){
  if(cup.final){if(cup.final[2]!=null){cup.champion=through(cup.final);if(cup.champion===cup.team)store.set('finisher.titles',(+store.get('finisher.titles',0)||0)+1)}break}
  if(cup.semis){if(cup.semis.some(g=>g[2]==null))break;cup.final=cup.semis.map(through)}
  else{if(cup.games.length<cup.rounds.flat().length)break;const t=cupTable();cup.semis=[[t[0].id,t[3].id],[t[1].id,t[2].id]]}
  // Out already? Then the rest is played without you.
  const left=cup.final?[cup.final]:cup.semis;if(left.some(g=>g.includes(cup.team)))break
  left.forEach(set)
 }
 keepCup()
}
// ---------- on the screen ----------
function cupRows(){
 const next=cupNext()
 return '<div class="cup"><div class="top"><i></i><b></b><span>W</span><span>L</span><span>+/–</span><span>Pts</span></div>'+cupTable().map((r,i)=>'<div class="'+(r.id===cup.team?'me ':'')+(next?.rival===r.id?'next ':'')+(i===3?'cut':'')+'"><i>'+(i+1)+'</i><b>'+(shirtOf(r.id)?shirtIcon(shirtOf(r.id)):'')+teamOf(r.id).name+'</b><span>'+r.w+'</span><span>'+r.l+'</span><span>'+(r.by>0?'+':r.by<0?'–':'')+abs(r.by)+'</span><strong>'+r.pts+'</strong></div>').join('')+'</div>'
}
const cupTie=(g,name)=>'<div class="tie"><small>'+name+'</small>'+(g||['','']).slice(0,2).map(id=>'<b class="'+(id===cup.team?'me ':'')+(g?.[2]==null?'':through(g)===id?'won':'lost')+'">'+(id?teamOf(id).name:'–')+'</b>').join('')+'</div>'
const cupTree=()=>'<div class="tree">'+cupTie(cup.semis[0],'Semi-final')+cupTie(cup.semis[1],'Semi-final')+cupTie(cup.final,'Final')+'</div>'
function cupChampion(){
 const t=teamOf(cup.champion),me=cup.champion===cup.team,p=placeOf(cup.team),out=cup.final.includes(cup.team)?'You lost the final':cup.semis.some(g=>g.includes(cup.team))?'You lost in the semi-final':'You finished '+p+'th'
 return '<div class="champ"><span class="trio">'+teamMen(t).slice(0,3).map(face).join('')+'</span><small>League champions</small><b>'+t.name+'</b><p>'+(me?'You won the league!':out)+'</p></div>'
}
const cupView=()=>cup.semis?cupTree():cupRows()
// ---------- the last picture of a league (assets/moves/celebrations/cup.js): after the final won, or a semi-final or final lost ----------
let cupEnd=''
function startCupFilm(){
 if(!cupEnd)return false
 const how=cupEnd,won=how==='won';cupEnd='';clearStamp();phase='finale';elapsed=0;resetPlayers();aimSpot.visible=landMark.visible=false;shot=null;c.clearRect(0,0,W,H);drawBeam(null);pitchMark.visible=false
 document.body.classList.remove('replaying','live');document.body.classList.add('joy','cupfilm');view.style.transform='';planCupFilm(won)
 $('result').innerHTML=won?'<b>'+teamOf(cup.team).name+'</b><span>League champions</span><em></em>':'<b>'+(how==='final'?'So close to the cup':'Out in the semi-final')+'</b><span>'+teamOf(cup.team).name+'</span><em></em>';$('result').className=''
 if(won){sound('roar');clip('claps',.5,1,.6);clip('crack',.9,.7,2.95);eruption(1,2.95);clip('claps',.6,1,5);clip('cheer',.9,1,8.5);if(dayTime===2)for(const [k,w] of [[.55,15.3],[.62,15.75],[.5,16.3],[.66,16.8],[.58,17.4]])clip('crack',.5,k,w)}else{endRoar?.(.8);clip('claps',.35,.94,.8);clip('claps',.28,.92,4.2)}
 setTimeout(()=>{if(party?.film&&party.won===won)$('result').className='show'},won?11300:1400)
 return true
}
