"use strict";
// ---------- what they wear and carry: helmet, cap, pads, gloves, shoes ----------
// Each part is built at its place on the standing body (see J in shapes.js). White parts are painted with light and dark only,
// so the material colour decides the final colour.
const dark='#23262e',navyPad='#1b2a49';

// --- helmet: a shell with a clean rim that drops over the ears
function shellGeo(top,rx,ry,rz,cy,cz,rim,{n=60,rows=15,groove=null,col=null}={}){
 return surf(n,rows,(u,v)=>{
  const a=tau*(u-.5),low=rim(a),s=sin(a),c=cos(a);
  if(v<.12){const k=1-v/.12,r=1-.10*k;const h=clamp((low-cy)/ry,-.95,.95),w=h>0?sqrt(1-h*h):1-.10*h*h;return [s*rx*w*r,low+.006*k,cz+c*rz*w*r]}// rolled edge
  const q=(v-.12)/.88,y=low+(top-low)*sin(q*PI/2),h=clamp((y-cy)/ry,-1,1),w=h>0?sqrt(max(0,1-h*h)):1-.10*h*h,g=groove?groove(a,q):0;
  return [s*(rx*w-g),y-g*.5,cz+c*(rz*w-g)];
 },col||((u,v)=>v<.12?.45:1),{out:[0,cy,cz]});
}
const ear=a=>smooth(.60,.98,abs(a));
const helmetRim=a=>lerp(1.712,1.606,ear(a))+.022*smooth(1.9,2.8,abs(a));
// A peak: a bent plate from the rim outwards.
const peakGeo=(wide,long,y,rx,rz,cz,drop,thick=.0035)=>surf(30,14,(u,v)=>{
 const s=lerp(-1,1,u),a=s*wide,ring=tau*v,out=.5-.5*cos(ring),side=sin(ring),len=long*sqrt(max(0,1-s**4)),r=out*len;
 return [sin(a)*(rx+r*.55),y-drop*out*out*(len/long)-.020*s*s*out+side*thick,cz+cos(a)*rz+r*(.35+.65*cos(a))];
},(u,v)=>.80+.2*sin(tau*v),{wrap:false,out:[0,y,cz+rz+long/2]});
G.helmet=fuse([shellGeo(1.822,.113,.127,.133,1.695,-.008,helmetRim,{groove:(a,q)=>-.0035*bump(a,0,.16)*smooth(.1,.3,q)+.0016*bump(abs(a),.34,.035)*smooth(.15,.3,q)*(1-smooth(.8,.95,q))}),
 peakGeo(1.12,.062,1.716,.106,.121,-.008,.016)]);
// Air holes, ear pieces with their bolts, chin strap.
const vents=[],steelGrey='#9aa3b0';
for(const s of [-1,1]){
 // Two rows of slits, each one lying in the shell.
 for(let i=0;i<5;i++){const top=i>2,z=top?-.030+.040*(i-3):-.066+.044*i,y=top?1.796:1.764+.004*i,x=.113*sqrt(max(0,1-((y-1.695)/.127)**2-((z+.008)/.133)**2));vents.push(tint(pillow([s*x,y,z],[.0042,.0044,top?.0105:.0135],{turn:[0,s*z*6,s*(top?.95:.56)],n:8}),'#0f1218'))}
 vents.push(tint(pillow([s*.108,1.654,-.012],[.0100,.037,.037],{n:14,power:.8}),dark),tint(pillow([s*.1165,1.655,-.010],[.0042,.0225,.0225],{n:12,power:.95}),'#3b4252'),tint(pillow([s*.1200,1.655,-.010],[.0022,.0135,.0135],{n:10,power:.95}),'#12151b'));
 for(const y of [1.652,1.686])vents.push(tint(pillow([s*.1165,y,.027],[.0040,.0055,.0055],{n:8,power:.95}),steelGrey));
 vents.push(tint(surf(8,14,(u,v)=>{const a=tau*u,t=v,x=s*lerp(.094,.006,smooth(.15,1,t)),y=lerp(1.63,1.553,smooth(0,.8,t)),z=lerp(.02,.058,t);return [x+cos(a)*.0025,y+sin(a)*.007,z]},1,{out:[s*.05,1.59,.04]}),dark))}
G.helmetDark=fuse(vents);
const badge=(z,y,r=.0165)=>fuse([tint(pillow([0,y,z],[r,r,.0035],{power:.9,n:20,turn:[-.18,0,0]}),'#e9b04a'),tint(pillow([0,y+.0005,z+.0026],[r*.74,r*.74,.0026],{power:.9,n:18,turn:[-.18,0,0]}),navyPad),tint(pillow([0,y+.001,z+.0042],[r*.34,r*.34,.0022],{power:.9,n:12,turn:[-.18,0,0]}),'#e9b04a')]);
G.badge=badge(.1225,1.752);
// Face guard: one frame of bent steel bars, fixed at the ears.
G.grille=(()=>{const bar=(pts,r=.0030)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),g=new THREE.TubeGeometry(c,pts.length*4,r,6);g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return g},L=[];
 [[1.681,.128],[1.655,.137],[1.629,.141],[1.603,.138]].forEach(([y,z],i)=>L.push(bar([[-.113,y+.012-.004*i,.022],[-.108,y+.004,.072],[-.072,y-.003,z-.013],[0,y-.006,z],[.072,y-.003,z-.013],[.108,y+.004,.072],[.113,y+.012-.004*i,.022]])));
 for(const s of [-1,1])L.push(bar([[s*.114,1.70,.026],[s*.114,1.655,.030],[s*.111,1.604,.026]],.0035),bar([[s*.046,1.678,.128],[s*.047,1.64,.137],[s*.045,1.598,.133]],.0026));
 return [fuse(L)]})();

// --- cap: six panels, a button, a bent peak
G.cap=fuse([shellGeo(1.812,.0895,.108,.111,1.702,-.012,a=>1.706-.012*smooth(1.2,2.8,abs(a)),{n:60,rows:12,groove:(a,q)=>.0016*Math.pow(abs(cos(a*3)),26)*(1-smooth(.85,1,q)),col:(u,v)=>v<.12?.5:1-.22*Math.pow(abs(cos(tau*(u-.5)*3)),30)}),
 peakGeo(.98,.078,1.707,.084,.098,-.012,.020,.0028),pillow([0,1.813,-.012],[.008,.004,.008],{power:1})]);
G.capBadge=badge(.1015,1.748,.0135);

// A thin cord through some points, painted in one colour.
const cord=(pts,r,col,n=0)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n||pts.length*2,r,5);g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return tint(g,col)};

// --- shoe: a dark outsole, a white midsole in two layers, the upper, a toe cap, stripes and a heel piece sewn on, laces
G.shoeL=(()=>{
 const last=(p,x,z)=>{const t=(p[2]-.03)/.125;p[0]+=.004*t-.104*0;p[0]=.104+(p[0]-.104)*(t<0?lerp(1,.80,clamp(-t)):lerp(1,.90,clamp(t)**2))};
 const up=[[.026,.0415,.120,.104,.036],[.034,.0425,.121,.104,.034],[.046,.0425,.116,.104,.029],[.057,.0405,.105,.104,.020],[.068,.0385,.091,.104,.008],[.079,.0375,.075,.104,-.004],[.092,.0385,.061,.104,-.013],[.105,.0405,.056,.104,-.017],[.116,.0425,.055,.104,-.018],[.119,.0395,.052,.104,-.018],[.112,.035,.047,.104,-.018]];
 const upper=loft(up.flatMap((r,i)=>i<up.length-1?[r,r.map((x,k)=>(x+up[i+1][k])/2)]:[r]),{n:48,power:.86,mod:(p,x,z)=>last(p,x,z),col:(u,v,p)=>v>.93?.22:.80+.2*smooth(.026,.05,p[1])});
 // Where the side of the upper is, so what is sewn on lies on it.
 const side=(s,y,z)=>{let k=0;while(k<8&&up[k+1][0]<y)k++;const t=clamp((y-up[k][0])/(up[k+1][0]-up[k][0])),r=up[k].map((v,n)=>lerp(v,up[k+1][n],t)),q=clamp((z-r[4])/r[2],-.999,.999),p=[.104+s*r[1]*Math.pow(max(0,1-Math.pow(abs(q),2/.86)),.43),y,z];last(p);return p};
 const sole=(y,h,w,l,c)=>tint(loft([[y,w-.003,l-.003,.104,.036],[y+h*.25,w,l,.104,.036],[y+h*.75,w,l,.104,.036],[y+h,w-.003,l-.003,.104,.036],[y+h+.001,w-.016,l-.022,.104,.036]],{n:36,power:.82,mod:last}),c);
 const L=[sole(0,.009,.0450,.131,'#1b2333'),sole(.0085,.0095,.0465,.132,'#d9dce1'),sole(.0170,.0110,.0450,.129,'#ffffff'),upper],ink='#1a2744',grey='#a3adba';
 for(const s of [-1,1]){
  for(const k of [.006,.032])L.push(cord([0,.33,.66,1].map(t=>side(s,lerp(.031,.078,t),.040+k-lerp(0,.034,t))),.0038,ink,6));
  L.push(cord([[.034,.070],[.045,.100],[.047,.122],[.044,.138]].map(([y,z])=>side(s,y,z)),.0022,grey,7),cord([[.112,-.052],[.086,-.054],[.060,-.062],[.034,-.064]].map(([y,z])=>side(s,y,z)),.0022,ink,7))
 }
 for(let i=0;i<4;i++)L.push(pillow([.104,.079-.0085*i,.040+.0185*i],[.020,.0028,.0042],{turn:[.45,0,0],n:8,col:1.0,bend:q=>{q.y-=q.x*q.x*9}}));
 for(const x of [-.022,.022])for(const z of [-.05,.06,.12])L.push(pillow([.104+x,.0,z],[.005,.006,.005],{n:6,col:.25}));
 return fuse(L)})();

// How thick the leg is at this height, in this direction, so straps lie on it.
const legSize=(a,y)=>{let r=.03;while(r<.12&&bodyField(.104+sin(a)*r,y,cos(a)*r)<0)r+=.001;return r};

// --- batting pad: a backed shell with seven stuffed canes below the knee and seven above, three knee rolls, a flap over the shoe, wings at both sides, straps behind
const padCurve=x=>4.9*x*x,padIce='#e6e8ec',padEnds=[0,.015,.05,.12,.3,.5,.7,.88,.95,.985,1];
const padShell=(y0,y1,w0,w1,z,thick,c,bow=0)=>tint(loft(padEnds.map(t=>[lerp(y0,y1,t),lerp(w0,w1,t)*(1-.05*abs(2*t-1)**10),thick*(1-.42*Math.pow(2*t-1,16)),J.shL[0],z]),{n:34,power:.43,mod:p=>{const a=p[0]-J.shL[0];p[2]-=padCurve(a);p[1]-=bow*a*a},col:(u,v)=>.75+.25*smooth(0,.09,min(v,1-v))}),c);
const padStraps=(L,at)=>{const X=.104;for(const y of at){L.push(surf(30,4,(u,v)=>{const a=tau*u,k=[0,1,1,1,0][round(v*4)]*.0045;const Y=y-.016+.032*v,R=legSize(a,Y)-.004+k*1.9;return [X+sin(a)*R,Y,cos(a)*R]},(u,v)=>v===0||v===1?.55:.92,{out:[X,y,0]}),tint(pillow([X+sin(2.5)*(legSize(2.5,y)+.004),y,cos(2.5)*(legSize(2.5,y)+.004)],[.013,.012,.004],{n:8,turn:[0,2.5,0]}),dark))}};
G.padL=(()=>{
 const X=.104,L=[],shell=padShell,ends=padEnds,ice=padIce,soft='#ccd1d9';
 L.push(shell(.075,.51,.071,.091,.077,.014,ice),shell(.479,.61,.091,.092,.069,.023,soft),shell(.59,.691,.091,.077,.074,.018,ice,4));
 for(let i=-3;i<=3;i++)for(const top of [false,true]){const a=top?.594:.112,b=top?.690:.498;
  L.push(loft(ends.map(t=>{const w=top?lerp(.0240,.0215,t):lerp(.0190,.0246,t),x=i*w,cap=Math.pow(2*t-1,14);return [lerp(a,b,t)-(top?4*x*x:0),w*.49*(1-.12*cap),(.0190-.009*cap)*(abs(i)===3?.86:1),X+x,.0915]}),{power:.85,n:16,mod:p=>{p[2]-=padCurve(p[0]-X)},col:(u,v)=>{const q=abs(sin(tau*(u-.5)));return lerp(1,.36,q**5)*(1-.4*(2*v-1)**8)}}))}
 for(let i=-1;i<=1;i++)L.push(pillow([X,.5475+.0325*i,.089],[.094,.0169,.026],{power:.65,n:22,col:(u,v)=>lerp(.58,1,smooth(0,.28,min(v,1-v))),bend:q=>{q.z-=padCurve(q.x);q.y-=.9*q.x*q.x}}));
 L.push(shell(.070,.115,.073,.072,.089,.019,'#ffffff',1.35));
 for(const s of [-1,1])L.push(cord([[X+s*.070,.075,.068],[X+s*.072,.13,.071],[X+s*.082,.36,.062],[X+s*.093,.53,.053],[X+s*.085,.609,.063],[X+s*.076,.669,.069]],.0042,ice),tint(pillow([X+s*.077,.288,.036],[.0115,.200,.030],{power:.42,turn:[0,0,-s*.043],n:12}),ice));
 // The badge at the knee.
 L.push(tint(pillow([X,.547,.1155],[.030,.0130,.0040],{n:12,power:.5,bend:q=>{q.z-=padCurve(q.x)}}),navyPad));
 for(const i of [-.6,.6])L.push(pillow([X+.0105*i,.547,.1195],[.0040,.0075,.0015],{n:6,turn:[0,0,-.55]}));
 padStraps(L,[.17,.33,.50]);
 return fuse(L)})();

// --- the keeper's pad: short and light, so that he can squat and run. Five wide canes, one knee roll and a small cup over the knee.
G.keepL=(()=>{
 const X=.104,L=[padShell(.095,.500,.066,.080,.074,.013,padIce),padShell(.478,.600,.080,.066,.070,.017,padIce,3)];
 for(let i=-2;i<=2;i++)L.push(loft(padEnds.map(t=>{const w=lerp(.0245,.0300,t),x=i*w,cap=Math.pow(2*t-1,14);return [lerp(.108,.484,t),w*.49*(1-.12*cap),(.0165-.008*cap)*(abs(i)===2?.86:1),X+x,.0880]}),{power:.85,n:16,mod:p=>{p[2]-=padCurve(p[0]-X)},col:(u,v)=>{const q=abs(sin(tau*(u-.5)));return lerp(1,.36,q**5)*(1-.4*(2*v-1)**8)}}));
 L.push(pillow([X,.502,.084],[.0830,.0165,.0240],{power:.65,n:20,col:(u,v)=>lerp(.58,1,smooth(0,.28,min(v,1-v))),bend:q=>{q.z-=padCurve(q.x)}}),pillow([X,.558,.084],[.0540,.0300,.0170],{power:.6,n:18,col:(u,v)=>lerp(.62,1,smooth(0,.25,min(v,1-v))),bend:q=>{q.z-=padCurve(q.x);q.y-=2.5*q.x*q.x}}));
 L.push(tint(pillow([X+.069,.300,.036],[.0100,.170,.026],{power:.42,turn:[0,0,-.030],n:12}),padIce),tint(pillow([X,.558,.1010],[.0200,.0095,.0035],{n:10,power:.5,bend:q=>{q.z-=padCurve(q.x)}}),navyPad));
 padStraps(L,[.19,.34,.485]);return fuse(L)})();

// --- batting glove: split sausage fingers wrapped round the handle, a padded back, a cuff and a wrist band
G.gloveL=(()=>{
 const L=[],navy=p=>tint(p,navyPad);
 for(let i=0;i<4;i++){const y=.0375-.0252*i,s=i===3?.9:1;
  L.push(pillow([.073*s+.003,y,-.017],[.0165,.0118,.0130],{turn:[0,.35,0]}),pillow([.0955*s,y,.006],[.0135,.0120,.0155],{turn:[0,.12,0]}),pillow([.088*s,y,.0345],[.0150,.0116,.0135],{turn:[0,-.65,0]}),pillow([.060*s,y,.0500],[.0175,.0112,.0110],{turn:[0,-.12,0]}));
  L.push(navy(pillow([.0935*s,y,.0215],[.011,.0075,.011],{n:8})),navy(pillow([.0895*s,y,-.0085],[.010,.0075,.009],{n:8})));
 }
 L.push(pillow([.032,0,-.010],[.048,.047,.017],{n:18,col:.80}));// the hand itself
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)L.push(pillow([.044-.030*j,.0285-.0285*i,-.0265],[.0138,.0130,.0090]));
 L.push(tint(pillow([.029,0,-.0262],[.0035,.040,.0075],{n:8}),navyPad));
 L.push(pillow([.030,.050,.012],[.018,.0135,.0150],{turn:[0,-.3,.2]}),pillow([.056,.0505,.034],[.0165,.0130,.0140],{turn:[0,-.7,0]}));// thumb
 L.push(pillow([.006,0,-.006],[.034,.040,.023],{n:16,power:.72,col:.92}));// the heel of the hand. The cuff sits on the forearm, so the wrist can bend
 return fuse(L)})();

// --- the hem of a sleeve: a folded ring, so the shirt ends in a clean edge with the arm inside it
G.cuffL=surf(40,9,(u,v)=>{const [x,r]=[[.350,.0570],[.360,.0625],[.374,.0640],[.392,.0650],[.4035,.0655],[.4065,.0638],[.4040,.0612],[.394,.0590],[.380,.0550],[.372,.0440]][round(v*9)],a=tau*u,f=1+.018*sin(a*3+1);return [x,1.423+cos(a)*r*f,-.011+sin(a)*(r+.003)*f]},(u,v)=>v<.1?.8:v<.62?1:lerp(.6,.12,smooth(.62,1,v)),{out:[.38,1.423,-.011]});

// --- glove cuff and wrist band, on the forearm
G.bandL=(()=>{const prof=[[.578,.030],[.580,.0375],[.586,.0400],[.600,.0385],[.612,.0395],[.618,.0385],[.621,.0405],[.634,.0415],[.648,.0425],[.662,.0435],[.676,.0440],[.688,.0425],[.694,.036],[.692,.018],[.692,.001]];
 return surf(28,14,(u,v)=>{const [x,r]=prof[round(v*14)],a=tau*u;return [x,1.43+cos(a)*r,-.010+sin(a)*r*.95]},(u,v)=>{const i=round(v*14);return i===0||i>12?.35:i===5?.45:i>7&&i<10?[.011,.023,.067]:i<5?.86:1},{out:[.64,1.43,-.01]})})();

// --- keeper's gloves: red leather, darker where the fingers part and where the ball lands, two white pads on the back of each finger, a long cuff that opens to the arm
G.mittL=(()=>{
 const m=G.mittL,p=m.attributes.position,k=m.attributes.color,red=C('#cc342e'),L=[m];
 for(let i=0;i<p.count;i++){const s=min(1,.35+.75*k.getX(i));k.setXYZ(i,red.r*s,red.g*s,red.b*s)}
 for(const [q,l] of mittFinger){
  L.push(pillow([.099,q*.98,-.0135],[.0225,.0132,.0085],{n:10,turn:[0,-.10,0]}),pillow([l*.84,q*1.05,-.0050],[.0190,.0128,.0085],{n:10,turn:[0,-.42,0]}));
  L.push(cord([[.121,q*1.0-.011,-.0135],[.122,q*1.0,-.0165],[.121,q*1.0+.011,-.0135]],.0022,navyPad,4))
 }
 L.push(pillow([.045,0,-.0255],[.0300,.0520,.0095],{n:14,power:.5}),pillow([.070,.088,.0045],[.0230,.0140,.0080],{n:10,turn:[0,-.32,.72]}));
 for(const y of [-.026,0,.026])L.push(tint(pillow([.045,y,-.0340],[.0250,.0022,.0028],{n:6}),navyPad));
 // The cuff: x, how wide, colour. Behind its edge it goes back inside, so one sees it is hollow.
 const prof=[[.026,.030,'#cc342e'],[.012,.0425,'#cc342e'],[-.004,.0440,'#cc342e'],[-.008,.0470,navyPad],[-.017,.0470,navyPad],[-.021,.0450,'#ffffff'],[-.045,.0470,'#ffffff'],[-.070,.0500,'#ffffff'],[-.088,.0525,'#ffffff'],[-.092,.0550,navyPad],[-.100,.0550,navyPad],[-.102,.0505,'#565b66'],[-.080,.0420,'#2c3039'],[-.050,.030,'#2c3039']],col=prof.map(q=>C(q[2]).toArray());
 L.push(surf(26,prof.length-1,(u,v)=>{const [x,r]=prof[round(v*(prof.length-1))],a=tau*u;return [x,cos(a)*r*1.06,sin(a)*r*.80]},(u,v)=>col[round(v*(prof.length-1))],{out:[-.02,0,0]}));
 return fuse(L)})();

for(const k of ['shoe','fist','open','glove','mitt','pad','keep','cuff','band'])G[k+'R']=mirror(G[k+'L']);
