// minimal WebGL2 renderer
const W=1920,H=1080;
const RS=window.RS||1;const gc=document.createElement('canvas');gc.width=W*RS;gc.height=H*RS;
const gl=gc.getContext('webgl2',{antialias:!!window.MSAA,preserveDrawingBuffer:true,alpha:false});
const out=document.getElementById('c'),cx=out.getContext('2d');
const V=(x,y,z)=>[x,y,z],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return mul(a,1/l)};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},eo=t=>1-Math.pow(1-clamp(t),3);
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function mm(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function look(e,c,u=[0,1,0]){const f=norm(sub(e,c)),r=norm(cross(u,f)),v=cross(f,r);return new Float32Array([r[0],v[0],f[0],0,r[1],v[1],f[1],0,r[2],v[2],f[2],0,-dot(r,e),-dot(v,e),-dot(f,e),1])}
function persp(fv,a,n,f){const t=1/Math.tan(fv/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function ortho(r,n,f){return new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
function TRS(p,s,ry=0,rx=0,rz=0){const cy=Math.cos(ry),sy=Math.sin(ry),cX=Math.cos(rx),sX=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
 const m=[cy*cz+sy*sX*sz,cX*sz,-sy*cz+cy*sX*sz, -cy*sz+sy*sX*cz,cX*cz,sy*sz+cy*sX*cz, sy*cX,-sX,cy*cX];
 return[m[0]*s[0],m[1]*s[0],m[2]*s[0],0,m[3]*s[1],m[4]*s[1],m[5]*s[1],0,m[6]*s[2],m[7]*s[2],m[8]*s[2],0,p[0],p[1],p[2],1]}
// ---------- shaders
const NOISE=`
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float fb2(vec3 p){return .65*vn(p)+.35*vn(p*2.1+3.);}
`;
const WAT=`
uniform vec3 uCam,uSunD,uSunC,uSkyT,uSkyH,uWatS,uWatD;uniform float uT,uWK,uWZ,uFog,uWOn,uExp,uWY,uMd;
float wpath(vec3 a,vec3 b,out float dep){dep=0.;if(uWOn<.5)return 0.;vec3 d=b-a;float L=length(d);float t0=0.,t1=1.;
 float ay=a.y-uWY,by=b.y-uWY; if(ay>0.&&by>0.)return 0.; if(ay>0.)t0=max(t0,ay/(ay-by)); else if(by>0.)t1=min(t1,ay/(ay-by));
 float az=a.z-uWZ,bz=b.z-uWZ; if(az>0.&&bz>0.)return 0.; if(az>0.)t0=max(t0,az/(az-bz)); else if(bz>0.)t1=min(t1,az/(az-bz));
 if(t1<=t0)return 0.; dep=max(0.,-mix(ay,by,(t0+t1)*.5)); return (t1-t0)*L;}
vec3 watc(float dep){return mix(uWatS,uWatD,1.-exp(-min(dep,uMd)*.09));}
vec3 inwater(vec3 col,vec3 a,vec3 b){float dep;float p=wpath(a,b,dep);if(p<=0.)return col;vec3 k=uWK*vec3(1.9,.95,.75);return mix(watc(dep),col,exp(-p*k));}
vec3 tone(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 sky(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uSkyH,uSkyT,pow(h,.55));float s=max(dot(d,uSunD),0.);c+=uSunC*(pow(s,600.)*3.+pow(s,24.)*.16+pow(s,5.)*.07);return c;}
`;
const VOL=`
uniform highp sampler2DShadow uSh;uniform mat4 uSM;uniform float uVol,uVR;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 volum(vec3 c,vec3 a,vec3 b){if(uVol<=0.)return c;vec3 d=b-a;float L=length(d);d/=L;L=min(L,uVR*2.6);float st=L/7.,j=ign(gl_FragCoord.xy);
 float g=.55,mu=dot(d,uSunD),ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.45+.35;float n=.5+vn((a+d*L*.6)*(5./uVR)+vec3(uT*.12,0.,uT*.07));float T=1.;vec3 S=vec3(0.);vec3 am=(uSkyH*.5+uSkyT*.35)*.5;
 for(int i=0;i<7;i++){vec3 p=a+d*(float(i)+j)*st;float h=exp(-max(p.y,0.)/(uVR*.55));float k=uVol/uVR*h*n;
  vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz*.5+.5;float sh=(all(greaterThan(s,vec3(0.)))&&all(lessThan(s,vec3(1.))))?texture(uSh,vec3(s.xy,s.z-.002)):1.;
  float e=exp(-k*st);S+=T*(1.-e)*(uSunC*.22*ph*sh+am);T*=e;}
 return c*T+S;}
`;
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in mat4 M;layout(location=6)in vec4 col;layout(location=7)in vec4 par;
uniform mat4 uVP,uSM;flat out mat3 vR;out vec3 wp,wn,lp;out vec4 vc,vp;out vec4 sp;
${NOISE}
void main(){vec3 q=p;vec3 s=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz));
 if(par.x>0.){vec3 o=q*s*par.y+par.z*13.7;float d=(fb2(o)-.5)*2.;q+=normalize(p+1e-4)*d*par.x/s;}
 vR=mat3(M[0].xyz/s.x,M[1].xyz/s.y,M[2].xyz/s.z);vec4 w=M*vec4(q,1.);wp=w.xyz;lp=q*s;wn=mat3(M)*(n/(s*s));vc=col;vp=par;sp=uSM*w;gl_Position=uVP*w;}`.replace('precision highp float;','precision highp float;invariant gl_Position;');
const FS=`#version 300 es
precision highp float;in vec3 wp,wn,lp;in vec4 vc,vp,sp;out vec4 o;flat in mat3 vR;uniform float uAmb,uCau;uniform highp sampler2DArray uNM;
${NOISE}${WAT}${VOL}
// tangent-space normal map, projected from three sides (no UVs needed); returns a local-space slope
vec3 nmap(vec3 p,vec3 n,float ly,float sc){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;p*=sc;vec3 dx=dFdx(p),dy=dFdy(p);vec2 X=vec2(0.),Y=X,Z=X;if(w.x>.06)X=textureGrad(uNM,vec3(p.zy,ly),dx.zy,dy.zy).xy*2.-1.;if(w.y>.06)Y=textureGrad(uNM,vec3(p.xz,ly),dx.xz,dy.xz).xy*2.-1.;if(w.z>.06)Z=textureGrad(uNM,vec3(p.xy,ly),dx.xy,dy.xy).xy*2.-1.;return w.x*vec3(0.,X.y,X.x)+w.y*vec3(Y.x,0.,Y.y)+w.z*vec3(Z.x,Z.y,0.);}
float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.14159*d*d);}
float smith(float nv,float nl,float a){float k=a*.5;return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}

float worl(vec3 p,out float id){vec3 i=floor(p),f=fract(p);float m=9.;id=0.;for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 g=vec3(x,y,z)+floor(f-.5)+vec3(0);vec3 c=i+g;float a=h1(c);vec3 r=g+.25+.5*vec3(a,h1(c+5.),h1(c+9.))-f;float d=dot(r,r);if(d<m){m=d;id=h1(c+21.);}}return sqrt(m);}
void main(){int m=int(vc.a+.5);vec3 N=normalize(wn);vec3 Vv=normalize(uCam-wp);if(dot(N,Vv)<0.)N=-N;vec3 alb=vc.rgb;float h=0.,rough=.85,em=0.,spc=.04;vec3 q=lp+vp.z*13.7;float dist=length(uCam-wp);
 if(m==1||m==13){float id;float w=worl(q*2.2,id);float ag=smoothstep(.40,.27,w)*step(.35,id);float f=fbm(q*1.3),g=vn(q*9.);alb*=.62+.6*f;alb=mix(alb,mix(vec3(.30,.26,.22),vec3(.62,.50,.36),fract(id*7.)),ag*.65);float bd=smoothstep(.05,.0,abs(fract(q.y*1.1)-.5)*.9);if(m==13)bd=0.;alb*=1.-.35*bd;h=f*.20+g*.018+ag*.010-bd*.02;float pit=smoothstep(.66,.84,vn(q*5.));alb*=1.-.45*pit;h-=pit*.014;alb=mix(alb,vec3(.12,.17,.09),smoothstep(.5,.75,vn(wp*.45+3.))*vp.w);}
 else if(m==2){vec3 k3=vp.w>.5?q.yxz:q;float g=vn(vec3(k3.x*1.1,k3.y*8.,k3.z*8.))*.7+.3*vn(vec3(k3.x*2.,k3.y*22.,k3.z*22.));float pl=vp.w>.5?.5:fract(k3.y*1.1);alb*=.6+.6*g;alb*=1.-.55*smoothstep(.07,.0,min(pl,1.-pl));h=g*.03-.04*smoothstep(.08,0.,min(pl,1.-pl));}
 else if(m==3){float f=fbm(wp*.25),r=sin(wp.x*2.2+4.*vn(wp*.5)+wp.z*.6);alb*=.75+.5*f;h=r*.035+vn(wp*6.)*.03+f*.3;alb*=.92+.08*r;}
 else if(m==4){float f=fbm(q*.9),l=vn(vec3(q.x*.3,q.y*5.,q.z*.3));alb*=.45+.75*f+.25*l;h=f*.5+l*.12+vn(q*7.)*.05;}
 else if(m==5){em=1.;}
 else if(m==6){float f=vn(q*3.);alb*=.85+.3*f;h=f*.03;}
 else if(m==7){float f=fbm(q*3.);alb*=.7+.5*f;h=f*.25+vn(q*14.)*.04;}
 else if(m==8){float y=wp.y+fbm(wp*.15)*3.+vp.z;float b=vn(vec3(y*1.3,1.,1.)),f=fbm(wp*.9);alb=mix(vec3(.42,.30,.18),vec3(.16,.13,.12),b);alb*=.55+.8*f;h=f*.3+b*.3;}
 else if(m==9){float f=vn(q*1.5);alb*=.9+.15*f;rough=.5;}
 else if(m==10){float f=fbm(q*2.5);alb*=.6+.7*f;h=f*.35+vn(q*22.)*.04;}
 else if(m==11){float e=wp.y;float f=fbm(wp*vec3(1.4,0.,1.4)*1.6);alb=mix(vec3(.62,.49,.30),vec3(.36,.34,.19),smoothstep(.35,.65,f));alb=mix(alb,vec3(.55,.47,.38),smoothstep(.45,.9,e));if(e<.06)alb=mix(vec3(.02,.09,.16),vec3(.05,.28,.34),smoothstep(-.25,.03,e));h=f*.35*step(.06,e);}
 else if(m==12){rough=.15;spc=.25;alb*=.8+.4*vn(q*2.);}
 if(m!=5&&m!=12&&m!=9){float k=clamp(28./dist,0.,1.);vec3 dx=dFdx(wp),dy=dFdy(wp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);N=normalize(abs(dt)*N-gr*(.3+.7*k)*1.1);}
 float metal=0.;int ly=-1;float ns=.5,nk=.5;
 if(m==1||m==13||m==4||m==10){ly=0;rough=.88;}else if(m==2){ly=1;ns=.45;nk=.55;rough=.68;}else if(m==6){ly=2;ns=3.;nk=.35;rough=.92;}else if(m==3||m==7||m==8){ly=0;ns=.9;nk=.35;rough=.95;}else if(m==9){ly=0;ns=.28;nk=.18;rough=.62;}
 else if(m==14){ly=0;ns=.6;nk=.22;metal=1.;float f=fbm(q*2.2);rough=mix(.28,.55,f);alb*=.8+.35*f;}
 else if(m==15){rough=.55;alb*=.94+.1*vn(q*9.);}
 if(ly>=0){vec3 Nl=normalize(transpose(vR)*normalize(wn));vec3 g=vR*nmap(q,Nl,float(ly),ns);N=normalize(N+nk*(g-dot(g,N)*N)*clamp(60./dist,.15,1.));}
 vec3 sc=sp.xyz/sp.w*.5+.5;float sh=1.;if(sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.&&sc.z<1.){float b=mix(.007,.0022,clamp(dot(N,uSunD)*1.6,0.,1.));sh=0.;sh+=texture(uSh,vec3(sc.xy+vec2(.0004,.0002),sc.z-b));sh+=texture(uSh,vec3(sc.xy+vec2(-.0004,.0004),sc.z-b));sh+=texture(uSh,vec3(sc.xy+vec2(.0002,-.0005),sc.z-b));sh/=3.;}
 float nl=max(dot(N,uSunD),0.);vec3 sun=uSunC*nl*sh;
 if(uWOn>.5&&wp.y<uWY&&wp.z<uWZ){float d=uWY-wp.y;sun*=exp(-d*uWK*vec3(1.5,.5,.35)*1.2);vec2 c=(wp.xz+uSunD.xz*d)*.55;float a=vn(vec3(c,uT*.55)),b2=vn(vec3(c*1.7+4.,uT*.7));float ca=pow(1.-abs(a-.5)*2.,7.)+pow(1.-abs(b2-.5)*2.,9.);sun*=.55+uCau*ca;}
 vec3 amb=mix(vec3(.20,.17,.14)*uSkyH,uSkyT*.7+uSkyH*.35,N.y*.5+.5)*uAmb;
 // physically based shading: GGX distribution, Smith visibility, Schlick Fresnel
 vec3 Hh=normalize(uSunD+Vv);float nv=max(dot(N,Vv),.02),nh=max(dot(N,Hh),0.),vh=max(dot(Vv,Hh),0.),a2=rough*rough;vec3 F0=mix(vec3(m==12?.05:.04),alb,metal);
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 spec=F*ggx(nh,max(a2,.02))*smith(nv,max(nl,.001),a2)*3.14159*sun;
 vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);vec3 Rr=reflect(-Vv,N);vec3 env=mix(sky(vec3(Rr.x,abs(Rr.y),Rr.z)),uSkyH*.6+uSkyT*.4,rough);
 if(metal>.5)env+=uSunC*(.045+.22*smoothstep(-.1,.8,Rr.y*.6+.4*dot(Rr,uSunD)));
 vec3 c=(1.-F)*(1.-metal)*alb*(sun+amb)+spec+Fe*env*(metal>.5?1.15:.30)*(.45+.55*sh)*(1.-.5*rough);if(m==12)c+=pow(1.-nv,3.)*alb*.8;
 if(m==5)c=alb*vp.w;
 float ap=1.-exp(-dist*uFog);if(wp.y>=uWY||uWOn<.5)c=mix(c,uSkyH,ap);
 c=inwater(c,uCam,wp);if(m!=5)c=volum(c,uCam,wp);o=vec4(tone(c),1.);}`;
const BGV=`#version 300 es
precision highp float;out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p*2.-1.;gl_Position=vec4(u,.99999,1.);}`;
const BGF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec3 uR,uU,uF;uniform vec2 uTan;uniform float uCl;
${NOISE}${WAT}${VOL}
void main(){vec3 d=normalize(uF+uR*u.x*uTan.x+uU*u.y*uTan.y);vec3 c=sky(d);
 if(d.y>.01&&uCl>0.){vec2 p=d.xz/(d.y+.12);float f=fbm(vec3(p*1.1+uT*.006,uT*.01));float a=smoothstep(.48,.78,f)*smoothstep(.0,.2,d.y)*uCl;c=mix(c,uSunC*.28+uSkyH*.75,a);}
 c=inwater(c,uCam,uCam+d*3000.);
 if(uWOn>.5&&uCam.y<uWY&&uCam.z<uWZ){float a=atan(d.x+uSunD.x*.3,.35+max(d.y,-.2)+.3);float r=vn(vec3(a*14.,uT*.25,0.))*vn(vec3(a*31.,uT*.33,4.));c+=uWatS*r*1.3*smoothstep(-.35,.7,d.y);c=mix(c,uWatS*2.2,smoothstep(.55,1.,d.y)*.7);}
 c=volum(c,uCam,uCam+d*3000.);o=vec4(tone(c),1.);}`;
const WVS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;uniform mat4 uVP;uniform vec3 uWO;uniform vec2 uWS;uniform float uAmp,uTs,uWZ;out vec3 wp;
uniform float uT,uWY;
float wh(vec2 x){float s=0.;s+=sin(dot(x,vec2(.11,.05))+uT*.9)*.5;s+=sin(dot(x,vec2(-.07,.16))+uT*1.2)*.32;s+=sin(dot(x,vec2(.31,.22))+uT*1.9)*.16;s+=sin(dot(x,vec2(.5,-.41))+uT*2.5)*.08;return s*uAmp;}
void main(){vec2 g=p.xz;if(uWZ>1e4)g=sign(g)*.5*(pow(abs(g)*2.,vec2(3.))*.93+abs(g)*.14);vec3 w=vec3(g.x*uWS.x+uWO.x,uWY,g.y*uWS.y+uWO.z);w.y+=wh(w.xz);if(uTs>-9000.){float d=(w.x-uTs+14.*sin(w.z*.008))/26.;w.y+=17.*exp(-d*d)*(d<0.?1.:exp(-d*d*2.));}wp=w;gl_Position=uVP*vec4(w,1.);}`;
const WFS=`#version 300 es
precision highp float;in vec3 wp;out vec4 o;uniform float uAmp,uTs,uFoam;
${NOISE}${WAT}
void main(){vec3 Vv=uCam-wp;float dist=length(Vv);Vv/=dist;float k=exp(-dist*.0035);
 vec3 dx=dFdx(wp),dy=dFdy(wp);vec3 G=normalize(cross(dx,dy));if(G.y<0.)G=-G;
 vec2 q=wp.xz;float e=.12;vec3 a=vec3(q*.55,uT*.5),b=vec3(q*1.9+5.,uT*.9);
 float n0=vn(a)+.45*vn(b),n1=vn(a+vec3(e,0,0))+.45*vn(b+vec3(e*3.4,0,0)),n2=vn(a+vec3(0,e,0))+.45*vn(b+vec3(0,e*3.4,0));
 vec3 N=normalize(G+vec3(-(n1-n0),0.,-(n2-n0))*(.35+1.1*k)*clamp(uAmp*2.,.25,1.1));
 bool under=uCam.y<uWY;if(under){vec3 c=mix(uWatS*1.6,uSkyH,pow(max(dot(-Vv,N),0.),3.))*(.6+.8*n0);o=vec4(tone(inwater(c,uCam,wp)),.85);return;}
 float fr=.02+.98*pow(1.-max(dot(N,Vv),0.),5.);vec3 R=reflect(-Vv,N);R.y=abs(R.y);vec3 c=sky(R);
 vec3 Hh=normalize(uSunD+Vv);float g=pow(max(dot(N,Hh),0.),220.);c+=uSunC*g*2.2;
 float al=clamp(fr+.10+g,0.,1.);c=mix(c,uSkyH,1.-exp(-dist*uFog));al=mix(al,1.,1.-exp(-dist*uFog));
 if(uTs>-9000.){float cr=smoothstep(8.,17.,wp.y-uWY);float f=fbm(vec3(q*.12,uT));c=mix(c,vec3(.9,.95,1.)*uSkyH*1.3,cr*smoothstep(.35,.6,f));al=max(al,smoothstep(2.,9.,wp.y-uWY)*.9);c=mix(c,uWatS*1.3,smoothstep(2.,10.,wp.y-uWY)*(1.-cr)*.6);}
 float fm=smoothstep(.62,.8,fbm(vec3(q*.35,uT*.2)))*uFoam;c=mix(c,vec3(1.)*uSkyH*1.2,fm);al=max(al,fm);
 o=vec4(tone(c),al);}`;
const PVS=`#version 300 es
precision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 c;uniform mat4 uVP;out vec4 v;void main(){gl_Position=uVP*vec4(a.xyz,1.);gl_PointSize=clamp(a.w*900./gl_Position.w,1.,160.);v=c;}`;
const PFS=`#version 300 es
precision highp float;in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(v.rgb,v.a*smoothstep(1.,.1,d));}`;
const FX=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uTex;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){ivec2 sz=textureSize(uTex,0);vec2 px=1./vec2(sz),u=gl_FragCoord.xy*px;vec3 m=texture(uTex,u).rgb;float a=L(texture(uTex,u+px*vec2(-.5,-.5)*2.).rgb),b=L(texture(uTex,u+px*vec2(1,-1)).rgb),c=L(texture(uTex,u+px*vec2(-1,1)).rgb),d=L(texture(uTex,u+px).rgb),e=L(m);
float mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));if(mx-mn<max(.03,mx*.10)){o=vec4(m,1.);return;}
vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=max((a+b+c+d)*.03125,.0078);float k=1./(min(abs(g.x),abs(g.y))+q);g=clamp(g*k,-8.,8.)*px;
vec3 A=.5*(texture(uTex,u+g*(1./3.-.5)).rgb+texture(uTex,u+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uTex,u-g*.5).rgb+texture(uTex,u+g*.5).rgb);float l=L(B);o=vec4(l<mn||l>mx?A:B,1.);}`;
const BRI=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){vec2 u=gl_FragCoord.xy*uPx;vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=textureLod(uTex,u+uPx*(vec2(i&1,i>>1)-.5)*.5,0.).rgb*.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.74,1.,l),1.);}`;
const BLM=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;uniform float uBl;void main(){vec2 u=gl_FragCoord.xy*uPx;vec3 c=vec3(0.);float w=0.;for(int l=0;l<5;l++){vec2 px=1./vec2(textureSize(uTex,l));vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(uTex,u+px*vec2(x,y),float(l)).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;float k=1.-.12*float(l);c+=s*k;w+=k;}o=vec4(c/w*uBl,1.);}`;
const SFS=`#version 300 es
precision highp float;void main(){}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}return{p,u}}
const VS0=VS.replace(/if\(par\.x>0\.\)\{.*?\n/,'\n').replace(/float h1[\s\S]*?(?=void main)/,'');const P={obj:prog(VS,FS),sh:prog(VS,SFS),obj0:prog(VS0,FS),sh0:prog(VS0,SFS),bg:prog(BGV,BGF),wa:prog(WVS,WFS),pt:prog(PVS,PFS),fx:prog(BGV,FX),bri:prog(BGV,BRI),blm:prog(BGV,BLM),cpy:prog(BGV,`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){o=vec4(textureLod(uTex,gl_FragCoord.xy*uPx,0.).rgb,1.);}`)};const fxT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,fxT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
function setU(pr,o){for(const k in o){const u=pr.u[k];if(!u||o[k]===undefined)continue;const v=o[k];switch(u[1]){case gl.FLOAT:gl.uniform1f(u[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(u[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(u[0],v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(u[0],false,v);break;default:gl.uniform1i(u[0],v)}}}
// bloom target and procedural normal maps (three tiling layers: stone, wood grain, woven cloth)
const BW_=W>>2,BH_=H>>2,bloT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,bloT);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,BW_,BH_);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const bloF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,bloF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,bloT,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const bloT2=gl.createTexture(),bloF2=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,bloT2);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,BW_,BH_);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,bloF2);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,bloT2,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const NMT=gl.createTexture();{const S=512,tn=(x,y,fx,fy,sd)=>{const u=x/S*fx,v=y/S*fy,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,A=a*a*(3-2*a),B=b*b*(3-2*b),h=(p,q)=>rnd(((p%fx)+fx)%fx*57.3+((q%fy)+fy)%fy*113.9+sd);return lerp(lerp(h(i,j),h(i+1,j),A),lerp(h(i,j+1),h(i+1,j+1),A),B)};
 const hf=[(x,y)=>{let s=0;for(const[f,a]of[[5,.8],[11,.5],[24,.32],[53,.2],[110,.1]])s+=a*tn(x,y,f,f,f);const r=1-Math.abs(tn(x,y,7,7,91)-.5)*2;const p=tn(x,y,30,30,5);return s*3.2-Math.pow(r,18)*1.6-(p>.8?(p-.8)*7:0)},(x,y)=>tn(x,y,3,44,3)*2.2+tn(x,y,6,120,8)*1.1+Math.pow(1-Math.abs(tn(x,y,2,16,31)-.5)*2,14)*-1.5,(x,y)=>{const a=x/S*64*Math.PI,b=y/S*64*Math.PI;return Math.max(Math.sin(a)*Math.sign(Math.sin(b*.5)),Math.sin(b)*-Math.sign(Math.sin(a*.5)))*.8+tn(x,y,9,9,2)*2}];
 const D=new Uint8Array(S*S*4*3);hf.forEach((f,l)=>{const H_=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)H_[y*S+x]=f(x,y);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const g=(a,b)=>H_[((y+b+S)%S)*S+(x+a+S)%S],n=norm([(g(-1,0)-g(1,0))*1.5,(g(0,-1)-g(0,1))*1.5,1]),o=(l*S*S+y*S+x)*4;D[o]=n[0]*127.5+127.5;D[o+1]=n[1]*127.5+127.5;D[o+2]=n[2]*127.5+127.5;D[o+3]=255}});
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,NMT);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,S,S,3,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0)}
// ---------- meshes
const meshes={};
function mesh(name,pos,nor,idx){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pos),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(nor),gl.STATIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);const inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(let i=0;i<6;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,96,i*16);gl.vertexAttribDivisor(2+i,1)}gl.bindVertexArray(null);meshes[name]={vao,n:idx.length,inst,list:[]}}
function surf(nu,nv,f,flip){const p=[],n=[],x=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,a=f(u,v),e=1e-3;const du=sub(f(Math.min(1,u+e),v),f(Math.max(0,u-e),v)),dv=sub(f(u,Math.min(1,v+e)),f(u,Math.max(0,v-e)));let k=norm(cross(dv,du));if(flip)k=mul(k,-1);p.push(...a);n.push(...k)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;x.push(a,b,a+1,a+1,b,b+1)}return{p,n,x}}
function join(l){const o={p:[],n:[],x:[]};for(const m of l){const b=o.p.length/3;for(const v of m.p)o.p.push(v);for(const v of m.n)o.n.push(v);for(const v of m.x)o.x.push(v+b)}return o}
function cube(N,r){const fs=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,1],[-1,0,0]],[[0,0,1],[0,1,0],[-1,0,0]],[[0,0,-1],[0,1,0],[1,0,0]]];return join(fs.map(([n,a,b])=>{const p=[],q=[],x=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const c=add(mul(n,.5),add(mul(a,i/N-.5),mul(b,j/N-.5)));if(r){const k=c.map(v=>clamp(v,-.5+r,.5-r)),d=norm(sub(c,k));p.push(...add(k,mul(d,r)));q.push(...d)}else{p.push(...c);q.push(...n)}}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;x.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}return{p,n:q,x}}))}
const add_=(n,m)=>mesh(n,m.p,m.n,m.x);
add_('box',cube(1,0));add_('rough',cube(12,.07));add_('rlow',cube(5,.07));
const T2=Math.PI*2,cap=(y,r,N,up)=>{const p=[0,y,0],n=[0,up,0],x=[];for(let i=0;i<=N;i++){p.push(Math.cos(i/N*T2)*r,y,Math.sin(i/N*T2)*r);n.push(0,up,0);if(i<N)x.push(0,i+1,i+2)}return{p,n,x}};
add_('cyl',join([surf(20,1,(u,v)=>[Math.cos(u*T2)*.5,v-.5,Math.sin(u*T2)*.5]),cap(.5,.5,20,1),cap(-.5,.5,20,-1)]));
add_('cone',surf(20,10,(u,v)=>[Math.cos(u*T2)*.5*(1-v*.97),v-.5,Math.sin(u*T2)*.5*(1-v*.97)]));
add_('robe',join([surf(18,8,(u,v)=>{const r=.5*(1-.55*Math.pow(v,.8))*(1+.05*Math.sin(u*T2*9)*(1-v));return[Math.cos(u*T2)*r,v-.5,Math.sin(u*T2)*r*.8]}),cap(.5,.22,18,1)]));
add_('sph',surf(28,18,(u,v)=>{const a=u*T2,b=(v-.5)*Math.PI*.999;return[Math.cos(a)*Math.cos(b)*.5,Math.sin(b)*.5,Math.sin(a)*Math.cos(b)*.5]}));
// ship hull length 1 along x, beam ~.3
const hw=u=>.15*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.6)),.6),hs=u=>.06+.13*Math.pow(Math.abs(u),3);
add_('hull',join([surf(28,10,(a,b)=>{const u=a*2-1,s=b*2-1,w=hw(u),y=hs(u)-(.15+hs(u))*Math.pow(Math.max(0,1-Math.pow(Math.abs(s),3)),.6);return[u*.5,y,s*w]}),surf(28,1,(a,b)=>{const u=a*2-1;return[u*.485,.045,(b*2-1)*hw(u)*.97]},1)]));
add_('sail',surf(14,10,(u,v)=>[.10*Math.sin(u*Math.PI)*Math.sin(v*2.6+.3),v-.5,u-.5]));
// water grid
{const N=170,p=[],x=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)p.push(i/N-.5,0,j/N-.5);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;x.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}mesh('wgrid',p,p,x)}
function terrain(name,x0,x1,z0,z1,nx,nz,hf){const p=[],n=[],x=[];const H=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)H.push(hf(lerp(x0,x1,i/nx),lerp(z0,z1,j/nz)));const dx=(x1-x0)/nx,dz=(z1-z0)/nz,g=(i,j)=>H[clamp(j,0,nz)*(nx+1)+clamp(i,0,nx)];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){p.push(x0+i*dx,g(i,j),z0+j*dz);n.push(...norm([(g(i-1,j)-g(i+1,j))/(2*dx),1,(g(i,j-1)-g(i,j+1))/(2*dz)]))}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;x.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}mesh(name,p,n,x)}
// CPU noise
const hh=(i,j)=>rnd(i*57.3+j*113.9+.5),n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(hh(i,j),hh(i+1,j),u),lerp(hh(i,j+1),hh(i+1,j+1),u),v)},f2=(x,y)=>n2(x,y)*.55+n2(x*2.1+5,y*2.1)*.28+n2(x*4.3,y*4.3+9)*.17;
// shadow
const SZ=2048,st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const sf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const pv=gl.createVertexArray(),pb=gl.createBuffer();gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.bindVertexArray(null);const ev=gl.createVertexArray();
// ---------- frame api
let pts=[],E;
const I4=TRS([0,0,0],[1,1,1]);
function put(m,M,c,mat,{amp=0,fr=1,seed=0,e=0}={}){if(amp)meshes[m].amp=1;meshes[m].list.push(...M,c[0],c[1],c[2],mat,amp,fr,seed,e)}
const pt=(p,s,c,a)=>pts.push(p[0],p[1],p[2],s,c[0],c[1],c[2],a);
const DAY={sun:norm([.45,.6,.5]),sunC:[2.9,2.5,1.9],skyT:[.13,.30,.62],skyH:[.62,.74,.84],wS:[.03,.27,.32],wD:[.005,.045,.10],wk:.05,wz:1e5,fog:.0006,w:1,ex:.62,amb:.62,cau:1.4,cl:.8,amp:.5,wy:0,foam:0,ts:-9999};
const DUSK={...DAY,sun:norm([-.75,.22,-.35]),sunC:[3.6,1.9,.9],skyT:[.10,.17,.36],skyH:[.80,.50,.33],wS:[.03,.16,.22],wD:[.004,.03,.07],ex:.66,amb:.6};
const DEEP={...DAY,sun:norm([.3,.85,.35]),sunC:[3.4,3.3,2.9],wS:[.02,.20,.29],wD:[.004,.05,.11],wk:.045,md:7,ex:1.1,amb:.55,cau:2.6,wy:12};
const DARK={...DAY,w:0,sun:norm([.35,.8,.45]),sunC:[2.1,1.75,1.3],skyT:[.012,.022,.045],skyH:[.02,.035,.06],fog:.012,amb:1.6,cl:0,ex:1};
let cam;
function view(e,c,fov=42,env=DAY,focus=null,sr=60,far=6000){cam={e,c,fov:fov*Math.PI/180,focus:focus||c,sr,far};E=env}
function draw(T){const B=norm(sub(cam.c,cam.e)),R=norm(cross(B,[0,1,0])),U=cross(R,B),near=Math.max(.08,Math.hypot(...sub(cam.e,cam.c))*.008);
 const VP=mm(persp(cam.fov,W/H,near,cam.far),look(cam.e,cam.c)),SM=mm(ortho(cam.sr,1,cam.sr*6),look(add(cam.focus,mul(E.sun,cam.sr*3)),cam.focus));
 const u={uVP:VP,uSM:SM,uCam:cam.e,uSunD:E.sun,uSunC:E.sunC,uSkyT:E.skyT,uSkyH:E.skyH,uWatS:E.wS,uWatD:E.wD,uT:T,uWK:E.wk,uWZ:E.wz,uFog:E.fog,uWOn:E.w,uExp:E.ex,uAmb:E.amb,uCau:E.cau,uCl:E.cl,uWY:E.wy,uMd:E.md||14,uSh:0,uNM:1,uVol:E.vol===undefined?(E.cl>0?.045:.14):E.vol,uVR:E.vr||Math.hypot(...sub(cam.c,cam.e)),uAmp:E.amp,uTs:E.ts,uFoam:E.foam,uR:R,uU:U,uF:B,uTan:[Math.tan(cam.fov/2)*W/H,Math.tan(cam.fov/2)]};
 for(const k in meshes){const m=meshes[k];if(!m.list.length)continue;gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.list),gl.DYNAMIC_DRAW);m.c=m.list.length/24}
 const objs=(nm,uu)=>{for(const a of[0,1]){gl.useProgram(P[nm+(a?'':'0')].p);setU(P[nm+(a?'':'0')],uu);for(const k in meshes){const m=meshes[k];if(!m.list.length||!!m.amp!=!!a)continue;gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.c)}}};
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,null);objs('sh',{uVP:SM,uSM:SM});
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W*RS,H*RS);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,st);
 gl.colorMask(false,false,false,false);objs('sh',{uVP:VP,uSM:SM});gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);objs('obj',u);
 gl.depthFunc(gl.LEQUAL);gl.useProgram(P.bg.p);setU(P.bg,u);gl.bindVertexArray(ev);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 if(E.w){gl.useProgram(P.wa.p);const zf=E.wz<1e4?E.wz:null,wr=E.wr||(zf!==null?300:9000);u.uWS=[wr,wr];u.uWO=zf!==null?[E.wx||0,0,zf-wr/2]:[cam.c[0],0,cam.c[2]];setU(P.wa,u);gl.bindVertexArray(meshes.wgrid.vao);gl.drawElements(gl.TRIANGLES,meshes.wgrid.n,gl.UNSIGNED_INT,0)}
 if(pts.length){gl.useProgram(P.pt.p);setU(P.pt,u);gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,pts.length/8)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindTexture(gl.TEXTURE_2D,fxT);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W*RS,H*RS,0);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.useProgram(P.fx.p);setU(P.fx,{uTex:0});gl.bindVertexArray(ev);gl.drawArrays(gl.TRIANGLES,0,3);
 const bl=E.bloom===undefined?.55:E.bloom;if(bl>0){gl.bindFramebuffer(gl.FRAMEBUFFER,bloF);gl.viewport(0,0,BW_,BH_);gl.useProgram(P.bri.p);setU(P.bri,{uTex:0,uPx:[1/BW_,1/BH_]});gl.drawArrays(gl.TRIANGLES,0,3);gl.bindTexture(gl.TEXTURE_2D,bloT);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,bloF2);gl.useProgram(P.blm.p);setU(P.blm,{uTex:0,uPx:[1/BW_,1/BH_],uBl:bl});gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W*RS,H*RS);gl.bindTexture(gl.TEXTURE_2D,bloT2);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.useProgram(P.cpy.p);setU(P.cpy,{uTex:0,uPx:[1/(W*RS),1/(H*RS)]});gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)}
 gl.finish();for(const k in meshes){meshes[k].list=[];meshes[k].amp=0}pts=[]}
