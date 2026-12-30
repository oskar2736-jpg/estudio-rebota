/* chapas.js: dos maneras más de encajar, bajando rectas.
   postes: una chapa con un hueco para cada figura cae sobre columnas de formas distintas; o entran todas a la vez o ninguna.
   discos: una pieza cae sobre varios discos que giran cada uno a su aire; al final los huecos se alinean uno tras otro y baja por todos */
'use strict';

const Chapa = {
  /* a qué distancia de (cx, cz) cruza la figura f el nivel l, en cada dirección */
  ray(f, cx, cz, l, n = 240, mx = 1.8) { const o = []; for (let i = 0; i < n; i++) { const t = i / n * TAU, c = Math.cos(t), s = Math.sin(t), g = r => f(cx + c * r, cz + s * r) - l; let a = 0, b = .02; while (b < mx && g(b) < 0) a = b, b += .02; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (g(m) < 0) a = m; else b = m; } o.push((a + b) / 2); } return o; },
  /* piel que sigue el borde de f: filas de [altura, nivel, cuánto del radio]. s: 1 hacia fuera, -1 hacia dentro */
  funda(f, cx, cz, F, s = 1, n = 240) { const m = new Map(), r = l => { let q = m.get(l); if (!q) m.set(l, q = Chapa.ray(f, cx, cz, l, n)); return q; }; return Rosca.reja(n, F.length - 1, (i, j) => { const [y, l, q = 1] = F[j], t = i % n / n * TAU, d = r(l)[i % n] * q; return [cx + Math.cos(t) * d, y, cz + Math.sin(t) * d]; }, 1, s); },
  /* las filas de una pared con el canto redondeado; d: 1 si la figura es maciza, -1 si es un hueco */
  filas(a, b, r, d) { const F = [], n = Math.max(1, Math.ceil((b - a - 2 * r) / .09)); for (let i = 0; i <= 4; i++) { const e = i / 4 * PI / 2; F.push([a + r - r * Math.cos(e), -d * (r - r * Math.sin(e))]); } for (let i = 1; i <= n; i++) F.push([lerp(a + r, b - r, i / n), 0]); for (let i = 1; i <= 4; i++) { const e = i / 4 * PI / 2; F.push([b - r + r * Math.sin(e), -d * (r - r * Math.cos(e))]); } return F; },
  /* columna maciza de sección f entre las alturas a y b, con la cabeza un poco abombada */
  barra(f, cx, cz, a, b, r, ab = 0) { const F = Chapa.filas(a, b, r, 1), T = [.97, .9, .75, .5, .25, 0]; return Chapa.funda(f, cx, cz, [...T.slice().reverse().map(q => [a, -r, q]), ...F, ...T.map(q => [b + ab * (1 - q * q), -r, q])]); },
  /* cordón que ribetea el hueco f por la cara de arriba (y), o por las dos si se da también la de abajo (y0) */
  ribete(f, cx, cz, y, y0, w = .058) { const u = [[y - .004, w + .008], [y + .010, w], [y + .018, w * .62], [y + .013, .020], [y - .012, .010]]; return Chapa.funda(f, cx, cz, y0 === undefined ? u : [...u, ...u.slice().reverse().map(([q, l]) => [y0 + (y - q), l]), u[0]]); },
  junta(L) { const v = [], x = []; for (const m of L) { const o = v.length / 10; for (const q of m.v) v.push(q); for (const i of m.x) x.push(i + o); } return { v, x }; },
  /* chapa de contorno B con huecos [{f, x, z}], entre las alturas a y b; ca: qué caras lleva (1 abajo, 2 arriba) */
  plancha(B, Q, a, b, r, R, ca = 3, e = .026) {
    const F = (x, z) => { let h = 1e9; for (const q of Q) h = Math.min(h, q.f(x, z)); return Math.max(B(x, z), -h) + r * .6; }, L = [Chapa.funda(B, 0, 0, Chapa.filas(a, b, r, 1)), ...Q.map(q => Chapa.funda(q.f, q.x, q.z, Chapa.filas(a, b, r, -1), -1))], n = Math.ceil(R / e), W = 2 * n + 1, D = new Float64Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) D[j * W + i] = F((i - n) * e, (j - n) * e);
    for (const [k, y, s] of [[1, a, -1], [2, b, 1]]) if (ca & k) { const v = [], x = [], M = new Map(), pt = (X, Z) => { const id = Math.round(X * 2e4) * 1e6 + Math.round(Z * 2e4); let i = M.get(id); if (i === undefined) { i = v.length / 10; M.set(id, i); v.push(X, y, Z, 0, s, 0, 0, 0, 0, 0); } return i; };
      for (let j = 0; j < W - 1; j++) for (let i = 0; i < W - 1; i++) { const p = j * W + i, d = [D[p], D[p + W], D[p + W + 1], D[p + 1]]; if (d[0] > 0 && d[1] > 0 && d[2] > 0 && d[3] > 0) continue; const X = (i - n) * e, Z = (j - n) * e, C = [[X, Z], [X, Z + e], [X + e, Z + e], [X + e, Z]]; for (const T of [[0, 1, 2], [0, 2, 3]]) { const A = Maciza.corta(T.map(q => C[q]), T.map(q => d[q]))[0]; if (!A) continue; const I = A.map(q => pt(q[0], q[1])); for (let m = 2; m < I.length; m++) s > 0 ? x.push(I[0], I[m - 1], I[m]) : x.push(I[0], I[m], I[m - 1]); } }
      L.push({ v, x }); }
    return Chapa.junta(L);
  },
  /* sección de SECCI con radio r, girada un ángulo y puesta en (x, z); hu: holgura */
  sec(k, r, x = 0, z = 0, a = 0, hu = 0) { const f = SECCI[k][0], c = Math.cos(a), s = Math.sin(a); return (X, Z) => { const u = (X - x) / r, v = (Z - z) / r; return f(u * c + v * s, v * c - u * s) * r - hu; }; },
  alza: (f, a, b, k = .84) => (x, y, z) => { const p = f(x, z) * k, q = Math.max(a - y, y - b); return p > 0 && q > 0 ? Math.hypot(p, q) : Math.max(p, q); },
};
/* contornos de la chapa que cae */
const CONTOR = { rueda: (x, z) => Math.hypot(x, z) - 1.30, flor: (x, z) => { const a = Math.atan2(z, x); return (Math.hypot(x, z) - 1.27 - .06 * Math.cos(a * 8)) * .93; }, octogono: (x, z) => Vol.poli(x, z, 8, 1.23), hexagono: (x, z) => Vol.poli(x, z, 6, 1.20), engranaje: (x, z) => Vol.rueda(x, z, 14, 1.27, .06), cojin: (x, z) => Vol.caja(x, 0, z, 1.17, 1, 1.17, .50) };

/* [fondo arriba, fondo abajo, colores de las columnas, colores de las capas de la chapa, pie, material de las columnas, material de la chapa] */
const POSTES = [
  ['#dfeaf3', '#9dbad3', ['#ff6b5e', '#ffc15e', '#3aa6a0', '#5b4bb7', '#ff93b8', '#2f7bff'], ['#e8c795', '#a8623a', '#e8c795'], '#7a4326', 'laca', 'madera'], ['#fbe3d0', '#eaa983', ['#7a4326', '#d9a066', '#f0c795', '#a85a34'], ['#ffffff', '#ff8a5c', '#ffffff'], '#5a2f1c', 'madera', 'laca'], ['#262b3f', '#10131f', ['#f5b63f', '#e3e7ee', '#f0967a'], ['#1f2a4a', '#4b6bff', '#1f2a4a'], '#0e1220', 'metal', 'laca'],
  ['#e8dff7', '#b6a0e2', ['#7a45e0', '#ffb84d', '#ff6fa3', '#38b6a6', '#fff1cf'], ['#fdf7ff', '#c9b0f5', '#fdf7ff'], '#3b1d74', 'laca', 'laca'], ['#d8f1e5', '#8ecbb0', ['#0f8a6a', '#f3dcb2', '#ff8a5c', '#0b5140', '#ffd166'], ['#d9a066', '#8a4f2b', '#d9a066'], '#0a4236', 'laca', 'madera'], ['#f9d9e3', '#e597b4', ['#ff5d93', '#ffffff', '#8a1f4d', '#ffc1d5'], ['#f5b63f'], '#8a1f4d', 'laca', 'metal'],
  ['#fff1cd', '#efc870', ['#22324f', '#ff6b4a', '#2f9e8f', '#fff6e6'], ['#22324f', '#fff6e6', '#22324f'], '#16213a', 'laca', 'laca'], ['#efe6da', '#cbb193', ['#4a2a17', '#ecd0a4', '#b5683a', '#8a4f2b', '#f3e2c4'], ['#e3e7ee'], '#2c170b', 'madera', 'metal'], ['#d2f1f1', '#82c8cc', ['#12504f', '#ff6b5e', '#ffffff', '#ffc15e'], ['#3aa6a0', '#ffffff', '#3aa6a0'], '#12504f', 'laca', 'laca'],
  ['#2f2138', '#150e1b', ['#ff7a5c', '#ffd166', '#c65bff', '#5bd1ff', '#ff6fa3'], ['#d98a4e', '#5a2f1c', '#d98a4e'], '#3a1d10', 'laca', 'madera'], ['#e6e8ed', '#afb7c4', ['#ff4b4b', '#1b1f2a', '#ffffff', '#8b94a8'], ['#1b1f2a', '#ff4b4b', '#1b1f2a'], '#0f1219', 'laca', 'laca'], ['#dcefd6', '#a3c98f', ['#f0967a', '#f5b63f', '#e3e7ee'], ['#7a4326', '#ecd0a4', '#7a4326'], '#4a2a17', 'metal', 'madera'],
];

/* bajar recto: lo que comparten los dos */
class Recto extends Enrosca {
  base(P, g) { const a = hex(P[0]), b = hex(P[1]), lum = a[0] * .3 + a[1] * .59 + a[2] * .11; this.luces({ bg0: a, bg1: b, cielo: mixL([.68, .70, .76], a, .3), tierra: mixL(b, [.45, .44, .46], .4), kc: [2.7, 2.6, 2.45], osc: lum < .5, bloom: .12 }); this.sitio3(this.gi * g); this.si.y0 = 0; this.dn = { per: 360, k: 0 }; this.PR = PRECIS; this.Wp = 0; this.fiv = 1; this.W = .62 * this.la; this.fi0 = this.gi * .42 - this.W * .55; this.fa = k => (1 - PRECIS[k] / 100) * this.gm * PI / 90; this.cola = 3.4; this.vuelta = s => s < 0 ? this.W * .34 : Math.sign(this.W) * (.16 + 1.9 * Math.sin(PI * clamp((s - .4) / 2.8)) ** 2); }
  cuela(q) { return q[1] < this.te - .14 && Math.hypot(q[0], q[2]) < .35 && 1 - 2 * (q[3] ** 2 + q[5] ** 2) > .975; }
  /* cuándo pasa la pieza por cada altura, en la toma buena */
  pasa(Y) { const E = this.fz3, [, g1, fin] = E.in4[E.in4.length - 1]; return Y.map(y => { let i = Math.round(g1 * 120) - 4; while (i < E.M.length - 1 && i / 120 < fin && E.M[i][1] > y) i++; return i / 120; }); }
  /* un toquecito por cada altura, y el apoyo final */
  toques(G) { const o = super.toques(G), f = o.find(q => q[2]), T = []; for (const t of [...this.tq].sort((a, b) => a - b)) if (t < f[0] - .14 && (!T.length || t - T[T.length - 1] > .13)) T.push(t); return [...o, ...T.map(t => [t, 1.9, 0])].sort((a, b) => a[0] - b[0]); }
  acaba() { this.endT = this.fz3.T / this.v; this.fadeT = .001; this.TT = []; this.listo = true; }
  por(g, u0, n, gp, UL) { const cae = u0 >= gp, pc = cae ? PRECIS[n] : clamp(Math.floor(PRECIS[n] - Math.abs(this.W) * (gp - u0) / (this.gm * PI / 90) * 100), 0, 99), col = !cae ? [1, .72, .20] : n === UL ? [.18, .80, .44] : [.94, .25, .27]; this.barra(g, pc + '%', 1 + (cae ? .14 * Math.exp(-(u0 - gp) * 8) : 0), Math.max(.06, pc / 100), col, 0); }
  /* cámara, luz, pie y lo que dibuje cada uno */
  escena(g, D0, D1, c0, c1, e0, e1, dib) {
    const t3 = Tres.de(g), t = this.td(g), E = this.fz3, P = this.P, u0 = clamp(t * this.v, 0, E.T), OR = hex(METAL3.oro), met = matR('metal'), cil = cil3(t3), su = k => k * k * (3 - 2 * k), UL = E.in4.length - 1, [, ge, pl] = E.in4[UL], n = this.toma(u0), [t0, gp] = E.in4[n], k = su(clamp((u0 - ge + .1) / (pl - ge + .7))), D = lerp(D0, D1, k), cy = lerp(c0, c1, k), el = lerp(e0, e1, k), pie = hex(P[4]), mp = this.pm === 'madera' ? matR('madera') : { mat: 'plastico', r: .20 }; this.cam(g);
    Revelado.foto(t3, g, (t3, d) => {
      const u = Math.max(t0, u0 - d * this.v), a = this.gi * (.52 - (n === UL ? .026 : .016) * (u - t0)); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(a) * Math.cos(el) * D], centro: [0, cy, 0], campo: 27, R: 4.2, C: [0, 2.0, 0], luz: [-this.gi * .8, 1.25, .70], ao: .95, blando: 1.2, banda: .5 }); this.lugar3(t3, u / this.v);
      const [x, y, z, a1, a2, a3, a4, b] = this.lee3(E.M, u), l = 1 / Math.hypot(a1, a2, a3, a4), q = [a1 * l, a2 * l, a3 * l, a4 * l], qb = qEje(0, 1, 0, b);
      t3.pon(cil, [{ y: .17, s: [1.50, .17, 1.50], q: qb, c: pie, o: [3, 1, 2] }, { y: .38, s: [1.37, .06, 1.37], q: qb, c: pie, o: [7, 1, 2] }], mp); t3.pon(t3.malla('toroT', () => toro3(1.405, .042)), [{ y: .335, c: OR }], met);
      dib(t3, { u, n, UL, b, qb, p: { x, y, z, q }, OR, met, cil });
    }, { foco: D - .7, ap: .010, mx: .007, velo: [.80, .88] });
    this.por(g, u0, n, gp, UL);
  }
}

/* ===== Todas a la vez ===== */
SCENES.postes = class extends Recto {
  init() {
    const { R } = this; this.v = this.o('v', () => 1); const P = this.P = R.pick(POSTES); this.gi = R.pick([1, -1]); this.la = R.pick([1, -1]); this.pm = P[6] === 'madera' || P[5] === 'madera' ? 'madera' : 'laca'; this.base(P, .35);
    const N = this.N = +this.o('co', () => R.pick([3, 4, 5, 6])), al = this.al = this.o('al', () => R.pick(['cupula', 'escalera', 'valle', 'azar'])), pl = this.pl = this.o('ch', () => R.pick(Object.keys(CONTOR))), rr = { 3: .72, 4: .78, 5: .82, 6: .85 }[N], r0 = { 3: .42, 4: .37, 5: .325, 6: .29 }[N], rc = { 3: .24, 4: .32, 5: .36, 6: .40 }[N], S = R.shuffle(Object.keys(SECCI)), H = this.H = 2.05, lo = .85, sg = R.pick([0, 1]);
    /* columnas: la del centro y las de alrededor, cada una con su figura y su altura */
    const hs = i => i < 0 ? (al === 'cupula' ? 1 : al === 'valle' ? .10 : al === 'escalera' ? 1 : R.r(.5, 1)) : al === 'cupula' ? (i % 2 ? .52 : .34) : al === 'valle' ? (i % 2 ? .72 : 1) : al === 'escalera' ? (sg ? i : N - 1 - i) / (N - 1) * .86 : R.r(0, 1), nc = P[2].length, c0 = R.i(0, nc - 1);
    const C = this.C = [-1, ...Array(N).keys()].map((i, j) => { const e = i / N * TAU, x = i < 0 ? 0 : Math.cos(e) * rr, z = i < 0 ? 0 : Math.sin(e) * rr, k = S[j], r = i < 0 ? rc : r0, a = R.r(0, TAU); return { k, x, z, r, a, h: Math.round((lo + (H - lo) * hs(i)) * 40) / 40, c: P[2][(c0 + j) % nc], f: Chapa.sec(k, r, x, z, a) }; }), hm = Math.max(...C.map(c => c.h)), pb = .09, gr = this.gr = R.pick([.26, .33, .40]);
    const hu = C.map(c => ({ f: (g => (x, z) => g(x, z) - .012)(c.f), x: c.x, z: c.z })), B = CONTOR[pl], nk = P[3].length, id = this.idm = 'po' + [N, pl, gr, C.map(c => c.k + c.r + c.a.toFixed(3) + c.h).join('_')].join('_');
    const oro = P[5] === 'metal' ? '#ffffff' : METAL3.oro; this.mc = C.flatMap((c, i) => { const k = c.h - .20; return [[id + 'c' + i, Chapa.barra(c.f, c.x, c.z, 0, k, .012), c.c, i], [id + 'o' + i, Chapa.barra(c.f, c.x, c.z, k, k + .045, .014), oro, i, 1], [id + 'k' + i, Chapa.barra(c.f, c.x, c.z, k + .045, c.h, .045, .05), c.c, i]]; }); this.mr = [id + 'r', Chapa.junta(hu.map(q => Chapa.ribete(q.f, q.x, q.z, gr)))]; this.mp = P[3].map((c, i) => [id + 'p' + i, Chapa.plancha(B, hu, gr * i / nk, gr * (i + 1) / nk, nk > 1 ? .020 : .034, 1.4, (i ? 0 : 1) | (i === nk - 1 ? 2 : 0)), c]);
    /* para los choques: las columnas con su plato, y la chapa con sus huecos */
    const fc = C.map(c => Chapa.alza(c.f, 0, c.h)), fb = (x, y, z) => { let d = Math.max(Math.hypot(x, z) - 1.30, y - pb); for (const f of fc) d = Math.min(d, f(x, y, z)); return d; }, fp = (x, y, z) => { let h = 1e9; for (const q of hu) h = Math.min(h, q.f(x, z)); const p = Math.max(B(x, z), -h) * .84, q = Math.max(-y, y - gr); return p > 0 && q > 0 ? Math.hypot(p, q) : Math.max(p, q); };
    this.pt = [{ f: fb, L: { me: this.mc.map(m => m[1]) }, G: [fb, 1.32, hm + .05, 1.32] }, { f: fp, L: { me: this.mp.map(m => m[1]) }, G: [fp, 1.36, gr, 1.36] }]; this.gm = Math.min(38, 190 / N); this.su = YPIE + pb; this.te = YPIE + hm; this.lr = [.05, .20]; this.y1 = gr; this.pb = pb;
    this.fz3 = this.ensaya(); this.fz3.fin = YPIE + hm; this.tq = this.pasa(C.map(c => YPIE + c.h)); this.oy = [R.r(0, 40), R.r(0, 40), R.r(0, 40)]; this.acaba();
  }
  render(g) {
    const P = this.P, E = this.fz3, alt = E.alto + .1, o = this.oy, pb = this.pb;
    this.escena(g, Math.max(12.0, alt * 2.45), Math.max(11.0, E.fin * 3.9), alt * .47, E.fin * .50, .40, .54, (t3, { qb, p, OR, met }) => {
      t3.pon(t3.malla('posplato', () => Chapa.barra((x, z) => Math.hypot(x, z) - 1.30, 0, 0, 0, pb, .03)), [{ y: YPIE, q: qb, c: OR }], met);
      this.mc.forEach(([id, m, c, i, or]) => t3.pon(t3.malla(id, () => m), [{ y: YPIE, q: qb, c: hex(c), o: [o[0] + i * 1.7, o[1], o[2] + i * 2.3] }], or ? met : { ...matR(P[5]) }));
      t3.pon(t3.malla(this.mr[0], () => this.mr[1]), [{ ...p, c: P[6] === 'metal' ? hex(P[2][0]) : OR }], P[6] === 'metal' ? matR('laca') : met);
      this.mp.forEach(([id, m, c], i) => t3.pon(t3.malla(id, () => m), [{ ...p, c: hex(c), o: [o[1] + i * 3.1, o[2], o[0]] }], matR(P[6])));
    });
  }
};

/* ===== Los discos que giran ===== */
SCENES.discos = class extends Recto {
  init() {
    const { R } = this; this.v = this.o('v', () => 1); const P = this.P = R.pick(POSTES); this.gi = R.pick([1, -1]); this.la = R.pick([1, -1]); this.pm = P[6] === 'madera' || P[5] === 'madera' ? 'madera' : 'laca'; this.base(P, .35);
    const N = this.N = +this.o('nd', () => R.pick([3, 4, 5])), se = this.se = this.o('se', () => R.pick(Object.keys(SECCI))), H = this.H = 1.95, th = this.th = N > 4 ? .13 : .16, r = .66, Rd = this.Rd = 1.15, f = Chapa.sec(se, r), fh = (x, z) => f(x, z) - .012, B = (x, z) => Math.hypot(x, z) - Rd, h0 = .30, hs = this.hs = [...Array(N)].map((_, i) => H - (H - h0 - th) * i / (N - 1)), nt = R.pick([6, 9, 12]), hc = R.pick([.20, .30]), fl = R.pick([1.12, 1.20, 1.28]), fc = Chapa.sec(se, r * fl), id = this.idm = 'di' + [N, se, nt, hc, fl].join('_'), nc = P[2].length, c0 = R.i(0, nc - 1), L = H + hc; this.c1 = R.i(0, nc - 1);
    /* la pieza: rebanadas de colores, con una cabeza algo más ancha que se posa en el disco de arriba */
    this.mp = [...[...Array(nt)].map((_, i) => [id + 's' + i, Chapa.barra(f, 0, 0, H * i / nt, H * (i + 1) / nt, .016), P[2][(c0 + i) % Math.min(nc, 3)]]), [id + 'h', Chapa.barra(fc, 0, 0, H, L, .05, .05), P[2][(c0 + nt) % Math.min(nc, 3)]]]; this.md = [id.split('_').slice(0, 2).join('_') + 'd', Chapa.plancha(B, [{ f: fh, x: 0, z: 0 }], 0, th, .022, 1.2)]; this.mr = [this.md[0] + 'r', Chapa.ribete(fh, 0, 0, th, 0, .075)];
    /* para los choques sólo cuenta el hueco de arriba: si no pasa de ahí, los demás son discos enteros */
    const po = this.po = [0, 1, 2].map(i => [Math.cos(i / 3 * TAU + .5) * 1.235, Math.sin(i / 3 * TAU + .5) * 1.235]), top = Chapa.alza((x, z) => Math.max(Math.hypot(x, z) - Rd - .07, -fh(x, z)), H - th, H), fb = (x, y, z) => { let d = top(x, y, z); const l = Math.hypot(x, z) - Rd - .07; for (let i = 1; i < N; i++) { const p = l, q = Math.max(hs[i] - th - y, y - hs[i]); d = Math.min(d, p > 0 && q > 0 ? Math.hypot(p, q) : Math.max(p, q)); } for (const [a, b] of po) d = Math.min(d, Math.max(Math.hypot(x - a, z - b) - .04, y - H)); return d; }, fa = Chapa.alza(f, 0, H), fk = Chapa.alza(fc, H, L), fp = (x, y, z) => Math.min(fa(x, y, z), fk(x, y, z));
    const sube = (m, y) => ({ v: m.v.map((q, i) => i % 10 === 1 ? q + y : q) }); this.pt = [{ f: fb, L: { me: [...hs.map(h => sube(this.md[1], h - th)), ...Rosca.piel([[Rd + .07, H - th], [Rd + .07, H]], 60).me] }, G: [fb, 1.32, H + .05, 1.32] }, { f: fp, L: { me: this.mp.map(m => m[1]) }, G: [fp, r * fl + .1, L, r * fl + .1] }];
    this.gm = Math.min(42, SECCI[se][1] / 2); this.su = YPIE; this.te = YPIE + H; this.lr = [.04, .18]; this.y1 = L; this.oy = [R.r(0, 40), R.r(0, 40), R.r(0, 40)];
    this.fz3 = this.ensaya(); this.tq = this.pasa(hs.map(h => YPIE + h)); /* lo que gira cada disco respecto al de arriba */ this.vd = hs.map((_, i) => i ? (i % 2 ? -1 : 1) * this.la * R.r(1.0, 1.9) : 0); this.fq = hs.map(() => R.r(0, TAU)); this.acaba();
  }
  /* los discos de abajo van a su aire; en la buena, cada uno frena y se alinea justo cuando llega la pieza */
  gira(i, u, n, UL) { if (!i) return 0; if (n < UL) return this.fq[i] + this.vd[i] * u; const x = Math.max(0, this.tq[i] - .03 - u), d = .7; return -this.vd[i] * (x < d ? x * x / 2 / d : x - d / 2); }
  render(g) {
    const P = this.P, E = this.fz3, alt = E.alto + .1, o = this.oy, th = this.th, Rd = this.Rd;
    this.escena(g, Math.max(12.4, alt * 2.45), Math.max(10.8, E.fin * 3.8), alt * .47, E.fin * .50, .36, .46, (t3, { u, n, UL, b, qb, p, OR, met, cil }) => {
      const cs = Math.cos(b), sn = Math.sin(b), H = this.H; t3.pon(cil, this.po.map(([x, z]) => ({ x: x * cs + z * sn, y: YPIE + H / 2, z: z * cs - x * sn, s: [.036, H / 2, .036], c: OR })), met); t3.pon(t3.malla('disaro', () => toro3(Rd + .035, .045)), this.hs.map(h => ({ y: YPIE + h - th / 2, c: OR })), met); t3.pon(t3.malla('disbola', () => Malla.esfera(28, 18)), this.po.map(([x, z]) => ({ x: x * cs + z * sn, y: YPIE + H + .02, z: z * cs - x * sn, s: [.065, .065, .065], c: OR })), met);
      const D = this.hs.map((h, i) => ({ y: YPIE + h - th, q: qEje(0, 1, 0, b + this.gira(i, u, n, UL)) })), nc = P[2].length;
      t3.pon(t3.malla(this.mr[0], () => this.mr[1]), D.map((d, i) => ({ ...d, c: hex(P[2][(i + this.c1) % nc]) })), P[5] === 'metal' ? met : matR('laca'));
      t3.pon(t3.malla(this.md[0], () => this.md[1]), D.map(d => ({ ...d, c: [.86, .95, 1] })), { mat: 'cristal', al: .999, sin: 1, nz: 1 });
      this.mp.forEach(([id, m, c], i) => t3.pon(t3.malla(id, () => m), [{ ...p, c: hex(c), o: [o[1] + i * 3.1, o[2], o[0]] }], { ...matR(P[5]) }));
    });
  }
};
