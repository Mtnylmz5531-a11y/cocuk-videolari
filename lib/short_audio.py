"""Shared sound kit for Shorts: ep01 voice processing, instruments, effects, ducking, mix. Run: python3 epNN_short/audio.py epNN_short
Write the music and the effect list fresh for every episode."""
import json,sys,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;E=sys.argv[1];rng=np.random.default_rng(sum(map(ord,E)))
S=json.load(open(E+'/script.json'));D=json.load(open(E+'/dur.json'))
st=[];a=.12
for d,p in D: st.append(a);a+=d+p
TOT=a;N=int(TOT*SR)+1
def bp(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
# ---- voice
vo=np.zeros(N);VD=[]
for i,t in enumerate(st):
    _,x=wavfile.read(f'{E}/vo/{i:02d}.wav');x=resample_poly(x/32768.,2,1);VD.append(len(x)/SR);k=int(t*SR);vo[k:k+len(x)]+=x
vo=bp(vo,70);vo=vo+.12*bp(vo,None,200)+.12*bp(vo,2500,6000)
env=np.sqrt(np.maximum(bp(vo**2,None,12,1),1e-9));g=np.minimum(1,(.13/np.maximum(env,1e-4))**.35);vo=vo*g;vo/=np.abs(vo).max()
n=int(.4*SR);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*15);ir=bp(ir,300,5000);ir/=np.sqrt((ir**2).sum());vo=vo+.035*fftconvolve(vo,ir)[:N]
vo=vo/np.sqrt((vo[np.abs(vo)>.02]**2).mean())*.13
# ---- instruments
L=np.zeros(N);R=np.zeros(N)
def addat(x,t,gl=1,gr=1):
    k=int(t*SR)
    if k<0:x=x[-k:];k=0
    if k>=N:return
    x=x[:N-k];L[k:k+len(x)]+=x*gl;R[k:k+len(x)]+=x*gr
f=lambda m:440*2**((m-69)/12)
def pan(x,t,p=.5):addat(x,t,np.cos(p*np.pi/2)*1.3,np.sin(p*np.pi/2)*1.3)
def pad(m,T,amp,bright=1.7):
    t=np.arange(int(T*SR))/SR;x=np.zeros_like(t);y=np.zeros_like(t)
    for h in range(1,9):
        for dt,o in((-.0025,x),(.0025,y),(0,x)):o+=np.sin(2*np.pi*f(m)*(1+dt)*h*t+rng.uniform(0,6.28))/h**bright
    e=np.minimum(1,t/.9)*np.minimum(1,(T-t)/1.1);return x*e*amp,y*e*amp
def pluck(m,amp,T=2.4):
    t=np.arange(int(T*SR))/SR;x=sum(np.sin(2*np.pi*f(m)*h*(1+.0004*h*h)*t)*np.exp(-t*(1.6+.9*h))/h**1.15 for h in range(1,8));return x*np.minimum(1,t/.004)*amp
def mallet(m,amp,T=1.1):
    t=np.arange(int(T*SR))/SR;return (np.sin(2*np.pi*f(m)*t)*np.exp(-t*5)+.35*np.sin(2*np.pi*f(m)*3.93*t)*np.exp(-t*16)+.12*np.sin(2*np.pi*f(m)*9.2*t)*np.exp(-t*40))*np.minimum(1,t/.002)*amp
def drum(amp,f0=52,T=.9):
    t=np.arange(int(T*SR))/SR;return (np.sin(2*np.pi*(f0*t+22*(1-np.exp(-t*26))/6))*np.exp(-t*5.5)+.12*bp(rng.standard_normal(len(t)),None,400)*np.exp(-t*22))*amp
def tick(amp,fr=3200):
    t=np.arange(int(.05*SR))/SR;return np.sin(2*np.pi*fr*t)*np.exp(-t*140)*amp
# ---- effects
FL=np.zeros(N);FR=np.zeros(N)
def fx(x,t,pan=0):
    k=max(0,int(t*SR));x=x[:max(0,N-k)];FL[k:k+len(x)]+=x*(1-max(0,pan));FR[k:k+len(x)]+=x*(1+min(0,pan))
def noise(T,lo,hi):return bp(rng.standard_normal(int(T*SR)),lo,hi)
def whoosh(t,T=.9,amp=.05):
    m=int(T*SR);e=np.sin(np.linspace(0,np.pi,m))**2.2;fx(noise(T,300,2600)*e*amp,t-T*.55)
def hit(t,amp=.3):fx(drum(amp,44,1.6),t);fx(noise(1.2,None,900)*np.exp(-np.arange(int(1.2*SR))/SR*6)*amp*.25,t)
def rumble(t,T,amp=.12):
    m=int(T*SR);e=np.minimum(1,np.linspace(0,4,m))*np.minimum(1,np.linspace(4,0,m));fx(noise(T,22,110)*e*amp*3,t);fx(noise(T,100,500)*e*amp*.3,t)
def splash(t,amp=.06):
    m=int(1.6*SR);e=np.exp(-np.arange(m)/SR*3.2)*np.minimum(1,np.arange(m)/SR*40);fx(noise(1.6,500,7000)*e*amp,t)
def knock(t,amp=.1,f0=210):
    u=np.arange(int(.22*SR))/SR;fx((np.sin(2*np.pi*f0*u)+.5*np.sin(2*np.pi*f0*2.4*u))*np.exp(-u*32)*amp,t)
def bed(t0,t1,kind,amp):
    T=t1-t0;m=int(T*SR);u=np.arange(m)/SR;e=np.minimum(1,u/.35)*np.minimum(1,(T-u)/.35)
    for s in(0,1):
        x=noise(T,60,420)*.9+noise(T,400,900)*.1 if kind=='under' else noise(T,250,3200)*(.35+.65*(.5+.5*np.sin(u*.95+s))**2)
        x=x[:m]*e*amp;k=int(t0*SR);(FL if s==0 else FR)[k:k+m]+=x[:N-k]
def drip(t,amp=.06,f0=900,p=0):
    u=np.arange(int(.16*SR))/SR;fx(np.sin(2*np.pi*(f0*u+2600*u*u))*np.exp(-u*30)*np.minimum(1,u/.003)*amp,t,p)
TL=json.load(open(E+'/tl.json'))
def finish(mus=.95):
    global L,R
    n=int(2.2*SR);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*2.6);ir=bp(ir,200,4500);ir/=np.sqrt((ir**2).sum());L=L+.28*fftconvolve(L,ir)[:N];R=R+.28*fftconvolve(R,np.roll(ir,311))[:N]
    # ---- duck + mix
    e=np.sqrt(np.maximum(sosfilt(butter(1,2.2,'lp',fs=SR,output='sos'),vo**2),0));duck=1-.5*np.clip(e/.06,0,1);duck=np.minimum(duck,np.roll(duck,-int(.18*SR)))
    out=np.stack([vo+L*duck*mus+FL*(.55+.45*duck),vo+R*duck*mus+FR*(.55+.45*duck)],1)
    fade=np.ones(N);k=int(.12*SR);fade[-k:]=np.linspace(1,0,k);out*=fade[:,None]
    mb=np.stack([L*duck+FL,R*duck+FR],1);rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);sp=np.abs(vo)>.02
    print('voice dB',rms(vo[sp]),'bed under voice dB',rms(mb[sp]),'bed elsewhere',rms(mb[~sp]))
    out=np.tanh(out*1.1);wavfile.write(E+'/mix.wav',SR,(out/np.abs(out).max()*.95*32767).astype(np.int16))
