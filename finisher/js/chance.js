"use strict"
// ---------- what a man can do with this ball, and what he dares to do ----------
// 1. limits: how well a big hit fits this ball, 0 to 1. Nobody gets under a yorker, and a ramp needs pace on the ball.
// 2. choice: he weighs three things, keep it out, work it for one, or hit it, by how much each helps to win from here.
// 3. strain: a big hit that does not fit is still swung at. The bat is late, off the middle, weaker. What happens then is left to the physics.
// Only what he sees goes into the choice. A ball he has not picked looks better to him than it is.
// ---------- every batter on a card, in numbers from 0 to 5. 3 is an ordinary man ----------
// Body: how well he hits each kind of ball. He is born with it, and training never changes it.
// Mind: what he listens to when he decides. This is the part that can be evolved.
const ballKinds=[['full','Full'],['good','Good length'],['short','Short'],['yorker','Yorker'],['trick','Slower, tricks'],['turn','Spin']]
const batCards={
 hitter:{body:{full:5,good:3,short:4,yorker:1,trick:1,turn:3},mind:{daring:5,patience:1,respect:2,form:4,keep:1,rotate:1}},
 solid:{body:{full:3,good:3,short:2,yorker:4,trick:4,turn:3},mind:{daring:1,patience:5,respect:4,form:2,keep:5,rotate:3}},
 finisher:{body:{full:4,good:3,short:3,yorker:4,trick:3,turn:2},mind:{daring:4,patience:3,respect:3,form:3,keep:3,rotate:2}},
 spin:{body:{full:4,good:3,short:2,yorker:2,trick:3,turn:5},mind:{daring:3,patience:4,respect:2,form:3,keep:3,rotate:2}},
 pace:{body:{full:4,good:3,short:5,yorker:3,trick:2,turn:1},mind:{daring:3,patience:2,respect:3,form:4,keep:3,rotate:2}},
 tail:{body:{full:3,good:1,short:1,yorker:1,trick:1,turn:1},mind:{daring:4,patience:0,respect:4,form:1,keep:1,rotate:2}}
}
const cardFor={Destroyer:'hitter',Anchor:'solid',Finisher:'finisher',Technician:'pace',Innovator:'spin',Tailender:'tail'}
const cardsMade={}
// No two men of one kind are quite the same: each is a little better at one ball and a little worse at another. It comes from his name, so it never changes.
function strengthOf(man){
 const kind=man.type==='Tailender'?'tail':batCards[man.bats]?man.bats:cardFor[man.type]||'finisher',key=(man.id||'')+kind
 if(cardsMade[key])return cardsMade[key]
 const c=batCards[kind],body={...c.body};let h=7;for(const q of man.id||'')h=(h*31+q.charCodeAt(0))%9973
 if(kind!=='tail'&&man.id){const k=ballKinds.map(b=>b[0]),up=k[h%6],down=k[(h%6+1+h%5)%6];body[up]=min(5,body[up]+1);body[down]=max(0,body[down]-1)}
 return cardsMade[key]={kind,body,mind:c.mind}
}
const ballKind=(length,spin)=>length<1.65?'yorker':spin&&length>=3?'turn':length<4.2?'full':length<7?'good':'short'
// The side he can hit it to. A yorker outside off cannot be dragged to leg, one on his toes cannot be forced through cover.
function humanSide(angle,{length,line,toss}){
 if(toss||length>=1.9)return angle
 if(line>.16)return max(angle,between(18,70))
 if(line<-.10)return min(angle,between(-60,-12))
 return clamp(angle,-48,40)
}
// What the ball itself allows, without its disguise.
function bigFit({stroke,length,line,height,spin,speed,toss,away,bad,card}){
 if(toss)return 1
 let f=length<1.65?lerp(.14,.46,clamp(length/1.65)):length<2.3?lerp(.46,.95,(length-1.65)/.65):length<4.2?1:length<7?lerp(.92,spin?.60:.50,smooth(4.2,5.4,length)):lerp(.66,.84,clamp((length-7)/1.2))
 if(length>6.6&&line>.40&&height<1.35)f=max(f,.92)// short and wide: hit me
 if(height>1.42)f-=.42*clamp((height-1.42)/.25)// at his shoulder
 if(stroke==='slog')f=min(f,.52)-.25*clamp(away/.14)-.25*clamp((line-.12)/.3)// against the turn, or dragged from outside off
 if(stroke==='flick'||stroke==='pickup'||stroke==='pull')f-=.36*clamp((line-.10)/.32)// across the line
 if(stroke==='cut')f-=.34*clamp((.34-line)/.24)// no room for it
 if(stroke==='loft'||stroke==='inside')f-=.20*clamp((length-4.4)/1.2)// on the up
 if(stroke==='late'||stroke==='ramp')f=min(f,lerp(.15,.8,clamp((speed-95)/40)))// it goes with the pace of the ball, and here there is none
 if(line>.72)f-=.4*clamp((line-.72)/.2)
 return clamp(f+.14*bad+(card?.06*(card.body[ballKind(length,spin)]-3):0))
}
// The secret of a special ball. It counts only while he has not picked it.
const secret={slower:.44,slowbouncer:.40,top:.28,flight:.22,cross:.16,bouncer:.24,yorker:.10}
// How sure the bowler is of himself: his last six balls.
function bowlerMood(){
 const l=history.filter(b=>b.bowler===active).slice(-6);let v=0
 for(const b of l)v+=b.result==='W'?.5:b.result>=4?-.34:b.result===0?.16:-.02
 return clamp(v,-1,1)
}
const settled=man=>clamp((man.b||0)/12)// the first balls are the hardest
// Out, and runs 0 1 2 4 6, for each choice. Measured in this game, ball by ball.
function oddsFor(way,f,gap=.5){
 if(way===0)return {out:.012,r:[.63,.34,.01,.008,0]}
 if(way===1){const four=clamp(.02+.09*f+.05*(gap-.5)),none=lerp(.36,.15,clamp(f*1.6)),two=.19,out=lerp(.040,.010,clamp(f*2));return {out,r:[none,1-out-four-none-two,two,four,0]}}
 const out=f<.5?lerp(.27,.145,clamp((f-.25)/.25)):lerp(.145,.085,clamp((f-.5)/.35)),four=clamp(.03+(f-.3)*.35,.02,.25)+.05*(gap-.5),six=clamp((f-.37)*.42),none=lerp(.16,.04,f),two=.2
 return {out,r:[none,max(.04,1-out-four-max(0,six)-none-two),two,max(0,four),max(0,six)]}
}
// The chance to win from every place in the chase, for a man who plays it well.
const winOdds=(()=>{let T=null;const N=70,B=24
 const make=()=>{T=[];for(let w=0;w<=10;w++){T.push([]);for(let b=0;b<=B;b++)T[w].push(new Float32Array(N+1).fill(0).fill(1,0,1))}
  const ways=[oddsFor(0,.5),oddsFor(1,.6),oddsFor(2,.35),oddsFor(2,.85)]
  for(let b=1;b<=B;b++)for(let w=1;w<=10;w++)for(let n=1;n<=N;n++){const v=ways.map(o=>worth(o,w,b,n));T[w][b][n]=max(v[0],v[1],.5*max(v[1],v[2])+.5*max(v[1],v[3]))}}
 const at=(w,b,n)=>n<=0?1:w<=0||b<=0?0:T[min(10,w)][min(B,b)][min(N,n)]
 const worth=(o,w,b,n)=>{let v=o.out*at(w-1,b-1,n);for(let i=0;i<5;i++)v+=o.r[i]*at(w,b-1,n-[0,1,2,4,6][i]);return v}
 return {at:(w,b,n)=>{if(!T)make();return at(w,b,n)},worth:(o,w,b,n)=>{if(!T)make();return worth(o,w,b,n)}}
})()
// Soft hands: he drops it into the gap and takes one, so that the other man gets the strike. The more he likes to rotate, and the better the other man hits, the oftener.
const softHands=man=>clamp(.16+.11*mindOf(man).rotate+.5*clamp((partner?.power??0)-(man.power??0),0,.3))
// What he makes of it. `fit` is the truth, the answer comes from what he sees.
function weigh({fit,hidden,gap,type,man,aggro,panic}){
 const sharp=clamp(man.skill-(type==='Tailender'?.25:0)+.12*settled(man)),calm=steady()
 const seen=clamp(fit+hidden+bell()*lerp(.34,.13,sharp))
 const w=10-outs,n=target-score,tight=winOdds.at(w,balls,n),room=.25+3*tight*(1-tight)// nothing to play for, nothing to lean on
 const {daring,patience,respect,form,keep,rotate}=mindOf(man)
 const lean=(.013*(daring-3)+.12*(aggro-.45)+.012*form*calm-.011*respect*bowlerMood()-.012*patience*(1-settled(man))-.012)*room
 // A single brings the other man on strike: good when he hits harder than you, unless it is the last ball of the over.
 const mate=clamp(.5+2.2*((partner?.power??man.power??.8)-(man.power??.8)),0,1),single=.034*(rotate-2)*(.3+mate)*(balls%6===1?-.6:1)*room
 const shaky=(.032+.05*(1-sharp)+.012*(1-settled(man))+(panic?.10:0))*room
 let best=0,top=-1;const v=[]
 for(let way=0;way<3;way++){const o=oddsFor(way,seen,gap),s=winOdds.worth(o,w,balls,n)-.05*(keep-3)*o.out*room+[-.25,0,1][way]*lean+(way===1?single:0)+bell()*shaky;v.push(s);if(s>top){top=s;best=way}}
 return {way:best,seen,v}
}
// How far this is from comfortable, for him, now.
function strainOf({fit,hidden,man,type}){
 return clamp(1-fit+hidden+.22*(1-settled(man))+(type==='Tailender'?.14:0)+.07*bowlerMood()-.10*steady()-.10)
}
