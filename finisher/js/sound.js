"use strict";
// ---------- sound: recorded bat and crowd, small made-up noises, soft music ----------
// Recordings live in assets/sounds/. If one cannot be loaded the game simply goes on without it.
const clips={bat:'bat.wav',cheer:'cheer.mp3',murmur:'murmur.mp3',music:'music.mp3'},raw={},buffers={}
const grab=n=>raw[n]||=fetch('assets/sounds/'+clips[n]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>null)
for(const n of ['bat','cheer','murmur'])grab(n)
let audioCtx,master,noiseBuffer,tune1,musicLevel=.3,musicOn=true
try{musicOn=localStorage.getItem('finisher.music')!=='off'}catch{}
function wake(){
 if(muted||!window.AudioContext)return false
 if(!audioCtx){
  audioCtx=new AudioContext();master=audioCtx.createGain()
  const soft=audioCtx.createDynamicsCompressor();soft.threshold.value=-9;soft.ratio.value=8;soft.attack.value=.002;soft.release.value=.18
  master.connect(soft).connect(audioCtx.destination)
  noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate)
  const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  for(const n of Object.keys(clips))if(n!=='music'||musicOn)load(n)
 }
 if(audioCtx.state==='suspended'&&!paused)audioCtx.resume()
 return true
}
async function load(n){
 const data=await grab(n);if(!data||buffers[n])return
 try{buffers[n]=await audioCtx.decodeAudioData(data.slice(0))}catch{return}
 if(n==='music')startMusic()
}
function clip(n,vol=1,rate=1,wait=0,cut=0){
 if(muted||!buffers[n])return false
 const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=buffers[n];s.playbackRate.value=rate;g.gain.value=vol
 let out=s;if(cut){out=audioCtx.createBiquadFilter();out.type='highpass';out.frequency.value=cut;s.connect(out)}
 out.connect(g).connect(master);s.start(audioCtx.currentTime+wait);return true
}
// Music: one slow tune of 53 seconds. The file has a little extra at both ends, so the loop point is never heard.
function startMusic(){
 if(tune1||!musicOn||!buffers.music)return
 const s=audioCtx.createBufferSource(),g=audioCtx.createGain(),b=buffers.music;s.buffer=b;s.loop=true;s.loopStart=.2;s.loopEnd=.2+160/3
 g.gain.value=0;s.connect(g).connect(master);s.start(0,.2);tune1={s,g};music(musicLevel)
}
// It is louder while you think and steps back while the ball is in play.
function music(v,time=.6){musicLevel=v;if(tune1)tune1.g.gain.setTargetAtTime(v,audioCtx.currentTime,time)}
function setMusic(on){
 musicOn=on;try{localStorage.setItem('finisher.music',on?'on':'off')}catch{}
 if(!on&&tune1){const t=tune1;tune1=null;t.g.gain.setTargetAtTime(0,audioCtx.currentTime,.15);t.s.stop(audioCtx.currentTime+1)}
 if(on&&wake())buffers.music?startMusic():load('music')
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
function thud(freq,vol,length){
 const t=audioCtx.currentTime,source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),env=audioCtx.createGain()
 source.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.65
 source.connect(filter).connect(env).connect(master)
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+.004);env.gain.exponentialRampToValueAtTime(.0001,t+length)
 source.start(t);source.stop(t+length)
}
// power 0-1: how hard the ball was hit
function sound(event,power=.6){
 if(!wake())return
 const vary=between(.97,1.04)
 switch(event){
  case 'hit':clip('bat',.50+.60*power,vary*(1.06-.10*power))||(thud(1150,.68,.16),tone('sine',190,70,.4,.12));break
  case 'edge':clip('bat',.40,1.55*vary,0,1100)||thud(2040,.36,.095);break
  case 'wicket':thud(2700,.42,.19);[980,1310,760,1120].forEach((f,i)=>tone('triangle',f,f*.6,.3-.05*i,.13,i*.045));tone('sine',150,48,.55,.3);tone('triangle',740,115,.33,.1);buzz([45,30,110]);break
  case 'roar':clip('cheer',.95,vary);clip('cheer',.50,.91,.22);break
  case 'cheer':clip('cheer',.45+.3*power,vary);break
  case 'clap':clip('murmur',.16,vary);break
  default:{const s={turf:[310,.11,.11],tap:[440,.025,.08],bounce:[295,.38,.13],step:[190,.10,.06],release:[1900,.04,.10]}[event];if(s)thud(...s)}
 }
}
$('audio').onclick=()=>{
 muted=!muted;if(master)master.gain.value=muted?0:1
 buzz(0);$('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')
 $('audio').setAttribute('aria-label',muted?'Enable sound':'Mute sound');sound('tap')
}
