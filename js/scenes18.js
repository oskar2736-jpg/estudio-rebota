/* scenes18.js: más cortes y más cubos acumulados (Relax). Barras que varias guillotinas van haciendo cubitos sin parar, y cajas que se llenan hasta arriba */
'use strict';

/* rampa de tabla: [x, y] del lado alto y del bajo; n mira hacia arriba */
const rampa = ([a, b, c, d]) => { const l = Math.hypot(c - a, d - b), u = [(c - a) / l, (d - b) / l], q = u[0] > 0 ? 1 : -1; return { a, b, c, d, l, u, n: [-u[1] * q, u[0] * q], q }; };
const enRampa = (M, i, k, f = .9975) => { const r = M.r[i], X = M.x[i] - k.a, Y = M.y[i] - k.b, w = X * k.u[0] + Y * k.u[1]; if (w < -.05 || w > k.l + .02) return; const d = X * k.n[0] + Y * k.n[1]; if (d >= r || d < -.30) return; const vx = M.x[i] - M.ox[i], vy = M.y[i] - M.oy[i], vn = vx * k.n[0] + vy * k.n[1], e = r - d; M.x[i] += k.n[0] * e; M.y[i] += k.n[1] * e; if (vn < -.005) { const q = -vn / DT; if (q > M.im[i]) M.im[i] = q; } M.ox[i] = M.x[i] - (vx - k.n[0] * vn * 1.05) * f; M.oy[i] = M.y[i] - (vy - k.n[1] * vn * 1.05) * f; M.oz[i] += (M.z[i] - M.oz[i]) * .01; };
const dibRampa = (t3, k, Z, c, o) => { const [cj] = mallas(t3), a = Math.atan2(k.d - k.b, k.c - k.a), q = qEje(0, 0, 1, k.q > 0 ? a : a + PI), x = (k.a + k.c) / 2 - k.n[0] * .05, y = (k.b + k.d) / 2 - k.n[1] * .05; t3.pon(cj, [{ x, y, q, s: [k.l / 2, .05, Z + .02], c: hex('#e4bd8b'), o: [o + k.a * 3, k.b, 0] }], { B: .03, mat: 'madera', r: .5, rel: .4 }); t3.pon(cj, [-1, 1].map(e => ({ x: x + k.n[0] * .05, y: y + k.n[1] * .05, z: e * (Z + .07), q, s: [k.l / 2 + .03, .13, .04], c })), { B: .03, r: .3 }); };
/* nada sube ni sale disparado de lado más de la cuenta (v en unidades por paso), y nadie se queda dormido por el camino */
const frena = (M, i, v) => { M.so[i] = 0; const x = M.x[i], y = M.y[i], vx = x - M.ox[i]; if (y - M.oy[i] > .0016) M.oy[i] = y - .0016; if (Math.abs(vx) > v) M.ox[i] = x - Math.sign(vx) * v; };

/* una o varias barras de arena; cada una avanza por su reja y su guillotina la corta en rodajas de ny × nz cubitos.
   Barra: x, z el filo; a el giro (0 avanza hacia la derecha, PI hacia la izquierda, -PI/2 hacia delante); des, su turno dentro del compás; mudo, si corta a la vez que otra y basta con un sonido; giro, por qué color empieza */
class Caudal extends Calma {
  prepara({ NB, T, B, ny = 4, nz = 10, Yt = 2.55, Yb = -3.75, vc = .72, kl = .15, vd = 13, cola = 3.4, br = .9 }) {
    this.textura(); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); this.C = C; this.fondoDe(C); this.ac = R.pick(C); this.rx = R.r(60); Object.assign(this, { s: .15, NB, ny, nz, Yt, Yb, vc, kl, vd, cola, T: T / v, t0: 1 / v }); this.Lb = NB / C.length;
    this.bs = B.map((b, i) => ({ des: 0, giro: 0, nb: NB, of: 0, ...b, i, q: qEje(0, 1, 0, b.a), k: 0, ks: 0, rx: this.rx + i * 9 })); this.tf = this.t0 + (NB + Math.max(...this.bs.map(b => b.des))) * this.T;
    const M = this.M = new Monton(NB * ny * nz * B.length); M.roz = .05; this.G = new Migas(600, R, () => this.Yb); this.en = 0; M.toc = salta(this, .026, .10);
  }
  color(k, b) { const n = this.C.length; return this.C[(Math.floor(clamp(k, 0, this.NB - 1) / this.Lb) + b.giro) % n]; }
  /* sitio y tamaño en el espacio de la barra (x hacia donde avanza, desde el filo) → pieza para dibujar */
  pz(b, x, y, z, a, h, d, c, o) { const u = qRot(b.q, [x, 0, z]); return { x: b.x + u[0], y, z: b.z + u[2], q: b.q, s: [a, h, d], c, o }; }
  /* compás: a qué corte va cada momento, y al revés. Un modo puede meter pausas */
  co(t) { return (t - this.t0) / this.T; }
  tc(k) { return this.t0 + k * this.T; }
  av(t, b) { const u = this.co(t) - b.des; if (u < -1) return (u + 1) * .9; const k = Math.min(b.nb, Math.floor(u) + 1), f = u - Math.floor(u); return k + (k < b.nb ? smooth(.26, .84, f) : 0); }
  filo(t, b) { const u = this.co(t) - b.des; if (u < -.5) return 1; if (u > b.nb - 1) return easeOut((u - b.nb + 1) / 2.4); const f = u - Math.floor(u); return 1 - Math.pow(Math.abs(2 * f - 1), 2.2); }
  update(dt) {
    const { R, G, M, s, ny, nz, Yt, T } = this, t = this.t; this.heat = Math.min(1, t / this.tf) * .6; let w = 0;
    for (const b of this.bs) {
      w = Math.max(w, (this.av(t, b) - this.av(t - dt, b)) / dt * T);
      while (b.k < b.nb && t >= this.tc(b.k + b.des) - .006) { const k = b.k++, c = this.color(k, b), h = s / 2 * .985; for (let i = 0; i < ny; i++) for (let a = 0; a < nz; a++) { const y = Yt + (i + .5) * s, z = (a - (nz - 1) / 2) * s, p = qRot(b.q, [s / 2 + .012, 0, z]), e = qRot(b.q, [.25 + .5 * i / ny + R.r(-.1, .15), 0, z * .08 + R.r(-.06, .06)]), j = M.mete(b.x + p[0], y, b.z + p[2], s * .485, e[0], -.4 - .4 * R.n(), e[2], [h, h, h], [b.rx - (k + .5) * s, y, z], c); if (j >= 0) for (let m = 0; m < 4; m++) M.Q[j * 4 + m] = b.q[m]; } for (let a = 0; a < 3; a++) { const p = qRot(b.q, [.02, 0, R.r(-.5, .5) * nz * s]), e = qRot(b.q, [R.r(.1, .7), 0, 0]); G.echa(b.x + p[0], Yt + R.r(ny * s), b.z + p[2], e[0], R.r(-1, 0), e[2], R.r(.008, .018), c); } }
      while (b.ks < b.nb && t >= this.tc(b.ks + b.des) - .18 * T - .11) { const c = this.tc(b.ks++ + b.des) - .18 * T; if (!b.mudo) this.so('rebana', this.vc + .12 * R.n(), clamp(b.x * .22, -.4, .4), .95 + .12 * R.n(), .09, Math.max(0, c - t), 2); }
    }
    if (t < this.tf && w > .02) this.cama('roce', t < this.t0 - T ? .40 : Math.min(.24, .13 * w), 2, 0, 1);
    this.en *= Math.exp(-dt * this.vd); M.paso(dt); G.paso(dt); this.llueve(M, this.kl); if (t > this.tf + this.cola) this.acaba(2.8);
  }
  /* barra, su mesa, la boca dorada con la reja y la guillotina entera (sola: sin columnas ni travesaño, los pone el modo) */
  dibBarra(t3, b, t, sola) {
    const { s, ny, nz, Yt, C, NB } = this, [cj, c1] = mallas(t3), H = ny * s, Z = nz * s / 2, xr = -.42, dor = METAL.oro[0], ar = this.mate(ARENA1), p = (...a) => this.pz(b, ...a), ini = this.av(t, b) * s, B = [], J = [], n = C.length;
    for (let i = 0; i < n; i++) { const c = C[(i + b.giro) % n], io = ini + b.of * s, a = io - (i === n - 1 ? NB + 40 : (i + 1) * this.Lb) * s, e = Math.min(io - i * this.Lb * s, this.sale ? this.sale(t, b) : 0), e1 = Math.min(e, xr); if (a < e1 - .003 && e1 > -6.2) { const a1 = Math.max(a, -6.4); B.push(p((a1 + e1) / 2, Yt + H / 2, 0, (e1 - a1) / 2, H / 2 * .995, Z * .995, c, [b.rx + (a1 + e1) / 2 - ini, Yt + H / 2, 0])); } const a2 = Math.max(a, xr); if (e > a2 + .003) for (let i = 0; i < ny; i++) for (let j = 0; j < nz; j++) { const y = Yt + (i + .5) * s, z = (j - (nz - 1) / 2) * s; J.push(p((a2 + e) / 2, y, z, (e - a2) / 2, s / 2 * .972, s / 2 * .972, c, [b.rx + (a2 + e) / 2 - ini, y, z])); } }
    t3.pon(cj, B, { ...ar, B: .03 }); t3.pon(c1, J, { ...ar, B: .013 });
    const f = .05, F = [-1, 1].map(k => p(xr, Yt + H / 2 + .02, k * (Z + f), .07, H / 2 + f, f, dor)); F.push(p(xr, Yt + H + f, 0, .07, f, Z + f * 2, dor)); t3.pon(cj, F, { B: .025, me: 1, r: .2 }); const K = []; for (let i = 1; i < nz; i++) K.push(p(xr, Yt + H / 2, i * s - Z, .05, H / 2, .008, ACERO)); for (let i = 1; i < ny; i++) K.push(p(xr, Yt + i * s, 0, .05, .008, Z, ACERO)); t3.pon(c1, K, { me: 1, r: .24, B: .006 });
    const y = Yt - .05 + this.filo(t, b) * (H + .16), top = Yt + (this.to || 2.0), h = this.hh || .42, zc = sola ? Z + .02 : Z + .33;
    t3.pon(t3.malla('hoja', guillotina), [p(.012, y, 0, .020, h * 2, zc - (sola ? 0 : .1), ACERO)], { mat: 'acero', A: [2, 60, 2], r: .16, me: 1, B: 0 }); t3.pon(cj, [p(.012, y + h * 2 + .06, 0, .11, .11, zc + .02, this.ac)], { B: .05, r: .28 }); if (top - y - h * 2 > .1) t3.pon(vastago(t3), [p(.012, (top + y + h * 2) / 2, 0, 1, (top - y - h * 2) / 2, 1, PLATA)], { me: 1, r: .14 });
    if (sola) return; t3.pon(cj, [p(-3.03, Yt - .16, 0, 3, .15, Z + .12, BLANCO), ...[-1, 1].map(k => p(-3.3, Yt + .03, k * (Z + .07), 2.9, .09, .05, this.ac))], { B: .05, r: .34 });
    t3.pon(cj, [-1, 1].map(k => p(.012, (top + Yt - .3) / 2, k * zc, .075, (top - Yt + .3) / 2, .075, PLATA)), { B: .05, me: 1, r: .16 }); t3.pon(cj, [p(.012, top + .05, 0, .17, .11, zc + .2, this.ac), ...[-1, 1].map(k => p(.012, y + h * 2 + .06, k * zc, .14, .18, .14, NEGRO))], { B: .06, r: .28 });
  }
  /* cámara que gira despacio y, al final, se acerca a lo que se ha llenado */
  mira3(t3, g, { an, el, D, cy, z = 0, da = .10, de = .10, dD = 5.6, dy = -1.9, R = 6.4, ao = 1, luz = [.42, .80, .58] }) { const t = this.td(g), z1 = smooth(1.6, 4.4, t - this.tf), a = an + .05 * Math.sin(t * .22) - z1 * da, e = el + z1 * de, d = D - z1 * dD, y = lerp(cy, dy, z1); t3.empieza({ ...this.F0, ojo: [Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, z + Math.cos(a) * Math.cos(e) * d], centro: [0, y, z], campo: 26, R, C: [0, -.4, 0], luz, ao, blando: 1.2 }); return z1; }
  base(t3, X, Z) { const { Yb } = this; mesaFondo(t3, this.F0, Yb - .32); t3.pon(mallas(t3)[0], [{ y: Yb - .16, s: [X + .2, .14, Z + .2], c: hex('#d9ad78') }], { B: .06, mat: 'madera', r: .5, rel: .5 }); }
  cubos(t3, g) { t3.lote(mallas(t3)[1], this.M, 0, this.M.n, g.a, { ...this.mate(ARENA1), B: .015 }); this.G.pinta(t3); }
}

/* ===== Doble cascada: dos barras, una por cada lado, y dos guillotinas que se turnan; los dos chorros se juntan, se parten y se vuelven a juntar ===== */
SCENES.doble = class extends Caudal {
  init() {
    this.prepara({ NB: 62, T: .34, Yb: -3.75, vc: .80, B: [{ x: -.98, z: 0, a: 0 }, { x: .98, z: 0, a: PI, des: .5, giro: 2 }] }); const { M, Yb } = this, Zm = this.Zm = .84, XL = this.XL = 1.80, P = this.P = [[1.36, 1.86, .28, 1.06], [0, .50, 1.18, -.12], [1.88, -.26, .36, -.98]].flatMap(([a, b, c, d]) => [-1, 1].map(k => rampa([a * k || k * 1e-6, b, c * k, d])));
    M.muro = i => { const r = M.r[i], y = M.y[i]; if (y > -1.1) frena(M, i, y > 1.6 ? .012 : .022); pared(M.z, M.oz, r, i, Zm, 1); pared(M.z, M.oz, r, i, -Zm, -1); if (y < -1.0) { pared(M.x, M.ox, r, i, XL, 1, .05); pared(M.x, M.ox, r, i, -XL, -1, .05); return suelo0(M, i, Yb, 1); } const X = y > 2.1 ? .98 : 1.92; pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, -X, -1); for (const k of P) enRampa(M, i, k); if (y > .3 && y < .75 && Math.abs(M.x[i]) < .10) M.ox[i] -= (M.x[i] < 0 ? -1 : 1) * .0008; };
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Zm, XL, Yb } = this; this.cam(g); this.mira3(t3, g, { an: .30, el: .19, D: 21.4, cy: .10 }); this.base(t3, XL, Zm); const [cj] = mallas(t3);
    t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.10, y: .35, z: -Zm - .10, s: [.08, 4.1, .08], c: PLATA })), { B: .05, me: 1, r: .18 }); for (const k of this.P) dibRampa(t3, k, Zm, this.ac, this.rx); t3.pon(cj, [-1, 1].map(k => ({ x: k * 1.98, y: -.08, s: [.05, .42, Zm + .1], c: BLANCO })), { B: .04, r: .32 });
    for (const b of this.bs) this.dibBarra(t3, b, t); this.cubos(t3, g); vitrina(t3, XL, -Zm - .02, Zm + .02, Yb, 2.5); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Cuatro guillotinas: cuatro barras en fila cortan de dos en dos y llenan un tanque de cristal con montañas de colores ===== */
SCENES.guillotinas = class extends Caudal {
  init() {
    const Z = .84, n = 4, p = .87; this.prepara({ NB: 50, T: .44, ny: 6, nz: 5, Yt: 1.62, Yb: -3.70, vc: .86, kl: .14, cola: 2.8, B: [...Array(n)].map((_, i) => ({ x: (i - 1.5) * p, z: -Z + .06, a: -PI / 2, des: i & 1 ? .5 : 0, mudo: i > 1, giro: i })) }); const { M, Yb } = this; this.Z = Z; const X = this.X = 1.76; M.roz = .06;
    M.muro = i => { const r = M.r[i], z = M.z[i]; if (M.y[i] > -1) { frena(M, i, .02); if (z - M.oz[i] > .011) M.oz[i] = z - .011; } pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, -X, -1); pared(M.z, M.oz, r, i, Z, 1); pared(M.z, M.oz, r, i, -Z + (M.y[i] > this.Yt - .1 ? .06 : 0), -1); suelo0(M, i, Yb, 1); };
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Z, X, Yb, Yt, bs } = this, z0 = bs[0].z, top = Yt + 2; this.cam(g); this.mira3(t3, g, { an: .36, el: .27, D: 20.4, cy: -.05, da: .12, de: .02, dD: 4.6, dy: -1.5 }); this.base(t3, X, Z); const [cj] = mallas(t3), W = X + .22;
    /* mesa larga, guías entre las barras y un solo pórtico para las cuatro hojas */
    t3.pon(cj, [{ y: Yt - .16, z: z0 - 3.03, s: [X + .1, .15, 3], c: BLANCO }], { B: .05, r: .34 }); t3.pon(cj, [-2, -1, 0, 1, 2].map(k => ({ x: k * .87, y: Yt + .03, z: z0 - 3.5, s: [.035, .09, 2.9], c: this.ac })), { B: .03, r: .3 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * W, y: (Yb + top) / 2 - .1, z: z0 - .06, s: [.075, (top - Yb) / 2 + .1, .075], c: PLATA })), { B: .05, me: 1, r: .16 }); t3.pon(cj, [{ y: top + .05, z: z0, s: [W + .14, .11, .17], c: this.ac }], { B: .06, r: .28 });
    for (const b of bs) this.dibBarra(t3, b, t, 1); this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 3.5); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Lluvia de palitos: un bloque enorme baja por una reja, la hoja lo rebana de lado a lado y los cubitos caen entre filas de palitos ===== */
SCENES.palitos = class extends Caudal {
  init() {
    this.prepara({ NB: 44, T: .46, B: [{ x: 0, z: 0, a: 0 }], ny: 20, nz: 5, Yb: -3.80, kl: .15, cola: 3.0 }); const { M, Yb, R } = this, X = this.X = 1.74, Z = this.Z = .72, rp = this.rp = .085, dx = this.dx = .58, dy = this.dy = .43, y0 = this.y0 = 1.42, nf = this.nf = 7; this.Gy = 2.30; this.A = 1.5; this.co = new Int16Array(20); this.ks = 0;
    M.muro = i => { const r = M.r[i], y = M.y[i]; if (y > -1.4) frena(M, i, .016); pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, -X, -1); pared(M.z, M.oz, r, i, Z, 1); pared(M.z, M.oz, r, i, -Z, -1); const j = Math.round((y0 - y) / dy); if (j >= 0 && j < nf) { const o = j & 1 ? dx / 2 : 0, cx = Math.round((M.x[i] - o) / dx) * dx + o, ex = M.x[i] - cx, ey = y - (y0 - j * dy), d = Math.hypot(ex, ey), e = rp + r - d; if (e > 0 && d > 1e-6) { const nx = ex / d, ny = ey / d, vx = M.x[i] - M.ox[i], vy = y - M.oy[i], vn = vx * nx + vy * ny; M.x[i] += nx * e; M.y[i] += ny * e; if (vn < -.005) { const q = -vn / DT; if (q > M.im[i]) M.im[i] = q; } const k = Math.min(0, vn) * 1.18; M.ox[i] = M.x[i] - (vx - nx * k) * .985; M.oy[i] = M.y[i] - (vy - ny * k) * .985; if (ny > .9) M.ox[i] -= (ex < 0 ? -1 : 1) * .0008; } } suelo0(M, i, Yb, 1); };
  }
  /* rodajas que ya han pasado la reja; sitio de la hoja, que va y viene */
  baja(t) { const u = (t - this.t0) / this.T; if (u < -1.6) return (u + 1.6) * .5; if (u < 0) return smooth(-1.6, -.04, u); const k = Math.min(this.NB, Math.floor(u) + 1), f = u - Math.floor(u); return k + (k < this.NB ? smooth(.50, .97, f) : 0); }
  hojaX(t) { const u = (t - this.t0) / this.T, X = this.A + .34; if (u < 0) return -X; const k = Math.min(this.NB - 1, Math.floor(u)), f = Math.min(1, (u - k) / .50); return lerp(-X, X, easeIO(f)) * (k & 1 ? -1 : 1); }
  update(dt) {
    const { R, G, M, s, A, Gy, T, NB, t0 } = this, t = this.t, k = Math.floor((t - t0) / T), h = s / 2 * .985; this.heat = Math.min(1, t / this.tf) * .6; const v = (this.baja(t) - this.baja(t - dt)) / dt * T; if (v > .02 && t < this.tf) this.cama('roce', .16 + .20 * Math.min(1, v), 2, 0, 1);
    while (this.ks < NB && t >= t0 + this.ks * T + .10 * T - .12) { const q = this.ks & 1 ? -1 : 1, c = t0 + this.ks++ * T + .10 * T; this.so('rebana', .98 + .12 * R.n(), -.25 * q, .92 + .12 * R.n(), .05, Math.max(0, c - t), 2); }
    if (k >= 0 && k <= NB) for (let m = Math.max(0, k - 1); m <= Math.min(k, NB - 1); m++) { const q = m & 1 ? -1 : 1, X = m < k ? 9 * q : this.hojaX(t); for (let a = 0; a < 20; a++) { const x = (a + .5) * s - A; if (this.co[a] !== m || (X - x) * q < 0) continue; this.co[a]++; const c = this.color(m, this.bs[0]); for (let b = 0; b < 5; b++) { const z = (b - 2) * s; M.mete(x, Gy - s / 2 - .02, z, s * .485, q * R.r(.05, .4), -.5 - .7 * R.n(), z * .5 + R.r(-.25, .25), [h, h, h], [x, this.rx + (m + .5) * s, z], c); } if (R.chance(.3)) G.echa(x, Gy - s * R.n(), R.r(-.35, .35), q * R.r(.1, .7), R.r(-1, 0), R.r(-.2, .2), R.r(.008, .018), c); } }
    this.en *= Math.exp(-dt * this.vd); M.paso(dt); G.paso(dt); this.llueve(M, this.kl); if (t > this.tf + this.cola) this.acaba(2.8);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, A, Gy, X, Z, Yb, NB, C, dx, dy, y0, rp, nf } = this, b = this.bs[0]; this.cam(g); this.mira3(t3, g, { an: .27, el: .17, D: 21.0, cy: .05, da: .05, dD: 4.8, dy: -1.6 }); this.base(t3, X, Z); const [cj, c1] = mallas(t3), dor = METAL.oro[0], ar = this.mate(ARENA1), hz = 2.5 * s, ba = this.baja(t), top = 7.4;
    /* pórtico y guías de la hoja */
    t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.02, y: (Yb + 6) / 2, z: -.30, s: [.08, (6 - Yb) / 2, .08], c: PLATA })), { B: .05, me: 1, r: .18, sinU: 1 }); t3.pon(cj, [-1, 1].map(k => ({ y: Gy - .02, z: k * (hz + .22), s: [2.10, .05, .05], c: PLATA })), { B: .04, me: 1, r: .2, sinU: 1 });
    /* palitos */
    const P = []; for (let j = 0; j < nf; j++) { const o = j & 1 ? dx / 2 : 0; for (let i = -3; i <= 3; i++) { const x = i * dx + o; if (Math.abs(x) < X - .02) P.push({ x, y: y0 - j * dy, q: qEje(1, 0, 0, PI / 2), s: [1, Z - .01, 1], c: j & 1 ? hex('#e4bd8b') : this.ac, o: [this.rx + i, j, 0] }); } } t3.pon(t3.malla('palo', () => Malla.torno([[0, 1], [rp - .02, 1], [rp, .97], [rp, -.97], [rp - .02, -1], [0, -1]], 24)), P, { r: .5 });
    /* reja */
    const f = .07, l = []; for (const q of [-1, 1]) l.push({ y: Gy + .07, x: q * (A + f), s: [f, .08, hz + f * 2], c: dor }, { y: Gy + .07, z: q * (hz + f), s: [A, .08, f], c: dor }); t3.pon(cj, l, { B: .03, me: 1, r: .2, sinU: 1 }); const m = []; for (let i = 1; i < 20; i++) m.push({ x: i * s - A, y: Gy + .05, s: [.008, .05, hz], c: ACERO }); for (let i = 1; i < 5; i++) m.push({ z: i * s - hz, y: Gy + .05, s: [A, .05, .008], c: ACERO }); t3.pon(c1, m, { me: 1, r: .24, B: .006, sinU: 1 });
    const x = this.hojaX(t); t3.pon(cj, [{ x, y: Gy - .014, s: [.16, .012, hz + .2], c: ACERO }], { mat: 'acero', A: [2, 2, 60], me: 1, r: .16, B: .012, sinU: 1 }); t3.pon(cj, [-1, 1].map(k => ({ x, y: Gy - .02, z: k * (hz + .22), s: [.20, .11, .10], c: this.ac })), { B: .05, r: .28, sinU: 1 });
    /* bloque por capas de color y lo que asoma por debajo */
    const B = [], J = [], n = C.length; for (let i = 0; i < n; i++) { const a = Math.max(Gy + .005, Gy + (i * this.Lb - ba) * s), e = Math.min(top, i === n - 1 ? Gy + (NB - ba) * s : Gy + ((i + 1) * this.Lb - ba) * s); if (e > a + .003) B.push({ y: (a + e) / 2, s: [A * .995, (e - a) / 2, hz * .99], c: C[i], o: [0, this.rx + (a + e) / 2 - Gy + ba * s, 0] }); }
    t3.pon(cj, B, { ...ar, B: .02 }); for (let a = 0; a < 20; a++) { const q = Math.min(1, ba - this.co[a]) * s; if (q > .002) for (let k = 0; k < 5; k++) { const x = (a + .5) * s - A, z = (k - 2) * s; J.push({ x, y: Gy - q / 2, z, s: [s / 2 * .96, q / 2, s / 2 * .96], c: this.color(this.co[a], b), o: [x, this.rx + this.co[a] * s + q / 2, z] }); } } t3.pon(c1, J, { ...ar, B: .012 });
    const yp = Gy + Math.max(0, NB - ba) * s + (t > this.tf ? easeIn((t - this.tf) / .6) * 4.6 : 0); if (yp < 6.5) t3.pon(cj, [{ y: yp + .10, s: [A * .98, .10, hz * .97], c: BLANCO }, { y: yp + .26, s: [.5, .08, .26], c: this.ac }, { y: yp + 3.3, s: [.13, 3, .13], c: PLATA }], { B: .05, r: .28, sinU: 1 });
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 5.7); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* ===== Tobogán de caracol: la barra se corta arriba y los cubitos bajan dando vueltas por una torre de cristal que se va llenando ===== */
const CARACOL = { ri: .18, ro: 1.62, p: 1.42, n: 2.66, pe: .15, th: PI * 1.36, gr: .07 };
/* malla de una superficie f(i, j) → [sitio, normal]; la cara buena es la que dice la normal */
const faja = (v, x, a, b, f) => { const o = v.length / 10; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const [p, n] = f(i / a, j / b); v.push(...p, ...V3.n(n), 0, 0, 0, 0); } const P = k => v.slice((o + k) * 10, (o + k) * 10 + 3), N = v.slice(o * 10 + 3, o * 10 + 6), g = V3.dot(V3.cr(V3.sub(P(1), P(0)), V3.sub(P(a + 1), P(0))), N) > 0; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = o + j * (a + 1) + i, q = p + a + 1; x.push(...(g ? [p, p + 1, q, p + 1, q + 1, q] : [p, q, p + 1, p + 1, q, q + 1])); } };
const helice = (r0, r1, y0, y1) => { const { p, n, pe, th, ri } = CARACOL, F = n * TAU, v = [], x = [], S = (r, w, y) => { const a = th - w * F, c = Math.cos(a), s = Math.sin(a); return [[c * r, y - p * w * n + pe * (r - ri), s * r], [-pe * c + p / TAU / r * s, 1, -pe * s - p / TAU / r * c], [c, 0, s]]; }, N = 170; faja(v, x, 6, N, (i, j) => S(lerp(r0, r1, i), j, y1).slice(0, 2)); faja(v, x, 6, N, (i, j) => { const q = S(lerp(r0, r1, i), j, y0); return [q[0], q[1].map(k => -k)]; }); for (const [r, k] of [[r1, 1], [r0, -1]]) faja(v, x, 1, N, (i, j) => { const q = S(r, j, lerp(y0, y1, i)); return [q[0], q[2].map(m => m * k)]; }); for (const [w, k] of [[0, 1], [1, -1]]) faja(v, x, 6, 1, (i, j) => { const q = S(lerp(r0, r1, i), w, lerp(y0, y1, j)), c = q[2]; return [q[0], [-c[2] * k, 0, c[0] * k]]; }); return { v, x }; };
SCENES.caracol = class extends Caudal {
  init() {
    this.prepara({ NB: 108, T: .19, Yb: -3.75, cola: 4.6, B: [{ x: -.98, z: 0, a: 0 }] }); const { M, Yb } = this, { ri, ro, p, n, pe, th } = CARACOL, Ro = this.Ro = 1.70, ys = this.ys = 2.02, F = n * TAU, a0 = p / TAU; M.roz = .008;
    M.muro = i => { const r = M.r[i], x = M.x[i], z = M.z[i], y = M.y[i], d = Math.hypot(x, z) || 1e-6, c = x / d, s = z / d; if (y > -2) frena(M, i, .03); if (y > 2.2) { pared(M.x, M.ox, r, i, -.98, -1); pared(M.z, M.oz, r, i, .82, 1); pared(M.z, M.oz, r, i, -.82, -1); }
      const lim = (e, k) => { if (e <= 0) return; const vx = M.x[i] - M.ox[i], vz = M.z[i] - M.oz[i], vn = vx * c + vz * s; M.x[i] += c * e * k; M.z[i] += s * e * k; const q = vn * k < 0 ? vn * .95 : 0; M.ox[i] = M.x[i] - (vx - c * q); M.oz[i] = M.z[i] - (vz - s * q); }; lim(d + r - Ro, -1); lim(ri + r - d, 1);
      if (y > -2.2) { const f0 = mod(th - Math.atan2(z, x), TAU), y1 = ys - a0 * f0 + pe * (d - ri), k = Math.max(0, Math.ceil((y1 - y - .32) / p)); if (f0 + k * TAU <= F && d < ro + .06) { const nx0 = -pe * c + a0 / d * s, nz0 = -pe * s - a0 / d * c, L = 1 / Math.sqrt(1 + nx0 * nx0 + nz0 * nz0), h = (y - y1 + k * p) * L; if (h < r) { const nx = nx0 * L, ny = L, nz = nz0 * L, vx = M.x[i] - M.ox[i], vy = y - M.oy[i], vz = M.z[i] - M.oz[i], vn = vx * nx + vy * ny + vz * nz, e = r - h, g = .9992; M.x[i] += nx * e; M.y[i] += ny * e; M.z[i] += nz * e; if (vn < -.005) { const q = -vn / DT; if (q > M.im[i]) M.im[i] = q; } M.ox[i] = M.x[i] - (vx - nx * vn * 1.03) * g; M.oy[i] = M.y[i] - (vy - ny * vn * 1.03) * g; M.oz[i] = M.z[i] - (vz - nz * vn * 1.03) * g; } } } suelo0(M, i, Yb, .06); };
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { Ro, Yb, ys } = this, { ri, ro, gr } = CARACOL; this.cam(g); this.mira3(t3, g, { an: .34, el: .24, D: 21.2, cy: .10, dD: 5.4, dy: -1.7, ao: .5, luz: [.40, .70, .74] }); mesaFondo(t3, this.F0, Yb - .32); const hc = ys + .12 - Yb;
    t3.pon(t3.malla('basecar', () => Malla.torno([[0, 0, 1], [1.96, 0], [2.0, -.05], [2.0, -.25], [1.96, -.30], [0, -.30, 1]], 96)), [{ y: Yb - .02, c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { mat: 'madera', r: .5, rel: .5 }); barra(t3, [0, Yb, 0], [0, ys + .25, 0], ri, { r: .4 }, BLANCO); const [cj] = mallas(t3); t3.pon(cj, [-1, 1].map(k => ({ x: -2.12, y: (Yb - .3 + 2.24) / 2, z: k * .72, s: [.07, (2.24 - Yb + .3) / 2, .07], c: PLATA })), { B: .04, me: 1, r: .18 });
    t3.pon(t3.malla('helice', () => helice(ri, ro - .05, -gr, 0)), [{ y: ys, c: hex('#e4bd8b'), o: [this.rx, 0, 0] }], { mat: 'madera', r: .5, rel: .4, sinU: 1 }); t3.pon(t3.malla('helborde', () => helice(ro - .05, ro + .02, -gr - .03, .07)), [{ y: ys, c: this.ac }], { r: .3, sinU: 1 });
    this.dibBarra(t3, this.bs[0], t); this.cubos(t3, g); t3.pon(t3.malla('torrec', () => Malla.torno([[Ro + .03, 1], [Ro + .03, 0]], 96)), [{ y: Yb, s: [1, hc, 1], c: [.90, .97, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 }); t3.pon(t3.malla('bocac', () => Malla.torno([...Array(9)].map((_, i) => [Ro + .03 + .03 * Math.cos(i * TAU / 8), .03 * Math.sin(-i * TAU / 8)]), 96)), [{ y: Yb + hc, c: METAL.oro[0] }], { me: 1, r: .2 });
    t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};

/* cuchillo de cocina: el filo mira hacia abajo y la punta hacia +x */
const cuchillo = (L = 3.6, h = .62, u0 = .45, sube = .92) => { const v = [], x = [], N = 40; for (const s of [1, -1]) { const o = v.length / 10; for (let i = 0; i <= N; i++) { const u = i / N, X = u * L, b = h * sube * Math.pow(Math.max(0, (u - u0) / (1 - u0)), 2.6), t = h - .05 * h * u - h * .02 * u * u; for (let j = 0; j <= 4; j++) { const w = j / 4, y = lerp(b, Math.max(b + .001, t), w), z = s * .030 * Math.min(1, w * 1.7) * (1 - u * .4), n = V3.n([.02, w < .55 ? -.09 : .012, s]); v.push(X, y, z, ...n, u, w, 0, 0); } } for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const p = o + i * 5 + j; x.push(p, p + 5, p + 1, p + 1, p + 5, p + 6); } } { const o = v.length / 10; for (let i = 0; i <= N; i++) { const u = i / N, X = u * L, t = h - .05 * h * u - h * .02 * u * u; for (const s of [1, -1]) v.push(X, t, s * .030 * (1 - u * .4), 0, 1, 0, u, 1, 0, 0); } for (let i = 0; i < N; i++) { const p = o + i * 2; x.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } return { v, x }; };

/* ===== Arena cinética: cada cubo entra por unos alambres que lo parten en capas, un peine de cuchillas lo parte de arriba abajo,
   la mesa lo gira y el cuchillo lo va rebanando al borde: cada rebanada cae hecha cubitos y los colores se amontonan debajo ===== */
SCENES.corte = class extends Caudal {
  init() {
    this.textura(); const { R } = this, v = this.v = this.o('v', () => 1), n = this.n = clamp(Math.round(this.o('n', () => 12)), 6, 12), ny = this.ny = Math.round(n * 5 / 6), nb = 4, s = this.s = 1.8 / n; Object.assign(this, { h: .9, H: ny * s, ju: .012, Yt: 1.36, Yb: -3.75, X: 1.60, Z: .84, xh: -1.44, q9: qEje(0, 1, 0, -PI / 2), rx: R.r(60), ac: 0 });
    const zE = this.zE = -this.Z + .06; this.zc = zE - .9 - .42;
    /* un color por cubo, en capas de más oscuro a más claro */
    let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); const vi = C.filter(c => Math.min(...c) < .55), V = vi.length ? vi : C; this.fondoDe(V); this.ac = R.pick(V); const m = C.length, d = (a, b) => Math.hypot(...a.map((x, i) => Math.sqrt(x) - Math.sqrt(b[i]))), fi = [];
    /* el orden en que dos cubos seguidos se distinguen mejor */
    for (let o = 0; o < m; o++) for (const p of [1, 2, m - 1]) { const l = [...Array(nb)].map((_, i) => C[(o + i * p) % m]); fi.push([Math.min(...l.slice(1).map((c, i) => d(c, l[i]))) + .06 * R.n(), l]); } fi.sort((a, b) => b[0] - a[0]);
    const os = this.sx ? .62 : .74, cl = this.sx ? .03 : .09; this.C = fi[0][1].map(c => [...Array(5)].map((_, k) => k < 3 ? mul(c, lerp(os, 1, k / 3)) : mixL(c, [1, 1, 1], (k - 2.4) * cl)));
    let t = -.42; this.B = [.37, .33, .29, .26].map((T, k) => { const e = t, p = e + .92, g = p + .52, f = g + .46, c = f + .40, z = c + (n - 1) * T * 12 / n; t = z + .16; return { k, T: T * 12 / n / v, te: e / v, de: .84 / v, tp: p / v, dp: .27 / v, tg: g / v, dg: .48 / v, tf: f / v, tc: c / v, fin: z / v }; });
    this.tf = this.B[nb - 1].fin; this.cu = this.B.flatMap(b => [...Array(n)].map((_, k) => ({ c: b.tc + (k - .13) * b.T, k, T: b.T }))); this.ks = 0; this.k = 0; this.fi = new Int16Array(ny);
    const M = this.M = new Monton(n * n * ny * nb), { X, Z, Yb, Yt } = this; M.roz = .06; this.G = new Migas(700, R, (x, z, y) => z < zE && y > Yt - .1 ? Yt : Yb); this.en = 0; M.toc = salta(this, .026, .10);
    M.muro = i => { const r = M.r[i], z = M.z[i]; if (M.y[i] > -1) { frena(M, i, .02); if (z - M.oz[i] > .011) M.oz[i] = z - .011; } pared(M.x, M.ox, r, i, X, 1); pared(M.x, M.ox, r, i, -X, -1); pared(M.z, M.oz, r, i, Z, 1); pared(M.z, M.oz, r, i, M.y[i] > Yt - .4 ? zE : -Z, -1); suelo0(M, i, Yb, 1); };
  }
  tono(i, k) { return this.C[k][Math.min(4, Math.floor((i + .5) / this.ny * 5))]; }
  /* sitio del cubo k: los que esperan avanzan en fila detrás del que entra */
  bx(t, b) { const a = this.B[b.k - 1], x = t < b.te ? 0 : smooth(0, 1, (t - b.te) / b.de * .5 + .5) * 2 - 1; return -2.62 * (1 - x) - (a ? 2.05 * (1 - (t < a.te ? 0 : smooth(0, 1, (t - a.te) / a.de * .5 + .5) * 2 - 1)) : 0); }
  /* cara de delante: del centro de la mesa al borde, y luego una rebanada por corte */
  cara(t, b) { const { zc, h, zE, s, n } = this; if (t < b.tc) return lerp(zc + h, zE + s, smooth(b.tf, b.tc - .13 * b.T - .05, t)); const u = (t - b.tc) / b.T, k = Math.min(n - 1, Math.floor(u)) + 1; return zE + s * (k + (k < n ? smooth(.34, .74, u - Math.floor(u)) : 0)); }
  /* cuchillo: 1 arriba, 0 en la mesa. Sube, espera a que avance el cubo y cae de golpe */
  filo(t, b) { const u = (t - b.tc) / b.T; if (u < -.30) return 1; if (u > this.n - 1) return easeIO((u - this.n + 1 - .06) / .5); const f = u - Math.floor(u); return f < .06 ? 0 : f < .40 ? easeIO((f - .06) / .34) : f < .70 ? 1 : 1 - Math.pow((f - .70) / .30, 1.6); }
  hoja(t, b) { return this.Yt - .03 + this.filo(t, b) * (this.H + .16); }
  /* peine: espera fuera, se coloca encima mientras entra el cubo, lo atraviesa y se va */
  peine(t, b) { const { H, Yt } = this, a = Yt + H + .14; if (t < b.tp) return a + 3.4 * (1 - easeOut((t - b.te - .1 * b.de) / (b.de * .9))); const u = (t - b.tp) / b.dp; if (u < 1.12) return lerp(a, Yt + .005, smooth(0, 1, u)); return Yt + (H + 3.6) * easeIn((u - 1.12) / 1.9); }
  suelta(i, k, b) { const { s, n, h, ju, zE, Yt, q9, M, R } = this, y = Yt + (i + .5) * s, lx = h - (k + .5) * s, g = s / 2 * .985, c = this.tono(i, b.k); for (let j = 0; j < n; j++) { const lz = (j - (n - 1) / 2) * (s + ju), x = -lz, m = M.mete(x, y, zE + s / 2 + .014, s * .485, x * .08 + R.r(-.06, .06), -.4 - .4 * R.n(), .25 + .5 * i / this.ny + R.r(-.1, .15), [g, g, g], [this.rx + b.k * 7 + lx, y, lz], c); if (m >= 0) for (let a = 0; a < 4; a++) M.Q[m * 4 + a] = q9[a]; } if (R.chance(.35)) this.G.echa(R.r(-h, h), y, zE + .03, R.r(-.2, .2), R.r(-1, 0), R.r(.1, .7), R.r(.008, .018), c); }
  update(dt) {
    const { R, G, M, s, n, ny, h, H, Yt, zc, xh, B, fi } = this, t = this.t; while (this.k < B.length - 1 && t >= B[this.k + 1].te) { this.k++; fi.fill(0); } const b = B[this.k]; this.heat = Math.min(1, t / this.tf) * .6;
    /* los alambres rozan mientras pasa el cubo; el peine, mientras baja */
    const x = this.bx(t, b), vx = (x - this.bx(t - dt, b)) / dt; if (vx > .06 && x + h > xh) { this.cama('roce', .12 + .22 * Math.min(1, vx / 3), 2, -.25, 1); if (R.chance(.35)) G.echa(xh + .05, Yt + R.r(H), zc + R.r(-h, h), R.r(.1, .5), R.r(-.6, .1), R.r(-.2, .2), R.r(.008, .018), this.tono(R.i(0, ny - 1), b.k)); }
    const p = (t - b.tp) / b.dp; if (p > .05 && p < 1) { this.cama('roce', .40 * Math.sin(PI * clamp(p)), 2, 0, .94); if (R.chance(.6)) { const e = R.chance(.5) ? 1 : -1; G.echa(e * (h + .02), Math.max(Yt, this.peine(t, b)) + R.r(.2), zc + R.r(-h, h), e * R.r(.1, .6), R.r(-.3, .4), R.r(-.2, .2), R.r(.008, .018), this.tono(R.i(0, ny - 1), b.k)); } }
    const en = this.avisa('p' + b.k, b.tp + b.dp * .42, .13); if (en) this.so('rebana', .95, 0, .84 + .06 * R.n(), .12, en, 2);
    while (this.ks < this.cu.length && t >= this.cu[this.ks].c - .11) { const q = this.cu[this.ks++]; this.so('rebana', (this.sx ? 1 : .86) + .12 * R.n(), .12, .94 + .12 * R.n(), .09, Math.max(0, q.c - t), 2); }
    if (t > b.tf && t < b.tc - .1) this.cama('roce', .16, 2, 0, 1);
    const u = (t - b.tc) / b.T, y = this.hoja(t, b); if (u > -.31) for (let i = ny - 1; i >= 0; i--) while (fi[i] < n && (u >= fi[i] || (u > fi[i] - .30 && y < Yt + i * s))) this.suelta(i, fi[i]++, b);
    this.en *= Math.exp(-dt * 13); M.paso(dt); G.paso(dt); this.llueve(M, this.sx ? .20 : .15); if (t > this.tf + 2.5) this.acaba(2.8);
  }
  /* un cubo: entero, en capas o en tiras, según por dónde vaya */
  cubo(t3, b, t, act) {
    const { s, n, ny, h, H, Yt, zc, xh, ju, C, fi } = this, [cj, c1] = mallas(t3), ar = this.mate(ARENA1), th = act ? -PI / 2 * easeIO((t - b.tg) / b.dg) : 0, q = qEje(0, 1, 0, th), x = this.bx(t, b), z = act && t > b.tf ? this.cara(t, b) - h : zc, S = [], J = [], yp = act ? (t > b.tp + b.dp ? -9 : t > b.tp ? this.peine(t, b) : 9) : 9, ox = this.rx + b.k * 7;
    const pon = (L, a, e, y, hy, lz, hz, c) => { if (e - a < .003) return; const m = (a + e) / 2, u = qRot(q, [m, 0, lz]); L.push({ x: x + u[0], y, z: z + u[2], q, s: [(e - a) / 2, hy, hz], c, o: [ox + m, y, lz] }); }, r = clamp(xh - x, -h, h);
    for (let k = 0; k < 5; k++) { const i0 = Math.ceil(k * ny / 5 - .5), i1 = Math.ceil((k + 1) * ny / 5 - .5); if (i1 > i0) pon(S, -h, r, Yt + (i0 + i1) / 2 * s, (i1 - i0) * s / 2 * .998, 0, h, C[b.k][k]); }
    for (let i = 0; i < ny; i++) { const y = Yt + (i + .5) * s, c = this.tono(i, b.k), e = act ? h - fi[i] * s : h; if (yp > y) pon(J, r, e, y, s / 2 * .972, 0, h, c); else { const g = ju * clamp((y + s / 2 - yp) / (3 * s)); for (let j = 0; j < n; j++) pon(J, r, e, y, s / 2 * .972, (j - (n - 1) / 2) * (s + g), s / 2 * .972, c); } }
    t3.pon(cj, S, { ...ar, B: .02 }); t3.pon(c1, J, { ...ar, B: .013 });
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, n, ny, h, H, Yt, Yb, X, Z, zE, zc, xh, ju, B, ac } = this, b = B[this.k], [cj, c1] = mallas(t3), dor = METAL.oro[0]; this.cam(g); this.mira3(t3, g, { an: .36, el: .36, D: 22.0, cy: .32, z: -.55, da: .10, de: .02, dD: 5.3, dy: -1.75 }); this.base(t3, X, Z);
    /* mesa con plato giratorio */
    t3.pon(cj, [{ x: -1.5, y: Yt - .19, z: zE - 1.78, s: [3.24, .17, 1.75], c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { B: .05, mat: 'madera', r: .5, rel: .5 }); t3.pon(cj, [[1.62, zE - .16], [-1.62, zE - .16]].map(([x, z]) => ({ x, y: (Yb - .3 + Yt - .3) / 2, z, s: [.08, (Yt - Yb) / 2, .08], c: PLATA })), { B: .05, me: 1, r: .18 });
    const gi = t > b.tg ? -PI / 2 * easeIO((t - b.tg) / b.dg) : 0; t3.pon(t3.malla('plato', () => Malla.torno([[0, 0, 1], [1.27, 0], [1.29, -.02], [1.29, -.05], [0, -.05, 1]], 96)), [{ y: Yt - .002, z: zc, q: qEje(0, 1, 0, gi), c: ac }], { r: .42 }); t3.pon(c1, [0, 1, 2, 3].map(k => { const a = gi + k * PI / 2 + PI / 4; return { x: Math.sin(a) * 1.18, y: Yt, z: zc + Math.cos(a) * 1.18, q: qEje(0, 1, 0, a), s: [.018, .004, .06], c: BLANCO }; }), { B: .003, r: .4 });
    /* alambres */
    const f = .05, zz = h + .10; t3.pon(cj, [...[-1, 1].map(k => ({ x: xh, y: Yt + H / 2 + .05, z: zc + k * zz, s: [.06, H / 2 + .1, f], c: dor })), { x: xh, y: Yt + H + .17, z: zc, s: [.06, f, zz + f], c: dor }], { B: .025, me: 1, r: .2 }); t3.pon(c1, [...Array(ny - 1)].map((_, i) => ({ x: xh, y: Yt + (i + 1) * s, z: zc, s: [.03, .007, zz], c: ACERO })), { me: 1, r: .24, B: .005 });
    /* cubos: el que se corta y los que esperan */
    this.cubo(t3, b, t, 1); for (const c of B) if (c.k > this.k && this.bx(t, c) > -5) this.cubo(t3, c, t, 0);
    /* peine */
    const yp = this.peine(t, b), hp = H + .06; if (yp < 5.6) { const q = qEje(0, 1, 0, PI / 2), I = []; for (let i = 1; i < n; i++) I.push({ y: yp, z: zc + (i - n / 2) * (s + ju), q, s: [.010, hp, h + .05], c: ACERO }); t3.pon(t3.malla('hoja', guillotina), I, { mat: 'acero', A: [2, 60, 2], r: .2, me: 1, B: 0 }); t3.pon(cj, [{ y: yp + hp + .08, z: zc, s: [h + .12, .10, h + .10], c: ac }], { B: .05, r: .3 }); barra(t3, [0, yp + hp + .1, zc], [0, 9, zc], .10); }
    /* empujador */
    const de = .30 / this.v, back = this.cara(t, b) - 2 * h - .07, em = lerp(zc - 3.4, back, t < b.tc ? easeIO((t - b.tf + .22) / .24) : 1 - easeIO((t - b.fin - .06) / de)); if (em > zc - 3.2) { t3.pon(cj, [{ y: Yt + H / 2, z: em, s: [h * .96, H / 2 * .94, .06], c: BLANCO }], { B: .04, r: .3 }); barra(t3, [0, Yt + H / 2, em], [0, Yt + H / 2, em - 4], .09); }
    /* cuchillo */
    const L = 2.72, p = easeOut((t - b.tg - .1) / (b.tc - b.tg - .35)) * (1 - easeIn((t - b.fin - .10) / (.45 / this.v))); if (p > .01) { const a = .13 * this.filo(t, b), y = this.hoja(t, b) + (1 - p) * .9, xo = (1 - p) * 3.4, q = qMul(qEje(0, 0, 1, a), qEje(0, 1, 0, PI)), P = [-1.40 + xo + L * Math.cos(a), y + L * Math.sin(a), zE], w = (l, m) => { const u = qRot(q, [l, m, 0]); return { x: P[0] + u[0], y: P[1] + u[1], z: P[2] + u[2], q }; };
      t3.pon(t3.malla('nakiri', () => cuchillo(L, 1.02, .80, .55)), [{ ...w(0, 0), c: hex('#dfe3e8') }], { mat: 'acero', A: [2, 190, 1], r: .2, me: 1 }); t3.pon(cj, [{ ...w(-.05, .74), s: [.09, .17, .075], c: dor }], { B: .04, me: 1, r: .2 }); t3.pon(cj, [{ ...w(-.72, .74), s: [.62, .15, .10], c: hex('#b98350'), o: [this.rx, 0, 0] }], { B: .08, mat: 'madera', r: .5, rel: .5 }); }
    this.cubos(t3, g); vitrina(t3, X, -Z - .02, Z + .02, Yb, 3.4); t3.acaba(); this.letrero(g, this.M.n + ' CUBES', -770, 86);
  }
};
