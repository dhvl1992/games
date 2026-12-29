"use strict";
// Shared rest-space equipment. One mesh per material per bone.
// The original 16 joints, inverse binds, grip and IK methods remain intact.
const wardrobe = (()=>{
 const steelParts=[],collar=[],studs=[],buttons=[],stitches=[]
 const tube=(pts,r,color='#ffffff')=>{
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),max(6,pts.length*2),r,6)
  const c=C(color),cols=[]
  for(let n=0;n<g.attributes.position.count;n++)cols.push(c.r,c.g,c.b)
  g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3))
  return g
 }
 const front=(x,y)=>{let z=.162;while(z>.02&&bodyField(x,y,z)>0)z-=.0005;return z+.002}
 // A fold-over collar: up from the neckline, over, and down onto the shirt. Longest at the two points in front.
 const onBody=(a,r,y)=>bodyField(r*sin(a),y,r*cos(a)-.008)
 const seat=a=>{let r=.03;while(r<.14&&onBody(a,r,1.494+(r-.06)/1.23)<0)r+=.0005;return r}
 const drape=(a,r,y,len)=>{const p=[[r,y]];let s=0;while(s<len&&y>1.36){y-=.0008;let q=r;while(q<.2&&onBody(a,q,y)<0)q+=.0008;s+=hypot(q-r,.0008);r=q;p.push([r,y])}return p}
 const lanes=Array.from({length:65},(_,i)=>{
  const a=lerp(.11,tau-.11,i/64),f=min(a,tau-a),r=seat(a),y=1.494+(r-.06)/1.23
  return {a,r,y,p:drape(a,r,y,.028+.033*max(0,1-abs(f-.42)/.42)**1.5)}
 })
 collar.push(surf(64,14,(u,v)=>{
  const {a,r,y,p}=lanes[Math.round(u*64)],rise=.019
  let R,Y
  if(v<.36){const k=v/.36;R=r+.0015+.002*k;Y=y-.006+(rise+.006)*k}
  else{const k=(v-.36)/.64,q=p[Math.round(k*(p.length-1))],s=ease(clamp(k*2.6));R=lerp(r+.0035,q[0]+.0062,s)+.004*sin(PI*k);Y=lerp(y+rise,q[1]+.0045,s)+.002*sin(PI*min(1,k*2.6))}
  return [R*sin(a),Y,R*cos(a)-.008]
 },(u,v)=>v<.36?.62+.3*v:.86+.14*sin(PI*min(1,(v-.36)*1.8))-(v>.93?.16:0),{wrap:false,out:[0,1.45,0]}))
 for(const s of [-1,1]){
  for(const z of [.028,.054])steelParts.push(pillow([s*.1125,1.653,z],[.0038,.0058,.0058],{power:1}))
  if(s>0)for(let i=0;i<6;i++){
   const a=i*1.04
   stitches.push(tube(Array.from({length:9},(_,j)=>{
    const b=.11+j*.169
    return [.0905*sin(b)*sin(a),1.702+.111*cos(b),-.012+.111*sin(b)*cos(a)]
   }),.00075,'#bfc4cb'))
  }
 }
 for(const y of [1.392,1.421,1.448])buttons.push(pillow([0,y,front(0,y)],[.0048,.0048,.0024],{power:1,n:12}))
 const shoe=[]
 for(const side of [-1,1]){
  for(const z of [-.046,.016,.077,.122])shoe.push(tint(pillow([.104+.026*side,.001,z],[.007,.004,.007],{n:8}),dark))
  for(let i=0;i<4;i++)shoe.push(tube([[.104+.022*side,.081-.005*i,.02+.012*i],[.104,.09-.005*i,.027+.012*i],[.104-.021*side,.078-.005*i,.034+.012*i]],.0021))
 }
 const wrist=surf(30,10,(u,v)=>[.62+.063*v,1.43+.041*cos(tau*u),-.01+.041*sin(tau*u)],(u,v)=>.8+.18*cos(v*8*PI),{out:[.65,1.43,-.01]})
 const crown=surf(48,4,(u,v)=>[.091*cos(u*tau),1.718+v*.022,-.010+.108*sin(u*tau)],1,{out:[0,1.72,0]})
 // The lines of piping on a pad, in the colour of the team.
 const line=(y,z,w,r,fall=0)=>tube(Array.from({length:9},(_,j)=>{const x=w*(j/4-1);return [.104+x,y-fall*x*x,z-padCurve(x)]}),r)
 const padTrim=fuse([line(.694,.097,.076,.0032,4),line(.4975,.1065,.083,.0026),line(.5985,.1085,.083,.0026),line(.078,.1075,.066,.0028,1.35),line(.111,.1085,.064,.0016,1.35)])
 const keepTrim=fuse([line(.606,.081,.062,.0026,3),line(.4795,.099,.073,.0024),line(.5265,.101,.073,.0024),line(.0985,.0885,.060,.0024)])
 // The umpire's belt with its buckle, and the counter he keeps in his left hand: one click for every ball.
 const waist=(t,y)=>{let r=.05;while(r<.2&&bodyField(sin(t)*r,y,cos(t)*r-.004)<0)r+=.001;const q=easyShape(sin(t)*r,y,cos(t)*r-.004);return [q[0]*1.035,y,q[2]+(cos(t)>0?.0045:-.0045)]}
 const belt=surf(44,4,(u,v)=>{const p=waist(tau*u,1.023),k=[.990,1,1.006,1,.990][Math.round(v*4)];return [p[0]*k,1.008+.034*v,p[2]*k]},(u,v)=>v===0||v===1?.55:1,{out:[0,1.023,0]})
 const at=waist(0,1.023)[2],buckle=fuse([pillow([0,1.025,at+.003],[.0230,.0175,.0035],{power:.35,n:14}),tint(pillow([0,1.025,at+.0055],[.0165,.0115,.0025],{power:.35,n:12}),'#2a2622')])
 const counter=fuse([tint(pillow([.082,.004,.030],[.0230,.0185,.0095],{power:.4,n:14}),'#23262e'),tint(pillow([.082,.004,.0385],[.0130,.0090,.0022],{power:.4,n:10}),'#e8e6dd'),tint(pillow([.102,.018,.031],[.0050,.0060,.0050],{power:.9,n:8}),'#cc342e')])
 const pair=g=>[g,mirror(g)]
 return {belt,buckle,counter,collar:fuse(collar),buttons:fuse(buttons),bolts:fuse(steelParts),cap:fuse(stitches),crown,wrist,shoe:pair(fuse(shoe)),pad:pair(padTrim),keep:pair(keepTrim)}
})()
const BaseCricketer=Figure
Figure=class MatchPlayer extends BaseCricketer{
 constructor(kind,options={}){
  super(kind,options)
  const job=this.job,padded=job==='bat'||job==='partner',w=wardrobe
  this.fabric=flat(this.kit.second,.84);this.fabric.side=THREE.DoubleSide
  this.piping=flat(this.kit.trim,.75)
  this.leather=flat('#f7f4ec',.67);this.pads=flat('#f3f1ec',.76)
  this.neckline=flat(this.kit.trim,.86);this.neckline.side=THREE.DoubleSide
  this.headMesh=this.b.head.children.find(o=>o.geometry===G.head)
  this.hairMesh=this.b.head.children.find(o=>o.geometry===G.hair)
  if(job==='pace')this.hairMesh.geometry=G.crop
  // His sleeves are long, so no band at the elbow.
  if(job==='ump')for(const s of ['L','R'])for(const m of this.b['ua'+s].children)if(m.geometry===G['cuff'+s])m.scale.setScalar(0)
  this.tech=flat('#242733',.35)
  this.trimParts=[]
  const pin=(joint,g,m,local=false)=>{
   const obj=new THREE.Mesh(g,m);if(!local)obj.position.set(...J[joint]).negate()
   this.b[joint].add(obj);this.tiny.push(obj);this.trimParts.push(obj);obj.receiveShadow=true
  }
  pin('chest',w.collar,this.neckline);pin('chest',w.buttons,this.leather)
  if(job==='ump'){pin('head',w.crown,this.tech);pin('hips',w.belt,flat('#5a3a24',.5));pin('hips',w.buckle,steel);pin('haL',w.counter,this.pads,true)}
  else if(padded)pin('head',w.bolts,steel)
  else if(job!=='pace')pin('head',w.cap,this.hatMat)
  if(job==='pace'||job==='field')pin('faL',w.wrist,this.piping)
  for(const [i,side] of ['L','R'].entries()){
   pin('ft'+side,w.shoe[i],this.leather)
   if(padded||job==='keeper'){
    this.b['sh'+side].children.find(o=>o.geometry===G[(padded?'pad':'keep')+side]).material=this.pads
    pin('sh'+side,(padded?w.pad:w.keep)[i],this.piping)
   }
  }
 }
 // Far away nobody sees the nose: a head with a fifth of the points.
 detail(far,shade){
  if(far!==this.far)this.headMesh.geometry=far?G.headFar:G.head
  super.detail(far,shade)
 }
 wear(k,who={},front=''){
  super.wear(k,who,front)
  this.fabric.color.set(k.second);this.piping.color.set(k.trim);this.neckline.color.set(k.trim)
  this.pads.color.set(k.pad||'#f5f3ec')
  this.cloth.userData.u.uSleeve.value=k.sleeve||.398
  this.tag=[who.name||'',who.num||'']
 }
}
