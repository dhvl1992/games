"use strict"
// ---------- the same picture for less work ----------
// A phone with a small graphics chip drew every man with fifty thousand triangles, also when he is as tall as a fingernail, and worked out
// every blade of grass again for every point of every picture. Here both are saved. Nothing in the match looks at this file.

// ---------- men far away ----------
// Corners that would fall on the same few points of the screen become one corner. Only the list of triangles is new; the corners themselves are shared.
const thinned=new Map()
function thin(geo,cell){
 let made=thinned.get(geo);if(!made)thinned.set(geo,made={})
 if(made[cell])return made[cell]
 const at=geo.attributes.position,face=geo.attributes.normal,list=geo.index
 if(!at||!list&&at.count<90||geo.morphAttributes.position)return made[cell]=geo
 const n=at.count,home=new Map(),of=new Uint32Array(n),mid=[]
 for(let i=0;i<n;i++){
  const x=at.getX(i),y=at.getY(i),z=at.getZ(i),side=face?(face.getX(i)>0?1:0)+(face.getY(i)>0?2:0)+(face.getZ(i)>0?4:0):0
  const key=round(x/cell)+','+round(y/cell)+','+round(z/cell)+','+side
  let k=home.get(key);if(k===undefined){home.set(key,k=mid.length);mid.push([0,0,0,0,0,1e9])}
  const m=mid[k];m[0]+=x;m[1]+=y;m[2]+=z;m[3]++;of[i]=k
 }
 for(let i=0;i<n;i++){const m=mid[of[i]],d=(at.getX(i)-m[0]/m[3])**2+(at.getY(i)-m[1]/m[3])**2+(at.getZ(i)-m[2]/m[3])**2;if(d<m[5]){m[5]=d;m[4]=i}}
 const count=list?list.count:n,out=[],parts=[]
 for(const part of geo.groups.length?geo.groups:[{start:0,count,materialIndex:0}]){
  const from=out.length
  for(let i=part.start;i<min(count,part.start+part.count);i+=3){
   const a=of[list?list.getX(i):i],b=of[list?list.getX(i+1):i+1],c=of[list?list.getX(i+2):i+2]
   if(a!==b&&b!==c&&a!==c)out.push(mid[a][4],mid[b][4],mid[c][4])
  }
  parts.push([from,out.length-from,part.materialIndex])
 }
 if(!out.length||out.length>count*.85)return made[cell]=geo
 const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k])
 g.setIndex(out);if(geo.groups.length)for(const q of parts)g.addGroup(...q)
 if(!geo.boundingSphere)geo.computeBoundingSphere();g.boundingSphere=geo.boundingSphere;g.boundingBox=geo.boundingBox
 return made[cell]=g
}
const cells=[.012,.02,.032,.05],swapped=[],unseen=[],bodies=new Set(players.map(p=>p.fig.root)),inView=new THREE.Frustum(),bodyRoom=new THREE.Sphere(new V(),1.5),viewWay=new THREE.Matrix4()
function lighten(){
 const points=quality>.75?2:2.8// how many points of the screen may become one
 inView.setFromProjectionMatrix(viewWay.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(const p of players){
  const root=p.fig.root;if(!root.visible)continue
  bodyRoom.center.copy(p.position).y+=1
  if(!p.fig.shade&&!inView.intersectsSphere(bodyRoom)){root.visible=false;unseen.push(root);continue}// nobody sees him, nor his shadow
  if(!lightGround)continue// the full picture keeps every corner
  const size=points*hypot(p.position.x-camera.position.x,p.position.y-camera.position.y,p.position.z-camera.position.z)/(F*D)
  let cell=0;for(const c of cells)if(c<=size*1.3)cell=c
  // Hair lies so close on the head that both stay as they are, until he is really small.
  if(cell)root.traverseVisible(o=>{if(o.isMesh&&!(cell<.05&&(o===p.fig.hairMesh||o===p.fig.headMesh))){const g=thin(o.geometry,cell);if(g!==o.geometry){swapped.push(o,o.geometry);o.geometry=g}}})
 }
}

// ---------- what is beyond the rope ----------
// When the top corners of the screen still look at grass inside the rope, no stand, tree or hill can be in the picture.
const farOff=new WeakMap(),spot4=new THREE.Vector4(),place4=new THREE.Matrix4()
function beyond(o){
 let far=farOff.get(o);if(far!==undefined)return far
 const at=o.geometry.attributes.position,n=o.isInstancedMesh?o.instanceMatrix.count:1,step=o.isInstancedMesh?max(1,floor(at.count/40)):1;let least=1e9
 for(let k=0;k<n;k++){
  place4.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,viewWay);place4.multiply(viewWay)}
  for(let i=0;i<at.count;i+=step){spot4.set(at.getX(i),at.getY(i),at.getZ(i),1).applyMatrix4(place4);least=min(least,hypot(spot4.x,spot4.z))}
 }
 farOff.set(o,far=least>70.5);return far
}
const grassAt=px=>{const g=groundAt(px,0);return g&&hypot(g.x,g.z)<69}
function hideFar(){
 if(hypot(camera.position.x,camera.position.z)>69||!grassAt(0)||!grassAt(W))return
 const look=o=>{if(!o.visible||o===ground||o.isPoints||o.isSkinnedMesh)return;if(o.isMesh&&beyond(o)){o.visible=false;unseen.push(o);return}for(const k of o.children)look(k)}
 for(const o of scene.children)if(!bodies.has(o))look(o)
}

// ---------- the ground ----------
// ground.js paints the grass and the pitch. For a slow phone it does that once a match, on three sheets: everything, the field, and the pitch very fine.
const sheets=[[300,300,1024,1024],[76,76,2048,2048],[2.6,13,1024,2048]],sheetU={},groundCode={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>#include <emissivemap_fragment>'}
let lightGround=false,painted='',lightMat=null,brush=null
groundMat.onBeforeCompile(groundCode)
function makeLightGround(){
 const all=groundCode.fragmentShader,sea=all.slice(all.indexOf(' if(uShore>0&&r>104.){'),all.indexOf(' if(uShore==0||r<112.)'))
 if(sea.length<200)throw Error('The sea has moved in ground.js')
 sheets.forEach(([w,h,W1,H1],i)=>{
  const t=new THREE.WebGLRenderTarget(W1,H1,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false})
  t.texture.anisotropy=min(i?4:2,gl.capabilities.getMaxAnisotropy());sheetU['uSheet'+i]={value:t.texture};sheets[i].target=t
 })
 brush=new THREE.MeshBasicMaterial({toneMapped:false});brush.onBeforeCompile=s=>{
  groundMat.onBeforeCompile(s)
  s.fragmentShader=s.fragmentShader.replace('near=1.-smoothstep(6.,30.,length(vW-cameraPosition))','near=0.')
   .replace('#include <opaque_fragment>','gl_FragColor=vec4(sqrt(clamp(diffuseColor.rgb,0.,1.)),1.);').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','').replace('#include <fog_fragment>','')
 }
 brush.customProgramCacheKey=()=>'brush'
 lightMat=new THREE.MeshLambertMaterial();lightMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,groundU,sheetU)
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;')
  const on=(i,[w,h],k=`vec2(${(.5/w).toFixed(7)},${(-.5/h).toFixed(7)})`)=>`textureGrad(uSheet${i},p*${k}+.5,dx*${k},dy*${k}).rgb`
  s.fragmentShader='varying vec3 vW;uniform sampler2D uSheet0,uSheet1,uSheet2;uniform vec3 uGlow;uniform int uShore;uniform float uT,uNight;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 p=vW.xz;float r=length(p);
 vec2 dx=dFdx(p),dy=dFdy(p);vec3 g=vec3(0.);
 float field=1.-smoothstep(73.,75.5,r),strip=(1.-smoothstep(2.3,2.5,abs(p.x)))*(1.-smoothstep(12.4,12.8,abs(p.y)));// nearly every point needs one sheet only
 if(field<1.)g=${on(0,sheets[0])};
 if(field>0.&&strip<1.)g=mix(g,${on(1,sheets[1])},field);
 if(strip>0.)g=mix(g,${on(2,sheets[2])},strip);
 g*=g;
 float near=1.-smoothstep(6.,30.,length(vW-cameraPosition));
 if(near>.01)g*=1.+near*(vnoise(p*vec2(46.,17.))*.6+vnoise(p*vec2(19.,61.)+9.)*.4-.5)*.20;
${sea} diffuseColor.rgb=g;`)
 }
 lightMat.customProgramCacheKey=()=>'lightGround'
}
function paintGround(){
 const key=JSON.stringify(Object.entries(groundU).filter(([k])=>k!=='uT'&&k!=='uReal').map(([k,u])=>u.value))
 if(key===painted)return
 painted=key
 const eye=new THREE.OrthographicCamera(-1,1,1,-1,1,99),sheet=new THREE.Scene(),was=gl.getRenderTarget(),auto=gl.shadowMap.autoUpdate,m=new THREE.Mesh(ground.geometry,brush)
 m.frustumCulled=false;sheet.add(m);eye.position.y=50;eye.up.set(0,0,-1);eye.lookAt(0,0,0);gl.shadowMap.autoUpdate=false
 try{for(const s of sheets){eye.left=-s[0];eye.right=s[0];eye.top=s[1];eye.bottom=-s[1];eye.updateProjectionMatrix();gl.setRenderTarget(s.target);gl.render(sheet,eye)}}
 finally{gl.setRenderTarget(was);gl.shadowMap.autoUpdate=auto}
}
function lightScene(on){
 if(on===lightGround)return
 lightGround=on
 if(on&&!lightMat)makeLightGround()
 ground.material=on?lightMat:groundMat
}
function drawPicture(){
 try{
  if(lightGround){
   paintGround()
   scene.traverseVisible(o=>{if(o.isInstancedMesh&&o.count>40&&o.geometry.attributes.position.count>150){
    const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,t=thin(g,.26*max(b.max.x-b.min.x,b.max.y-b.min.y));if(t!==g){swapped.push(o,g);o.geometry=t}}})
  }
  hideFar();lighten();paintPicture()
 }finally{for(let i=0;i<swapped.length;i+=2)swapped[i].geometry=swapped[i+1];swapped.length=0;for(const o of unseen)o.visible=true;unseen.length=0}
}
