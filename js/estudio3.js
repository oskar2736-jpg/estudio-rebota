/* estudio3.js: miles de cubos que caen y caen (apartado Prueba). La caída va calculada en tomas/*.bin; aquí cada cubo se guarda sólo mientras se mueve,
   y así caben muchos más y mucho más rato */
'use strict';

const Flujo = {
  /* lee la toma: a = fotograma en que sale cada pieza, du = cuántos fotogramas dura, g = su grupo (color), m = si al acabar desaparece */
  lee(h, u, p) {
    const { N, tot } = h, get = () => { let v = u[p++]; if (v === 254) { v = u[p] | u[p + 1] << 8; p += 2; } return v & 1 ? -((v + 1) >> 1) : v >> 1; }, lista = A => { let q = 0; for (let i = 0; i < N; i++) A[i] = q += get(); return A; };
    h.a = lista(new Int32Array(N)); h.du = lista(new Int32Array(N)); h.g = lista(new Int32Array(N)); h.m = lista(new Uint8Array(N)); const off = h.off = new Int32Array(N + 1); for (let i = 0; i < N; i++) off[i + 1] = off[i] + h.du[i] * 7; const d = h.d = new Int16Array(tot * 7);
    for (let k = 0; k < 7; k++) { let q = 0; for (let i = 0; i < N; i++) d[off[i] + k] = q += get(); for (let i = 0; i < N; i++) d[off[i] + 7 + k] = d[off[i] + k] + get(); for (let i = 0; i < N; i++) for (let j = off[i] + 14 + k, e = off[i + 1]; j < e; j += 7) d[j] = 2 * d[j - 7] - d[j - 14] + get(); }
    return h;
  },
  /* piezas en el instante t de la toma, a la lista de instancias. c: colores por pieza. Devuelve cuántas pone */
  pon(T, t, a, k, max, c) {
    const { N, a: A, du: L, m: M, off, d, KP, s } = T, kp = 1 / KP, F = t * T.fps; let n = 0; if (F < 0) return 0;
    for (let i = 0; i < N && n < max; i++) {
      const v = F - A[i]; if (v < 0) continue; const l = L[i] - 1; if (v >= l && M[i]) continue; let j, e = 0; if (v >= l) j = off[i] + l * 7; else { const f = v | 0; e = v - f; j = off[i] + f * 7; } const o = e > 0 ? 7 : 0; n++;
      const q0 = d[j + 3] + (d[j + 3 + o] - d[j + 3]) * e, q1 = d[j + 4] + (d[j + 4 + o] - d[j + 4]) * e, q2 = d[j + 5] + (d[j + 5 + o] - d[j + 5]) * e, q3 = d[j + 6] + (d[j + 6 + o] - d[j + 6]) * e, z = 1 / (Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) || 1), w = i * 3;
      a[k] = (d[j] + (d[j + o] - d[j]) * e) * kp; a[k + 1] = (d[j + 1] + (d[j + 1 + o] - d[j + 1]) * e) * kp; a[k + 2] = (d[j + 2] + (d[j + 2 + o] - d[j + 2]) * e) * kp; a[k + 3] = 0; a[k + 4] = q0 * z; a[k + 5] = q1 * z; a[k + 6] = q2 * z; a[k + 7] = q3 * z; a[k + 8] = a[k + 9] = a[k + 10] = s; a[k + 11] = 0; a[k + 12] = c[w]; a[k + 13] = c[w + 1]; a[k + 14] = c[w + 2]; a[k + 15] = 1; a[k + 16] = i % 97; a[k + 17] = i % 89; a[k + 18] = 0; a[k + 19] = 0; k += 20;
    } return n;
  },
  /* cubo con los cantos matados y muy pocas caras (44 triángulos): de lejos se ve igual y caben muchos más */
  caja() {
    const v = [], x = [], id = new Map(), ej = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], S = [-1, 1]; for (const [a, b, c] of ej) for (const s of S) for (const t of S) for (const u of S) { const n = [0, 0, 0], e = [0, 0, 0]; n[a] = s; e[a] = s; e[b] = t; e[c] = u; id.set(a + e.join(), v.length / 10); v.push(...n, ...n, ...e, 0); }
    const V = (a, e) => id.get(a + e.join()), p = (a, i, q, j, r, k) => { const e = [0, 0, 0]; e[a] = i; e[q] = j; e[r] = k; return e; };
    for (const [a, b, c] of ej) for (const s of S) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([t, u]) => V(a, p(a, s, b, t, c, u))); x.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    for (const [a, b, c] of ej) for (const s of S) for (const t of S) { const A = [-1, 1].map(u => V(a, p(a, s, b, t, c, u))), B = [-1, 1].map(u => V(b, p(a, s, b, t, c, u))); x.push(A[0], A[1], B[1], A[0], B[1], B[0]); }
    for (const s of S) for (const t of S) for (const u of S) x.push(V(0, [s, t, u]), V(1, [s, t, u]), V(2, [s, t, u]));
    /* cada triángulo, mirando hacia fuera */
    const P = i => [0, 1, 2].map(k => v[i * 10 + 6 + k] * .8 + v[i * 10 + k] * .2); for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [P(x[i]), P(x[i + 1]), P(x[i + 2])], g = b.map((q, k) => q - a[k]), w = c.map((q, k) => q - a[k]), n = [g[1] * w[2] - g[2] * w[1], g[2] * w[0] - g[0] * w[2], g[0] * w[1] - g[1] * w[0]]; if (n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]) < 0) { const q = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = q; } } return { v, x };
  }
};
const cubito3 = t3 => t3.malla('cubito3', Flujo.caja);

/* [fondo arriba, fondo abajo y suelo, colores de los cubos, obstáculo, metal del obstáculo] */
const RIADAS = [['#2c3e66', '#141d36', ['#ffd166', '#ff8c42', '#ef476f', '#fff3d6', '#26c6b0', '#3f8efc'], '#f2f4f8', 0], ['#f4e6d8', '#dcc3ac', ['#e4572e', '#ffc914', '#17bebb', '#ffffff', '#2e4057', '#f08a9b'], '#f0b03c', 1], ['#1f2228', '#0f1115', ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2'], '#d9dde3', 1], ['#ffc4d2', '#f08fab', ['#ffffff', '#e4004f', '#ffb703', '#8338ec', '#ff6fa5', '#3a0ca3'], '#ffffff', 0], ['#0f4c4a', '#052827', ['#fff3d6', '#ffd166', '#f78154', '#5fdd9d', '#f2545b', '#4d9de0'], '#f0b03c', 1], ['#dfe9f3', '#b4c6d8', ['#0b3c8c', '#1b98f5', '#8fe0ff', '#ffffff', '#ff9f1c', '#ff595e'], '#2b2f38', 0], ['#4a2a63', '#22103a', ['#ff4fa3', '#ffd23f', '#3ddbd9', '#ffffff', '#ff7a3d', '#8f7bff'], '#f0b03c', 1], ['#c9efd9', '#8fd0b0', ['#ff7096', '#ffffff', '#6a4cff', '#ffd166', '#118ab2', '#ff9b71'], '#ffffff', 0], ['#7c3420', '#3d170c', ['#ffe3b0', '#ffb35c', '#f2703a', '#fff8ea', '#4fb3a5', '#ffd23f'], '#d9dde3', 1], ['#ffd65c', '#f2aa22', ['#1c1f2b', '#ffffff', '#e0202c', '#1f6fe5', '#ff7a1a', '#13a38a'], '#ffffff', 0], ['#2857d8', '#122c78', ['#ffffff', '#bfe0ff', '#ffcf33', '#ff6b57', '#5ce0c6', '#ff9ad5'], '#ff9d2e', 0], ['#e6defa', '#bda9ea', ['#5b3fb8', '#ff7eb6', '#ffb347', '#39b6c8', '#ffffff', '#2d2a6e'], '#f0b03c', 1]];
class Riada extends Estudio {
  prep4(...n) {
    const { R } = this; this.v = this.o('v', () => 1); const P = this.P = R.pick(RIADAS), a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.gi = R.pick([1, -1]); this.pal = R.shuffle(P[2].slice()).map(hex); this.pul = { mat: 'plastico', r: P[4] ? .17 : .3, me: P[4] }; this.co = hex(P[3]);
    /* que el primer color no se confunda con el obstáculo ni con el fondo */
    const dif = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); while (this.pal.length && Math.min(dif(this.pal[0], this.co), dif(this.pal[0], b), dif(this.pal[0], a)) < .35 && (this.pg = (this.pg || 0) + 1) < 7) this.pal.push(this.pal.shift());
    this.luces({ bg0: a, bg1: b, cielo: mixL(mixL([.64, .67, .74], a, .35), [1, 1, 1], lum > .5 ? .15 : 0), tierra: mixL(b, [.42, .42, .45], .45), kc: [2.9, 2.8, 2.65], osc: lum < .5, bloom: .12 }); this.fadeT = .001; this.sitio3(this.gi * this.azm, this.ysu); this.pide(...n);
  }
  /* un color por pieza, con un pelín de variación: f(i) = qué color de la paleta */
  tinta(T, f) { const c = new Float32Array(T.N * 3), h = new RNG(7); for (let i = 0; i < T.N; i++) { const q = this.pal[f(i) % this.pal.length], z = 1 + (h.n() - .5) * .12; for (let e = 0; e < 3; e++) c[i * 3 + e] = q[e] * z; } return c; }
  cubos3(t3, T, u, c) { const n0 = t3.ni || 0, n = Flujo.pon(T, u, t3.ia, n0 * 20, t3.cap - n0, c); if (n) { t3.ni = n0 + n; t3.L.push({ m: cubito3(t3), i: n0, n, k: { mat: 'plastico', r: .2, B: T.s * .13 } }); } }
  /* cuántas piezas han salido ya */
  salidas(T, u) { const o = T.oa || (T.oa = T.a.slice().sort()), f = u * T.fps; let a = 0, b = o.length; while (a < b) { const m = (a + b) >> 1; if (o[m] <= f) a = m + 1; else b = m; } return a; }
  num(g, n, z = 1) { this.cartel(g, String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','), -690, 124 * z); }
  /* lluvia de cubos: un solo manto de golpecitos, más lleno cuantos más chocan */
  manto(e, ref, tono = .9, vol = .62) { if (e > .02) this.cama('cuentas', vol * Math.pow(Math.min(1, e / ref), .45), 2, 0, tono); }
}

/* ===== Pirámide: bloques de cubos de cada color caen sobre ella y la van cubriendo ===== */
SCENES.piramide = class extends Riada {
  init() { this.azm = .70; this.fo = this.o('fo', () => this.R.pick(['cua', 'red', 'bolas'])); this.prep4('piramide_' + this.fo); }
  monta3([T]) { this.endT = ((T.nf - 1) / T.fps - .9) / this.v; this.col = this.tinta(T, i => T.g[i]); if (!T.G) { T.G = this.golpes(T, f => T.ev[f][0], .5, .16, f => T.ev[f][2]); T.gc = []; for (let k = 0; k < T.nb; k++) { const f0 = Math.round((k * T.per + .45) * T.fps); let f = f0; while (f < f0 + 40 && T.ev[f][0] < 1.2) f++; T.gc.push([f / T.fps, 1, 0]); } } }
  update(dt) { const [T] = this.TT; if (!T) return; const u = this.t * this.v; this.toca('b', T.gc, u, this.v, (q, x, en) => this.so('taco', .6, 0, .82, 0, en)); this.toca('g', T.G, u, this.v, (q, x, en) => this.so('tac', clamp(.12 + q * .07, .10, .36), x, this.R.r(.92, 1.08), 0, en)); this.manto(this.ev(T, u), 4.5); }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), [T] = this.TT; this.cam(g); if (!T) return; const D = 25, el = .135, cy = 3.9, c1 = mallas(t3)[1], u0 = t * this.v;
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(0, t - d), a = this.gi * (.45 + .5 * tt / this.endT); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 30, R: 6.6, C: [0, 1.6, 0], luz: [Math.sin(a - .7) * .85, 1.05, Math.cos(a - .7) * .85], ao: .95, blando: 1.3, banda: .5 }); this.lugar3(t3, tt);
      if (T.B) t3.pon(t3.malla('bolaG', () => Malla.esfera(64, 40)), T.B.map(b => ({ x: b[0], y: b[1], z: b[2], s: T.r, c: this.co })), this.pul); else { const Y = T.top, f = (r, i) => ({ y: Y - T.al * (i + .5), s: this.fo === 'red' ? [r * 1.12, T.al / 2, r * 1.12] : [r, T.al / 2, r], c: this.co }); t3.pon(this.fo === 'red' ? cil3(t3) : c1, T.tr.map(f), this.fo === 'red' ? this.pul : { ...this.pul, B: .045 }); }
      this.cubos3(t3, T, tt * this.v, this.col);
    }, { foco: D - 1.5, ap: .020, mx: .008, velo: [.80, .90] });
    let k = 0; while (k < T.gc.length && u0 >= T.gc[k][0]) k++; this.num(g, k * T.N / T.nb, 1 + (k ? .12 * Math.exp(-(u0 - T.gc[k - 1][0]) * 8) : 0));
  }
};

/* chorro que no se acaba: las mismas oleadas, encadenadas, cada una de un color */
class Chorro extends Riada {
  monta3([T]) { this.Lp = T.per * T.nw; this.nv = Math.round(28.8 / this.Lp); this.tin = T.t0 + this.ini; this.endT = this.Lp * this.nv / this.v; this.nc3 = this.pal.length; this.cols = [-1, 0, 1, 2, 3, 4].map(j => this.tinta(T, i => Math.floor(T.g[i] / 100) - 1 + (j + 2) * T.nw)); }
  chorros(t3, T, u) { for (let j = -1; j <= this.nv; j++) { const w = this.tin + u - j * this.Lp; if (w > 0 && w * T.fps < T.nf + 400) this.cubos3(t3, T, w, this.cols[j + 1]); } }
  caidos(T, u) { let n = 0; for (let j = 0; j <= this.nv; j++) { const w = u - j * this.Lp; if (w > 0) n += this.salidas(T, T.t0 + w); } return n; }
  sale3(T, dt, ref, tono) { const u = this.tin + (this.t * this.v) % this.Lp; this.manto(this.ev(T, u), ref, tono); if (!T.G) T.G = this.golpes(T, f => T.ev[f][0], .5, .16, f => T.ev[f][2]).filter(q => q[0] >= this.tin && q[0] < this.tin + this.Lp); this.toca('c' + Math.floor(this.t * this.v / this.Lp), T.G, u, this.v, (q, x, en) => this.so('tac', clamp(.10 + q * .04, .08, .30), x, this.R.r(.92, 1.08), 0, en)); }
}

/* ===== Catarata: un río de cubos baja por una escalera gigante ===== */
SCENES.catarata = class extends Chorro {
  init() { this.ini = 1.6; this.azm = .12; this.ysu = -9; this.prep4('catarata'); }
  update(dt) { const [T] = this.TT; if (T) this.sale3(T, dt, 6, .92); }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), [T] = this.TT; this.cam(g); if (!T) return; const D = 27, el = .19, cy = 3.2, cz = 3.4, c1 = mallas(t3)[1], S = this.co, L = T.n * T.ru, H = T.n * T.ri, p0 = hex(this.P[0]), pa = p0[0] * .3 + p0[1] * .59 + p0[2] * .11 > .5 ? mul(p0, .74) : mixL(p0, [1, 1, 1], .10), pul = { mat: 'plastico', r: .32 };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(0, t - d), a = (.12 + .12 * Math.sin(tt / this.endT * TAU)) * this.gi; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, cz + Math.cos(a) * Math.cos(el) * D], centro: [0, cy, cz], campo: 29, R: 7.4, C: [0, .8, 3.6], luz: [-.75 * this.gi, 1.25, .55], ao: .95, blando: 1.2, banda: .5 }); this.lugar3(t3, tt);
      const I = []; for (let i = 0; i < T.n; i++) I.push({ y: T.Y0 - i * T.ri - 7, z: (i + .5) * T.ru, s: [T.W, 7, T.ru / 2 + .02], c: S }); t3.pon(c1, I, { ...pul, B: .05 });
      const an = Math.atan2(H, L), q = [Math.sin(an / 2), 0, 0, Math.cos(an / 2)]; t3.pon(c1, [-1, 1].map(s => ({ x: s * (T.W + .30), y: T.Y0 - H / 2 + .45 - 2.3 * Math.sin(an), z: L / 2 + 2.3 * Math.cos(an), s: [.30, .8, Math.hypot(H, L) / 2 + 2.5], q, c: pa })), { mat: 'plastico', r: .42, B: .06 });
      t3.pon(c1, [{ y: T.Y0 + 1.15 + .75, z: -1.9, s: [T.W + .60, .75, 1.95], c: pa }, ...[-1, 1].map(s => ({ x: s * (T.W + .30), y: T.Y0 - 4.6, z: -1.9, s: [.30, 5.9, 1.93], c: pa }))], { mat: 'plastico', r: .42, B: .07 }); t3.pon(c1, [{ y: T.Y0 - 4, z: -3.7, s: [T.W + .5, 5.6, .15], c: mul(pa, .35) }], { mat: 'plastico', r: .6 });
      this.chorros(t3, T, tt * this.v);
    }, { foco: D - .5, ap: .018, mx: .008 });
    this.num(g, this.caidos(T, t * this.v));
  }
};

/* ===== Rodillos de aspas: tres molinos se pasan la lluvia de cubos ===== */
SCENES.giros = class extends Chorro {
  init() { this.ini = 1.4; this.azm = .20; this.ysu = -4.5; this.mo = this.o('mo', () => this.R.pick(['tres', 'cuatro'])); this.prep4('rodillos_' + this.mo); }
  update(dt) { const [T] = this.TT; if (T) this.sale3(T, dt, 9, .86); }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), [T] = this.TT; this.cam(g); if (!T) return; const D = 24, el = .10, cy = 4.55, c1 = mallas(t3)[1], cil = cil3(t3), OR = hex(METAL3.oro), met = { mat: 'plastico', r: .16, me: 1 }, pul = { mat: 'plastico', r: .2 };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(0, t - d), a = this.gi * (.20 + .16 * Math.sin(tt / this.endT * TAU)), u = tt * this.v; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 29, R: 7, C: [0, 2.6, 0], luz: [-.6 * this.gi, 1.0, 1.05], ao: .95, blando: 1.2, banda: .5 }); this.lugar3(t3, tt);
      t3.pon(c1, [-1, 1].map(s => ({ x: s * (2.62 + .11), y: 3, s: [.11, 14, T.dz + .1], c: this.co })), { ...pul, B: .04, fog: .001, A: [0, 0, 0, 90] });
      const I = [], C = []; T.C.forEach(([x, y, s]) => { const w = s * T.om * (u + this.tin), q = [0, 0, Math.sin(w / 2), Math.cos(w / 2)]; for (let i = 0; i < T.A; i++) { const b = w + i / T.A * TAU, r = (T.R1 + .2) / 2; I.push({ x: x + Math.cos(b) * r, y: y + Math.sin(b) * r, q: [0, 0, Math.sin(b / 2), Math.cos(b / 2)], s: [(T.R1 - .2) / 2, .045, T.dz - .01], c: this.co }); } C.push({ x, y, q: QX3, s: [.34, T.dz, .34], c: this.co }, { x, y, z: .03, q: QX3, s: [.17, T.dz + .03, .17], c: OR }); });
      t3.pon(c1, I, { ...pul, B: .035 }); t3.pon(cil, C.filter((_, i) => !(i & 1)), pul); t3.pon(cil, C.filter((_, i) => i & 1), met); this.chorros(t3, T, u);
    }, { foco: D - .7, ap: .014, mx: .007, velo: [.765, .845] });
    this.num(g, this.caidos(T, t * this.v));
  }
};

/* ===== Vitrina: miles de cubos bajan entre clavos y la llenan por capas; se levanta el cristal y se viene todo abajo ===== */
SCENES.vitrina = class extends Riada {
  init() { this.azm = .39; this.dib = this.R.pick(['capas', 'capas', 'arcoiris']); this.prep4('vitrina_clavos'); }
  /* el derrumbe, a cámara lenta */
  ur(t) { const T = this.TT[0], u = t * this.v; return u < T.tl ? u : T.tl + (u - T.tl) * .5; }
  monta3([T]) { this.endT = (T.tl + 2.7 / .5) / this.v; const m = this.dib === 'capas' ? 12 : 6; this.col = this.tinta(T, i => Math.floor(T.g[i] / T.N * m)); if (!T.G) T.G = this.golpes(T, f => T.ev[f][0], .5, .16, f => T.ev[f][2]); }
  update(dt) { const [T] = this.TT; if (!T) return; const u = this.ur(this.t); this.toca('g', T.G, u, u < T.tl - .13 ? this.v : this.v * .5, (q, x, en) => this.so('tac', clamp(.10 + q * .045, .08, .30), x, this.R.r(.92, 1.08), 0, en)); if (u > T.tl - .35 && !this.lv) { this.lv = 1; this.so('desliza', .6, 0, 1.15); } this.manto(this.ev(T, u), u > T.tl ? 14 : 5, u > T.tl ? .8 : .96); }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), [T] = this.TT; this.cam(g); if (!T) return; const u0 = this.ur(t), q0 = clamp((u0 - this.TT[0].tl) / 1.8), k0 = q0 * q0 * (3 - 2 * q0), D = 26 + 7 * k0, el = .11 + .06 * k0, cy = 4.6 - .3 * k0, c1 = mallas(t3)[1], cil = cil3(t3), OR = hex(METAL3.oro), met = { mat: 'plastico', r: .16, me: 1 };
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(0, t - d), u = this.ur(tt), a = this.gi * (.28 + .22 * tt / this.endT), s = clamp((u - T.tl + .10) / .75), Y = 13 * s * s; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 29, R: 6.6, C: [0, 2.6, 0], luz: [-.7 * this.gi, 1.1, .85], ao: .95, blando: 1.3, banda: .5 }); this.lugar3(t3, tt);
      this.cubos3(t3, T, u, this.col);
      if (s < 1) {
        t3.pon(cil, T.C.map(([x, y]) => ({ x, y: y + Y, q: QX3, s: [T.r, T.dz, T.r], c: this.P[4] ? this.co : OR })), met); const h = 4.15, W = T.W + .05, z = T.dz + .05, V = []; for (const i of [-1, 1]) for (const k of [-1, 1]) V.push({ x: i * W, z: k * z, y: Y + h, s: [.035, h, .035], c: OR }); for (const y of [.05]) for (const k of [-1, 1]) V.push({ y: y + Y, z: k * z, s: [W, .05, .035], c: OR }, { x: k * W, y: y + Y, s: [.035, .05, z], c: OR }); t3.pon(c1, V, { ...met, B: .01 });
        t3.pon(c1, [{ y: Y + h, s: [W, h, z], c: [.90, .97, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1, B: .03 });
      }
    }, { foco: D - 1, ap: .014, mx: .007, velo: [.77, .85] });
    this.num(g, this.salidas(T, Math.max(0, u0 - .7)));
  }
};

/* ===== ¿Cabe por el embudo?: el mismo bloque lo intenta entero y cada vez partido en más cubos, hasta que cae como agua y llena la vitrina ===== */
const TRAMOS4 = [[1, 2.1], [2, 2.2], [4, 2.7], [8, 3.2], [16, 4.6], [24, 10.4]];
SCENES.cuela = class extends Riada {
  init() { let t = 0; this.azm = .47; this.dib = this.R.pick(['capas', 'capas', 'damero', 'columnas']); this.prep4(...TRAMOS4.map(q => 'cuela_' + q[0])); this.TR = TRAMOS4.map(([n, d]) => { const x = { n, a: t, d: d / this.v }; t += x.d; return x; }); this.endT = t; }
  monta3(L) { const m = this.pal.length; this.cols = L.map(T => { const n = T.n, f = { capas: i => Math.floor((i / (n * n) | 0) / n * m), columnas: i => Math.floor((i / n | 0) % n / n * m), damero: i => { const g = Math.min(n, 4), k = q => Math.floor(q / n * g); return k(i / (n * n) | 0) + k((i / n | 0) % n) + k(i % n); } }[this.dib]; return this.tinta(T, n === 1 ? () => 0 : f); }); }
  tramo(t) { let i = 0; while (i < this.TR.length - 1 && t >= this.TR[i + 1].a) i++; return i; }
  update(dt) {
    if (!this.listo) return; const i = this.tramo(this.t), S = this.TR[i], T = this.TT[i], u = (this.t - S.a) * this.v, n = T.n, k = 1000 / T.N, G = T.G || (T.G = this.golpes(T, f => T.ev[f][0] * k, n < 3 ? .10 : .5, n < 8 ? .10 : .16, f => T.ev[f][2]));
    this.toca(i, G, u, this.v, (q, x, en) => this.so(n > 8 ? 'tac' : 'taco', clamp(.30 + .45 * Math.pow(q, .6), .15, 1) * (n > 8 ? .6 : n > 4 ? .8 : 1), x, ({ 1: .74, 2: .86, 4: 1 }[n] || 1.1) * this.R.r(.95, 1.06), 0, en));
    const e = this.ev(T, u) * k; if (n > 4 && e > .004) this.cama(n > 16 ? 'cuentas' : 'tacos', .95 * Math.pow(Math.min(1, e / .55), .5), 2, 0, n > 16 ? .82 : n > 8 ? 1.22 : .96);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g); this.cam(g); if (!this.listo) return; const i = this.tramo(t), S = this.TR[i], T = this.TT[i], [cj, c1] = mallas(t3), D = 24, el = .12, cy = 4.4, OR = hex(METAL3.oro), met = { mat: 'plastico', r: .16, me: 1 }, { bo, ar, he, yb, W, Hc } = T, y1 = yb + he, cr = [.90, .97, 1];
    const emb = t3.malla('embC', () => { const v = [], x = []; for (let c = 0; c < 4; c++) { const a = c * PI / 2, C = Math.cos(a), Z = Math.sin(a), f = (r, y, s, n) => v.push(r * C + s * r * Z, y, -r * Z + s * r * C, n[0] * C, n[1], -n[0] * Z, 0, 0, 0, 0), l = Math.hypot(he, ar - bo), n = [he / l, -(ar - bo) / l], o = v.length / 10; for (const [r, y, m] of [[ar, y1, n], [bo, yb, n], [bo, yb, [1, 0]], [bo, yb - .32, [1, 0]]]) { f(r, y, -1, m); f(r, y, 1, m); } x.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 4, o + 5, o + 6, o + 5, o + 7, o + 6); } return derecha3({ v, x }); });
    const aro = (r, y, e) => [-1, 1].flatMap(k => [{ x: k * r, y, s: [e, e, r + e], c: OR }, { z: k * r, y, s: [r + e, e, e], c: OR }]), I = [...aro(ar + .03, y1, .05), ...aro(bo + .04, yb - .32, .045), ...aro(W + .04, .05, .05), ...aro(W + .04, Hc, .035)]; for (const a of [-1, 1]) for (const b of [-1, 1]) { I.push({ x: a * (W + .04), z: b * (W + .04), y: Hc / 2, s: [.035, Hc / 2, .035], c: OR }, { x: a * (ar + .03), z: b * (ar + .03), y: y1 / 2, s: [.045, y1 / 2, .045], c: OR }); }
    Revelado.foto(t3, g, (t3, d) => {
      const tt = Math.max(S.a, t - d), a = this.gi * (.34 + .26 * t / this.endT), u = (tt - S.a) * this.v; t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 29, R: 6.2, C: [0, 3.2, 0], luz: [Math.sin(a - .7) * .85, 1.15, Math.cos(a - .7) * .85], ao: .95, blando: 1.3, banda: .5 }); this.lugar3(t3, tt);
      t3.pon(c1, I, { ...met, B: .02 }); if (T.n > 8) this.cubos3(t3, T, u, this.cols[i]); else { const n0 = t3.ni || 0, n = Flujo.pon(T, u, t3.ia, n0 * 20, t3.cap - n0, this.cols[i]); t3.ni = n0 + n; t3.L.push({ m: cj, i: n0, n, k: { mat: 'plastico', r: .2, B: T.s * .10 } }); }
      t3.pon(c1, [{ y: Hc / 2, s: [W, Hc / 2, W], c: cr }], { mat: 'cristal', al: .999, sin: 1, nz: 1, B: .03 }); t3.pon(emb, [{ c: cr }], { mat: 'cristal', al: .999, sin: 1, nz: 1 });
    }, { foco: D - 1, ap: .014, mx: .007, velo: [.82, .90] });
    const u = (t - S.a) * this.v, m = this.ev(T, u, 4), z = 1 + .12 * Math.exp(-(t - S.a) * 9); this.barra(g, 'x' + String(T.N).replace(/\B(?=(\d{3})+$)/g, ','), z, m, m > .9 ? [.18, .80, .44] : m > .1 ? [1, .72, .20] : [.94, .25, .27], 0);
  }
};
SCENES.cuela.prototype.barra = Ablanda.prototype.barra;
