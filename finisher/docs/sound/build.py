"""Cuts the free recordings named in CREDITS.md into the files the game plays.
python3 build.py <crowd folder> <lavender-cc0-sounds folder> <assets/sounds>"""
import sys,subprocess,numpy as np,scipy.signal as S,scipy.io.wavfile as W
R=44100;crowd,lib,out=sys.argv[1:4]
def load(p,ch=1):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    return x.reshape(-1,ch) if ch>1 else x
def wav(n,x,peak):x=x/abs(x).max()*peak;f=int(.012*R);x[-f:]*=np.linspace(1,0,f);W.write(out+'/'+n+'.wav',R,(x*32767).astype(np.int16))
def mp3(n,x,peak=.9,kb=80):
    x=x/abs(x).max()*peak;W.write('/tmp/_s.wav',R,(x*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_s.wav','-b:a','%dk'%kb,out+'/'+n+'.mp3'],check=True);print(n,round(len(x)/R,2),'s',round(10*np.log10((x**2).mean()),1),'dB')
def loop(n,src,T):# the end melts into the start, then a little extra at both ends so that the join is never heard
    x=load(crowd+'/'+src,2);x=x[int(.4*R):];N=int(T*R);F=int(1.5*R);y=x[:N].copy();k=np.linspace(0,1,F)[:,None];y[:F]=y[:F]*np.sqrt(k)+x[N:N+F]*np.sqrt(1-k);mp3(n,np.concatenate([y[-int(.2*R):],y,y[:int(.3*R)]]))
def cut(n,src,a,fade,peak=.9):x=load(crowd+'/'+src,2)[int(a*R):];f=int(fade*R);x[:f]*=np.linspace(0,1,f)[:,None]**.7;mp3(n,x,peak)
def start(x):
    e=np.convolve(x**2,np.ones(88)/88,'same');return x[max(0,int(np.argmax(e>e.max()*.04))-60):]
def piece(p,speed):x=start(load(lib+'/'+p));x=S.resample(x,int(len(x)/speed));return x/abs(x).max()
if __name__=='__main__':
    loop('crowd','murmur.mp3',20);loop('rise','buzz.mp3',16)
    cut('roar','roar.mp3',1.35,.12);cut('cheer','cheer.mp3',1.0,.12);cut('oooh','groan.mp3',0,.02)
    # Bowled: the ball on wood, a stump goes over, the bails come down
    w='100-CC0-wood-metal-SFX/';o=np.zeros(int(1.15*R))
    for p,v,t,g in((w+'wood_hit_07.ogg',1.2,0,1),('100-cc0-sfx-2/sfx100v2_wood_01.ogg',.85,.001,.75),(w+'wood_falling_03.ogg',1.05,.105,.42),('75-cc0-breaking-falling-hit-sfx/bfh1_wood_falling_02.ogg',1.0,.23,.24),(w+'wood_falling_05.ogg',1.1,.47,.13)):
        x=piece(p,v)*g;i=int(t*R);x=x[:len(o)-i];o[i:i+len(x)]+=x
    wav('stumps',o,.95)
    # The bowler's boots on grass, five different ones
    for i in range(5):
        x=start(load(lib+'/kenney_impactsounds/Audio/footstep_grass_00%d.ogg'%i))[:int(.26*R)];wav('step%d'%i,S.sosfilt(S.butter(2,130,'high',fs=R,output='sos'),x),.8)
