"use strict";
// ---------- celebrations: the team comes together ----------
// Five men in an open ring, so that the camera can look in. The bowler is at the back of it and faces us.
const ringAt=[0,1.13,-1.13,2.22,-2.22];
const ringSpot=(i,r,c,out)=>out.set(c.x+sin(ringAt[i])*r,0,c.z-cos(ringAt[i])*r);
const reachFor=(p,x,y,z)=>{const v=toLocal(p,tvJ.set(x,y,z));return [v.x,v.y,v.z]},tvJ=new V();
// kind: 'five' or 'huddle'.   t: seconds since the ring closed.   men: who stands where.
function groupP(p,i,t,kind,c,men){
 const o=stand(),beat=t*2.05;o.rel=false;o.fly=true;
 o.LF=[.17,.085,.07];o.RF=[-.17,.085,-.05];o.LK=[.14,0,1];o.RK=[-.14,0,1];
 // Hands meet high in the middle: twice, with a swing back in between.
 const slap=kind==='five'?[.30,.86].map(q=>clamp(1-abs(t-q)/.21)).map(ease).reduce((a,b)=>max(a,b)):0,five=kind==='five'?1-ease(clamp((t-1.10)/.30)):0;
 const hug=1-five,hop=hug*max(0,sin(beat*PI*2-i*.10))*.075*(1-ease(clamp((t-(party?.big?4.4:3))/.6)));
 o.hip=[0,.905+.03*slap+hop-.03*hug,lerp(.02*slap,.05,hug)];o.LF[1]+=hop;o.RF[1]+=hop;o.LA=[hop*5,.2];o.RA=[hop*5,-.2];
 o.hipR=[lerp(.04,.14,hug),0,0];o.spine=[lerp(-.10*slap,.20,hug),lerp(.22*slap,0,hug),0];o.head=[lerp(-.42*slap-.05,.16,hug),0,0];
 const a=ringAt[i],hx=c.x+sin(a)*.075,hz=c.z-cos(a)*.075;
 // Right hand to the middle; the left one is up as well, a little lower.
 const up=reachFor(p,hx,lerp(1.62,2.03,slap),hz),back=[-.26,1.72,.16],RH=mixA(back,up,slap),LH=mixA([.30,1.16,.24],reachFor(p,hx+cos(a)*.14,lerp(1.4,1.86,slap),hz+sin(a)*.14),slap*.9);
 // Arms round the men on both sides: the hand rests behind the shoulder.
 const side=s=>{const w=ringAt.map((q,k)=>[k,wrapA((q-a)*s)]).filter(([k,d])=>k!==i&&d>.2&&d<1.6).sort((x,y)=>x[1]-y[1])[0];if(!w)return s>0?[-.16,1.24,.34]:[.16,1.24,.34];
  const n=men[w[0]],b=ringAt[w[0]];return reachFor(p,n.position.x+sin(b)*.10-cos(b)*s*.06,1.47+hop,n.position.z-cos(b)*.10-sin(b)*s*.06)};
 const L=side(-1),R=side(1);
 o.RH=mixA(RH,L,hug);o.LH=mixA(LH,R,hug);
 o.RE=mixA([-.6,-.5,.1],[-.6,-.1,-.7],hug);o.LE=mixA([.6,-.5,.1],[.6,-.1,-.7],hug);
 const cup=-.75*slap;o.RW=[cup,0];o.LW=[cup*.8,0];
 return o;
}
