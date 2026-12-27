"use strict";
// ---------- like an app: the whole screen for the game ----------
// A web page may never take the whole screen by itself. Android gives it on a tap. An iPhone gives it only to a page opened from the Home Screen.
(()=>{
 const ua=navigator.userAgent,root=document.documentElement
 const iPhone=/iPhone|iPod/.test(ua),touch=matchMedia('(pointer:coarse)').matches
 const installed=()=>navigator.standalone===true||['fullscreen','standalone'].some(m=>matchMedia('(display-mode:'+m+')').matches)&&!document.fullscreenElement
 const ask=root.requestFullscreen||root.webkitRequestFullscreen,isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
 const canFill=!iPhone&&!!ask,lab=/[?&](batlab|test)/.test(location.search)
 const fill=()=>{try{const q=ask.call(root,{navigationUI:'hide'});q?.catch?.(()=>{})}catch{}}
 if(installed()){
  document.body.classList.add('installed')// no way back to the web page: he is in the game
  for(const t of [60,400,1200])setTimeout(()=>dispatchEvent(new Event('resize')),t)// the phone tells the real height a little late
 }
 // The first tap of a match. If he leaves full screen himself, it stays that way until the next match.
 let match
 if(canFill&&touch&&!lab)addEventListener('pointerup',e=>{
  if(e.pointerType==='mouse'||installed()||isFull()||document.querySelector('dialog[open]'))return
  const now=typeof board!=='undefined'&&board||'one';if(phase!=='choose'||match===now)return
  match=now;fill()
 },true)
 // Android can put it on the Home Screen with one button.
 let offer=null
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;draw()})
 addEventListener('appinstalled',()=>{offer=null;draw()})
 const share='<svg viewBox="0 0 24 24" aria-label="Share"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',plus='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>'
 const inside=/Instagram|FBAN|FBAV|Snapchat/.test(ua)
 const steps='<ol>'+(inside?'<li><i>…</i><span>Open in <b>Safari</b></span></li>':'')+'<li>'+share+'<span>Tap <b>Share</b></span></li><li>'+plus+'<span><b>Add to Home Screen</b></span></li></ol>'
 const card=document.createElement('dialog');card.id='asApp';card.setAttribute('aria-label','Play full screen')
 card.innerHTML='<img src="assets/icons/icon-192.png" alt=""><h1>Play full screen</h1>'+steps+'<p>Then open Finisher from there.</p><button class="primary">Play here</button>'
 const show=()=>{card.showModal();document.activeElement?.blur()}
 document.body.append(card);card.querySelector('button').onclick=()=>{store.set('finisher.app',1);card.close()}
 if(iPhone&&!installed()&&!lab&&!store.get('finisher.app',0))setTimeout(()=>{if(!document.querySelector('dialog[open]'))show()},700)
 // In the settings, for later.
 const row=document.createElement('div');row.id='appRow';$('coverage').closest('.row').previousElementSibling.before(row)
 function draw(){
  const full=isFull();row.hidden=installed()||!canFill&&!iPhone&&!offer
  row.innerHTML='<h2>Full screen</h2><div class="row">'+(iPhone?'<button data-do="how">Add to Home Screen</button>':(canFill?'<button data-do="full">'+(full?'Leave full screen':'Full screen')+'</button>':'')+(offer?'<button data-do="add">Add to Home Screen</button>':''))+'</div>'
 }
 row.onclick=async e=>{
  const what=e.target.closest('button')?.dataset.do
  if(what==='how'){$('setup').close();show()}
  if(what==='full'){if(isFull())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{$('setup').close();fill()}}
  if(what==='add'&&offer){const o=offer;offer=null;o.prompt();await o.userChoice;draw()}
 }
 for(const n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{draw();dispatchEvent(new Event('resize'))})
 draw()
})()
