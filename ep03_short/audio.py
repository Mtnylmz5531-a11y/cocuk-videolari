# python3 ep03_short/audio.py ep03_short : flowing lyre figure in 6/8, D mixolydian, 76 (dotted) bpm; pitch climbs with the water, then falls back
import sys;sys.path.insert(0,'lib')
from short_audio import *
import short_audio as A
B=60/76;CH=[[38,50,57,62,66],[36,48,55,60,64],[43,50,59,62,67],[38,50,57,62,69]]
nb=int(TOT/(B*2))+1;up=[0,0,0,0,0,0,2,2,3,3,5,5,7,7,7,5,2,0,0,0,0,0,0,0,0]
ks=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
for b in range(nb):
    t0=b*B*2;c=CH[b%4];oc=12 if st[4]<t0<st[6]+1 else 0
    for j,m in enumerate(c[:3]):
        x,y=pad(m,B*2+1,.018*(1.35 if j==0 else .8),1.9);addat(x,t0,1,.6);addat(y,t0,.6,1)
    seq=[1,2,3,4,3,2,1,2,4,3,4,2] if t0<st[6] else [4,3,2,3,2,1,4,3,2,3,2,1]
    for k,j in enumerate(seq):pan(pluck(c[j]+oc+(12 if j>2 else 0),.030*(1.25 if k%3==0 else .8)*(.85+.3*rng.random())),t0+k*B/6,.2+.6*(j/4))
    if t0>st[1]-.2:
        for k in(0,6):pan(drum(.07 if k==0 else .045,62,.6),t0+k*B/6)
        for k in(3,9,11):pan(tick(.016,1500),t0+k*B/6,.7)
t=[x[0] for x in TL]
bed(0,t[2],'sea',.05)
for i in range(18):drip(.2+i*.23,.022,800+70*(i%7),.3*(-1)**i)
splash(.02,.07)
for x in t[1:]:whoosh(x,.6,.035)
bed(t[3],t[4],'under',.05);knock(t[4]+.1,.12,180);rumble(t[4]+.6,1.6,.03)
for q in range(3):knock(t[4]+.9+q*.45,.09,420)
knock(t[5]+.35,.2,520)
for i,n in enumerate((5,8,12)):
    for k in range(n):pan(tick(.035,1900+60*k),t[6]+.15+i*.45+k*.07,.3+.2*i)
bed(t[7],t[9],'under',.035);splash(t[8]+.1,.05)
for i in range(14):pan(mallet(74+[0,2,4,7,9][i%5],.02),t[9]+.1+i*.07,(i%5)/4)
hit(t[10]+.05,.26);bed(t[11],t[12],'sea',.045);hit(t[12]+.05,.2)
for i in range(20):drip(t[13]+.03*i,.016,700+50*(i%9),.4*(-1)**i)
bed(t[14],TOT,'sea',.05);hit(t[14]+.05,.2)
A.finish()
