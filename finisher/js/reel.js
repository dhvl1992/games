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
 if(!s.miss&&!s.edge&&s.run===4)return ['bat',day5?2:4,'Four!']
 if(day5&&s.miss&&!s.leave&&!s.duck&&!s.wide&&!s.padHit&&nearStumps(s))return ['bat',3,'Beaten!']
 return null
}
settle=(old=>function(){
 const s=shot;if(!s||s.scored||!s.decided||!s.path){old();return}
 const kind=reelKind(s),still=kind&&{active,who:attack.map(a=>a.who),bowlers:bowlers.slice(),around,striker:{...striker},partner:{...partner},field:field.map(p=>[p.base.clone(),p.slot,p.a]),over:(dayOvers-oversLeft+floor(history.length/6))+'.'+(history.length%6+1)}
 old()
 if(!kind)return
 const last=score>=target||!balls||outs===10
 moments.push({s,kind:kind[0],word:kind[2],still,no:moments.at(-1)?.no+1||1,worth:kind[1]+(day5?0:(18-balls)/7)+(last?6:0)})
 // Only the best eight are kept. A Test has a longer film.
 if(moments.length>(day5?14:8))moments.splice(moments.indexOf(moments.reduce((a,b)=>b.worth<a.worth?b:a)),1)
})(settle)
const bestMoments=()=>moments.slice().sort((a,b)=>b.worth-a.worth).slice(0,day5?10:5).sort((a,b)=>a.no-b.no)
function forgetReel(){moments=[];reelSeen=false;reelFile=null}
reset=(old=>function(again){if(making)making.stop();if(reel)endReel(true);forgetReel();old(again)})(reset)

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
  const win=wonIt(),tie=tiedIt(),line=tie?'Match tied':timeUp()?'Match drawn':(win?bowlingSide()+' win by '+(target-1-score)+' run'+(target-1-score===1?'':'s'):battingSide()+' win by '+(10-outs)+' wicket'+(outs===9?'':'s')),a=slam(t-.04),b=slam(t-beatLen*3.5,1.5)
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
// What you hear at the moment itself: [recording, how loud, how fast, seconds later].
function reelHits(m){
 const s=m.s
 if(m.kind==='stumps')return [['stumps',1.1,.86,0],['roar',.8,1,.10]]
 if(m.kind==='hands')return [...(s.wicket==='Stumped'?[['stumps',.9,.9,0]]:[]),['glove',1.1,.82,0],s.spill?['oooh',1,1,.05]:['roar',.75,1,.12]]
 return s.miss?[['pitch',1,.8,0],['roar',.6,1,.3]]:[['bat',1.5,.80,0],['crack',.9,.86,0],['cheer',.6,1,.35]]
}
function reelNoise(m,t){
 if(t<reelKey||t>=reelKey+.4||reel.said.key)return
 reel.said.key=true
 for(const [n,vol,rate,wait] of reelHits(m))n==='roar'||n==='cheer'?eruption(vol,wait,n):clip(n,vol,rate,wait)
}

// ---------- the film from start to end ----------
const reelNow=()=>reel.clock!=null?reel.clock:reel.sound?audioCtx.currentTime:performance.now()*.001
const sceneNow=()=>({active,around,who:attack.map(a=>a.who),bowlers,striker,partner,shot,field:field.map(p=>[p.base.clone(),p.slot,p.a])})
function sceneBack(h){({active,around,bowlers,striker,partner,shot}=h);attack.forEach((a,i)=>a.who=h.who[i]);field.forEach((p,i)=>{p.base.copy(h.field[i][0]);p.slot=h.field[i][1];p.a=h.field[i][2]})}
function startReel(save=false,again=false){
 const list=bestMoments();if(list.length<2||reel||making)return false
 reelSeen=true
 wake();load('reel')
 const here=sceneNow()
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
function reelPicture(t){
 const n=reel.list.length
 if(t<reelIntro){touring={from:reel.from};groundShot(clamp(t/reelIntro)**.8,0,1);touring=null;reelTitle(t)}
 else if(t<reelIntro+n*reelClip){
  const i=floor((t-reelIntro)/reelClip),q=t-reelIntro-i*reelClip,m=reel.list[i]
  if(i!==reel.i){reel.i=i;reel.said={};setScene(m)}
  playMoment(m,q);if(reel.clock==null)reelNoise(m,q);reelWords(m,q)
 }else if(t<reelIntro+n*reelClip+reelEnd){const q=t-reelIntro-n*reelClip;if(reel.i<n){reel.i=n;reel.said={};shot=null;resetPlayers()}touring={from:reel.from};groundShot(.15+.75*ease(clamp(q/reelEnd)),2,-1);touring=null;reelLast(q)}
 else return false
 return true
}
function reelFrame(){
 if(!reel.begun){// the music may still be on its way: wait for it a moment, not longer
  if(!buffers.reel&&!muted&&performance.now()-reel.wait<2500){rc.fillStyle='#080c18';rc.fillRect(0,0,reelView.width,reelView.height);return}
  beginReel()
 }
 const t=reelNow()-reel.zero;if(t<0)return
 if(!reelPicture(t)&&!reel.stopping)endReel()
 tape?.draw()
}
function endReel(quiet=false){
 if(!reel||reel.stopping)return
 const q=reel,done=()=>{
  reel=null;camera.rotation.z=0
  for(const m of q.list){m.s.cut='';m.s.fielder?.p.fig.palms(false)}
  if(q.bus){const at=audioCtx.currentTime;q.bus.gain.setTargetAtTime(0,at,.08);for(const x of q.nodes)try{x.stop(at+.5)}catch{}}
  sceneBack(q.here)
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
 const add=(word,f)=>{const b=document.createElement('button');b.textContent=word;b.onclick=f;b.disabled=!f;row.append(b);return b}
 const play=save=>{$('menu').close();paused=false;if(!muted)audioCtx?.resume();startReel(save,true)}
 add('Highlights',making?null:()=>{sound('tap');play(false)})
 if(making)making.button=add('Saving '+round(making.part*100)+'%',null)
 else if(reelFile){
  if(navigator.canShare?.({files:[reelFile]}))add('Share video',()=>navigator.share({files:[reelFile]}).catch(()=>{}))
  else add('Download again',keepFile)
 }else if(canMake()||canTape())add('Save video',async()=>{sound('tap');if(!canMake()||!await makeFilm()&&!making&&!reelFile&&phase==='end')if(canTape())play(true)})
}
new MutationObserver(reelRow).observe($('menu'),{attributes:true,attributeFilter:['open']})

// ---------- the video is made behind the screen ----------
// Not filmed while it plays: every picture is drawn for the file, one after the other, as fast as the phone can, and the sound is mixed beside it.
// So nobody has to watch, no picture is missing on a slow phone, and it has sound even when the game is mute.
let making=null
const canMake=()=>!!(window.VideoEncoder&&window.AudioEncoder&&window.OfflineAudioContext)
const filmRate=30
const note1=document.createElement('div');note1.id='filmNote';note1.setAttribute('role','status');note1.popover='manual';document.body.append(note1)
let noteTimer=0
function tellFilm(text,ms=3600){
 note1.textContent=text;try{note1.hidePopover?.()}catch{}try{note1.showPopover?.()}catch{}
 clearTimeout(noteTimer);if(ms)noteTimer=setTimeout(()=>{try{note1.hidePopover?.()}catch{}},ms)
}
// The same music and sounds as on the screen, in one go.
async function filmSound(list,length){
 const off=new OfflineAudioContext(2,Math.ceil(length*48000),48000),names=new Set(['reel',...list.flatMap(m=>reelHits(m).map(h=>h[0]))]),has={}
 await Promise.all([...names].map(async n=>{const d=await grab(n);if(d)try{has[n]=await off.decodeAudioData(d.slice(0))}catch{}}))
 const soft=off.createDynamicsCompressor();soft.threshold.value=-9;soft.ratio.value=8;soft.attack.value=.002;soft.release.value=.18;soft.connect(off.destination)
 const put=(n,at,vol,rate=1,from=0,len=null,fade=0)=>{if(!has[n])return;const s=off.createBufferSource(),g=off.createGain();s.buffer=has[n];s.playbackRate.value=rate;g.gain.value=vol;if(fade)g.gain.setTargetAtTime(0,fade,.15);s.connect(g).connect(soft);len?s.start(at,from,len):s.start(at,from)}
 const [i0,i1]=reelParts.intro,[e0,e1]=reelParts.end,last=reelIntro+list.length*reelClip
 put('reel',0,.55,1,i0,i1);put('reel',last,.55,1,e0,e1)
 list.forEach((m,i)=>{
  const at=reelIntro+i*reelClip;put('reel',at,.55,1,reelParts.clip[i%4][0],reelParts.clipLong)
  for(const [n,vol,rate,wait] of reelHits(m))put(n,at+reelKey+wait,vol*(n==='roar'||n==='cheer'?1.35*crowdSize():1),rate,0,null,n==='roar'||n==='cheer'?at+reelClip+reelKey:0)
 })
 return off.startRendering()
}
async function encodeSound(sound,stopped){
 const kinds=[{codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000},{codec:'opus',sampleRate:48000,numberOfChannels:2,bitrate:160000}]
 let how=null;for(const k of kinds)if((await AudioEncoder.isConfigSupported(k).catch(()=>null))?.supported){how=k;break}
 if(!how)return null
 const samples=[];let head=null,wrong=null
 const enc=new AudioEncoder({output(c,meta){const d=new Uint8Array(c.byteLength);c.copyTo(d);if(meta?.decoderConfig?.description&&!head){const h=meta.decoderConfig.description;head=new Uint8Array(ArrayBuffer.isView(h)?h.buffer.slice(h.byteOffset,h.byteOffset+h.byteLength):h.slice(0))}samples.push({data:d,at:c.timestamp,len:c.duration})},error(e){wrong=e}})
 enc.configure(how);const n=4800,L=sound.getChannelData(0),R=sound.getChannelData(1)
 for(let i=0;i<sound.length&&!wrong&&!stopped();i+=n){
  const m=min(n,sound.length-i),two=new Float32Array(m*2);two.set(L.subarray(i,i+m));two.set(R.subarray(i,i+m),m)
  const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:m,numberOfChannels:2,timestamp:round(i/48000*1e6),data:two});enc.encode(a);a.close()
  if(enc.encodeQueueSize>20)await breath()
 }
 if(wrong)throw wrong;await enc.flush();enc.close()
 return {codec:how.codec,head,samples}
}
// Let the phone answer a finger between two pictures. (A timer would sleep while you look at another app.)
const turns=new MessageChannel(),waiting=[];turns.port1.onmessage=()=>waiting.shift()?.()
const breath=()=>new Promise(r=>{waiting.push(r);turns.port2.postMessage(0)})
async function filmEncoder(sizes,take,fail){
 for(const [w,h] of sizes)for(const codec of ['avc1.640028','avc1.4D0028','avc1.42E028','avc1.42E01F']){
  const how={codec,width:w,height:h,bitrate:w*h>1e6?9e6:5.5e6,framerate:filmRate,latencyMode:'quality',avc:{format:'avc'}}
  if(!(await VideoEncoder.isConfigSupported(how).catch(()=>null))?.supported)continue
  const enc=new VideoEncoder({output:take,error:fail});enc.configure(how);return {enc,w,h}
 }
 return null
}
async function makeFilm(){
 const list=bestMoments();if(making||reel||list.length<2)return false
 const length=reelIntro+list.length*reelClip+reelEnd,job=making={part:0,off:false,stop(){this.off=true;this.home?.()},then:null},seen=[];let head=null,wrong=null
 reelRow();tellFilm('Saving your video. You can carry on.')
 let ok=false
 try{
  const wide=innerWidth>innerHeight,big=[[1080,1920],[720,1280]],sizes=(renderTier<=1?big:big.slice(1)).map(s=>wide?[s[1],s[0]]:s)
  const mix=filmSound(list,length).then(s=>encodeSound(s,()=>job.off));mix.catch(()=>{})
  const film=await filmEncoder(sizes,(c,meta)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);const x=meta?.decoderConfig?.description;if(x&&!head)head=new Uint8Array(ArrayBuffer.isView(x)?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x.slice(0));seen.push({data:d,key:c.type==='key',at:c.timestamp})},e=>{wrong=e})
  if(!film||job.off)throw Error(job.off?'Stopped':'No video encoder')
  const {enc,w,h}=film,here=sceneNow(),was={W,H,D},still=stillView.getContext('2d')
  const mine={list,here,clock:0,zero:0,begun:true,i:-1,said:{},from:bestSide[venue][0]+PI}
  // One picture: the whole game steps aside for it and comes back before anybody can touch it.
  const step=(t,f)=>{
   const now=[phase,muted,paused],real=performance.now();reel=mine;mine.clock=t;phase='replay';muted=true;performance.now=()=>job.base+t*1000
   try{f()}finally{delete performance.now;[phase,muted,paused]=now;reel=null}
  }
  job.base=performance.now()
  // What you see behind the menu stays a quiet picture of the ground.
  endParty();clearStamp();drawBeam(null);pitchMark.visible=aimSpot.visible=landMark.visible=false;c.clearRect(0,0,W,H)
  step(0,()=>{touring={from:mine.from};groundShot(.5,2,0);touring=null;stillView.width=view.width;stillView.height=view.height;still.drawImage(view,0,0)});document.body.classList.add('making')
  job.home=()=>{
   if(job.homed)return;job.homed=true;document.body.classList.remove('making');camera.rotation.z=0
   for(const m of list){m.s.cut='';m.s.fielder?.p.fig.palms(false)}
   sceneBack(here);dust.length=0;resize();resetPlayers()
  }
  const total=floor(length*filmRate)
  for(let k=0;k<total&&!job.off&&!wrong;k++){
   if(view.width!==w||view.height!==h||W!==(wide?720:405)){W=wide?720:405;H=wide?405:720;portrait=!wide;D=w/W;gl.setPixelRatio(1);gl.setSize(w,h,false)}
   if(reelView.width!==w||reelView.height!==h){reelView.width=w;reelView.height=h}
   step(k/filmRate,()=>reelPicture(k/filmRate))
   const pic=new VideoFrame(reelView,{timestamp:round(k/filmRate*1e6),duration:round(1e6/filmRate)});enc.encode(pic,{keyFrame:k%(filmRate*2)===0});pic.close()
   job.part=(k+1)/total;if(k%6===0&&job.button)job.button.textContent='Saving '+round(job.part*100)+'%'
   do await breath();while(enc.encodeQueueSize>3&&!wrong&&!job.off)
  }
  if(!job.off&&!wrong)await enc.flush();if(enc.state!=='closed')enc.close()
  job.home()
  if(wrong)throw wrong
  if(!job.off){
   const sound=await mix.catch(()=>null),bytes=writeMp4({w,h,rate:filmRate,head,samples:seen},sound)
   if(!job.off){reelFile=new File([bytes],'finisher-highlights.mp4',{type:'video/mp4'});keepFile();ok=true}
  }
 }catch(e){job.home?.();if(!job.off)console.warn('The film could not be made',e)}
 making=null;reelRow()
 if(ok)tellFilm('Video saved')
 else if(!job.off)tellFilm(canTape()?'One moment':'The video could not be saved')
 const next=job.then;if(next)next()
 return ok||job.off||!!next
}
const stillView=document.createElement('canvas');stillView.id='stillView';$('fx').after(stillView)
// The next match uses the same players and the same ground. If you go on early, it waits for the last pictures.
const afterFilm=f=>function(...a){
 if(!making||phase!=='end')return f.apply(this,a)
 making.then=()=>f.apply(this,a);tellFilm('Next match in a moment. Finishing your video',0)
}
closeMenu=afterFilm(closeMenu)
if($('redraft'))$('redraft').onclick=afterFilm($('redraft').onclick)
