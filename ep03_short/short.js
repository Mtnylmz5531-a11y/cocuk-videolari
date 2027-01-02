// EP03 short: follow the water uphill, from a street fountain back to the aqueduct (Pompeii-like town, artistic).
const PB=[.30,.33,.37],STO=[.62,.55,.45],BRK=[.62,.33,.22],PLA=[.80,.70,.54],WTR=[.25,.62,.74];
const HZ=z=>z>0?0:Math.min(-z*.13,26);            // the street climbs as z falls
const NW=14,NH=26;
terrain('hill',-170,170,-330,70,120,140,(x,z)=>{const a=Math.abs(x);return HZ(z)-.5*ss(20,110,a)*HZ(z)+(a>7?(f2(x*.05,z*.05)-.5)*1.2*ss(7,20,a):0)-(a<4.3?.28:0)});
// sheet bending into a pipe, 41 steps
const PW=3.4,PL=7;for(let k=0;k<=40;k++){const b=k/40,A=b*Math.PI*1.93;const f=(u,v)=>{const s=(u-.5)*PW,z=(v-.5)*PL;if(b<.01)return[s,0,z];const R=PW/A,a=s/R;let x=Math.sin(a)*R,y=R-Math.cos(a)*R;const pe=ss(.75,1,b)*ss(.55,1,Math.abs(u-.5)*2);return[x*(1-.25*pe),y+.16*pe,z]};
 const g=(u,v,o)=>{const e=.002,p=f(u,v),q=f(Math.min(1,u+e),v),w=f(Math.max(0,u-e),v),n=norm([-(q[1]-w[1]),q[0]-w[0],0]);return add(p,mul(n,o))};
 add_('bend'+k,join([surf(60,1,(u,v)=>g(u,v,.07)),surf(60,1,(u,v)=>g(u,v,-.07)),surf(1,1,(u,v)=>g(0,v,lerp(-.07,.07,u))),surf(1,1,(u,v)=>g(1,v,lerp(-.07,.07,u))),surf(60,1,(u,v)=>g(u,0,lerp(-.07,.07,v))),surf(60,1,(u,v)=>g(u,1,lerp(-.07,.07,v)))]))}
const bend=(b,p,s,ry=0,c=PB)=>put('bend'+Math.round(clamp(b)*40),TRS(p,[s,s,1],ry),c,12,{seed:p[0]});
const glow=(p,s,a=.5)=>pt(p,s,[.45,.85,1],a);
function pipe(a,b,r,c=PB,m=9){const d=sub(b,a),L=Math.hypot(...d);put('cyl',TRS(mul(add(a,b),.5),[r,L,r],Math.atan2(d[0],d[2]),Math.acos(clamp(d[1]/L,-1,1))),c,m)}
function fountain(x,z,t,o={}){const y=HZ(z),s=o.s||1;const B=(a,b,c,w,h,d,col,i)=>put('rlow',TRS([x+a*s,y+b*s,z+c*s],[w*s,h*s,d*s]),col||STO,4,{amp:.04,fr:1.5,seed:i||a+c});
 B(0,.5,1.05,2.9,1,.3,0,1);B(0,.5,-1.05,2.9,1,.3,0,2);B(1.3,.5,0,.3,1,1.9,0,3);B(-1.3,.5,0,.3,1,1.9,0,4);put('box',TRS([x,y+.78*s,z],[2.5*s,.1,1.9*s]),[.10,.42,.52],12);
 B(0,1.15,-1.15,.95,2.3,.5,0,5);put('sph',TRS([x,y+1.75*s,z-.86*s],[.46*s,.5*s,.3*s]),[.56,.49,.40],4,{amp:.05,fr:3});put('cyl',TRS([x,y+1.62*s,z-.68*s],[.12*s,.34*s,.12*s],0,Math.PI/2),PB,12);
 for(let i=0;i<44;i++){const P=a=>[x,y+(1.62-a*a*.8)*s,z+(-.52+a*.55)*s],a=P(i/44),b=P((i+1.5)/44);pipe(a,b,(.088-.02*i/44+.008*Math.sin(t*24-i*.5))*s,[.55,.86,.98],12)}
 for(let k=0;k<3;k++){const q=(t*1.3+k/3)%1;for(let j=0;j<22;j++){const a=j/22*6.28;pt([x+Math.cos(a)*q*.9*s,y+.85*s,z+(.03+Math.sin(a)*q*.7)*s],.05*s,[.9,.98,1],.7*(1-q))}}
 const n=o.n||70;for(let i=0;i<n;i++){const a=(t*1.5+i/n)%1,w=.012+.03*a;pt([x+(rnd(i)-.5)*w*3*s,y+(1.62-a*a*.8)*s,z+(-.52+a*.55)*s],.055*s,[.72,.92,1],.8)}
 for(let i=0;i<(o.n?8:26);i++){const a=(t*2+rnd(i))%1,q=rnd(i+4)*6.28;pt([x+Math.cos(q)*a*.5*s,y+(.85+.5*a*(1-a))*s,z+(.02+Math.sin(q)*a*.4)*s],.05*s,[.85,.96,1],.6*(1-a))}}
function house(x,z,w,d,h,i,s){const y=HZ(z)-.6;put('box',TRS([x,y+h/2+.3,z],[w,h+.6,d]),mix3(PLA,[.72,.50,.36],rnd(i+3)*.8),9);put('box',TRS([x-s*.02,y+1.1,z],[w+.06,1.5,d+.06]),[.46,.11,.07],9);
 for(const k of[-1,1])put('box',TRS([x+k*w*.235,y+h+1.15,z],[w*.56,.24,d+.9],0,0,-k*.33),C.tile,1,{seed:i});put('box',TRS([x,y+h+.5,z],[w*.5,.9,d-.1]),PLA,9);put('box',TRS([x,y+h+1,z],[w*.24,.9,d-.1]),PLA,9);
 const fx=x-s*(w/2+.02);for(let k=0;k<2;k++){const zz=z+(k-.5)*d*.5;put('box',TRS([fx,y+(k?1.9:1.5),zz],[.14,k?1.2:2.4,1.2]),[.09,.06,.05],9);put('box',TRS([fx,y+h*.76+.3,zz],[.14,.8,.7]),[.09,.06,.05],9)}}
function tower(x,z,t,hl=0){const y=HZ(z)-.3;put('box',TRS([x,y+3,z],[1.9,6.4,1.9]),BRK,1,{seed:z});put('box',TRS([x,y+.3,z],[2.3,.7,2.3]),STO,4);put('box',TRS([x,y+6.2,z],[2.3,.3,2.3]),STO,4);
 put('box',TRS([x,y+7,z],[1.75,1.35,1.75]),mix3(PB,[.55,.75,.85],hl),9);for(const q of[-1,1]){put('box',TRS([x+q*.9,y+7.05,z],[.1,1.55,1.95]),PB,12);put('box',TRS([x,y+7.05,z+q*.9],[1.95,1.55,.1]),PB,12)}put('box',TRS([x,y+7.66,z],[1.7,.1,1.7]),[.12,.46,.56],12);
 pipe([x-.45,y,z+1.06],[x-.45,y+7,z+1.06],.24);pipe([x+.45,y,z+1.06],[x+.45,y+7,z+1.06],.24);for(let k=0;k<4;k++)put('box',TRS([x,y+1.2+k*1.5,z+1.1],[1.5,.16,.3]),[.2,.19,.2],9)}
const TW=[[6.1,-34],[-6.1,-72],[6.1,-112],[-36,-52],[32,-66],[-34,-108],[36,-124],[-62,-82],[58,-96],[-58,-134],[60,-40],[-34,-16],[34,-20],[60,-138]];
function castellum(t){const z=-176,y=HZ(z)-.4;put('box',TRS([0,y+4,z],[16,9,13]),BRK,1);put('box',TRS([0,y+8.9,z],[17.2,.8,14.2]),STO,4);for(let i=-3;i<=3;i++)put('box',TRS([i*2.3,y+4.2,z+6.6],[.7,8.4,.5]),STO,4,{seed:i});
 for(const k of[-1,0,1]){put('box',TRS([k*4.5,y+1.5,z+6.7],[1.7,2.4,.5]),[.05,.05,.06],9);put('box',TRS([k*4.5,y+.7,z+8.4],[.8,.3,4]),[.12,.5,.62],12);for(let i=0;i<20;i++){const a=(t*.8+rnd(i+k*9))%1;pt([k*4.5+(rnd(i)-.5)*.7,y+1.0,z+6.8+a*3.6],.10,[.8,.95,1],.5)}}
 put('cone',TRS([0,y+11,z],[13,3.6,13]),C.tile,1);
 for(let i=0;i<12;i++){const q=z-10-i*8,h=13+y-Math.min(0,0),b=HZ(q)-2;put('box',TRS([0,(b+y+8)/2,q],[3,y+8-b,2]),BRK,1,{seed:i})}put('box',TRS([0,y+10.1,z-54],[3.4,1,102]),STO,4);for(const k of[-1,1])put('box',TRS([k*1.4,y+11,z-54],[.5,1,102]),STO,4);put('box',TRS([0,y+10.75,z-54],[2.3,.1,102]),WTR,12);
 for(let i=0;i<12;i++)for(let k=0;k<7;k++){const a=(k+.5)/7*Math.PI;put('box',TRS([0,y+6.6+Math.sin(a)*3,z-14-i*8+Math.cos(a)*3.3],[2.9,1,1.5],0,Math.PI/2-a),BRK,1,{seed:k})}}
function town(t,o={}){put('hill',TRS([0,0,0],[1,1,1]),[.50,.44,.27],3);
 for(let i=0;i<40;i++){const z=8-i*4.9;for(let k=-2;k<=2;k++)put('rlow',TRS([k*1.65+(i%2)*.3,HZ(z)-.38,z],[1.6,.5,4.7],0,-.13*(z<0)*0+(z<0?.13:0)),mix3([.36,.35,.35],[.46,.43,.40],rnd(i*5+k+9)),4,{amp:.09,fr:1,seed:i*5+k})}
 for(let i=0;i<20;i++){const z=6-i*9.6;for(const s of[-1,1]){const g=TW.some(q=>Math.sign(q[0])===s&&Math.abs(q[0])<7&&Math.abs(q[1]-z)<4)||(s>0&&Math.abs(z-o.fz)<5);put('box',TRS([s*5.6,HZ(z)-.05,z],[2.9,.5,9.7],0,z<0?.13:0),STO,4,{seed:i});if(z<-166)continue;const w=8+rnd(i*2+s)*3;house(s*(7.1+w/2+(g?2.2:0)),z,w,9.1,4.6+rnd(i*3+s+5)*2.6,i*2+s,s)}}
 if(o.wide)for(let i=0;i<300;i++){const x=(rnd(i)-.5)*156,z=-4-rnd(i+300)*158;if(Math.abs(x)<21||TW.some(q=>Math.hypot(q[0]-x,q[1]-z)<8))continue;const gx=Math.round(x/13)*13,gz=Math.round(z/12)*12;const y=HZ(gz)*(1-.5*ss(20,110,Math.abs(gx)))-.3,h=4.5+rnd(i+9)*3;put('box',TRS([gx,y+h/2,gz],[9.5,h,9]),mix3(PLA,[.72,.5,.36],rnd(i+3)*.7),9);for(const k of[-1,1])put('box',TRS([gx+k*2.4,y+h+.7,gz],[5.4,.3,9.8],0,0,-k*.33),C.tile,1,{seed:i});put('box',TRS([gx,y+h+.3,gz],[4.4,1,8.9]),PLA,9)}put('box',TRS([0,-22,-130],[1400,40,1400]),[.46,.42,.27],3);
 if(!o.notow)TW.slice(0,o.wide?14:3).forEach(q=>tower(q[0],q[1],t,o.hl||0));castellum(t);put('vol',TRS([60,10,-520],[1.3,.75,1]),[.25,.30,.20],4)}
const SUNNY={...DAY,w:0,sun:norm([-.30,.72,.58]),fog:.0011},EVE={...DUSK2,w:0,sun:norm([-.45,.42,.55]),fog:.0012};
const SHOP={...DARK,sunC:[2.5,2.1,1.6],skyT:[.03,.055,.11],skyH:[.035,.07,.13],amb:2.3,sun:norm([.5,.7,.45])};
const shopf=()=>put('box',TRS([0,-.5,0],[80,1,60]),[.10,.11,.13],4);
const QX=3.1,QZ=-6;
const BEATS=window.BEATS=[
[0,0,(t,T)=>{town(t,{fz:QZ});fountain(QX,QZ,t);fig([QX-2.3,HZ(QZ)-.2,QZ+.9],1.9,{s:1.15,arm:1,c:C.red});view(Q([QX-2.6,3.7,QZ+8.4],[QX-2.0,3.3,QZ+7.2],t,T),[QX-.5,HZ(QZ)+.7,QZ],46,SUNNY,[QX,1,QZ],16)},'NO PUMP'],
[0,.54,(t,T)=>{town(t,{fz:QZ});fountain(QX,QZ,t,{n:150});view(Q([QX+1.5,2.75,QZ+2.4],[QX+.9,2.6,QZ+2.0],t,T),[QX,HZ(QZ)+1.05,QZ-.3],44,SUNNY,[QX,1,QZ],8)},'NEVER OFF',SAND],
[1,0,(t,T)=>{town(t,{fz:QZ});fountain(QX,QZ,t);const k=ss(0,T,t);view(mix3([QX-2,4,QZ+9],[0,13,QZ+6],k),mix3([QX,1.2,QZ],[0,9,-60],k),50,SUNNY,[0,2,-20],50)},'FOLLOW IT|BACKWARD',SAND],
[2,0,(t,T)=>{trench(t);view(Q([-5,2.6,10.5],[1.5,1.6,9],t,T),Q([-.6,-2.0,0],[.6,-2.2,0],t,T),50,SUNNY,[0,-1,0],14)},'UNDER THE|STREET'],
[2,.42,(t,T)=>{shopf();const b=ss(T*.36,T*.95,t);put('box',TRS([0,.55,0],[4.6,1.1,8.2]),C.wood,2);bend(b,[0,1.2,0],1);if(b>.05)for(const s of[-1,1])fig([s*3.5,0,-1.2+s],-s*1.57,{s:1.35,arm:1.2,c:s>0?C.tunic:C.red});view(Q([-2.6,5.6,9.6],[1.6,4.2,9.0],t,T),[0,1.5,0],44,SHOP,[0,1,0],9);},'A FLAT SHEET'],
[2,.8,(t,T)=>{shopf();put('box',TRS([0,.55,0],[4.6,1.1,8.2]),C.wood,2);bend(1,[0,1.2,0],1);view(Q([.9,3.1,7.6],[.25,2.5,6.4],t,T),[0,1.85,3.3],42,SHOP,[0,1,2],8)},'BENT INTO|A PIPE',SAND],
[3,0,(t,T)=>{shopf();const R=[[5,4.45],[8,2.95],[12,1.45]];R.forEach(([n,y],i)=>{const f=.2,w=n*f,sc=w/PW,u=t-.15-i*.45;put('box',TRS([-1.15,y,0],[w,.84,.12]),PB,12,{seed:i});for(let k=0;k<n;k++){const e=eo((u-k*.07)*5);if(e>0)put('box',TRS([-1.15+(k-(n-1)/2)*f,y-.55,.06],[f*.8,.2*e,.14]),k%2?[1,.62,.18]:[1,.86,.6],5,{e:1})}const b=ss(.5,1.5,u);put('bend'+Math.round(b*40),TRS([1.55,y-.45,0],[sc,sc,.22],-.5),PB,12,{seed:i})});
  view(Q([-1.2,3.3,14.8],[.9,3.1,14.0],t,T),[.1,2.5,0],42,SHOP,[0,2,0],8);return()=>R.forEach(([n,y],i)=>tag(String(n),[-1.15,y-.18,.1],88,SAND,(t-.5-i*.45)*4))},'SIZED IN|FINGERS',SAND],
[4,0,(t,T)=>{town(t);const[x,z]=TW[0],y=HZ(z),k=ss(0,T,t);pulse(x-.45,z+1.25,y,t,1);view(mix3([x-5,y+1.2,z+9],[x-4.2,y+5.5,z+9.5],k),mix3([x,y+2,z],[x,y+5.6,z],k),46,SUNNY,[x,y+3,z],16)},'UP THE TOWER'],
[4,.34,(t,T)=>{town(t,{hl:.2});const[x,z]=TW[0],y=HZ(z);pulse(x-.45,z+1.25,y,t,1);pulse(x+.45,z+1.25,y,t,-1);for(let i=0;i<40;i++){const a=(t*1.4+rnd(i))%1;pt([x-.45+(rnd(i+2)-.5)*.15,y+7.9-a*a*.5,z+.5-a*.5],.07,[.8,.95,1],.7)}view(Q([x-4.6,y+11.2,z+7],[x-2.6,y+10.6,z+6.4],t,T),[x,y+6.1,z],44,SUNNY,[x,y+5,z],12)},'LEAD TANK|ON TOP',SAND],
[4,.76,(t,T)=>{town(t,{wide:1});view(Q([150,140,-62],[152,132,-78],t,T),[-4,19,-78],60,{...SUNNY,sun:norm([.5,.6,.45])},[0,5,-75],120);return()=>TW.forEach((q,i)=>{const a=(t-.1-i*.07)*6;if(a>0){const y=HZ(q[1])*(1-.5*ss(20,110,Math.abs(q[0])));const[X,Y]=proj([q[0],y+10,q[1]]);cx.save();cx.globalAlpha=clamp(a);cx.fillStyle=SAND;cx.strokeStyle='#071226';cx.lineWidth=5;cx.beginPath();cx.moveTo(X,Y+10);cx.lineTo(X-24,Y-34);cx.lineTo(X+24,Y-34);cx.closePath();cx.stroke();cx.fill();cx.restore()}})},'14+ TOWERS'],
[5,0,(t,T)=>{town(t);const y=HZ(-176);view(Q([-9,y+4,-138],[-26,y+17,-142],t,T),Q([0,y+5,-176],[0,y+6,-186],t,T),48,EVE,[0,y+4,-176],44)},'THE HIGHEST|POINT'],
[5,.55,(t,T)=>{town(t);const y=HZ(-176);for(let i=0;i<160;i++){const a=(t*.35+rnd(i))%1;pt([(rnd(i+3)-.5)*2,y+10.9,-275+a*88],.16,[.85,.97,1],.55)}view(Q([-3.5,y+19,-236],[-2.2,y+17.4,-222],t,T),[0,y+8.5,-186],48,EVE,[0,y+5,-196],50)},'AQUEDUCT IN',SAND],
[6,0,(t,T)=>{town(t,{wide:1});flow(t);const k=ss(0,T,t);view(mix3([6,HZ(-176)+22,-206],[3,HZ(-120)+20,-150],k),mix3([0,16,-130],[0,0,-60],k),52,SUNNY,[0,8,-100],120)},'ALL DOWNHILL',SAND],
[7,0,(t,T)=>{town(t,{wide:1});flow(t);view(Q([-112,92,20],[-96,96,34],t,T),[2,0,-66],52,EVE,[0,5,-70],120);return()=>{for(let i=0;i<40;i++){const a=(t-i*.03)*6;if(a<=0)continue;const x=i<7?(i%2?3:-3):(rnd(i+50)-.5)*130,z=i<7?-6-i*22:-5-rnd(i+80)*145,y=HZ(z)*(1-.5*ss(20,110,Math.abs(x)));const[X,Y]=proj([x,y+6,z]);if(X<10||X>W-10)continue;cx.save();cx.globalAlpha=clamp(a);cx.fillStyle='#7FD8FF';cx.strokeStyle='#071226';cx.lineWidth=5;cx.beginPath();cx.moveTo(X,Y-26);cx.bezierCurveTo(X+20,Y-2,X+14,Y+14,X,Y+14);cx.bezierCurveTo(X-14,Y+14,X-20,Y-2,X,Y-26);cx.stroke();cx.fill();cx.restore()}}},'ABOUT 40|FOUNTAINS'],
[7,.6,(t,T)=>{town(t,{fz:QZ});fountain(QX,QZ,t);const k=ss(0,T,t);view(mix3([0,6.5,QZ+13],[QX-1.7,3.4,QZ+8],k),[QX-.1,HZ(QZ)+.9,QZ],46,SUNNY,[QX,1,QZ],22)},'NOT ONE ENGINE',SAND],
[8,0,(t,T)=>{town(t,{fz:QZ});fountain(QX,QZ,t);fig([QX-2.3,HZ(QZ)-.2,QZ+.9],1.9,{s:1.15,arm:1,c:C.red});view([QX-2.6-(T-t)*.2,3.7+(T-t)*.4,QZ+8.4+(T-t)*1.5],[QX-.5,HZ(QZ)+.7,QZ],46,SUNNY,[QX,1,QZ],16)},'JUST A HILL']];
function pulse(x,z,y,t,d){for(let i=0;i<9;i++){const a=(t*.5+i/9)%1;const h=d>0?a:1-a;put('sph',TRS([x,y+h*6.9,z-.05],[.2,.5,.2]),[.30,.72,1],5,{e:1.1})}}
function flow(t){for(const x of[-3.2,0,3.2])for(let i=0;i<60;i++){const a=(t*.12+i/60)%1,z=-168+a*168;put('sph',TRS([x,HZ(z)+.3,z],[.5,.3,1.3]),[.30,.72,1],5,{e:1.1})}}
// cut through the street: paving above, pipe in the soil below
function trench(t){put('box',TRS([0,-6.2,-3.9],[60,10.4,7.8]),[.40,.30,.20],8);put('box',TRS([0,-.55,-3.95],[60,1,7.7]),[.5,.43,.33],10);for(let i=0;i<22;i++)for(let k=0;k<3;k++)put('rlow',TRS([(i-11)*2.1+(k%2),.1,-1-k*2.1],[2,.6,2],0),mix3([.36,.35,.35],[.48,.45,.42],rnd(i+k*30)),4,{amp:.1,fr:1,seed:i+k*9});
 put('box',TRS([0,.15,-8.2],[60,1,2.6]),STO,4);for(let i=-3;i<=3;i++)put('box',TRS([i*8,4.5,-13.5],[7.8,8.5,8]),i%2?PLA:[.66,.34,.22],9);for(let i=-3;i<=3;i++)put('box',TRS([i*8+1,2,-9.45],[1.6,3.4,.2]),[.08,.05,.04],9);
 put('box',TRS([0,-2.5,.05],[60,1.5,.12]),[.15,.10,.07],4);put('cyl',TRS([0,-2.5,.3],[1,60,1],0,0,Math.PI/2),PB,12);put('box',TRS([0,-1.98,.3],[60,.2,.2]),mul(PB,1.2),12);for(let i=-4;i<=4;i++)put('cyl',TRS([i*5.2+1,-2.5,.3],[1.2,.5,1.2],0,0,Math.PI/2),mul(PB,1.1),9);
 put('box',TRS([0,-2.5,.78],[60,.42,.1]),[.03,.10,.15],9);for(let i=0;i<34;i++){const a=(t*.10+i/34)%1;put('sph',TRS([14-a*28,-2.5+.05*Math.sin(t*5+i*2),.84],[.5,.2+.05*Math.sin(i),.08]),[.30,.72,1],5,{e:1})}fig([-1.5,.4,-3],1.5,{s:1.2,arm:.4});fig([3.4,.4,-4.6],-1.4,{s:1.2,c:C.red})}
