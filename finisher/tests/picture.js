// Run at ?batlab. Exercise frame pacing without relying on the test machine's GPU speed.
()=>{
 const before=phase,oldFreeze=freeze,baseWidth=view.width,baseHeight=view.height
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 const frames=(mode,fps,n)=>{phase=mode;for(let i=0;i<n;i++)tuneQuality(1/fps)}
 const scales=[]
 freeze=0
 frames('ready',20,180);frames('live',1,30);frames('live',25,25);applyQuality()
 check(renderTier===0,'Idle time, stalls and short dips should not cut resolution')
 frames('live',25,27)
 check(fullEffects&&quality===1,'Tier changed mid-ball')
 applyQuality()
 check(!fullEffects&&quality===1&&sun.shadow.mapSize.x===1024,'Reduce effects first')
 frames('replay',20,160);applyQuality()
 check(renderTier===1,'A replay lowered live resolution')
 const shapes=()=>{const l=[];scene.traverse(o=>o.geometry&&l.push(o.geometry.id));return l.join()},own=shapes();drawPicture();check(lightGround&&ground.material===lightMat&&ground.visible&&shapes()===own,'The light picture leaves nothing behind')
 for(let i=0;i<5;i++){
  frames('live',25,52);applyQuality();scales.push(quality)
 }
 check(quality===.50&&realU.uReal.value===0,'Lower bound')
 for(let i=0;i<6;i++){
  // One late frame per second should not prevent recovery.
  for(let j=0;j<6;j++){frames('live',60,58);frames('live',30,1)}
  applyQuality();scales.push(quality)
 }
 check(quality===1&&fullEffects&&sun.shadow.mapSize.x===2048&&realU.uReal.value===1,'Full recovery')
 check(view.width===baseWidth&&view.height===baseHeight,'Drawing buffer failed to recover')
 // A phone that crawls goes down several steps at once, also before the ball, and remembers it.
 frames('ready',6,14);check(paceWindow.queued===4,'A crawling phone was not noticed');applyQuality();check(renderTier===4&&store.get('finisher.tier')===4,'The step was not remembered')
 autoTier=0;setTier(0);store.set('finisher.tier',0);check(ground.material===groundMat&&quality===1,'Back to the full picture')
 // What is hidden because nobody can see it comes back after the picture.
 phase='ready';window.render();{const on=[];scene.traverse(o=>on.push(o.visible));const w=[];drawPicture();scene.traverse(o=>w.push(o.visible));check(on.length===w.length&&on.every((v,i)=>v===w[i]),'Something stayed hidden')}
 lightScene(true);drawPicture();lightScene(false)
 // The picture you choose stays, whatever the phone does. Auto goes back to what suits the phone.
 const chosen={};for(const id of ['ultra','high','medium','low']){setPicture(id);const w=renderTier;frames('live',8,40);applyQuality();check(renderTier===w,'The chosen picture was changed');chosen[id]=[renderTier,maxPoints,lightGround]}
 check(JSON.stringify(chosen)==='{"ultra":[0,3,false],"high":[0,2,false],"medium":[2,2,true],"low":[5,2,true]}','The pictures are mixed up')
 setPicture('auto');check(renderTier===0&&quality===1,'Auto')
 // However often the finger moves, the ground is drawn once for a beat of the screen. On a slow phone only the mark moves in between.
 {const real=gl.render,raf=window.requestAnimationFrame,was=paused,kept={...selection};let n=0,t=2e7;gl.render=()=>{n++};window.requestAnimationFrame=()=>0;paused=false;phase='ready';selection.L=5;camera.rotation.set(0,0,0);resetCam()
  const drag=()=>{n=0;aiming=true;lastRender=lastFrame=t;for(let k=0;k<30;k++){for(let j=0;j<4;j++)aimAt(.1+k*.01,4);t+=16.7;frame(t)}return n}
  try{lightScene(false);const full=drag();lightScene(true);paintGround();const light=drag();check(full===30&&light>=3&&light<=4,'Drawn while dragging: '+full+' and '+light);check(!aimSpot.visible,'Two marks');aiming=false;t+=40;frame(t);check(aimSpot.visible,'The mark did not come back');scales.push({drag:[full,light]})}
  finally{lightScene(false);gl.render=real;window.requestAnimationFrame=raf;paused=was;aiming=false;Object.assign(selection,kept)}}
 const render=gl.render,passes=[]
 gl.render=()=>passes.push([!!gl.getRenderTarget(),focusScreen.visible])
 try{
  setCamera(1,1.4,4,0,.5,1.2)
  phase='live';drawPicture()
  phase='replay';drawPicture()
  frames('replay',20,24);applyQuality();drawPicture()
  check(JSON.stringify(passes)==='[[false,false],[true,false],[false,true],[false,false]]','Only full-quality close-ups get the extra pass')
  check(!focusScreen.visible&&!gl.getRenderTarget()&&camera.layers.mask===1&&gl.shadowMap.autoUpdate&&standU.uSoftSeats.value===0,'Render state leaked')
  frames('live',60,320);applyQuality()
  // A touch that comes while a slow picture is drawn still counts.
  phase='live';lastTold=.18;lastFrame=1e6;elapsed=5;shot={decided:false,release:5,tap:null};tapNow(1e6-100);check(shot.tap!==null&&abs(shot.tap-4.95)<.001,'The slow phone lost a touch');lastTold=.016;shot=null
 }finally{gl.render=render;phase=before;freeze=oldFreeze}
 return {scales,passes}
}
