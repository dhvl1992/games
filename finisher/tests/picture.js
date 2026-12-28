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
 for(let i=0;i<5;i++){
  frames('live',25,52);applyQuality();scales.push(quality)
 }
 check(quality===.60&&realU.uReal.value===0,'Lower bound')
 for(let i=0;i<5;i++){
  // One late frame per second should not prevent recovery.
  for(let j=0;j<6;j++){frames('live',60,58);frames('live',30,1)}
  applyQuality();scales.push(quality)
 }
 check(quality===1&&fullEffects&&sun.shadow.mapSize.x===2048&&realU.uReal.value===1,'Full recovery')
 check(view.width===baseWidth&&view.height===baseHeight,'Drawing buffer failed to recover')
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
 }finally{gl.render=render;phase=before;freeze=oldFreeze}
 return {scales,passes}
}
