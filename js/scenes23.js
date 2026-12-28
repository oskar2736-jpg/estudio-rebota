/* scenes23.js: más bloques hechos cubitos (Relax): un péndulo gigante, una rueda de bloques, un diafragma de cámara, unas tijeras gigantes y un cubo de colores que se resuelve solo */
'use strict';

/* dibujos de una barra vista de frente: i, j la casilla (de nx × ny), b la tanda de rodajas; dice qué color toca */
const TRAMAS = {
  capas: () => 0, rayas: (i, j, nx, ny, n) => Math.floor(i * n / nx), filas: (i, j, nx, ny, n) => Math.floor(j * n / ny),
  marcos: (i, j, nx, ny) => Math.floor(Math.min(i, j, nx - 1 - i, ny - 1 - j) / 1.5), cuadros: (i, j, nx, ny) => Math.floor(i / 4) + Math.floor(j / 3),
  diagonal: (i, j) => Math.floor((i + j) / 4), flecha: (i, j, nx) => Math.floor((Math.abs(i - (nx - 1) / 2) + j) / 3),
};
class Bloques extends Caudal {
  /* textura, colores, tanque de cristal y montón. N: cubos en total */
  monta({ N, s = .15, X = 1.72, Z = .84, Yb = -3.86, kl = .15, vd = 13, cola = 2.4, capas = 4, roz = .055 }) {
    this.textura(); const { R } = this; this.v = this.o('v', () => 1); let C = this.tinta(capas); if (R.chance(.5)) C = C.slice().reverse(); this.C = C; this.fondoDe(C); this.ac = R.pick(C); this.rx = R.r(60); Object.assign(this, { s, X, Z, Yb, kl, vd, cola, en: 0 });
    const M = this.M = new Monton(N); M.roz = roz; this.G = new Migas(600, R, () => Yb); M.toc = salta(this, .026, .10);
    M.muro = i => { const r = M.r[i]; if (M.y[i] > -1.2) frena(M, i, .020); else posa(M, i, .006, .016); pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, -X, -1); pared(M.z, M.oz, r, i, Z, 1); pared(M.z, M.oz, r, i, -Z, -1); suelo0(M, i, Yb, 1); };
  }
  sigue(dt) { this.en *= Math.exp(-dt * this.vd); this.M.paso(dt); this.G.paso(dt); this.llueve(this.M, this.kl); if (this.t > this.tf + this.cola) this.acaba(2.6); }
  /* barra que viene hacia la cámara: ce son sus casillas { x, y, f, bo } (f: dibujo; bo: se ve por fuera), en rodajas NB, con el corte en z0 */
  barraDe(ce, NB, z0) { this.ce = ce; this.NB = NB; this.z0 = z0; this.nba = Math.max(this.C.length, 6); this.bd = [...Array(this.nba + 1)].map((_, b) => Math.round(b * NB / this.nba)); this.q0 = ce.map(() => 0); }
  tanda(k) { let b = 0; while (b < this.nba - 1 && k >= this.bd[b + 1]) b++; return b; }
  tono(c, k) { const n = this.C.length; return this.C[(c.f + this.tanda(k)) % n]; }
  suelta(c, i, k, vx, vy, vz) { const { M, s, z0, rx } = this, h = s / 2 * .985; this.q0[i]++; return M.mete(c.x, c.y, z0 + s / 2 + .012, s * .485, vx, vy, vz, [h, h, h], [rx + c.x, c.y, -(k + .5) * s], this.tono(c, k)); }
  dibFrente(t3, av, fondo = -5.2) {
    const { ce, NB, z0, s, bd, rx, q0, nba } = this, I = [], h = s / 2 * .972, ar = { ...this.mate(ARENA1), B: .013 };
    ce.forEach((c, i) => { let k = q0[i]; if (k >= NB) return; for (let b = this.tanda(k); b < nba; b++) { const e = bd[b + 1], a = z0 + (av - k) * s, d = Math.max(fondo, z0 + (av - e) * s); if (a > d + .002) I.push({ x: c.x, y: c.y, z: (a + d) / 2, s: [h, h, (a - d) / 2], c: this.tono(c, k), o: [rx + c.x, c.y, (a + d) / 2 - z0 - av * s] }); k = e; if (!c.bo || d <= fondo) break; } });
    t3.pon(mallas(t3)[1], I, ar);
  }
}

/* ===== Péndulo: una media luna de acero va y viene, y en cada pasada se lleva una rodaja entera del bloque ===== */
const PEN = { y: 3.36, a: 1.16, r0: 1.36, r1: 3.24, h: r => lerp(.17, .40, smooth(PEN.r0, PEN.r1, r)) };
const lunaP = () => { const v = [], x = [], { r0, r1, h } = PEN, A = 28, B = 10, p = (u, w, k) => { const r = lerp(r0, r1, w), a = u * h(r), t = Math.min(1, (1 - Math.abs(u)) * 5, (1 - w) * 12 + .02); return [Math.sin(a) * r, -Math.cos(a) * r, k * t]; }; for (const k of [1, -1]) { const o = v.length / 10; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const u = i / A * 2 - 1, w = j / B, q = Math.abs(u) > .8 ? Math.sign(u) * .55 : 0; v.push(...p(u, w, k), ...V3.n([q, w > .92 ? -.5 : 0, k]), u, w, 0, 0); } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = o + i * (B + 1) + j, b = a + B + 1; x.push(...(k > 0 ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); } } return { v, x }; };
SCENES.pendulo = class extends Bloques {
  init() {
    const nx = 16, ny = 9, NB = 42; this.monta({ N: nx * ny * NB }); const { R, C, s, Z, v } = this, y0 = this.y0 = .40, tr = TRAMAS[this.tra = R.pick(['capas', 'capas', 'rayas', 'marcos', 'cuadros', 'diagonal', 'flecha'])], ce = []; this.nx = nx; this.ny = ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) ce.push({ x: (i - (nx - 1) / 2) * s, y: y0 + (j + .5) * s, f: tr(i, j, nx, ny, C.length), bo: !i || !j || i === nx - 1 || j === ny - 1 });
    this.barraDe(ce, NB, -Z + .10); this.T = .50 / v; this.t0 = 1.05 / v; this.tf = this.t0 + NB * this.T; this.ks = 0;
    /* a qué altura de la pasada llega el filo a cada cubo, yendo a la derecha (0) y a la izquierda (1) */
    this.fr = [1, -1].map(q => ce.map(c => { const X = c.x * q - s / 2, Y = PEN.y - c.y, a = Math.atan2(X, Y) - PEN.h(Math.hypot(X, Y)); return Math.acos(clamp(-a / PEN.a, -1, 1)) / PI; })); this.f0 = (Math.min(...this.fr[0]) + Math.max(...this.fr[0])) / 2 - .02;
  }
  /* el péndulo sale de la izquierda; al terminar se va parando */
  ang(t) { const u = (t - this.t0) / this.T, { NB } = this; if (u < 0) return -PEN.a; const e = Math.max(0, u - NB); return -Math.cos(PI * u) * PEN.a * Math.exp(-e * .10); }
  av(t) { const u = (t - this.t0) / this.T; if (u < 0) return smooth(-1.6, -.2, u); const k = Math.floor(u), f = u - k; return Math.min(this.NB, k + 1 + (k + 1 < this.NB ? (f > .80 ? smooth(.80, 1, f) * .8 : 0) : 0) + (k > 0 && k < this.NB ? -.2 * (1 - smooth(0, .12, f)) : 0)); }
  update(dt) {
    const { R, G, T, NB, t0, ce, q0, s, z0 } = this, t = this.t, u = (t - t0) / T; this.heat = Math.min(1, t / this.tf) * .6;
    const w = (this.av(t) - this.av(t - dt)) / dt * T; if (w > .3 && t < this.tf) this.cama('roce', .20, 2, 0, 1);
    while (this.ks < NB && t >= t0 + (this.ks + this.f0) * T - .13) { const c = t0 + (this.ks + this.f0) * T, q = this.ks++ & 1 ? 1 : -1; this.so('rebana', .84 + .12 * R.n(), .3 * q, .86 + .12 * R.n(), .09, Math.max(0, c - t), 2); }
    if (u >= 0) for (let k = Math.max(0, Math.floor(u) - 1); k <= Math.min(NB - 1, Math.floor(u)); k++) { const q = k & 1 ? -1 : 1, F = this.fr[k & 1], f = u - k; ce.forEach((c, i) => { if (q0[i] !== k || f < F[i]) return; this.suelta(c, i, k, q * R.r(.2, .9), R.r(-.9, -.2), R.r(.12, .48)); if (R.chance(.05)) G.echa(c.x, c.y, z0 + s, q * R.r(.3, 1.4), R.r(-.2, .8), R.r(.1, .5), R.r(.008, .018), this.tono(c, k)); }); }
    this.sigue(dt);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, nx, ny, X, Z, Yb, y0, z0, ac, NB } = this, [cj, c1] = mallas(t3), oro = METAL.oro[0], hx = nx * s / 2, hy = ny * s / 2, yc = y0 + hy, a = this.ang(t), av = this.av(t); this.cam(g); this.mira3(t3, g, { an: .34, el: .17, D: 21.6, cy: -.12, da: .10, de: .08, dD: 5.4, dy: -2.0 }); this.base(t3, X, Z);
    /* pórtico, eje y péndulo */
    t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.02, y: (Yb - .3 + PEN.y) / 2, z: z0 - .62, s: [.08, (PEN.y - Yb + .3) / 2, .08], c: PLATA })), { B: .05, me: 1, r: .18 }); t3.pon(cj, [{ y: PEN.y, z: z0 - .62, s: [2.16, .12, .13], c: ac }], { B: .06, r: .28 });
    const ej = qEje(1, 0, 0, PI / 2), cil = t3.malla('cil48', () => Malla.torno([[0, 1], [1, 1], [1, -1], [0, -1]], 48)); t3.pon(cil, [{ y: PEN.y, z: z0 - .22, q: ej, s: [.10, .40, .10], c: PLATA }], { me: 1, r: .18 }); t3.pon(cil, [{ y: PEN.y, z: z0 + .06, q: ej, s: [.21, .11, .21], c: ac }], { r: .3 }); t3.pon(cil, [{ y: PEN.y, z: z0 + .185, q: ej, s: [.10, .02, .10], c: oro }], { me: 1, r: .2 });
    const q = qEje(0, 0, 1, a), P = r => { const p = qRot(q, [0, -r, 0]); return [p[0], PEN.y + p[1], z0 + .13]; }; barra(t3, P(.1), P(PEN.r0 + .18), .055, { me: 1, r: .18 }, PLATA); { const p = P(PEN.r0 + .06); t3.pon(cj, [{ x: p[0], y: p[1], z: p[2], q, s: [.26, .10, .075], c: ac }], { B: .05, r: .3 }); }
    t3.pon(t3.malla('lunaP', lunaP), [{ y: PEN.y, z: z0 + .135, q, s: [1, 1, .128], c: ACERO }], { mat: 'acero', A: [2, 40, 2], me: .8, r: .24 });
    /* boca dorada con su reja, mesa y empujador */
    const zr = z0 - .34, f = .055, F = [-1, 1].flatMap(k => [{ x: k * (hx + f), y: yc, z: zr, s: [f, hy + f * 2, .07], c: oro }, { y: yc + k * (hy + f), z: zr, s: [hx + f * 2, f, .07], c: oro }]); t3.pon(cj, F, { B: .025, me: 1, r: .2 });
    t3.pon(cj, [{ y: y0 - .20, z: z0 - 2.9, s: [hx + .16, .15, 2.5], c: BLANCO }], { B: .05, r: .34 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * (hx + .10), y: y0 + .02, z: z0 - 3.0, s: [.05, .10, 2.4], c: ac })), { B: .035, r: .3 });
    this.dibFrente(t3, av); const zp = z0 - (NB - av) * s - .10; if (zp > -5) t3.pon(cj, [{ y: yc, z: zp, s: [hx * .98, hy * .98, .09], c: BLANCO }, { y: yc, z: zp - 1.6, s: [.12, .12, 1.5], c: PLATA }], { B: .04, r: .3 });
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 3.1); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Rueda de bloques: seis bloques en una rueda pasan por la misma cuchilla, y en cada vuelta pierden una capa de otro color ===== */
SCENES.rueda = class extends Bloques {
  init() {
    const s = .13, nl = this.nl = 10, nz = this.nz = 11, ri = this.ri = .74, w = this.w = .82, nh = this.nh = 6, L = this.Lr = [...Array(nl)].map((_, l) => { const r = ri + (nl - l - .5) * s, n = Math.round(w * r / s); return { r, n, d: w / n }; }); this.monta({ N: L.reduce((a, q) => a + q.n, 0) * nh * nz, s, Z: .82, cola: 2.6 }); const { R, C, v } = this, n = C.length; this.yc = 1.36;
    /* color de cada capa de cada bloque: todos iguales, cada bloque un paso más allá, o alternos */
    const m = R.i(0, 2); this.col = (l, h) => C[(l + (m === 0 ? 0 : m === 1 ? h : h & 1 ? 2 : 0)) % n];
    /* vueltas: p(u) = a·u + c·u²/2, cada vez más deprisa */
    this.t0 = .55 / v; this.pa = .36; this.pc = .0165; this.cu = []; const paso = PI * 2 / nh; for (let l = 0; l < nl; l++) for (let h = 0; h < nh; h++) this.cu.push({ l, h, a: l * TAU + h * paso + .12 }); for (const c of this.cu) { c.t = this.cuando(c.a + w * .44); c.i = 0; } this.tf = this.cuando(this.cu[this.cu.length - 1].a + w); this.ks = this.kc = 0;
  }
  giro(t) { const u = Math.max(0, t - this.t0) * this.v, U = (this.tf - this.t0) * this.v || 1e9, { pa, pc } = this; if (u <= U) return (pa * u + pc * u * u / 2) * TAU; const e = u - U, V = pa + pc * U; return (pa * U + pc * U * U / 2 + V * (1 - Math.exp(-e * 1.1)) / 1.1) * TAU; }
  cuando(a) { const { pa, pc } = this, p = a / TAU; return this.t0 + (Math.sqrt(pa * pa + 2 * pc * p) - pa) / pc / this.v; }
  /* distancia del filo al eje: sube una capa en el hueco que queda entre el último bloque y el primero */
  filoR(t) { const { s, ri, nl, w } = this, a = this.giro(t) - .12, l = Math.floor(a / TAU + 1e-9), f = a - l * TAU, u = smooth(TAU - PI / 3 + w + .01, TAU - .02, f); return ri + (nl - clamp(l + 1 + u, .0, nl)) * s; }
  update(dt) {
    const { R, G, M, s, nz, cu, Lr, w, yc, rx } = this, t = this.t, g = this.giro(t); this.heat = Math.min(1, t / this.tf) * .6; const h = s / 2 * .985;
    while (this.ks < cu.length && t >= cu[this.ks].t - .12) { const c = cu[this.ks++]; this.so('rebana', .80 + .12 * R.n(), 0, .90 + .13 * R.n(), .09, Math.max(0, c.t - t), 2); }
    for (let k = this.kc; k < cu.length && g >= cu[k].a; k++) { const c = cu[k], q = Lr[c.l], co = this.col(c.l, c.h); while (c.i < q.n && g >= c.a + (c.i + .5) * q.d) { const a = c.a + (c.i + .5) * q.d - g, x = Math.sin(-a) * q.r, y = yc - Math.cos(a) * q.r - .012, Q = qEje(0, 0, 1, -a); for (let j = 0; j < nz; j++) { const z = (j - (nz - 1) / 2) * s, m = M.mete(x, y, z, s * .485, R.r(.1, .9), -.3 - .5 * R.n(), z * .25 + R.r(-.12, .12), [h, h, h], [rx + c.h * 5 + (c.i + .5) * s, q.r, z], co); if (m >= 0) for (let e = 0; e < 4; e++) M.Q[m * 4 + e] = Q[e]; } if (R.chance(.7)) G.echa(x, y, R.r(-.6, .6), R.r(.4, 1.8), R.r(-.3, .5), R.r(-.2, .2), R.r(.008, .018), co); c.i++; } if (c.i >= q.n && k === this.kc) this.kc++; }
    this.sigue(dt);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, nl, nz, ri, w, nh, Lr, yc, X, Z, Yb, ac, cu, rx } = this, [cj, c1] = mallas(t3), oro = METAL.oro[0], gi = this.giro(t), hz = nz * s / 2, ar = this.mate(ARENA1); this.cam(g); this.mira3(t3, g, { an: .36, el: .15, D: 21.8, cy: -.14, da: .10, de: .10, dD: 5.8, dy: -2.05 }); this.base(t3, X, Z);
    const ej = qEje(1, 0, 0, PI / 2), cil = t3.malla('cil48', () => Malla.torno([[0, 1], [1, 1], [1, -1], [0, -1]], 48));
    /* pies, eje y tambor */
    t3.pon(cj, [-1, 1].map(k => ({ x: k * .46, y: (yc + Yb - .3) / 2, z: -Z - .30, q: qEje(0, 0, 1, k * .165), s: [.09, (yc - Yb + .4) / 2, .08], c: PLATA })), { B: .05, me: 1, r: .18 }); t3.pon(cil, [{ y: yc, z: -Z * .5 - .1, q: ej, s: [.16, .62, .16], c: PLATA }], { me: 1, r: .18 });
    const Q = qEje(0, 0, 1, gi); t3.pon(cil, [{ y: yc, q: ej, s: [ri - .012, hz + .02, ri - .012], c: BLANCO }], { r: .35 }); t3.pon(cil, [{ y: yc, z: hz + .04, q: ej, s: [.50, .05, .50], c: ac }], { r: .3 }); t3.pon(cil, [{ y: yc, z: hz + .11, q: ej, s: [.16, .04, .16], c: oro }], { me: 1, r: .2 }); t3.pon(cil, [...Array(nh)].map((_, i) => { const p = qRot(Q, [Math.sin((i + .5) * TAU / nh) * .60, Math.cos((i + .5) * TAU / nh) * .60, 0]); return { x: p[0], y: yc + p[1], z: hz + .035, q: ej, s: [.045, .02, .045], c: oro }; }), { me: 1, r: .2 });
    /* bloques: cada capa en barritas de lado a lado; la de fuera ya se ve hecha cubos */
    const A = [], B = []; for (const c of cu) { const q = Lr[c.l]; if (c.i >= q.n) continue; const out = c.l === 0 || cu[(c.l - 1) * nh + c.h].i > 0, a0 = c.a - c.l * TAU, co = this.col(c.l, c.h); for (let i = c.i; i < q.n; i++) { const a = a0 + (i + .5) * q.d - gi, x = Math.sin(-a) * q.r, y = yc - Math.cos(a) * q.r, qz = qEje(0, 0, 1, -a), o = (i + .5) * s; if (out) for (let j = 0; j < nz; j++) { const z = (j - (nz - 1) / 2) * s; A.push({ x, y, z, q: qz, s: [q.r * q.d / 2 * .975, s / 2 * .975, s / 2 * .975], c: co, o: [rx + c.h * 5 + o, q.r, z] }); } else B.push({ x, y, q: qz, s: [q.r * q.d / 2 * .985, s / 2 * .985, hz * .995], c: co, o: [rx + c.h * 5 + o, q.r, 0] }); } } t3.pon(c1, A, { ...ar, B: .012 }); t3.pon(c1, B, { ...ar, B: .012 });
    /* cuchilla fija: una hoja tumbada con el filo hacia el bloque que llega, en un carro que sube por su poste */
    const y = yc - this.filoR(t) - .004, xs = 2.06; t3.pon(t3.malla('hoja', guillotina), [{ x: .02, y, z: 0, q: qEje(0, 0, 1, -PI / 2), s: [.018, .62, hz + .10], c: ACERO }], { mat: 'acero', A: [2, 60, 2], r: .16, me: 1, B: 0 }); t3.pon(cj, [{ x: 1.36, y: y - .01, s: [.74, .055, hz + .16], c: ac }], { B: .04, r: .3 }); t3.pon(cj, [-1, 1].map(k => ({ x: xs, y: y - .01, z: k * (hz + .02), s: [.15, .17, .15], c: NEGRO })), { B: .05, r: .3 }); t3.pon(cj, [-1, 1].map(k => ({ x: xs, y: (Yb - .3 + 1.05) / 2, z: k * (hz + .02), s: [.065, (1.05 - Yb + .3) / 2, .065], c: PLATA })), { B: .04, me: 1, r: .18 });
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 2.6); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Diafragma: una barra redonda sale por un objetivo de cámara; las ocho hojas se cierran de golpe y la rodaja cae hecha cubitos ===== */
const IRIS = { n: 8, R: 1.36, P: 44, gi: 1.05 };
/* hoja del diafragma cuando el hueco mide p: el lado del polígono de dentro y su prolongación hasta el aro */
const hojaIris = p => { const { n, R } = IRIS, a = PI / n, v = [], x = [], t = Math.tan(a), sg = q => { const y = Math.sqrt(Math.max(0, R * R - p * p)); return [p, q * y]; }, P0 = [p, -p * t], Q1 = sg(1), rot = ([X, Y], w) => [X * Math.cos(w) - Y * Math.sin(w), X * Math.sin(w) + Y * Math.cos(w)], Q0_ = rot(Q1, -2 * a), a0 = Math.atan2(Q0_[1], Q0_[0]), a1 = Math.atan2(Q1[1], Q1[0]), N = V3.n([-.10, .16, 1]), pt = [P0, ...[...Array(13)].map((_, i) => { const w = lerp(a0, a1, i / 12); return [R * Math.cos(w), R * Math.sin(w)]; })]; for (const [X, Y] of pt) v.push(X, Y, (Y + X * .2) * .012, ...N, X, Y, 0, 0); for (let i = 1; i < pt.length - 1; i++) x.push(0, i, i + 1); return { v, x }; };
SCENES.iris = class extends Bloques {
  init() {
    const s = .14, m = 8.7, NB = 25, ce = [], yc = this.yc = 1.38; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d = Math.hypot(i, j); if (d <= m) ce.push({ x: i * s, y: yc + j * s, i, j, d, bo: Math.hypot(Math.abs(i) + 1, j) > m || Math.hypot(i, Math.abs(j) + 1) > m }); }
    this.monta({ N: ce.length * NB, s, cola: 1.7 }); const { R, C, Z, v } = this, n = C.length, k = R.i(3, 6), F = R.pick([() => 0, c => Math.floor(c.d / 3), c => Math.floor(c.d / 2.2), c => Math.floor(mod(Math.atan2(c.j, c.i) / TAU, 1) * k * 2) % 2 * 2, c => Math.floor((mod(Math.atan2(c.j, c.i) / TAU + c.d * .045, 1)) * k), c => Math.floor(c.d - 1.6 * Math.cos(Math.atan2(c.j, c.i) * k)) >> 1]); for (const c of ce) c.f = Math.max(0, F(c)) % n; this.barraDe(ce, NB, -Z + .12);
    this.T = .92 / v; this.t0 = 1.15 / v; this.tf = this.t0 + NB * this.T; this.ks = 0; this.gu = PI / 8;
  }
  /* hueco: 1 abierto, 0 cerrado */
  hueco(t) { const u = (t - this.t0) / this.T, k = Math.floor(u), f = (u - k) * .92; if (u < 0 || k >= this.NB) return 1; return f < .17 ? 1 - easeIO(f / .17) : f < .46 ? 0 : easeIO((f - .46) / .20); }
  av(t) { const u = (t - this.t0) / this.T; if (u < 0) return smooth(-1.35, -.12, u); const k = Math.floor(u), f = u - k; return Math.min(this.NB, k + 1 + (k + 1 < this.NB ? smooth(.62, .98, f) : 0)); }
  update(dt) {
    const { R, G, T, NB, t0, ce, q0, s, z0, yc } = this, t = this.t, u = (t - t0) / T, k = Math.floor(u); this.heat = Math.min(1, t / this.tf) * .6;
    const w = (this.av(t) - this.av(t - dt)) / dt * T; if (w > .2 && t < this.tf) this.cama('roce', .12 + .06 * Math.min(2, w), 2, 0, 1);
    while (this.ks < NB && t >= t0 + this.ks * T + .10 / this.v - .13) { const c = t0 + this.ks++ * T + .10 / this.v; this.so('rebana', .90 + .12 * R.n(), 0, .84 + .12 * R.n(), .09, Math.max(0, c - t), 2); }
    if (k >= 0 && k < NB) { const f = (u - k) * .92, p = f < .17 ? this.hueco(t) * IRIS.R : 0, gi = (1 - p / IRIS.R) * IRIS.gi; ce.forEach((c, i) => { if (q0[i] !== k) return; if (p > 0) { let m = 0; for (let e = 0; e < IRIS.n; e++) { const a = e * TAU / IRIS.n + gi; m = Math.max(m, c.x * Math.cos(a) + (c.y - yc) * Math.sin(a)); } if (m < p) return; } const x = c.x, y = c.y - yc; this.suelta(c, i, k, -x * .30 + R.r(-.15, .15), -1.5 - y * .25 + R.r(-.25, .1), R.r(.45, .85)); if (R.chance(.04)) G.echa(c.x, c.y, z0 + s, R.r(-.6, .6), R.r(-.2, .6), R.r(.2, .8), R.r(.008, .018), this.tono(c, k)); }); }
    this.sigue(dt);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, yc, X, Z, Yb, z0, ac, NB } = this, [cj] = mallas(t3), oro = METAL.oro[0], av = this.av(t), h = this.hueco(t), ej = qEje(1, 0, 0, PI / 2), cil = t3.malla('cil48', () => Malla.torno([[0, 1], [1, 1], [1, -1], [0, -1]], 48)); this.cam(g); this.mira3(t3, g, { an: .36, el: .15, D: 21.6, cy: -.12, da: .10, de: .10, dD: 5.6, dy: -2.0 }); this.base(t3, X, Z);
    /* objetivo: aro de color, aro dorado por dentro y sus patas */
    const aro = (k, a, b, l) => t3.malla(k, () => Malla.torno([[b, l], [b, -l], [a, -l], [a, l], [b, l]].map(p => [...p, 1]), 96)); t3.pon(aro('irisa', 1.40, 1.92, .13), [{ y: yc, z: z0 - .02, q: ej, c: ac }], { r: .30 }); t3.pon(aro('irisb', 1.33, 1.42, .155), [{ y: yc, z: z0 - .02, q: ej, c: oro }], { me: 1, r: .2 }); t3.pon(aro('irisc', 1.90, 1.98, .16), [{ y: yc, z: z0 - .02, q: ej, c: BLANCO }], { r: .3 });
    t3.pon(cil, [...Array(IRIS.n)].map((_, i) => { const a = i * TAU / IRIS.n + (1 - h) * .35; return { x: Math.cos(a) * 1.66, y: yc + Math.sin(a) * 1.66, z: z0 + .12, q: ej, s: [.055, .02, .055], c: oro }; }), { me: 1, r: .2 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * 1.45, y: (yc - .9 + Yb - .3) / 2, z: z0 - .16, s: [.085, (yc - .9 - Yb + .3) / 2 + .1, .085], c: PLATA })), { B: .05, me: 1, r: .18 });
    /* hojas */
    if (h < .995) { const i = Math.min(IRIS.P - 1, Math.round(h * IRIS.P)), p = Math.max(.012, i / IRIS.P * IRIS.R), w = (1 - i / IRIS.P) * IRIS.gi; t3.pon(t3.malla('hiris' + i, () => hojaIris(p)), [...Array(IRIS.n)].map((_, e) => ({ y: yc, z: z0 + .006, q: qEje(0, 0, 1, e * TAU / IRIS.n + w), c: mul(ACERO, e & 1 ? .97 : .86) })), { mat: 'acero', A: [2, 60, 2], me: 1, r: .20 }); }
    /* mesa y barra */
    t3.pon(cj, [{ y: yc - 1.44, z: z0 - 2.9, s: [.62, .13, 2.6], c: BLANCO }], { B: .05, r: .34 }); this.dibFrente(t3, av); const zp = z0 - (NB - av) * s - .10; if (zp > -5) { t3.pon(cil, [{ y: yc, z: zp, q: ej, s: [1.20, .09, 1.20], c: BLANCO }], { r: .32 }); t3.pon(cil, [{ y: yc, z: zp - 1.6, q: ej, s: [.13, 1.5, .13], c: PLATA }], { me: 1, r: .18 }); }
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 2.9); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Tijeras gigantes: dos hojas que se cierran sobre la barra; cada tijeretazo, una rodaja ===== */
const TIJ = { x: 1.32, L: 2.98, b: .70 };
SCENES.tijera = class extends Bloques {
  init() {
    const nx = 12, ny = 10, NB = 48, s = .15; this.monta({ N: nx * ny * NB, s }); const { R, C, Z, v } = this, cx = this.cx = -.50, yc = this.yc = 1.36, tr = TRAMAS[R.pick(['capas', 'capas', 'rayas', 'filas', 'marcos', 'cuadros', 'diagonal', 'flecha'])], ce = []; this.nx = nx; this.ny = ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) ce.push({ x: cx + (i - (nx - 1) / 2) * s, y: yc + (j - (ny - 1) / 2) * s, f: tr(i, j, nx, ny, C.length), bo: !i || !j || i === nx - 1 || j === ny - 1 }); this.barraDe(ce, NB, -Z + .10);
    this.T = .46 / v; this.t0 = 1.05 / v; this.tf = this.t0 + NB * this.T; this.ks = 0; for (const c of ce) c.b = Math.atan2(Math.abs(c.y - yc) + s * .45, TIJ.x - c.x); this.bm = Math.max(...ce.map(c => c.b)); this.fc = .17 * Math.acos(clamp(1 - 2 * (1 - this.bm / TIJ.b), -1, 1)) / PI + .06;
  }
  /* cuánto se abre cada hoja: se cierran de golpe, esperan un momento y se abren mientras la barra avanza */
  abre(t) { const u = (t - this.t0) / this.T, k = Math.floor(u), f = (u - k) * .46; if (u < 0) return TIJ.b ; if (k >= this.NB) return TIJ.b * smooth(0, 1.2, u - this.NB); return TIJ.b * (f < .17 ? .5 + .5 * Math.cos(PI * f / .17) : f < .21 ? 0 : easeIO((f - .21) / .21)); }
  av(t) { const u = (t - this.t0) / this.T; if (u < 0) return smooth(-1.9, -.2, u); const k = Math.floor(u), f = u - k; return Math.min(this.NB, k + 1 + (k + 1 < this.NB ? smooth(.62, .98, f) : 0)); }
  update(dt) {
    const { R, G, T, NB, t0, ce, q0, s, z0, yc } = this, t = this.t, u = (t - t0) / T, k = Math.floor(u); this.heat = Math.min(1, t / this.tf) * .6; const w = (this.av(t) - this.av(t - dt)) / dt * T; if (w > .3 && t < this.tf) this.cama('roce', .16, 2, -.1, 1);
    while (this.ks < NB && t >= t0 + this.ks * T + this.fc / this.v - .13) { const c = t0 + this.ks++ * T + this.fc / this.v; this.so('rebana', .84 + .12 * R.n(), -.1, .94 + .14 * R.n(), .09, Math.max(0, c - t), 2); }
    if (k >= 0 && k < NB) { const f = (u - k) * .46, b = f < .17 ? this.abre(t) : 0; ce.forEach((c, i) => { if (q0[i] !== k || c.b < b) return; this.suelta(c, i, k, -R.r(0, .35) + (c.x - this.cx) * .25 + R.r(.25), R.r(-1.1, -.4), R.r(.10, .42)); if (R.chance(.05)) G.echa(c.x, c.y, z0 + s, R.r(-1, .4), R.r(-.3, .7), R.r(.1, .6), R.r(.008, .018), this.tono(c, k)); }); }
    this.sigue(dt);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, nx, ny, X, Z, Yb, cx, yc, z0, ac, NB } = this, [cj] = mallas(t3), oro = METAL.oro[0], hx = nx * s / 2, hy = ny * s / 2, av = this.av(t), b = this.abre(t); this.cam(g); this.mira3(t3, g, { an: -.30, el: .15, D: 21.6, cy: -.12, da: -.10, de: .10, dD: 5.5, dy: -2.0 }); this.base(t3, X, Z);
    /* hojas y mangos: cada pieza gira sobre el tornillo */
    const ho = t3.malla('tijhoja', () => Malla.prisma([[.16, -.10], [.16, .16], [-.30, .40], [-1.5, .36], [-2.6, .15], [-TIJ.L, .012], [-TIJ.L, 0], [-.30, 0]], [.94, .3])), ma = t3.malla('tijmango', () => Malla.torno([...Array(17)].map((_, i) => [.36 + .085 * Math.cos(i * TAU / 16), .075 * Math.sin(-i * TAU / 16)]), 64)), ej = qEje(1, 0, 0, PI / 2), cil = t3.malla('cil48', () => Malla.torno([[0, 1], [1, 1], [1, -1], [0, -1]], 48));
    for (const k of [1, -1]) { const q = qEje(0, 0, 1, -b * k), z = z0 + s + .10 + (k > 0 ? .062 : 0), P = (x, y) => { const p = qRot(q, [x, y * k, 0]); return [TIJ.x + p[0], yc + p[1], z]; }, qe = k > 0 ? q : qMul(q, qEje(1, 0, 0, PI)); t3.pon(ho, [{ x: TIJ.x, y: yc, z, q: qe, s: [1, 1, .028], c: ACERO }], { mat: 'acero', A: [2, 40, 2], me: .8, r: .24 }); const m = P(1.08, -.16); barra(t3, P(.02, .02), P(.74, -.10), .085, { r: .3 }, ac); t3.pon(ma, [{ x: m[0], y: m[1], z, q: qMul(q, ej), s: [1.12, 1, .86], c: ac }], { r: .3 }); }
    t3.pon(cil, [{ x: TIJ.x, y: yc, z: z0 + s + .215, q: ej, s: [.13, .03, .13], c: oro }, { x: TIJ.x, y: yc, z: z0 - .06, q: ej, s: [.07, .30, .07], c: PLATA }], { me: 1, r: .2 }); t3.pon(cj, [{ x: TIJ.x, y: (yc + .2 + Yb - .3) / 2, z: z0 - .34, s: [.09, (yc + .2 - Yb + .3) / 2, .09], c: PLATA }, { x: -1.62, y: (yc - .8 + Yb - .3) / 2, z: z0 - .5, s: [.08, (yc - .8 - Yb + .3) / 2, .08], c: PLATA }], { B: .05, me: 1, r: .18 });
    /* boca, mesa, barra y empujador */
    const zr = z0 - .30, f = .055; t3.pon(cj, [-1, 1].flatMap(k => [{ x: cx + k * (hx + f), y: yc, z: zr, s: [f, hy + f * 2, .07], c: oro }, { x: cx, y: yc + k * (hy + f), z: zr, s: [hx + f * 2, f, .07], c: oro }]), { B: .025, me: 1, r: .2 }); t3.pon(cj, [{ x: cx, y: yc - hy - .20, z: z0 - 2.9, s: [hx + .16, .15, 2.5], c: BLANCO }], { B: .05, r: .34 }); t3.pon(cj, [-1, 1].map(k => ({ x: cx + k * (hx + .10), y: yc - hy + .02, z: z0 - 3.0, s: [.05, .10, 2.4], c: ac })), { B: .035, r: .3 });
    this.dibFrente(t3, av); const zp = z0 - (NB - av) * s - .10; if (zp > -5) t3.pon(cj, [{ x: cx, y: yc, z: zp, s: [hx * .98, hy * .98, .09], c: BLANCO }, { x: cx, y: yc, z: zp - 1.6, s: [.12, .12, 1.5], c: PLATA }], { B: .04, r: .3 });
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 2.9); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Cubo de colores: las caras giran hasta que cada una queda de un color y entonces baja por una reja y se deshace en cubitos ===== */
const CUBOS = [['#ff4f5e', '#ff9a33', '#ffe04a', '#4fc26a', '#3a8ee6', '#f7f3ea'], ['#ff6fa8', '#ffb35c', '#fff08a', '#5fd3b0', '#5aa7f5', '#a67cf0'], ['#e8484f', '#f7c244', '#2fa58f', '#2d6fb5', '#8a4fb0', '#ff9fb8'], ['#ff7a4a', '#ffd166', '#06c290', '#118ab2', '#c23f8f', '#fdf3dc'], ['#ff5fa2', '#45c3f0', '#ffd93f', '#7a5cf0', '#4fd19a', '#ff9466'], ['#d9534a', '#f0a868', '#f3e2b3', '#7fa87a', '#4a7f9a', '#8c5a7a'], ['#ff3d7f', '#ff9e3d', '#c7e84a', '#1fc7b6', '#3d6fe8', '#9a3fd0'], ['#f25f5c', '#ffe066', '#247ba0', '#70c1b3', '#f7a072', '#6a4c93'], ['#ffb3c7', '#ffe0a3', '#b8ecc4', '#a3d5ff', '#cdb5ff', '#ff8f8f'], ['#c1272d', '#f7931e', '#fcee3b', '#39b54a', '#0071bc', '#ec3f9a']];
SCENES.cubo = class extends Bloques {
  init() {
    const n = this.n = 15, s = .14, nc = this.nK = 2; this.monta({ N: n * n * n * nc, s, Z: 1.12, cola: 2.8 }); const { R, v } = this, A = this.A = n * s / 2; this.Gy = .30; this.yc = 1.98; this.yd = this.Gy + A + .02; const li = this.sx === 'N' ? .12 : this.sx === 'T' ? .08 : 0, pal = R.shuffle(CUBOS.slice());
    /* cada cubo: colores de las seis caras (+x −x +y −y +z −z), del cuerpo y de dentro, y los giros que lo resuelven */
    let t = -.45 / v; this.K = [...Array(nc)].map((_, k) => {
      const P = R.shuffle(pal[k].map(c => mixL(hex(c), [1, 1, 1], li))), cu = hex(R.chance(.2) || pal[k].some(c => Math.min(...hex(c)) > .6) ? '#34314a' : R.pick(['#fff4e0', '#fbf7f0', '#f4e6d0'])), nm = [8, 10][k], G = []; while (G.length < nm) { const e = R.i(0, 2), l = R.sign(), d = R.sign(), a = G[G.length - 1], b = G[G.length - 2]; if (a && a.e === e && (a.l === l || (b && b.e === e))) continue; G.push({ e, l, d }); }
      const E = []; let S = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) S.push({ p: [x, y, z], q: Q0, h: [x, y, z] }); E[nm] = S; for (let i = nm - 1; i >= 0; i--) { const m = G[i], q = this.vuelta(m, -1); S = S.map(o => o.p[m.e] === m.l ? { ...o, p: qRot(q, o.p).map(Math.round), q: qMul(q, o.q) } : o); E[i] = S; }
      const dm = [.38, .30][k] / v, e = t, t1 = e + .95 / v, t2 = t1 + nm * dm + .16 / v, t3 = t2 + .42 / v, t4 = t3 + .34 / v, T = .215 / v, t5 = t4 + n * T; t = t5 + .12 / v; return { P, cu, G, E, nm, dm, e, t1, t2, t3, t4, T, t5, k, q0: new Int16Array(n * n), ks: 0, km: 0, nu: [...Array(27)].map(() => R.pick(P)) }; }); this.tf = this.K[nc - 1].t5; this.kk = 0; this.ac = R.pick(this.K[0].P.filter(c => Math.min(...c) < .5));
  }
  vuelta(m, f) { const a = [0, 0, 0]; a[m.e] = 1; return qEje(...a, m.d * f * PI / 2); }
  /* color del cubito (a, b, c): pegatina de fuera, corazón de cada pieza o cuerpo */
  dentro(K, a, b, c) { const N = this.n - 1, m = q => q % 5 > 0 && q % 5 < 4, [A, B, C] = [m(a), m(b), m(c)], P = K.P; if (B && C) { if (a === N) return P[0]; if (!a) return P[1]; } if (A && C) { if (b === N) return P[2]; if (!b) return P[3]; } if (A && B) { if (c === N) return P[4]; if (!c) return P[5]; } return a % N && b % N && c % N ? K.nu[(a / 5 | 0) * 9 + (b / 5 | 0) * 3 + (c / 5 | 0)] : K.cu; }
  /* altura del centro del cubo; filas que ya han pasado la reja; sitio de la hoja */
  alto(t, K) { return t < K.t1 ? lerp(this.yc + 4.2, this.yc, easeOut((t - K.e) / (K.t1 - K.e))) : lerp(this.yc, this.yd, easeIO((t - K.t2) / (K.t3 - K.t2))); }
  baja(t, K) { const u = (t - K.t4) / K.T, k = Math.floor(u); return u < -.9 ? 0 : u < 0 ? smooth(-.9, -.05, u) : Math.min(this.n, k + 1 + (k + 1 < this.n ? smooth(.45, .97, u - k) : 0)); }
  hojaX(t, K) { const u = (t - K.t4) / K.T, X = this.A + .34, q = K.k & 1 ? -1 : 1; if (u < 0) return -X * q; const k = Math.min(this.n - 1, Math.floor(u)); return lerp(-X, X, easeIO(Math.min(1, (u - k) / .52))) * (k & 1 ? -1 : 1) * q; }
  update(dt) {
    const { R, G, M, s, A, Gy, n, K: L, rx } = this, t = this.t, h = s / 2 * .985; this.heat = Math.min(1, t / this.tf) * .6; while (this.kk < L.length - 1 && t >= L[this.kk + 1].e) this.kk++; const K = L[this.kk], T = K.T;
    /* giros: roce mientras gira y un golpecito al encajar */
    if (t > K.t1 && K.km < K.nm) { const f = (t - K.t1) / K.dm; if (f % 1 < .72) this.cama('roce', .20, 2, 0, 1.06); while (K.km < K.nm && t >= K.t1 + (K.km + .74) * K.dm - .10) { const c = K.t1 + (K.km + .74) * K.dm; this.so('pof', .34 + .08 * R.n(), K.G[K.km].l * .15, 1.12 + .16 * R.n(), .07, Math.max(0, c - t), 1); K.km++; } } if (t > K.t2 + .05 && t < K.t3) this.cama('roce', .10, 2, 0, .9);
    const w = (this.baja(t, K) - this.baja(t - dt, K)) / dt * T; if (w > .05 && t < K.t5) this.cama('roce', .14 + .10 * Math.min(1, w), 2, 0, 1);
    while (K.ks < n && t >= K.t4 + K.ks * T + .24 * T - .13) { const q = (K.ks + K.k) & 1 ? -1 : 1, c = K.t4 + K.ks++ * T + .24 * T; this.so('rebana', .70 + .12 * R.n(), -.25 * q, .96 + .12 * R.n(), .07, Math.max(0, c - t), 2); }
    const u = Math.floor((t - K.t4) / T); if (u >= 0 && u <= n) for (let m = Math.max(0, u - 1); m <= Math.min(u, n - 1); m++) { const q = (m + K.k) & 1 ? -1 : 1, X = m < u ? 9 * q : this.hojaX(t, K); for (let a = 0; a < n; a++) { const x = (a + .5) * s - A; if ((X - x) * q < 0) continue; for (let c = 0; c < n; c++) { if (K.q0[a * n + c] !== m) continue; K.q0[a * n + c]++; const z = (c + .5) * s - A, co = this.dentro(K, a, m, c); M.mete(x, Gy - s / 2 - .02, z, s * .485, q * R.r(.05, .4) + x * .35, -.5 - .7 * R.n(), R.r(-.2, .2), [h, h, h], [rx + K.k * 5 + x, (m + .5) * s, z], co); } if (R.chance(.3)) G.echa(x, Gy - s * R.n(), R.r(-1, 1), q * R.r(.1, .7), R.r(-1, 0), R.r(-.2, .2), R.r(.008, .018), this.dentro(K, a, m, R.i(0, n - 1))); } }
    this.sigue(dt);
  }
  /* el cubo entero, pieza a pieza; lo que ya está por debajo de la reja no se dibuja */
  dibK(t3, K, t) {
    const { s, A, Gy, rx } = this, p = 5 * s, u = this.baja(t, K), y0 = this.alto(t, K) - (t > K.t3 ? u * s + .02 : 0), f = clamp((t - K.t1) / K.dm, 0, K.nm), i = Math.min(K.nm, Math.floor(f)), m = K.G[i], tw = m ? this.vuelta(m, easeIO(Math.min(1, (f - i) / .74))) : Q0, B = [], S = [], ar = this.mate(ARENA1), ox = rx + K.k * 5, corta = t > K.t3 - .01;
    for (const o of K.E[i]) { if (!o.h[0] && !o.h[1] && !o.h[2]) continue; const gi = m && o.p[m.e] === m.l, q = gi ? qMul(tw, o.q) : o.q, P = (gi ? qRot(tw, o.p) : o.p).map(a => a * p), oo = [ox + o.h[0] * p, o.h[1] * p, o.h[2] * p]; let y = y0 + P[1], hy = p / 2; if (corta) { const a = Math.max(Gy, y - hy), b = y + hy; if (b < a + .004) continue; y = (a + b) / 2; hy = (b - a) / 2; } B.push({ x: P[0], y, z: P[2], q, s: [p / 2 * .985, hy * .985, p / 2 * .985], c: K.cu, o: oo });
      o.h.forEach((d, e) => { if (!d) return; const c = K.P[e * 2 + (d > 0 ? 0 : 1)], l = [0, 0, 0]; l[e] = d * (p / 2 + .004); const v = qRot(q, l), hs = [1.5 * s, 1.5 * s, 1.5 * s]; hs[e] = .022; let Y = y0 + P[1] + v[1]; if (corta) { const a = Math.max(Gy, Y - hs[1]), b = Y + hs[1]; if (b < a + .003) return; Y = (a + b) / 2; hs[1] = (b - a) / 2; } S.push({ x: P[0] + v[0], y: Y, z: P[2] + v[2], q, s: hs, c, o: [oo[0] + l[0], oo[1] + l[1], oo[2] + l[2]] }); }); }
    const cj = mallas(t3)[0]; t3.pon(cj, B, { ...ar, B: .035 }); t3.pon(cj, S, { ...ar, B: .02 }); return y0;
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, n, A, Gy, X, Z, Yb, ac, K: L, kk } = this, K = L[kk], [cj, c1] = mallas(t3), oro = METAL.oro[0], ar = this.mate(ARENA1); this.cam(g); this.mira3(t3, g, { an: .52, el: .25, D: 22.2, cy: -.10, da: .12, de: .04, dD: 5.6, dy: -2.05 }); this.base(t3, X, Z);
    /* columnas y guías de la hoja */
    t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.06, y: (Yb + 6) / 2, z: 0, s: [.08, (6 - Yb) / 2, .08], c: PLATA })), { B: .05, me: 1, r: .18, sinU: 1 }); t3.pon(cj, [-1, 1].map(k => ({ y: Gy - .02, z: k * (A + .22), s: [2.12, .05, .05], c: PLATA })), { B: .04, me: 1, r: .2, sinU: 1 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.06, y: Gy - .02, s: [.07, .06, A + .27], c: ac })), { B: .04, r: .3 });
    /* reja */
    const f = .06, F = []; for (const q of [-1, 1]) F.push({ y: Gy + .05, x: q * (A + f), s: [f, .07, A + f * 2], c: oro }, { y: Gy + .05, z: q * (A + f), s: [A, .07, f], c: oro }); t3.pon(cj, F, { B: .03, me: 1, r: .2, sinU: 1 }); const m = []; for (let i = 1; i < n; i++) m.push({ x: i * s - A, y: Gy + .02, s: [.007, .04, A], c: ACERO }, { z: i * s - A, y: Gy + .02, s: [A, .04, .007], c: ACERO }); t3.pon(c1, m, { me: 1, r: .24, B: .005, sinU: 1 });
    const x = this.hojaX(t, K); t3.pon(cj, [{ x, y: Gy - .032, s: [.15, .010, A + .2], c: ACERO }], { mat: 'acero', A: [2, 2, 60], me: 1, r: .16, B: .009, sinU: 1 }); t3.pon(cj, [-1, 1].map(k => ({ x, y: Gy - .02, z: k * (A + .22), s: [.20, .11, .10], c: ac })), { B: .05, r: .28, sinU: 1 });
    /* cubo, pinzas que lo sujetan mientras gira y plato que lo empuja */
    if (t < K.t5) { this.dibK(t3, K, t); const y = this.alto(t, K), re = smooth(0, .22 / this.v, t - K.t3), cil = t3.malla('cil48', () => Malla.torno([[0, 1], [1, 1], [1, -1], [0, -1]], 48)), ez = qEje(0, 0, 1, PI / 2), px = A + .07 + re * .62; t3.pon(cil, [-1, 1].map(k => ({ x: k * px, y, q: ez, s: [.33, .05, .33], c: ac })), { r: .3 }); t3.pon(cil, [-1, 1].map(k => ({ x: k * (px + 2.06) / 2, y, q: ez, s: [.075, Math.max(.01, (2.06 - px) / 2), .075], c: PLATA })), { me: 1, r: .18 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.06, y, s: [.15, .20, .15], c: NEGRO })), { B: .06, r: .3 });
      const J = [], ba = this.baja(t, K); if (t > K.t3) for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) { const k = K.q0[a * n + c], q = Math.min(1, ba - k) * s; if (q < .003 || k >= n) continue; const X = (a + .5) * s - A, Zz = (c + .5) * s - A; J.push({ x: X, y: Gy - q / 2 - .002, z: Zz, s: [s / 2 * .97, q / 2, s / 2 * .97], c: this.dentro(K, a, k, c), o: [this.rx + K.k * 5 + X, k * s + q / 2, Zz] }); } t3.pon(c1, J, { ...ar, B: .012 }); }
    const y1 = Gy + 2 * A + .05, yp = t < K.t3 ? 7.5 : t < K.t5 ? lerp(7.5, y1, easeOut((t - K.t3) / (K.t4 - K.t3 - .02))) - this.baja(t, K) * s : Gy + .05 + easeIn((t - K.t5) / (.55 / this.v)) * 7; if (yp < 7) t3.pon(cj, [{ y: yp + .10, s: [A * .97, .10, A * .97], c: BLANCO }, { y: yp + .26, s: [.45, .08, .45], c: ac }, { y: yp + 3.3, s: [.13, 3, .13], c: PLATA }], { B: .05, r: .28, sinU: 1 });
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 2.9); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};
