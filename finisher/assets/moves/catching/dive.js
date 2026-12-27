"use strict";
// ---------- the dives ----------
// Both are built from pose keypoints read off side-on footage, one row for each moment. Everything is in metres from the hips.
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
// High: one hand, off one leg, body goes over the reaching arm, hands and then the shoulder take the ground, and round he goes.
const rollK=[
 [-.24,[.70,0,.64,.30,.10,-.05, -.50,.34,.10, -.52,-.62,1.21, .25,.62, -.20,.14]],
 [-.12,[.72,.18,.81,.20,.25,-.22, -.53,.19,.30, -.48,-.66,1.15, .51,.82, -.22,.18]],
 [0,[.84,.32,.80,0,.35,-.32, -.72,.08,.52, -.26,-.73,1.28, .64,.87, 0,.21]],
 [.11,[.94,.47,.84,0,.35,-.08, -.80,-.05,.78, -.02,-.68,1.50, .54,.92, .10,.32]],
 [.23,[1.03,.67,1.00,.10,.28,.40, -.80,-.24,1.05, .12,-.62,1.72, .19,.94, .10,.44]],
 [.28,[1.03,.78,1.18,.20,.18,.80, -.77,-.34,1.15, .18,-.60,1.85, -.15,.84, -.06,.56]],
 [.34,[1.01,.92,1.55,.35,.08,1.45, -.64,-.50,1.45, .24,-.53,2.10, -.60,.60, -.42,.64]],
 [.40,[.97,1.05,2.10,.55,0,2.25, -.24,-.62,1.98, .36,-.40,2.63, -.80,.32, -.82,.32]],
 [.45,[.92,1.15,2.53,.80,0,3.00, .08,-.66,2.34, .38,-.37,2.80, -.80,-.02, -.82,.10]],
 [.51,[.79,1.32,3.08,1.00,0,3.80, .39,-.50,2.90, .28,-.24,3.20, -.60,-.40, -.62,-.12]],
 [.57,[.50,1.56,3.62,1.00,0,4.50, .56,.08,3.73, .38,.20,4.20, -.20,-.26, -.24,-.20]],
 [.64,[.22,1.78,4.22,.88,0,5.05, .30,.40,5.10, .18,.46,5.10, .22,-.14, .24,-.20]],
 [.76,[.17,2.00,4.88,.66,0,5.62, -.01,.70,5.70, .06,.52,5.60, .30,.10, .28,.02]],
 [.94,[.30,2.20,5.62,.55,0,5.98, -.215,.46,6.24, -.215,.28,6.24, .22,.34, .20,.34]],
 [1.16,[.62,2.44,6.40,.42,0,6.16, -.535,.24,6.28, -.535,.02,6.40, .06,.42, .04,.40]]];
const rowAt=track;
// How this dive meets the ball: where in the flight, how hard he throws himself, how far in front of his feet.
function diveFit(a){
 if(a.side)return sideFit(a);
 const K=a.roll?rollK:slideK,h=max(.06,a.end.y),run=a.far>2.6;let at=0;// at: how far into the flight the ball is met
 if(!a.roll)while(at<.34){const k=rowAt(K,at);if(k[0]+k[12]<=h)break;at+=.01}
 if(!run)at=clamp(at,0,max(0,a.time-.26));// near the bat there is no time: he meets it early in the flight
 const k=rowAt(K,at),want=(a.far-k[13])/k[1];
 a.at=at;a.push=run?(a.roll?2:1):clamp(want,.12,a.roll?1.1:.9);a.hold=k[1]*a.push+k[13];
 // He threw himself forward, so he keeps going forward: nobody rolls on the spot. But he stops inside the rope.
 const d=a.dir,E=a.end,b=E.x*d[0]+E.z*d[1],room=-b+sqrt(max(0,b*b+(rope-.75)**2-E.x*E.x-E.z*E.z)),rest=K.at(-1)[1][1]-k[1];
 a.carry=min(max(a.push,a.roll?1.3:.9),max(.15,room/rest));
 a.lead=min(a.time-.08,at+(a.roll?.24:.16));a.land=(a.roll?.42:.29)-at;a.after=a.roll?1.30:a.save?1.22:1.60;// at the rope he hurries: up and throw
 return min(a.hold,a.far);
}
function diveP(a,r){
 if(a.fly)return flyP(a,r);
 if(a.side)return sideP(a,r);
 const K=a.roll?rollK:slideK,t=r+a.at,m=a.push,k=rowAt(K,t),dive=t=>rowAt(K,t),q=k[2];
 const [hy0,,,sp,tw,hd,py,pz,pa,oy,oz,oa,cy,cz,uy,uz]=k,end=K.at(-1)[0];
 // A ball higher or lower than in the footage lifts or lowers the jump, and the ground takes him back.
 const at0=dive(a.at),after=max(0,k[1]-at0[1]),hz0=(k[1]-after)+after*(a.carry||m)/m,dy=a.end.y-(at0[0]+at0[12]),swell=ease(clamp((r+.20)/.20))*(1-ease(clamp(r/.34)));
 let hy=max(.16,hy0+(abs(dy)>.02?dy*.6*swell:0));if(!a.roll&&dy<0&&r>0&&t<.62)hy=min(hy,max(.17,at0[0]+dy*.6));const hz=hz0*m+(a.back-a.hold);
 // The pushing foot stays where he put it until his weight has gone past.
 const plantZ=a.roll?lerp(.34,.52,clamp(m-1)):-.02,off=ease(clamp((t+(a.roll?0:.06))/.13));let fz=lerp(plantZ,hz+pz,off),fy=max(.085,hy+py);
 if(t<(a.roll?.05:0))fy=lerp(.085,fy,off);
 const reach=[-(a.roll?.06:.065),hy+cy,hz+cz],other=[a.roll?.16-.09*clamp((t-.3)/.1):.065,hy+uy,hz+uz],near=ease(clamp((r+.16)/.16))*(1-ease(clamp((r-.03)/.22)));
 if(a.roll&&!a.one){const q=1-ease(clamp((t-.10)/.22));other[0]=lerp(other[0],.075,q);reach[0]=lerp(reach[0],-.07,q);for(const i of [1,2])other[i]=lerp(other[i],reach[i],q)}// both hands go to the ball if he can
 const goal=[reach[0],a.end.y,a.back],now=[reach[0],max(.16,at0[0]+dy*.6)+at0[12],at0[1]*m+a.back-a.hold+at0[13]];
 for(const i of [1,2]){reach[i]+=(goal[i]-now[i])*near;if(!a.one)other[i]+=(goal[i]-now[i])*near}
 const o=fromKey([hy,hz,q,sp,tw,hd, max(.085,hy+oy),hz+oz,oa, fy,fz,pa, other[0],max(.07,other[1]),other[2], reach[0],max(.07,reach[1]),reach[2]]);
 if(!a.roll){const low=ease(clamp((t-.05)/.2))*(1-ease(clamp((t-.75)/.2)));o.LE=mixA(o.LE,[.45,-1,-.1],low);o.RE=mixA(o.RE,[-.45,-1,-.1],low)}// elbows under him, they land first
 if(a.save){// at the rope: the left hand takes his weight, the right one gets past the ball and scoops it back under him
  const prop=ease(clamp((t-.02)/.14))*(1-ease(clamp((t-.80)/.2))),pull=ease(clamp((r-.03)/.26))*(1-ease(clamp((t-.80)/.2)));
  o.LH=mixA(o.LH,[.20,.07,hz+.56],prop);o.LE=mixA(o.LE,[.6,.6,-.6],prop);o.RH=mixA(o.RH,[.10,.08,hz+.42],pull);
  const kick=ease(clamp((t-.16)/.2))*(1-ease(clamp((t-.62)/.24)));o.LF[1]+=.16*kick;o.RF[1]+=.30*kick;o.RF[2]+=.10*kick
 }
 const cup=-.6*ease(clamp((r+.15)/.12))*(1-ease(clamp((r-.02)/.08)))+.5*ease(clamp((r-.02)/.08));o.RW=[cup,0];o.LW=[a.one?.2:cup,0];
 if(t>end){// on his feet, and the ball goes up
  const s=stand(),e=ease(clamp((t-end)/.28)),z=hz+.10,up=a.out?1:0,turn=a.roll?tau:0;
  s.rel=false;s.fly=true;s.hip=[0,.93,z];s.hipR=[turn,0,0];s.spine=[-.02*up,0,0];s.head=[turn-.12*up,0,0];s.LF=[.12,.085,hz+(a.roll?.02:-.10)];s.RF=[-.12,.085,hz+(a.roll?.24:.32)];s.LA=[turn,.1];s.RA=[turn,-.1];
  s.LH=[.32,1.02,z+.16];s.RH=up?[-.24,1.98,z+.06]:[-.10,1.10,z+.34];s.LW=s.RW=[.3,0];s.LK=[.15,0,1];s.RK=[-.15,0,1];s.LE=[.7,-.5,-.3];s.RE=[-.7,-.3,-.2];
  const w=mixP(o,s,e);w.rel=false;w.fly=true;return w;
 }
 return o;
}
