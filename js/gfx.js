/* gfx.js: dibujo con WebGL2. Discos, aros, cajas y cintas con borde suave,
   capas de estela y pintura en coma flotante, líquido por campo y brillo final. */
'use strict';

const GL_HEAD = '#version 300 es\nprecision highp float;\n';

const VS_SDF = GL_HEAD + `
layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b;
layout(location=3) in vec4 c; layout(location=4) in vec4 d;
uniform vec4 V; uniform vec2 R; uniform float px;
out vec2 p; flat out vec2 h; flat out vec2 k; flat out vec4 col; flat out vec4 e;
void main(){ h=a.zw; vec2 g=h+px*1.5; p=q*g;
  vec2 w=vec2(p.x*b.x-p.y*b.y,p.x*b.y+p.y*b.x)+a.xy-V.xy;
  w=vec2(w.x*R.x-w.y*R.y,w.x*R.y+w.y*R.x);
  gl_Position=vec4(w*V.zw,0.,1.); k=b.zw; col=c; e=d; }`;

const FS_SDF = GL_HEAD + `
in vec2 p; flat in vec2 h; flat in vec2 k; flat in vec4 col; flat in vec4 e; uniform float px; out vec4 o;
void main(){
  int t=int(k.x+.5); float r=k.y,s=0.,a=col.a; vec3 c=col.rgb;
  if(t==0){ float L=length(p); s=L-r;
    if(e.x>0.){ vec2 q=p/r; vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));
      float f=dot(n,vec3(-.40,-.62,.675));
      c*=mix(1.,.55+.70*smoothstep(-.75,1.,f),e.x);
      c+=e.y*pow(max(0.,dot(n,vec3(-.35,-.54,.765))),26.)*(.35+.65*c+.25); } }
  else if(t==1){ s=abs(length(p)-r)-e.x; }
  else if(t==2){ vec2 q=abs(p)-h+r; s=length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
  else if(t==3){ float L=length(p/h); a*=pow(max(0.,1.-L),e.x); }
  else if(t==4){ float n=3.14159265/e.x; float m=mod(atan(p.x,-p.y)+n,2.*n)-n; vec2 q=length(p)*vec2(cos(m),abs(sin(m)));
    float R=r-e.y/cos(n); q-=R*vec2(cos(n),sin(n)); q.y+=clamp(-q.y,0.,R*sin(n)); s=length(q)*sign(q.x)-e.y; }
  else if(t==5){ vec2 q=abs(p); float d=e.x, b=sqrt(max(0.,r*r-d*d)); s=((q.y-b)*d>q.x*b)?length(q-vec2(0.,b)):length(q-vec2(-d,0.))-r; }
  else { float L=dot(p,p)/(r*r); a*=L<1.?(1.-L)*(1.-L)*(1.-L):0.; }
  if(t!=3&&t!=6) a*=clamp(.5-s/px,0.,1.);
  if(a<.0015) discard;
  o=vec4(c*a,a*(1.-e.w)); }`;

const VS_TRI = GL_HEAD + `
layout(location=0) in vec2 q; layout(location=1) in vec4 c; layout(location=2) in vec3 e;
uniform vec4 V; uniform vec2 R; out vec4 col; out vec3 f;
void main(){ vec2 w=q-V.xy; w=vec2(w.x*R.x-w.y*R.y,w.x*R.y+w.y*R.x); gl_Position=vec4(w*V.zw,0.,1.); col=c; f=e; }`;
const FS_TRI = GL_HEAD + `
in vec4 col; in vec3 f; uniform float px; out vec4 o;
void main(){ float a=col.a; if(f.y>0.) a*=clamp((1.-abs(f.x))*f.y/px-.5,0.,1.); if(a<.0015) discard; o=vec4(col.rgb*a,a*(1.-f.z)); }`;

const VS_FULL = GL_HEAD + `out vec2 u; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); u=q; gl_Position=vec4(q*2.-1.,0.,1.); }`;
const FS_BG = GL_HEAD + `in vec2 u; uniform vec3 A,B; uniform float asp; out vec4 o;
void main(){ vec2 q=(u-vec2(.5,.52))*vec2(1.,asp*.72); o=vec4(mix(A,B,smoothstep(0.,.95,length(q)*1.18)),1.); }`;
const FS_LAYER = GL_HEAD + `in vec2 u; uniform sampler2D T; uniform vec4 M; uniform vec2 O; uniform vec2 S; uniform float cy; uniform float add; out vec4 o;
void main(){ vec2 q=(u-.5)*S-O-vec2(0.,cy); q=(vec2(q.x*M.x+q.y*M.y,-q.x*M.y+q.y*M.x)*M.z+vec2(0.,cy))/S+.5;
  vec4 c=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?vec4(0.):texture(T,q); o=vec4(c.rgb*M.w,c.a*M.w*(1.-add)); }`;
const FS_DOWN = GL_HEAD + `in vec2 u; uniform sampler2D T; uniform vec2 t; uniform float first; out vec4 o;
void main(){ vec3 c=texture(T,u).rgb*4.; c+=texture(T,u+t*vec2(1.,1.)).rgb+texture(T,u+t*vec2(-1.,1.)).rgb+texture(T,u+t*vec2(1.,-1.)).rgb+texture(T,u+t*vec2(-1.,-1.)).rgb;
  c*=.125; if(first>.5){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(.02,.55,m); c=min(c,vec3(6.)); } o=vec4(c,1.); }`;
const FS_UP = GL_HEAD + `in vec2 u; uniform sampler2D T; uniform vec2 t; out vec4 o;
void main(){ vec3 c=texture(T,u+t*vec2(-2.,0.)).rgb+texture(T,u+t*vec2(2.,0.)).rgb+texture(T,u+t*vec2(0.,-2.)).rgb+texture(T,u+t*vec2(0.,2.)).rgb;
  c+=2.*(texture(T,u+t).rgb+texture(T,u-t).rgb+texture(T,u+t*vec2(1.,-1.)).rgb+texture(T,u+t*vec2(-1.,1.)).rgb); o=vec4(c/12.,1.); }`;
const FS_END = GL_HEAD + `in vec2 u; uniform sampler2D T,B; uniform vec4 P; uniform vec3 F,A,C; uniform float seed,asp,lat; uniform vec3 Z; out vec4 o;
float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031+seed); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec2 z=(u-.5)/(1.+.03*lat)+.5; vec3 c=texture(T,z).rgb; if(P.x>0.) c+=texture(B,z).rgb*P.x*(1.+.7*lat);
  float d=length((u-.5)*vec2(.9,1.)); c*=1.-P.y*smoothstep(.35,.85,d);
  if(Z.y>0.){ vec2 q=(u-vec2(.5,.52))*vec2(1.,asp*.72); c=mix(mix(A,C,smoothstep(0.,.95,length(q)*1.18))*(1.-P.y*smoothstep(.35,.85,d)),c,smoothstep(Z.x,Z.x+Z.y,(.5-u.y)*Z.z)); }
  c=mix(c,F,P.z);
  if(P.w>0.){ vec2 q=(u-vec2(.5,.52))*vec2(1.,asp*.72); c=mix(c,mix(A,C,smoothstep(0.,.95,length(q)*1.18))*(1.-P.y*smoothstep(.35,.85,d)),P.w); }
  float m=max(c.r,max(c.g,c.b)); if(m>1.){ vec3 n=c/m; c=mix(n,vec3(1.),1.-exp(-(m-1.)*.55)); }
  c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(hs(gl_FragCoord.xy)+hs(gl_FragCoord.xy+17.3)-1.)/255.; o=vec4(c,1.); }`;
const FS_LIQ = GL_HEAD + `in vec2 u; uniform sampler2D T; uniform vec2 t; uniform vec4 P; uniform vec3 K; out vec4 o;
void main(){ vec4 c=texture(T,u); float w=max(fwidth(c.a)*.75,P.y); float a=smoothstep(P.x-w,P.x+w,c.a); if(a<.003) discard;
  float x=texture(T,u+vec2(t.x,0.)).a-texture(T,u-vec2(t.x,0.)).a, y=texture(T,u+vec2(0.,t.y)).a-texture(T,u-vec2(0.,t.y)).a;
  vec3 q=c.rgb/max(c.a,1e-4); float e=exp(-max(0.,c.a-P.x)*P.w); vec3 n=normalize(vec3(-x,-y,.55));
  float l=dot(n,normalize(vec3(-.45,.7,.6))); q*=mix(1.,.72+.42*smoothstep(-.4,1.,l),P.z);
  q+=P.z*e*pow(max(0.,l),7.)*K*.8; o=vec4(q*a,a); }`;
const FS_GRID = GL_HEAD + `in vec2 u; uniform sampler2D T; uniform vec4 Q; uniform vec2 S,N; uniform vec4 P; out vec4 o;
void main(){ vec2 w=(u-.5)*S; w.y=-w.y; vec2 q=(w-Q.xy)/Q.zw+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) discard;
  vec4 c=texture(T,q); if(P.x>.5){ vec4 up=texture(T,q-vec2(0.,1./N.y)), lf=texture(T,q-vec2(1./N.x,0.));
    float ed=(1.-up.a)*.55+(1.-lf.a)*.18; c.rgb*=1.+ed*P.y; }
  if(c.a<.01) discard; vec3 l=mix(c.rgb/12.92,pow((c.rgb+.055)/1.055,vec3(2.4)),step(.04045,c.rgb)); o=vec4(l*c.a,c.a*(1.-P.z)); }`;

const FS_TEXT = GL_HEAD + `in vec2 u; uniform sampler2D T; out vec4 o; void main(){ o=texture(T,vec2(u.x,1.-u.y)); }`;

/* letras dentro de la escena: r es el relleno y a el relleno con su borde oscuro */
const VS_LET = GL_HEAD + `layout(location=0) in vec2 q; layout(location=1) in vec2 e; uniform vec4 V; uniform vec2 R; out vec2 u;
void main(){ vec2 w=q-V.xy; w=vec2(w.x*R.x-w.y*R.y,w.x*R.y+w.y*R.x); gl_Position=vec4(w*V.zw,0.,1.); u=e; }`;
const FS_LET = GL_HEAD + `in vec2 u; uniform sampler2D T; uniform vec4 C; out vec4 o; void main(){ vec4 c=texture(T,u); if(c.a<.01) discard; o=vec4(C.rgb*c.r*C.a,c.a*C.a); }`;
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-+!?xs' %=/,°", LC = 144, LF = 88, LK = 8, LFONT = '700 ' + LF + 'px Unbounded,Figtree,sans-serif';
let ABC = null;                                            // se rehace una vez si la fuente llega más tarde
function abecedario() {
  const ok = !!window.letrasOk; if (ABC && ABC.ok === ok) return ABC; const c = document.createElement('canvas'), x = c.getContext('2d'), f = Math.ceil(LETRAS.length / LK), an = {}; c.width = LC * LK; c.height = LC * f; x.font = LFONT; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = 17; x.strokeStyle = '#000'; x.fillStyle = '#fff'; const m = x.measureText('H'), alto = m.actualBoundingBoxAscent || LF * .7;
  [...LETRAS].forEach((l, i) => { const X = (i % LK + .5) * LC, Y = (Math.floor(i / LK) + .5) * LC + alto / 2; an[l] = [i, x.measureText(l).width / LF]; x.strokeText(l, X, Y); x.fillText(l, X, Y); }); return ABC = { c, f, an, ok };
}

/* imagen final a planos Y, U y V en rango de vídeo (BT.709), listos para el codificador */
const FS_YUV = GL_HEAD + `uniform sampler2D T; uniform ivec2 S; out vec4 o; const vec3 K=vec3(.2126,.7152,.0722);
vec3 px(int x,int y){ return texelFetch(T,ivec2(x,S.y-1-y),0).rgb; }
float Y(vec3 c){ return (16.+219.*dot(c,K))/255.; }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); if(p.y<S.y){ int x=p.x*4; o=vec4(Y(px(x,p.y)),Y(px(x+1,p.y)),Y(px(x+2,p.y)),Y(px(x+3,p.y))); return; }
  int r=p.y-S.y, w=S.x/2; bool v=r>=S.y/4; if(v) r-=S.y/4;
  vec4 z; for(int i=0;i<4;i++){ int b=p.x*4+i, k=b>=w?1:0, x=(b-k*w)*2, y=(r*2+k)*2; vec3 c=(px(x,y)+px(x+1,y)+px(x,y+1)+px(x+1,y+1))*.25; float l=dot(c,K); z[i]=(128.+224.*(v?(c.r-l)/1.5748:(c.b-l)/1.8556))/255.; } o=z; }`;

class Gfx {
  constructor(cv) {
    this.cv = cv; this.init();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    cv.addEventListener('webglcontextrestored', () => { this.lost = false; const w = this.w, h = this.h; this.w = 0; this.init(); this.size(w, h); });
  }
  init() {
    const gl = this.gl = this.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const P = (v, f, u) => this.prog(v, f, u);
    this.P = {
      sdf: P(VS_SDF, FS_SDF, 'V R px'), tri: P(VS_TRI, FS_TRI, 'V R px'), bg: P(VS_FULL, FS_BG, 'A B asp'),
      layer: P(VS_FULL, FS_LAYER, 'T M O S add cy'), down: P(VS_FULL, FS_DOWN, 'T t first'), up: P(VS_FULL, FS_UP, 'T t'),
      end: P(VS_FULL, FS_END, 'T B P F A C Z seed asp lat'), liq: P(VS_FULL, FS_LIQ, 'T t P K'), grid: P(VS_FULL, FS_GRID, 'T Q S N P'), text: P(VS_FULL, FS_TEXT, 'T'), let: P(VS_LET, FS_LET, 'V R px T C'),
    };
    // lote de formas
    this.NI = 6000; this.ia = new Float32Array(this.NI * 16); this.ni = 0;
    this.vaoS = gl.createVertexArray(); gl.bindVertexArray(this.vaoS);
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.bi = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bi); gl.bufferData(gl.ARRAY_BUFFER, this.ia.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    // lote de triángulos
    this.NV = 60000; this.va = new Float32Array(this.NV * 9); this.nv = 0; this.xa = new Uint32Array(this.NV * 3); this.nx = 0;
    this.vaoT = gl.createVertexArray(); gl.bindVertexArray(this.vaoT);
    this.bv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bv); gl.bufferData(gl.ARRAY_BUFFER, this.va.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, 8);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24);
    this.bx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.xa.byteLength, gl.DYNAMIC_DRAW);
    this.vaoL = gl.createVertexArray(); gl.bindVertexArray(this.vaoL); this.bl2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bl2); this.la = new Float32Array(40 * 24); gl.bufferData(gl.ARRAY_BUFFER, this.la.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8); this.lt = this.lo = null;
    this.vaoF = gl.createVertexArray(); gl.bindVertexArray(null);
    this.L = {}; this.bl = []; this.tex = null; this.rx = new Float32Array(4000); this.ry = new Float32Array(4000); this.rw = new Float32Array(4000); this.rc = []; this.ra = new Float32Array(4000); this.rn = 0;
    this.a = 1; this.frame = 0; this.Y = null; this.tt = null; this.s = this.s || 1; this.oy = this.oy || 0;
  }
  prog(v, f, u) {
    const gl = this.gl;
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p); const r = { p }; for (const n of u.split(' ')) r[n] = gl.getUniformLocation(p, n); return r;
  }
  target(w, h, clear = true) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (clear) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    return { t, f, w, h };
  }
  free(o) { if (o) { this.gl.deleteTexture(o.t); this.gl.deleteFramebuffer(o.f); } }
  size(w, h, cover = this.cover || false) {                          // tamaño en píxeles; vh es el alto lógico visible
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    if (w === this.w && h === this.h && cover === this.cover) return; this.cover = cover;
    const gl = this.gl, old = this.L; this.w = this.cv.width = w; this.h = this.cv.height = h; { const k = cover ? w / W : Math.min(w / W, h / H); this.vw = w / k; this.vh = h / k; } this.L = {};
    for (const n in old) {
      if (n === 'trail' || n === 'paint') { const o = old[n], t = this.layer(n); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, o.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.f); gl.blitFramebuffer(0, 0, o.w, o.h, 0, 0, t.w, t.h, gl.COLOR_BUFFER_BIT, gl.LINEAR); }
      this.free(old[n]);
    }
    this.bl.forEach(b => this.free(b)); this.bl = [];
    let bw = w, bh = h; for (let i = 0; i < 6; i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); this.bl.push(this.target(bw, bh)); }
  }
  layer(n) { return this.L[n] || (this.L[n] = n === 'field' ? this.target(this.w >> 1, this.h >> 1) : this.target(this.w, this.h)); }
  wipe(n) { if (this.L[n]) { const gl = this.gl; this.flush(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.L[n].f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (this.cur) this.bind(this.cur); } }
  reset() { for (const n of ['trail', 'paint', 'field']) this.wipe(n); this.grid0 = null; }

  /* ---- fotograma ---- */
  begin(look, alpha = 1) {
    const gl = this.gl; this.look = look; this.lleno = false; this.a = alpha; this.ni = this.nv = this.nx = 0; this.mode = 0; this.flashA = 0; this.out = 0; this.lat = 0; this.vig = look.dark ? .24 : .08; this.bloom = look.bloom;
    this.cam(0, 0, 1, 0, true); gl.disable(gl.DEPTH_TEST); this.bind('main'); gl.disable(gl.BLEND);
    const p = this.P.bg; gl.useProgram(p.p); gl.uniform3fv(p.A, look.bg0); gl.uniform3fv(p.B, look.bg1); gl.uniform1f(p.asp, this.h / this.w); this.full(); gl.enable(gl.BLEND);
  }
  bind(n) { const gl = this.gl, t = this.layer(n); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.w, t.h); this.cur = n; this.ppu = t.w / this.vw; gl.blendEquation(gl.FUNC_ADD); if (n === 'field') gl.blendFunc(gl.ONE, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
  /* max: gana el color más fuerte, así una estela hecha de muchos tramos no marca las uniones */
  to(n, max) { this.flush(); this.bind(n); if (max) this.gl.blendEquation(this.gl.MAX); if (n === 'field') { const gl = this.gl; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  full() { const gl = this.gl; gl.bindVertexArray(this.vaoF); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  cam(x, y, z = 1, rot = 0, raw) { if (!raw) this.flush(); this.cx = x; this.cy = y; this.cz = z; this.cr = rot; }
  /* encoge (s) y baja (oy) toda la escena para dejar sitio a la frase; f: alto del desvanecido bajo las letras */
  marco([s, oy, f = 46] = [1, 0]) { this.s = s; this.oy = oy; this.ft = f; }
  px() { return 1 / (this.ppu * this.cz * this.s); }
  setView(p) { const gl = this.gl, z = this.cz * this.s, c = Math.cos(this.cr), s = Math.sin(this.cr), o = this.oy / z; gl.useProgram(p.p); gl.uniform4f(p.V, this.cx - o * s, this.cy - o * c, z * 2 / this.vw, -z * 2 / this.vh); gl.uniform2f(p.R, Math.cos(this.cr), Math.sin(this.cr)); gl.uniform1f(p.px, this.px()); }
  flush() {
    const gl = this.gl;
    if (this.ni) { this.setView(this.P.sdf); gl.bindVertexArray(this.vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, this.bi); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ia, 0, this.ni * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.ni); this.ni = 0; }
    if (this.nx) { this.setView(this.P.tri); gl.bindVertexArray(this.vaoT); gl.bindBuffer(gl.ARRAY_BUFFER, this.bv); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.va, 0, this.nv * 9); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.xa, 0, this.nx); gl.drawElements(gl.TRIANGLES, this.nx, gl.UNSIGNED_INT, 0); }
    this.nv = this.nx = 0;
  }
  /* ---- formas ---- */
  put(x, y, hw, hh, co, si, k, r, c, a, p1, p2, p3, add) {
    if (this.nx) this.flush(); if (this.ni >= this.NI) this.flush();
    const A = this.ia; let i = this.ni++ * 16;
    A[i++] = x; A[i++] = y; A[i++] = hw; A[i++] = hh; A[i++] = co; A[i++] = si; A[i++] = k; A[i++] = r;
    A[i++] = c[0]; A[i++] = c[1]; A[i++] = c[2]; A[i++] = a; A[i++] = p1; A[i++] = p2; A[i++] = p3; A[i] = add;
  }
  ball(x, y, r, c, a = 1) { this.put(x, y, r, r, 1, 0, 0, r, c, a, this.look.shade, this.look.spec, 0, 0); }
  disc(x, y, r, c, a = 1, add = 0) { this.put(x, y, r, r, 1, 0, 0, r, c, a, 0, 0, 0, add); }
  ring(x, y, r, w, c, a = 1, add = 0) { const h = r + w / 2; this.put(x, y, h, h, 1, 0, 1, r, c, a, w / 2, 0, 0, add); }
  box(x, y, w, h, ang, rd, c, a = 1, add = 0) { this.put(x, y, w / 2, h / 2, Math.cos(ang), Math.sin(ang), 2, Math.min(rd, w / 2, h / 2), c, a, 0, 0, 0, add); }
  seg(x1, y1, x2, y2, w, c, a = 1, add = 0) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1e-6; this.put((x1 + x2) / 2, (y1 + y2) / 2, l / 2 + w / 2, w / 2, dx / l, dy / l, 2, w / 2, c, a, 0, 0, 0, add); }
  glow(x, y, r, c, a = 1, pw = 2.4) { const L = this.look; this.put(x, y, r, r, 1, 0, 3, r, c, a * L.glow, pw, 0, 0, L.dark ? 1 : L.mid ? .7 : 0); }
  shadow(x, y, r, a = .25) { if (!this.look.light) return; this.put(x + r * .12, y + r * .32, r * 1.45, r * 1.45, 1, 0, 3, r, this.look.ink, a, 1.7, 0, 0, 0); }
  gon(x, y, r, n, rd, ang, c, a = 1, add = 0) { this.put(x, y, r, r, Math.cos(ang), Math.sin(ang), 4, r, c, a, n, rd, 0, add); }
  petal(x, y, len, wid, ang, c, a = 1, add = 0) { const L = len / 2, w = wid / 2, r = (L * L + w * w) / (2 * w), d = r - w; this.put(x, y, w, L, Math.cos(ang), Math.sin(ang), 5, r, c, a, d, 0, 0, add); }
  kern(x, y, r, c, a = 1) { this.put(x, y, r, r, 1, 0, 6, r, c, a, 0, 0, 0, 0); }

  vert(x, y, c, a, e, hw, add) { const A = this.va; let i = this.nv * 9; A[i++] = x; A[i++] = y; A[i++] = c[0]; A[i++] = c[1]; A[i++] = c[2]; A[i++] = a; A[i++] = e; A[i++] = hw; A[i] = add; return this.nv++; }
  room(v, x) { if (this.ni) this.flush(); if (this.nv + v > this.NV || this.nx + x > this.xa.length) this.flush(); }
  tri(x1, y1, x2, y2, x3, y3, c, a = 1, add = 0) { this.room(3, 3); const X = this.xa, i = this.vert(x1, y1, c, a, 0, 0, add); this.vert(x2, y2, c, a, 0, 0, add); this.vert(x3, y3, c, a, 0, 0, add); X[this.nx++] = i; X[this.nx++] = i + 1; X[this.nx++] = i + 2; }
  tria(x1, y1, x2, y2, x3, y3, c, a = 1) { this.tri(x1, y1, x2, y2, x3, y3, c, a); const w = this.px() * 1.5; this.rb(); this.rp(x1, y1, w, c, a); this.rp(x2, y2, w, c, a); this.rp(x3, y3, w, c, a); this.re(true); }
  quad(x1, y1, x2, y2, x3, y3, x4, y4, c, a = 1, add = 0, c2 = c) { this.room(4, 6); const X = this.xa, i = this.vert(x1, y1, c, a, 0, 0, add); this.vert(x2, y2, c, a, 0, 0, add); this.vert(x3, y3, c2, a, 0, 0, add); this.vert(x4, y4, c2, a, 0, 0, add); X[this.nx++] = i; X[this.nx++] = i + 1; X[this.nx++] = i + 2; X[this.nx++] = i; X[this.nx++] = i + 2; X[this.nx++] = i + 3; }
  /* polígono en abanico: c centro, c2 borde */
  poly(xs, ys, n, c, a = 1, c2 = c, cx, cy, aa = true) {
    if (cx === undefined) { cx = cy = 0; for (let i = 0; i < n; i++) { cx += xs[i]; cy += ys[i]; } cx /= n; cy /= n; }
    this.room(n + 1, n * 3); const X = this.xa, k = this.vert(cx, cy, c, a, 0, 0, 0);
    for (let i = 0; i < n; i++) this.vert(xs[i], ys[i], c2, a, 0, 0, 0);
    for (let i = 0; i < n; i++) { X[this.nx++] = k; X[this.nx++] = k + 1 + i; X[this.nx++] = k + 1 + (i + 1) % n; }
    if (aa) { this.rb(); for (let i = 0; i < n; i++) this.rp(xs[i], ys[i], this.px() * 1.6, c2, a); this.re(true); }
  }
  /* cinta: rb() empieza, rp(x,y,ancho,color,alfa) añade punto, re(cerrada, aditivo) dibuja */
  rb() { this.rn = 0; }
  rp(x, y, w, c, a = 1) { const i = this.rn; if (i > 3998) return; this.rx[i] = x; this.ry[i] = y; this.rw[i] = w; this.rc[i] = c; this.ra[i] = a; this.rn++; }
  re(closed = false, add = 0) {
    const n = this.rn; if (n < 2) return; this.room(n * 2 + 2, n * 6 + 6);
    const X = this.rx, Y = this.ry, px = this.px(), I = this.xa; let first = -1, prev = -1;
    for (let i = 0; i < n; i++) {
      const i0 = i ? i - 1 : closed ? n - 1 : 0, i1 = i < n - 1 ? i + 1 : closed ? 0 : n - 1;
      let ax = X[i] - X[i0], ay = Y[i] - Y[i0], bx = X[i1] - X[i], by = Y[i1] - Y[i];
      let l = Math.hypot(ax, ay); if (l > 1e-6) { ax /= l; ay /= l; } l = Math.hypot(bx, by); if (l > 1e-6) { bx /= l; by /= l; }
      let tx = ax + bx, ty = ay + by; l = Math.hypot(tx, ty); if (l < 1e-6) { tx = bx || ax; ty = by || ay; } else { tx /= l; ty /= l; }
      const w = this.rw[i], cs = Math.max(.35, (ax || ay) && (bx || by) ? Math.sqrt(Math.max(0, (1 + ax * bx + ay * by) / 2)) : 1);
      const hw = w / 2 + px, m = hw / cs, a = this.ra[i] * Math.min(1, w / px), c = this.rc[i];
      const v = this.vert(X[i] - ty * m, Y[i] + tx * m, c, a, -1, hw, add); this.vert(X[i] + ty * m, Y[i] - tx * m, c, a, 1, hw, add);
      if (prev >= 0) { I[this.nx++] = prev; I[this.nx++] = prev + 1; I[this.nx++] = v; I[this.nx++] = v; I[this.nx++] = prev + 1; I[this.nx++] = v + 1; } else first = v;
      prev = v;
    }
    if (closed) { I[this.nx++] = prev; I[this.nx++] = prev + 1; I[this.nx++] = first; I[this.nx++] = first; I[this.nx++] = prev + 1; I[this.nx++] = first + 1; }
  }
  arc(x, y, r, w, a0, a1, c, a = 1, add = 0, caps = true) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.sqrt(r) * 1.5)); this.rb();
    for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; this.rp(x + Math.cos(t) * r, y + Math.sin(t) * r, w, c, a); }
    this.re(false, add); if (caps && a > .95) { this.disc(x + Math.cos(a0) * r, y + Math.sin(a0) * r, w / 2, c, a, add); this.disc(x + Math.cos(a1) * r, y + Math.sin(a1) * r, w / 2, c, a, add); }
  }
  circle(x, y, r, w, c, a = 1, add = 0) { const n = Math.max(12, Math.ceil(TAU * Math.sqrt(r) * 1.6)); this.rb(); for (let i = 0; i < n; i++) { const t = i / n * TAU; this.rp(x + Math.cos(t) * r, y + Math.sin(t) * r, w, c, a); } this.re(true, add); }
  line(x1, y1, x2, y2, w, c, a = 1, add = 0, c2 = c, a2 = a) { this.rb(); this.rp(x1, y1, w, c, a); this.rp(x2, y2, w, c2, a2); this.re(false, add); }

  /* ---- letras y números dentro de la escena: z es el tamaño, al -1 empieza en x, 0 centrado, 1 acaba en x ---- */
  ancho(s, z = 1) { const A = abecedario().an; let w = 0; for (const l of s) w += (A[l] || A[' '])[1]; return w * z; }
  txt(s, x, y, z, c, a = 1, al = 0) {
    if (z < 1 || a <= .004) return; const gl = this.gl, B = abecedario(), p = this.P.let, v = this.la, h = z * LC / LF / 2; this.flush(); gl.activeTexture(gl.TEXTURE0);
    if (this.lo !== B) { if (this.lt) gl.deleteTexture(this.lt); this.lt = gl.createTexture(); this.lo = B; gl.bindTexture(gl.TEXTURE_2D, this.lt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, B.c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); } else gl.bindTexture(gl.TEXTURE_2D, this.lt);
    x -= this.ancho(s, z) * (al + 1) / 2; let n = 0; for (const l of s.slice(0, 40)) { const [i, w] = B.an[l] || B.an[' ']; const X = x + w * z / 2; x += w * z; if (l === ' ') continue; const u = i % LK / LK, U = u + 1 / LK, t = Math.floor(i / LK) / B.f, T = t + 1 / B.f; for (const [px, py, pu, pv] of [[X - h, y - h, u, t], [X + h, y - h, U, t], [X - h, y + h, u, T], [X - h, y + h, u, T], [X + h, y - h, U, t], [X + h, y + h, U, T]]) { v[n++] = px; v[n++] = py; v[n++] = pu; v[n++] = pv; } }
    if (!n) return; this.setView(p); gl.uniform1i(p.T, 0); gl.uniform4f(p.C, c[0], c[1], c[2], a); gl.bindVertexArray(this.vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, this.bl2); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v, 0, n); gl.drawArrays(gl.TRIANGLES, 0, n / 4);
  }

  /* ---- capas ---- */
  fade(n, k) { const gl = this.gl; this.flush(); const keep = this.cur; this.bind(n); gl.blendColor(k, k, k, k); gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR); gl.useProgram(this.P.bg.p); this.full(); this.bind(keep); }
  blit(n, a = 1, add = 0, rot = 0, zoom = 1, ox = 0, oy = 0) {
    if (n === 'trail') a *= this.look.trail ?? 1; if (a <= .002) return;
    const gl = this.gl, p = this.P.layer, t = this.layer(n); this.flush(); gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(p.T, 0);
    gl.uniform4f(p.M, Math.cos(-rot), Math.sin(-rot), 1 / zoom, a); gl.uniform2f(p.O, ox * this.s, -oy * this.s); gl.uniform1f(p.cy, -this.oy); gl.uniform2f(p.S, this.vw, this.vh); gl.uniform1f(p.add, add); this.full();
  }
  liquid(th = .5, soft = .02, light = 1, edge = 1.6) {
    const gl = this.gl, p = this.P.liq, t = this.layer('field'); this.flush(); gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(p.T, 0);
    gl.uniform2f(p.t, 2 / t.w, 2 / t.h); gl.uniform4f(p.P, th, soft, light, edge); gl.uniform3fv(p.K, this.look.light ? [.9, .9, .9] : [1, 1, 1]); this.full();
  }
  /* malla de colores (arena, nieve): data RGBA de gw×gh dibujada en x,y con tamaño w,h */
  grid(data, gw, gh, x, y, w, h, o = {}) {
    const gl = this.gl, p = this.P.grid; this.flush(); gl.activeTexture(gl.TEXTURE0);
    if (!this.tex) this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    if (this.grid0 !== gw + 'x' + gh) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); this.grid0 = gw + 'x' + gh; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RGBA, gl.UNSIGNED_BYTE, data);
    const f = o.soft ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.useProgram(p.p); gl.uniform1i(p.T, 0); gl.uniform4f(p.Q, x * this.s, y * this.s + this.oy, w * this.s, h * this.s); gl.uniform2f(p.S, this.vw, this.vh); gl.uniform2f(p.N, gw, gh); gl.uniform4f(p.P, o.edge ? 1 : 0, o.edge || 0, o.add || 0, 0); this.full();
  }
  flash(c, a) { if (a > this.flashA) { this.flashA = clamp(a); this.flashC = c; } }
  end() {
    const gl = this.gl; this.flush(); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); let src = this.layer('main');
    const on = this.bloom > .01;
    if (on) {
      let p = this.P.down; gl.useProgram(p.p); gl.uniform1i(p.T, 0); let s = src;
      this.bl.forEach((b, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform2f(p.t, 1 / s.w, 1 / s.h); gl.uniform1f(p.first, i ? 0 : 1); this.full(); s = b; });
      p = this.P.up; gl.useProgram(p.p); gl.uniform1i(p.T, 0); gl.enable(gl.BLEND); gl.blendColor(.72, .72, .72, 1); gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE);
      for (let i = this.bl.length - 1; i > 0; i--) { const b = this.bl[i - 1], q = this.bl[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.uniform2f(p.t, .5 / q.w, .5 / q.h); this.full(); }
      gl.disable(gl.BLEND);
    }
    const p = this.P.end; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h); gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.bl[0].t); gl.uniform1i(p.B, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(p.T, 0);
    gl.uniform4f(p.P, on ? this.bloom * .5 : 0, this.vig, this.flashA, this.out); gl.uniform3fv(p.A, this.look.bg0); gl.uniform3fv(p.C, this.look.bg1); gl.uniform1f(p.asp, this.h / this.w); gl.uniform1f(p.lat, this.lat); gl.uniform3fv(p.F, this.flashC || [1, 1, 1]); if (this.tc && !this.lleno) gl.uniform3f(p.Z, this.tc.bajo - H / 2, this.ft || 46, this.vh); else gl.uniform3f(p.Z, 0, 0, 0); gl.uniform1f(p.seed, (this.frame++ % 64) / 64); this.full(); if (this.tc) this.frase(); this.cur = null;
  }
  /* frase fija sobre la imagen final: c es el lienzo de lienzoFrase() o null */
  text(c) { this.tc = c; if (this.tt) { this.gl.deleteTexture(this.tt); this.tt = null; } }
  frase() {
    const gl = this.gl, k = this.w / this.vw, p = this.P.text; gl.activeTexture(gl.TEXTURE0);
    if (this.tt) gl.bindTexture(gl.TEXTURE_2D, this.tt); else { this.tt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, this.tc); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); }
    gl.viewport(Math.round(this.w / 2 - TXT.w / 2 * k), Math.round(this.h / 2 + (H / 2 - (this.tc?.top ?? TXT.top) - TXT.h) * k), Math.round(TXT.w * k), Math.round(TXT.h * k)); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(p.p); gl.uniform1i(p.T, 0); this.full(); gl.disable(gl.BLEND);
  }
  /* devuelve el fotograma recién dibujado como I420 (ancho y alto múltiplos de 4) */
  yuv() {
    const gl = this.gl, w = this.w, h = this.h; let y = this.Y;
    if (!y) { const mk = (f, a, b, ty) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, a, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; }; gl.activeTexture(gl.TEXTURE0); y = this.Y = { src: mk(gl.RGB8, w, h), dst: mk(gl.RGBA8, w / 4, h * 3 / 2), f: gl.createFramebuffer(), p: this.prog(VS_FULL, FS_YUV, 'T S'), b: new Uint8Array(w * h * 3 / 2) }; gl.bindFramebuffer(gl.FRAMEBUFFER, y.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, y.dst, 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, y.src); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, y.f); gl.viewport(0, 0, w / 4, h * 3 / 2); gl.disable(gl.BLEND); gl.useProgram(y.p.p); gl.uniform1i(y.p.T, 0); gl.uniform2i(y.p.S, w, h); this.full(); gl.readPixels(0, 0, w / 4, h * 3 / 2, gl.RGBA, gl.UNSIGNED_BYTE, y.b); return y.b;
  }
}
