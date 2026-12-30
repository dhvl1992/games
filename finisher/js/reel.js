"use strict"
// ---------- the highlight film after a match ----------
// While you play, only the numbers of the best balls are kept (the shot itself, who, where everybody stood): no video, no load. The next match forgets them.
// Afterwards they are played again as one film, cut to our own music (assets/sounds/reel.mp3, made by assets/sounds/make/reel.py):
// a fast rush in, time nearly stops at the bat, the stumps or the hands while the camera glides round, then full speed and a whip to the next.
const beatLen=60/140,reelIntro=4*beatLen,reelClip=8*beatLen,reelEnd=8*beatLen,reelKey=4*beatLen
const reelParts={intro:[.05,3.1143],clip:[[3.1643],[7.9929],[12.8214],[17.65]],clipLong:4.8286,end:[22.4786,6.0286]}
let moments=[],reel=null,reelSeen=false,reelFile=null
clips.reel='reel.mp3'

// ---------- which balls ----------
function reelKind(s){
 const w=s.wicket,out=w&&!(s.pardon&&w!=='Run out')
 if(out&&w==='Bowled')return ['stumps',s.crushed?13:11,s.crushed?'Toe crusher!':'Bowled!']
 if(out&&w==='Stumped')return ['hands',9,'Stumped!']
 if(out&&w==='Caught'&&s.act)return ['hands',s.act.fly||s.act.kind==='leap'?13:s.act.kind==='dive'?12:7,'Caught!']
 if(out&&w==='LBW')return ['bat',6,'LBW!']
 if(out||w)return null
 if(s.saved&&s.act)return ['hands',10,s.tipped?'What a save!':'Saved!']
 if(s.spill&&s.act)return ['hands',6,'Dropped!']
 if(!s.miss&&!s.edge&&s.run===6)return ['bat',8,'Six!']
 if(!s.miss&&!s.edge&&s.run===4)return ['bat',4,'Four!']
 return null
}
settle=(old=>function(){
 const s=shot;if(!s||s.scored||!s.decided||!s.path){old();return}
 const kind=reelKind(s),still=kind&&{active,who:attack.map(a=>a.who),bowlers:bowlers.slice(),around,striker:{...striker},partner:{...partner},field:field.map(p=>[p.base.clone(),p.slot,p.a]),over:(20-oversLeft+floor(history.length/6))+'.'+(history.length%6+1)}
 old()
 if(!kind)return
 const last=score>=target||!balls||outs===10
 moments.push({s,kind:kind[0],word:kind[2],still,no:moments.at(-1)?.no+1||1,worth:kind[1]+(18-balls)/7+(last?6:0)})
 // Only the best eight are kept.
 if(moments.length>8)moments.splice(moments.indexOf(moments.reduce((a,b)=>b.worth<a.worth?b:a)),1)
})(settle)
const bestMoments=()=>moments.slice().sort((a,b)=>b.worth-a.worth).slice(0,5).sort((a,b)=>a.no-b.no)
function forgetReel(){moments=[];reelSeen=false;reelFile=null}
reset=(old=>function(again){if(reel)endReel(true);forgetReel();old(again)})(reset)

// ---------- time ----------
// How fast the match runs at each moment of a clip, and with that where in the match we are. 0 is the moment itself.
const reelPace={bat:[1.55,.13,3.0],stumps:[1.55,.10,1.5],hands:[1.5,.13,1.25]}
function reelSpeed(kind,t){
 const [a,slow,b]=reelPace[kind]
 return t<reelKey?lerp(a,slow,ease(clamp((t-.50)/.62))):lerp(slow,b,ease(clamp((t-2.42)/.62)))
}
const reelTimes={}
function reelAt(kind,t){
 let q=reelTimes[kind]
 if(!q){q=reelTimes[kind]=[0];const h=1/240;for(let i=1;i<=reelClip/h+2;i++)q.push(q[i-1]+reelSpeed(kind,(i-.5)*h)*h);const zero=q[round(reelKey/h)];for(let i=0;i<q.length;i++)q[i]-=zero}
 const x=clamp(t*240,0,q.length-1.001),i=floor(x);return lerp(q[i],q[i+1],x-i)
}

// ---------- the picture ----------
const reelView=document.createElement('canvas'),rc=reelView.getContext('2d');reelView.id='reelView';$('fx').after(reelView)
const reelHint=document.createElement('div');reelHint.id='reelHint';reelHint.textContent='Tap to skip';reelView.after(reelHint)
function setScene(m){
 const {still:k,s}=m
 ;({active,around}=k);attack.forEach((a,i)=>a.who=k.who[i]);bowlers=k.bowlers;striker=k.striker;partner=k.partner
 shot=s;s.cut='reel';s.holder=null;s.grip=null;s.direct=null;s.lens=s.look=s.cameraSide=null;if(s.act)s.act.thump=true
 field.forEach((p,i)=>{p.base.copy(k.field[i][0]);p.slot=k.field[i][1];p.a=k.field[i][2]})
 dressBatters();dressFielders();resetPlayers();dust.length=0
 for(const p of players)p.snap=p.fresh=true
}
function playMoment(m,t){
 const s=m.s,r=reelAt(m.kind,t),v=new V();let pose,rest=0,broken=0,focus=hitter.position
 runner.hidden=ump.hidden=bowler.hidden=false
 if(m.kind==='hands'){
  const at=s.time+min(0,r);rest=max(0,r)
  if(at<0)incomingPosition(s,max(0,s.incoming+at/s.scale),v);else sample(s,at,v)
  if(s.wicket==='Stumped')broken=max(0,rest-stumpTime3)
  if(s.spill&&rest>0&&s.beyond)beyondAt(s,rest,v)
  moveField(s,max(0,at),rest);coverWickets(s,max(0,at),rest)
  const f=(s.fielder||s.pursuit).p;focus=f.position;pose=s.contact+at+rest;f.fig.palms(r>-.4&&r<(s.spill?.03:.05))
 }else{
  const key=m.kind==='stumps'?s.time:0,q=r+key// from the bat
  if(q<0){pose=s.contact+q*s.scale;if(pose>=s.release)incomingPosition(s,max(0,s.incoming+q),v)}
  else{
   pose=s.contact+q;sample(s,min(s.time,q),v);rest=max(0,q-s.time)
   if(m.kind==='stumps'){broken=max(0,r);if(broken&&s.beyond)beyondAt(s,broken,v)}
   else if(s.padHit){if(rest&&s.beyond)beyondAt(s,rest,v)}
   else{if(rest&&s.beyond)beyondAt(s,rest,v);if(s.act||s.pursuit){moveField(s,min(s.time,q),0);coverWickets(s,min(s.time,q),0)}}
  }
 }
 reel.v=v;reel.t=t;reel.m=m;reel.held=pose<s.release;reel.r=r
 s.filmBall=v;ball.visible=true;ball.position.copy(v);drawDust(.004)
 show(pose,broken,focus,6,rest)
}
// Called when everybody has his pose. The rush in, the glide round him, the way out.
directCut=(old=>function(s){if(s.cut==='reel')reelCamera(s);else old(s)})(directCut)
const mixV=(a,b,k)=>a.clone().lerp(b,k)
function reelCamera(s){
 const {t,m}=reel,side=batSide(),into=ease(clamp(t/1.15)),glide=clamp((t-.9)/2.0),out=ease(clamp((t-2.55)/.75)),flip=reel.i%2?-1:1
 if(reel.held&&bowler.hand)ball.position.copy(bowler.hand)
 let c,angle,r,y,tall,width,ground=.22
 if(m.kind==='bat'){
  c=mixV(hitter.position,s.impact,.35);c.y=lerp(1.3,s.padHit?.62:.96,into);angle=side*(2.62-.75*glide-.35*(1-into));r=lerp(19,3.9,into)-.45*glide;y=lerp(3.4,.62,into)+.25*glide;tall=lerp(5.4,2.3,into);width=lerp(4.4,1.42,into)
 }else if(m.kind==='stumps'){
  c=new V(.03*side,lerp(1.2,.50,into),lerp(9.4,9.98,into));angle=side*(1.55-.95*glide);r=lerp(15,2.9,into)-.35*glide;y=lerp(3.2,.36,into)+.16*glide;tall=lerp(4.8,1.40,into);width=lerp(4,.92,into)
 }else{
  const f=(s.fielder||s.pursuit).p,a=s.act,dive=a.kind==='dive',chest=joint(f,'chest')
  if(s.look==null)s.look=dive?Math.atan2(a.dir[0],a.dir[1]):Math.atan2(-a.end.x,9-a.end.z)
  if(s.cameraSide==null)s.cameraSide=infield(f.position,1.1,6)(s.look)
  if(f.palm&&f.act===a&&!(a.spill&&f.clock>.02)&&!a.tip)ball.position.lerp(f.palm,ease(clamp((f.clock+.06)/.06)))
  const near=chest.clone().add(ball.position.clone().sub(chest).multiplyScalar(reel.r<0?.30:s.spill?.15:.25).clampLength(0,.75)),gap=min(2.6,hypot(chest.x-ball.position.x,chest.z-ball.position.z))
  c=near;c.y=clamp(near.y,.55,1.75);angle=s.look+s.cameraSide*(1.45-.85*glide);r=lerp(15,4.3,into);y=max(.34,lerp(3.0,dive?.52:.85,into));tall=max(lerp(4.8,1.95,into),reel.r<0?gap*.9:0);width=max(lerp(4,1.45,into),reel.r<0?gap*1.35:0)
  for(const extra of players)if(extra!==f&&extra!==hitter&&extra.position.distanceTo(f.position)<5)extra.fig.root.visible=false
 }
 // At the moment itself the lens jumps a little closer, and falls back.
 const punch=.13*Math.exp(-max(0,t-reelKey)*3.4)*(t>=reelKey?1:0);tall*=1-punch;width*=1-punch
 lensAt(c,angle,r,y,tall,width)
 if(m.kind==='bat'&&out>0&&!s.miss){// away with the ball, over the man or the rope
  const e=camera.position,b=ball.position,dx=b.x-e.x,dz=b.z-e.z,d=max(3,hypot(dx,dz)),to=Math.atan2(dx,-dz),f=lerp(F/H,clamp(d/7,.9,3.4),out),turn=wrapA(to-yaw)
  setCamera(e.x,e.y+1.2*out,e.z,yaw+turn*out,lerp(horizon/H,.5+f*(clamp(b.y,0,60)-e.y-1.2*out)/d,out),f)
 }
 // Whip in and whip out: the end of one clip and the start of the next turn the same way.
 const wayIn=reel.i?1.5*(1-clamp(t/.20))**3:0,wayOut=clamp((t-reelClip+.17)/.17)**3*1.5,shake=t>=reelKey?.011*Math.exp(-(t-reelKey)*7)*sin(t*95):0
 setCamera(camera.position.x,camera.position.y,camera.position.z,yaw+wayOut-wayIn+shake,horizon/H+shake*.7,F/H)
 camera.rotation.z=flip*(.055-.11*glide)*into*(1-out);camera.updateMatrixWorld()
}
function groundShot(k,way,from){
 for(const p of players)p.hidden=false
 shot=null;const [x,y,z,ax,ay,az,lens]=tourWays[way](k),d=hypot(ax-x,az-z)
 setCamera(x,y,z,Math.atan2(ax-x,z-az),.50-lens*(y-ay)/d,lens);camera.rotation.z=from*(1-k)*.12;camera.updateMatrixWorld()
 showBall(null);show(0,0,tourEye,40)
}
// ---------- letters and light on top ----------
const reelText=(word,x,y,size,font,fill,shade=.75)=>{rc.font=size+'px '+font;rc.textAlign='center';rc.textBaseline='middle';rc.shadowColor='rgba(0,0,0,'+shade+')';rc.shadowBlur=size*.25;rc.shadowOffsetY=size*.04;rc.fillStyle=fill;rc.fillText(word,x,y);rc.shadowColor='transparent';rc.shadowBlur=0;rc.shadowOffsetY=0}
function paintReel(blur,flash,letters){
 const now=reelNow();blur=blur**(clamp(now-(reel.drawn??now-.0167),.004,.2)*60);reel.drawn=now// the trail is as long on a slow phone as on a quick one
 const w=reelView.width,h=reelView.height
 rc.globalAlpha=1-blur;rc.drawImage(view,0,0,w,h);rc.globalAlpha=1
 const g=rc.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(8,12,24,.50)');g.addColorStop(.2,'rgba(8,12,24,0)');g.addColorStop(.68,'rgba(8,12,24,0)');g.addColorStop(1,'rgba(8,12,24,.62)')
 rc.globalAlpha=1-blur;rc.fillStyle=g;rc.fillRect(0,0,w,h);rc.globalAlpha=1
 letters?.(w,h,min(w,h*.5625))
 if(flash>.01){rc.fillStyle='rgba(255,250,235,'+min(.9,flash)+')';rc.fillRect(0,0,w,h)}
}
const slam=(q,big=1.7)=>q<=0?0:q<.13?lerp(big,.96,ease(q/.13)):lerp(.96,1,clamp((q-.13)/.08))
function reelTitle(t){
 paintReel(t<.1?0:.35*(1-clamp(t/1.2)),.8*Math.exp(-t*7),(w,h,u)=>{
  const a=slam(t-.04),b=slam(t-beatLen*2,1.4)
  if(a)reelText(bowlingSide()+' v '+battingSide(),w/2,h*.43,min(u*.092*a,1.55*u*a/(bowlingSide()+battingSide()+' v ').length),'Bar','#fff')
  if(b)reelText('Highlights',w/2,h*.50,u*.17*b,'Sport','#ffd25e')
 })
}
function reelWords(m,t){
 const fast=1-clamp((t-.25)/.7),leave=clamp((t-2.75)/.5),blur=clamp(.62*fast+.60*leave)*.92,flash=.55*Math.exp(-t*13)+.42*(t>=reelKey?Math.exp(-(t-reelKey)*11):0)
 paintReel(blur,flash,(w,h,u)=>{
  const q=t-reelKey-.05,a=slam(q),gone=1-clamp((t-3.0)/.22);if(!a||!gone)return
  rc.globalAlpha=gone;const good=m.word==='Six!'||m.word==='Four!'||m.word==='Dropped!'
  reelText(m.word,w/2,h*.775,min(u*.20,1.75*u/m.word.length)*a,'Sport',good?'#ffffff':'#ffd25e')
  const line=m.s.batter.name+'  ·  '+(m.s.wicket?'b ':'off ')+m.still.who[m.still.active].name+'  ·  '+m.still.over,k=ease(clamp((q-.12)/.22))
  if(k){rc.globalAlpha=gone*k;reelText(line,w/2+(1-k)*u*.12,h*.842,u*.060,'Bar','#fff',.8)}rc.globalAlpha=1
 })
}
function reelLast(t){
 paintReel(.30*(1-clamp(t/.5)),.8*Math.exp(-t*8),(w,h,u)=>{
  const win=score<target-1,tie=score===target-1,line=tie?'Match tied':(win?bowlingSide()+' win by '+(target-1-score)+' run'+(target-1-score===1?'':'s'):battingSide()+' win by '+(10-outs)+' wicket'+(outs===9?'':'s')),a=slam(t-.04),b=slam(t-beatLen*3.5,1.5)
  if(a)reelText(line,w/2,h*.44,min(u*.10,1.75*u/line.length)*a,'Bar','#fff')
  if(b)reelText('Finisher',w/2,h*.51,u*.19*b,'Sport','#ffd25e')
  const dark=clamp((t-reelEnd+.45)/.45);if(dark){rc.fillStyle='rgba(6,9,18,'+dark+')';rc.fillRect(0,0,w,h)}
 })
}

// ---------- sound ----------
function reelSound(){
 if(!audioCtx||!buffers.reel)return
 const bus=audioCtx.createGain();bus.gain.value=.55;bus.connect(master);reel.bus=bus;reel.nodes=[]
 const put=(at,from,len)=>{const n=audioCtx.createBufferSource();n.buffer=buffers.reel;n.connect(bus);n.start(reel.zero+at,from,len);reel.nodes.push(n)}
 put(0,...reelParts.intro);reel.list.forEach((m,i)=>put(reelIntro+i*reelClip,reelParts.clip[i%4][0],reelParts.clipLong));put(reelIntro+reel.list.length*reelClip,...reelParts.end)
}
function reelNoise(m,t){
 const once=(id,at,f)=>{if(t>=at&&t<at+.4&&!reel.said[id]){reel.said[id]=true;f()}},s=m.s
 once('key',reelKey,()=>{
  if(m.kind==='stumps'){clip('stumps',1.1,.86);eruption(.8,.10)}
  else if(m.kind==='hands'){if(s.wicket==='Stumped')clip('stumps',.9,.9);clip('glove',1.1,.82);if(s.spill)clip('oooh',1,1,.05);else eruption(.75,.12)}
  else if(!s.miss){clip('bat',1.5,.80);clip('crack',.9,.86);eruption(.6,.35,'cheer')}else{clip('pitch',1,.8);eruption(.6,.3)}
 })
}

// ---------- the film from start to end ----------
const reelNow=()=>reel.sound?audioCtx.currentTime:performance.now()*.001
function startReel(save=false,again=false){
 const list=bestMoments();if(list.length<2||reel)return false
 reelSeen=true
 wake();load('reel')
 const here={active,around,who:attack.map(a=>a.who),bowlers,striker,partner,shot,field:field.map(p=>[p.base.clone(),p.slot,p.a]),phase}
 endParty();clearStamp();document.body.classList.remove('joy','final','cupfilm','live');document.body.classList.add('reel');$('result').className='';view.style.transform='';drawBeam(null);pitchMark.visible=aimSpot.visible=landMark.visible=false;c.clearRect(0,0,W,H)
 const k=min(1,1080/view.width);reelView.width=round(view.width*k/2)*2;reelView.height=round(view.height*k/2)*2
 reel={list,here,save,again,i:-1,said:{},sound:false,zero:0,wait:performance.now(),seen:-1,touch:tourTurn}
 reelHint.textContent=save?'Saving. A tap stops it':'Tap to skip'
 touring=null;phase='replay';elapsed=0;paused=false;lastFrame=performance.now()
 const from=bestSide[venue][0]+PI;reel.from=from
 ambience('hush');return true
}
// The music leads: every picture asks it what time it is. Without sound the clock on the wall does.
function beginReel(){
 reel.sound=!!(buffers.reel&&audioCtx?.state==='running')
 reel.zero=(reel.sound?audioCtx.currentTime:performance.now()*.001)+.12;reel.begun=true
 if(reel.sound)reelSound()
 if(reel.save)startTape()
}
function reelFrame(){
 if(!reel.begun){// the music may still be on its way: wait for it a moment, not longer
  if(!buffers.reel&&!muted&&performance.now()-reel.wait<2500){rc.fillStyle='#080c18';rc.fillRect(0,0,reelView.width,reelView.height);return}
  beginReel()
 }
 const t=reelNow()-reel.zero,n=reel.list.length;if(t<0)return
 if(t<reelIntro){touring={from:reel.from};groundShot(clamp(t/reelIntro)**.8,0,1);touring=null;reelTitle(t)}
 else if(t<reelIntro+n*reelClip){
  const i=floor((t-reelIntro)/reelClip),q=t-reelIntro-i*reelClip,m=reel.list[i]
  if(i!==reel.i){reel.i=i;reel.said={};setScene(m)}
  playMoment(m,q);reelNoise(m,q);reelWords(m,q)
 }else if(t<reelIntro+n*reelClip+reelEnd){const q=t-reelIntro-n*reelClip;if(reel.i<n){reel.i=n;reel.said={};shot=null;resetPlayers()}touring={from:reel.from};groundShot(.15+.75*ease(clamp(q/reelEnd)),2,-1);touring=null;reelLast(q)}
 else if(!reel.stopping)endReel()
 tape?.draw()
}
function endReel(quiet=false){
 if(!reel||reel.stopping)return
 const q=reel,done=()=>{
  reel=null;camera.rotation.z=0
  for(const m of q.list){m.s.cut='';m.s.fielder?.p.fig.palms(false)}
  if(q.bus){const at=audioCtx.currentTime;q.bus.gain.setTargetAtTime(0,at,.08);for(const x of q.nodes)try{x.stop(at+.5)}catch{}}
  const h=q.here;({active,around,bowlers,striker,partner,shot}=h);attack.forEach((a,i)=>a.who=h.who[i]);field.forEach((p,i)=>{p.base.copy(h.field[i][0]);p.slot=h.field[i][1];p.a=h.field[i][2]})
  document.body.classList.remove('reel','replaying','cinema');clearStamp();dust.length=0
  if(!quiet){resetPlayers();phase='end';if(q.again){paused=true;ambience('menu');$('menu').showModal()}else showEnd(true)}
 }
 if(tape&&!quiet){q.stopping=true;tape.stop(done)}else{tape?.stop();done()}
}
replay=(old=>function(t){if(reel)reelFrame();else old(t)})(replay)
finishReplay=(old=>function(){if(!reel)old();else if(reelNow()-reel.zero>.4||!reel.begun)endReel()})(finishReplay)

// ---------- keep it: the film is played once more and written to a video ----------
let tape=null
const tapeKinds=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm']
const canTape=()=>!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&tapeKinds.some(k=>MediaRecorder.isTypeSupported(k)))
function startTape(){
 const kind=tapeKinds.find(k=>MediaRecorder.isTypeSupported(k));if(!kind)return
 const sheet=document.createElement('canvas'),tall=portrait;sheet.width=tall?720:1280;sheet.height=tall?1280:720
 const x=sheet.getContext('2d'),stream=sheet.captureStream(30);let ear=null
 if(reel.sound){ear=audioCtx.createMediaStreamDestination();(muted?reel.bus:room).connect(ear);for(const a of ear.stream.getAudioTracks())stream.addTrack(a)}
 const bits=[],rec=new MediaRecorder(stream,{mimeType:kind,videoBitsPerSecond:7e6,audioBitsPerSecond:160000});rec.ondataavailable=e=>{if(e.data.size)bits.push(e.data)}
 let whole=false,after=null
 rec.onstop=async()=>{
  if(ear)try{(muted?reel?.bus||master:room).disconnect(ear)}catch{}
  for(const a of stream.getTracks())a.stop();tape=null
  if(whole){
   const type=kind.split(';')[0],mp4=type.endsWith('mp4');let film=new Blob(bits,{type})
   if(mp4)try{film=wholeMp4(await film.arrayBuffer())}catch(e){console.warn('The recording stays as it came',e)}
   reelFile=new File([film],'finisher-highlights.'+(mp4?'mp4':'webm'),{type});keepFile()
  }
  after?.()
 }
 tape={
  draw(){const w=reelView.width,h=reelView.height,k=max(sheet.width/w,sheet.height/h);x.drawImage(reelView,(sheet.width-w*k)/2,(sheet.height-h*k)/2,w*k,h*k)},
  stop(f){const n=reel?.list.length||0;whole=!!f&&reelNow()-reel.zero>=reelIntro+n*reelClip+reelEnd-.1;after=f;if(rec.state!=='inactive')rec.stop();else f?.()}
 }
 tape.draw();rec.start(1000)
}
function keepFile(){const a=document.createElement('a');a.href=URL.createObjectURL(reelFile);a.download=reelFile.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}

// ---------- after the match ----------
const showEnd=modal
modal=function(done){
 if(!done){if(reel)endReel();else showEnd(done);return}
 if(!reelSeen&&!compact&&!calm&&moments.length>1&&startReel())return
 showEnd(true)
}
const reelRow=()=>{
 $('menu').querySelector('.reelrow')?.remove()
 if(phase!=='end'||moments.length<2||!$('menu').open)return
 const row=document.createElement('div');row.className='reelrow';$('details').before(row)
 const add=(word,f)=>{const b=document.createElement('button');b.textContent=word;b.onclick=f;row.append(b)},again=save=>()=>{sound('tap');$('menu').close();paused=false;if(!muted)audioCtx?.resume();startReel(save,true)}
 add('Highlights',again(false))
 if(reelFile){
  add('Download',keepFile)
  if(navigator.canShare?.({files:[reelFile]}))add('Share',()=>navigator.share({files:[reelFile]}).catch(()=>{}))
 }else if(canTape())add('Save video',again(true))
}
new MutationObserver(reelRow).observe($('menu'),{attributes:true,attributeFilter:['open']})
