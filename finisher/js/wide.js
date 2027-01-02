'use strict'
// ---------- one button: full screen, and on a phone landscape too ----------
// A browser allows this only after a tap. An iPhone has no full screen for pages: there a small picture asks you to turn the phone.
const wideRoot=document.documentElement,wideOn=()=>document.fullscreenElement||document.webkitFullscreenElement,canFill=wideRoot.requestFullscreen||wideRoot.webkitRequestFullscreen
const handheld=matchMedia('(hover:none) and (pointer:coarse)').matches,standing=()=>innerHeight>innerWidth
let turnTimer=0
function askTurn(){clearTimeout(turnTimer);if(!handheld||!standing())return;const open=document.querySelector('dialog[open]')||document.body;open.append($('turn'));$('turn').hidden=false;turnTimer=setTimeout(()=>$('turn').hidden=true,2600)}
async function goWide(){
 sound('tap')
 if(wideOn()){try{screen.orientation?.unlock?.()}catch{}await (document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 try{await canFill?.call(wideRoot,{navigationUI:'hide'})}catch{}
 if(handheld)try{await screen.orientation.lock('landscape')}catch{askTurn()}
}
function showWide(){const on=!!wideOn();document.body.classList.toggle('filled',on);document.querySelectorAll('.wide').forEach(b=>{b.hidden=!canFill&&!(handheld&&standing());b.setAttribute('aria-pressed',on)});$('wideText').textContent=on?'Leave full screen':'Full screen';if(!standing())$('turn').hidden=true}
document.querySelectorAll('.wide').forEach(b=>b.onclick=()=>goWide().catch(()=>{}))
for(const n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,showWide)
addEventListener('resize',showWide);showWide()
