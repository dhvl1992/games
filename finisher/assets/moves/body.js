"use strict";
// ---------- how a real body works: weight, legs and feet that stay on the ground ----------
// A foot that lifts its heel turns about its toes; the toes do not move.   at: [x,z] of the ankle when flat, yaw0: where it pointed then
const footLen=.15;
function onToes(at,yaw0,yaw,heel){
 const x=at[0]+sin(yaw0)*footLen,z=at[1]+cos(yaw0)*footLen,b=footLen*cos(heel);
 return {F:[x-sin(yaw)*b,.085+footLen*sin(heel),z-cos(yaw)*b],A:[heel,yaw]};
}
// The hip stands on the leg that carries the weight.   w: 0 all on the back foot, 1 all on the front foot.   leg: .84 straight, .74 well bent
function hipOver(L,R,w,leg,dz){
 const x=lerp(R[0]+.09,L[0]-.09,w),z=lerp(R[2],L[2],w)+dz,k=ease(clamp((w-.2)/.6));
 const up=(f,sg)=>f[1]+.05+sqrt(max(.16,leg*leg-(x+sg*.09-f[0])**2-(z-f[2])**2));
 return [x,lerp(up(R,-1),up(L,1),k),z];
}
// The free leg cannot stretch: first its heel comes up, then the toes drag along.
function freeLeg(hip,sg,at,yaw0,yaw,heel){
 let q=onToes(at,yaw0,yaw,heel);const hx=hip[0]+sg*.09,hy=hip[1]-.05,far=()=>hypot(hx-q.F[0],hy-q.F[1],hip[2]-q.F[2]);
 if(far()>.822&&heel<1.15){
  // Solve heel lift continuously instead of quantising it into five degree steps.
  let lo=heel,hi=1.15
  for(let i=0;i<11;i++){const mid=(lo+hi)/2;q=onToes(at,yaw0,yaw,mid);if(far()>.822)lo=mid;else hi=mid}
  q=onToes(at,yaw0,yaw,hi)
 }
 const over=far()-.822;if(over>0){const dx=hx-q.F[0],dz=hip[2]-q.F[2],h=hypot(dx,dz)||1,go=min(h*.6,over*1.35);q.F[0]+=dx/h*go;q.F[2]+=dz/h*go}
 return q;
}
// Feet of a fielder stay where they were put. When the body has moved on, he takes a step.
function plant(p,P,dt,push=false){// push: he pushes off the toes of his right foot, so it holds though the heel is up
 const s=sin(p.face),c=cos(p.face),run=P.run,low=run?.178:.115,st=p.feet||(p.feet={L:{},R:{}});
 if(p.fresh){st.L={};st.R={};p.fresh=false}
 for(const k of ['L','R']){
  const F=P[k+'F']=P[k+'F'].slice(),o=st[k],other=st[k==='L'?'R':'L'],x=p.position.x+F[0]*c+F[2]*s,z=p.position.z-F[0]*s+F[2]*c;let y=F[1],X=x,Z=z;const drag=push&&k==='R',near=drag?.34:run&&!o.on?.108:low;
  if(o.x==null){o.x=o.lx=x;o.z=o.lz=z;o.on=F[1]<low;o.step=0}
  else if(F[1]<near){// a running foot holds only once it has landed
   if(!o.on){o.on=true;o.step=0;o.lx=run?o.x:x;o.lz=run?o.z:z;if(!run&&hypot(o.x-x,o.z-z)>.05){o.step=.01;o.fx=o.x;o.fz=o.z}}
   const d=hypot(x-o.lx,z-o.lz);
   if(run){if(d>.30){const q=(d-.30)/d;o.lx+=(x-o.lx)*q;o.lz+=(z-o.lz)*q}X=o.lx;Z=o.lz}
   else{
    if(!o.step&&d>(drag?.34:other.step?.42:.13)){o.step=.01;o.fx=o.lx;o.fz=o.lz}
    if(o.step){o.step=min(1,o.step+dt/.17);const q=ease(o.step);X=lerp(o.fx,x,q);Z=lerp(o.fz,z,q);y+=.075*sin(PI*o.step);if(o.step>=1){o.step=0;o.lx=x;o.lz=z}}
    else{X=o.lx;Z=o.lz}
   }
  }else{
   if(o.on){o.on=false;o.step=0;o.ox=o.x-x;o.oz=o.z-z}
   const q=Math.exp(-dt*11);o.ox=(o.ox||0)*q;o.oz=(o.oz||0)*q;X=x+o.ox;Z=z+o.oz;
  }
  o.x=X;o.z=Z;const dx=X-p.position.x,dz=Z-p.position.z;P[k+'F']=[dx*c-dz*s,y,dx*s+dz*c];
 }
 return P;
}
