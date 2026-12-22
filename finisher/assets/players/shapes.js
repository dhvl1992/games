"use strict";
// ---------- joints of a 1.8 m person standing with arms out, facing +z; his left is +x ----------
const J={hips:[0,.96,0],spine:[0,1.09,-.005],chest:[0,1.25,-.01],head:[0,1.535,-.005],
 uaL:[.178,1.43,-.01],faL:[.468,1.43,-.01],haL:[.728,1.43,-.01],thL:[.094,.935,0],shL:[.104,.515,.006],ftL:[.104,.085,-.012]};
for(const k of ['ua','fa','ha','th','sh','ft'])J[k+'R']=[-J[k+'L'][0],J[k+'L'][1],J[k+'L'][2]];
const names=['hips','spine','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'],boneId=Object.fromEntries(names.map((n,i)=>[n,i]));
const Jv=Object.fromEntries(Object.entries(J).map(([k,a])=>[k,new V(...a)]));

// The shirt is tucked in: it ends at the waist, a little cloth falls over the band, and the trousers start there.
const waistLine=1.047;
function bodyField(x,y,z){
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
 d=smin(d,cone(a,y,z,0,1.44,-.016,0,1.57,.002,.058,.053),.03);
 const arm=smin(cone(a,y,z,.19,1.428,-.011,.468,1.43,-.01,.055,.042),cone(a,y,z,.468,1.43,-.01,.735,1.43,-.01,.043,.027),.02);
 d=smin(d,smin(arm,ell(a-.535,y-1.428,z+.008,.10,.046,.046),.03),.035);
 const sleeve=max(cone(a,y,z,.19,1.426,-.011,.40,1.423,-.011,.066,.0665),a-.386);
 d=smin(d,sleeve,.008);
 // Forearm muscle and elbow.
 d=smin(d,smin(cone(a,y,z,.50,1.432,-.006,.60,1.432,-.006,.040,.034),ell(a-.468,y-1.43,z+.032,.026,.026,.022),.02),.02);
 // Trousers: they follow the thigh, then hang straight and rest on the shoe.
 let leg=smin(cone(a,y,z,.086,.93,-.004,.103,.515,.006,.082,.065),cone(a,y,z,.103,.515,.004,.104,.15,-.008,.066,.060),.04);
 leg=smin(leg,ell(a-.094,y-.735,z-.016,.075,.170,.076),.05);
 leg=smin(leg,cone(a,y,z,.104,.17,-.008,.104,.112,-.002,.060,.066),.03);
 return smin(d,leg,.03);
}
function headField(x,y,z){
 const a=abs(x);
 let d=ell(a,y-1.700,z+.014,.077,.094,.098);
 d=smin(d,ell(a,y-1.645,z-.016,.063,.084,.078),.035);
 d=smin(d,ell(a,y-1.598,z-.036,.044,.036,.046),.035);
 d=smin(d,cone(a,y,z,0,1.545,-.010,0,1.61,-.012,.045,.053),.03);
 d=smin(d,cone(a,y,z,0,1.676,.088,0,1.640,.108,.0085,.0135),.014);
 d=smin(d,ell(a-.011,y-1.634,z-.100,.009,.007,.010),.008);
 d=smin(d,cone(a,y,z,.010,1.685,.086,.046,1.684,.070,.008,.007),.014);
 d=-smin(-d,ell(a-.031,y-1.666,z-.102,.018,.011,.014),.012);
 d=smin(d,ell(a,y-1.611,z-.083,.025,.0085,.012),.008);
 d=smin(d,ell(a-.079,y-1.655,z+.006,.010,.030,.019),.008);
 return d;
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
const mittField=(x,y,z)=>smin(smin(ell(x-.10,y,z-.004,.095,.085,.034),cone(x,y,z,.04,.06,.01,.13,.105,.03,.026,.022),.03),cone(x,y,z,-.08,0,0,.02,0,0,.044,.045),.03);
const hatField=(x,y,z)=>min(max(ell(x,y-1.700,z+.010,.090,.112,.108),1.705-y),ell(x,y-1.712+(x*x+z*z)*.5,z,.185,.010,.195));
const mirror=g=>{const m=g.clone().scale(-1,1,1),i=m.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}return m};

function makeBody(res){
 const bodyGeo=sculpt(bodyField,[-.84,.02,-.22],[.84,1.62,.22],res);
// which joint moves which part
 const p=bodyGeo.attributes.position,I=[],Wt=[],s=(a,b,v)=>ease(clamp((v-a)/(b-a)));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),a=abs(x),S=x>=0?'L':'R',w={};
  const arm=y>1.18?s(.125,.235,a-clamp(1.40-y,0,.2)*-.0+clamp(1.36-y,0,.12)*-.9):0,leg=1-s(.845,.985,y+(.05-a)*.5);
  if(arm>0){const e=s(.43,.505,a),h=s(.712,.75,a);w['ua'+S]=arm*(1-e);w['fa'+S]=arm*e*(1-h);w['ha'+S]=arm*e*h}
  const rest=1-arm;
  if(leg>0){const k=1-s(.455,.575,y),f=1-s(.085,.13,y);w['th'+S]=rest*leg*(1-k);w['sh'+S]=rest*leg*k*(1-f*.4);w['ft'+S]=rest*leg*k*f*.4}
  const t=rest*(1-leg),u=s(1.00,1.14,y),q=s(1.14,1.30,y),n=s(1.49,1.56,y);
  w.hips=t*(1-u);w.spine=t*u*(1-q);w.chest=t*u*q*(1-n);w.head=t*u*q*n;
  const top=Object.entries(w).filter(e=>e[1]>.002).sort((m,n)=>n[1]-m[1]).slice(0,4),sum=top.reduce((m,e)=>m+e[1],0);
  for(let k=0;k<4;k++){I.push(top[k]?boneId[top[k][0]]:0);Wt.push(top[k]?top[k][1]/sum:0)}
 }
 bodyGeo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));bodyGeo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(Wt,4));
 return bodyGeo;
}
const bodyGeo=makeBody(.019),bodyFar=makeBody(.042);
const G={head:sculpt(headField,[-.11,1.47,-.14],[.11,1.82,.14],.0062),hair:sculpt(hairField,[-.11,1.54,-.15],[.11,1.84,.12],.0095),
 hat:sculpt(hatField,[-.21,1.66,-.22],[.21,1.84,.22],.0105),
 fistL:sculpt(fistField,[-.07,-.07,-.05],[.11,.07,.08],.0062),
 openL:sculpt(openField,[-.07,-.06,-.04],[.19,.10,.05],.0062),
 mittL:sculpt(mittField,[-.14,-.12,-.08],[.22,.15,.09],.0085),bat:batGeo()};
