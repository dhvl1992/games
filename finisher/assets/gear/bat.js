"use strict";
function batGeo(){// grip at the origin, blade down -y, face towards +z
 const pos=[],idx=[],col=[],ring=18,add=(y,hw,face,spine,tone)=>{
  for(let i=0;i<ring;i++){const a=tau*i/ring,x=hw*Math.sign(cos(a))*Math.pow(abs(cos(a)),.55),s=sin(a);
   const z=s>0?face*Math.pow(s,.35):-(spine*(1-Math.pow(abs(x)/hw,1.6))+face*.55)*Math.pow(-s,.5);pos.push(x,y,z);col.push(...tone(x/hw,y,s))}
 };
 const grip=(x,y)=>C(floor((y+.4)*55)%2?'#3b1f4d':'#4d2b61').toArray(),wood=(x,y,s)=>{
  let k=C('#ead2a2');if(abs(x)>.82)k=C('#dfc390');
  if(s>.05||s<-.05){if(y<-.40&&y>-.43||y<-.60&&y>-.615)k=C('#8e2338');else if(y<-.435&&y>-.595&&abs(x)<.72)k=C(s>0?'#f7f1e6':'#56365f');if(y<-.46&&y>-.57&&abs(x+(y+.515)*4)<.16)k=C('#8e2338')}
  return k.toArray()};
 add(.045,.004,.004,0,grip);add(.045,.018,.018,.0,grip);
 for(let i=0;i<=8;i++)add(.04-.30*i/8,.0175,.0175,.004,grip);
 const n=34;for(let i=0;i<=n;i++){const t=i/n,y=-.265-.585*t,sh=ease(clamp(t/.10)),toe=1-Math.pow(clamp((t-.93)/.07),3)*.35;add(y,lerp(.018,.054,sh)*toe,lerp(.0165,.011,sh),lerp(.002,.020+.018*Math.exp(-(((t-.62)/.24)**2)),sh)*toe,wood)}
 add(-.852,.004,.003,0,wood);
 const rows=pos.length/3/ring;for(let r=0;r<rows-1;r++)for(let i=0;i<ring;i++){const a=r*ring+i,b=r*ring+(i+1)%ring;idx.push(a,b,a+ring,b,b+ring,a+ring)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
