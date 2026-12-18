"use strict";
// ---------- shirts: two new ones every match ----------
// Our own designs. Colours and patterns in the spirit of classic one-day shirts, with no badges or real team names.
// pat: 0 side panels, 1 chest band, 2 shoulders, 3 pinstripes, 4 slashes, 5 waves, 6 flames, 7 sash      arm: 1 = sleeves in the second colour
const shirt=(name,main,second,trim,pants,pat,arm=0)=>({name,shirt:main,second,trim,pants,stripe:second,helm:pants,shoe:'#f4f2ec',pat,arm});
const shirts=[
 shirt('Marigold','#f4c52f','#14684a','#14684a','#14684a',4),        shirt('Midnight','#232c4d','#f0722e','#f0722e','#232c4d',0,1),
 shirt('Sky','#62aee6','#1d3767','#1d3767','#1d4f8c',2),              shirt('Charcoal','#33323b','#b9bcc9','#e9e7ea','#26252d',2,1),
 shirt('Emerald','#178256','#f3bd35','#f3bd35','#125c40',6),          shirt('Amber','#e09a2b','#373942','#373942','#373942',1),
 shirt('Coal','#1d1e22','#f3f1ec','#f3f1ec','#1d1e22',7),             shirt('Scarlet','#d2303a','#f6d33c','#f6d33c','#8f1c29',1),
 shirt('Lagoon','#1f8f9d','#d5dde0','#17434d','#17434d',1),           shirt('Royal','#2d3f93','#f1bd34','#f1bd34','#222f70',3),
 shirt('Azure','#3f9be2','#f08a35','#1b2d55','#2465a8',4),            shirt('Pine','#1c4a3b','#d53440','#d53440','#153a2e',5),
 shirt('Tangerine','#ef7a2c','#273765','#273765','#273765',5),        shirt('Maroon','#7d1f33','#f0b93a','#f0b93a','#5c1526',3),
 shirt('Ruby','#cf2238','#1d1b20','#f3f1ec','#1d1b20',0,1),           shirt('Violet','#6b3fa0','#4fd0c5','#4fd0c5','#472a6e',7),
 shirt('Coral','#f0687a','#2b2d59','#2b2d59','#2b2d59',5),            shirt('Ivory','#efe6d2','#8a2138','#8a2138','#e6dcc4',2),
 shirt('Cobalt','#1f5fc9','#f4f2ee','#e33b44','#17479a',7),           shirt('Plum','#54284f','#f08fa8','#f08fa8','#3c1c39',6)
];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const apart=(a,b)=>{const p=rgb(a),q=rgb(b),m=(p[0]+q[0])/2;return Math.sqrt((2+m)*(p[0]-q[0])**2+4*(p[1]-q[1])**2+(3-m)*(p[2]-q[2])**2)};
const readable=h=>{const [r,g,b]=rgb(h);return .3*r+.59*g+.11*b>.56?'#1a1a22':'#ffffff'};
let kits={bat:shirts[1],bowl:shirts[0]},lastKits=[];
// Two shirts that are easy to tell apart, stand out from the grass, and were not worn in the last few matches.
function drawKits(){
 const fresh=shirts.filter(k=>!lastKits.includes(k.name)),grass='#93ab78';let best=null;
 for(let i=0;i<60;i++){
  const a=fresh[Math.floor(Math.random()*fresh.length)],b=fresh[Math.floor(Math.random()*fresh.length)];
  if(a===b||apart(a.shirt,grass)<.62||apart(b.shirt,grass)<.5)continue;
  const gap=apart(a.shirt,b.shirt)+.35*apart(a.pants,b.pants);if(!best||gap>best.gap)best={a,b,gap};if(gap>1.35)break;
 }
 kits={bat:best.a,bowl:best.b};lastKits=[...lastKits,best.a.name,best.b.name].slice(-8);
 try{localStorage.setItem('finisher.kits',JSON.stringify(lastKits))}catch{}
}
try{const k=JSON.parse(localStorage.getItem('finisher.kits')||'[]');if(Array.isArray(k))lastKits=k.slice(-8)}catch{}
const umpireKit={shirt:'#f2efe8',second:'#f2efe8',trim:'#3a3b46',pants:'#2b2a38',stripe:'#2b2a38',helm:'#f1ebdf',shoe:'#24222c',sleeve:.70,pat:0,arm:0};
const shirtIcon=k=>'<svg class="kit" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3q-4 3-8 0z" fill="'+k.shirt+'" stroke="#fff" stroke-opacity=".75" stroke-width="1.2" stroke-linejoin="round"/><path d="M7 13h10v3H7z" fill="'+k.second+'"/></svg>';
