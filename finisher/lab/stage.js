"use strict"
// What the game's player files expect to find, with a small studio in place of the stadium.
const $=id=>document.getElementById(id),V=THREE.Vector3,Q4=THREE.Quaternion,C=h=>new THREE.Color(h)
const PI=Math.PI,rad=PI/180,tau=2*PI,{sin,cos,sqrt,abs,hypot,min,max,round,floor}=Math
const clamp=(v,a=0,b=1)=>max(a,min(v,b)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
let seed=3992
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const view=$('view'),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,60)
const gl=new THREE.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})
gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap
const sun=new THREE.DirectionalLight(0xffffff,3),sky=new THREE.HemisphereLight(0xffffff,0x9a9a94,1.7)
sun.position.set(3.5,6,4.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02
Object.assign(sun.shadow.camera,{left:-2.4,right:2.4,top:2.6,bottom:-1.6,near:1,far:14});scene.add(sun,sun.target,sky)
