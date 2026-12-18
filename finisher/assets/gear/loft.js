"use strict";
// ---------- building smooth parts from a formula ----------
// surf: a sheet with nu steps round and nv steps along. f(u,v) gives a place, col(u,v,place) a colour or a brightness 0-1.
// Turn "wrap" off for a sheet whose two edges do not meet.
const smooth=(a,b,x)=>ease(clamp((x-a)/(b-a))),bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),sgnPow=(x,p)=>Math.sign(x)*Math.pow(abs(x),p);
function surf(nu,nv,f,col=1,{wrap=true,uv=null,out=null}={}){
 const pos=[],cl=[],tx=[],idx=[];let vol=0;
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v);pos.push(...p);let k=typeof col==='function'?col(u,v,p):col;if(typeof k==='number')k=[k,k,k];cl.push(...k);const t=uv?uv(u,v,p):[u,v];tx.push(...t)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,b,d,a,d,c)}
 // Make sure the outside is outside. "out" is a point inside the part.
 const at=k=>[pos[k*3],pos[k*3+1],pos[k*3+2]];let m=out||[0,0,0];if(!out){m=[0,0,0];for(let i=0;i<pos.length;i++)m[i%3]+=pos[i]*3/pos.length}
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=[at(idx[i]),at(idx[i+1]),at(idx[i+2])].map(p=>p.map((x,k)=>x-m[k]));vol+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])}
 if(vol<0)for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(tx,2));g.setIndex(idx);g.computeVertexNormals();
 if(wrap){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,q=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z)}}
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)n.setXYZ(i,0,i<n.count/2===vol>0?-1:1,0);
 return g;
}
// loft: cross sections one above the other. Each row is [height, half width, half depth, side offset, depth offset].
function loft(rows,{n=28,power=1,mod=null,col=1}={}){
 return surf(n,rows.length-1,(u,v)=>{const r=rows[round(v*(rows.length-1))],a=tau*(u-.5),x=sgnPow(sin(a),power),z=sgnPow(cos(a),power),p=[(r[3]||0)+r[1]*x,r[0],(r[4]||0)+r[2]*z];mod?.(p,x,z,r,a);return p},col,{out:[rows[rows.length>>1][3]||0,(rows[0][0]+rows.at(-1)[0])/2,rows[rows.length>>1][4]||0]});
}
// pillow: a rounded block, for padding, badges and buckles.  size = half sizes, turn = [x,y,z] angles
function pillow(at,size,{turn=null,power=.62,col=1,n=12,bend=null}={}){
 const e=turn&&new THREE.Euler(...turn),q=new V();
 return surf(n,max(6,n*.6|0),(u,v)=>{const a=tau*u,b=PI*(v-.5),c=sgnPow(cos(b),power);q.set(size[0]*c*sgnPow(cos(a),power),size[1]*sgnPow(sin(b),power),size[2]*c*sgnPow(sin(a),power));bend?.(q);if(e)q.applyEuler(e);return [q.x+at[0],q.y+at[1],q.z+at[2]]},col,{out:at});
}
function tint(g,hex){const c=C(hex),a=g.attributes.color;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)*c.r,a.getY(i)*c.g,a.getZ(i)*c.b);return g}
function fuse(list){
 const g=new THREE.BufferGeometry(),idx=[];let base=0;
 for(const p of list){for(const i of p.index.array)idx.push(i+base);base+=p.attributes.position.count}
 for(const [k,s] of [['position',3],['normal',3],['color',3]]){const a=new Float32Array(base*s);let o=0;for(const p of list){a.set(p.attributes[k].array,o);o+=p.attributes[k].array.length}g.setAttribute(k,new THREE.BufferAttribute(a,s))}
 g.setIndex(idx);return g;
}
function canvasMap(w,h,paint,colour=true){const k=document.createElement('canvas');k.width=w;k.height=h;paint(k.getContext('2d'),w,h);const t=new THREE.CanvasTexture(k);if(colour)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
