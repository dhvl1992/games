"use strict";
// ---------- the bat: willow with grain, a pressed spine, a sticker and a wound grip ----------
const brand='YUDI';
const willow=canvasMap(1024,1024,(g,w,h)=>{// left half: face.  right half: back.  top of the picture is the shoulder
 g.fillStyle='#e8c999';g.fillRect(0,0,w,h);
 for(let i=0;i<2300;i++){const x=rnd()*w,y=rnd()*h;g.strokeStyle='rgba(125,66,22,'+rnd()*.13+')';g.lineWidth=.4+rnd()*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*3-1,y+40+rnd()*260);g.stroke()}
 for(let i=0;i<22;i++){const x=(i+.2+rnd()*.5)*w/22;for(let j=0;j<9;j++){g.strokeStyle='rgba(128,70,24,'+.24/(1+j*.6)+')';g.lineWidth=1.6;g.beginPath();g.moveTo(x+j*1.3,0);g.quadraticCurveTo(x+9+j*1.3,h*.5,x-4+j*1.3,h);g.stroke()}}
 // Dark edges, worn toe, and cherry marks where the ball has met the middle.
 for(const x of [0,512]){const e=g.createLinearGradient(x,0,x+512,0);e.addColorStop(0,'#8a5a2a66');e.addColorStop(.06,'#8a5a2a00');e.addColorStop(.94,'#8a5a2a00');e.addColorStop(1,'#8a5a2a66');g.fillStyle=e;g.fillRect(x,0,512,h)}
 const t=g.createLinearGradient(0,h*.93,0,h);t.addColorStop(0,'#5b371500');t.addColorStop(1,'#5b3715aa');g.fillStyle=t;g.fillRect(0,0,w,h);
 for(let i=0;i<9;i++){g.fillStyle='rgba(150,30,34,'+(.10+rnd()*.14)+')';g.beginPath();g.ellipse(256+(rnd()-.5)*190,h*(.60+rnd()*.2),20+rnd()*18,8+rnd()*7,0,0,tau);g.fill()}
 const sticker=(x0,top,bot,size)=>{
  g.save();g.beginPath();g.moveTo(x0+34,top);g.lineTo(x0+478,top);g.lineTo(x0+478,bot-50);g.lineTo(x0+256,bot);g.lineTo(x0+34,bot-50);g.closePath();g.clip();
  g.fillStyle='#0a1c36';g.fillRect(x0,top,512,bot-top);
  for(let i=0;i<9;i++){g.fillStyle=i<2?'#f9642a':'#18417c';const y=top+i*62;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+512,y+70);g.lineTo(x0+512,y+98);g.lineTo(x0,y+28);g.fill()}
  g.translate(x0+256,(top+bot)/2+20);g.scale(1,.37);g.rotate(-PI/2);g.textAlign='center';g.fillStyle='#fff';g.font='italic 900 '+size+'px Arial';g.fillText(brand,0,size*.28);g.restore();
  g.strokeStyle='#ffbd54';g.lineWidth=5;for(const d of [9,20]){g.beginPath();g.moveTo(x0+34,bot-50+d);g.lineTo(x0+256,bot+d);g.lineTo(x0+478,bot-50+d);g.stroke()}
 };
 sticker(0,26,420,300);sticker(512,60,330,220);
 // The picture is stretched along the bat, so words are drawn flatter.
 const word=(t,x,y,font)=>{g.save();g.translate(x,y);g.scale(1,.37);g.font=font;g.fillText(t,0,0);g.restore()};
 g.textAlign='center';g.fillStyle='#683519';word('ENGLISH  WILLOW',256,478,'bold 44px Arial');word('01',256,925,'bold 110px Arial');
});
const gripMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62});
const batMat=[new THREE.MeshStandardMaterial({map:willow,bumpMap:willow,bumpScale:.6,roughness:.5}),gripMat];
function batGeo(){// grip at the origin, blade down -y, face towards +z
 const rows=[];for(let i=0;i<=34;i++)rows.push(i/34);
 const half=side=>surf(26,34,(u,v)=>{
  const t=v,sh=smooth(0,.085,t),toe=sqrt(max(0,1-clamp((t-.955)/.045)**2.6)),hw=lerp(.0165,.054,sh)*lerp(.80,1,toe),y=-.262-.588*t;
  const a=PI*(u-.5),x=sgnPow(sin(a),.8),rim=sqrt(max(0,1-Math.pow(abs(x),7))),edge=lerp(.012,.0085+.0055*bump(t,.62,.30),sh);
  // The face is a little rounded; the back rises to a spine with scooped sides, fullest at the sweet spot.
  const swell=(.010+.0235*bump(t,.63,.27))*sh*toe,bow=.0045*(2*t-1)**2*sh;
  const z=side>0?(edge+.0035*(1-x*x)*sh)*rim:-(edge+swell*Math.pow(1-abs(x),1.35)+.004*(1-sh))*rim;
  return [x*hw,y,z*(t>.985?lerp(1,.35,(t-.985)/.015):1)+bow+.003];
 },1,{wrap:false,uv:(u,v,p)=>[clamp(.25+side*p[0]/.108*.5*.99,.003,.497)+(side>0?0:.5),1-v],out:[0,-.55,0]});
 const navy=C('#0c1c36').toArray(),sky=C('#2f9fe8').toArray(),orange=C('#f0622a').toArray();
 const grip=surf(20,150,(u,v)=>{const y=.046-.318*v,end=v<.03?sqrt(clamp(v/.03)):1,r=(.0168+.0011*abs(sin(v*PI*50))+(v<.05?.0016:0))*end,a=tau*u;return [sin(a)*r,y,cos(a)*r*.94+.001]},(u,v)=>{const k=floor(v*50);return (k<4||k>45?orange:k%7===0?sky:navy).map(c=>c*(.62+.38*abs(sin(v*PI*50))))},{out:[0,-.11,0]});
 const parts=[half(1),half(-1),grip],g=new THREE.BufferGeometry(),idx=[];let base=0,at=0;
 parts.forEach((p,i)=>{g.addGroup(at,p.index.count,i===2?1:0);at+=p.index.count;for(const k of p.index.array)idx.push(k+base);base+=p.attributes.position.count});
 for(const [k,s] of [['position',3],['normal',3],['color',3],['uv',2]]){const a=[];for(const p of parts)for(const x of p.attributes[k].array)a.push(x);g.setAttribute(k,new THREE.Float32BufferAttribute(a,s))}
 g.setIndex(idx);return g;
}
