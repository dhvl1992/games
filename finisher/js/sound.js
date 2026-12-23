"use strict";
// ---------- sound: bat, ball, stumps, crowd, the ground around you, soft music on the first screen ----------
// Recordings live in assets/sounds/. If one cannot be loaded the game simply goes on without it.
const clips={bat:'bat.wav',pitch:'pitch.wav',stumps:'stumps.wav',glove:'glove.wav',cheer:'cheer.mp3',claps:'claps.mp3',music:'music.mp3',day:'day.mp3',night:'night.mp3'},raw={},buffers={}
const grab=n=>raw[n]||=fetch('assets/sounds/'+clips[n]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>null)
const loops={music:160/3,day:44,night:24}// seconds. Each file has a little extra at both ends, so the join is never heard
const quick=Object.keys(clips).filter(n=>!loops[n]);for(const n of quick)grab(n)
let audioCtx,master,room,noiseBuffer,musicOn=true,nowAt='menu';const beds={}
try{musicOn=localStorage.getItem('finisher.music')!=='off'}catch{}
function wake(){
 if(muted||!window.AudioContext)return false
 if(!audioCtx){
  audioCtx=new AudioContext();master=audioCtx.createGain()
  const soft=audioCtx.createDynamicsCompressor();soft.threshold.value=-9;soft.ratio.value=8;soft.attack.value=.002;soft.release.value=.18
  room=audioCtx.createBiquadFilter();room.type='lowpass';room.frequency.value=20000;room.Q.value=.4
  master.connect(room).connect(soft).connect(audioCtx.destination)
  noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate)
  const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  for(const n of quick)load(n)
  ambience(nowAt)
 }
 if(audioCtx.state==='suspended'&&!paused)audioCtx.resume()
 return true
}
async function load(n){
 if(buffers[n])return;const data=await grab(n);if(!data||buffers[n])return
 try{buffers[n]=await audioCtx.decodeAudioData(data.slice(0))}catch{return}
 if(loops[n])ambience(nowAt)
}
function clip(n,vol=1,rate=1,wait=0,cut=0){
 if(muted||!buffers[n])return false
 const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=buffers[n];s.playbackRate.value=rate;g.gain.value=vol
 let out=s;if(cut){out=audioCtx.createBiquadFilter();out.type=cut<0?'lowpass':'highpass';out.frequency.value=Math.abs(cut);s.connect(out)}
 out.connect(g).connect(master);s.start(audioCtx.currentTime+wait);return true
}
// Where you are decides what is around you.  menu: music.  think: birds by day, crickets at night.  ball: they step back.
function ambience(where){
 nowAt=where;if(!audioCtx)return
 const air=venue?'':dayTime===2?'night':weather===4?'':'day',want={music:where==='menu'&&musicOn?.34:0,day:0,night:0}
 if(air&&where!=='menu')want[air]=where==='think'?.30:where==='hush'?0:.12
 for(const n in want){
  if(want[n]&&!buffers[n]){load(n);continue}
  if(want[n]&&!beds[n]){const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=buffers[n];s.loop=true;s.loopStart=.2;s.loopEnd=.2+loops[n];g.gain.value=0;s.connect(g).connect(master);s.start(0,.2+(n==='music'?0:Math.random()*loops[n]));beds[n]=g}
  if(beds[n])beds[n].gain.setTargetAtTime(want[n],audioCtx.currentTime,where==='think'?.7:.3)
 }
}
// Slow motion: the world goes under water, until the ball meets something.
function muffle(on){if(!room)return;const t=audioCtx.currentTime;room.frequency.cancelScheduledValues(t);room.frequency.setTargetAtTime(on?420:20000,t,on?.10:.012)}
function setMusic(on){
 musicOn=on;try{localStorage.setItem('finisher.music',on?'on':'off')}catch{}
 if(wake())ambience(nowAt)
}
function showMusic(){$('musicOn').textContent='Music: '+(musicOn?'on':'off');$('musicOn').setAttribute('aria-pressed',musicOn)}
$('musicOn').onclick=()=>{setMusic(!musicOn);showMusic()};showMusic()
// Phones allow sound only after the first touch.
for(const n of ['pointerup','keydown'])addEventListener(n,()=>wake())
document.addEventListener('visibilitychange',()=>{if(!audioCtx)return;if(document.hidden)audioCtx.suspend();else if(!paused&&!muted)audioCtx.resume()})

function tone(type,from,to,vol,len,wait=0){
 if(muted||!audioCtx)return
 const t=audioCtx.currentTime+wait,o=audioCtx.createOscillator(),g=audioCtx.createGain()
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(master);o.start(t);o.stop(t+len+.02)
}
const buzz=p=>{if(!muted)try{navigator.vibrate?.(p)}catch{}}
function sweep(power){
 const t=audioCtx.currentTime,len=.42-.16*power,src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain()
 src.buffer=noiseBuffer;src.loop=true;f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(900+2300*power,t+len*.8);f.frequency.exponentialRampToValueAtTime(500,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05+.30*power,t+len*.78);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 src.connect(f).connect(g).connect(master);src.start(t);src.stop(t+len+.02)
}
function thud(freq,vol,length){
 const t=audioCtx.currentTime,source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),env=audioCtx.createGain()
 source.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.65
 source.connect(filter).connect(env).connect(master)
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+.004);env.gain.exponentialRampToValueAtTime(.0001,t+length)
 source.start(t);source.stop(t+length)
}
// power 0-1: how hard the ball was hit
function sound(event,power=.6,who=2){
 if(!wake())return
 const vary=between(.97,1.04)
 switch(event){
  case 'hit':clip('bat',.95+1.65*power,vary*(1.05-.07*power))||(thud(1150,.68,.16),tone('sine',190,70,.4,.12));break
  case 'edge':clip('bat',.95,1.55*vary,0,1100)||thud(2040,.36,.095);break
  case 'bounce':// pace cracks, a cutter grips, a spinner scuffs
   clip('pitch',.30+.75*power,vary*[1.32,.94,1.12-.20*power][who],0,[900,-1500,0][who])||thud(295,.38,.13);if(power>.75)tone('sine',120,46,.30*power,.10);break
  case 'glove':clip('glove',.35+.75*power,vary*(1.10-.18*power));break
  case 'whoosh':sweep(power);break// a quick ball cuts the air
  case 'boom':tone('sine',105,34,.75,.30);tone('triangle',58,30,.5,.42);break// a hit you feel in your stomach
  case 'replayWicket':clip('stumps',.34,.78);break
  case 'wicket':clip('stumps',1,vary)||thud(2700,.45,.19);buzz([45,30,110]);break
  case 'roar':clip('cheer',.95,1,.10);clip('claps',.4,1,.8);break
  case 'cheer':clip('cheer',.35+.35*power,1);break
  case 'clap':clip('claps',.30,vary);break
  default:{const s={turf:[310,.11,.11],tap:[440,.025,.08],step:[120,.16,.07],release:[1900,.04,.10]}[event];if(s)thud(...s)}
 }
}
$('audio').onclick=()=>{
 muted=!muted;if(master)master.gain.value=muted?0:1
 buzz(0);$('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')
 $('audio').setAttribute('aria-label',muted?'Enable sound':'Mute sound');sound('tap')
}
