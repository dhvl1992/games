"use strict"
// ---------- a shot from a video ----------
// You give ChatGPT or Claude the video and this prompt. Its answer, pasted in the lab, becomes the line of the bat.
// A picture is flat: what it cannot show (how far to the camera) is taken from our own shot of the same name.
const askVideo=()=>`Watch this cricket batting video (or these pictures of it). Find 5 moments:
start = bat at the top of the back-lift
down = bat halfway down
hit = bat meets ball
through = bat halfway up after the hit
finish = bat at the end of the follow-through

In the frame of each moment measure in pixels. x goes right, y goes DOWN from the top left corner:
grip = the top hand on the bat handle
toe = the bottom end of the bat
feet = the point on the ground midway between his two feet
height = how many pixels tall he would be in this frame if he stood upright, feet to top of helmet

Also decide:
hand = "right" or "left" (how he bats)
bowler = where the bowler is, seen in the frame: "right", "left", "camera" (near the camera, the batter faces us) or "away" (we look from behind the wicketkeeper)
shot = the nearest one from this list, spelled exactly like this: ${Object.values(actions.batter.list).map(v=>v[0]).join(', ')}

Look at the real frames, do not guess from the name of the shot. If something is hidden, give your best estimate.
Answer ONLY with this JSON in one code block, no other words:
{"shot":"Pull","hand":"right","bowler":"right","pictures":[
{"moment":"start","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"down","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"hit","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"through","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0},
{"moment":"finish","grip":[0,0],"toe":[0,0],"feet":[0,0],"height":0}]}`

const TALL=1.84,BLADE=.85// metres
// The answer as text -> five places of the middle of the bat, from between the feet: [right in the picture, up]
function readAnswer(text){
 const a=text.indexOf('{'),b=text.lastIndexOf('}');let o;try{o=JSON.parse(text.slice(a,b+1).replace(/[“”]/g,'"').replace(/,\s*([}\]])/g,'$1'))}catch{throw Error('That is not a move. Copy the whole answer')}
 const pt=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite),names5=['start','down','hit','through','finish'],P=Array.isArray(o.pictures)?o.pictures:[]
 const five=names5.map((n,i)=>P.find(p=>p?.moment===n)||P[i])
 five.forEach((p,i)=>{if(!p||!pt(p.grip)||!pt(p.toe)||!pt(p.feet)||!(p.height>5))throw Error(`Picture “${names5[i]}” is missing in the answer. Ask again`)})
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
const shotNamed=name=>{const n=name.trim().toLowerCase();return Object.keys(actions.batter.list).find(k=>k===n||actions.batter.list[k][0].toLowerCase()===n)}
