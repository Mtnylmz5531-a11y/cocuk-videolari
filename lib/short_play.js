// Player for tall Shorts. Set window.BEATS=[[line,frac,(t,T)=>overlay|void,headline,colour],...] before loading this file. Needs data.js (SD, CAP), engine_v.js, scenes.js.
const LS=[];{let a=.12;for(const[d,p]of SD){LS.push(a);a+=d+p}LS.push(a)}
const TLS=BEATS.map((b,i)=>({s:i?LS[b[0]]-(b[1]?0:.08)+b[1]*(LS[b[0]+1]-LS[b[0]]):0,b}));TLS.forEach((s,i)=>s.e=i<TLS.length-1?TLS[i+1].s:LS[LS.length-1]);
window.TLX=TLS.map(s=>[s.s,s.e]);
const g1=cx.createLinearGradient(0,0,0,H);g1.addColorStop(0,'rgba(0,8,24,.62)');g1.addColorStop(.26,'rgba(0,8,24,0)');g1.addColorStop(.55,'rgba(0,8,24,0)');g1.addColorStop(.8,'rgba(0,8,24,.35)');g1.addColorStop(1,'rgba(0,8,24,.55)');
function fit(s,max,size){cx.font=size+'px Anton';const w=cx.measureText(s).width;return w>max?size*max/w:size}
function out1(s,x,y,size,c,a=1,lw=.13){cx.save();cx.globalAlpha=clamp(a);cx.font=size+'px Anton';cx.textAlign='center';cx.lineJoin='round';cx.strokeStyle='#071226';cx.lineWidth=size*lw;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y);cx.restore()}
const tag=(s,p,size=54,c='#fff',a=1)=>{const[x,y]=proj(p);out1(s,x,y,size,c,a,.16)};
window.frame=async(T,q=.92)=>{const s=TLS.find(s=>T<s.e)||TLS[TLS.length-1],t=T-s.s,[,,fn,hd,col]=s.b;const ov=fn(t,s.e-s.s,T);draw(T);cx.globalAlpha=1;cx.drawImage(gc,0,0,W,H);cx.fillStyle=g1;cx.fillRect(0,0,W,H);if(ov)ov();
 const words=hd.split('|'),k=s.b===BEATS[0]?1:eo((t+.05)/.25),sz=Math.min(...words.map(w=>fit(w,900,words.length>1?136:190)));words.forEach((w,j)=>out1(w,W/2,(words.length>1?320:390)+j*sz*1.14,sz*(.85+.15*k),col||'#fff',k));
 const c=CAP.find(c=>T>=c[0]-.03&&T<c[1]-.03);if(c){const p=eo((T-c[0]+.05)/.12),str=c[2].toUpperCase().replace(/[.,]$/,''),fs=fit(str,820,112);out1(str,W/2-10,1390,fs*(.9+.1*p),'#fff',1,.16)}
 const b=await new Promise(r=>out.toBlob(r,'image/jpeg',q));const a=new Uint8Array(await b.arrayBuffer());let u='';for(let i=0;i<a.length;i+=32768)u+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(u)};
