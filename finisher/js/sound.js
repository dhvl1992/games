"use strict";
// ---------- sound: bat, ball, stumps, crowd, the ground around you, soft music on the first screen ----------
// Recordings live in assets/sounds/. If one cannot be loaded the game simply goes on without it.
const clips={bat:'bat.wav',pitch:'pitch.wav',stumps:'stumps.wav',crack:'crack.wav',step0:'step0.wav',step1:'step1.wav',step2:'step2.wav',step3:'step3.wav',step4:'step4.wav',glove:'glove.wav',roar:'roar.mp3',cheer:'cheer.mp3',oooh:'oooh.mp3',crowd:'crowd.mp3',rise:'rise.mp3',claps:'claps.mp3',howzat:'howzat.mp3',howzat1:'howzat1.mp3',music:'music.mp3',day:'day.mp3',night:'night.mp3'},raw={},buffers={}
const grab=n=>raw[n]||=fetch('assets/sounds/'+clips[n]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>null)
const loops={music:160/3,day:44,night:24,crowd:20,rise:16}// seconds. Each file has a little extra at both ends, so the join is never heard
const quick=Object.keys(clips).filter(n=>!loops[n]);for(const n of quick)grab(n)
let audioCtx,master,room,noiseBuffer,musicOn=true,nowAt='menu',crowdIn=false,rising=0,lastRoar=null,lastStep=0;const beds={}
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
 out.connect(g).connect(master);s.start(audioCtx.currentTime+wait);return g
}
// ---------- the crowd ----------
// It comes alive when the bowler starts to run and it stays until the next ball. It answers what everybody can see, never what will happen.
const crowdSize=()=>venue?1:.55// a village has fewer people
// 0-1: the swell under the talking. Up as he runs in, down while the ball travels, up again for a high ball or one near the rope.
function crowdRise(v,quick=.12){
 if(!beds.rise||abs(v-rising)<.03&&v)return
 rising=v;const t=audioCtx.currentTime;beds.rise.gain.setTargetAtTime(v*crowdSize(),t,quick)
}
function endRoar(quick){if(lastRoar)lastRoar.gain.setTargetAtTime(0,audioCtx.currentTime,quick);lastRoar=null}
// Everybody at once. It falls away by itself over ten seconds, or when the next ball starts.
function eruption(vol=1,wait=0,which='roar'){if(!wake())return;endRoar(.15);crowdRise(0,.6);lastRoar=clip(which,1.35*vol*crowdSize(),between(.97,1.03),wait)}
// Where you are decides what is around you.  menu: music.  think: birds by day, crickets at night.  ball: they step back.
function ambience(where){
 nowAt=where;if(where==='ball')crowdIn=true;if(where==='menu')crowdIn=false
 if(!audioCtx)return
 if(where==='ball')endRoar(.5)
 if(where!=='menu'){load('crowd');load('rise')}
 rising=0
 const air=venue||crowdIn?'':dayTime===2?'night':'day',want={music:where==='menu'&&musicOn?.34:0,day:0,night:0,crowd:crowdIn?(where==='hush'?.05:where==='think'?.05+.17*mood():.06+.20*mood())*crowdSize():0,rise:0}
 if(air&&where!=='menu')want[air]=where==='think'?.30:where==='hush'?0:.12
 for(const n in want){
  if(want[n]&&!buffers[n]){load(n);continue}
  if((want[n]||n==='rise'&&where==='ball'&&buffers.rise)&&!beds[n]){const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=buffers[n];s.loop=true;s.loopStart=.2;s.loopEnd=.2+loops[n];g.gain.value=0;s.connect(g).connect(master);s.start(0,.2+(n==='music'?0:Math.random()*loops[n]));beds[n]=g;g.from=s}
  if(beds[n])beds[n].gain.setTargetAtTime(want[n],audioCtx.currentTime,where==='think'||n==='crowd'?.7:.3)
  if(n==='crowd'&&where==='think'&&beds[n])beds[n].gain.setTargetAtTime(want[n]*.35,audioCtx.currentTime+3.5,2.2)// nothing is happening: they sit down again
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
function sound(event,power=.6,who=0){
 if(!wake())return
 const vary=between(.97,1.04)
 switch(event){
  case 'hit':clip('bat',.55+1.1*power,vary*(1.05-.07*power));clip('crack',.30+.70*power,vary*(1.10-.12*power))||(thud(1150,.68,.16),tone('sine',190,70,.4,.12));break
  case 'edge':clip('crack',.42,1.5*vary,0,1100)||thud(2040,.36,.095);break
  case 'bounce':// who: 0 a spinner (or a body) scuffs, 1 a cutter grips, 2 pace cracks
   clip('pitch',.30+.75*power,vary*[1.12-.20*power,.94,1.32][who],0,[0,-1500,900][who])||thud(295,.38,.13);if(power>.75)tone('sine',120,46,.30*power,.10);break
  case 'glove':clip('glove',.35+.75*power,vary*(1.10-.18*power));break
  case 'whoosh':sweep(power);break// a quick ball cuts the air
  case 'boom':tone('sine',105,34,.75,.30);tone('triangle',58,30,.5,.42);break// a hit you feel in your stomach
  case 'replayWicket':clip('stumps',.34,.78);break
  case 'wicket':clip('stumps',1,vary)||thud(2700,.45,.19);buzz([45,30,110]);break
  case 'roar':eruption(1,.05);clip('claps',.4,1,.8);break
  case 'cheer':eruption(.6+.4*power,0,'cheer');break
  case 'step':lastStep=(lastStep+1+floor(Math.random()*4))%5;clip('step'+lastStep,.38*power,between(.92,1.08));break
  case 'appeal':clip(power>.8?'howzat':'howzat1',power>.8?1.15:.7,between(.95,1.05));break// js/appeal.js
  case 'clap':clip('claps',.30,vary);break
  default:{const s={turf:[310,.11,.11],tap:[440,.025,.08],release:[1900,.04,.10]}[event];if(s)thud(...s)}
 }
}
$('audio').onclick=()=>{
 muted=!muted;if(master)master.gain.value=muted?0:1
 buzz(0);$('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')
 $('audio').setAttribute('aria-label',muted?'Enable sound':'Mute sound');sound('tap')
}
