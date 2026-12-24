"use strict"
// ---------- a shot from a video ----------
// You ask ChatGPT or Claude to read five pictures of a shot. Its answer is a few points in each picture. Here they become the line of the bat.
// A picture is flat: what it cannot show (how far to the camera) is taken from the shot of ours that looks most like it.
const askVideo=`Look at this cricket shot. I will give you 5 pictures from one video, in this order:
1 start: bat at the top of the back-lift
2 down: bat halfway down
3 hit: bat meets ball
4 through: bat halfway up after the hit
5 finish: bat at the end of the follow-through
(If you can read a video, take these 5 moments from it yourself.)

For each picture measure in pixels. x goes right, y goes DOWN from the top left corner.
grip: the top hand on the bat handle
toe: the bottom end of the bat
feet: the point on the ground midway between his two feet
height: how many pixels tall he would be in this picture if he stood upright (feet to top of helmet)

Also say:
hand: "right" or "left" (how he bats)
bowler: where the bowler is as seen in the picture: "right", "left", "camera" (the bowler's end is near the camera, he faces us) or "away" (we look from behind the wicketkeeper)
shot: the name of the shot

Look carefully at each picture. If something is hidden, give your best estimate. Answer ONLY with this JSON, no other words:
{"shot":"","hand":"right","bowler":"right","pictures":[
{"moment":"start","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"down","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"hit","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"through","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"finish","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0}]}`

const TALL=1.84,BLADE=.85// metres
// The answer as text -> five places of the middle of the bat, from between the feet: [right in the picture, up]
function readAnswer(text){
 const a=text.indexOf('{'),b=text.lastIndexOf('}');let o;try{o=JSON.parse(text.slice(a,b+1).replace(/[“”]/g,'"').replace(/,\s*([}\]])/g,'$1'))}catch{throw Error('I cannot find the points in this text. Copy the whole answer, from { to }')}
 const pt=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite),names5=['start','down','hit','through','finish'],P=Array.isArray(o.pictures)?o.pictures:[]
 const five=names5.map((n,i)=>P.find(p=>p?.moment===n)||P[i])
 five.forEach((p,i)=>{if(!p||!pt(p.grip)||!pt(p.toe)||!pt(p.feet)||!(p.height>5))throw Error(`Picture “${names5[i]}” is not complete. Ask again for all five`)})
 const view={right:'right',left:'left',camera:'camera',away:'away'}[String(o.bowler||'').toLowerCase()];if(!view)throw Error('The answer does not say where the bowler is')
 return {name:String(o.shot||'').slice(0,40),view,left:String(o.hand).toLowerCase()==='left',flat:five.map(p=>{const m=TALL/p.height,k=.64/BLADE,x=p.grip[0]+(p.toe[0]-p.grip[0])*k,y=p.grip[1]+(p.toe[1]-p.grip[1])*k;return [(x-p.feet[0])*m,(p.feet[1]-y)*m]})}
}
// Right in the picture, in our places: x to the bowler, z to the off side of a right-hander. A left-hander is seen in the mirror.
const seenAs=(view,left)=>view==='right'?['x',1]:view==='left'?['x',-1]:[ 'z',(view==='camera'?-1:1)*(left?-1:1)]
// One of our shots at the same five moments.
function fiveOf(film){
 const F=film.frames,h=film.key,mid=i=>vec(F[i].g).addScaledVector(new V(0,-1,0).applyQuaternion(qua(F[i].q)),.64),feet=i=>vec(F[i].LF).add(vec(F[i].RF)).multiplyScalar(.5).setY(0)
 let top=h-18;for(let i=h-31;i<=h-9;i++)if(mid(i).y>mid(top).y)top=i
 const end=h+(film.hold?14:27),half=(a,b)=>{const L=[0];for(let i=a;i<b;i++)L.push(L.at(-1)+mid(i).distanceTo(mid(i+1)));return a+L.findIndex(x=>x>=L.at(-1)/2)}
 return [top,half(top,h),h,half(h,end),end].map(i=>({at:mid(i),feet:feet(i)}))
}
// His points, with the missing direction from our shot.
function inSpace(read,ours){
 const [axis,sign]=seenAs(read.view,read.left)
 return ours.map((o,i)=>{const p=o.at.clone();p[axis]=o.feet[axis]+sign*read.flat[i][0];p.y=clamp(read.flat[i][1],.05,2.5);return p})
}
// How far this shot of ours is from what was seen, in metres. The name helps when two are close.
function unlike(read,key,ours){
 const P=inSpace(read,ours),w=[.8,1,1.3,1.2,1.1],d=P.map((p,i)=>p.distanceTo(ours[i].at)),said=read.name.toLowerCase(),label=actions.batter.list[key][0].toLowerCase(),main=label.split(' ')[0].replace('-',' ')
 return sqrt(d.reduce((s,x,i)=>s+w[i]*x*x,0)/5.4)-(said===label?.14:said.includes(main)&&main.length>2?.07:0)
}
