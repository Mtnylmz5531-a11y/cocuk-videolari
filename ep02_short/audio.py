# python3 ep02_short/audio.py ep02_short : laboratory clock, mallets in E minor, 100 bpm; opens to G major when the crack heals
import sys;sys.path.insert(0,'lib')
from short_audio import *
import short_audio as A
B=60/100;CH=[[40,47,52,55],[36,43,52,55],[45,52,57,60],[47,54,57,63]];HE=[[43,50,55,59],[38,45,54,57],[40,47,55,59],[36,43,52,55]]
heal=st[6]+1.9;nb=int(TOT/(B*4))+1
for b in range(nb):
    t0=b*B*4;h=t0>heal-.6;c=(HE if h else CH)[b%4];v=1 if b else .8
    for j,m in enumerate(c[:3]):
        x,y=pad(m,B*4+1,.022*(1.3 if j==0 else .8));addat(x,t0,1,.6);addat(y,t0,.6,1)
    for k in range(16):
        pan(tick(.014 if k%4 else .026,3400 if k%2 else 2600),t0+k*B/4,.3+.4*(k%2))
    for k,j in ([(0,0),(3,2),(6,3),(8,1),(11,3),(14,2)] if not h else [(0,0),(2,1),(4,2),(6,3),(8,2),(10,3),(12,1),(14,3)]):
        pan(mallet(c[j]+24-(12 if j==0 else 0),.05*v),t0+k*B/4,.25+.5*(j/3))
    for k in (0,10) if not h else (0,6,8,14):pan(drum(.085 if k%8==0 else .05),t0+k*B/4)
t=[x[0] for x in TL]
hit(.34,.42);knock(.36,.2,140);knock(.42,.14,310);fx(noise(.5,900,7000)*np.exp(-np.arange(int(.5*SR))/SR*14)*.14,.35)
bed(t[1]+.1,t[3],'sea',.022)
for i in range(14):drip(t[2]+.15*i+.1*(i%3),.03,700+90*(i%5),-.5)
for x in t[1:]:whoosh(x,.6,.035)
for i in(3,6,9,11,13):hit(t[i]+.05,.24)
bed(t[9],t[10],'sea',.03);rumble(t[9]+1.6,2,.05)
for q in range(7):knock(t[10]+.6+q*.27,.08,150+30*(q%3))
rumble(t[10]+.5,2,.08);splash(t[11]+.1,.06);bed(t[11],t[13],'under',.05)
for i in range(16):pan(mallet(79+[0,4,7,11,12,16][i%6],.018),t[12]+.1+i*.12,(i%5)/4)
for i in range(6):drip(t[13]+.1+i*(.16+.06*i),.05*(1-i/7),900)
A.finish()
