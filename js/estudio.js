/* estudio.js: apartado Prueba. Animaciones de estudio 3D: la física (cuerpos rígidos y blandos) se calcula antes, con mucho detalle, y se guarda en
   tomas/*.bin; aquí se reproduce y se dibuja con plástico brillante, profundidad de campo y desenfoque de movimiento */
'use strict';

/* ---------- tomas ---------- */
const Toma = {
  V: 1, m: new Map(),
  /* promesa de la toma n; se guardan las últimas */
  trae(n) {
    let p = Toma.m.get(n); if (p) { Toma.m.delete(n); Toma.m.set(n, p); return p; }
    p = (async () => { let e; for (let k = 0; k < 3; k++) try { const r = await fetch('tomas/' + n + '.bin?v=' + Toma.V); if (!r.ok) throw new Error('toma ' + n + ' ' + r.status); return p.t = Toma.lee(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (x) { e = x; await new Promise(s => setTimeout(s, 700 * (k + 1))); } Toma.m.delete(n); throw e; })(); p.catch(() => { });
    Toma.m.set(n, p); while (Toma.m.size > 6) Toma.m.delete(Toma.m.keys().next().value); return p;
  },
  lee(b) {
    const u = new Uint8Array(b), hl = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); let p = 4 + hl; const { N, nf, nk = 7 } = h, get = () => { let v = u[p++]; if (v >= 254) { v = u[p] | u[p + 1] << 8; p += 2; } return v & 1 ? -((v + 1) >> 1) : v >> 1; };
    const D = h.D = Array.from({ length: nf }, () => new Int16Array(N * nk)); for (let k = 0; k < nk; k++) for (let f = 0; f < nf; f++) { const a = D[f], b1 = f ? D[f - 1] : null, b2 = f > 1 ? D[f - 2] : b1; if (!f) { let q = 0; for (let i = 0, j = k; i < N; i++, j += nk) a[j] = q = q + get(); } else if (f === 1) for (let i = 0, j = k; i < N; i++, j += nk) a[j] = b1[j] + get(); else for (let i = 0, j = k; i < N; i++, j += nk) a[j] = 2 * b1[j] - b2[j] + get(); }
    return h;
  },
  /* piezas de la toma T en el instante t, a la lista de instancias a desde el hueco k; q: datos de cada pieza { s, c, o }. Devuelve cuántas pone */
  pon(T, t, a, k, max, q) {
    const { N, nf, D, KP, KQ } = T, u = clamp(t * T.fps, 0, nf - 1.001), f = Math.floor(u), al = u - f, A = D[f], B = D[Math.min(nf - 1, f + 1)], kp = 1 / KP, y0 = q.y0 ?? -1e9, { s, c } = q; let n = 0;
    for (let i = 0, j = 0; i < N && n < max; i++, j += 7) {
      const y = (A[j + 1] + (B[j + 1] - A[j + 1]) * al) * kp; if (y < y0) continue; n++;
      let q0 = A[j + 3] + (B[j + 3] - A[j + 3]) * al, q1 = A[j + 4] + (B[j + 4] - A[j + 4]) * al, q2 = A[j + 5] + (B[j + 5] - A[j + 5]) * al, q3 = A[j + 6] + (B[j + 6] - A[j + 6]) * al; const l = 1 / (Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) || 1);
      a[k] = (A[j] + (B[j] - A[j]) * al) * kp; a[k + 1] = y; a[k + 2] = (A[j + 2] + (B[j + 2] - A[j + 2]) * al) * kp; a[k + 3] = 0; a[k + 4] = q0 * l; a[k + 5] = q1 * l; a[k + 6] = q2 * l; a[k + 7] = q3 * l; a[k + 8] = s[0]; a[k + 9] = s[1]; a[k + 10] = s[2]; a[k + 11] = 0; const e = i * 3; a[k + 12] = c[e]; a[k + 13] = c[e + 1]; a[k + 14] = c[e + 2]; a[k + 15] = 1; a[k + 16] = i % 97; a[k + 17] = i % 89; a[k + 18] = 0; a[k + 19] = 0; k += 20;
    } return n;
  }
};

/* ---------- revelado: enfoque de cámara y desenfoque de movimiento ---------- */
const FS_FOCO = GL_HEAD + `in vec2 u; uniform sampler2D T,Z; uniform vec4 F; uniform vec2 R; uniform float w; out vec4 o;
float dis(vec2 p){ float z=textureLod(Z,p,0.).r*2.-1.; return 2.*R.x*R.y/(R.y+R.x-z*(R.y-R.x)); }
float coc(float d){ return clamp((d-F.x)/d*F.y,-F.z,F.z); }
void main(){ vec3 c=textureLod(T,u,0.).rgb; if(F.y<=0.){ o=vec4(c*w,w); return; } float d0=dis(u), c0=abs(coc(d0)), asp=F.w, n=1., a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283; vec3 s=c;
  for(float i=1.;i<=30.;i++){ float r=sqrt((i-.5)/30.)*F.z; vec2 p=u+vec2(cos(a),sin(a))*r*vec2(1.,asp); a+=2.3999632; float d=dis(p), k=abs(coc(d)); if(d>d0) k=min(k,c0*2.); vec3 q=textureLod(T,p,0.).rgb; float m=smoothstep(r-F.z*.10,r+F.z*.10,k); s+=mix(s/n,q,m); n++; }
  o=vec4(s/n*w,w); }`;
const JIT3 = [[-.1, .3], [.3, -.2], [-.4, -.1], [.1, -.4], [.4, .4]];
const Revelado = {
  de(t3) { if (t3.rv) return t3.rv; const gl = t3.gl; return t3.rv = { p: t3.g.prog(VS_FULL, FS_FOCO, 'T Z F R w'), hf: !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), w: 0, h: 0 }; },
  capa(t3, v) { const gl = t3.gl; if (v.w === t3.w && v.h === t3.h) return; for (const k of ['z', 'a']) if (v[k]) gl.deleteTexture(v[k]); if (v.fz) gl.deleteFramebuffer(v.fz); if (v.fa) gl.deleteFramebuffer(v.fa); v.w = t3.w; v.h = t3.h; gl.activeTexture(gl.TEXTURE0);
    const mk = (f, l) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, v.w, v.h); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, l], [gl.TEXTURE_MAG_FILTER, l], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
    v.z = mk(gl.DEPTH_COMPONENT24, gl.NEAREST); v.fz = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, v.fz); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, v.z, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    v.a = v.fa = null; if (v.hf) { v.a = mk(gl.RGBA16F, gl.LINEAR); v.fa = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, v.fa); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, v.a, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { v.hf = false; v.fa = null; } } },
  /* dibuja(t3, dt) coloca la escena dt segundos antes de su instante. foco: distancia nítida; ap: apertura; ob: cuánto está abierto el obturador */
  foto(t3, g, dibuja, { foco = 12, ap = .010, mx = .012, ob = 1 / 110 } = {}) {
    const gl = t3.gl, v = Revelado.de(t3), n = g.fino && v.hf ? 5 : 1;
    for (let i = 0; i < n; i++) { dibuja(t3, n > 1 ? ob * (i + .5) / n : 0); if (n > 1) { const j = JIT3[i], ax = j[0] * 2 / (g.w * W / g.vw), ay = j[1] * 2 / g.h, m = t3.vp; for (let c = 0; c < 16; c += 4) { m[c] += ax * m[c + 3]; m[c + 1] += ay * m[c + 3]; } t3.o3.t = i * 5.588; } t3.acaba(() => {
      Revelado.capa(t3, v); const o = t3.o3; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t3.fm); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, v.fz); gl.blitFramebuffer(0, 0, v.w, v.h, 0, 0, v.w, v.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      if (n > 1) { gl.bindFramebuffer(gl.FRAMEBUFFER, v.fa); gl.viewport(0, 0, v.w, v.h); if (!i) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); } else { g.bind('main'); gl.disable(gl.BLEND); }
      const p = v.p; gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, v.z); gl.uniform1i(p.Z, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t3.o.t); gl.uniform1i(p.T, 0); const q = !g.fino && Tres.nv < 1 ? 0 : ap; gl.uniform4f(p.F, foco, q, mx, v.w / v.h); gl.uniform2f(p.R, o.cerca || .5, o.lejos || 80); gl.uniform1f(p.w, 1 / n); g.full(); }); }
    if (n > 1) { g.bind('main'); gl.disable(gl.BLEND); const pc = t3.pc || (t3.pc = g.prog(VS_FULL, GL_HEAD + 'in vec2 u; uniform sampler2D T; out vec4 o; void main(){ o=vec4(texture(T,u).rgb,1.); }', 'T').p); gl.useProgram(pc); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, v.a); gl.uniform1i(gl.getUniformLocation(pc, 'T'), 0); g.full(); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); g.lleno = true;
  }
};

/* lo común: espera a la toma (prep) y no avanza hasta tenerla */
class Estudio extends Calma {
  pide(...n) { this.TT = []; const l = n.map(x => Toma.trae(x)), pon = v => { this.TT = v; this.listo = true; this.monta3(v); }; if (l.every(p => p.t)) pon(l.map(p => p.t)); else { this.prep = Promise.all(l).then(pon); this.prep.catch(() => { this.falla = true; }); } }
  luces(o) { const L = this.L; L.bg0 = o.bg0; L.bg1 = o.bg1; L.bloom = o.bloom ?? .10; L.dark = !!o.osc; L.light = !o.osc; L.mid = false; return this.F0 = { ...o }; }
  draw(g) { super.draw(g); g.out = 0; }
  /* lo que pasa en la toma T en su instante u, apuntado al calcularla (30 por segundo): valor de la columna k */
  ev(T, u, k = 0) { const e = T.ev, f = clamp(u * T.fps, 0, e.length - 1.001), i = Math.floor(f); return u < 0 || u * T.fps > e.length ? 0 : e[i][k] + (e[i + 1][k] - e[i][k]) * (f - i); }
  /* golpes que se distinguen: máximos de la fuerza v(f), separados al menos sep segundos. [instante, fuerza, lado] */
  golpes(T, v, min, sep = .10, x = () => 0) { const l = T.ev.map((_, f) => v(f)), o = []; for (let f = 1; f < l.length - 1; f++) if (l[f] > min && l[f] >= l[f - 1] && l[f] > l[f + 1] || f === 1 && l[1] > min && l[0] > l[1]) { const t = f / T.fps, u = o[o.length - 1]; if (u && t - u[0] < sep) { if (l[f] > u[1]) o[o.length - 1] = [t, l[f], x(f)]; } else o.push([t, l[f], x(f)]); } return o; }
  /* los hace sonar justo en su sitio: se piden una décima antes, para que el momento fuerte de la grabación caiga en el golpe */
  toca(id, G, u, v, f) { for (let i = 0; i < G.length; i++) { const [t, q, x] = G[i]; if (u < t - .12) break; if (u > t + .05) continue; const k = id + '_' + i, A = this._to || (this._to = new Set()); if (A.has(k)) continue; A.add(k); f(q, clamp(x / 2.5, -.6, .6), Math.max(1e-4, (t - u) / v - .012)); } }
  /* cartel de arriba, con sombra suave */
  cartel(g, s, y = -640, z = 96) { const q = g.tc ? (g.tc.bajo - 960 + 26 + z * .42 * g.s - g.oy) / g.s : y; g.txt(s, 0, Math.max(y, q), z, [1, 1, 1], 1); }
}

/* ===== Panal: bloques de miles de piezas brillantes caen sobre una reja y se cuelan por los huecos, en bucle ===== */
/* pone cada triángulo mirando hacia donde dicen sus normales */
const derecha3 = m => { const { v, x } = m, P = i => v.slice(i * 10, i * 10 + 3); for (let i = 0; i < x.length; i += 3) { const a = P(x[i]), b = P(x[i + 1]), c = P(x[i + 2]), u = b.map((q, k) => q - a[k]), w = c.map((q, k) => q - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; let d = 0; for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) d += n[k] * v[x[i + j] * 10 + 3 + k]; if (d < 0) [x[i + 1], x[i + 2]] = [x[i + 2], x[i + 1]]; } return m; };
const REJA3 = {
  /* celda con el hueco redondeado: anillo desde el borde de la celda hasta el fondo del hueco */
  celda(P, gr, H, rc = .05, borde) {
    const n = P.length, v = [], x = [], bi = .018, ins = d => P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], e = V3.n([p[0] - a[0], p[1] - a[1], 0]), f = V3.n([b[0] - p[0], b[1] - p[1], 0]), m = V3.n([-e[1] - f[1], e[0] + f[0], 0]), k = d / Math.max(.2, m[0] * -e[1] + m[1] * e[0]); return [p[0] + m[0] * k, p[1] + m[1] * k]; });
    const S = 4, red = (Q, r) => { const o = []; for (let i = 0; i < n; i++) { const p = Q[i], a = Q[(i + n - 1) % n], b = Q[(i + 1) % n], u = V3.n([a[0] - p[0], a[1] - p[1], 0]), w = V3.n([b[0] - p[0], b[1] - p[1], 0]); for (let k = 0; k <= S; k++) { const t = k / S, A = [p[0] + u[0] * r, p[1] + u[1] * r], C = [p[0] + w[0] * r, p[1] + w[1] * r]; o.push([(1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * p[0] + t * t * C[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * p[1] + t * t * C[1]]); } } return o; };
    const A = red(ins(gr / 2 - bi), rc), D = red(ins(gr / 2), rc), B = red(ins(0), .0001), m = A.length, R = [[B, 0, 0, 1], [A, 0, 0, 1], [D.map((d, i) => [lerp(A[i][0], d[0], .7), lerp(A[i][1], d[1], .7)]), -bi * .3, .7, .7], [D, -bi, 1, 0], [D, -H, 1, 0]].slice(borde ? 0 : 3, borde ? 4 : 5);
    R.forEach(([Q, y, h, ny]) => { for (let i = 0; i <= m; i++) { const j = i % m, a = Q === B ? A : D, p = a[(j + m - 1) % m], q = a[(j + 1) % m], M = V3.n([-(q[1] - p[1]), 0, q[0] - p[0]]), N = M[0] * Q[j][0] + M[2] * Q[j][1] > 0 ? [-M[0], 0, -M[2]] : M; v.push(Q[j][0], y, Q[j][1], ...V3.n([N[0] * h, ny, N[2] * h]), 0, 0, 0, 0); } }); Malla.tira(x, m, R.length - 1); return derecha3({ v, x });
  },
  hex: a => { const q = a / Math.sqrt(3), C = []; for (let j = -60; j <= 60; j++) for (let i = -60; i <= 60; i++) C.push([a * (i + (j & 1) / 2), q * 1.5 * j, 0]); return [[...Array(6)].map((_, k) => { const t = (k + .5) * PI / 3; return [Math.cos(t) * q, Math.sin(t) * q]; }), C]; },
  cua: a => { const C = []; for (let j = -60; j <= 60; j++) for (let i = -60; i <= 60; i++) C.push([(i + .5) * a, (j + .5) * a, 0]); return [[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(p => p.map(v => v * a / 2)), C]; },
  /* triángulo hacia +z centrado en su centro; el del revés va girado media vuelta */
  tri: a => { const h = a * Math.sqrt(3) / 2, C = []; for (let j = -34; j <= 34; j++) for (let i = -40; i <= 40; i++) { const x = a * (i + (j & 1) / 2), z = h * j; C.push([x + a / 2, z + h / 3, 0], [x + a, z + h * 2 / 3, 1]); } return [[[a / 2, -h / 3], [0, h * 2 / 3], [-a / 2, -h / 3]], C]; }
};
/* [borde de la reja, colores del bloque, interior de los huecos, borde de metal] */
const PANALES = [['#f2b84b', ['#ff6b5e', '#ffd8a8', '#2ec4b6', '#fff6e6'], '#14213d', 1], ['#fff1e0', ['#ff7f6b', '#ffc15e', '#3aa6a0', '#5b4bb7'], '#f29c8b'], ['#e9edf2', ['#1b98f5', '#ffffff', '#ff9f1c', '#0b3c8c'], '#1d3557', 1], ['#c7f0d8', ['#ff8fab', '#ffffff', '#7b5cd6', '#ffd166'], '#2a9d8f'], ['#ffd7e5', ['#d6336c', '#ffffff', '#ff922b', '#862e9c'], '#e8799f'], ['#2b2f3a', ['#ff5d5d', '#ffb347', '#fff3b0', '#58c98b', '#4aa8ff', '#a66bff'], '#0d0f16'], ['#ffffff', ['#0fa3b1', '#f7a072', '#eddea4', '#b5179e'], '#9fb4c7'], ['#d98f5c', ['#fff7ec', '#7a4b2a', '#f3c98b', '#3f7d58'], '#4a2618', 1], ['#b8a2ff', ['#fff275', '#ff6f91', '#3ddbd9', '#ffffff'], '#4c3a9e'], ['#ff8a4c', ['#ffffff', '#264653', '#ffd60a', '#1fb6a6'], '#a63a1e'], ['#9be564', ['#ff7bac', '#ffffff', '#35589a', '#ffd23f'], '#2f7d4f'], ['#8fd3ff', ['#ffffff', '#ff595e', '#ffca3a', '#1a4e8a'], '#2b6cb0']];
const PZ_PANAL = ['rodhex', 'rodcua', 'bolatri', 'bolacua', 'dadohex', 'bolahex'];
SCENES.panal = class extends Estudio {
  init() {
    const { R } = this; this.q = this.o('q', () => R.pick(PZ_PANAL)); this.v = this.o('v', () => 1); const P = R.shuffle(PANALES.slice()); this.P = P.slice(0, 1); this.dib = this.o('dib', () => R.pick(['capas', 'capas', 'capas', 'mosaico', 'diagonal', 'columnas'])); const r = hex(P[0][2]), lum = r[0] * .3 + r[1] * .59 + r[2] * .11; this.re = hex(P[0][0]); this.rf = r; this.an = R.pick([1, -1]) * (PI / 4 + R.r(-.1, .1));
    this.luces({ bg0: mixL(mul(r, .55), [.02, .02, .03], .3), bg1: mul(r, .8), cielo: mixL([.62, .66, .74], r, .25), tierra: mixL(mul(r, .5), [.2, .2, .2], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.pide('panal_' + this.q);
  }
  monta3([T]) {
    const { N } = T, { R } = this; this.Pc = (T.P || 2.5) / this.v; this.nc = 4; this.col = []; const D = T.D[0], ys = [...new Set(Array.from({ length: N }, (_, i) => D[i * 7 + 1]))].sort((a, b) => a - b); let C = this.P[0][1].map(hex);
    for (let k = 0; k < 4; k++) { const c = new Float32Array(N * 3), ord = this.mezcla(C), h = new RNG(R.i(1, 1e9)); for (let i = 0; i < N; i++) { const l = ys.indexOf(D[i * 7 + 1]), x = D[i * 7] / T.KP, z = D[i * 7 + 2] / T.KP, n = this.dib === 'capas' ? Math.floor(l * 6 / ys.length) : this.dib === 'mosaico' ? h.i(0, 5) : this.dib === 'diagonal' ? Math.floor((x + z + 9) * 2 + l * 12 / ys.length * .5) : Math.floor((x + 9) * 2.6) + Math.floor((z + 9) * 2.6), q = ord[n % ord.length]; for (let e = 0; e < 3; e++) c[i * 3 + e] = q[e]; } this.col.push(c); }
    this.endT = this.Pc * this.nc; this.fadeT = .001; this.G = this.golpes(T, f => T.ev[f][1] < 60 ? T.ev[f][1] : 0, .5, .08, f => T.ev[f][2] * 2);
  }
  /* baraja sin dos iguales seguidos */
  mezcla(C) { let o; for (let k = 0; k < 40; k++) { o = this.R.shuffle(C.slice()); if (o.every((c, i) => c !== o[i + 1] && (!o[i + 1] || c.join() !== o[i + 1].join()))) break; } return o; }
  /* bolitas de plástico: el montón que se cuela es un reguero que sube y baja con los choques; el bloque, al dar en la reja, un golpe blando; y las últimas, una a una */
  update(dt) {
    const [T] = this.TT; if (!T) return; let e = 0; for (let k = -1; k < this.nc; k++) { const u = (this.t - k * this.Pc) * this.v; if (u < 0 || u > 4.2) continue; e += this.ev(T, u); if (k < 0) continue; this.toca(k, this.G, u, this.v, (q, x, en) => this.so('tac', clamp(.25 + q / 90, .2, .7), x, this.R.r(.9, 1.15), 0, en)); if (this.G0 === undefined) this.G0 = T.ev.findIndex(a => a[0] > 200) / T.fps; this.toca('b' + k, [[this.G0, 1, 0]], u, this.v, (q, x, en) => this.so('taco', .85, 0, .8, 0, en)); }
    if (e > 4) this.cama('cuentas', .95 * Math.pow(Math.min(1, e / 1500), .42), 2, 0, T.p === 'rod' ? 1.06 : T.p === 'bola' ? .92 : .84);
  }
  render(g) {
    const [T] = this.TT, t3 = Tres.de(g); this.cam(g); if (!T) return; const [P, C] = this.cel || (this.cel = REJA3[T.g](T.a)), D = T.p === 'rod' ? 12.4 : 14.2, el = .60, cy = 1.15, t = this.td(g), ne = hex('#ffffff');
    const mr = [1, 0].map(b => t3.malla('reja' + b + T.g + T.a, () => REJA3.celda(P, T.gr, T.H, T.a * .13, b))), mp = T.p === 'rod' ? t3.malla('rodE', () => { const L = []; for (let k = 0; k <= 5; k++) { const f = k / 5 * PI / 2; L.push([Math.sin(f) * T.r, T.h + Math.cos(f) * T.r]); } for (const p of L.slice().reverse()) L.push([p[0], -p[1]]); return Malla.torno(L, 14); }) : T.p === 'bola' ? t3.malla('bolaE', () => Malla.esfera(22, 14)) : mallas(t3)[0], sz = T.p === 'rod' ? [1, 1, 1] : [T.r, T.r, T.r];
    Revelado.foto(t3, g, (t3, d) => {
      const tt = t - d, a = this.an + .07 * Math.sin(tt * TAU / (this.Pc * this.nc)); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 4.6, C: [0, .3, 0], luz: [Math.sin(a - .9) * .8, 1.15, Math.cos(a - .9) * .8], ao: .8, blando: 1.1, banda: .3 });
      const I = []; for (const c of C) { const p = t3.pt(c[0], 0, c[1]); if (p[2] < .5 || Math.abs(p[0]) > 640 || Math.abs(p[1]) > 1080) continue; I.push(c[2] ? { x: c[0], z: c[1], q: [0, 1, 0, 0], c: this.re } : { x: c[0], z: c[1], c: this.re }); if (I.length > 3000) break; } t3.pon(mr[0], I, { mat: 'plastico', r: this.P[0][3] ? .22 : .34, me: this.P[0][3] ? 1 : 0 }); for (const e of I) e.c = this.rf; t3.pon(mr[1], I, { mat: 'plastico', r: .4, A: [.62, .05, 0, 0] });
      for (let k = -1; k < this.nc; k++) { const u = tt - k * this.Pc; if (u < 0) continue; const n0 = t3.ni || 0, n = Toma.pon(T, u * this.v, t3.ia, n0 * 20, t3.cap - n0, { s: sz, c: this.col[(k + 4) % 4], y0: -1.5 }); if (n) { t3.ni = n0 + n; t3.L.push({ m: mp, i: n0, n, k: { mat: 'plastico', r: .13, A: [1.2, .1, 0, 0], B: T.p === 'dado' ? .022 : 0 } }); } }
    }, { foco: D - .3, ap: .030, mx: .010 });
  }
};

/* ===== De 1 a 8.000 cubos: el mismo bloque cae una y otra vez, cada vez en trozos más pequeños ===== */
/* [fondo arriba, fondo abajo y suelo, colores del bloque, obstáculo, metal del obstáculo] */
const CUBERIAS = [['#3a3d45', '#1d1f24', ['#e0202c'], '#d9dde3', 1], ['#27346b', '#141a38', ['#ffb800', '#ff7a00', '#ff3d5a'], '#f3f5fa', 0], ['#f1e7dc', '#d9c7b6', ['#0f6fff', '#23b7ff', '#7fe3ff'], '#f0b03c', 1], ['#5a2a6e', '#2a1238', ['#ff4fa3', '#ffd23f', '#3ddbd9'], '#f0b03c', 1], ['#0f5c55', '#06302d', ['#ffd166', '#fff3d6'], '#d9dde3', 1], ['#e9eef5', '#c3cddb', ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#0a84ff', '#af52de'], '#2b2f38', 0], ['#20222a', '#0e0f13', ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#0a84ff', '#af52de'], '#f0b03c', 1], ['#ffb3c7', '#f08aa8', ['#ffffff', '#e4004f'], '#ffffff', 0], ['#214d2e', '#0d2415', ['#b6ff3b', '#4ce05a', '#0fa36b'], '#d9dde3', 1], ['#ffcf4d', '#f0a51c', ['#1c1f2b', '#ffffff'], '#e0202c', 0], ['#2b5fd9', '#142f7a', ['#ffffff', '#cfe4ff', '#86b8ff'], '#ff8a1c', 0], ['#8c3b1f', '#45190b', ['#ffe3b0', '#ffb35c', '#f2703a'], '#d9dde3', 1]];
const TRAMOS3 = [[1, 1.9], [2, 2.0], [4, 2.2], [8, 2.6], [16, 3.1], [20, 4.1]];
SCENES.cubos = class extends Estudio {
  init() {
    const { R } = this; this.ob = this.o('ob', () => R.pick(['bola', 'cono', 'escalera'])); this.v = this.o('v', () => 1); const P = this.P = R.pick(CUBERIAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11;
    this.dib = R.pick(P[2].length > 3 ? ['capas', 'capas', 'mezcla'] : ['capas', 'damero', 'diagonal', 'dentro']); this.gi = R.pick([1, -1]); this.an = R.r(-.10, .10); this.az = R.i(1, 1e9);
    this.luces({ bg0: a, bg1: b, cielo: mixL(mixL([.64, .67, .74], a, .35), [1, 1, 1], lum > .5 ? .15 : 0), tierra: mixL(b, [.42, .42, .45], .45), kc: [2.9, 2.8, 2.65], osc: lum < .5, bloom: .12 }); let t = 0; this.TR = TRAMOS3.map(([n, d]) => { const x = { n, a: t, d: d / this.v }; t += x.d; return x; }); this.endT = t; this.fadeT = .001; this.pide(...TRAMOS3.map(([n]) => 'cubos_' + this.ob + '_' + n));
  }
  monta3(L) {
    const C = this.P[2].map(hex), m = C.length; this.col = L.map(T => { const { N, n } = T, c = new Float32Array(N * 3), h = new RNG(this.az); let q = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const u = (i + .5) / n, v = (j + .5) / n, w = (k + .5) / n; let e; if (this.dib === 'capas') e = (1 - v) * m * .999; else if (this.dib === 'mezcla') e = h.i(0, m - 1); else if (this.dib === 'diagonal') e = (u + v + w) / 3 * m * .999; else if (this.dib === 'dentro') e = Math.max(Math.abs(u - .5), Math.abs(v - .5), Math.abs(w - .5)) * 2 * m * .999; else { const g = Math.min(n, 4); e = (Math.floor(u * g) + Math.floor(v * g) + Math.floor(w * g)) % m; } const p = C[Math.floor(e)], z = 1 + (h.n() - .5) * .10; c[q++] = p[0] * z; c[q++] = p[1] * z; c[q++] = p[2] * z; } return c; });
  }
  tramo(t) { let i = 0; while (i < this.TR.length - 1 && t >= this.TR[i + 1].a) i++; return i; }
  /* bloques de madera lacada: con pocos se oye cada golpe; con muchos, el derrumbe entero, más fino cuanto más pequeños */
  update(dt) {
    if (!this.listo) return; const i = this.tramo(this.t), S = this.TR[i], T = this.TT[i], u = (this.t - S.a) * this.v, n = T.n, G = T.G || (T.G = this.golpes(T, f => T.ev[f][0], n < 3 ? .04 : n < 8 ? .10 : .5, n < 8 ? .09 : .16, f => T.ev[f][2]));
    this.toca(i, G, u, this.v, (q, x, en) => this.so(n > 8 ? 'tac' : 'taco', clamp(.30 + .45 * Math.pow(q, .6), .15, 1) * (n > 8 ? .7 : n > 4 ? .8 : 1), x, ({ 1: .74, 2: .86, 4: 1 }[n] || 1.1) * this.R.r(.95, 1.06), 0, en));
    const e = this.ev(T, u); if (n > 4 && e > .004) this.cama(n > 16 ? 'cuentas' : 'tacos', .95 * Math.pow(Math.min(1, e / 1.5), .5), 2, 0, n > 16 ? .8 : n > 8 ? 1.22 : .96);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], [cj, c1] = mallas(t3), P = this.P, me = P[4], co = hex(P[3]), esc = this.ob === 'escalera', D = esc ? 25.5 : 18.6, el = esc ? .30 : .27, cx = esc ? -1.1 : 0, cy = esc ? 3.3 : 3.5, pul = { mat: 'plastico', r: me ? .16 : .3, me };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * ((esc ? .42 : .62) + this.an) + .10 * (t / this.endT - .5) * this.gi, u = (tt - S.a) * this.v; t3.empieza({ ...this.F0, ojo: [cx + Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [cx, cy, 0], campo: 27, R: 5.6, C: [cx, 1.8, 0], luz: [Math.sin(a - .55) * .75, 1.1, Math.cos(a - .55) * .75], ao: .95, blando: 1.3, banda: .5 });
      t3.pon(t3.malla('suelo3', () => Malla.plano()), [{ s: [70, 1, 70], c: hex(P[1]) }], { mat: 'plastico', r: .5, A: [0, 0, 0, D * .95], fog: 1, sin: 1, sinU: 1 });
      if (this.ob === 'bola') t3.pon(t3.malla('bolaG', () => Malla.esfera(64, 40)), [{ y: 1.05, s: 1.05, c: co }], pul); else if (this.ob === 'cono') t3.pon(t3.malla('conoG', () => Malla.torno([[0, 1.95], [.03, 1.945, 1], [.07, 1.92, 1], [1.22, .10, 1], [1.25, .05, 1], [1.24, 0, 1]], 72)), [{ c: co }], pul); else { const I = []; for (let k = 0; k < 7; k++) { const h = (7 - k) * .42; I.push({ x: -2.5 + k * .72, y: h / 2, s: [.36, h / 2, 1.9], c: co }); } I.push({ x: -4.16, y: 1.47, s: [1.3, 1.47, 1.9], c: co }); t3.pon(c1, I, { ...pul, B: .05 }); }
      const n0 = t3.ni || 0, n = Toma.pon(T, u, t3.ia, n0 * 20, t3.cap - n0, { s: [T.s, T.s, T.s], c: this.col[i], y0: -1 }); t3.ni = n0 + n; t3.L.push({ m: T.n > 8 ? c1 : cj, i: n0, n, k: { mat: 'plastico', r: .2, B: T.s * .10 } });    // los pequeños, con menos caras: no se nota y va mucho más ligero
    }, { foco: D - .8, ap: .022, mx: .009 });
    const n = T.N, z = 1 + .10 * Math.exp(-(t - S.a) * 9); this.cartel(g, 'x' + String(n).replace(/(?=\d{3}$)/, n > 999 ? ',' : ''), -660, 128 * z);
  }
};

/* ===== De duro a blando: el mismo objeto intenta pasar por el mismo sitio, cada vez más blando ===== */
/* suaviza una malla de cuadros (Catmull-Clark): se prepara una vez quién reparte a quién y luego sólo se suma */
const Suave = {
  prepara(Q, N) {
    const E = new Map(), nf = Q.length / 4, ar = [], sig = [], val = new Int32Array(N); const ed = (a, b, f) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let e = E.get(k); if (e === undefined) { E.set(k, e = ar.length / 4); ar.push(a, b, f, f); val[a]++; val[b]++; } else ar[e * 4 + 3] = f; return e; };
    for (let f = 0; f < nf; f++) { const q = [0, 1, 2, 3].map(i => Q[f * 4 + i]), e = q.map((v, i) => ed(v, q[(i + 1) % 4], f)); for (let i = 0; i < 4; i++) sig.push([q[i], e[i], f, e[(i + 3) % 4]]); }
    const ne = ar.length / 4, o = new Int32Array(sig.length * 4); sig.forEach(([v, e, f, p], i) => o.set([v, N + e, N + ne + f, N + p], i * 4)); return { Q: Int32Array.from(Q), N, nf, ne, ar: Int32Array.from(ar), val, S: o, M: N + ne + nf };
  },
  pasa(m, a) {
    const { Q, N, nf, ne, ar, val, M } = m, o = m.o || (m.o = new Float32Array(M * 3)), F = (N + ne) * 3; for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) o[F + f * 3 + k] = (a[Q[f * 4] * 3 + k] + a[Q[f * 4 + 1] * 3 + k] + a[Q[f * 4 + 2] * 3 + k] + a[Q[f * 4 + 3] * 3 + k]) / 4;
    o.fill(0, 0, N * 3); for (let e = 0; e < ne; e++) { const p = ar[e * 4] * 3, q = ar[e * 4 + 1] * 3, f = F + ar[e * 4 + 2] * 3, g = F + ar[e * 4 + 3] * 3; for (let k = 0; k < 3; k++) { const s = a[p + k] + a[q + k], c = o[f + k] + o[g + k]; o[N * 3 + e * 3 + k] = (s + c) / 4; const r = s + c / 2; o[p + k] += r; o[q + k] += r; } }
    /* cada arista reparte: sus dos extremos (2·R, el doble del punto medio) y la mitad de sus dos caras (F) */
    for (let v = 0; v < N; v++) { const n = val[v], i = 1 / (n * n); for (let k = 0; k < 3; k++) o[v * 3 + k] = o[v * 3 + k] * i + a[v * 3 + k] * (n - 3) / n; } return o;
  },
  /* de los puntos de la toma a una malla con normales, lista para dibujar */
  malla(T, t) {
    const c = Suave.c || (Suave.c = {}), L = c[T.n] || (c[T.n] = (() => { const a = Suave.prepara(T.Q, T.N), b = Suave.prepara(a.S, a.M), x = new Uint32Array(b.S.length * 1.5); for (let i = 0, j = 0; i < b.S.length; i += 4) { const [p, q, r, s] = [0, 1, 2, 3].map(k => b.S[i + k]); x.set([p, q, r, p, r, s], j); j += 6; } return { a, b, x, v: new Float32Array(b.M * 10), p: new Float32Array(T.N * 3) }; })());
    const { D, nf, KP } = T, u = clamp(t * T.fps, 0, nf - 1.001), f = Math.floor(u), al = u - f, A = D[Math.max(0, f - 1)], B = D[f], C = D[Math.min(nf - 1, f + 1)], E = D[Math.min(nf - 1, f + 2)], k = 1 / KP, p = L.p, a2 = al * al, a3 = a2 * al, h1 = 2 * a3 - 3 * a2 + 1, h2 = a3 - 2 * a2 + al, h3 = -2 * a3 + 3 * a2, h4 = a3 - a2; for (let i = 0; i < p.length; i++) p[i] = (B[i] * h1 + C[i] * h3 + ((C[i] - A[i]) * h2 + (E[i] - B[i]) * h4) * .5) * k;
    const o = Suave.pasa(L.b, Suave.pasa(L.a, p)), v = L.v, S = L.b.S; for (let i = 0, j = 0, m = L.b.M; i < m; i++, j += 10) { v[j] = o[i * 3]; v[j + 1] = o[i * 3 + 1]; v[j + 2] = o[i * 3 + 2]; v[j + 3] = v[j + 4] = v[j + 5] = 0; }
    for (let i = 0; i < S.length; i += 4) { const a = S[i] * 10, b = S[i + 1] * 10, c = S[i + 2] * 10, d = S[i + 3] * 10, ux = v[c] - v[a], uy = v[c + 1] - v[a + 1], uz = v[c + 2] - v[a + 2], wx = v[d] - v[b], wy = v[d + 1] - v[b + 1], wz = v[d + 2] - v[b + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (const e of [a, b, c, d]) { v[e + 3] += nx; v[e + 4] += ny; v[e + 5] += nz; } }
    for (let j = 0; j < v.length; j += 10) { const l = 1 / (Math.hypot(v[j + 3], v[j + 4], v[j + 5]) || 1); v[j + 3] *= l; v[j + 4] *= l; v[j + 5] *= l; } return L;
  }
};
const toro3 = (R, r, a = 96, b = 28) => { const v = [], x = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const t = i / a * TAU, f = j / b * TAU, c = Math.cos(f), s = Math.sin(f); v.push(Math.cos(t) * (R + r * c), r * s, Math.sin(t) * (R + r * c), Math.cos(t) * c, s, Math.sin(t) * c, i / a, j / b, 0, 0); } Malla.tira(x, a, b); return derecha3({ v, x }); };
/* [fondo arriba, fondo abajo y suelo, color de las piezas, segundo color, pedestal, su material, objeto, material del objeto] */
const MATO = { oro: { c: '#f5b63f', r: .13, me: 1 }, cromo: { c: '#e3e7ee', r: .07, me: 1 }, cobre: { c: '#f0967a', r: .15, me: 1 }, laca: { r: .07 }, gelatina: { r: .10, mat: 'gelatina' } };
const BLANDURAS = [['#c9b8f0', '#a891e0', '#fff4e4', '#ff9f7a', '#ffffff', 'marmol', '', 'oro'], ['#ffd9b8', '#f5b98a', '#2f6f73', '#ffe9c9', '#7a4a2c', 'madera', '#ff5470', 'gelatina'], ['#b9e3dc', '#86c7bd', '#ffffff', '#ff7d6b', '#ffffff', 'terrazo', '#7a4fe0', 'laca'], ['#24304f', '#141c33', '#e9c46a', '#fdf3dc', '#2b3560', 'liso', '', 'cromo'], ['#ffc2d1', '#f598b1', '#ffffff', '#b5305a', '#ffffff', 'marmol', '#ff3f7a', 'gelatina'], ['#dfe5ec', '#bcc7d4', '#ff8a3d', '#2c3e50', '#c89a68', 'madera', '', 'cromo'], ['#355e4b', '#1d3a2d', '#f4ead5', '#d8a45a', '#e8dcc6', 'terrazo', '', 'cobre'], ['#ffe49a', '#f7c95c', '#2b50c8', '#ffffff', '#ffffff', 'marmol', '#19b5a5', 'gelatina'], ['#8fc3f5', '#5f9fe0', '#fff7ea', '#ffcf4a', '#a8703f', 'madera', '#ff8b1f', 'gelatina'], ['#5b2a50', '#341430', '#ffb3a1', '#fff0e8', '#4a2142', 'liso', '', 'oro']];
const PASOS3 = [[0, 2.1], [25, 2.7], [50, 3.0], [75, 3.0], [100, 3.7]];
SCENES.blando = class extends Estudio {
  init() {
    const { R } = this; this.ob = this.o('ob', () => R.pick(['rodillos', 'aros', 'clavijas'])); this.qo = R.pick({ rodillos: ['capsula', 'cubo'], aros: ['bola', 'cubo'], clavijas: ['cubo', 'bola'] }[this.ob]); this.v = this.o('v', () => 1); const P = this.P = R.pick(BLANDURAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); const m = this.O.mt3 && MATO[this.O.mt3] ? this.O.mt3 : P[7]; this.mo = { ...MATO[m], c: hex(MATO[m].c || P[6] || '#ff5470') };
    this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); let t = 0; this.TR = PASOS3.map(([n, d]) => { const x = { n, a: t, d: d / this.v }; t += x.d; return x; }); this.endT = t; this.fadeT = .001; this.pide(...PASOS3.map(([n]) => 'blando_' + this.ob + '_' + this.qo + '_' + n));
  }
  monta3() { }
  /* medidor: una barra que se va llenando, con el tanto por ciento encima */
  nivel(g, n, z, n0, k) { const y0 = g.tc ? Math.max(-700, (g.tc.bajo - 960 + 26 + 60 * g.s - g.oy) / g.s) : -700, w = 560, q = 1 - (1 - k) ** 3, m = lerp(n0, n, q) / 100; g.txt(n + '%', 0, y0, 118 * z, [1, 1, 1], 1); const y = y0 + 104, c = this.mo.c.map(v => Math.pow(v, 1 / 1.15)); g.box(0, y, w + 20, 50, 0, 25, [1, 1, 1], .95); g.box(0, y, w, 32, 0, 16, [.10, .11, .15], .30); if (m > .005) { const l = Math.max(32, w * m); g.box(-w / 2 + l / 2, y, l, 32, 0, 16, c, 1); } for (let i = 1; i < 4; i++) g.box(-w / 2 + w * i / 4, y, 5, 32, 0, 2, [1, 1, 1], .9); }
  tramo(t) { let i = 0; while (i < this.TR.length - 1 && t >= this.TR[i + 1].a) i++; return i; }
  /* duro: un golpe seco. Blando: golpes de masa y, mientras se estruja y resbala, su roce húmedo, más grave cuanto más blando */
  update(dt) {
    if (!this.listo) return; const i = this.tramo(this.t), S = this.TR[i], T = this.TT[i], u = (this.t - S.a) * this.v, E = T.ev, F = T.fps; if (!T.G) { const vy = f => f < 1 || f >= E.length ? (f < 1 ? -2.5 : 0) : (E[f][1] - E[f - 1][1]) * F; T.G = this.golpes(T, f => E[f][0] > .3 || E[f + 1] && E[f + 1][0] > .3 ? vy(f + 1) - vy(f) : 0, .7, .14); T.mx = Math.max(8, ...E.map(e => e[0])); T.bv = E.map((_, f) => Math.abs((vy(f - 1) + vy(f) + vy(f + 1)) / 3)); }
    this.toca(i, T.G, u, this.v, (q, x, en) => { const v = clamp(.30 + q * .13, .3, 1); if (!S.n) this.so('toc', v * .9, 0, 1.15, 0, en); else this.so(q > 1.6 || S.n < 50 ? 'pluf' : 'chuf', v, 0, 1.12 - S.n * .003, 0, en); });
    const f = clamp(Math.floor(u * F), 0, E.length - 1), m = Math.tanh((T.bv[f] + (S.n ? .22 * E[f][2] : 0)) / 2.2) * Math.min(1, E[f][0] / T.mx * 1.6); if (S.n && m > .03) this.cama('goma', .85 * Math.pow(m, .8), 2, 0, 1.1 - S.n * .002);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], P = this.P, D = 21.6, el = .20, cy = 3.2, C1 = hex(P[2]), C2 = hex(P[3]), MT = { oro: hex('#f0b545'), pl: hex('#dfe3ea') }, [cj, c1] = mallas(t3), cil = t3.malla('cilE', () => Malla.torno([[0, 1, 1], [.93, 1, 1], [.98, .985], [1, .95], [1, -.95], [.98, -.985], [.93, -1, 1], [0, -1, 1]], 64)), lac = { mat: 'plastico', r: .22 }, met = { mat: 'plastico', r: .16, me: 1 }, QZ = [Math.SQRT1_2, 0, 0, Math.SQRT1_2], rz = a => { const c = Math.cos(a / 2), s = Math.sin(a / 2), h = Math.SQRT1_2; return [h * c, h * s, h * s, h * c]; };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * .34 + .16 * (t / this.endT - .5) * this.gi, u = (tt - S.a) * this.v; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 25, R: 4.8, C: [0, 2.6, 0], luz: [-this.gi * .7, 1.25, .75], ao: .9, blando: 1.5, banda: .5 });
      t3.pon(t3.malla('suelo3', () => Malla.plano()), [{ s: [70, 1, 70], c: hex(P[1]) }], { mat: 'plastico', r: .55, A: [0, 0, 0, D * .95], fog: 1, sin: 1, sinU: 1 });
      const ped = hex(P[4]); t3.pon(cil, [{ y: .26, s: [2.4, .29, 2.4], c: ped }], P[5] === 'liso' ? { ...lac } : { mat: P[5], r: .25, C2: mul(ped, P[5] === 'madera' ? .55 : .6), C3: C2, rel: .4 }); t3.pon(t3.malla('toroP', () => toro3(2.40, .045)), [{ y: .12, c: MT.oro }], met);
      if (this.ob === 'rodillos') for (const s of [-1, 1]) { const x = s * .97, y = 2.75, w = s * 3.2 * u; t3.pon(cil, [{ x, y, q: QZ, s: [.74, 1.55, .74], c: C1 }], lac); const I = []; for (let k = 0; k < 8; k++) { const b = w + k * TAU / 8; I.push({ x: x + Math.cos(b) * .728, y: y + Math.sin(b) * .728, q: [0, 0, Math.sin(b / 2), Math.cos(b / 2)], s: [.018, .085, 1.50], c: C2 }); } t3.pon(cj, I, { ...lac, B: .015 }); t3.pon(cil, [1.62, -1.62].flatMap(z => [{ x, y, z, q: QZ, s: [.30, .09, .30], c: MT.oro }]), met); t3.pon(cil, [{ x, y, q: QZ, s: [.10, 1.95, .10], c: MT.pl }], met); t3.pon(c1, [1.86, -1.86].map(z => ({ x: s * 1.25, y: 1.6, z: z * .93, s: [.13, 1.6, .06], c: C2 })), { ...lac, B: .05 }); }
      else if (this.ob === 'aros') { T.ob.forEach(({ y, R }, k) => { t3.pon(t3.malla('toroA' + R, () => toro3(R, .13)), [{ y, c: k === 1 ? C2 : C1 }], lac); t3.pon(cil, [{ y, z: -(R + 1.45) / 2, q: QZ, s: [.055, (1.45 - R) / 2 + .10, .055], c: MT.oro }], met); }); t3.pon(cil, [{ y: 2.4, z: -1.5, s: [.10, 2.2, .10], c: MT.oro }], met); t3.pon(t3.malla('bolaG', () => Malla.esfera(64, 40)), [{ y: 4.66, z: -1.5, s: .19, c: MT.oro }], met); }
      else { const L = [[-1.02, 3.75], [1.02, 3.75], [.42, 2.45], [-1.15, 1.85], [1.75, 1.65]]; t3.pon(c1, [{ y: 2.72, z: -1.42, s: [2.3, 2.15, .10], c: C1 }], { ...lac, r: .4, B: .08 }); t3.pon(cil, L.map(([x, y]) => ({ x, y, z: -.1, q: QZ, s: [.22, 1.25, .22], c: C2 })), lac); t3.pon(cil, L.map(([x, y]) => ({ x, y, z: 1.17, q: QZ, s: [.13, .025, .13], c: MT.oro })), met); }
      const m = Suave.malla(T, u); t3.pon(t3.viva('blandoE', m.v, m.x), [{ c: this.mo.c }], { mat: this.mo.mat || 'plastico', r: this.mo.r, me: this.mo.me || 0 });
    }, { foco: D - .6, ap: .012, mx: .007 });
    const z = 1 + .10 * Math.exp(-(t - S.a) * 9); this.nivel(g, S.n, z, i ? this.TR[i - 1].n : 0, clamp((t - S.a) * 4));
  }
};
