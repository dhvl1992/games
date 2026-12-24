"use strict"
{
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n),probe=document.createElement('i');document.body.append(probe);probe.hidden=true
const colour=n=>{probe.style.color=`var(${n})`;return getComputedStyle(probe).color}
const over=$('over'),pen=over.getContext('2d'),scale=$('scale'),ink=scale.getContext('2d'),clone=x=>JSON.parse(JSON.stringify(x))
let state=null,PLAN=null,CUR=null,film=[],t=0,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,playing=false,rate=.25,mode='simple',sel='face',whole=true,ghost=false,showWas=false,past=[],future=[],on='start',wait=0
const frame=()=>clamp(round(t),0,N-1);let speed0=[],speed1=[],action='',open1=null

// ---------- studio ----------
const flatMat=(c,r=.95)=>new THREE.MeshStandardMaterial({color:c,roughness:r})
const floorM=new THREE.Mesh(new THREE.CircleGeometry(30,64).rotateX(-PI/2),flatMat('#d5d7da'));floorM.receiveShadow=true;scene.add(floorM)
const sets={bat:new THREE.Group(),bowl:new THREE.Group(),field:new THREE.Group()};scene.add(...Object.values(sets))
const strip=(g,x,z,w,d,c,y=.005)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),c==='#fffdf6'?new THREE.MeshBasicMaterial({color:c}):flatMat(c));m.position.set(x,y,z);m.receiveShadow=c!=='#fffdf6';g.add(m)}
strip(sets.bat,1.4,.33,9,3.05,'#d9bd8b',.002);strip(sets.bat,.14,.33,.05,3.6,'#fffdf6');strip(sets.bat,-1.08,.33,.05,2.64,'#fffdf6');for(const s of [-1,1])strip(sets.bat,-.45,.33+s*1.32,2.4,.05,'#fffdf6')
strip(sets.bowl,-.7,6,3.05,22,'#d9bd8b',.002);for(let z=-8;z<=14;z++)strip(sets.field,0,z,8,.03,'#fffdf6')
const stump=(g,x,z)=>{const s=new THREE.Mesh(new THREE.CapsuleGeometry(.0185,.67,4,12),flatMat('#f0dba6',.5));s.position.set(x,.355,z);s.castShadow=true;g.add(s)}
for(const k of [-1,0,1])stump(sets.bat,-1.08,.33+k*.114)
const ball=new THREE.Mesh(new THREE.SphereGeometry(.036,24,16),flatMat('#a51d22',.35));ball.castShadow=true;scene.add(ball)
// Everybody is dressed as in the game, with our own kit.
const cast={},figureOf=w=>{
 if(!cast[w]){const b=w==='batter',f=cast[w]=new Figure(b?'bat':'bowl',{beard:.6,job:b?'bat':w==='keeper'?'keeper':w==='bowler'?'pace':'field'});scene.add(f.root);f.wear(b?kits.bat:kits.bowl,{name:'',num:b?'10':w==='bowler'?'7':w==='keeper'?'1':'12',tone:2,face:b?1:w==='bowler'?4:2},'');f.root.traverse(o=>{o.frustumCulled=false})}
 for(const k in cast)cast[k].root.visible=k===w;return cast[w]
}
// Where he is on the ground. Everything else is worked out from his own point of view.
const seat=new V();let turned=0
const hipAt=t=>{const i=clamp(floor(t),0,N-2),b=names.indexOf('hips');return new V(...gameFilm[i].p[b]).lerp(new V(...gameFilm[i+1].p[b]),clamp(t-i))}
function sit(at){const p=gameFilm.length&&RAW[0].at&&!still,i=clamp(floor(at),0,N-2),k=clamp(at-i),a=p?mixA(RAW[i].at,RAW[i+1].at,k):[0,0,0];seat.set(a[0],0,a[1]);turned=a[2];man.root.position.copy(seat);man.root.rotation.y=turned}
const out=v=>v.clone().applyAxisAngle(UP,turned).add(seat),into=v=>v.clone().applyAxisAngle(UP,-turned),UP=new V(0,1,0)

// ---------- camera ----------
const looksFor={batter:{Side:[0,.10],Bowler:[PI/2,.10],Back:[PI,.10],Behind:[-PI/2,.12],Top:[0,1.45]},other:{Front:[0,.10],Left:[PI/2,.10],Back:[PI,.10],Right:[-PI/2,.10],Top:[0,1.45]}},looks=()=>looksFor[who==='batter'?'batter':'other']
let az=.42,el=.14,zoom=1,cw=1,ch=1
const centreB=new V(-.02,1.0,.28),centreP=new V()
const showLooks=()=>$('views').innerHTML=Object.keys(looks()).map(k=>`<button data-k="${k}">${k}</button>`).join('')
$('views').onclick=e=>{const k=e.target.dataset.k;if(k){[az,el]=looks()[k];zoom=1;dirty=true}}
let dirty=true
function look(){
 sit(t);const centre=who==='batter'?centreB:centreP.copy(film.length?out(hipAt(t)):seat).setY(.98)
 const f=min(1.0,cw/ch*1.18),d=2.95/(2*Math.tan(camera.fov*rad/2))/f/zoom
 const cy=centre.y+(mode==='adv'?0:.30);camera.position.set(centre.x+sin(az)*cos(el)*d,cy+sin(el)*d,centre.z+cos(az)*cos(el)*d);camera.aspect=cw/ch;camera.lookAt(centre.x,cy,centre.z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function fit(){const r=$('stage').getBoundingClientRect(),d=min(2,devicePixelRatio||1);cw=r.width;ch=r.height;gl.setPixelRatio(d);gl.setSize(cw,ch,false);over.width=cw*d;over.height=ch*d;pen.setTransform(d,0,0,d,0,0)
 const s=scale.getBoundingClientRect();scale.width=s.width*d;scale.height=s.height*d;ink.setTransform(d,0,0,d,0,0);dirty=true}
function paintRoom(){scene.background=C(colour('--bg'));floorM.material.color.set(colour('--floor'));sky.intensity=matchMedia('(prefers-color-scheme:dark)').matches||document.documentElement.dataset.theme==='dark'?1.25:1.7;dirty=true}
const toScreen=v=>{const u=out(v).project(camera);return [(u.x+1)*cw/2,(1-u.y)*ch/2]}

function sticks(f,c){
 const P=n=>toScreen(new V(...f.p[names.indexOf(n)])),go=(...a)=>{pen.beginPath();a.forEach((q,i)=>i?pen.lineTo(...q):pen.moveTo(...q));pen.stroke()}
 pen.globalAlpha=.8;pen.strokeStyle=c;pen.lineWidth=2.5;pen.lineCap=pen.lineJoin='round'
 for(const s of ['L','R']){go(P('th'+s),P('sh'+s),P('ft'+s));go(P('ua'+s),P('fa'+s),P('ha'+s))}
 go(P('hips'),P('spine'),P('chest'),P('head'));go(P('uaL'),P('uaR'));pen.lineWidth=5;go(toScreen(new V(...f.bp)),toScreen(new V(...f.toe)));pen.globalAlpha=1
}

// ---------- the line of the bat ----------
const track=()=>film.map(f=>new V(...f.mid))
let knots=[]
// p0, p1 ... before the ball, q0, q1 ... after it. A shot that stops early has nothing after the ball to pull.
const early=()=>bat&&(state.line.follow??1)<.995
function findKnots(){
 if(still)return knots=[];const L=state.line,n=L.pre.length,m=L.post.length
 knots=[['A','Start',TOP],...L.pre.map((_,i)=>['p'+i,'',round(lerp(TOP,HIT,(i+1)/(n+1)))]),['ball',bat?early()&&L.follow<.03?'Ball · stop':'Ball':moments.find(m=>m[1]===HIT)[0],HIT],...(early()?[]:[...L.post.map((_,i)=>['q'+i,'',round(lerp(HIT,END,(i+1)/(m+1)))]),['E','Finish',END]])]
 if(!knots.some(k=>k[0]===point))point=''
 $('pnum').textContent=n+m*!early()+(early()?2:3)+' points';$('pless').disabled=n+(early()?0:m)<1;$('pmore').disabled=n+(early()?0:m)>=9
}
let point=''
const knotIndex=k=>k==='A'?0:k==='E'?PLAN.pts.length-1:k[0]==='p'?1+ +k.slice(1):PLAN.pts.ib+1+ +k.slice(1)
const knotAt=k=>k==='ball'?vec(state.line.ball):PLAN.pts[knotIndex(k)].clone()
let kind='turn',drawing=false,stroke=null,grab=null,shown=null
function drawTrail(){
 if(still)return
 const P=(shown&&shown.film===film?shown:shown={film,p:track(),o:gameFilm.map(f=>new V(...f.mid))}),p=P.p.map(toScreen),o=P.o.map(toScreen),g=colour('--path'),simple=mode==='simple'
 const go=(q,i,j)=>{pen.beginPath();pen.moveTo(...q[i]);for(let f=i;f<j;f++){const A=q[max(0,f-1)],B=q[f],D=q[f+1],E=q[min(N-1,f+2)];pen.bezierCurveTo(B[0]+(D[0]-A[0])/6,B[1]+(D[1]-A[1])/6,D[0]-(E[0]-B[0])/6,D[1]-(E[1]-B[1])/6,...D)}pen.stroke()}
 pen.lineCap=pen.lineJoin='round'
 if(ghost){pen.setLineDash([5,6]);pen.lineWidth=2;pen.strokeStyle=colour('--soft');go(o,TOP,END);pen.setLineDash([])}
 pen.strokeStyle=g;pen.globalAlpha=simple?1:.45;pen.lineWidth=simple?5:3;go(p,TOP,END);pen.globalAlpha=1
 if(!simple)return
 for(const f of [round(lerp(TOP,HIT,.5)),round(lerp(HIT,END,.3))]){if(f<1||f>N-2)continue;const u=[p[f+1][0]-p[f-1][0],p[f+1][1]-p[f-1][1]],l=hypot(...u);if(l<5)continue;u[0]/=l;u[1]/=l;pen.fillStyle=g;pen.beginPath();pen.moveTo(p[f][0]+u[0]*12,p[f][1]+u[1]*12);pen.lineTo(p[f][0]-u[0]*5-u[1]*9,p[f][1]-u[1]*5+u[0]*9);pen.lineTo(p[f][0]-u[0]*5+u[1]*9,p[f][1]-u[1]*5-u[0]*9);pen.fill()}
 if(drawing)return
 pen.font='600 13px system-ui,sans-serif';pen.textAlign='center'
 for(const [k,name] of knots){const [x,y]=toScreen(knotAt(k)),big=!!name,r=big?12:8,held=grab?.knot===k||point===k;pen.beginPath();if(k==='ball'&&lock)pen.rect(x-9,y-9,18,18);else pen.arc(x,y,r+(held?3:0),0,tau);pen.fillStyle=k==='ball'?'#b3232a':big?g:colour('--key');pen.fill();pen.lineWidth=3;pen.strokeStyle=big?colour('--key'):g;pen.stroke()
  if(big){const w=pen.measureText(name).width+14,s=(k==='A'?-1:1)*(r+8+w/2),tx=x+s-w/2<4||x+s+w/2>cw-4?x-s:x+s,ty=y-11;pen.fillStyle=colour('--ink');pen.beginPath();pen.roundRect(tx-w/2,ty,w,22,6);pen.fill();pen.fillStyle=colour('--bg');pen.fillText(name,tx,ty+15.5)}}
}
// ---------- the parts of the body ----------
const at=n=>man.b[n].position.clone(),tipOf=(n,x,y,z)=>at(n).add(new V(x,y,z).applyQuaternion(man.b[n].quaternion)),blade=u=>man.bat.position.clone().addScaledVector(new V(0,-1,0).applyQuaternion(man.bat.quaternion),u)
const dots={face:()=>blade(MID),wrist:()=>bat?blade(.06):tool?lineAt(man):at('haL').add(at('haR')).multiplyScalar(.5),other:()=>at(tool==='L'?'haR':'haL'),head:()=>tipOf('head',0,.13,.05),chest:()=>tipOf('chest',0,.12,.08),hip:()=>at('hips'),elL:()=>at('faL'),elR:()=>at('faR'),knL:()=>at('shL'),knR:()=>at('shR'),LF:()=>at('ftL'),RF:()=>at('ftR')}
// ---------- three axes on the chosen point: arrows to move, rings to turn ----------
const RGB=['--x','--y','--z'],AX=[new V(1,0,0),new V(0,1,0),new V(0,0,1)],hasBoth=k=>!!(parts[k].move&&parts[k].turns),indexOf3=()=>kind==='move'?parts[sel].move:parts[sel].turns.map(t=>t[1])
let ringMemo={}
function ringAxes(){// the axis each turn really goes round, measured on the figure
 const i=frame();if(ringMemo.film===film&&ringMemo.i===i&&ringMemo.sel===sel)return ringMemo.r
 const D={};for(const k in CUR)D[k]=CUR[k][i];const Q=v=>{poseFrame(i,PLAN,{...D,[sel]:v},film[max(0,i-1)].keep);return (sel==='face'?man.bat:man.b[{head:'head',chest:'chest',hip:'hips',LF:'ftL',RF:'ftR'}[sel]]).quaternion.clone()},v0=D[sel],q0=Q(v0).invert()
 const r=parts[sel].turns.map(([,n],k)=>{for(const s of [.06,-.06]){const v=v0.slice();v[n]+=s;const q=Q(v).multiply(q0);if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const a=new V(q.x,q.y,q.z);if(a.length()>.012)return a.normalize().multiplyScalar(Math.sign(s))}return AX[[2,1,0][k]].clone()})
 showFilm(film,t);ringMemo={film,i,sel,r};return r
}
function gizmo(){// what can be held: lines on the screen
 const p=dots[sel](),px=2*Math.tan(camera.fov*rad/2)*out(p).sub(camera.position).dot(camera.getWorldDirection(new V()))/ch,far=70*px
 if(kind==='move')return AX.map((a,n)=>{const A=toScreen(p),B=toScreen(p.clone().addScaledVector(a,far)),l=hypot(B[0]-A[0],B[1]-A[1]);return {n,A,B,l,far,u:[(B[0]-A[0])/max(1,l),(B[1]-A[1])/max(1,l)]}})
 return ringAxes().map((a,n)=>{const e=new V(1,0,0);if(abs(a.x)>.8)e.set(0,1,0);const x=e.cross(a).normalize(),y=a.clone().cross(x),R=[42,50,58][n]*px;return {n,pts:Array.from({length:49},(_,k)=>toScreen(p.clone().addScaledVector(x,cos(k/48*tau)*R).addScaledVector(y,sin(k/48*tau)*R)))}})
}
function drawGizmo(){
 pen.lineCap=pen.lineJoin='round'
 for(const g of gizmo()){const held=grab?.axis===g.n,c=colour(RGB[g.n]);pen.strokeStyle=pen.fillStyle=c;pen.globalAlpha=grab?.moved&&!held?.3:1
  if(g.pts){pen.lineWidth=held?6:3.5;pen.beginPath();g.pts.forEach((q,k)=>k?pen.lineTo(...q):pen.moveTo(...q));pen.stroke()}
  else if(g.l>=9){const [x,y]=g.B,u=g.u;pen.lineWidth=held?7:5;pen.beginPath();pen.moveTo(g.A[0]+u[0]*13,g.A[1]+u[1]*13);pen.lineTo(x,y);pen.stroke();pen.beginPath();pen.moveTo(x+u[0]*14,y+u[1]*14);pen.lineTo(x-u[1]*10,y+u[0]*10);pen.lineTo(x+u[1]*10,y-u[0]*10);pen.fill()}
  pen.globalAlpha=1}
}
function holdAxis(x,y){
 let best=17,hit=null
 for(const g of gizmo()){
  if(g.pts)g.pts.forEach((q,k)=>{const d=hypot(q[0]-x,q[1]-y);if(k<48&&d<best){const a=g.pts[(k+47)%48],b=g.pts[k+1],T=[(b[0]-a[0])*48/2/tau,(b[1]-a[1])*48/2/tau],m=max(T[0]*T[0]+T[1]*T[1],500);best=d;hit={axis:g.n,go:[T[0]/m,T[1]/m]}}})
  else if(g.l>=9){const s=(x-g.A[0])*g.u[0]+(y-g.A[1])*g.u[1],d=abs((x-g.A[0])*g.u[1]-(y-g.A[1])*g.u[0]);if(s>13&&s<g.l+24&&d<best){best=d;hit={axis:g.n,go:g.u.map(c=>c*g.far/max(26,g.l))}}}}
 return hit
}
function marks(){
 pen.clearRect(0,0,cw,ch);if(ghost&&!showWas)sticks(gameFilm[frame()],colour('--hot'));if(showWas)return
 drawTrail()
 if(stroke){pen.strokeStyle=colour('--hot');pen.lineWidth=6;pen.beginPath();stroke.forEach((q,i)=>i?pen.lineTo(...q):pen.moveTo(...q));pen.stroke()}
 if(mode!=='adv'||playing)return
 if(grab?.kind!=='turn')drawGizmo()
 for(const k in parts){const [x,y]=toScreen(dots[k]()),me=k===sel;pen.beginPath();pen.arc(x,y,me?11:6,0,tau);pen.fillStyle=me?colour('--hot'):state.tune[k]?colour('--ink'):colour('--key');pen.fill();pen.lineWidth=2.5;pen.strokeStyle=me?colour('--key'):colour('--ink');pen.stroke()}
}

// ---------- the scale: time and bat speed ----------
const pad=18,xOf=f=>pad+f/(N-1)*(scale.clientWidth-2*pad),pinsOf=()=>(state.tune[sel]?.pins||[]).map(p=>p[0])
function drawScale(){
 const w=scale.clientWidth,h=scale.clientHeight,top=14,base=h-22;ink.clearRect(0,0,w,h);ink.font='500 12px system-ui,sans-serif'
 const most=max(...speed0,...speed1,1),area=(s,fill,line)=>{ink.beginPath();ink.moveTo(xOf(0),base);s.forEach((v,i)=>ink.lineTo(xOf(i),base-(base-top)*v/most));if(fill){ink.lineTo(xOf(N-1),base);ink.fillStyle=fill;ink.fill()}else{ink.strokeStyle=line;ink.lineWidth=2.5;ink.stroke()}}
 area(speed0,colour('--line'));area(speed1,null,colour('--path'))
 ink.strokeStyle=colour('--ink');ink.lineWidth=1.5;ink.beginPath();ink.moveTo(pad,base);ink.lineTo(w-pad,base);ink.stroke()
 ink.textAlign='center';let last=-99;for(const [n,f] of moments){const x=clamp(xOf(f),pad+14,w-pad-14);if(n==='Down'||n==='Arm over'||n==='Reach'||n==='Rise'||still)continue;const wide=ink.measureText(n).width/2,key=f===HIT;if(!key&&(x-wide<last+6||f<HIT&&x+wide>xOf(HIT)-16))continue;last=x+wide;ink.fillStyle=key?colour('--ink'):colour('--soft');ink.fillText(n,x,h-5)}
 if(mode==='adv')for(const f of pinsOf()){ink.save();ink.translate(xOf(f),base);ink.rotate(PI/4);ink.fillStyle=colour('--hot');ink.fillRect(-5,-5,10,10);ink.restore()}
 const x=xOf(t);ink.fillStyle=colour('--hot');ink.fillRect(x-1.5,2,3,base);ink.beginPath();ink.moveTo(x-7,0);ink.lineTo(x+7,0);ink.lineTo(x,9);ink.fill()
}

// ---------- draw ----------
function draw(){dirty=false;look();showFilm(showWas?gameFilm:film,t);placeBall();gl.render(scene,camera);marks();drawScale();scale.setAttribute('aria-valuetext',round((t-HIT)/FPS*1000)+' ms')}
function placeBall(){
 if(bat){ball.position.fromArray(showWas?FILM.ball:state.line.ball);ball.visible=t<HIT+.6;return}
 ball.visible=lock;if(!lock)return
 const H=s=>new V(s==='L'?.085:-.085,-.012,.03).applyQuaternion(man.b['ha'+s].quaternion).add(man.b['ha'+s].position)
 if(FILM.ball){// a catch: it comes to the hands and stays there
  if(t<HIT)ball.position.copy(out(vec(FILM.ball).add(new V(0,(HIT-t)*.02,(HIT-t)*.10))));else ball.position.copy(out(tool==='both'?H('L').lerp(H('R'),.5):H('R')))
 }else{ball.visible=t<HIT;ball.position.copy(out(H('R')))}
}
function say(text,warn=false){$('hint').textContent=text;$('say').className=warn===true?'warn':'';clearTimeout(say.t);if(warn)say.t=setTimeout(rest,3200)}
const rest=()=>say(drawing?bat?'Draw the bat path, high behind him to the finish':'Draw the path of the hand, from start to finish':mode==='simple'?(lock?'Pull Start or Finish. The body follows':early()?'The bat stops early. Pull Start or Ball':`Pull Start, ${knots.find(k=>k[0]==='ball')?.[1]} or Finish. The body follows`):playing?'Pause, then choose one part':parts[sel].name+': pull a coloured '+(kind==='move'?'arrow':'ring')+' or a slider')

// ---------- working it out again ----------
const why0=f=>{const o={};for(const x of f)for(const k in x.over)o[k]=max(o[k]||0,x.over[k]);return o},most=o=>max(0,...Object.values(o)),name1=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]
const offLine=(R,f)=>{let m=0;for(let i=TOP;i<=END;i++)m=max(m,R.S[i].distanceTo(vec(f[i].mid)));return m}
const FAR=.09
function make(s){const R=plan(s.line),K=curves(s.tune),f=buildShot(R,K);return {R,K,f}}
function use(m){PLAN=m.R;CUR=m.K;film=m.f;findKnots();speed1=speeds(film);dirty=true}
const remember=()=>{past.push(clone(state));if(past.length>80)past.shift();future=[]}
// A new line is taken only as far as his body can follow it.
function tryLine(L){
 const old=clone(state.line),test=l=>{const m=make({line:l,tune:state.tune}),o=why0(m.f);return {m,o,bad:max(most(o)-.10,offLine(m.R,m.f)-FAR)}},was=max(0,test(old).bad);let r=test(L)
 if(r.bad<=was+.002){state.line=L;use(r.m);return true}
 const why=name1(r.o)||'The arms cannot reach there';let a=0,b=1,best=null
 for(let k=0;k<4;k++){const m=(a+b)/2,l=mixLine(old,L,m),q=test(l);if(q.bad<=was+.002){a=m;best=[l,q.m]}else b=m}
 if(best){state.line=best[0];use(best[1])}say(why+', so the line stops here',true);return false
}
const mixAny=(a,b,k)=>Array.isArray(a)?a.map((x,i)=>mixAny(x,b[i],k)):lerp(a,b,k),mixLine=(a,b,k)=>{const o={};for(const n in b)o[n]=a[n]==null?b[n]:mixAny(a[n],b[n],k);return o}
const mine=()=>shelf.of(who,action),opened=()=>mine().find(m=>m.id===open1)
const status=()=>{for(const b of document.querySelectorAll('[data-do=undo]'))b.disabled=!past.length;for(const b of document.querySelectorAll('[data-do=redo]'))b.disabled=!future.length
 const m=opened(),changed=!on;for(const b of document.querySelectorAll('[data-do=keep]')){b.disabled=on&&on!=='start'||on==='start'&&!m&&!bat;b.textContent=b.id==='keep'?(!m?'Save this move':changed?'Save changes':'Saved'):'Save'}
 $('use').hidden=!m;if(m){$('use').setAttribute('aria-pressed',m.live);$('use').textContent=m.live?'In the game':'Use in game'}
 $('saves').innerHTML=`<button data-id="start" aria-pressed="${!m}">${bat?'Start':'Game move'}</button>`+mine().map(s=>`<button data-id="${s.id}" aria-pressed="${s.id===open1}">${s.live?'● ':''}${s.name}</button>`).join('')+(m?'<button id="copyNew">Save as new</button><button id="drop">Delete</button>':'')+(bat?'<button id="ask">Copy prompt</button>':'')+'<button id="paste">Paste</button><button id="copy">Copy code</button>'
 $('where').textContent=mine().length?shelf.words():''}
// ---------- simple: pulling the line ----------
function pull(k,p){
 if(k==='ball'&&lock)return false
 const L=clone(state.line),c=[clamp(p.x,-1.3,1.7),clamp(p.y,.07,2.5),clamp(p.z,-1.0,1.7)]
 if(!bat){c[0]=clamp(p.x,-1.3,1.3);c[2]=clamp(p.z,-1.4,5);if(k==='ball'||k==='A'||k==='E')L[k]=c}
 else if(k==='ball'){c[0]=clamp(c[0],.0,.75);c[1]=clamp(c[1],.08,1.35);c[2]=clamp(c[2],.35,1.15);L.ball=c}
 else if(k==='A'||k==='E')L[k]=c
 if(/^[pq]\d/.test(k)){const P=pointsOf(L,vec(L.ball).sub(PLAN.pts[PLAN.pts.ib]));P[knotIndex(k)]=new V(...c);const N1=lineFrom(L,P,P.ib);L.pre=N1.pre;L.post=N1.post}
 return tryLine(L)
}
// One point more, in the widest gap: the curve stays as it is. One point less: the one you touched last, or the one that matters least.
function morePoints(add){
 const L=state.line,old=spline(PLAN.pts),ib=PLAN.pts.ib,n=PLAN.pts.length,last=early()?ib:n-1,want=[samples(old[0]),samples(old[1])];let P=PLAN.pts.map(p=>p.clone()),b=ib,at
 if(add){let w=0;for(let i=0;i<last;i++){const d=PLAN.pts[i].distanceTo(PLAN.pts[i+1]);if(d>w){w=d;at=i+1}}P.splice(at,0,old.at((old.t[at-1]+old.t[at])/2));if(at<=ib)b++}
 else{
  const inner=[];for(let i=1;i<last;i++)if(i!==ib)inner.push(i);if(!inner.length)return;at=/^[pq]/.test(point)?knotIndex(point):0
  if(!inner.includes(at)){let low=1e9;for(const i of inner){const Q=P.filter((_,k)=>k!==i),c=spline(Q,i<ib?ib-1:ib);let s=0;want.forEach((w,g)=>w.forEach((p,k)=>s+=p.distanceToSquared(c[g].at(k/24))));if(s<low){low=s;at=i}}}
  P.splice(at,1);if(at<ib)b--
 }
 refit(P,b,want,P.map((_,i)=>i).filter(i=>i&&i!==b&&i!==P.length-1));remember();on='';state.line=lineFrom(L,P,b);use(make(state));point=add?(at<b?'p'+(at-1):'q'+(at-b-1)):'';findKnots();status();dirty=true
 say(add?'One point more. Pull it where you want':'One point less: a calmer line','note')
}
$('pmore').onclick=()=>morePoints(true);$('pless').onclick=()=>morePoints(false)
function even(l,n){const L=[0];for(let i=1;i<l.length;i++)L.push(L[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));let j=0;return Array.from({length:n},(_,i)=>{const d=L.at(-1)*i/(n-1);while(j<L.length-2&&L[j+1]<d)j++;return mixA(l[j],l[j+1],clamp((d-L[j])/max(1e-6,L[j+1]-L[j])))})}
// A drawn line: pass it through the ball, lift it to 3D with the depth of the line that was there, and fit the five points to it.
function useLine(raw){
 const M=81;let q=even(raw,M);const [dn,up]=spline(PLAN.pts),two=p=>toScreen(p),d=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),ib=PLAN.pts.ib,Z=PLAN.pts.length-1,hit=two(PLAN.pts[ib]),A=two(PLAN.pts[0]),E=two(PLAN.pts[Z])
 if(d(q[0],A)+d(q[M-1],E)>1.6*(d(q[M-1],A)+d(q[0],E)))q.reverse()
 let cut=0,b=1e9;q.forEach((x,i)=>{const e=d(x,hit);if(e<b){b=e;cut=i}})
 const pre=cut>M*.12,post=cut<M*.88&&!early();if(!pre)cut=0;if(!post)cut=M-1
 const go=[hit[0]-q[cut][0],hit[1]-q[cut][1]];q=q.map((x,i)=>{const w=i<=cut?(cut?i/cut:1):(M-1-i)/(M-1-cut);return [x[0]+go[0]*ease(w),x[1]+go[1]*ease(w)]})
 const lift=(xy,p0)=>{const p=out(p0),u=new V(xy[0]/cw*2-1,1-xy[1]/ch*2,.5).unproject(camera).sub(camera.position).normalize(),n=camera.getWorldDirection(new V());return into(camera.position.clone().addScaledVector(u,p.clone().sub(camera.position).dot(n)/u.dot(n)).sub(seat))}
 const S=PLAN.pts[ib],one=(from,to,curve)=>{const all=even(q.slice(from,to+1),25);return all.map((x,i)=>lift(x,curve.at(i/24)))}
 const a=pre?one(0,cut,dn):null,c=post?one(cut,M-1,up):null,P=PLAN.pts.map(p=>p.clone());if(a)for(let i=0;i<ib;i++)P[i]=a[round(24*i/ib)].clone();if(c)for(let i=ib+1;i<=Z;i++)P[i]=c[round(24*(i-ib)/(Z-ib))].clone();if(bat||lock)P[ib]=S.clone()
 refit(P,ib,[a,c],P.map((_,i)=>i).filter(i=>i<ib?a:i>ib&&c))
 const L=lineFrom(clone(state.line),P,ib)
 remember();on='';const ok=tryLine(L);if(ok)say('Fitted to one smooth line through the ball','note');status();play(0)
}

// ---------- advanced: one part at a time ----------
let look6=[]
const worstWith=(tune,only)=>{const K=curves(tune),o={};let mem=null;for(const i of only!=null?[only]:look6){const D={};for(const k in K)D[k]=K[k][i];const r=poseFrame(i,PLAN,D,film[max(0,i-1)].keep);for(const n in r.over)o[n]=max(o[n]||0,r.over[n])}return o}
const nowOf=()=>CUR[sel][frame()].slice(),padTo=v=>zero(parts[sel].size).map((_,i)=>v?.[i]||0),baseOf=()=>whole?padTo(state.tune[sel]?.all):nowOf(),box=v=>{const P=parts[sel];if(P.move)for(const i of P.move)v[i]=clamp(v[i],-P.reach,P.reach);if(P.turns)for(const [,i,a,b] of P.turns)v[i]=clamp(v[i],a*deg,b*deg);return v}
const withPart=v=>{const T=clone(state.tune),p=T[sel]||(T[sel]={});v=v.map(x=>+x.toFixed(4));if(whole){p.all=v;delete p.fade}else{const a=p.pins||(p.pins=[]),f=frame(),q=a.find(x=>x[0]===f);if(q)q[1]=v;else a.push([f,v])}return T}
function tuneTo(from,to){
 // Whole shot: where his body cannot take it all, take what it can at that moment and keep the rest of the shot as asked.
 if(whole&&!isBody(sel)){
  const F=look6.map(f=>{const o0=worstWith(withPart(zero(to.length)),f),ok=k=>{const o=worstWith(withPart(to.map(x=>x*k)),f);for(const n in o)if(o[n]>max(.012,(o0[n]||0)+.004))return n;return ''};let why=ok(1);if(!why)return [1];let a=0,b=1;for(let r=0;r<5;r++){const m=(a+b)/2;ok(m)?b=m:a=m}return [a,why]})
  state.tune=withPart(to);const T=state.tune[sel],low=F.reduce((x,f,n)=>f[0]<F[x][0]?n:x,0);if(F[low][0]<1){T.fade=F.map(f=>+f[0].toFixed(3));say(F[low][1]+' at the '+moments[low][0].toLowerCase()+', so it changes less there',true)}else if($('say').className)rest()
  if(!to.some(x=>abs(x)>1e-3)&&!T.pins)delete state.tune[sel]
  CUR=curves(state.tune);film=buildShot(PLAN,CUR);speed1=speeds(film);on='';dirty=true;return to
 }
 const only=whole?null:frame(),o0=worstWith(withPart(from),only),ok=v=>{const o=worstWith(withPart(v),only);for(const k in o)if(o[k]>max(.012,(o0[k]||0)+.004))return k;return ''}
 let v=to,why=ok(to);if(why){let a=0,b=1;for(let k=0;k<6;k++){const m=(a+b)/2;ok(mixA(from,to,m))?b=m:a=m}v=mixA(from,to,a);say(why,true)}else if($('say').className)rest()
 state.tune=withPart(v);if(!v.some(x=>abs(x)>1e-3)&&whole&&!state.tune[sel].pins)delete state.tune[sel]
 CUR=curves(state.tune);film=buildShot(PLAN,CUR);speed1=speeds(film);on='';dirty=true;return v
}
function sliders(){
 const P=parts[sel],v=baseOf()
 $('chips').innerHTML=Object.keys(parts).map(k=>`<button data-k="${k}" aria-pressed="${k===sel}">${parts[k].name}${state.tune[k]?' •':''}</button>`).join('')
 if(!P[kind==='move'?'move':'turns'])kind=P.move?'move':'turn';const rows=kind==='move'?['Forward','Up','Off side'].map((n,k)=>[n,P.move[k],-P.reach,P.reach,1]):P.turns
 $('kinds').hidden=!hasBoth(sel)||mode!=='adv';$('kmove').setAttribute('aria-pressed',kind==='move');$('kturn').setAttribute('aria-pressed',kind==='turn')
 $('sliders').innerHTML=rows.map(([n,i,a,b,m],k)=>`<div class="s" style="--c:var(${RGB[k]})"><label for="s${i}">${n}</label><input type="range" id="s${i}" data-i="${i}" ${m?'data-m="1"':''} min="${m?a*100:a}" max="${m?b*100:b}" step="1" ${-a===b?'':'class="flat"'}><output></output></div>`).join('')
 fill(v);$('one').hidden=still;$('all').setAttribute('aria-pressed',whole);$('one').setAttribute('aria-pressed',!whole);$('back').hidden=!state.tune[sel]||mode!=='adv'
 $('chips').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})
}
const fill=v=>{for(const e of $('sliders').querySelectorAll('input')){const x=v[e.dataset.i],m=e.dataset.m;e.value=m?x*100:x/deg;e.nextElementSibling.textContent=m?round(x*100)+' cm':round(x/deg)+'°'}}
let sliding=null
$('sliders').addEventListener('input',e=>{const i=+e.target.dataset.i;if(!sliding){remember();sliding=baseOf();if(!whole)pause()}const to=sliding.slice();to[i]=e.target.dataset.m?e.target.value/100:e.target.value*deg;const v=tuneTo(sliding,to);fill(v);sliding=v})
$('sliders').addEventListener('change',()=>{sliding=null;sliders();status()})
$('chips').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)pick(k)}
$('kmove').onclick=()=>{kind='move';sliders();rest();dirty=true};$('kturn').onclick=()=>{kind='turn';sliders();rest();dirty=true}
const pick=k=>{sel=k;if(parts[k].move)kind='move';sliders();rest();dirty=true}
$('all').onclick=()=>{whole=true;sliders()};$('one').onclick=()=>{whole=false;pause();sliders()}
$('back').onclick=()=>{remember();delete state.tune[sel];use(make(state));sliders();on='';status()}

// ---------- fingers ----------
const stage=$('stage'),fingers=new Map();let queued=null
const turning=(x,y)=>({kind:'turn',x,y})
stage.addEventListener('pointerdown',e=>{
 if(e.target.closest('button'))return;stage.setPointerCapture(e.pointerId);const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;fingers.set(e.pointerId,[x,y])
 if(fingers.size>1){stroke=null;endGrab();grab=null;return}
 if(drawing){stroke=[[x,y]];grab={kind:'draw'};return}
 look();let best=30,hit=null
 if(mode==='simple'){for(const [k,n,f] of knots){if(k==='ball'&&lock)continue;const p=toScreen(knotAt(k)),d=hypot(p[0]-x,p[1]-y)-(n?6:0);if(d<best){best=d;hit={kind:'knot',knot:k,f}}}}
 else if(!playing){showFilm(film,t);const a=holdAxis(x,y);if(a)hit={kind:'part',part:sel,...a};else for(const k in parts){const p=toScreen(dots[k]()),d=hypot(p[0]-x,p[1]-y);if(d<best){best=d;hit={kind:'part',part:k}}}}
 if(!hit){grab=turning(x,y);return}
 if(hit.kind==='part'){if(hit.part!==sel)pick(hit.part);if(hit.axis==null&&kind!=='move'){grab=null;return}if(!whole)t=frame();hit.from=baseOf();hit.p=dots[sel]()}
 else{hit.was=playing;hit.t0=t;hit.p=knotAt(hit.knot);pause();t=hit.f}
 const s=2*Math.tan(camera.fov*rad/2)*out(hit.p).sub(camera.position).dot(camera.getWorldDirection(new V()))/ch
 if(hit.knot)point=/^[pq]/.test(hit.knot)?hit.knot:'';grab={...hit,x,y,size:s,right:into(new V().setFromMatrixColumn(camera.matrixWorld,0)),up:into(new V().setFromMatrixColumn(camera.matrixWorld,1))};dirty=true
})
stage.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return;const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 if(fingers.size>1){const o=[...fingers].find(f=>f[0]!==e.pointerId)[1],a=fingers.get(e.pointerId);zoom=clamp(zoom*hypot(x-o[0],y-o[1])/max(20,hypot(a[0]-o[0],a[1]-o[1])),.7,4);fingers.set(e.pointerId,[x,y]);dirty=true;return}
 fingers.set(e.pointerId,[x,y]);if(!grab)return
 if(grab.kind==='draw'){if(stroke&&hypot(x-stroke.at(-1)[0],y-stroke.at(-1)[1])>2)stroke.push([x,y]);dirty=true;return}
 if(grab.kind==='turn'){az-=(x-grab.x)*.009;el=clamp(el+(y-grab.y)*.007,-.12,1.5);grab.x=x;grab.y=y;dirty=true;return}
 if(!grab.moved){if(hypot(x-grab.x,y-grab.y)<5)return;grab.moved=true;remember()}
 queued=[x,y]
})
function drag(){// at most once a picture
 if(!queued||!grab?.moved){queued=null;return}const [x,y]=queued;queued=null;const d=grab.right.clone().multiplyScalar((x-grab.x)*grab.size).addScaledVector(grab.up,-(y-grab.y)*grab.size);on=''
 if(grab.kind==='knot'){if(pull(grab.knot,grab.p.clone().add(d))&&$('say').className)rest()}
 else{const to=grab.from.slice(),I=indexOf3();if(grab.axis!=null)to[I[grab.axis]]+=(x-grab.x)*grab.go[0]+(y-grab.y)*grab.go[1];else{to[I[0]]+=d.x;to[I[1]]+=d.y;to[I[2]]+=d.z}box(to);grab.now=tuneTo(grab.now||grab.from,to);fill(grab.now)}
}
function endGrab(){if(!grab)return;drag();if(grab.kind==='knot'){if(grab.moved)play(0);else if(grab.was){t=grab.t0;play()}}if(grab.moved){if(mode==='adv')sliders();status()}dirty=true}
for(const n of ['pointerup','pointercancel'])stage.addEventListener(n,e=>{fingers.delete(e.pointerId)
 if(grab?.kind==='draw'){const l=stroke;stroke=null;setDraw(false);let long=0;if(l)for(let i=1;i<l.length;i++)long+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(n==='pointerup'&&long>40)useLine(l);else rest()}else endGrab();if(!fingers.size)grab=null;dirty=true})
stage.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.7,4);dirty=true},{passive:false})

// ---------- time ----------
const pause=()=>{playing=false;t=frame();$('play').textContent='Play';dirty=true},play=f=>{if(f!=null)t=f;if(t>=N-1)t=0;wait=0;playing=true;$('play').textContent='Pause';dirty=true}
const seek=f=>{pause();t=clamp(round(f),0,N-1);if(mode==='adv'){fill(baseOf());rest()}}
let pulling=false;const fromX=e=>(e.clientX-scale.getBoundingClientRect().left-pad)/(scale.clientWidth-2*pad)*(N-1)
scale.addEventListener('pointerdown',e=>{pulling=true;scale.setPointerCapture(e.pointerId);seek(fromX(e))});scale.addEventListener('pointermove',e=>pulling&&seek(fromX(e)));for(const n of ['pointerup','pointercancel'])scale.addEventListener(n,()=>pulling=false)
scale.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();seek(t+d)}})
const rates=[.1,.25,.5,1];$('rates').onclick=()=>{rate=rates[(rates.indexOf(rate)+1)%4];$('rates').textContent=rate+'×'}
$('play').onclick=()=>{playing?pause():play();rest()}
$('ghost').onclick=()=>{ghost=!ghost;$('ghost').setAttribute('aria-pressed',ghost);dirty=true}
const wasOn=v=>{showWas=v;$('was').className=v?'on':'';dirty=true};$('was').onpointerdown=()=>wasOn(true);for(const n of ['pointerup','pointercancel','pointerleave'])$('was').addEventListener(n,()=>wasOn(false));$('was').oncontextmenu=e=>e.preventDefault()
const setDraw=v=>{drawing=v;$('draw').setAttribute('aria-pressed',v);$('draw').textContent=v?'Draw now':'Draw line';dirty=true}
$('draw').onclick=()=>{pause();t=TOP;setDraw(!drawing);rest()}
function setMode(m){if(still&&m==='simple'){m='adv';if(mode==='adv')say('This one has no line. Tune the parts','note')}mode=m;setDraw(false);$('simple').setAttribute('aria-pressed',m==='simple');$('adv').setAttribute('aria-pressed',m==='adv');$('sp').hidden=m!=='simple'||!bat;$('draw').hidden=$('points').hidden=m!=='simple';$('ap').hidden=m!=='adv';$('saves').hidden=$('acts').hidden=m!=='simple';$('back').hidden=$('kinds').hidden=true;if(m==='adv'){pause();if(t<TOP||t>END||still)t=HIT;sliders()}rest();fit()}
$('simple').onclick=()=>setMode('simple');$('adv').onclick=()=>setMode('adv')
let powering=false;$('power').oninput=e=>{if(!powering){remember();powering=true}const L=clone(state.line);if(!bat)return;L.power=e.target.value/100;on='';tryLine(L)};$('power').onchange=()=>{powering=false;status();play(0)}

const followSays=()=>{const f=round($('follow').value);$('followo').textContent=f<3?'stop':f>99?'full':f+'%'}
let following=false;$('follow').oninput=e=>{if(!following){remember();following=true}const L=clone(state.line);let f=e.target.value/100;if(f<.03)f=0;L.follow=f>.99?1:f;on='';state.line=L;use(make(state));followSays()};$('follow').onchange=()=>{following=false;status();say(state.line.follow<.03?'The bat stops at the ball':early()?'The bat stops early':'Full follow-through','note');play(0)}

// ---------- undo, save ----------
const reload=()=>{use(make(state));if(bat){$('power').value=state.line.power*100;$('follow').value=(state.line.follow??1)*100;followSays()};if(mode==='adv')sliders();status();rest()}
const swap=(from,to)=>{if(!from.length)return;to.push(clone(state));state=from.pop();on='';reload()}
document.addEventListener('click',e=>{const d=e.target.closest('[data-do]')?.dataset.do;if(d==='undo')swap(past,future);if(d==='redo')swap(future,past);if(d==='keep')keep()})
const newId=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16))
function keep(asNew){
 const old=asNew?null:opened(),n=1+max(0,...mine().map(m=>+(m.name.match(/\d+$/)||[0])[0])),m=old||{id:newId(),who,action,name:actions[who].list[action][0].split(':').pop().trim()+' '+n,live:false,made:Date.now()}
 m.data={...clone(state),d:difference(state.line,state.tune)};const ok=shelf.put(m);open1=on=m.id;status();say(ok?m.name+' is saved. '+(m.live?'The game uses it':'Tap “Use in game” when you like it'):'This phone has no room left to save',ok?'note':true)
}
$('use').onclick=()=>{const m=opened();if(!m)return;m.live=!m.live;shelf.put(m);status();const n=mine().filter(x=>x.live).length;say(m.live?(n>1?`The game now picks one of your ${n} moves each time`:'The game now uses this move'):'The game no longer uses this move','note')}
const three=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
const good=s=>s&&typeof s==='object'&&s.tune&&typeof s.tune==='object'&&(still||['A','E','ball'].every(k=>three(s.line?.[k]))&&(three(s.line.m1)&&three(s.line.m2)||[s.line.pre,s.line.post].every(a=>Array.isArray(a)&&a.length<=9&&a.every(p=>Array.isArray(p)&&p.length===4&&p.every(Number.isFinite)))))
const tidy=s=>{const T={};for(const k in s.tune)if(parts[k])T[k]=s.tune[k];return {v:2,line:still?{}:{...line0(),...newLine(s.line)},tune:clone(T)}}
$('saves').onclick=async e=>{const b=e.target.closest('button');if(!b)return
 if(b.id==='drop'){if(b.dataset.sure){shelf.drop(open1);open1=null;on='';past=[];state=fresh();on='start';reload()}else{b.dataset.sure=1;b.textContent='Delete it?'}}
 else if(b.id==='copyNew')keep(true)
 else if(b.id==='copy'){try{await navigator.clipboard.writeText(JSON.stringify({who,action,...state}));say('Copied. Paste it in the chat','note')}catch{say('This browser did not allow copying',true)}}
 else if(b.id==='ask'){try{await navigator.clipboard.writeText(askVideo());say('Copied. Give it to ChatGPT or Claude with your video','note')}catch{say('This browser did not allow copying',true)}}
 else if(b.id==='paste')pasteMove()
 else if(b.dataset.id){remember();const id=b.dataset.id;open1=id==='start'?null:id;state=id==='start'?fresh():tidy(mine().find(s=>s.id===id).data);on=id;reload();if(mode==='simple')play(0)}}
shelf.note=()=>{if(state)status()}

// ---------- paste: a code of the lab, or the answer about a video (video.js) ----------
async function pasteMove(){
 let text='';try{text=await navigator.clipboard.readText()}catch{}
 if(!text.includes('{'))text=prompt('Paste it here')||'';if(!text)return
 let o=null;try{o=JSON.parse(text)}catch{}
 if(o?.line&&good(o)){remember();open1=null;state=tidy(o);on='';reload();if(mode==='simple')play(0);return}
 try{
  const r=readAnswer(text);let key=shotNamed(r.name)
  if(!key){say('Finding the nearest shot','note');const all=Object.keys(actions.batter.list);await Promise.all(all.map(k=>getFilm('batter-'+k)));key=all.map(k=>[unlike(r,k,fiveOf(films['batter-'+k])),k]).sort((a,b)=>a[0]-b[0])[0][1]}
  await openAction('batter',key);await makeFrom(r)
 }catch(e){say(e.message==='film'||e instanceof TypeError?'This could not be loaded. Check the internet':e.message,true)}
}
// The five places become the line. The bat must meet our ball, so the line is drawn onto it.
async function makeFrom(r){
 open1=null;state=fresh();use(make(state));const P=inSpace(r,fiveOf(FILM)),S=PLAN.pts[PLAN.pts.ib].clone(),off=S.clone().sub(P[2]);[0,.5,1,.5,0].forEach((w,i)=>P[i].addScaledVector(off,w))
 P[2]=S;const L=lineFrom(clone(state.line),P,2)
 past=[];future=[];remember();on='';setMode('simple');const full=tryLine(L);status()
 if(full)say(off.length()>.4?'Made, but the points were far off at the hit. Check it':`${actions.batter.list[action][0]} made from your video. Check it, then save`,'note')
 play(0);return {full,off:off.length()}
}

// ---------- choosing who and what ----------
$('who').innerHTML=Object.entries(actions).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('')
const films={};let asked=0
async function getFilm(name){if(films[name])return;const r=await fetch('lab/films/'+name+'.json?v='+(typeof VER==='string'?VER:''));if(!r.ok)throw Error('film');films[name]=await r.json()}
async function openAction(w,a){
 if(!actions[w]?.list[a]){w='batter';a='cover'}
 const n=++asked,name=w+'-'+a;$('who').value=w;const groups={};for(const [k,[label,g]] of Object.entries(actions[w].list))(groups[g]??=[]).push(`<option value="${k}">${label}${shelf.of(w,k).some(m=>m.live)?' ●':''}</option>`)
 $('what').innerHTML=Object.entries(groups).map(([g,o])=>`<optgroup label="${g}">${o.join('')}</optgroup>`).join('');$('what').value=a
 try{await getFilm(name)}catch{if(n===asked)say('This action could not be loaded. Check the internet',true);return}
 if(n!==asked)return
 const same=who===w;openFilm(w,films[name],figureOf(w));action=a;state=fresh();past=[];future=[];grab=null;sel=bat?'face':tool?'chest':'chest';look6=moments.map(m=>m[1]);point='';sets.bat.visible=w==='batter';sets.bowl.visible=w==='bowler';sets.field.visible=w==='fielder'||w==='keeper'
 floorM.material.color.set(colour('--floor'));if(!same){[az,el]=w==='batter'?[.42,.14]:[.55,.14];zoom=1;showLooks()}
 speed0=speeds(gameFilm);const live=mine().find(m=>m.live)||mine().at(-1);open1=live?.id||null;if(live&&good(live.data))state=tidy(live.data);else open1=null;on=open1||'start'
 t=0;kind='turn';whole=true;shown=null;ringMemo={};if(still)mode='adv';setMode(still?'adv':mode);reload();if(!still&&!reduced)play(0);try{history.replaceState(null,'','#'+name)}catch{}
}
$('who').onchange=e=>openAction(e.target.value,Object.keys(actions[e.target.value].list)[0]);$('what').onchange=e=>openAction(who,e.target.value)
$('close').onclick=()=>{if(parent!==window)parent.postMessage('lab-close',location.origin);else location.href='./'}

// ---------- go ----------
let then=0
function tick(now){
 requestAnimationFrame(tick);const dt=min(.05,(now-then)/1000);then=now;drag()
 if(playing){if(wait>0){wait-=dt;if(wait<=0)t=0}else{t+=dt*FPS*rate;if(t>=N-1){t=N-1;wait=.5}}dirty=true}
 if(dirty&&film.length)draw()
}
new ResizeObserver(fit).observe(stage);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paintRoom)
new MutationObserver(paintRoom).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
fit();paintRoom()
{const [w,...a]=location.hash.slice(1).split('-');openAction(w||'batter',a.join('-')||'cover').then(()=>{$('load').remove();requestAnimationFrame(tick);shelf.sync()})}
window.lab={films,getFilm,makeFrom,openAction,shelf,get who(){return who},get action(){return action},get state(){return state},get film(){return film},get t(){return t},get plan(){return PLAN},knots:()=>knots.map(([k])=>[k,...toScreen(knotAt(k))]),hold:()=>gizmo(),path:()=>film.map(f=>toScreen(new V(...f.mid))),dot:k=>toScreen(dots[k]()),seek,jerk,missBy:()=>missBy(film,state.line),offLine:()=>offLine(PLAN,film),view:(a,b)=>{az=a;el=b;dirty=true}}
}
