"use strict"
// ---------- a recording becomes an ordinary video file ----------
// Chrome writes an MP4 in pieces and puts the length on top while it is still recording: only that of the first piece.
// Galleries, WhatsApp and others believe it and show three seconds of fifteen. Here the pieces are put in one row under one true table of contents.
// Pictures and sound are moved, never changed.
function wholeMp4(buf){
 const view=new DataView(buf),bytes=new Uint8Array(buf),u32=at=>view.getUint32(at),u64=at=>u32(at)*4294967296+u32(at+4)
 const name=at=>String.fromCharCode(...bytes.subarray(at,at+4))
 const boxes=(from,to)=>{const out=[];for(let at=from;at+8<=to;){let n=u32(at),head=8;if(n===1){n=u64(at+8);head=16}if(n===0)n=to-at;if(n<head||at+n>to)break;out.push({type:name(at+4),at,in:at+head,end:at+n});at+=n}return out}
 const find=(b,...path)=>path.reduce((q,t)=>q&&boxes(q.in,q.end).find(x=>x.type===t),b)
 const top=boxes(0,buf.byteLength),moov=top.find(b=>b.type==='moov');if(!moov||!top.some(b=>b.type==='moof'))return buf
 const tracks=new Map(),mvhd=find(moov,'mvhd'),wide=at=>bytes[at]===1
 for(const trak of boxes(moov.in,moov.end).filter(b=>b.type==='trak')){
  const tkhd=find(trak,'tkhd'),mdhd=find(trak,'mdia','mdhd'),id=u32(tkhd.in+(wide(tkhd.in)?20:12))
  tracks.set(id,{id,trak,scale:u32(mdhd.in+(wide(mdhd.in)?20:12)),sound:name(find(trak,'mdia','hdlr').in+8)==='soun',samples:[],chunks:[],time:0,start:null,preset:[0,0,0]})
 }
 for(const t of boxes(moov.in,moov.end).filter(b=>b.type==='mvex').flatMap(m=>boxes(m.in,m.end)).filter(b=>b.type==='trex')){const k=tracks.get(u32(t.in+4));if(k)k.preset=[u32(t.in+12),u32(t.in+16),u32(t.in+20)]}
 // Every piece: which pictures and sounds it holds, how long each lasts, and where its bytes are.
 const order=[]
 for(const moof of top.filter(b=>b.type==='moof'))for(const traf of boxes(moof.in,moof.end).filter(b=>b.type==='traf')){
  const tfhd=find(traf,'tfhd'),flags=u32(tfhd.in)&0xffffff,k=tracks.get(u32(tfhd.in+4));if(!k)continue
  let at=tfhd.in+8,base=moof.at,[len,size,mark]=k.preset
  if(flags&1){base=u64(at);at+=8}if(flags&2)at+=4;if(flags&8){len=u32(at);at+=4}if(flags&16){size=u32(at);at+=4}if(flags&32)mark=u32(at)
  const tfdt=find(traf,'tfdt')
  if(tfdt){
   const now=wide(tfdt.in)?u64(tfdt.in+4):u32(tfdt.in+4);if(k.start===null)k.start=k.time=now
   else if(now>k.time&&k.samples.length){k.samples.at(-1).len+=now-k.time;k.time=now}// a gap: the last picture stays a little longer
  }else k.start??=0
  let next=base
  for(const run of boxes(traf.in,traf.end).filter(b=>b.type==='trun')){
   const f=u32(run.in)&0xffffff,count=u32(run.in+4);let p=run.in+8,from=next,first=null
   if(f&1){from=base+view.getInt32(p);p+=4}if(f&4){first=u32(p);p+=4}
   const chunk={k,from,size:0,count};let end=from
   for(let i=0;i<count;i++){
    const s={len,size,mark:i===0&&first!==null?first:mark,late:0}
    if(f&256){s.len=u32(p);p+=4}if(f&512){s.size=u32(p);p+=4}if(f&1024){s.mark=u32(p);p+=4}if(f&2048){s.late=view.getInt32(p);p+=4}
    k.samples.push(s);k.time+=s.len;end+=s.size
   }
   chunk.size=end-from;next=end;if(end>buf.byteLength)throw Error('A piece is not whole')
   k.chunks.push(chunk);order.push(chunk)
  }
 }
 const live=[...tracks.values()].filter(k=>k.samples.length);if(!live.length)return buf
 // ---------- the new table of contents ----------
 const cat=parts=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out}
 const ints=list=>{const out=new Uint8Array(list.length*4),v=new DataView(out.buffer);list.forEach((x,i)=>v.setUint32(i*4,x>>>0));return out}
 const box=(type,...parts)=>{const body=cat(parts);return cat([ints([body.length+8]),new TextEncoder().encode(type),body])}
 const copy=b=>bytes.slice(b.at,b.end)
 const runs=list=>{const out=[];for(const x of list)if(out.length&&out.at(-1)[1]===x)out.at(-1)[0]++;else out.push([1,x]);return [0,out.length,...out.flat()]}
 const movie=u32(mvhd.in+(wide(mvhd.in)?20:12)),begin=min(...live.map(k=>k.start/k.scale)),lasts=k=>k.samples.reduce((n,s)=>n+s.len,0)
 const waits=k=>round((k.start/k.scale-begin)*movie),total=k=>waits(k)+round(lasts(k)/k.scale*movie)
 // The length stands in three heads. at: where in the box, for a short and for a long head.
 const withLength=(b,short,long,value)=>{const out=copy(b),v=new DataView(out.buffer),h=b.in-b.at;if(out[h]===1){v.setUint32(h+long,floor(value/4294967296));v.setUint32(h+long+4,value>>>0)}else v.setUint32(h+short,value);return out}
 const contents=place=>{
  const traks=live.map(k=>{
   const S=k.samples,keys=S.map((s,i)=>s.mark&0x10000?0:i+1).filter(Boolean),old=find(k.trak,'mdia','minf','stbl')
   const perChunk=[];k.chunks.forEach((q,i)=>{if(!perChunk.length||perChunk.at(-1)[1]!==q.count)perChunk.push([i+1,q.count,1])})
   const stbl=box('stbl',copy(find(old,'stsd')),box('stts',ints(runs(S.map(s=>s.len)))),
    ...(S.some(s=>s.late)?[box('ctts',ints([S.some(s=>s.late<0)?0x1000000:0,...runs(S.map(s=>s.late)).slice(1)]))]:[]),
    ...(!k.sound&&keys.length<S.length?[box('stss',ints([0,keys.length,...keys]))]:[]),
    box('stsc',ints([0,perChunk.length,...perChunk.flat()])),box('stsz',ints([0,0,S.length,...S.map(s=>s.size)])),box('stco',ints([0,k.chunks.length,...k.chunks.map(q=>place.get(q)||0)])))
   const within=(b,swap)=>box(b.type,...boxes(b.in,b.end).map(q=>swap[q.type]?swap[q.type](q):copy(q)))
   const wait=waits(k),edit=wait>movie*.004?[box('edts',box('elst',ints([0,2,wait,0xffffffff,0x10000,total(k)-wait,0,0x10000])))]:[]
   const mdia=within(find(k.trak,'mdia'),{mdhd:q=>withLength(q,16,24,lasts(k)),minf:q=>within(q,{stbl:()=>stbl})})
   return box('trak',withLength(find(k.trak,'tkhd'),20,28,total(k)),...edit,...boxes(k.trak.in,k.trak.end).filter(q=>!['tkhd','mdia','edts'].includes(q.type)).map(copy),mdia)
  })
  return box('moov',withLength(mvhd,16,24,max(...live.map(total))),...traks)
 }
 const kind=box('ftyp',new TextEncoder().encode('isom'),ints([512]),new TextEncoder().encode('isomiso2avc1mp41'))
 let at=kind.length+contents(new Map()).length+8;const place=new Map();for(const q of order){place.set(q,at);at+=q.size}
 const size=order.reduce((n,q)=>n+q.size,0)
 return cat([kind,contents(place),ints([size+8]),new TextEncoder().encode('mdat'),...order.map(q=>bytes.subarray(q.from,q.from+q.size))]).buffer
}

// ---------- a video file from single pictures and sounds (js/reel.js) ----------
// video: {w,h,rate,head,samples:[{data,key}]}. sound: {codec,head,samples:[{data,len}]} or null. head: what the player must know first, from the encoder.
function writeMp4(video,sound){
 const letters=t=>new TextEncoder().encode(t),cat=parts=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out}
 const ints=(...l)=>{const out=new Uint8Array(l.length*4),v=new DataView(out.buffer);l.forEach((x,i)=>v.setUint32(i*4,x>>>0));return out},halves=(...l)=>{const out=new Uint8Array(l.length*2),v=new DataView(out.buffer);l.forEach((x,i)=>v.setUint16(i*2,x));return out}
 const box=(type,...parts)=>{const body=cat(parts);return cat([ints(body.length+8),letters(type),body])},plain=[0x10000,0,0,0,0x10000,0,0,0,0x40000000]
 const runs=list=>{const out=[];for(const x of list)if(out.length&&out.at(-1)[1]===x)out.at(-1)[0]++;else out.push([1,x]);return [0,out.length,...out.flat()]}
 const tracks=[{id:1,scale:video.rate*1000,samples:video.samples.map(s=>({data:s.data,key:s.key,len:1000}))}]
 if(sound?.samples.length&&(sound.head||sound.codec==='opus'))tracks.push({id:2,scale:48000,sound,samples:sound.samples.map(s=>({data:s.data,len:sound.codec==='opus'?round((s.len||20000)*.048):1024}))})
 // Half a second of pictures, half a second of sound, and so on: a player never has to look far.
 const order=[];for(const k of tracks){k.chunks=[];let now=null,time=0;for(const s of k.samples){if(!now||time-now.time>=k.scale/2){now={time,at:time/k.scale,size:0,count:0,parts:[]};k.chunks.push(now);order.push(now)}now.parts.push(s.data);now.size+=s.data.length;now.count++;time+=s.len}k.time=time}
 order.sort((a,b)=>a.at-b.at)
 const ms=k=>round(k.time/k.scale*1000),long=max(...tracks.map(ms))
 // Sizes inside a sound description are written seven bits at a time.
 const tag=(n,body)=>cat([new Uint8Array([n,0x80,0x80,0x80,body.length]),body])
 const entry=k=>{
  if(!k.sound)return box('avc1',new Uint8Array([0,0,0,0,0,0,0,1]),new Uint8Array(16),halves(video.w,video.h),ints(0x480000,0x480000,0),halves(1),new Uint8Array(32),halves(24,65535),box('avcC',video.head))
  const start=[new Uint8Array([0,0,0,0,0,0,0,1]),new Uint8Array(8),halves(2,16,0,0),ints(48000*65536)]
  if(k.sound.codec==='opus'){const h=k.sound.head,skip=h&&h.length>=12?h[10]|h[11]<<8:312;return box('Opus',...start,box('dOps',new Uint8Array([0,2,skip>>8,skip&255]),ints(48000),new Uint8Array([0,0,0])))}
  return box('mp4a',...start,box('esds',ints(0),tag(3,cat([new Uint8Array([0,2,0]),tag(4,cat([new Uint8Array([0x40,0x15,0,0,0]),ints(192000,160000),tag(5,k.sound.head)])),tag(6,new Uint8Array([2]))]))))
 }
 const contents=place=>box('moov',box('mvhd',ints(0,0,0,1000,long,0x10000),halves(0x100,0),ints(0,0,...plain,0,0,0,0,0,0,3)),...tracks.map(k=>{
  const per=[];k.chunks.forEach((q,i)=>{if(!per.length||per.at(-1)[1]!==q.count)per.push([i+1,q.count,1])})
  const keys=k.samples.map((s,i)=>s.key?i+1:0).filter(Boolean)
  return box('trak',box('tkhd',ints(3,0,0,k.id,0,ms(k),0,0),halves(0,0,k.sound?0x100:0,0),ints(...plain,k.sound?0:video.w*65536,k.sound?0:video.h*65536)),
   box('mdia',box('mdhd',ints(0,0,0,k.scale,k.time),halves(0x55c4,0)),box('hdlr',ints(0,0),letters(k.sound?'soun':'vide'),ints(0,0,0),letters((k.sound?'Sound':'Picture')+'\0')),
    box('minf',k.sound?box('smhd',ints(0,0)):box('vmhd',ints(1,0,0)),box('dinf',box('dref',ints(0,1),box('url ',ints(1)))),
     box('stbl',box('stsd',ints(0,1),entry(k)),box('stts',ints(...runs(k.samples.map(s=>s.len)))),...(k.sound?[]:[box('stss',ints(0,keys.length,...keys))]),box('stsc',ints(0,per.length,...per.flat())),box('stsz',ints(0,0,k.samples.length,...k.samples.map(s=>s.data.length))),box('stco',ints(0,k.chunks.length,...k.chunks.map(q=>place.get(q)||0)))))))
 }))
 const kind=box('ftyp',letters('isom'),ints(512),letters('isomiso2avc1mp41'));let at=kind.length+contents(new Map()).length+8;const place=new Map();for(const q of order){place.set(q,at);at+=q.size}
 return cat([kind,contents(place),ints(order.reduce((n,q)=>n+q.size,8)),letters('mdat'),...order.flatMap(q=>q.parts)])
}
