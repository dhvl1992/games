"use strict";
// ---------- joints of a 1.8 m person standing with arms out, facing +z; his left is +x ----------
const J={hips:[0,.96,0],spine:[0,1.09,-.005],chest:[0,1.25,-.01],head:[0,1.535,-.005],
 uaL:[.178,1.43,-.01],faL:[.468,1.43,-.01],haL:[.728,1.43,-.01],thL:[.094,.935,0],shL:[.104,.515,.006],ftL:[.104,.085,-.012]};
for(const k of ['ua','fa','ha','th','sh','ft'])J[k+'R']=[-J[k+'L'][0],J[k+'L'][1],J[k+'L'][2]];
const names=['hips','spine','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'],boneId=Object.fromEntries(names.map((n,i)=>[n,i]));
const Jv=Object.fromEntries(Object.entries(J).map(([k,a])=>[k,new V(...a)]));

function bodyField(x,y,z){
 const a=abs(x);
 let t=ell(a,y-.97,z+.008,.162,.135,.118);
 t=smin(t,ell(a,y-1.12,z-.002,.142,.17,.104),.07);
 t=smin(t,ell(a,y-1.31,z+.004,.176,.185,.122),.07);
 t=smin(t,cone(a,y,z,.04,1.445,-.018,.172,1.428,-.012,.066,.069),.06);
 const shirt=max(t-.013,.872-y);
 let d=min(t,shirt);
 d=smin(d,cone(a,y,z,0,1.44,-.016,0,1.57,.002,.060,.054),.03);
 const arm=smin(cone(a,y,z,.19,1.428,-.011,.468,1.43,-.01,.058,.043),cone(a,y,z,.468,1.43,-.01,.735,1.43,-.01,.044,.027),.02);
 d=smin(d,smin(arm,ell(a-.535,y-1.428,z+.008,.10,.046,.046),.03),.035);
 const sleeve=max(cone(a,y,z,.19,1.426,-.011,.40,1.422,-.011,.071,.076),a-.398);
 d=smin(d,sleeve,.008);
 let leg=smin(cone(a,y,z,.094,.93,-.002,.104,.515,.008,.094,.071),cone(a,y,z,.104,.515,.006,.104,.11,-.012,.070,.058),.04);
 leg=smin(leg,ell(a-.104,y-.385,z+.024,.066,.13,.068),.04);
 return smin(d,leg,.03);
}
function headField(x,y,z){
 const a=abs(x);
 let d=ell(a,y-1.700,z+.014,.077,.094,.098);
 d=smin(d,ell(a,y-1.645,z-.016,.063,.084,.078),.035);
 d=smin(d,ell(a,y-1.598,z-.036,.044,.036,.046),.035);
 d=smin(d,cone(a,y,z,0,1.50,-.012,0,1.60,-.012,.055,.053),.03);
 d=smin(d,cone(a,y,z,0,1.676,.088,0,1.640,.108,.0085,.0135),.014);
 d=smin(d,ell(a-.011,y-1.634,z-.100,.009,.007,.010),.008);
 d=smin(d,cone(a,y,z,.010,1.685,.086,.046,1.684,.070,.008,.007),.014);
 d=-smin(-d,ell(a-.031,y-1.666,z-.102,.018,.011,.014),.012);
 d=smin(d,ell(a,y-1.611,z-.083,.025,.0085,.012),.008);
 d=smin(d,ell(a-.079,y-1.655,z+.006,.010,.030,.019),.008);
 return d;
}
const hairField=(x,y,z)=>max(ell(x,y-1.706,z+.018,.083,.098,.105),-(y-1.665+clamp((z+.02)*1.1,-.07,.075)*-.62));
const shoeField=(x,y,z)=>max(smin(cone(x,y,z,.104,.052,-.050,.106,.038,.12,.042,.036),cone(x,y,z,.104,.055,-.02,.104,.105,-.014,.047,.048),.03),-y+.002);
function fistField(x,y,z){// wrist at 0, fingers curl round a handle lying along y
 let d=ell(x-.045,y,z+.004,.044,.040,.021);
 for(let i=0;i<4;i++){const q=.030-.020*i,l=i===3?.004:0;d=smin(d,cone(x,y,z,.074-l,q,.004,.070-l,q,.032,.0115,.011),.010);d=smin(d,cone(x,y,z,.070-l,q,.032,.040,q,.038,.011,.0105),.008)}
 d=smin(d,cone(x,y,z,.022,.030,.012,.056,.034,.044,.0135,.011),.012);
 return smin(d,cone(x,y,z,-.03,0,0,.02,0,0,.027,.027),.02);
}
function gloveField(x,y,z){
 let d=box(x-.046,y,z+.006,.046,.050,.026,.018);
 for(let i=0;i<4;i++){const q=.037-.025*i;d=smin(d,cone(x,y,z,.086,q,.002,.080,q,.042,.0165,.0155),.006);d=smin(d,cone(x,y,z,.080,q,.042,.040,q,.050,.0155,.014),.006)}
 d=smin(d,cone(x,y,z,.020,.042,.014,.064,.044,.054,.019,.016),.008);
 return smin(d,cone(x,y,z,-.075,0,0,.0,0,0,.043,.036),.014);
}
const mittField=(x,y,z)=>smin(smin(ell(x-.10,y,z-.004,.095,.085,.034),cone(x,y,z,.04,.06,.01,.13,.105,.03,.026,.022),.03),cone(x,y,z,-.08,0,0,.02,0,0,.044,.045),.03);
const capField=(x,y,z)=>min(max(ell(x,y-1.700,z+.012,.088,.108,.110),1.706-y+clamp(z,-.1,.1)*.10),max(ell(x,y-1.716+z*z*1.2+x*x*2.6,z-.108,.077,.011,.082),-(z-.03)));
const hatField=(x,y,z)=>min(max(ell(x,y-1.700,z+.010,.090,.112,.108),1.705-y),ell(x,y-1.712+(x*x+z*z)*.5,z,.185,.010,.195));
function helmetField(x,y,z){
 const a=abs(x),shell=max(ell(a,y-1.695,z+.008,.113,.122,.132),-ell(a,y-1.690,z+.008,.098,.108,.117));
 const open=max(-(z-.028),y-1.708),low=1.600-y+clamp(-z,0,.1)*-.25;
 return min(max(shell,-open,low),max(ell(a,y-1.722+a*a*1.4,z-.118,.092,.0115,.072),-(z-.03)));
}
function padField(x,y,z){
 const u=x-.104,bend=z-.072+u*u*4.2,rib=.0055*Math.pow(abs(sin(u*62)),.6);
 let d=box(u,y-.335,bend,.090,.255,.026,.022)+(y<.56?rib:0)-.003;
 for(const q of [.515,.575])d=smin(d,box(u,y-q,bend+.002,.094,.034,.038,.03),.012);
 return smin(d,box(u,y-.665,bend+.004,.080,.075,.020,.018),.016);
}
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
const bodyGeo=makeBody(.0225),bodyFar=makeBody(.042);
const G={head:sculpt(headField,[-.11,1.47,-.14],[.11,1.82,.14],.0078),hair:sculpt(hairField,[-.11,1.54,-.15],[.11,1.84,.12],.0095),
 cap:sculpt(capField,[-.12,1.66,-.15],[.12,1.84,.22],.0085),hat:sculpt(hatField,[-.21,1.66,-.22],[.21,1.84,.22],.0105),helmet:sculpt(helmetField,[-.14,1.55,-.17],[.14,1.85,.22],.0078),
 shoeL:sculpt(shoeField,[.03,-.02,-.12],[.18,.17,.19],.0095),fistL:sculpt(fistField,[-.07,-.07,-.05],[.11,.07,.08],.0062),
 gloveL:sculpt(gloveField,[-.13,-.09,-.07],[.13,.09,.09],.0078),mittL:sculpt(mittField,[-.14,-.12,-.08],[.22,.15,.09],.0105),padL:sculpt(padField,[-.01,.05,-.02],[.22,.77,.14],.0085),bat:batGeo()};
for(const k of ['shoe','fist','glove','mitt','pad'])G[k+'R']=mirror(G[k+'L']);
G.grille=(()=>{const parts=[];for(const [y,r] of [[1.688,.122],[1.664,.130],[1.640,.133],[1.616,.130]]){const pts=[];for(let i=0;i<=14;i++){const a=lerp(-1.02,1.02,i/14);pts.push(new V(sin(a)*.112,y-.012*cos(a),cos(a)*r+.030))}parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),18,.0032,5))}
 for(const a of [-.42,.42])parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([1.69,1.65,1.605].map((y,i)=>new V(sin(a)*.112,y,cos(a)*(.124+.006*i)+.030))),8,.003,5));return parts})();
