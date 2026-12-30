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
