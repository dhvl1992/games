"use strict";
const $=id=>document.getElementById(id),view=$("view"),fx=$("fx"),c=fx.getContext("2d");
const V=THREE.Vector3,Q4=THREE.Quaternion,C=h=>new THREE.Color(h);
const PI=Math.PI,rad=PI/180,tau=2*PI,{sin,cos,sqrt,abs,hypot,min,max,round,floor}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(v,b)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
let seed=3992;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}

const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.12,1400);
let gl;
try{gl=new THREE.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})}
catch(e){$('opening').style.cssText='font:20px Arial;padding:30px;text-align:center';$('opening').textContent='This phone or browser cannot show 3D. Please open the game in an updated Chrome.';throw e}
gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;
const villageParts=[];// hidden when the match is in the stadium
const still=m=>{m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m);return m};

// ---------- camera: the game speaks in "where, which way, horizon height, zoom" ----------
let W,H,D,F,horizon,portrait,home=new V(),yaw=0,quality=1;
const point=new V();
function project(x,y,z){
 point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
 const s=F/-point.z;
 return {x:W/2+point.x*s,y:horizon-point.y*s,s};
}
function setCamera(x,y,z,angle,level,f){
 camera.position.set(x,y,z);yaw=angle;horizon=H*level;F=H*f;
 camera.fov=2*Math.atan(.5/f)/rad;camera.aspect=W/H;camera.rotation.y=-angle;
 camera.setViewOffset(W,H,0,H/2-horizon,W,H);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}

// ---------- light ----------
const sun=new THREE.DirectionalLight(0xffffff,3),sky=new THREE.HemisphereLight(0xffffff,0x8a9a70,1.6);
const sunWay=new V(24,34,-27);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.022;sun.shadow.radius=3.2;
sun.shadow.camera.near=5;sun.shadow.camera.far=110;
scene.add(sun,sun.target,sky);
function shine(x,z,size=9){
 const step=size/400;
 x=round(x/step)*step;z=round(z/step)*step;
 sun.target.position.set(x,0,z);sun.position.copy(sunWay).add(sun.target.position);
 const k=sun.shadow.camera;
 if(k.right!==size){k.left=k.bottom=-size;k.right=k.top=size;k.updateProjectionMatrix()}
 sun.target.updateMatrixWorld();
}

// A spare object for placing copies.
const put=new THREE.Object3D();

function homeZoom(){return portrait?min(1.42,2.75*W/H):1.62}
function homeAngle(){return portrait?.085:.10}
// Choosing a ball: a long lens from behind the bowler's end, so the batter is big and the whole pitch can be touched.
// The lens is chosen so that a short ball still lands above the controls.
function aimCam(){
 const floor=portrait?clamp($('dock').getBoundingClientRect().top/H||.74,.55,.85)-.012:.97,up=portrait?.072:.03,high=portrait?2.15:2.4;
 const s=laneSide();// you stand on the side he will bowl from
 return [s*(portrait?.42:.30),high,-12,PI+s*(portrait?.013:.010),up,min(3.6,portrait?7.0*W/H:9,(floor-up)*11.2/high)];
}
function resetCam(){setCamera(...aimCam())}
// The point on the ground under a point of the screen.
function groundAt(px,py){
 if(py<=horizon+8)return null;
 const p=camera.position,d=F*p.y/(py-horizon),side=(px-W/2)/F*d;
 return new V(p.x+sin(yaw)*d+cos(yaw)*side,0,p.z-cos(yaw)*d+sin(yaw)*side);
}
function resize(){
 W=innerWidth;H=innerHeight;portrait=W/H<=1;D=min(2,devicePixelRatio||1)*quality;
 gl.setPixelRatio(D);gl.setSize(W,H,false);
 const d=min(2,devicePixelRatio||1);fx.width=W*d;fx.height=H*d;c.setTransform(d,0,0,d,0,0);
 home.set(portrait?.95:1.1,portrait?1.95:1.95,portrait?1.0:.4);
 if(striker)resetCam();
}
function oval(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
