import json,numpy as np,subprocess
from scipy.io import wavfile
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;rng=np.random.default_rng(7)
S=json.load(open('script.json'));D=json.load(open('dur.json'))
st=[];a=.6
for d,p in D: st.append(a);a+=d+p
TOT=a+.8;N=int(TOT*SR)+1
def bp(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
# ---- voice
vo=np.zeros(N);VD=[]
for i,t in enumerate(st):
    _,x=wavfile.read(f'kvo/am_michael/{i:02d}.wav');x=resample_poly(x/32768.,2,1);VD.append(len(x)/SR);k=int(t*SR);vo[k:k+len(x)]+=x
vo=bp(vo,70);vo=vo+.12*bp(vo,None,200)+.12*bp(vo,2500,6000)
env=np.sqrt(np.maximum(bp(vo**2,None,12,1),1e-9));g=np.minimum(1,(.13/np.maximum(env,1e-4))**.35);vo=vo*g;vo/=np.abs(vo).max()
n=int(.4*SR);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*15);ir=bp(ir,300,5000);ir/=np.sqrt((ir**2).sum());vo=vo+.035*fftconvolve(vo,ir)[:N]
vo=vo/np.sqrt((vo[np.abs(vo)>.02]**2).mean())*.13
# ---- music: slow minor progression, original
L=np.zeros(N);R=np.zeros(N)
def addat(x,t,gl=1,gr=1):
    k=int(t*SR);
    if k>=N:return
    x=x[:N-k];L[k:k+len(x)]+=x*gl;R[k:k+len(x)]+=x*gr
def line(i):return st[i]
SEC=[(0,6,'dark',.9),(7,13,'hope',.8),(14,18,'mys',.8),(19,29,'drive',1.),(30,32,'hope',1.05),(33,43,'dark',.95),(44,47,'drive',1.1),(48,50,'mys',.9),(51,52,'hope',1.)]
CH={'dark':[[38,45,53,57],[34,41,50,53],[36,43,51,55],[33,45,49,52]],'mys':[[38,45,52,57],[41,48,55,57],[36,43,52,55],[43,50,53,58]],'hope':[[41,48,57,60],[36,43,55,60],[43,50,58,62],[38,45,57,62]],'drive':[[38,45,57,62],[38,46,58,62],[41,48,57,60],[36,43,55,64]]}
f=lambda m:440*2**((m-69)/12)
BT=60/84
def pad(m,T,amp):
    t=np.arange(int(T*SR))/SR;x=np.zeros_like(t);y=np.zeros_like(t)
    for h in range(1,9):
        for dt,o in((-.0025,x),(.0025,y),(0,x)):o+=np.sin(2*np.pi*f(m)*(1+dt)*h*t+rng.uniform(0,6.28))/h**1.7
    e=np.minimum(1,t/1.1)*np.minimum(1,(T-t)/1.3);lf=.85+.15*np.sin(t*.9+m);return x*e*amp*lf,y*e*amp*lf
def pluck(m,amp,T=2.4):
    t=np.arange(int(T*SR))/SR;x=sum(np.sin(2*np.pi*f(m)*h*(1+.0004*h*h)*t)*np.exp(-t*(1.6+.9*h))/h**1.15 for h in range(1,8));return x*np.minimum(1,t/.004)*amp
def drum(amp,f0=52,T=.9):
    t=np.arange(int(T*SR))/SR;return (np.sin(2*np.pi*(f0*t+22*(1-np.exp(-t*26))/6))*np.exp(-t*5.5)+.12*bp(rng.standard_normal(len(t)),None,400)*np.exp(-t*22))*amp
for a0,b0,mood,v in SEC:
    t0=line(a0)-.3 if a0 else 0;t1=(line(b0+1)-.3) if b0+1<len(st) else TOT
    nb=max(1,round((t1-t0)/(BT*8)));bar=(t1-t0)/nb
    for b in range(nb):
        c=CH[mood][b%4];tb=t0+b*bar
        for j,m in enumerate(c):
            x,y=pad(m,bar+1.2,.028*v*(1.25 if j==0 else .8));addat(x,tb,1,.55);addat(y,tb,.55,1)
        bt=bar/16
        pat={'dark':[(0,2),(6,3),(10,1)],'mys':[(0,1),(3,2),(6,3),(10,2)],'hope':[(0,1),(2,2),(4,3),(6,2),(8,1),(10,3),(12,2),(14,3)],'drive':[(k,[0,1,2,1,3,1,2,1][k%8]) for k in range(16)]}[mood]
        for k,j in pat:
            p=.5+.3*np.sin(k*1.7);addat(pluck(c[j]+12,.030*v*(.8+.3*rng.random())),tb+k*bt,1-p*.6,.4+p*.6)
        if mood in('drive','dark'):
            for k in([0,6,8,14] if mood=='drive' else [0,8]):addat(drum(.10*v if k%8==0 else .055*v),tb+k*bt)
        if mood=='drive':
            for k in range(0,16,2):
                h=bp(rng.standard_normal(int(.07*SR)),6000)*np.exp(-np.arange(int(.07*SR))/SR*70);addat(h*.010*v,tb+(k+1)*bt,.6,1)
n=int(2.6*SR)
def rev(x):
    ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*2.4);ir=bp(ir,200,4500);ir/=np.sqrt((ir**2).sum());return x+.32*fftconvolve(x,ir)[:N]
L,R=rev(L),rev(R)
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
T=json.load(open('tl.json'))
under={0,1,2,6,23,36-0}
for i,(s,e,l) in enumerate(T):
    if l in(0,1,4,18,36,39,42,47,50) or i==35:bed(s,e,'under',.045)
    elif l in(6,14,22,23,24,25,27,28,29,44):bed(s,e,'under',.03);bed(s,e,'sea',.008)
    elif l in(2,3,7,8,9,10,11,12,13,16,20,30,31,32,33,45,46,48) and i!=3:bed(s,e,'sea',.016 if l!=45 else .03)
    if i and i%1==0 and l not in(5,35,43,49):whoosh(s,amp=.028)
E_={l:(s,e) for s,e,l in reversed(T)}
h=lambda l,d=0:st[l]+d
hit(.05,.22);hit(h(1),.16);hit(h(3,.5),.34);rumble(h(3),2.4,.10);hit(h(4,1.9),.28)
for k in range(4):hit(h(5,.1+.3*k),.11)
rumble(h(6,.9),2.8,.10);hit(h(7),.2);hit(h(14),.12);hit(h(18,1.3),.3)
for k in range(9):knock(h(21,.28*k+.1),.05,90)
for k in range(3):hit(h(23,.5*k),.13)
for k in range(11):knock(h(24,.3+k*.37),.07,180+rng.integers(0,60))
for k in range(5):splash(h(25,.5+k*.9),.03)
for k in range(8):knock(h(26,.2+k*.42),.05,230)
splash(h(27,1.3),.05);splash(h(29,.1),.11);rumble(h(29,.2),2.2,.06);hit(h(29,1.6),.32)
hit(h(31,1.3),.16);hit(h(33,1.9),.2)
u=np.arange(int(2.6*SR))/SR;fx(bp(np.sign(np.sin(2*np.pi*(95+12*np.sin(u*3))*u)),200,1800)*np.minimum(1,u*3)*np.minimum(1,(2.6-u)*3)*.018,h(34,.6))
for k in range(4):hit(h(35,.3*k),.12)
for l in(36,37,38):hit(h(l),.2)
knock(h(37,6.9),.16,80);hit(h(42,1.9),.24);hit(h(43,.3),.3);rumble(h(43,.6),2.6,.09);rumble(h(44,1.6),5.6,.17)
m=int(5.6*SR);w=noise(5.6,40,1600)*np.linspace(0,1,m)**2;fx(w*.07,h(45));
for k,d in enumerate((2.1,3.3,4.7,6.3)):hit(h(49,d),.15 if k<3 else .28)
hit(h(51),.16);hit(h(52,2.4),.3)
# ---- duck + mix
e=np.sqrt(np.maximum(sosfilt(butter(1,2.2,'lp',fs=SR,output='sos'),vo**2),0));duck=1-.5*np.clip(e/.06,0,1);duck=np.minimum(duck,np.roll(duck,-int(.18*SR)))
mus=.95;out=np.stack([vo+L*duck*mus+FL*(.55+.45*duck),vo+R*duck*mus+FR*(.55+.45*duck)],1)
fade=np.ones(N);k=int(1.2*SR);fade[-k:]=np.linspace(1,0,k);out*=fade[:,None]
mb=np.stack([L*duck+FL,R*duck+FR],1);rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);sp=np.abs(vo)>.02
print('voice dB',rms(vo[sp]),'bed under voice dB',rms(mb[sp]),'bed elsewhere',rms(mb[~sp]))
out=np.tanh(out*1.1);wavfile.write('mix2.wav',SR,(out/np.abs(out).max()*.95*32767).astype(np.int16))
def tc(t):return '%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
import textwrap
for c,name in((0,'en'),(2,'tr')):
    with open(f'sub2_{name}.srt','w') as fo:
        k=1
        for i,row in enumerate(S):
            w=textwrap.wrap(row[c],42);gs=['\n'.join(w[j:j+2]) for j in range(0,len(w),2)];tot=sum(map(len,gs));t=st[i]
            for g_ in gs:
                d=VD[i]*len(g_)/tot;fo.write(f'{k}\n{tc(t)} --> {tc(t+d)}\n{g_}\n\n');k+=1;t+=d

gp=[round(st[i+1]-st[i]-VD[i],2) for i in range(len(st)-1)];print('gaps max',max(gp),'mean',sum(gp)/len(gp),sorted(range(len(gp)),key=lambda i:-gp[i])[:5])
