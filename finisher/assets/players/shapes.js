"use strict";
// ---------- joints of a 1.8 m person standing with arms out, facing +z; his left is +x ----------
const J={hips:[0,.96,0],spine:[0,1.09,-.005],chest:[0,1.25,-.01],head:[0,1.535,-.005],
 uaL:[.178,1.43,-.01],faL:[.468,1.43,-.01],haL:[.728,1.43,-.01],thL:[.094,.935,0],shL:[.104,.515,.006],ftL:[.104,.085,-.012]};
for(const k of ['ua','fa','ha','th','sh','ft'])J[k+'R']=[-J[k+'L'][0],J[k+'L'][1],J[k+'L'][2]];
const names=['hips','spine','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'],boneId=Object.fromEntries(names.map((n,i)=>[n,i]));
const Jv=Object.fromEntries(Object.entries(J).map(([k,a])=>[k,new V(...a)]));

// The shirt is tucked in: it ends at the waist, a little cloth falls over the band, and the trousers start there.
const waistLine=1.047;
function plainBody(x,y,z){
 const a=abs(x);
 // An athlete: wide shoulders, a full chest, a flat stomach, narrow hips.
 let t=ell(a,y-.955,z+.004,.146,.132,.107);
 t=smin(t,ell(a-.058,y-.925,z+.050,.078,.088,.070),.05);
 t=smin(t,ell(a,y-1.10,z-.002,.131,.165,.095),.06);
 t=smin(t,ell(a,y-1.320,z+.004,.176,.172,.118),.07);
 t=smin(t,cone(a,y,z,.105,1.185,-.018,.158,1.375,-.016,.046,.058),.05);
 t=smin(t,ell(a-.072,y-1.355,z-.072,.076,.056,.040),.05);
 t=smin(t,cone(a,y,z,.04,1.447,-.018,.176,1.430,-.012,.064,.0645),.055);
 // How far the cloth stands off the body: shirt, the fold over the band, the dip where it goes in, the band, the trousers.
 const up=ease(clamp((y-1.036)/.022)),fall=.0125*Math.exp(-(((y-1.080)/.024)**2)),dip=.0045*Math.exp(-(((y-1.050)/.010)**2)),low=ease(clamp((1.004-y)/.03));
 let d=t-lerp(.0115-.006*low,.0095+fall,up)+dip;
 d=smin(d,cone(a,y,z,0,1.44,-.016,0,1.57,.002,.058,.054),.03);
 // The muscle that slopes from the neck down to the shoulder.
 d=smin(d,cone(a,y,z,.012,1.532,-.028,.128,1.452,-.022,.040,.047),.045);
 const arm=smin(cone(a,y,z,.19,1.428,-.011,.468,1.43,-.01,.055,.042),cone(a,y,z,.468,1.43,-.01,.708,1.43,-.01,.043,.0275),.02);
 d=smin(d,smin(arm,ell(a-.535,y-1.428,z+.008,.10,.046,.046),.03),.035);
 const sleeve=max(cone(a,y,z,.19,1.426,-.011,.40,1.423,-.011,.066,.0665),a-.386);
 d=smin(d,sleeve,.008);
 // Forearm muscle and elbow.
 d=smin(d,smin(cone(a,y,z,.50,1.432,-.006,.60,1.432,-.006,.040,.034),ell(a-.468,y-1.43,z+.032,.026,.026,.022),.02),.02);
 // Trousers: they follow the thigh, then hang straight and rest on the shoe.
 let leg=smin(cone(a,y,z,.086,.93,-.004,.103,.515,.006,.082,.065),cone(a,y,z,.103,.515,.004,.104,.15,-.008,.066,.060),.04);
 leg=smin(leg,ell(a-.094,y-.735,z-.016,.075,.170,.076),.05);
 leg=smin(leg,cone(a,y,z,.104,.17,-.008,.104,.112,-.002,.060,.066),.03);
 const ankle=bump(y,.185,.068),knee=bump(y,.51,.085)
 leg+=.0038*(ankle+knee*.67)*sin(117*y+29*z-18*a+sin(49*y+24*x))
 d+=.0023*bump(y,1.124,.06)*sin(112*y+13*x+sin(40*x+8*z))
 return smin(d,leg,.03);
}
// Muscle and leg under it: thigh and calf, narrow shins, a sleeve that hangs in to its hem, the elbow, and the forearm. All of it is broad, so the coarse mesh can show it.
function bodyField(x,y,z){
 const a=abs(x),s=x<0?-1:1;let X=x,Y=y,Z=z,d=0;
 if(y<1.0&&a<.24){
  const dx=a-.104,ft=1-smooth(.83,.96,y),front=smooth(-.065,.065,z),thigh=bump(y,.712,.132),calf=bump(y,.365,.09),shin=bump(y,.25,.15);
  X-=s*dx*ft*smooth(.003,.046,a)*(.074*thigh+.063*calf-.13*shin-.17*bump(y,.135,.073)-.075*bump(y,.52,.05));
  Z-=ft*(.006*thigh*front-.018*calf*(1-front)+.011*shin*(1-front)+.006*bump(y,.55,.05)*front);
  if(y<.17)Y+=.018*smooth(.158,.11,y)
 }else if(a>=.177&&y>1.3){
  const A=Math.atan2(y-1.43,z+.01),outer=smooth(-.031,.022,y-1.43),on=smooth(.177,.20,a);
  d=.008*bump(a,.222,.053)-.010*bump(a,.37,.062)-.004*bump(a,.39,.02)-.004*bump(a,.47,.03)+.004*bump(a,.582,.03)+.0045*bump(a,.492,.047)*outer-.005*bump(a,.592,.076)*(1-outer)+.0034*cos(3*A+a*7)*bump(a,.53,.075);
  d*=on;Z+=.004*bump(a,.467,.027);Y+=.003*bump(a,.44,.05)
 }else if(y>1.045&&y<1.45)d=(.006*bump(y,1.175,.135)+.004*bump(y,1.325,.079)-.0045*bump(a,.097+.075*(y-1.21),.022)*bump(y,1.223,.137))*smooth(1.045,1.072,y)*smooth(.18,.157,a)*smooth(1.442,1.377,y);
 return plainBody(X,Y,Z)-d
}
// The folds in the cloth: how high it stands at each place. A fold is a ridge with a dent beside it. The same lines are in clothes.js (foldGL), where every pixel
// takes the light by them. Here they only move the outline, so the body needs no more points than before.
function foldAt(x,y,z){
 const a=abs(x),dx=a-.104,s=x<0?-1:1,rg=(d,w)=>bump(d,0,w)-.62*bump(d,-1.38*w,w*.72);
 if(y<1.045&&a<.24){
  const f=smooth(-.065,.065,z),q=y+s*.013+.18*dx+.004*sin(38*dx+z*18);
  return (.0042*rg(q-.75+.31*dx+.32*z,.018)*bump(dx,-.047,.046)+.0062*rg(q-.615-.44*dx,.018)*bump(dx,-.027,.056)+.0048*rg(q-.588+.38*dx,.013)*f+.0065*rg(q-.454-.35*dx,.019)
   +.0045*rg(q-.5+.4*dx,.015)*(1-f)+.0045*rg(q-.224+.3*dx,.013)+.004*rg(q-.15-.4*dx,.014)-.005*bump(dx,.028+sin(y*11)*.012,.013)*bump(y,.78,.19)*f+.0026*rg(dx+.02-.055*(y-.44),.014)*bump(y,.68,.22)*f
   -.0045*rg(y-.89-.38*a-.39*z,.015)*smooth(.015,.10,a)*smooth(.0,.05,z))*(y>.8?smooth(0,.03,a):1)
 }
 if(a<.177&&y<1.48){
  const q=y+.009*sin(17*x+2)+.011*sin(z*24);
  return (.007*rg(q-1.096-.17*x,.014)+.004*rg(q-1.136+.38*x,.016)*bump(x,.02,.12)+.0068*rg(q-1.19+.55*x,.016)*bump(x,.113,.085)+.006*rg(q-1.182-.60*x,.015)*bump(x,-.115,.083)
   +.0055*rg(q-1.242+.12*x-.52*a,.011)*smooth(.048,.124,a)+.0036*rg(q-1.27-.69*a,.012)*smooth(.064,.14,a))*smooth(1.045,1.072,y)*smooth(.167,.140,a)*smooth(1.442,1.377,y)
 }
 if(a<.40&&y>1.3){const A=Math.atan2(y-1.43,z+.01);return (.004*rg(a-.304+.037*sin(A+.51),.018)+.003*rg(a-.352+.018*cos(2*A),.015)+.003*sin(4*A-a*7)*bump(a,.33,.06))*smooth(.177,.20,a)*smooth(.358,.330,a)}
 return 0
}
function headField(x,y,z){
 const a=abs(x);
 let d=ell(a,y-1.700,z+.014,.077,.094,.098);
 d=smin(d,ell(a,y-1.645,z-.016,.065,.084,.078),.035);
 d=smin(d,ell(a,y-1.598,z-.036,.047,.036,.046),.035);
 d=smin(d,cone(a,y,z,0,1.545,-.010,0,1.61,-.012,.045,.053),.03);
 d=smin(d,cone(a,y,z,0,1.676,.088,0,1.640,.108,.0085,.0135),.014);
 d=smin(d,ell(a-.011,y-1.634,z-.100,.009,.007,.010),.008);
 d=smin(d,cone(a,y,z,.010,1.685,.086,.046,1.684,.070,.008,.007),.014);
 d=-smin(-d,ell(a-.031,y-1.666,z-.102,.018,.011,.014),.012);
 d=smin(d,ell(a,y-1.611,z-.083,.025,.0085,.012),.008);
 d=smin(d,ell(a-.042,y-1.643,z-.059,.023,.021,.019),.014);
 d=smin(d,ell(a-.011,y-1.605,z-.088,.016,.005,.007),.005);
 d=smin(d,ell(a-.079,y-1.655,z+.006,.009,.026,.016),.008);
 return d;
}
// A short cut for a bare head: fuller on top, swept and a little uneven, close at the sides.
const cropField=(x,y,z)=>{
 const top=ease(clamp((y-1.70)/.09)),w=sin(x*95+sin(z*41)*1.7)*.0016+sin(x*173+z*60+sin(y*70))*.0011+sin(z*120+x*35)*.0009
 return max(ell(x,y-1.706-.004*top,z+.016,.081+.002*top,.098+.006*top,.103+.003*top)+w*(.35+.65*top),-(y-1.658+clamp((z+.02)*1.1,-.075,.082)*-.62))
}
const hairField=(x,y,z)=>max(ell(x,y-1.706,z+.018,.083,.098,.105),-(y-1.665+clamp((z+.02)*1.1,-.07,.075)*-.62));
function fistField(x,y,z){// wrist at 0, fingers curl round a handle lying along y
 let d=ell(x-.045,y,z+.004,.044,.040,.021);
 for(let i=0;i<4;i++){const q=.030-.020*i,l=i===3?.004:0;d=smin(d,cone(x,y,z,.074-l,q,.004,.070-l,q,.032,.0115,.011),.010);d=smin(d,cone(x,y,z,.070-l,q,.032,.040,q,.038,.011,.0105),.008)}
 d=smin(d,cone(x,y,z,.022,.030,.012,.056,.034,.044,.0135,.011),.012);
 return smin(d,cone(x,y,z,-.03,0,0,.02,0,0,.027,.027),.02);
}
// An open hand for a high five: flat palm, fingers together, thumb out.
function openField(x,y,z){
 let d=ell(x-.050,y,z,.052,.041,.017);
 for(let i=0;i<4;i++){const q=.029-.0195*i,l=[.012,0,.004,.020][i];d=smin(d,cone(x,y,z,.080,q,.001,.166-l,q*1.16,.006,.0108,.0088),.007)}
 d=smin(d,cone(x,y,z,.020,.030,.006,.082,.074,.016,.0135,.0098),.012);
 return smin(d,cone(x,y,z,-.03,0,0,.02,0,0,.027,.027),.02);
}
// A keeper's glove: a broad palm, four short thick fingers a little curled, the thumb wide, and the web between them.
const mittFinger=[[.0515,.166],[.0180,.181],[-.0155,.177],[-.0480,.160]];
const mittField=(x,y,z)=>{
 let d=ell(x-.055,y+.002,z-.002,.070,.075,.030);d=-smin(-d,ell(x-.066,y-.002,z-.052,.050,.052,.034),.014)
 for(const [q,l] of mittFinger){const k=smin(cone(x,y,z,.075,q*.92,.004,l*.78,q*1.04,.013,.0195,.0182),cone(x,y,z,l*.78,q*1.04,.013,l,q*1.08,.028,.0182,.0168),.008);d=smin(d,k,.007)}
 d=smin(d,cone(x,y,z,.018,.048,.010,.066,.090,.024,.0250,.0225),.022);d=smin(d,cone(x,y,z,.066,.090,.024,.106,.112,.036,.0225,.0185),.010);
 return smin(d,ell(x-.080,y-.073,z-.020,.036,.026,.0085),.012)
};
const hatField=(x,y,z)=>min(max(ell(x,y-1.700,z+.010,.090,.112,.108),1.705-y),ell(x,y-1.712+(x*x+z*z)*.5,z,.185,.010,.195));
const mirror=g=>{const m=g.clone().scale(-1,1,1),i=m.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}return m};

function makeBody(res){
 const bodyGeo=sculpt(bodyField,[-.84,.02,-.22],[.84,1.62,.22],res);
// which joint moves which part
 const p=bodyGeo.attributes.position,nr=bodyGeo.attributes.normal,I=[],Wt=[],s=(a,b,v)=>ease(clamp((v-a)/(b-a)));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),a=abs(x),S=x>=0?'L':'R',w={};
  const arm=y>1.18?s(.125,.235,a-clamp(1.40-y,0,.2)*-.0+clamp(1.36-y,0,.12)*-.9):0,leg=1-s(.845,.985,y+(.05-a)*.5);
  if(arm>0){const e=s(.43,.505,a),h=s(.712,.75,a);w['ua'+S]=arm*(1-e);w['fa'+S]=arm*e*(1-h);w['ha'+S]=arm*e*h}
  const rest=1-arm;
  if(leg>0){const k=1-s(.455,.575,y),f=1-s(.085,.13,y);w['th'+S]=rest*leg*(1-k);w['sh'+S]=rest*leg*k*(1-f*.4);w['ft'+S]=rest*leg*k*f*.4}
  const t=rest*(1-leg),u=s(1.00,1.14,y),q=s(1.14,1.30,y),n=s(1.49,1.56,y);
  w.hips=t*(1-u);w.spine=t*u*(1-q);w.chest=t*u*q*(1-n);w.head=t*u*q*n;
  if(res<.03){const h=foldAt(x,y,p.getZ(i));p.setXYZ(i,x+nr.getX(i)*h,y+nr.getY(i)*h,p.getZ(i)+nr.getZ(i)*h)}
  const top=Object.entries(w).filter(e=>e[1]>.002).sort((m,n)=>n[1]-m[1]).slice(0,4),sum=top.reduce((m,e)=>m+e[1],0);
  for(let k=0;k<4;k++){I.push(top[k]?boneId[top[k][0]]:0);Wt.push(top[k]?top[k][1]/sum:0)}
 }
 bodyGeo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));bodyGeo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(Wt,4));
 return bodyGeo;
}
const bodyGeo=makeBody(.0175),bodyFar=makeBody(.042);
// The umpire is no athlete: a bit of a belly, a softer chest, and a loose shirt with long sleeves. The same body, every point moved.
const armFold=(a,A)=>{const rg=(d,w)=>bump(d,0,w)-.62*bump(d,-1.38*w,w*.72),s=k=>.5+.5*sin(A+k);return .0040*rg(a-.425+.045*cos(A),.016)*s(.4)+.0045*rg(a-.480-.040*sin(A),.015)*s(2.2)+.0034*rg(a-.565+.050*cos(A+1),.019)*s(4.0)+.0034*rg(a-.640-.020*sin(A+2),.015)*s(5.4)};
function easyShape(x,y,z,fine=1){
 const a=abs(x),s=x<0?-1:1;
 if(a>.19&&y>1.3){
  const A=Math.atan2(y-1.43,z+.01),r=hypot(y-1.43,z+.01),on=smooth(.19,.27,a)*(1-smooth(.700,.708,a)),R=lerp(lerp(.063,.0540,smooth(.24,.47,a)),.0450,smooth(.47,.68,a))-.006*smooth(.682,.700,a)+fine*armFold(a,A)+.004*max(0,-sin(A))*bump(a,.52,.12),k=lerp(r,R,on);
  return [x,1.43+sin(A)*k,-.01+cos(A)*k]
 }
 if(y>.80&&y<1.46&&a<.24){
  const low=smooth(.80,.96,y),front=smooth(-.03,.06,z);
  return [x+s*a*low*(.12*bump(y,1.09,.13)-.045*bump(y,1.33,.07)),y,z+low*front*(.052*bump(y,1.10,.115)*sqrt(max(0,1-(a/.19)**2))-.010*bump(y,1.350,.05)*bump(a,.07,.06))-low*(1-front)*.008*bump(y,1.13,.12)]
 }
 return [x,y,z]
}
const easyBody=(g,fine)=>{const m=g.clone(),p=m.attributes.position,c=m.attributes.color;for(let i=0;i<p.count;i++){const a=abs(p.getX(i)),y=p.getY(i);if(y>1.3&&a>.30&&a<.700){const k=lerp(c.getX(i),.95,smooth(.30,.35,a));c.setXYZ(i,k,k,k)}p.setXYZ(i,...easyShape(p.getX(i),y,p.getZ(i),fine))}m.computeVertexNormals();return m};
const umpBody=[easyBody(bodyGeo,1),easyBody(bodyFar,0)];
const G={head:sculpt(headField,[-.11,1.47,-.14],[.11,1.82,.14],.0057),headFar:sculpt(headField,[-.11,1.47,-.14],[.11,1.82,.14],.0105),crop:sculpt(cropField,[-.11,1.54,-.15],[.11,1.85,.12],.0068),hair:sculpt(hairField,[-.11,1.54,-.15],[.11,1.84,.12],.0095),
 hat:sculpt(hatField,[-.21,1.66,-.22],[.21,1.84,.22],.0105),
 fistL:sculpt(fistField,[-.07,-.07,-.05],[.11,.07,.08],.0062),
 openL:sculpt(openField,[-.07,-.06,-.04],[.19,.10,.05],.0062),
 mittL:sculpt(mittField,[-.04,-.10,-.06],[.22,.15,.08],.0072),bat:batGeo()};
