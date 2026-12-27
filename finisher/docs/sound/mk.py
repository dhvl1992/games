import numpy as np,subprocess,scipy.signal as S,scipy.io.wavfile as W
R=32000;rg=np.random.default_rng(11);U=rg.uniform
def voices(rows,N,wrap=0):
    t='%d %d %d\n'%(len(rows),N,wrap)+'\n'.join(' '.join('%.5f'%x for x in r) for r in rows)
    return np.frombuffer(subprocess.run(['./voices'],input=t.encode(),capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def person():# pitch of a talking voice: man, woman, child
    k=rg.random();return U(95,165) if k<.62 else U(170,250) if k<.9 else U(250,330)
def stadium(x,wrap,wet=.75,rt=1.5):# the ring of stands: many small echoes, high sounds die first
    n=int(1.9*R);t=np.arange(n)/R;ir=np.zeros((n,2))
    for c in range(2):
        a=rg.normal(size=n)*np.exp(-6.9*t/rt)*np.minimum(1,t/.02);b=S.sosfilt(S.butter(2,1800,'low',fs=R,output='sos'),rg.normal(size=n)*np.exp(-6.9*t/(rt*1.25)))
        ir[:,c]=(.6*a*np.exp(-t*3)+1.6*b);
        for d,g in((.083,.5),(.131,.42),(.176,.34),(.243,.25)):ir[int((d+.007*c)*R),c]+=g*6
    ir/=np.sqrt((ir**2).sum(0));N=len(x)
    if wrap:
        y=np.stack([np.fft.irfft(np.fft.rfft(x[:,c])*np.fft.rfft(np.resize(np.concatenate([ir[:,c],np.zeros(max(0,N-n))]),N)),N) for c in range(2)],1)
    else:y=np.stack([S.fftconvolve(x[:,c],ir[:,c])[:N] for c in range(2)],1)
    return x*(1-wet)+y*wet
BD=[60,125,250,500,1000,2000,4000,8000,15900]
def match(x,db):# the balance of low, middle and high that was measured
    f,p=S.welch(x.mean(1),R,nperseg=4096);tot=p.sum();have=[10*np.log10(p[(f>=a)&(f<b)].sum()/tot+1e-9) for a,b in zip(BD,BD[1:])]
    c=[np.sqrt(a*b) for a,b in zip(BD,BD[1:])];g=np.clip(np.array(db)-np.array(have),-24,18)
    N=len(x);ff=np.fft.rfftfreq(N,1/R);G=10**(np.interp(np.log(np.maximum(ff,20)),np.log(c),g)/20);G[ff<50]=0
    return np.stack([np.fft.irfft(np.fft.rfft(x[:,k])*G,N) for k in range(2)],1)
def air(N,wrap):# all the people too far away to hear one by one
    x=np.stack([rg.normal(size=N) for _ in range(2)],1);t=np.arange(N)/R
    m=1+.25*np.sin(2*np.pi*t*round(.13*N/R)/(N/R))+.15*np.sin(2*np.pi*t*round(.31*N/R)/(N/R)+1);return x*m[:,None]
def rms(x):return np.sqrt((x**2).mean())
def claps(N,when,gain):
    x=np.zeros((N,2))
    for t in when:
        n=int(.030*R);k=np.arange(n)/R;b=rg.normal(size=n)*np.exp(-k/U(.003,.008));fr=U(900,2100);b=S.sosfilt(S.butter(2,[fr*.7,min(fr*1.6,9000)],'band',fs=R,output='sos'),b);i=int(t*R);p=U(-.9,.9);g=U(.3,1)*gain
        idx=(i+np.arange(n))%N;x[idx,0]+=b*g*np.sqrt((1-p)/2);x[idx,1]+=b*g*np.sqrt((1+p)/2)
    return x
def whistles(N,when,gain):
    x=np.zeros((N,2))
    for t in when:
        d=U(.25,.8);n=int(d*R);k=np.arange(n)/n;f=U(1700,2900)*(1+.22*np.sin(np.pi*k*U(.7,1.6))+.012*np.sin(k*d*2*np.pi*18));y=np.sin(2*np.pi*np.cumsum(f)/R)*np.sin(np.pi*k)**.5*gain*U(.4,1);p=U(-.9,.9);i=(int(t*R)+np.arange(n))%N;x[i,0]+=y*np.sqrt((1-p)/2);x[i,1]+=y*np.sqrt((1+p)/2)
    return x
def save(name,x,peak=.89,kb=96,loop=False,mono=False):
    if loop:e=int(.2*R);x=np.concatenate([x[-e:],x,x[:int(.3*R)]])
    x=x/abs(x).max()*peak
    if mono:x=x.mean(1) if x.ndim>1 else x
    W.write(name+'.wav',R,(x*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i',name+'.wav','-b:a','%dk'%kb,name+'.mp3'],check=True)
    print(name,round(len(x)/R,2),'s rms',round(20*np.log10(rms(x)),1))
def roarvoices(N,density,first,scale=1,span=11):# they all start within a fifth of a second, and one after the other they stop
    rows=[]
    for i in range(first):
        f=person()*U(1.7,2.5);f=min(f,560);rows.append((max(0,rg.gamma(2.2,.055)),U(1.2,4.4),f,U(.05,.28),U(.05,.3),U(.3,1)*scale,U(-1,1),U(.55,.95),U(.04,.12),0,*[(0,0),(2,0),(3,0),(3,2),(4,0)][rg.integers(5)],U(.4,2.6)))
    t=.6
    while t<span:
        t+=rg.exponential(1/(density*np.exp(-t/3.6)));f=min(person()*U(1.5,2.4),560);rows.append((t,U(.5,2.6),f,U(0,.3),U(0,.25),U(.25,1)*scale,U(-1,1),U(.6,1),U(.05,.14),0 if rg.random()<.8 else U(2,4),*[(0,0),(2,0),(3,0),(3,2),(4,1)][rg.integers(5)],U(.4,2.6)))
    return rows
if __name__=='__main__':
    # 1 the murmur: many people talking, a loop
    T=26;N=T*R;rows=[]
    for i in range(620):f=person()*U(.95,1.35);rows.append((U(0,T),U(.8,3.2),f,U(-.05,.15),U(0,.2),U(.15,1)**1.6,U(-1,1),U(.9,1.3),.08,U(2.6,5.2),rg.integers(5),rg.integers(5),U(.6,3)))
    for i in range(16):rows.append((U(0,T),U(.5,1.1),person()*U(1.6,2.1),.2,.2,U(.5,.8),U(-1,1),.8,.06,0,3,0,U(1.5,3)))# somebody calls
    v=voices(rows,N,1);v/=rms(v);x=stadium(v+.16*match(air(N,1),[-14,-9,-5,-4,-8,-15,-24,-36])/1+claps(N,U(0,T,150),.8)+whistles(N,U(0,T,2),.1),1,.68)
    x=match(x,[-23,-12,-7.5,-2.8,-7,-16,-26,-38]);save('crowd',x,.7,80,True);print(rms(x))
    # 2 the rise as he runs in: one long open sound, a loop; the game makes it louder and higher
    T=10;N=T*R;rows=[]
    for i in range(520):f=min(person()*U(1.45,2.1),520);rows.append((U(0,T),U(1.6,4.5),f,U(0,.10),U(0,.06),U(.3,1),U(-1,1),U(.75,1.1),U(.2,.5),0,*[(1,1),(1,4),(4,0),(4,4)][rg.integers(4)],U(.5,2.6)))
    v=voices(rows,N,1);v/=rms(v);x=stadium(v+.2*match(air(N,1),[-30,-22,-14,-2,-6,-15,-24,-40])+claps(N,U(0,T,260),.9)+whistles(N,U(0,T,2),.12),1,.7)
    save('rise',match(x,[-34,-24,-15,-1.6,-6.2,-16.5,-26,-42]),.8,80,True)
    # 3 the eruption
    T=13;N=T*R;t=np.arange(N)/R
    v=voices(roarvoices(N,210,560),N);v/=rms(v[:3*R]);cl=claps(N,np.concatenate([rg.uniform(.35,4,1100),4+rg.exponential(3,900)]).clip(0,T-.1),1.0);wh=whistles(N,np.concatenate([U(.4,5,11),U(5,9,2)]),.2)
    e=np.minimum(1,(t/.17))**1.5*10**(-np.maximum(0,t-1.5)*1.25/20)
    x=stadium(v*1.0+(air(N,0)*e[:,None])*0+.26*match(air(N,0),[-22,-20,-12,-2.5,-5,-13,-20,-34])*e[:,None]+cl+wh,0,.62)
    x=match(x,[-22,-20,-13.5,-2.4,-5.2,-13.5,-21,-35])
    # the measured curve of loudness: up 18 dB in a fifth of a second, full for 1.5 s, then slowly down
    n=int(.25*R);k=np.sqrt(S.fftconvolve((x**2).mean(1),np.ones(n)/n,'same')+1e-12);want=10**((-np.maximum(0,t-1.7)*1.45)/20)*np.minimum(1,t/.22)**1.4;g=np.clip(want/k,0,40/ k.max());g=S.sosfiltfilt(S.butter(1,3,'low',fs=R,output='sos'),g);x=x*g[:,None];x*=np.minimum(1,(T-t)/2)[:,None]
    save('roar',np.tanh(x/abs(x).max()*1.9),.92,112)
    # 4 so close: a long low "oooh" that sinks
    T=3.4;N=int(T*R);rows=[]
    for i in range(420):f=min(person()*U(1.35,1.9),430);rows.append((rg.gamma(2.2,.07),U(.7,1.9),f,U(.08,.22),U(.25,.5),U(.3,1),U(-1,1),U(.8,1.15),U(.07,.16),0,*[(1,1),(4,1),(1,1),(0,1)][rg.integers(4)],U(.5,2.6)))
    v=voices(rows,N);v/=rms(v[:R]);t=np.arange(N)/R;e=np.minimum(1,t/.2)*np.exp(-np.maximum(0,t-.8)*1.5);x=stadium(v+.12*match(air(N,0),[-26,-16,-7,-2.5,-8,-18,-28,-40])*e[:,None],0,.62)*np.minimum(1,(T-t)/.8)[:,None]
    save('oooh',match(x,[-28,-17,-7,-2.4,-8.5,-18,-28,-40]),.8,80)
