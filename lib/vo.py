"""python3 lib/vo.py EP [speed]   EP/script.json = [[english, pause_s], ...]   EP/ph.txt = one phoneme line per script line
Writes EP/vo/NN.wav, EP/dur.json, EP/cap.json (caption chunks), EP/data.js (window.SD, window.CAP). LEAD = .12 s."""
import json,os,sys,numpy as np,onnxruntime as ort
from scipy.io import wavfile
E=sys.argv[1];SP=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
V=json.load(open('/tmp/k/tokenizer.json'))['model']['vocab'];S=json.load(open(E+'/script.json'));P=open(E+'/ph.txt').read().strip().split('\n')
assert len(S)==len(P),(len(S),len(P));bad={c for l in P for c in l if c not in V};assert not bad,bad
for i,(s,l) in enumerate(zip(S,P)):assert len(s[0].split())==len(l.split()),(i,s[0],l)
o=ort.SessionOptions();o.intra_op_num_threads=2;R=ort.InferenceSession('/tmp/k/model.onnx',o);N=[i.name for i in R.get_inputs()];v=np.fromfile('/tmp/k/am_michael.bin',np.float32).reshape(-1,1,256)
os.makedirs(E+'/vo',exist_ok=True);D=[];C=[];a=.12
for i,l in enumerate(P):
    ids=[V[c] for c in l];x=R.run(None,dict(zip(N,[np.array([[0]+ids+[0]],np.int64),v[len(ids)],np.array([SP],np.float32)])))[0].ravel()
    e=np.sqrt(np.convolve(x**2,np.ones(240)/240,'same'));k=np.where(e>.004)[0];x=np.clip(x[max(0,k[0]-480):k[-1]+1400],-1,1);wavfile.write(f'{E}/vo/{i:02d}.wav',24000,(x*32767).astype(np.int16));d=len(x)/24000;D.append([d,S[i][1]])
    w=S[i][0].split();pw=l.split();L=[len(q.replace('ˈ','').replace('ˌ',''))+(6 if q[-1] in '.?' and j<len(pw)-1 else 3 if q[-1]==',' else 0) for j,q in enumerate(pw)];tot=sum(L);t=s=a;cur=[]
    for j,y in enumerate(w):
        cur.append(y);t+=L[j]/tot*d
        if len(cur)>=3 or y[-1] in '.?,' or len(' '.join(cur))>13:C.append([round(s,3),round(t,3),' '.join(cur)]);cur=[];s=t
    if cur:C.append([round(s,3),round(t,3),' '.join(cur)])
    a+=d+S[i][1]
json.dump(D,open(E+'/dur.json','w'));json.dump(C,open(E+'/cap.json','w'));open(E+'/data.js','w').write('window.SD='+json.dumps(D)+';window.CAP='+json.dumps(C));print('total',round(a,2),'s');print([round(d[0],2) for d in D])
