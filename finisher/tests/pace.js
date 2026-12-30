// How many pictures a second are drawn on each kind of screen, and that the ball keeps the same speed on all of them.
()=>{
 const keep=[phase,elapsed,freeze,lastFrame,paused,shot,jolt,evenStep,owed],raf=window.requestAnimationFrame,fly=flight,run=dramaRunUp,out={}
 window.requestAnimationFrame=()=>0;let drawn=0;flight=()=>{drawn++};dramaRunUp=()=>{}
 try{
  for(const hz of [6,30,60,90,120,144]){
   phase='live';freeze=0;paused=false;jolt=0;elapsed=0;drawn=0;owed=0;evenStep=(hz>100?2:1)/hz;shot={decided:false,release:1e6,contact:1e6,duration:1}
   const t0=1e7;lastFrame=t0
   for(let i=1;i<=hz*2;i++)frame(t0+i*1000/hz+(i%3-1)*.4)
   out[hz]={drawn:drawn/2,time:elapsed/2}
  }
 }finally{[phase,elapsed,freeze,lastFrame,paused,shot,jolt,evenStep,owed]=keep;window.requestAnimationFrame=raf;flight=fly;dramaRunUp=run}
 return out
}
