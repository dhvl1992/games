"use strict"
// Only the scenery beyond the rope goes out of focus. The low-resolution image
// wraps around the field just behind the rope, so game objects keep their depth.
const scenery=[dome,farHill,nearHill,towers,lights,stadiumBoards,rim,...villageParts,
 ...scene.children.filter(o=>o.material===screenMat)]
const behindRope=root=>root.traverse(o=>o.layers.enable(1))
scenery.forEach(behindRope)
for(const o of [sun,sky,ground])o.layers.enable(1)
const farPicture=new THREE.WebGLRenderTarget(1,1)
const focusScreen=new THREE.Mesh(new THREE.CylinderGeometry(71.8,71.8,2600,128,1,true),
 new THREE.ShaderMaterial({
  side:THREE.BackSide,
  uniforms:{picture:{value:farPicture.texture},pixel:{value:new THREE.Vector2()},spread:{value:new THREE.Vector2()}},
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D picture;
   uniform vec2 pixel,spread;
   void main(){
    vec2 p=gl_FragCoord.xy*pixel,d=spread;
    vec3 c=texture2D(picture,p).rgb*.28;
    c+=.18*(texture2D(picture,p+d).rgb+texture2D(picture,p-d).rgb+
             texture2D(picture,p+vec2(-d.x,d.y)).rgb+texture2D(picture,p+vec2(d.x,-d.y)).rgb);
    gl_FragColor=vec4(c*.76,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
focusScreen.visible=false
focusScreen.frustumCulled=false
scene.add(focusScreen)
const hiddenScenery=[]
function paintPicture(){
 const close=phase==='replay'||phase==='joy'||phase==='finale'||phase==='moment'||phase==='choose'
 const eye=camera.position
 if(!close||!fullEffects||eye.y>5||hypot(eye.x,eye.z)>71||F/H<.65){
  gl.render(scene,camera)
  return
 }
 // Stadiums are built on demand. Never move players, the ball or UI to this layer.
 const stands=built[venue]?.group
 if(stands&&!stands.layers.isEnabled(1)){behindRope(stands);scenery.push(stands)}
 const w=view.width,h=view.height,scale=min(1,255/max(w,h))
 farPicture.setSize(max(1,round(w*scale)),max(1,round(h*scale)))
 const u=focusScreen.material.uniforms
 u.pixel.value.set(1/w,1/h)
 const r=clamp(F/H*.62,.72,1.04)
 u.spread.value.set(r/farPicture.width,r/farPicture.height)
 const mask=camera.layers.mask,shadows=gl.shadowMap.autoUpdate
 try{
  // The normal pass alone updates the shadow map. Reuse one small target.
  camera.layers.set(1);gl.shadowMap.autoUpdate=false;standU.uSoftSeats.value=1
  gl.setRenderTarget(farPicture);gl.render(scene,camera)
  gl.setRenderTarget(null);camera.layers.mask=mask;gl.shadowMap.autoUpdate=shadows;standU.uSoftSeats.value=0
  for(const o of scenery)if(o.visible){hiddenScenery.push(o);o.visible=false}
  focusScreen.visible=true
  gl.render(scene,camera)
 }finally{
  gl.setRenderTarget(null);camera.layers.mask=mask;gl.shadowMap.autoUpdate=shadows;standU.uSoftSeats.value=0
  focusScreen.visible=false
  for(const o of hiddenScenery)o.visible=true
  hiddenScenery.length=0
 }
}
