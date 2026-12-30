# Finisher highlight reel: our own music, made from nothing but numbers. 140 beats a minute, D minor.
# One file with six pieces, each followed by its own ringing tail: intro (4 beats), four kinds of clip (8 beats), end (8 beats).
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
R=44100;B=60/140;rng=np.random.default_rng(7)
n=lambda s:int(round(s*R))
T=lambda s:np.arange(n(s))/R
def filt(x,f,kind='low',o=2):return sosfilt(butter(o,np.clip(np.array(f)/(R/2),1e-4,.99),kind,output='sos'),x,axis=0)
def sweep(x,f0,f1,kind='low',k=24,curve=1.):# a filter that moves: short pieces, faded over each other
    N=len(x);h=N//k+1;out=np.zeros(N+2*h);w=np.hanning(2*h)
    for i in range(k+1):
        a=(i-1)*h;f=f0*(f1/f0)**((i/k)**curve);lo=max(0,a-2048);seg=x[lo:min(N,a+2*h)]
        if not len(seg):continue
        y=filt(seg,f if kind!='band' else [f*.7,f*1.4],kind);y=y[max(0,a)-lo:];s=max(0,a);m=min(len(y),2*h-(s-a));out[s:s+m]+=y[:m]*w[s-a:s-a+m]
    return out[:N]
note=lambda m:440*2**((m-69)/12)
def saw(f,s,det=(0,),ph=None):
    t=T(s);y=0
    for d in det:
        p=(t*f*2**(d/1200)+(rng.random() if ph is None else ph))%1;y=y+2*p-1
    return y/len(det)
def st(x,pan=0):return np.stack([x*np.sqrt(.5*(1-pan)),x*np.sqrt(.5*(1+pan))],1)*1.414
class Track:
    def __init__(s,beats,tail=1.4):s.d=np.zeros((n(beats*B+tail),2));s.wet=np.zeros_like(s.d)
    def add(s,x,beat,g=1,send=0,pan=0):
        if x.ndim==1:x=st(x,pan)
        i=n(beat*B);m=min(len(x),len(s.d)-i)
        if m>0:s.d[i:i+m]+=x[:m]*g;s.wet[i:i+m]+=x[:m]*g*send
# ---- drums ----
def kick():
    t=T(.42);f=48+130*np.exp(-t*34);x=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*8.5);x[:n(.004)]+=.5*rng.standard_normal(n(.004))*np.linspace(1,0,n(.004));return np.tanh(x*1.9)
def taiko(m=0):
    t=T(1.1);f=(62+m)*(1+.9*np.exp(-t*26));x=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*5)+.45*np.sin(2*np.pi*np.cumsum(f*1.59)/R)*np.exp(-t*9)
    return np.tanh(1.6*(x+filt(rng.standard_normal(len(t)),900)*np.exp(-t*38)*.9))
def snare():
    t=T(.34);w=rng.standard_normal(len(t));return np.tanh(1.5*(filt(w,[900,9000],'band')*np.exp(-t*17)*.9+np.sin(2*np.pi*(188+70*np.exp(-t*50))*t)*np.exp(-t*24)*.8))
def clap():
    t=T(.3);w=filt(rng.standard_normal(len(t)),[900,5200],'band');e=np.exp(-t*20);
    for d in (.0,.011,.021):e+=1.2*np.exp(-np.abs(t-d)*260)
    return w*e*.55
def hat(op=0):
    t=T(.26 if op else .07);return filt(rng.standard_normal(len(t)),7800,'high')*np.exp(-t*(13 if op else 62))*.5
def crash():
    t=T(1.9);w=rng.standard_normal((len(t),2));return filt(w,4200,'high')*np.exp(-t*2.6)[:,None]*.5
def boom():# the moment itself
    t=T(1.9);f=34+92*np.exp(-t*9);x=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*2.3);return np.tanh(2.2*(x+filt(rng.standard_normal(len(t)),1600)*np.exp(-t*16)*.7))
def riser(beats,f0=300,f1=9000):
    s=beats*B;t=T(s);w=np.stack([sweep(rng.standard_normal(len(t)),f0,f1,'band') for _ in range(2)],1);e=(t/s)**2.2
    y=np.sin(2*np.pi*np.cumsum(110*2**(2.0*(t/s)**1.6))/R)*.10
    return (w*.9+st(y))*e[:,None]
def whoosh(s=.62,at=.62):# past your ear, from one side to the other
    t=T(s);k=t/s;w=rng.standard_normal(len(t));h=int(len(t)*at);y=np.concatenate([sweep(w[:h],350,4200,'band',14),sweep(w[h:],4200,500,'band',10)]);e=np.where(k<at,(k/at)**2.6,((1-k)/(1-at))**1.5);p=np.tanh((k-at)*7)
    return np.stack([y*e*np.sqrt(.5*(1-p)),y*e*np.sqrt(.5*(1+p))],1)*2.6
# ---- notes ----
def bass(m,s,cut=700):
    t=T(s);f=note(m);x=saw(f,s,(-9,8))*.7+np.sign(np.sin(2*np.pi*f/2*t))*.25+np.sin(2*np.pi*f/1*t)*.5;e=np.minimum(1,t/.004)*np.minimum(1,(s-t)/.02)
    return np.tanh(filt(x,cut)*2.0)*e*.8
def pluck(m,s=.20,cut=2600):
    t=T(s);x=saw(note(m),s,(-7,0,7));return sweep(x,cut,350,'low',6)*np.exp(-t*13)*np.minimum(1,t/.002)
def stab(ms,s=.55,cut=3800):
    t=T(s);out=np.zeros((len(t),2))
    for i,m in enumerate(ms):
        for p in (-.6,.6):out+=st(saw(note(m),s,(-14,-5,4,13)),p)*.5
    e=np.minimum(1,t/.006)*np.exp(-t*3.2)*np.minimum(1,(s-t)/.06)
    return np.tanh(np.stack([sweep(out[:,c],cut,500,'low',10) for c in (0,1)],1)*1.3)*e[:,None]
def braam(m,s=2.0):
    t=T(s);x=sum(saw(note(m+o),s,(-12,0,11))*g for o,g in ((0,.9),(12,.6),(19,.35)));x=np.tanh(sweep(x,260,1900,'low',12,.5)*2.6);x=sweep(x,2600,300,'low',14)
    return st(x)*(np.minimum(1,t/.02)*np.exp(-t*1.25))[:,None]
def pad(ms,s,cut=900):
    t=T(s);out=np.zeros((len(t),2))
    for m in ms:
        for p in (-.8,.8):out+=st(saw(note(m),s,(-16,-6,7,15)),p)
    return filt(out,cut)*(np.minimum(1,t/.25)*np.minimum(1,(s-t)/.3))[:,None]*.35
K,S,CL,H,HO,CR,BO=kick(),snare(),clap(),hat(),hat(1),crash(),boom()
chords=[(26,[62,65,69],[50,57,62,65]),(22,[62,65,70],[46,53,58,62]),(29,[60,65,69],[53,60,65,69]),(21,[61,64,69],[45,52,57,61])]# Dm, Bb, F, A
def clip(c,k):
    q=Track(8);root,hi,arp=chords[c];lead=chords[c][1]
    # 0-2.5: running. Everything plays.
    q.add(CR,0,.75,.3);q.add(BO,0,.55,.2)
    for b in (0,.75,1.5,2.0):q.add(K,b,1.0)
    for b in (1,2):q.add(S,b,.75,.25);q.add(CL,b,.6,.3)
    for i in range(10):q.add(H,i*.25,.42 if i%2 else .62,0,.25*(-1)**i)
    for i in range(10):q.add(pluck(arp[[0,2,1,3,2,1,3,2][i%8]]+12),i*.25,.62,.35,.45*(-1)**i)
    for b,l in ((0,.7),(.75,.7),(1.5,.45),(2,.45)):q.add(bass(root+12,l*B),b,.72)
    q.add(stab(lead,.42),0,.62,.35);q.add(stab(lead,.30),1.5,.45,.35)
    # 2.5-4: time slows. The drums stop, the low note sinks, air is sucked in.
    t=T(1.5*B);f=note(root+12)*2**(-1.0*(t/t[-1]))
    q.add(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/R))*np.linspace(.8,.25,len(t)),2.5,.40,.2)
    suck=riser(1.5,500,7000);q.add(suck,2.5,.50,.25)
    # 4: bat, stumps or hands. Then a big empty room, and a heart.
    q.add(BO,4,1.15,.45);q.add(braam(root+12,2.3),4,.60,.5);q.add(taiko(),4,.9,.5);q.add(crash(),4,.35,.6)
    q.add(pad([m-12 for m in lead],2.4*B+.3,1100),4,.55,.4)
    for b in (5,5.33):q.add(taiko(-14)*.6,b,.55 if b==5 else .38,.35)
    q.add(pluck(arp[3]+24,.5,3500),4.5,.35,.9,-.5);q.add(pluck(arp[2]+24,.5,3500),5.5,.32,.9,.5)
    # 6-8: up to speed again, and out with a whip.
    q.add(riser(2,250,9500),6,.75,.2)
    for i,b in enumerate(np.concatenate([np.arange(6,7,.25),np.arange(7,7.99,.125)])):q.add(S,b,.22+.055*i,.15,.2*(-1)**i)
    for b in (6,6.5,7,7.5):q.add(K,b,.85);q.add(bass(root+12,.4*B,500+180*(b-6)),b,.62)
    for i in range(8):q.add(pluck(arp[i%4]+12,.2,1200+500*i),6+i*.25,.55,.35,.4*(-1)**i)
    if k%2:
        for b,m in ((7,0),(7.33,3),(7.67,7)):q.add(taiko(m),b,.6,.3)
    q.add(whoosh(),8-.62*.62/B,1.0,.15)
    return q
def intro():
    q=Track(4);q.add(braam(26,1.9),0,.75,.5);q.add(taiko(),0,1.0,.4);q.add(BO,0,.8,.3)
    for b,m in ((1,0),(1.5,0),(2,3),(2.5,3),(3,5),(3.33,7),(3.67,10)):q.add(taiko(m),b,.62+.1*b/3,.3)
    q.add(riser(4,200,9000),0,.8,.3);q.add(whoosh(.8,.7),4-.8*.7/B,1.1,.2)
    for i in range(8):q.add(pluck([62,65,69,74][i%4],.2,900+350*i),2+i*.25,.5,.4,.4*(-1)**i)
    return q
def end():
    q=Track(8,2.6);q.add(CR,0,.9,.5);q.add(BO,0,1.2,.5);q.add(braam(26,3.2),0,.8,.6);q.add(taiko(),0,1.0,.5)
    q.add(stab([62,65,69,74],1.5,5200),0,.75,.6);q.add(pad([50,57,62,65],8*B,1400),0,.7,.6)
    for b in (2,2.75,3.5):q.add(taiko(0),b,.75,.4);q.add(K,b,.7)
    q.add(stab([62,65,69],.5),2,.5,.5);q.add(stab([64,67,71],.5),2.75,.5,.5);q.add(stab([66,69,74,78],2.2,6000),3.5,.85,.7);q.add(BO,3.5,1.0,.5);q.add(CR,3.5,.7,.5);q.add(bass(26,2.6*B,400),3.5,.5)
    return q
def room(x):
    t=T(1.9);ir=np.stack([rng.standard_normal(len(t)) for _ in (0,1)],1)*np.exp(-t*3.4)[:,None];ir=filt(filt(ir,5200),180,'high');ir/=np.sqrt((ir**2).sum(0))
    return np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in (0,1)],1)*.55
parts=[('intro',intro(),4),*[('clip%d'%i,clip(i,i),8) for i in range(4)],('end',end(),8)]
out=[];at=.05;out.append(np.zeros((n(.05),2)));offs=[]
for name,q,b in parts:
    x=q.d+room(q.wet);x=filt(x,32,'high');x=.8*x+.95*filt(x,260,'high',1);x=np.tanh(x*.60)*.96
    f=n(.12);x[-f:]*=np.linspace(1,0,f)[:,None]
    offs.append((name,round(at,4),round(b*B,4),round(len(x)/R,4)));out.append(x);at+=len(x)/R
y=np.concatenate(out);y/=np.abs(y).max()/.93
wavfile.write('/tmp/mu/reel.wav',R,(y*32767).astype(np.int16));print(offs,len(y)/R)
# the whole film as it will sound with three clips
mix=np.zeros((n(4*B+8*B*4+4.8+1),2));t0=0;W=dict((o[0],o) for o in offs)
for name in ('intro','clip0','clip1','clip2','clip3','end'):
    o=W[name];s=y[n(o[1]):n(o[1]+o[3])];i=n(t0);m=min(len(s),len(mix)-i);mix[i:i+m]+=s[:m];t0+=o[2]
print('peak of the joined film',np.abs(mix).max());wavfile.write('/tmp/mu/film.wav',R,(np.clip(mix,-1,1)*32767).astype(np.int16))
