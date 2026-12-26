/* scenes15.js: arena a lo grande (Relax). Muchos bloques a la vez, cientos de cortes y miles de cubitos */
'use strict';

/* piezas de un fotograma, apuntadas directamente en números: con miles, crear un objeto por pieza daría tirones */
class Saco {
  constructor(n) { this.a = new Float32Array(n * 20); this.M = n; this.n = 0; }
  mete(x, y, z, sx, sy, sz, c, ox, oy, oz, g = 0) { if (this.n >= this.M) return; const a = this.a, k = this.n++ * 20; a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = a[k + 4] = a[k + 6] = 0; a[k + 5] = Math.sin(g / 2); a[k + 7] = Math.cos(g / 2); a[k + 8] = sx; a[k + 9] = sy; a[k + 10] = sz; a[k + 11] = 0; a[k + 12] = c[0]; a[k + 13] = c[1]; a[k + 14] = c[2]; a[k + 15] = 1; a[k + 16] = ox; a[k + 17] = oy; a[k + 18] = oz; a[k + 19] = 0; }
  vuelca(a, k, i0, n) { a.set(this.a.subarray(i0 * 20, (i0 + n) * 20), k); }
}
const ARENA1 = { mat: 'arena', r: .88, rel: .42, A: [0, 0, 0, 30] }, vastago = t3 => t3.malla('vast', () => Malla.torno([[0, 1], [.06, 1], [.06, -1], [0, -1]], 20));
/* émbolo de la máquina: sube desde (x, y, z) hasta salir del cuadro */
const embolo = (t3, x, y, z, k = 1.5) => t3.pon(vastago(t3), [{ x, y: y + 5, z, s: [k, 5, k], c: PLATA }], { me: 1, r: .14, sinU: 1 });
/* color y sitio de cada bloque */
const repartoC = (R, C, nx, nz) => { const f = R.pick([(i, j) => i + j, (i, j) => j, (i, j) => i + j * 2, (i, j) => Math.max(Math.abs(i - (nx - 1) / 2), Math.abs(j - (nz - 1) / 2)) | 0]), q = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) q.push(C[f(i, j) % C.length]); return q; };

/* ===== Mil cortes: quince bloques, una cuchilla que los parte una y otra vez por la mitad y una bola de acero que lo cruza todo ===== */
SCENES.milcortes = class extends Calma {
  init() {
    this.textura(); const { R } = this, C = this.C = this.tinta(3); if (R.chance(.5)) C.reverse(); this.fondoDe(C); this.ac = R.pick(C); const v = this.v = this.o('v', () => 1);
    const NX = this.NX = 3, NZ = this.NZ = 5, A = this.A = .9, P = this.P = 1; this.H = .45; this.cb = repartoC(R, C, NX, NZ); this.oo = this.cb.map(() => [R.r(60), R.r(60), R.r(60)]); this.cx = [...Array(NX)].map((_, i) => (i - (NX - 1) / 2) * P); this.cz = [...Array(NZ)].map((_, i) => (i - (NZ - 1) / 2) * P);
    /* cortes de cada columna, fila y capa: [parte del bloque, instante] */
    const X = this.X = this.cx.map(() => []), Z = this.Z = this.cz.map(() => []), Y = this.Y = this.cz.map(() => []); this.E = []; let t = 1.0, q = 1; const TT = [.40, .33, .25, .20, 0, .155, .125, 0];
    [['x', 2], ['z', 2], ['x', 4], ['z', 4], ['y', 2], ['x', 8], ['z', 8], ['y', 4]].forEach(([e, d], k) => {
      const p = { e, d, t0: t, c: [], p: [] }; if (e === 'y') { p.T = (k > 5 ? .95 : .85) / v; p.f = []; for (let i = 1; i < d; i += 2) p.f.push(i / d); this.cz.forEach((z, j) => { for (const f of p.f) Y[j].push([f, t + p.T * (z + 2.95) / 5.9]); }); t += p.T; } else {
        p.T = TT[k] / v; const c = e === 'x' ? this.cx : this.cz, L = e === 'x' ? X : Z, l = []; c.forEach((o, i) => { for (let j = 1; j < d; j += 2) l.push([o + (j / d - .5) * A, i, j / d]); }); if (q < 0) l.reverse(); q = -q; l.forEach(([x, i, f], j) => { const c = t + p.T * j; p.c.push(c); p.p.push(x); L[i].push([f, c]); }); t = p.c[p.c.length - 1];
      } p.t1 = t; t += .52 / v; this.E.push(p); });
    for (const L of [X, Z, Y]) for (const l of L) l.sort((a, b) => a[0] - b[0]); this.tf = t + .15; this.i = this.k = 0; this.nc = 0; this.S1 = new Saco(3000); this.G = new Migas(800, R, (x, z) => Math.abs(x) < 1.85 && Math.abs(z) < 2.85 ? 0 : -.27); this.en = 0; this.Rb = .60; this.M = null;
  }
  /* trozos de un lado del bloque: [centro, medio ancho, centro sin separar] */
  trozos(l, L, t, e) { const o = []; let a = 0, g = 0; for (const [f, c] of l) { if (c > t) continue; o.push([(a + f) / 2 * L + g, (f - a) / 2 * L, (a + f) / 2 * L]); a = f; g += e * easeOut((t - c) / .16); } o.push([(a + 1) / 2 * L + g, (1 - a) / 2 * L, (a + 1) / 2 * L]); return [o, g]; }
  /* filo en el instante t: sitio, altura sobre la tabla y cuánto está fuera de escena */
  filo(p, t) {
    const n = p.c.length, hu = .74, fu = t < p.t0 ? 1 - easeOut(1 - (p.t0 - t) * this.v / .46) : t > p.t1 ? easeIn((t - p.t1) * this.v / .46) : 0; if (fu >= 1) return null; if (t <= p.t0) return [p.p[0], fu * 6.4 + (fu > 0 ? .02 : 0)]; if (t >= p.t1) return [p.p[n - 1], fu * 6.4];
    const i = clamp(Math.floor((t - p.t0) / p.T), 0, n - 2), u = (t - p.c[i]) / p.T; return [lerp(p.p[i], p.p[i + 1], smooth(.27, .73, u)), hu * (1 - Math.pow(Math.abs(2 * u - 1), 2.3))];
  }
  bola(t) { const u = t - this.tf, Rb = this.Rb, y0 = 7.5, T = this.TB = Math.sqrt(2 * (y0 - Rb - .35) / 9.8); if (u < T) return [0, y0 - 4.9 * u * u, -1.72, 0]; const h = Rb + .35 * Math.exp(-(u - T) * 26), w = u - T - .28, d = w < 0 ? 0 : w < .8 ? w * w / 1.6 * 1.75 : (w - .4) * 1.75, z = -1.72 + d, f = z - 2.95; return [.86 * Math.sin(d * 1.85) * clamp(d / .8), f > 0 ? Math.max(Rb - .27, h - f * f * 1.5) : h, z, d]; }
  update(dt) {
    const { R, G } = this, t = this.t, P = this.E[this.k]; this.heat = Math.min(1, t / this.tf) * .6;
    /* los bloques caen a la tabla por diagonales: un golpe suave por cada una */
    const k0 = this.k0 || 0; if (k0 < this.NX + this.NZ - 1 && t >= .05 + .8 * (1 + k0 * .13) / 1.9 - .05) { this.k0 = k0 + 1; this.suena('pof', .34 + .04 * R.n(), (k0 / 6 - .5) * .7, .80 + .16 * R.n(), .05); }
    if (P) {
      if (P.e === 'y') { if (t > P.t0 && t < P.t1) { const z = lerp(-2.95, 2.95, (t - P.t0) / P.T), d = Math.min(...this.cz.map(c => Math.abs(c - z))); this.cama('roce', .28 + .52 * (1 - smooth(this.A / 2 - .06, this.A / 2 + .04, d)), 2, 0, 1.02); if (R.chance(dt * 60)) G.echa(R.r(-1.4, 1.4), this.H * R.pick(P.f), z + .03, R.r(-.2, .2), R.r(0, .3), R.r(.1, .7), R.r(.008, .017), R.pick(this.C)); } }
      else {
        const c = P.c[this.i], f = clamp((P.T * this.v - .12) / .25), pn = P.e === 'x' ? clamp(P.p[this.i] / 2.2, -.7, .7) : 0, h = c == null ? 0 : this.avisa(this.k + '_' + this.i, c - Math.min(.05, P.T * .25)); if (h) { this.suena1('rebana', lerp(.56, .86, f), pn, .96 + .14 * R.n(), f < .3 ? .02 : 0, h); this.S.fx('tabla', lerp(.26, .44, f), pn, .94 + .14 * R.n(), 0, c - t); }
        if (c != null && t >= c) { this.nc++; this.tc = t; const x = P.p[this.i]; for (let k = 0; k < 5; k++) { const w = R.r(-1, 1), s = R.pick([-1, 1]), col = R.pick(this.C); P.e === 'x' ? G.echa(x + s * .03, this.H + .01, w * 2.4, s * R.r(.1, .7), R.r(.3, 1.2), R.r(-.2, .2), R.r(.008, .019), col) : G.echa(w * 1.45, this.H + .01, x + s * .03, R.r(-.2, .2), R.r(.3, 1.2), s * R.r(.1, .7), R.r(.008, .019), col); } this.i++; }
      }
      if (t > P.t1 + .02) { this.k++; this.i = 0; }
    }
    if (t >= this.tf && !this.M) this.suelta(t);
    if (this.M) {
      const M = this.M, B = this.B = this.bola(t), Rb = this.Rb, w2 = (Rb + .42) ** 2, u = t - this.tf, v = (B[3] - (this.d0 || 0)) / dt; this.d0 = B[3]; if (u > this.TB - .12) for (let i = 0; i < M.n; i++) if (M.du[i]) { const x = M.x[i] - B[0], z = M.z[i] - B[2]; if (x * x + z * z < w2) { M.du[i] = 0; M.qu[i] = M.so[i] = 0; } }
      if (u > this.TB - .15 && !this.ip) { this.ip = 1; this.suena('derrumbe', .95, 0, .92, this.TB - u + .05); this.suena('pof', .9, 0, .74, this.TB - u); this.ug = t + .15; } if (v > .03 && B[2] < 3) this.cama('roce', .30 + .52 * clamp(v / 1.75), 2, clamp(B[0] / 2, -.5, .5), .94);
      this.en *= Math.exp(-dt * 7); M.paso(dt); if (this.en > .02) this.cama('reguero', Math.min(.5, this.en * .4), 2, clamp(B[0] / 2, -.5, .5), 1.05); if (M.golpes > 1.6 && t > (this.ug || 0) + .09 + .08 * R.n()) { this.ug = t; this.suena('pof', clamp(M.golpes / 9, .14, .55), clamp(M.gx / 2, -.5, .5), .92 + R.r(.25)); }
      if (t > this.tf + this.TB + 4.3) this.acaba(2.4);
    }
    G.paso(dt);
  }
  suena1(n, v, p, r, d, en) { if (this.S.asmr) this.so(n, v, p, r, d, en); else this.S.next(v, p); }
  /* todo lo cortado pasa a ser cubos sueltos; duermen hasta que llega la bola */
  suelta(t) {
    const { A, H, NX, NZ, X, Z, Y, cx, cz, R } = this, M = this.M = new Monton(NX * NZ * 256), s = A / 8, r = s * .5 * .97, h = s / 2 * .985; M.roz = .08; for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const [x, gx] = this.trozos(X[i], A, t, .011), [z, gz] = this.trozos(Z[j], A, t, .011), [y] = this.trozos(Y[j], H, t, .004), k = i * NZ + j, o = this.oo[k]; for (const a of x) for (const b of z) for (const c of y) { const q = M.mete(cx[i] - A / 2 + a[0] - gx / 2, c[0], cz[j] - A / 2 + b[0] - gz / 2, r, 0, 0, 0, [h, h, h], [o[0] + a[2], o[1] + c[2], o[2] + b[2]], this.cb[k]); M.du[q] = 1; } }
    const Rb = this.Rb; M.muro = i => { const B = this.B, x = M.x[i] - B[0], y = M.y[i] - B[1], z = M.z[i] - B[2], D = Rb + M.r[i], q = x * x + y * y + z * z; if (q < D * D && q > 1e-6) { const l = Math.sqrt(q), e = Math.min(.05, D - l) / l, ax = x * e, ay = y * e, az = z * e; M.x[i] += ax; M.y[i] += ay; M.z[i] += az; M.ox[i] += ax * .55; M.oy[i] += ay * .8; M.oz[i] += az * .55; } suelo0(M, i, Math.abs(M.x[i]) < 1.85 && Math.abs(M.z[i]) < 2.85 && M.y[i] > -.1 ? 0 : -.27); };
    M.toc = (i, v) => { this.en += M.r[i] * Math.min(v, 6) * .03; if (v > 3.5 && R.chance(.35)) this.G.echa(M.x[i], M.y[i] + M.r[i], M.z[i], R.r(-.6, .6), R.r(.4, 1.4), R.r(-.6, .6), R.r(.007, .016), [M.c[i * 3], M.c[i * 3 + 1], M.c[i * 3 + 2]]); };
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { A, H, NX, NZ, X, Z, Y, cx, cz, S1 } = this, z1 = smooth(-.6, 2.2, t - this.tf), an = .25 + .06 * Math.sin(t * .23), el = .88 - .10 * z1, D = 15.9 + z1 * .5; this.cam(g); const [cj, c1] = mallas(t3);
    t3.empieza({ ...this.F0, ojo: [-.12 + Math.sin(an) * Math.cos(el) * D, Math.sin(el) * D, Math.cos(an) * Math.cos(el) * D], centro: [-.12, .1, -.08 + z1 * .30], campo: 27, R: 4.6, C: [0, .3, 0], luz: [.55, .80, .30], ao: 1.0, blando: 1.0 }); mesaFondo(t3, this.F0, -.27); t3.pon(cj, [{ y: -.135, s: [1.85, .135, 2.85], c: hex('#d9ad78'), o: [this.oo[0][0], 0, 0] }], { B: .07, mat: 'madera', r: .5, rel: .5 });
    if (this.M) t3.lote(c1, this.M, 0, this.M.n, g.a, { ...this.mate(ARENA1), B: .011 }); else {
      S1.n = 0; let mi = 1, nu = 0; const tx = X.map(l => this.trozos(l, A, t, .011)), tz = Z.map(l => this.trozos(l, A, t, .011)), ty = Y.map(l => this.trozos(l, H, t, .004)), en = clamp((t - .05) / .8);
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const [x, gx] = tx[i], [z, gz] = tz[j], [y] = ty[j], k = i * NZ + j, o = this.oo[k], c = this.cb[k], nx = x.length, nz = z.length, ny = y.length, u = clamp(en * 1.9 - (i + j) * .13), ca = 5.5 * (1 - u * u); nu += nx * nz * ny; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) for (let w = 0; w < ny; w++) { if (w < ny - 1 && a > 0 && a < nx - 1 && b > 0 && b < nz - 1) continue; mi = Math.min(mi, x[a][1], z[b][1]); S1.mete(cx[i] - A / 2 + x[a][0] - gx / 2, y[w][0] + ca, cz[j] - A / 2 + z[b][0] - gz / 2, x[a][1] * .99, y[w][1] * .985, z[b][1] * .99, c, o[0] + x[a][2], o[1] + y[w][2], o[2] + z[b][2]); } }
      this.nu = nu; t3.lote(c1, S1, 0, S1.n, 1, { ...this.mate(ARENA1), B: clamp(mi * .2, .011, .032) });
    } this.G.pinta(t3);
    /* las dos cuchillas: una corta a lo largo y otra a lo ancho; y la lira que saca las capas */
    for (const p of this.E) {
      if (p.e === 'y') { const w = clamp((t - p.t0) / p.T), z = lerp(-2.95, 2.95, w), fu = t < p.t0 ? 1 - easeOut(1 - (p.t0 - t) * this.v / .46) : t > p.t1 ? easeIn((t - p.t1) * this.v / .46) : 0; if (fu >= 1) continue; const y = fu * 6.4, l = 1.78; t3.pon(cj, p.f.map(f => ({ y: y + f * H, z, s: [l, .006, .035], c: hex('#e6e9ed') })), { me: 1, r: .16, B: .005 }); t3.pon(cj, [-1, 1].map(q => ({ x: q * l, y: y + .46, z, s: [.045, .44, .06], c: PLATA })), { B: .03, me: 1, r: .16 }); t3.pon(cj, [{ y: y + .94, z, s: [l + .10, .08, .10], c: this.ac }], { B: .05, r: .28 }); embolo(t3, 0, y + 1, z); continue; }
      const f = this.filo(p, t); if (!f) continue; const L = p.e === 'x' ? 2.78 : 1.78, q = p.e === 'x' ? Q0 : qEje(0, 1, 0, PI / 2), x = p.e === 'x' ? f[0] : 0, z = p.e === 'x' ? 0 : f[0], hh = .66; t3.pon(t3.malla('hoja', guillotina), [{ x, y: f[1] + .004, z, q, s: [.013, hh, L], c: hex('#e6e9ed') }], { mat: 'acero', A: [2, 60, 2], r: .16, me: 1, B: 0 }); t3.pon(cj, [{ x, y: f[1] + hh + .05, z, q, s: [.085, .085, L + .05], c: this.ac }, ...[-1, 1].map(k => ({ x: x + (p.e === 'x' ? 0 : k * L), y: f[1] + hh + .05, z: z + (p.e === 'x' ? k * L : 0), q, s: [.10, .11, .08], c: NEGRO }))], { B: .05, r: .28 }); embolo(t3, x, f[1] + hh + .1, z);
    }
    if (t > this.tf) { const B = this.bola(t), d = B[3] / this.Rb; t3.pon(t3.malla('bolaA', () => Malla.esfera(64, 44)), [{ x: B[0], y: B[1], z: B[2], q: qEje(1, 0, 0, d), s: this.Rb, c: METAL.cromo[0] }], { me: 1, r: .10 }); }
    t3.acaba(); const n = this.M ? this.M.n : this.nu; this.letrero(g, n + (this.M ? ' CUBES' : ' PIECES'), -690, 104 * (1 + .06 * (1 - clamp((t - (this.tc ?? -9)) / .14))));
  }
};

/* ===== Rodillo de discos: bandejas con cada vez más bloques; dos rodillos los hacen dados y todo cae a una caja de cristal ===== */
SCENES.rodillo = class extends Calma {
  init() {
    this.textura(); const { R } = this, C = this.C = this.tinta(3); if (R.chance(.5)) C.reverse(); this.fondoDe(C); this.ac = R.pick(C); const v = this.v = this.o('v', () => 1), W = this.W = 3.3, D = this.D = 4.95; this.Ez = 2.62; this.Rd = .46; let t = .15;
    this.N = [[2, 3, 6, .14, 1.35, 1.10, 1.7], [4, 6, 5, .085, 1.35, 1.10, 1.7], [5, 8, 5, .075, 1.35, 1.15, 1.8], [6, 9, 5, .07, 1.45, 1.20, 1.9], [6, 9, 6, .06, 1.55, 1.30, 2.1]].map(([nx, nz, n, h, a, b, e], k) => {
      const p = W / nx, A = p - h, s = A / n, q = { nx, nz, n, A, s, p, cb: repartoC(R, C, nx, nz), cx: [...Array(nx)].map((_, i) => (i - (nx - 1) / 2) * p), cz: [...Array(nz)].map((_, i) => (i - (nz - 1) / 2) * D / nz), t0: t }; q.oo = q.cb.map(() => [R.r(60), R.r(60), R.r(60)]); q.e = Math.min(.012, h * .55 / (n - 1)); t += (k ? .34 : .75) / v; q.a = [t, t + a / v]; t = q.a[1] + .24 / v; q.b = [t, t + b / v]; t = q.b[1] + .24 / v; q.c = [t, t + e / v]; t = q.c[1] + .05; q.t0 = k ? q.a[0] - .95 / v : q.t0; const m = nz * n; q.sal = new Int16Array(nx * n).fill(m); q.th = Array.from({ length: nx * n * m }, () => R.r(s * .9)); q.ji = Array.from({ length: nx * n * m }, () => R.r(-1, 1)); return q; });
    this.fi = t; const M = this.M = new Monton(this.N.reduce((s, q) => s + q.nx * q.nz * q.n * q.n, 0)), E = this.Ez, X1 = this.X1 = 1.84, Z0 = this.Z0 = E + .10, Z1 = this.Z1 = E + 1.50, Yb = this.Yb = -2.75; M.roz = .06;
    M.muro = i => { const r = M.r[i], m = (P, O, v, s) => { const d = (v - s * r - P[i]) * s; if (d < 0) { const o = P[i] - O[i]; P[i] += d * s; O[i] = P[i] + o * .1; } }; m(M.x, M.ox, X1, 1); m(M.x, M.ox, -X1, -1); m(M.z, M.oz, Z1, 1);
      if (M.y[i] < Yb + 1.3) m(M.z, M.oz, Z0, -1);
      else if (M.z[i] < Z0 + r) {
        /* junto al borde: la esquina de la mesa es redonda para el cubo, que vuelca sobre ella; nunca se para ni vuelve atrás */
        const a = M.z[i] - E, b = M.y[i]; if (b < 0) { if (a < r) M.z[i] += Math.min(r - a, .004); } else { const l = Math.hypot(a, b); if (l < r && l > 1e-6) { const vy = b - M.oy[i], e = r - l; M.z[i] += a / l * e; M.y[i] += b / l * e; M.oy[i] = M.y[i] - Math.min(0, vy) * .9; } if (M.y[i] > M.oy[i]) M.oy[i] = M.y[i]; }
        if (M.z[i] - M.oz[i] < .7 * DT) M.oz[i] = M.z[i] - .7 * DT;
      }
      suelo0(M, i, Yb, 1); };
    const G = this.G = new Migas(800, R, (x, z) => z < E ? 0 : Yb); this.en = 0; M.toc = (i, v) => { this.en += M.r[i] * Math.min(v, 6) * .032; if (v > 3.2 && R.chance(.25)) { const a = R.r(TAU); G.echa(M.x[i], M.y[i] + M.r[i], clamp(M.z[i], Z0 + .1, Z1 - .1), Math.cos(a) * .4, R.r(.2, .9), 0, R.r(.008, .018), [M.c[i * 3], M.c[i * 3 + 1], M.c[i * 3 + 2]]); } };
    this.k = 0; this.nc = 0; this.S1 = new Saco(2400);
  }
  /* rodillos: el primero va de delante atrás; el segundo, de izquierda a derecha */
  zr(q, t) { const u = (t - q.a[0]) / (q.a[1] - q.a[0]), L = this.D / 2 + .22; return lerp(L, -L, suave3(u, .16)); }
  xr(q, t) { const u = (t - q.b[0]) / (q.b[1] - q.b[0]), L = this.W / 2 + .22; return lerp(-L, L, suave3(u, .16)); }
  zp(q, t) { const u = (t - q.c[0]) / (q.c[1] - q.c[0]); return lerp(-this.D / 2 - .16, this.Ez + .02, suave3(u, .14)); }
  update(dt) {
    const { R, G, M, D } = this, t = this.t, q = this.N[this.k], { n, s, A } = q; this.heat = this.k / 4; let din = (c, x, h) => { for (let i = 0; i < c.length; i++) if (Math.abs(c[i] - x) < h) return i; return -1; };
    if (!this.k && t > q.t0 + .05 && t < q.a[0] - .25 / this.v) this.cama('roce', .26 * (1 - (t - q.t0) / (q.a[0] - q.t0)), 2, 0, .9);
    for (const [f, c, m, fn] of [['a', q.cz, q.nx, 'zr'], ['b', q.cx, q.nz, 'xr']]) {
      /* se mira .15 s por delante qué fila va a morder el rodillo, para que el crujido entre justo al tocarla */
      const y = this[fn](q, t + .15), j = t + .15 > q[f][0] && t < q[f][1] ? din(c, y, A / 2) : -1; if (j >= 0 && q['o' + f] !== j) { q['o' + f] = j; const l = A / Math.max(.3, Math.abs(y - this[fn](q, t + .15 - dt)) / dt); this.suena1('rebana', .80 + .04 * (2 - this.k), f === 'b' ? clamp(y / 2.4, -.6, .6) : 0, .95 + .14 * R.n(), Math.max(.03, l * .45), .15 + Math.min(.02, l * .15)); }
      if (!(t > q[f][0] && t < q[f][1])) continue;
      const x = this[fn](q, t), i = din(c, x, A / 2), v = Math.abs(x - this[fn](q, t - dt)) / dt; if (i >= 0 && q['u' + f] !== i) { q['u' + f] = i; q.tb = t; } if (q['u' + f] != null && q['n' + f] !== q['u' + f] && (i < 0 || Math.abs(x - c[i]) < A * .1)) { q['n' + f] = q['u' + f]; this.nc += m * (n - 1); this.tc = t; }
      this.cama('roce', (i >= 0 ? .30 : .05) * clamp(.4 + v / 4), 2, f === 'b' ? clamp(x / 2.4, -.6, .6) : 0, 1.0 + .03 * this.k); if (i >= 0) { this.mg = (this.mg || 0) + dt * 90; while (this.mg > 1) { this.mg--; const w = R.r(-1, 1), z = f === 'a' ? w * this.W / 2 : x, y = f === 'a' ? x : w * D / 2; G.echa(z, s + .01, y, R.r(-.4, .4), R.r(.3, 1.1), R.r(-.4, .4), R.r(.007, .016), R.pick(this.C)); } }
    }
    if (t > q.c[0] && t < q.c[1] + .05) { const z = this.zp(q, t), m = q.nz * n, E = this.Ez, v = (z - this.zp(q, t - dt)) / dt; if (v > .05) this.cama('roce', .22 + .30 * clamp(v / 3), 2, 0, .92); for (let a = 0; a < q.nx * n; a++) while (q.sal[a] > 0) { const k = q.sal[a] - 1, w = a * m + k, p = this.sitio(q, a, k, z); if (p[2] < E + Math.min(q.th[w] * .4, v * .03) && t < q.c[1]) break;      /* hasta que su centro no pasa el borde, sigue en la fila */
      q.sal[a]--; const j = Math.floor(k / n), i = Math.floor(a / n), b = i * q.nz + j, o = q.oo[b], h = s / 2 * .985; const u = M.mete(p[0], s / 2, p[2], s * .5 * .97, R.r(-.10, .10), 0, v + R.r(.05, .55), [h, h, h], [o[0] + (a % n + .5) * s, o[1] + s / 2, o[2] + (k % n + .5) * s], q.cb[b]); if (u < 0) break; M.Q[u * 4 + 1] = Math.sin(p[3] / 2); M.Q[u * 4 + 3] = Math.cos(p[3] / 2); M.wx[u] = R.r(-4, 12); M.wy[u] = R.r(-4, 4); M.wz[u] = R.r(-5, 5); } }
    this.en *= Math.exp(-dt * 7); M.paso(dt); G.paso(dt); if (this.en > .02) this.cama('reguero', Math.min(.6, this.en * .6), 2, 0, 1 + .06 * this.k); if (M.golpes > 1.2 && t > (this.ug || 0) + .07 + .07 * (this.fz || 0)) { this.ug = t; this.fz = R.n(); this.suena('pof', clamp(M.golpes / 8, .16, .8) * (1.02 - .2 * this.k), clamp(M.gx / 2, -.5, .5), .84 + .12 * this.k + R.r(.2)); }
    if (t > q.c[1] + .04) { if (this.k < this.N.length - 1) { this.k++; this.N[this.k].i0 = M.n; } else if (t > this.fi + 1.3) this.acaba(2.6); }
  }
  suena1(n, v, p, r, d, en) { if (this.S.asmr) this.so(n, v, p, r, d, en); else this.S.next(v, p); }
  /* cubito k (de atrás adelante) de la columna a, con la pala en z: sitio y giro */
  sitio(q, a, k, z) { const { n, s, A, e, nz } = q, i = Math.floor(a / n), j = Math.floor(k / n), x = q.cx[i] + (a % n - (n - 1) / 2) * (s + e), z0 = q.cz[j] + (k % n - (n - 1) / 2) * (s + e), z1 = Math.max(z0, z + (k + .5) * s * 1.012), d = clamp((z1 - z0) / (s * 3)), w = q.ji[a * nz * n + k]; return [x + w * d * s * .06, s / 2, z1, w * d * .13]; }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { W, D, Ez: E, S1, M, X1, Z0, Z1, Yb, Rd, v } = this, q = this.N[this.k], { n, s, A, e, nx, nz } = q, z1 = smooth(-.1, 2.4, t - this.fi), an = .22 + .06 * Math.sin(t * .22) + z1 * .10, el = .80 - z1 * .12, DD = 18.9 - z1 * 2.7, cx = lerp(-.26, -.16, z1), cy = lerp(-.55, -1.35, z1), cz = lerp(1.40, 2.9, z1); this.cam(g); const [cj, c1] = mallas(t3), ac = hex('#e6e9ed');
    t3.empieza({ ...this.F0, ojo: [cx + Math.sin(an) * Math.cos(el) * DD, cy + Math.sin(el) * DD, cz + Math.cos(an) * Math.cos(el) * DD], centro: [cx, cy, cz], campo: 26, R: 6, C: [0, -.8, 1.2], luz: [.50, .80, .42], ao: 1.0, blando: 1.1 }); mesaFondo(t3, this.F0, Yb - .30);
    /* mesa de corte y peana */
    t3.pon(cj, [{ y: -.10, z: (E - D / 2 - .35) / 2, s: [W / 2 + .22, .10, (E + D / 2 + .35) / 2], c: BLANCO }], { B: .06, r: .42 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * (W / 2 + .17), y: .03, z: (E - D / 2 - .35) / 2, s: [.05, .07, (E + D / 2 + .35) / 2], c: this.ac })), { B: .035, r: .3 }); t3.pon(cj, [{ y: (Yb - .3 - .2) / 2, z: -.1, s: [W / 2 - .2, (-.2 - Yb + .3) / 2, 1.9], c: mixL(this.F0.bg0, [1, 1, 1], .35) }], { B: .08, r: .5 }); t3.pon(cj, [{ y: Yb - .15, z: (Z0 + Z1) / 2, s: [X1 + .18, .13, (Z1 - Z0) / 2 + .18], c: hex('#d9ad78') }], { B: .06, mat: 'madera', r: .5, rel: .5 });
    /* bloques de la bandeja: enteros, en tiras o en dados según por dónde van los rodillos */
    S1.n = 0; const llega = q => (1 - easeOut(clamp((t - q.t0) / (.80 / v)))) * -8.5, en = llega(q), sg = this.N[this.k + 1], ra = t < q.a[0] ? 9 : this.zr(q, t), rb = t < q.b[0] ? -9 : this.xr(q, t), h = s / 2, hs = h * .985;
    if (t < q.c[0]) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const b = i * nz + j, c = q.cb[b], o = q.oo[b], x = q.cx[i], z = q.cz[j] + en, z0 = z - A / 2, zf = z + A / 2, w = clamp(ra, z0, zf); if (w > z0 + .004) S1.mete(x, h, (z0 + w) / 2, A / 2, hs, (w - z0) / 2, c, o[0] + A / 2, o[1] + h, o[2] + (w - z0) / 2);
      if (w < zf - .004) for (let p = 0; p < n; p++) { const X = x + (p - (n - 1) / 2) * (s + e), ox = o[0] + (p + .5) * s; if (X < rb) for (let k = 0; k < n; k++) S1.mete(X, h, z + (k - (n - 1) / 2) * (s + e), hs, hs, hs, c, ox, o[1] + h, o[2] + (k + .5) * s); else S1.mete(X, h, (w + zf) / 2, hs, hs, (zf - w) / 2, c, ox, o[1] + h, o[2] + (w - z0) + (zf - w) / 2); }
    } else { const Z = this.zp(q, t), m = nz * n; for (let a = 0; a < nx * n; a++) for (let k = 0; k < q.sal[a]; k++) { const p = this.sitio(q, a, k, Z), b = Math.floor(a / n) * nz + Math.floor(k / n), o = q.oo[b]; S1.mete(p[0], h, p[2], hs, hs, hs, q.cb[b], o[0] + (a % n + .5) * s, o[1] + h, o[2] + (k % n + .5) * s, p[3]); } }
    t3.lote(c1, S1, 0, S1.n, 1, { ...this.mate(ARENA1), B: clamp(s * .1, .010, .026) }); if (sg && t > sg.t0) { S1.n = 0; const H = sg.s / 2, e = llega(sg); for (let i = 0; i < sg.nx; i++) for (let j = 0; j < sg.nz; j++) { const b = i * sg.nz + j, o = sg.oo[b]; S1.mete(sg.cx[i], H, sg.cz[j] + e, sg.A / 2, H * .985, sg.A / 2, sg.cb[b], o[0] + sg.A / 2, o[1] + H, o[2] + sg.A / 2); } t3.lote(c1, S1, 0, S1.n, 1, { ...this.mate(ARENA1), B: clamp(sg.s * .1, .010, .026) }); }
    this.N.forEach((b, i) => { if (i > this.k) return; const i0 = b.i0 || 0, f = i < this.k ? this.N[i + 1].i0 : M.n; t3.lote(c1, M, i0, f - i0, g.a, { ...this.mate(ARENA1), B: clamp(b.s * .1, .010, .026) }); }); this.G.pinta(t3);
    /* rodillos */
    const sube = (a, b) => t < a ? 1 - easeOut(1 - (a - t) * v / .34) : t > b ? easeIn((t - b) * v / .32) : 0, disco = t3.malla('disco', () => Malla.torno([[0, 1], [.90, 1], [1, 0], [.90, -1], [0, -1]], 56));
    const rodillo = (f, x, z, c, L) => { const fu = sube(...f); if (fu >= 1) return; const y = Rd + fu * 6.6, X = c === q.cx, ej = X ? qEje(0, 0, 1, PI / 2) : qEje(1, 0, 0, PI / 2), I = []; for (const a of c) for (let p = 1; p < n; p++) { const w = a + (p - n / 2) * (s + e); I.push({ x: X ? w : x, y, z: X ? z : w, q: ej, s: [Rd, .008, Rd], c: ac }); } t3.pon(disco, I, { me: 1, r: .20 }); t3.pon(vastago(t3), [{ x, y, z, q: ej, s: [1.1, L + .1, 1.1], c: PLATA }], { me: 1, r: .16 });
      const lado = k => X ? { x: k * (L + .10), z } : { x, z: k * (L + .10) }, sz = (a, b, d) => X ? [a, b, d] : [d, b, a]; t3.pon(cj, [...[-1, 1].map(k => ({ ...lado(k), y: y + .28, s: sz(.05, .40, .11), c: BLANCO })), { x, y: y + .70, z, s: sz(L + .16, .085, .13), c: this.ac }], { B: .045, r: .28 }); embolo(t3, x, y + .75, z, 1.7); };
    rodillo(q.a, 0, this.zr(q, t), q.cx, W / 2 + .02); rodillo(q.b, this.xr(q, t), 0, q.cz, D / 2 + .02);
    /* pala que empuja */
    const fp = sube(...q.c); if (fp < 1) { const z = this.zp(q, t) - .05, y = fp * 6.6; t3.pon(cj, [{ y: y + .24, z, s: [W / 2 + .06, .22, .035], c: BLANCO }, { y: y + .48, z, s: [W / 2 + .10, .07, .09], c: this.ac }], { B: .03, r: .3 }); embolo(t3, 0, y + .5, z, 1.7); }
    /* caja de cristal */
    const w = .035, hc = .76, zc = (Z0 + Z1) / 2, lz = (Z1 - Z0) / 2; t3.pon(cj, [[0, -lz - w, X1 + w * 2, w], [-X1 - w, 0, w, lz], [X1 + w, 0, w, lz], [0, lz + w, X1 + w * 2, w]].map(([x, z, a, b]) => ({ x, y: Yb + hc - .02, z: zc + z, s: [a, hc, b], c: [.9, .97, 1] })), { mat: 'cristal', B: .02, al: .999, sin: 1, nz: 1 });
    t3.acaba(); const cu = t > q.c[0]; this.letrero(g, (cu ? M.n : this.nc) + (cu ? ' CUBES' : ' CUTS'), -735, 104 * (1 + .06 * (1 - clamp((t - (cu ? -9 : this.tc ?? -9)) / .16))));
  }
};
