import numpy as np,scipy.signal as S,scipy.io.wavfile as W
R=44100;rg=np.random.default_rng(5)
def modes(n,ms):# struck wood: (pitch, loudness, seconds to die)
    t=np.arange(n)/R;return sum(a*np.sin(2*np.pi*f*t*(1+.004*np.exp(-t/.01))+p)*np.exp(-t/d) for f,a,d,p in((*m,rg.uniform(0,.6)) for m in ms))
def tick(n,lo,hi,d,g):x=rg.normal(size=n)*np.exp(-np.arange(n)/R/d);return g*S.sosfilt(S.butter(2,[lo,hi],'band',fs=R,output='sos'),x)
def put(o,x,t,g=1):i=int(t*R);m=min(len(x),len(o)-i);o[i:i+m]+=x[:m]*g
def room(x,g,d,cut):n=int(.45*R);ir=rg.normal(size=n)*np.exp(-np.arange(n)/R/d);ir[:int(.006*R)]=0;ir=S.sosfilt(S.butter(2,cut,'low',fs=R,output='sos'),ir);ir/=np.sqrt((ir**2).sum());return x+g*S.fftconvolve(x,ir)[:len(x)]
def save(n,x,p=.93):x=np.tanh(x/abs(x).max()*1.5);x=x/abs(x).max()*p;f=int(.01*R);x[-f:]*=np.linspace(1,0,f);W.write(n+'.wav',R,(x*32767).astype(np.int16));print(n,len(x)/R)
n=int(.34*R);o=np.zeros(n)# willow, out of the middle: one dry crack, deep in the body, gone in 30 ms
put(o,modes(n,[(1180,1.0,.0085),(1320,.85,.007),(2190,.40,.0045),(3950,.28,.003),(640,.40,.010),(372,.26,.012),(168,.22,.014)])+tick(n,900,9000,.0009,2.4),.003);save('crack',room(o,.12,.05,4200))
