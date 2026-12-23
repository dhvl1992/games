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
// Padding, vents, ear guards, chin strap: black.
const vents=[];for(const s of [-1,1])for(let i=0;i<3;i++)vents.push(pillow([s*(.0775-.006*i),1.775+.003*i,-.062+.044*i],[.0035,.0045,.014],{turn:[0,0,s*.62],n:10}));
for(const s of [-1,1]){vents.push(pillow([s*.101,1.652,-.006],[.010,.036,.034],{n:12}),pillow([s*.1125,1.655,.012],[.0035,.011,.011],{n:10}));
 vents.push(surf(8,14,(u,v)=>{const a=tau*u,t=v,x=s*lerp(.094,.006,smooth(.15,1,t)),y=lerp(1.63,1.553,smooth(0,.8,t)),z=lerp(.02,.058,t);return [x+cos(a)*.0025,y+sin(a)*.007,z]},1,{out:[s*.05,1.59,.04]}))}
G.helmetDark=tint(fuse(vents),dark);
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

// --- shoe: sole, upper, side stripes, laces, a dark collar
G.shoeL=(()=>{
 const last=(p,x,z)=>{const t=(p[2]-.03)/.125;p[0]+=.004*t-.104*0;p[0]=.104+(p[0]-.104)*(t<0?lerp(1,.80,clamp(-t)):lerp(1,.90,clamp(t)**2))};
 const up=[[.013,.0435,.126,.104,.036],[.022,.0445,.126,.104,.036],[.034,.0440,.123,.104,.034],[.046,.0425,.116,.104,.029],[.057,.0405,.105,.104,.020],[.068,.0385,.091,.104,.008],[.079,.0375,.075,.104,-.004],[.092,.0385,.061,.104,-.013],[.105,.0405,.056,.104,-.017],[.116,.0425,.055,.104,-.018],[.119,.0395,.052,.104,-.018],[.112,.035,.047,.104,-.018]];
 const upper=loft(up.flatMap((r,i)=>i<up.length-1?[r,r.map((x,k)=>(x+up[i+1][k])/2)]:[r]),{n:56,power:.86,mod:(p,x,z)=>last(p,x,z),col:(u,v,p)=>{const side=abs(p[0]-.104)>.030,y=p[1],s=p[2]-.02+y*.55;if(v>.93)return .22;if(side&&y>.028&&y<.082)for(const k of [0,.021,.042])if(abs(s-k)<.0052)return [.06,.10,.22];return .80+.2*smooth(.013,.04,y)}});
 const sole=loft([[0,.041,.124,.104,.036],[.003,.0455,.131,.104,.036],[.012,.0465,.132,.104,.036],[.017,.0455,.130,.104,.036],[.018,.040,.12,.104,.036]],{n:40,power:.82,mod:last,col:(u,v)=>v<.3?.35:.74});
 const L=[sole,upper];for(let i=0;i<4;i++)L.push(pillow([.104,.079-.0085*i,.040+.0185*i],[.020,.0028,.0042],{turn:[.45,0,0],n:10,col:1.0,bend:q=>{q.y-=q.x*q.x*9}}));
 for(const x of [-.022,.022])for(const z of [-.05,.06,.12])L.push(pillow([.104+x,.0,z],[.005,.006,.005],{n:6,col:.25}));
 return fuse(L)})();

// How thick the leg is at this height, in this direction, so straps lie on it.
const legSize=(a,y)=>{let r=.03;while(r<.12&&bodyField(.104+sin(a)*r,y,cos(a)*r)<0)r+=.001;return r};

// --- batting pad: seven stuffed rolls, three knee bolsters, a knee flap, straps behind
G.padL=(()=>{
 const X=.104,curve=u=>u*u*4.6,L=[],ridge=s=>{const q=abs(((s*.5+.5)*7)%1-.5)*2;return sqrt(max(0,1-Math.pow(q,2.6)))};
 const front=(y0,y1,w0,w1,z,steps,cap)=>{const rows=[];for(let i=0;i<=steps;i++){const t=i/steps,e=min(1,sqrt(clamp(t/.05)),cap?sqrt(clamp((1-t)/.12)):1);rows.push([lerp(y0,y1,t),lerp(w0,w1,t)*lerp(.90,1,e),.021*max(.05,e),X,z])}
  return loft(rows,{n:112,power:.62,mod:(p,x,zz)=>{const u=p[0]-X;if(zz>0)p[2]+=.0125*ridge(clamp(x,-.999,.999))*zz*smooth(0,.3,zz)-.004;p[2]-=curve(u);if(cap&&p[1]>y1-.06)p[1]-=u*u*5*(1-(y1-p[1])/.06)},
   col:(u,v,p)=>{const s=(p[0]-X)/lerp(w0,w1,v);return p[2]+curve(p[0]-X)<z?.62:lerp(.46,1,Math.pow(ridge(clamp(s,-.999,.999)),.8))*lerp(.82,1,smooth(0,.12,v))}})};
 L.push(pillow([X,.546,.065],[.088,.090,.016],{n:24,power:.46,col:.64,bend:q=>{q.z-=curve(q.x)}}))
 L.push(front(.078,.505,.073,.090,.076,12,false),front(.592,.698,.089,.080,.077,10,true));
 [.515,.548,.581].forEach((y,i)=>L.push(pillow([X,y,.084],[.0945-.001*i,.0178,.030],{n:30,power:.75,col:(u,v)=>lerp(.50,1,smooth(0,.28,min(v,1-v))),bend:q=>{q.z-=curve(q.x)}})));
 // Side wing, piping, knee badge.
 L.push(pillow([X+.083,.36,.030],[.010,.20,.034],{n:14,col:.86}),tint(pillow([X,.548,.1165],[.026,.0125,.004],{n:14,power:.8,bend:q=>{q.z-=curve(q.x)}}),navyPad));
 for(const y of [.17,.33,.50]){L.push(surf(30,4,(u,v)=>{const a=tau*u,k=[0,1,1,1,0][round(v*4)]*.0045;const Y=y-.016+.032*v,R=legSize(a,Y)-.004+k*1.9;return [X+sin(a)*R,Y,cos(a)*R]},(u,v)=>v===0||v===1?.55:.92,{out:[X,y,0]}),tint(pillow([X+sin(2.5)*(legSize(2.5,y)+.004),y,cos(2.5)*(legSize(2.5,y)+.004)],[.013,.012,.004],{n:8,turn:[0,2.5,0]}),dark))}
 return fuse(L)})();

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
G.cuffL=surf(40,9,(u,v)=>{const [x,r]=[[.352,.0640],[.364,.0715],[.378,.0740],[.394,.0760],[.4035,.0765],[.4065,.0745],[.4040,.0720],[.394,.0690],[.380,.0630],[.372,.0470]][round(v*9)],a=tau*u,f=1+.018*sin(a*3+1);return [x,1.423+cos(a)*r*f,-.011+sin(a)*(r+.003)*f]},(u,v)=>v<.1?.8:v<.62?1:lerp(.6,.12,smooth(.62,1,v)),{out:[.38,1.423,-.011]});

// --- glove cuff and wrist band, on the forearm
G.bandL=(()=>{const prof=[[.578,.030],[.580,.0375],[.586,.0400],[.600,.0385],[.612,.0395],[.618,.0385],[.621,.0405],[.634,.0415],[.648,.0425],[.662,.0435],[.676,.0440],[.688,.0425],[.694,.036],[.692,.018],[.692,.001]];
 return surf(28,14,(u,v)=>{const [x,r]=prof[round(v*14)],a=tau*u;return [x,1.43+cos(a)*r,-.010+sin(a)*r*.95]},(u,v)=>{const i=round(v*14);return i===0||i>12?.35:i===5?.45:i>7&&i<10?[.011,.023,.067]:i<5?.86:1},{out:[.64,1.43,-.01]})})();

// --- keeper's gloves: white cuffs, red palms, lines between the fingers
{const p=G.mittL.attributes.position,k=G.mittL.attributes.color,red=C('#c8352f'),w=C('#f4f1ea');
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),c=x<-.012?(x>-.034?C(navyPad):w):red,f=x>.085?.60+.40*smooth(.0,.22,abs(((y+.085)/.034)%1-.5)):1,s=k.getX(i)*f;k.setXYZ(i,c.r*s,c.g*s,c.b*s)}}

for(const k of ['shoe','fist','open','glove','mitt','pad','cuff','band'])G[k+'R']=mirror(G[k+'L']);
