"use strict";
// ---------- the forward dive ----------
// It is built from pose keypoints read off side-on footage, one row for each moment. Everything is in metres from the hips.
// Row: hip height, hip travel | body pitch, spine bend, chest turn, head | pushing foot y,z,pitch | other foot y,z,pitch | catching hand y,z | other hand y,z
// Time 0 is the last touch of the pushing foot. Hips travel forward from there on their own: nobody steers in the air.

// Slide: flat and low with both hands, elbows land first, the feet kick up, then a knee, then up.
const slideK=[
 [-.16,[.62,0,.46,.30,0,.10, -.50,-.02,.70, -.32,-.42,1.32, .40,.60, .38,.62]],
 [-.10,[.66,.20,.69,.20,0,.12, -.53,-.22,1.10, -.37,-.46,1.32, .32,.80, .31,.80]],
 [-.05,[.64,.42,1.00,.05,0,.20, -.47,-.42,1.33, -.17,-.60,1.60, .16,.85, .15,.86]],
 [0,[.62,.69,1.25,-.10,0,.40, -.41,-.70,1.45, .06,-.75,1.80, .02,1.02, 0,1.03]],
 [.12,[.60,1.26,1.40,-.10,0,.65, -.31,-.78,1.50, .17,-.74,1.95, -.13,.98, -.13,1.00]],
 [.21,[.51,1.67,1.47,-.12,0,.75, -.20,-.78,1.60, .28,-.66,2.20, -.20,.94, -.20,.95]],
 [.29,[.41,2.00,1.60,-.15,0,.75, .02,-.79,1.75, .42,-.51,2.57, -.28,.80, -.28,.80]],
 [.35,[.32,2.18,1.72,-.25,0,.72, .24,-.76,2.05, .51,-.41,2.97, -.25,.81, -.24,.81]],
 [.42,[.24,2.36,1.61,-.36,0,.68, .43,-.56,2.70, .44,-.32,3.15, -.18,.82, -.17,.83]],
 [.52,[.19,2.52,1.55,-.40,0,.62, .34,-.36,3.10, .33,-.27,3.10, -.12,.80, -.11,.81]],
 [.64,[.17,2.60,1.53,-.40,0,.58, .20,-.52,2.70, .26,-.40,2.75, -.10,.80, -.09,.82]],
 [.84,[.42,2.74,1.27,.22,0,.55, -.24,-.58,1.70, -.30,-.38,1.60, -.35,.60, -.33,.58]],
 [1.00,[.53,2.80,1.10,.32,0,.45, -.40,-.02,.80, -.42,-.36,1.60, -.45,.56, -.44,.56]],
 [1.24,[.60,2.92,.42,.16,.05,.22, -.515,.46,0, -.47,-.50,1.40, -.02,.36, -.06,.22]],
 [1.42,[.76,3.06,.26,.08,.05,.05, -.675,.32,0, -.58,-.56,1.10, .12,.34, .05,.20]]];
const rowAt=track;
// How this dive meets the ball: where in the flight, how hard he throws himself, how far in front of his feet.
function diveFit(a){
 if(a.side)return sideFit(a);
 const K=slideK,h=max(.06,a.end.y),run=a.far>2.6;let at=0;// at: how far into the flight the ball is met
 while(at<.34){const k=rowAt(K,at);if(k[0]+k[12]<=h)break;at+=.01}
 if(!run)at=clamp(at,0,max(0,a.time-.26));// near the bat there is no time: he meets it early in the flight
 const k=rowAt(K,at),want=(a.far-k[13])/k[1];
 a.at=at;a.push=run?1:clamp(want,.12,.9);a.hold=k[1]*a.push+k[13];
 // He threw himself forward, so he keeps going forward: so he stops inside the rope.
 const d=a.dir,E=a.end,b=E.x*d[0]+E.z*d[1],room=-b+sqrt(max(0,b*b+(rope-.75)**2-E.x*E.x-E.z*E.z)),rest=K.at(-1)[1][1]-k[1];
 a.carry=min(max(a.push,.9),max(.15,room/rest));
 a.lead=min(a.time-.08,at+.16);a.land=.29-at;a.after=a.save?1.22:1.60;// at the rope he hurries: up and throw
 return min(a.hold,a.far);
}
function diveP(a,r){
 if(a.fly)return flyP(a,r);
 if(a.seat)return seatP(a,r);
 if(a.sprint)return sprintP(a,r);
 if(a.side)return sideP(a,r);
 const o=slideP(a,r);return a.save&&a.left?mirrorP(o):o;
}
function slideP(a,r){
 const K=slideK,t=r+a.at,m=a.push,k=rowAt(K,t),dive=t=>rowAt(K,t),q=k[2];
 const [hy0,,,sp,tw,hd,py,pz,pa,oy,oz,oa,cy,cz,uy,uz]=k,end=K.at(-1)[0];
 // A ball higher or lower than in the footage lifts or lowers the jump, and the ground takes him back.
 const at0=dive(a.at),after=max(0,k[1]-at0[1]),hz0=(k[1]-after)+after*(a.carry||m)/m,dy=a.end.y-(at0[0]+at0[12]),swell=ease(clamp((r+.20)/.20))*(1-ease(clamp(r/.34)));
 let hy=max(.16,hy0+(abs(dy)>.02?dy*.6*swell:0));if(dy<0&&r>0&&t<.62)hy=min(hy,max(.17,at0[0]+dy*.6));const hz=hz0*m+(a.back-a.hold);
 // The pushing foot stays where he put it until his weight has gone past.
 const plantZ=-.02,off=ease(clamp((t+.06)/.13));let fz=lerp(plantZ,hz+pz,off),fy=max(.085,hy+py);
 if(t<0)fy=lerp(.085,fy,off);
 const reach=[-.065,hy+cy,hz+cz],other=[.065,hy+uy,hz+uz],near=ease(clamp((r+.16)/.16))*(1-ease(clamp((r-.03)/.22)));
 const goal=[reach[0],a.end.y,a.back],now=[reach[0],max(.16,at0[0]+dy*.6)+at0[12],at0[1]*m+a.back-a.hold+at0[13]];
 for(const i of [1,2]){reach[i]+=(goal[i]-now[i])*near;if(!a.one)other[i]+=(goal[i]-now[i])*near}
 const o=fromKey([hy,hz,q,sp,tw,hd, max(.085,hy+oy),hz+oz,oa, fy,fz,pa, other[0],max(.07,other[1]),other[2], reach[0],max(.07,reach[1]),reach[2]]);
 {const low=ease(clamp((t-.05)/.2))*(1-ease(clamp((t-.75)/.2)));o.LE=mixA(o.LE,[.45,-1,-.1],low);o.RE=mixA(o.RE,[-.45,-1,-.1],low)}// elbows under him, they land first
 if(a.save){// at the rope: the left hand takes his weight, the right one gets past the ball and scoops it back under him
  const prop=ease(clamp((t-.02)/.14))*(1-ease(clamp((t-.80)/.2))),pull=ease(clamp((r-.03)/.26))*(1-ease(clamp((t-.80)/.2)));
  o.LH=mixA(o.LH,[.20,.07,hz+.56],prop);o.LE=mixA(o.LE,[.6,.6,-.6],prop);o.RH=mixA(o.RH,[.10,.08,hz+.42],pull);
  const kick=ease(clamp((t-.16)/.2))*(1-ease(clamp((t-.62)/.24)));o.LF[1]+=.16*kick;o.RF[1]+=.30*kick;o.RF[2]+=.10*kick
 }
 const cup=-.6*ease(clamp((r+.15)/.12))*(1-ease(clamp((r-.02)/.08)))+.5*ease(clamp((r-.02)/.08));o.RW=[cup,0];o.LW=[a.one?.2:cup,0];
 if(t>end){// on his feet, and the ball goes up
  const s=stand(),e=ease(clamp((t-end)/.28)),z=hz+.10,up=a.out?1:0;
  s.rel=false;s.fly=true;s.hip=[0,.93,z];s.hipR=[0,0,0];s.spine=[-.02*up,0,0];s.head=[-.12*up,0,0];s.LF=[.12,.085,hz-.10];s.RF=[-.12,.085,hz+.32];s.LA=[0,.1];s.RA=[0,-.1];
  s.LH=[.32,1.02,z+.16];s.RH=up?[-.24,1.98,z+.06]:[-.10,1.10,z+.34];s.LW=s.RW=[.3,0];s.LK=[.15,0,1];s.RK=[-.15,0,1];s.LE=[.7,-.5,-.3];s.RE=[-.7,-.3,-.2];
  const w=mixP(o,s,e);w.rel=false;w.fly=true;return w;
 }
 return o;
}
