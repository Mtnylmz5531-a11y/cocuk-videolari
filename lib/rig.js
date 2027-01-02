// People with real joints. ik2 = two-bone inverse kinematics: give the shoulder (or hip) and where the hand (or foot) must be, get the elbow (or knee).
// Load after scenes.js. Replaces fig(). fig(p,ry,{s,c,hands:[L,R] world points,feet:[L,R],walk:phase,lean,look,arm,king})
function ik2(a,t,l1,l2,pole){let d=sub(t,a),L=Math.hypot(...d),n=norm(d);const m=(l1+l2)*.999;if(L>m){L=m;t=add(a,mul(n,L))}L=Math.max(L,Math.abs(l1-l2)+.01);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));let b=sub(pole,mul(n,dot(pole,n)));if(Math.hypot(...b)<1e-3)b=[0,0,1];return{j:add(a,add(mul(n,x),mul(norm(b),h))),e:t}}
add_('limb',join([surf(16,8,(u,v)=>{const r=.5*(1-.28*v)*(1+.16*Math.sin(Math.min(1,v*1.5)*Math.PI));return[Math.cos(u*T2)*r,v-.5,Math.sin(u*T2)*r]})]));
add_('chest',join([surf(24,14,(u,v)=>{const w=.5*(.78+.34*ss(0,.72,v))*Math.sqrt(Math.max(0,1-Math.pow(clamp((v-.72)/.28),2.4)*.93)),a=u*T2;return[Math.cos(a)*w,v-.5,Math.sin(a)*w*.62]})]));
add_('skirt',surf(40,12,(u,v)=>{const a=u*T2,r=.5*(1-.36*v)*(1+.07*Math.sin(a*11)*(1-v)*(1-v*.5));return[Math.cos(a)*r,v-.5,Math.sin(a)*r*.74]}));
function seg(m,a,b,r,c,mat,o){const d=sub(b,a),L=Math.hypot(...d);put(m,TRS(mul(add(a,b),.5),[r,L,r],Math.atan2(d[0],d[2]),Math.acos(clamp(d[1]/L,-1,1))),c,mat,o)}
function fig(p,ry,o={}){const s=o.s||1,c=o.king?C.red:o.c||C.tunic,sk=o.skin||C.skin,hair=[.06,.04,.03],le=o.lean||0,cl=Math.cos(le),sl=Math.sin(le),cr=Math.cos(ry),sr=Math.sin(ry);
 const W_=(x,y,z)=>add(p,[(x*cr+z*sr)*s,y*s,(-x*sr+z*cr)*s]),dir=(x,y,z)=>[x*cr+z*sr,y,-x*sr+z*cr],wk=o.walk,ph=wk===undefined?0:wk,bob=wk===undefined?0:.025*Math.cos(ph*2),hy=.90+bob;
 const U=(x,y,z)=>W_(x,hy+(y-hy)*cl-z*sl,(y-hy)*sl+z*cl); // upper body bends at the hips
 for(const k of[-1,1]){const i=k<0?0:1,f=o.feet?o.feet[i]:wk===undefined?W_(k*.12,.07,k*.05):W_(k*.10,.07+.15*Math.max(0,Math.sin(ph+(k>0?Math.PI:0))),-.32*Math.cos(ph+(k>0?Math.PI:0)));const h=W_(k*.10,hy,0),q=ik2(h,f,.43*s,.43*s,dir(k*.1,0,1));
  seg('limb',h,q.j,.18*s,sk,15);seg('limb',q.j,add(q.e,[0,-.02*s,0]),.125*s,sk,15);put('sph',TRS(q.j,[.13*s,.14*s,.13*s]),sk,15);put('sph',TRS(add(q.e,dir(0,-.025*s,.07*s)),[.10*s,.085*s,.25*s],ry),[.25,.14,.07],2)}
 put('skirt',TRS(W_(0,hy-.20+.0,0),[.50*s,.60*s,.50*s],ry,le*.25),c,6);put('chest',TRS(U(0,1.19,0),[.42*s,.66*s,.42*s],ry,le),c,6);put('cyl',TRS(U(0,.96,0),[.375*s,.05*s,.27*s],ry,le),[.22,.11,.05],2);
 put('cyl',TRS(U(0,1.53,.0),[.115*s,.14*s,.115*s],ry,le),sk,15);put('sph',TRS(U(0,1.67,.015),[.195*s,.255*s,.225*s],ry,le*.6),sk,15);put('sph',TRS(U(0,1.715,-.022),[.215*s,.215*s,.225*s],ry,le*.6),hair,6,{amp:.012*s,fr:22,seed:p[0]});put('sph',TRS(U(0,1.655,.13),[.035*s,.06*s,.05*s],ry,le*.6),sk,15);
 for(const k of[-1,1]){const i=k<0?0:1,sh=U(k*.19,1.425,0),a=o.arm===undefined?.2:o.arm;let t=o.hands&&o.hands[i];if(!t){const sw=wk===undefined?0:.28*Math.cos(ph+(k>0?Math.PI:0));t=U(k*(.27-.07*a),.86+.34*Math.min(a,1.6),.10+.34*Math.min(a,1.4)+sw)}const q=ik2(sh,t,.29*s,.28*s,dir(k*.55,-.5,-.75));
  seg('limb',sh,q.j,.112*s,sk,15);seg('limb',q.j,q.e,.088*s,sk,15);put('sph',TRS(q.j,[.088*s,.09*s,.088*s]),sk,15);put('sph',TRS(add(sh,[0,-.015*s,0]),[.135*s,.15*s,.14*s]),c,6);put('sph',TRS(q.e,[.085*s,.105*s,.075*s],ry),sk,15)}
 if(o.king){put('skirt',TRS(W_(0,.72,-.05),[.78*s,1.42*s,.66*s],ry),C.red,6);put('cyl',TRS(U(0,1.79,0),[.225*s,.06*s,.235*s],ry),C.gold,14)}}
