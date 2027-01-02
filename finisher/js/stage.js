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
let W,H,D,F,horizon,portrait,midX=0,yaw=0,quality=1,maxPoints=2;// maxPoints: the most points of the screen for one point of the page
const point=new V();
function project(x,y,z){
 point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
 const s=F/-point.z;
 return {x:midX+point.x*s,y:horizon-point.y*s,s};
}
// shift: how far the middle of the picture is moved to the side, in points of the page. near: nothing closer than this is drawn.
function setCamera(x,y,z,angle,level,f,shift=0,near=.12){
 camera.position.set(x,y,z);yaw=angle;horizon=H*level;F=H*f;midX=W/2+shift;
 camera.fov=2*Math.atan(.5/f)/rad;camera.aspect=W/H;camera.near=near;camera.rotation.y=-angle;
 camera.setViewOffset(W,H,-shift,H/2-horizon,W,H);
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

// ---------- the television camera ----------
// One tower far behind the bowler's end, exactly in line with the stumps, and one behind the keeper. Like on television they never
// move: they turn and they zoom. The long lens keeps bowler, umpire and batter close together in the picture.
const tower=()=>portrait?13:9,towerZ=62;
// Frame the pitch: the batter's head stays at row "top", the ground at zb sits at row "low". "wide" is the least width to show, in metres.
function pitchCam(zb,top,low,wide,y=tower(),shift=0){
 const d=9+towerZ,head=(y-1.95)/d,foot=y/(zb+towerZ),f=min((low-top)/(foot-head),W/H*d/wide);
 return [0,y,-towerZ,PI,top-f*head,f,shift];
}
// A phone on its side: the score is a strip at the bottom and the controls stand on both sides (style.css). To choose a ball you look down from higher up,
// so that the pitch is long in the picture, and it stands in the middle of the free part.
const lowScreen=()=>!portrait&&H<560
// Look at a point from one of the towers. "tall" is how many metres the picture is high there, "row" where the point sits.
function lookCam(end,x,y,z,tall,row=.5){
 const h=tower()+3,cz=end*towerZ,dx=x,dz=z-cz,d=hypot(dx,dz),f=d/tall;
 return [0,h,cz,Math.atan2(dx,-dz),row-(lowScreen()?.055:0)-f*(h-y)/d,f];
}
// Go from one framing to another from the same tower.
function blendCam(a,b,k){
 if(k<=0)return a;if(k>=1)return b;
 const turn=b[3]-a[3];return [a[0],lerp(a[1],b[1],k),a[2],a[3]+(turn-tau*round(turn/tau))*k,lerp(a[4],b[4],k),Math.exp(lerp(Math.log(a[5]),Math.log(b[5]),k))];
}
// Choosing a ball on a phone in landscape: low and close behind the bowler's end, so that the batter is big and the pitch is wide under your thumb.
// A spot one metre past the middle sits just above the score, the batting crease a little above the middle of the screen. Who stands nearer than that is cut away.
function closeCam(){
 const left=$('speedrow').getBoundingClientRect().right,right=$('dock').offsetLeft,near=-1.1,crease=8.84,far=21,all=far+crease-near,low=H*.84,high=H*.49
 const size=min(.285*H,(right-left-12)/3.05),f=size*far,y=(low-high)/(f/far-f/all)
 return [0,y,near-far,PI,(low-f*y/far)/H,f/H,(left+right-W)/2,far-5];
}
// Choosing a ball: the same tower, zoomed in, so that a short ball still lands above the controls.
function aimCam(){
 const floor=portrait?clamp($('dock').getBoundingClientRect().top/H||.74,.55,.85)-.015:.96;
 if(lowScreen())return closeCam()
 return pitchCam(-1.2,portrait?.19:.17,floor,portrait?3.5:5);
}
function resetCam(){setCamera(...aimCam())}
// The point on the ground under a point of the screen.
function groundAt(px,py){
 if(py<=horizon+8)return null;
 const p=camera.position,d=F*p.y/(py-horizon),side=(px-midX)/F*d;
 return new V(p.x+sin(yaw)*d+cos(yaw)*side,0,p.z-cos(yaw)*d+sin(yaw)*side);
}
function resize(){
 W=innerWidth;H=innerHeight;portrait=W/H<=1;D=min(maxPoints,devicePixelRatio||1)*quality;
 gl.setPixelRatio(D);gl.setSize(W,H,false);
 const d=min(maxPoints,devicePixelRatio||1);fx.width=W*d;fx.height=H*d;c.setTransform(d,0,0,d,0,0);
 if(striker)resetCam();
}
function oval(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
