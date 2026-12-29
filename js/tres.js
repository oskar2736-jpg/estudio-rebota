/* tres.js: motor 3D del apartado Relax. Mallas con luz de estudio: sombra suave, oclusión, reflejos de paneles de luz y
   materiales (metal, hormigón, mármol, arena, nieve, tiza, madera…). Dibuja en su propio lienzo con antialias y lo pasa a la capa «main». */
'use strict';

const V3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], n: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const Q0 = [0, 0, 0, 1], qEje = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; }, qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qRot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const m4 = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
const mira = (e, c, up) => { const f = V3.n(V3.sub(e, c)), r = V3.n(V3.cr(up, f)), u = V3.cr(f, r); return new Float32Array([r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -V3.dot(r, e), -V3.dot(u, e), -V3.dot(f, e), 1]); };
const orto = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

const VS_3D = GL_HEAD + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c;
layout(location=3) in vec4 i0; layout(location=4) in vec4 i1; layout(location=5) in vec4 i2; layout(location=6) in vec4 i3; layout(location=7) in vec4 i4;
uniform mat4 VP; uniform float B;
invariant gl_Position;
out vec3 vP,vN,vL; out float vW; flat out vec4 vC; flat out float vE; out vec3 vU; flat out vec4 vQ;
vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ vec3 s=i2.xyz, l, m; if(B>0.){ l=c.xyz*(s-B)+p*B; m=n; } else { l=p*s; m=n/s; }
  vP=rot(i1,l)+i0.xyz; vN=rot(i1,m); vL=l+i4.xyz; vC=vec4(i3.rgb,i3.a); vE=i4.w; vU=c.xyz; vW=c.w; vQ=i1; gl_Position=VP*vec4(vP,1.); }`;
const FS_SOMBRA = GL_HEAD + `void main(){}`;

/* K.x: material · K.y: rugosidad · K.z: metal · K.w: relieve; A: datos del material */
const FS_3D = GL_HEAD + `precision highp sampler3D; precision highp sampler2DShadow;
in vec3 vP,vN,vL; in float vW; flat in vec4 vC; flat in float vE; in vec3 vU; flat in vec4 vQ; out vec4 o;
uniform vec3 E,Lk,Kc,Sky,Gnd,Bg0,Bg1; uniform vec4 K,A,A2; uniform vec3 C2,C3; uniform mat4 LP,UP; uniform vec4 Lr; uniform vec2 S; uniform float tt,expo,al,fog; uniform ivec3 Nt; uniform float B;
uniform sampler3D N3; uniform sampler2D Z1,ZU,Tm,Fo; uniform float Ft; uniform sampler2DShadow Z1s; uniform sampler2D Cg,Rx; uniform vec3 Fk;
vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec4 n4(vec3 p){ vec3 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return texture(N3,(i+f+.5)/64.); }
float nz(vec3 p){ return n4(p).x; }
float fbm(vec3 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*nz(p); p=p*2.03+7.1; a*=.5; } return v/.9375; }
const mat2 AU=mat2(-.7373688,.6754903,-.6754903,-.7373688);      // giro áureo, para repartir las muestras en un disco
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float panel(vec3 d,vec3 c,vec3 u,vec2 s,float r){ float t=dot(d,c); if(t<=0.) return 0.; vec3 v=cross(c,u); vec2 q=abs(vec2(dot(d,u),dot(d,v))/t); vec2 k=smoothstep(s+.02+r,s-.02-r*.8,q); return k.x*k.y; }
/* el estudio que se refleja en los objetos: ciclorama claro, panel grande de luz, dos tiras y una franja oscura */
vec3 estudio(vec3 d,float r){ float y=d.y; vec3 c=mix(Gnd,Sky,smoothstep(-.12-r,.18+r,y)); c*=mix(1.,.34,A2.w*smoothstep(.34+r,.0,abs(y-.06))*(1.-r*.6));
  c+=Kc*1.15*panel(d,Lk,normalize(cross(Lk,vec3(0.,1.,.01))),vec2(.42,.55),r)/(1.+3.*r);
  vec3 l=normalize(vec3(-Lk.x*1.4,.35,Lk.z*.4)); c+=Kc*.62*panel(d,l,normalize(cross(vec3(0.,1.,0.),l)),vec2(.13,1.1),r)/(1.+3.*r);
  l=normalize(vec3(Lk.x,.10,-.8)); c+=Kc*.45*panel(d,l,normalize(cross(vec3(0.,1.,0.),l)),vec2(.2,.8),r)/(1.+3.*r); return c; }
float sombra(vec3 P,vec3 N,float ndl){ vec3 q=(LP*vec4(P+N*Lr.y*2.2,1.)).xyz*.5+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.) return 1.; float a=ign(gl_FragCoord.xy+tt)*6.283, z=q.z-Lr.w, m=0., k=0., e=1./float(Nt.x); vec2 h=vec2(cos(a),sin(a)), h0=h;
  for(int i=0;i<Nt.x;i++){ float d=textureLod(Z1,q.xy+h*sqrt((float(i)+.5)*e)*Lr.x,0.).r; if(d<z){ m+=d; k++; } h=AU*h; } if(k<.5) return 1.;
  float w=clamp((z-m/k)*Lr.z,Lr.y*.35/2.,Lr.x), v=0.; e=1./float(Nt.y); h=h0; for(int i=0;i<Nt.y;i++){ v+=textureLod(Z1s,vec3(q.xy+h*sqrt((float(i)+.5)*e)*w,z),0.); h=AU*h; } return v*e; }
/* cuánto cielo se ve: mira desde arriba qué hay más alto alrededor */
float cielo(vec3 P,vec3 N,float R){ vec3 q=(UP*vec4(P+N*R*.05,1.)).xyz*.5+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 1.; float a=ign(gl_FragCoord.xy+31.+tt)*6.283, v=0., e=1./float(Nt.z); vec2 h=vec2(cos(a),sin(a));
  for(int i=0;i<Nt.z;i++){ float r=sqrt((float(i)+.5)*e); float d=textureLod(ZU,q.xy+h*(r*R/(2.*S.y)),0.).r, up=(q.z-d)*S.x, l=up/(r*R+R*.12); v+=clamp(l*1.1,0.,1.)*mix(1.,.55,r); h=AU*h; } return 1.-v*e/.80; }
float dgx(float h,float a){ float d=h*h*(a*a-1.)+1.; return a*a/(3.1416*d*d); }
vec3 aces(vec3 x){ x*=.82; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 bg(vec2 f){ vec2 u=f/A2.xy; return mix(Bg1,Bg0,smoothstep(0.,1.,u.y+.10*(u.x-.5))); }
MATDEC
void main(){ vec3 N=normalize(vN), V=normalize(E-vP), P=vP; if(!gl_FrontFacing) N=-N; int m=int(K.x+.5); vec3 b=vC.rgb; float r=K.y, me=K.z, ao=1., ss=0., sp=1., hb=0., hu=1.; vec3 g=vec3(0.), em=vec3(0.); float alfa=al;
  if(m==14){ float nv=abs(dot(N,V)), f=.05+.95*pow(1.-nv,4.); vec3 c=estudio(reflect(-V,N),.06)*(.35+.65*f); float a=clamp(.05+f*.75,0.,.9)*al, w=clamp(f*1.6+.25,0.,1.); if(vW>7.){ b=vU; float e=step(9.5,vW); a=mix(clamp(.26+f*.7,0.,.92),.82,e); w=mix(w,.35,e); } o=vec4(mix(aces(b),aces(c),w)*a,a); return; }
  if(m==9){ float s=sombra(P,vec3(0.,1.,0.),1.), a=cielo(P,vec3(0.,1.,0.),A.x); vec3 c=bg(gl_FragCoord.xy); c*=mix(vec3(1.),mix(C2,vec3(1.),s),A.y)*mix(1.,a,A.z); vec3 R=reflect(-V,vec3(0.,1.,0.)); o=vec4(aces(c),1.); return; }
  /* suelo de un sitio: dibujo del suelo y, encima, el reflejo de lo que hay (Rx). A.x dibujo, A.y tamaño; C2 segundo color; C3: brillo, borroso, ondas; vE: reloj de las ondas */
  if(m==8){ vec3 n0=vec3(0.,1.,0.); vec2 p=P.xz*A.y, fw=fwidth(p)+1e-4; float lj=length(E-P);
    if(A.x>.5&&A.x<1.5){ vec2 i=2.*(abs(fract((p-.5*fw)*.5)-.5)-abs(fract((p+.5*fw)*.5)-.5))/fw; b=mix(b,C2,.5-.5*i.x*i.y); float ve=abs(fbm(vec3(P.xz*.55,2.)+1.3*fbm(vec3(P.xz*.4,8.)))-.5); b*=1.-.16*(1.-smoothstep(0.,.05,ve)); }
    else if(A.x<2.5&&A.x>1.5){ vec3 q0=vec3(P.xz*A.y,4.); vec3 w=q0+1.5*(vec3(fbm(q0),fbm(q0+5.),0.)-.5); float ve=abs(fbm(w*1.2)-.5); b=mix(b,C2,pow(1.-smoothstep(0.,.08,ve),2.)*.7); }
    else if(A.x<3.5&&A.x>2.5){ vec2 q1=abs(fract(p)-.5); vec2 k=smoothstep(.5-.012-fw,vec2(.5-.012)+fw*.2,q1); vec4 h=texture(N3,vec3((floor(p)+.5)/64.,.3)); b=mix(b*(.93+.14*h.x),C2,max(k.x,k.y)*.8); }
    else if(A.x<4.5&&A.x>3.5){ float q1=length(P.xz)*A.y, f1=fwidth(q1)+1e-4; b=mix(b,C2,smoothstep(-.5*f1,.5*f1,abs(fract(q1)-.5)-.25)); }
    else if(A.x>4.5){ b=mix(b,C2,smoothstep(.35,.65,fbm(vec3(P.xz*A.y,1.)))); }
    float s0=sombra(P,n0,Lk.y), a0=cielo(P,n0,A2.z); vec3 df=b*(Kc*max(Lk.y,0.)*s0*.8+Sky*.74*a0);
    vec2 u=gl_FragCoord.xy/A2.xy; u.y=1.-u.y; if(C3.z>0.){ vec4 z=n4(vec3(P.x*.9,vE*.5,P.z*2.2)), y=n4(vec3(P.x*2.7,vE*.8+4.,P.z*5.)); u+=(z.yz-.5+.6*(y.yz-.5))*vec2(.5,1.)*C3.z*20./lj; }
    float gi=ign(gl_FragCoord.xy+tt)*6.283, cs=cos(gi), sn=sin(gi); vec2 k1=vec2(cs,sn)*exp2(C3.y)*.55/A2.xy*2.; vec3 rf=.25*(textureLod(Rx,u+k1,C3.y).rgb+textureLod(Rx,u-k1,C3.y).rgb+textureLod(Rx,u+vec2(-k1.y,k1.x),C3.y).rgb+textureLod(Rx,u+vec2(k1.y,-k1.x),C3.y).rgb);
    float fr=mix(C3.x,1.,pow(1.-clamp(V.y,0.,1.),5.))*mix(.75,1.,a0); vec3 c=mix(aces(df*expo),rf,fr); c=mix(c,texture(Cg,gl_FragCoord.xy/A2.xy).rgb,smoothstep(A.w,A.w*2.2,lj)*fog); o=vec4(c,1.); return; }
MATSRC
  /* acabado mate: colores empolvados, sin brillo en la arena y satinado en plásticos y maderas; el metal y el cristal siguen brillando */
  bool ter=m==3||(m>14&&m<17); if(ter){ b=mix(vec3(dot(b,vec3(.30,.59,.11))),b,.90); b=b*.95+.010; sp*=.4; } else if((m==0||m==4)&&me<.5&&al>=.999) r=mix(r,.80,.62);
  if(K.w!=0.){ g-=N*dot(g,N); N=normalize(N-g*K.w); }
  float nv=max(dot(N,V),.001), nl=dot(N,Lk), s=m!=11&&nl>-.3?sombra(P,normalize(vN)*(gl_FrontFacing?1.:-1.),nl):1., oc=m==11?1.:cielo(P,N,A2.z)*ao; 
  vec3 F0=mix(vec3(.04)*sp,b,me), F=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);
  float w=ss*.5, d=max(0.,(nl+w)/(1.+w)); vec3 amb=.8*mix(Gnd,Sky,N.y*.5+.5)*mix(oc,1.,ss*.2); vec3 dif=b*(1.-me)*(Kc*d*mix(s,1.,ss*.08)+amb*.92);
  dif+=b*(1.-me)*Gnd*.22*max(0.,-N.y)*oc;
  vec3 R=reflect(-V,N), H=normalize(Lk+V); float a=max(r*r,.003), so=clamp(oc*1.15-.05,0.,1.); vec3 sv=estudio(R,r)*F*mix(so,1.,.12);
  sv*=mix(.35,1.,mix(s,1.,smoothstep(.9,.2,max(0.,dot(R,Lk))))); if(r>.25) sv+=F*Kc*dgx(max(0.,dot(N,H)),a)*max(0.,nl)*s*.22; if(ter) sv*=.38;
  vec3 c=(dif+sv+em)*hu;
  if(Fk.x>.5){ vec2 u=gl_FragCoord.xy/A2.xy; float nf=fog>0.?smoothstep(A.w,A.w*2.2,length(E-P))*fog:0.; if(Fk.z>0.&&fog<=0.) nf=max(nf,.985*smoothstep(Fk.y,Fk.z,u.y)); c=mix(aces(c*expo),texture(Cg,u).rgb,nf); }
  else { if(fog>0.) c=mix(c,bg(gl_FragCoord.xy),smoothstep(A.w,A.w*1.8,length(E-P))*fog); c=aces(c*expo); }
  o=vec4(c,1.)*alfa; }`;

/* cada material añade su trozo: cambia color (b), rugosidad (r), metal (me), oclusión (ao), pendiente del relieve (g) */
const MAT = { liso: 0, hormigon: 1, marmol: 2, arena: 3, madera: 4, terrazo: 5, fondo: 9, acero: 10, luz: 11, cristal: 14, nieve: 15, tiza: 16, plastico: 6, gelatina: 7, suelo: 8, cuero: 17, papel: 18 };
const MATDEC = `
#define GRAD(f,p,e) (vec3(f(p+vec3(e,0.,0.)),f(p+vec3(0.,e,0.)),f(p+vec3(0.,0.,e)))-f(p))/e
float granos(vec3 p){ vec4 a=n4(p), b=n4(p*2.17+3.3); return a.x*.6+b.y*.4; }
float hoyos(vec3 p){ vec3 i=floor(p); vec4 h=texture(N3,(i+.5)/64.); float R=h.w*h.w*.30*step(.62,h.x); vec3 c=i+.5+(vec3(h.y,h.z,h.x*7.-floor(h.x*7.))-.5)*.4; return 1.-smoothstep(R*.55,R+.02,length(p-c)); }
vec2 celda(vec2 p){ vec2 i=floor(p), f=p-i, o=vec2(9.); for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 k=vec2(x,y); vec2 u=mod(i+k,311.); vec3 h=fract(vec3(u.xyx)*vec3(.1031,.1030,.0973)); h+=dot(h,h.yzx+33.33); vec2 d=k+fract((h.xx+h.yz)*h.zy)*.86+.07-f; float l=length(d); if(l<o.x) o=vec2(l,o.x); else if(l<o.y) o.y=l; } return o; }
float poros(vec3 p){ return -hoyos(p*5.)*.10-hoyos(p*11.+3.7)*.045+fbm(p*9.)*.05; }`;
const MATSRC = `
  vec3 q=vL; if(vW>7.){ if(m==6||m==7) b=vU; else if(vW>8.5) q=vU; }      // color propio en cada punto
  if(m==1){ float f=fbm(q*2.3), h=fbm(q*11.+4.); b*=.78+.34*f+.16*(h-.5); float po=max(hoyos(q*5.),hoyos(q*11.+3.7)); b*=1.-po*.55; g=GRAD(poros,q,.012); float v=abs(fbm(q*1.6+9.)-.5); b*=1.-.38*smoothstep(.016,.0,v)*smoothstep(.45,.6,nz(q*2.+3.)); r=clamp(r+.2*(f-.5),.2,1.); }
  else if(m==2){ vec3 w=q+.55*(vec3(fbm(q*1.1),fbm(q*1.1+5.),fbm(q*1.1+11.))-.5)*2.; float v=abs(fbm(w*1.25)-.5), u=abs(fbm(w*3.1+8.)-.5); float k=pow(1.-smoothstep(0.,.07,v),2.)*.85+(1.-smoothstep(0.,.022,u))*.28*smoothstep(.4,.6,nz(q*1.3)); b=mix(b*(.92+.14*fbm(q*3.)),C2,clamp(k,0.,1.)); if(A.x>0.){ float z=1.-smoothstep(.0,.012,abs(fbm(w*.95+21.)-.5)); b=mix(b,C3,z); me=z; r=mix(r,.25,z); } }
  /* cuero: grano de celdas; papel: fibras. El relieve sale de la altura en pantalla, así vale para algo doblado */
  else if(m>16){ float h; if(m==17){ vec2 o=(n4(q*2.2).yz-.5)*.9, c=celda(q.xz*8.+o), k=celda(q.xz*23.+3.7); float e=smoothstep(.0,.30,c.y-c.x), f=fbm(q*1.3+2.); h=e*.012+smoothstep(.0,.4,k.y-k.x)*.004; b*=(.80+.24*e)*(.78+.44*f); r=clamp(r+.10*(1.-e),.2,.9); ss=.25; } else { float f=fbm(vec3(q.x*1.6,3.,q.z*1.6)), l=nz(vec3(q.x*70.,7.,q.z*9.)+5.*n4(q*1.5).xyz), y=nz(vec3(q.x*11.,2.,q.z*80.)+6.*n4(q*1.9+4.).xyz), w=nz(q*34.); h=(l+y)*.0016+f*.010+w*.0012; b*=.90+.20*f; b*=1.-.10*smoothstep(.62,.80,l)-.08*smoothstep(.64,.82,y)+.06*(w-.5); b=mix(b,vec3(.95,.91,.82),.16*smoothstep(.72,.86,nz(vec3(q.x*16.,5.,q.z*60.)))); ss=.5; sp=.35; } vec3 dx=dFdx(vP), dy=dFdy(vP), r1=cross(dy,N), r2=cross(N,dx); float D=dot(dx,r1); g=sign(D)*(dFdx(h)*r1+dFdy(h)*r2)/max(abs(D),1e-9); g*=min(1.,1.6/max(length(g),1e-5)); }
  else if(m==3||m>14){ if(A.x<0.){ vec2 u=q.zy*A.y; u+=(vec2(nz(q*vec3(1.2,7.,7.)),nz(q*vec3(1.2,7.,7.)+9.))-.5)*.035*-A.x+(vec2(nz(q*26.),nz(q*26.+5.))-.5)*.030*-A.x; b=texture(Tm,vec2(.5+u.x,.5-u.y)).rgb; b*=b; }
    else if(A.x>0.){ float u=(q.y*A.y+A.z)*A.x+(nz(vec3(q.xz*3.,4.))-.5)*.10+(nz(q*24.)-.5)*.12; int i=int(clamp(floor(u),0.,A.x-1.)); b=texelFetch(Tm,ivec2(i,0),0).rgb; b*=mix(b,vec3(1.),.22); }
    if(vW!=0.) b=mix(b,vU,smoothstep(.30,.70,vW+(nz(q*15.)-.5)*.5));      // manto suelto: lleva su propio color
    float e=A.w>0.?A.w:38.; vec4 z=n4(q*e), y=n4(q*e*2.3+1.7); float t=z.x*.55+y.x*.45, bo=0.; if(B>0.){ vec3 h=abs(vU); bo=max(min(h.x,h.y),min(max(h.x,h.y),h.z)); bo=smoothstep(.84,1.,bo+(nz(q*17.)-.5)*.22); }
    /* nieve: grano fino y blando, huecos azulados, la luz la atraviesa y algún cristal brilla */
    if(m==15){ float f=fbm(q*4.6+3.); b=mix(b,vec3(1.),.08); b*=(.90+.17*smoothstep(.2,.8,t))*mix(vec3(.86,.93,1.),vec3(1.),smoothstep(.24,.50,f)); b=mix(b,vec3(1.),.22*bo); g=(z.yzw-.5)*.75+(y.yzw-.5)*.55+GRAD(nz,q*8.,.2)*.42; vec4 h=texture(N3,(floor(q*e*1.7)+.5)/64.); em+=Kc*pow(max(0.,dot(normalize(N+(h.xyz-.5)*1.5),normalize(Lk+V))),160.)*step(.90,h.w)*.22; ss=1.2; sp=.5; }
    /* tiza: polvo mate, poros sueltos y cantos blanquecinos */
    else if(m==16){ float f=fbm(q*5.+1.), po=max(hoyos(q*e*.30),hoyos(q*e*.62+3.7)); b=mix(b,vec3(.95,.94,.92),.03+.17*smoothstep(.45,.78,f)); b*=(.92+.12*t)*(1.-.30*po); b=mix(b,vec3(.97,.96,.94),.30*bo); g=(y.yzw-.5)*.5+GRAD(nz,q*11.,.2)*.30; ss=.45; sp=.2; }
    /* arena con foto: el grano, los huecos y las grietas salen de una foto de arena, puesta por las tres caras */
    else if(Ft>0.){ vec3 l=rot(vec4(-vQ.xyz,vQ.w),N), w=l*l; w*=w; w/=w.x+w.y+w.z; vec3 u=q*e*Ft, u2=u.yzx*.43+.29; /* dos tamaños: grano fino y terrones */
      vec4 fx=mix(texture(Fo,u.zy),texture(Fo,u2.xy).xzyw,.36), fy=mix(texture(Fo,u.xz+vec2(.37,.11)),texture(Fo,u2.zy),.36), fz=mix(texture(Fo,u.xy+vec2(.71,.53)),texture(Fo,u2.zx+.4),.36), f=fx*w.x+fy*w.y+fz*w.z;
      float h=(f.r-.5)*9.4; vec3 sa=b/max(max(b.r,b.g),max(b.b,.02)); b*=mix(vec3(1.),sa,clamp(-h*.22,0.,.6)); b*=clamp(1.+.24*h,.30,1.6)*(.92+.16*nz(q*3.4)); b*=1.-(vW!=0.?.25:.7)*(1.-f.a); b=mix(b,vec3(1.),smoothstep(1.2,2.2,h)*.30); b*=1.+.20*bo; b=mix(b,vec3(dot(b,vec3(.3,.6,.1))),.12*bo);
      g=rot(vQ,vec3(0.,fx.b-.5,fx.g-.5)*w.x+vec3(fy.g-.5,0.,fy.b-.5)*w.y+vec3(fz.g-.5,fz.b-.5,0.)*w.z)*5.6; ss=.8; sp=.4; }
    else { b*=.80+.42*smoothstep(.2,.85,t); b=mix(b,vec3(1.),smoothstep(.93,.99,n4(q*e*1.7+9.).z)*.30); b*=1.-(vW!=0.?.14:.55)*smoothstep(.80,.93,n4(q*e*.46).y); b*=1.+.16*bo; b=mix(b,vec3(dot(b,vec3(.3,.6,.1))),.10*bo); g=(vec3(z.y,z.z,z.w)-.5)*1.+(y.yzw-.5)*.8; g+=GRAD(nz,q*5.,.2)*.25; ss=.8; sp=.4; } }
  /* plástico, laca o metal pulido de estudio: sin textura; A.x hace que se hunda en la oscuridad por debajo del suelo */
  else if(m==6){ if(A.x>0.) hu=smoothstep(-A.x,A.y,vP.y); if(A.z>0.){ vec4 z=n4(q*A.z); g=(z.yzw-.5)*.6; r=clamp(r+(fbm(q*3.)-.5)*.14,.03,1.); } ss=.35; }
  /* gelatina o caramelo: la luz la atraviesa, más clara en los bordes finos */
  else if(m==7){ float nv0=abs(dot(N,V)); vec3 rf=refract(-V,N,.80); vec3 d=estudio(rf,.35); b=mix(b*1.05,b*b*.8,nv0*.6); em=b*d*(.42+.35*pow(1.-nv0,2.))+b*b*Kc*.18*pow(max(0.,dot(-V,Lk)*.5+.5),2.); ss=1.3; }
  else if(m==4){ vec3 w=vec3(q.x*.55,q.y*4.,q.z*4.); float f=fbm(w*1.3+vec3(0.,0.,fbm(w*.5)*2.)), l=abs(fract((q.z*2.2+fbm(vec3(q.x*.35,q.y*2.,q.z*1.5))*2.6))-.5)*2.; float h=nz(vec3(q.x*3.,q.y*70.,q.z*70.)); b*=mix(vec3(1.06,1.05,1.04),vec3(.74,.62,.50),smoothstep(.35,1.,l)*.62+f*.25)*(.90+.16*h); g=vec3(0.,h-.5,f-.5)*.12; }
  else if(m==5){ b*=.95+.08*fbm(q*6.); float e=A.w>0.?A.w:5.; vec3 p=q*e; vec4 z=n4(p); float k=.0; for(int i=0;i<3;i++){ vec3 h=p*(1.+float(i)*.9)+float(i)*13.7; vec4 y=n4(h); float t=smoothstep(.70,.735,y.x); b=mix(b,i==0?C2:i==1?C3:vec3(.95,.93,.9),t); h*=1.; } g=(n4(q*60.).xyz-.5)*.05; ss=.35; }
  else if(m==10){ float h=nz(vec3(q.x*A.x,q.y*A.y,q.z*A.z)); b*=.92+.12*h; r=clamp(r+(h-.5)*.16,.05,1.); if(A.w>0.) b=mix(b,.55+.45*cos(6.2831853*(q.x*.28+q.y*.35+vec3(.05,.38,.68))),.85)*.95; g=rot(vQ,vec3((h-.5)*.10*step(A.x,A.y),(h-.5)*.10*step(A.y,A.x),0.)); }
  else if(m==11){ if(A.x>0.){ vec3 h=mix(E,vP,E.y/(E.y-vP.y)); if(length(h.xz)>A.x) RECORTA; } em=b*vE; float f=1.-max(0.,dot(N,V)); em*=.62+.55*(1.-f*f); }
`;

/* cielo de los sitios. c0 arriba, c1 medio, c2 horizonte, c3 sol o astro, c4 nube con luz, c5 nube en sombra, mc montañas; so: ángulo, altura y radio del sol
   p1: resplandor, nubes, estrellas, franjas del sol · p2: alto de las montañas, nieve, aurora, nebulosa · p3: alturas a las que cambia el color, tamaño de las nubes, bruma */
const FS_CIELO = GL_HEAD + `precision highp sampler3D; in vec2 u; out vec4 o; uniform sampler3D N3; uniform vec3 Bx,By,Bz,Pj,c0,c1,c2,c3,c4,c5,so,mc; uniform vec4 p1,p2,p3; uniform float az,tc;
vec4 n4(vec3 p){ vec3 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return texture(N3,(i+f+.5)/64.); }
float fbm(vec3 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*n4(p).x; p=p*2.03+7.1; a*=.5; } return v/.97; }
float pico(float x,float s){ float v=0.,a=.5; vec3 p=vec3(x,s,.5); for(int i=0;i<6;i++){ float n=n4(p).x; v+=a*(1.-abs(2.*n-1.)); p=vec3(p.x*2.07+3.1,p.y+4.3,p.z); a*=.48; } return v; }
void main(){ vec2 k=u*2.-1.; vec3 d=normalize(Bx*k.x*Pj.x+By*(k.y+Pj.z)*Pj.y-Bz); float ca=cos(az), sa=sin(az); d=vec3(d.x*ca-d.z*sa,d.y,d.x*sa+d.z*ca); float y=abs(d.y), f=atan(d.x,-d.z), px=fwidth(y)+1e-5;
  vec3 c=mix(c2,c1,smoothstep(0.,p3.x,y)); c=mix(c,c0,smoothstep(p3.x*.6,p3.y,y));
  if(p2.w>0.){ float a=fbm(vec3(f*5.+3.,y*7.,1.)), b=fbm(vec3(f*9.,y*12.+a*2.,5.)); c+=p2.w*(c4*pow(smoothstep(.40,.80,a),1.5)+c5*pow(smoothstep(.45,.85,b),1.5)); }
  if(p1.z>0.) for(int j=0;j<2;j++){ vec2 q=vec2(f,y)*(70.+60.*float(j))+float(j)*9.3, i=floor(q); vec4 h=texture(N3,vec3((i+.5)/64.,.37+.2*float(j))); vec4 h2=texture(N3,vec3((i.yx+.5)/64.,.71)); float r=.05+.09*h2.x*h2.x, l=length(q-i-.3-.4*vec2(h.y,h2.z)); c+=p1.z*step(.60,h.x)*(smoothstep(r,0.,l)+.25*exp(-l*14.)*step(.8,h2.x))*(.65+.35*sin(tc*6.2831853*floor(2.+4.*h.w)+h2.y*40.))*mix(vec3(.75,.85,1.),vec3(1.,.9,.75),h2.w); }
  if(p2.z>0.) for(int j=0;j<3;j++){ float J=float(j), w=n4(vec3(f*2.2+J*7.,J*3.,sin(tc*6.2831853)*.35+J)).x-.5, b=.060+.055*J+w*.10+.012*sin(f*11.+J), e=y-b, ra=.45+.75*n4(vec3(f*46.+w*30.,J*5.,2.)).x; float i=smoothstep(-.016,.020,e)*exp(-max(e,0.)*(13.-2.*J))*(.95-.2*J)*ra*smoothstep(.25,.6,n4(vec3(f*4.+J*11.,9.,sin(tc*6.2831853)*.3)).x+.15); c+=p2.z*i*mix(c4,c5,smoothstep(0.,.13,e)); }
  float g=length(vec2(f-so.x,y-so.y)); if(so.z>0.){ float r=1.-smoothstep(so.z-px,so.z+px,g); if(p1.w>0.){ float z=(so.y+so.z-y)/(2.*so.z), q=z*9.; r*=mix(1.,smoothstep(z*.62-px/so.z*4.5,z*.62+px/so.z*4.5,abs(fract(q)-.5)*2.),step(.30,z)*p1.w); c=mix(c,mix(c3,c4,z),r); } else c=mix(c,c3,r); }
  c+=c3*p1.x*(.55*exp(-g*11.)+.45*exp(-max(0.,g-so.z)*42.)*(1.-p1.w*.5));
  if(p1.y>0.){ vec3 q=vec3(f*p3.z+.10*sin(tc*6.2831853),y*p3.z*3.4,3.); float a=fbm(q), b=fbm(q+vec3(.10*sign(so.x-f),.42,0.)), m=smoothstep(.47,.66,a+.10*smoothstep(.0,.12,y)-.10)*p1.y; c=mix(c,mix(c5,c4,clamp(.45+(a-b)*3.4,0.,1.)),m*smoothstep(.0,.03,y)); }
  if(p2.x>0.) for(int j=0;j<3;j++){ float J=float(j), fr=5.5+J*3.5, h=p2.x*(1.-.27*J)*(.15+1.05*pow(pico(f*fr+J*9.7,J*5.3),1.6)); float m=smoothstep(-px,px,h-y); if(m>0.){ float a=n4(vec3(f*fr*4.6+y*46.,y*60.,J)).x, l=smoothstep(.36,.62,a+.35*(pico(f*fr+J*9.7+.12,J*5.3)-pico(f*fr+J*9.7-.12,J*5.3))); vec3 v=mc*mix(.55,1.15,l); v=mix(v,(p2.z>0.?mix(mc*1.5,vec3(.36,.50,.68)+c4*.10,l):mix(c5,c4,l)*1.02),p2.y*smoothstep(-.012,.010,y-h*(.50+.35*(a-.5))-.004)); v=mix(v,c2,clamp((.62-.24*J)*p3.w+.55*p3.w*smoothstep(.035,.0,y),0.,1.)); c=mix(c,v,m); } }
  o=vec4(max(c,0.),1.); }`;

/* ---------- mallas ---------- */
const Malla = {
  /* v: 10 números por vértice: posición, normal y cuatro libres */
  esfera(a = 40, b = 28) { const v = [], x = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const t = i / a * TAU, f = j / b * PI, s = Math.sin(f), q = [Math.cos(t) * s, Math.cos(f), Math.sin(t) * s]; v.push(...q, ...q, i / a, j / b, 0, 0); } Malla.tira(x, a, b); return { v, x }; },
  tira(x, a, b, o = 0) { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = o + j * (a + 1) + i, q = p + a + 1; x.push(p, p + 1, q, p + 1, q + 1, q); } },
  /* caja de cantos redondeados: el vértice guarda su esquina y su redondeo, así vale para cualquier tamaño */
  caja(k = 3) { const v = [], x = [], ej = [[0, 1, 2], [1, 2, 0], [2, 0, 1]]; for (const [a, b, c] of ej) for (const s of [-1, 1]) { const o = v.length / 10, l = []; for (let i = 0; i <= k; i++) l.push([-1, -1 + i / k]); for (let i = 0; i <= k; i++) l.push([1, i / k]); const m = l.length; for (const [c1, t1] of l) for (const [c2, t2] of l) { const d = [0, 0, 0], e = [0, 0, 0]; d[a] = s; d[b] = Math.tan(t1 * PI / 4); d[c] = Math.tan(t2 * PI / 4); e[a] = s; e[b] = c1; e[c] = c2; const n = V3.n(d); v.push(...n, ...n, ...e, 0); } for (let i = 0; i < m - 1; i++) for (let j = 0; j < m - 1; j++) { const p = o + i * m + j; if (s > 0) x.push(p, p + m, p + 1, p + 1, p + m, p + m + 1); else x.push(p, p + 1, p + m, p + 1, p + m + 1, p + m); } } return { v, x }; },
  /* torno: puntos [r, y] de arriba abajo; las esquinas marcadas con 1 quedan vivas */
  torno(P, a = 72) { const v = [], x = [], T = []; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], n = V3.n([p[1] - q[1], q[0] - p[0], 0]); T.push([p, q, n]); } const s = i => T[Math.max(0, Math.min(T.length - 1, i))][2], sm = (i, k) => k ? s(i) : V3.n([s(i)[0] + s(i - 1)[0], s(i)[1] + s(i - 1)[1], 0]); T.forEach(([p, q, n], i) => { const n0 = p[2] || !i ? n : sm(i), n1 = q[2] || i === T.length - 1 ? n : sm(i + 1), o = v.length / 10; for (const [c, m] of [[p, n0], [q, n1]]) for (let j = 0; j <= a; j++) { const t = j / a * TAU, X = Math.cos(t), Z = Math.sin(t); v.push(c[0] * X, c[1], c[0] * Z, m[0] * X, m[1], m[0] * Z, j / a, c[1], c[0], 0); } Malla.tira(x, a, 1, o); }); return { v, x }; },
  /* prisma a lo largo de z: P es el contorno [x, y] (en estrella alrededor de «c»); las esquinas suaves se redondean solas */
  prisma(P, c, zs = [-1, 1]) { const v = [], x = [], n = P.length; let ar = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } if (ar < 0) P = P.slice().reverse(); c = c || [0, 1].map(k => P.reduce((s, p) => s + p[k], 0) / n); const E = P.map((a, i) => { const b = P[(i + 1) % n]; return V3.n([b[1] - a[1], a[0] - b[0], 0]); }), N = (i, j) => { const a = E[i], b = E[(j + n) % n]; return a[0] * b[0] + a[1] * b[1] > .75 ? V3.n([a[0] + b[0], a[1] + b[1], 0]) : a; }; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], na = N(i, i - 1), nb = N(i, i + 1), o = v.length / 10; for (const z of zs) v.push(...a, z, ...na, 0, 0, 0, 0, ...b, z, ...nb, 0, 0, 0, 0); x.push(o, o + 1, o + 3, o, o + 3, o + 2); } for (const [z, s] of [[zs[0], -1], [zs[1], 1]]) { const o = v.length / 10; v.push(...c, z, 0, 0, s, 0, 0, 0, 0); for (const p of P) v.push(...p, z, 0, 0, s, 0, 0, 0, 0); for (let i = 0; i < n; i++) { const a = o + 1 + i, b = o + 1 + (i + 1) % n; s > 0 ? x.push(o, a, b) : x.push(o, b, a); } } return { v, x }; },
  /* chapa: contorno P (cerrado) estirado a lo largo de z; k: puntos de cada cara, la segunda va de vuelta */
  tiraZ(P, k) { const v = [], x = [], n = P.length, f = (a, b) => { const o = v.length / 10, L = P.slice(a, b), N = L.map((p, i) => { const q = L[Math.max(0, i - 1)], r = L[Math.min(L.length - 1, i + 1)]; return V3.n([r[1] - q[1], q[0] - r[0], 0]); }); L.forEach((p, i) => { for (const z of [-1, 1]) v.push(p[0], p[1], z, ...N[i], 0, 0, 0, 0); }); for (let i = 0; i < L.length - 1; i++) { const p = o + i * 2; x.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); } }; f(0, k); f(k, n); for (const z of [-1, 1]) { const o = v.length / 10; for (const p of P) v.push(p[0], p[1], z, 0, 0, z, 0, 0, 0, 0); for (let i = 0; i < k - 1; i++) x.push(o + i, o + i + 1, o + n - 1 - i, o + i + 1, o + n - 2 - i, o + n - 1 - i); } return { v, x }; },
  plano(n = 1) { const v = [], x = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v.push(i / n * 2 - 1, 0, j / n * 2 - 1, 0, 1, 0, i / n, j / n, 0, 0); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; x.push(p, q, p + 1, p + 1, q, q + 1); } return { v, x }; },
  /* disco polar: muchas vueltas, para superficies de líquido */
  polar(a = 128, b = 48) { const v = [], x = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const t = i / a * TAU, r = j / b; v.push(Math.cos(t) * r, 0, Math.sin(t) * r, 0, 1, 0, i / a, r, 0, 0); } Malla.tira(x, a, b); return { v, x }; },
};
const curva = (cx, cy, r, a0, a1, n = 8) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([Math.max(0, cx + Math.cos(a) * r), cy + Math.sin(a) * r]); } return o; };

class Tres {
  /* calidad en directo: 2 alta, 1 media, 0 baja (app.js la baja si el aparato no llega); los vídeos salen siempre con la máxima */
  static nv = 2;
  static CAL = [[480, 4, 7, 7], [600, 6, 10, 9], [720, 8, 14, 13], [9999, 10, 20, 22]];
  /* foto de arena (mosaico gris sin costuras): de ella salen el tono, la pendiente y los huecos. Se carga una vez; hasta entonces la arena va sólo con su grano dibujado */
  static foto = null; static FT = .0062;
  static carga() {
    return Tres.cg || (Tres.cg = (async () => {
      const i = new Image(); i.src = 'tex/arena.webp?v=1'; await i.decode(); const n = i.naturalWidth, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, n, n), D = d.data, m = n - 1, h = new Uint8Array(n * n), s = new Float32Array(n * n), H = (x, y) => h[(y & m) * n + (x & m)];
      for (let k = 0; k < n * n; k++) h[k] = D[k * 4];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) s[y * n + x] = (H(x, y) * 4 + (H(x - 1, y) + H(x + 1, y) + H(x, y - 1) + H(x, y + 1)) * 2 + H(x - 1, y - 1) + H(x + 1, y - 1) + H(x - 1, y + 1) + H(x + 1, y + 1)) / 16;
      const S = (x, y) => s[(y & m) * n + (x & m)];
      for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const a = (S(x - 2, y) + S(x + 2, y) + S(x, y - 2) + S(x, y + 2) + S(x, y)) / 5; D[k + 1] = 128 + (S(x + 1, y) - S(x - 1, y)) * .8; D[k + 2] = 128 + (S(x, y + 1) - S(x, y - 1)) * .8; D[k + 3] = 255 * clamp((a - 38) / 62, 0, 1); }
      Tres.foto = { n, d: new Uint8Array(D.buffer) };
    })().catch(() => { Tres.cg = null; }));
  }
  fotos() { const gl = this.gl, F = Tres.foto; if (!F || (this.sinF && this.g.fino)) { this.sinF = 1; return 0; } /* un vídeo no cambia de arena a medias */ if (!this.tf) { this.tf = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, this.tf); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, F.n, F.n, 0, gl.RGBA, gl.UNSIGNED_BYTE, F.d); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); } return Tres.FT; }
  static de(g) { if (!g.t3 || g.t3.P0 !== g.P) g.t3 = new Tres(g); g.t3.g = g; return g.t3; }
  constructor(g) {
    Tres.carga(); this.g = g; this.P0 = g.P; const gl = this.gl = g.gl; const f = FS_3D.replace('MATDEC', () => MATDEC).replace('MATSRC', () => MATSRC);
    const U = 'VP B E Lk Kc Sky Gnd Bg0 Bg1 K A A2 C2 C3 LP UP Lr S tt expo al fog N3 Z1 ZU Tm Z1s Nt Fo Ft Cg Rx Fk'; this.p = g.prog(VS_3D, f.replace('RECORTA', '{ }'), U); this.pr2 = () => this.p2 || (this.p2 = g.prog(VS_3D, f.replace('RECORTA', 'discard'), U)); this.ps = g.prog(VS_3D, FS_SOMBRA, 'VP B'); this.M = {}; this.T = {};
    const d = new Uint8Array(64 ** 3 * 4), r = new RNG(77); for (let i = 0; i < d.length; i++) d[i] = r.n() * 256; this.n3 = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_3D, this.n3); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 64, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_3D); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.REPEAT); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.z1 = this.prof(2048); this.zu = this.prof(768); const mk = (c, l) => { const s = gl.createSampler(); gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, c ? gl.COMPARE_REF_TO_TEXTURE : gl.NONE); if (c) gl.samplerParameteri(s, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.samplerParameteri(s, k, l ? gl.LINEAR : gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.samplerParameteri(s, k, gl.CLAMP_TO_EDGE); return s; }; this.sc = mk(1, 1); this.sn = mk(0, 0);
    this.cap = 18432; this.ib = gl.createBuffer(); this.ia = new Float32Array(this.cap * 20); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, this.ia.byteLength, gl.DYNAMIC_DRAW); this.w = 0; this.L = []; this.mu = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); gl.activeTexture(gl.TEXTURE0);
  }
  prof(n) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f, n }; }
  lienzo(w, h) {
    if (w === this.w && h === this.h) return; const gl = this.gl; if (this.w) { gl.deleteFramebuffer(this.fm); gl.deleteRenderbuffer(this.rc); gl.deleteRenderbuffer(this.rz); this.g.free(this.o); } this.w = w; this.h = h;
    this.fm = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fm); this.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.mu, gl.SRGB8_ALPHA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc); this.rz = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rz); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.mu, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rz);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.SRGB8_ALPHA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); this.o = { t, f, w, h };
  }
  /* malla con nombre: la primera vez se crea con f() */
  malla(k, f) { return this.M[k] || (this.M[k] = this.sube(f())); }
  sube({ v, x }, din) {
    const gl = this.gl, m = { n: x.length, vao: gl.createVertexArray(), vb: gl.createBuffer(), xb: gl.createBuffer() }; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, v instanceof Float32Array ? v : new Float32Array(v), din ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.xb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, x instanceof Uint32Array ? x : new Uint32Array(x), gl.STATIC_DRAW); gl.bindVertexArray(null); return m;
  }
  /* malla que cambia en cada fotograma; k: nombre, v: vértices, x: índices (sólo la primera vez) */
  /* r: [desde, hasta] puntos que están cambiando; fuera de ahí (y de los de la vez anterior) no hace falta subir nada */
  viva(k, v, x, r) { const gl = this.gl; let m = this.M[k]; if (!m || m.lv !== v.length || m.lx !== x.length) { if (m) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.xb); } m = this.M[k] = this.sube({ v, x }, true); m.lv = v.length; m.lx = x.length; } else if (r && m.r && m.src === v) { const a = Math.min(r[0], m.r[0]) * 10, b = Math.max(r[1], m.r[1]) * 10; if (b > a) { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferSubData(gl.ARRAY_BUFFER, a * 4, v, a, b - a); } } else { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); } m.r = r; m.src = v; return m; }
  /* tira de colores (capas) o imagen de datos: u es la unidad 5 */
  datos(k, w, h, d, fmt = 'rgba') { const gl = this.gl; let t = this.T[k]; gl.activeTexture(gl.TEXTURE5); const [i, e, ty] = fmt === 'r' ? [gl.R8, gl.RED, gl.UNSIGNED_BYTE] : fmt === 'f' ? [gl.RGBA16F, gl.RGBA, gl.FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (!t || t.w !== w || t.h !== h) { if (t) gl.deleteTexture(t.t); t = this.T[k] = { t: gl.createTexture(), w, h }; gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, e, ty, d); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); } else { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, e, ty, d); } gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.activeTexture(gl.TEXTURE0); return t.t; }

  /* ---- escena ---- */
  /* o: ojo, centro, campo (grados en vertical), luz (dirección), kc, cielo, tierra, bg0 (arriba), bg1 (abajo), radio y centro de la sombra, blando */
  empieza(o) {
    const g = this.g; this.L.length = 0; this.o3 = o = { up: [0, 1, 0], campo: 30, sitio: null, luz: [-.5, .8, .45], kc: [2.1, 2.05, 1.95], cielo: [.62, .66, .74], tierra: [.36, .35, .34], bg0: [.6, .64, .72], bg1: [.72, .74, .8], R: 5, C: [0, 1, 0], blando: 1, ao: .9, expo: 1, banda: 1, ...o }; o.luz = V3.n(o.luz);
    const t = Math.tan(o.campo * PI / 360), n = o.cerca || .5, f = o.lejos || 80, sx = 1 / (t * g.vw / H) * g.s, sy = 1 / (t * g.vh / H) * g.s; this.pr = new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 2 * g.oy / g.vh, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]); this.vw = mira(o.ojo, o.centro, o.up); this.vp = m4(this.pr, this.vw);
    if (o.sitio) { const p = this.pr.slice(); p[9] = -p[9]; const y0 = 2 * (o.sitio.y0 || 0); this.oj2 = [o.ojo[0], y0 - o.ojo[1], o.ojo[2]]; this.vr = mira(this.oj2, [o.centro[0], y0 - o.centro[1], o.centro[2]], o.up); this.pr2r = p; this.vpr = m4(p, this.vr); }
    const R = o.R, e = [0, 1, 2].map(i => o.C[i] + o.luz[i] * R * 2); this.lp = m4(orto(R, 0, R * 4), mira(e, o.C, Math.abs(o.luz[1]) > .98 ? [0, 0, 1] : [0, 1, 0])); this.ual = R * 4; this.up = m4(orto(R, 0, R * 4), mira([o.C[0], o.C[1] + R * 2, o.C[2]], o.C, [0, 0, -1])); return this;
  }
  /* punto del espacio a coordenadas del dibujo; el tercero es la distancia */
  pt(x, y, z) { const m = this.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15], g = this.g; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * g.vw / 2 / g.s, (-(m[1] * x + m[5] * y + m[9] * z + m[13]) / w * g.vh / 2 - g.oy) / g.s, w]; }
  /* m: malla, I: lista de [x,y,z, giro, sx,sy,sz, color, alfa, ox,oy,oz, luz], k: {mat, r, me, rel, A, C2, C3, B (redondeo de cajas), tm, sin (no da sombra), al} */
  pon(m, I, k = {}) { const n0 = this.ni || 0, n = Math.min(I.length, this.cap - n0), a = this.ia; let i = n0 * 20; for (let j = 0; j < n; j++) { const q = I[j], r = q.q || Q0, s = q.s, c = q.c || [1, 1, 1], o = q.o; a[i] = q.x || 0; a[i + 1] = q.y || 0; a[i + 2] = q.z || 0; a[i + 3] = 0; a[i + 4] = r[0]; a[i + 5] = r[1]; a[i + 6] = r[2]; a[i + 7] = r[3]; if (s === undefined) a[i + 8] = a[i + 9] = a[i + 10] = 1; else if (typeof s === 'number') a[i + 8] = a[i + 9] = a[i + 10] = s; else { a[i + 8] = s[0]; a[i + 9] = s[1]; a[i + 10] = s[2]; } a[i + 11] = 0; a[i + 12] = c[0]; a[i + 13] = c[1]; a[i + 14] = c[2]; a[i + 15] = q.a ?? 1; if (o) { a[i + 16] = o[0]; a[i + 17] = o[1]; a[i + 18] = o[2]; } else a[i + 16] = a[i + 17] = a[i + 18] = 0; a[i + 19] = q.l || 0; i += 20; } this.ni = n0 + n; if (n > 0) this.L.push({ m, i: n0, n, k }); }
  /* lo mismo para cientos de piezas guardadas en listas de números (M: Monton o Migas), sin crear objetos en cada fotograma */
  lote(m, M, i0, n, al, k = {}) { const n0 = this.ni || 0; n = Math.min(n, this.cap - n0); if (n <= 0) return; M.vuelca(this.ia, n0 * 20, i0, n, al); this.ni = n0 + n; this.L.push({ m, i: n0, n, k }); }
  fija(m, i) { const gl = this.gl; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); for (let k = 0; k < 5; k++) { gl.enableVertexAttribArray(3 + k); gl.vertexAttribPointer(3 + k, 4, gl.FLOAT, false, 80, i * 80 + k * 16); gl.vertexAttribDivisor(3 + k, 1); } }
  /* lienzo de apoyo: textura del tamaño que sea, con profundidad y niveles de borroso si hacen falta */
  apoyo(k, w, h, z) { const gl = this.gl, A = this.ap3 || (this.ap3 = {}); let a = A[k]; if (a && a.w === w && a.h === h) return a; if (a) { gl.deleteTexture(a.t); gl.deleteFramebuffer(a.f); if (a.z) gl.deleteRenderbuffer(a.z); }
    a = A[k] = { w, h, t: gl.createTexture(), f: gl.createFramebuffer() }; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.texStorage2D(gl.TEXTURE_2D, z ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.SRGB8_ALPHA8, w, h); for (const [x, v] of [[gl.TEXTURE_MIN_FILTER, z ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, x, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, a.t, 0); if (z) { a.z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, a.z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, a.z); } return a; }
  /* cubo de 12 caras para los reflejos de miles de cubitos */
  dado() { return this.malla('dado12', () => { const v = [], x = []; for (let e = 0; e < 3; e++) for (const s of [-1, 1]) { const o = v.length / 10; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[e] = s; n[e] = s; p[(e + 1) % 3] = a; p[(e + 2) % 3] = b; v.push(...p, ...n, 0, 0, 0, 0); } x.push(...(s > 0 ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]).map(k => k + o)); } return { v, x }; }); }
  /* sitio: pinta el cielo, el reflejo del suelo (la escena vista desde debajo) y deja el cielo puesto de fondo */
  entorno(si, C, pasa, tx, fino) {
    const gl = this.gl, g = this.g, q = this.pcie || (this.pcie = g.prog(VS_FULL, FS_CIELO, 'Bx By Bz Pj N3 az c0 c1 c2 c3 c4 c5 so p1 p2 p3 mc tc')), copia = this.pc || (this.pc = g.prog(VS_FULL, GL_HEAD + 'in vec2 u; uniform sampler2D T; out vec4 o; void main(){ o=vec4(texture(T,u).rgb,1.); }', 'T').p);
    const pinta = (a, V, P) => { gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, a.w, a.h); gl.useProgram(q.p); gl.uniform3f(q.Bx, V[0], V[4], V[8]); gl.uniform3f(q.By, V[1], V[5], V[9]); gl.uniform3f(q.Bz, V[2], V[6], V[10]); gl.uniform3f(q.Pj, 1 / P[0], 1 / P[5], P[9]); gl.uniform1i(q.N3, 2); gl.uniform1f(q.az, si.az); for (const k of ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'so', 'mc']) gl.uniform3fv(q[k], si[k]); for (const k of ['p1', 'p2', 'p3']) gl.uniform4fv(q[k], si[k]); gl.uniform1f(q.tc, si.tc || 0); g.full(); };
    const pega = t => { gl.useProgram(copia); tx(0, t); gl.uniform1i(gl.getUniformLocation(copia, 'T'), 0); g.full(); };
    gl.disable(gl.DEPTH_TEST); const w = this.w, h = this.h, w2 = Math.max(2, w >> 1), h2 = Math.max(2, h >> 1), a = this.apoyo('ci', w, h), b = this.apoyo('cr', w2, h2), x = this.apoyo('rx', w2, h2, 1); pinta(a, this.vw, this.pr); pinta(b, this.vr, this.pr2r);
    gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.viewport(0, 0, w2, h2); gl.clear(gl.DEPTH_BUFFER_BIT); pega(b.t); gl.enable(gl.DEPTH_TEST); tx(8, b.t); const lim = !fino && Tres.nv < 1 ? 1500 : 1e9; pasa({ vp: this.vpr, E: this.oj2, w: w2, h: h2, n: [4, 5, 4], fk: [1, 0, 0] }, this.L.filter(d => d.k.mat !== 'suelo' && d.n < lim && (d.k.al ?? 1) >= 1).map(d => d.n > 2000 && d.m === (this.M && this.M.cubito3 || 0) ? { ...d, m: this.dado() } : d)); tx(9, x.t); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fm); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); pega(a.t); gl.enable(gl.DEPTH_TEST); tx(8, a.t);
  }
  /* post: recibe el fotograma ya dibujado (this.o) en vez de pasarlo a «main» (lo usa el revelado de estudio.js) */
  acaba(post) {
    const gl = this.gl, g = this.g, o = this.o3, [an, n1, n2, n3] = Tres.CAL[g.fino ? 3 : Tres.nv]; g.flush(); const esc = Math.min(1, an / Math.max(1, g.w * W / g.vw)); this.lienzo(Math.max(2, Math.round(g.w * esc)), Math.max(2, Math.round(g.h * esc)));
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ia, 0, (this.ni || 0) * 20); this.ni = 0; gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE);
    const dib = d => { this.fija(d.m, d.i); gl.drawElementsInstanced(gl.TRIANGLES, d.m.n, gl.UNSIGNED_INT, 0, d.n); }, recorta = k => k.mat === 'luz' && k.A && k.A[0] > 0;
    gl.useProgram(this.ps.p); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); for (const [z, m] of [[this.z1, this.lp], [this.zu, this.up]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, z.f); gl.viewport(0, 0, z.n, z.n); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(this.ps.VP, false, m); for (const d of this.L) { if (d.k.sin || (z === this.zu && d.k.sinU)) continue; gl.uniform1f(this.ps.B, d.k.B || 0); dib(d); } } gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fm); gl.viewport(0, 0, this.w, this.h); gl.clearColor(...o.bg0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); const f = this.pf || (this.pf = g.prog(VS_FULL, GL_HEAD + 'in vec2 u; uniform vec3 A,B; out vec4 o; vec3 aces(vec3 x){ x*=.82; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } void main(){ o=vec4(aces(mix(B,A,smoothstep(0.,1.,u.y+.10*(u.x-.5)))),1.); }', 'A B')); gl.useProgram(f.p); gl.uniform3fv(f.A, o.bg0); gl.uniform3fv(f.B, o.bg1); g.full(); gl.enable(gl.DEPTH_TEST);
    /* primero sólo la profundidad: luego cada punto se sombrea una vez, y no una por cada pieza que tape */
    gl.useProgram(this.ps.p); gl.uniformMatrix4fv(this.ps.VP, false, this.vp); gl.colorMask(false, false, false, false); for (const d of this.L) if ((d.k.al ?? 1) >= 1 && !recorta(d.k)) { gl.uniform1f(this.ps.B, d.k.B || 0); dib(d); } gl.colorMask(true, true, true, true);
    const tx = (u, t, tg = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(tg, t); }; tx(2, this.n3, gl.TEXTURE_3D); tx(3, this.z1.t); tx(4, this.zu.t); tx(6, this.z1.t); gl.bindSampler(3, this.sn); gl.bindSampler(4, this.sn); gl.bindSampler(6, this.sc); if (!this.t0) this.t0 = this.datos('nada', 1, 1, new Uint8Array([255, 255, 255, 255]));
    const ft = this.fotos(); tx(7, this.tf || this.t0);
    const si = o.sitio, C1 = { vp: this.vp, E: o.ojo, w: this.w, h: this.h, n: [n1, n2, n3], fk: si ? [1, ...(this.velo3 || [0, 0])] : [0, 0, 0] }, R = o.R, pone = (p, C) => {
      gl.useProgram(p.p); gl.uniformMatrix4fv(p.VP, false, C.vp); gl.uniformMatrix4fv(p.LP, false, this.lp); gl.uniformMatrix4fv(p.UP, false, this.up); gl.uniform3fv(p.E, C.E); gl.uniform3fv(p.Lk, o.luz); gl.uniform3fv(p.Kc, o.kc); gl.uniform3fv(p.Sky, o.cielo); gl.uniform3fv(p.Gnd, o.tierra); gl.uniform3fv(p.Bg0, o.bg0); gl.uniform3fv(p.Bg1, o.bg1); gl.uniform1f(p.tt, o.t || 0); gl.uniform1f(p.expo, o.expo); gl.uniform3i(p.Nt, ...C.n); gl.uniform1i(p.Cg, 8); gl.uniform1i(p.Rx, 9); gl.uniform3fv(p.Fk, C.fk);
      gl.uniform4f(p.Lr, .045 * o.blando * 5 / R, 2 * R / 2048 * 1.0, .5 * o.blando, .0006); gl.uniform2f(p.S, R * 4, R); gl.uniform4f(p.A2, C.w, C.h, o.ao, o.banda); gl.uniform1i(p.N3, 2); gl.uniform1i(p.Z1, 3); gl.uniform1i(p.ZU, 4); gl.uniform1i(p.Tm, 5); gl.uniform1i(p.Z1s, 6); gl.uniform1i(p.Fo, 7); gl.uniform1f(p.Ft, ft); return p;
    };
    const pasa = (C, L) => { let p = null, ya = new Set(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const d of L) { const k = d.k, A = k.A || [0, 0, 0, 0], al = k.al ?? 1, q = recorta(k) ? this.pr2() : this.p; if (q !== p) { p = q; if (ya.has(q)) gl.useProgram(q.p); else { pone(q, C); ya.add(q); } } gl.uniform4f(p.K, MAT[k.mat || 'liso'], k.r ?? .5, k.me || 0, k.rel || 0); gl.uniform4f(p.A, A[0], A[1] || 0, A[2] || 0, A[3] || 0); gl.uniform3fv(p.C2, k.C2 || [.2, .2, .2]); gl.uniform3fv(p.C3, k.C3 || [.8, .6, .3]); gl.uniform1f(p.B, k.B || 0); gl.uniform1f(p.al, al); gl.uniform1f(p.fog, k.fog || 0); tx(5, k.tm || this.t0); if (al < 1) { gl.enable(gl.BLEND); if (k.nz) gl.depthMask(false); } dib(d); if (al < 1) { gl.disable(gl.BLEND); gl.depthMask(true); } } };
    tx(8, this.t0); tx(9, this.t0);
    if (si) this.entorno(si, C1, pasa, tx, g.fino);
    pasa(C1, this.L);
    for (const u of [3, 4, 6]) gl.bindSampler(u, null); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fm); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.o.f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (post) return post(this); g.bind('main'); gl.disable(gl.BLEND); const q = g.P.text; gl.useProgram(this.pc || (this.pc = g.prog(VS_FULL, GL_HEAD + 'in vec2 u; uniform sampler2D T; out vec4 o; void main(){ o=vec4(texture(T,u).rgb,1.); }', 'T').p)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.o.t); gl.uniform1i(gl.getUniformLocation(this.pc, 'T'), 0); g.full(); gl.enable(gl.BLEND); g.lleno = true;
  }
}
