"use strict";
// ---------- sculpting: each body part is a smooth distance field turned into a mesh ----------
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
const cone=(x,y,z,ax,ay,az,bx,by,bz,ra,rb)=>{
 const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az,t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz));
 return hypot(px-dx*t,py-dy*t,pz-dz*t)-(ra+(rb-ra)*t);
};
const ell=(x,y,z,rx,ry,rz)=>{const a=hypot(x/rx,y/ry,z/rz),b=hypot(x/rx/rx,y/ry/ry,z/rz/rz);return b<1e-6?-min(rx,ry,rz):a*(a-1)/b};
const box=(x,y,z,hx,hy,hz,r)=>{const a=abs(x)-hx+r,b=abs(y)-hy+r,d=abs(z)-hz+r;return hypot(max(a,0),max(b,0),max(d,0))+min(max(a,b,d),0)-r};
function sculpt(f,lo,hi,s){
 const nx=Math.ceil((hi[0]-lo[0])/s)+1,ny=Math.ceil((hi[1]-lo[1])/s)+1,nz=Math.ceil((hi[2]-lo[2])/s)+1;
 const g=new Float32Array(nx*ny*nz),id=new Int32Array(nx*ny*nz).fill(-1),at=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)g[at(i,j,k)]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+k*s);
 const pos=[],nor=[],idx=[],shade=[],e=s*.2;
 const grad=(x,y,z)=>{let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),d=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,d)||1;return [a/l,b/l,d/l]};
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let n=0,x=0,y=0,z=0;
  const v=(a,b,d)=>g[at(i+a,j+b,k+d)];
  const cut=(a,b,d,a2,b2,d2)=>{const p=v(a,b,d),q=v(a2,b2,d2);if(p<0===q<0)return;const t=p/(p-q);x+=a+(a2-a)*t;y+=b+(b2-b)*t;z+=d+(d2-d)*t;n++};
  for(const a of [0,1])for(const b of [0,1]){cut(0,a,b,1,a,b);cut(a,0,b,a,1,b);cut(a,b,0,a,b,1)}
  if(!n)continue;
  x=lo[0]+(i+x/n)*s;y=lo[1]+(j+y/n)*s;z=lo[2]+(k+z/n)*s;
  for(let r=0;r<2;r++){const d=f(x,y,z),[a,b,q]=grad(x,y,z),m=clamp(d,-s*.5,s*.5);x-=a*m;y-=b*m;z-=q*m}
  const m=grad(x,y,z);id[at(i,j,k)]=pos.length/3;pos.push(x,y,z);nor.push(...m);
  // How open is this place? Look outwards: if the body is close again, light cannot get in.
  let open=0;for(const [h,w] of [[.018,.4],[.045,.35],[.09,.25]])open+=w*clamp(f(x+m[0]*h,y+m[1]*h,z+m[2]*h)/h);
  const light=lerp(.34,1,clamp(open))*(.93+.07*m[1]);shade.push(light,light,light);
 }
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const p=g[at(i,j,k)]<0;
  const quad=(q,a,b,d,e2)=>{if(p===q)return;const A=id[at(...a)],B=id[at(...b)],G=id[at(...d)],E=id[at(...e2)];if(p)idx.push(A,B,G,A,G,E);else idx.push(A,G,B,A,E,G)};
  quad(g[at(i+1,j,k)]<0,[i,j-1,k-1],[i,j,k-1],[i,j,k],[i,j-1,k]);
  quad(g[at(i,j+1,k)]<0,[i-1,j,k-1],[i-1,j,k],[i,j,k],[i,j,k-1]);
  quad(g[at(i,j,k+1)]<0,[i-1,j-1,k],[i,j-1,k],[i,j,k],[i-1,j,k]);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));geo.setIndex(idx);
 return geo;
}
