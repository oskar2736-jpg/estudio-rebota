/* scenes17.js: llenar cosas con arena cortada (Relax). Una fábrica en cadena, una cascada, tarros de colores y una figura hueca en la mesa */
'use strict';

/* caja de cristal sin tapa entre ±X y z0…z1, con el suelo en y */
const vitrina = (t3, X, z0, z1, y, h) => { const [cj] = mallas(t3), w = .035, zc = (z0 + z1) / 2, l = (z1 - z0) / 2; t3.pon(cj, [[0, -l - w, X + w * 2, w], [-X - w, 0, w, l], [X + w, 0, w, l], [0, l + w, X + w * 2, w]].map(([x, z, a, b]) => ({ x, y: y + h / 2 - .02, z: zc + z, s: [a, h / 2, b], c: [.9, .97, 1] })), { mat: 'cristal', B: .02, al: .999, sin: 1, nz: 1 }); };
/* empuja una bola del montón contra una pared sin que rebote: P sitio, O sitio anterior, s el lado hacia el que no puede pasar */
const pared = (P, O, r, i, v, s, m = 1) => { const d = (v - s * r - P[i]) * s; if (d < 0) { const e = Math.max(d, -m), o = P[i] - O[i]; P[i] += e * s; O[i] = P[i] + o * .1; } };
/* lo que suena un montón que crece: reguero continuo según lo que cae */
const caen = (E, M, k = .5, r = 1, tope = .38) => { if (E.en > .02) E.cama('reguero', Math.min(tope, E.en * k), 2, 0, r); };
/* migas que saltan donde un cubo pega fuerte */
const salta = (E, k, p) => (i, v) => { E.en += E.M.r[i] * Math.min(v, 6) * k; if (v > 3.2 && E.R.chance(p)) { const M = E.M, a = E.R.r(TAU); E.G.echa(M.x[i], M.y[i] + M.r[i], M.z[i], Math.cos(a) * .3, E.R.r(.2, .9), Math.sin(a) * .1, E.R.r(.008, .018), [M.c[i * 3], M.c[i * 3 + 1], M.c[i * 3 + 2]]); } };
const DISCO = t3 => t3.malla('disco', () => Malla.torno([[0, 1], [.90, 1], [1, 0], [.90, -1], [0, -1]], 56)), ACERO = hex('#e6e9ed');

/* ===== Fábrica de dados: una cinta sin fin, un rodillo de discos y un tambor de cuchillas; la caja se llena por capas de color ===== */
SCENES.fabrica = class extends Calma {
  init() {
    this.textura(); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); this.C = C; this.fondoDe(C); this.ac = R.pick(C); const W = this.W = 3.3, n = this.n = 7, s = this.s = .1455, A = this.A = n * s; this.nx = 3; this.Pz = 8 * s; this.E0 = 2.62; this.za = -.62; this.zb = 1.42; this.vb = 1.42 * v;
    const F = this.F = 21, E = this.E0, por = F / C.length; this.fc = [...Array(F)].map((_, j) => C[Math.min(C.length - 1, Math.floor(j / por))]); this.oo = [...Array(F * 3)].map(() => [R.r(60), R.r(60), R.r(60)]); this.z0 = -3.4; this.sal = Array.from({ length: F }, () => new Int8Array(3 * n)); this.th = Array.from({ length: F * 3 * n * n }, () => R.r(s * .5)); this.Rt = 18 * s / TAU; this.Rd = .46;
    const M = this.M = new Monton(F * 3 * n * n), X1 = this.X1 = 1.84, Z0 = this.Z0 = E + .10, Z1 = this.Z1 = E + 1.55, Yb = this.Yb = -2.75; M.roz = .06; M.muro = i => { const r = M.r[i]; if (M.y[i] > -r * .5 && M.z[i] < E + .30) { const vy = M.y[i] - M.oy[i]; if (vy > .002) M.oy[i] = M.y[i] - .002; pared(M.x, M.ox, r, i, W / 2 + .05, 1); pared(M.x, M.ox, r, i, -W / 2 - .05, -1); if (M.z[i] < E) { if (M.y[i] < r) M.y[i] = r; M.y[i] = Math.min(M.y[i], r * 1.9); const o = this.vb * DT, u = M.z[i] - M.oz[i]; M.oz[i] = M.z[i] - Math.max(o, lerp(u, o, .3)); return; } } pared(M.x, M.ox, r, i, X1, 1); pared(M.x, M.ox, r, i, -X1, -1); pared(M.z, M.oz, r, i, Z1, 1); if (M.y[i] < -r) pared(M.z, M.oz, r, i, Z0, -1, .03); suelo0(M, i, Yb, 1); };
    this.G = new Migas(700, R, (x, z) => z < E ? 0 : Yb); this.en = 0; M.toc = salta(this, .030, .2); this.j0 = 0; this.S1 = new Saco(1600); this.tf = null; this.fi = (E - this.z0 + F * this.Pz) / this.vb;
  }
  /* frente de la fila j de bloques */
  zf(j, t) { return this.z0 + this.vb * t - j * this.Pz; }
  update(dt) {
    const { R, G, M, F, n, s, A, za, zb, E0: E, vb } = this, t = this.t; this.heat = Math.min(1, t / this.fi) * .6; let da = 0;
    for (let j = this.j0; j < F; j++) {
      /* cada cuchilla del tambor suena al llegar abajo */
      { const z = this.zf(j, t + .15), m = Math.floor((z - zb) / s); if (z > zb && z - A < zb && this['h' + j] !== m) { this['h' + j] = m; const f = this.sx === 'N'; this.so('rebana', (m ? (f ? .72 : m & 1 ? .98 : .62) : .48) + .12 * R.n(), 0, f ? .84 + .22 * R.n() : 1 + .12 * R.n(), f ? .07 : .02, .13); } }
      const z = this.zf(j, t); if (z < za - .5) break; if (z > za && z - A < za) da = 1;
      if (z > zb && z - A < zb) { const m = Math.floor((z - zb) / s); if (m !== this['m' + j]) { this['m' + j] = m; for (let k = 0; k < 4; k++) G.echa(R.r(-1.6, 1.6), s + .01, zb + .03, R.r(-.3, .3), R.r(.3, 1), R.r(.3, 1.2), R.r(.007, .016), this.fc[j]); } }
      if (z > E - s) { let q = 0; for (let a = 0; a < 3 * n; a++) { while (this.sal[j][a] < n) { const m = this.sal[j][a], w = (j * 3 * n + a) * n + m, c = z - (m + .5) * s; if (c < E - .02 + this.th[w]) break; const i = Math.floor(a / n), h = s / 2 * .985, o = this.oo[j * 3 + i]; M.mete((i - 1) * 1.1 + (a % n - (n - 1) / 2) * s, s / 2, c, s * .485, R.r(-.10, .10), 0, vb * .9 + R.r(-.15, .15), [h, h, h], [o[0] + (a % n + .5) * s, o[1] + s / 2, o[2] - (m + .5) * s], this.fc[j]); this.sal[j][a]++; } q += this.sal[j][a]; } if (q === 3 * n * n && j === this.j0) this.j0++; }
    }
    const an = this.j0 < F; if (an) { const q = this.zf(this.j0, t) > za; this.cama('roce', q ? .12 + .10 * da : .10, 2, 0, 1); } if (da) { this.mg = (this.mg || 0) + dt * 70; while (this.mg > 1) { this.mg--; G.echa(R.r(-1.6, 1.6), s + .01, za + .02, R.r(-.3, .3), R.r(.3, 1), R.r(-.4, .4), R.r(.007, .015), this.fc[Math.min(F - 1, this.j0 + 2)]); } }
    this.en *= Math.exp(-dt * 7); M.paso(dt); G.paso(dt); caen(this, M, .5, 1, .22); if (M.golpes > 1.2 && t > (this.ug || 0) + .11 + .09 * R.n()) { this.ug = t; this.suena('pof', clamp(M.golpes / 12, .10, .32), clamp(M.gx / 2, -.5, .5), .86 + R.r(.25)); }
    if (this.j0 >= F && !this.tf) this.tf = t; if (this.tf && t > this.tf + 1.5) this.acaba(2.6);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { W, n, s, A, E0: E, za, zb, S1, M, X1, Z0, Z1, Yb, Rt, Rd, F } = this, z1 = this.tf ? smooth(-.1, 2.4, t - this.tf) : 0, an = .22 + .05 * Math.sin(t * .22) + z1 * .12, el = .80 - z1 * .16, DD = 18.7 - z1 * 3.6, cy = lerp(-.55, -1.35, z1), cz = lerp(1.35, 2.7, z1); this.cam(g); const [cj, c1] = mallas(t3), d = this.vb * t, bl = mixL(this.F0.bg0, [1, 1, 1], .35);
    t3.empieza({ ...this.F0, ojo: [-.26 + Math.sin(an) * Math.cos(el) * DD, cy + Math.sin(el) * DD, cz + Math.cos(an) * Math.cos(el) * DD], centro: [-.26, cy, cz], campo: 26, R: 6, C: [0, -.8, 1.2], luz: [.50, .80, .42], ao: 1.0, blando: 1.1 }); mesaFondo(t3, this.F0, Yb - .30);
    /* cinta de listones, barandillas y pie */
    const p = .30, I = [], nl = 34; for (let i = 0; i < nl; i++) I.push({ y: -.05, z: E - .12 - mod(i * p - Math.min(d, this.vb * (this.tf || 1e9)), nl * p), s: [W / 2 + .06, .05, p / 2 - .012], c: hex('#54575f') }); t3.pon(cj, I, { B: .02, r: .62 }); t3.pon(cj, [{ y: -.22, z: -3.7, s: [W / 2 + .06, .11, E + 3.64], c: hex('#2c2d33') }], { B: .05, r: .7 }); t3.pon(cj, [-1, 1].map(k => ({ x: k * (W / 2 + .16), y: -.06, z: -3.7, s: [.08, .17, E + 3.72], c: BLANCO })), { B: .05, r: .3 }); t3.pon(cj, [{ y: (Yb - .3 - .3) / 2, z: -.3, s: [W / 2 - .2, (-.3 - Yb + .3) / 2, 1.9], c: bl }], { B: .08, r: .5 }); t3.pon(cj, [{ y: Yb - .15, z: (Z0 + Z1) / 2, s: [X1 + .18, .13, (Z1 - Z0) / 2 + .18], c: hex('#d9ad78') }], { B: .06, mat: 'madera', r: .5, rel: .5 });
    /* bloques: enteros, en tiras tras los discos y en dados tras el tambor */
    S1.n = 0; const h = s / 2, hs = h * .985; for (let j = this.j0; j < F; j++) {
      const z = this.zf(j, t); if (z < -7.5) break; const a = clamp(za, z - A, z), b = clamp(zb, z - A, z); for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 1.1, o = this.oo[j * 3 + i], c = this.fc[j]; if (a > z - A + .004) S1.mete(x, h, (z - A + a) / 2, A / 2 * .992, hs, (a - z + A) / 2, c, o[0] + A / 2, o[1] + h, o[2] + (a - z - A) / 2);
        for (let q = 0; q < n; q++) { const X = x + (q - (n - 1) / 2) * s, ox = o[0] + (q + .5) * s; if (b > a + .004) S1.mete(X, h, (a + b) / 2, hs, hs, (b - a) / 2, c, ox, o[1] + h, o[2] + (a + b) / 2 - z); if (z > zb) for (let m = this.sal[j][i * n + q]; m < n; m++) { const zz = z - m * s; if (zz <= zb + .004) break; const z2 = Math.max(zb, zz - s), l = (zz - z2) / 2; S1.mete(X, h, (zz + z2) / 2, hs, hs, l * .985, c, ox, o[1] + h, o[2] + (zz + z2) / 2 - z); } }
      }
    } const ar = { ...this.mate(ARENA1), B: .0145 }; t3.lote(c1, S1, 0, S1.n, 1, ar); t3.lote(c1, M, 0, M.n, g.a, ar); this.G.pinta(t3);
    /* rodillo de discos y tambor de cuchillas, cada uno con su puente */
    const ej = qEje(0, 0, 1, PI / 2), D = []; for (let i = 0; i < 3; i++) for (let q = 1; q < n; q++) D.push({ x: (i - 1) * 1.1 + (q - n / 2) * s, y: Rd, z: za, q: ej, s: [Rd, .008, Rd], c: ACERO }); t3.pon(DISCO(t3), D, { me: 1, r: .20 });
    const N = 18, r0 = .20, K = [], gi = -(d - (zb - this.z0)) / Rt; for (let k = 0; k < N; k++) { const a = gi + k * TAU / N, m = (r0 + Rt) / 2; K.push({ y: Rt - Math.cos(a) * m, z: zb - Math.sin(a) * m, q: qEje(1, 0, 0, a), s: [W / 2 + .02, (Rt - r0) / 2, .007], c: ACERO }); } t3.pon(c1, K, { me: 1, r: .20, B: .005 }); t3.pon(vastago(t3), [{ y: Rt, z: zb, q: ej, s: [3.6, W / 2 + .02, 3.6], c: PLATA }], { me: 1, r: .22 });
    for (const [z, y] of [[za, Rd], [zb, Rt]]) { t3.pon(vastago(t3), [{ y, z, q: ej, s: [1.1, W / 2 + .30, 1.1], c: PLATA }], { me: 1, r: .16 }); t3.pon(cj, [...[-1, 1].map(k => ({ x: k * (W / 2 + .27), y: y * .5 + .16, z, s: [.055, y * .5 + .30, .13], c: BLANCO })), { y: Rd * 2 + .16, z, s: [W / 2 + .33, .075, .12], c: this.ac }], { B: .045, r: .28 }); }
    vitrina(t3, X1, Z0, Z1, Yb, 1.98); t3.acaba(); this.letrero(g, M.n + ' CUBES', -735, 104);
  }
};

/* ===== Cascada de cubos: una barra se corta sin parar y los cubitos bajan por rampas en zigzag hasta llenar la caja ===== */
SCENES.cascada = class extends Calma {
  init() {
    this.textura(); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); this.C = C; this.fondoDe(C); this.ac = R.pick(C); this.rx = R.r(60); const s = this.s = .15, ny = this.ny = 4, nz = this.nz = 10, NB = this.NB = 92, T = this.T = .195 / v; this.Yt = 2.55; this.X0 = -.98; this.xr = this.X0 - .42; this.t0 = 1.0 / v; this.Lb = NB / C.length;
    const Zm = this.Zm = .80, r0 = s * .485, M = this.M = new Monton(NB * ny * nz), Yb = this.Yb = -3.55, XL = this.XL = 1.66, Yc = this.Yc = -1.42; M.roz = .05;
    /* rampas de arriba abajo: [x, y] alto y bajo */
    this.ra = [[-1.42, 2.02, .98, 1.06], [1.82, .78, -.98, -.34], [-1.82, -.52, -.56, -1.12]].map(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b), u = [(c - a) / l, (d - b) / l], q = u[0] > 0 ? 1 : -1; return { a, b, c, d, l, u, n: [-u[1] * q, u[0] * q], q }; });
    M.muro = i => { const r = M.r[i], x = M.x, y = M.y, ox = M.ox, oy = M.oy; if (y[i] > .2) { if (y[i] - oy[i] > .0016) oy[i] = y[i] - .0016; const vx = x[i] - ox[i], m = y[i] > 1.6 ? .014 : .024; if (Math.abs(vx) > m) ox[i] = x[i] - Math.sign(vx) * m; } pared(M.z, M.oz, r, i, Zm, 1); pared(M.z, M.oz, r, i, -Zm, -1); if (y[i] < Yc) { pared(x, ox, r, i, XL, 1, .05); pared(x, ox, r, i, -XL, -1, .05); return suelo0(M, i, Yb, 1); } pared(x, ox, r, i, 1.92, 1); pared(x, ox, r, i, y[i] > 2.1 ? this.X0 : -1.92, -1);
      for (const k of this.ra) { const X = x[i] - k.a, Y = y[i] - k.b, w = X * k.u[0] + Y * k.u[1]; if (w < -.05 || w > k.l + .02) continue; const d = X * k.n[0] + Y * k.n[1]; if (d >= r || d < -.30) continue; const vx = x[i] - ox[i], vy = y[i] - oy[i], vn = vx * k.n[0] + vy * k.n[1], e = r - d; x[i] += k.n[0] * e; y[i] += k.n[1] * e; if (vn < -.005) { const q = -vn / DT; if (q > M.im[i]) M.im[i] = q; } const f = .9975; ox[i] = x[i] - (vx - k.n[0] * vn * 1.05) * f; oy[i] = y[i] - (vy - k.n[1] * vn * 1.05) * f; M.oz[i] += (M.z[i] - M.oz[i]) * .01; } };
    this.G = new Migas(600, R, (x, z) => Yb); this.en = 0; M.toc = salta(this, .026, .12); this.k = this.ks = 0; this.tf = this.t0 + NB * T;
  }
  color(k) { const C = this.C; return C[clamp(Math.floor(k / this.Lb), 0, C.length - 1)]; }
  /* cuánto ha avanzado la barra (en rodajas) y altura del filo, de 0 a 1 */
  av(t) { const u = (t - this.t0) / this.T; if (u < -1) return -Math.pow(-1 - u, 1) * .9 * (1 - .0) + 0; const k = Math.min(this.NB, Math.floor(u) + 1), f = u - Math.floor(u); return k > this.NB - 1 && u >= this.NB ? this.NB : k + (k < this.NB ? smooth(.26, .84, f) : 0); }
  filo(t) { const u = (t - this.t0) / this.T; if (u < -1) return 1; if (u > this.NB - .5) return easeOut((u - this.NB + 1) / 2.4); const f = u - Math.floor(u); return 1 - Math.pow(Math.abs(2 * f - 1), 2.2); }
  update(dt) {
    const { R, G, M, s, ny, nz, X0, Yt, T } = this, t = this.t; this.heat = Math.min(1, t / this.tf) * .6;
    if (t < this.tf) { const w = (this.av(t) - this.av(t - dt)) / dt * T; if (w > .02) this.cama('roce', t < this.t0 - T ? .16 : Math.min(.22, .12 * w), 2, -.25, 1); }      // roza cuando la barra avanza, calla cuando baja la hoja
    while (this.k < this.NB && t >= this.t0 + this.k * T - .006) { const k = this.k++, c = this.color(k), h = s / 2 * .985; this.tc = t; for (let b = 0; b < ny; b++) for (let a = 0; a < nz; a++) { const y = Yt + (b + .5) * s, z = (a - (nz - 1) / 2) * s; M.mete(X0 + s / 2 + .012, y, z, s * .485, .25 + .5 * b / ny + R.r(-.1, .15), -.4 - .4 * R.n(), z * .08 + R.r(-.06, .06), [h, h, h], [this.rx - (k + .5) * s, y, z], c); } for (let a = 0; a < 3; a++) G.echa(X0 + .02, Yt + R.r(ny * s), R.r(-.7, .7), R.r(.1, .7), R.r(-1, 0), 0, R.r(.008, .018), c); }
    while (this.ks < this.NB && t >= this.t0 + this.ks * T - .15) { const c = this.t0 + this.ks++ * T - .035; this.so('rebana', .74 + .14 * R.n(), -.2, .96 + .12 * R.n(), .04, Math.max(0, c - t)); }
    this.en *= Math.exp(-dt * 7); M.paso(dt); G.paso(dt); caen(this, M, .5, 1, .24);
    if (t > this.tf + 3.4) this.acaba(2.8);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, ny, nz, X0, xr, Yt, Yb, Yc, XL, Zm, M } = this, z1 = smooth(1.8, 4.6, t - this.tf), an = .36 + .05 * Math.sin(t * .22) - z1 * .10, el = .20 + z1 * .16, DD = 20.6 - z1 * 6.4, cy = lerp(.12, -1.9, z1); this.cam(g); const [cj, c1] = mallas(t3), H = ny * s, Z = nz * s / 2, dor = METAL.oro[0];
    t3.empieza({ ...this.F0, ojo: [Math.sin(an) * Math.cos(el) * DD, cy + Math.sin(el) * DD, Math.cos(an) * Math.cos(el) * DD], centro: [lerp(-.10, 0, z1), cy, 0], campo: 26, R: 6.4, C: [0, -.4, 0], luz: [.42, .80, .58], ao: 1.0, blando: 1.2 }); mesaFondo(t3, this.F0, Yb - .32);
    t3.pon(cj, [{ y: Yb - .16, s: [XL + .2, .14, Zm + .2], c: hex('#d9ad78') }], { B: .06, mat: 'madera', r: .5, rel: .5 });
    /* respaldo con dos columnas y rampas de madera con cantos de color */
    t3.pon(cj, [-1, 1].map(k => ({ x: k * 2.04, y: .55, z: -Zm - .10, s: [.08, 4.1, .08], c: PLATA })), { B: .05, me: 1, r: .18 }); for (const k of this.ra) { const a = Math.atan2(k.d - k.b, k.c - k.a), q = qEje(0, 0, 1, k.q > 0 ? a : a + PI), mx = (k.a + k.c) / 2 - k.n[0] * .05, my = (k.b + k.d) / 2 - k.n[1] * .05; t3.pon(cj, [{ x: mx, y: my, q, s: [k.l / 2, .05, Zm + .02], c: hex('#e4bd8b'), o: [this.rx + k.a, 0, 0] }], { B: .03, mat: 'madera', r: .5, rel: .4 }); t3.pon(cj, [-1, 1].map(e => ({ x: mx + k.n[0] * .05, y: my + k.n[1] * .05, z: e * (Zm + .07), q, s: [k.l / 2 + .03, .13, .04], c: this.ac })), { B: .03, r: .3 }); const w = k.q * -1; t3.pon(cj, [{ x: w * 1.97, y: k.b + .06, z: 0, s: [.05, .34, Zm + .1], c: BLANCO }], { B: .04, r: .32 }); }
    /* mesa de la barra, barra, reja y rodaja que asoma */
    t3.pon(cj, [{ x: X0 - 3.03, y: Yt - .16, s: [3, .15, Zm + .12], c: BLANCO }, ...[-1, 1].map(k => ({ x: X0 - 3.3, y: Yt + .03, z: k * (Zm + .07), s: [2.9, .09, .05], c: this.ac }))], { B: .05, r: .34 });
    const x = this.av(t), C = this.C, ar = this.mate(ARENA1), B = [], J = [], ini = X0 + x * s; C.forEach((c, i) => { const a = ini - (i === C.length - 1 ? this.NB + 40 : (i + 1) * this.Lb) * s, b = Math.min(ini - i * this.Lb * s, X0), b1 = Math.min(b, xr); if (a < b1 - .003 && b1 > -7) { const a1 = Math.max(a, -7.2); B.push({ x: (a1 + b1) / 2, y: Yt + H / 2, s: [(b1 - a1) / 2, H / 2 * .995, Z * .995], c, o: [this.rx + (a1 + b1) / 2 - ini, Yt + H / 2, 0] }); } const a2 = Math.max(a, xr); if (b > a2 + .003) for (let p = 0; p < ny; p++) for (let q = 0; q < nz; q++) { const y = Yt + (p + .5) * s, z = (q - (nz - 1) / 2) * s; J.push({ x: (a2 + b) / 2, y, z, s: [(b - a2) / 2, s / 2 * .972, s / 2 * .972], c, o: [this.rx + (a2 + b) / 2 - ini, y, z] }); } }); t3.pon(cj, B, { ...ar, B: .03 }); t3.pon(c1, J, { ...ar, B: .013 });
    t3.lote(c1, M, 0, M.n, g.a, { ...ar, B: .015 }); this.G.pinta(t3); const f = .06, l = []; for (const q of [-1, 1]) l.push({ x: xr, y: Yt + H / 2 + .02, z: q * (Z + f), s: [.07, H / 2 + f, f], c: dor }); l.push({ x: xr, y: Yt + H + f, s: [.07, f, Z + f * 2], c: dor }); t3.pon(cj, l, { B: .025, me: 1, r: .2 }); const m = []; for (let i = 1; i < nz; i++) m.push({ x: xr, y: Yt + H / 2, z: i * s - Z, s: [.05, H / 2, .008], c: ACERO }); for (let i = 1; i < ny; i++) m.push({ x: xr, y: Yt + i * s, s: [.05, .008, Z], c: ACERO }); t3.pon(c1, m, { me: 1, r: .24, B: .006 });
    marcoHoja(t3, X0 + .012, Yt - .05 + this.filo(t) * (H + .16), Yt + 2.0, Zm + .30, this.ac, Yt - .3);
    vitrina(t3, XL, -Zm - .02, Zm + .02, Yb, 1.80); t3.acaba(); this.letrero(g, M.n + ' CUBES', -735, 100);
  }
};

/* ===== Tarros de colores: tres golpes de cuchillas hacen dados un bloque, se abre la trampilla y caen por un embudo al tarro de su color ===== */
SCENES.tarros = class extends Calma {
  init() {
    this.textura(); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); const NJ = this.NJ = 6, n = this.n = 9, s = this.s = .12; this.C = [...Array(NJ)].map((_, i) => C[i % C.length]); this.fondoDe(C); this.ac = R.pick(C); this.rx = R.r(60); this.Rc = 1.58; this.Rj = .60; this.Yb = -2.86; this.hj = 1.14; this.ye = [-1.56, -.34]; this.re = [.47, .88]; this.T = 3.3 / v; this.t0 = .35; this.gi = R.sign();
    const { Rj, Yb, hj, ye, re } = this, kk = (re[1] - re[0]) / (ye[1] - ye[0]), co = 1 / Math.hypot(1, kk), si = kk * co;
    this.J = this.C.map(() => { const M = new Monton(n * n * n); M.roz = .05; M.muro = i => { const r = M.r[i], x = M.x[i], y = M.y[i], z = M.z[i], d = Math.hypot(x, z) || 1e-6; let e, nr = -1, ny = 0;
      if (y > ye[0] && y < ye[1]) { e = r - (lerp(re[0], re[1], (y - ye[0]) / (ye[1] - ye[0])) - d) * co; nr = -co; ny = si; } else e = d + r - (y >= ye[1] ? re[1] : y > Yb + hj ? re[0] : Rj);
      if (e > 0) { const ux = x / d * nr, uz = z / d * nr, vx = x - M.ox[i], vy = y - M.oy[i], vz = z - M.oz[i], vn = Math.min(0, vx * ux + vy * ny + vz * uz); M.x[i] += ux * e; M.y[i] += ny * e; M.z[i] += uz * e; M.ox[i] = M.x[i] - (vx - ux * vn) * .998; M.oy[i] = M.y[i] - (vy - ny * vn) * .998; M.oz[i] = M.z[i] - (vz - uz * vn) * .998; if (-vn / DT > M.im[i]) M.im[i] = -vn / DT; } suelo0(M, i, Yb, 1); }; M.toc = (i, w) => { this.en += M.r[i] * Math.min(w, 6) * .05; }; return M; });
    this.en = 0; this.G = new Migas(500, R, (x, z) => Yb); this.k = 0; this.ev = [...Array(NJ)].map(() => 0); this.fi = this.t0 + NJ * this.T;
    this.giro = { M: null, a: 0, vuelca(a, k, i0, m, al) { this.M.vuelca(a, k, i0, m, al); const c = Math.cos(this.a), w = Math.sin(this.a), c2 = Math.cos(this.a / 2), w2 = Math.sin(this.a / 2), Rc = this.Rc; for (let i = 0; i < m; i++, k += 20) { const X = a[k], Z = a[k + 2] + Rc, x = a[k + 4], y = a[k + 5], z = a[k + 6], q = a[k + 7]; a[k] = X * c + Z * w; a[k + 2] = Z * c - X * w; a[k + 4] = c2 * x + w2 * z; a[k + 5] = c2 * y + w2 * q; a[k + 6] = c2 * z - w2 * x; a[k + 7] = c2 * q - w2 * y; } }, Rc: this.Rc };
  }
  /* reloj de la vuelta: bloque que toca y segundos dentro de ella (a rapidez 1) */
  hora(t) { const k = clamp(Math.floor((t - this.t0) / this.T), 0, this.NJ - 1); return [k, (t - this.t0 - k * this.T) * this.v]; }
  /* cuánto bajan las cuchillas de arriba, cuánto entran las del lado y cuánto se abre la trampilla */
  reja(u) { return u < .55 ? 0 : u < .95 ? suave3((u - .55) / .40, .25) : 1 - suave3((u - 1.0) / .34, .3); }
  lado(u) { return u < 1.22 ? 0 : u < 1.64 ? suave3((u - 1.22) / .42, .25) : 1 - suave3((u - 1.68) / .30, .3); }
  tapa(u) { return u < 1.98 ? 0 : u < 3 ? easeOut((u - 1.98) / .16) : 1 - easeOut((u - 3.05) / .2); }
  fila(t) { const [k, u] = this.hora(t); return t < this.t0 ? -1 + smooth(-.9, this.t0 + .3, t) * .55 : k - 1 + (k ? smooth(0, .46, u) : lerp(.55, 1, smooth(-.35, .4, u))); }
  mesa(t) { const [k, u] = this.hora(t), a = TAU / this.NJ; if (t > this.fi) { const w = t - this.fi - .35; return (this.NJ - 1) * a + (w > 0 ? w * .55 * smooth(0, 1.1, w) : 0); } return (k ? k - 1 + smooth(.40, 1.12, u) : 0) * a; }
  update(dt) {
    const { R, G, n, s, J, v } = this, t = this.t, [k, u] = this.hora(t), M = J[k], c = this.C[k], S = s * n; this.heat = Math.min(1, t / this.fi) * .6;
    if (t < this.fi && t > this.t0) { const f = (i, w) => { if (this.ev[k] === i && u > w) { this.ev[k]++; return 1; } };
      if (f(0, .56)) this.so('rebana', .8, -.1, .95, .20 / v, (.70 - u) / v); if (f(1, 1.30)) this.so('rebana', .8, .15, 1.08, .16 / v, (1.44 - u) / v); if (u > .655 && u < .95 || u > 1.40 && u < 1.64) this.cama('roce', .42, 2, u < 1 ? -.1 : .15, 1);
      if (f(2, 1.98)) { this.so('derrumbe', .7, 0, 1.1, 0, .12); const h = s / 2 * .985; for (let j = 0; j < n; j++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const X = (a - (n - 1) / 2) * s, Z = (b - (n - 1) / 2) * s, y = (j + .5) * s; M.mete(X, y, Z, s * .485, R.r(-.05, .05), -.05 - .25 * (1 - j / n), R.r(-.05, .05), [h, h, h], [this.rx + k * 3 + X, y, Z], c); } }
      const g = this.reja(u), l = this.lado(u); if (g > .05 && u < 1 || l > .05 && u < 1.66) { this.mg = (this.mg || 0) + dt * 90; while (this.mg > 1) { this.mg--; const a = R.r(-.54, .54), b = R.r(-.54, .54); u < 1 ? G.echa(a, S + .02, this.Rc + b, R.r(-.4, .4), R.r(.2, .9), R.r(-.4, .4), R.r(.007, .015), c) : G.echa(.56, R.r(.1, S), this.Rc + b, R.r(.2, .8), R.r(-.2, .5), R.r(-.2, .2), R.r(.007, .015), c); } }
      if (u < .46 && k) this.cama('roce', .30, 2, -.35, .95); }
    { const a = this.mesa(t), d = a - (this.ma || 0); this.ma = a; if (d) { const w = Math.cos(d), q = Math.sin(d); for (let i = 0; i < G.n; i++) if (G.q[i]) { const x = G.x[i], z = G.z[i]; G.x[i] = x * w - z * q; G.z[i] = z * w + x * q; } } } this.en *= Math.exp(-dt * 7); M.paso(dt); if (k && u < 1.6) J[k - 1].paso(dt); G.paso(dt); caen(this, M, 1.0, 1.05, .62); if (t > this.fi + 1.9) this.acaba(2.6);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { NJ, n, s, Rc, Rj, Yb, hj, ye, re, J, C, giro } = this, [k, u] = this.hora(t), S = n * s, zf = smooth(.15, 2.2, t - this.fi), an = .30 + .05 * Math.sin(t * .22) - zf * .3, el = .34 + zf * .22, DD = 19.2 - zf * 1.2, cy = lerp(-.12, -2.1, zf), cz = lerp(.75, .1, zf); this.cam(g); const [cj, c1] = mallas(t3), dor = METAL.oro[0], A0 = this.mesa(t);
    t3.empieza({ ...this.F0, ojo: [Math.sin(an) * Math.cos(el) * DD, cy + Math.sin(el) * DD, cz + Math.cos(an) * Math.cos(el) * DD], centro: [0, cy, cz], campo: 26, R: 6, C: [0, -.8, .4], luz: [.46, .80, .52], ao: 1.0, blando: 1.1 }); mesaFondo(t3, this.F0, Yb - .42);
    /* plato giratorio con los tarros */
    t3.pon(t3.malla('plato', () => Malla.torno([[0, 0, 1], [2.40, 0], [2.44, -.04], [2.44, -.16], [2.40, -.20], [0, -.20, 1]], 96)), [{ y: Yb - .05, q: qEje(0, 1, 0, A0), c: hex('#d9ad78'), o: [this.rx, 0, 0] }], { mat: 'madera', r: .5, rel: .5 }); t3.pon(t3.malla('peana', () => Malla.torno([[0, 0, 1], [1.1, 0], [1.3, -.3], [0, -.3, 1]], 64)), [{ y: Yb - .22, c: BLANCO }], { r: .4 });
    const ar = { ...this.mate(ARENA1), B: .0125 }, V = [], T = []; for (let i = 0; i < NJ; i++) { const a = i * TAU / NJ - A0, x = Math.sin(a) * Rc, z = Math.cos(a) * Rc; T.push({ x, y: Yb - .025, z, c: [.86, .94, .97] }); V.push({ x, y: Yb, z, c: [.90, .97, 1] }); if (J[i].n) { giro.M = J[i]; giro.a = a; t3.lote(c1, giro, 0, J[i].n, i === k || i === k - 1 ? g.a : 1, ar); } } t3.pon(t3.malla('culo', () => Malla.torno([[0, .024, 1], [.61, .024], [.63, 0], [.61, -.024], [0, -.024, 1]], 64)), T, { r: .12 });
    this.G.pinta(t3);
    /* máquina: se va hacia arriba al acabar */
    const up = easeIn(clamp((t - this.fi) / 1.15)) * 8; if (up < 7.9) {
      const Y = up, S0 = this.S0 || (this.S0 = new Saco(1400)); S0.n = 0; const f = this.fila(t), h = s / 2, hs = h * .985, gr = this.reja(u), la = this.lado(u), hecho = t > this.t0, c0 = u > 1 || gr >= 1, l0 = u > 1.65;
      /* bloques en la cola; el de delante, en columnas y luego en dados */
      for (let i = Math.max(0, k); i < NJ; i++) { if (i === k && hecho && u > 1.98) continue; const X = (f - i) * 1.42, c = C[i], q = this.rx + i * 3; if (X < -9) break; const cor = i === k && hecho ? (c0 ? 0 : S * (1 - gr)) : S; if (cor >= S - .002) { S0.mete(X, S / 2 + Y, Rc, S / 2, S / 2, S / 2, c, q, S / 2, 0); continue; } if (cor > .004) S0.mete(X, cor / 2 + Y, Rc, S / 2, cor / 2, S / 2, c, q, cor / 2, 0); const xc = l0 ? -S / 2 : Math.min(S / 2, 1.28 - la * 1.84); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = (a - (n - 1) / 2) * s, z = (b - (n - 1) / 2) * s; if (u > 1.2 && x > xc) for (let j = 0; j < n; j++) S0.mete(X + x, (j + .5) * s + Y, Rc + z, hs, hs, hs, c, q + x, (j + .5) * s, z); else S0.mete(X + x, (cor + S) / 2 + Y, Rc + z, hs, (S - cor) / 2, hs, c, q + x, (cor + S) / 2, z); } }
      t3.lote(c1, S0, 0, S0.n, 1, ar); const P = (x, y, z, a, b, d, c = BLANCO) => ({ x, y: y + Y, z: Rc + z, s: [a, b, d], c }), o = this.tapa(u) * .60 * (hecho ? 1 : 0);
      t3.pon(cj, [P(0, -.03, .29 + o, .575, .022, .288, PLATA), P(0, -.03, -.29 - o, .575, .022, .288, PLATA)], { B: .015, me: 1, r: .25 }); t3.pon(cj, [P(-5.66, -.10, 0, 5, .09, .70), P(.68, -.10, 0, .10, .09, .78), P(0, -.15, .70, .78, .07, .08), P(0, -.15, -.70, .78, .07, .08)], { B: .04, r: .32 }); t3.pon(cj, [P(-5.70, .06, .63, 4.95, .08, .05, this.ac), P(-5.70, .06, -.63, 4.95, .08, .05, this.ac), P(0, 2.98, 0, .92, .10, .84, this.ac)], { B: .045, r: .3 });
      t3.pon(cj, [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => P(a * .78, 1.42, b * .74, .05, 1.52, .05, PLATA)), { B: .04, me: 1, r: .16 });
      /* cuchillas de arriba (dos direcciones) y del lado */
      const y1 = 1.32 - gr * 1.30, H = [], L = []; for (let i = 1; i < n; i++) { const p = i * s - S / 2; H.push(P(p, y1 + S / 2 + .04, 0, .006, S / 2 + .05, S / 2 + .02, ACERO), P(0, y1 + S / 2 + .04, p, S / 2 + .02, S / 2 + .05, .006, ACERO)); } const x1 = .10 + 1.22 - la * 1.84; for (let i = 1; i < n; i++) L.push(P(x1 + .56, i * s, 0, S / 2 + .06, .006, S / 2 + .02, ACERO)); t3.pon(c1, [...H, ...L], { me: 1, r: .20, B: .004 });
      t3.pon(cj, [P(0, y1 + S + .15, 0, S / 2 + .09, .07, S / 2 + .09, this.ac), P(x1 + 1.20, S / 2, 0, .07, S / 2 + .06, S / 2 + .07, this.ac)], { B: .04, r: .3 }); t3.pon(vastago(t3), [{ x: 0, y: (y1 + S + 2.98) / 2 + .05 + Y, z: Rc, s: [1.3, Math.max(.02, (2.98 - y1 - S) / 2), 1.3], c: PLATA }, { x: x1 + 1.24 + 2, y: S / 2 + Y, z: Rc, q: qEje(0, 0, 1, PI / 2), s: [1.3, 2, 1.3], c: PLATA }], { me: 1, r: .14, sinU: 1 });
      /* embudo de cristal con aro dorado */
      t3.pon(t3.malla('aro', () => Malla.torno([[re[1] + .03, ye[1] + .03], [re[1] + .03, ye[1] - .03], [re[1], ye[1] - .03], [re[1], ye[1] + .03], [re[1] + .03, ye[1] + .03]].map(p => [p[0], p[1], 1]), 72)), [{ y: Y, z: Rc, c: dor }], { me: 1, r: .18 }); t3.pon(t3.malla('emb', () => Malla.torno([[re[1] + .01, ye[1]], [re[0] + .01, ye[0]], [re[0] + .01, ye[0] - .12]], 72)), [{ y: Y, z: Rc, c: [.90, .97, 1] }], { mat: 'cristal', al: .999, sin: 1, nz: 1 });
    }
    t3.pon(t3.malla('tarro', () => Malla.torno([[Rj + .022, hj], [Rj + .022, 0]], 72)), V, { mat: 'cristal', al: .999, sin: 1, nz: 1 }); t3.pon(t3.malla('boca', () => Malla.torno([...Array(9)].map((_, i) => [Rj + .022 + .022 * Math.cos(i * TAU / 8), hj + .022 * Math.sin(-i * TAU / 8)]), 64)), V, { r: .08, al: .55, sin: 1 });
    t3.acaba(); this.letrero(g, J.reduce((a, M) => a + M.n, 0) + ' CUBES', -735, 104);
  }
};

/* ===== Torre de cristal: cuatro barras y cuatro cuchillas por turnos; los dados caen dentro y la torre sube a rayas ===== */
SCENES.torre = class extends Calma {
  init() {
    this.textura(); const { R } = this, v = this.v = this.o('v', () => 1); let C = this.tinta(4); if (R.chance(.5)) C = C.slice().reverse(); this.C = C; this.fondoDe(C); this.ac = R.pick(C); this.rx = R.r(60); const s = this.s = .15, ny = this.ny = 3, nz = this.nz = 10, NB = this.NB = 38, T = this.T = .50 / v; this.Yt = 1.62; this.X0 = .90; this.xr = 1.34; this.t0 = 1.0 / v; this.A = .86; this.Yb = -3.25; this.hc = 4.28; this.Lb = NB / (C.length * 2); this.gi = R.sign();
    const M = this.M = new Monton(NB * 4 * ny * nz), { A, Yb, X0, Yt } = this; M.roz = .06; M.muro = i => { const r = M.r[i], a = M.y[i] > Yt - .1 ? X0 + .02 : A; if (M.y[i] > 0 && M.y[i] - M.oy[i] > .0016) M.oy[i] = M.y[i] - .0016; pared(M.x, M.ox, r, i, a, 1); pared(M.x, M.ox, r, i, -a, -1); pared(M.z, M.oz, r, i, a, 1); pared(M.z, M.oz, r, i, -a, -1); suelo0(M, i, Yb, 1); };
    this.G = new Migas(600, R, (x, z) => Yb); this.en = 0; M.toc = salta(this, .024, .08); this.k = [0, 0, 0, 0]; this.ks = 0; this.tf = this.t0 + (NB - .5) * T; this.dir = [[-1, 0], [1, 0], [0, -1], [0, 1]]; this.des = [0, 0, .5, .5];
  }
  color(k) { return this.C[Math.floor(clamp(k, 0, this.NB - 1) / this.Lb) % this.C.length]; }
  /* avance de la barra b (en rodajas) y altura de su cuchilla */
  av(t, b) { const u = (t - this.t0) / this.T - this.des[b]; if (u < -1) return (u + 1) * .7; const k = Math.min(this.NB, Math.floor(u) + 1), f = u - Math.floor(u); return k + (k < this.NB ? smooth(.34, .84, f) : 0); }
  filo(t, b) { const u = (t - this.t0) / this.T - this.des[b]; if (u < -.5) return 1; if (u > this.NB - .5) return 1; const f = u - Math.floor(u), q = Math.min(f, 1 - f); return smooth(0, .30, q); }
  update(dt) {
    const { R, G, M, s, ny, nz, X0, Yt, T } = this, t = this.t; this.heat = Math.min(1, t / this.tf) * .6; if (t < this.tf) { const w = (this.av(t, 0) - this.av(t - dt, 0) + this.av(t, 2) - this.av(t - dt, 2)) / dt * T; if (w > .02) this.cama('roce', t < this.t0 - T ? .14 : Math.min(.20, .10 * w), 2, 0, 1); }
    for (let b = 0; b < 4; b++) while (this.k[b] < this.NB && t >= this.t0 + (this.k[b] + this.des[b]) * T - .006) { const k = this.k[b]++, c = this.color(k), h = s / 2 * .985, [dx, dz] = this.dir[b]; for (let i = 0; i < ny; i++) for (let a = 0; a < nz; a++) { const y = Yt + (i + .5) * s, w = (a - (nz - 1) / 2) * s, q = X0 - s / 2 - .012, vi = .35 + R.r(.75); M.mete(dx * q + dz * w, y, dz * q + dx * w, s * .485, -dx * vi + dz * R.r(-.1, .1), -.3 - .5 * R.n(), -dz * vi + dx * R.r(-.1, .1), [h, h, h], dx ? [this.rx - (k + .5) * s, y, w] : [w, y, this.rx - (k + .5) * s], c); } for (let a = 0; a < 3; a++) { const w = R.r(-.7, .7), q = X0 - .02; G.echa(dx * q + dz * w, Yt + R.r(ny * s), dz * q + dx * w, -dx * R.r(.1, .6), R.r(-1, 0), -dz * R.r(.1, .6), R.r(.008, .016), c); } }
    /* las cuchillas cortan de dos en dos, cada media vuelta */
    while (this.ks < this.NB * 2 && t >= this.t0 + this.ks * T / 2 - .15) { const c = this.t0 + this.ks * T / 2 - .07; this.so('rebana', .84 + .14 * R.n(), this.ks++ & 1 ? .12 : -.12, .94 + .12 * R.n(), 0, Math.max(0, c - t)); }
    this.en *= Math.exp(-dt * 7); M.paso(dt); G.paso(dt); caen(this, M, .5, 1, .24); if (t > this.tf + 2.6) this.acaba(2.8);
  }
  render(g) {
    const t3 = Tres.de(g), t = this.td(g), { s, ny, nz, X0, xr, Yt, Yb, A, M, C } = this, z1 = smooth(1.0, 3.8, t - this.tf), an = this.gi * (.42 + t * .022 + z1 * .16), el = .36 - z1 * .06, DD = 20.8 - z1 * 3.6, cy = lerp(-.02, -.75, z1); this.cam(g); const [cj, c1] = mallas(t3), H = ny * s, Z = nz * s / 2, dor = METAL.oro[0], Q = [Q0, qEje(0, 1, 0, PI), qEje(0, 1, 0, -PI / 2), qEje(0, 1, 0, PI / 2)];
    t3.empieza({ ...this.F0, ojo: [Math.sin(an) * Math.cos(el) * DD, cy + Math.sin(el) * DD, Math.cos(an) * Math.cos(el) * DD], centro: [0, cy, 0], campo: 26, R: 6.4, C: [0, -.4, 0], luz: [.46 * this.gi, .80, .55], ao: 1.0, blando: 1.2 }); mesaFondo(t3, this.F0, Yb - .34);
    t3.pon(cj, [{ y: Yb - .17, s: [A + .42, .15, A + .42], c: hex('#d9ad78') }], { B: .06, mat: 'madera', r: .5, rel: .5 }); const e = A + .24; t3.pon(cj, [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ({ x: a * e, y: (Yb + Yt + 1.45) / 2, z: b * e, s: [.055, (Yt + 1.45 - Yb) / 2, .055], c: PLATA })), { B: .04, me: 1, r: .16 });
    const ar = this.mate(ARENA1), W = [], J = [], B = [], F = [], K = [], P = [], O = [], V = []; for (let b = 0; b < 4; b++) {
      const q = Q[b], p = (x, y, z, a, h, d, c, o) => { const u = qRot(q, [x, y, z]); return { x: u[0], y: u[1], z: u[2], q, s: [a, h, d], c, o }; }, ini = -X0 + this.av(t, b) * s; W.push(p(-X0 - 3.02, Yt - .14, 0, 3, .12, Z + .10, BLANCO)); for (const k of [-1, 1]) O.push(p(-X0 - 3.5, Yt + .03, k * (Z + .06), 2.8, .08, .045, this.ac));
      const L = C.length * 2, D = [...Array(L)].map((_, i) => [i * this.Lb, i === L - 1 ? this.NB + 40 : (i + 1) * this.Lb, C[i % C.length]]); for (const [i0, i1, c] of D) { const a = ini - i1 * s, e1 = Math.min(ini - i0 * s, -X0), b1 = Math.min(e1, -xr); if (a < b1 - .003 && b1 > -6.6) { const a1 = Math.max(a, -6.8); B.push(p((a1 + b1) / 2, Yt + H / 2, 0, (b1 - a1) / 2, H / 2 * .995, Z * .995, c, [this.rx + (a1 + b1) / 2 - ini + b * 9, Yt + H / 2, 0])); } const a2 = Math.max(a, -xr); if (e1 > a2 + .003) for (let i = 0; i < ny; i++) for (let j = 0; j < nz; j++) { const y = Yt + (i + .5) * s, z = (j - (nz - 1) / 2) * s; J.push(p((a2 + e1) / 2, y, z, (e1 - a2) / 2, s / 2 * .972, s / 2 * .972, c, [this.rx + (a2 + e1) / 2 - ini + b * 9, y, z])); } }
      for (const k of [-1, 1]) F.push(p(-xr, Yt + H / 2 + .02, k * (Z + .05), .06, H / 2 + .05, .05, dor)); F.push(p(-xr, Yt + H + .05, 0, .06, .05, Z + .10, dor)); for (let i = 1; i < nz; i++) K.push(p(-xr, Yt + H / 2, i * s - Z, .05, H / 2, .008, ACERO)); for (let i = 1; i < ny; i++) K.push(p(-xr, Yt + i * s, 0, .05, .008, Z, ACERO));
      const y = Yt - .04 + this.filo(t, b) * (H + .10); P.push(p(-X0 + .008, y, 0, .016, .62, Z + .06, ACERO)); O.push(p(-X0 + .008, y + .66, 0, .07, .08, Z + .10, this.ac)); V.push(p(-X0 + .008, (y + .7 + Yt + 1.45) / 2, 0, 1.1, Math.max(.02, (Yt + 1.45 - y - .7) / 2), 1.1, PLATA)); O.push(p(-e, Yt + 1.45, 0, .10, .09, e + .12, this.ac));
    }
    t3.pon(cj, W, { B: .05, r: .34 }); t3.pon(cj, O, { B: .04, r: .3 }); t3.pon(cj, B, { ...ar, B: .03 }); t3.pon(c1, J, { ...ar, B: .013 }); t3.pon(cj, F, { B: .025, me: 1, r: .2 }); t3.pon(c1, K, { me: 1, r: .24, B: .006 }); t3.pon(t3.malla('hoja', guillotina), P, { mat: 'acero', A: [2, 60, 2], r: .16, me: 1, B: 0 }); t3.pon(vastago(t3), V, { me: 1, r: .14 });
    t3.lote(c1, M, 0, M.n, g.a, { ...ar, B: .015 }); this.G.pinta(t3); vitrina(t3, A, -A, A, Yb, this.hc); t3.acaba(); this.letrero(g, M.n + ' CUBES', -735, 104);
  }
};
