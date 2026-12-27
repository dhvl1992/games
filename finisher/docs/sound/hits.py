import numpy as np,scipy.signal as S,scipy.io.wavfile as W
R=44100;rg=np.random.default_rng(5)
def modes(n,ms):# struck wood: (pitch, loudness, seconds to die)
    t=np.arange(n)/R;return sum(a*np.sin(2*np.pi*f*t*(1+.004*np.exp(-t/.01))+p)*np.exp(-t/d) for f,a,d,p in((*m,rg.uniform(0,.6)) for m in ms))
def tick(n,lo,hi,d,g):x=rg.normal(size=n)*np.exp(-np.arange(n)/R/d);return g*S.sosfilt(S.butter(2,[lo,hi],'band',fs=R,output='sos'),x)
def put(o,x,t,g=1):i=int(t*R);m=min(len(x),len(o)-i);o[i:i+m]+=x[:m]*g
def room(x,g,d,cut):n=int(.45*R);ir=rg.normal(size=n)*np.exp(-np.arange(n)/R/d);ir[:int(.006*R)]=0;ir=S.sosfilt(S.butter(2,cut,'low',fs=R,output='sos'),ir);ir/=np.sqrt((ir**2).sum());return x+g*S.fftconvolve(x,ir)[:len(x)]
def save(n,x,p=.93):x=np.tanh(x/abs(x).max()*1.5);x=x/abs(x).max()*p;f=int(.01*R);x[-f:]*=np.linspace(1,0,f);W.write(n+'.wav',R,(x*32767).astype(np.int16));print(n,len(x)/R)
def stump(k,g):n=int(.35*R);return g*(modes(n,[(292*k,.32,.030),(446*k,.18,.022),(668*k,.95,.022),(866*k,.42,.018),(1228*k,1.0,.015),(1845*k,.42,.009),(2920*k,.25,.005),(3720*k,.16,.004)])+tick(n,1200,7000,.0012,1.6))
def bail(k,g):n=int(.2*R);return g*(modes(n,[(1410*k,.8,.010),(2250*k,.7,.009),(2990*k,.5,.006),(4700*k,.25,.004)])+tick(n,2500,11000,.0008,1.2))
o=np.zeros(int(1.0*R))# the ball hits, one stump goes, knocks its neighbour, bails fly and fall
put(o,stump(1,1),.004);put(o,stump(1.09,.62),.021);put(o,stump(.93,.48),.047);put(o,bail(1,.42),.031);put(o,bail(1.13,.34),.074);put(o,stump(.88,.34),.132);put(o,bail(.95,.22),.171);put(o,stump(1.03,.26),.218);put(o,bail(1.08,.16),.262);put(o,stump(.80,.14),.318);put(o,bail(1.2,.07),.392);put(o,stump(.86,.06),.47)
save('stumps',room(o,.34,.10,3500))
n=int(.34*R);o=np.zeros(n)# willow, out of the middle: one dry crack, deep in the body, gone in 30 ms
put(o,modes(n,[(1180,1.0,.0085),(1320,.85,.007),(2190,.40,.0045),(3950,.28,.003),(640,.40,.010),(372,.26,.012),(168,.22,.014)])+tick(n,900,9000,.0009,2.4),.003);save('crack',room(o,.12,.05,4200))
n=int(.22*R);o=np.zeros(n)# a spiked boot on turf: heel, sole, a little grit
t=np.arange(n)/R;put(o,1.0*np.sin(2*np.pi*(62+50*np.exp(-t/.012))*t)*np.exp(-t/.030),.003);put(o,tick(n,180,900,.014,.9),.004);put(o,tick(n,150,1400,.020,.55),.045);put(o,tick(n,1800,5200,.012,.16),.012);put(o,tick(n,2200,6000,.016,.12),.07);save('step',o,.85)
