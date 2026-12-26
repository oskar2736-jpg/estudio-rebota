/* scenes19.js: más cubitos que caen (Relax). Molinos que los llevan de una pala a otra, un reloj de arena, una fuente de platos y una torre de trampillas */
'use strict';

/* contacto con una superficie: normal n, lo que se ha metido e, roce f y, si la superficie se mueve, su velocidad u por paso */
const choque = (M, i, nx, ny, nz, e, f = .01, ux = 0, uy = 0, uz = 0) => { const vx = M.x[i] - M.ox[i] - ux, vy = M.y[i] - M.oy[i] - uy, vz = M.z[i] - M.oz[i] - uz, vn = vx * nx + vy * ny + vz * nz, k = Math.min(0, vn) * 1.04, g = 1 - f; if (vn < -.005) { const q = -vn / DT; if (q > M.im[i]) M.im[i] = q; } M.x[i] += nx * e; M.y[i] += ny * e; M.z[i] += nz * e; M.ox[i] = M.x[i] - ux - (vx - nx * k) * g; M.oy[i] = M.y[i] - uy - (vy - ny * k) * g; M.oz[i] = M.z[i] - uz - (vz - nz * k) * g; };
/* pared redonda vista desde dentro (s = 1) o columna vista desde fuera (s = -1) */
const redonda = (M, i, R, s = 1, f = .004) => { const x = M.x[i], z = M.z[i], d = Math.hypot(x, z) || 1e-6, e = (d - R) * s + M.r[i]; if (e > 0) choque(M, i, -x / d * s, 0, -z / d * s, Math.min(e, .06), f); };
/* aro fino: un círculo de radio R y canto r, tumbado */
const aroFino = (t3, k, R, r) => t3.malla(k, () => Malla.torno([...Array(11)].map((_, i) => [R + r * Math.cos(i * TAU / 10), r * Math.sin(-i * TAU / 10)]), 96));
/* vueltas que lleva algo que arranca despacio entre a y b y luego gira parejo */
const arranque = (t, a, b) => { const L = b - a, u = (t - a) / L; return u <= 0 ? 0 : u < 1 ? L * (u * u * u - u * u * u * u / 2) : L / 2 + t - b; };

/* ===== Molinos: la barra se corta encima de una rueda de palas; cada pala se llena, gira, vuelca sobre la rueda de abajo y ésta llena la caja ===== */
SCENES.molinos = class extends Caudal {
  init() {
    this.prepara({ NB: 50, T: .40, Yt: 2.66, Yb: -3.85, vc: .78, cola: 4.6, B: [{ x: -.66, z: 0, a: 0 }] }); const { M, Yb, T, t0 } = this, Z = this.Z = .84, X = this.X = 1.86, Rr = this.Rr = 1.12, hb = this.hb = .20, np = this.np = 6, pa = TAU / np; this.om = pa / (3 * T); this.W = [{ x: -.74, y: 1.14, s: -1, f: .30 }, { x: .74, y: -.72, s: 1, f: .10 }]; for (const w of this.W) w.a = w.f;
    M.muro = i => { const r = M.r[i], y = M.y[i]; pared(M.z, M.oz, r, i, Z, 1); pared(M.z, M.oz, r, i, -Z, -1); pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, y > 2.5 ? -.66 : -X, -1);
      if (y > -1.95) { M.so[i] = 0; const u = y - M.oy[i]; if (u > .009) M.oy[i] = y - .009; const v = M.x[i] - M.ox[i]; if (Math.abs(v) > .03) M.ox[i] = M.x[i] - Math.sign(v) * .03;
        for (const w of this.W) { const X = M.x[i] - w.x, Y = M.y[i] - w.y, d = Math.hypot(X, Y); if (d > Rr + r + .04) continue; const o = w.s * this.om * DT * this.gira, ux = -o * Y, uy = o * X; if (d < hb + r) { choque(M, i, X / d, Y / d, 0, hb + r - d, .01, ux, uy); continue; }
          const a = Math.atan2(Y, X) - w.a, k = Math.round(a / pa), l = a - k * pa, lx = d * Math.cos(l), ly = d * Math.sin(l), m = clamp(lx, hb, Rr), ex = lx - m, D = Math.hypot(ex, ly), e = r + .03 - D; if (e > 0 && D > 1e-6) { const h = w.a + k * pa, c = Math.cos(h), s = Math.sin(h), nx = ex / D, ny = ly / D; choque(M, i, nx * c - ny * s, nx * s + ny * c, 0, e, .012, ux, uy); } } }
      suelo0(M, i, Yb, 1); };
  }
  vuelta(t) { return this.om * arranque(t, this.t0 - .5, this.t0 + .9); }
  update(dt) { const a = this.vuelta(this.t); this.gira = (a - this.vuelta(this.t - dt)) / dt / this.om; for (const w of this.W) w.a = w.f + w.s * a; super.update(dt); }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Z, X, Yb, Rr, hb, np } = this, a = this.vuelta(t); this.cam(g); this.mira3(t3, g, { an: .27, el: .16, D: 21.4, cy: .02, da: .10, dD: 5.4, dy: -1.7 }); this.base(t3, X, Z); const [cj] = mallas(t3), dor = METAL.oro[0], P = [], K = [], A = [];
    for (const w of this.W) { const f = w.f + w.s * a; for (let k = 0; k < np; k++) { const h = f + k * TAU / np, c = Math.cos(h), s = Math.sin(h), q = qEje(0, 0, 1, h), m = (hb + Rr) / 2; P.push({ x: w.x + c * m, y: w.y + s * m, q, s: [(Rr - hb) / 2, .028, Z - .02], c: hex('#e4bd8b'), o: [this.rx + k * 2, w.x, 0] }); K.push({ x: w.x + c * Rr, y: w.y + s * Rr, q, s: [.03, .045, Z], c: this.ac }); } for (const z of [-1, 1]) A.push({ x: w.x, y: w.y, z: z * (Z + .03), q: qEje(1, 0, 0, PI / 2), c: this.ac });
      barra(t3, [w.x, w.y, -Z - .30], [w.x, w.y, Z + .10], .07); t3.pon(t3.malla('cubo19', () => Malla.torno([[0, 1, 1], [hb, 1], [hb, -1], [0, -1, 1]], 40)), [{ x: w.x, y: w.y, q: qEje(1, 0, 0, PI / 2), s: [1, Z, 1], c: BLANCO }], { r: .35 }); }
    t3.pon(cj, P, { B: .02, mat: 'madera', r: .5, rel: .4 }); t3.pon(cj, K, { B: .02, r: .3 }); t3.pon(aroFino(t3, 'aro19', Rr, .035), A, { r: .28 });
    t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.06, y: (Yb + 2.5) / 2 - .1, z: -Z - .24, s: [.08, (2.5 - Yb) / 2 + .1, .08], c: PLATA })), { B: .05, me: 1, r: .18 }); t3.pon(cj, this.W.map(w => ({ x: 0, y: w.y, z: -Z - .26, s: [2.06, .07, .05], c: PLATA })), { B: .04, me: 1, r: .2 });
    this.dibBarra(t3, this.bs[0], t); this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 1.9); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -735, 100);
  }
};

/* ===== Reloj de arena: tres guillotinas llenan el bulbo de arriba por capas de color; se abre el cuello y todo cae al de abajo ===== */
SCENES.reloj = class extends Caudal {
  init() {
    const e = .84; this.prepara({ NB: 25, T: .56, Yt: 2.74, Yb: -3.78, vc: .74, cola: 9, B: [{ x: -e, z: 0, a: 0 }, { x: 0, z: -e, a: -PI / 2, des: .333 }, { x: e, z: 0, a: PI, des: .667 }] }); const { M, Yb, v } = this, Rb = this.Rb = 1.38, rn = this.rn = .45, h = this.h = 1.62, yn = this.yn = -.50; M.roz = .02; this.ta = this.t0 + 16 * this.T; this.ex = -9;
    M.muro = i => { const r = M.r[i], y = M.y[i]; if (y > this.Yt - .06) { pared(M.x, M.ox, r, i, e, 1); pared(M.x, M.ox, r, i, -e, -1); pared(M.z, M.oz, r, i, -e, -1); } if (y > yn - 1.4) { const u = y - M.oy[i]; if (u > .002) M.oy[i] = y - .002; if (this.ex > -8) M.so[i] = 0; }
      const x = M.x[i], z = M.z[i], d = Math.hypot(x, z) || 1e-6, u = Math.min(1, Math.abs(y - yn) / h), R = rn + (Rb - rn) * u * u * (3 - 2 * u), k = (Rb - rn) * 6 * u * (1 - u) / h, co = 1 / Math.hypot(1, k), p = r - (R - d) * co; if (p > 0) choque(M, i, -x / d * co, k * co * (y > yn ? 1 : -1), -z / d * co, Math.min(p, .05), .003);
      if (this.ex < rn && y > yn - .06 && M.y[i] < yn + r && M.x[i] > this.ex) choque(M, i, 0, 1, 0, yn + r - M.y[i], .02); suelo0(M, i, Yb, .6); };
  }
  /* compuerta del cuello: su borde va de un lado al otro y deja de sujetar lo que ya ha pasado */
  puerta(t) { const u = (t - this.ta) / (.42 / this.v); return u <= 0 ? -9 : lerp(-this.rn - .06, this.rn + .5, easeIO(u)); }
  update(dt) {
    const { M, yn } = this, a = this.ex, t = this.t; this.ex = this.puerta(t); if (a < -8 && this.ex > -8) M.despierta();
    super.update(dt); if (t > this.tf + .5 && !this.fin) { let q = 0; for (let i = 0; i < M.n; i++) if (M.y[i] > yn - .4) q++; if (q < 3) { this.vac = this.vac || t; if (t > this.vac + .9) this.acaba(2.8); } }
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Rb, rn, h, yn, Yb } = this, top = 2.36; this.cam(g); this.mira3(t3, g, { an: .30, el: .20, D: 21.6, cy: .02, da: .05, de: .02, dD: 3.8, dy: -1.0, R: 8.6, luz: [.40, .72, .72], ao: .6 }); mesaFondo(t3, this.F0, Yb - .34); const [cj] = mallas(t3), dor = METAL.oro[0], mad = { mat: 'madera', r: .5, rel: .5 };
    t3.pon(t3.malla('pie19', () => Malla.torno([[0, 0, 1], [1.74, 0], [1.78, -.05], [1.78, -.26], [1.74, -.31], [0, -.31, 1]], 96)), [{ y: Yb - .02, c: hex('#d9ad78'), o: [this.rx, 0, 0] }], mad); t3.pon(t3.malla('tapa19', () => Malla.torno([[1.42, 0, 1], [1.74, 0], [1.77, -.04], [1.77, -.12], [1.74, -.16], [1.42, -.16, 1], [1.42, 0, 1]], 96)), [{ y: top + .06, c: hex('#d9ad78'), o: [this.rx + 5, 0, 0] }], mad);
    for (const a of [.62, 1.42, 2.62, 3.66, 4.86, 5.66]) { const c = Math.sin(a) * 1.60, z = Math.cos(a) * 1.60; if (z > .9) continue; barra(t3, [c, Yb, z], [c, top - .1, z], .055, { me: 1, r: .2 }, dor); }
    /* compuerta */
    const x = this.puerta(t); if (x < rn + .49) { const o = x < -8 ? 0 : x + rn + .06; t3.pon(DISCO(t3), [{ x: o, y: yn - .025, s: [rn + .10, .022, rn + .10], c: ACERO }], { me: 1, r: .2 }); t3.pon(cj, [{ x: o + rn + .34, y: yn - .025, s: [.26, .05, .09], c: this.ac }], { B: .03, r: .3 }); }
    for (const b of this.bs) this.dibBarra(t3, b, t); this.cubos(t3, g);
    t3.pon(t3.malla('vidrio19', () => { const P = [[Rb + .03, top]], N = 26; for (let i = 0; i <= N * 2; i++) { const y = lerp(yn + h, yn - h, i / N / 2), u = Math.abs(y - yn) / h; P.push([rn + .03 + (Rb - rn) * u * u * (3 - 2 * u), y]); } P.push([Rb + .03, Yb]); return Malla.torno(P, 96); }), [{ y: 0, c: [.90, .97, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 }); t3.pon(aroFino(t3, 'cuello19', rn + .06, .035), [{ y: yn + .05, c: dor }, { y: yn - .10, c: dor }], { me: 1, r: .2 });
    t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -735, 100);
  }
};

/* ===== Fuente: dos guillotinas llenan el plato de arriba; rebosa en el siguiente, y ése en el otro, hasta el tanque ===== */
SCENES.fuente = class extends Caudal {
  init() {
    const e = .46; this.prepara({ NB: 58, T: .32, ny: 4, nz: 6, Yt: 2.70, Yb: -3.80, vc: .74, cola: 3.6, B: [{ x: -e, z: 0, a: 0 }, { x: e, z: 0, a: PI, des: .5 }] }); const { M, Yb } = this, Ro = this.Ro = 1.74, D = this.D = [[.62, 1.42], [1.02, .28], [1.42, -.92]].map(([R, y]) => ({ R, y, h: .15 })); M.roz = .03;
    M.muro = i => { const r = M.r[i], y = M.y[i]; if (y > 2.5) { pared(M.x, M.ox, r, i, e, 1); pared(M.x, M.ox, r, i, -e, -1); } if (y > -1.6) { const u = y - M.oy[i]; if (u > .0016) M.oy[i] = y - .0016; }
      redonda(M, i, Ro); if (y < D[0].y) redonda(M, i, .12, -1);
      for (const p of D) { const Y = M.y[i] - p.y; if (Y > p.h + .2 || Y < -.25) continue; const x = M.x[i], z = M.z[i], d = Math.hypot(x, z) || 1e-6; if (d > p.R + .15) continue; if (d < p.R - .02 && Y < r) { choque(M, i, 0, 1, 0, Math.min(r - Y, .06), .03); continue; }
        const w = clamp(Y, 0, p.h), ex = d - p.R, ey = Y - w, q = Math.hypot(ex, ey), k = r + .035 - q; if (k > 0 && q > 1e-6) choque(M, i, x / d * ex / q, ey / q, z / d * ex / q, k, .004); }
      suelo0(M, i, Yb, 1); };
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Ro, D, Yb } = this; this.cam(g); this.mira3(t3, g, { an: .24, el: .27, D: 21.4, cy: -.05, da: .08, de: .02, dD: 4.2, dy: -1.3, luz: [.40, .74, .70], ao: .8 }); mesaFondo(t3, this.F0, Yb - .32);
    t3.pon(t3.malla('pief', () => Malla.torno([[0, 0, 1], [2.0, 0], [2.04, -.05], [2.04, -.25], [2.0, -.30], [0, -.30, 1]], 96)), [{ y: Yb - .02, c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { mat: 'madera', r: .5, rel: .5 }); barra(t3, [0, Yb, 0], [0, D[0].y - .05, 0], .12, { r: .35 }, BLANCO);
    /* plato: cuenco bajo de borde redondo */
    D.forEach((p, j) => { const R = p.R, h = p.h; t3.pon(t3.malla('plato19' + j, () => Malla.torno([[0, 0, 1], [R - .05, 0], [R - .03, .03], [R - .03, h], [R, h + .03], [R + .03, h], [R + .03, -.02], [R - .02, -.07], [R * .4, -.10], [.13, -.20], [0, -.20, 1]], 96)), [{ y: p.y, c: j & 1 ? BLANCO : this.ac }], { r: .32 }); });
    for (const b of this.bs) this.dibBarra(t3, b, t); this.cubos(t3, g); t3.pon(t3.malla('tanquef', () => Malla.torno([[Ro + .03, 1], [Ro + .03, 0]], 96)), [{ y: Yb, s: [1, 2.3, 1], c: [.90, .97, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 }); t3.pon(aroFino(t3, 'bocaf', Ro + .03, .03), [{ y: Yb + 2.3, c: METAL.oro[0] }], { me: 1, r: .2 });
    t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -735, 100);
  }
};

/* ===== Trampillas: una hoja ancha corta filas enteras; cada color espera en su piso y, a la vez que llega el siguiente, baja un piso más ===== */
SCENES.trampillas = class extends Caudal {
  init() {
    const Z = this.Z = .84, X = this.X = 1.66; this.prepara({ NB: 30, T: .46, ny: 4, nz: 21, Yt: 2.62, Yb: -3.88, vc: .92, kl: .13, cola: 3.7, B: [{ x: 0, z: -Z + .06, a: -PI / 2 }] }); const { M, Yb, v, T, t0, R } = this, nt = this.nt = 5, NT = this.NT = this.NB / nt; this.Lb = nt; this.C = this.C.slice(); const nf = this.nf = 6, w = this.wf = 2 * X / nf, L = this.lh = w - .03; M.roz = .03; this.P = [1.42, .14, -1.14];
    /* bajadas: primero se vacía el piso de abajo y luego, uno a uno, los de encima; tras la última tanda se quedan abiertas */
    this.pausa = Math.max(1, .92 / T - 1); const vf = this.vf = Math.min(1, v); this.E = [[], [], []]; for (let m = 0; m < NT + 2; m++) { const c = this.tc(Math.min(m, NT - 1) * nt + nt - 1) + .44 / vf + Math.max(0, m - NT + 1) * 1.45 / vf; for (let k = 0; k < 3; k++) if (m - k >= 0 && m - k < NT) this.E[k].push(c - k * .60 / vf); } this.tf = this.tc(this.NB - 1) + T; this.fg = this.P.map(() => new Float32Array(nf)); this.fo = this.P.map(() => new Float32Array(nf));
    M.muro = i => { const r = M.r[i], y = M.y[i]; pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, -X, -1); pared(M.z, M.oz, r, i, Z, 1); pared(M.z, M.oz, r, i, y > this.Yt - .1 ? -Z + .06 : -Z, -1); if (y > -1.3) { const u = y - M.oy[i]; if (u > .002) M.oy[i] = y - .002; const q = M.z[i] - M.oz[i]; if (q > .011) M.oz[i] = M.z[i] - .011; }
      for (let k = 0; k < 3; k++) { const Y = M.y[i] - this.P[k]; if (Y > r + .05 || Y < -w - r) continue; const j0 = Math.floor((M.x[i] + X) / w); for (let j = Math.max(0, j0 - (this.mov[k] ? 1 : 0)); j <= Math.min(nf - 1, j0 + (this.mov[k] ? 1 : 0)); j++) { const a = this.fg[k][j], c = Math.cos(a), s = -Math.sin(a), ax = M.x[i] - (j * w - X), ay = M.y[i] - this.P[k], l = clamp(ax * c + ay * s, 0, L), ex = ax - c * l, ey = ay - s * l; if (!a) { if (ay < r && ay > -.12) choque(M, i, 0, 1, 0, Math.min(r - ay, .06), .03); continue; } M.so[i] = 0; const D = Math.hypot(ex, ey), e = r + .022 - D; if (e > 0 && D > 1e-6) { const o = -Math.min(0, a - this.fo[k][j]), g = l < .02 && ey > 0 ? .35 : 0, h = Math.hypot(ex / D + g, ey / D); choque(M, i, (ex / D + g) / h, ey / D / h, 0, Math.min(e, .05), .004, -s * l * o, c * l * o); } } }
      suelo0(M, i, Yb, 1); }; this.mov = [0, 0, 0];
  }
  /* cada tanda de nt cortes descansa un compás o el tiempo que haga falta, mientras se abre el piso de arriba */
  co(t) { const n = this.nt, z = this.pausa, r = (t - this.t0) / this.T; if (r < 0) return r; const g = Math.floor(r / (n + z)), q = r - g * (n + z), p = q - n + 1; return g * n + (p <= 0 ? q : n - 1 + (p < z ? .3 * (1 - Math.pow(1 - p / z, z / .3)) : .3 + .7 * Math.pow(p - z, 1 / .7))); }
  tc(k) { return this.t0 + (k + Math.floor(k / this.nt) * this.pausa) * this.T; }
  /* ángulo de la trampilla j del piso k: se abren de lado a lado, como fichas de dominó, y se cierran juntas */
  abre(t, k, j) { let a = 0; const E = this.E[k]; for (let i = 0; i < E.length; i++) { const u = (t - E[i]) * this.vf, b = u - .022 * (this.nf - 1 - j), fin = i === E.length - 1; if (u < -.1 || u > 1.2 && !fin) continue; a = Math.max(a, b < 0 ? 0 : b < .15 ? smooth(-.15, .15, b) * 2 - 1 : fin || u < .74 ? 1 : 1 - smooth(.74, .96, u)); } return a * PI * .49; }
  update(dt) { const t = this.t, { fg, fo, M } = this; for (let k = 0; k < 3; k++) { let m = 0, ab = 0; for (let j = 0; j < this.nf; j++) { fo[k][j] = fg[k][j]; const a = fg[k][j] = this.abre(t, k, j); if (a) m = 1; if (a > fo[k][j]) ab = 1; } if (ab && !this.ya?.[k]) for (let i = 0; i < M.n; i++) if (M.du[i] && M.y[i] > this.P[k] - .1 && M.y[i] < this.P[k] + 1.2) { M.du[i] = 0; M.qu[i] = M.so[i] = 0; } (this.ya = this.ya || [])[k] = ab; this.mov[k] = m; } super.update(dt); }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Z, X, Yb, P, nf, wf: w, lh: L } = this; this.cam(g); this.mira3(t3, g, { an: .27, el: .20, D: 21.4, cy: .0, da: .05, de: .03, dD: 4.6, dy: -1.6, R: 8.6 }); this.base(t3, X, Z); const [cj] = mallas(t3), F = [], K = [];
    P.forEach((y, k) => { for (let j = 0; j < nf; j++) { const a = this.abre(t, k, j), c = Math.cos(a), s = -Math.sin(a), x = j * w - X, q = qEje(0, 0, 1, -a); F.push({ x: x + c * L / 2 + s * .022, y: y + s * L / 2 - c * .022, q, s: [L / 2, .022, Z - .01], c: hex('#e4bd8b'), o: [this.rx + j * 3, k, 0] }); K.push({ x, y: y - .02, q: qEje(1, 0, 0, PI / 2), s: [.5, Z + .06, .5], c: ACERO }); } });
    t3.pon(cj, F, { B: .014, mat: 'madera', r: .5, rel: .4 }); t3.pon(t3.malla('vast', () => Malla.torno([[0, 1], [.06, 1], [.06, -1], [0, -1]], 20)), K, { me: 1, r: .2 }); t3.pon(cj, P.map(y => ({ y: y - .06, z: -Z - .10, s: [X + .1, .07, .04], c: this.ac })), { B: .03, r: .3 });
    this.dibBarra(t3, this.bs[0], t); this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 5.9); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -735, 100);
  }
};
