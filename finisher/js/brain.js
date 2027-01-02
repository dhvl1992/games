"use strict"
// ---------- a second game without a picture, in a thread of its own ----------
// It loads the very same files as the page, so a practice match has exactly the rules of a real one, and it cannot slow the picture
// down or touch your match. Everything that draws or sounds is replaced by `any`, which swallows whatever is done to it.
const any=new Proxy(function(){},{
 get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?()=>any:k==='length'?0:any,
 set:()=>true,has:()=>true,apply:()=>any,construct:()=>any,deleteProperty:()=>true})
self.window=self;self.document=any;self.Image=self.Audio=self.AudioContext=self.webkitAudioContext=any
self.innerWidth=400;self.innerHeight=800;self.devicePixelRatio=1;self.matchMedia=()=>({matches:false,addEventListener(){}})
self.fetch=()=>new Promise(()=>{})// it never goes online
self.requestAnimationFrame=()=>0;const later=self.setTimeout.bind(self);self.setTimeout=self.setInterval=()=>0
{const kept={};self.localStorage={getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=String(v)},removeItem:k=>{delete kept[k]}}}
self.onmessage=e=>{
 const d=e.data
 try{
  if(d.load){for(const u of d.load){importScripts(u);if(/three\.min/.test(u))THREE.WebGLRenderer=function(){return any}}
   postMessage({ready:true})}
  else postMessage({id:d.id,out:practice(d)})
 }catch(x){postMessage({id:d.id,error:String(x?.stack||x).slice(0,600)})}
}
