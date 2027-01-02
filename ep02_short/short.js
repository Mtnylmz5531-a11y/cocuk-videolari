// EP02 short: a lab test. Two split blocks, one heals.
const BW=3,BH=4,BD=2.2;
const J=(y,z=BD/2)=>.16*Math.sin(y*2.1+.6)+(n2(y*2.3+9,1.5)-.5)*.55+(n2(y*7+3,4.5)-.5)*.22+(n2(y*3+20,z*2+7)-n2(y*3+20,BD+7))*.5;
for(const s of[-1,1]){const X=s*BW/2,e=(y,z,u)=>lerp(X,J(y,z),u),Y=v=>(v-.5)*BH,Z=v=>(v-.5)*BD;
 add_('half'+s,join([surf(16,60,(u,v)=>[e(Y(v),BD/2,u),Y(v),BD/2]),surf(8,60,(u,v)=>[e(Y(v),-BD/2,u),Y(v),-BD/2]),surf(24,70,(u,v)=>[J(Y(v),Z(u)),Y(v),Z(u)]),surf(10,24,(u,v)=>[X,Y(v),Z(u)]),surf(14,14,(u,v)=>[e(BH/2,Z(v),u),BH/2,Z(v)]),surf(14,14,(u,v)=>[e(-BH/2,Z(v),u),-BH/2,Z(v)])]))}
// lime lumps lying in the front face, cut by the crack where they meet it
const CLS=[];for(const[y,r,o]of[[1.45,.24,.05],[.72,.30,-.06],[-.12,.26,.04],[-.85,.33,-.03],[-1.55,.2,.05]])CLS.push([J(y)+o,y,r,1]);
for(let i=0;i<90&&CLS.length<30;i++){const x=(rnd(i+5)-.5)*2.6,y=(rnd(i+205)-.5)*3.6,r=.06+.15*rnd(i+405)**2;if(CLS.every(c=>Math.hypot(c[0]-x,c[1]-y)>c[2]+r+.1)&&Math.abs(J(y)-x)>r+.05)CLS.push([x,y,r,0])}
for(const s of[-1,1]){const l=CLS.filter(c=>c[3]||Math.sign(c[0]-J(c[1]))===s).map(([x,y,r],i)=>surf(26,7,(u,v)=>{const a=u*T2,k=r*(1+.22*Math.sin(a*2+i*3)+.13*Math.sin(a*3+i*5)+.07*Math.sin(a*7+i)),yy=y+Math.sin(a)*k*v;let xx=x+Math.cos(a)*k*v;xx=s<0?Math.min(xx,J(yy)):Math.max(xx,J(yy));return[xx,yy,BD/2+.055*Math.sqrt(1-v*v*.98)]}));add_('cl'+s,join(l))}
add_('clF',join(CLS.map(([x,y,r],i)=>surf(26,7,(u,v)=>{const a=u*T2,k=r*(1+.22*Math.sin(a*2+i*3)+.13*Math.sin(a*3+i*5)+.07*Math.sin(a*7+i));return[x+Math.cos(a)*k*v,y+Math.sin(a)*k*v,BD/2+.055*Math.sqrt(1-v*v*.98)]}))));
const GREY=[.44,.42,.39],LIME=[.93,.91,.84];
function block(p,{open=0,rot=0,lime=1,seal=0,glow=0,c=C.con}={}){for(const s of[-1,1]){const a=-s*rot,pv=[0,-BH/2,0],q=[p[0]+s*open/2+pv[1]*0+Math.sin(a)*pv[1]*1,p[1]+(1-Math.cos(a))*pv[1],p[2]];const M=TRS(q,[1,1,1],0,0,a);put('half'+s,M,lime?c:GREY,13,{seed:0,amp:.05,fr:1.3});if(lime&&(open||rot||s>0))put(open||rot?'cl'+s:'clF',M,mix3(LIME,[1.25,1.1,.75],glow),7,{seed:2})}
 if(seal>0)for(let i=0;i<150;i++){const y=(i/149-.5)*(BH-.06),k=eo(clamp(seal*1.9-.9*rnd(i+3)));if(k>0)for(const z of[.5,.47])put('rlow',TRS([p[0]+J(y)+(rnd(i+9)-.5)*open*.7,p[1]+y,p[2]+BD*z-.05],[(open*1.15+.02)*k,.075*k+.01,.14],rnd(i)*.8,rnd(i+4),rnd(i+7)*3),[.97,.97,.95],7,{seed:i})}}
const LAB={...DARK,sunC:[2.5,2.1,1.6],skyT:[.03,.055,.11],skyH:[.035,.07,.13],amb:2.2,vol:.22,sun:norm([.4,.7,.6])};
function drops(x,z,y0,y1,t,n,sp,w=.05){for(let i=0;i<n;i++){const a=(t*sp+rnd(i+x*7))%1;pt([x+(rnd(i+3)-.5)*w,lerp(y0,y1,a*a*.7+a*.3),z+(rnd(i+9)-.5)*w],.045,[.62,.88,1],.75)}}
// the test bench: pool on top, slot below, glass tray
function rig(x,t,o){const y=3.6;block([x,y,0],o);
 for(const s of[-1,1]){put('box',TRS([x+s*1.15,.75,0],[.5,1.7,2]),C.wood,2,{seed:s+x});put('box',TRS([x+s*1.45,5.75,0],[.14,.5,2.2]),C.wood,2);put('box',TRS([x,5.75,s*1.06],[2.9,.5,.14]),C.wood,2,{seed:s})}
 if(o.w>0){put('box',TRS([x,5.6+.22*o.w,0],[2.76,.1,2]),[.10,.42,.52],12);}
 put('cyl',TRS([x,8.1,-.2],[.34,2.6,.34]),[.80,.47,.25],14);put('cyl',TRS([x,6.85,-.2],[.46,.22,.46]),[.80,.47,.25],14);
 if(o.pour){put('cyl',TRS([x,6.3,-.2],[.14,1,.14]),[.25,.62,.74],12);drops(x,-.2,6.8,5.8,t,16,2.2,.2)}
 put('box',TRS([x,.12,0],[2.1,.12,1.6]),[.12,.2,.25],12);if(o.tray)put('box',TRS([x,.2+.35*o.tray,0],[1.72,.7*o.tray,1.9]),[.07,.34,.44],12);
 if(o.leak>0){const lx=x+J(-BH/2);for(let k=0;k<3;k++)put('cyl',TRS([lx,.95,-.5+k*.55+.3],[.09*o.leak,1.5,.09*o.leak]),[.3,.68,.8],12);for(let k=0;k<3;k++)drops(lx,-.2+k*.55,1.7,.3,t+k*.3,14,1.8,.16)
  for(let i=0;i<26;i++){const y=5.4-((t*.55+rnd(i))%1)*3.8;pt([x+J(y-3.6)+(rnd(i+5)-.5)*.1,y,1.2],.05,[.6,.88,1],.7*o.leak)}}}
function floor(){put('box',TRS([0,-.5,0],[80,1,60]),[.10,.11,.13],4)}
const BEATS=window.BEATS=[
[0,0,(t,T)=>{const k=ss(.34,.46,t),o={open:.17*k,rot:.012*k};floor();rig(-1.95,t,{...o,lime:0});rig(1.95,t,{...o,lime:1});if(k>0&&t<1.3)for(let i=0;i<50;i++){const a=t-.36,s=i%2?1:-1;pt([s*1.95+(rnd(i)-.5)*.9+(rnd(i+4)-.5)*a*3,3+rnd(i+8)*3-a*a*4,1.3+rnd(i+2)*a*2],.07,[.7,.66,.6],.6*(1.3-t))}const sh=k>0?Math.exp(-(t-.34)*6)*.12:0;view([Math.sin(t*60)*sh,4.3+Math.cos(t*71)*sh,19.6-t*.5],[0,2.7,0],42,LAB,[0,3,0],12)},'CRACK BOTH'],
[0,.56,(t,T)=>{floor();const w=ss(0,.5,t),q={open:.17,rot:.012,w,pour:1,leak:ss(.25,.6,t),tray:.1+.35*t/T};rig(-1.95,t,{...q,lime:0});rig(1.95,t,{...q,lime:1});view(Q([-4.5,7.6,14.5],[-3,5.0,16.5],t,T),[0,2.6,0],42,LAB,[0,3,0],12)},'ADD WATER',SAND],
[1,0,(t,T)=>{floor();const k=ss(.1,1.7,t);rig(-1.95,t,{open:.17,rot:.012,w:1,pour:1,leak:1,tray:.8,lime:0});rig(1.95,t,{open:.17,rot:.012,w:1,pour:1,leak:1-ss(.5,1.5,t),tray:.55,lime:1,seal:k});view(Q([0,3.6,18.6],[.3,3.6,18.4],t,T),[.1,2.6,0],42,LAB,[0,3,0],12);return()=>{tag('LEAKS',[-1.95,-2.0,1],84,'#fff',t*4);tag('SEALED',[1.95,-2.0,1],84,SAND,(t-1.5)*4)}},'WEEKS LATER'],
[1,.62,(t,T)=>{floor();rig(1.95,t,{open:.17,rot:.012,w:1,pour:0,leak:0,tray:.55,lime:1,seal:1});view(Q([3.6,3.6,8.2],[2.6,3.5,6.2],t,T),[1.95,3.5,1],42,LAB,[1.9,3,0],7)},'IT SEALED|ITSELF',SAND],
[2,0,(t,T)=>{floor();for(let i=0;i<26;i++){const a=rnd(i)*6.28,r=.3+rnd(i+9)*1.9;put('rough',TRS([Math.cos(a)*r,.3+(2.1-r)*.75*rnd(i+4)+.1,Math.sin(a)*r],[.9+.5*rnd(i+2),.7+.4*rnd(i+7),.8],i,rnd(i+1),rnd(i+3)),LIME,7,{amp:.16,fr:2,seed:i})}for(let i=0;i<60;i++){const a=(t*.4+rnd(i))%1;pt([(rnd(i+6)-.5)*3,1+a*3.5,(rnd(i+2)-.5)*2.4],.25+a*.5,[.85,.85,.82],.07*(1-a))}view([-2.6+t*1.1,3.2,8.4-t*.5],[0,1.5,0],42,LAB,[0,1,0],6)},'QUICKLIME',SAND],
[2,.5,(t,T)=>{wall(t);view(Q([-9,2.2,13.5],[-5,2.7,10.5],t,T),Q([1,5.2,0],[.5,4.2,0],t,T),46,{...DUSK2,w:0,sun:norm([-.5,.38,.6])},[0,2,0],18)},'A ROMAN WALL'],
[3,0,(t,T)=>{block([0,0,0],{glow:.55*ss(.5,1,t)*(.6+.4*Math.sin(t*5))});view(Q([-1.1,1.2,3.5],[-.5,.75,3.0],t,T),Q([-.5,.9,1],[0,.55,1],t,T),42,{...LAB,sun:norm([-.7,.5,.5])},[0,0,1],4)},'WHITE SPECKS',SAND],
[3,.45,(t,T)=>{block([0,0,0],{});view(Q([1.1,-.9,3.4],[.5,-.3,4.6],t,T),Q([.2,-.8,1],[0,-.1,1],t,T),42,{...LAB,sun:norm([.7,.5,.45])},[0,0,1],4)},'BAD MIXING?'],
[4,0,(t,T)=>{floor();put('sph',TRS([0,2.2,0],[2.6,2.2,2.4],t*.7+2,.2),LIME,7,{amp:.34,fr:1.2,seed:9});for(let i=0;i<9;i++)put('sph',TRS([(rnd(i)-.5)*5,.18,(rnd(i+3)-.5)*3],[.5,.4,.5],i),LIME,7,{amp:.12,fr:3,seed:i});view([1.6-t*.5,3,8],[0,2.2,0],40,LAB,[0,1.5,0],6)},'LUMPS OF LIME'],
[4,.26,(t,T)=>{pit(t,ss(T*.55,T*.85,t));view(Q([-7,8.5,20],[3,7.5,17],t,T),[0,.6,0],46,{...DUSK2,w:0,sun:norm([.55,.5,.5]),sunC:[2.6,1.7,1.0],skyH:[.42,.30,.24],amb:.8,ex:.75},[0,0,0],14)},'MIXED HOT',SAND],
[5,0,(t,T)=>{const k=ss(.55,T-.2,t),y=lerp(1.6,-.9,ss(.5,T,t));block([0,0,0],{open:.10*k*k,rot:.032*k,glow:.25});for(let i=0;i<40;i++){const a=(t*.8+rnd(i))%1;pt([J(1.5-k*2.5)+(rnd(i+4)-.5)*.3,1.8-k*3*rnd(i+8)-a*.8,1.25],.03,[.8,.76,.68],.5*(1-a)*Math.min(1,k*5))}view([.9-t*.25,y+.3,4.3],[.02,y,1],42,{...LAB,sun:norm([.6,.45,.6])},[0,0,1],4)},'THE CRACK|HITS LIME'],
[6,0,(t,T)=>{gap(t,ss(0,T,t),0);view([.1*Math.sin(t),1.5,7.6-t*.9],[0,.4,-4],52,GAPE,[0,0,0],9)},'WATER GETS IN'],
[6,.55,(t,T)=>{gap(t+2,1,ss(0,T*1.02,t));view([.1*Math.sin(t),1.5,6.2-t*.6],[0,.4,-4],52,GAPE,[0,0,0],9)},'CRYSTALS|GROW',SAND],
[7,0,(t,T)=>{floor();const k=ss(.1,T-.5,t);rig(0,t,{open:.17,rot:.012,w:1,pour:0,leak:1-k,tray:.5,lime:1,seal:k});view(Q([-2.6,2.6,7.4],[-1.3,3.5,7.0],t,T),Q([0,2.4,1],[0,3.3,1],t,T),42,LAB,[0,3,0],7)},'THE LEAK|CLOSES IT',SAND],
[8,0,(t,T)=>{floor();rig(-1.95,t,{lime:0});rig(1.95,t,{lime:1});view([0,4.3,19.6+(T-t)*1.2],[0,2.7,0],42,LAB,[0,3,0],12)},'TEST IT AGAIN']];
// ruined Roman wall: irregular facing stones over a mortar core with lime specks
function wall(t){put('bed',TRS([0,-.6,0],[1,1,1]),[.42,.42,.22],3);put('rough',TRS([0,2.6,-1.6],[19,7.2,2.6]),C.con,13,{amp:.5,fr:.5,seed:5,e:0});
 for(let r=0;r<9;r++)for(let i=0;i<15;i++){const q=rnd(r*17+i),x=(i-7)*1.22+(r%2)*.6+(q-.5)*.2,y=.35+r*.72;if(y>4.6+1.6*Math.sin(x*.5+2)||Math.hypot(x-.6,(y-3.4)*1.1)<1.9+.4*q)continue;put('rlow',TRS([x,y,-.28],[1.12+.12*q,.62+.08*rnd(r+i*9),.7],(q-.5)*.12,0,(q-.5)*.14),mix3([.60,.52,.40],[.46,.40,.33],rnd(i*5+r)),4,{amp:.14,fr:1.6,seed:i+r*15})}
 for(let i=0;i<70;i++){const a=rnd(i)*6.28,r=Math.sqrt(rnd(i+40))*2,k=.07+.16*rnd(i+80)**2;put('sph',TRS([.6+Math.cos(a)*r,3.4+Math.sin(a)*r*.9,-.33],[k*2,k*1.7,.5]),LIME,7,{amp:.03,fr:4,seed:i})}
 for(let i=0;i<26;i++)put('rough',TRS([(rnd(i)-.5)*19,-.1,1+rnd(i+8)*4],[.9+rnd(i+2),.6,.8],i),[.5,.44,.35],4,{amp:.2,seed:i});
 for(let i=0;i<7;i++){const x=-40+i*14;put('cyl',TRS([x,3,-34-rnd(i)*12],[.7,6,.7]),C.wood,2);put('sph',TRS([x,10,-34-rnd(i)*12],[3,13,3]),[.10,.17,.08],7,{amp:.5,fr:.8,seed:i})}fig([-3.9,-.35,1.5],2.5,{s:1.3,lean:.12,hands:[[-3.3,1.55,.3],[-3.75,1.2,.35]]})}
// open-air mixing pit, steam
function pit(t,hot){put('bed',TRS([0,-.6,0],[1,1,1]),[.55,.46,.32],3);for(let i=0;i<22;i++){const a=i/22*T2;put('rlow',TRS([Math.cos(a)*4.1,.25,Math.sin(a)*3.1],[1.15,.8,.7],-a+Math.PI/2),[.55,.48,.38],4,{amp:.12,fr:1.5,seed:i})}
 put('cyl',TRS([0,.2,0],[7.8,.5,5.9]),[.42,.38,.33],10);for(let i=0;i<46;i++){const a=rnd(i)*6.28+t*.25,r=Math.sqrt(rnd(i+9))*3.3,f=Math.max(0,1.2-t*1.3-rnd(i+2)*.6+rnd(i+5))*3;put('sph',TRS([Math.cos(a)*r,.5+f*(i%3?0:1),Math.sin(a)*r*.75],[.42+.35*rnd(i+4),.34,.42],i),LIME,7,{amp:.1,fr:3,seed:i})}
 for(let i=0;i<5;i++){const a=-.5+i*1.05,x=Math.cos(a)*5,z=Math.sin(a)*-3.7-.2,ry=Math.atan2(-x,-z),s=Math.sin(t*3+i*1.7);const e=[x*.34+s*.55,.45,z*.34+.3*Math.cos(t*3+i)],h=[x*.93,1.72+.06*s,z*.93],at=k=>mix3(e,h,k);seg('cyl',e,h,.085,C.wood,2);fig([x,0,z],ry,{s:1.3,lean:.22+.07*s,c:[C.tunic,C.red,[.35,.38,.42]][i%3],hands:[at(.93),at(.76)]})}
 put('cone',TRS([-7.5,1,-5],[5,2.4,4.5]),[.40,.33,.27],10,{amp:.3,fr:1.2});put('cone',TRS([7.6,1,-5],[4.4,2.2,4]),LIME,7,{amp:.3,fr:1.2});
 for(let i=0;i<9;i++)put('box',TRS([-22+i*5.5,2.4,-17],[1,5,1]),C.mar,9);put('box',TRS([0,5.2,-17],[47,.9,1.6]),C.mar,9);put('box',TRS([0,2.4,-20],[46,5,2]),C.tile,1);
 for(let i=0;i<170;i++){const a=(t*.28+rnd(i))%1;pt([(rnd(i+5)-.5)*6+a*1.6,.6+a*6.5,(rnd(i+7)-.5)*4],.8+a*2.6,[1,.99,.97],(.16+.34*hot)*Math.sin(a*3.14))}}
// inside the crack
add_('face',surf(90,70,(u,v)=>{const z=7-u*26,y=-5+v*13;return[(f2(y*.5+3,z*.5+9)-.5)*1.5+(f2(y*2,z*2+30)-.5)*.35,y,z]}));
const GAPE={...DARK,sun:norm([.15,.75,.65]),sunC:[2.3,2.2,2],skyT:[.05,.12,.2],skyH:[.08,.2,.28],fog:.035,amb:2,ex:1.05,vol:.35,bloom:.9};
function gap(t,w,g){for(const s of[-1,1])put('face',TRS([s*1.75,0,s>0?-1.1:0],[1,1,1]),[.46,.41,.35],13,{seed:s>0?4:0});put('box',TRS([0,0,-19.5],[9,16,.2]),[.25,.62,.75],5,{e:.8});
 const fx=(y,z)=>(f2(y*.5+3,z*.5+9)-.5)*1.5+(f2(y*2,z*2+30)-.5)*.35;
 for(let i=0;i<34;i++){const s=i%2?1:-1,y=-1.5+rnd(i)*5.5,z=4.5-rnd(i+20)*13,k=(.5+.9*rnd(i+40))*(1-.35*g);put('sph',TRS([s*1.75+fx(y,z+(s>0?1.1:0)),y,z],[.7*k,k,k*1.1]),LIME,7,{amp:.16,fr:2,seed:i})}
 put('box',TRS([0,lerp(-3.4,-.55,w)-2+.04*Math.sin(t*3),-6],[7,4,27]),[.06,.30,.38],12);for(let i=0;i<130;i++){const a=(t*.5+rnd(i))%1;pt([(rnd(i+3)-.5)*2.4,lerp(5,lerp(-1.4,1.4,w)-1.9,a*a),5-rnd(i+6)*12],.045,[.7,.92,1],.6*(1-g*.8))}
 if(g>0)for(let i=0;i<420;i++){const s=i%2?1:-1,y=-1.2+rnd(i+100)*5.4,z=3.6-rnd(i+600)*10,k=eo(clamp(g*1.7-rnd(i+900)*.8)),L=(1.1+.9*rnd(i+300))*k;if(k<=0)continue;const x=s*1.7+fx(y,z+(s>0?1.1:0)),r=(.34+.42*rnd(i+77))*(.4+.6*k);put('cone',TRS([x-s*L*.45,y,z],[r,L,r],(rnd(i+5)-.5)*.9,0,s*(Math.PI/2+(rnd(i+8)-.5)*.5)),[.88,.90,.90],9)}}
