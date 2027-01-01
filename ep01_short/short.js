const view0=view;view=function(e,c,fov=42,env=DAY,focus=null,sr=60,far=6000){view0(e,c,2*Math.atan(Math.tan(fov*Math.PI/360)*ZM)*180/Math.PI,env,focus,sr,far)};let ZM=1.45;
const LS=[];{let a=.12;for(const[d,p]of SD){LS.push(a);a+=d+p}LS.push(a)}
const ix=(l,k=0)=>SH.map((s,i)=>s[0]===l?i:-1).filter(i=>i>=0)[k];
// [line, frac, shot, time offset, nominal T, zoom, headline, color]
const B=[[0,0,ix(0,0),0,5,1.25,'2,000 YEARS','#fff'],[0,.72,ix(1),0,3.4,1.5,'STILL SOLID',SAND],
[1,0,ix(2,1),0,3.6,1.5,'HEROD\'S HARBOR','#fff'],[1,.62,ix(3),.3,2.6,1.5,'IT SANK',SAND],
[2,0,ix(35),.7,2,1.85,'4 SUSPECTS','#fff'],
[3,0,ix(36),1.6,5.7,1.45,'1. LIME','#fff'],[4,0,ix(37),2.9,7.6,1.45,'2. STONE','#fff'],[5,0,ix(38),1.2,6,1.35,'3. MIX','#fff'],
[6,0,ix(43),.1,3.2,1.5,'4. ?',SAND],[6,.5,ix(44),.8,6,1.7,'THE FAULT',SAND],
[7,0,ix(44),2.6,8,1.7,'THE FAULT',SAND],[7,.5,ix(46),.2,4,1.5,'IT WENT DOWN','#fff'],
[8,0,ix(49),1.9,9,1.85,'NO MAGIC INGREDIENT','#fff'],[8,.52,ix(40),0,5,1.3,'EVERY STEP, DONE RIGHT',SAND],
[9,0,ix(50),2.4,6,1.4,'FULL VIDEO ON THE CHANNEL',SAND]];
const TLS=B.map((b,i)=>({s:i?LS[b[0]]-(b[1]?0:.08)+b[1]*(LS[b[0]+1]-LS[b[0]]):0,b}));TLS.forEach((s,i)=>s.e=i<TLS.length-1?TLS[i+1].s:LS[LS.length-1]);
window.TLX=TLS.map(s=>[s.s,s.e]);
const g1=cx.createLinearGradient(0,0,0,H);g1.addColorStop(0,'rgba(0,8,24,.62)');g1.addColorStop(.26,'rgba(0,8,24,0)');g1.addColorStop(.55,'rgba(0,8,24,0)');g1.addColorStop(.8,'rgba(0,8,24,.45)');g1.addColorStop(1,'rgba(0,8,24,.6)');
function fit(s,max,size){cx.font=size+'px Anton';const w=cx.measureText(s).width;return w>max?size*max/w:size}
function out1(s,x,y,size,c,a=1,lw=.13){cx.save();cx.globalAlpha=clamp(a);cx.font=size+'px Anton';cx.textAlign='center';cx.lineJoin='round';cx.strokeStyle='#071226';cx.lineWidth=size*lw;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y);cx.restore()}
window.frame=async(T,q=.92)=>{const s=TLS.find(s=>T<s.e)||TLS[TLS.length-1],t=T-s.s,[,,i,o,TN,z,hd,col]=s.b;ZM=z;SH[i][2](t+o,Math.max(TN,s.e-s.s+o),T);draw(T);cx.globalAlpha=1;cx.drawImage(gc,0,0,W,H);cx.fillStyle=g1;cx.fillRect(0,0,W,H);
 let words=hd.length>14?(w=>{const m=Math.ceil(w.length/2);return[w.slice(0,m).join(' '),w.slice(m).join(' ')]})(hd.split(' ')):[hd];const k=s.b===B[0]?1:eo((t+.05)/.25);let sz=Math.min(...words.map(w=>fit(w,900,words.length>1?130:190)));words.forEach((w,j)=>out1(w,W/2,(words.length>1?330:390)+j*sz*1.12,sz*(.85+.15*k),col,k));
 const c=CAP.find(c=>T>=c[0]-.03&&T<c[1]-.03);if(c){const p=eo((T-c[0]+.05)/.12);const str=c[2].toUpperCase().replace(/[.,]$/,'');const fs=fit(str,820,112);out1(str,W/2-10,1390,fs*(.9+.1*p),'#fff',1,.16)}
 const b=await new Promise(r=>out.toBlob(r,'image/jpeg',q));const a=new Uint8Array(await b.arrayBuffer());let u='';for(let i=0;i<a.length;i+=32768)u+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(u)};
