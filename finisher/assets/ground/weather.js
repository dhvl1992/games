"use strict";
// ---------- pitch and weather change the look ----------
const looks=[
 {top:'#86a3cf',mid:'#bfd0e2',low:'#f3e6d8',cloud:.75,sun:'#fff1d8',power:3.15,amb:1.75,fog:'#e3dfdc',hill:['#b3b4cc','#9ea6b6'],way:[24,34,-27]},
 {top:'#8f90ab',mid:'#b9b8ca',low:'#dcd6d8',cloud:.95,sun:'#efeaf0',power:1.75,amb:2.35,fog:'#d2ced6',hill:['#aba8bd','#9596a9'],way:[12,40,-20]},
 {top:'#5d4a86',mid:'#a988b2',low:'#f4c8b4',cloud:.55,sun:'#ffd3ac',power:2.75,amb:1.75,fog:'#dcbcc0',hill:['#8f78a3','#7d7190'],way:[34,21,-25]}
];
function dressPitch(){
 document.body.dataset.weather=weather;
 const l=looks[weather];
 skyU.uTop.value.set(l.top);skyU.uMid.value.set(l.mid);skyU.uLow.value.set(l.low);skyU.uCloud.value=l.cloud;
 sun.color.set(l.sun);sun.intensity=l.power;sky.intensity=l.amb;sky.color.set(l.mid).lerp(C('#fff'),.6);sky.groundColor.set('#8d9c72');scene.fog.color.set(l.fog);
 farHill.material.color.set(l.hill[0]);nearHill.material.color.set(l.hill[1]);sunWay.set(...l.way);
 groundU.uPitch.value.set(['#dccda2','#c3c997','#d9cfb4'][surfaceType]);groundU.uWorn.value.set(['#c2a877','#b0b27f','#c0ad88'][surfaceType]);
}
