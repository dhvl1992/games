"""The shout "Howzat!", made by code: no recording is used. Each man is a row of harmonics shaped by the mouth (formants).
python3 appeal.py <assets/sounds>   ->  howzat.mp3 (the whole side), howzat1.mp3 (bowler and keeper only)"""
import sys,subprocess,numpy as np,scipy.signal as S,scipy.io.wavfile as W
R=44100;rg=np.random.default_rng(11);out=sys.argv[1]
smooth=lambda n,hz:S.sosfiltfilt(S.butter(2,hz,fs=R,output='sos'),rg.normal(size=n))
unit=lambda x:x/abs(x).max()
def man(f0,long,size=1.,rough=1.):
    # word: h | a - u (how) | z | a........ (zat) | t       moments in seconds
    a,z,v,e=.06,.27,.345,.345+long;n=int((e+.12)*R);t=np.arange(n)/R;at=lambda *p:np.interp(t,*zip(*p))
    F=[at((0,760),(a+.05,860),(z,520),(v,500),(v+.07,1010),(e,930)),at((0,1300),(a+.05,1330),(z,950),(v,1350),(v+.07,1690),(e,1600)),np.full(n,2650.),np.full(n,3600.)]
    B=[130,150,230,330];G=[1,.95,.30,.15]
    pitch=f0*at((0,.80),(a+.08,.92),(z,.88),(v+.12,1.0),(v+long*.55,1.03),(e-.12,.95),(e,.80))
    pitch=pitch*(1+.010*unit(smooth(n,7))+.012*rough*unit(smooth(n,45)));ph=2*np.pi*np.cumsum(pitch)/R
    y=np.zeros(n)
    for k in range(1,int(7000/f0)):
        f=k*pitch;y+=sum(g/np.sqrt(1+((f-Fi*size)/b)**2) for g,Fi,b in zip(G,F,B))*k**-.40*np.sin(ph*k+rg.uniform(0,6.28))
    y=unit(y)*(1+.30*rough*unit(smooth(n,70)))
    breath=S.sosfilt(S.butter(2,[900,4200],'band',fs=R,output='sos'),rg.normal(size=n))
    hiss=S.sosfilt(S.butter(2,[4200,8500],'band',fs=R,output='sos'),rg.normal(size=n))
    loud=at((0,0),(a*.7,.05),(a+.05,.75),(z-.02,.62),(z+.02,.22),(v-.01,.25),(v+.06,1),(e-.15,.9),(e-.02,.45),(e,0),(e+.12,0))
    y=y*loud+unit(breath)*(.05*loud+.12*at((0,0),(.03,1),(a+.02,0)))+unit(hiss)*(.16*at((z-.01,0),(z+.02,1),(v-.01,1),(v+.02,0))+.10*at((e-.005,0),(e+.012,1),(e+.05,0)))
    return np.tanh(y*1.5)
def side(men,name,length):
    o=np.zeros(int(length*R))
    for f0,long,size,rough,when,g in men:
        x=man(f0,long,size,rough)*g;i=int(when*R);x=x[:len(o)-i];o[i:i+len(x)]+=x
    # open ground: a little air, one soft echo from the far stand
    n=int(.5*R);air=rg.normal(size=n)*np.exp(-np.arange(n)/R/.11);air[:int(.012*R)]=0;air=S.sosfilt(S.butter(2,[300,3200],'band',fs=R,output='sos'),air);air/=np.sqrt((air**2).sum())
    o=o+.30*S.fftconvolve(o,air)[:len(o)];d=int(.21*R);o[d:]+=.10*S.sosfilt(S.butter(2,1500,fs=R,output='sos'),o[:-d])
    o=S.sosfilt(S.butter(2,[240,7500],'band',fs=R,output='sos'),o);f=int(.25*R);o[-f:]*=np.linspace(1,0,f);o=unit(o)*.9
    W.write('/tmp/_h.wav',R,(o*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_h.wav','-ac','1','-b:a','80k',out+'/'+name+'.mp3'],check=True)
    print(name,round(len(o)/R,2),'s',round(10*np.log10((o**2).mean()),1),'dB')
#      pitch, held, size of the head, roughness, starts at, loudness
side([(415,1.15,1.00,1.3,0,1),(452,1.25,1.04,.8,.07,.75),(368,1.00,.97,1.2,.12,.60),(436,.95,1.06,1.0,.17,.45),(338,1.10,.94,1.4,.20,.45),(395,.85,1.02,1.0,.27,.35)],'howzat',2.4)
side([(408,.62,1.00,1.2,0,1),(446,.55,1.04,.8,.10,.55)],'howzat1',1.6)
